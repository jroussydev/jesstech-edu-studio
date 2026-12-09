import type { ActiviteConfig } from '../types.ts';

/** Paramètre texte d'une activité (ex. objet : 'fantome') ; signale un paramètre absent. */
export function parametreTexte(config: ActiviteConfig, nom: string): string {
  const valeur = config.params?.[nom];
  if (typeof valeur !== 'string') throw new Error(`Activité « ${config.type} » : paramètre « ${nom} » manquant.`);
  return valeur;
}

/** Paramètre liste de textes (ex. objets : ['sapin', 'flocon']) ; signale un paramètre absent ou vide. */
export function parametreListe(config: ActiviteConfig, nom: string): string[] {
  const valeur = config.params?.[nom];
  if (!Array.isArray(valeur) || valeur.length === 0 || !valeur.every((v) => typeof v === 'string')) {
    throw new Error(`Activité « ${config.type} » : liste « ${nom} » manquante.`);
  }
  return valeur;
}

/** Paramètre liste facultatif : liste vide s'il est absent. */
export function parametreListeFacultatif(config: ActiviteConfig, nom: string): string[] {
  const valeur = config.params?.[nom];
  return Array.isArray(valeur) ? valeur.filter((v): v is string => typeof v === 'string') : [];
}
