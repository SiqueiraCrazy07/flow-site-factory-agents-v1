function generateInsights(flowModel, validationReport) {
  const laneLoad = flowModel.lanes.map((lane) => ({
    lane: lane.name,
    nodeCount: lane.nodes.length
  }));

  const busiestLane = laneLoad.reduce((current, lane) => {
    if (!current || lane.nodeCount > current.nodeCount) return lane;
    return current;
  }, null);

  const insights = [
    {
      title: 'Ponto de maior concentracao operacional',
      detail: busiestLane
        ? `${busiestLane.lane} concentra ${busiestLane.nodeCount} etapa(s), exigindo monitoramento mais proximo.`
        : 'Nao foi possivel calcular concentracao por raia.'
    },
    {
      title: 'Qualidade estrutural do FlowSpec',
      detail: validationReport.ok
        ? 'O FlowSpec passou pelas validacoes estruturais obrigatorias.'
        : 'O FlowSpec precisa de ajustes antes de ser usado em apresentacoes.'
    },
    {
      title: 'Perguntas de melhoria',
      detail: `${flowModel.improvementQuestions.length} pergunta(s) foram preservadas para orientar a proxima iteracao operacional.`
    }
  ];

  return {
    generatedAt: new Date().toISOString(),
    insights,
    recommendedNextActions: [
      'Adicionar metricas reais por etapa quando houver integracao com dados operacionais.',
      'Definir owners para alertas automaticos em eventos de atraso.',
      'Evoluir o publisher dry-run para um processo aprovado de publicacao controlada.'
    ]
  };
}

module.exports = {
  generateInsights
};
