// Composition automatique du cahier (docs/06-catalogue-jeux.md §7 bis) : logique pure, sans React.
import { melange } from '../lib/melange.ts';
import { creerRng } from '../lib/rng.ts';
import type { ActiviteConfig, Cahier, Categorie, Jeu, Mission, Niveau, Profil } from '../types.ts';
import { niveauDansPlage } from './niveaux.ts';

/** Ce que composer.ts lit pour composer un cahier. */
export interface EntreeComposition {
  catalogue: Jeu[];
  profil: Profil;
  missions: Mission[];      // missions du thème
  cahier: Cahier;           // ordre des missions, format, graine, missions écrites à la main
}

/** Jeux choisis pour chaque mission (numéro → ids du catalogue), et règles qu'il a fallu assouplir. */
export interface ChoixDesJeux {
  jeux: Record<number, string[]>;
  avertissements: string[];
}

// RG17 : jeu quotidien d'écriture ou de graphisme en GS, de motricité fine en TPS.
const SOCLE: Partial<Record<Niveau, Categorie[]>> = { GS: ['EC', 'GR'], TPS: ['MF'] };
const CATEGORIES_PAR_SEMAINE = 5;   // RG16
const MAX_PAR_SEMAINE = 2;          // RG15
const MAX_MEME_CATEGORIE = 2;       // RG18

/** Formes d'un jeu permises pour une classe, dans l'ordre du catalogue (RG19) : une forme marquée d'une classe
    (« 1 parmi 2 (TPS) », « cursive (fin GS) ») est réservée à cette classe ; la forme finale est à part. */
export function formesPermises(jeu: Jeu, niveau: Niveau): string[] {
  return jeu.variantes.filter((forme) => {
    if (forme === jeu.finale) return false;
    const marque = /\((?:fin )?(TPS|PS|MS|GS|CP|CE1|CE2|CM1|CM2)\)$/.exec(forme);
    return !marque || marque[1] === niveau;
  });
}

/** Jeux que composer.ts peut mettre dans la page activités de l'enfant (§7 bis, point 1). */
export function jeuxPossibles(catalogue: Jeu[], niveau: Niveau, exclus: Set<string>): Jeu[] {
  return catalogue.filter((jeu) =>
    niveauDansPlage(niveau, jeu.niveaux)
    && jeu.support !== 'bricolage'
    && (jeu.support !== 'vivre' || niveau === 'TPS')
    && !exclus.has(jeu.id)
    && formesPermises(jeu, niveau).length > 0);
}

