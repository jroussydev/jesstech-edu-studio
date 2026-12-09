// Cohérence des fichiers de donnees/ : la composition écrite à la main doit avoir exactement
// la forme que composer.ts produira depuis le catalogue (RG14 à RG20).
import { describe, expect, it } from 'vitest';
import { costumePour } from './cahier/mission.ts';
import {
  CAHIER, CAHIERS, cahierPour, CATALOGUE, donneesDuTheme, imageTheme, MISSIONS, PROFIL, PROFILS, THEME, THEMES, type ThemeId,
} from './donnees.ts';
import { illustrationPour } from './illustrations/index.tsx';

const compositions = Object.entries(CAHIER.composition).map(([numero, composition]) => ({
  numero: Number(numero),
  ...composition,
}));

describe('cahier de Mathieu', () => {
  it('relie le bon profil et le bon thème', () => {
    expect(CAHIER.profil).toBe(PROFIL.id);
    expect(CAHIER.theme).toBe(THEME.id);
  });

  it('a une graine entière (RG3)', () => {
    expect(Number.isInteger(CAHIER.graine)).toBe(true);
  });

  it('compose uniquement des missions du cahier qui existent dans le thème', () => {
    for (const { numero } of compositions) {
      expect(CAHIER.missions).toContain(numero);
      expect(MISSIONS.map((m) => m.numero)).toContain(numero);
    }
  });

  it('n\'utilise que des jeux du catalogue, avec une de leurs variantes', () => {
    for (const { activites } of compositions) {
      for (const activite of activites) {
        const jeu = CATALOGUE.find((j) => j.id === activite.type);
        expect(jeu, activite.type).toBeDefined();
        expect(jeu?.variantes).toContain(activite.variante);
      }
    }
  });

  it('n\'écrit que des habillages du jeu, sans en répéter un (RG14)', () => {
    const ecrits = compositions.flatMap(({ activites }) => activites.filter((a) => a.habillage));
    for (const activite of ecrits) {
      const habillages = CATALOGUE.find((j) => j.id === activite.type)?.habillages?.map((h) => h.id);
      expect(habillages).toContain(activite.habillage);
    }
    const cles = ecrits.map((a) => `${a.type}/${a.habillage}`);
    expect(new Set(cles).size).toBe(cles.length);
  });

  it('place l\'encadré une fois et chaque activité une fois dans la disposition', () => {
    for (const { disposition, activites } of compositions) {
      const blocs = disposition.flat();
      expect(blocs.filter((b) => b === 'explique')).toHaveLength(1);
      const index = blocs.filter((b): b is number => b !== 'explique').sort((a, b) => a - b);
      expect(index).toEqual(activites.map((_, i) => i));
      expect(disposition.every((rangee) => rangee.length === 1 || rangee.length === 2)).toBe(true);
    }
  });
});

describe.each(CAHIERS.map((c) => [c.id, c] as const))('cahier %s', (_, cahier) => {
  const id = cahier.theme as ThemeId;
  const { theme, missions } = donneesDuTheme(id);

  it('relie un thème chargé, ses missions et un profil enregistré', () => {
    expect(theme.id).toBe(id);
    expect(PROFILS.map((p) => p.id)).toContain(cahier.profil);
    expect(cahierPour(id, cahier.profil)).toBe(cahier);
    for (const numero of cahier.missions) expect(missions.map((m) => m.numero)).toContain(numero);
  });

  it('servent l\'image du costume de chaque mission', () => {
    for (const numero of cahier.missions) expect(imageTheme(id, costumePour(theme, numero).image)).toBeTruthy();
  });

  it('ont un dessin pour chaque mot des missions, chaque décoration et chaque paramètre écrit', () => {
    const mots = cahier.missions.flatMap((n) => missions.find((m) => m.numero === n)!.mots);
    const images = mots.map((id) => theme.mots.find((m) => m.id === id)!.image);
    const params = Object.values(cahier.composition).flatMap((c) => c.activites)
      .flatMap((a) => [a.params?.objet, a.params?.arrivee]).filter((v): v is string => typeof v === 'string');
    for (const cle of [...images, ...theme.decorations, ...params]) expect(() => illustrationPour(cle), cle).not.toThrow();
  });

});

it('n\'a pas de cahier d\'Halloween pour Clara', () => {
  expect(cahierPour('halloween', 'clara')).toBeUndefined();
  expect(Object.keys(THEMES)).toEqual(['halloween', 'noel']);
});

it('signale une image absente du thème', () => {
  expect(() => imageTheme('noel', 'filou-cape.png')).toThrow(/introuvable/);
});

describe('thème', () => {
  it('a une illustration pour chaque décoration', () => {
    for (const cle of THEME.decorations) expect(() => illustrationPour(cle), cle).not.toThrow();
  });
});

describe('missions du thème', () => {
  it('n\'utilisent que des mots du thème', () => {
    const mots = THEME.mots.map((m) => m.id);
    for (const mission of MISSIONS) {
      for (const mot of mission.mots) expect(mots).toContain(mot);
    }
  });

  it('ont les textes de Mathieu : encadré, histoire et note parent', () => {
    for (const mission of MISSIONS) {
      expect(mission.explique[PROFIL.id]?.texte).toBeTruthy();
      expect(mission.histoire[PROFIL.id]).toBeTruthy();
      expect(mission.parent[PROFIL.id]).toBeTruthy();
    }
  });

  it('ont chacune un costume de Filou dont l\'image existe', () => {
    for (const mission of MISSIONS) {
      expect(imageTheme(THEME.id, costumePour(THEME, mission.numero).image)).toBeTruthy();
    }
  });
});
