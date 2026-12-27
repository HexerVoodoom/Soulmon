import { useEffect, useState } from 'react';
import { CoachMark } from './CoachMark';
import { FUNCTION_NPC_ART } from '../../assets/soulmon/npcs';
import type { Language } from '../../utils/i18n';
import { tx } from '../../utils/i18n';

/** Passo com `alvo` avança quando a pessoa toca nele; sem `alvo`, pelo "Continuar". */
const passos = (): ReadonlyArray<{ alvo?: string; fala: string }> => [
  { fala: tx('Novidade! Agora você pode trocar o tema e o visual da Home. Vou te mostrar.', 'New! You can now change the theme and the look of your Home. Let me show you.') },
  { alvo: '[data-profile-avatar-btn]', fala: tx('Toque na sua foto de perfil.', 'Tap your profile picture.') },
  // D-92 (dono, 08/12): tema claro, depois minimalista, ANTES da skin da Home.
  { alvo: '[data-segment="tema-light"]', fala: tx('Primeiro o tema: toque em Claro.', 'First the theme: tap Light.') },
  { alvo: '[data-segment="ui-minimal"]', fala: tx('Agora toque em Minimalista para uma tela mais limpa.', 'Now tap Minimal for a cleaner screen.') },
  { alvo: '[data-edit-home-open]', fala: tx('Toque em Home para editar a sua Home.', 'Tap Home to edit your Home.') },
  { alvo: '[data-edit-skin-option="rosa"]', fala: tx('Toque na prévia rosa: é o servidor Cotton Candy.', 'Tap the pink preview to pick the Cotton Candy server.') },
  { alvo: '[data-edit-home-save]', fala: tx('Toque em Salvar para equipar.', 'Tap Save to equip it.') },
  { fala: tx('Pronto! Tema e skin se trocam no perfil quando quiser.', 'Done! Change the theme and skin from your profile anytime.') },
];

/** TUTORIAL DA SKIN DA HOME (D-73, 07/12/2026): uma vez, para quem já passou do onboarding. O "visto" (`SKIN_COACH_KEY`) é do App. */
export function SkinCoach({ language, onFim }: { language: Language; onFim: () => void }) {
  const [i, setI] = useState(0);
  const [feito, setFeito] = useState(false);
  const lista = passos();
  const p = lista[i];

  useEffect(() => {
    if (!p.alvo) return;
    const sel = p.alvo;
    const aoTocar = (e: MouseEvent) => { if (e.target instanceof Element && e.target.closest(sel)) setFeito(true); };
    document.addEventListener('click', aoTocar, true);
    // A Rosa é o 2º slide do carrossel: o alvo nasce fora da tela, então rola até ele quando aparecer.
    const t = window.setInterval(() => {
      const el = document.querySelector(sel);
      if (!el) return;
      // Configurações são acordeões fechados: abre o do alvo, senão o botão fica `hidden` e inalcançável.
      el.closest('[data-group-open="false"]')?.querySelector<HTMLElement>('[data-group-toggle]')?.click();
      el.scrollIntoView?.({ block: 'nearest', inline: 'center' });
      window.clearInterval(t);
    }, 150);
    return () => { document.removeEventListener('click', aoTocar, true); window.clearInterval(t); };
  }, [p.alvo]);

  return (
    <CoachMark
      key={i}
      alvo={p.alvo}
      esperaMs={5000}
      npc={{ speaker: 'Ambra', art: FUNCTION_NPC_ART.onboarding }}
      falas={[p.fala]}
      language={language}
      avancou={feito}
      onPular={onFim}
      onAvancar={() => {
        if (i >= lista.length - 1) { onFim(); return; }
        setFeito(false);
        setI(i + 1);
      }}
    />
  );
}

export default SkinCoach;
