interface NoteParentProps {
  texte: string;
  petite?: boolean;    // police réduite, pour laisser la hauteur au dessin (carte à offrir)
}

/** Note « Pour l'adulte » en bas de page (RG12). Les notes des données commencent par une majuscule :
    après « : », la phrase continue en minuscule (comme le prototype de Noël). */
export function NoteParent({ texte, petite = false }: NoteParentProps) {
  return (
    <p className={`parent bloc-texte${petite ? ' petite' : ''}`}>
      <b>Pour l’adulte :</b> {texte.charAt(0).toLowerCase() + texte.slice(1)}
    </p>
  );
}
