import type { Difficulte, Profil } from '../types.ts';

/** Longueur maximale du prénom saisi : au-delà, il ne tiendrait plus dans l'en-tête même réduit (RG13). */
export const PRENOM_MAX = 20;

/** Nouveau profil avec le prénom saisi : espaces de début retirés, longueur bornée. Les espaces de fin restent (saisie en cours). */
export function changerPrenom(profil: Profil, texte: string): Profil {
  return { ...profil, prenom: texte.trimStart().slice(0, PRENOM_MAX) };
}

/** Nouveau profil où la difficulté est cochée ou décochée ; la liste suit l'ordre du catalogue (`ordre`). */
export function basculerDifficulte(profil: Profil, id: Difficulte, ordre: readonly Difficulte[]): Profil {
  const actuelles = profil.adaptations.difficultes;
  const cochee = !actuelles.includes(id);
  const difficultes = ordre.filter((d) => (d === id ? cochee : actuelles.includes(d)));
  return { ...profil, adaptations: { ...profil.adaptations, difficultes } };
}
