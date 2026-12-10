// Chaque forme du catalogue d'un jeu porté donne son propre dessin (étape 10) : à graine et paramètres égaux,
// deux formes d'un même jeu ne doivent jamais produire le même SVG (sinon l'une retombe sans le dire sur l'autre).
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CATALOGUE, donneesDuTheme, PROFILS } from '../donnees.ts';
import { creerRng } from '../lib/rng.ts';
import { REGISTRE } from './registre.ts';

const { theme, missions } = donneesDuTheme('noel');
const mission = missions.find((m) => m.numero === 2)!;

// Paramètres communs à toutes les formes d'un jeu (les mêmes que dans les cahiers de Noël).
const PARAMS: Record<string, Record<string, unknown>> = {
  trouveLeMeme: { objet: 'bonhommeDeNeige', autre: 'sapin' },
  compter: { objet: 'sapin' },
  labyrinthe: { arrivee: 'sapin', objet: 'flocon', amis: ['renne', 'cadeau'] },
  ombres: { objets: ['sapin', 'flocon', 'bonnet', 'etoile'] },
  chercheTrouve: { cible: 'etoile', autres: ['boule', 'flocon', 'sapin'] },
  intrus: { objet: 'boule', intrus: 'flocon', objets: ['pereNoel', 'renne', 'bonhommeDeNeige'] },
  suite: { a: 'bonnet', b: 'flocon', c: 'sapin' },
  motImage: { objets: ['etoile', 'boule', 'bonnet', 'flocon'] },
  montreObjet: { cible: 'etoile', cibles: ['traineau'], autres: ['boule', 'sapin', 'flocon'] },
  gommettes: { objet: 'cadeau' },
  cheminDoigt: { arrivee: 'sapin', amis: ['renne', 'sapin', 'cadeau'] },
  pointilles: { cibles: ['sapin', 'cadeau', 'etoile'] },
  comptine: { mot: 'bonhommeDeNeige' },
  souffle: { objet: 'flocon', arrivee: 'sapin' },
};

const dessin = (type: string, variante: string) => {
  const config = { type, variante, params: PARAMS[type] };
  const ctx = { rng: creerRng(7), demi: false, profil: PROFILS[0], theme, mission, filou: 'filou.png' };
  return REGISTRE[type].consigne(config, PROFILS[0]).texte + renderToStaticMarkup(REGISTRE[type].rendre(config, ctx));
};

describe.each(Object.keys(REGISTRE))('formes de %s', (type) => {
  const variantes = CATALOGUE.find((j) => j.id === type)!.variantes;
  it('chaque forme du catalogue se dessine, et autrement que les autres', () => {
    expect(PARAMS[type], `paramètres de test pour ${type}`).toBeDefined();
    const vus = new Map<string, string>();
    const doublons: string[] = [];
    for (const variante of variantes) {
      const rendu = dessin(type, variante);
      const deja = vus.get(rendu);
      if (deja) doublons.push(`« ${variante} » = « ${deja} »`);
      vus.set(rendu, variante);
    }
    expect(doublons).toEqual([]);
  });
});
