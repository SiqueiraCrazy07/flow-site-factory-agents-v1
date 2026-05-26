# FlowSite Factory Agents V1.1

Modulo standalone para gerar sites de fluxo operacional a partir de um FlowSpec JSON declarativo.

Esta versao segue a estrutura conceitual de agentes do Rafael AI Agents, mas nao depende do projeto principal, nao publica nada e nao executa integracoes destrutivas.

## Objetivo

Transformar um FlowSpec em uma pagina HTML pronta para apresentacao, contendo:

- fluxo executivo;
- manual operacional;
- fluxo tecnico;
- regras, SLAs e riscos;
- insights pos-build.

A V1.1 tambem inclui uma Factory Console para montar FlowSpecs no navegador e uma knowledge base local para armazenar fluxos validados e reutiliza-los como referencia.

## Como Rodar

```bash
npm run build:demo
npm run validate
npm test
npm run kb:init
npm run kb:list
```

Para gerar a demo local:

```bash
npm run demo
```

O arquivo gerado fica em:

```text
projects/flow-site-factory/demos/logistics-demo/index.html
```

Para abrir a Factory Console:

```bash
npm run console
```

O comando mostra o caminho de `projects/flow-site-factory/console/index.html`. Abra esse HTML no navegador, preencha o formulario guiado, gere a previa do FlowSpec e copie ou baixe o JSON.

## Arquitetura

- `projects/flow-site-factory/demos/logistics-demo/flowspec.json`: FlowSpec declarativo da demo logistica.
- `projects/flow-site-factory/console/index.html`: Factory Console standalone para criar FlowSpecs.
- `registry/agents/`: agentes deterministicos em CommonJS.
- `runtime/flow-site-factory/flowSiteRuntime.js`: runtime standalone que carrega, valida, gera, registra, salva na knowledge base e produz insights.
- `orchestrator/workflows/flowSiteFactory.workflow.js`: workflow demo.
- `runtime-data/flow-site-factory/`: logs, relatorios e planos dry-run de publicacao.
- `memory/flow-site-factory/`: historico de melhoria pos-build e knowledge base.
- `memory/flow-site-factory/knowledge-base/`: indice, modelos, guias, padroes reutilizaveis e copias de FlowSpecs validados.

## Agentes

- `intakeAgent`: carrega FlowSpec de arquivo e normaliza dados vindos da Console.
- `knowledgeBaseAgent`: inicializa a base, salva fluxos, lista registros e calcula similaridade deterministica.
- `validationAgent`: valida estrutura e referencias.
- `flowArchitectAgent`: organiza raias, nos e conexoes.
- `siteBuilderAgent`: gera HTML standalone com Tailwind, React e Babel via CDN.
- `insightAgent`: gera insights deterministico pos-build.
- `publisherAgent`: cria somente plano de publicacao em modo seguro dry-run.

## Factory Console x Generated Flow Site

Factory Console e a ferramenta de criacao: ajuda uma pessoa a preencher campos, revisar checklist, ver sugestoes e gerar o FlowSpec JSON.

Generated Flow Site e o resultado final: uma pagina standalone de apresentacao executiva criada a partir de um FlowSpec validado.

## Knowledge Base

Depois que o runtime valida um FlowSpec, ele salva uma copia em `memory/flow-site-factory/knowledge-base/flows/` e atualiza `memory/flow-site-factory/knowledge-base/index.json`. Fluxos antigos podem ser listados com `npm run kb:list` e usados como referencia para novos fluxos.

A similaridade da V1.1 e deterministica, baseada em tags, sistemas, atores, palavras do titulo e etapas parecidas. Nao ha chamada a IA externa.

## Limitacoes da V1.1

A Console e standalone e nao grava diretamente no repositorio. Para persistir, copie ou baixe o JSON e rode o runtime com o FlowSpec na pasta esperada. As sugestoes dependem dos exemplos e padroes salvos localmente.

## Publicacao Futura

A publicacao real ainda nao foi implementada. O `publisherAgent` apenas grava um plano em `runtime-data/flow-site-factory/published-sites/`. Uma versao futura pode conectar esse plano a um processo aprovado de deploy estatico, com revisao humana, destino configurado e registro da URL publicada.
