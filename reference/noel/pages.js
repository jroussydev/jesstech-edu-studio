/* Pages du prototype de Noël, reprises du prototype d'Halloween, remplies par les données JSON
   (thème, missions, cahier, profil). Ordre des pages : 03-analyse-fonctionnelle §4. */
import { OBJ, T, place, dessin } from './dessins.js';
import { GEN, rng, svg, maj } from './generateurs.js';
import { tracerMot, largeur } from './lettres.js';

/* ---------- Pictogrammes de consigne ---------- */
export const PICTOS = {
  entoure:`<ellipse cx="24" cy="24" rx="20" ry="14" fill="none" stroke="var(--bois-fonce)" stroke-width="3" stroke-dasharray="5 4"/><circle cx="24" cy="24" r="6" fill="var(--rouge)"/>`,
  compte:`<circle cx="10" cy="30" r="5" fill="var(--bois-fonce)"/><circle cx="24" cy="18" r="5" fill="var(--bois-fonce)"/><circle cx="38" cy="30" r="5" fill="var(--bois-fonce)"/><path d="M8 42 H40" stroke="var(--rouge)" stroke-width="3" stroke-linecap="round"/>`,
  chemin:`<path d="M6 40 C16 8 32 44 40 12" fill="none" stroke="var(--bois-fonce)" stroke-width="3" stroke-dasharray="4 4" stroke-linecap="round"/><path d="M33 13 L41 9 L43 18" fill="none" stroke="var(--rouge)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  relie:`<circle cx="9" cy="14" r="5" fill="var(--bois-fonce)"/><circle cx="39" cy="34" r="5" fill="var(--bois-fonce)"/><path d="M13 17 L35 31" stroke="var(--rouge)" stroke-width="3.4" stroke-linecap="round"/>`,
  doigt:`<rect x="19" y="4" width="10" height="24" rx="5" fill="var(--papier)" stroke="var(--bois-fonce)" stroke-width="2.6"/><rect x="11" y="22" width="26" height="22" rx="8" fill="var(--papier)" stroke="var(--bois-fonce)" stroke-width="2.6"/>`,
  main:`<path d="M15 44 Q10 38 10 30 V24 a3 3 0 0 1 6 0 V30 V12 a3 3 0 0 1 6 0 V28 V8 a3 3 0 0 1 6 0 V28 V11 a3 3 0 0 1 6 0 V30 V18 a3 3 0 0 1 6 0 V32 Q40 44 30 44 Z" fill="var(--echarpe)" fill-opacity=".25" stroke="var(--bois-fonce)" stroke-width="2.4" stroke-linejoin="round"/>`,
  colorie:`<path d="M9 39 L13 27 L33 7 L41 15 L21 35 Z" fill="var(--rouge)" stroke="var(--bois-fonce)" stroke-width="2.6" stroke-linejoin="round"/><path d="M13 27 L21 35 M9 39 L14 37" stroke="var(--bois-fonce)" stroke-width="2.6" stroke-linecap="round"/>`,
  colle:`<circle cx="22" cy="24" r="15" fill="var(--echarpe)" stroke="var(--bois-fonce)" stroke-width="2.6"/><path d="M33 13 Q42 10 40 22 Z" fill="var(--papier)" stroke="var(--bois-fonce)" stroke-width="2.4" stroke-linejoin="round"/>`,
  repasse:`<path d="M8 40 L18 10 L28 40 M12 29 H24" fill="none" stroke="var(--bois-fonce)" stroke-width="3" stroke-dasharray="3 3" stroke-linecap="round"/><path d="M30 38 L33 30 L43 20 L47 24 L37 34 Z" fill="var(--rouge)" stroke="var(--bois-fonce)" stroke-width="2.2" stroke-linejoin="round"/>`,
  livre:`<path d="M24 12 Q14 6 4 9 V40 Q14 37 24 43 Q34 37 44 40 V9 Q34 6 24 12 Z" fill="var(--papier)" stroke="var(--bois-fonce)" stroke-width="2.6" stroke-linejoin="round"/><path d="M24 12 V43" stroke="var(--bois-fonce)" stroke-width="2.6"/><path d="M9 18 H19 M9 25 H19 M29 18 H39 M29 25 H39" stroke="var(--sapin)" stroke-width="2.4" stroke-linecap="round"/>`,
  ciseaux:`<circle cx="12" cy="36" r="7" fill="none" stroke="var(--bois-fonce)" stroke-width="3"/><circle cx="30" cy="38" r="7" fill="none" stroke="var(--bois-fonce)" stroke-width="3"/><path d="M16 30 L40 6 M26 32 L18 8" stroke="var(--bois-fonce)" stroke-width="3" stroke-linecap="round"/>`,
  paille:`<rect x="20" y="4" width="8" height="40" rx="3" fill="var(--echarpe)" stroke="var(--bois-fonce)" stroke-width="2.4"/><circle cx="24" cy="12" r="9" fill="var(--rouge)" stroke="var(--bois-fonce)" stroke-width="2.4"/>`,
  bouche:`<path d="M8 22 Q24 6 40 22 Q24 42 8 22 Z" fill="var(--papier)" stroke="var(--bois-fonce)" stroke-width="2.6"/><path d="M14 22 Q24 28 34 22" fill="none" stroke="var(--rouge)" stroke-width="2.6" stroke-linecap="round"/>`,
  oreille:`<path d="M30 40 Q22 44 18 36 Q14 28 20 24 Q14 14 24 8 Q36 4 38 18 Q39 26 32 30 Q28 33 30 40 Z" fill="var(--papier)" stroke="var(--bois-fonce)" stroke-width="2.6" stroke-linejoin="round"/><path d="M26 18 Q30 14 32 20" fill="none" stroke="var(--bois-fonce)" stroke-width="2.4" stroke-linecap="round"/>`
};
const picto = n => `<svg viewBox="0 0 48 48" aria-hidden="true">${PICTOS[n]}</svg>`;
const etoileDessin = (l) => `<svg viewBox="${OBJ.etoile.vb}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${OBJ.etoile.f(l)}</svg>`;

/** Toutes les pages du cahier : [{ html, label, numerotee }]. */
export function composer({ theme, missions, cahier, profil, image }){
  const PRENOM = profil.prenom, id = profil.id;
  const costumeDe = n => theme.costumes.find(c=>c.missions.includes(n));
  const costume = n => image(costumeDe(n).image);
  const filou = n => `<img src="${costume(n)}" alt="${costumeDe(n).libelle}">`;
  const mission = n => missions.find(m=>m.numero===n);
  const motTheme = k => theme.mots.find(m=>m.id===k);
  const ctx = n => ({ filou: costume(n), mots: theme.mots.map(m=>m.id), niveau: profil.niveau });

  const entete = (tag, titre) => `<div class="entete"><div class="panneau"><span class="tag">${tag}</span><h2>${titre}</h2></div><div class="prenom">Prénom<b>${PRENOM}</b></div></div>`;
  const consigne = (n, pic, txt) => `<div class="consigne"><span class="n">${n}</span>${picto(pic)}<span>${txt}</span></div>`;
  const feuilleP = (num, contenu, style='', cls='') => `<div class="page ${cls}" id="p${String(num).replace(' ','')}" style="${style}"><div class="feuille">${contenu}<div class="folio">${num}</div></div></div>`;
  const reperer = s => `--repere:var(--semaine-${s})`;
  /* Les notes du JSON commencent par une majuscule : après « : », on passe à la minuscule. */
  const pourAdulte = t => `<p class="parent"><b>Pour l'adulte :</b> ${t.charAt(0).toLowerCase()+t.slice(1)}</p>`;

  function pageCouverture(num){
    return `<div class="page couverture" id="p${num}"><div class="feuille">
      <div class="panneau"><h2>${theme.titre}</h2><p class="sous-titre">${theme.sousTitre}</p></div>
      <div class="illustration"><img src="${image(theme.couverture)}" alt="Filou le petit renard avec un bonnet de Père Noël"></div>
      <div class="appartient">Ce cahier appartient à<b>${PRENOM}</b></div></div></div>`;
  }
  function pageOuverture(num){
    const tout_petit = profil.niveau === 'TPS';
    return feuilleP(num, `
      <div class="panneau"><span class="tag">Avant de commencer</span><h2>L'aventure de Filou</h2></div>
      <div class="recit"><p>Noël approche ! Filou, le petit renard, prépare la grande fête de Noël de la forêt. Chaque jour, il part en mission pour trouver un ami ou un trésor. Aide-le : à la fin, il retrouvera tous ses amis au grand sapin !</p></div>
      <div class="etapes">
        <div class="etape"><span class="n">1</span>${picto('oreille')}<span>J'écoute l'histoire de Filou.</span></div>
        <div class="etape"><span class="n">2</span>${picto('colorie')}<span>Je fais les jeux de la mission.</span></div>
        <div class="etape"><span class="n">3</span>${etoileDessin(false)}<span>Je colorie mon étoile, page 3.</span></div>
      </div>
      <div class="ouv-bas">${filou(1)}${pourAdulte(tout_petit
        ? `une mission par jour, du lundi au vendredi. Lisez tout à voix haute et faites avec ${PRENOM}. Quelques minutes par page suffisent : arrêtez dès que l'enfant se lasse.`
        : `une mission par jour, du lundi au vendredi. Lisez les encadrés à voix haute, l'enfant n'a pas besoin de savoir lire. La mission finale se fait à la fin de la deuxième semaine.`)}</div>`);
  }
  function pageEtoiles(num){
    const semaine = s => `<section class="semaine" style="--c:var(--semaine-${s})"><h3>Semaine ${s}</h3><div class="rangee">${missions.filter(m=>m.semaine===s && m.numero>0).map(m=>`<div class="case"><span class="num">${m.numero}</span>${etoileDessin(true)}<span class="t">${m.titre}</span></div>`).join('')}</div></section>`;
    return feuilleP(num, `${entete('Mon tableau','Mes étoiles')}
      ${consigne(1,'colorie','Ta mission est finie ? Colorie son étoile.')}
      ${semaine(1)}${semaine(2)}
      <section class="semaine" style="--c:var(--or);flex:.7"><h3>Mission finale</h3><div class="case large">${etoileDessin(true)}<span class="t">${mission(0).titre} : l'étoile dorée !</span></div></section>`);
  }
  function pageImagier(num, s, partie){
    const mots = theme.mots.slice((s-1)*6, s*6).slice(partie*3, partie*3+3);
    return feuilleP(num, `${entete(`Semaine ${s}`, partie===0 ? 'Mon imagier' : 'Mon imagier (suite)')}
      <div class="cartes">${mots.map(m=>`<div class="carte"><svg viewBox="${OBJ[m.image].vb}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${m.min}">${OBJ[m.image].f()}</svg><div><span class="maj">${m.maj}</span><span class="min">${m.min}</span></div></div>`).join('')}</div>
      ${pourAdulte('montrez chaque image, dites le mot, faites-le répéter. Ces mots reviennent toute la semaine.')}`, reperer(s));
  }
  /* Une activité : générateur du jeu, ou emplacement réservé tant qu'il n'est pas porté. */
  function zone(n, a, graine, demi, numero){
    const gen = GEN[a.type];
    if(!gen) return `<section class="zone">${consigne(n,'entoure',`${a.type} (${a.variante})`)}<div class="contenu"><p class="a-venir">Jeu à venir dans le prototype.</p></div></section>`;
    const { picto: pic, texte, svg: dessinJeu } = gen(a, rng(graine), demi, ctx(numero));
    return `<section class="zone">${consigne(n,pic,texte)}<div class="contenu">${dessinJeu}</div></section>`;
  }
  function pageActivites(num, m){
    const { disposition, activites } = cahier.composition[m.numero];
    const ex = m.explique[id];
    const mots = m.mots.map(motTheme);
    const explique = `<aside class="explique"><div class="haut">${filou(m.numero)}<div><h3>Filou t'explique</h3>
        ${mots.length ? `<div class="mot">${mots.map(w=>`<span class="maj">${w.maj}</span><span class="min">${w.min}</span>`).join('')}</div>` : ''}</div></div>
        <p>${ex.texte}</p>${ex.question ? `<p class="question">${ex.question}</p>` : ''}</aside>`;
    let k=0;
    /* RG6 : les consignes sont numérotées dans l'ordre de lecture de la page, pas dans celui des activités. */
    const rangees = disposition.map(rg=>{ const demi=rg.length===2;
      return `<div class="rangee-zones${demi?' demi':''}" style="flex:${demi?1.5:1}">${rg.map(item=>{
        if(item==='explique') return explique;
        k++; const a=activites[item];
        return zone(k, a, a.graine ?? m.graine+item*97, demi, m.numero); }).join('')}</div>`; }).join('');
    return feuilleP(num, `${entete(`Mission ${m.numero}, semaine ${m.semaine}`, m.titre)}
      <div class="zones">${rangees}</div>
      ${pourAdulte(m.parent[id])}`, reperer(m.semaine));
  }
  function scene(objets, tout_petit){
    const [a,b] = objets, coul=['var(--gommette-a)','var(--gommette-b)','var(--gommette-c)'];
    const ronds = tout_petit ? [[24,28],[80,20],[24,104],[178,104],[118,34]] : [[20,20],[58,36],[98,14],[28,72],[122,46],[178,86],[14,118],[188,128]];
    const r = tout_petit ? 13 : 7;
    let s=`<path d="M0 196 Q50 176 100 190 T200 186" fill="none" stroke="${T}" stroke-width="2.4" stroke-linecap="round"/>`;
    if(!objets.includes('etoile')) s+=place(OBJ.etoile.f(true),146,6,44,44,OBJ.etoile.vb);
    ronds.forEach(([x,y],i)=>{ s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${coul[i%3]}" fill-opacity=".14" stroke="${coul[i%3]}" stroke-width="1.8" stroke-dasharray="3.5 3"/>`; });
    s+= tout_petit ? dessin(a,40,52,124,134,true) : dessin(a,44,58,112,122,true);
    if(b) s+=dessin(b,4,140,54,52,true);
    return svg(200,200,s,'Dessin à colorier');
  }
  /* Mot à repasser : lettres en pointillés tracées au milieu du trait (lettres.js), point vert au départ
     de chaque trait, sur une ligne (capitales) ou deux (capitales puis minuscules). */
  function motARepasser(p, variante){
    const deux = variante==='grandes lettres puis petites', W=300, h=deux?72:96;
    const lignes = deux ? [[p.maj,false],[p.min,true]] : [[p.maj,false]];
    let s='', haut=0;
    lignes.forEach(([t,minuscules])=>{
      /* capitales : accents de -28 à la ligne de base 100 ; minuscules : hampes de 0 au jambage 130 */
      const dessus = minuscules ? 0 : 28, hauteur = minuscules ? 130 : 128, L = largeur(t, minuscules);
      const k = Math.min((h-16)/hauteur, (W-16)/L), base = haut + 8 + (dessus+100)*k;
      s += `<line x1="6" y1="${base.toFixed(1)}" x2="${W-6}" y2="${base.toFixed(1)}" stroke="var(--doux)" stroke-opacity=".45" stroke-width="1"/>`
        + tracerMot(t, (W-L*k)/2, base, k, minuscules, 'var(--doux)', 'var(--sapin)');
      haut += h; });
    return svg(W, haut+2, s, 'Mot à repasser');
  }
  function pageCreative(num, m){
    const acts = m.creative[id] ?? [], trouver = t => acts.find(a=>a.type===t);
    const coloriage = trouver('coloriage'), gommettes = trouver('gommettes'), repasse = trouver('repasseLettres');
    const tout_petit = profil.niveau === 'TPS';
    let n=0; const cons = [];
    if(coloriage) cons.push(consigne(++n,'colorie','Colorie le dessin.'));
    if(gommettes) cons.push(consigne(++n,'colle','Colle une gommette sur chaque rond.'));
    const zoneMot = repasse ? `<section class="zone" style="flex:${repasse.variante==='grandes lettres puis petites' ? 1.8 : 1.1}">${consigne(++n,'repasse','Repasse les lettres du mot.')}<div class="contenu">${motARepasser(repasse.params, repasse.variante)}</div></section>` : '';
    return feuilleP(num, `${entete(`Mission ${m.numero}, semaine ${m.semaine}`, m.titre)}
      <aside class="histoire">${picto('livre')}<div><h3>L'histoire du jour</h3><p>${m.histoire[id]}</p></div></aside>
      <div class="zones">
        <section class="zone" style="flex:3"><div class="consignes">${cons.join('')}</div><div class="contenu">${scene(coloriage?.params?.scene ?? m.mots, tout_petit)}</div></section>
        ${zoneMot}
      </div>`, reperer(m.semaine));
  }
  function pageFinale(num){
    const m = mission(0), a = cahier.composition[0].activites[0];
    return feuilleP(num, `${entete('Mission finale', m.titre)}
      <aside class="histoire">${picto('livre')}<div><h3>L'histoire du jour</h3><p>${m.histoire[id]}</p></div></aside>
      <div class="zones">${zone(1, a, a.graine ?? m.graine, false, 0)}</div>
      ${pourAdulte(m.parent[id])}`, '--repere:var(--or)');
  }
  function pageBravo(num){
    let s=`<path d="M0 26 Q100 50 200 26" fill="none" stroke="${T}" stroke-width="1.8"/>`;
    for(let i=0;i<9;i++){ const x=12+i*22, y=30+Math.sin(i/8*Math.PI)*12; s+=`<path d="M${x-7} ${y} L${x+7} ${y} L${x} ${y+14} Z" fill="var(--papier)" stroke="${T}" stroke-width="1.6" stroke-linejoin="round"/>`; }
    s+=`<path d="M0 232 Q60 214 110 226 T200 222" fill="none" stroke="${T}" stroke-width="2.4"/>`;
    s+=dessin('sapin',62,74,78,150,true)+dessin('etoile',86,52,30,30,true)+dessin('bonhommeDeNeige',4,140,56,80,true)+dessin('renne',146,132,52,64,true)
      +dessin('pereNoel',18,64,44,44,true)+dessin('cadeau',140,198,36,32,true)+dessin('cadeau',64,204,30,26,true)+dessin('flocon',150,64,24,24,true)+dessin('flocon',170,96,16,16,true);
    return feuilleP(num, `<div class="panneau" style="text-align:center"><span class="tag">Mission accomplie</span><h2>Bravo ${PRENOM} !</h2></div>
      <aside class="bravo">${filou(0)}<p>Grâce à toi, Filou a retrouvé tous ses amis au grand sapin. Joyeux Noël ! N'oublie pas de colorier ton étoile dorée.</p></aside>
      <div class="zones"><section class="zone">${consigne(1,'colorie','Colorie la fête de Noël de la forêt.')}<div class="contenu">${svg(200,240,s,'La fête à colorier')}</div></section></div>`, '--repere:var(--or)');
  }

  /* ---------- Activité bonus : marionnettes et carte de Noël ---------- */
  function decoupe(cx, cy, r){ /* trait de découpe en pointillés + ciseaux */
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${T}" stroke-width="1.4" stroke-dasharray="4 3"/>`
      + place(PICTOS.ciseaux, cx+r*0.62, cy-r*0.98, 12, 12, '0 0 48 48');
  }
  function marionnette(k, cx, cy, r){
    let s = decoupe(cx, cy, r);
    if(k==='filou') s += `<image href="${costume(6)}" x="${cx-r*0.72}" y="${cy-r*0.86}" width="${r*1.44}" height="${r*1.44}" preserveAspectRatio="xMidYMid meet" style="filter:var(--image-filtre)"/>`;
    else if(k==='libre') s += `<text x="${cx}" y="${cy+4}" text-anchor="middle" font-size="${r*0.22}" fill="var(--doux)" font-family="Andika, sans-serif">Dessine un ami</text>`;
    else s += dessin(k, cx-r*0.66, cy-r*0.8, r*1.32, r*1.2, true);
    const nom = k==='filou' ? 'FILOU' : k==='libre' ? '' : maj(k);
    if(nom) s += `<text x="${cx}" y="${cy+r*0.72}" text-anchor="middle" font-size="${Math.min(r*0.2, r*1.5/nom.length)}" font-weight="700" fill="${T}" font-family="Andika, sans-serif">${nom}</text>`;
    return s;
  }
  function planchePantins(liste, cols, r){
    const lignes=Math.ceil(liste.length/cols), pasX=200/cols, pasY=2*r+14; let s='';
    liste.forEach((k,i)=>{ s+=marionnette(k, pasX*(i%cols)+pasX/2, Math.floor(i/cols)*pasY+r+6, r); });
    return svg(200, lignes*pasY+4, s, 'Marionnettes à découper');
  }
  /* Carte de Noël à offrir : à découper sur le contour et à plier en deux. Le devant est en bas ;
     le dos, en haut, est imprimé à l'envers pour se lire une fois la carte pliée. L'intérieur reste blanc. */
  function carte(tout_petit){
    const W=200, H=130, coul=['var(--gommette-a)','var(--gommette-b)','var(--gommette-c)'];
    const rond=(x,y,r,i)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${coul[i%3]}" fill-opacity=".14" stroke="${coul[i%3]}" stroke-width="1.6" stroke-dasharray="3.5 3"/>`;
    /* dos : Filou et la signature de l'enfant */
    const dos = `<image href="${costume(6)}" x="70" y="10" width="60" height="62" preserveAspectRatio="xMidYMid meet" style="filter:var(--image-filtre)"/>
      <text x="100" y="90" text-anchor="middle" font-size="11" font-weight="700" fill="${T}" font-family="Andika, sans-serif">Une carte de ${PRENOM}</text>
      <text x="40" y="114" font-size="9" fill="var(--doux)" font-family="Andika, sans-serif">Pour :</text>
      <line x1="68" y1="115" x2="162" y2="115" stroke="var(--doux)" stroke-width="1"/>`;
    /* devant : Mathieu colorie et repasse « JOYEUX NOËL » ; Clara pose sa main et colle des gommettes */
    let devant;
    if(tout_petit){
      devant = `<rect x="8" y="7" width="106" height="116" rx="10" fill="none" stroke="var(--doux)" stroke-width="1.6" stroke-dasharray="5 4"/>
        <text x="61" y="117" text-anchor="middle" font-size="8" fill="var(--doux)" font-family="Andika, sans-serif">ma main</text>
        <text x="156" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="var(--rouge)" font-family="Grandstander, Andika, sans-serif">Joyeux</text>
        <text x="156" y="58" text-anchor="middle" font-size="16" font-weight="800" fill="var(--sapin)" font-family="Grandstander, Andika, sans-serif">Noël</text>`
        + [[132,84],[156,100],[180,84]].map(([x,y],i)=>rond(x,y,10,i)).join('');
    } else {
      const k=Math.min(26/128, 92/largeur('JOYEUX', false));
      devant = dessin('sapin',8,16,62,72,true)+dessin('cadeau',52,74,40,38,true)+dessin('etoile',28,4,22,22,true)
        + `<line x1="98" y1="${(12+128*k).toFixed(1)}" x2="194" y2="${(12+128*k).toFixed(1)}" stroke="var(--doux)" stroke-opacity=".45" stroke-width=".8"/>`
        + tracerMot('JOYEUX', 146-largeur('JOYEUX', false)*k/2, 12+128*k, k, false, 'var(--doux)', 'var(--sapin)', .55)
        + `<line x1="98" y1="${(66+128*k).toFixed(1)}" x2="194" y2="${(66+128*k).toFixed(1)}" stroke="var(--doux)" stroke-opacity=".45" stroke-width=".8"/>`
        + tracerMot('NOËL', 146-largeur('NOËL', false)*k/2, 66+128*k, k, false, 'var(--doux)', 'var(--sapin)', .55)
        + [[18,104],[96,112],[186,112]].map(([x,y],i)=>rond(x,y,6,i)).join('');
    }
    const s = `<g transform="rotate(180 ${W/2} ${H/2})">${dos}</g>
      <g transform="translate(0 ${H})">${devant}</g>
      <rect x="1.5" y="1.5" width="${W-3}" height="${2*H-3}" rx="6" fill="none" stroke="${T}" stroke-width="1.4" stroke-dasharray="4 3"/>
      <line x1="1.5" y1="${H}" x2="${W-1.5}" y2="${H}" stroke="var(--doux)" stroke-width="1" stroke-dasharray="1.5 3"/>
      <text x="${W-6}" y="${H-3}" text-anchor="end" font-size="6" fill="var(--doux)" font-family="Andika, sans-serif">pli</text>`
      + place(PICTOS.ciseaux, 6, 4, 11, 11, '0 0 48 48');
    return svg(W, 2*H, s, 'Carte de Noël à découper et plier');
  }
  function pageBonusIntro(num){
    const tout_petit = profil.niveau === 'TPS';
    return feuilleP(num, `<div class="panneau"><span class="tag">Activité bonus, à faire ensemble</span><h2>La fête de Noël en marionnettes</h2></div>
      <div class="recit"><p>Fabrique les amis de Filou, puis raconte ses aventures ! Et pour Noël, fais une carte à offrir à quelqu'un que tu aimes.</p></div>
      <div class="etapes">
        <div class="etape"><span class="n">1</span>${picto('colorie')}<span>Je colorie mes marionnettes.</span></div>
        <div class="etape"><span class="n">2</span>${picto('ciseaux')}<span>Je découpe sur les pointillés, avec un adulte.</span></div>
        <div class="etape"><span class="n">3</span>${picto('paille')}<span>Je colle chaque ami sur une paille.</span></div>
        <div class="etape"><span class="n">4</span>${picto('bouche')}<span>Je raconte l'histoire avec mes amis !</span></div>
      </div>
      <aside class="histoire">${picto('livre')}<div><h3>Idées de jeux</h3><p>Rejoue l'histoire de la mission du jour. Joue aux devinettes : « Il a des bois sur la tête, qui est-ce ? ». Fais parler chaque ami : « Bonjour, je suis le bonhomme de neige ! »</p></div></aside>
      <p class="parent"><b>Matériel :</b> papier épais (160 à 200 g) pour les patrons et la carte, crayons, ciseaux à bouts ronds, colle, pailles ou bâtonnets, gommettes.${tout_petit ? `<br><b>Pour ${PRENOM} :</b> l'enfant colorie ses grandes marionnettes et pose sa main sur la carte ; l'adulte découpe, colle et plie. Gardez les petites pièces hors de sa portée.` : ''}</p>`, '--repere:var(--or)');
  }
  function pageMarionnettes(num){
    const grand = profil.niveau === 'TPS';
    const liste = grand ? ['filou','bonhommeDeNeige','renne','pereNoel'] : ['filou','bonhommeDeNeige','renne','pereNoel','sapin','cadeau','etoile','libre'];
    return feuilleP(num, `<div class="entete"><div class="panneau"><span class="tag">Activité bonus</span><h2>${grand?'Les grandes marionnettes':'Les marionnettes'}</h2></div><div class="prenom">Pour<b>${PRENOM}</b></div></div>
      <div class="zones"><section class="zone">${consigne(1,'colorie', grand ? 'Colorie tes amis.' : 'Colorie, puis découpe sur les pointillés.')}<div class="contenu">${planchePantins(liste, 2, grand?44:31)}</div></section></div>`, '--repere:var(--or)');
  }
  function pageCarte(num){
    const tout_petit = profil.niveau === 'TPS';
    const cons = tout_petit
      ? consigne(1,'main','Pose ta main dans le cadre.')+consigne(2,'colle','Colle une gommette sur chaque rond.')
      : consigne(1,'colorie','Colorie le dessin.')+consigne(2,'repasse','Repasse « Joyeux Noël ».')+consigne(3,'colle','Colle une gommette sur chaque rond.');
    return feuilleP(num, `<div class="entete"><div class="panneau"><span class="tag">Activité bonus</span><h2>Ma carte de Noël</h2></div><div class="prenom">De<b>${PRENOM}</b></div></div>
      <div class="zones"><section class="zone"><div class="consignes">${cons}</div><div class="contenu">${carte(tout_petit)}</div></section></div>
      ${pourAdulte(`imprimez cette page sur du papier épais. Découpez la carte sur les pointillés et pliez-la sur la ligne « pli » : le dessin se retrouve devant. À l'intérieur, ${PRENOM} dessine et vous écrivez son message sous sa dictée.${tout_petit ? " Pour la main : peinture lavable au doigt, ou contour de la main au crayon." : ''}`)}`, '--repere:var(--or)');
  }

  /* ---------- Assemblage ---------- */
  const pages=[]; const add=(html,label,numerotee=true)=>pages.push({html,label,numerotee});
  let n=1;
  add(pageCouverture(n++),'Page de garde');
  add(pageOuverture(n++),'Ouverture'); add(pageEtoiles(n++),'Mes étoiles');
  [1,2].forEach(s=>{
    add(pageImagier(n++,s,0),`Imagier, semaine ${s}`); add(pageImagier(n++,s,1),`Imagier, semaine ${s} (suite)`);
    cahier.missions.map(mission).filter(m=>m.numero>0 && m.semaine===s).forEach(m=>{
      add(pageActivites(n++,m),`Mission ${m.numero} : ${m.titre}, activités`); add(pageCreative(n++,m),`Mission ${m.numero} : ${m.titre}, histoire et coloriage`); });
  });
  add(pageFinale(n++),'Mission finale'); add(pageBravo(n++),'Bravo');
  /* activité bonus, imprimée à part */
  add(pageBonusIntro('Bonus 1'),'Bonus : mode d’emploi',false); add(pageMarionnettes('Bonus 2'),`Bonus : marionnettes de ${PRENOM}`,false);
  add(pageCarte('Bonus 3'),'Bonus : carte de Noël à offrir',false);
  return pages;
}
