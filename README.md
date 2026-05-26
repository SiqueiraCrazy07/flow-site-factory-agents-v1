# FlowSite Factory Agents V1

Modulo standalone para gerar sites de fluxo operacional a partir de um FlowSpec JSON declarativo.

Esta primeira versao segue a estrutura conceitual de agentes do Rafael AI Agents, mas nao depende do projeto principal, nao publica nada e nao executa integracoes destrutivas.

## Objetivo

Transformar um FlowSpec em uma pagina HTML pronta para apresentacao, contendo:

- fluxo executivo;
- manual operacional;
- fluxo tecnico;
- regras, SLAs e riscos;
- insights pos-build.

## Como Rodar

```bash
npm run build:demo
npm run validate
npm test
```

Para gerar a demo local:

```bash
npm run demo
```

O arquivo gerado fica em:

```text
projects/flow-site-factory/demos/logistics-demo/index.html
```

## Arquitetura

- `projects/flow-site-factory/demos/logistics-demo/flowspec.json`: FlowSpec declarativo da demo logistica.
- `registry/agents/`: agentes deterministico em CommonJS.
- `runtime/flow-site-factory/flowSiteRuntime.js`: runtime standalone que carrega, valida, gera, registra e produz insights.
- `orchestrator/workflows/flowSiteFactory.workflow.js`: workflow demo.
- `runtime-data/flow-site-factory/`: logs, relatorios e planos dry-run de publicacao.
- `memory/flow-site-factory/`: historico de melhoria pos-build.

## Agentes

- `intakeAgent`: carrega o FlowSpec.
- `validationAgent`: valida estrutura e referencias.
- `flowArchitectAgent`: organiza raias, nos e conexoes.
- `siteBuilderAgent`: gera HTML standalone com Tailwind, React e Babel via CDN.
- `insightAgent`: gera insights deterministico pos-build.
- `publisherAgent`: cria somente plano de publicacao em modo seguro dry-run.

## Publicacao Futura

A publicacao real ainda nao foi implementada. O `publisherAgent` apenas grava um plano em `runtime-data/flow-site-factory/published-sites/`. Uma versao futura pode conectar esse plano a um processo aprovado de deploy estatico, com revisao humana, destino configurado e registro da URL publicada.
