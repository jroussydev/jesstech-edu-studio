import type { JSX } from 'react';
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

// Formes « couleurs » et « tailles » : chaque élément est un code (pastille de couleur, ou dessin grand ou petit).
const COULEURS = ['a', 'b', 'c'] as const;
const MOTIFS_LIBRES = ['ab', 'aab', 'abb', 'abc'];

/** Suite de pastilles (couleurs) ou d'un même dessin en grand et en petit (tailles) : le motif est tiré,
    les réponses sont les éléments du motif, complétés par un élément qui n'y est pas. */
export function tirerSuiteLibre(rng: Rng, forme: 'couleurs' | 'tailles'): TirageSuite {
  const motifs = forme === 'tailles' ? MOTIFS_LIBRES.filter((m) => !m.includes('c')) : MOTIFS_LIBRES;
  const motif = motifs[Math.floor(rng() * motifs.length)];
  const lettres = forme === 'tailles' ? ['grand', 'petit'] : melange([...COULEURS], rng);
  const code = (lettre: string) => lettres['abc'.indexOf(lettre)];
  const longueur = motif.length === 2 ? 4 : 5;
  const suite = Array.from({ length: longueur }, (_, i) => code(motif[i % motif.length]));
  const distincts = [...new Set(suite)];
  const autres = forme === 'tailles' ? ['autre'] : COULEURS.filter((c) => !distincts.includes(c));
  return { suite, reponses: melange([...distincts, ...autres].slice(0, 3), rng) };
}

/** Pastille de couleur : la couleur se double d'un motif (uni, rayé, à pois) pour rester lisible en noir et blanc. */
function pastille(couleur: string, x: number, y: number, taille: number) {
  const cx = x + taille / 2;
  const cy = y + taille / 2;
  const r = taille * 0.42;
  const marque = 'var(--papier)';
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={`var(--gommette-${couleur})`} stroke="var(--trait)" strokeWidth="1.6" />
      {couleur === 'b' && [-0.45, 0, 0.45].map((d) => (
        <line key={d} x1={cx - r * Math.sqrt(1 - d * d) * 0.85} y1={cy + d * r} x2={cx + r * Math.sqrt(1 - d * d) * 0.85} y2={cy + d * r} stroke={marque} strokeWidth="2.6" />
      ))}
      {couleur === 'c' && [[-0.4, -0.35], [0.4, -0.35], [0, 0.1], [-0.4, 0.5], [0.4, 0.5]].map(([dx, dy], i) => (
        <circle key={i} cx={cx + dx * r} cy={cy + dy * r} r={r * 0.15} fill={marque} />
      ))}
    </g>
  );
}

export const suite: Generateur = {
  type: 'suite',

  consigne: () => ({ picto: 'entoure', texte: 'Entoure ce qui vient après.' }),

  rendre: (config, ctx) => {
    const libre = config.variante === 'couleurs' || config.variante === 'tailles' ? config.variante : undefined;
    let cases: string[];
    let reponses: string[];
    let element: (code: string, x: number, y: number, taille: number) => JSX.Element;
    if (libre) {
      ({ suite: cases, reponses } = tirerSuiteLibre(ctx.rng, libre));
      const objet = parametreTexte(config, 'a');
      const autre = parametreTexte(config, 'b');
      element = libre === 'couleurs'
        ? (code, x, y, taille) => pastille(code, x, y, taille)
        : (code, x, y, taille) => {
          // Petit : 60 % de la case, posé en bas, comme un objet plus loin.
          const t = code === 'petit' ? taille * 0.6 : taille;
          return <Dessin cle={code === 'autre' ? autre : objet} x={x + (taille - t) / 2} y={y + taille - t} largeur={t} hauteur={t} />;
        };
    } else {
      const motif = MOTIFS[config.variante] ?? 'ab';
      const dessins = Object.fromEntries([...new Set(motif)].map((lettre) => [lettre, parametreTexte(config, lettre)]));
      ({ suite: cases, reponses } = tirerSuite(ctx.rng, motif, dessins, ctx.theme.mots.map((m) => m.image)));
      element = (cle, x, y, taille) => <Dessin cle={cle} x={x} y={y} largeur={taille} hauteur={taille} />;
    }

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
        {cases.map((code, i) => <g key={i}>{element(code, position(i).x, position(i).y, 44)}</g>)}
        <rect x={question.x} y={question.y} width="44" height="44" rx="8" fill="none" stroke="var(--rouge)" strokeWidth="2.4" strokeDasharray="5 4" />
        <text x={question.x + 22} y={question.y + 31} textAnchor="middle" fontSize="24" fontWeight="700" fill="var(--rouge)" fontFamily="Andika, sans-serif">?</text>
        <Separateur x1={14} y1={yLigne} x2={largeur - 14} y2={yLigne} epaisseur={2} />
        {reponses.map((cle, i) => {
          const x = largeur / 2 - 96 + i * 66;
          return (
            <g key={i}>
              <Boite x={x} y={yLigne + 10} largeur={54} hauteur={54} />
              {element(cle, x + 5, yLigne + 14, 44)}
            </g>
          );
        })}
      </svg>
    );
  },
};
