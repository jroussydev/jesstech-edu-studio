import { useLayoutEffect, useRef } from 'react';
import { AJUSTEMENT, deborde, reduireJusquaTenir } from '../lib/ajustement.ts';
import type { Format } from '../types.ts';

/** Réduit les textes qui débordent d'une page (RG13) : `--kb` sur chaque `.bloc-texte`, puis `--kp` sur toute la page. */
function ajusterPage(feuille: HTMLElement) {
  feuille.style.setProperty('--kp', '1');
  feuille.querySelectorAll<HTMLElement>('.bloc-texte').forEach((bloc) => {
    reduireJusquaTenir(() => deborde(bloc), (k) => bloc.style.setProperty('--kb', String(k)), AJUSTEMENT.plancherBloc);
  });
  const contenu = feuille.firstElementChild;
  if (!contenu) return;
  reduireJusquaTenir(() => deborde(contenu), (k) => feuille.style.setProperty('--kp', String(k)), AJUSTEMENT.plancherPage);
}

/**
 * Ajuste les textes de la page référencée avant l'affichage, puis une seconde fois quand les polices sont chargées.
 * Refait à chaque changement de format, et dès que le contenu de la page change (autre page, prénom, activité régénérée) :
 * un MutationObserver surveille les textes et les nœuds, pas les attributs, où l'ajustement écrit `--kb` et `--kp`.
 */
export function useAjustementTexte(format: Format) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const feuille = ref.current;
    if (!feuille) return;
    let actif = true;
    ajusterPage(feuille);
    document.fonts.ready.then(() => {
      if (actif) ajusterPage(feuille);
    });
    // Rappel en microtâche : après le rendu de React, avant que la page soit dessinée.
    const observateur = new MutationObserver(() => ajusterPage(feuille));
    observateur.observe(feuille, { childList: true, characterData: true, subtree: true });
    return () => {
      actif = false;
      observateur.disconnect();
    };
  }, [format]);

  return ref;
}
