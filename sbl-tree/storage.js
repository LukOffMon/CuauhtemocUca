/* Copias de AstraTree. Las claves locales originales siguen en su formato anterior. */
(function(root){
'use strict';
const object = x => x && typeof x === 'object' && !Array.isArray(x);
const strings = x => Array.isArray(x) && x.every(v => typeof v === 'string');
const profile = x => object(x) && Number.isInteger(+x.level) && +x.level >= 0 && +x.level <= 3 && Number.isInteger(+x.days) && +x.days >= 1 && +x.days <= 7 &&
  (!x.equip || ['gym','casa'].includes(x.equip)) && (!x.planVersion || Number.isSafeInteger(x.planVersion)) &&
  (!x.swaps || object(x.swaps) && Object.values(x.swaps).every(n => typeof n === 'string'));
function valid(k, x){
  if(k === 'profile' || k === 'start') return profile(x);
  if(k === 'profile-prev') return x === null || profile(x);
  if(k === 'plan-prev') return object(x) && profile(x.profile) && Number.isSafeInteger(x.version);
  if(k === 'unavail') return object(x) && strings(x.list) && Number.isFinite(x.at);
  if(k === 'gym') return object(x) && strings(x.no) && strings(x.yes) && (!x.auto || strings(x.auto)) && (!x.mine || strings(x.mine));
  if(k === 'etapa') return object(x) && Number.isInteger(x.id) && x.id >= 1 && x.id <= 15;
  if(k === 'own') return object(x) && Array.isArray(x.list) && x.list.every(r => object(r) && typeof r.name === 'string' && typeof r.id === 'string' && Array.isArray(r.days) &&
    r.days.every(d => object(d) && Array.isArray(d.ex) && d.ex.every(e => object(e) && typeof e.n === 'string' && +e.sets > 0)));
  if(['fav','exfav','recent','vidfav','vidseen','cmp'].includes(k)) return strings(x) && (k !== 'cmp' || x.length === 2);
  if(['calc','calc2','plan34','vidrev','vf','foco'].includes(k)) return object(x);
  if(['tech','evf'].includes(k) || /^(st|dom)-/.test(k)) return typeof x === 'boolean';
  if(['quiz-best','ev-freq'].includes(k)) return Number.isFinite(+x);
  return ['lib-v','ev-text','au-f','enl','hm','theme'].includes(k) ? typeof x === 'string' : k === 'learned' && (object(x) || strings(x));
}
const invalid = () => new Error('Copia incompatible o dañada. Se conservan tus datos locales.');
function decode(raw){
  let obj; try{ obj = JSON.parse(raw); }catch(e){ throw invalid(); }
  /* v1 era directamente el mapa de claves sbl-. */
  const data = object(obj) && obj.version === 2 && obj.app === 'sbl' ? obj.data : obj;
  if(!object(data) || !Object.keys(data).length) throw invalid();
  for(const [k, v] of Object.entries(data)){
    if(!k.startsWith('sbl-') || typeof v !== 'string') throw invalid();
    try{ if(!valid(k.slice(4), JSON.parse(v))) throw invalid(); }catch(e){ throw invalid(); }
  }
  return data;
}
const backup = 'astratree-respaldo', pending = 'astratree-restaurando';
function create(storage, notify = () => {}, saved = () => {}){
  const failed = new Set();
  function report(k, msg){ failed.add(k); notify(msg); return false; }
  function get(k, d){
    try{ const v = storage().getItem('sbl-' + k); return v == null ? d : JSON.parse(v); }
    catch(e){ report(k, 'No se pudo leer el almacenamiento local. Revisa el acceso y recarga la página.'); return d; }
  }
  function set(k, value){
    const next = k === 'profile' ? {...value, planVersion: (+value.planVersion || 0) + 1} : value;
    try{
      const ls = storage(); if(ls.getItem(pending)) throw invalid();
      ls.setItem('sbl-' + k, JSON.stringify(next));
    }catch(e){ return report(k, 'No se guardó el cambio. Revisa el espacio y el permiso de almacenamiento y vuelve a intentarlo.'); }
    if(k === 'profile') value.planVersion = next.planVersion;
    failed.delete(k); saved(); return true;
  }
  function collect(){
    const ls = storage(), data = {}, keys = [];
    if(failed.size || ls.getItem(pending)) throw new Error('Hay cambios pendientes de guardar en este dispositivo.');
    for(let i = 0; i < ls.length; i++){ const k = ls.key(i); if(k && k.startsWith('sbl-')) keys.push(k); }
    if(!keys.length) return null;
    for(const k of keys.sort()) data[k] = ls.getItem(k);
    const raw = JSON.stringify({app: 'sbl', version: 2, data}); decode(raw); return raw;
  }
  function recover(){
    const ls = storage(), raw = ls.getItem(pending); if(!raw) return;
    const keys = JSON.parse(raw), before = JSON.parse(ls.getItem(backup));
    if(!strings(keys) || !object(before) || keys.some(k => !k.startsWith('sbl-'))) throw invalid();
    /* Solo se retiran claves introducidas por esta operación fallida. */
    for(const k of keys) if(!(k in before)) ls.removeItem(k);
    for(const k of keys) if(k in before && ls.getItem(k) !== before[k]) ls.setItem(k, before[k]);
    ls.removeItem(pending);
  }
  function apply(raw){
    const data = decode(raw), ls = storage(), local = collect(), before = local ? decode(local) : {};
    const keys = Object.keys(data).filter(k => data[k] !== before[k]);
    if(!keys.length) return true;
    try{
      ls.setItem(backup, JSON.stringify(before));
      ls.setItem(pending, JSON.stringify(keys));
      for(const k of keys) ls.setItem(k, data[k]);
      ls.removeItem(pending);
      return true;
    }catch(e){
      try{ recover(); }catch(err){ throw new Error('Restauración interrumpida. Libera espacio y recarga para recuperar la copia local.'); }
      throw new Error('No se pudo restaurar. Revisa el espacio disponible. Se mantuvo la copia local.');
    }
  }
  return {get, set, collect, apply, recover, failed, validate: decode,
    isEmpty: raw => !Object.keys(decode(raw)).some(k => !['sbl-theme','sbl-recent','sbl-tech','sbl-evf','sbl-lib-v'].includes(k))};
}
root.SBLStorage = {create, decode};
})(typeof window !== 'undefined' ? window : globalThis);
