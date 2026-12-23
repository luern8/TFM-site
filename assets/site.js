// ═══ RÉGLAGES ═══
// true = page ouverte | false = « Indisponible »
const PAGES = [
  {file:'lore.html',        icon:'📖', title:'Lore officiel',   desc:'La Braise, W.I.C.K.E.D, le Labyrinthe, l’Outreterre.', open:true},
  {file:'reglement.html',   icon:'⚖️', title:'Règlement',       desc:'Discord, roleplay, contenu RP, créateurs.', open:true},
  {file:'guide.html',       icon:'⚙️', title:'Guide technique', desc:'Commandes, rôles, métiers, chat vocal.', open:true},
  {file:'candidature.html', icon:'🧩', title:'Candidature',     desc:'Tout pour rejoindre le Labyrinthe.', open:true},
];
// Colle ici le lien de ton salon ou de ton invitation Discord : le bouton « Ticket » apparaîtra.
const DISCORD_TICKET = '';

(function(){
  const here = location.pathname.split('/').pop() || 'index.html';
  const link = (href,label) => '<a href="'+href+'"'+(href===here?' aria-current="page"':'')+'>'+label+'</a>';
  const menu = document.createElement('details');
  menu.className = 'tfm-menu';
  menu.innerHTML = '<summary>☰ Menu</summary><nav>' + link('index.html','Accueil') +
    PAGES.filter(p=>p.open).map(p=>link(p.file,p.title)).join('') +
    (DISCORD_TICKET ? '<a href="'+DISCORD_TICKET+'" target="_blank" rel="noopener">🎫 Ouvrir un ticket</a>' : '') + '</nav>';
  document.body.appendChild(menu);
  const grid = document.getElementById('cards');
  if (grid) grid.innerHTML = PAGES.map(p => {
    const inner = '<span class="ico">'+p.icon+'</span><h2>'+p.title+'</h2><p>'+(p.open?p.desc:'Indisponible pour le moment')+'</p>';
    return p.open ? '<a class="card" href="'+p.file+'">'+inner+'</a>' : '<div class="card closed">'+inner+'</div>';
  }).join('');
})();

// Lecture facile sur l’accueil (même réglage que les autres pages)
(function(){
  const btn = document.querySelector('.dys'); if (!btn) return;
  const KEY = 'forgottenMazeDyslexicMode';
  try { document.body.classList.toggle('dys-on', localStorage.getItem(KEY) === '1'); } catch (e) {}
  btn.onclick = () => {
    const on = document.body.classList.toggle('dys-on');
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {}
  };
})();

// Ferme le menu avec Échap ou un clic à côté
addEventListener('click', e => { const m = document.querySelector('.tfm-menu'); if (m && !m.contains(e.target)) m.open = false; });
addEventListener('keydown', e => { const m = document.querySelector('.tfm-menu'); if (m && e.key === 'Escape') m.open = false; });
