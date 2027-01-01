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


  function createIndexedDbAdapter(db){
    if(!db||typeof db.transaction!=='function')throw new TypeError('An open IndexedDB database is required.');
    function run(storeName,mode,operation){
      if(typeof storeName!=='string'||!storeName) return Promise.reject(new TypeError('A non-empty object-store name is required.'));
      return new Promise(function(resolve,reject){
        var tx,request,result,requestDone=false,settled=false;
        function fail(error){
          if(settled)return;
          settled=true;
          reject(error instanceof Error?error:new Error('IndexedDB operation failed.'));
        }
        try{
          tx=db.transaction(storeName,mode);
          var store=tx.objectStore(storeName);
          request=operation(store);
          if(!request||typeof request!=='object')throw new Error('IndexedDB did not return a request.');
          request.onsuccess=function(){result=request.result;requestDone=true};
          request.onerror=function(){fail(request.error||new Error('IndexedDB request failed.'))};
          tx.oncomplete=function(){
            if(settled)return;
            if(!requestDone){fail(new Error('IndexedDB transaction completed without a request result.'));return}
            settled=true;resolve(result);
          };
          tx.onerror=function(){fail(tx.error||new Error('IndexedDB transaction failed.'))};
          tx.onabort=function(){fail(tx.error||new Error('IndexedDB transaction was aborted.'))};
        }catch(err){
          try{if(tx&&tx.abort)tx.abort()}catch(ignore){}
          fail(err);
        }
      });
    }
    return Object.freeze({
      get:function(storeName,key){
        if(key===undefined)return Promise.reject(new TypeError('An IndexedDB key is required.'));
        return run(storeName,'readonly',function(store){return store.get(key)});
      },
      getAll:function(storeName){
        return run(storeName,'readonly',function(store){
          if(typeof store.getAll!=='function')throw new Error('This object store does not support getAll().');
          return store.getAll();
        });
      },
      put:function(storeName,value,key){
        return run(storeName,'readwrite',function(store){
          return key===undefined?store.put(value):store.put(value,key);
        });
      },
      delete:function(storeName,key){
        if(key===undefined)return Promise.reject(new TypeError('An IndexedDB key is required.'));
        return run(storeName,'readwrite',function(store){return store.delete(key)});
      },
      clear:function(storeName){
        return run(storeName,'readwrite',function(store){return store.clear()});
      }
    });
  }

  return Object.freeze({createLocalAdapter:createLocalAdapter,createIndexedDbAdapter:createIndexedDbAdapter});
});
