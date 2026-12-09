import { useEffect, useMemo, useState } from 'react';
import { Apercu } from './app/Apercu.tsx';
import { BarreImpression } from './app/BarreImpression.tsx';
import { EnTete } from './app/EnTete.tsx';
import { DESSINS, pagesFactices, QUATRIEME } from './app/pagesFactices.ts';
import { Panneaux } from './app/Panneaux.tsx';
import { TaillePapier } from './app/TaillePapier.tsx';
import { calculerFaces, completerLivret } from './cahier/assemblage.ts';
import { cahierPourProfil, composerCahier } from './cahier/composer.ts';
import { activitesDesPages, appliquerGraines, regenerer, type Graines } from './cahier/regeneration.ts';
import { CATALOGUE, donneesDuTheme, PROFIL, type ThemeId } from './donnees.ts';
import type { Assemblage, Format, ModeImpression, Profil } from './types.ts';

// Un seul écran en trois zones (docs/05-maquettes.md §1) ; sur téléphone, les panneaux passent sous l'aperçu.
export function App() {
  const [format, setFormat] = useState<Format>('A4');
  const [impression, setImpression] = useState<ModeImpression>('couleur');
  const [assemblage, setAssemblage] = useState<Assemblage>('jour');
  // Le formulaire part du profil enregistré ; il n'est pas gardé au rechargement.
  const [profil, setProfil] = useState<Profil>(PROFIL);
  // Vacances choisies : thème, missions et cahier de l'enfant (donnees.ts).
  const [themeId, setThemeId] = useState<ThemeId>('halloween');
  const { theme, missions, cahier } = donneesDuTheme(themeId);

  // Cahier composé pour le profil du formulaire (06-catalogue-jeux.md §7 bis) : missions écrites gardées tant que
  // classe et difficultés sont celles du profil enregistré, puis graines posées par ↻ (RG3), perdues au rechargement.
  const compose = useMemo(() => composerCahier(
    { catalogue: CATALOGUE, profil, missions, cahier: cahierPourProfil(cahier, PROFIL, profil) },
    theme,
  ), [profil, missions, cahier, theme]);
  useEffect(() => {
    for (const avertissement of compose.avertissements) console.warn(avertissement);
  }, [compose]);
  const [graines, setGraines] = useState<Graines>({});
  const composition = useMemo(() => appliquerGraines(compose.composition, graines), [compose, graines]);

  // Un autre thème est un autre cahier : les graines de ↻ repartent de zéro.
  const changerTheme = (id: ThemeId) => {
    setThemeId(id);
    setGraines({});
  };

  // Le livret plié est complété au multiple de 4 pages (RG22).
  const livret = format === 'A5' && assemblage === 'livret';
  const pagesDuTheme = pagesFactices(theme);
  const pages = livret ? completerLivret(pagesDuTheme, DESSINS, QUATRIEME) : pagesDuTheme;
  const faces = calculerFaces(pages.length, format, assemblage);
  // La face affichée est connue de l'aperçu et du panneau « Cette page ».
  // L'index demandé est ramené dans les bornes quand le nombre de faces change (A4 ↔ A5).
  const [indexDemande, setIndexDemande] = useState(0);
  const index = Math.min(indexDemande, faces.length - 1);
  const pagesAffichees = activitesDesPages(faces[index].pages, (n) => pages[n - 1].missionActivites, composition);

  // La graine actuelle est relue dans l'état le plus récent : deux clics rapides donnent bien deux graines.
  const regenererActivite = (numeroMission: number, rang: number) => {
    const mission = missions.find((m) => m.numero === numeroMission);
    if (!mission) return;
    setGraines((actuelles) => {
      const config = appliquerGraines(compose.composition, actuelles)[numeroMission].activites[rang];
      return regenerer(actuelles, mission, rang, config);
    });
  };

  // Le mode bascule les variables de tokens.css, définies sur :root.
  useEffect(() => {
    document.documentElement.dataset.impression = impression;
  }, [impression]);

  // Les couleurs du thème redéfinissent les mêmes variables (tokens.css, [data-vacances]).
  useEffect(() => {
    document.documentElement.dataset.vacances = themeId;
  }, [themeId]);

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
          theme={theme}
          missions={missions}
        />
      </div>
      <Panneaux
        profil={profil}
        onProfilChange={setProfil}
        pagesAffichees={pagesAffichees}
        onRegenerer={regenererActivite}
        theme={themeId}
        onThemeChange={changerTheme}
      />
    </div>
  );
}
