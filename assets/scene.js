// Labyrinthe circulaire qui tourne lentement + braises
(function(){
  const c = document.getElementById('scene'), x = c.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W, H;
  const size = () => { W = c.width = innerWidth; H = c.height = innerHeight; if (calm) draw(0); };
  // chaque anneau : rayon + murs (début, longueur) + cloisons
  const rings = Array.from({length:8}, (_, i) => {
    const n = 3 + i, step = Math.PI * 2 / n;
    return { r: 130 + i * 62, dir: i % 2 ? -1 : 1,
      arcs: Array.from({length:n}, (_, k) => [k * step + Math.random() * .2, step * (.5 + Math.random() * .3)]),
      spokes: Array.from({length:n}, () => Math.random() * Math.PI * 2) };
  });
  const embers = Array.from({length:70}, () => ({x:Math.random(), y:Math.random(), r:Math.random()*1.8+.4, v:Math.random()*.00006+.00002}));
  function draw(t){
    x.clearRect(0, 0, W, H);
    const cx = W / 2, cy = 260 - scrollY * .25;
    rings.forEach((g, i) => {
      x.save(); x.translate(cx, cy); x.rotate(t * .000018 * g.dir * (1 + i % 3 * .4));
      x.lineWidth = 9; x.strokeStyle = 'rgba(148,174,212,' + (.2 - i * .018) + ')';
      g.arcs.forEach(([a, l]) => { x.beginPath(); x.arc(0, 0, g.r, a, a + l); x.stroke(); });
      g.spokes.forEach(a => { x.beginPath(); x.moveTo(Math.cos(a)*g.r, Math.sin(a)*g.r); x.lineTo(Math.cos(a)*(g.r+62), Math.sin(a)*(g.r+62)); x.stroke(); });
      x.restore();
    });
    embers.forEach(p => {
      const y = (((p.y - t * p.v) % 1) + 1) % 1;
      x.beginPath(); x.arc(p.x * W + Math.sin(t / 1400 + p.y * 9) * 14, y * H, p.r, 0, 7);
      x.fillStyle = 'rgba(240,150,60,' + (.15 + y * .6) + ')'; x.fill();
    });
    if (!calm) requestAnimationFrame(draw);
  }
  addEventListener('resize', size); size(); if (!calm) requestAnimationFrame(draw);
})();
