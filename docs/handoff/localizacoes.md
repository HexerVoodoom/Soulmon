# Handoff Localizações: i18n do jogo, dicionários, lojas e site (06/12/2026)

Briefing para uma sessão nova. A infraestrutura de idiomas está na main e os dicionários dos 5 idiomas estão prontos; **nenhum idioma está habilitado** (todas as flags `habilitado:false` em `src/utils/idiomas.ts`). Abrir um idioma é decisão do dono, depois de revisão por falante nativo.

## Objetivo da área
Oferecer o Soulmon em mais idiomas: es-419, ja-JP, zh-Hans, zh-Hant e ru (prontos em dicionário); fr-FR, ko-KR e de-DE não começados. Inglês é a base e o fallback. Decisões, glossário e voz: `product/localizacao/02-glossario-e-voz.md`; mercado: `01-mercado.md`; abertura por idioma: `09-abertura-por-idioma.md`; revisão: `11-revisao-amostral.md`.

## Estado
- **Código (main):** `tx(pt, en, ctx?)`/`pick()`/`txPlural()` em `src/utils/i18n.ts` (o inglês é a chave); idiomas em `src/utils/idiomas.ts`; carga lazy `src/utils/i18nLoader.ts` (um chunk por idioma, fora do bundle de entrada); troca ao vivo `src/utils/idiomaVivo.tsx` (remonta as telas abaixo dos providers, o save fica); formatação `src/utils/formato.ts` (Intl); fontes CJK em `src/index.css` (`:lang(...)`); validador `npm run i18n:validar` + testes de contrato; documentação `docs/manual/13-IDIOMAS.md`. Segurança do chat: `src/utils/chatSafety.ts` e `supportLine.ts` têm léxico de crise e ponte para pt, en, es, ja, zh e ru.
- **Conversão para `tx()`:** ~2.227 chaves convertidas (lotes #1519 a #1551). Ficam de fora: ~815 ternários com variáveis, ~20 utils com parâmetro `language` próprio (`blockedAction`, `mensageiro`, `tarefaLink`, `itemEffects` etc.), partes do `App.tsx`, e lógica/IA (`petVoice`, `notifications`...). Esses textos aparecem em PT/EN mesmo com idioma ligado.
- **Dicionários:** `src/locales/<idioma>.json` (chave = texto EN, `##ctx` opcional, `##plural:<cat>` para plural). Dicionários completos: es-419 2.266 chaves; ja-JP, zh-Hans, zh-Hant, ru 2.264; cobertura das chaves `tx()` do código 99,9%. Origem: ChatGPT (blocos), sem revisão humana. Ver o PR dos dicionários finais (#1564); a versão que entrou antes (#1547) era a antiga.
- **Revisão por amostra (outro modelo):** problemas em 7% (zh) a 17% (ja) das 70 chaves sorteadas; correções de glossário já refeitas ("evolução" → "forma", "pet", ルーキー). Faltam: revisão nativa, fuso "Brasília" no zh-Hant, pronome da criatura no zh-Hans.
- **Plural do russo:** `txPlural` pronto (#1567); nenhum texto usa ainda. Para usar: `txPlural(n, {one,other}, {one,other})` e chaves `<EN other>##plural:one|few|many|other` no dicionário.
- **Linhas de ajuda (só fonte oficial, 06/12):** Chile *4141, Espanha 024, Peru 113-5, Japão よりそいホットライン 0120-279-338, China continental 12356 (≥18 h/dia), Taiwan 1925. Pendentes: Rússia (sites oficiais deram timeout), Hong Kong, Singapura, México, Argentina, Colômbia (só Bogotá). Fonte e data: `product/localizacao/08-linhas-de-ajuda-es.md`.
- **Lojas e site:** fichas da Play prontas para colar em `product/localizacao/play-colar/` (es-419, zh-Hant, zh-Hans, ja-JP; **falta ru**); `site.json` por idioma (477 chaves, sem russo); o site-beta ainda só tem PT/EN (rotas, hreflang e seletor por fazer; deploy manual). Steam: só com `product/steam/LOJA.md` final.

## Ferramentas (fora do repo)
`E:\Soulmon-assets\traducao\<idioma>\` (blocos, PROMPT, `dicionario.json`, `ferramentas\instalar.cjs`), `ciclo-idioma.ps1` + `norm.ps1`, scripts em `D:\tmp\i18n-codemod\` (`converter.cjs`, `extrair.cjs`, `faltantes.cjs`, `novos-blocos.cjs`) e `E:\Soulmon-assets\traducao\PENDENCIAS.md`. Para blocos novos: rodar `faltantes.cjs <repo> <pasta>` (lista `tx()` sem tradução), traduzir os `bloco-NN.md` (agy ou ChatGPT) e `instalar.cjs`. Cuidados já vistos: o ChatGPT devolve `\` no fim da linha e `\_ \* \@` (o instalador limpa), às vezes `RU:` em vez de `ES:` (`norm.ps1`), `$0` quebrava o `-replace` do PowerShell (corrigido).

## O que falta
1. Merge do PR dos dicionários finais (#1564).
2. Capturas 360×800 por idioma (5 telas por idioma, com `?locale=<código>` em dev ou `VITE_I18N_PREVIEW=1`): ainda não feitas; testar CJK/cirílico e textos longos (es/ru).
3. Converter o resto (variáveis, utils com `language`, `App.tsx`) e usar `txPlural` onde houver contagem, principalmente em ru.
4. Chat da IA, notificações e moderação de nomes por idioma (hoje EN/PT); `chat.js` pede "casual English" fora de PT.
5. Revisão por falante nativo (ja, zh, ru, es) dos dicionários, dos léxicos de crise e das respostas do chat; só então o dono liga cada flag, um idioma por PR, com captura.
6. Ficha da Play em ru; site/Steam em outros idiomas; fr, ko, de.
7. Limpeza das conversas de tradução no ChatGPT: só com OK do dono (listar primeiro, só leitura).

## Regras que não podem ser revertidas
- Nenhuma flag liga sem OK do dono (revisão nativa antes).
- Número de linha de ajuda só de página oficial lida, com fonte e data no código; nunca de memória.
- O inglês é a chave e o fallback; nunca mostrar chave crua; PT e EN idênticos ao comportamento anterior (testes de paridade).
- `tx()` lê o idioma global: nunca em escopo de módulo; argumentos literais (o guard coleta as chaves); componentes com idioma próprio chamam `setTxLanguage`.
- Dicionários só entram com `npm run i18n:validar` sem erro. Sem dist/ em PR de idioma.

## Cuidados
- `node_modules` das worktrees é junction para `D:\nm-cache\node_modules`: solte a junction com `[System.IO.Directory]::Delete` antes do `git worktree remove` (`git worktree remove` e `rm -rf` seguem o link e apagam o cache).
- Computer-use (ChatGPT pela tela): um por vez, a janela pula entre monitores (usar `D2369`), colar vira chip de arquivo e a biblioteca do ChatGPT está cheia (aviso a cada colagem); a área de transferência é compartilhada.
