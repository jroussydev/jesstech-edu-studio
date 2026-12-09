// Les deux cahiers de Noël sont complets dans l'application : chaque page a son rendu, aucune page de test.
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { composerCahier } from '../cahier/composer.ts';
import { PAGES_BONUS, pagesDuCahier } from '../cahier/pages.ts';
import { CATALOGUE, cahierPour, donneesDuTheme, PROFILS } from '../donnees.ts';
import { PageDuCahier } from './PageDuCahier.tsx';

const { theme, missions } = donneesDuTheme('noel');

describe.each(PROFILS.map((p) => [p.prenom, p] as const))('cahier de Noël de %s', (_, profil) => {
  const cahier = cahierPour('noel', profil.id)!;
  const { composition } = composerCahier({ catalogue: CATALOGUE, profil, missions, cahier }, theme);
  const pages = [...pagesDuCahier(cahier, missions), ...PAGES_BONUS];

  it('a 29 pages numérotées et 3 pages bonus', () => {
    expect(pages).toHaveLength(32);
  });

  it.each(pages.map((page, i) => [i + 1, page] as const))('page %i (%o) a son rendu', (folio, page) => {
    const html = renderToStaticMarkup(
      <PageDuCahier page={page} folio={folio} theme={theme} profil={profil} missions={missions} cahier={cahier} composition={composition} />,
    );
    expect(html).not.toContain('page-vide');
    expect(html).not.toContain('Jeu à venir');
    expect(html).not.toMatch(/NaN|undefined/);
  });
});
