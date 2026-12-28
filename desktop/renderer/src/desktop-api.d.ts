// API exposta pelo preload do Electron (ausente quando aberto num browser puro,
// ex.: teste com Playwright — por isso todo uso é opcional).
interface SoulmonAuthSession {
  token: string;
  email: string;
  exp: number;
}

interface SoulmonDesktopApi {
  setInteractive(on: boolean): void;
  openMenu(centerX?: number): void;
  minimizeMenu(): void;
  petInfo(): Promise<{ appMode: boolean; look: { sprite: string; facesLeft: boolean; info?: { scale: number; name: string; stageName: string; hearts: number; maxHearts: number; energy: number; maxEnergy: number } } | null }>;
  onPetLook(cb: (look: { sprite: string; facesLeft: boolean; info?: { scale: number; name: string; stageName: string; hearts: number; maxHearts: number; energy: number; maxEnergy: number } }) => void): void;
  sendPetHome(): void;
  openFullApp(): void;
  quit(): void;
  onUpdateReady(cb: () => void): void;
  notifyStateChanged(): void;
  onStateChanged(cb: () => void): void;
  sendEffect(emoji: string, phrase: string): void;
  onEffect(cb: (emoji: string, phrase: string) => void): void;
  getAuth(): Promise<SoulmonAuthSession | null>;
  onAuthChanged(cb: (session: { email: string } | null) => void): void;
  // Mapa 3D (opcionais: preload antigo não tem).
  uiInfo?(): Promise<{ ui: 'map3d' | 'classic'; appMode: boolean; pinned: boolean }>;
  setUiMode?(mode: 'map3d' | 'classic'): void;
  /** `area` ou `area/predio`. */
  openArea?(destino: string): void;
  setPinned?(on: boolean): void;
  moveWindowBy?(dx: number, dy: number): void;
  windowControl?(action: 'minimize' | 'close'): void;
  /** Descarta a sessão no processo principal (410 `account-deleted`). Opcional:
   *  preload antigo não tem. */
  clearAuth?(): void;
}

interface Window {
  soulmonDesktop?: SoulmonDesktopApi;
}
