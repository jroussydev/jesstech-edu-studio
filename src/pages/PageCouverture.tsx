import { imageTheme } from '../donnees.ts';
import type { Profil, Theme } from '../types.ts';

interface PageCouvertureProps {
  theme: Theme;
  profil: Profil;
}

/** Page de garde : titre du thème, illustration de couverture, « Ce cahier appartient à ». */
export function PageCouverture({ theme, profil }: PageCouvertureProps) {
  return (
    <div className="page-contenu couverture">
      <div className="panneau bloc-texte">
        <h2>{theme.titre}</h2>
        <p className="sous-titre">{theme.sousTitre}</p>
      </div>
      <div className={`illustration${theme.pages?.couvertureDetouree ? ' detouree' : ''}`}>
        <img src={imageTheme(theme.id, theme.couverture)} alt={`Filou, illustration de couverture : ${theme.titre}`} />
      </div>
      <div className="appartient bloc-texte">
        Ce cahier appartient à<b>{profil.prenom}</b>
      </div>
    </div>
  );
}
