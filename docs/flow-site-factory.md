# FlowSite Factory

FlowSite Factory Agents V1.2 e um modulo standalone para converter um FlowSpec JSON em uma pagina HTML de apresentacao operacional. A demo gerada usa o Standard UX Envios Layout Template, com tema claro/escuro e secoes visuais para fluxo, manual, arquitetura tecnica e insights.

A V1.1 adicionou a Factory Console e a Knowledge Base. A Console ajuda uma pessoa a montar um FlowSpec no navegador. A Knowledge Base salva fluxos validados para reutilizacao futura.

A V1.2 padroniza o modelo visual oficial inspirado no layout UX Envios. Todo FlowSpec valido gera 3 paginas principais: Fluxo Executivo, Manual Operacional e Fluxo Técnico. Insights permanece como aba complementar.

## FlowSpec

O FlowSpec da demo fica em `projects/flow-site-factory/demos/logistics-demo/flowspec.json` e contem:

- `title`, `subtitle`, `audience`, `objective`;
- `systems` e `actors`;
- `rules`, `slas`, `risks`;
- `lanes`, `nodes`, `connections`;
- `improvementQuestions`.

## Pipeline

1. `intakeAgent` le o JSON.
2. `validationAgent` verifica campos obrigatorios e referencias entre conexoes e nos.
3. `knowledgeBaseAgent` salva uma copia validada em `memory/flow-site-factory/knowledge-base/flows/` e atualiza o indice.
4. `flowArchitectAgent` monta o modelo de apresentacao.
5. `insightAgent` gera observacoes pos-build.
6. `siteBuilderAgent` grava o `index.html` standalone.
7. `publisherAgent` salva apenas um plano dry-run.
8. O runtime registra logs e relatorios em `runtime-data/flow-site-factory/`.

## Comandos

```bash
npm run build:demo
npm run validate
npm test
npm run kb:init
npm run kb:list
```

Para localizar a Factory Console:

```bash
npm run console
```

## Validacao

O script `scripts/validate.js` valida a existencia dos arquivos principais, o JSON do FlowSpec, campos obrigatorios, conexoes e a presenca do HTML depois do build.

## Standard UX Envios Layout Template

O `siteBuilderAgent` mantem o FlowSpec como fonte declarativa dos dados e renderiza o modelo padrao oficial:

- header institucional forte com titulo, subtitulo, objetivo, publico-alvo e botao de tema claro/escuro;
- abas no topo para as 3 paginas principais: Fluxo Executivo, Manual Operacional e Fluxo Técnico;
- aba Insights como complemento;
- Fluxo Executivo com raias, cards numerados, sistemas, atores e camada transversal de monitoramento/SLA quando houver dados;
- Manual Operacional com regras, SLAs, riscos, boas praticas derivadas, responsabilidades derivadas dos atores e sistemas envolvidos;
- Fluxo Técnico com canvas visual, nos clicaveis, conexoes rotuladas e painel lateral de detalhes;
- footer indicando geracao pelo FlowSite Factory Agents V1.

## Factory Console

A Factory Console fica em `projects/flow-site-factory/console/index.html` e e um HTML standalone com Tailwind CDN, React CDN e Babel CDN.

Ela e a ferramenta de criacao. A pessoa preenche nome do projeto, subtitulo, objetivo, publico, sistemas, atores, etapas, conexoes, regras, SLAs, riscos, perguntas de melhoria e tags. A pagina mostra um checklist, sugestoes baseadas em exemplos locais, previa do FlowSpec, botao para copiar JSON e botao para baixar JSON.

A Console tambem explica que os dados preenchidos alimentam automaticamente as 3 paginas principais do site padrao: Fluxo Executivo, Manual Operacional e Fluxo Técnico.

Como a Console e standalone, ela nao grava diretamente no repositorio. Para persistir um fluxo, copie ou baixe o FlowSpec e use o runtime/agentes com esse JSON na pasta correta.

## Knowledge Base

A base fica em `memory/flow-site-factory/knowledge-base/`:

- `index.json`: indice dos fluxos salvos;
- `flows/`: copias de FlowSpecs validados;
- `templates.json`: modelos reutilizaveis;
- `field-guides.json`: guias de preenchimento por campo;
- `reusable-patterns.json`: padroes de sistemas, riscos, SLAs e perguntas.

O `knowledgeBaseAgent` oferece inicializacao, listagem, salvamento, busca de similares e sugestoes deterministicas. A similaridade usa tags, sistemas, atores, palavras do titulo e etapas parecidas. Nao ha IA externa nesta versao.

## Factory Console x Generated Flow Site

Factory Console e a interface para criar o FlowSpec. Generated Flow Site e o site executivo final gerado a partir de um FlowSpec validado.

## Limitacoes da V1.2

- A Console nao escreve arquivos diretamente no repositorio.
- Sugestoes sao deterministicas e dependem da base local.
- A publicacao continua sendo dry-run.
- O FlowSpec precisa passar pela validacao antes de virar site e antes de ser salvo pela rotina principal.

## Publicacao

Nao ha publicacao real nesta versao. O modo seguro cria um plano de publicacao em `runtime-data/flow-site-factory/published-sites/`. Para publicar futuramente, recomenda-se adicionar configuracao explicita de destino, revisao humana, auditoria do artefato e confirmacao antes de qualquer deploy.
