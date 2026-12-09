// Pages d'un cahier, dans l'ordre d'impression (docs/03-analyse-fonctionnelle.md §4, reference/noel/pages.js).
import type { Cahier, Mission } from '../types.ts';

export type PageCahier =
  | { type: 'couverture' }
  | { type: 'ouverture' }
  | { type: 'progression' }                       // « Mes étoiles », « Mes citrouilles »…
  | { type: 'imagier'; semaine: number; partie: 0 | 1 }
  | { type: 'activites'; mission: number }
  | { type: 'creation'; mission: number }         // histoire du jour, coloriage, mot à repasser
  | { type: 'finale' }
  | { type: 'bravo' }
  | { type: 'bonus-mode-emploi' }
  | { type: 'bonus-marionnettes' }
  | { type: 'bonus-carte' }
  | { type: 'dessins' }                           // pages libres du livret plié (RG22)
  | { type: 'quatrieme' };

/** Pages de l'activité bonus : imprimées à part, sans numéro de page. */
export const PAGES_BONUS: PageCahier[] = [{ type: 'bonus-mode-emploi' }, { type: 'bonus-marionnettes' }, { type: 'bonus-carte' }];
export const PAGE_DESSINS: PageCahier = { type: 'dessins' };
export const PAGE_QUATRIEME: PageCahier = { type: 'quatrieme' };

/** Pages numérotées du cahier : couverture, ouverture, progression, puis pour chaque semaine son imagier
    et ses missions (activités puis création), enfin la mission finale et « Bravo ». */
export function pagesDuCahier(cahier: Cahier, missions: Mission[]): PageCahier[] {
  const duCahier = cahier.missions
    .map((n) => missions.find((m) => m.numero === n))
    .filter((m): m is Mission => m !== undefined);
  const semaines = [...new Set(duCahier.filter((m) => m.numero > 0).map((m) => m.semaine))].sort();
  const pages: PageCahier[] = [{ type: 'couverture' }, { type: 'ouverture' }, { type: 'progression' }];
  for (const semaine of semaines) {
    pages.push({ type: 'imagier', semaine, partie: 0 }, { type: 'imagier', semaine, partie: 1 });
    for (const m of duCahier.filter((x) => x.numero > 0 && x.semaine === semaine)) {
      pages.push({ type: 'activites', mission: m.numero }, { type: 'creation', mission: m.numero });
    }
  }
  if (duCahier.some((m) => m.numero === 0)) pages.push({ type: 'finale' });
  pages.push({ type: 'bravo' });
  return pages;
}

/** Numéro de mission de la page activités, pour les boutons ↻ (la finale est la mission 0). */
export function missionActivites(page: PageCahier): number | undefined {
  if (page.type === 'activites') return page.mission;
  if (page.type === 'finale') return 0;
  return undefined;
}

/** Nom d'une page, pour l'aperçu et les pages de test. */
export function libellePage(page: PageCahier): string {
  switch (page.type) {
    case 'couverture': return 'Couverture';
    case 'ouverture': return 'Ouverture';
    case 'progression': return 'Progression';
    case 'imagier': return `Imagier, semaine ${page.semaine}${page.partie ? ' (suite)' : ''}`;
    case 'activites': return `Mission ${page.mission}, activités`;
    case 'creation': return `Mission ${page.mission}, histoire et création`;
    case 'finale': return 'Mission finale';
    case 'bravo': return 'Bravo';
    case 'bonus-mode-emploi': return 'Bonus : mode d’emploi';
    case 'bonus-marionnettes': return 'Bonus : marionnettes';
    case 'bonus-carte': return 'Bonus : carte à offrir';
    case 'dessins': return 'Mes dessins';
    case 'quatrieme': return '4ᵉ de couverture';
  }
}
