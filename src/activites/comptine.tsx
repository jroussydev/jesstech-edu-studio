import { Dessin } from '../illustrations/Dessin.tsx';
import { TRAIT } from '../illustrations/trait.ts';
import type { Rng } from '../lib/rng.ts';
import type { Comptine, Mission, Theme } from '../types.ts';
import { ImageFilou } from './formes.tsx';
import type { Generateur } from './registre.ts';

const RIMES = 'avec rimes à compléter';
const POLICE = 'Andika, sans-serif';

/** La comptine du thème pour cette forme : 2 vers en TPS, 4 sinon ; de préférence celle d'un mot de la mission. */
export function choisirComptine(theme: Theme, mission: Mission, variante: string, rng: Rng): Comptine {
  const nombre = variante === '2 vers (TPS)' ? 2 : 4;
  const toutes = theme.comptines ?? [];
  if (!toutes.length) throw new Error(`Comptine : le thème « ${theme.id} » n'a pas de comptine.`);
  const bonnes = toutes.filter((c) => c.vers.length === nombre);
  const candidates = bonnes.length ? bonnes : toutes;
  const dessinsMission = mission.mots.map((id) => theme.mots.find((m) => m.id === id)?.image);
  const deLaMission = candidates.filter((c) => dessinsMission.includes(c.mot));
  const liste = deLaMission.length ? deLaMission : candidates;
  return liste[Math.floor(rng() * liste.length)];
}

/** « avec rimes à compléter » : le dernier mot des vers pairs est caché, l'enfant le retrouve. */
function vers(texte: string, rang: number, variante: string): string {
  if (variante !== RIMES || rang % 2 === 0) return texte;
  return texte.replace(/([\p{L}'-]+)([\s.,!?…]*)$/u, '…$2');
}

export const comptine: Generateur = {
  type: 'comptine',

  consigne: () => ({ picto: 'bouche', texte: 'Dis la comptine avec les gestes.' }),

  rendre: (config, ctx) => {
    const { vers: lignes } = choisirComptine(ctx.theme, ctx.mission, config.variante, ctx.rng);
    const largeur = 340;
    const pas = 58;
    // Le vers le plus long tient sur la ligne : la police se règle sur lui.
    const plusLong = Math.max(...lignes.map((l) => l.texte.length));
    const taille = Math.min(17, 268 / (plusLong * 0.5));
    return (
      <svg viewBox={`0 0 ${largeur} ${lignes.length * pas + 4}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Comptine à dire avec les gestes">
        {lignes.map((ligne, i) => {
          const y = 4 + i * pas;
          return (
            <g key={i}>
              {ligne.dessin === 'filou'
                ? <ImageFilou href={ctx.filou} x={2} y={y} largeur={50} hauteur={50} />
                : <Dessin cle={ligne.dessin} x={4} y={y + 3} largeur={46} hauteur={46} />}
              <text x={64} y={y + 24} fontSize={taille} fontWeight="700" fill={TRAIT} fontFamily={POLICE}>{vers(ligne.texte, i, config.variante)}</text>
              <text x={64} y={y + 44} fontSize={Math.min(12, taille * 0.78)} fontStyle="italic" fill="var(--doux)" fontFamily={POLICE}>{ligne.geste}</text>
            </g>
          );
        })}
      </svg>
    );
  },
};
