/**
 * COMANDOS PELA CONVERSA (docs/CHAT-SOULMON.md §9): interface, tema, idioma, visual da casa, sons, música, tela anos 90, jogos, lugares e telas.
 * Aplica pelas MESMAS funções das telas, que o App entrega em `ChatLookApp`; no aparelho, sem rede e sem IA.
 * Mora fora do App (teto de bytes da entrada): entra no chunk do ChatBox.
 */
import type { UiSkin } from './uiSkin';
import type { ThemeMode } from '../contexts/ThemeContext';
import type { GameState } from '../contexts/GameStateContext';
import type { SlotId } from './petStage';
import type { SalaoGame } from '../components/play/PlaySheets';
import { areaLockedAt, buildingLockLine, type BuildingId } from './gates';
import { bondLevelFor } from './bond';
import { areaView, type ViewType } from '../navigation';
import { detectChatCommand, type ChatCommand } from './chatCommands';
import { isDemoHiddenLot, isDemoMode } from './demoMode';
import { funTicketStatus } from './funTickets';
import { HOME_SKINS_ATIVAS, HOME_SKIN_PADRAO, homeSkinAplicada, homeSkinsDoJogador } from './homeSkin';
import { fundoCrtLigado, ligarFundoCrt } from './fundoCrt';
import { desligarMusica, ligarMusica, musicaPreferida } from './musica';
import { isMuted } from './sounds';
import { setTxLanguage, tx, type Language } from './i18n';
import { trocarIdiomaExtra } from './i18nLoader';

/** O que o App entrega. Vem num ref vivo: o "Desfazer" do toast pode ser tocado depois de a Home desmontar. */
export interface ChatLookApp {
  state: GameState;
  ui: { skin: UiSkin; setSkin: (skin: UiSkin) => void };
  theme: { mode: ThemeMode; resolvedTheme: 'light' | 'dark'; setMode: (mode: ThemeMode) => void };
  /** O idioma ESCOLHIDO (PT/EN), não o efetivo de um idioma extra. */
  language: Language;
  setLanguage: (language: Language) => void;
  saveHome: (decor: Partial<Record<SlotId, string>>, background: string | null, skin?: string | null) => void;
  toggleSound: () => void;
  /** Tutorial da Home na tela: nada de navegar. */
  tutorial: boolean;
  goToBuilding: (building: BuildingId) => void;
  goTo: (view: ViewType) => void;
  /** `false` = o Soulmon dorme; o aviso é da própria função. */
  startGame: (game: SalaoGame) => boolean;
  openMissions: () => void;
  /** `null` = sem carta (ou demo): a Home nem mostra o envelope. */
  openMail: (() => void) | null;
  openAgenda: () => void;
  openGuide: () => void;
  openBackpack: () => void;
}
export type ChatLookRef = { readonly current: ChatLookApp };

/** `undo` ausente = nada mudou. `remonta` = a troca remonta as telas (idioma extra): o aviso espera por elas. */
export interface ChatLookResult { fala: string; undo?: () => void; remonta?: boolean }

const plano = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

/** "Pingo, modo escuro": sem o nome do Soulmon na frente, se a frase inteira não for comando. */
function comandoDe(message: string, petName: string): ChatCommand | null {
  const direto = detectChatCommand(message);
  if (direto) return direto;
  const m = plano(message), nome = plano(petName);
  return nome && m.startsWith(nome) && /^[\s,.:;!-]/.test(m.slice(nome.length)) ? detectChatCommand(m.slice(nome.length)) : null;
}

