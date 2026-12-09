import { describe, expect, it } from 'vitest';
import { donneesDuTheme } from '../donnees.ts';
import { largeurMot, peutRepasser, traitsDuMot } from './lettres.ts';

describe('lettres à repasser', () => {
  it('mesure un mot : largeurs des lettres et écarts (reference/noel/lettres.js)', () => {
    expect(largeurMot('I', false)).toBe(0);
    expect(largeurMot('LA', false)).toBe(50 + 28 + 70);
    expect(largeurMot('il', true)).toBe(0 + 18 + 0);
  });

  it('donne un point de départ par trait, décalé dans le mot', () => {
    const traits = traitsDuMot('TE', false);
    expect(traits).toHaveLength(2 + 4);
    expect(traits[0].depart).toEqual({ x: 0, y: 0 });
    expect(traits[2]).toMatchObject({ dx: 56 + 28, depart: { x: 84, y: 0 } });
  });

  it('sait tracer tous les mots à repasser des cahiers de Noël, et « Joyeux Noël »', () => {
    const { missions } = donneesDuTheme('noel');
    const mots = missions.flatMap((m) => Object.values(m.creative).flat())
      .filter((a) => a.type === 'repasseLettres')
      .flatMap((a) => [[String(a.params?.maj), false], [String(a.params?.min), true]] as const);
    expect(mots.length).toBeGreaterThan(0);
    for (const [mot, minuscules] of [...mots, ['JOYEUX', false] as const, ['NOËL', false] as const]) {
      expect(peutRepasser(mot, minuscules), mot).toBe(true);
    }
  });

  it('refuse une lettre inconnue', () => {
    expect(peutRepasser('KIWI', false)).toBe(false);
    expect(() => largeurMot('K', false)).toThrow(/inconnue/);
  });
});
