# Idiomas: como o app troca de língua e como se adiciona uma

> **Dono:** doc-bibliotecario · **Data:** 29/12/2026 (delta `c8c639d0..8aba8c29`); anterior: 01/12/2026 (PR E+F do desenho `product/localizacao/10-desenho-troca-de-idioma.md`) · **Estado:** verificado em 29/12/2026 por doc-verificador (só as passagens do delta c8c639d0..8aba8c29); anterior: nenhum carimbo
> **Verificação:** `npm run i18n:validar` e `npx vitest run src/i18nValidar.contract.test.ts src/utils/i18nKeys.contract.test.ts`
> **Não cobre:** a tradução em si (glossário e voz estão em `product/localizacao/`) e o chat/IA.
> **Precedência:** código > teste > `CLAUDE.md` > este documento.

## Como o idioma é escolhido
Ordem em `carregarIdiomaExtra` (`src/utils/i18nLoader.ts`): **preferência salva** (`lerIdiomaExtra`) > **idioma do aparelho** (`navigator.languages`, mapeado por `mapearAparelho`; só idioma habilitado, e nunca a quem já escolheu PT/EN ou um extra) > **inglês**. PT segue como sempre: só quando o aparelho/escolha é PT (`resolveLanguage`). O seletor das Configurações lista apenas idiomas com `habilitado: true`: em 29/12/2026, `es-419`, `ja-JP`, `zh-Hans`, `zh-Hant` e `ru`; `fr-FR`, `ko-KR` e `de-DE` estão `false` (`IDIOMAS`, `src/utils/idiomas.ts`). Os três desligados não têm JSON em `src/locales/`. Com extra ativo, o efetivo é EN nos ternários fora de `tx()` (`idiomaEfetivo`).

## tx() e pick()
`tx(pt, en, ctx?)` (`src/utils/i18n.ts`) devolve PT ou EN; com um idioma extra ativo consulta o dicionário pela chave `en` (ou `en##ctx` quando o mesmo inglês tem dois sentidos) e cai no inglês se faltar: nunca chave crua. `pick(item, campo)` faz o mesmo para catálogos (`namePt`/`nameEn` ou `{ pt, en }`); `txEn(en)` traduz um texto inglês de catálogo quando há idioma extra ativo. Os textos têm de ser **literais** (o validador coleta as chaves lendo o código). Interpolação: `{n}` nos dois textos e `.replace` no resultado.

## Plural
`txPlural(n, { one, other }, { one, other }, ctx?)` (`src/utils/i18n.ts`): os quatro textos literais, `{n}` dentro do texto. Sem idioma extra usa `Intl.PluralRules` de pt-BR/en-US (igual a `n === 1` para inteiros; em pt-BR o 0 é `one`, "0 dia"). Com idioma extra a categoria vem do `Intl.PluralRules` do idioma e a chave do dicionário é `<en.other>[##ctx]##plural:<categoria>` (`zero`, `one`, `two`, `few`, `many`, `other`), com os mesmos placeholders da base. Ordem de busca: a categoria, `##plural:other`, a chave normal de `tx` (`en.one`/`en.other`) e o inglês; `{n}` vira o número formatado. Exemplo (`ru.json`, base `{n} days`): `"{n} days##plural:one": "{n} день"`, `"{n} days##plural:few": "{n} дня"`, `"{n} days##plural:many": "{n} дней"`. O validador aceita essas chaves e não as acusa como sem uso. Usam `txPlural` (em 29/12/2026) `src/components/MonthlyRetroModal.tsx` e `src/utils/currencies.ts` (⚰️ "nenhum texto usa ainda").

## Onde ficam os dicionários
`src/locales/<código>.json`, um objeto `{ "inglês[##ctx]": "tradução" }`. Cada idioma é um chunk lazy (`import.meta.glob`): só o ativo é baixado, a entrada do app não cresce. A pré-carga ocorre ao abrir o seletor; o chunk entra no cache do service worker ao ser pedido e `locales/` fica fora do `prefetch-index.json`.

## Como adicionar um idioma
1. Registrar em `IDIOMAS` (`src/utils/idiomas.ts`) com **`habilitado: false`**: só o dono liga, depois de revisar a tradução.
2. Criar `src/locales/<código>.json` (o nome do arquivo é o `codigo` registrado).
3. Rodar `npm run i18n:validar`. Falha (e o CI barra): JSON inválido, valor vazio, `##` no valor, placeholders `{x}`, tags HTML, emoji, espaço inicial/final ou `\n` diferentes da chave em inglês, código fora de `IDIOMAS`. Chave que o código não usa mais só **avisa** (a conversão para `tx()` é parcial). A saída traz a tabela de cobertura (chaves do dicionário × chaves `tx()` do código).
4. Pré-visualizar com `?locale=<código>` (dev ou `VITE_I18N_PREVIEW=1`).

## Troca ao vivo
Sem recarregar: o lookup novo só substitui o antigo quando o chunk terminou de carregar (sem flash; falha de rede mantém o idioma anterior). A árvore de telas é remontada com `key` por versão de idioma, **abaixo** dos providers de jogo: o estado do jogo e o save ficam; estado efêmero de tela (modal aberto, campo digitado) reinicia.

## Formatos, fontes, pseudo-idioma
- **Intl:** número, data, plural e lista passam por `src/utils/formato.ts` com o código do idioma ativo; não usar `toLocale*` solto em tela nova.
- **Fontes CJK:** pilha do sistema no fim do `font-family` por `:lang(ja)`, `:lang(zh-Hans)`, `:lang(zh-Hant)`, `:lang(ko)`, com `line-break`/`word-break` e `line-height` ajustados; nenhuma fonte é baixada.
- **Pseudo-idioma `en-XA`** (`?locale=en-XA` em dev): texto ~30% maior para achar layout que estoura.

## O que fica fora
Chat, `chatSafety` e IA não leem `tx()`: continuam EN/PT. Linha de ajuda por país só entra com fonte oficial citada (`product/localizacao/08-linhas-de-ajuda-es.md`). Idioma novo entra com `habilitado: false` até o dono mandar (os cinco acima foram ligados em 07/12/2026).
