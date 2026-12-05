import { useEffect, useMemo, useState } from 'react';
import { Apercu } from './app/Apercu.tsx';
import { BarreImpression } from './app/BarreImpression.tsx';
import { EnTete } from './app/EnTete.tsx';
import { DESSINS, PAGES_FACTICES, QUATRIEME } from './app/pagesFactices.ts';
import { Panneaux } from './app/Panneaux.tsx';
import { TaillePapier } from './app/TaillePapier.tsx';
import { calculerFaces, completerLivret } from './cahier/assemblage.ts';
import { attribuerHabillages } from './cahier/habillages.ts';
import { CAHIER, CATALOGUE, PROFIL } from './donnees.ts';
import type { Assemblage, Format, ModeImpression, Profil } from './types.ts';

// Un seul écran en trois zones (docs/05-maquettes.md §1) ; sur téléphone, les panneaux passent sous l'aperçu.
export function App() {
  const [format, setFormat] = useState<Format>('A4');
  const [impression, setImpression] = useState<ModeImpression>('couleur');
  const [assemblage, setAssemblage] = useState<Assemblage>('jour');
  // Le formulaire part du profil enregistré ; il n'est pas gardé au rechargement.
  const [profil, setProfil] = useState<Profil>(PROFIL);

  // En attendant composer.ts : la composition écrite à la main, habillages manquants attribués sans répétition (RG14)
  // parmi ceux conseillés pour la classe de l'enfant.
  const composition = useMemo(
    () => attribuerHabillages(CAHIER.composition, CATALOGUE, profil.niveau),
    [profil.niveau],
  );

  // Le livret plié est complété au multiple de 4 pages (RG22).
  const livret = format === 'A5' && assemblage === 'livret';
  const pages = livret ? completerLivret(PAGES_FACTICES, DESSINS, QUATRIEME) : PAGES_FACTICES;
  const faces = calculerFaces(pages.length, format, assemblage);
  // La face affichée est connue de l'aperçu et du panneau « Cette page ».
  // L'index demandé est ramené dans les bornes quand le nombre de faces change (A4 ↔ A5).
  const [indexDemande, setIndexDemande] = useState(0);
  const index = Math.min(indexDemande, faces.length - 1);

  // Le mode bascule les variables de tokens.css, définies sur :root.
  useEffect(() => {
    document.documentElement.dataset.impression = impression;
  }, [impression]);

  return (
    <div className="ecran min-h-screen font-sans lg:grid lg:grid-cols-[1fr_20rem]">
      <TaillePapier format={format} />
      <div className="ecran-colonne flex min-h-screen flex-col">
        <EnTete />
        <BarreImpression
          format={format}
          impression={impression}
          assemblage={assemblage}
          onFormatChange={setFormat}
          onImpressionChange={setImpression}
          onAssemblageChange={setAssemblage}
        />
        <Apercu
          format={format}
          pages={pages}
          faces={faces}
          index={index}
          onIndexChange={setIndexDemande}
          composition={composition}
          profil={profil}
        />
      </div>
      <Panneaux profil={profil} onProfilChange={setProfil} />
    </div>
  );
}
