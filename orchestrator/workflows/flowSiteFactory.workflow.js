const path = require('path');
const { runFlowSiteFactory, paths } = require('../../runtime/flow-site-factory/flowSiteRuntime');

function runDemoWorkflow() {
  const result = runFlowSiteFactory({ mode: 'demo' });

  console.log('FlowSite Factory workflow completed.');
  console.log(`Site: ${path.relative(paths.ROOT_DIR, result.sitePath)}`);
  console.log(`Validation: ${path.relative(paths.ROOT_DIR, result.validationReportPath)}`);
  console.log(`Execution: ${path.relative(paths.ROOT_DIR, result.executionLogPath)}`);

  return result;
}

module.exports = {
  runDemoWorkflow
};

if (require.main === module) {
  runDemoWorkflow();
}
