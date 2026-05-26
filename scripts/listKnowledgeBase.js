const path = require('path');
const { listSavedFlows, paths } = require('../registry/agents/knowledgeBaseAgent');

const flows = listSavedFlows();

if (flows.length === 0) {
  console.log('No flows saved in the knowledge base yet.');
  console.log(`Directory: ${path.relative(paths.ROOT_DIR, paths.FLOWS_DIR)}`);
  process.exit(0);
}

console.log(`Saved flows: ${flows.length}`);
for (const flow of flows) {
  const tags = flow.tags && flow.tags.length > 0 ? ` [${flow.tags.join(', ')}]` : '';
  console.log(`- ${flow.title}${tags}`);
  console.log(`  savedAt: ${flow.savedAt}`);
  console.log(`  path: ${flow.path}`);
}
