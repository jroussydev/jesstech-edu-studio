import { REGISTRE, type ContexteActivite } from '../activites/registre.ts';
import { CATALOGUE } from '../donnees.ts';
import { creerRng } from '../lib/rng.ts';
import type { ActiviteConfig } from '../types.ts';
import { Consigne } from './Consigne.tsx';

interface ZoneActiviteProps {
  numero: number;
  config: ActiviteConfig;
  graine: number;
  contexte: Omit<ContexteActivite, 'rng'>;
}

/** Zone encadrée d'une activité : sa consigne puis son contenu, produits par le générateur du registre. */
export function ZoneActivite({ numero, config, graine, contexte }: ZoneActiviteProps) {
  const generateur = REGISTRE[config.type];

  // Jeu du catalogue choisi par composer.ts mais dont le générateur n'est pas encore porté :
  // la zone reste visible à l'aperçu, avec le nom du jeu et sa forme.
  if (!generateur) {
    const nom = CATALOGUE.find((jeu) => jeu.id === config.type)?.nom ?? config.type;
    return (
      <section className="zone zone-en-attente">
        <p className="zone-en-attente-titre">Jeu à venir</p>
        <p>{nom}</p>
        <p className="zone-en-attente-forme">{config.variante}</p>
      </section>
    );
  }

  // Le rng est créé ici, dans le rendu qui le consomme : React peut rendre deux fois le même composant
  // (StrictMode, ou un nouveau rendu de la zone seule), et chaque rendu doit repartir de la graine (RG3).
  const rng = creerRng(graine);

  return (
    <section className="zone">
      <Consigne numero={numero} consigne={generateur.consigne(config, contexte.profil)} />
      <div className="contenu">{generateur.rendre(config, { ...contexte, rng })}</div>
    </section>
  );
}
