/**
 * FORMAS ALTERNATIVAS (pedido do dono, 05/11/2026) — a tela que lista as versões por elemento de UMA forma.
 *
 * Em cima, as formas já desbloqueadas daquele nível (a 1ª é a original); cada uma pode ser equipada. Embaixo, sempre
 * `ocultasDaForma` interrogações (3, a menos que todos os elementos já tenham sido feitos). Bebê e Rookie não têm
 * alternativa: o toque neles abre só a imagem grande (`EvolutionPath`). A regra mora em `utils/formasAlternativas.ts`.
 */
import { useState } from 'react';
import { ElementModal } from '../ElementModal';
import { RitualDialog } from '../ritual/RitualKit';
import { sm2Button, sm2Hint, sm2Text } from '../form/FormKit';
import { Icon } from '../ui/Icon';
import { SoulNode } from './SoulNode';
import { slotDaForma } from './nodeArt';
import { ElementIcon } from '../ElementBaseSlots';
import { ALT_ORIGINAL, formaTemAlternativas, ocultasDaForma, TEXTO_POCAO, type FormasAlt } from '../../utils/formasAlternativas';
import { ALL_ELEMENT_IDS } from '../../utils/elementDex';
import { CURATED_ELEMENT_IDS } from '../../utils/elementosCurados';
import { elementoNomeDe } from '../../utils/soulProfile/ficha/elementoNome';
import { tx } from '../../utils/i18n';
import trocarIcone from '../../assets/soulmon/icons/icon-trocar-forma.png';

const ehOriginal = (el: string) => el === ALT_ORIGINAL || el === '__atual';
const nomeDoElemento = (el: string, isPt: boolean) => (ehOriginal(el) ? tx('Original', 'Original') : elementoNomeDe(el)[isPt ? 'pt' : 'en']);
/** Nome completo da variante: a original leva só o nome da forma; as outras, forma + elemento. */
export const nomeDaVariante = (nomeDaForma: string, el: string, isPt: boolean) => (ehOriginal(el) ? nomeDaForma : `${nomeDaForma} ${nomeDoElemento(el, isPt)}`);

export interface FormaAltItem {
  elemento: string;
  sprite?: string;
}

interface Props {
  isPt: boolean;
  formId: string;
  nomeDaForma: string;
  /** O estágio da forma (ex.: 'Transcendent'): é o TÍTULO do modal quando vem; a frase de modo desce para a linha de baixo. */
  nomeDoEstagio?: string;
  /** Formas desbloqueadas, na ordem (a 1ª é a original), já com a arte de cada uma. */
  itens: FormaAltItem[];
  formasAlt: FormasAlt | undefined;
  equipada: string | undefined;
  /** Toque no botão de uma opção: equipar (modo `equipar`) ou degenerar para ela (modo `degenerar`). */
  onEquip: (elemento: string) => void;
  /** `equipar` (padrão): lista para equipar. `degenerar` (09/11/2026): "Degenerar para…", opções já liberadas daquela forma. `ver`: só leitura (forma mais evoluída que a atual). */
  modo?: 'equipar' | 'degenerar' | 'ver';
  /** A forma do modal é a ATUAL? Não sendo (outra linha, mesmo nível), o botão-ícone se chama "Trocar forma" e nenhuma é marcada EQUIPADA. */
  ehAtual?: boolean;
  onClose: () => void;
}

