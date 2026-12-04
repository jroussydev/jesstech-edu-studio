import type { ReactNode } from 'react';
import { useAjustementTexte } from '../hooks/useAjustementTexte.ts';
import { FORMATS, type Format } from '../types.ts';

interface FeuilleProps {
  format: Format;
  children: ReactNode;
}

/** Une page du cahier, toujours à sa taille réelle et en portrait ; son contenu est en cqw, ses textes ajustés (RG13). */
export function Feuille({ format, children }: FeuilleProps) {
  const { largeur, hauteur } = FORMATS[format];
  const ref = useAjustementTexte(format);
  return (
    <div ref={ref} className="feuille" style={{ width: largeur, height: hauteur }}>
      {children}
    </div>
  );
}
