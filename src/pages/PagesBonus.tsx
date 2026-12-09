import type { CSSProperties } from 'react';
import { Rond } from '../activites/formes.tsx';
import { costumePour } from '../cahier/mission.ts';
import { Consigne } from '../composants/Consigne.tsx';
import { EnTetePage } from '../composants/EnTetePage.tsx';
import { Etape } from '../composants/Etape.tsx';
import { Histoire } from '../composants/Histoire.tsx';
import { TraceMot } from '../composants/MotARepasser.tsx';
import { NoteParent } from '../composants/NoteParent.tsx';
import { Panneau } from '../composants/Panneau.tsx';
import { Picto } from '../composants/Picto.tsx';
import { imageTheme } from '../donnees.ts';
import { Dessin } from '../illustrations/Dessin.tsx';
import { illustrationPour } from '../illustrations/index.tsx';
import { TRAIT } from '../illustrations/trait.ts';
import { HAUTEUR_LIGNE, largeurMot } from '../lib/lettres.ts';
import type { ConsigneActivite, PagesTheme, Profil, Theme } from '../types.ts';

// Activité bonus, imprimée à part (reference/noel/pages.js) : mode d'emploi, marionnettes, carte à offrir.

interface PageBonusProps {
  theme: Theme;
  bonus: PagesTheme['bonus'];
  profil: Profil;
  folio: string;     // « Bonus 1 », « Bonus 2 »…
}

const DORE = { '--repere': 'var(--or)' } as CSSProperties;
const POLICE = 'Andika, sans-serif';

/** Filou des pages bonus : le costume de la deuxième semaine. */
const filouBonus = (theme: Theme) => imageTheme(theme.id, costumePour(theme, 6).image);

export function PageBonusModeEmploi({ bonus, profil, folio }: PageBonusProps) {
  const toutPetit = profil.niveau === 'TPS';
  return (
    <div className="page-contenu" style={DORE}>
      <Panneau tag="Activité bonus, à faire ensemble" titre={bonus.titre} />
      <div className="recit bloc-texte"><p>{bonus.recit}</p></div>
      <div className="etapes">
        <Etape numero={1} picto="colorie">Je colorie mes marionnettes.</Etape>
        <Etape numero={2} picto="ciseaux">Je découpe sur les pointillés, avec un adulte.</Etape>
        <Etape numero={3} picto="paille">Je colle chaque ami sur une paille.</Etape>
        <Etape numero={4} picto="bouche">Je raconte l'histoire avec mes amis !</Etape>
      </div>
      <Histoire titre="Idées de jeux" texte={bonus.idees} />
      <p className="parent bloc-texte">
        <b>Matériel :</b> papier épais (160 à 200 g) pour les patrons et la carte, crayons, ciseaux à bouts ronds, colle, pailles ou bâtonnets, gommettes.
        {toutPetit && (
          <>
            <br />
            <b>Pour {profil.prenom} :</b> l'enfant colorie ses grandes marionnettes et pose sa main sur la carte ; l'adulte découpe, colle et plie. Gardez les petites pièces hors de sa portée.
          </>
        )}
      </p>
      <div className="folio">{folio}</div>
    </div>
  );
}

/** Trait de découpe en pointillés, avec les ciseaux. */
function decoupe(cx: number, cy: number, r: number) {
  return (
    <>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={TRAIT} strokeWidth="1.4" strokeDasharray="4 3" />
      <Picto id="ciseaux" place={{ x: cx + r * 0.62, y: cy - r * 0.98, taille: 12 }} />
    </>
  );
}

/** Une marionnette ronde : Filou, un ami du thème, ou une case libre pour dessiner son propre ami. */
function marionnette(cle: string, cx: number, cy: number, r: number, filou: string) {
  const nom = cle === 'filou' ? 'FILOU' : cle === 'libre' ? '' : illustrationPour(cle).singulier.toUpperCase();
  return (
    <g key={`${cle}-${cx}-${cy}`}>
      {decoupe(cx, cy, r)}
      {cle === 'filou' && (
        <image href={filou} x={cx - r * 0.72} y={cy - r * 0.86} width={r * 1.44} height={r * 1.44} preserveAspectRatio="xMidYMid meet" style={{ filter: 'var(--image-filtre)' }} />
      )}
      {cle === 'libre' && (
        <text x={cx} y={cy + 4} textAnchor="middle" fontSize={r * 0.22} fill="var(--doux)" fontFamily={POLICE}>Dessine un ami</text>
      )}
      {cle !== 'filou' && cle !== 'libre' && <Dessin cle={cle} x={cx - r * 0.66} y={cy - r * 0.8} largeur={r * 1.32} hauteur={r * 1.2} aColorier />}
      {nom && (
        <text x={cx} y={cy + r * 0.72} textAnchor="middle" fontSize={Math.min(r * 0.2, (r * 1.5) / nom.length)} fontWeight="700" fill={TRAIT} fontFamily={POLICE}>{nom}</text>
      )}
    </g>
  );
}

