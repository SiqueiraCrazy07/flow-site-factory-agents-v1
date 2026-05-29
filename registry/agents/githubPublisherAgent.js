const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..', '..');
const PUBLISHED_SITES_DIR = path.join(ROOT_DIR, 'runtime-data', 'flow-site-factory', 'published-sites');

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function writeJson(filePath, data) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const values = {};
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const equalsIndex = trimmed.indexOf('=');
    if (equalsIndex === -1) continue;
    const key = trimmed.slice(0, equalsIndex).trim();
    let value = trimmed.slice(equalsIndex + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    values[key] = value;
  }
  return values;
}

function loadPublisherConfig() {
  const envValues = parseEnvFile(path.join(ROOT_DIR, '.env'));
  const readValue = (key, fallback = '') => process.env[key] || envValues[key] || fallback;

  return {
    token: readValue('GITHUB_TOKEN'),
    owner: readValue('GITHUB_OWNER'),
    repo: readValue('GITHUB_REPO', 'flow-site-factory-agents-v1'),
    visibility: readValue('GITHUB_VISIBILITY', 'public'),
    defaultBranch: readValue('GITHUB_DEFAULT_BRANCH', 'main'),
    apiBaseUrl: 'https://api.github.com'
  };
}

function maskSecret(value) {
  if (!value) return '';
  const text = String(value);
  if (text.length <= 8) return '***';
  return `${text.slice(0, 4)}...${text.slice(-4)}`;
}

function sanitizeMessage(message, token) {
  if (!message) return '';
  let sanitized = String(message);
  if (token) sanitized = sanitized.split(token).join(maskSecret(token));
  return sanitized;
}

function validatePublisherConfig(config) {
  const errors = [];
  const warnings = [];

  if (!config.owner) errors.push('GITHUB_OWNER is required.');
  if (!config.repo) errors.push('GITHUB_REPO is required.');
  if (!['public', 'private'].includes(config.visibility)) errors.push('GITHUB_VISIBILITY must be public or private.');
  if (!config.defaultBranch) errors.push('GITHUB_DEFAULT_BRANCH is required.');
  if (!config.token) warnings.push('GITHUB_TOKEN is not set. Dry-run can continue, but --execute requires a token.');

  return {
    ok: errors.length === 0,
    errors,
    warnings
  };
}

async function githubRequest(config, method, endpoint, body) {
  if (typeof fetch !== 'function') {
    throw new Error('Native fetch is not available in this Node.js runtime.');
  }
  if (!config.token) {
    throw new Error('GITHUB_TOKEN is required for GitHub API requests.');
  }

  const response = await fetch(`${config.apiBaseUrl}${endpoint}`, {
    method,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${config.token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'flow-site-factory-agents',
      'X-GitHub-Api-Version': '2022-11-28'
    },
    body: body ? JSON.stringify(body) : undefined
  });

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch (error) {
      data = { message: text };
    }
  }

  if (response.ok) return data;

  const message = data && data.message ? data.message : response.statusText;
  const error = new Error(`GitHub API ${method} ${endpoint} failed: ${response.status} ${message}`);
  error.status = response.status;
  error.data = data;
  if (response.status === 401 || response.status === 403) {
    error.message = `GitHub token invalid or missing permission for ${method} ${endpoint}: ${response.status} ${message}`;
  }
  throw error;
}

async function validateToken(config) {
  const user = await githubRequest(config, 'GET', '/user');
  return {
    ok: true,
    login: user && user.login ? user.login : null
  };
}

async function getRepository(config) {
  try {
    const repository = await githubRequest(config, 'GET', `/repos/${config.owner}/${config.repo}`);
    return {
      exists: true,
      repository
    };
  } catch (error) {
    if (error.status === 404) {
      return {
        exists: false,
        repository: null
      };
    }
    if (error.status === 401 || error.status === 403) {
      throw new Error('GitHub token invalid or without permission to read repository.');
    }
    throw error;
  }
}

