// Tournures des consignes, à partir des mots d'une illustration (reprises de reference/noel/generateurs.js).
import { illustrationPour, type Illustration } from '../illustrations/index.tsx';

const feminin = (i: Illustration) => i.article === 'la' || i.feminin === true;

/** « jusqu'au sapin », « jusqu'à la boule », « jusqu'à l'étoile ». */
export function jusqua(cle: string): string {
  const i = illustrationPour(cle);
  if (i.article === 'le') return `jusqu'au ${i.singulier}`;
  return i.article === "l'" ? `jusqu'à l'${i.singulier}` : `jusqu'à la ${i.singulier}`;
}

/** « le sapin », « la boule », « l'étoile ». */
export function leX(cle: string): string {
  const i = illustrationPour(cle);
  return i.article === "l'" ? `l'${i.singulier}` : `${i.article} ${i.singulier}`;
}

/** « tous les sapins », « toutes les étoiles ». */
export function tousLes(cle: string): string {
  const i = illustrationPour(cle);
  return `${feminin(i) ? 'toutes' : 'tous'} les ${i.pluriel}`;
}

/** Mot en capitales (« SAPIN », « BONHOMME DE NEIGE »). */
export function enCapitales(cle: string): string {
  return illustrationPour(cle).singulier.toUpperCase();
}
