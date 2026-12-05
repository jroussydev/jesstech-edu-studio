import type { ActiviteConfig, CompositionMission, Mission } from '../types.ts';
import { rangeesDePage } from './disposition.ts';
import { graineActivite } from './mission.ts';

/** Graines posées par « Régénérer » (RG3) : numéro de mission → rang de l'activité dans la composition → graine.
    Gardées dans l'état de l'application, perdues au rechargement (décision du 2026-12-04). */
export type Graines = Record<number, Record<number, number>>;

/** Nouvelles graines où l'activité de ce rang prend sa graine actuelle + 1 (RG3) ; les autres activités ne changent pas.
    `config` est l'activité telle qu'affichée, graines déjà appliquées. */
export function regenerer(graines: Graines, mission: Mission, rang: number, config: ActiviteConfig): Graines {
  const suivante = graineActivite(mission, rang, config) + 1;
  return { ...graines, [mission.numero]: { ...graines[mission.numero], [rang]: suivante } };
}

/** Composition où chaque activité régénérée reçoit sa graine. Le reste (variante, habillage, params) est gardé tel quel. */
export function appliquerGraines(
  composition: Record<number, CompositionMission>,
  graines: Graines,
): Record<number, CompositionMission> {
  const resultat: Record<number, CompositionMission> = {};
  for (const [numero, mission] of Object.entries(composition)) {
    const deLaMission = graines[Number(numero)] ?? {};
    resultat[Number(numero)] = {
      ...mission,
      activites: mission.activites.map((activite, rang) =>
        rang in deLaMission ? { ...activite, graine: deLaMission[rang] } : activite,
      ),
    };
  }
  return resultat;
}

/** Activités régénérables d'une page : `numero` est celui de la consigne (RG6), `rang` celui de l'activité dans la composition. */
export interface ActivitesDePage {
  page: number;
  mission: number;
  activites: { numero: number; rang: number }[];
}

/** Activités des pages d'une face affichée, dans l'ordre des consignes ; les pages sans activité sont omises.
    `missionDePage` donne la mission d'une page activités, ou undefined pour les autres pages. */
export function activitesDesPages(
  pages: (number | null)[],
  missionDePage: (page: number) => number | undefined,
  composition: Record<number, CompositionMission>,
): ActivitesDePage[] {
  return pages.flatMap((page) => {
    if (page === null) return [];
    const mission = missionDePage(page);
    const compositionMission = mission === undefined ? undefined : composition[mission];
    if (mission === undefined || !compositionMission) return [];
    const activites = rangeesDePage(compositionMission.disposition)
      .flatMap((rangee) => rangee.blocs)
      .flatMap((bloc) => (bloc.type === 'activite' ? [{ numero: bloc.numero, rang: bloc.index }] : []));
    return [{ page, mission, activites }];
  });
}