async function createRepository(config) {
  return githubRequest(config, 'POST', '/user/repos', {
    name: config.repo,
    private: config.visibility === 'private',
    description: 'FlowSite Factory Agents - generated operational flow portal',
    auto_init: false
  });
}

async function ensureRepository(config, options = {}) {
  const dryRun = options.dryRun !== false || !options.execute;
  if (dryRun) {
    return {
      repoExistsBefore: null,
      repoCreated: false,
      repoExistsAfter: null,
      skipped: true,
      message: 'Dry-run: would verify repository, create it if missing, then verify again.'
    };
  }

  const before = await getRepository(config);
  if (before.exists) {
    return {
      repoExistsBefore: true,
      repoCreated: false,
      repoExistsAfter: true,
      repository: before.repository
    };
  }

  await createRepository(config);
  const after = await getRepository(config);

  if (!after.exists) {
    throw new Error('Repository not found after createRepository; aborting before remote configuration and push.');
  }

  return {
    repoExistsBefore: false,
    repoCreated: true,
    repoExistsAfter: true,
    repository: after.repository
  };
}

function runGit(args, options = {}) {
  const result = spawnSync('git', args, {
    cwd: ROOT_DIR,
    encoding: 'utf8',
    shell: false
  });

  const stdout = sanitizeMessage(result.stdout || '', options.token);
  const stderr = sanitizeMessage(result.stderr || '', options.token);

  if (result.status !== 0 && !options.allowFailure) {
    const message = stderr || stdout || `git ${args[0]} failed.`;
    throw new Error(message.trim());
  }

  return {
    ok: result.status === 0,
    stdout: stdout.trim(),
    stderr: stderr.trim(),
    status: result.status
  };
}

function runProjectValidation() {
  const result = spawnSync(process.execPath, [path.join(ROOT_DIR, 'scripts', 'validate.js')], {
    cwd: ROOT_DIR,
    encoding: 'utf8',
    shell: false
  });

  if (result.status !== 0) {
    const message = (result.error && result.error.message) || result.stderr || result.stdout || 'Project validation failed.';
    throw new Error(message.trim());
  }

  return {
    ok: true,
    stdout: (result.stdout || '').trim()
  };
}

function getGitRemote() {
  const result = runGit(['remote', 'get-url', 'origin'], { allowFailure: true });
  return result.ok ? result.stdout : null;
}

function expectedRemoteUrl(config) {
  return `https://github.com/${config.owner}/${config.repo}.git`;
}

function setGitRemote(config, options = {}) {
  const remoteUrl = expectedRemoteUrl(config);
  const currentRemote = getGitRemote();
  const dryRun = options.dryRun !== false || !options.execute;

  if (dryRun) {
    return {
      remoteUrl,
      currentRemote,
      remoteConfigured: false,
      changed: false,
      skipped: true,
      warning: currentRemote && currentRemote !== remoteUrl ? `Dry-run: origin points to ${currentRemote}; would update to ${remoteUrl}.` : null
    };
  }

  if (!options.repoExistsAfter) {
    throw new Error('Repository not found; refusing to configure remote origin.');
  }

  if (currentRemote) {
    if (currentRemote !== remoteUrl) runGit(['remote', 'set-url', 'origin', remoteUrl]);
  } else {
    runGit(['remote', 'add', 'origin', remoteUrl]);
  }

  return {
    remoteUrl,
    previousRemote: currentRemote,
    remoteConfigured: true,
    changed: currentRemote !== remoteUrl
  };
}

function ensureMainBranch(options = {}) {
  const branch = options.branch || 'main';
  const currentBranch = runGit(['branch', '--show-current'], { allowFailure: true }).stdout;
  const dryRun = options.dryRun !== false || !options.execute;

  if (dryRun) {
    return {
      branch,
      currentBranch,
      changed: false,
      skipped: true,
      message: currentBranch === branch ? 'Dry-run: already on target branch.' : `Dry-run: would switch/create ${branch}.`
    };
  }

  if (currentBranch !== branch) {
    runGit(['branch', '-M', branch]);
  }

  return {
    branch,
    previousBranch: currentBranch,
    changed: currentBranch !== branch
  };
}

