const fs = require('fs');
const path = require('path');

function loadFlowSpec(flowSpecPath) {
  const resolvedPath = path.resolve(flowSpecPath);
  const raw = fs.readFileSync(resolvedPath, 'utf8');
  const flowSpec = normalizeFlowSpec(JSON.parse(raw));

  return {
    flowSpec,
    metadata: {
      sourcePath: flowSpecPath,
      title: flowSpec.title || 'Untitled FlowSpec',
      loadedAt: new Date().toISOString()
    }
  };
}

function splitTextList(value) {
  if (Array.isArray(value)) return value;
  if (typeof value !== 'string') return [];
  return value
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function slugify(value, fallback) {
  const slug = String(value || fallback || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return slug || fallback;
}

function normalizeSystem(system, index) {
  if (typeof system === 'string') {
    return {
      id: slugify(system, `system_${index + 1}`),
      name: system,
      owner: 'A definir',
      purpose: 'A definir'
    };
  }
  const name = system.name || system.id || `Sistema ${index + 1}`;
  return {
    id: system.id || slugify(name, `system_${index + 1}`),
    name,
    owner: system.owner || 'A definir',
    purpose: system.purpose || system.description || 'A definir'
  };
}

function normalizeActor(actor, index) {
  if (typeof actor === 'string') {
    return {
      id: slugify(actor, `actor_${index + 1}`),
      name: actor,
      responsibility: 'A definir'
    };
  }
  const name = actor.name || actor.id || `Ator ${index + 1}`;
  return {
    id: actor.id || slugify(name, `actor_${index + 1}`),
    name,
    responsibility: actor.responsibility || actor.description || 'A definir'
  };
}

function normalizeFlowSpec(rawFlowSpec) {
  const source = rawFlowSpec || {};
  const title = source.title || source.projectName || source.name || 'Untitled FlowSpec';
  const audience = splitTextList(source.audience || source.publico || source.public);
  const tags = splitTextList(source.tags);
  const systems = (Array.isArray(source.systems) ? source.systems : []).map(normalizeSystem);
  const actors = (Array.isArray(source.actors) ? source.actors : []).map(normalizeActor);
  const nodes = Array.isArray(source.nodes) ? source.nodes : [];
  const lanes = Array.isArray(source.lanes) && source.lanes.length > 0
    ? source.lanes
    : Array.from(new Set(nodes.map((node) => node.lane).filter(Boolean))).map((laneId) => ({
        id: laneId,
        name: laneId
      }));

  return {
    ...source,
    title,
    subtitle: source.subtitle || '',
    audience,
    objective: source.objective || '',
    systems,
    actors,
    rules: Array.isArray(source.rules) ? source.rules : [],
    slas: Array.isArray(source.slas) ? source.slas : [],
    lanes,
    nodes,
    connections: Array.isArray(source.connections) ? source.connections : [],
    risks: Array.isArray(source.risks) ? source.risks : [],
    improvementQuestions: splitTextList(source.improvementQuestions),
    tags
  };
}

function loadFlowSpecFromFile(flowSpecPath) {
  return loadFlowSpec(flowSpecPath);
}

function prepareFlowSpecForKnowledgeBase(flowSpec) {
  return normalizeFlowSpec(flowSpec);
}

module.exports = {
  loadFlowSpec,
  loadFlowSpecFromFile,
  normalizeFlowSpec,
  prepareFlowSpecForKnowledgeBase
};