/** `null` = não é comando: a mensagem segue para a conversa. */
export function runChatLook(message: string, petName: string, ref: ChatLookRef): ChatLookResult | null {
  const c = comandoDe(message, petName);
  if (!c) return null;
  const app = ref.current;
  const jaEsta = (): ChatLookResult => ({ fala: tx('Já está assim por aqui.', "It's already like that here.") });
  const vamos = (): ChatLookResult => ({ fala: tx('Vamos lá.', "Let's go.") });
  const naDemo = (): ChatLookResult => ({ fala: tx('Isso não está na demo.', "That isn't in the demo.") });
  if ((c.type === 'go_building' || c.type === 'go_area' || c.type === 'open_screen' || c.type === 'play_game') && app.tutorial) {
    return { fala: tx('Depois do tutorial a gente vai.', "We'll go after the tutorial.") };
  }

  switch (c.type) {
    case 'set_ui_skin': {
      const antes = app.ui.skin;
      if (antes === c.value) return jaEsta();
      app.ui.setSkin(c.value);
      return {
        fala: c.value === 'minimal' ? tx('Tirei a arte das molduras. Ficou mais simples.', 'I took the art off the frames. Simpler now.') : tx('As molduras com arte voltaram.', 'The frames have their art back.'),
        undo: () => ref.current.ui.setSkin(antes),
      };
    }
    case 'set_theme': {
      const antes = app.theme.mode;
      if (app.theme.resolvedTheme === c.value) return jaEsta();
      app.theme.setMode(c.value);
      return {
        fala: c.value === 'dark' ? tx('Apaguei a luz. Ficou escuro por aqui.', "Lights off. It's dark in here now.") : tx('Acendi a luz. Ficou claro por aqui.', "Lights on. It's bright in here now."),
        undo: () => ref.current.theme.setMode(antes),
      };
    }
    case 'set_language': {
      const antes = app.language;
      // O extra em uso é o do <html>: o detectado do aparelho não fica no storage.
      const extra = document.documentElement.dataset.locale ?? null;
      if (!extra && antes === c.value) return jaEsta();
      if (extra) void trocarIdiomaExtra(null, undefined, c.value);
      app.setLanguage(c.value);
      setTxLanguage(c.value); // o App só repete isto no próximo render; a confirmação já sai no idioma novo
      return {
        fala: tx('Agora falo com você em português.', "I'll talk to you in English now."),
        undo: () => { ref.current.setLanguage(antes); if (extra) void trocarIdiomaExtra(extra); },
        remonta: !!extra,
      };
    }
    case 'set_home_skin': {
      if (!HOME_SKINS_ATIVAS) return null;
      const antes = homeSkinAplicada(app.state)?.id ?? null;
      if ((antes ?? HOME_SKIN_PADRAO) === c.value) return jaEsta();
      if (!homeSkinsDoJogador(app.state).has(c.value)) return { fala: tx('Esse visual ainda não está com a gente. Ele fica na loja da Panora, no Mercado.', "We don't have that look yet. It's in Panora's shop, at the Market.") };
      const fundo = app.state.equippedBackground ?? null, ui = app.ui.skin, tema = app.theme.mode;
      app.saveHome(app.state.equippedDecor ?? {}, fundo, c.value === HOME_SKIN_PADRAO ? null : c.value);
      return {
        fala: c.value === 'rosa' ? tx('A casa agora é Cotton Candy.', 'The house is Cotton Candy now.') : tx('A casa voltou a ser Soul Flame.', 'The house is back to Soul Flame.'),
        undo: () => {
          const a = ref.current, decor = a.state.equippedDecor ?? {};
          a.saveHome(decor, fundo, antes);
          a.saveHome(decor, fundo); // equipar a Cotton Candy troca o fundo; a 2ª gravação devolve o que estava
          a.ui.setSkin(ui);
          a.theme.setMode(tema);
        },
      };
    }
    case 'set_sound': {
      if (isMuted() !== c.value) return jaEsta();
      app.toggleSound();
      return {
        fala: c.value ? tx('Os sons voltaram.', 'Sounds are back on.') : tx('Desliguei os sons.', 'Sounds are off.'),
        undo: () => { if (isMuted() !== c.value) ref.current.toggleSound(); },
      };
    }
    case 'set_music': {
      const mudo = c.value && isMuted();
      const silencio = () => tx('A música está ligada, mas só toca com os sons ligados.', 'Music is on, but it only plays with sounds on.');
      if (musicaPreferida() === c.value) return mudo ? { fala: silencio() } : jaEsta();
      const por = (on: boolean) => (on ? ligarMusica() : desligarMusica());
      por(c.value);
      return {
        fala: mudo ? silencio() : c.value ? tx('Liguei a música.', 'Music is on.') : tx('Desliguei a música.', 'Music is off.'),
        undo: () => por(!c.value),
      };
    }
    case 'set_crt': {
      if (fundoCrtLigado() === c.value) return jaEsta();
      ligarFundoCrt(c.value);
      return {
        fala: c.value ? tx('Liguei a tela dos anos 90.', 'The 90s screen is on.') : tx('Desliguei a tela dos anos 90.', 'The 90s screen is off.'),
        undo: () => ligarFundoCrt(!c.value),
      };
    }
    case 'go_building': {
      const [area, lote] = c.building.split('.');
      if (isDemoMode(app.state) && isDemoHiddenLot(area, lote)) return naDemo();
      app.goToBuilding(c.building as BuildingId); // as travas do prédio são da própria área, que mostra o aviso dela
      return vamos();
    }
    case 'go_area': {
      // O mesmo cadeado e o mesmo caminho do toque no Mapa (`MapPage`).
      const locked = areaLockedAt(c.area, bondLevelFor(app.state.totalXP ?? 0));
      if (locked) return { fala: buildingLockLine(locked, app.language) };
      app.goTo(areaView(c.area));
      return vamos();
    }
    case 'play_game': {
      const ticket = funTicketStatus(app.state, Date.now());
      if (!ticket.canPlay) {
        app.goToBuilding('jogos.salao'); // o Salão mostra o que falta; o chat não compra nem gasta
        return { fala: ticket.energyMode ? tx('Agora falta energia pra jogar. Te levo ao Salão.', "Not enough energy to play right now. I'll take you to the Hall.") : tx('Pra jogar precisa de ticket. Te levo ao Salão.', "We need a ticket to play. I'll take you to the Hall.") };
      }
      // A rodada só é cobrada depois da pergunta de modo, como no botão Jogar.
      return app.startGame(c.game) ? vamos() : { fala: tx('Ainda estou dormindo. Me acorda e a gente joga.', "I'm still asleep. Wake me and we'll play.") };
    }
    case 'open_screen':
      switch (c.screen) {
        case 'map': app.goTo('map'); break;
        case 'settings': if (isDemoMode(app.state)) return naDemo(); app.goTo('page:settings'); break;
        case 'guide': if (isDemoMode(app.state)) return naDemo(); app.openGuide(); break; // o Guia mora nas Configurações
        case 'mail':
          if (isDemoMode(app.state)) return naDemo();
          if (!app.openMail) return { fala: tx('Não tem carta na caixa agora.', "There's no letter in the box right now.") };
          app.openMail();
          break;
        case 'missions': app.openMissions(); break;
        case 'agenda': app.openAgenda(); break;
        case 'backpack': app.openBackpack(); break;
      }
      return vamos();
  }
}
