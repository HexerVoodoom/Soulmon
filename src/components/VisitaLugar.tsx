import { useState } from 'react';
import { pick, tx, type Language } from '../utils/i18n';
import { LUGARES, lugarVisitado, nomeDoLugar, type LugarId } from '../utils/lugares';
import { cenaDoLugar } from '../utils/lugaresArte';
import { DECOR_ART } from '../utils/decorArt';
import { useBackLayer } from '../utils/backStack';
import { sm2Button, sm2Text } from './form/FormKit';
import { RitualDialog } from './ritual/RitualKit';
import { DreamScene } from './DreamScene';
import { DreamSceneViewer } from './DreamSceneViewer';

/**
 * ALÉM DOS PORTÕES: a visita em tela cheia a um lugar (REGISTRO §ALEM-DOS-PORTOES). Reusa a cena do sonho: o Soulmon anda, acha a peça
 * do lugar e volta. Quem já tem a peça só passeia pelo panorama. Sair por qualquer caminho (×, Esc, voltar) entrega o achado.
 */
export function VisitaLugar({ id, posse, petSprite, language, onEquipar, onFim }: {
  id: LugarId;
  posse: Parameters<typeof lugarVisitado>[0];
  petSprite?: string | null;
  language: Language;
  onEquipar: () => void;
  onFim: () => void;
}) {
  const lugar = LUGARES.find(l => l.id === id)!;
  const nome = nomeDoLugar(id);
  // Decidido ao abrir: equipar entrega o achado no meio da cena e não pode trocá-la pelo panorama.
  const [jaVisitado] = useState(() => lugarVisitado(posse, lugar));
  if (jaVisitado) return <DreamSceneViewer dreamId={id} src={cenaDoLugar(id)} label={nome} onClose={onFim} />;
  return <PrimeiraVisita {...{ lugar, nome, petSprite, language, onEquipar, onFim }} />;
}

function PrimeiraVisita({ lugar, nome, petSprite, language, onEquipar, onFim }: {
  lugar: (typeof LUGARES)[number]; nome: string; petSprite?: string | null; language: Language; onEquipar: () => void; onFim: () => void;
}) {
  useBackLayer(true, onFim);
  const { achado } = lugar;
  return (
    <DreamScene
      petSprite={petSprite} dream={null} honor={0} seed={0} language={language} onEquip={onEquipar} onClaim={onFim}
      visita={{
        titulo: nome, arte: cenaDoLugar(lugar.id), fala: tx('Uma lembrança para a sua Home.', 'A keepsake for your Home.'),
        item: { nome: pick(achado, 'name'), icon: achado.icon, arte: DECOR_ART[achado.id] },
      }}
    />
  );
}

const noop = () => {};

/** O convite do lugar que abriu (item `visitaLugar` da fila). Duas saídas do mesmo tamanho; recusar não custa nada, o lugar segue na aba Evento. */
export function ConviteLugar({ id, onVisitar, onDepois }: { id: LugarId; onVisitar: () => void; onDepois: () => void }) {
  const nome = nomeDoLugar(id);
  return (
    <RitualDialog label={nome} onClose={noop} maxWidth={360} cristal={{ title: nome }}>
      <p data-convite-lugar={id} style={{ ...sm2Text, margin: 0 }}>{tx('Tem um lugar novo além dos portões. Quer ir ver?', 'There is a new place beyond the gates. Want to go and see it?')}</p>
      <div className="sm2-acoes">
        <button type="button" data-convite-lugar-acao="visitar" onClick={onVisitar} style={sm2Button('primary')}>{tx('Visitar', 'Visit')}</button>
        <button type="button" data-convite-lugar-acao="depois" onClick={onDepois} style={sm2Button('outline')}>{tx('Agora não', 'Not now')}</button>
      </div>
    </RitualDialog>
  );
}

export default VisitaLugar;
