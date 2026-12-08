import '../../../src/index.css';
import { createRoot } from 'react-dom/client';
import { CompraConcluida } from '../../../src/components/CompraConcluida';
import { AvisosSheet } from '../../../src/components/nav/AvisosSheet';
import { sm2Button } from '../../../src/components/form/FormKit';
import { setTxLanguage } from '../../../src/utils/i18n';

const q = new URLSearchParams(location.search);
const pt = q.get('lang') !== 'en';
setTxLanguage(pt ? 'pt-BR' : 'en-US');
const aviso = (
  <button type="button" data-soullink-ritual-aviso style={{ ...sm2Button('outline'), width: '100%' }}>
    {pt ? 'Seu Soul Link espera o ritual' : 'Your Soul Link awaits the ritual'}
  </button>
);
createRoot(document.getElementById('root')!).render(
  q.get('s') === 'aviso'
    ? <AvisosSheet open language={pt ? 'pt-BR' : 'en-US'} items={[{ key: 'soulLinkRitual', node: aviso }]} onClose={() => {}} />
    : <CompraConcluida kind="unlock" onClose={() => {}} onDepois={() => {}} />,
);
