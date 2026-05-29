const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const publishedSitesDir = path.join(rootDir, 'runtime-data', 'flow-site-factory', 'published-sites');

const requiredFiles = [
  path.join(publicDir, 'index.html'),
  path.join(publicDir, 'console', 'index.html'),
  path.join(publicDir, 'demo', 'index.html'),
  path.join(publicDir, 'knowledge-base', 'index.html')
];

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function walkFiles(dirPath) {
  if (!fs.existsSync(dirPath)) return [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(fullPath));
    } else {
      files.push(fullPath);
    }
  }
  return files;
}

const missingFiles = requiredFiles.filter((filePath) => !fs.existsSync(filePath));
if (missingFiles.length > 0) {
  console.error('Publish dry-run failed. Missing files:');
  for (const filePath of missingFiles) {
    console.error(`- ${path.relative(rootDir, filePath)}`);
  }
  process.exit(1);
}

ensureDir(publishedSitesDir);

const filesToPublish = walkFiles(publicDir).map((filePath) => ({
  path: path.relative(rootDir, filePath),
  bytes: fs.statSync(filePath).size
}));

const plan = {
  mode: 'dry-run',
  target: 'static-web-hosting-or-github-pages',
  createdAt: new Date().toISOString(),
  publicDir: path.relative(rootDir, publicDir),
  filesToPublish,
  steps: [
    'Review generated public/ portal files.',
    'Run npm.cmd run validate.',
    'Confirm GitHub repository Settings > Pages > Source is set to GitHub Actions.',
    'Push to main in a later approved step to trigger .github/workflows/deploy-pages.yml.',
    'Record the page_url from the Actions run or Settings > Pages.'
  ],
  published: false,
  note: 'No files were uploaded. In V1.7, real publication still uses the GitHub Actions workflow introduced in V1.4 after a manual push and GitHub Pages configuration.'
};

const planPath = path.join(publishedSitesDir, `portal-publish-plan-${Date.now()}.json`);
fs.writeFileSync(planPath, JSON.stringify(plan, null, 2), 'utf8');

console.log('Publish dry-run completed. No files were published.');
console.log(`Plan: ${path.relative(rootDir, planPath)}`);
console.log('Files that would be published:');
for (const file of filesToPublish) {
  console.log(`- ${file.path} (${file.bytes} bytes)`);
}
console.log('Real publication in V1.7 still uses the GitHub Actions workflow introduced in V1.4 after a manual push and GitHub Pages configuration.');
