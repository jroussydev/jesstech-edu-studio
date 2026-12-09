// Seul endroit qui lit les fichiers de donnees/ (voir docs/04-architecture.md §2).
import catalogueJson from '../donnees/catalogue-jeux.json';
import cahierHalloweenMathieuJson from '../donnees/cahiers/halloween-2026-mathieu.json';
import cahierNoelMathieuJson from '../donnees/cahiers/noel-2026-mathieu.json';
import profilMathieuJson from '../donnees/profils/mathieu.json';
import missionsHalloweenJson from '../donnees/themes/halloween/missions.json';
import themeHalloweenJson from '../donnees/themes/halloween/theme.json';
import missionsNoelJson from '../donnees/themes/noel/missions.json';
import themeNoelJson from '../donnees/themes/noel/theme.json';
import type { Cahier, Jeu, Mission, Profil, Theme } from './types.ts';

// TypeScript élargit les valeurs lues dans un JSON ('GS' devient string, 1 | 2 devient number) :
// on leur donne ici, une seule fois, le type du modèle. donnees.test.ts vérifie leur cohérence.
export const CATALOGUE = catalogueJson.jeux as Jeu[];
export const PROFIL = profilMathieuJson as Profil;

export type ThemeId = 'halloween' | 'noel';

/** Ce qu'un thème apporte à l'aperçu : le thème, ses missions et le cahier de l'enfant (Mathieu pour l'instant). */
export interface DonneesTheme {
  theme: Theme;
  missions: Mission[];
  cahier: Cahier;
}

export const THEMES: Record<ThemeId, DonneesTheme> = {
  halloween: {
    theme: themeHalloweenJson as Theme,
    missions: missionsHalloweenJson as Mission[],
    cahier: cahierHalloweenMathieuJson as unknown as Cahier,
  },
  noel: {
    theme: themeNoelJson as Theme,
    missions: missionsNoelJson as unknown as Mission[],
    cahier: cahierNoelMathieuJson as unknown as Cahier,
  },
};

/** Données du thème choisi dans le panneau « Vacances ». */
export function donneesDuTheme(id: ThemeId): DonneesTheme {
  return THEMES[id];
}

// Thème d'Halloween, utilisé tant que le choix des vacances n'est pas branché (étape 8.5).
export const THEME = THEMES.halloween.theme;
export const MISSIONS = THEMES.halloween.missions;
export const CAHIER = THEMES.halloween.cahier;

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
