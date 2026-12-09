import { Picto } from './Picto.tsx';

interface HistoireProps {
  titre: string;
  texte: string;
}

/** Encadré à lire à voix haute : « L'histoire du jour », « Idées de jeux ». */
export function Histoire({ titre, texte }: HistoireProps) {
  return (
    <aside className="histoire bloc-texte">
      <Picto id="livre" />
      <div>
        <h3>{titre}</h3>
        <p>{texte}</p>
      </div>
    </aside>
  );
}
