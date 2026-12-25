// ═══ RÉGLAGES ═══
const ENDPOINT = 'https://candidtfm.contactteamsmic.workers.dev';        // adresse de ton Worker Cloudflare (voir worker/worker.js)
const DISCORD_INVITE = 'https://discord.gg/BK7BHHWX8S';  // lien d’invitation https://discord.gg/… : le bouton apparaît quand il est rempli
const PAGES = [ // open:false = « Indisponible »
  { file: 'lore.html', title: 'Lore', desc: 'La Braise, W.I.C.K.E.D, le Labyrinthe, l’Outreterre.', open: true, d: 'M4 5h6a2 2 0 0 1 2 2v13a3 3 0 0 0-3-2H4zM20 5h-6a2 2 0 0 0-2 2v13a3 3 0 0 1 3-2h5z' },
  { file: 'reglement.html', title: 'Règlement', desc: 'Discord, roleplay, contenu RP, créateurs.', open: true, d: 'M12 3v18M5 21h14M5 6h14M5 6l-3 7h6zM19 6l-3 7h6z' },
  { file: 'guide.html', title: 'Guide technique', desc: 'Commandes, rôles, métiers, chat vocal.', open: true, d: 'M4 17l6-5-6-5M12 19h8' },
  { file: 'candidature.html', title: 'Candidature', desc: 'Tout pour rejoindre le Labyrinthe.', open: true, d: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7' },
];
(function () {
  let here = location.pathname.split('/').pop() || 'index.html';
  if (here === 'medecin.html') here = 'guide.html';
  if (here === 'chronologie.html' || here === 'glossaire.html') here = 'lore.html';
  const a = (h, t) => '<a href="' + h + '"' + (h === here ? ' aria-current="page"' : '') + '>' + t + '</a>';
  // Barre isolée (Shadow DOM) : le style des pages ne peut pas la casser
  const host = document.createElement('div'); host.id = 'tfm-bar';
  host.attachShadow({ mode: 'open' }).innerHTML = '<style>nav{display:flex;gap:4px;height:56px;align-items:center;overflow-x:auto;padding:0 14px;background:#080a12;border-bottom:1px solid #2c3354;font:600 14px Cinzel,Georgia,serif;white-space:nowrap}a{color:#aab0d2;text-decoration:none;padding:7px 12px;border-bottom:2px solid transparent}a:hover{color:#fff}a[aria-current]{color:#e8a84a;border-color:#e8a84a}a:first-child{margin-right:auto;color:#eceef8}</style><nav aria-label="Menu du site">'
    + a('index.html', 'The Forgotten Maze') + PAGES.filter(p => p.open).map(p => a(p.file, p.title)).join('')
    + a('ticket.html', 'Ticket')
    + '</nav>';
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

// ═══ FOND : labyrinthe circulaire, brume et braises ═══
(function () {
  const c = document.createElement('canvas'); c.id = 'tfm-fond'; c.setAttribute('aria-hidden', 'true');
  document.body.prepend(c);
  const x = c.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W, H;
  // générateur fixe : le labyrinthe est le même sur chaque page
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const rings = Array.from({ length: 9 }, (_, i) => {
    const n = 3 + i, step = Math.PI * 2 / n;
    return { r: 120 + i * 68,
      arcs: Array.from({ length: n }, (_, k) => [k * step + rnd() * .2, step * (.55 + rnd() * .3)]),
      spokes: Array.from({ length: n }, () => rnd() * Math.PI * 2) };
  });
  const embers = Array.from({ length: 65 }, () => ({ x: rnd(), y: rnd(), r: rnd() * 1.7 + .5, v: rnd() * .00005 + .00002 }));
  function draw(t) {
    x.clearRect(0, 0, W, H);
    rings.forEach((g, i) => {
      x.save(); x.translate(W / 2, H * .42); x.rotate(t * .000012 * (i % 2 ? -1 : 1));
      x.lineWidth = 6; x.lineCap = 'round'; x.strokeStyle = 'rgba(148,174,212,' + (.15 - i * .01) + ')';
      g.arcs.forEach(([a, l]) => { x.beginPath(); x.arc(0, 0, g.r, a, a + l); x.stroke(); });
      g.spokes.forEach(a => { x.beginPath(); x.moveTo(Math.cos(a) * g.r, Math.sin(a) * g.r); x.lineTo(Math.cos(a) * (g.r + 68), Math.sin(a) * (g.r + 68)); x.stroke(); });
      x.restore();
    });
    [.2, .75].forEach((p, i) => {
      const fx = W * p + Math.sin(t / 9000 + i * 3) * W * .12, fog = x.createRadialGradient(fx, H, 0, fx, H, W * .4);
      fog.addColorStop(0, 'rgba(148,174,212,.13)'); fog.addColorStop(1, 'rgba(148,174,212,0)');
      x.fillStyle = fog; x.fillRect(0, 0, W, H);
    });
    embers.forEach(p => {
      const y = (((p.y - t * p.v) % 1) + 1) % 1;
      x.beginPath(); x.arc(p.x * W + Math.sin(t / 1400 + p.y * 9) * 14, y * H, p.r, 0, 7);
      x.fillStyle = 'rgba(240,150,60,' + (.1 + y * .6) + ')'; x.fill();
    });
    if (!calm) requestAnimationFrame(draw);
  }
  const size = () => { W = c.width = innerWidth; H = c.height = innerHeight; if (calm) draw(0); };
  addEventListener('resize', size); size(); if (!calm) requestAnimationFrame(draw);
})();

// ═══ Bouton « Rejoindre le Discord » + note du formulaire ═══
(function () {
  if (ENDPOINT) document.querySelectorAll('.cta-note').forEach(n => { n.textContent = 'Formulaire sur le site — Réponse sous 48–72h'; });
  if (!DISCORD_INVITE) return;
  const make = css => {
    const l = document.createElement('a');
    l.href = DISCORD_INVITE; l.target = '_blank'; l.rel = 'noopener'; l.textContent = 'Rejoindre le Discord';
    l.style.cssText = 'background:#5865f2;color:#fff;text-decoration:none;border-radius:6px;font:600 14px Cinzel,Georgia,serif;white-space:nowrap;' + css;
    return l;
  };
  document.getElementById('tfm-bar').shadowRoot.querySelector('nav').appendChild(make('padding:8px 14px;margin-left:8px;border:0'));
  const cards = document.getElementById('cards');
  if (cards) cards.after(make('display:inline-block;padding:14px 28px;margin-top:24px'));
})();

// ═══ Brouillon du formulaire de candidature (gardé dans ce navigateur) ═══
(function () {
  const f = document.getElementById('f'), KEY = 'tfmBrouillon';
  if (!f) return;
  try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); for (const n in d) { const el = f.elements[n]; if (el && el.type !== 'checkbox' && n !== 'site') el.value = d[n]; } } catch (e) {}
  f.addEventListener('input', () => { try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(new FormData(f)))); } catch (e) {} });
  f.addEventListener('reset', () => { try { localStorage.removeItem(KEY); } catch (e) {} });
})();

// ═══ Bouton « haut de page » ═══
(function () {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = '↑'; b.setAttribute('aria-label', 'Revenir en haut');
  b.style.cssText = 'position:fixed;right:18px;bottom:96px;width:42px;height:42px;border-radius:50%;background:#0d1020;color:#e8a84a;border:1px solid #c97c30;font-size:20px;cursor:pointer;z-index:1500;display:none';
  document.body.appendChild(b);
  b.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
  addEventListener('scroll', () => { b.style.display = scrollY > 600 ? 'block' : 'none'; }, { passive: true });
})();
