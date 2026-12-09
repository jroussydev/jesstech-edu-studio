interface NoteParentProps {
  texte: string;
}

/** Note « Pour l'adulte » en bas de page (RG12). Les notes des données commencent par une majuscule :
    après « : », la phrase continue en minuscule (comme le prototype de Noël). */
export function NoteParent({ texte }: NoteParentProps) {
  return (
    <p className="parent bloc-texte">
      <b>Pour l’adulte :</b> {texte.charAt(0).toLowerCase() + texte.slice(1)}
    </p>
  );
}
