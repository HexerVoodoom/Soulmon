import { useEffect, useState } from 'react';
import { CoachMark } from './CoachMark';
import { lotNpcArt } from '../../assets/soulmon/npcs';
import { tx, type Language } from '../../utils/i18n';

interface Passo { alvo?: string; fala: string }

/** Passo com `alvo` avança quando a pessoa toca nele; sem `alvo`, pelo "Continuar". O "visto" é do App. */
function PassosDaVesca({ passos, language, onFim }: { passos: readonly Passo[]; language: Language; onFim: () => void }) {
  const [i, setI] = useState(0);
  const [feito, setFeito] = useState(false);
  const { alvo, fala } = passos[i];

  useEffect(() => {
    if (!alvo) return;
    const aoTocar = (e: MouseEvent) => { if (e.target instanceof Element && e.target.closest(alvo)) setFeito(true); };
    document.addEventListener('click', aoTocar, true);
    // O alvo pode nascer fora da vista, dentro de uma lista que rola: rola até ele quando aparecer.
    const t = window.setInterval(() => {
      const el = document.querySelector(alvo);
      if (!el) return;
      el.scrollIntoView?.({ block: 'center', inline: 'center' });
      window.clearInterval(t);
    }, 150);
    return () => { document.removeEventListener('click', aoTocar, true); window.clearInterval(t); };
  }, [alvo]);

  return (
    <CoachMark
      key={i}
      alvo={alvo}
      esperaMs={5000}
      npc={{ speaker: 'Vesca', art: lotNpcArt('laboratorio', 'evolucao') }}
      falas={[fala]}
      language={language}
      avancou={feito}
      onPular={onFim}
      onAvancar={() => {
        if (i >= passos.length - 1) { onFim(); return; }
        setFeito(false);
        setI(i + 1);
      }}
    />
  );
}

/** TROCA DE FORMA: uma vez, quando o Soulmon passa a ter outra forma no mesmo nível (`formaParaEnsinar`). */
export function VescaFormaCoach({ formId, lateral, language, onFim }: { formId: string; lateral: boolean; language: Language; onFim: () => void }) {
  const escolher = tx('Escolha uma e troque. É grátis, e você pode voltar.', "Pick one and switch. It's free, and you can switch back.");
  const passos: Passo[] = [
    { fala: tx('Seu Soulmon tem outra forma agora. Vem comigo, eu te mostro.', "Your Soulmon has another form now. Come with me, I'll show you.") },
    { alvo: '[data-corner-link="right"]', fala: tx('Abra o Mapa.', 'Open the Map.') },
    { alvo: '[data-map-area="laboratorio"]', fala: tx('Este é o Laboratório. Toque nele.', 'This is the Laboratory. Tap it.') },
    { alvo: '[data-area-lot="evolucao"]', fala: tx('Agora o Centro de Evolução.', 'Now the Evolution Center.') },
    { alvo: '[data-lab-choice-evolution]', fala: tx('Toque em Ver evolução.', 'Tap View evolution.') },
    { alvo: `[data-testid="sm-no-${formId}"] [data-soul-node]`, fala: tx('Toque na forma na árvore.', 'Tap the form on the tree.') },
    { alvo: '[data-forma-trocar]', fala: escolher },
    ...(lateral ? [{ alvo: '[data-forma-trocar-confirmar]', fala: escolher }] : []),
  ];
  return <PassosDaVesca passos={passos} language={language} onFim={onFim} />;
}

/** PRIMEIRA POÇÃO ELEMENTAL: uma vez, quando há uma poção que dá para usar agora (`pocaoParaEnsinar`). */
export function VescaPocaoCoach({ pocao, language, onFim }: { pocao: string; language: Language; onFim: () => void }) {
  const usar = tx('Abra a aba Especiais, escolha a poção e toque em Usar.', 'Open the Specials tab, select the potion and tap Use.');
  return <PassosDaVesca language={language} onFim={onFim} passos={[
    { fala: tx('Você ganhou uma poção de elemento. Ela dá ao seu Soulmon uma forma nova no mesmo estágio.', 'You got an element potion. It gives your Soulmon a new form at the same stage.') },
    { alvo: '[data-cuidado="mochila"]', fala: tx('Abra os Arquivos.', 'Open Files.') },
    // A mochila abre em "Comida e chips"; a poção mora em "Especiais".
    { alvo: '#sm3-aba-especiais', fala: usar },
    { alvo: `[data-item="${pocao}"]`, fala: usar },
    { alvo: '[data-mochila-usar] > button', fala: usar },
    { alvo: '[data-confirmar]', fala: tx('Toque em Dar a poção. Seu Soulmon vira um cristal enquanto a nova forma é desenhada. O estágio e o progresso ficam, e você pode voltar à forma antiga de graça.', 'Tap Give potion. Your Soulmon turns into a crystal while the new form is drawn. Stage and progress stay, and you can go back to the old form for free.') },
  ]} />;
}
