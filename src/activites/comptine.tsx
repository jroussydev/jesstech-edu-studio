import { Dessin } from '../illustrations/Dessin.tsx';
import { TRAIT } from '../illustrations/trait.ts';
import type { Rng } from '../lib/rng.ts';
import type { Comptine, Mission, Theme } from '../types.ts';
import { ImageFilou } from './formes.tsx';
import type { Generateur } from './registre.ts';

const RIMES = 'avec rimes à compléter';
const POLICE = 'Andika, sans-serif';

/** La comptine du thème pour cette forme : 2 vers en TPS, 4 sinon ; celle du mot demandé (`params.mot` d'un cahier
    écrit à la main), sinon de préférence celle d'un mot de la mission. */
export function choisirComptine(theme: Theme, mission: Mission, variante: string, rng: Rng, mot?: string): Comptine {
  const nombre = variante === '2 vers (TPS)' ? 2 : 4;
  const toutes = theme.comptines ?? [];
  if (!toutes.length) throw new Error(`Comptine : le thème « ${theme.id} » n'a pas de comptine.`);
  const bonnes = toutes.filter((c) => c.vers.length === nombre);
  const candidates = bonnes.length ? bonnes : toutes;
  const demandee = candidates.find((c) => c.mot === mot);
  if (demandee) return demandee;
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

/** Coupe un vers en lignes d'au plus `max` caractères, entre deux mots ; la ponctuation double (« ! », « ? », « : »)
    reste collée au mot qui la précède. */
export function couper(texte: string, max: number): string[] {
  const mots: string[] = [];
  for (const mot of texte.split(' ')) {
    if (mots.length && /^[!?:;»]+$/.test(mot)) mots[mots.length - 1] += ` ${mot}`;
    else mots.push(mot);
  }
  const lignes: string[] = [];
  for (const mot of mots) {
    const derniere = lignes[lignes.length - 1];
    if (derniere !== undefined && (derniere + ' ' + mot).length <= max) lignes[lignes.length - 1] = `${derniere} ${mot}`;
    else lignes.push(mot);
  }
  return lignes;
}

export const comptine: Generateur = {
  type: 'comptine',

  consigne: () => ({ picto: 'bouche', texte: 'Dis la comptine avec les gestes.' }),

  rendre: (config, ctx) => {
    const mot = typeof config.params?.mot === 'string' ? config.params.mot : undefined;
    const { vers: lignes } = choisirComptine(ctx.theme, ctx.mission, config.variante, ctx.rng, mot);
    // À côté d'un autre bloc, le dessin est plus étroit : les vers longs passent sur deux lignes, en gardant la même police.
    const largeur = ctx.demi ? 250 : 340;
    const taille = 14;
    const geste = 11;
    const place = largeur - 58;   // le texte commence à x = 54
    const blocs = lignes.map((ligne, i) => ({
      ligne,
      morceaux: couper(vers(ligne.texte, i, config.variante), Math.floor(place / (taille * 0.5))),
      gestes: couper(ligne.geste, Math.floor(place / (geste * 0.5))),
    }));
    const hauteurBloc = (n: number, g: number) => Math.max(50, n * (taille + 3) + g * (geste + 2) + 8);
    let y = 4;
    const places = blocs.map((b) => { const haut = y; y += hauteurBloc(b.morceaux.length, b.gestes.length) + 6; return haut; });
    return (
      <svg viewBox={`0 0 ${largeur} ${y}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Comptine à dire avec les gestes">
        {blocs.map(({ ligne, morceaux, gestes }, i) => {
          const haut = places[i];
          return (
            <g key={i}>
              {ligne.dessin === 'filou'
                ? <ImageFilou href={ctx.filou} x={0} y={haut} largeur={46} hauteur={46} />
                : <Dessin cle={ligne.dessin} x={2} y={haut + 2} largeur={42} hauteur={42} />}
              {morceaux.map((morceau, k) => (
                <text key={k} x={54} y={haut + 15 + k * (taille + 3)} fontSize={taille} fontWeight="700" fill={TRAIT} fontFamily={POLICE}>{morceau}</text>
              ))}
              {gestes.map((morceau, k) => (
                <text key={`g${k}`} x={54} y={haut + 16 + morceaux.length * (taille + 3) + k * (geste + 2)} fontSize={geste} fontStyle="italic" fill="var(--doux)" fontFamily={POLICE}>{morceau}</text>
              ))}
            </g>
          );
        })}
      </svg>
    );
  },
};
