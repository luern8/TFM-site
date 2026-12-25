// Relais Cloudflare : garde le webhook secret (variable DISCORD_WEBHOOK)
const ORIGIN = 'https://TON_PSEUDO.github.io'; // ← garde TA ligne
const COLOR = 0xc97c30;
const LONG = [['experience', '📖 Expérience roleplay'], ['monde', '🌌 Monde d’origine'], ['histoire', '📜 Histoire'],
['capacites', '🔮 Capacités'], ['forts', '⚔️ Points forts'], ['limites', '🩹 Limites et faiblesses']];

// Coupe un long texte (limite Discord), de préférence entre deux lignes ou mots
function split(text, max = 4000) {
  const parts = [];
  while (text.length > max) {
    let i = text.lastIndexOf('\n', max);
    if (i < max / 2) i = text.lastIndexOf(' ', max);
    if (i < max / 2) i = max;
    parts.push(text.slice(0, i));
    text = text.slice(i).trim();
  }
  return text ? [...parts, text] : parts;
}

function build(d) {
  const get = (k, max) => String(d[k] || '').trim().slice(0, max);
  const embeds = [{
    title: 'Dossier sujet : ' + (get('prenom', 100) || 'sans prénom'), color: COLOR,
    fields: [['Pseudo Minecraft', 'pseudo'], ['Pseudo Discord', 'discord'], ['Âge', 'age']]
      .map(([name, k]) => ({ name, value: get(k, 100) || '-', inline: true }))
  }];
  for (const [k, title] of LONG)
    split(get(k, 6000)).forEach((description, i) =>
      embeds.push({ title: i ? title + ' (suite)' : title, description, color: COLOR }));
  embeds.at(-1).footer = { text: '✅ Règlement accepté' };

  // Regroupe : 10 encadrés et 6000 caractères maximum par message
  const messages = [];
  let group = [], size = 0;
  for (const e of embeds) {
    const n = JSON.stringify(e).length;
    if (group.length && (size + n > 5800 || group.length === 10)) { messages.push(group); group = []; size = 0; }
    group.push(e); size += n;
  }
  messages.push(group);
  return messages.map((embeds, i) => ({
    content: i ? '' : '📥 **Nouvelle candidature** de ' + get('pseudo', 100),
    embeds, allowed_mentions: { parse: [] }
  }));
}

export default {
  async fetch(req, env) {
    const headers = { 'Access-Control-Allow-Origin': ORIGIN };
    const reply = s => new Response(null, { status: s, headers });
    if (req.method !== 'POST' || req.headers.get('Origin') !== ORIGIN) return reply(403);
    let d;
    try { const t = await req.text(); if (t.length > 60000) return reply(413); d = JSON.parse(t); } catch { return reply(400); }
    if (!d || d.site || !d.pseudo || !d.discord || d.reglement !== 'Oui') return reply(400);
    const url = (env.DISCORD_WEBHOOK || '').trim();
    if (!url.startsWith('https://')) { console.log('Secret DISCORD_WEBHOOK absent ou invalide'); return reply(500); }
    for (const message of build(d)) {
      const send = () => fetch(url + '?wait=true', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(message) });
      let r = await send();
      if (r.status === 429) { // trop rapide : on attend puis on réessaie
        const wait = Number(r.headers.get('Retry-After')) || 2;
        await new Promise(ok => setTimeout(ok, wait * 1000));
        r = await send();
      }
      if (!r.ok) { console.log('Discord a répondu', r.status, await r.text()); return reply(502); }
    }
    return reply(204);
  }
};