export function PageBonusMarionnettes({ theme, bonus, profil, folio }: PageBonusProps) {
  const grandes = profil.niveau === 'TPS';
  const liste = grandes ? bonus.marionnettes.grandes : bonus.marionnettes.petites;
  const colonnes = 2;
  const r = grandes ? 44 : 31;
  const pasX = 200 / colonnes;
  const pasY = 2 * r + 14;
  const lignes = Math.ceil(liste.length / colonnes);
  const filou = filouBonus(theme);
  return (
    <div className="page-contenu" style={DORE}>
      <EnTetePage tag="Activité bonus" titre={grandes ? 'Les grandes marionnettes' : 'Les marionnettes'} prenom={profil.prenom} libelle="Pour" />
      <div className="zones">
        <section className="zone">
          <Consigne numero={1} consigne={{ picto: 'colorie', texte: grandes ? 'Colorie tes amis.' : 'Colorie, puis découpe sur les pointillés.' }} />
          <div className="contenu">
            <svg viewBox={`0 0 200 ${lignes * pasY + 4}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Marionnettes à découper">
              {liste.map((cle, i) => marionnette(cle, pasX * (i % colonnes) + pasX / 2, Math.floor(i / colonnes) * pasY + r + 6, r, filou))}
            </svg>
          </div>
        </section>
      </div>
      <div className="folio">{folio}</div>
    </div>
  );
}

const W = 200;
const H = 130;
const MARGE = 14;   // de chaque côté de la carte, pour les repères de découpe et de pli

/** Devant de la carte en TPS : un grand cadre pour la main de l'enfant (presque tout le devant),
    le vœu et trois gommettes dans une colonne à droite. */
function devantToutPetit(voeu: [string, string]) {
  return (
    <>
      <rect x="5" y="5" width="138" height="120" rx="10" fill="none" stroke="var(--doux)" strokeWidth="1.6" strokeDasharray="5 4" />
      <text x="74" y="119" textAnchor="middle" fontSize="8" fill="var(--doux)" fontFamily={POLICE}>ma main</text>
      <text x="171" y="26" textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--rouge)" fontFamily="Grandstander, Andika, sans-serif">{voeu[0]}</text>
      <text x="171" y="43" textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--sapin)" fontFamily="Grandstander, Andika, sans-serif">{voeu[1]}</text>
      {[64, 88, 112].map((y, i) => <Rond key={i} x={171} y={y} rayon={9} rang={i} trait={1.6} />)}
    </>
  );
}

/** Devant de la carte ensuite : les dessins à colorier, le vœu à repasser en capitales, trois gommettes. */
function devantGrand(carte: PagesTheme['bonus']['carte']) {
  const mots = carte.voeu.map((m) => m.toUpperCase());
  const { hauteur } = HAUTEUR_LIGNE.capitales;
  const k = Math.min(26 / hauteur, ...mots.map((m) => 92 / largeurMot(m, false)));
  return (
    <>
      {carte.dessins.map((d, i) => <Dessin key={i} cle={d.cle} x={d.x} y={d.y} largeur={d.largeur} hauteur={d.hauteur} aColorier />)}
      {mots.map((mot, i) => {
        const base = 12 + i * 54 + 128 * k;
        return (
          <g key={i}>
            <line x1="98" y1={base.toFixed(1)} x2="194" y2={base.toFixed(1)} stroke="var(--doux)" strokeOpacity=".45" strokeWidth=".8" />
            <TraceMot texte={mot} x={146 - (largeurMot(mot, false) * k) / 2} base={base} echelle={k} finesse={0.55} />
          </g>
        );
      })}
      {[[18, 104], [96, 112], [186, 112]].map(([x, y], i) => <Rond key={i} x={x} y={y} rayon={6} rang={i} trait={1.6} />)}
    </>
  );
}

/** Carte à offrir : à découper sur le contour et à plier en deux. Le devant est en bas ; le dos, en haut,
    est imprimé à l'envers pour se lire une fois la carte pliée. L'intérieur reste blanc. */
export function PageBonusCarte({ theme, bonus, profil, folio }: PageBonusProps) {
  const toutPetit = profil.niveau === 'TPS';
  const { carte } = bonus;
  const voeu = carte.voeu.join(' ');
  const consignes: ConsigneActivite[] = toutPetit
    ? [{ picto: 'main', texte: 'Pose ta main dans le cadre.' }, { picto: 'colle', texte: 'Colle une gommette sur chaque rond.' }]
    : [{ picto: 'colorie', texte: 'Colorie le dessin.' }, { picto: 'repasse', texte: `Repasse « ${voeu} ».` }, { picto: 'colle', texte: 'Colle une gommette sur chaque rond.' }];
  return (
    <div className="page-contenu" style={DORE}>
      <EnTetePage tag="Activité bonus" titre={carte.titre} prenom={profil.prenom} libelle="De" />
      <div className="zones">
        <section className="zone">
          {/* Deux consignes (TPS) tiennent côte à côte : la carte garde toute la hauteur. Trois seraient trop étroites. */}
          <div className={`consignes${consignes.length <= 2 ? ' en-ligne' : ''}`}>
            {consignes.map((c, i) => <Consigne key={i} numero={i + 1} consigne={c} />)}
          </div>
          <div className="contenu">
            {/* Marge autour de la carte : les ciseaux et le mot « pli » restent hors du trait de découpe. */}
            <svg viewBox={`${-MARGE} -2 ${W + 2 * MARGE} ${2 * H + 4}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Carte à découper et plier">
              <g transform={`rotate(180 ${W / 2} ${H / 2})`}>
                <image href={filouBonus(theme)} x="70" y="10" width="60" height="62" preserveAspectRatio="xMidYMid meet" style={{ filter: 'var(--image-filtre)' }} />
                <text x="100" y="90" textAnchor="middle" fontSize="11" fontWeight="700" fill={TRAIT} fontFamily={POLICE}>Une carte de {profil.prenom}</text>
                <text x="40" y="114" fontSize="9" fill="var(--doux)" fontFamily={POLICE}>Pour :</text>
                <line x1="68" y1="115" x2="162" y2="115" stroke="var(--doux)" strokeWidth="1" />
              </g>
              <g transform={`translate(0 ${H})`}>{toutPetit ? devantToutPetit(carte.voeu) : devantGrand(carte)}</g>
              <rect x="1.5" y="1.5" width={W - 3} height={2 * H - 3} rx="6" fill="none" stroke={TRAIT} strokeWidth="1.4" strokeDasharray="4 3" />
              <line x1="1.5" y1={H} x2={W - 1.5} y2={H} stroke="var(--doux)" strokeWidth="1" strokeDasharray="1.5 3" />
              {/* Repères hors de la carte : petit trait et « pli » de chaque côté de la ligne de pli, ciseaux au coin. */}
              <line x1={-MARGE + 2} y1={H} x2={-2} y2={H} stroke="var(--doux)" strokeWidth="1" />
              <line x1={W + 2} y1={H} x2={W + MARGE - 2} y2={H} stroke="var(--doux)" strokeWidth="1" />
              <text x={-MARGE / 2} y={H - 3} textAnchor="middle" fontSize="6" fill="var(--doux)" fontFamily={POLICE}>pli</text>
              <text x={W + MARGE / 2} y={H - 3} textAnchor="middle" fontSize="6" fill="var(--doux)" fontFamily={POLICE}>pli</text>
              <Picto id="ciseaux" place={{ x: -MARGE + 1, y: 4, taille: 11 }} />
            </svg>
          </div>
        </section>
      </div>
      <NoteParent texte={`Imprimez cette page sur du papier épais. Découpez la carte sur les pointillés et pliez-la sur la ligne « pli » : le dessin se retrouve devant. À l'intérieur, ${profil.prenom} dessine et vous écrivez son message sous sa dictée.${toutPetit ? ' Pour la main : peinture lavable au doigt, ou contour de la main au crayon.' : ''}`} petite />
      <div className="folio">{folio}</div>
    </div>
  );
}
