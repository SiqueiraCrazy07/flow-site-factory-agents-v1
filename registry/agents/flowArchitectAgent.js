function buildFlowModel(flowSpec) {
  const lanesById = new Map((flowSpec.lanes || []).map((lane) => [lane.id, { ...lane, nodes: [] }]));

  for (const node of flowSpec.nodes || []) {
    const lane = lanesById.get(node.lane);
    if (lane) {
      lane.nodes.push(node);
    }
  }

  const nodesById = new Map((flowSpec.nodes || []).map((node) => [node.id, node]));
  const connections = (flowSpec.connections || []).map((connection, index) => ({
    id: `connection-${index + 1}`,
    ...connection,
    fromNode: nodesById.get(connection.from),
    toNode: nodesById.get(connection.to)
  }));

  return {
    summary: {
      title: flowSpec.title,
      subtitle: flowSpec.subtitle,
      objective: flowSpec.objective,
      audience: flowSpec.audience || []
    },
    lanes: Array.from(lanesById.values()),
    nodes: flowSpec.nodes || [],
    connections,
    systems: flowSpec.systems || [],
    actors: flowSpec.actors || [],
    rules: flowSpec.rules || [],
    slas: flowSpec.slas || [],
    risks: flowSpec.risks || [],
    improvementQuestions: flowSpec.improvementQuestions || []
  };
}

module.exports = {
  buildFlowModel
};
