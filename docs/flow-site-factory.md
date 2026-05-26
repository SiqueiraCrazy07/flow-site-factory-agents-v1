# FlowSite Factory

FlowSite Factory Agents V1 e um modulo standalone para converter um FlowSpec JSON em uma pagina HTML de apresentacao operacional.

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
3. `flowArchitectAgent` monta o modelo de apresentacao.
4. `insightAgent` gera observacoes pos-build.
5. `siteBuilderAgent` grava o `index.html` standalone.
6. `publisherAgent` salva apenas um plano dry-run.
7. O runtime registra logs e relatorios em `runtime-data/flow-site-factory/`.

## Comandos

```bash
npm run build:demo
npm run validate
npm test
```

## Validacao

O script `scripts/validate.js` valida a existencia dos arquivos principais, o JSON do FlowSpec, campos obrigatorios, conexoes e a presenca do HTML depois do build.

## Publicacao

Nao ha publicacao real nesta versao. O modo seguro cria um plano de publicacao em `runtime-data/flow-site-factory/published-sites/`. Para publicar futuramente, recomenda-se adicionar configuracao explicita de destino, revisao humana, auditoria do artefato e confirmacao antes de qualquer deploy.
