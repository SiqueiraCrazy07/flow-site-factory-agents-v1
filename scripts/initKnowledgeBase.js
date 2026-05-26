const path = require('path');
const { ensureKnowledgeBase, paths } = require('../registry/agents/knowledgeBaseAgent');

const result = ensureKnowledgeBase();

console.log('Knowledge base initialized.');
console.log(`Directory: ${path.relative(paths.ROOT_DIR, result.knowledgeBaseDir)}`);
console.log(`Index: ${path.relative(paths.ROOT_DIR, result.indexPath)}`);
console.log(`Flows: ${path.relative(paths.ROOT_DIR, result.flowsDir)}`);