export function FormasAlternativasSheet({ isPt, formId, nomeDaForma, nomeDoEstagio, itens, formasAlt, equipada, onEquip, modo = 'equipar', ehAtual = true, onClose }: Props) {
  const ocultas = ocultasDaForma(formasAlt, formId, new Set([...ALL_ELEMENT_IDS, ...CURATED_ELEMENT_IDS]).size);
  const equipadaEf = equipada ?? itens[0]?.elemento;
  const [elemento, setElemento] = useState<string | null>(null);
  /** D-144: tocar na thumbnail de uma forma desbloqueada abre a imagem grande, como em Bebê/Rookie (`EvolutionPath`). */
  const [zoom, setZoom] = useState<{ nome: string; sprite: string } | null>(null);
  const nomeEl = (el: string) => nomeDoElemento(el, isPt);
  const fraseModo = modo === 'degenerar' ? tx('Degenerar para…', 'Degenerate to…') : tx('Formas alternativas', 'Alternate forms');
  const titulo = nomeDoEstagio || fraseModo;
  /* A ficha do elemento, a mesma do Drive (spec 24.6), TOMA o lugar do diálogo: empilhar as duas camadas abria a ficha atrás na pele com moldura. Destrancados aqui = os das formas vividas. */
  if (elemento) return <ElementModal sobreTelas id={elemento} unlocked={new Set(itens.map(i => i.elemento))} isPt={isPt} onClose={() => setElemento(null)} />;
  if (zoom) {
    return (
      <RitualDialog label={zoom.nome} title={zoom.nome} onClose={() => setZoom(null)} zIndex={130} closeLabel={tx('Fechar', 'Close')} closeOnBackdrop>
        <img data-testid="sm-forma-zoom" src={zoom.sprite} alt={zoom.nome} style={{ width: '100%', maxHeight: '55vh', objectFit: 'contain', imageRendering: 'pixelated' }} />
      </RitualDialog>
    );
  }
  return (
    <RitualDialog label={titulo} title={titulo} onClose={onClose} zIndex={130} maxWidth={360} closeLabel={tx('Fechar', 'Close')} closeOnBackdrop>
      <div data-testid="sm-formas-alt" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sm2-space-5)', maxHeight: '70vh', overflowY: 'auto', overflowX: 'hidden', paddingInline: 4 }}>
        <div>
          {/* O estágio mora na PLACA (title); aqui só o subtítulo, sem repetir o título. */}
          <p style={{ ...sm2Hint, margin: 0, overflowWrap: 'normal', wordBreak: 'keep-all', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{nomeDoEstagio ? `${fraseModo} · ${nomeDaForma}` : nomeDaForma}</p>
        </div>
        {formaTemAlternativas(formId) && (
          <p style={{ ...sm2Hint, margin: 0 }} data-testid="sm-formas-alt-dica">{isPt ? TEXTO_POCAO.pt : TEXTO_POCAO.en}</p>
        )}
        {itens.map((it, i) => {
          const eq = modo === 'equipar' && ehAtual && (it.elemento === equipadaEf || (!equipadaEf && i === 0));
          const nome = nomeDaVariante(nomeDaForma, it.elemento, isPt);
          const rotulo = ehAtual ? tx('Equipar', 'Equip') : tx('Trocar forma', 'Switch form');
          return (
            <div key={it.elemento} style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: modo === 'degenerar' ? 'wrap' : undefined }} data-testid={`sm-forma-alt-${it.elemento}`}>
              <SoulNode slot={slotDaForma(formId)} visual={eq ? 'current' : 'reached'} sprite={it.sprite} label={`${nomeDaForma} — ${nomeEl(it.elemento)}`} title={nomeEl(it.elemento)}
                onClick={it.sprite ? () => setZoom({ nome, sprite: it.sprite! }) : undefined} />
              <div style={{ flex: '1 1 0', minWidth: modo === 'degenerar' ? 'calc(var(--sm2-space-6) * 4)' : 0 }}>
                {/* Nome da variante em NEGRITO (forma + elemento; a original leva só o nome da forma) e, embaixo, ícone + elemento. */}
                <p id={`sm-forma-nome-${it.elemento}`} title={nome} style={{ ...sm2Text, fontWeight: 700, margin: 0, overflowWrap: 'normal', wordBreak: 'keep-all', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} data-testid="sm-forma-alt-nome">
                  {nome}
                </p>
                <p style={{ ...sm2Hint, margin: 0, display: 'flex', alignItems: 'center', gap: 4 }} data-testid="sm-forma-alt-elemento">
                  {!ehOriginal(it.elemento) && <button type="button" data-forma-alt-element-open={it.elemento} aria-haspopup="dialog" aria-label={`${tx('Ver o elemento', 'See element')}: ${nomeEl(it.elemento)}`} onClick={() => setElemento(it.elemento)}
                    style={{ width: 44, height: 44, flex: 'none', padding: 0, background: 'none', border: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ElementIcon id={it.elemento} size={24} /></button>}
                  <span>{nomeEl(it.elemento)}</span>
                </p>
                {!it.sprite && <p style={{ ...sm2Hint, margin: 0 }}>{tx('sendo desenhada…', 'being drawn…')}</p>}
              </div>
              {modo === 'ver' ? null : eq
                ? <span role="img" aria-label={tx('EQUIPADA', 'EQUIPPED')} title={tx('EQUIPADA', 'EQUIPPED')} style={{ width: 44, height: 44, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={24} tone="primary" /></span>
                : modo === 'degenerar'
                  ? <button type="button" onClick={() => onEquip(it.elemento)} style={{ ...sm2Button('outline', false, 'sm'), padding: '0 var(--sm2-space-3)', whiteSpace: 'nowrap', flex: 'none' }}>{tx('Degenerar', 'Degenerate')}</button>
                  : <button type="button" data-forma-trocar onClick={() => onEquip(it.elemento)} aria-label={rotulo} aria-describedby={`sm-forma-nome-${it.elemento}`} title={rotulo}
                    style={{ width: 44, height: 44, flex: 'none', padding: 0, background: 'none', border: 0, cursor: 'pointer' }}><img src={trocarIcone} alt="" width={44} height={44} style={{ display: 'block' }} /></button>}
            </div>
          );
        })}
        {Array.from({ length: ocultas }, (_, i) => (
          <div key={`oculta-${i}`} style={{ display: 'flex', gap: 12, alignItems: 'center' }} data-testid="sm-forma-alt-oculta">
            <SoulNode slot={slotDaForma(formId)} visual="locked" label={tx('Forma oculta', 'Hidden form')} title={tx('Forma oculta', 'Hidden form')} />
            <p style={{ ...sm2Text, margin: 0, color: 'var(--sm2-muted)' }}>???</p>
          </div>
        ))}
      </div>
    </RitualDialog>
  );
}
