import type { CSSProperties } from 'react';
import { costumePour, graineActivite } from '../cahier/mission.ts';
import { EnTetePage } from '../composants/EnTetePage.tsx';
import { Histoire } from '../composants/Histoire.tsx';
import { NoteParent } from '../composants/NoteParent.tsx';
import { ZoneActivite } from '../composants/ZoneActivite.tsx';
import { imageTheme } from '../donnees.ts';
import type { CompositionMission, Mission, Profil, Theme } from '../types.ts';

interface PageFinaleProps {
  mission: Mission;                    // mission 0
  composition: CompositionMission;     // un seul grand jeu (jeuFinal)
  profil: Profil;
  theme: Theme;
  folio: number;
}

/** Mission finale : l'histoire, puis un seul grand jeu sur toute la page, à la couleur dorée. */
export function PageFinale({ mission, composition, profil, theme, folio }: PageFinaleProps) {
  const config = composition.activites[0];
  const filou = imageTheme(theme.id, costumePour(theme, mission.numero).image);
  return (
    <div className="page-contenu" style={{ '--repere': 'var(--or)' } as CSSProperties}>
      <EnTetePage tag="Mission finale" titre={mission.titre} prenom={profil.prenom} />
      <Histoire titre="L'histoire du jour" texte={mission.histoire[profil.id]} />
      <div className="zones">
        <ZoneActivite
          numero={1}
          config={config}
          graine={graineActivite(mission, 0, config)}
          contexte={{ demi: false, profil, theme, mission, filou }}
        />
      </div>
      <NoteParent texte={mission.parent[profil.id]} />
      <div className="folio">{folio}</div>
    </div>
  );
}
