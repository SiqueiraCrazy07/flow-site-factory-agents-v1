const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..', '..');
const KNOWLEDGE_BASE_DIR = path.join(ROOT_DIR, 'memory', 'flow-site-factory', 'knowledge-base');
const FLOWS_DIR = path.join(KNOWLEDGE_BASE_DIR, 'flows');
const INDEX_PATH = path.join(KNOWLEDGE_BASE_DIR, 'index.json');
const TEMPLATES_PATH = path.join(KNOWLEDGE_BASE_DIR, 'templates.json');
const FIELD_GUIDES_PATH = path.join(KNOWLEDGE_BASE_DIR, 'field-guides.json');
const REUSABLE_PATTERNS_PATH = path.join(KNOWLEDGE_BASE_DIR, 'reusable-patterns.json');

const DEFAULT_INDEX = {
  version: '1.1.0',
  updatedAt: null,
  flows: []
};

const DEFAULT_TEMPLATES = {
  version: '1.1.0',
  templates: []
};

const DEFAULT_FIELD_GUIDES = {
  version: '1.1.0',
  guides: {}
};

const DEFAULT_REUSABLE_PATTERNS = {
  version: '1.1.0',
  systems: [],
  risks: [],
  slas: [],
  improvementQuestions: []
};

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function readJsonIfExists(filePath, fallback) {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJson(filePath, data) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function ensureJsonFile(filePath, fallback) {
  if (!fs.existsSync(filePath)) {
    writeJson(filePath, fallback);
  }
}

function ensureKnowledgeBase() {
  ensureDir(FLOWS_DIR);
  ensureJsonFile(INDEX_PATH, DEFAULT_INDEX);
  ensureJsonFile(TEMPLATES_PATH, DEFAULT_TEMPLATES);
  ensureJsonFile(FIELD_GUIDES_PATH, DEFAULT_FIELD_GUIDES);
  ensureJsonFile(REUSABLE_PATTERNS_PATH, DEFAULT_REUSABLE_PATTERNS);

  return {
    knowledgeBaseDir: KNOWLEDGE_BASE_DIR,
    flowsDir: FLOWS_DIR,
    indexPath: INDEX_PATH,
    templatesPath: TEMPLATES_PATH,
    fieldGuidesPath: FIELD_GUIDES_PATH,
    reusablePatternsPath: REUSABLE_PATTERNS_PATH
  };
}

function toArray(value) {
  return Array.isArray(value) ? value : [];
}

function normalizeWord(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function wordsFrom(value) {
  return normalizeWord(value).split(/\s+/).filter((word) => word.length > 2);
}

function slugify(value) {
  const slug = normalizeWord(value).replace(/\s+/g, '-').replace(/^-+|-+$/g, '');
  return slug || 'flowspec';
}

function compactFlowForIndex(flowSpec, savedPath, savedAt) {
  const tags = toArray(flowSpec.tags).map(String).filter(Boolean);
  const systems = toArray(flowSpec.systems).map((system) => system.id || system.name).filter(Boolean);
  const actors = toArray(flowSpec.actors).map((actor) => actor.id || actor.name).filter(Boolean);
  const nodeLabels = toArray(flowSpec.nodes).map((node) => node.label || node.id).filter(Boolean);

  return {
    id: `${slugify(flowSpec.title)}-${Date.parse(savedAt)}`,
    title: flowSpec.title || 'Untitled FlowSpec',
    subtitle: flowSpec.subtitle || '',
    tags,
    systems,
    actors,
    nodeLabels,
    savedAt,
    path: path.relative(ROOT_DIR, savedPath)
  };
}

function loadKnowledgeBaseIndex() {
  ensureKnowledgeBase();
  return readJsonIfExists(INDEX_PATH, DEFAULT_INDEX);
}

function updateKnowledgeBaseIndex(flowRecord) {
  ensureKnowledgeBase();
  const index = loadKnowledgeBaseIndex();
  const flows = toArray(index.flows).filter((flow) => flow.id !== flowRecord.id);
  flows.push(flowRecord);
  const updatedIndex = {
    ...index,
    version: index.version || '1.1.0',
    updatedAt: new Date().toISOString(),
    flows
  };
  writeJson(INDEX_PATH, updatedIndex);
  return updatedIndex;
}

function saveFlowToKnowledgeBase(flowSpec) {
  ensureKnowledgeBase();
  const savedAt = new Date().toISOString();
  const recordId = `${slugify(flowSpec.title)}-${Date.parse(savedAt)}`;
  const flowPath = path.join(FLOWS_DIR, `${recordId}.json`);
  writeJson(flowPath, {
    savedAt,
    flowSpec
  });

  const flowRecord = compactFlowForIndex(flowSpec, flowPath, savedAt);
  const index = updateKnowledgeBaseIndex(flowRecord);

  return {
    flowPath,
    flowRecord,
    indexPath: INDEX_PATH,
    index
  };
}

function listSavedFlows() {
  const index = loadKnowledgeBaseIndex();
  return toArray(index.flows).slice().sort((a, b) => String(b.savedAt).localeCompare(String(a.savedAt)));
}

function overlapScore(leftValues, rightValues) {
  const left = new Set(toArray(leftValues).map(normalizeWord).filter(Boolean));
  const right = new Set(toArray(rightValues).map(normalizeWord).filter(Boolean));
  let score = 0;
  for (const value of left) {
    if (right.has(value)) score += 1;
  }
  return score;
}

function findSimilarFlows(flowSpec) {
  const titleWords = wordsFrom(flowSpec.title);
  const nodeLabels = toArray(flowSpec.nodes).map((node) => node.label || node.id);
  const flows = listSavedFlows();

  return flows
    .map((flow) => {
      const score =
        overlapScore(flowSpec.tags, flow.tags) * 4 +
        overlapScore(toArray(flowSpec.systems).map((system) => system.id || system.name), flow.systems) * 3 +
        overlapScore(toArray(flowSpec.actors).map((actor) => actor.id || actor.name), flow.actors) * 2 +
        overlapScore(titleWords, wordsFrom(flow.title)) +
        overlapScore(nodeLabels, flow.nodeLabels);

      return {
        ...flow,
        similarityScore: score
      };
    })
    .filter((flow) => flow.similarityScore > 0)
    .sort((a, b) => b.similarityScore - a.similarityScore)
    .slice(0, 5);
}

function suggestReusablePatterns(flowSpec) {
  ensureKnowledgeBase();
  const patterns = readJsonIfExists(REUSABLE_PATTERNS_PATH, DEFAULT_REUSABLE_PATTERNS);
  const templates = readJsonIfExists(TEMPLATES_PATH, DEFAULT_TEMPLATES);
  const tags = new Set(toArray(flowSpec.tags).map(normalizeWord));
  const titleWords = new Set(wordsFrom(flowSpec.title));

  const matchedTemplates = toArray(templates.templates)
    .map((template) => {
      const templateTags = toArray(template.tags).map(normalizeWord);
      const score = templateTags.filter((tag) => tags.has(tag) || titleWords.has(tag)).length;
      return { ...template, score };
    })
    .filter((template) => template.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return {
    templates: matchedTemplates,
    systems: toArray(patterns.systems).slice(0, 5),
    risks: toArray(patterns.risks).slice(0, 5),
    slas: toArray(patterns.slas).slice(0, 5),
    improvementQuestions: toArray(patterns.improvementQuestions).slice(0, 7)
  };
}

module.exports = {
  ensureKnowledgeBase,
  saveFlowToKnowledgeBase,
  loadKnowledgeBaseIndex,
  listSavedFlows,
  findSimilarFlows,
  suggestReusablePatterns,
  updateKnowledgeBaseIndex,
  paths: {
    ROOT_DIR,
    KNOWLEDGE_BASE_DIR,
    FLOWS_DIR,
    INDEX_PATH,
    TEMPLATES_PATH,
    FIELD_GUIDES_PATH,
    REUSABLE_PATTERNS_PATH
  }
};
