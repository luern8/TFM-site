// ═══ RÉGLAGES ═══
const ENDPOINT = 'https://candidtfm.contactteamsmic.workers.dev';        // adresse de ton Worker Cloudflare (voir worker/worker.js)
const DISCORD_TICKET = '';  // lien du salon de tickets (facultatif)
const PAGES = [ // open:false = « Indisponible »
  { file: 'lore.html', title: 'Lore', desc: 'La Braise, W.I.C.K.E.D, le Labyrinthe, l’Outreterre.', open: true, d: 'M4 5h6a2 2 0 0 1 2 2v13a3 3 0 0 0-3-2H4zM20 5h-6a2 2 0 0 0-2 2v13a3 3 0 0 1 3-2h5z' },
  { file: 'reglement.html', title: 'Règlement', desc: 'Discord, roleplay, contenu RP, créateurs.', open: true, d: 'M12 3v18M5 21h14M5 6h14M5 6l-3 7h6zM19 6l-3 7h6z' },
  { file: 'guide.html', title: 'Guide technique', desc: 'Commandes, rôles, métiers, chat vocal.', open: true, d: 'M4 17l6-5-6-5M12 19h8' },
  { file: 'candidature.html', title: 'Candidature', desc: 'Tout pour rejoindre le Labyrinthe.', open: true, d: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7' },
];
(function () {
  const here = location.pathname.split('/').pop() || 'index.html';
  const a = (h, t) => '<a href="' + h + '"' + (h === here ? ' aria-current="page"' : '') + '>' + t + '</a>';
  // Barre isolée (Shadow DOM) : le style des pages ne peut pas la casser
  const host = document.createElement('div'); host.id = 'tfm-bar';
  host.attachShadow({ mode: 'open' }).innerHTML = '<style>nav{display:flex;gap:4px;height:56px;align-items:center;overflow-x:auto;padding:0 14px;background:#080a12;border-bottom:1px solid #2c3354;font:600 14px Cinzel,Georgia,serif;white-space:nowrap}a{color:#aab0d2;text-decoration:none;padding:7px 12px;border-bottom:2px solid transparent}a:hover{color:#fff}a[aria-current]{color:#e8a84a;border-color:#e8a84a}a:first-child{margin-right:auto;color:#eceef8}</style><nav aria-label="Menu du site">'
    + a('index.html', 'The Forgotten Maze') + PAGES.filter(p => p.open).map(p => a(p.file, p.title)).join('')
    + (DISCORD_TICKET ? '<a href="' + DISCORD_TICKET + '" target="_blank" rel="noopener">Ticket</a>' : '') + '</nav>';
  document.body.prepend(host);
  const grid = document.getElementById('cards');
  if (grid) grid.innerHTML = PAGES.map(p => {
    const inner = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + p.d + '"/></svg><div><h2>' + p.title + '</h2><p>' + (p.open ? p.desc : 'Indisponible pour le moment') + '</p></div>';
    return p.open ? '<a class="card" href="' + p.file + '">' + inner + '</a>' : '<div class="card closed">' + inner + '</div>';
  }).join('');
  if (ENDPOINT) document.querySelectorAll('a[href*="forms.gle"]').forEach(l => { l.href = 'postuler.html'; l.removeAttribute('target'); });
  const KEY = 'forgottenMazeDyslexicMode', btn = document.querySelector('.dys');
  if (btn) {
    try { document.body.classList.toggle('dys-on', localStorage.getItem(KEY) === '1'); } catch (e) { }
    btn.onclick = () => { const on = document.body.classList.toggle('dys-on'); try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) { } };
  }
})();
