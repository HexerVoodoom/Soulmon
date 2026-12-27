/** A leitura do oráculo (local, sem IA): serve ao ritual pago, ao prompt do rookie de quem tem vaga e à retomada dele. */
import { generateOracleAsync, type OracleInput, type OracleResult } from './oracle';
import type { City } from './soulProfile/cities';
import type { Answers as SoulAnswers } from './soulProfile/personality/types';
import { FICHA_VERSAO } from './soulProfile/identity';

export interface DadosLeitura {
  fullName: string; birthDate: string; birthTime: string; timeUnknown: boolean; birthPlace: string;
  birthCity: City | null; answers: Record<string, string>; testAnswers: SoulAnswers;
}

export async function lerOraculo(d: DadosLeitura): Promise<{ r: OracleResult; input: OracleInput }> {
  // O motor da leitura (utils/soulProfile/) puxa a engine de efemérides e é pesado: import DINÂMICO.
  const { buildSoulProfile } = await import('./soulProfile');
  // O perfil de alma é montado NOS DOIS caminhos (mapa astral real e numerologia); sem as 20 respostas os traços ficam neutros.
  const soulProfile = d.birthCity
    ? buildSoulProfile({
      fullName: d.fullName.trim(),
      birthDate: d.birthDate,
      birthTime: d.birthTime,
      timeUnknown: d.timeUnknown,
      placeLabel: d.birthPlace,
      latitude: d.birthCity.latitude,
      longitude: d.birthCity.longitude,
      timeZone: d.birthCity.timeZone,
    }, d.testAnswers)
    : undefined;

  const input: OracleInput = {
    fullName: d.fullName.trim(), birthDate: d.birthDate, birthTime: d.birthTime, birthPlace: d.birthPlace,
    // As 6 do ritual entram na leitura sempre (com os 20 itens, que desde 01/10/2026 todo mundo responde, por cima).
    answers: d.answers,
    // `favoriteCreature` não é mais coletado no ritual (ver FAVORITE_STEP). Texto do jogador no prompt só depois do Renascimento.
    soulProfile,
    fichaVersao: FICHA_VERSAO,
  };
  if (!soulProfile) return { r: await generateOracleAsync(input), input };
  // Pipeline completo: ficha do class-system, companheiro e criatura-inspiração do bestiário.
  const [{ generateOracleComplete }, { renovarPerfil }] = await Promise.all([import('./soulProfile'), import('./soulProfile/ficha/renovarPerfil')]);
  const completo = renovarPerfil(input);
  return { r: (await generateOracleComplete(completo)).result, input: completo };
}
