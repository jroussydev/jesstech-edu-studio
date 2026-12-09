import { melange } from '../lib/melange.ts';
import { creerRng } from '../lib/rng.ts';
import type { CompositionMission, Habillage, Jeu, Niveau } from '../types.ts';
import { niveauDansPlage } from './niveaux.ts';

/** Complète les habillages manquants d'un cahier, sans jamais répéter un habillage d'un même jeu (RG14).
    Les habillages déjà écrits sont gardés et comptent comme utilisés. Les autres sont pris parmi ceux conseillés
    pour la classe, dans un ordre tiré une seule fois pour tout le cahier avec sa graine (décision du 2026-10-23),
    ou dans l'ordre du catalogue sans graine ; quand tous ont servi, un nouveau tour commence, dans le même ordre.
    Missions parcourues dans l'ordre donné (par défaut celui des numéros), activités dans l'ordre de la composition. */
export function attribuerHabillages(
  composition: Record<number, CompositionMission>,
  catalogue: Jeu[],
  niveau: Niveau,
  graine?: number,
  ordre?: number[],
): Record<number, CompositionMission> {
  const numeros = (ordre ?? Object.keys(composition).map(Number).sort((a, b) => a - b)).filter((n) => composition[n]);
  const rng = graine === undefined ? undefined : creerRng(graine);
  const tirage = new Map<string, Habillage[]>();   // jeu → habillages candidats, dans l'ordre du cahier
  for (const jeu of catalogue) {
    if (!jeu.habillages?.length) continue;
    const conseilles = jeu.habillages.filter((h) => niveauDansPlage(niveau, h.niveaux));
    const candidats = conseilles.length > 0 ? conseilles : jeu.habillages;
    tirage.set(jeu.id, rng ? melange(candidats, rng) : candidats);
  }
  const utilises = new Map<string, Set<string>>();   // jeu → habillages déjà pris
  const dejaPris = (type: string) => utilises.get(type) ?? utilises.set(type, new Set()).get(type)!;

  for (const numero of numeros) {
    for (const activite of composition[numero].activites) {
      if (activite.habillage) dejaPris(activite.type).add(activite.habillage);
    }
  }

  const resultat: Record<number, CompositionMission> = {};
  for (const numero of numeros) {
    const mission = composition[numero];
    resultat[numero] = {
      ...mission,
      activites: mission.activites.map((activite) => {
        const candidats = tirage.get(activite.type);
        if (activite.habillage || !candidats) return activite;

        const pris = dejaPris(activite.type);
        if (candidats.every((h) => pris.has(h.id))) candidats.forEach((h) => pris.delete(h.id));
        const choisi = candidats.find((h) => !pris.has(h.id))!;
        pris.add(choisi.id);
        return { ...activite, habillage: choisi.id };
      }),
    };
  }
  return resultat;
}
