// andandará: servicio de mensajes propio (Cloudflare Workers, plan gratuito).
// Cada cambio en este repositorio lo vuelve a publicar Cloudflare por sí solo (ver wrangler.jsonc).
// Guarda como mucho 12 horas mensajes YA cifrados por los móviles y los entrega al buzón de destino. No tiene claves: no puede leerlos.
import { DurableObject } from 'cloudflare:workers';

const WEB = 'https://angellusdraco.github.io', BUZON = /^(nido[a-km-np-z2-9]{26}|andai[0-9a-f]{32})$/;
const VIDA = 12 * 3600e3, LATIDO = 55e3, MAX = 600, POR_MINUTO = 150;
const CAB = { 'Access-Control-Allow-Origin': WEB, 'Vary': 'Origin', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
const di = (codigo, texto) => new Response(texto, { status: codigo, headers: CAB });
const linea = m => JSON.stringify({ id: String(m.id), time: Math.floor(m.d / 1000), event: 'message', message: m.x });

export default {
  async fetch(pet, env) {
    const u = new URL(pet.url), [, buzon, que = ''] = u.pathname.split('/'), origen = pet.headers.get('Origin');
    if (!buzon) return di(200, 'Servicio de mensajes de andandará en marcha');
    if (origen && origen !== WEB && !(env.LOCAL && /^http:\/\/(127\.0\.0\.1|localhost)/.test(origen))) return di(403, 'Solo para andandará');
    if (!BUZON.test(buzon)) return di(404, 'No existe');
    const post = pet.method === 'POST' && !que, lee = pet.method === 'GET' && (que === 'json' || que === 'ws');
    if (!post && !lee) return di(405, 'No admitido');
    if (post && Number(pet.headers.get('Content-Length') || 0) > 4096) return di(413, 'Demasiado largo');
    try {
      const r = await env.BUZON.get(env.BUZON.idFromName(buzon), { locationHint: 'weur' }).fetch(pet);
      if (r.status === 101) return r;
      const s = new Response(r.body, r); for (const k in CAB) s.headers.set(k, CAB[k]); if (env.LOCAL && origen) s.headers.set('Access-Control-Allow-Origin', origen); return s;
    } catch (e) { return di(/limit|exceeded/i.test(String(e)) ? 429 : 503, 'Ahora no'); }
  }
};

export class Buzon extends DurableObject {
  prepara() { this.ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS m (id INTEGER PRIMARY KEY, d INTEGER, s INTEGER, x TEXT)'); } // d: cuando se entrega; s: 1 si ya se ha repartido
  filas(q, ...v) { return this.ctx.storage.sql.exec(q, ...v).toArray(); }
  reparte(m) { for (const w of this.ctx.getWebSockets()) try { w.send(linea(m)); } catch { /* ya no esta */ } }

  async fetch(pet) {
    this.prepara(); const ahora = Date.now(), u = new URL(pet.url);
    if (pet.method === 'POST') {
      const min = Math.floor(ahora / 6e4); if (this.min !== min) { this.min = min; this.cuenta = 0; } if (++this.cuenta > POR_MINUTO) return new Response('Demasiados', { status: 429 });
      const x = await pet.text(); if (!x || x.length > 4096 || !/^[A-Za-z0-9+/]+={0,2}$/.test(x)) return new Response('No válido', { status: 400 });
      const g = /^(\d{1,4})([sm])$/.exec(pet.headers.get('Delay') || ''), espera = g ? Math.min(3600e3, g[1] * (g[2] === 'm' ? 6e4 : 1e3)) : 0;
      const m = this.filas('INSERT INTO m (d, s, x) VALUES (?, ?, ?) RETURNING id, d, x', ahora + espera, espera ? 0 : 1, x)[0];
      if (m.id % 50 === 0) this.filas('DELETE FROM m WHERE id <= ?', m.id - MAX);
      if (!espera) this.reparte(m); await this.despertador(ahora); return new Response('ok');
    }
    const desde = u.searchParams.get('since') || 'all', t = desde === 'all' ? 0 : Number(desde) * 1000; if (!(t >= 0)) return new Response('No válido', { status: 400 });
    const l = this.filas('SELECT id, d, x FROM m WHERE s = 1 AND d >= ? AND d > ? ORDER BY id', t, ahora - VIDA).map(linea);
    if (!u.pathname.endsWith('/ws')) return new Response(l.length ? l.join('\n') + '\n' : '');
    if (pet.headers.get('Upgrade')?.toLowerCase() !== 'websocket') return new Response('Falta WebSocket', { status: 426 });
    const [fuera, dentro] = Object.values(new WebSocketPair()), otros = this.ctx.getWebSockets();
    this.ctx.acceptWebSocket(dentro); // puede dormir con la conexion abierta: no gasta
    for (const w of otros.sort((a, b) => (a.deserializeAttachment() || 0) - (b.deserializeAttachment() || 0)).slice(0, Math.max(0, otros.length - 2))) try { w.close(1000, 'hay otra'); } catch { /* ya no esta */ }
    dentro.serializeAttachment(ahora); dentro.send('{"event":"open"}'); for (const x of l) dentro.send(x);
    await this.despertador(ahora); return new Response(null, { status: 101, webSocket: fuera });
  }

  /** Un solo despertador para todo: latido a los conectados, mensajes con retraso y limpieza. */
  async despertador(ahora) {
    const f = this.filas('SELECT MIN(CASE WHEN s = 0 THEN d ELSE d + ? END) AS t FROM m', VIDA)[0].t, c = this.ctx.getWebSockets().length;
    const t = Math.min(f ?? Infinity, c ? ahora + LATIDO : Infinity), ya = await this.ctx.storage.getAlarm();
    if (t < Infinity && (ya === null || ya > t || ya < ahora)) await this.ctx.storage.setAlarm(Math.max(t, ahora + 50));
  }
  async alarm() {
    this.prepara(); const ahora = Date.now();
    for (const m of this.filas('SELECT id, d, x FROM m WHERE s = 0 AND d <= ?', ahora)) { this.filas('UPDATE m SET s = 1 WHERE id = ?', m.id); this.reparte(m); }
    this.filas('DELETE FROM m WHERE s = 1 AND d <= ?', ahora - VIDA);
    const c = this.ctx.getWebSockets(); for (const w of c) try { w.send('{"event":"keepalive"}'); } catch { /* ya no esta */ }
    if (!c.length && !this.filas('SELECT 1 FROM m LIMIT 1').length) { await this.ctx.storage.deleteAll(); return; }
    await this.despertador(ahora);
  }
  webSocketMessage() { /* los moviles envian por POST */ }
  webSocketClose(w, c) { try { w.close(c === 1005 || c === 1006 ? 1000 : c); } catch { /* ya cerrado */ } }
}
