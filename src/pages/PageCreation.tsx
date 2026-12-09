import type { CSSProperties } from 'react';
import { parametreListeFacultatif } from '../activites/parametres.ts';
import { Consigne } from '../composants/Consigne.tsx';
import { EnTetePage } from '../composants/EnTetePage.tsx';
import { Histoire } from '../composants/Histoire.tsx';
import { MotARepasser } from '../composants/MotARepasser.tsx';
import { Dessin } from '../illustrations/Dessin.tsx';
import { TRAIT } from '../illustrations/trait.ts';
import { Rond } from '../activites/formes.tsx';
import type { ActiviteConfig, ConsigneActivite, Mission, Profil } from '../types.ts';

interface PageCreationProps {
  mission: Mission;
  profil: Profil;
  folio: number;
}

const DEUX_LIGNES = 'grandes lettres puis petites';

// Ronds à gommettes autour du dessin : peu et grands pour la TPS, plus nombreux et petits ensuite.
const RONDS_TPS = [[24, 28], [80, 20], [24, 104], [178, 104], [118, 34]];
const RONDS = [[20, 20], [58, 36], [98, 14], [28, 72], [122, 46], [178, 86], [14, 118], [188, 128]];

/** Scène à colorier : le premier objet en grand, le second en bas à gauche, une étoile dans le ciel, des ronds à gommettes. */
function scene(objets: string[], toutPetit: boolean) {
  const [a, b] = objets;
  const rayon = toutPetit ? 13 : 7;
  return (
    <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Dessin à colorier">
      <path d="M0 196 Q50 176 100 190 T200 186" fill="none" stroke={TRAIT} strokeWidth="2.4" strokeLinecap="round" />
      {!objets.includes('etoile') && <Dessin cle="etoile" x={146} y={6} largeur={44} hauteur={44} aColorier />}
      {(toutPetit ? RONDS_TPS : RONDS).map(([x, y], i) => <Rond key={i} x={x} y={y} rayon={rayon} rang={i} trait={1.8} />)}
      {toutPetit
        ? <Dessin cle={a} x={40} y={52} largeur={124} hauteur={134} aColorier />
        : <Dessin cle={a} x={44} y={58} largeur={112} hauteur={122} aColorier />}
      {b && <Dessin cle={b} x={4} y={140} largeur={54} hauteur={52} aColorier />}
    </svg>
  );
}

/** Page droite d'une mission : l'histoire du jour, le dessin à colorier et à décorer, le mot à repasser. */
export function PageCreation({ mission, profil, folio }: PageCreationProps) {
  const activites = mission.creative[profil.id] ?? [];
  const trouver = (type: string): ActiviteConfig | undefined => activites.find((a) => a.type === type);
  const coloriage = trouver('coloriage');
  const gommettes = trouver('gommettes');
  const repasse = trouver('repasseLettres');
  const toutPetit = profil.niveau === 'TPS';

  // RG6 : consignes numérotées dans l'ordre de lecture.
  const consignes: ConsigneActivite[] = [];
  if (coloriage) consignes.push({ picto: 'colorie', texte: 'Colorie le dessin.' });
  if (gommettes) consignes.push({ picto: 'colle', texte: 'Colle une gommette sur chaque rond.' });
  const objets = coloriage ? parametreListeFacultatif(coloriage, 'scene') : [];
  const deuxLignes = repasse?.variante === DEUX_LIGNES;

  return (
    <div className="page-contenu" style={{ '--repere': `var(--semaine-${mission.semaine})` } as CSSProperties}>
      <EnTetePage tag={`Mission ${mission.numero}, semaine ${mission.semaine}`} titre={mission.titre} prenom={profil.prenom} />
      <Histoire titre="L'histoire du jour" texte={mission.histoire[profil.id]} />
      <div className="zones">
        <section className="zone" style={{ flex: 3 }}>
          <div className="consignes">
            {consignes.map((c, i) => <Consigne key={i} numero={i + 1} consigne={c} />)}
          </div>
          <div className="contenu">{scene(objets.length ? objets : mission.mots, toutPetit)}</div>
        </section>
        {repasse && (
          <section className="zone" style={{ flex: deuxLignes ? 1.8 : 1.1 }}>
            <Consigne numero={consignes.length + 1} consigne={{ picto: 'repasse', texte: 'Repasse les lettres du mot.' }} />
            <div className="contenu">
              <MotARepasser maj={String(repasse.params?.maj)} min={String(repasse.params?.min)} deuxLignes={deuxLignes} />
            </div>
          </section>
        )}
      </div>
      <div className="folio">{folio}</div>
    </div>
  );
}
