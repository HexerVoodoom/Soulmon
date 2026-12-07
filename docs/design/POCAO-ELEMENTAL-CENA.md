# Poção elemental: confirmação e cena de cristal (02/12/2026)

Pedido do dono: ao dar a poção ao Soulmon, só muda a **apresentação**. A mecânica é a de 30/11 (`src/utils/potionForm.ts`): cosmético, mesmo estágio e progresso, forma alternativa do elemento da poção, formas já criadas ficam, cancelar não consome.

## Fluxo
1. Toque na poção na mochila: o modal de itens fecha (`closeBackpackSignal`) e abre o pop-up de confirmação (`ConfirmDialog`, `ModalSheet` moldura "dono", centrado).
2. Pop-up: "Dar a poção?". Texto (`potionConfirmText`): ele vira cristal e evolui de novo até a forma deste elemento; mesmo estágio e progresso; formas já criadas ficam; a poção só é gasta se confirmar. Botões: Cancelar / Dar a poção. Sem culpa, sem custo em Bits (a poção já está no inventário).
3. Confirmar abre a **mesma cerimônia da evolução** (`EvolutionCeremony`, modo poção = prop `esperando` definida): despede, cristal carrega, racha, estilhaça, revela a forma nova, cartão "NOVA FORMA".
4. O aviso "Desenhando a forma nova…" some: a cena cobre a geração.

## Quando a arte demora (`spriteGen.potion`)
- Arte já no acervo: cena completa (~6 s) sem espera.
- Arte nova: despede, carrega e racha seguem normais (2,6 s); depois o cristal **fica trincando em laço** (tremor, quadro de rachaduras) com o texto "Dando forma ao novo elemento" até a arte chegar. Se a arte chegou antes, a rachadura cumpre o tempo mínimo (1,2 s) e segue. O limite é de 7 min (`POCAO_TIMEOUT_MS`, o mesmo da geração do cristal): estourou, a cena fecha com "Está demorando mais que o normal. Tente voltar em breve. A poção continua com você." e nada é consumido. A poção NÃO repete sozinha (é gesto do jogador, com Cancelar); a repetição persistente de 10 em 10 min é só do cristal da evolução (#1554).
- Falha do gerador (limite, orçamento, rede): a cena fecha, aparece o toast de falha e **nada é consumido**.
- O commit (`applyPotionForm`: consome 1 poção e equipa) acontece no começo da revelação, reconferido sobre o estado atual; se o estado mudou, a arte vai ao acervo e a poção fica.
- `prefers-reduced-motion`: sem animação; mostra a forma nova quando a arte existe.

## Arquivos
`EvolutionCeremony.tsx` (modo poção), `App.tsx` (`pedirPocaoRef`, `usarPocao`, `concluirPocao`, render da cena), `potionForm.ts` (`potionConfirmText`), testes `potionForm.test.ts` e `EvolutionCeremony.pocao.render.test.tsx`.

## Revisão do crítico (02/12/2026, 0 fatais)
Aplicado: "Cancelar" durante a espera (desiste sem gastar a poção; a arte já paga vai ao acervo); guarda contra toque duplo; tremor do cristal só 3 s na espera (WCAG 2.2.2); texto de espera também em reduced-motion; toast próprio quando o estado muda no meio ("a forma nova ficou guardada"). Pendente/decisão do autor: texto do pop-up mais curto e com o nome do elemento, cartão final dizendo o elemento, copy de falha sem "arte", cancelar devolver a mochila, retorno ao app durante a espera.


## Decisões do dono (06/12/2026) sobre a copy e o fluxo
1. Pop-up: título nomeia o elemento ("Dar a poção de Fogo?" / "Give the Fire potion?") e texto curto.
2. Cartão final com a linha "Elemento Fogo" / "Element Fire" (`data-cer-elemento`).
3. Falha sem a palavra "arte": "A nova forma não ficou pronta desta vez. A poção continua com você."
4. Cancelar na espera: nada é consumido e a mochila reabre (a poção volta ao alcance).
5. Sair e voltar ao app na espera: a cena fica; se a suspensão/rede derrubar o pedido (erro transitório), o app espera voltar a ficar visível e pede de novo (até 3 vezes, dentro dos 7 min; `pedirPocaoComRetomada`). Se o app for MORTO pelo sistema, a cena se perde e a poção continua com você. Cada tentativa tem uma ficha: cancelar ou reabrir invalida a velha (resultado atrasado só guarda a arte no acervo).

## D-11 (07/12/2026): régua do pop-up central
`ConfirmDialog.pocao.render.test.tsx` trava `data-placement="center"`, o título com o elemento e Cancelar sem consumo. Captura 360x800: `docs/capturas/d11-pocao-confirm-central-360.jpg`.
