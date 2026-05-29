# FlowSite Factory

FlowSite Factory Agents V1.7 e um modulo standalone para converter um FlowSpec JSON em uma pagina HTML de apresentacao operacional e em um portal web estatico publicavel.

A demo gerada usa o Standard UX Envios Layout Template, com tema claro/escuro e secoes visuais para fluxo, manual, arquitetura tecnica e insights. A V1.3 adicionou o Web Portal em `public/`, reunindo Factory Console, demo gerada e Knowledge Base. A V1.4 adicionou o workflow de GitHub Pages. A V1.5 adicionou o Autonomous GitHub Publisher Agent. A V1.6 adicionou o GitHub Setup Wizard. A V1.7 endurece o publisher para confirmar/criar o repositorio antes de qualquer push.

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
npm run build:portal
npm run validate
npm test
npm run kb:init
npm run kb:list
npm run publish:dry-run
npm run publish:auto:dry-run
npm run setup:github
```

## Factory Console, Site Gerado e Web Portal

- Factory Console: `projects/flow-site-factory/console/index.html`, usada para criar e baixar/copiar FlowSpecs.
- Generated Flow Site: `projects/flow-site-factory/demos/logistics-demo/index.html`, site executivo gerado a partir de FlowSpec validado.
- Web Portal: `public/index.html`, camada estatica publicavel que agrega Console, Demo, Knowledge Base e documentacao rapida.

## Standard UX Envios Layout Template

O `siteBuilderAgent` mantem o FlowSpec como fonte declarativa dos dados e renderiza o modelo padrao oficial:

- header institucional forte com titulo, subtitulo, objetivo, publico-alvo e botao de tema claro/escuro;
- abas no topo para as 3 paginas principais: Fluxo Executivo, Manual Operacional e Fluxo Técnico;
- aba Insights como complemento;
- Fluxo Executivo com raias, cards numerados, sistemas, atores e camada transversal de monitoramento/SLA quando houver dados;
- Manual Operacional com regras, SLAs, riscos, boas praticas derivadas, responsabilidades derivadas dos atores e sistemas envolvidos;
- Fluxo Técnico com canvas visual, nos clicaveis, conexoes rotuladas e painel lateral de detalhes.

## Web Portal

`npm run build:portal` cria:

- `public/index.html`;
- `public/console/index.html`;
- `public/demo/index.html`;
- `public/knowledge-base/index.html`;
- `public/assets/README.md`.

O portal e estatico, responsivo, coerente com o layout UX Envios e pronto para uma publicacao futura em GitHub Pages.

## Publicacao Dry-Run

`npm run publish:dry-run` nao publica nada. Ele valida a existencia dos arquivos em `public/`, lista os arquivos que seriam publicados e grava um plano em `runtime-data/flow-site-factory/published-sites/`.

Na V1.4, a publicacao real esperada sera via GitHub Actions.

## GitHub Pages Workflow

O arquivo `.github/workflows/deploy-pages.yml` roda em push na branch `main` e tambem por execucao manual (`workflow_dispatch`). Ele usa Node.js LTS, instala dependencias com `npm ci` quando houver `package-lock.json` ou `npm install` quando nao houver, executa:

```bash
npm run build:demo
npm run build:portal
npm run validate
```

Depois publica a pasta `public/` usando `actions/configure-pages`, `actions/upload-pages-artifact` e `actions/deploy-pages`.

Para usar no GitHub, configure `Settings > Pages > Source: GitHub Actions`. Depois do push na `main`, o link final aparece na aba Actions ou em `Settings > Pages`.

## Autonomous GitHub Publisher Agent

O agente `registry/agents/githubPublisherAgent.js` permite automatizar o preparo da publicacao no GitHub. Ele pode:

- validar `.env` e configuracao local;
- verificar se o repositorio existe;
- criar o repositorio quando necessario;
- configurar `remote origin`;
- garantir branch `main`;
- executar push;
- registrar planos e resultados em `runtime-data/flow-site-factory/published-sites/`.

Dry-run e o padrao. Sem `--execute`, o agente nao cria repositorio, nao altera remote e nao faz push. A execucao real exige:

```bash
npm run publish:auto:execute
```

Crie um `.env` local a partir de `.env.example`. Nunca commite `.env`; o `.gitignore` bloqueia `.env` e `.env.*`, preservando apenas `.env.example`. Tokens nao devem ser salvos em logs e qualquer exibicao deve ser mascarada.

O GitHub Pages continua usando o workflow da V1.4. Dependendo da conta e permissoes, pode ser necessario confirmar `Settings > Pages > Source: GitHub Actions` no GitHub.

### Publisher Hardening V1.7

Em `publish:auto:execute`, o agente agora valida o token via API, verifica o repositorio com `GET /repos/{owner}/{repo}`, cria com `POST /user/repos` se receber 404, verifica novamente e aborta se `repoExistsAfter` nao for verdadeiro.

O remote origin e configurado somente depois da confirmacao do repositorio e sempre no formato `https://github.com/{owner}/{repo}.git`, sem token. O push usa um header temporario do Git (`extraheader`) e registra apenas "git push executed with masked token header". Se esse metodo falhar, tenta o push normal com credenciais existentes; se o Git Credential Manager pedir browser, autentique uma vez e rode novamente.

Erros 401/403 indicam token invalido ou permissao insuficiente. O token nunca entra no remote, nos logs ou em `runtime-data/`.

## GitHub Setup Wizard

O modo mais simples de configurar a publicacao e:

```bash
npm.cmd run setup:github
```

O wizard usa `readline` nativo, le `.env` existente se houver, pergunta `GITHUB_OWNER`, `GITHUB_REPO`, `GITHUB_VISIBILITY` e `GITHUB_DEFAULT_BRANCH`, mostra a URL para criar token em `https://github.com/settings/tokens/new`, orienta scopes `repo` e `workflow`, pede o token no terminal local e salva apenas em `.env`.

O token nunca deve ser enviado no chat. O `.env` local e ignorado pelo Git. Ao final, o wizard roda `npm.cmd run publish:auto:dry-run` e mostra o proximo comando:

```bash
npm.cmd run publish:auto:execute
```

## Knowledge Base

A base fica em `memory/flow-site-factory/knowledge-base/`:

- `index.json`: indice dos fluxos salvos;
- `flows/`: copias de FlowSpecs validados;
- `templates.json`: modelos reutilizaveis;
- `field-guides.json`: guias de preenchimento por campo;
- `reusable-patterns.json`: padroes de sistemas, riscos, SLAs e perguntas.

## Limitacoes da V1.7

- A Console nao escreve arquivos diretamente no repositorio.
- Sugestoes sao deterministicas e dependem da base local.
- O portal e estatico.
- A publicacao real depende de `setup:github`, `.env`, `--execute`, permissoes do token e configuracao do GitHub Pages.
