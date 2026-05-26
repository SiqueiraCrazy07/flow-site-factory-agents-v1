const fs = require('fs');
const path = require('path');

function loadFlowSpec(flowSpecPath) {
  const resolvedPath = path.resolve(flowSpecPath);
  const raw = fs.readFileSync(resolvedPath, 'utf8');
  const flowSpec = JSON.parse(raw);

  return {
    flowSpec,
    metadata: {
      sourcePath: flowSpecPath,
      title: flowSpec.title || 'Untitled FlowSpec',
      loadedAt: new Date().toISOString()
    }
  };
}

module.exports = {
  loadFlowSpec
};
