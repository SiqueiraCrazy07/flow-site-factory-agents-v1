const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const packagePath = path.join(rootDir, 'package.json');
const flowSpecPath = path.join(rootDir, 'projects', 'flow-site-factory', 'demos', 'logistics-demo', 'flowspec.json');
const indexPath = path.join(rootDir, 'projects', 'flow-site-factory', 'demos', 'logistics-demo', 'index.html');
const docsPath = path.join(rootDir, 'docs', 'flow-site-factory.md');
const readmePath = path.join(rootDir, 'README.md');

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

assert(fs.existsSync(packagePath), 'package.json must exist.');
assert(fs.existsSync(flowSpecPath), 'FlowSpec must exist.');
assert(fs.existsSync(docsPath), 'docs/flow-site-factory.md must exist.');
assert(fs.existsSync(readmePath), 'README.md must exist.');
assert(fs.existsSync(indexPath), 'index.html must exist after build.');

const flowSpec = fs.existsSync(flowSpecPath) ? readJson(flowSpecPath, 'FlowSpec') : null;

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

if (errors.length > 0) {
  console.error('Validation failed:');
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log('Validation passed.');
