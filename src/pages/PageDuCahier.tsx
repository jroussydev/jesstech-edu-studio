import { libellePage, type PageCahier } from '../cahier/pages.ts';
import type { Cahier, CompositionMission, Mission, Profil, Theme } from '../types.ts';
import { PageActivites } from './PageActivites.tsx';
import { PageCouverture } from './PageCouverture.tsx';
import { PageCreation } from './PageCreation.tsx';
import { PageImagier } from './PageImagier.tsx';
import { PageOuverture } from './PageOuverture.tsx';
import { PageProgression } from './PageProgression.tsx';
import { PageVide } from './PageVide.tsx';

interface PageDuCahierProps {
  page: PageCahier;
  folio: number;
  theme: Theme;
  profil: Profil;
  missions: Mission[];                                // missions du thème
  cahier: Cahier;
  composition: Record<number, CompositionMission>;    // composition du cahier, graines de ↻ appliquées
}

/** Une page du cahier, rendue selon son type ; une page pas encore portée, ou sans ses données, reste une page de test. */
export function PageDuCahier({ page, folio, theme, profil, missions, cahier, composition }: PageDuCahierProps) {
  const mission = (numero: number) => missions.find((m) => m.numero === numero);
  const textes = theme.pages;

  switch (page.type) {
    case 'couverture':
      return <PageCouverture theme={theme} profil={profil} />;
    case 'ouverture':
      if (textes) return <PageOuverture theme={theme} profil={profil} recit={textes.ouverture} folio={folio} />;
      break;
    case 'progression': {
      const duCahier = cahier.missions.map(mission).filter((m): m is Mission => m !== undefined);
      return <PageProgression theme={theme} profil={profil} missions={duCahier} folio={folio} />;
    }
    case 'imagier':
      return <PageImagier theme={theme} profil={profil} semaine={page.semaine} partie={page.partie} folio={folio} />;
    case 'creation': {
      const m = mission(page.mission);
      if (m?.creative[profil.id]?.length) return <PageCreation mission={m} profil={profil} folio={folio} />;
      break;
    }
    case 'activites': {
      const m = mission(page.mission);
      if (m && composition[page.mission]) {
        return <PageActivites mission={m} composition={composition[page.mission]} profil={profil} theme={theme} folio={folio} />;
      }
      break;
    }
  }
  return <PageVide titre={libellePage(page)} detail={`page ${folio}`} />;
}
