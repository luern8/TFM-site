// Relais Cloudflare : garde le webhook secret (variable DISCORD_WEBHOOK)
const ORIGIN = 'https://luern8.github.io'; // sans / ni nom de dépôt
export default {
  async fetch(req, env) {
    const headers = { 'Access-Control-Allow-Origin': ORIGIN };
    const reply = s => new Response(null, { status: s, headers });
    if (req.method !== 'POST' || req.headers.get('Origin') !== ORIGIN) return reply(403);
    let d;
    try { const t = await req.text(); if (t.length > 60000) return reply(413); d = JSON.parse(t); } catch { return reply(400); }
    if (!d || d.site || !d.pseudo || !d.discord || d.reglement !== 'Oui') return reply(400);
    const keys = ['pseudo', 'discord', 'experience', 'prenom', 'age', 'monde', 'histoire', 'capacites', 'forts', 'limites', 'reglement'];
    const text = keys.map(k => '== ' + k.toUpperCase() + ' ==\n' + String(d[k] || '-').slice(0, 6000)).join('\n\n');
    const body = new FormData();
    body.append('payload_json', JSON.stringify({ content: 'Nouvelle candidature : ' + String(d.pseudo).slice(0, 100), allowed_mentions: { parse: [] } }));
    body.append('files[0]', new Blob([text], { type: 'text/plain;charset=utf-8' }), 'candidature.txt');
    const r = await fetch(env.DISCORD_WEBHOOK, { method: 'POST', body });
    return reply(r.ok ? 204 : 502);
  }
};
