import { costumePour } from '../cahier/mission.ts';
import { DessinSeul } from '../composants/DessinSeul.tsx';
import { Etape } from '../composants/Etape.tsx';
import { NoteParent } from '../composants/NoteParent.tsx';
import { Panneau } from '../composants/Panneau.tsx';
import { imageTheme } from '../donnees.ts';
import { possessif } from '../activites/phrases.ts';
import type { Profil, Theme } from '../types.ts';

interface PageOuvertureProps {
  theme: Theme;
  profil: Profil;
  recit: string;
  folio: number;
}

/** « L'aventure de Filou » : le récit du thème et les trois gestes de chaque jour. */
export function PageOuverture({ theme, profil, recit, folio }: PageOuvertureProps) {
  const costume = costumePour(theme, 1);
  const note = profil.niveau === 'TPS'
    ? `Une mission par jour, du lundi au vendredi. Lisez tout à voix haute et faites avec ${profil.prenom}. Quelques minutes par page suffisent : arrêtez dès que l'enfant se lasse.`
    : 'Une mission par jour, du lundi au vendredi. Lisez les encadrés à voix haute, l\'enfant n\'a pas besoin de savoir lire. La mission finale se fait à la fin de la deuxième semaine.';
  return (
    <div className="page-contenu">
      <Panneau tag="Avant de commencer" titre="L'aventure de Filou" />
      <div className="recit bloc-texte"><p>{recit}</p></div>
      <div className="etapes">
        <Etape numero={1} picto="oreille">J'écoute l'histoire de Filou.</Etape>
        <Etape numero={2} picto="colorie">Je fais les jeux de la mission.</Etape>
        <Etape numero={3} picto={<DessinSeul cle={theme.symboleProgression} />}>
          {`Je colorie ${possessif(theme.symboleProgression, 'mon')}, page 3.`}
        </Etape>
      </div>
      <div className="ouv-bas">
        <img src={imageTheme(theme.id, costume.image)} alt={costume.libelle} />
        <NoteParent texte={note} />
      </div>
      <div className="folio">{folio}</div>
    </div>
  );
}
