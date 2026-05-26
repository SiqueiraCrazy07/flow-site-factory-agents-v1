# Factory Console

A Factory Console e uma pagina HTML standalone para criar FlowSpecs no navegador.

Abra `projects/flow-site-factory/console/index.html` em um browser, preencha o formulario guiado e use os botoes para copiar ou baixar o JSON gerado.

## Como preencher

- Nome, subtitulo e objetivo explicam o fluxo.
- Publico, sistemas e atores indicam quem usa, opera e decide.
- Etapas usam o formato `id | label | raia | tipo | sistema | ator | descricao curta`.
- Conexoes usam `etapa_origem | etapa_destino | label da conexao`.
- Regras, SLAs, riscos e perguntas de melhoria ajudam a transformar o fluxo em material reutilizavel.

## Persistencia

Por ser HTML standalone, a Console nao grava diretamente no repositorio. Baixe ou copie o FlowSpec JSON e coloque-o na pasta usada pelo runtime. Quando o runtime validar o FlowSpec, ele salva uma copia em `memory/flow-site-factory/knowledge-base/flows/` e atualiza o indice da knowledge base.

## Console x site gerado

- Factory Console: interface para criar e revisar o FlowSpec.
- Generated Flow Site: apresentacao executiva gerada pelo `siteBuilderAgent` a partir de um FlowSpec validado.

## Reutilizacao

Fluxos antigos ficam indexados na knowledge base. Eles podem ser consultados com `npm run kb:list` e usados como referencia para tags, sistemas, atores, riscos, SLAs e perguntas de melhoria.

## Limitacoes

A V1.1 nao usa IA externa e nao salva arquivos diretamente a partir do navegador. A persistencia real acontece quando o runtime processa um FlowSpec validado.
