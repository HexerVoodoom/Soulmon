import { tx } from './i18n';

/** Os nomes do corvinho ficam gravados em PT no save (`corvoAdocao.ts`); a tela traduz na leitura. Outro nome passa direto. */
const CORVO: Record<string, () => string> = {
  'Corvinho': () => tx('Corvinho', 'Little Raven'),
  'Corvo de Fresta': () => tx('Corvo de Fresta', 'Rift Raven'),
  'Corvo de Musgo': () => tx('Corvo de Musgo', 'Moss Raven'),
  'Corvo Cobalto': () => tx('Corvo Cobalto', 'Cobalt Raven'),
  'Corvo Rompe-Véu': () => tx('Corvo Rompe-Véu', 'Veilbreaker Raven'),
  'Corvo da Trama': () => tx('Corvo da Trama', 'Braid Raven'),
  'Corvo Vigia': () => tx('Corvo Vigia', 'Warden Raven'),
  'Grão-Corvo da Ruptura': () => tx('Grão-Corvo da Ruptura', 'High Raven of the Rupture'),
  'Grão-Corvo da Trama': () => tx('Grão-Corvo da Trama', 'High Raven of the Braid'),
  'Grão-Corvo da Guarda': () => tx('Grão-Corvo da Guarda', 'High Raven of the Ward'),
  'Corvo Nanquim': () => tx('Corvo Nanquim', 'Inkwing Raven'),
};
export const ravenName = (name: string): string => CORVO[name]?.() ?? name;

/**
 * O nome que o Soulmon MOSTRA.
 *
 * O oráculo sempre devolve um `baseName` — ele é a criatura, não o apelido.
 * Depois de gerado, a pessoa pode batizar o bicho (passo de cadastro do
 * onboarding). O batismo vive em `soulmonMeta.petName` e NUNCA sobrescreve o
 * `baseName`: a página do Oráculo, a bio e a linhagem continuam falando do
 * nome da espécie, e quem já jogava (sem `petName` no save) segue vendo
 * exatamente o que via — a regra do `?? padrão` do projeto.
 *
 * Nome vazio ou só espaços conta como ausente: um save meio gravado não pode
 * apagar o nome do pet da tela.
 */
export function soulmonDisplayName(
  meta?: { baseName?: string; petName?: string } | null,
): string {
  const batizado = meta?.petName?.trim();
  if (batizado) return batizado;
  return ravenName(meta?.baseName?.trim() || '');
}

/**
 * O nome que vai para as NOTIFICAÇÕES (locais e push do servidor).
 *
 * Antes o App passava o nome do ESTÁGIO (espécie) ao NotificationManager, então
 * renomear o Soulmon nunca chegava ao texto agendado nem ao registro de push.
 * Agora é o apelido atual, e o nome do estágio só vale quando não há nenhum.
 */
export function notificationPetName(
  meta: { baseName?: string; petName?: string } | null | undefined,
  stageName: string,
): string {
  return soulmonDisplayName(meta) || stageName;
}
