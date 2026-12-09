import type { CSSProperties } from 'react';
import { costumePour } from '../cahier/mission.ts';
import { Consigne } from '../composants/Consigne.tsx';
import { imageTheme } from '../donnees.ts';
import { Dessin } from '../illustrations/Dessin.tsx';
import { TRAIT } from '../illustrations/trait.ts';
import type { PagesTheme, Profil, Theme } from '../types.ts';

interface PageBravoProps {
  theme: Theme;
  bravo: PagesTheme['bravo'];
  profil: Profil;
  folio: number;
}

/** Guirlande de fanions en haut de la fête, à colorier. */
function guirlande() {
  return (
    <>
      <path d="M0 26 Q100 50 200 26" fill="none" stroke={TRAIT} strokeWidth="1.8" />
      {Array.from({ length: 9 }, (_, i) => {
        const x = 12 + i * 22;
        const y = 30 + Math.sin((i / 8) * Math.PI) * 12;
        return <path key={i} d={`M${x - 7} ${y.toFixed(1)} L${x + 7} ${y.toFixed(1)} L${x} ${(y + 14).toFixed(1)} Z`} fill="var(--papier)" stroke={TRAIT} strokeWidth="1.6" strokeLinejoin="round" />;
      })}
    </>
  );
}

/** Dernière page : bravo à l'enfant, et la fête du thème à colorier. */
export function PageBravo({ theme, bravo, profil, folio }: PageBravoProps) {
  const costume = costumePour(theme, 0);
  return (
    <div className="page-contenu" style={{ '--repere': 'var(--or)' } as CSSProperties}>
      <div className="panneau centre bloc-texte">
        <span className="tag">Mission accomplie</span>
        <h2>Bravo {profil.prenom} !</h2>
      </div>
      <aside className="bravo bloc-texte">
        <img src={imageTheme(theme.id, costume.image)} alt={costume.libelle} />
        <p>{bravo.texte}</p>
      </aside>
      <div className="zones">
        <section className="zone">
          <Consigne numero={1} consigne={{ picto: 'colorie', texte: bravo.consigne }} />
          <div className="contenu">
            <svg viewBox="0 0 200 240" preserveAspectRatio="xMidYMid meet" role="img" aria-label="La fête à colorier">
              {guirlande()}
              <path d="M0 232 Q60 214 110 226 T200 222" fill="none" stroke={TRAIT} strokeWidth="2.4" />
              {bravo.dessins.map((d, i) => <Dessin key={i} cle={d.cle} x={d.x} y={d.y} largeur={d.largeur} hauteur={d.hauteur} aColorier />)}
            </svg>
          </div>
        </section>
      </div>
      <div className="folio">{folio}</div>
    </div>
  );
}
