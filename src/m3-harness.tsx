import { createRoot } from 'react-dom/client';
import "@fontsource/silkscreen/latin-400.css";
import "@fontsource/silkscreen/latin-700.css";
import './index.css';
import { Match3Game } from './components/Match3Game';
const q = new URLSearchParams(location.search);
document.documentElement.dataset.theme = q.get('theme') ?? 'dark';
createRoot(document.getElementById('root')!).render(
  <Match3Game language="pt-BR" evolutionStage="rookie" petName="Corvo" petElement={q.get('el') ?? 'fogo'} initialMode="pve" seed={Number(q.get('seed') ?? 31337)} bits={50} onSpendBits={() => true} onEarnPoints={() => 0} onExit={() => {}} />
);
