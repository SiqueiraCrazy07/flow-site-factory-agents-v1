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
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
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
      'User-Agent': 'flow-site-factory-agents'
    },
    body: body ? JSON.stringify(body) : undefined
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    const message = data && data.message ? data.message : response.statusText;
    const error = new Error(`GitHub API ${method} ${endpoint} failed: ${response.status} ${message}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
}

async function getRepository(config) {
  try {
    return await githubRequest(config, 'GET', `/repos/${config.owner}/${config.repo}`);
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

async function createRepository(config) {
  const body = {
    name: config.repo,
    private: config.visibility === 'private',
    auto_init: false
  };
  return githubRequest(config, 'POST', '/user/repos', body);
}

async function ensureRepository(config, options = {}) {
  const dryRun = options.dryRun !== false || !options.execute;
  if (dryRun) {
    return {
      exists: null,
      created: false,
      skipped: true,
      message: 'Dry-run: repository lookup/create skipped.'
    };
  }

  const repository = await getRepository(config);
  if (repository) {
    return {
      exists: true,
      created: false,
      repository
    };
  }

  const createdRepository = await createRepository(config);
  return {
    exists: false,
    created: true,
    repository: createdRepository
  };
}

function runGit(args, options = {}) {
  const result = spawnSync('git', args, {
    cwd: ROOT_DIR,
    encoding: 'utf8',
    shell: false
  });

  if (result.status !== 0 && !options.allowFailure) {
    const message = result.stderr || result.stdout || `git ${args.join(' ')} failed.`;
    throw new Error(message.trim());
  }

  return {
    ok: result.status === 0,
    stdout: (result.stdout || '').trim(),
    stderr: (result.stderr || '').trim(),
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
      changed: false,
      skipped: true,
      message: currentRemote ? 'Dry-run: would update origin if needed.' : 'Dry-run: would add origin.'
    };
  }

  if (currentRemote) {
    runGit(['remote', 'set-url', 'origin', remoteUrl]);
  } else {
    runGit(['remote', 'add', 'origin', remoteUrl]);
  }

  return {
    remoteUrl,
    previousRemote: currentRemote,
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
      pushed: false,
      skipped: true,
      message: `Dry-run: would push ${branch} to origin.`
    };
  }

  runGit(['push', '-u', 'origin', branch]);
  return {
    branch,
    pushed: true
  };
}

function createPublishPlan(config, options = {}) {
  const createdAt = new Date().toISOString();
  const mode = options.execute ? 'execute' : 'dry-run';
  const safeConfig = {
    owner: config.owner,
    repo: config.repo,
    visibility: config.visibility,
    defaultBranch: config.defaultBranch,
    tokenConfigured: Boolean(config.token)
  };

  const plan = {
    mode,
    repo: config.repo,
    owner: config.owner,
    visibility: config.visibility,
    createdAt,
    remoteUrl: config.owner && config.repo ? expectedRemoteUrl(config) : null,
    safeConfig,
    plannedActions: options.plannedActions || [],
    executedActions: options.executedActions || [],
    skippedActions: options.skippedActions || [],
    warnings: options.warnings || [],
    nextSteps: [
      'Confirm GitHub repository Settings > Pages > Source is set to GitHub Actions.',
      'Push to main with --execute only when ready.',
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
    'Validate local project configuration.',
    'Validate GitHub publisher configuration.',
    'Check whether target repository exists.',
    'Create repository if it does not exist.',
    'Configure git remote origin.',
    `Ensure branch ${config.defaultBranch || 'main'}.`,
    `Push ${config.defaultBranch || 'main'} to origin.`,
    'Use GitHub Pages workflow from .github/workflows/deploy-pages.yml.'
  ];
  const executedActions = [];
  const skippedActions = [];
  const warnings = [...validation.warnings];

  try {
    runProjectValidation();
    executedActions.push('Local project validation passed.');
  } catch (error) {
    skippedActions.push('GitHub actions skipped because local validation failed.');
    const plan = createPublishPlan(config, { execute, plannedActions, executedActions, skippedActions, warnings: warnings.concat(error.message) });
    return {
      ok: false,
      config,
      validation,
      plan
    };
  }

  if (!validation.ok) {
    skippedActions.push('Execution skipped because publisher configuration is invalid.');
    const plan = createPublishPlan(config, { execute, plannedActions, executedActions, skippedActions, warnings });
    return {
      ok: false,
      config,
      validation,
      plan
    };
  }

  if (dryRun) {
    skippedActions.push('Repository lookup/create skipped in dry-run.');
    skippedActions.push('Remote origin changes skipped in dry-run.');
    skippedActions.push('Branch changes skipped in dry-run.');
    skippedActions.push('Git push skipped in dry-run.');
  } else if (!config.token) {
    const error = 'GITHUB_TOKEN is required for --execute.';
    skippedActions.push(error);
    const plan = createPublishPlan(config, { execute, plannedActions, executedActions, skippedActions, warnings: warnings.concat(error) });
    return {
      ok: false,
      config,
      validation,
      plan
    };
  } else {
    const repositoryResult = await ensureRepository(config, { execute, dryRun });
    executedActions.push(repositoryResult.created ? 'Repository created.' : 'Repository exists.');

    const remoteResult = setGitRemote(config, { execute, dryRun });
    executedActions.push(remoteResult.changed ? 'Remote origin configured.' : 'Remote origin already compatible.');

    const branchResult = ensureMainBranch({ execute, dryRun, branch: config.defaultBranch });
    executedActions.push(branchResult.changed ? `Branch renamed to ${config.defaultBranch}.` : `Branch ${config.defaultBranch} ready.`);

    const pushResult = pushMainBranch({ execute, dryRun, branch: config.defaultBranch });
    executedActions.push(pushResult.pushed ? `Pushed ${config.defaultBranch} to origin.` : 'Push skipped.');
  }

  const plan = createPublishPlan(config, { execute, plannedActions, executedActions, skippedActions, warnings });
  return {
    ok: true,
    config,
    validation,
    dryRun,
    execute,
    plan
  };
}

module.exports = {
  loadPublisherConfig,
  maskSecret,
  validatePublisherConfig,
  githubRequest,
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
