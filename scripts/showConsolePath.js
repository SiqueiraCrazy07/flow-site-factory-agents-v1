const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const consolePath = path.join(rootDir, 'projects', 'flow-site-factory', 'console', 'index.html');

console.log('Factory Console HTML:');
console.log(path.relative(rootDir, consolePath));
console.log('Open this file in a browser to create and download a FlowSpec JSON.');
