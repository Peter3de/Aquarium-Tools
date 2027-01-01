'use strict';
const assert=require('node:assert/strict');
const {validateFull,restoreWithRollback}=require('./reef-data-transfer-core.js');
const LOCAL=['reef-log','reef-tank','reef-charts','reef-view','reef-units','rc-prod','rc-vol','fav','own','vr','lt','reefdata','cph','reef-plan','fish-own','inv-own'];
const IDB=[{n:'coralprefs',s:'s',keys:['data']},{n:'reef-planner',s:'b',keys:['bg']},{n:'reef-fish',s:'p',keyed:true},{n:'reef-inverts',s:'p',keyed:true}];
const ours=k=>LOCAL.includes(k);
const valid=()=>({app:'reef-tools-data',version:2,exported:'2026-12-21T00:00:00.000Z',local:{'reef-log':'[]','reef-tank':'{}'},idb:{
  coralprefs:{data:{v:1}},'reef-planner':{bg:'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2Q=='},
  'reef-fish':{all:[{id:'f1',fish:'Clownfish',t:1,d:'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2Q=='}]},
  'reef-inverts':{all:[{id:'i1',invert:'Cleaner shrimp',t:2,d:'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2Q=='}]}
}});
let passed=0;
async function test(name,fn){try{await fn();passed++;console.log('PASS '+name)}catch(e){console.error('FAIL '+name+' — '+e.message);process.exitCode=1}}
function accepts(o){return validateFull(o,LOCAL,IDB,ours)}
function rejects(o,pattern){assert.throws(()=>accepts(o),pattern)}
(async()=>{
await test('accepts a complete v2 backup',()=>assert.equal(accepts(valid()),true));
await test('rejects wrong application marker',()=>{const o=valid();o.app='other';rejects(o,/Unsupported or incomplete/)});
await test('rejects unsupported backup version',()=>{const o=valid();o.version=3;rejects(o,/Unsupported or incomplete/)});
await test('rejects malformed local data map',()=>{const o=valid();o.local=[];rejects(o,/Unsupported or incomplete/)});
await test('rejects unknown local storage keys',()=>{const o=valid();o.local['user-secret']='x';rejects(o,/unsupported local data item/)});
await test('rejects unlisted keys that merely share a Reef Tools prefix',()=>{const o=valid();o.local['reef-experimental']='x';rejects(o,/unsupported local data item/)});
await test('accepts Water Tracker chart, view and unit preferences',()=>{const o=valid();o.local['reef-charts']='{}';o.local['reef-view']='{}';o.local['reef-units']='metric';assert.equal(accepts(o),true)});
await test('rejects malformed JSON in a saved local data item',()=>{const o=valid();o.local['reef-tank']='{broken';rejects(o,/malformed JSON/)});
await test('accepts valid JSON local data values',()=>{const o=valid();o.local['reef-tank']='{\"volume\":425}';assert.equal(accepts(o),true)});
await test('rejects unknown IndexedDB databases',()=>{const o=valid();o.idb['reef-unknown']={all:[]};rejects(o,/unsupported database/)});
await test('rejects non-string local storage values',()=>{const o=valid();o.local['reef-log']=[];rejects(o,/unsupported local data item/)});
await test('requires every known IndexedDB store payload',()=>{const o=valid();delete o.idb['reef-fish'];rejects(o,/missing reef-fish/)});
await test('rejects malformed photo arrays',()=>{const o=valid();o.idb['reef-fish'].all={};rejects(o,/photo list/)});
await test('rejects non-JPEG photo data',()=>{const o=valid();o.idb['reef-fish'].all[0].d='data:image/png;base64,abc';rejects(o,/photo record/)});
await test('rejects invalid base64 photo payloads',()=>{const o=valid();o.idb['reef-fish'].all[0].d='data:image/jpeg;base64,A=';rejects(o,/photo record/)});
await test('rejects non-JPEG bytes disguised as JPEG data',()=>{const o=valid();o.idb['reef-fish'].all[0].d='data:image/jpeg;base64,QUJDRA==';rejects(o,/photo record/)});
await test('rejects oversized photo payloads',()=>{const o=valid();o.idb['reef-fish'].all[0].d='data:image/jpeg;base64,'+'A'.repeat(4194304);rejects(o,/photo record/)});
await test('rejects duplicate photo IDs',()=>{const o=valid();o.idb['reef-fish'].all.push({...o.idb['reef-fish'].all[0],fish:'Another fish'});rejects(o,/photo record/)});
await test('rejects non-JPEG Planner background photos',()=>{const o=valid();o.idb['reef-planner'].bg='data:image/png;base64,abc';rejects(o,/Planner photo is invalid/)});
await test('rejects photo records without IDs',()=>{const o=valid();delete o.idb['reef-fish'].all[0].id;rejects(o,/photo record/)});
await test('rejects photo records without owners',()=>{const o=valid();delete o.idb['reef-fish'].all[0].fish;rejects(o,/photo record/)});
await test('rejects photo records without image data',()=>{const o=valid();delete o.idb['reef-inverts'].all[0].d;rejects(o,/photo record/)});
await test('rejects null photo timestamps',()=>{const o=valid();o.idb['reef-fish'].all[0].t=null;rejects(o,/photo record/)});
await test('rejects string photo timestamps',()=>{const o=valid();o.idb['reef-fish'].all[0].t='123';rejects(o,/photo record/)});
await test('accepts legacy invert records using fish owner field',()=>{const o=valid();o.idb['reef-inverts'].all[0]={id:'i2',fish:'Legacy invert',t:2,d:'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2Q=='};assert.equal(accepts(o),true)});
await test('rejects malformed Coral Guide snapshot',()=>{const o=valid();o.idb.coralprefs.data=[];rejects(o,/Coral Guide backup is invalid/)});
await test('rejects non-string Planner background photo',()=>{const o=valid();o.idb['reef-planner'].bg={};rejects(o,/Coral Planner photo is invalid/)});
await test('restores previous data after simulated localStorage quota failure',async()=>{
 const before={local:{'reef-log':'old'},idb:{fish:'old'}},incoming={local:{'reef-log':'new'},idb:{fish:'new'}};
 const state={local:'old',idb:'old'};let writes=0;
 await assert.rejects(()=>restoreWithRollback(incoming,before,{
  writeLocal(data){writes++;if(writes===1){state.local=data['reef-log'];throw new Error('simulated localStorage quota failure')}state.local=data['reef-log']},
  async writeIdb(data){state.idb=data.fish}
 }),/previous browser data was restored/);
 assert.deepEqual(state,{local:'old',idb:'old'});assert.equal(writes,2);
});
await test('reports incomplete rollback after simulated localStorage recovery failure',async()=>{
 const before={local:{'reef-log':'old'},idb:{fish:'old'}},incoming={local:{'reef-log':'new'},idb:{fish:'new'}};
 let writes=0;const state={idb:'old'};
 await assert.rejects(()=>restoreWithRollback(incoming,before,{
  writeLocal(data){writes++;if(writes===1)throw new Error('initial localStorage failure');throw new Error('rollback localStorage failure')},
  async writeIdb(data){state.idb=data.fish}
 }),/Automatic rollback was incomplete/);
 assert.equal(writes,2);assert.equal(state.idb,'old');
});
await test('restores previous data after simulated IndexedDB failure',async()=>{
 const before={local:{'reef-log':'old'},idb:{fish:'old'}},incoming={local:{'reef-log':'new'},idb:{fish:'new'}};
 const state={local:'old',idb:'old'};let writes=0;
 await assert.rejects(()=>restoreWithRollback(incoming,before,{
  writeLocal(data){state.local=data['reef-log']},
  async writeIdb(data){writes++;if(writes===1)throw new Error('simulated IndexedDB quota failure');state.idb=data.fish}
 }),/previous browser data was restored/);
 assert.deepEqual(state,{local:'old',idb:'old'});assert.equal(writes,2);
});
await test('reports incomplete rollback when recovery write also fails',async()=>{
 const before={local:{'reef-log':'old'},idb:{fish:'old'}},incoming={local:{'reef-log':'new'},idb:{fish:'new'}};
 let writes=0;
 await assert.rejects(()=>restoreWithRollback(incoming,before,{
  writeLocal(){},
  async writeIdb(){writes++;throw new Error(writes===1?'initial write failed':'rollback write failed')}
 }),/Automatic rollback was incomplete/);
 assert.equal(writes,2);
});
await test('completes restore when both storage writes succeed',async()=>{
 const incoming={local:{'reef-log':'new'},idb:{fish:'new'}},state={};
 await restoreWithRollback(incoming,{},{
  writeLocal(data){state.local=data['reef-log']},
  async writeIdb(data){state.idb=data.fish}
 });
 assert.deepEqual(state,{local:'new',idb:'new'});
});
await test('rolls back partial IndexedDB writes and localStorage after a later database failure',async()=>{
 const before={local:{'reef-log':'old'},idb:{fish:'old',inverts:'old'}};
 const incoming={local:{'reef-log':'new'},idb:{fish:'new',inverts:'new'}};
 const state={local:'old',fish:'old',inverts:'old'};let attempts=0;
 await assert.rejects(()=>restoreWithRollback(incoming,before,{
  writeLocal(data){state.local=data['reef-log']},
  async writeIdb(data){
   attempts++;
   if(attempts===1){state.fish=data.fish;state.inverts=data.inverts;throw new Error('later database transaction failed after partial writes')}
   state.fish=data.fish;state.inverts=data.inverts;
  }
 }),/previous browser data was restored/);
 assert.deepEqual(state,{local:'old',fish:'old',inverts:'old'});
 assert.equal(attempts,2);
});
await test('reports both failures when local and IndexedDB rollback both fail',async()=>{
 const before={local:{'reef-log':'old'},idb:{fish:'old'}},incoming={local:{'reef-log':'new'},idb:{fish:'new'}};
 let localAttempts=0,idbAttempts=0;
 await assert.rejects(()=>restoreWithRollback(incoming,before,{
  writeLocal(){localAttempts++;if(localAttempts===2)throw new Error('local rollback failed')},
  async writeIdb(){idbAttempts++;throw new Error(idbAttempts===1?'initial database write failed':'database rollback failed')}
 }),err=>{
  assert.match(err.message,/Automatic rollback was incomplete/);
  assert.match(err.message,/local data: local rollback failed/);
  assert.match(err.message,/photo\/database data: database rollback failed/);
  return true;
 });
 assert.equal(localAttempts,2);
 assert.equal(idbAttempts,2);
});
await test('rolls back localStorage when a multi-key write fails part-way through',async()=>{
 const before={local:{'reef-log':'old-log','reef-tank':'old-tank'},idb:{fish:'old'}};
 const incoming={local:{'reef-log':'new-log','reef-tank':'new-tank'},idb:{fish:'new'}};
 const state={'reef-log':'old-log','reef-tank':'old-tank',idb:'old'};let attempts=0;
 await assert.rejects(()=>restoreWithRollback(incoming,before,{
  writeLocal(data){
   attempts++;
   if(attempts===1){state['reef-log']=data['reef-log'];throw new Error('simulated failure after first local key')}
   state['reef-log']=data['reef-log'];state['reef-tank']=data['reef-tank'];
  },
  async writeIdb(data){state.idb=data.fish}
 }),/previous browser data was restored/);
 assert.deepEqual(state,{'reef-log':'old-log','reef-tank':'old-tank',idb:'old'});
 assert.equal(attempts,2);
});
console.log('\n'+passed+'/33 data-transfer tests passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
