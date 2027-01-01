// Protocolo de andandará: mismas claves, mensajes y codigos que la app de Android.
'use strict';
const T = { HOLA: 1, LOC: 2, ZUMBA: 3, PIDE: 4, LUGAR: 5, NOLUGAR: 6, PIDERUTA: 7, RUTA: 8, PIDECLAVE: 9, CLAVE: 10, ADIOS: 11, SALGO: 12, PIDEPLAN: 13, PLAN: 14, OK: 15, FIABLE: 16, SINRUTA: 17, VISTO: 18, PERFIL: 19 };
const INVITADO = 0, ME_INVITA = 1, SIN_VERIFICAR = 2, ACTIVO = 3, DIA = 864e5;
const C = (() => {
  const P = 2n ** 256n - 2n ** 224n + 2n ** 192n + 2n ** 96n - 1n, B = 0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604bn, S = crypto.subtle;
  const utf = s => new TextEncoder().encode(s), str = b => new TextDecoder().decode(b).replace(/[\u0000-\u001f\u007f]/g, '');
  const une = (...l) => { const o = new Uint8Array(l.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of l) { o.set(x, i); i += x.length } return o };
  const b64 = b => { let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s) }, de64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const url = b => b64(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''), deurl = s => de64(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '='));
  const num = b => b.reduce((n, x) => n * 256n + BigInt(x), 0n), fijo = n => { const o = new Uint8Array(32); for (let i = 31; i >= 0; i--) { o[i] = Number(n & 255n); n >>= 8n } return o };
  const pot = (a, e) => { let r = 1n; for (a %= P; e; e >>= 1n) { if (e & 1n) r = r * a % P; a = a * a % P } return r };
  const cache = new Map();
  function punto(c) { const k = url(c); if (cache.has(k)) return cache.get(k); if (c.length !== 33 || (c[0] !== 2 && c[0] !== 3)) throw Error('clave'); const x = num(c.slice(1)); if (x >= P) throw Error('clave'); const y2 = (x * x % P * x - 3n * x + B) % P, z = (y2 + 3n * P) % P; let y = pot(z, (P + 1n) / 4n); if (y * y % P !== z) throw Error('fuera de curva'); if (Number(y & 1n) !== c[0] - 2) y = P - y; const r = { kty: 'EC', crv: 'P-256', x: url(c.slice(1)), y: url(fijo(y)) }; cache.set(k, r); return r }
  async function par() { const k = await S.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']), j = await S.exportKey('jwk', k.privateKey), y = deurl(j.y); return { d: deurl(j.d), p: une([2 + (y[31] & 1)], deurl(j.x)) } }
  async function ecdh(d, mia, suya) { const e = { name: 'ECDH', namedCurve: 'P-256' }, a = await S.importKey('jwk', { ...punto(mia), d: url(d) }, e, false, ['deriveBits']), b = await S.importKey('jwk', punto(suya), e, false, []); return new Uint8Array(await S.deriveBits({ name: 'ECDH', public: b }, a, 256)) }
  async function hkdf(z, info) { return new Uint8Array(await S.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: utf('nido-v1'), info }, await S.importKey('raw', z, 'HKDF', false, ['deriveBits']), 256)) }
  const aes = (k, u) => S.importKey('raw', k, 'AES-GCM', false, [u]);
  async function cifra(k, aad, d) { const iv = crypto.getRandomValues(new Uint8Array(12)); return une(iv, new Uint8Array(await S.encrypt({ name: 'AES-GCM', iv, additionalData: aad }, await aes(k, 'encrypt'), d))) }
  async function descifra(k, aad, d) { return new Uint8Array(await S.decrypt({ name: 'AES-GCM', iv: d.slice(0, 12), additionalData: aad }, await aes(k, 'decrypt'), d.slice(12))) }
  const orden = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i] ? une(a, b) : une(b, a); return une(a, b) };
  const sha = async b => new Uint8Array(await S.digest('SHA-256', b));
  return { utf, str, une, b64, de64, url, deurl, punto, par, cifra, descifra, hkdf, sha,
    transporte: async (d, p, s) => hkdf(await ecdh(d, p, s), une(utf('sms'), orden(p, s))),
    sella: async (p, d) => { const e = await par(); return une(e.p, await cifra(await hkdf(await ecdh(e.d, e.p, p), une(utf('caja'), e.p, p)), e.p, d)) },
    abre: async (d, p, s) => { const e = s.slice(0, 33); return descifra(await hkdf(await ecdh(d, p, e), une(utf('caja'), e, p)), e, s.slice(33)) },
    pareja: async (d, p) => { try { const e = await par(), a = await ecdh(d, p, e.p), b = await ecdh(e.d, e.p, p); return a.every((x, i) => x === b[i]) } catch { return false } },
    codigo: async (a, b, c, d) => { const s = (num(await sha(orden(une(a, b), une(c, d)))) % 10n ** 12n).toString().padStart(12, '0'); return s.slice(0, 4) + ' ' + s.slice(4, 8) + ' ' + s.slice(8) },
    marca: async p => (await sha(p)).slice(0, 8) };
})();
const azar = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => 'abcdefghijkmnpqrstuvwxyz23456789'[x & 31]).join('');
const vista = b => new DataView(b.buffer, b.byteOffset, b.byteLength), buf = (n, f) => { const b = new Uint8Array(n); f(vista(b)); return b };
const valido = (a, o) => Math.abs(a) <= 85 && Math.abs(o) <= 180;
const metros = (a, o, b, p) => { const r = Math.PI / 180, h = Math.sin((b - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(b * r) * Math.sin((p - o) * r / 2) ** 2; return 12742e3 * Math.asin(Math.sqrt(h)) };
const cada = m => m === 0 ? 'en directo' : m < 60 ? `cada ${m} min` : `cada ${Math.floor(m / 60)} h` + (m % 60 ? ` ${m % 60} min` : ''), rato = m => m < 60 ? m + ' min' : m < 2880 ? Math.round(m / 60) + ' h' : Math.round(m / 1440) + ' días';
function cuerpoLugar(l) { let n = l.nom; while (C.utf(n).length > 47) n = [...n].slice(0, -1).join(''); const t = C.utf(n); return C.une(buf(12, v => { v.setInt32(0, l.id); v.setInt32(4, Math.round(l.lat * 1e6)); v.setInt32(8, Math.round(l.lon * 1e6)) }), t, l.comp === false ? [3] : l.conj ? [2] : [], [0, l.diam / 100]) }
function leeLugar(d) { const v = vista(d), l = { id: v.getInt32(0), lat: v.getInt32(4) / 1e6, lon: v.getInt32(8) / 1e6, diam: 200, comp: true, conj: false }; let n = d.slice(12), k = n.length; if (k >= 2 && n[k - 2] === 0 && n[k - 1] >= 1 && n[k - 1] <= 5) { l.diam = n[k - 1] * 100; k -= 2; if (n[k - 1] === 2) { l.conj = true; k-- } else if (n[k - 1] === 3) { l.comp = false; k-- } } l.nom = C.str(n.slice(0, k)); return l }
function leeRuta(d) { const v = vista(d); let t = v.getInt32(0), a = v.getInt32(4), n = v.getInt32(8), i = 12; const r = [[t * 6e4, a / 1e5, n / 1e5]], va = () => { let x = 0, s = 0, b; do { if (i >= d.length) throw Error('ruta'); b = d[i++]; x |= (b & 127) << s; s += 7 } while (b & 128 && s < 35); return x }, uz = x => x >>> 1 ^ -(x & 1); while (i < d.length) { t += va(); a += uz(va()); n += uz(va()); r.push([t * 6e4, a / 1e5, n / 1e5]) } return r }
function ponRuta(l) { const o = []; let b = null, t, a, n; for (const p of l) { const q = [Math.trunc(p.t / 6e4), Math.round(p.lat * 1e5), Math.round(p.lon * 1e5)], d = [], va = x => { while (x & ~127) { d.push(x & 127 | 128); x >>>= 7 } d.push(x) }, zz = x => x << 1 ^ x >> 31; if (b) { va(q[0] - t); va(zz(q[1] - a)); va(zz(q[2] - n)); if (b.length + d.length > 2000) { o.push(Uint8Array.from(b)); b = null } } if (b) b.push(...d); else b = [...buf(12, v => q.forEach((x, i) => v.setInt32(4 * i, x)))]; [t, a, n] = q } if (b) o.push(Uint8Array.from(b)); return o }
function corta(s) { const r = /(?:#|invita\/|[Cc]ódigo:\s*|^\s*)([a-km-np-z2-9]{16})(?![A-Za-z0-9-])/.exec(s); return r ? r[1] : null }
const deCorta = (c, p) => C.hkdf(C.utf(c), C.utf('invita-' + p)), buzonCorta = async c => 'andai' + Array.from((await deCorta(c, 'buzon')).slice(0, 16), x => x.toString(16).padStart(2, '0')).join('');

/** Un usuario completo. 'm' es el telefono: envia(buzon, bytes), cambia(), avisa(tipo, amigo, texto), ubica(amigo). */
class Nucleo {
  constructor(m, s) { this.m = m; this.s = Object.assign({ yo: '', foto: '', buzon: 'nido' + azar(26), desde: 0, pausa: false, auto: true, sonido: true, web: 'https://angellusdraco.github.io/andandara/', amigos: [], mios: [], envN: 0, envD: 0 }, s || {}); this.v = new Map(); this.cola = Promise.resolve() }
  ram(a) { let r = this.v.get(a.id); if (!r) this.v.set(a.id, r = { vivo: null, llave: null, lugares: [], rutas: {}, pedido: 0, zumb: 0, visto: 0, clave: 0, ubic: 0 }); return r }
  async nuevo(nom, st) { const a = await C.par(), c = await C.par(); return { id: azar(8), nom, st, d: C.b64(a.d), p: C.b64(a.p), cd: C.b64(c.d), cp: C.b64(c.p), sp: '', sc: '', buz: '', inv: '', acepte: false, oido: false, listo: false, resp: 0, ult: 0, loc: true, lug: true, zumba: true, foto: '', suya: '', vistos: [], hechos: [], pend: [], regs: [], lt: {}, sin: 0, corta: '', ci: 0, ct: 0, cn: 0 } }
  tarjeta(a) { let n = this.s.yo; while (C.utf(n).length > 30) n = [...n].slice(0, -1).join(''); return C.une(C.de64(a.p), C.de64(a.cp), C.de64(a.inv), C.utf(this.s.buzon), C.utf(n)) }
  lee(a, d) { if (d.length < 113 || d.length > 142) throw Error('La invitación está dañada'); const p = d.slice(0, 33), c = d.slice(33, 66); C.punto(p); C.punto(c); a.sp = C.b64(p); a.sc = C.b64(c); a.inv = C.b64(d.slice(66, 82)); a.buz = C.str(d.slice(82, 112)); if (!/^nido[a-z0-9]{26}$/.test(a.buz)) throw Error('La invitación está dañada') }
  async invita(nom) { const a = await this.nuevo(nom, INVITADO); a.inv = C.b64(crypto.getRandomValues(new Uint8Array(16))); this.s.amigos.push(a); this.m.cambia(); return a }
  async mensaje(a) { if (!a.corta || this.m.ahora() - a.ci > 6 * DIA) { a.corta = azar(16); a.ci = this.m.ahora(); a.cn = 0; await this.publica(a); this.m.cambia() } return 'Únete a mi grupo en andandará:\n' + this.s.web + '#' + a.corta }
  async publica(a) { a.ct = this.m.ahora(); a.cn++; this.m.envia(await buzonCorta(a.corta), await C.cifra(await deCorta(a.corta, 'clave'), C.utf(a.corta), this.tarjeta(a))) }
  async abreCorta(c, t) { let d; try { d = await C.descifra(await deCorta(c, 'clave'), C.utf(c), t) } catch { throw Error('La invitación está dañada') } return this.anade(d) }
  async abreLarga(s) { const r = /(?:ANDA|NIDO)-([A-Za-z0-9_-]{150,200})-FIN/.exec(s.replace(/\s/g, '')); if (!r) throw Error('Ahí no hay ninguna invitación completa'); return this.anade(C.deurl(r[1])) }
  async anade(d) { const a = await this.nuevo('', ME_INVITA); this.lee(a, d); a.nom = C.str(d.slice(112)); if (a.buz === this.s.buzon) throw Error('Esa invitación es tuya: envíasela a tu amigo'); const x = this.s.amigos.find(x => x.buz === a.buz); if (x) { if (x.st === ME_INVITA) return x; throw Error(`Ya tienes a ${x.nom} en el grupo`) } this.s.amigos.push(a); this.m.cambia(); return a }
  async responde(a) { a.resp = this.m.ahora(); this.m.envia(a.buz, C.une([0x4e, 2], await C.marca(C.de64(a.sp)), await C.sella(C.de64(a.sc), this.tarjeta(a)))) }
  async acepta(a) { if (a.st !== ME_INVITA) return; a.st = SIN_VERIFICAR; a.acepte = true; await this.responde(a); this.m.cambia() }
  codigo(a) { return C.codigo(C.de64(a.p), C.de64(a.cp), C.de64(a.sp), C.de64(a.sc)) }
  async verifica(a) { if (a.st !== SIN_VERIFICAR) return; a.st = ACTIVO; await this.fiable(a, T.HOLA, new Uint8Array()); if (a.listo) await this.presenta(a); this.m.cambia() }
  async quita(a) { if (a.sp && a.st >= SIN_VERIFICAR) await this.manda(a, T.ADIOS, new Uint8Array()); this.s.amigos = this.s.amigos.filter(x => x !== a); this.v.delete(a.id); this.m.cambia() }
  hoy() { const d = Math.floor(this.m.ahora() / DIA); if (this.s.envD !== d) { this.s.envD = d; this.s.envN = 0 } return this.s.envN }
  async manda(a, tipo, c) { let seg = Math.floor(this.m.ahora() / 1000); if (tipo === T.FIABLE) { a.ult = Math.max(seg, a.ult + 1); if (a.ult > seg + 3600) a.ult = seg; seg = a.ult } this.hoy(); this.s.envN++; const p = C.de64(a.p), k = await C.transporte(C.de64(a.d), p, C.de64(a.sp)); this.m.envia(a.buz, C.une([0x4e, 3], await C.marca(p), await C.cifra(k, p, C.une(buf(5, v => { v.setUint8(0, tipo); v.setUint32(1, seg) }), c)))) }
  async fiable(a, tipo, d) { const p = { id: crypto.getRandomValues(new Int32Array(1))[0], tipo, d: C.b64(d), desde: this.m.ahora(), sig: 0, n: 0 }; a.pend.push(p); await this.suelta(a, p) }
  async suelta(a, p) { p.sig = this.m.ahora() + (p.n === 0 ? 6e5 : p.n < 4 ? 36e5 : 216e5); p.n++; await this.manda(a, T.FIABLE, C.une(buf(5, v => { v.setInt32(0, p.id); v.setUint8(4, p.tipo) }), C.de64(p.d))) }
  async reintenta() { const t = this.m.ahora(), ini = !this.ini; this.ini = true; /* al abrir la app se repite lo que nadie ha confirmado */ for (const a of this.s.amigos) { if (a.st === INVITADO && a.corta && t - a.ci < 7 * DIA && (ini && a.cn < 9 || t - a.ct > (a.cn < 2 ? 12e4 : 36e6))) await this.publica(a); if (a.acepte && !a.oido && (ini || t - a.resp > 36e5)) await this.responde(a); a.pend = a.pend.filter(p => t - p.desde < 30 * DIA); for (const p of [...a.pend]) if (ini || t >= p.sig) await this.suelta(a, p) } }
  async presenta(a) { if (this.s.foto) await this.mandaFoto(a); if (a.lug) for (const l of this.s.mios) if (l.comp) await this.fiable(a, T.LUGAR, cuerpoLugar(l)) }
  async mandaFoto(a) { a.pend = a.pend.filter(p => p.tipo !== T.PERFIL); const f = this.s.foto ? C.de64(this.s.foto) : new Uint8Array(), v0 = crypto.getRandomValues(new Int32Array(1))[0], n = Math.ceil(f.length / 2400); for (let i = 0; i < Math.max(1, n); i++) await this.fiable(a, T.PERFIL, C.une(buf(6, v => { v.setInt32(0, v0); v.setUint8(4, i); v.setUint8(5, n) }), f.slice(i * 2400, (i + 1) * 2400))) }
  async ponFoto(b) { this.s.foto = b ? C.b64(b) : ''; for (const a of this.s.amigos) if (a.st === ACTIVO) await this.mandaFoto(a); this.m.cambia() }
  async mandaLoc(a, p) { if (this.s.pausa || a.st !== ACTIVO || !a.loc || !p) return; await this.manda(a, T.LOC, buf(15, v => { v.setInt32(0, Math.round(p.lat * 1e6)); v.setInt32(4, Math.round(p.lon * 1e6)); v.setUint16(8, Math.min(65535, Math.round(p.acc))); v.setUint8(10, 0); v.setUint32(11, Math.floor(p.t / 1000)) })) }
  async zumba(a) { const r = this.ram(a); if (this.m.ahora() - r.zumb < 1e4) return false; r.zumb = this.m.ahora(); r.visto = 0; await this.manda(a, T.ZUMBA, new Uint8Array()); return true }
  async actualiza(a) { const r = this.ram(a); if (this.m.ahora() - r.pedido < 3e4) return false; r.pedido = this.m.ahora(); await this.manda(a, T.PIDE, new Uint8Array()); return true }
  async pideClave(a) { const r = this.ram(a); if (a.st !== ACTIVO || r.llave || !a.regs.length || this.m.ahora() - r.clave < 3e4) return; r.clave = this.m.ahora(); await this.manda(a, T.PIDECLAVE, new Uint8Array()) }
  async pideRuta(a, dia) { this.ram(a).rutas[dia] = []; this.ram(a).diaPedido = dia; await this.manda(a, T.PIDERUTA, Uint8Array.of(dia)) }
  async confirma(a) { await this.manda(a, T.VISTO, new Uint8Array()) }
  plan(min, dura) { return buf(4, v => { v.setInt16(0, min); v.setInt16(2, dura) }) }
  async guardaLugar(l) { const i = this.s.mios.findIndex(x => x.id === l.id); if (i < 0) this.s.mios.push(l); else this.s.mios[i] = l; for (const a of this.s.amigos) if (a.st === ACTIVO && a.lug) { this.limpiaPend(a, l.id); if (l.comp) await this.fiable(a, T.LUGAR, cuerpoLugar(l)) } this.m.cambia() }
  async borraLugar(l) { this.s.mios = this.s.mios.filter(x => x.id !== l.id); for (const a of this.s.amigos) if (a.st === ACTIVO) { this.limpiaPend(a, l.id); await this.fiable(a, T.NOLUGAR, buf(4, v => v.setInt32(0, l.id))) } this.m.cambia() }
  limpiaPend(a, id) { a.pend = a.pend.filter(p => !((p.tipo === T.LUGAR || p.tipo === T.NOLUGAR) && vista(C.de64(p.d)).getInt32(0) === id)) }
  todos() { const o = [...this.s.mios], v = new Set(o.map(l => l.id)); for (const c of [true, false]) for (const a of this.s.amigos) for (const l of this.ram(a).lugares) if (l.conj === c && !v.has(l.id)) { v.add(l.id); o.push({ ...l, de: a }) } return o }
  async abreRegs(a) { const r = this.ram(a); if (!r.llave) return; r.lugares = []; for (const g of a.regs) try { r.lugares.push(leeLugar(await C.abre(r.llave, C.de64(a.sc), C.de64(g.b)))) } catch { /* ilegible */ } }
  /** De uno en uno y en orden, aunque lleguen muchos a la vez. */
  /** Queda alguien que solo usa ntfy.sh, o una invitación que puede contestarse por allí. */
  ajenos() { return this.s.amigos.some(a => !a.propio) }
  recibe(t, propio) { return this.cola = this.cola.then(() => { this.porPropio = propio; return this.procesa(t) }).catch(() => { /* falso o dañado */ }).then(() => this.m.cambia()) }
  async procesa(t) {
    if (t.length < 12 || t[0] !== 0x4e) return; const k = C.b64(t.slice(2, 10)), c = t.slice(10);
    if (t[1] === 2) { for (const a of this.s.amigos) if (a.st === INVITADO && C.b64(await C.marca(C.de64(a.p))) === k) { const x = {}; this.lee(x, await C.abre(C.de64(a.cd), C.de64(a.cp), c)); if (x.inv !== a.inv) return; Object.assign(a, { sp: x.sp, sc: x.sc, buz: x.buz, inv: '', corta: '', st: SIN_VERIFICAR, propio: !!this.porPropio }); this.m.avisa('info', a, a.nom + ' ha aceptado. Comparad el número'); return } return }
    if (t[1] !== 3) return; let a = null; for (const x of this.s.amigos) if (x.sp && x.st >= SIN_VERIFICAR && C.b64(await C.marca(C.de64(x.sp))) === k) a = x; if (!a) return;
    const sp = C.de64(a.sp), b = await C.descifra(await C.transporte(C.de64(a.d), C.de64(a.p), sp), sp, c), nonce = C.b64(c.slice(0, 12)); if (this.porPropio) a.propio = true; if (a.vistos.includes(nonce)) return; a.vistos.unshift(nonce); a.vistos.length = Math.min(a.vistos.length, 400);
    let tipo = b[0], d = b.slice(5), ts = vista(b).getUint32(1) * 1000; const ahora = this.m.ahora(), edad = ahora - ts; if (edad > 2 * DIA || edad < -DIA) return; a.oido = true; const r = this.ram(a);
    if (tipo === T.OK) { const id = vista(d).getInt32(0); a.pend = a.pend.filter(p => p.id !== id); return }
    if (tipo === T.FIABLE) { const id = vista(d).getInt32(0); tipo = d[4]; d = d.slice(5); if (a.st !== ACTIVO && tipo !== T.HOLA) return; await this.manda(a, T.OK, buf(4, v => v.setInt32(0, id))); if (a.hechos.includes(id)) return; a.hechos.unshift(id); a.hechos.length = Math.min(a.hechos.length, 300) }
    if (tipo === T.ADIOS) { this.s.amigos = this.s.amigos.filter(x => x !== a); this.v.delete(a.id); this.m.avisa('info', null, a.nom + ' ha salido de tu grupo'); return }
    if (tipo === T.HOLA) { a.listo = true; if (a.st === ACTIVO) { await this.presenta(a); this.m.avisa('info', a, 'Ya estás conectado con ' + a.nom) } return } if (a.st !== ACTIVO) return; const v = vista(d);
    switch (tipo) {
      case T.ZUMBA: if (a.zumba) this.m.avisa(edad > 12e4 ? 'info' : 'zumba', a, a.nom + ' te envió un zumbido'); break;
      case T.PIDE: if (this.s.pausa || !a.loc || edad > 6e5 || ahora - r.ubic < 2e4) break; r.ubic = ahora; this.m.ubica(a); break;
      case T.LOC: case T.SALGO: { const s = tipo === T.SALGO, o = s ? 1 : 0, la = v.getInt32(o) / 1e6, lo = v.getInt32(o + 4) / 1e6; if (s) { if (d.length > 69) break; this.m.avisa('info', a, a.nom + ' ha salido de ' + C.str(d.slice(9))); if (d[0] !== 1) break } if (!valido(la, lo)) break; const p = { lat: la, lon: lo, acc: s ? 0 : v.getUint16(8), bat: s ? 0 : d[10], t: Math.min(ahora, s ? ts : v.getUint32(11) * 1000) }; if (!r.vivo || p.t >= r.vivo.t) r.vivo = p; r.pedido = 0; this.m.avisa('loc', a, ''); break }
      case T.LUGAR: case T.NOLUGAR: { const id = v.getInt32(0); if (a.lt[id] >= ts) break; if (tipo === T.LUGAR && (d.length > 64 || !valido(v.getInt32(4) / 1e6, v.getInt32(8) / 1e6))) break; a.lt[id] = ts; a.regs = a.regs.filter(g => g.id !== id); if (tipo === T.LUGAR && a.regs.length < 200) { const su = leeLugar(d), mio = this.s.mios.find(l => l.id === id && l.comp); if (su.conj && mio) Object.assign(mio, { nom: su.nom, lat: su.lat, lon: su.lon, diam: su.diam, conj: true }); a.regs.push({ id, b: C.b64(await C.sella(C.de64(a.sc), d)) }) } if (r.llave) await this.abreRegs(a); else await this.pideClave(a); break }
      case T.PIDERUTA: { if (edad > 36e5) break; const l = this.s.pausa || !a.loc ? [] : this.m.miRuta(d[0]), t = ponRuta(l); if (!t.length) await this.manda(a, T.SINRUTA, new Uint8Array()); for (const x of t) await this.manda(a, T.RUTA, x); break }
      case T.RUTA: { const l = leeRuta(d); if (l.some(p => !valido(p[1], p[2])) || r.diaPedido == null) break; const u = [...(r.rutas[r.diaPedido] || []), ...l].sort((x, y) => x[0] - y[0]); r.rutas[r.diaPedido] = u; this.m.avisa('ruta', a, ''); break }
      case T.SINRUTA: this.m.avisa('info', a, a.nom + ' no tiene ruta de ese día o no la comparte'); break;
      case T.PIDECLAVE: if (!this.s.pausa && edad < 6e5) await this.manda(a, T.CLAVE, C.de64(a.cd)); break;
      case T.CLAVE: if (await C.pareja(d, C.de64(a.sc))) { r.llave = d; r.clave = 0; await this.abreRegs(a) } break;
      case T.PIDEPLAN: { const h = v.getInt16(0), q = v.getInt16(2); if (h < 0) { a.sin = 0; a.plan = null; break } if (!a.loc || h > 1440 || q < 1 || q > 10080) break; a.pet = { h, q }; this.m.avisa('info', a, a.nom + ' pide ver tu ubicación ' + cada(h)); break }
      case T.PLAN: { const h = v.getInt16(0), q = v.getInt16(2); if (h < 0) { a.sin = 0; this.m.avisa('info', a, a.nom + ' ya no te envía su ubicación'); break } if (h > 1440 || q < 1 || q > 10080) break; a.sin = ts + q * 6e4; a.sinM = h; this.m.avisa('info', a, a.nom + ' te envía su ubicación ' + cada(h)); break }
      case T.VISTO: r.visto = ahora; break;
      case T.PERFIL: { const ver = v.getInt32(0), i = d[4], n = d[5]; if (n === 0) { a.suya = ''; a.tz = null; break } if (n > 4 || i >= n) break; if (!a.tz || a.tz.v !== ver || a.tz.l.length !== n) a.tz = { v: ver, l: Array(n).fill('') }; a.tz.l[i] = C.b64(d.slice(6)); if (a.tz.l.every(Boolean)) { a.suya = C.b64(C.une(...a.tz.l.map(C.de64))); a.tz = null } break }
    }
  }
}
