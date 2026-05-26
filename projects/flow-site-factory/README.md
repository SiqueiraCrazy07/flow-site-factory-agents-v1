# Project: FlowSite Factory

Projeto standalone para fabricar sites de fluxo operacional a partir de FlowSpecs.

## Estrutura

- `demos/logistics-demo/`: demo local de fluxo logistico.
- `../../registry/agents/`: agentes da fabrica.
- `../../runtime/flow-site-factory/`: runtime que orquestra a execucao.
- `../../orchestrator/workflows/`: workflow demo.

## Demo

```bash
npm run build:demo
```

Saida:

```text
projects/flow-site-factory/demos/logistics-demo/index.html
```

## Validacao

```bash
npm run validate
```

## Agentes

Os agentes sao deterministico nesta versao inicial. Eles nao chamam IA externa, nao dependem de backend e nao publicam conteudo real.
