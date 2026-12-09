import type { CSSProperties } from 'react';
import { parametreListeFacultatif } from '../activites/parametres.ts';
import { Consigne } from '../composants/Consigne.tsx';
import { EnTetePage } from '../composants/EnTetePage.tsx';
import { Histoire } from '../composants/Histoire.tsx';
import { MotARepasser } from '../composants/MotARepasser.tsx';
import { Dessin } from '../illustrations/Dessin.tsx';
import { TRAIT } from '../illustrations/trait.ts';
import { Rond } from '../activites/formes.tsx';
import { DISPOSITIONS, tirerScene, type Boite } from '../cahier/scene.ts';
import { creerRng } from '../lib/rng.ts';
import type { ActiviteConfig, ConsigneActivite, Mission, Profil } from '../types.ts';

interface PageCreationProps {
  mission: Mission;
  profil: Profil;
  folio: number;
}

const DEUX_LIGNES = 'grandes lettres puis petites';
const DECALAGE_GRAINE = 7919;    // la scène a sa propre graine, tirée de celle de la mission

/** Scène à colorier, tirée avec la graine de la mission (cahier/scene.ts) : le premier objet en grand, le second
    dans un coin du bas, une étoile dans le ciel, et les ronds à gommettes sur le dessin, autour ou en guirlande. */
function scene(objets: string[], toutPetit: boolean, mission: Mission) {
  const [a, b] = objets;
  const s = tirerScene(creerRng(mission.graine + DECALAGE_GRAINE), mission.numero, toutPetit, Boolean(b));
  const ronds = s.ronds.map((p, i) => <Rond key={i} x={p.x} y={p.y} rayon={s.rayon} rang={i} trait={1.8} />);
  const dessin = (cle: string, boite: Boite) => <Dessin cle={cle} x={boite.x} y={boite.y} largeur={boite.largeur} hauteur={boite.hauteur} aColorier />;
  return (
    <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Dessin à colorier">
      <path d="M0 196 Q50 176 100 190 T200 186" fill="none" stroke={TRAIT} strokeWidth="2.4" strokeLinecap="round" />
      {s.etoile && !objets.includes('etoile') && dessin('etoile', s.etoile)}
      {s.guirlande && <path d={s.guirlande} fill="none" stroke={TRAIT} strokeWidth="1.6" strokeLinecap="round" />}
      {s.disposition !== 'sur' && ronds}
      {dessin(a, s.principal)}
      {b && s.second && dessin(b, s.second)}
      {s.disposition === 'sur' && ronds}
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
  if (gommettes) {
    const texte = { sur: 'Décore le dessin : une gommette sur chaque rond.', autour: 'Colle une gommette sur chaque rond.', guirlande: 'Colle une gommette sur chaque rond de la guirlande.' };
    consignes.push({ picto: 'colle', texte: texte[DISPOSITIONS[mission.numero % DISPOSITIONS.length]] });
  }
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
          <div className="contenu">{scene(objets.length ? objets : mission.mots, toutPetit, mission)}</div>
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
