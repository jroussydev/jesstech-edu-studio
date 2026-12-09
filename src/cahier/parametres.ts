// Paramètres des activités composées (docs/06-catalogue-jeux.md §7 bis, point 5) : les objets du thème
// dont chaque jeu a besoin. Un jeu sans règle ici n'a pas de paramètres ; sa règle s'ajoute quand il est porté.
import type { Rng } from '../lib/rng.ts';
import type { ActiviteConfig, Mission, Theme } from '../types.ts';

type Regle = (tirer: () => string, autreQue: (cle: string) => string, activite: ActiviteConfig) => Record<string, unknown>;

const REGLES: Record<string, Regle> = {
  compter: (tirer) => ({ objet: tirer() }),
  labyrinthe: (tirer) => ({ arrivee: tirer() }),
  trouveLeMeme: (tirer, autreQue, activite) => {
    const objet = tirer();
    return activite.variante === '1 parmi 2 (TPS)' ? { objet, autre: autreQue(objet) } : { objet };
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
  const tirer = () => parmi(deLaMission.length ? deLaMission : duTheme);
  const autreQue = (cle: string) => parmi(duTheme.filter((d) => d !== cle));

  return activites.map((activite) => {
    const regle = REGLES[activite.type];
    return regle ? { ...activite, params: regle(tirer, autreQue, activite) } : activite;
  });
}
