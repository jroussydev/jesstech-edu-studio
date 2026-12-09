import { illustrationPour } from '../illustrations/index.tsx';

interface DessinSeulProps {
  cle: string;
  aColorier?: boolean;
  libelle?: string;     // texte lu par les lecteurs d'écran ; sans lui, le dessin est décoratif
}

/** Un dessin du thème dans son propre SVG, qui remplit son bloc (imagier, cases de progression). */
export function DessinSeul({ cle, aColorier = false, libelle }: DessinSeulProps) {
  const { viewBox, dessiner } = illustrationPour(cle);
  return (
    <svg viewBox={viewBox} preserveAspectRatio="xMidYMid meet" role={libelle ? 'img' : undefined} aria-label={libelle} aria-hidden={libelle ? undefined : true}>
      {dessiner(aColorier)}
    </svg>
  );
}
