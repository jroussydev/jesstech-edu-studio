import { libelleFace, tailleFace } from '../cahier/assemblage.ts';
import { useEchelle } from '../hooks/useEchelle.ts';
import { Face } from '../pages/Face.tsx';
import { PageDuCahier } from '../pages/PageDuCahier.tsx';
import type { Cahier, CompositionMission, Face as FaceImprimee, Format, Mission, Profil, Theme } from '../types.ts';
import type { PageCahier } from '../cahier/pages.ts';
import { Reduction } from './Reduction.tsx';

// La feuille n'est jamais affichée à plus de 81 % de sa taille réelle (comme le prototype).
const PLAFOND_ECHELLE = 0.81;

const BOUTON_PAGE =
  'interface-seulement rounded-full border border-ligne px-3 py-2 text-xl disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

interface ApercuProps {
  format: Format;
  pages: PageCahier[];
  faces: FaceImprimee[];
  index: number;                        // face affichée, déjà ramenée dans les bornes
  onIndexChange: (index: number) => void;
  composition: Record<number, CompositionMission>;
  profil: Profil;
  theme: Theme;
  missions: Mission[];                  // missions du thème
  cahier: Cahier;
}

export function Apercu({ format, pages, faces, index, onIndexChange, composition, profil, theme, missions, cahier }: ApercuProps) {
  const { largeur, hauteur } = tailleFace(format);
  const { ref, echelle } = useEchelle(largeur, PLAFOND_ECHELLE);
  const compteur = libelleFace(faces, index, format);

  const rendrePage = (numero: number) => (
    <PageDuCahier
      page={pages[numero - 1]}
      folio={numero}
      theme={theme}
      profil={profil}
      missions={missions}
      cahier={cahier}
      composition={composition}
    />
  );

  return (
    <section aria-label="Aperçu de la feuille" className="apercu flex flex-1 items-center justify-center gap-3 p-4">
      <button
        type="button"
        aria-label="Feuille précédente"
        disabled={index === 0}
        onClick={() => onIndexChange(index - 1)}
        className={BOUTON_PAGE}
      >
        ◀
      </button>
      <div ref={ref} className="apercu-feuille flex min-w-0 flex-1 flex-col items-center gap-2">
        {/* Toutes les faces sont rendues pour l'impression ; seule la face courante est visible à l'écran. */}
        <Reduction largeur={largeur} hauteur={hauteur} echelle={echelle}>
          {faces.map((face, i) => (
            <Face key={i} format={format} face={face} rendrePage={rendrePage} cacheeAEcran={i !== index} />
          ))}
        </Reduction>
        <p className="interface-seulement text-sm opacity-75">{compteur}</p>
      </div>
      <button
        type="button"
        aria-label="Feuille suivante"
        disabled={index === faces.length - 1}
        onClick={() => onIndexChange(index + 1)}
        className={BOUTON_PAGE}
      >
        ▶
      </button>
    </section>
  );
}
