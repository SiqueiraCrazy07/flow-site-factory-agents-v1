# Logistics Demo

Demo mockada de um fluxo logistico:

```text
pedido aprovado -> nota fiscal -> etiqueta -> seller prepara -> coleta -> hub -> triagem -> last mile -> cliente final
```

## Arquivos

- `flowspec.json`: definicao declarativa do fluxo.
- `index.html`: site standalone gerado pelo build.

## Gerar Demo

Na raiz do repositorio:

```bash
npm run build:demo
```

## Validar

```bash
npm run validate
npm test
```

## Publicacao

Esta demo nao publica nada. O publisher da V1 opera somente em dry-run e salva um plano de publicacao em `runtime-data/flow-site-factory/published-sites/`.
