# Project: FlowSite Factory

Projeto standalone para fabricar sites de fluxo operacional a partir de FlowSpecs.

A V1.3 inclui Factory Console, Knowledge Base, site gerado no Standard UX Envios Layout Template e Web Portal estatico publicavel.

## Estrutura

- `demos/logistics-demo/`: demo local de fluxo logistico.
- `console/`: HTML standalone para criacao guiada de FlowSpecs.
- `../../public/`: portal estatico com Console, Demo e Knowledge Base.
- `../../registry/agents/`: agentes da fabrica.
- `../../runtime/flow-site-factory/`: runtime que orquestra a execucao.
- `../../orchestrator/workflows/`: workflow demo.
- `../../memory/flow-site-factory/knowledge-base/`: base local de fluxos, modelos, guias e padroes.

## Demo

```bash
npm run build:demo
```

Saida:

```text
projects/flow-site-factory/demos/logistics-demo/index.html
```

## Factory Console

```bash
npm run console
```

Abra `projects/flow-site-factory/console/index.html` no navegador. Preencha o formulario, revise o checklist, gere a previa e copie ou baixe o FlowSpec JSON.

## Web Portal

```bash
npm run build:portal
```

Saida:

```text
public/index.html
public/console/index.html
public/demo/index.html
public/knowledge-base/index.html
```

Factory Console cria o FlowSpec. Generated Flow Site apresenta o fluxo no padrao UX Envios. Web Portal agrega as duas experiencias e a Knowledge Base em uma camada estatica publicavel.

## Validacao

```bash
npm run validate
npm test
```

## Knowledge Base

```bash
npm run kb:init
npm run kb:list
```

Quando o runtime valida um FlowSpec, ele salva uma copia em `memory/flow-site-factory/knowledge-base/flows/` e atualiza `index.json`.

## Publicacao Dry-Run

```bash
npm run publish:dry-run
```

O dry-run nao publica nada. Ele valida `public/`, lista os arquivos que seriam publicados e grava um plano em `runtime-data/flow-site-factory/published-sites/`. A publicacao real no GitHub Pages fica para etapa posterior.
