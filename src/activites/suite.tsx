import { Dessin } from '../illustrations/Dessin.tsx';
import { melange } from '../lib/melange.ts';
import type { Rng } from '../lib/rng.ts';
import { Boite, Separateur } from './formes.tsx';
import { parametreTexte } from './parametres.ts';
import type { Generateur } from './registre.ts';

const MOTIFS: Record<string, string> = { AB: 'ab', AAB: 'aab', ABB: 'abb', ABC: 'abc' };
const PAS = 52;

export interface TirageSuite {
  suite: string[];      // les dessins montrés, puis une case « ? »
  reponses: string[];   // 3 réponses : les dessins du motif (dont la bonne), complétés par un mot du thème
}

/** Suite logique (mêmes tirages que le prototype) : `dessins` donne le dessin de chaque lettre du motif. */
export function tirerSuite(rng: Rng, motif: string, dessins: Record<string, string>, motsDuTheme: string[]): TirageSuite {
  const longueur = motif.length === 2 ? 4 : 5;
  const suite = Array.from({ length: longueur }, (_, i) => dessins[motif[i % motif.length]]);
  const distincts = [...new Set([...motif].map((lettre) => dessins[lettre]))];
  const autres = melange(motsDuTheme.filter((m) => !distincts.includes(m)), rng);
  return { suite, reponses: melange([...distincts, ...autres].slice(0, 3), rng) };
}

export const suite: Generateur = {
  type: 'suite',

  consigne: () => ({ picto: 'entoure', texte: 'Entoure ce qui vient après.' }),

  rendre: (config, ctx) => {
    const motif = MOTIFS[config.variante] ?? 'ab';
    const dessins = Object.fromEntries([...new Set(motif)].map((lettre) => [lettre, parametreTexte(config, lettre)]));
    const { suite: cases, reponses } = tirerSuite(ctx.rng, motif, dessins, ctx.theme.mots.map((m) => m.image));

    // À côté d'un autre bloc, la suite passe sur deux lignes de 3 cases pour garder des dessins assez grands.
    const total = cases.length + 1;
    const colonnes = ctx.demi ? 3 : total;
    const lignes = Math.ceil(total / colonnes);
    const largeur = Math.max(12 + colonnes * PAS, 210);
    const x0 = (largeur - colonnes * PAS) / 2 + 4;
    const position = (i: number) => ({ x: x0 + (i % colonnes) * PAS, y: 6 + Math.floor(i / colonnes) * PAS });
    const question = position(cases.length);
    const yLigne = 6 + lignes * PAS + 4;

    return (
      <svg viewBox={`0 0 ${largeur} ${yLigne + 70}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Suite logique">
        {cases.map((cle, i) => <Dessin key={i} cle={cle} {...position(i)} largeur={44} hauteur={44} />)}
        <rect x={question.x} y={question.y} width="44" height="44" rx="8" fill="none" stroke="var(--rouge)" strokeWidth="2.4" strokeDasharray="5 4" />
        <text x={question.x + 22} y={question.y + 31} textAnchor="middle" fontSize="24" fontWeight="700" fill="var(--rouge)" fontFamily="Andika, sans-serif">?</text>
        <Separateur x1={14} y1={yLigne} x2={largeur - 14} y2={yLigne} epaisseur={2} />
        {reponses.map((cle, i) => {
          const x = largeur / 2 - 96 + i * 66;
          return (
            <g key={i}>
              <Boite x={x} y={yLigne + 10} largeur={54} hauteur={54} />
              <Dessin cle={cle} x={x + 5} y={yLigne + 14} largeur={44} hauteur={44} />
            </g>
          );
        })}
      </svg>
    );
  },
};
