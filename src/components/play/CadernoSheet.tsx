import { useMemo, useRef, useState, type CSSProperties, type TextareaHTMLAttributes } from 'react';
import { Field, Segment, sm2Button, sm2Hint, sm2Text } from '../form/FormKit';
import { ModalInfo } from '../ui/InfoTip';
import { Icon } from '../ui/Icon';
import { SupportNote } from '../refugio/SupportNote';
import { sheetCard, sheetCardList } from '../nav/sheetKit';
import type { Language } from '../../utils/i18n';
import { tx } from '../../utils/i18n';
import {
  CADERNO_CARDS, MAX_CHARS, addEntry, formatoDoDia, removeEntry, sinaisDeSofrimento,
  type CadernoEntry, type CadernoFormato,
} from '../../utils/cadernoLocal';

/**
 * A FOLHA DO CADERNO (04/10/2026, `docs/PLANO-OFICINA-FOCO.md` §3) — a missão de journaling.
 *
 * SENSÍVEL: o texto mora em `GameState.caderno` (save na nuvem do próprio titular, decisão do dono
 * de 04/10/2026), nunca vai a IA, chat, telemetria ou outras pessoas, e se apaga por entrada ou
 * por inteiro. A folha escreve por funções PURAS de `utils/cadernoSave` entregues ao `App`. Nada aqui conta, pontua ou lembra: sem
 * sequência, sem total, sem "hoje você ainda não escreveu". O formato do dia é só uma
 * sugestão; a pessoa troca. Se o rascunho sugerir sofrimento (o léxico do chat, calculado
 * aqui no aparelho), aparece a linha de apoio — sem bloquear nada.
 */
const sectionHead: CSSProperties = {
  ...sm2Hint, margin: 0, letterSpacing: '0.1em', textTransform: 'uppercase',
  color: 'var(--sm2-gold-ink)', fontWeight: 600, fontSize: 'var(--sm2-text-xs)',
};

const FORMATO: Record<CadernoFormato, { pt: string; en: string; askPt: string; askEn: string }> = {
  'tres-coisas': { pt: '3 coisas boas', en: '3 good things', askPt: 'Três coisas boas de hoje', askEn: 'Three good things from today' },
  gratidao: { pt: 'Gratidão', en: 'Gratitude', askPt: 'Algo pelo que você é grato hoje', askEn: 'Something you are grateful for today' },
  aprendi: { pt: 'O que aprendi', en: 'What I learned', askPt: 'Algo que você aprendeu hoje', askEn: 'Something you learned today' },
  importa: { pt: 'O que importa hoje', en: 'What matters today', askPt: 'O que importa hoje?', askEn: 'What matters today?' },
  plano: { pt: 'Planejar o dia', en: 'Plan the day', askPt: 'Até 3 prioridades: o quê, quando e onde', askEn: 'Up to 3 priorities: what, when and where' },
  livre: { pt: 'Escrita livre', en: 'Free writing', askPt: 'Escreva à vontade, uns 3 minutos', askEn: 'Write freely, about 3 minutes' },
};

/** Perguntas-guia do 5º campo: só apontam o caminho, a pessoa escreve do jeito dela. */
const GUIA_IMPORTA = {
  pt: ['O que pede minha atenção hoje?', 'Que valor eu quero honrar hoje?', 'Que pequeno passo me aproxima disso?'],
  en: ['What asks for my attention today?', 'Which value do I want to honor today?', 'What small step brings me closer to it?'],
};

/** Prefixo da gratidão: texto pré-escrito DENTRO da caixa, em turquesa, e vai junto no texto guardado (dono 13/12: o PR #1783 tirou os dois). */
const PREFIXO_GRATIDAO = { pt: 'Eu sou grato por', en: 'I am grateful for' };

/** Texto-guia de cada campo da escrita livre por nível (SPEC-v4 §6); valores usam o `GUIA_IMPORTA`. */
const GUIA_LIVRE = {
  pt: ['Escreva sem parar, sem corrigir…', 'Uma ideia que quero guardar…', 'Um próximo passo para ela…'],
  en: ['Write without stopping or fixing…', 'One idea I want to keep…', 'A next step for it…'],
};

/** Gratidão: o estado guarda só o que a pessoa digita; o prefixo entra no valor da caixa e, ao guardar, no texto salvo. */
const comPrefixo = (pre: string, v: string) => `${pre} ${v}`;
const semPrefixo = (pre: string, raw: string, atual: string) =>
  raw.startsWith(`${pre} `) ? raw.slice(pre.length + 1) : raw.length < pre.length + 1 ? '' : atual;

