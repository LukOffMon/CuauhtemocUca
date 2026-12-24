// Graba la clase por trozos: si la app se cierra, se pierden como mucho cinco segundos.
import { db, nuevoId } from './db.js';
export class Grabadora {
  constructor(op) { this.op = op; } /* op: {tic(s), fin(audio, notaId), error(msg)} */
  get activa() { return !!this.rec; }
  segundos() { return this.rec ? Math.floor((this.suma + (this.desde ? performance.now() - this.desde : 0)) / 1000) : 0; }
  async empieza(notaId) {
    if (this.rec || this.pidiendo) return;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return this.op.error('Este navegador no puede grabar audio');
    let flujo; this.pidiendo = true;
    try { flujo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } }); }
    catch (e) { return this.op.error(e.name === 'NotAllowedError' ? 'No hay permiso para usar el micrófono. Actívalo en los permisos del sitio' : 'No se encontró un micrófono'); }
    finally { this.pidiendo = false; }
    const tipo = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find(t => MediaRecorder.isTypeSupported(t));
    const rec = new MediaRecorder(flujo, { ...(tipo && { mimeType: tipo }), audioBitsPerSecond: 32000 });
    this.rec = rec; this.flujo = flujo; this.id = nuevoId(); this.nota = notaId; this.n = 0; this.suma = 0; this.desde = performance.now(); this.cola = Promise.resolve();
    const id = this.id, fecha = Date.now();
    /* mientras el candado esté tomado, otra ventana no intenta rescatar esta grabación */
    navigator.locks?.request('tlacua-graba', () => new Promise(ok => { this.libera = ok; }));
    await db.pon('trozos', { id, n: 0, nota: notaId, tipo: rec.mimeType, fecha, blob: null });
    rec.ondataavailable = e => { if (e.data.size) { const n = ++this.n, s = this.segundos(); this.cola = this.cola.then(() => db.pon('trozos', { id, n, s, blob: e.data })).catch(() => this.op.error('No se pudo guardar el audio: el espacio está lleno')); } };
    rec.onstop = async () => { const dur = this.durFin; flujo.getTracks().forEach(t => t.stop()); clearInterval(this.t); this.bloqueo?.release?.().catch(() => {}); await this.cola; const a = await une(id, dur); this.libera?.(); this.op.fin(a, notaId); };
    flujo.getAudioTracks()[0].onended = () => this.termina();
    rec.start(5000); this.t = setInterval(() => this.op.tic(this.segundos()), 500); this.op.tic(0);
    this.despierta(); this.vis ||= (document.addEventListener('visibilitychange', () => { if (!document.hidden && this.rec) this.despierta(); }), true);
  }
  async despierta() { try { this.bloqueo = await navigator.wakeLock?.request('screen'); } catch { /* sin permiso: la pantalla puede apagarse */ } }
  termina() { if (!this.rec) return; this.durFin = this.segundos(); const r = this.rec; this.rec = null; if (r.state !== 'inactive') r.stop(); }
}
async function une(id, dur) {
  const l = await db.trozos(id), cab = l.find(x => x.n === 0), p = l.filter(x => x.n > 0).sort((a, b) => a.n - b.n);
  if (!p.length) { await db.quitaTrozos(id); return null; }
  const blob = new Blob(p.map(x => x.blob), { type: cab?.tipo || p[0].blob.type });
  await db.pon('medios', { id, tipo: blob.type, blob, creado: cab?.fecha || Date.now() }); await db.quitaTrozos(id);
  return { id, nota: cab?.nota, nombre: 'Grabación', dur: dur ?? p.at(-1).s ?? 0, fecha: cab?.fecha || Date.now() };
}
/* grabaciones que quedaron a medias porque la app se cerró */
export async function recupera() {
  if (!navigator.locks) return rescata();
  return navigator.locks.request('tlacua-graba', { ifAvailable: true }, c => c ? rescata() : []);
}
async function rescata() { const ids = [...new Set((await db.claves('trozos')).map(k => k[0]))], r = []; for (const id of ids) { const a = await une(id); if (a) r.push(a); } return r; }
