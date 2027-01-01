(function(root,factory){
  var api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.ReefDataTransferCore=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  function validPhotoData(v){if(typeof v!=='string'||v.length>4194304||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(v))return false;var b=v.slice(23);if(!b||b.length%4!==0)return false;try{var raw=typeof atob==='function'?atob(b):Buffer.from(b,'base64').toString('binary');return raw.length>=4&&raw.charCodeAt(0)===255&&raw.charCodeAt(1)===216&&raw.charCodeAt(2)===255&&raw.charCodeAt(raw.length-2)===255&&raw.charCodeAt(raw.length-1)===217}catch(e){return false}}
  function validateFull(o,localKeys,idbDefs,isOwnedLocalKey){
    if(!o||o.app!=='reef-tools-data'||o.version!==2||!o.local||typeof o.local!=='object'||Array.isArray(o.local)||!o.idb||typeof o.idb!=='object'||Array.isArray(o.idb))throw new Error('Unsupported or incomplete Reef Tools backup. No data has been changed.');
    Object.keys(o.local).forEach(function(k){if(!isOwnedLocalKey(k)||typeof o.local[k]!=='string')throw new Error('The backup contains an unsupported local data item ('+k+'). No data has been changed.');var raw=o.local[k].trim(),parsed;if(raw.charAt(0)==='{'||raw.charAt(0)==='['){try{parsed=JSON.parse(raw)}catch(e){throw new Error('The saved data for '+k+' contains malformed JSON. No data has been changed.')}}if(k==='cph'){if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw new Error('The Coral Guide photo collection is invalid. No data has been changed.');Object.keys(parsed).forEach(function(id){var photos=Array.isArray(parsed[id])?parsed[id]:[parsed[id]];if(typeof id!=='string'||!id.trim()||!photos.length||photos.length>4||photos.some(function(p){return !validPhotoData(p)}))throw new Error('A Coral Guide photo is invalid. No data has been changed.')})}});
    Object.keys(o.idb).forEach(function(k){if(!idbDefs.some(function(d){return d.n===k}))throw new Error('The backup contains an unsupported database ('+k+'). No data has been changed.')});
    idbDefs.forEach(function(d){
      var src=o.idb[d.n];if(!src||typeof src!=='object'||Array.isArray(src))throw new Error('The backup is missing '+d.n+'. No data has been changed.');
      if(d.keyed){
        if(!Array.isArray(src.all))throw new Error('The photo list in '+d.n+' is invalid. No data has been changed.');
        var ids={};src.all.forEach(function(v){
          var owner=d.n==='reef-fish'?v&&v.fish:(v&&(v.invert||v.fish));
          if(!v||typeof v!=='object'||typeof v.id!=='string'||!v.id||ids[v.id]||typeof owner!=='string'||!owner||!validPhotoData(v.d)||typeof v.t!=='number'||!Number.isFinite(v.t))throw new Error('A photo record in '+d.n+' is invalid. No data has been changed.');
          ids[v.id]=1;
        });
      }else{
        d.keys.forEach(function(k){if(src[k]!==undefined&&k==='data'&&(!src[k]||typeof src[k]!=='object'||Array.isArray(src[k])))throw new Error('The Coral Guide backup is invalid. No data has been changed.')});
        if(d.n==='reef-planner'&&src.bg!==undefined&&!validPhotoData(src.bg))throw new Error('The Coral Planner photo is invalid. No data has been changed.');
      }
    });
    return true;
  }
  async function restoreWithRollback(incoming,before,io){
    try{
      io.writeLocal(incoming.local);
      await io.writeIdb(incoming.idb);
      return true;
    }catch(err){
      var rollbackErrors=[];
      try{io.writeLocal(before.local)}catch(e){rollbackErrors.push('local data: '+e.message)}
      try{await io.writeIdb(before.idb)}catch(e){rollbackErrors.push('photo/database data: '+e.message)}
      if(rollbackErrors.length)throw new Error('Import failed ('+err.message+'). Automatic rollback was incomplete for '+rollbackErrors.join('; ')+'. Keep the safety file downloaded before the attempt.');
      throw new Error('Import failed ('+err.message+'). Your previous browser data was restored. A safety file was also downloaded.');
    }
  }
  return {validateFull:validateFull,restoreWithRollback:restoreWithRollback,validPhotoData:validPhotoData};
});
