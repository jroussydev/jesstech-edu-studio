import type { ReactNode } from 'react';
import type { PictoId } from '../types.ts';
import { Picto } from './Picto.tsx';

interface EtapeProps {
  numero: number;
  picto: PictoId | ReactNode;   // un pictogramme d'action, ou un dessin (l'étoile de la progression)
  children: string;
}

/** Une étape numérotée d'un mode d'emploi (ouverture, activité bonus). */
export function Etape({ numero, picto, children }: EtapeProps) {
  return (
    <div className="etape bloc-texte">
      <span className="n">{numero}</span>
      {typeof picto === 'string' ? <Picto id={picto as PictoId} /> : picto}
      <span>{children}</span>
    </div>
  );
}
