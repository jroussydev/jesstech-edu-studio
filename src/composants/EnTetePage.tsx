import { Panneau } from './Panneau.tsx';

interface EnTetePageProps {
  tag: string;
  titre: string;
  prenom: string;
  libelle?: string;    // au-dessus du prénom : « Prénom », ou « Pour », « De » sur les pages bonus
}

/** En-tête d'une page du cahier : panneau de titre et prénom de l'enfant. */
export function EnTetePage({ tag, titre, prenom, libelle = 'Prénom' }: EnTetePageProps) {
  return (
    <div className="entete">
      <Panneau tag={tag} titre={titre} />
      <div className="prenom bloc-texte">
        {libelle}<b>{prenom}</b>
      </div>
    </div>
  );
}
