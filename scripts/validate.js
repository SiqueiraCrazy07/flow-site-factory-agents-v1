const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const packagePath = path.join(rootDir, 'package.json');
const flowSpecPath = path.join(rootDir, 'projects', 'flow-site-factory', 'demos', 'logistics-demo', 'flowspec.json');
const indexPath = path.join(rootDir, 'projects', 'flow-site-factory', 'demos', 'logistics-demo', 'index.html');
const consolePath = path.join(rootDir, 'projects', 'flow-site-factory', 'console', 'index.html');
const consoleReadmePath = path.join(rootDir, 'projects', 'flow-site-factory', 'console', 'README.md');
const docsPath = path.join(rootDir, 'docs', 'flow-site-factory.md');
const readmePath = path.join(rootDir, 'README.md');
const knowledgeBaseAgentPath = path.join(rootDir, 'registry', 'agents', 'knowledgeBaseAgent.js');
const githubPublisherAgentPath = path.join(rootDir, 'registry', 'agents', 'githubPublisherAgent.js');
const publishAutoPath = path.join(rootDir, 'scripts', 'publishAuto.js');
const setupGitHubPath = path.join(rootDir, 'scripts', 'setupGitHub.js');
const envExamplePath = path.join(rootDir, '.env.example');
const gitignorePath = path.join(rootDir, '.gitignore');
const knowledgeBaseDir = path.join(rootDir, 'memory', 'flow-site-factory', 'knowledge-base');
const knowledgeBaseIndexPath = path.join(knowledgeBaseDir, 'index.json');
const knowledgeBaseTemplatesPath = path.join(knowledgeBaseDir, 'templates.json');
const knowledgeBaseFieldGuidesPath = path.join(knowledgeBaseDir, 'field-guides.json');
const knowledgeBaseReusablePatternsPath = path.join(knowledgeBaseDir, 'reusable-patterns.json');
const publicIndexPath = path.join(rootDir, 'public', 'index.html');
const publicConsolePath = path.join(rootDir, 'public', 'console', 'index.html');
const publicDemoPath = path.join(rootDir, 'public', 'demo', 'index.html');
const publicKnowledgeBasePath = path.join(rootDir, 'public', 'knowledge-base', 'index.html');
const publicNojekyllPath = path.join(rootDir, 'public', '.nojekyll');
const deployPagesWorkflowPath = path.join(rootDir, '.github', 'workflows', 'deploy-pages.yml');

const errors = [];

function assert(condition, message) {
  if (!condition) errors.push(message);
}

function readJson(filePath, label) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    errors.push(`${label} is not valid JSON: ${error.message}`);
    return null;
  }
}

function includesText(content, expected, alternatives = []) {
  return [expected, ...alternatives].some((text) => content.includes(text));
}

assert(fs.existsSync(packagePath), 'package.json must exist.');
assert(fs.existsSync(flowSpecPath), 'FlowSpec must exist.');
assert(fs.existsSync(docsPath), 'docs/flow-site-factory.md must exist.');
assert(fs.existsSync(readmePath), 'README.md must exist.');
assert(fs.existsSync(indexPath), 'index.html must exist after build.');
assert(fs.existsSync(consolePath), 'Factory Console index.html must exist.');
assert(fs.existsSync(consoleReadmePath), 'Factory Console README.md must exist.');
assert(fs.existsSync(knowledgeBaseAgentPath), 'knowledgeBaseAgent.js must exist.');
assert(fs.existsSync(githubPublisherAgentPath), 'githubPublisherAgent.js must exist.');
assert(fs.existsSync(publishAutoPath), 'scripts/publishAuto.js must exist.');
assert(fs.existsSync(setupGitHubPath), 'scripts/setupGitHub.js must exist.');
assert(fs.existsSync(envExamplePath), '.env.example must exist.');
assert(fs.existsSync(gitignorePath), '.gitignore must exist.');
assert(fs.existsSync(knowledgeBaseIndexPath), 'knowledge-base/index.json must exist.');
assert(fs.existsSync(knowledgeBaseTemplatesPath), 'knowledge-base/templates.json must exist.');
assert(fs.existsSync(knowledgeBaseFieldGuidesPath), 'knowledge-base/field-guides.json must exist.');
assert(fs.existsSync(knowledgeBaseReusablePatternsPath), 'knowledge-base/reusable-patterns.json must exist.');
assert(fs.existsSync(publicIndexPath), 'public/index.html must exist after build:portal.');
assert(fs.existsSync(publicConsolePath), 'public/console/index.html must exist after build:portal.');
assert(fs.existsSync(publicDemoPath), 'public/demo/index.html must exist after build:portal.');
assert(fs.existsSync(publicKnowledgeBasePath), 'public/knowledge-base/index.html must exist after build:portal.');
assert(fs.existsSync(publicNojekyllPath), 'public/.nojekyll must exist after build:portal.');
assert(fs.existsSync(deployPagesWorkflowPath), '.github/workflows/deploy-pages.yml must exist.');

