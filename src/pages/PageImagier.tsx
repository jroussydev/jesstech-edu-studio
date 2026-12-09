import type { CSSProperties } from 'react';
import { DessinSeul } from '../composants/DessinSeul.tsx';
import { EnTetePage } from '../composants/EnTetePage.tsx';
import { NoteParent } from '../composants/NoteParent.tsx';
import { ILLUSTRATIONS } from '../illustrations/index.tsx';
import type { Profil, Theme } from '../types.ts';

interface PageImagierProps {
  theme: Theme;
  profil: Profil;
  semaine: number;
  partie: 0 | 1;
  folio: number;
}

const MOTS_PAR_SEMAINE = 6;
const MOTS_PAR_PAGE = 3;

/** Imagier de la semaine (F11) : 6 mots du thème sur deux pages, image et mot en capitales et en minuscules. */
export function PageImagier({ theme, profil, semaine, partie, folio }: PageImagierProps) {
  const debut = (semaine - 1) * MOTS_PAR_SEMAINE + partie * MOTS_PAR_PAGE;
  const mots = theme.mots.slice(debut, debut + MOTS_PAR_PAGE);
  return (
    <div className="page-contenu" style={{ '--repere': `var(--semaine-${semaine})` } as CSSProperties}>
      <EnTetePage tag={`Semaine ${semaine}`} titre={partie === 0 ? 'Mon imagier' : 'Mon imagier (suite)'} prenom={profil.prenom} />
      <div className="cartes">
        {mots.map((mot) => (
          <div key={mot.id} className="carte-imagier bloc-texte">
            {/* Un mot sans dessin porté (imagier d'Halloween) garde sa case vide plutôt que de casser la page. */}
            {ILLUSTRATIONS[mot.image] ? <DessinSeul cle={mot.image} libelle={mot.min} /> : <span />}
            <div>
              <span className="maj">{mot.maj}</span>
              <span className="min">{mot.min}</span>
            </div>
          </div>
        ))}
      </div>
      <NoteParent texte="Montrez chaque image, dites le mot, faites-le répéter. Ces mots reviennent toute la semaine." />
      <div className="folio">{folio}</div>
    </div>
  );
}
