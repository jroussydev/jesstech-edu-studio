import { describe, expect, it } from 'vitest';
import type { Difficulte, Profil } from '../types.ts';
import { basculerDifficulte, changerPrenom, PRENOM_MAX } from './profil.ts';

const PROFIL: Profil = {
  id: 'test',
  prenom: 'Mathieu',
  age: 5,
  niveau: 'GS',
  adaptations: {
    difficultes: ['vocabulaire', 'consignes'],
    consigne: 'picto',
    activitesParPage: { A4: 3, A5: 2 },
    densite: 'faible',
    repetitionMots: 4,
    motAColorier: true,
  },
};

const ORDRE: Difficulte[] = ['consignes', 'vocabulaire', 'expression', 'motricite'];

describe('changerPrenom', () => {
  it('retire les espaces de début et garde ceux de fin', () => {
    expect(changerPrenom(PROFIL, '  Marie ').prenom).toBe('Marie ');
  });

  it('borne la longueur', () => {
    expect(changerPrenom(PROFIL, 'A'.repeat(30)).prenom).toHaveLength(PRENOM_MAX);
  });

  it('accepte un prénom vide et ne modifie pas le profil reçu', () => {
    expect(changerPrenom(PROFIL, '').prenom).toBe('');
    expect(PROFIL.prenom).toBe('Mathieu');
  });
});

describe('basculerDifficulte', () => {
  it('coche une difficulté à sa place dans l’ordre du catalogue', () => {
    const profil = basculerDifficulte(PROFIL, 'expression', ORDRE);
    expect(profil.adaptations.difficultes).toEqual(['consignes', 'vocabulaire', 'expression']);
  });

  it('décoche une difficulté déjà cochée', () => {
    const profil = basculerDifficulte(PROFIL, 'vocabulaire', ORDRE);
    expect(profil.adaptations.difficultes).toEqual(['consignes']);
  });

  it('ne modifie pas le profil reçu', () => {
    basculerDifficulte(PROFIL, 'motricite', ORDRE);
    expect(PROFIL.adaptations.difficultes).toEqual(['vocabulaire', 'consignes']);
  });
});
