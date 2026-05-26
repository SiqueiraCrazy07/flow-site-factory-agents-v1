const fs = require('fs');
const path = require('path');

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function createPublishPlan({ sitePath, outputDir, dryRun = true }) {
  if (!dryRun) {
    throw new Error('PublisherAgent only supports dry-run mode in V1.');
  }

  ensureDir(outputDir);

  const plan = {
    mode: 'dry-run',
    createdAt: new Date().toISOString(),
    sitePath,
    steps: [
      'Review generated standalone HTML.',
      'Run npm run validate.',
      'Choose a static hosting target.',
      'Upload the generated index.html through an approved release process.',
      'Record publication URL and owner.'
    ],
    published: false
  };

  const fileName = `publish-plan-${Date.now()}.json`;
  fs.writeFileSync(path.join(outputDir, fileName), JSON.stringify(plan, null, 2));

  return {
    ...plan,
    recordPath: path.join(outputDir, fileName)
  };
}

module.exports = {
  createPublishPlan
};