/** Choix des jeux de chaque mission ordinaire (RG15 à RG18, RG20) ; les missions écrites à la main sont gardées. */
export function choisirJeux({ catalogue, profil, missions, cahier }: EntreeComposition): ChoixDesJeux {
  const rng = creerRng(cahier.graine);
  const niveau = profil.niveau;
  const difficultes = new Set(profil.adaptations.difficultes);
  const jeuDe = new Map(catalogue.map((jeu) => [jeu.id, jeu]));
  const travaille = (jeu: Jeu) => jeu.difficultes.some((d) => difficultes.has(d));
  const socle = SOCLE[niveau] ?? [];
  const nombre = profil.adaptations.activitesParPage[cahier.format];

  const ordinaires = cahier.missions
    .map((numero) => missions.find((m) => m.numero === numero))
    .filter((m): m is Mission => m !== undefined && m.numero > 0);
  const ecrits = (numero: number) => cahier.composition[numero]?.activites.map((a) => a.type);
  const creatifs = (mission: Mission) => (mission.creative[profil.id] ?? []).map((a) => a.type);

  // Les jeux de la page créative restent à part (§7 bis) : ils ne sont jamais repris dans la page activités.
  const exclus = new Set(ordinaires.flatMap(creatifs));
  const possibles = jeuxPossibles(catalogue, niveau, exclus);

  // État du cahier, compté d'avance pour les missions écrites (elles comptent même quand elles viennent après).
  const parSemaine = new Map<number, Map<string, number>>();
  const usagesSemaine = (semaine: number) => parSemaine.get(semaine) ?? parSemaine.set(semaine, new Map()).get(semaine)!;
  const usagesTotal = new Map<string, number>();
  const compter = (semaine: number, types: string[]) => {
    for (const type of types) {
      usagesSemaine(semaine).set(type, (usagesSemaine(semaine).get(type) ?? 0) + 1);
      usagesTotal.set(type, (usagesTotal.get(type) ?? 0) + 1);
    }
  };
  for (const mission of ordinaires) {
    const types = ecrits(mission.numero);
    if (types) compter(mission.semaine, types);
  }
  const categoriesSemaine = (semaine: number) => new Set([...usagesSemaine(semaine).keys()]
    .map((type) => jeuDe.get(type)?.categorie));
  const horsFicheSemaine = (semaine: number) => [...usagesSemaine(semaine).entries()]
    .filter(([type]) => ['decoupe', 'jeu'].includes(jeuDe.get(type)?.support ?? ''))
    .reduce((total, [, fois]) => total + fois, 0);

  const jeux: Record<number, string[]> = {};
  const avertissements: string[] = [];

  ordinaires.forEach((mission, i) => {
    const deja = ecrits(mission.numero);
    if (deja) { jeux[mission.numero] = deja; return; }

    const voisins = new Set([
      ...(i > 0 ? jeux[ordinaires[i - 1].numero] ?? [] : []),
      ...(i + 1 < ordinaires.length ? ecrits(ordinaires[i + 1].numero) ?? [] : []),
    ]);
    const usages = usagesSemaine(mission.semaine);
    const vues = categoriesSemaine(mission.semaine);
    const socleFait = creatifs(mission).some((type) => socle.includes(jeuDe.get(type)?.categorie as Categorie));
    const horsFiche = horsFicheSemaine(mission.semaine);

    // Rangement (§7 bis, point 2) : catégorie nouvelle dans la semaine, difficulté cochée, forme jamais servie ;
    // à égalité, l'ordre tiré avec la graine.
    const score = (jeu: Jeu) => (vues.has(jeu.categorie) ? 0 : 4) + (travaille(jeu) ? 2 : 0)
      + ((usagesTotal.get(jeu.id) ?? 0) < formesPermises(jeu, niveau).length ? 1 : 0);
    const ranges = melange(possibles, rng).sort((a, b) => score(b) - score(a));

    // Souplesse 0 : toutes les règles ; 1 : deux missions de suite permises ; 2 : plus de 2 fois par semaine.
    const chercher = (souplesse: number): Jeu[] | null => {
      const permis = (jeu: Jeu) => (souplesse >= 1 || !voisins.has(jeu.id))
        && (souplesse >= 2 || (usages.get(jeu.id) ?? 0) < MAX_PAR_SEMAINE);
      const valide = (choix: Jeu[]) => {
        const categories = choix.map((j) => j.categorie);
        if (nombre >= 2 && new Set(categories).size < 2) return false;                                   // RG16
        if (!socleFait && socle.length && !categories.some((c) => socle.includes(c))) return false;       // RG17
        if (difficultes.size && choix.filter(travaille).length < Math.ceil(nombre / 2)) return false;    // RG18
        return true;
      };
      const ajoutable = (choix: Jeu[], jeu: Jeu) =>
        choix.filter((j) => j.categorie === jeu.categorie).length < MAX_MEME_CATEGORIE                     // RG18
        && !(jeu.support === 'vivre' && choix.some((j) => j.support === 'vivre'))                       // RG20
        && !(['decoupe', 'jeu'].includes(jeu.support)
          && horsFiche + choix.filter((j) => ['decoupe', 'jeu'].includes(j.support)).length >= 1);       // RG20

      const candidats = ranges.filter(permis);
      const parcourir = (debut: number, choix: Jeu[]): Jeu[] | null => {
        if (choix.length === nombre) return valide(choix) ? choix : null;
        for (let k = debut; k < candidats.length; k++) {
          if (!ajoutable(choix, candidats[k])) continue;
          const trouve = parcourir(k + 1, [...choix, candidats[k]]);
          if (trouve) return trouve;
        }
        return null;
      };
      return parcourir(0, []);
    };

    let choix: Jeu[] | null = null;
    for (let souplesse = 0; souplesse <= 2 && !choix; souplesse++) {
      choix = chercher(souplesse);
      if (choix && souplesse > 0) {
        avertissements.push(`Mission ${mission.numero} : RG15 assouplie (${souplesse === 1
          ? 'un jeu de la mission voisine revient' : 'un jeu revient plus de 2 fois dans la semaine'}).`);
      }
    }
    if (!choix) {
      choix = ranges.slice(0, nombre);
      avertissements.push(`Mission ${mission.numero} : aucune combinaison ne respecte RG16 à RG20.`);
    }
    jeux[mission.numero] = choix.map((j) => j.id);
    compter(mission.semaine, jeux[mission.numero]);
  });

  for (const semaine of [...new Set(ordinaires.map((m) => m.semaine))].sort()) {
    const vues = categoriesSemaine(semaine).size;
    if (vues < CATEGORIES_PAR_SEMAINE) avertissements.push(`Semaine ${semaine} : ${vues} catégories au lieu de ${CATEGORIES_PAR_SEMAINE} (RG16).`);
  }
  return { jeux, avertissements };
}

