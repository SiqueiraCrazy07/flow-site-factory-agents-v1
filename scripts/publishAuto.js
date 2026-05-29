const path = require('path');
const { runAutonomousPublish, paths } = require('../registry/agents/githubPublisherAgent');

function parseArgs(argv) {
  const execute = argv.includes('--execute');
  const dryRun = argv.includes('--dry-run') || !execute;
  return {
    execute,
    dryRun
  };
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const result = await runAutonomousPublish(options);
  const config = result.config;
  const plan = result.plan;

  console.log('Autonomous GitHub Publisher Agent');
  console.log(`Mode: ${options.execute ? 'execute' : 'dry-run'}`);
  console.log(`Target repo: ${config.owner || '(missing owner)'}/${config.repo || '(missing repo)'}`);
  console.log(`Visibility: ${config.visibility || '(missing visibility)'}`);
  console.log(`Expected remote: ${plan.remoteUrl || '(unavailable)'}`);
  console.log(`Token configured: ${config.token ? 'yes' : 'no'}`);

  if (result.validation.errors.length > 0) {
    console.log('Configuration errors:');
    for (const error of result.validation.errors) {
      console.log(`- ${error}`);
    }
  }

  if (plan.warnings.length > 0) {
    console.log('Warnings:');
    for (const warning of plan.warnings) {
      console.log(`- ${warning}`);
    }
  }

  if (plan.errors && plan.errors.length > 0) {
    console.log('Errors:');
    for (const error of plan.errors) {
      console.log(`- ${error}`);
    }
  }

  console.log('Planned actions:');
  for (const action of plan.plannedActions) {
    console.log(`- ${action}`);
  }

  if (plan.executedActions.length > 0) {
    console.log('Executed actions:');
    for (const action of plan.executedActions) {
      console.log(`- ${action}`);
    }
  }

  if (plan.skippedActions.length > 0) {
    console.log('Skipped actions:');
    for (const action of plan.skippedActions) {
      console.log(`- ${action}`);
    }
  }

  console.log('Execution state:');
  console.log(`- repoExistsBefore: ${plan.repoExistsBefore}`);
  console.log(`- repoCreated: ${plan.repoCreated}`);
  console.log(`- repoExistsAfter: ${plan.repoExistsAfter}`);
  console.log(`- remoteConfigured: ${plan.remoteConfigured}`);
  console.log(`- pushAttempted: ${plan.pushAttempted}`);
  console.log(`- pushSucceeded: ${plan.pushSucceeded}`);

  console.log(`Log: ${path.relative(paths.ROOT_DIR, plan.planPath)}`);
  console.log('Next steps for GitHub Pages:');
  for (const step of plan.nextSteps) {
    console.log(`- ${step}`);
  }

  if (!result.ok && options.execute) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(`Autonomous publish failed: ${error.message}`);
  process.exit(1);
});
