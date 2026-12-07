/**
 * CATÁLOGO DE ATIVIDADES CURADO
 * =============================
 *
 * Dono único dos tipos do catálogo (docs/PLANO-CATALOGO-ATIVIDADES.md). O
 * catálogo em si (os itens) mora em `src/data/activityCatalog.ts`; a
 * revisão de evidência de cada item está em `docs/CATALOGO-EVIDENCIAS.md`.
 *
 * Regra inegociável do plano: **só entra no catálogo comportamento com
 * evidência verificável** (nível A ou B; C só com justificativa marcada).
 * Item sem fonte checável não entra — nunca invente citação.
 *
 * `Activity.catalogId` e `Activity.level` são OPCIONAIS (ver
 * `src/contexts/GameStateContext.tsx`): uma atividade sem `catalogId` é
 * legado/custom, criada pelo fluxo antigo ("criar do zero"). Save antigo
 * hidrata sem nenhum destes campos e continua funcionando exatamente como
 * antes — não há migração destrutiva.
 */

import type { Effort, Schedule } from './taskModel';
import type { ActivityCategory } from './attributes';

/** As áreas = as categorias (fonte única em `./categories`; Criatividade é a 10ª). */
import { LIFE_AREAS, LIFE_AREA_LABEL, type LifeArea } from './categories';
export { LIFE_AREAS, LIFE_AREA_LABEL };
export type { LifeArea };

/** Dificuldades que o onboarding oferece para escolha múltipla (até 3). */
export type StruggleId =
  | 'comecar'
  | 'constancia'
  | 'esquecer'
  | 'energia'
  | 'ansiedade'
  | 'distracao'
  | 'tempo'
  | 'perfeccionismo';

export const STRUGGLE_LABEL: Record<StruggleId, { pt: string; en: string }> = {
  comecar: { pt: 'Começar', en: 'Getting started' },
  constancia: { pt: 'Manter constância', en: 'Staying consistent' },
  esquecer: { pt: 'Esquecer', en: 'Forgetting' },
  energia: { pt: 'Cansaço/energia', en: 'Tiredness/energy' },
  ansiedade: { pt: 'Ansiedade', en: 'Anxiety' },
  distracao: { pt: 'Distração/celular', en: 'Distraction/phone' },
  tempo: { pt: 'Falta de tempo', en: 'Lack of time' },
  perfeccionismo: { pt: 'Perfeccionismo', en: 'Perfectionism' },
};

/** Forças que o onboarding oferece para escolha múltipla (até 3). */
export type StrengthId =
  | 'disciplina'
  | 'curiosidade'
  | 'criatividade'
  | 'sociabilidade'
  | 'organizacao'
  | 'energiaFisica'
  | 'calma'
  | 'persistencia';

export const STRENGTH_LABEL: Record<StrengthId, { pt: string; en: string }> = {
  disciplina: { pt: 'Disciplina', en: 'Discipline' },
  curiosidade: { pt: 'Curiosidade', en: 'Curiosity' },
  criatividade: { pt: 'Criatividade', en: 'Creativity' },
  sociabilidade: { pt: 'Sociabilidade', en: 'Sociability' },
  organizacao: { pt: 'Organização', en: 'Organization' },
  energiaFisica: { pt: 'Energia física', en: 'Physical energy' },
  calma: { pt: 'Calma', en: 'Calm' },
  persistencia: { pt: 'Persistência', en: 'Persistence' },
};

/** Nível de evidência: A = meta-análise/RCT · B = estudo observacional forte
 *  ou consenso de especialistas · C = plausível mas com evidência fraca —
 *  só entra com justificativa explícita em `evidence.note`. */
export type EvidenceLevel = 'A' | 'B' | 'C';

export interface CatalogEvidence {
  level: EvidenceLevel;
  /** Citações no formato "Autor Ano" — cada uma tem de estar checável em
   *  `docs/CATALOGO-EVIDENCIAS.md`. Nunca inventar. */
  refs: string[];
  /** Obrigatória quando `level === 'C'`: por que o item entra mesmo assim. */
  note?: string;
}

/**
 * Recurso do jogo ao qual a atividade se LIGA (beta12 §J): 'steps' = contador de passos (Health Connect/aparelho); 'building:<id>' = um
 * prédio do Mapa ('forja.caderno'; 'forja.oficina' = Oficina do Foco); 'agenda' = a grade do dia ("Planejar o dia", `utils/agendaSave.ts`). Ausente = sem recurso (a maioria; sono e água ficam de fora).
 */
export const CATALOG_RESOURCES = ['steps', 'building:forja.caderno', 'building:forja.oficina', 'agenda'] as const;
export type CatalogResource = (typeof CATALOG_RESOURCES)[number];

export type CatalogLevel = 1 | 2 | 3;

export interface CatalogLevelSpec {
  label: { pt: string; en: string };
  target: { pt: string; en: string };
  effort: Effort;
  /** Meta do nível (SPEC-v5 §2): só onde o nível sobe um número; sem ela o nível muda só a frequência (`defaultSchedule`). */
  meta?: MetaNivel;
  defaultSchedule: Schedule;
}

/** passos = contador; min = duração; qtd = quantidade (com `unidade`); campos = campos do jornal. */
export interface MetaNivel {
  tipo: 'passos' | 'min' | 'qtd' | 'campos';
  valor: number;
  unidade?: { pt: string; en: string };
}

export interface CatalogItem {
  id: string;
  /** 'especifica' = comportamento concreto e mensurável ("beber água").
   *  'abrangente' = comportamento amplo que a pessoa concretiza sozinha
   *  ("estudar"). */
  kind: 'especifica' | 'abrangente';
  area: LifeArea;
  category: ActivityCategory;
  emoji: string;
  name: { pt: string; en: string };
  /** Uma frase: "por que funciona", mostrada no cartão do catálogo. */
  why: { pt: string; en: string };
  /**
   * Normalmente as 3 entradas de nível. **Exceção (A5 da revisão de
   * psicologia)**: itens de exposição gradual têm um único nível ("Seu
   * ritmo") porque o mecanismo é a GRADAÇÃO de cada passo, não a repetição
   * semanal — oferecer "Nível 3 = 3x/semana" faria a pessoa ler o nível mais
   * alto como "o certo" e acumular falhas contra ele.
   */
  levels: [CatalogLevelSpec, CatalogLevelSpec, CatalogLevelSpec] | [CatalogLevelSpec];
  /** Implementation intention sugerida (Gollwitzer & Sheeran 2006). */
  anchorSuggestion?: { pt: string; en: string };
  addresses: StruggleId[];
  leverages: StrengthId[];
  /** Nunca sugerir a quem declarou esta contraindicação (texto livre curto,
   *  usado só para leitura humana — o recomendador não faz match automático
   *  de texto; a exclusão de área "mente"/tratamento é regra própria). */
  contraindications?: string[];
  evidence: CatalogEvidence;
  /**
   * V1 da revisão de psicologia (`docs/reviews/2026-09-28-catalogo-psicologia.md`):
   * item que NUNCA aparece no starter set automático do onboarding — só no
   * navegador do catálogo, atrás de um cartão de aviso (CVV 188/192 PT,
   * linha de crise EN) com "Entendi" explícito antes de poder adicionar.
   * `recommendStarterSet` filtra `optInOnly` antes de pontuar.
   */
  optInOnly?: boolean;
  /** Recurso do jogo ligado a este item (ver CatalogResource); só os itens mapeados em data/catalogResources.ts o declaram. */
  resource?: CatalogResource;
}
