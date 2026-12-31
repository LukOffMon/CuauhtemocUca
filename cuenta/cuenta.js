/* Cuenta compartida de Astra Hik's, SBL~Tree y ArticFit (Supabase, sin correo).
   - Crear cuenta: usuario + contraseña + 3 preguntas de seguridad (las respuestas se guardan cifradas con bcrypt en el servidor).
   - Recuperar: usuario → sus 3 preguntas → las 3 respuestas + contraseña nueva. Cierra todas las sesiones anteriores.
   - Sincroniza los datos de cada app como gzip (≈10–20 % del JSON) en una sola fila por app; solo sube si algo cambió.
   - Conflictos: si la nube y este dispositivo cambiaron desde la última sincronización, se pregunta cuál conservar.
   Uso en cada app:  Cuenta.init({app: 'astra', label: "Astra Hik's", mount: '#selector', collect: () => '…json…', apply: json => {…}});
   La sesión vive en localStorage («cu-session») y la comparten las tres apps (mismo sitio). */
(function(root){ 'use strict';
const URL = 'https://lsvyryanshcuysowlysp.supabase.co/rest/v1/rpc/', KEY = 'sb_publishable_MPgftgcKT-VTt9KxGRVP7A_K4d8r3vT';
const QUESTIONS = ['¿Cómo se llamaba tu primera mascota?', '¿En qué ciudad nació tu mamá?', '¿Cuál era tu comida favorita de niño?', '¿Cómo se llamaba tu primer maestro o maestra?',
  '¿Cuál es el segundo nombre de tu papá?', '¿En qué calle vivías a los 10 años?', '¿Cuál fue tu primer trabajo?', '¿Cómo se llamaba tu mejor amigo de la primaria?',
  '¿Cuál fue el primer concierto al que fuiste?', '¿Qué deporte practicabas de niño?', '¿Cuál es tu película favorita de la infancia?', '¿Cómo apodaban a tu abuelo o abuela?'];
const MSG = {credenciales: 'Usuario o contraseña incorrectos.', demasiados_intentos: 'Demasiados intentos. Espera 15 minutos y vuelve a intentar.', usuario_ocupado: 'Ese usuario ya existe. Elige otro.',
  usuario_invalido: 'El usuario debe tener 3 a 24 caracteres: letras, números, punto, guion o guion bajo, sin espacios.', contrasena_invalida: 'La contraseña debe tener entre 8 y 72 caracteres.',
  preguntas_invalidas: 'Elige 3 preguntas distintas y responde cada una (mínimo 2 letras).', respuestas: 'Alguna respuesta no coincide.', usuario_no_existe: 'No existe ese usuario.',
  sesion_invalida: 'Tu sesión venció. Entra de nuevo.', datos_muy_grandes: 'Tus datos superan 3 MB comprimidos: descarga un respaldo y limpia la papelera.', red: 'Sin conexión con el servidor. Tus datos siguen guardados en este dispositivo.'};
const ls = {get(k, d){ try{ const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); }catch(e){ return d; } }, set(k, v){ try{ v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } }};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
async function rpc(fn, args){
  let r; try{ r = await fetch(URL + fn, {method: 'POST', headers: {apikey: KEY, 'Content-Type': 'application/json'}, body: JSON.stringify(args)}); }catch(e){ throw new Error('red'); }
  const j = await r.json().catch(() => { throw new Error('red'); });
  if(!r.ok){ const m = j && j.message; if(m === 'sesion_invalida') session(null); throw new Error(m || 'red'); }
  if(j && j.error) throw new Error(j.error);
  if(j === null && fn === 'cu_save') throw new Error('red');
  return j;
}
/* compresión: gzip nativo del navegador; si no existe, JSON plano */
const canGz = typeof CompressionStream !== 'undefined';
async function gz(text){ const s = new Blob([text]).stream().pipeThrough(new CompressionStream('gzip')); const b = new Uint8Array(await new Response(s).arrayBuffer()); let bin = ''; for(let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(bin); }
async function ungz(b64){ const bin = atob(b64), b = new Uint8Array(bin.length); for(let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); const s = new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip')); return await new Response(s).text(); }
/* huella rápida para saber si algo cambió (cyrb53) */
function hash(str){ let h1 = 0xdeadbeef, h2 = 0x41c6ce57; for(let i = 0, ch; i < str.length; i++){ ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36); }
const session = v => { if(v === undefined) return ls.get('cu-session', null); if(!ls.set('cu-session', v)){ status('sin guardar'); return false; } emit(); return true; };
let A = null, busy = false, timer = 0, listeners = [];
const emit = () => { listeners.forEach(f => { try{ f(state()); }catch(e){} }); paintButton(); };
const meta = () => ls.get('cu-sync-' + A.app, {base: null, hash: null, at: 0});
const setMeta = m => localStorage.setItem('cu-sync-' + A.app, JSON.stringify(Object.assign(meta(), m)));
function state(){ const s = session(), m = A ? meta() : {}; return {user: s && s.username, app: A && A.app, lastSync: m.at || 0, status: Cuenta.status}; }

/* ---------- sincronización ---------- */
function status(value){ Cuenta.status = value; paintButton(); }
function pending(e){ status(e.message === 'red' ? 'pendiente, sin conexión' : 'pendiente'); }
async function pull(force){
  const s = session(); if(!s || !A || busy) return false;
  try{
    const row = await rpc('cu_load', {p_token: s.token, p_app: A.app});
    if(!session() || session().token !== s.token || busy) return false;
    const local = A.collect() || '', m = meta(), lh = hash(local);
    if(!row){ if(local && local.length > 2) return push(true); status('sin datos'); return false; }
    if(!row.data || !row.updated_at) throw new Error('La copia recibida está incompleta.');
    const remote = row.enc === 'gz' ? await ungz(row.data) : row.data;
    if(A.validate) A.validate(remote);
    if((A.collect() || '') !== local || busy) return false;
    if(remote === local){ setMeta({base: row.updated_at, hash: lh, at: Date.now()}); status('sincronizado'); return 'igual'; }
    const empty = x => !x || x.length < 3 || (A.isEmpty ? A.isEmpty(x) : false), lEmpty = empty(local), rEmpty = empty(remote);
    if(!force && lEmpty && !rEmpty) force = 'remote';
    const localChanged = m.hash ? lh !== m.hash : !lEmpty, remoteChanged = m.base !== row.updated_at;
    if(force === 'remote' || (remoteChanged && !localChanged && !rEmpty)){
      if(A.apply(remote) === false) throw new Error('La copia no se guardó en el dispositivo.');
      const restored = A.collect(); if(!restored) throw new Error('No se pudo comprobar el guardado local.');
      setMeta({base: row.updated_at, hash: hash(remote), at: Date.now()});
      if(restored !== remote){ status('pendiente'); return push(true); }
      status('sincronizado'); toast(`${A.label}: datos traídos de tu cuenta`); return 'remoto';
    }
    if(force === 'local' || !remoteChanged || rEmpty && !lEmpty) return push(true, row.updated_at);
    return conflict(row.updated_at);
  }catch(e){ pending(e); throw e; }
}
async function push(force, base){
  const s = session(); if(!s || !A || busy) return false;
  busy = true;
  try{
    const local = A.collect() || ''; if(!local) return false;
    const lh = hash(local), m = meta();
    if(!force && !m.base){ busy = false; return pull(); }
    if(!force && lh === m.hash) return 'igual';
    status('guardando');
    const enc = canGz ? 'gz' : 'json', data = canGz ? await gz(local) : local;
    const r = await rpc('cu_save', {p_token: s.token, p_app: A.app, p_data: data, p_enc: enc, p_raw: local.length, p_base: base || m.base});
    if(!session() || session().token !== s.token) return false;
    if(r.conflict){ busy = false; return conflict(r.updated_at); }
    if(!r.updated_at) throw new Error('Falta la confirmación de guardado.');
    setMeta({base: r.updated_at, hash: lh, at: Date.now()});
    if(A.collect() !== local){ status('pendiente'); return false; }
    status('sincronizado'); return 'local';
  }catch(e){ pending(e); if(e.message === 'sesion_invalida') toast(MSG.sesion_invalida); throw e; }
  finally{ busy = false; paintButton(); }
}
function conflict(remoteAt){
  status('conflicto');
  return new Promise((res, reject) => {
    const d = modal(`<h2>Tus datos de ${esc(A.label)} no coinciden</h2>
      <p>Cambiaron en tu cuenta (último guardado ${esc(fmt(remoteAt))}) y también en este dispositivo. Elige cuáles conservar; los otros se reemplazan.</p>
      <div class="cu-row"><button class="cu-btn" data-k="remote">Usar los de mi cuenta</button><button class="cu-btn ghost" data-k="local">Usar los de este dispositivo</button></div>
      <p class="cu-mut">Consejo: si no estás seguro, descarga antes un respaldo desde la app.</p>`, true);
    d.addEventListener('click', async e => { const k = e.target.closest('[data-k]')?.dataset.k; if(!k) return; close();
      try{ res(await (k === 'remote' ? pull('remote') : push(true, remoteAt))); }catch(err){ reject(err); } });
  });
}
const autoPush = () => push().catch(() => {});
function schedule(){ clearInterval(timer); if(!session()) return; timer = setInterval(autoPush, 20000); }
addEventListener('visibilitychange', () => { if(!A || !session()) return; if(document.hidden) autoPush(); else pull().catch(() => {}); });
addEventListener('pagehide', () => { if(A && session()) autoPush(); });

/* ---------- interfaz ---------- */
const fmt = t => { try{ return new Date(t).toLocaleString('es-MX', {dateStyle: 'medium', timeStyle: 'short'}); }catch(e){ return String(t); } };
const CSS = `.cu-ov{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9999;display:grid;place-items:end center;padding:0}
@media (min-width:640px){.cu-ov{place-items:center;padding:16px}}
.cu-dlg{background:var(--surface,#fff);color:var(--fg,#111);width:min(520px,100%);max-height:92vh;overflow:auto;border-radius:18px 18px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom));box-shadow:0 10px 40px rgba(0,0,0,.35);font:15px/1.45 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}
@media (min-width:640px){.cu-dlg{border-radius:18px}}
.cu-dlg h2{margin:0 0 8px;font-size:20px}.cu-dlg p{margin:6px 0}.cu-mut{color:var(--muted,#667);font-size:13px}
.cu-tabs{display:flex;gap:6px;margin:0 0 12px;flex-wrap:wrap}.cu-tabs button{flex:1;min-height:40px;border-radius:999px;border:1px solid var(--line,#ccd);background:transparent;color:inherit;font-weight:700}
.cu-tabs button[aria-pressed=true]{background:var(--accent,var(--leaf,#1f8f4e));color:var(--ink,#fff);border-color:transparent}
.cu-f{display:grid;gap:10px}.cu-f label{display:grid;gap:4px;font-size:13px;font-weight:700;color:var(--muted,#556)}
.cu-f input,.cu-f select{min-height:46px;border-radius:11px;border:1px solid var(--line,#ccd);background:var(--bg,#f6f7f6);color:var(--fg,#111);padding:9px 12px;font-size:16px;width:100%}
.cu-btn{min-height:46px;border-radius:11px;border:0;background:var(--accent,var(--leaf,#1f8f4e));color:var(--ink,#fff);font-weight:800;font-size:15px;padding:10px 14px;cursor:pointer;width:100%}
.cu-btn.ghost{background:transparent;color:inherit;border:1px solid var(--line,#ccd)}.cu-btn:disabled{opacity:.6}
.cu-row{display:flex;gap:8px;flex-wrap:wrap}.cu-row>*{flex:1 1 160px}.cu-err{color:#c0392b;font-weight:700;font-size:13.5px;min-height:1em}.cu-ok{color:#1f8f4e;font-weight:700}
.cu-x{float:right;border:0;background:transparent;color:inherit;font-size:22px;min-width:44px;min-height:44px;margin:-8px -6px 0 0;cursor:pointer}
.cu-q{border:1px solid var(--line,#ccd);border-radius:12px;padding:10px;display:grid;gap:8px}
.cu-meter{height:6px;border-radius:4px;background:var(--line,#dde);overflow:hidden}.cu-meter i{display:block;height:100%;width:0;background:#c0392b;transition:width .2s}
.cu-pill{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:6px 11px;border-radius:999px;border:1px solid var(--line,#ccd);background:var(--surface,transparent);color:inherit;font-weight:700;font-size:12.5px;cursor:pointer;white-space:nowrap}
.cu-pill .dot{width:8px;height:8px;border-radius:50%;background:#999}.cu-pill .dot.ok{background:#2ecc71}.cu-pill .dot.wait{background:#f1c40f}.cu-pill .dot.bad{background:#e74c3c}
.cu-toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);background:#111;color:#fff;padding:10px 16px;border-radius:12px;z-index:10000;font:600 14px system-ui;max-width:90vw}`;
function css(){ if(document.getElementById('cu-css')) return; const s = document.createElement('style'); s.id = 'cu-css'; s.textContent = CSS; document.head.appendChild(s); }
function toast(t){ const d = document.createElement('div'); d.className = 'cu-toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2800); }
let ov = null, back = null;
function close(){ if(ov){ ov.remove(); ov = null; back?.focus?.(); } }
function modal(html, sticky){ const from = ov ? back : document.activeElement; close(); back = from; css(); ov = document.createElement('div'); ov.className = 'cu-ov';
  ov.innerHTML = `<div class="cu-dlg" role="dialog" aria-modal="true" aria-label="Cuenta">${sticky ? '' : '<button class="cu-x" aria-label="Cerrar" data-x>×</button>'}${html}</div>`;
  ov.addEventListener('click', e => { if(!sticky && (e.target === ov || e.target.closest('[data-x]'))) close(); });
  ov.addEventListener('keydown', e => { if(e.key === 'Escape' && !sticky){ e.stopPropagation(); return close(); } if(e.key !== 'Tab') return;
    const f = [...ov.querySelectorAll('button,input,select,textarea,a[href]')].filter(x => !x.disabled && x.offsetParent), a = f[0], z = f[f.length - 1]; if(!a) return;
    if(e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); } });
  document.body.appendChild(ov); setTimeout(() => ov && ov.querySelector('input,button:not([data-x])')?.focus(), 30); return ov.firstElementChild; }
function strength(p){ let s = 0; if(p.length >= 8) s++; if(p.length >= 12) s++; if(/[a-z]/.test(p) && /[A-Z]/.test(p)) s++; if(/\d/.test(p)) s++; if(/[^A-Za-z0-9]/.test(p)) s++; return s; }
const qSel = (i, val) => `<div class="cu-q"><label>Pregunta ${i + 1}<select data-q="${i}">${QUESTIONS.map(q => `<option ${q === val ? 'selected' : ''}>${esc(q)}</option>`).join('')}<option value="__">Escribir mi propia pregunta…</option></select></label>
  <input data-qc="${i}" placeholder="Tu pregunta" hidden maxlength="140"><label>Respuesta ${i + 1}<input data-a="${i}" autocomplete="off" maxlength="100" placeholder="Fácil de recordar, difícil de adivinar"></label></div>`;
function open(tab){
  const s = session();
  if(s) return account();
  tab = tab || 'entrar';
  const d = modal(`<h2>Tu cuenta</h2><p class="cu-mut">Una sola cuenta para Astra Hik's, SBL~Tree y ArticFit. Sin correo: solo usuario, contraseña y 3 preguntas para recuperarla.</p>
    <div class="cu-tabs" role="tablist">${[['entrar', 'Entrar'], ['crear', 'Crear cuenta'], ['recuperar', 'Recuperar']].map(([k, l]) => `<button role="tab" data-tab="${k}" aria-pressed="${k === tab}">${l}</button>`).join('')}</div><div id="cu-body"></div>`);
  d.addEventListener('click', e => { const t = e.target.closest('[data-tab]'); if(t) open(t.dataset.tab); });
  const b = d.querySelector('#cu-body');
  if(tab === 'entrar'){
    b.innerHTML = `<form class="cu-f" id="cu-in"><label>Usuario<input name="u" autocomplete="username" autocapitalize="none" spellcheck="false" required></label><label>Contraseña<input name="p" type="password" autocomplete="current-password" required></label>
      <div class="cu-err" id="cu-e"></div><button class="cu-btn">Entrar</button><p class="cu-mut">¿Olvidaste tu contraseña? Usa la pestaña «Recuperar».</p></form>`;
    b.querySelector('form').addEventListener('submit', e => { e.preventDefault(); const f = e.target; go(f, () => rpc('cu_login', {p_user: f.u.value, p_pass: f.p.value})); });
  }
  if(tab === 'crear'){
    b.innerHTML = `<form class="cu-f" id="cu-up"><label>Usuario<input name="u" autocomplete="username" autocapitalize="none" spellcheck="false" required pattern="[A-Za-z0-9_.\\-]{3,24}" placeholder="3 a 24: letras, números, . _ -"></label>
      <label>Contraseña<input name="p" type="password" autocomplete="new-password" required minlength="8" maxlength="72" placeholder="Mínimo 8 caracteres"></label><div class="cu-meter"><i></i></div>
      <label>Repite la contraseña<input name="p2" type="password" autocomplete="new-password" required></label>
      <p class="cu-mut"><b>Preguntas de seguridad.</b> Son la única forma de recuperar tu cuenta: elige respuestas que nadie pueda adivinar o buscar en tus redes. No importan mayúsculas ni acentos.</p>
      ${[0, 1, 2].map(i => qSel(i, QUESTIONS[i * 3])).join('')}
      <div class="cu-err" id="cu-e"></div><button class="cu-btn">Crear cuenta</button>
      <p class="cu-mut">Tus datos de esta app se suben comprimidos a tu cuenta y se sincronizan en tus dispositivos. Las contraseñas y respuestas se guardan cifradas (bcrypt); nadie puede leerlas.</p></form>`;
    const f = b.querySelector('form'), meter = b.querySelector('.cu-meter i');
    f.p.addEventListener('input', () => { const s = strength(f.p.value); meter.style.width = s * 20 + '%'; meter.style.background = s >= 4 ? '#2ecc71' : s >= 3 ? '#f1c40f' : '#e74c3c'; });
    f.addEventListener('change', e => { const i = e.target.dataset.q; if(i != null) f.querySelector(`[data-qc="${i}"]`).hidden = e.target.value !== '__'; });
    f.addEventListener('submit', e => { e.preventDefault(); const err = f.querySelector('#cu-e');
      if(f.p.value !== f.p2.value){ err.textContent = 'Las contraseñas no coinciden.'; return; }
      const q = [0, 1, 2].map(i => { const s = f.querySelector(`[data-q="${i}"]`); return s.value === '__' ? f.querySelector(`[data-qc="${i}"]`).value.trim() : s.value; }), a = [0, 1, 2].map(i => f.querySelector(`[data-a="${i}"]`).value.trim());
      if(new Set(q.map(x => x.toLowerCase())).size < 3){ err.textContent = MSG.preguntas_invalidas; return; }
      go(f, () => rpc('cu_signup', {p_user: f.u.value, p_pass: f.p.value, p_q: q, p_a: a}), true); });
  }
  if(tab === 'recuperar'){
    b.innerHTML = `<form class="cu-f" id="cu-r1"><label>Usuario<input name="u" autocapitalize="none" spellcheck="false" required></label><div class="cu-err" id="cu-e"></div><button class="cu-btn">Ver mis preguntas</button></form><div id="cu-r2"></div>`;
    b.querySelector('form').addEventListener('submit', async e => { e.preventDefault(); const f = e.target, err = f.querySelector('#cu-e'), btn = f.querySelector('button'); btn.disabled = true; err.textContent = '';
      try{ const r = await rpc('cu_questions', {p_user: f.u.value}); const u = f.u.value;
        b.querySelector('#cu-r2').innerHTML = `<form class="cu-f" style="margin-top:12px">${r.q.map((q, i) => `<label>${esc(q)}<input data-a="${i}" autocomplete="off" required></label>`).join('')}
          <label>Contraseña nueva<input name="p" type="password" autocomplete="new-password" minlength="8" maxlength="72" required></label><div class="cu-err" id="cu-e2"></div><button class="cu-btn">Cambiar contraseña y entrar</button>
          <p class="cu-mut">Tienes 5 intentos por hora. Al recuperarla se cierran tus sesiones en otros dispositivos.</p></form>`;
        const f2 = b.querySelector('#cu-r2 form'); f2.addEventListener('submit', ev => { ev.preventDefault(); const a = [0, 1, 2].map(i => f2.querySelector(`[data-a="${i}"]`).value);
          go(f2, () => rpc('cu_recover', {p_user: u, p_a: a, p_new: f2.p.value}), false, '#cu-e2'); });
        f2.querySelector('input').focus();
      }catch(x){ err.textContent = MSG[x.message] || x.message; } btn.disabled = false; });
  }
}
async function go(form, call, isNew, errSel){
  const err = form.querySelector(errSel || '#cu-e'), btn = form.querySelector('.cu-btn'); btn.disabled = true; err.textContent = '';
  try{ const r = await call(); if(!session({token: r.token, username: r.username})) throw new Error('No se pudo guardar la sesión en el dispositivo.'); schedule();
    if(A){ setMeta({base: null, hash: null}); const res = await pull().catch(x => { toast(MSG[x.message] || 'No se pudo sincronizar todavía'); }); }
    close(); toast(isNew ? `Cuenta creada: hola, ${r.username}` : `Hola, ${r.username}`); emit();
  }catch(x){ err.textContent = MSG[x.message] || 'Algo falló: ' + x.message; }
  btn.disabled = false;
}
async function account(){
  const s = session(); let me = null; try{ me = await rpc('cu_me', {p_token: s.token}); }catch(e){ if(e.message === 'sesion_invalida'){ toast(MSG.sesion_invalida); return open('entrar'); } }
  const kb = n => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB', NAMES = {astra: "Astra Hik's", sbl: 'SBL~Tree', articfit: 'ArticFit'};
  const d = modal(`<h2>Hola, ${esc(s.username)}</h2>
    <p class="cu-mut">Una cuenta para Astra Hik's, SBL~Tree y ArticFit.${me ? ` Creada el ${esc(fmt(me.created_at))}.` : ' Sin conexión: se sincroniza al volver.'}</p>
    ${me ? `<table style="width:100%;font-size:13.5px;border-collapse:collapse;margin:8px 0">${me.apps.length ? me.apps.map(x => `<tr><td style="padding:4px 0">${esc(NAMES[x.app] || x.app)}</td><td>${kb(x.bytes)} <span class="cu-mut">(de ${kb(x.raw)})</span></td><td class="cu-mut">${esc(fmt(x.updated_at))}</td></tr>`).join('') : '<tr><td class="cu-mut">Todavía no hay datos guardados.</td></tr>'}</table>` : ''}
    ${A ? `<div class="cu-row"><button class="cu-btn" data-a="sync">Sincronizar ${esc(A.label)} ahora</button></div>` : ''}
    <details style="margin-top:10px"><summary><b>Cambiar contraseña</b></summary><form class="cu-f" data-f="pass" style="margin-top:8px"><label>Contraseña actual<input name="o" type="password" autocomplete="current-password" required></label><label>Nueva<input name="n" type="password" autocomplete="new-password" minlength="8" maxlength="72" required></label><div class="cu-err" id="cu-e"></div><button class="cu-btn">Cambiar</button></form></details>
    <details style="margin-top:6px"><summary><b>Cambiar preguntas de seguridad</b></summary><form class="cu-f" data-f="q" style="margin-top:8px">${[0, 1, 2].map(i => qSel(i, (me && me.q[i] && QUESTIONS.includes(me.q[i])) ? me.q[i] : QUESTIONS[i * 3])).join('')}<label>Contraseña actual<input name="o" type="password" required></label><div class="cu-err" id="cu-e3"></div><button class="cu-btn">Guardar preguntas</button></form></details>
    <details style="margin-top:6px"><summary><b>Eliminar cuenta</b></summary><form class="cu-f" data-f="del" style="margin-top:8px"><p class="cu-mut">Borra la cuenta y los datos guardados en la nube de las tres apps. Lo que está en este dispositivo no se toca.</p><label>Contraseña<input name="o" type="password" required></label><div class="cu-err" id="cu-e4"></div><button class="cu-btn" style="background:#c0392b">Eliminar para siempre</button></form></details>
    <div class="cu-row" style="margin-top:12px"><button class="cu-btn ghost" data-a="out">Cerrar sesión</button></div>
    <p class="cu-mut" id="cu-st">${A ? `${esc(Cuenta.status || 'Guardado local')}. Última sincronización: ${meta().at ? esc(fmt(meta().at)) : 'nunca'}.` : ''}</p>`);
  d.addEventListener('click', async e => { const a = e.target.closest('[data-a]')?.dataset.a;
    if(a === 'sync'){ e.target.disabled = true; try{ const r = await pull(); if(!r) throw new Error('Sincronización pendiente. Revisa el guardado local y vuelve a intentarlo.'); d.querySelector('#cu-st').innerHTML = `<span class="cu-ok">Sincronizado ${r === 'remoto' ? '(se trajeron datos de tu cuenta)' : ''}</span>`; }catch(x){ d.querySelector('#cu-st').textContent = MSG[x.message] || x.message; } e.target.disabled = false; }
    if(a === 'out'){ try{ await push(); }catch(x){} try{ await rpc('cu_logout', {p_token: s.token}); }catch(x){} if(!session(null)) return toast('No se pudo quitar la sesión local. Revisa el acceso al almacenamiento.'); clearInterval(timer); close(); toast('Sesión cerrada. Tus datos siguen en este dispositivo.'); } });
  d.addEventListener('change', e => { const i = e.target.dataset.q; if(i != null) e.target.closest('.cu-q').querySelector(`[data-qc="${i}"]`).hidden = e.target.value !== '__'; });
  d.addEventListener('submit', async e => { e.preventDefault(); const f = e.target, k = f.dataset.f, err = f.querySelector('.cu-err'), btn = f.querySelector('.cu-btn'); btn.disabled = true; err.textContent = '';
    try{
      if(k === 'pass'){ await rpc('cu_change_password', {p_token: s.token, p_old: f.o.value, p_new: f.n.value}); err.innerHTML = '<span class="cu-ok">Contraseña cambiada. Se cerraron tus otras sesiones.</span>'; f.reset(); }
      if(k === 'q'){ const q = [0, 1, 2].map(i => { const x = f.querySelector(`[data-q="${i}"]`); return x.value === '__' ? f.querySelector(`[data-qc="${i}"]`).value.trim() : x.value; }), an = [0, 1, 2].map(i => f.querySelector(`[data-a="${i}"]`).value.trim());
        await rpc('cu_change_questions', {p_token: s.token, p_pass: f.o.value, p_q: q, p_a: an}); err.innerHTML = '<span class="cu-ok">Preguntas actualizadas.</span>'; f.reset(); }
      if(k === 'del'){ if(!confirm('¿Eliminar tu cuenta y sus datos en la nube? No se puede deshacer.')){ btn.disabled = false; return; } await rpc('cu_delete_account', {p_token: s.token, p_pass: f.o.value}); session(null); close(); toast('Cuenta eliminada. Tus datos locales siguen aquí.'); return; }
    }catch(x){ err.textContent = MSG[x.message] || x.message; } btn.disabled = false; });
}
let btnEl = null;
function paintButton(){ if(!btnEl) return; const s = session(), st = Cuenta.status;
  btnEl.innerHTML = `<span class="dot ${!s ? '' : /^guardando|pendiente$/.test(st) ? 'wait' : st === 'sincronizado' ? 'ok' : 'bad'}"></span>${s ? esc(s.username) : 'Entrar'}`;
  btnEl.title = s ? `Cuenta: ${s.username}${st ? ' · ' + st : ''}` : 'Crea una cuenta para guardar tus datos en la nube'; btnEl.setAttribute('aria-label', s ? `Cuenta de ${s.username}` : 'Entrar o crear cuenta'); }
const Cuenta = {status: '', QUESTIONS,
  init(adapter){ A = adapter; css();
    if(adapter.mount){ const m = typeof adapter.mount === 'string' ? document.querySelector(adapter.mount) : adapter.mount;
      if(m){ btnEl = document.createElement('button'); btnEl.type = 'button'; btnEl.className = 'cu-pill ' + (adapter.btnClass || ''); btnEl.addEventListener('click', () => open()); adapter.before ? m.insertBefore(btnEl, adapter.before === true ? m.firstChild : m.querySelector(adapter.before)) : m.appendChild(btnEl); paintButton(); } }
    if(session()){ schedule(); setTimeout(() => pull().catch(() => {}), 1500); } },
  open, sync: () => pull(), local: (saved = true) => status(!saved ? 'sin guardar' : session() ? 'guardado local, pendiente' : 'guardado local'), push, pull, onChange(f){ listeners.push(f); }, get user(){ const s = session(); return s && s.username; },
  _rpc: rpc, _hash: hash};
root.Cuenta = Cuenta;
})(window);
