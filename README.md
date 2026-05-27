# FlowSite Factory Agents V1.4

Modulo standalone para gerar sites de fluxo operacional a partir de um FlowSpec JSON declarativo.

Esta versao segue a estrutura conceitual de agentes do Rafael AI Agents, mas nao depende do projeto principal, nao publica nada e nao executa integracoes destrutivas.

## Objetivo

Transformar um FlowSpec em uma pagina HTML pronta para apresentacao, contendo:

- fluxo executivo;
- manual operacional;
- fluxo tecnico;
- regras, SLAs e riscos;
- insights pos-build.

A V1.1 inclui Factory Console e Knowledge Base. A V1.2 define o Standard UX Envios Layout Template como modelo oficial do site gerado. A V1.3 adiciona um Web Portal estatico em `public/`. A V1.4 prepara o deploy real via GitHub Actions e GitHub Pages, sem publicar automaticamente nesta etapa.

## Como Rodar

```bash
npm run build:demo
npm run build:portal
npm run validate
npm test
npm run kb:init
npm run kb:list
npm run publish:dry-run
```

Para gerar a demo local:

```bash
npm run demo
```

O arquivo gerado fica em `projects/flow-site-factory/demos/logistics-demo/index.html`.

Para abrir a Factory Console:

```bash
npm run console
```

Para gerar o portal web estatico:

```bash
npm run build:portal
```

O portal fica em `public/index.html`, com Console em `public/console/index.html`, demo em `public/demo/index.html` e Knowledge Base em `public/knowledge-base/index.html`.

## Arquitetura

- `projects/flow-site-factory/demos/logistics-demo/flowspec.json`: FlowSpec declarativo da demo logistica.
- `projects/flow-site-factory/console/index.html`: Factory Console standalone para criar FlowSpecs.
- `public/`: Web Portal estatico publicavel.
- `registry/agents/`: agentes deterministicos em CommonJS.
- `runtime/flow-site-factory/flowSiteRuntime.js`: runtime standalone que carrega, valida, gera, registra, salva na knowledge base e produz insights.
- `runtime-data/flow-site-factory/`: logs, relatorios e planos dry-run de publicacao.
- `memory/flow-site-factory/knowledge-base/`: indice, modelos, guias, padroes reutilizaveis e copias de FlowSpecs validados.

## Factory Console x Generated Flow Site x Web Portal

Factory Console e a ferramenta de criacao: ajuda uma pessoa a preencher campos, revisar checklist, ver sugestoes e gerar o FlowSpec JSON.

Generated Flow Site e o resultado final: uma pagina standalone de apresentacao executiva criada a partir de um FlowSpec validado.

Web Portal e a camada estatica publicavel: agrupa links para criar fluxograma, ver demo gerada, consultar Knowledge Base e ler documentacao rapida.

## Standard UX Envios Layout Template

O layout oficial e inspirado no exemplo UX Envios. Ele padroniza header institucional, abas no topo, dark mode, fluxo executivo em raias, manual operacional com cards estruturados e fluxo tecnico com canvas, nos clicaveis, conexoes e painel de detalhes.

As 3 paginas principais sao:

- Fluxo Executivo: objetivo, publico, raias, cards numerados, sistemas, atores e monitoramento/SLA.
- Manual Operacional: regras, SLAs, riscos, boas praticas derivadas, responsabilidades e sistemas.
- Fluxo Técnico: canvas visual, nos em sequencia, labels de conexao e painel lateral com detalhes do no selecionado.

Insights e uma aba complementar pos-entrega.

## Portal e Publicacao Dry-Run

`npm run build:portal` gera a pasta `public/` sem apagar arquivos fora dela. `npm run publish:dry-run` valida os arquivos publicaveis e cria um plano em `runtime-data/flow-site-factory/published-sites/`, sem fazer upload.

## Deploy via GitHub Pages

O workflow `.github/workflows/deploy-pages.yml` publica a pasta `public/` usando GitHub Actions oficiais. Ele roda em push para `main` e tambem pode ser executado manualmente por `workflow_dispatch`.

No GitHub, configure `Settings > Pages > Source: GitHub Actions`. Depois de um push na `main`, o workflow instala dependencias, roda `npm run build:demo`, `npm run build:portal`, `npm run validate` e publica `public/`.

O link final aparece na aba Actions, no output `page_url`, ou em `Settings > Pages`.

## Knowledge Base

Depois que o runtime valida um FlowSpec, ele salva uma copia em `memory/flow-site-factory/knowledge-base/flows/` e atualiza `memory/flow-site-factory/knowledge-base/index.json`. Fluxos antigos podem ser listados com `npm run kb:list` e usados como referencia para novos fluxos.

A similaridade e deterministica, baseada em tags, sistemas, atores, palavras do titulo e etapas parecidas. Nao ha chamada a IA externa.

## Limitacoes da V1.4

A Console e standalone e nao grava diretamente no repositorio. O portal e estatico. A publicacao real depende de push manual, configuracao de GitHub Pages e execucao do workflow no GitHub.
