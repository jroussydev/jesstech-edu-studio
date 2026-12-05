import { describe, expect, it } from 'vitest';
import type { ActiviteConfig, CompositionMission, Mission } from '../types.ts';
import { graineActivite } from './mission.ts';
import { appliquerGraines, regenerer } from './regeneration.ts';

const MISSION = { numero: 4, graine: 404 } as Mission;
const LABY: ActiviteConfig = { type: 'labyrinthe', variante: 'grille carrée', habillage: 'cheminDeTerre' };
const COMPTER: ActiviteConfig = { type: 'compter', variante: 'jusqu\'à 10', params: { objet: 'fantome' } };
const COMPOSITION: Record<number, CompositionMission> = {
  4: { disposition: [['explique', 1], [0]], activites: [COMPTER, LABY] },
};

/** Régénère l'activité de ce rang, puis renvoie la composition affichée et les graines. */
function regenererPuisAppliquer(graines: Record<number, Record<number, number>>, rang: number) {
  const affichee = appliquerGraines(COMPOSITION, graines)[4].activites[rang];
  const suivantes = regenerer(graines, MISSION, rang, affichee);
  return { graines: suivantes, composition: appliquerGraines(COMPOSITION, suivantes) };
}

describe('regenerer', () => {
  it('part de la graine de la mission + rang × 97 et l’augmente de 1', () => {
    expect(regenerer({}, MISSION, 1, LABY)).toEqual({ 4: { 1: 404 + 97 + 1 } });
  });

  it('donne une graine différente à chaque régénération', () => {
    const premiere = regenererPuisAppliquer({}, 1);
    const seconde = regenererPuisAppliquer(premiere.graines, 1);
    const graine = (c: Record<number, CompositionMission>) => graineActivite(MISSION, 1, c[4].activites[1]);
    expect(graine(seconde.composition)).toBe(graine(premiere.composition) + 1);
  });

  it('ne touche pas aux graines des autres activités ni à celles reçues', () => {
    const graines = { 4: { 0: 7 } };
    expect(regenerer(graines, MISSION, 1, LABY)).toEqual({ 4: { 0: 7, 1: 502 } });
    expect(graines).toEqual({ 4: { 0: 7 } });
  });
});

describe('appliquerGraines', () => {
  it('pose la graine sur l’activité régénérée seulement', () => {
    const resultat = appliquerGraines(COMPOSITION, { 4: { 1: 502 } });
    expect(resultat[4].activites[1].graine).toBe(502);
    expect(resultat[4].activites[0]).toBe(COMPTER);
  });

  it('garde l’habillage, la variante et les paramètres', () => {
    const { composition } = regenererPuisAppliquer({}, 1);
    expect(composition[4].activites[1]).toEqual({ ...LABY, graine: 502 });
  });

  it('ne modifie pas la composition reçue', () => {
    appliquerGraines(COMPOSITION, { 4: { 0: 1, 1: 2 } });
    expect(COMPOSITION[4].activites).toEqual([COMPTER, LABY]);
  });

  it('ignore les missions sans graine régénérée', () => {
    expect(appliquerGraines(COMPOSITION, { 9: { 0: 1 } })).toEqual(COMPOSITION);
  });
});
