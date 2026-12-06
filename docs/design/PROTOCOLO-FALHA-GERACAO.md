# Protocolo interno de falha de geração (PROPOSTA, 02/12/2026)

**Status:** só proposta. Envolve servidor/KV novo: não implementado até o dono aprovar. Hoje o cliente apenas deixa `console.warn('[cristal] geração falhou', {forma, tipo, falhas, proxima})`.

## Gatilho
A 2ª falha seguida da geração da forma do cristal (`registrarFalhaCristal().avisar`), uma vez por cristal.

## Registro (KV, chave `genfail:<dia>:<idDaConta>:<forma>`, TTL 30 dias)
`{ forma, estagio, tipo (SpriteFailKind), falhas, primeiraEm, ultimaEm, versaoApp, plataforma (exe|android|pwa) }`. Sem e-mail, sem prompt, sem imagem. Sobrescrito a cada nova falha (contador), apagado quando a forma chega (`sprite-ok`).

## Envio
Novo `POST /api/gen-fail` autenticado como o save (mesmo `id`/token do `aiFetch`), idempotente por (conta, forma), com teto de 1 escrita/10 min por conta. Falha ao enviar nunca atrapalha o jogo.

## Alerta e consulta
- Painel GM (`/gm`): lista "contas esperando forma" ordenada por tempo, com tipo e tentativas.
- Alerta ao dono (mesmo `alertAdmin` do teto de cota) quando uma conta passa de 3 falhas ou 1 h esperando, ou quando 3+ contas falham no mesmo dia pelo mesmo tipo (sinal de provedor fora).

## Perguntas ao dono
1. Aprova o endpoint e a KV? 2. Alerta por push ou só painel? 3. Retenção de 30 dias basta?
