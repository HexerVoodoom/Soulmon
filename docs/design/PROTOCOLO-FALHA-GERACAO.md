# Protocolo interno de falha de geração (APROVADO 06/12/2026)

**Status:** aprovado pelo dono em 06/12/2026 (endpoint + KV + painel GM; alerta por push **e** painel; retenção 30 dias). Implementado em PR próprio (`p5/gen-fail`), depois do #1554. O cliente também mantém o `console.warn('[cristal] geração falhou', {forma, tipo, falhas, proxima})`.

**Como ficou (diferenças da proposta):** chave KV `genfail:<idDaConta>:<forma>` **sem o dia** (uma espera que atravessa a meia-noite segue um registro só e o `ok` apaga exatamente ele); teto de escrita 1/9 min/conta (`genfail-rl:<id>`, o cliente repete a cada 10 min); alerta de provedor fora = 3+ contas com o mesmo `tipo` vivas na KV (checado na 2ª falha, só registros com última falha nas últimas 24 h, até 40 leituras em paralelo); `plataforma` = `exe|android|pwa`. Código: `functions/api/_genFail.js`, `functions/api/gen-fail.js`, `functions/gm/falhas.js` (`/gm/falhas`), `src/utils/genFailReport.ts`. Testes: `gen-fail.test.js`, `genFailReport.test.ts` (paridade: o corpo do cliente passa na allowlist do servidor e todo `SpriteFailKind` está nos tipos do servidor).

## Gatilho
A 2ª falha seguida da geração da forma do cristal (`registrarFalhaCristal().avisar`), uma vez por cristal.

## Registro (KV, chave `genfail:<dia>:<idDaConta>:<forma>`, TTL 30 dias)
`{ forma, estagio, tipo (SpriteFailKind), falhas, primeiraEm, ultimaEm, versaoApp, plataforma (exe|android|pwa) }`. Sem e-mail, sem prompt, sem imagem. Sobrescrito a cada nova falha (contador), apagado quando a forma chega (`sprite-ok`).

## Envio
Novo `POST /api/gen-fail` autenticado como o save (mesmo `id`/token do `aiFetch`), idempotente por (conta, forma), com teto de 1 escrita/10 min por conta. Falha ao enviar nunca atrapalha o jogo.

## Alerta e consulta
- Painel GM (`/gm`): lista "contas esperando forma" ordenada por tempo, com tipo e tentativas.
- Alerta ao dono (mesmo `alertAdmin` do teto de cota) quando uma conta passa de 3 falhas ou 1 h esperando, ou quando 3+ contas falham no mesmo dia pelo mesmo tipo (sinal de provedor fora).

## Decisões do dono (06/12/2026)
1. Endpoint e KV: aprovados. 2. Alerta: push (`alertAdmin`) + painel GM. 3. Retenção: 30 dias.
