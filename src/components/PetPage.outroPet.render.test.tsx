// @vitest-environment jsdom
// Dois aparelhos: o perfil local é de um pet e o save, de outro. A página não pode regravar os caches do save.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { waitFor } from '@testing-library/react';
import { renderWithCss } from '../test/renderEnv';
import { ORACLE_QUESTIONS } from '../utils/oracle';
import { CITIES } from '../utils/soulProfile/cities';
import { buildSoulProfile } from '../utils/soulProfile/profile';
import { STORAGE_KEYS } from '../utils/storageKeys';
import { PetPage } from './PetPage';

const c = CITIES[0];
const dados = { fullName: 'Ana Souza', birthDate: '1990-05-10', birthTime: '10:00' };
const perfil = {
  ...dados, birthPlace: c.name, seed: 1,
  answers: Object.fromEntries(ORACLE_QUESTIONS.map(q => [q.id, q.options[0].id])),
  soulProfile: buildSoulProfile({ ...dados, timeUnknown: false, placeLabel: c.name, latitude: c.latitude, longitude: c.longitude, timeZone: c.timeZone }, {}),
};

function montar(petSeed: number) {
  localStorage.setItem(STORAGE_KEYS.SOULMON_PROFILE, JSON.stringify(perfil));
  const onSkills = vi.fn();
  renderWithCss(<PetPage stages={[]} unlockedEvolutions={['rookie']} currentStageId="rookie" petSeed={petSeed} onSkillsComputed={onSkills} />);
  return onSkills;
}

afterEach(() => localStorage.clear());

describe('PetPage com perfil local', () => {
  it('do mesmo pet: recalcula', async () => {
    const onSkills = montar(1);
    await waitFor(() => expect(onSkills).toHaveBeenCalled(), { timeout: 20_000 });
  }, 30_000);

  it('de outro pet: não recalcula nada', async () => {
    const onSkills = montar(2);
    await new Promise(r => setTimeout(r, 1500)); // os módulos já estão em cache pelo teste de cima
    expect(onSkills).not.toHaveBeenCalled();
  }, 30_000);
});
