// Seul endroit qui lit les fichiers de donnees/ (voir docs/04-architecture.md §2).
import catalogueJson from '../donnees/catalogue-jeux.json';
import cahierHalloweenMathieuJson from '../donnees/cahiers/halloween-2026-mathieu.json';
import cahierNoelClaraJson from '../donnees/cahiers/noel-2026-clara.json';
import cahierNoelMathieuJson from '../donnees/cahiers/noel-2026-mathieu.json';
import profilClaraJson from '../donnees/profils/clara.json';
import profilMathieuJson from '../donnees/profils/mathieu.json';
import missionsHalloweenJson from '../donnees/themes/halloween/missions.json';
import themeHalloweenJson from '../donnees/themes/halloween/theme.json';
import missionsNoelJson from '../donnees/themes/noel/missions.json';
import themeNoelJson from '../donnees/themes/noel/theme.json';
import type { Cahier, Jeu, Mission, Profil, Theme } from './types.ts';

// TypeScript élargit les valeurs lues dans un JSON ('GS' devient string, 1 | 2 devient number) :
// on leur donne ici, une seule fois, le type du modèle. donnees.test.ts vérifie leur cohérence.
export const CATALOGUE = catalogueJson.jeux as Jeu[];
/** Profils enregistrés, dans l'ordre du choix « Enfant » du panneau. */
export const PROFILS: Profil[] = [profilMathieuJson as Profil, profilClaraJson as Profil];
export const PROFIL = PROFILS[0];

export type ThemeId = 'halloween' | 'noel';

/** Ce qu'un thème apporte à l'aperçu : le thème et ses missions. */
export interface DonneesTheme {
  theme: Theme;
  missions: Mission[];
}

export const THEMES: Record<ThemeId, DonneesTheme> = {
  halloween: { theme: themeHalloweenJson as Theme, missions: missionsHalloweenJson as Mission[] },
  noel: { theme: themeNoelJson as Theme, missions: missionsNoelJson as unknown as Mission[] },
};

/** Cahiers enregistrés : un par thème et par enfant. */
export const CAHIERS: Cahier[] = [
  cahierHalloweenMathieuJson as unknown as Cahier,
  cahierNoelMathieuJson as unknown as Cahier,
  cahierNoelClaraJson as unknown as Cahier,
];

/** Données du thème choisi dans le panneau « Vacances ». */
export function donneesDuTheme(id: ThemeId): DonneesTheme {
  return THEMES[id];
}

/** Cahier d'un enfant pour un thème, s'il existe. */
export function cahierPour(theme: ThemeId, profil: string): Cahier | undefined {
  return CAHIERS.find((c) => c.theme === theme && c.profil === profil);
}

// Cahier d'Halloween de Mathieu, le premier porté (tests de la page activités).
export const THEME = THEMES.halloween.theme;
export const MISSIONS = THEMES.halloween.missions;
export const CAHIER = cahierPour('halloween', 'mathieu')!;

// Images de tous les thèmes servies par Vite (URL avec empreinte dans le build).
const IMAGES = import.meta.glob<string>('../donnees/themes/*/images/*', {
  eager: true,
  query: '?url',
  import: 'default',
});

/** URL d'une image d'un thème à partir de son nom de fichier (ex. 'noel', 'filou-noel-bonnet.png'). */
export function imageTheme(theme: string, fichier: string): string {
  const url = IMAGES[`../donnees/themes/${theme}/images/${fichier}`];
  if (!url) throw new Error(`Image du thème « ${theme} » introuvable : ${fichier}`);
  return url;
}
