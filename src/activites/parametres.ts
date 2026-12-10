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

/** Liste dont la longueur est fixée par la forme (« 3 objets », « 4 mots ») : les n premiers éléments.
    Signale une liste trop courte pour la forme. Sans nombre dans la forme, la liste entière. */
export function parametreListeDeLaForme(config: ActiviteConfig, nom: string): string[] {
  const liste = parametreListe(config, nom);
  const n = Number(/^(\d+)\s/.exec(config.variante)?.[1]);
  if (!n) return liste;
  if (liste.length < n) throw new Error(`Activité « ${config.type} » (${config.variante}) : il faut ${n} éléments dans « ${nom} ».`);
  return liste.slice(0, n);
}

/** Paramètre liste facultatif : liste vide s'il est absent. */
export function parametreListeFacultatif(config: ActiviteConfig, nom: string): string[] {
  const valeur = config.params?.[nom];
  return Array.isArray(valeur) ? valeur.filter((v): v is string => typeof v === 'string') : [];
}
