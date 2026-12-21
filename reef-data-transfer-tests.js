'use strict';
const assert=require('node:assert/strict');
const {validateFull}=require('./reef-data-transfer-core.js');
const LOCAL=['reef-log','reef-tank','rc-prod','rc-vol','fav','own','vr','lt','reefdata','cph','reef-plan','fish-own','inv-own'];
const IDB=[{n:'coralprefs',s:'s',keys:['data']},{n:'reef-planner',s:'b',keys:['bg']},{n:'reef-fish',s:'p',keyed:true},{n:'reef-inverts',s:'p',keyed:true}];
const ours=k=>LOCAL.includes(k)||/^(reef-|rc-|fish-|inv-)/.test(k);
const valid=()=>({app:'reef-tools-data',version:2,exported:'2026-12-21T00:00:00.000Z',local:{'reef-log':'[]','reef-tank':'{}'},idb:{
  coralprefs:{data:{v:1}},'reef-planner':{bg:'data:image/png;base64,abc'},
  'reef-fish':{all:[{id:'f1',fish:'Clownfish',t:1,d:'data:image/png;base64,abc'}]},
  'reef-inverts':{all:[{id:'i1',invert:'Cleaner shrimp',t:2,d:'data:image/png;base64,def'}]}
}});
let passed=0;
function test(name,fn){try{fn();passed++;console.log('PASS '+name)}catch(e){console.error('FAIL '+name+' — '+e.message);process.exitCode=1}}
function accepts(o){return validateFull(o,LOCAL,IDB,ours)}
function rejects(o,pattern){assert.throws(()=>accepts(o),pattern)}
test('accepts a complete v2 backup',()=>assert.equal(accepts(valid()),true));
test('rejects wrong application marker',()=>{const o=valid();o.app='other';rejects(o,/Unsupported or incomplete/)});
test('rejects unsupported backup version',()=>{const o=valid();o.version=3;rejects(o,/Unsupported or incomplete/)});
test('rejects malformed local data map',()=>{const o=valid();o.local=[];rejects(o,/Unsupported or incomplete/)});
test('rejects unknown local storage keys',()=>{const o=valid();o.local['user-secret']='x';rejects(o,/unsupported local data item/)});
test('rejects non-string local storage values',()=>{const o=valid();o.local['reef-log']=[];rejects(o,/unsupported local data item/)});
test('requires every known IndexedDB store payload',()=>{const o=valid();delete o.idb['reef-fish'];rejects(o,/missing reef-fish/)});
test('rejects malformed photo arrays',()=>{const o=valid();o.idb['reef-fish'].all={};rejects(o,/photo list/)});
test('rejects photo records without IDs',()=>{const o=valid();delete o.idb['reef-fish'].all[0].id;rejects(o,/photo record/)});
test('rejects photo records without owners',()=>{const o=valid();delete o.idb['reef-fish'].all[0].fish;rejects(o,/photo record/)});
test('rejects photo records without image data',()=>{const o=valid();delete o.idb['reef-inverts'].all[0].d;rejects(o,/photo record/)});\ntest('rejects null photo timestamps',()=>{const o=valid();o.idb['reef-fish'].all[0].t=null;rejects(o,/photo record/)});\ntest('rejects string photo timestamps',()=>{const o=valid();o.idb['reef-fish'].all[0].t='123';rejects(o,/photo record/)});
test('accepts legacy invert records using fish owner field',()=>{const o=valid();o.idb['reef-inverts'].all[0]={id:'i2',fish:'Legacy invert',t:2,d:'data:image/png;base64,xyz'};assert.equal(accepts(o),true)});
test('rejects malformed Coral Guide snapshot',()=>{const o=valid();o.idb.coralprefs.data=[];rejects(o,/Coral Guide backup is invalid/)});
test('rejects non-string Planner background photo',()=>{const o=valid();o.idb['reef-planner'].bg={};rejects(o,/Coral Planner photo is invalid/)});
console.log('\n'+passed+'/14 data-transfer validation tests passed.');
