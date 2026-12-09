// Paramètres des activités composées (docs/06-catalogue-jeux.md §7 bis, point 5) : les objets du thème
// dont chaque jeu a besoin. Un jeu sans règle ici n'a pas de paramètres ; sa règle s'ajoute quand il est porté.
import { OBJETS_TROUVE_LE_MEME } from '../activites/trouveLeMeme.tsx';
import type { Rng } from '../lib/rng.ts';
import type { ActiviteConfig, Mission, Theme } from '../types.ts';

interface Tirages {
  tirer: (permis?: string[]) => string;      // un dessin de la mission (ou du thème), parmi les permis s'il y en a
  autreQue: (cle: string) => string;         // un autre dessin du thème
  decoration: string;                        // petit objet léger du thème (flocon…), à découper pour le jeu de souffle
}
type Regle = (t: Tirages, activite: ActiviteConfig) => Record<string, unknown>;

const REGLES: Record<string, Regle> = {
  compter: ({ tirer }) => ({ objet: tirer() }),
  labyrinthe: ({ tirer }) => ({ arrivee: tirer() }),
  souffle: ({ tirer, decoration }) => ({ objet: decoration, arrivee: tirer() }),
  // TPS : deux dessins quelconques ; sinon un dessin qui a des détails à comparer (fantôme, bonhomme de neige…).
  trouveLeMeme: ({ tirer, autreQue }, activite) => {
    if (activite.variante === '1 parmi 2 (TPS)') {
      const objet = tirer();
      return { objet, autre: autreQue(objet) };
    }
    return { objet: tirer(OBJETS_TROUVE_LE_MEME) };
  },
};

/** Vrai si composer.ts sait donner ses paramètres à ce jeu. */
export function aDesParametres(type: string): boolean {
  return type in REGLES;
}

/** Ajoute à chaque activité les paramètres de son jeu : un dessin des mots de la mission (ceux du thème pour la
    mission finale, qui n'en introduit pas), tiré avec le rng ; un « autre » dessin, différent, parmi ceux du thème. */
export function avecParametres(activites: ActiviteConfig[], mission: Mission, theme: Theme, rng: Rng): ActiviteConfig[] {
  const dessinDe = (id: string) => theme.mots.find((m) => m.id === id)?.image;
  const duTheme = theme.mots.map((m) => m.image);
  const deLaMission = mission.mots.map(dessinDe).filter((d): d is string => d !== undefined);
  const parmi = (liste: string[]) => liste[Math.floor(rng() * liste.length)];
  // Avec une liste de permis : ceux de la mission d'abord, puis ceux du thème, sinon le premier permis.
  const tirer = (permis?: string[]) => {
    if (!permis) return parmi(deLaMission.length ? deLaMission : duTheme);
    const mission = deLaMission.filter((d) => permis.includes(d));
    const theme = duTheme.filter((d) => permis.includes(d));
    return mission.length ? parmi(mission) : theme.length ? parmi(theme) : permis[0];
  };
  const autreQue = (cle: string) => parmi(duTheme.filter((d) => d !== cle));

  return activites.map((activite) => {
    const regle = REGLES[activite.type];
    return regle ? { ...activite, params: regle({ tirer, autreQue, decoration: theme.decorations[0] }, activite) } : activite;
  });
}