function pushMainBranch(options = {}) {
  const branch = options.branch || 'main';
  const dryRun = options.dryRun !== false || !options.execute;

  if (dryRun) {
    return {
      branch,
      pushAttempted: false,
      pushSucceeded: false,
      skipped: true,
      message: `Dry-run: would push ${branch} to origin.`
    };
  }

  if (!options.repoExistsAfter) {
    throw new Error('Repository not found; refusing to push.');
  }

  const header = `http.https://github.com/.extraheader=AUTHORIZATION: bearer ${options.token}`;
  const withHeader = runGit(['-c', header, 'push', '-u', 'origin', branch], {
    allowFailure: true,
    token: options.token
  });

  if (withHeader.ok) {
    return {
      branch,
      pushAttempted: true,
      pushSucceeded: true,
      message: 'git push executed with masked token header'
    };
  }

  const normalPush = runGit(['push', '-u', 'origin', branch], {
    allowFailure: true
  });

  if (normalPush.ok) {
    return {
      branch,
      pushAttempted: true,
      pushSucceeded: true,
      message: 'git push executed through existing Git credentials'
    };
  }

  throw new Error([
    'Git push failed after repository verification.',
    'Authenticate with Git Credential Manager/browser if prompted, then retry publish:auto:execute.',
    withHeader.stderr || normalPush.stderr || 'No git error output available.'
  ].join(' '));
}

function createPublishPlan(config, options = {}) {
  const createdAt = new Date().toISOString();
  const mode = options.execute ? 'execute' : 'dry-run';
  const plan = {
    mode,
    repo: config.repo,
    owner: config.owner,
    visibility: config.visibility,
    createdAt,
    remoteUrl: config.owner && config.repo ? expectedRemoteUrl(config) : null,
    tokenMasked: true,
    tokenConfigured: Boolean(config.token),
    repoExistsBefore: options.repoExistsBefore ?? null,
    repoCreated: Boolean(options.repoCreated),
    repoExistsAfter: options.repoExistsAfter ?? null,
    remoteConfigured: Boolean(options.remoteConfigured),
    pushAttempted: Boolean(options.pushAttempted),
    pushSucceeded: Boolean(options.pushSucceeded),
    plannedActions: options.plannedActions || [],
    executedActions: options.executedActions || [],
    skippedActions: options.skippedActions || [],
    warnings: options.warnings || [],
    errors: options.errors || [],
    nextSteps: [
      'Confirm GitHub repository Settings > Pages > Source is set to GitHub Actions.',
      'If Git Credential Manager opens a browser, authenticate once and retry the execute command.',
      'Open the Actions tab and inspect the Deploy GitHub Pages workflow.',
      'Copy the final page_url from the workflow output or Settings > Pages.'
    ]
  };

  ensureDir(PUBLISHED_SITES_DIR);
  const planPath = path.join(PUBLISHED_SITES_DIR, `autonomous-publish-plan-${Date.now()}.json`);
  writeJson(planPath, plan);

  return {
    ...plan,
    planPath
  };
}

