import '../src/index.css';
import { createRoot } from 'react-dom/client';
import { BattleStage, type StageFighter } from '../src/components/games/BattleStage';
import type { StageStatus } from '../src/utils/combatFx';
import { combatSceneBg } from '../src/utils/combatArt';
import pet from '../src/assets/soulmon/inimigos-tema/cometail-rookie.png';
import f0 from '../src/assets/soulmon/inimigos-tema/hexroot-champion.png';
import f1 from '../src/assets/soulmon/inimigos-tema/orbiscale-champion.png';
import f2 from '../src/assets/soulmon/inimigos-tema/runeblight-champion.png';
const q = new URLSearchParams(location.search);
const nf = Number(q.get('nf') ?? 1);
const tres: StageStatus[] = [
  { kind: 'veneno', turns: 3 }, { kind: 'buff', variant: 'atk', turns: 2 }, { kind: 'silencio', turns: 2 }, { kind: 'hot', turns: 4 },
  { kind: 'queimadura', turns: 2 }, { kind: 'cura', turns: 1 },
];
const me: StageFighter = { key: 'me', sprite: pet, name: 'Cometail', hp: 40, maxHp: 80, element: 'fogo', energy: 0.4, status: tres };
const sprites = [f0, f1, f2];
const foes: StageFighter[] = Array.from({ length: nf }, (_, i) => ({ key: i, sprite: sprites[i], name: ['Hexroot', 'Orbiscale', 'Runeblight'][i], hp: 30, maxHp: 60, element: 'agua', energy: 0.5, status: tres }));
const bg = combatSceneBg('agua');
createRoot(document.getElementById('root')!).render(
  <BattleStage scene={bg ? `url(${bg}) center/cover #123` : '#123'} me={me} foes={foes} target={0} title="Arena" closeLabel="Sair" onClose={() => {}} />,
);
