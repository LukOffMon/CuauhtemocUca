import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import '../storage.js';

function memory(data = {}){
  const map = new Map(Object.entries(data));
  return {get length(){ return map.size; }, key:i=>[...map.keys()][i], getItem:k=>map.get(k) ?? null,
    setItem:(k,v)=>map.set(k,v), removeItem:k=>map.delete(k)};
}
const legacy = {'sbl-profile':JSON.stringify({level:0,days:3}), 'sbl-fav':'["antes"]'};
const next = {'sbl-profile':JSON.stringify({level:2,days:4}), 'sbl-exfav':'["nuevo"]'};
test('AT-33 | lee la copia anterior, preserva ausentes y respalda antes de escribir', () => {
  const ls = memory({...legacy,otra:'intacta'}), s = SBLStorage.create(()=>ls);
  assert.ok(s.apply(JSON.stringify(next))); assert.deepEqual(s.get('fav'),['antes']);
  assert.equal(s.get('profile').level,2); assert.equal(ls.getItem('otra'),'intacta');
  assert.deepEqual(JSON.parse(ls.getItem('astratree-respaldo')),legacy);
  const saved = s.collect(); assert.equal(JSON.parse(saved).version,2);
  assert.ok(s.apply(saved)); assert.equal(s.collect(),saved);
});
test('AT-33 | rechaza claves ajenas, versiones desconocidas y estructuras dañadas antes de tocar el estado', () => {
  const ls = memory(legacy), s = SBLStorage.create(()=>ls), before = s.collect();
  for(const x of [null,{},[],{version:3,data:next},{...next,extra:'true'},{...next,'sbl-profile':'null'},{'sbl-own':'{"list":[{}]}'},{'sbl-unavail':'{}'},{'sbl-fav':'{'}]){
    assert.throws(()=>s.apply(JSON.stringify(x))); assert.equal(s.collect(),before); assert.equal(ls.getItem('astratree-respaldo'),null);
  }
});
test('AT-33 | almacenamiento bloqueado, cuota y restauración interrumpida', () => {
  const ls = memory(legacy), messages = [], s = SBLStorage.create(()=>ls,m=>messages.push(m)), before = s.collect(), write = ls.setItem;
  const blocked = SBLStorage.create(()=>{throw Error('denegado');},m=>messages.push(m));
  assert.equal(blocked.set('fav',[]),false); assert.throws(()=>blocked.collect());
  ls.setItem = (k,v)=>{ if(k === 'sbl-exfav') throw Error('cuota'); write(k,v); };
  assert.throws(()=>s.apply(JSON.stringify(next))); assert.equal(s.collect(),before);
  assert.equal(s.set('exfav',['prueba']),false); assert.equal(messages.length,2); assert.throws(()=>s.collect());
  ls.setItem = write; write('astratree-restaurando', JSON.stringify(Object.keys(next)));
  for(const [k,v] of Object.entries(next)) write(k,v);
  const reloaded = SBLStorage.create(()=>ls); reloaded.recover(); assert.equal(reloaded.collect(),before);
});
const source = fs.readFileSync(new URL('../../cuenta/cuenta.js',import.meta.url),'utf8');
function account(){
  const ls = memory({...legacy,'cu-session':JSON.stringify({token:'simulado'})}), store = SBLStorage.create(()=>ls);
  let respond = ()=>{throw Error('red');}, choose;
  const dialog = {addEventListener(_,fn){ choose = k => fn({target:{closest:()=>({dataset:{k}})}}); }};
  const document = {getElementById:()=>true, createElement:()=>({firstElementChild:dialog,addEventListener(){},remove(){},setAttribute(){}}), body:{appendChild(){}}};
  const ctx = {window:{}, localStorage:ls, document, addEventListener(){}, setTimeout(){},setInterval(){},clearInterval(){},
    fetch:async (url,{body})=>({ok:true,json:async()=>respond(url,JSON.parse(body))})};
  vm.runInNewContext(source,ctx); const cu = ctx.window.Cuenta;
  cu.init({app:'sbl',label:'Prueba',...store});
  return {cu,ls,store,respond:fn=>respond=fn,choose:k=>choose(k)};
}
test('AT-33 | la cuenta no anuncia éxito con red caída ni marca una copia inválida como sincronizada', async () => {
  const a = account(), before = a.store.collect();
  await assert.rejects(a.cu.sync()); assert.match(a.cu.status,/pendiente/);
  a.respond(()=>({updated_at:'v1',data:'{}'})); await assert.rejects(a.cu.sync());
  assert.equal(a.store.collect(), before); assert.equal(a.ls.getItem('cu-sync-sbl'),null);
  a.respond(()=>({updated_at:'v1',data:before})); assert.equal(await a.cu.sync(),'igual');
  a.cu.local(false); assert.equal(a.cu.status,'sin guardar');
  a.cu.local(); assert.equal(a.cu.status,'guardado local, pendiente');
  a.store.set('fav',['local']); a.respond(()=>{throw Error('red');});
  await assert.rejects(a.cu.push()); assert.match(a.cu.status,/pendiente/);
  assert.deepEqual(a.store.get('fav'),['local']);
});
test('AT-33 | si el adaptador no guarda la copia, no se confirma la sincronización', async () => {
  const a = account(), before = a.store.collect();
  a.cu.init({app:'sbl',label:'Prueba',...a.store, isEmpty:raw=>raw===before, apply:()=>false});
  a.respond(()=>({updated_at:'v2',data:JSON.stringify(next)}));
  await assert.rejects(a.cu.sync(),/no se guardó/); assert.match(a.cu.status,/pendiente/);
  assert.equal(a.store.collect(), before); assert.equal(a.ls.getItem('cu-sync-sbl'),null);
});
test('AT-33 | conflicto simulado conserva ambos lados hasta elegir y comprueba la versión remota', async () => {
  const a = account(), first = a.store.collect();
  a.respond(()=>({updated_at:'v1',data:first})); await a.cu.sync(); a.store.set('fav',['local']);
  let upload;
  a.respond((url,body)=>{ if(url.endsWith('cu_load')) return {updated_at:'v2',data:JSON.stringify(next)};
    upload = body; return {updated_at:'v3'}; });
  const pending = a.cu.sync(); await new Promise(r=>setImmediate(r));
  assert.equal(a.cu.status,'conflicto'); assert.equal(upload,undefined);
  assert.deepEqual(a.store.get('fav'),['local']); await a.choose('local'); assert.equal(await pending,'local');
  assert.equal(upload.p_base,'v2'); assert.equal(a.cu.status,'sincronizado');
});
