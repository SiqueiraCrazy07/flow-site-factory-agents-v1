function validateFlowSpec(flowSpec) {
  const errors = [];
  const warnings = [];

  if (!flowSpec || typeof flowSpec !== 'object') {
    return {
      ok: false,
      errors: ['FlowSpec must be a JSON object.'],
      warnings: []
    };
  }

  if (!flowSpec.title) errors.push('FlowSpec title is required.');
  if (!Array.isArray(flowSpec.lanes) || flowSpec.lanes.length === 0) errors.push('FlowSpec lanes must not be empty.');
  if (!Array.isArray(flowSpec.nodes) || flowSpec.nodes.length === 0) errors.push('FlowSpec nodes must not be empty.');

  const nodeIds = new Set((flowSpec.nodes || []).map((node) => node.id));
  const laneIds = new Set((flowSpec.lanes || []).map((lane) => lane.id));

  for (const node of flowSpec.nodes || []) {
    if (!node.id) errors.push('Every node must have an id.');
    if (!node.label) warnings.push(`Node ${node.id || '(missing id)'} has no label.`);
    if (node.lane && !laneIds.has(node.lane)) errors.push(`Node ${node.id} references unknown lane ${node.lane}.`);
  }

  for (const connection of flowSpec.connections || []) {
    if (!nodeIds.has(connection.from)) errors.push(`Connection from ${connection.from} references an unknown node.`);
    if (!nodeIds.has(connection.to)) errors.push(`Connection to ${connection.to} references an unknown node.`);
  }

  for (const field of ['systems', 'actors', 'rules', 'slas', 'risks', 'improvementQuestions']) {
    if (!Array.isArray(flowSpec[field])) warnings.push(`FlowSpec ${field} should be an array.`);
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings
  };
}

module.exports = {
  validateFlowSpec
};
