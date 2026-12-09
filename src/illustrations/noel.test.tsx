import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import themeNoelJson from '../../donnees/themes/noel/theme.json';
import { illustrationPour } from './index.tsx';
import { Cadeau, Renne } from './noel.tsx';

const svg = (cle: string, aColorier: boolean) => renderToStaticMarkup(<svg>{illustrationPour(cle).dessiner(aColorier)}</svg>);

describe('dessins de Noël', () => {
  const cles = [...themeNoelJson.mots.map((m) => m.image), 'chalet'];

  it.each(cles)('%s : dessin en couleurs du thème, et fonds blancs à colorier', (cle) => {
    const couleur = svg(cle, false);
    const aColorier = svg(cle, true);
    expect(couleur).toContain('var(--trait)');
    expect(couleur).not.toMatch(/#[0-9a-f]{3,6}/i);   // aucune couleur en dur
    expect(aColorier).toContain('var(--papier)');
    expect(aColorier).not.toMatch(/var\(--(rouge|sapin|or|bois|neige|glace|carotte|peau)\)"/);
  });

  it('varient les détails des dessins de « trouve le même »', () => {
    expect(renderToStaticMarkup(<svg><Renne nez="noir" /></svg>)).not.toEqual(renderToStaticMarkup(<svg><Renne /></svg>));
    expect(renderToStaticMarkup(<svg><Cadeau motif="pois" /></svg>).match(/<circle/g)).toHaveLength(7);
  });
});