const flowSpec = fs.existsSync(flowSpecPath) ? readJson(flowSpecPath, 'FlowSpec') : null;
const packageJson = fs.existsSync(packagePath) ? readJson(packagePath, 'package.json') : null;
const knowledgeBaseIndex = fs.existsSync(knowledgeBaseIndexPath) ? readJson(knowledgeBaseIndexPath, 'Knowledge base index') : null;
const knowledgeBaseTemplates = fs.existsSync(knowledgeBaseTemplatesPath) ? readJson(knowledgeBaseTemplatesPath, 'Knowledge base templates') : null;
const knowledgeBaseFieldGuides = fs.existsSync(knowledgeBaseFieldGuidesPath) ? readJson(knowledgeBaseFieldGuidesPath, 'Knowledge base field guides') : null;
const knowledgeBaseReusablePatterns = fs.existsSync(knowledgeBaseReusablePatternsPath) ? readJson(knowledgeBaseReusablePatternsPath, 'Knowledge base reusable patterns') : null;
const generatedHtml = fs.existsSync(indexPath) ? fs.readFileSync(indexPath, 'utf8') : '';
const publicIndexHtml = fs.existsSync(publicIndexPath) ? fs.readFileSync(publicIndexPath, 'utf8') : '';
const deployPagesWorkflow = fs.existsSync(deployPagesWorkflowPath) ? fs.readFileSync(deployPagesWorkflowPath, 'utf8') : '';
const gitignore = fs.existsSync(gitignorePath) ? fs.readFileSync(gitignorePath, 'utf8') : '';
const githubPublisherAgent = fs.existsSync(githubPublisherAgentPath) ? fs.readFileSync(githubPublisherAgentPath, 'utf8') : '';

if (packageJson) {
  for (const scriptName of ['publish:auto', 'publish:auto:dry-run', 'publish:auto:execute', 'setup:github']) {
    assert(packageJson.scripts && packageJson.scripts[scriptName], `package.json must contain ${scriptName} script.`);
  }
}

if (gitignore) {
  assert(gitignore.split(/\r?\n/).includes('.env'), '.gitignore must contain .env.');
}

if (flowSpec) {
  assert(Boolean(flowSpec.title), 'FlowSpec title is required.');
  assert(Array.isArray(flowSpec.lanes) && flowSpec.lanes.length > 0, 'FlowSpec lanes must not be empty.');
  assert(Array.isArray(flowSpec.nodes) && flowSpec.nodes.length > 0, 'FlowSpec nodes must not be empty.');

  const nodeIds = new Set((flowSpec.nodes || []).map((node) => node.id));
  for (const connection of flowSpec.connections || []) {
    assert(nodeIds.has(connection.from), `Connection from ${connection.from} must point to an existing node.`);
    assert(nodeIds.has(connection.to), `Connection to ${connection.to} must point to an existing node.`);
  }
}

if (knowledgeBaseIndex) {
  assert(Array.isArray(knowledgeBaseIndex.flows), 'Knowledge base index flows must be an array.');
}

if (knowledgeBaseTemplates) {
  assert(Array.isArray(knowledgeBaseTemplates.templates), 'Knowledge base templates must be an array.');
}

if (knowledgeBaseFieldGuides) {
  assert(knowledgeBaseFieldGuides.guides && typeof knowledgeBaseFieldGuides.guides === 'object', 'Knowledge base field guides must contain guides object.');
}

if (knowledgeBaseReusablePatterns) {
  for (const field of ['systems', 'risks', 'slas', 'improvementQuestions']) {
    assert(Array.isArray(knowledgeBaseReusablePatterns[field]), `Knowledge base reusable patterns ${field} must be an array.`);
  }
}

if (generatedHtml) {
  for (const text of ['Fluxo Executivo', 'Manual Operacional', 'Insights', 'Gerado pelo FlowSite Factory Agents V1']) {
    assert(generatedHtml.includes(text), `Generated index.html must contain "${text}".`);
  }
  assert(includesText(generatedHtml, 'Fluxo Técnico', ['Fluxo TÃ©cnico']), 'Generated index.html must contain "Fluxo Técnico".');
}

if (publicIndexHtml) {
  for (const text of ['Criar Fluxograma', 'Ver Demo Gerada', 'Base de Conhecimento', 'Fluxo Executivo', 'Manual Operacional']) {
    assert(publicIndexHtml.includes(text), `public/index.html must contain "${text}".`);
  }
  assert(includesText(publicIndexHtml, 'Fluxo Técnico', ['Fluxo TÃ©cnico']), 'public/index.html must contain "Fluxo Técnico".');
}

if (deployPagesWorkflow) {
  for (const text of ['upload-pages-artifact', 'deploy-pages', 'build:portal', 'public']) {
    assert(deployPagesWorkflow.includes(text), `deploy-pages.yml must contain "${text}".`);
  }
}

if (githubPublisherAgent) {
  for (const text of ['createRepository', 'getRepository', 'repoExistsAfter', 'tokenMasked', 'extraheader', 'Repository not found']) {
    assert(githubPublisherAgent.includes(text), `githubPublisherAgent.js must contain "${text}".`);
  }
}

if (errors.length > 0) {
  console.error('Validation failed:');
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log('Validation passed.');
