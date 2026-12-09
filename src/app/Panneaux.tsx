import catalogue from '../../donnees/catalogue-jeux.json';
import { basculerDifficulte, changerPrenom, PRENOM_MAX } from '../cahier/profil.ts';
import type { ActivitesDePage } from '../cahier/regeneration.ts';
import type { ThemeId } from '../donnees.ts';
import { NIVEAUX, type Difficulte, type Niveau, type Profil } from '../types.ts';

// Les 13 difficultés du catalogue, dans son ordre (celui des cases et du profil).
const DIFFICULTES = Object.entries(catalogue.difficultes) as [Difficulte, string][];
const ORDRE_DIFFICULTES = DIFFICULTES.map(([id]) => id);

// Vacances proposées : chacune ouvre le thème de son cahier ; Pâques n'a pas encore de données.
const VACANCES: { id: string; libelle: string; theme?: ThemeId }[] = [
  { id: 'toussaint', libelle: 'Toussaint (Halloween)', theme: 'halloween' },
  { id: 'noel', libelle: 'Noël', theme: 'noel' },
  { id: 'paques', libelle: 'Pâques' },
];

const TITRE = 'font-titre text-sm font-extrabold uppercase tracking-wide text-accent';
const CHAMP =
  'w-full rounded-lg border border-ligne bg-barre px-3 py-1 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

interface PanneauxProps {
  profil: Profil;
  onProfilChange: (profil: Profil) => void;
  pagesAffichees: ActivitesDePage[];    // activités des pages de la feuille affichée (1 en A4, jusqu'à 2 en A5)
  onRegenerer: (mission: number, rang: number) => void;
  theme: ThemeId;
  themesDisponibles: ThemeId[];          // thèmes qui ont un cahier pour l'enfant choisi
  onThemeChange: (theme: ThemeId) => void;
  enfant: string;
  enfants: Profil[];                     // profils enregistrés
  onEnfantChange: (id: string) => void;
}

export function Panneaux({
  profil, onProfilChange, pagesAffichees, onRegenerer,
  theme, themesDisponibles, onThemeChange, enfant, enfants, onEnfantChange,
}: PanneauxProps) {
  return (
    <aside className="interface-seulement flex flex-col gap-6 border-ligne bg-barre p-4 lg:border-l">
      <section className="flex flex-col gap-2">
        <h2 className={TITRE}>L’enfant</h2>
        <div className="flex flex-col gap-1">
          <label htmlFor="enfant">Enfant</label>
          <select id="enfant" name="enfant" value={enfant} onChange={(e) => onEnfantChange(e.target.value)} className={CHAMP}>
            {enfants.map((p) => (
              <option key={p.id} value={p.id}>{p.prenom}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="prenom">Prénom</label>
          <input
            id="prenom"
            name="prenom"
            type="text"
            autoComplete="off"
            maxLength={PRENOM_MAX}
            value={profil.prenom}
            onChange={(e) => onProfilChange(changerPrenom(profil, e.target.value))}
            className={CHAMP}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="classe">Classe</label>
          <select
            id="classe"
            name="classe"
            value={profil.niveau}
            onChange={(e) => onProfilChange({ ...profil, niveau: e.target.value as Niveau })}
            className={CHAMP}
          >
            {NIVEAUX.map((niveau) => (
              <option key={niveau} value={niveau}>{niveau}</option>
            ))}
          </select>
        </div>
        <fieldset className="flex flex-col gap-1">
          <legend className="mb-1">Difficultés</legend>
          {DIFFICULTES.map(([id, libelle]) => (
            <div key={id} className="flex items-start gap-2 text-sm">
              <input
                id={`difficulte-${id}`}
                name="difficultes"
                type="checkbox"
                value={id}
                checked={profil.adaptations.difficultes.includes(id)}
                onChange={() => onProfilChange(basculerDifficulte(profil, id, ORDRE_DIFFICULTES))}
                className="mt-1 accent-accent"
              />
              <label htmlFor={`difficulte-${id}`}>{libelle}</label>
            </div>
          ))}
        </fieldset>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className={TITRE}>Le cahier</h2>
        <div className="flex flex-col gap-1">
          <label htmlFor="personnage">Personnage</label>
          <select id="personnage" name="personnage" disabled className={CHAMP}>
            <option value="filou">Filou le renard</option>
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="vacances">Vacances</label>
          <select
            id="vacances"
            name="vacances"
            value={VACANCES.find((v) => v.theme === theme)?.id}
            onChange={(e) => {
              const choisi = VACANCES.find((v) => v.id === e.target.value)?.theme;
              if (choisi) onThemeChange(choisi);
            }}
            className={CHAMP}
          >
            {VACANCES.map((v) => (
              <option key={v.id} value={v.id} disabled={!v.theme || !themesDisponibles.includes(v.theme)}>{v.libelle}</option>
            ))}
          </select>
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className={TITRE}>Cette page</h2>
        {pagesAffichees.length === 0 && <p className="text-sm opacity-75">Pas d’activité à régénérer sur cette feuille.</p>}
        {/* Un bouton par activité, numéroté comme sa consigne (RG6) ; en A5, regroupés par page. */}
        {pagesAffichees.map(({ page, mission, activites }) => (
          <div key={page} className="flex flex-col gap-2">
            <h3 className="text-sm font-bold">Page {page}</h3>
            {activites.map(({ numero, rang }) => (
              <button
                key={rang}
                type="button"
                aria-label={`Régénérer l’activité ${numero} de la page ${page}`}
                onClick={() => onRegenerer(mission, rang)}
                className="rounded-full border border-accent px-4 py-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                ↻ Activité {numero}
              </button>
            ))}
          </div>
        ))}
      </section>
    </aside>
  );
}
