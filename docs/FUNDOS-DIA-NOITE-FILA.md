# Fundos de dia e de noite da Home: fila de geração (27/12/2026)

Decisões do dono (modal, 27/12):
- Troca só automática, pelo relógio do aparelho. Sem opção no menu.
- Todos os fundos ganham a segunda versão, em levas (91 artes paisagem + 9 retratos).
- O filtro pedido como "HDR" é o de tela dos anos 90 (CRT): liga/desliga em Configurações, só no fundo. Feito em `src/utils/fundoCrt.ts`.
- Regerar os fundos mais antigos no estilo apenas levemente pixelado.
- Match 3: arte "Extra Turn" (jogador e inimigo) nos idiomas além do inglês. O app só tem en-US e pt-BR, então falta "TURNO EXTRA" (2 artes); hoje o português usa texto.

Geração: ChatGPT pela interface, com o original anexado. Codex sem cota até 12/01/2027; agy não gerou. Aguardando liberar espaço no ChatGPT.

Ordem das levas:
1. Amostra: crystal-grove (dia), el-ar (noite). Aprovação do dono antes do lote.
2. Refazer estilo + par dia/noite do lote de 30/09 (29): arcade arena-champion arena-spotlight attic campina cavernas cloudsea desert forest lava library matrix mission-abyss mission-aurora mission-coliseum mission-dinoland mission-filecity mission-infinity night observatory ocean rooftop room sakura shrine snow swamp synthwave toytown
3. Lote de 04/10 (5) e guilda/arena-guerra/gameboy de 19/10 (7).
4. Missões de 28-29/10 e 29/11 (15).
5. Elementos, temáticos e throne-room de 14/11 em diante (35).

## Instalado no jogo (27/12/2026)
- 29 fundos do lote de 30/09 substituídos pela versão `-base` (baseColor re-medida).
- Outro horário em `src/assets/backgrounds/horario/hora-<id>-<dia|noite>[-portrait]`; 8 retratos.
- Escolha em `src/utils/fundoHorario.ts`: 5h–17h = dia, 17h–5h = noite (`periodoDoDia`: dawn/day = dia, dusk/night = noite). Sem arquivo para a hora, vale o original.
- Vale na Home, Editar Home, guilda (Praça, cerimônia, Guerra), Travessia e Diário. A loja mostra sempre o original.
- Recorte: cobre o tamanho do original, com deslocamento vertical ajustado pela linha das bordas.
