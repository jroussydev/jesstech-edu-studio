import { describe, expect, it } from 'vitest';
import cahierClaraJson from '../../donnees/cahiers/noel-2026-clara.json';
import cahierHalloweenJson from '../../donnees/cahiers/halloween-2026-mathieu.json';
import missionsHalloweenJson from '../../donnees/themes/halloween/missions.json';
import missionsNoelJson from '../../donnees/themes/noel/missions.json';
import type { Cahier, Mission } from '../types.ts';
import { libellePage, missionActivites, pagesDuCahier } from './pages.ts';

const NOEL = missionsNoelJson as unknown as Mission[];

describe('pages du cahier', () => {
  const pages = pagesDuCahier(cahierClaraJson as Cahier, NOEL);

  it('compte les 29 pages du cahier de Noël (03 §4)', () => {
    expect(pages).toHaveLength(29);
    expect(pages.slice(0, 5).map((p) => p.type)).toEqual(['couverture', 'ouverture', 'progression', 'imagier', 'imagier']);
    expect(pages.slice(-2).map((p) => p.type)).toEqual(['finale', 'bravo']);
  });

  it('range chaque mission dans sa semaine : activités puis création', () => {
    expect(pages[5]).toEqual({ type: 'activites', mission: 1 });
    expect(pages[6]).toEqual({ type: 'creation', mission: 1 });
    expect(pages[15]).toEqual({ type: 'imagier', semaine: 2, partie: 0 });
    expect(pages[17]).toEqual({ type: 'activites', mission: 6 });
  });

  it('donne le numéro de mission des pages qui ont des activités', () => {
    expect(pages.map(missionActivites).filter((n) => n !== undefined)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0]);
  });

  it('nomme chaque page', () => {
    expect(libellePage(pages[3])).toBe('Imagier, semaine 1');
    expect(libellePage(pages[6])).toBe('Mission 1, histoire et création');
  });

  it('garde un cahier d\'une seule mission, sans finale', () => {
    const halloween = pagesDuCahier(cahierHalloweenJson as unknown as Cahier, missionsHalloweenJson as Mission[]);
    expect(halloween.map((p) => p.type)).toEqual(['couverture', 'ouverture', 'progression', 'imagier', 'imagier', 'activites', 'creation', 'bravo']);
  });
});