async function runAutonomousPublish(options = {}) {
  const execute = Boolean(options.execute);
  const dryRun = options.dryRun !== false || !execute;
  const config = loadPublisherConfig();
  const validation = validatePublisherConfig(config);
  const plannedActions = [
    'A. Validate local project configuration.',
    'B. Validate GitHub publisher configuration.',
    'C. Validate token with GitHub API.',
    'D. GET repository from GitHub.',
    'E. If missing, create repository via GitHub API.',
    'F. GET repository again after creation.',
    'G. Abort if repository still does not exist.',
    `H. Ensure branch ${config.defaultBranch || 'main'}.`,
    'I. Configure git remote origin without token.',
    `J. Push ${config.defaultBranch || 'main'} with temporary extraheader auth.`,
    'K. Save publish plan.'
  ];
  const executedActions = [];
  const skippedActions = [];
  const warnings = [...validation.warnings];
  const errors = [];
  const state = {
    repoExistsBefore: null,
    repoCreated: false,
    repoExistsAfter: null,
    remoteConfigured: false,
    pushAttempted: false,
    pushSucceeded: false
  };

  function finish(ok) {
    return {
      ok,
      config,
      validation,
      dryRun,
      execute,
      plan: createPublishPlan(config, {
        execute,
        plannedActions,
        executedActions,
        skippedActions,
        warnings,
        errors,
        ...state
      })
    };
  }

  try {
    runProjectValidation();
    executedActions.push('Local project validation passed.');
  } catch (error) {
    errors.push(error.message);
    skippedActions.push('GitHub actions skipped because local validation failed.');
    return finish(false);
  }

  if (!validation.ok) {
    errors.push(...validation.errors);
    skippedActions.push('Execution skipped because publisher configuration is invalid.');
    return finish(false);
  }

  if (dryRun) {
    skippedActions.push('Dry-run: token validation skipped.');
    skippedActions.push('Dry-run: repository GET/create/GET sequence skipped.');
    skippedActions.push('Dry-run: remote origin changes skipped.');
    skippedActions.push('Dry-run: branch changes skipped.');
    skippedActions.push('Dry-run: git push skipped.');
    return finish(true);
  }

  if (!config.token) {
    errors.push('GITHUB_TOKEN is required for --execute.');
    skippedActions.push('Execution skipped because token is missing.');
    return finish(false);
  }

  try {
    await validateToken(config);
    executedActions.push('GitHub token validated.');

    const repositoryResult = await ensureRepository(config, { execute, dryRun });
    state.repoExistsBefore = repositoryResult.repoExistsBefore;
    state.repoCreated = repositoryResult.repoCreated;
    state.repoExistsAfter = repositoryResult.repoExistsAfter;
    executedActions.push(repositoryResult.repoCreated ? 'Repository created and verified.' : 'Repository exists and was verified.');

    if (!state.repoExistsAfter) {
      errors.push('Repository not found after verification; push aborted.');
      skippedActions.push('Remote and push skipped because repository does not exist.');
      return finish(false);
    }

    const branchResult = ensureMainBranch({ execute, dryRun, branch: config.defaultBranch });
    executedActions.push(branchResult.changed ? `Branch renamed to ${config.defaultBranch}.` : `Branch ${config.defaultBranch} ready.`);

    const remoteResult = setGitRemote(config, { execute, dryRun, repoExistsAfter: state.repoExistsAfter });
    state.remoteConfigured = remoteResult.remoteConfigured;
    if (remoteResult.warning) warnings.push(remoteResult.warning);
    executedActions.push(remoteResult.changed ? 'Remote origin configured.' : 'Remote origin already compatible.');

    state.pushAttempted = true;
    const pushResult = pushMainBranch({
      execute,
      dryRun,
      branch: config.defaultBranch,
      repoExistsAfter: state.repoExistsAfter,
      token: config.token
    });
    state.pushAttempted = pushResult.pushAttempted;
    state.pushSucceeded = pushResult.pushSucceeded;
    executedActions.push(pushResult.message);
    return finish(true);
  } catch (error) {
    errors.push(sanitizeMessage(error.message, config.token));
    if (state.pushAttempted && !state.pushSucceeded) {
      warnings.push('Push was attempted but did not succeed.');
    }
    return finish(false);
  }
}

module.exports = {
  loadPublisherConfig,
  maskSecret,
  validatePublisherConfig,
  githubRequest,
  validateToken,
  getRepository,
  createRepository,
  ensureRepository,
  getGitRemote,
  setGitRemote,
  ensureMainBranch,
  pushMainBranch,
  createPublishPlan,
  runAutonomousPublish,
  paths: {
    ROOT_DIR,
    PUBLISHED_SITES_DIR
  }
};
