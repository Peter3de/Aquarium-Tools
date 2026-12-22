(function(root,factory){
  var api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.ReefStorageCore=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';

  function requireStorage(storage){
    if(!storage||typeof storage.getItem!=='function'||typeof storage.setItem!=='function'||typeof storage.removeItem!=='function'){
      throw new TypeError('A compatible Storage provider is required.');
    }
  }

  function createLocalAdapter(storage){
    requireStorage(storage);
    return Object.freeze({
      getRaw:function(key){
        if(typeof key!=='string'||!key)throw new TypeError('A non-empty storage key is required.');
        return storage.getItem(key);
      },
      setRaw:function(key,value){
        if(typeof key!=='string'||!key)throw new TypeError('A non-empty storage key is required.');
        if(typeof value!=='string')throw new TypeError('Raw storage values must be strings.');
        storage.setItem(key,value);
      },
      remove:function(key){
        if(typeof key!=='string'||!key)throw new TypeError('A non-empty storage key is required.');
        storage.removeItem(key);
      },
      getJSON:function(key,fallback){
        var raw=this.getRaw(key);
        if(raw===null)return fallback;
        try{return JSON.parse(raw)}catch(err){
          var error=new Error('Stored JSON is invalid for "'+key+'".');
          error.cause=err;
          throw error;
        }
      },
      setJSON:function(key,value){
        var raw;
        try{raw=JSON.stringify(value)}catch(err){
          var error=new Error('Value could not be serialised for "'+key+'".');
          error.cause=err;
          throw error;
        }
        if(typeof raw!=='string')throw new TypeError('Value did not produce JSON for "'+key+'".');
        this.setRaw(key,raw);
      }
    });
  }

  return Object.freeze({createLocalAdapter:createLocalAdapter});
});