/** Caixa da gratidão: o textarea tem texto transparente e um espelho por cima pinta o prefixo em turquesa (textarea não colore um trecho). */
function CaixaGratidao({ prefixo, digitado, style, ...rest }: { prefixo: string; digitado: string; style: CSSProperties } & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'style' | 'value'>) {
  const espelho = useRef<HTMLDivElement>(null);
  return (
    <div style={{ position: 'relative', flex: 1, display: 'flex', minWidth: 0 }}>
      <textarea {...rest} value={comPrefixo(prefixo, digitado)} onScroll={e => { if (espelho.current) espelho.current.scrollTop = e.currentTarget.scrollTop; }}
        style={{ ...style, color: 'transparent', caretColor: 'var(--sm2-ink)' }} />
      <div ref={espelho} aria-hidden data-caderno-prefixo
        style={{ ...style, position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', background: 'transparent', borderColor: 'transparent', resize: 'none' }}>
        <span style={{ color: 'var(--sm2-primary-ink)' }}>{prefixo}</span>{` ${digitado}`}
      </div>
    </div>
  );
}

const fallbackDay = (): string => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const areaStyle: CSSProperties = {
  width: '100%', boxSizing: 'border-box', minHeight: 120, padding: '10px 12px', resize: 'vertical',
  borderRadius: 'var(--sm2-radius-md)', border: '1px solid var(--sm2-muted)',
  backgroundColor: 'var(--sm2-surface-2)', color: 'var(--sm2-ink)',
  fontFamily: 'var(--sm2-font-text)', fontSize: 'var(--sm2-text-md)', lineHeight: 'var(--sm2-leading-body)',
};

export function CadernoSheet({ language, todayKey, entries, onChange, formatoInicial, campos }: {
  /** O formato com que a folha abre (o link do hábito: gratidão, escrita livre); sem ele vale o sugerido do dia. */
  formatoInicial?: CadernoFormato;
  /** Nível do hábito de jornal que abriu a folha (LV1/2/3 = 1/2/3 campos, todos obrigatórios para guardar; SPEC-v4 §6). */
  campos?: number;
  language: Language; todayKey?: string;
  entries: CadernoEntry[];
  onChange: (f: (c: CadernoEntry[]) => CadernoEntry[]) => void;
}) {
  const isPt = language === 'pt-BR';
  const day = todayKey ?? fallbackDay();
  const [formato, setFormato] = useState<CadernoFormato>(() => formatoInicial ?? formatoDoDia(day));
  const [linhas, setLinhas] = useState(['', '', '']);
  const [texto, setTexto] = useState('');
  const [porCampo, setPorCampo] = useState(['', '', '']);
  const [aviso, setAviso] = useState<'ok' | null>(null);
  const [confirmaApagar, setConfirmaApagar] = useState(false);
  const [sinalSalvo, setSinalSalvo] = useState(false);
  const [mostrarTodas, setMostrarTodas] = useState(false);
  const [diaFiltro, setDiaFiltro] = useState('all');

  const prefixo = isPt ? PREFIXO_GRATIDAO.pt : PREFIXO_GRATIDAO.en;
  const listas = formato === 'tres-coisas' || formato === 'plano';
  const nCampos = campos && formato === formatoInicial && (formato === 'gratidao' || formato === 'importa' || formato === 'livre')
    ? Math.min(3, Math.max(1, Math.round(campos))) : 0;
  const preenchidos = porCampo.slice(0, nCampos).map(v => v.trim());
  const completo = preenchidos.every(Boolean);
  const rascunho = nCampos
    ? (completo ? preenchidos.map(v => formato === 'gratidao' ? `${prefixo} ${v}` : v).join('\n') : '')
    : listas
    ? linhas.filter(l => l.trim()).join('\n')
    : formato === 'gratidao' ? (texto.trim() ? `${prefixo} ${texto.trim()}` : '') : texto;
  const sofrimento = useMemo(() => sinaisDeSofrimento(rascunho), [rascunho]);
  const mostraApoio = sofrimento || sinalSalvo;

  const mudou = () => { setAviso(null); setSinalSalvo(false); };
  const guardar = () => {
    if (!rascunho.trim()) return;
    const at = Date.now(), texto0 = rascunho;
    onChange(c => addEntry(c, day, formato, texto0, at));
    setSinalSalvo(sofrimento);
    setLinhas(['', '', '']); setTexto(''); setPorCampo(['', '', '']); setAviso('ok');
  };
  const apagar = (id: string) => onChange(c => removeEntry(c, id));
  const apagarTudo = () => { onChange(() => []); setConfirmaApagar(false); setAviso(null); };

  return (
    <div data-caderno style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <p style={{ ...sectionHead, flex: 1 }}>{tx('Escrever hoje', 'Write today')}</p>
        <ModalInfo language={language} align="right" label={tx('Onde fica o que você escreve', 'Where your writing lives')}>
          <span style={{ display: 'block' }}>
            {tx('Fica só no seu save, na nuvem: nenhuma IA lê, o chat não vê. Apague uma entrada ou tudo quando quiser.', 'It stays in your save, in the cloud: no AI reads it, the chat cannot see it. Delete one entry or everything any time.')}
          </span>
          <span style={{ display: 'block', marginTop: 6 }}>
            {tx('Nada aqui conta nem pontua. Se escrever sobre algo difícil remexer coisas, pare quando quiser; isto não substitui ajuda profissional.', 'Nothing here counts or scores. If writing about something hard stirs things up, stop any time; this does not replace professional help.')}
          </span>
        </ModalInfo>
      </div>

      <div role="radiogroup" aria-label={tx('Formato', 'Format')} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {CADERNO_CARDS.map(f => (
          <Segment key={f} selected={formato === f} onSelect={() => { setFormato(f); mudou(); }} label={isPt ? FORMATO[f].pt : FORMATO[f].en} />
        ))}
        {/* Free writing: botão do MESMO tamanho/estilo dos outros, de ponta a ponta do modal (o wrapper é flex para o Segment `flex:1` esticar; dono, 24/11/2026). */}
        <div data-caderno-livre style={{ gridColumn: '1 / -1', display: 'flex' }}>
          <Segment selected={formato === 'livre'} onSelect={() => { setFormato('livre'); mudou(); }} label={isPt ? FORMATO.livre.pt : FORMATO.livre.en} />
        </div>
      </div>

      <div data-caderno-form style={{ ...sheetCard }}>
        <label htmlFor="caderno-campo-0" style={{ ...sm2Text, fontWeight: 600 }}>
          {isPt ? FORMATO[formato].askPt : FORMATO[formato].askEn}
        </label>
        {nCampos > 0
          ? porCampo.slice(0, nCampos).map((v, i) => {
            const gr = formato === 'gratidao';
            const guia = formato === 'importa' ? (isPt ? GUIA_IMPORTA.pt : GUIA_IMPORTA.en)[i]
              : formato === 'livre' ? (isPt ? GUIA_LIVRE.pt : GUIA_LIVRE.en)[i] : undefined;
            return (
              <div key={i} data-caderno-campo style={{ ...areaStyle, minHeight: 0, display: 'flex', gap: 'var(--sm2-space-2)', alignItems: 'flex-start' }}>
                {gr ? <CaixaGratidao
                  prefixo={prefixo} digitado={v} id={`caderno-campo-${i}`} data-caderno-texto rows={3}
                  aria-label={`${prefixo}, ${tx('campo', 'field')} ${i + 1}`}
                  maxLength={Math.floor(MAX_CHARS / nCampos) + prefixo.length + 1}
                  onChange={e => { const n = [...porCampo]; n[i] = semPrefixo(prefixo, e.target.value, v); setPorCampo(n); mudou(); }}
                  style={{ ...areaStyle, minHeight: 72, padding: 0, border: 'none', flex: 1 }}
                /> : <textarea
                  id={`caderno-campo-${i}`} data-caderno-texto value={v} placeholder={guia} rows={3}
                  aria-label={`${guia ?? prefixo}, ${tx('campo', 'field')} ${i + 1}`}
                  maxLength={Math.floor(MAX_CHARS / nCampos)}
                  onChange={e => { const n = [...porCampo]; n[i] = e.target.value; setPorCampo(n); mudou(); }}
                  style={{ ...areaStyle, minHeight: 72, padding: 0, border: 'none', flex: 1 }}
                />}
              </div>
            );
          })
          : listas
          ? linhas.map((v, i) => (
            <Field
              key={i} id={`caderno-campo-${i}`} value={v} maxLength={300} autoComplete="off"
              placeholder={formato === 'plano' ? `${i + 1}. ${tx('ex.: treinar às 7h na academia', 'e.g. work out at 7am at the gym')}` : `${i + 1}.`}
              aria-label={`${formato === 'plano' ? tx('Prioridade', 'Priority') : tx('Coisa boa', 'Good thing')} ${i + 1}`}
              onChange={e => { const n = [...linhas]; n[i] = e.target.value; setLinhas(n); mudou(); }}
            />
          ))
          : (
            <>
              {formato === 'importa' && (
                <ul data-caderno-guia style={{ ...sm2Hint, margin: 0, paddingLeft: 18 }}>
                  {(isPt ? GUIA_IMPORTA.pt : GUIA_IMPORTA.en).map(q => <li key={q}>{q}</li>)}
                </ul>
              )}
            {formato === 'gratidao'
              ? <CaixaGratidao prefixo={prefixo} digitado={texto} id="caderno-campo-0" data-caderno-texto maxLength={MAX_CHARS + prefixo.length + 1}
                  onChange={e => { setTexto(semPrefixo(prefixo, e.target.value, texto)); mudou(); }} style={areaStyle} />
              : <textarea id="caderno-campo-0" data-caderno-texto value={texto} maxLength={MAX_CHARS}
                  onChange={e => { setTexto(e.target.value); mudou(); }} style={areaStyle} />}
            </>
          )}
        {nCampos > 0
          ? (
            <>
              <button type="button" data-caderno-guardar aria-disabled={!completo} aria-describedby="caderno-motivo" onClick={guardar} style={sm2Button('primary', !completo)}>
                {tx('Guardar', 'Save')}
              </button>
              <p id="caderno-motivo" style={{ ...sm2Hint, margin: 0 }}>
                {completo ? '' : nCampos === 1 ? tx('Preencha o campo para guardar.', 'Fill in the field to save.')
                  : nCampos === 2 ? tx('Preencha os 2 campos para guardar.', 'Fill in both fields to save.')
                  : tx('Preencha os 3 campos para guardar.', 'Fill in all 3 fields to save.')}
              </p>
            </>
          )
          : (
            <button type="button" data-caderno-guardar disabled={!rascunho.trim()} onClick={guardar} style={sm2Button('primary', !rascunho.trim())}>
              {tx('Guardar', 'Save')}
            </button>
          )}
        {aviso === 'ok' && <p role="status" data-caderno-ok style={{ ...sm2Hint, margin: 0 }}>{tx('Guardado no seu save.', 'Saved to your save.')}</p>}
      </div>

      {mostraApoio && (
        <div data-caderno-apoio style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <p style={{ ...sm2Text, margin: 0 }}>
            {tx('Parece um dia pesado. Você não precisa passar por isso sozinho.', 'This sounds like a heavy day. You do not have to go through it alone.')}
          </p>
          <SupportNote isPt={isPt} />
        </div>
      )}

      {entries.length > 0 && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <p style={{ ...sectionHead, flex: 1 }}>{tx('Suas anotações', 'Your notes')}</p>
            {new Set(entries.map(e => e.day)).size > 1 && <label style={{ ...sm2Hint, display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>{tx('Dia', 'Day')}</span>
              <select aria-label={tx('Filtrar por dia', 'Filter by day')} value={diaFiltro} onChange={e => { setDiaFiltro(e.target.value); setMostrarTodas(true); }} style={{ minHeight: 40, maxWidth: 180, color: 'var(--sm2-ink)', background: 'var(--sm2-surface)', border: '1px solid var(--sm2-border)', borderRadius: 8, padding: '0 8px' }}>
                <option value="all">{tx('Todos os dias', 'All days')}</option>
                {[...new Set(entries.map(e => e.day))].sort((a, b) => b.localeCompare(a)).map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </label>}
          </div>
          {(() => {
            const filtradas = diaFiltro === 'all' ? entries : entries.filter(e => e.day === diaFiltro);
            const visiveis = mostrarTodas ? filtradas : filtradas.slice(0, 3);
            return <>
          <ul style={sheetCardList} data-caderno-lista>
            {visiveis.map(e => (
              <li key={e.id} data-caderno-entrada style={{ ...sheetCard, flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1, minWidth: 0 }}>
                  <span style={{ ...sm2Hint, margin: 0 }}>
                    {e.day} · {isPt ? FORMATO[e.formato].pt : FORMATO[e.formato].en}
                  </span>
                  <span style={{ ...sm2Text, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{e.text}</span>
                </span>
                <button
                  type="button" data-caderno-apagar={e.id} onClick={() => apagar(e.id)}
                  aria-label={tx('Apagar esta anotação', 'Delete this note')} title={tx('Apagar esta anotação', 'Delete this note')}
                  style={{ width: 44, height: 44, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--sm2-muted)' }}
                >
                  <Icon name="delete" size={20} tone="inherit" />
                </button>
              </li>
            ))}
          </ul>
          {filtradas.length > 3 && <button type="button" data-caderno-ver-todas onClick={() => setMostrarTodas(v => !v)} style={sm2Button('quiet')}>
            {mostrarTodas ? tx('Mostrar menos', 'Show fewer') : tx('Ver todas', 'View all')}
          </button>}
            </>;
          })()}
          {!confirmaApagar
            ? <button type="button" data-caderno-apagar-tudo onClick={() => setConfirmaApagar(true)} style={sm2Button('quiet')}>{tx('Apagar tudo', 'Delete everything')}</button>
            : (
              <div className="sm2-acoes">
                <button type="button" data-caderno-apagar-confirma onClick={apagarTudo} style={sm2Button('danger')}>{tx('Apagar tudo mesmo', 'Delete everything for real')}</button>
                <button type="button" onClick={() => setConfirmaApagar(false)} style={sm2Button('ghost')}>{tx('Voltar', 'Back')}</button>
              </div>
            )}
        </>
      )}
    </div>
  );
}
