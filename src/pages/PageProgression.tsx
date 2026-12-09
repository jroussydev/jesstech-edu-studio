import type { CSSProperties } from 'react';
import { leX, possessif } from '../activites/phrases.ts';
import { Consigne } from '../composants/Consigne.tsx';
import { DessinSeul } from '../composants/DessinSeul.tsx';
import { EnTetePage } from '../composants/EnTetePage.tsx';
import { illustrationPour } from '../illustrations/index.tsx';
import type { Mission, Profil, Theme } from '../types.ts';

interface PageProgressionProps {
  theme: Theme;
  profil: Profil;
  missions: Mission[];   // missions du cahier, finale comprise
  folio: number;
}

const TITRES: Record<Theme['symboleProgression'], string> = {
  citrouille: 'Mes citrouilles',
  etoile: 'Mes étoiles',
  gland: 'Mes glands',
};

/** Tableau de progression : un symbole à colorier par mission finie, rangés par semaine (F9). */
export function PageProgression({ theme, profil, missions, folio }: PageProgressionProps) {
  const symbole = theme.symboleProgression;
  const { article, feminin: elideFeminin } = illustrationPour(symbole);
  const feminin = article === 'la' || elideFeminin === true;
  const finale = missions.find((m) => m.numero === 0);
  const semaines = [...new Set(missions.filter((m) => m.numero > 0).map((m) => m.semaine))].sort();
  return (
    <div className="page-contenu">
      <EnTetePage tag="Mon tableau" titre={TITRES[symbole]} prenom={profil.prenom} />
      <Consigne numero={1} consigne={{ picto: 'colorie', texte: `Ta mission est finie ? Colorie ${possessif(symbole, 'son')}.` }} />
      {semaines.map((s) => (
        <section key={s} className="semaine" style={{ '--c': `var(--semaine-${s})` } as CSSProperties}>
          <h3>Semaine {s}</h3>
          <div className="rangee">
            {missions.filter((m) => m.numero > 0 && m.semaine === s).map((m) => (
              <div key={m.numero} className="case bloc-texte">
                <span className="num">{m.numero}</span>
                <DessinSeul cle={symbole} aColorier />
                <span className="t">{m.titre}</span>
              </div>
            ))}
          </div>
        </section>
      ))}
      {finale && (
        <section className="semaine" style={{ '--c': 'var(--or)', flex: 0.7 } as CSSProperties}>
          <h3>Mission finale</h3>
          <div className="case large bloc-texte">
            <DessinSeul cle={symbole} aColorier />
            <span className="t">{`${finale.titre} : ${leX(symbole)} doré${feminin ? 'e' : ''} !`}</span>
          </div>
        </section>
      )}
      <div className="folio">{folio}</div>
    </div>
  );
}