/** Jeu de la mission finale (§7 bis, point 4) : un jeu qui a une forme finale et convient à la classe,
    de préférence un qui travaille une difficulté cochée, sinon le premier du catalogue. */
export function jeuFinal(catalogue: Jeu[], profil: Profil): Jeu | undefined {
  const cochees = new Set(profil.adaptations.difficultes);
  const finals = catalogue.filter((jeu) => jeu.finale && niveauDansPlage(profil.niveau, jeu.niveaux));
  return finals.find((jeu) => jeu.difficultes.some((d) => cochees.has(d))) ?? finals[0];
}

/** Forme de chaque jeu choisi (RG14, RG19) : dans l'ordre des missions, la première forme permise qui n'a pas
    encore servi dans le cahier ; un nouveau tour quand toutes ont servi. Les missions écrites sont gardées,
    et leurs formes comptent comme servies. La mission finale prend la forme finale de son jeu. */
export function choisirFormes(entree: EntreeComposition, { jeux }: ChoixDesJeux): Record<number, ActiviteConfig[]> {
  const { catalogue, profil, cahier } = entree;
  const jeuDe = new Map(catalogue.map((jeu) => [jeu.id, jeu]));
  const servies = new Map<string, Set<string>>();
  const serviesDe = (type: string) => servies.get(type) ?? servies.set(type, new Set()).get(type)!;
  for (const ecrite of Object.values(cahier.composition)) {
    for (const activite of ecrite.activites) serviesDe(activite.type).add(activite.variante);
  }

  const activites: Record<number, ActiviteConfig[]> = {};
  for (const numero of cahier.missions) {
    const ecrite = cahier.composition[numero];
    if (ecrite) { activites[numero] = ecrite.activites; continue; }
    if (numero === 0) {
      const jeu = jeuFinal(catalogue, profil);
      if (jeu?.finale) activites[0] = [{ type: jeu.id, variante: jeu.finale }];
      continue;
    }
    activites[numero] = (jeux[numero] ?? []).map((type) => {
      const permises = formesPermises(jeuDe.get(type)!, profil.niveau);
      const prises = serviesDe(type);
      if (permises.every((forme) => prises.has(forme))) permises.forEach((forme) => prises.delete(forme));
      const forme = permises.find((f) => !prises.has(f))!;
      prises.add(forme);
      return { type, variante: forme };
    });
  }
  return activites;
}
