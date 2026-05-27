# Project: FlowSite Factory

Projeto standalone para fabricar sites de fluxo operacional a partir de FlowSpecs.

A V1 gera uma demo HTML standalone com visual executivo, abas de navegacao e alternancia de tema claro/escuro.

A V1.1 adiciona a Factory Console para criar FlowSpecs no navegador e a Knowledge Base para salvar fluxos validados como referencia reutilizavel.

A V1.2 define o Standard UX Envios Layout Template como modelo visual oficial. Todo FlowSpec valido gera 3 paginas principais: Fluxo Executivo, Manual Operacional e Fluxo Técnico. Insights continua como aba complementar.

## Estrutura

- `demos/logistics-demo/`: demo local de fluxo logistico.
- `console/`: HTML standalone para criacao guiada de FlowSpecs.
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

A Console e diferente do site gerado: ela cria o FlowSpec. O site gerado apresenta o fluxo em formato executivo.

Depois do preenchimento, os dados da Console alimentam automaticamente as 3 paginas principais do site padrao: Fluxo Executivo, Manual Operacional e Fluxo Técnico.

## Validacao

```bash
npm run validate
```

## Knowledge Base

```bash
npm run kb:init
npm run kb:list
```

Quando o runtime valida um FlowSpec, ele salva uma copia em `memory/flow-site-factory/knowledge-base/flows/` e atualiza `index.json`. Esses registros podem orientar novos fluxos por tags, sistemas, atores e etapas parecidas.

## Agentes

Os agentes sao deterministico nesta versao inicial. Eles nao chamam IA externa, nao dependem de backend e nao publicam conteudo real.

Limitacoes da V1.2: a Console nao persiste diretamente no repositorio, as sugestoes sao locais e deterministicamente calculadas, e a publicacao continua em modo dry-run.
