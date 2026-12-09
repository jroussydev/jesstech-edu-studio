/* Générateurs d'activités du prototype de Noël, repris du prototype d'Halloween (GEN et CONSIGNES).
   Clé = id du jeu dans donnees/catalogue-jeux.json. Chaque générateur reçoit l'activité du cahier
   ({ variante, params }), un tirage à graine, la largeur (demi) et le contexte de la mission,
   et renvoie sa consigne (pictogramme + phrase) et son dessin. */
import { OBJ, T, place, dessin, bonhommeDeNeige, cadeau, renne } from './dessins.js';

export function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function melange(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export const svg = (W,H,c,label) => `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${label}">${c}</svg>`;
const boite = (x,y,w,h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="var(--encadre)" stroke="var(--bois-fonce)" stroke-width="1.6"/>`;
const point = (x,y) => `<circle cx="${x}" cy="${y}" r="4" fill="var(--bois-fonce)"/>`;
const GOMMETTES = ['var(--gommette-a)','var(--gommette-b)','var(--gommette-c)'];
const rond = (x,y,rg,i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rg}" fill="${GOMMETTES[i%3]}" fill-opacity=".16" stroke="${GOMMETTES[i%3]}" stroke-width="2" stroke-dasharray="4 3"/>`;
/* Chemin à suivre au doigt : une large route claire, des pointillés au milieu, un point de départ. */
const route = (d, large) => { const depart=d.match(/^M(\S+) (\S+)/);
  return `<path d="${d}" fill="none" stroke="var(--chemin)" stroke-width="${large}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="var(--bois-fonce)" stroke-width="2.6" stroke-dasharray="7 7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${depart[1]}" cy="${depart[2]}" r="6" fill="var(--sapin)" stroke="${T}" stroke-width="2"/>`; };
const texte = (x,y,t,taille,ancre='middle') => `<text x="${x}" y="${y}" text-anchor="${ancre}" font-size="${taille}" font-weight="700" fill="${T}" font-family="Andika, sans-serif">${t}</text>`;

export const maj = k => OBJ[k].min.toUpperCase();
const jusqua = k => OBJ[k].art==='le' ? 'au '+OBJ[k].min : OBJ[k].art==='la' ? 'à la '+OBJ[k].min : "à l'"+OBJ[k].min;
const tousLes = k => (OBJ[k].fem ? 'toutes les ' : 'tous les ') + OBJ[k].pl;
const leX = k => OBJ[k].art==="l'" ? "l'"+OBJ[k].min : OBJ[k].art+' '+OBJ[k].min;

/* Labyrinthe en grille (algorithme du prototype, inchangé) : renvoie le tracé des murs. */
function murs(C_, R_, r, entree, sortie, k, ox, oy){
  const cel=[...Array(C_*R_)].map(()=>({n:1,e:1,s:1,w:1,v:0})), opp={n:'s',s:'n',e:'w',w:'e'}, pile=[0]; cel[0].v=1;
  while(pile.length){ const i=pile[pile.length-1],x=i%C_,y=Math.floor(i/C_),v=[];
    if(y>0&&!cel[i-C_].v)v.push(['n',i-C_]); if(x<C_-1&&!cel[i+1].v)v.push(['e',i+1]); if(y<R_-1&&!cel[i+C_].v)v.push(['s',i+C_]); if(x>0&&!cel[i-1].v)v.push(['w',i-1]);
    if(!v.length){pile.pop();continue} const [d,j]=v[Math.floor(r()*v.length)]; cel[i][d]=0; cel[j][opp[d]]=0; cel[j].v=1; pile.push(j); }
  cel[0][entree]=0; cel[C_*R_-1][sortie]=0;
  let p='';
  for(let y=0;y<R_;y++)for(let x=0;x<C_;x++){const c=cel[y*C_+x],X=ox+x*k,Y=oy+y*k; if(c.n)p+=`M${X} ${Y}h${k}`; if(c.w)p+=`M${X} ${Y}v${k}`; if(y===R_-1&&c.s)p+=`M${X} ${Y+k}h${k}`; if(x===C_-1&&c.e)p+=`M${X+k} ${Y}v${k}`;}
  return p;
}

/* Guirlande et amis en bas du grand labyrinthe final. */
function amis(x,y,w,liste){
  let s=`<path d="M${x} ${y} Q${x+w/2} ${y+12} ${x+w} ${y}" fill="none" stroke="var(--bois-fonce)" stroke-width="1.6"/>`;
  for(let i=0;i<7;i++){ const fx=x+8+i*(w-16)/6, fy=y+4+Math.sin(i/6*Math.PI)*6; s+=`<path d="M${fx-4} ${fy} L${fx+4} ${fy} L${fx} ${fy+8} Z" fill="${['var(--rouge)','var(--or)','var(--sapin)'][i%3]}"/>`; }
  const n=liste.length; liste.forEach((k,i)=>{ s+=dessin(k, x+4+i*(w-8)/n, y+18, w/(n+0.4), w/(n+0.4)); });
  return s;
}

/* Dessins qui ont des options pour « trouve le même » : le modèle, puis une différence à la fois. */
const MODELES = {
  bonhommeDeNeige: { f: bonhommeDeNeige, diffs: [{ echarpe:false }, { boutons:2 }, { nez:'rond' }, { bras:false }] },
  cadeau:          { f: cadeau, diffs: [{ noeud:false }, { motif:'rayures' }, { motif:'pois' }, { etiquette:true }] },
  renne:           { f: renne, diffs: [{ bois:false }, { nez:'noir' }, { collier:false }] },
};

export const GEN = {
  trouveLeMeme(a, r, demi){
    const k=a.params.objet;
    const cadre=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="none" stroke="var(--doux)" stroke-width="2" stroke-dasharray="6 5"/><text x="${x+w/2}" y="${y+h-6}" text-anchor="middle" font-size="12" fill="var(--doux)" font-family="Andika, sans-serif">modèle</text>`;
    let s;
    if(a.variante==='1 parmi 2 (TPS)'){ /* le modèle, puis lui et un autre dessin du thème, en grand */
      const choix=melange([k, a.params.autre], r);
      s=cadre(70,2,100,104)+dessin(k,80,6,80,80)+`<line x1="10" y1="116" x2="230" y2="116" stroke="var(--bois-fonce)" stroke-width="2.4" stroke-linecap="round"/>`;
      choix.forEach((c,i)=>{ s+=dessin(c,14+i*116,128,96,96); });
      return { picto:'doigt', texte:'Montre le dessin pareil au modèle.', svg:svg(240,230,s,'Montre le même') };
    }
    const { f, diffs }=MODELES[k], vb=OBJ[k].vb;
    const choix=melange([{}, ...melange(diffs,r).slice(0,3)], r);
    if(demi){ /* modèle en haut, 4 dessins en carré dessous */
      s=cadre(65,2,100,118)+place(f({}),75,6,80,92,vb)+`<line x1="10" y1="130" x2="220" y2="130" stroke="var(--bois-fonce)" stroke-width="2.4" stroke-linecap="round"/>`;
      choix.forEach((o,i)=>{ s+=place(f(o),20+(i%2)*104,140+Math.floor(i/2)*104,90,96,vb); });
      return { picto:'entoure', texte:`Entoure ${OBJ[k].art==="l'"?"l'":OBJ[k].art+' '}${OBJ[k].min} pareil au modèle.`, svg:svg(230,350,s,'Trouve le même') };
    }
    const w=90,h=99,pas=106,x0=144,W=x0+4*pas,H=128;
    s=cadre(3,4,112,H-8)+place(f({}),14,8,w,h,vb)+`<line x1="128" y1="10" x2="128" y2="${H-10}" stroke="var(--bois-fonce)" stroke-width="2.4" stroke-linecap="round"/>`;
    choix.forEach((o,i)=>{ s+=place(f(o),x0+i*pas,14,w,h,vb); });
    return { picto:'entoure', texte:`Entoure ${OBJ[k].art==="l'"?"l'":OBJ[k].art+' '}${OBJ[k].min} pareil au modèle.`, svg:svg(W,H,s,'Trouve le même') };
  },
  compter(a, r, demi){
    const k=a.params.objet;
    const n=4+Math.floor(r()*4), cases=melange([...Array(10).keys()],r).slice(0,n), choix=melange([n,n+1,n-2],r);
    const chiffre=(x,y,v)=>boite(x,y,44,32)+texte(x+22,y+24,v,23);
    let s=''; cases.forEach(c=>{ s+=dessin(k, 2+(c%5)*39+(r()*6-3), 4+Math.floor(c/5)*53+(r()*6-3), 38, 42); });
    const consigne = { picto:'compte', texte:`Entoure le nombre de ${OBJ[k].pl}.` };
    if(demi){ s+=`<line x1="10" y1="118" x2="190" y2="118" stroke="var(--bois-fonce)" stroke-width="2.4" stroke-linecap="round"/>`; choix.forEach((v,i)=>{ s+=chiffre(22+i*56,130,v); }); return { ...consigne, svg:svg(200,168,s,'Compte') }; }
    s+=`<line x1="204" y1="8" x2="204" y2="102" stroke="var(--bois-fonce)" stroke-width="2.4" stroke-linecap="round"/>`; choix.forEach((v,i)=>{ s+=chiffre(220,4+i*35,v); });
    return { ...consigne, svg:svg(272,110,s,'Compte') };
  },
  labyrinthe(a, r, demi, ctx){
    const k=a.params.arrivee;
    if(a.variante==='grand labyrinthe final'){
      const C_=8,R_=9,t=22,ox=10,oy=44, W=ox*2+C_*t, Hm=oy+R_*t;
      const s=`<path d="${murs(C_,R_,r,'n','s',t,ox,oy)}" fill="none" stroke="var(--bois-fonce)" stroke-width="3.6" stroke-linecap="round"/><image href="${ctx.filou}" x="${ox-4}" y="2" width="40" height="40" style="filter:var(--image-filtre)"/>`+amis(ox,Hm+6,C_*t,[...(a.params.amis??[]),k]);
      return { picto:'chemin', texte:`Trace le chemin de Filou jusqu'${jusqua(k)}.`, svg:svg(W,Hm+62,s,'Grand labyrinthe') };
    }
    const C_=demi?5:7, R_=demi?6:4, t=22,ox=38,oy=6, W=ox*2+C_*t, H=oy*2+R_*t;
    let s=`<path d="${murs(C_,R_,r,'w','e',t,ox,oy)}" fill="none" stroke="var(--bois-fonce)" stroke-width="3.4" stroke-linecap="round"/>`;
    s+=`<image href="${ctx.filou}" x="0" y="${oy+t/2-20}" width="36" height="40" preserveAspectRatio="xMidYMid meet" style="filter:var(--image-filtre)"/>`;
    s+=dessin(k, ox+C_*t+2, oy+(R_-1)*t+t/2-18, 34, 34);
    return { picto:'chemin', texte:`Trace le chemin de Filou jusqu'${jusqua(k)}.`, svg:svg(W,H,s,'Labyrinthe') };
  },
  ombres(a, r, demi, ctx){
    const objets=a.params.objets, n=objets.length, bas=melange(objets,r); let s='';
    /* TPS : l'enfant montre du doigt (noel.md §6) ; à partir de la PS, il relie au crayon */
    const consigne = ctx.niveau==='TPS' ? { picto:'doigt', texte:"Montre l'ombre de chaque image." } : { picto:'relie', texte:'Relie chaque image à son ombre.' };
    if(demi){
      objets.forEach((k,i)=>{ s+=dessin(k,4,4+i*60,52,52)+point(66,30+i*60); });
      bas.forEach((k,i)=>{ s+=point(104,30+i*60)+`<g filter="url(#silhouette)">${dessin(k,114,4+i*60,52,52)}</g>`; });
      return { ...consigne, svg:svg(170,n*60+4,s,'Ombres') };
    }
    objets.forEach((k,i)=>{ s+=dessin(k,8+i*72,2,56,56)+point(36+i*72,66); });
    bas.forEach((k,i)=>{ s+=point(36+i*72,86)+`<g filter="url(#silhouette)">${dessin(k,8+i*72,94,56,56)}</g>`; });
    return { ...consigne, svg:svg(n*72,150,s,'Ombres') };
  },
  chercheTrouve(a, r, demi){
    const { cible, autres }=a.params;
    const cols=demi?4:7, rows=demi?4:3, n=demi?3+Math.floor(r()*2):4+Math.floor(r()*2), tot=cols*rows;
    const cibles=new Set(melange([...Array(tot).keys()],r).slice(0,n)); let s='';
    for(let i=0;i<tot;i++){ const k=cibles.has(i)?cible:autres[Math.floor(r()*autres.length)];
      const x=(i%cols)*44+4+(r()*6-3), y=Math.floor(i/cols)*44+4+(r()*6-3), ang=(r()*30-15).toFixed(0);
      s+=`<g transform="rotate(${ang} ${x+18} ${y+18})">${dessin(k,x,y,36,36)}</g>`; }
    return { picto:'entoure', texte:`Entoure ${tousLes(cible)}.`, svg:svg(cols*44+4, rows*44+4, s, 'Cherche et trouve') };
  },
  intrus(a, r, demi){
    const p=a.params, categorie=a.variante.startsWith('catégorie');
    const items=melange(categorie ? [...p.objets, p.intrus] : [p.objet,p.objet,p.objet,p.intrus], r); let s='';
    const consigne = { picto:'entoure', texte: categorie ? "Entoure l'intrus : celui qui n'est pas de la même famille." : "Entoure l'intrus : celui qui n'est pas pareil." };
    if(demi){ items.forEach((k,i)=>{ s+=dessin(k,6+(i%2)*80,6+Math.floor(i/2)*80,68,68); }); return { ...consigne, svg:svg(166,166,s,'Intrus') }; }
    items.forEach((k,i)=>{ s+=dessin(k,8+i*78,6,64,64); }); return { ...consigne, svg:svg(316,76,s,'Intrus') };
  },
  suite(a, r, demi, ctx){
    const motif={ AB:'ab', AAB:'aab', ABB:'abb', ABC:'abc' }[a.variante] ?? 'ab';
    const p=a.params, cle=c=>p[c];
    const L=motif.length===2?4:5, seq=[...Array(L)].map((_,i)=>cle(motif[i%motif.length]));
    /* 3 réponses : les dessins du motif (dont la bonne), complétés par un autre mot du thème */
    const distincts=[...new Set([...motif].map(cle))], autres=melange(ctx.mots.filter(m=>!distincts.includes(m)),r);
    const reponses=melange([...distincts, ...autres].slice(0,3), r);
    /* demi-largeur : la suite passe sur deux lignes de 3 cases, pour garder des dessins assez grands */
    const pas=52, cols=demi?3:L+1, lignes=Math.ceil((L+1)/cols), W=Math.max(12+cols*pas, 210), x0=(W-cols*pas)/2+4;
    const caseXY=i=>[x0+(i%cols)*pas, 6+Math.floor(i/cols)*pas];
    let s='';
    seq.forEach((k,i)=>{ const [x,y]=caseXY(i); s+=dessin(k,x,y,44,44); });
    const [qx,qy]=caseXY(L);
    s+=`<rect x="${qx}" y="${qy}" width="44" height="44" rx="8" fill="none" stroke="var(--rouge)" stroke-width="2.4" stroke-dasharray="5 4"/><text x="${qx+22}" y="${qy+31}" text-anchor="middle" font-size="24" font-weight="700" fill="var(--rouge)" font-family="Andika, sans-serif">?</text>`;
    const yl=6+lignes*pas+4;
    s+=`<line x1="14" y1="${yl}" x2="${W-14}" y2="${yl}" stroke="var(--bois-fonce)" stroke-width="2" stroke-linecap="round"/>`;
    reponses.forEach((k,i)=>{ const x=W/2-96+i*66; s+=boite(x,yl+10,54,54)+dessin(k,x+5,yl+14,44,44); });
    return { picto:'entoure', texte:'Entoure ce qui vient après.', svg:svg(W,yl+70,s,'Suite logique') };
  },
  motImage(a, r, demi){
    const objets=a.params.objets, n=objets.length, script=a.variante==='mots en script';
    const mot=k=>script?OBJ[k].min:maj(k), mots=melange(objets,r); let s='';
    /* Mot long (« BONHOMME DE NEIGE ») : sur deux lignes */
    const ecrire=(x,y,k,taille,ancre)=>{ const m=mot(k), i=m.indexOf(' ');
      if(m.length<=10||i<0) return texte(x,y,m,taille,ancre);
      const coupe=m.lastIndexOf(' ', Math.ceil(m.length/2)+2)>0?m.lastIndexOf(' ', Math.ceil(m.length/2)+2):i;
      return texte(x,y-taille*0.55,m.slice(0,coupe),taille*0.85,ancre)+texte(x,y+taille*0.45,m.slice(coupe+1),taille*0.85,ancre); };
    if(!demi){
      objets.forEach((k,i)=>{ s+=dessin(k,10+i*80,2,60,56)+point(40+i*80,66); });
      mots.forEach((k,i)=>{ s+=point(40+i*80,88)+ecrire(40+i*80,110,k,13); });
      return { picto:'relie', texte:'Relie chaque image à son mot.', svg:svg(n*80,122,s,'Associer') };
    }
    objets.forEach((k,i)=>{ s+=dessin(k,6,6+i*60,50,50)+point(70,31+i*60); });
    mots.forEach((k,i)=>{ s+=point(118,31+i*60)+ecrire(130,37+i*60,k,16,'start'); });
    return { picto:'relie', texte:'Relie chaque image à son mot.', svg:svg(260,n*60+2,s,'Associer') };
  },

  /* ---------- Jeux de la TPS (prototype de Clara) ---------- */
  montreObjet(a, r, demi){
    const { cible, autres }=a.params, n=a.variante==='parmi 2' ? 2 : 4;
    const items=melange([cible, ...autres.slice(0,n-1)], r); let s='', W, H;
    if(n===2){ /* deux grands dessins côte à côte */
      items.forEach((k,i)=>{ s+=dessin(k,6+i*100,6,90,90); }); W=206; H=102;
    } else if(demi){ /* 4 dessins en carré */
      items.forEach((k,i)=>{ s+=dessin(k,6+(i%2)*84,6+Math.floor(i/2)*84,72,72); }); W=174; H=174;
    } else {
      items.forEach((k,i)=>{ s+=dessin(k,8+i*84,6,72,72); }); W=344; H=84;
    }
    return { picto:'doigt', texte:`Montre ${leX(cible)}.`, svg:svg(W,H,s,'Montre') };
  },
  gommettes(a, r, demi, ctx){
    const k=a.params.objet;
    if(a.variante==='remplir une forme'){ /* la boule en grand : un rond au centre et six autour, assez grands pour la TPS */
      const taille=180, x0=82, cx=x0+taille/2, cy=(58+2)*taille/100, rg=15, d=2.25*rg; let s=dessin(k,x0,0,taille,taille,true)+rond(cx,cy,rg,0);
      for(let i=0;i<6;i++){ const ang=i*Math.PI/3; s+=rond(cx+Math.cos(ang)*d, cy+Math.sin(ang)*d, rg, i+1); }
      return { picto:'colle', texte:`Colle des gommettes pour remplir ${leX(k)}.`, svg:svg(344,taille+4,s,'Gommettes') };
    }
    if(a.variante==='ligne de ronds à suivre'){ /* de Filou jusqu'à l'objet, une gommette par rond */
      let s=`<image href="${ctx.filou}" x="0" y="30" width="56" height="62" preserveAspectRatio="xMidYMid meet" style="filter:var(--image-filtre)"/>`;
      for(let i=0;i<6;i++){ s+=rond(80+i*38, 62-Math.sin(i/5*Math.PI*2)*22, 14, i); }
      s+=dessin(k,292,32,56,56);
      return { picto:'colle', texte:`Colle les gommettes sur les ronds jusqu'${jusqua(k)}.`, svg:svg(350,120,s,'Gommettes') };
    }
    /* quantité imposée : un rond sur chaque objet */
    const n=a.params.n ?? 3; let s='';
    for(let i=0;i<n;i++){ const x=8+i*92; s+=dessin(k,x,6,76,76,true)+rond(x+38,46,13,i); }
    return { picto:'colle', texte:`Colle une gommette sur chaque ${OBJ[k].min}.`, svg:svg(n*92+4,88,s,'Gommettes') };
  },
  cheminDoigt(a, r, demi, ctx){
    const k=a.params.arrivee, texteConsigne=`Suis le chemin avec ton doigt jusqu'${jusqua(k)}.`;
    if(a.variante==='avec obstacles'){ /* grand chemin en lacets, un arrêt à chaque ami, le sapin à l'arrivée */
      const d='M40 40 H160 Q190 40 190 70 Q190 100 160 100 H50 Q20 100 20 130 Q20 160 50 160 H160 Q190 160 190 190 Q190 220 160 220 H80';
      let s=route(d,28)+`<image href="${ctx.filou}" x="0" y="2" width="40" height="44" preserveAspectRatio="xMidYMid meet" style="filter:var(--image-filtre)"/>`;
      const arrets=[[110,40],[105,100],[110,160]];
      (a.params.amis ?? []).slice(0,3).forEach((ami,i)=>{ const [x,y]=arrets[i];
        s+=`<circle cx="${x}" cy="${y}" r="7" fill="var(--or)" stroke="${T}" stroke-width="1.6"/>`+dessin(ami, x-15, y+16, 30, 30); });
      s+=dessin(k,8,190,56,60);
      return { picto:'doigt', texte:texteConsigne, svg:svg(210,252,s,'Grand chemin') };
    }
    const d={ vague:'M62 78 C110 10 150 118 196 58 S238 36 246 52',
      zigzag:'M62 84 L102 34 L142 86 L182 34 L222 84 L246 56',
      'créneaux':'M62 90 V34 H118 V90 H174 V34 H230 V60 H246' }[a.variante] ?? 'M62 60 H246';
    let s=route(d,30)+`<image href="${ctx.filou}" x="0" y="${a.variante==='vague'?38:50}" width="56" height="62" preserveAspectRatio="xMidYMid meet" style="filter:var(--image-filtre)"/>`;
    s+=dessin(k,244,24,54,54);
    return { picto:'doigt', texte:texteConsigne, svg:svg(300,122,s,'Chemin') };
  },
  pointilles(a, r, demi, ctx){
    /* une ligne par objet, de Filou jusqu'à l'objet ; 4 bosses de 44 entre x=60 et x=236 */
    const forme={ 'traits horizontaux':'H236', vagues:'q22 -16 44 0 t44 0 t44 0 t44 0', ponts:'a22 20 0 0 1 44 0 a22 20 0 0 1 44 0 a22 20 0 0 1 44 0 a22 20 0 0 1 44 0' }[a.variante] ?? 'H236';
    let s='';
    a.params.cibles.forEach((k,i)=>{ const y=4+i*52, ly=y+30;
      s+=`<image href="${ctx.filou}" x="4" y="${y}" width="40" height="46" preserveAspectRatio="xMidYMid meet" style="filter:var(--image-filtre)"/>`;
      s+=`<path d="M60 ${ly} ${forme}" fill="none" stroke="var(--bois-fonce)" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/><circle cx="60" cy="${ly}" r="4.5" fill="var(--sapin)"/>`;
      s+=dessin(k,248,y+6,44,44); });
    return { picto:'chemin', texte:'Suis les pointillés avec ton crayon.', svg:svg(300, a.params.cibles.length*52+4, s, 'Pointillés à suivre') };
  },
};
