(function(){
'use strict';
if(window.parent!==window)return;
var paths=[
 ['index.html','home','Reef Tools'],['reef-water-tracker.html','tracker','Water Tracker'],
 ['reef-water-chemistry.html','chemistry','Water Chemistry'],['reef-coral-guide.html','guide','Coral Guide'],
 ['reef-coral-planner.html','planner','Coral Planner'],['reef-fish-guide.html','fish','Fish Guide'],
 ['reef-fish-health.html','health','Fish Health'],['reef-invert-guide.html','inverts','Invert Guide'],
 ['reef-specialist-animals.html','specialist','Specialist Animals'],['reef-eel-guide.html','eels','Eel Guide'],
 ['reef-octopus-guide.html','octopus','Octopus Guide'],['reef-shark-guide.html','sharks','Shark Guide'],
 ['reef-equipment-guide.html','equipment','Equipment & Nutrients'],['how-to-use.html','how-to','How to use']
];
var css=`
#reef-gs-launch{position:fixed;right:18px;bottom:18px;z-index:99990;border:0;border-radius:999px;padding:12px 17px;background:var(--ac,#d6226f);color:#fff;font:700 15px/1.2 Figtree,system-ui,sans-serif;box-shadow:0 5px 20px #001b3340;cursor:pointer}
#reef-gs-launch:focus-visible,#reef-gs-panel input:focus-visible,#reef-gs-results button:focus-visible{outline:3px solid var(--ac,#d6226f);outline-offset:3px}
#reef-gs-panel{position:fixed;z-index:99991;right:16px;bottom:76px;width:min(520px,calc(100vw - 24px));max-height:min(72vh,650px);display:none;flex-direction:column;background:var(--sf,#fff);color:var(--tx,#0b2540);border:1px solid var(--ln,#c4dce3);border-radius:18px;box-shadow:0 14px 44px #001b3340;overflow:hidden;font:400 15px/1.4 Figtree,system-ui,sans-serif}
#reef-gs-panel.open{display:flex}
#reef-gs-top{padding:14px;border-bottom:1px solid var(--ln,#c4dce3)}
#reef-gs-top strong{display:block;font:800 19px/1.2 'Bricolage Grotesque',Figtree,system-ui,sans-serif;margin-bottom:9px}
#reef-gs-input{width:100%;padding:12px 14px;border:1px solid var(--ln,#c4dce3);border-radius:11px;background:var(--bg,#eaf6f8);color:var(--tx,#0b2540);font:inherit}
#reef-gs-hint{font-size:12px;color:var(--mu,#51708f);margin-top:7px}
#reef-gs-results{overflow:auto;padding:6px 10px 12px}
#reef-gs-results .empty{padding:16px 8px;color:var(--mu,#51708f)}
#reef-gs-results button{display:block;width:100%;text-align:left;border:0;border-bottom:1px solid var(--ln,#c4dce3);padding:11px 9px;background:transparent;color:inherit;cursor:pointer}
#reef-gs-results button:last-child{border-bottom:0}
#reef-gs-results button:hover{background:var(--bg,#eaf6f8);border-radius:9px}
#reef-gs-results b{display:block;font-weight:800}
#reef-gs-results small{display:block;color:var(--ac,#d6226f);font-size:12px;margin:2px 0 3px}
#reef-gs-results span{display:block;color:var(--mu,#51708f);font-size:13px}
mark.reef-search-hit{background:#ffe36e;color:#17202a;border-radius:3px;padding:0 .08em;box-shadow:0 0 0 1px #e5bd36}
@media(max-width:600px){#reef-gs-launch{right:12px;bottom:12px}#reef-gs-panel{right:8px;bottom:66px;width:calc(100vw - 16px);max-height:75vh}}
`;
var style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
var launch=document.createElement('button');launch.id='reef-gs-launch';launch.type='button';launch.textContent='⌕  Search all';
launch.setAttribute('aria-label','Search all Reef Tools');launch.setAttribute('aria-expanded','false');
var panel=document.createElement('section');panel.id='reef-gs-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Global Reef Tools search');
panel.innerHTML='<div id="reef-gs-top"><strong>Search Reef Tools</strong><input id="reef-gs-input" type="search" autocomplete="off" placeholder="Search corals, fish, disease, equipment…" aria-label="Search all Reef Tools"><div id="reef-gs-hint">Search across guides, livestock, water chemistry and equipment.</div></div><div id="reef-gs-results" aria-live="polite"><div class="empty">Type at least 2 characters to search.</div></div>';
document.body.appendChild(launch);document.body.appendChild(panel);
var input=panel.querySelector('input'),results=panel.querySelector('#reef-gs-results'),index=null,building=null;
function open(){panel.classList.add('open');launch.setAttribute('aria-expanded','true');input.focus();if(!index)buildIndex().then(function(){if(input.value.trim().length>=2)search(input.value)})}
function close(){panel.classList.remove('open');launch.setAttribute('aria-expanded','false');launch.focus()}
launch.addEventListener('click',function(){panel.classList.contains('open')?close():open()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&panel.classList.contains('open'))close();if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open()}});
document.addEventListener('pointerdown',function(e){if(panel.classList.contains('open')&&!panel.contains(e.target)&&e.target!==launch)panel.classList.remove('open')});
function plain(s){return String(s||'').replace(/\\s+/g,' ').trim()}
function highlightDoc(doc,q){
 if(!doc||!doc.body||!q)return 0;
 var terms=plain(q).toLowerCase().split(/\\s+/).filter(function(t){return t.length>1});
 if(!terms.length)return 0;
 var nf=(doc.defaultView&&doc.defaultView.NodeFilter)||window.NodeFilter;\n var walker=doc.createTreeWalker(doc.body,nf.SHOW_TEXT,{acceptNode:function(n){
  var p=n.parentElement;if(!p||p.closest('script,style,textarea,input,select,button,mark,[contenteditable="true"]'))return nf.FILTER_REJECT;
  return terms.some(function(t){return n.nodeValue.toLowerCase().indexOf(t)>=0})?nf.FILTER_ACCEPT:nf.FILTER_REJECT;
 }});
 var nodes=[],n;while((n=walker.nextNode()))nodes.push(n);
 var count=0;
 nodes.forEach(function(node){
  var text=node.nodeValue,lower=text.toLowerCase(),parts=[],last=0,hits=[];
  terms.forEach(function(term){var at=0;while((at=lower.indexOf(term,at))>=0){hits.push([at,at+term.length]);at+=term.length}});
  hits.sort(function(a,b){return a[0]-b[0]});
  var end=0;hits.forEach(function(h){if(h[0]<end)return;if(h[0]>last)parts.push(doc.createTextNode(text.slice(last,h[0])));
   var m=doc.createElement('mark');m.className='reef-search-hit';m.textContent=text.slice(h[0],h[1]);parts.push(m);last=h[1];end=h[1];count++;
  });
  if(last<text.length)parts.push(doc.createTextNode(text.slice(last)));
  if(parts.length)node.parentNode.replaceChild((function(){var f=doc.createDocumentFragment();parts.forEach(function(p){f.appendChild(p)});return f})(),node);
 });
 var first=doc.querySelector('mark.reef-search-hit');if(first){first.scrollIntoView({behavior:'smooth',block:'center'});first.setAttribute('aria-label','Search match')}
 return count;
}
function highlightCurrentFromUrl(){
 try{var q=new URLSearchParams(location.search).get('reefHighlight');if(q)highlightDoc(document,q)}catch(e){}
}
highlightCurrentFromUrl();
function extract(html,page){
 var doc=new DOMParser().parseFromString(html,'text/html');
 var scriptText=Array.from(doc.querySelectorAll('script')).map(function(s){return s.textContent||''}).join(' ');
 var literals=scriptText.match(/'(?:\\.|[^'\\\\])*'|"(?:\\.|[^"\\\\])*"/g)||[];
 var dataText=literals.map(function(x){return x.slice(1,-1)}).filter(function(x){return x.length>2}).join(' · ');
 doc.querySelectorAll('script,style,nav,footer,noscript,svg,button,input,select,textarea').forEach(function(n){n.remove()});
 var title=plain(doc.querySelector('h1')&&doc.querySelector('h1').textContent)||page.title;
 var current=title,items=[];
 doc.querySelectorAll('h1,h2,h3,h4,p,li,summary,td,th').forEach(function(el){
  var t=plain(el.textContent);if(!t||t.length<3||t.length>900)return;
  if(/^H[1-4]$/.test(el.tagName)){current=t;return}
  if(el.closest('[hidden]'))return;
  items.push({page:page,text:t,section:current,title:title});
 });
 if(dataText)items.push({page:page,text:dataText,section:'Species & care records',title:title,source:true});
 if(!items.length){var t=plain(doc.body.textContent);if(t)items.push({page:page,text:t.slice(0,900),section:title,title:title})}
 return items;
}
function makeSnippet(r,terms){
 if(!r.source)return r.text.length>180?r.text.slice(0,177)+'…':r.text;
 var lower=r.text.toLowerCase(),at=-1;
 for(var i=0;i<terms.length;i++){at=lower.indexOf(terms[i]);if(at>=0)break}
 if(at<0)return 'Species names and care details in this guide.';
 var a=Math.max(0,at-65),b=Math.min(r.text.length,at+150);
 var s=(a?'…':'')+r.text.slice(a,b).replace(/\\s+/g,' ').replace(/['"`\\[\\]{}]/g,' ').replace(/\\s*[,;·]\\s*/g,' · ').replace(/\\s+/g,' ').trim()+(b<r.text.length?'…':'');
 return s;
}
function buildIndex(){
 if(index)return Promise.resolve(index);if(building)return building;
 building=(async function(){
  var all=[];
  if(window.PG&&window.MAP){
   Object.keys(window.PG).forEach(function(k){var path=paths.find(function(p){return p[1]===k});if(path)all=all.concat(extract(window.PG[k],{path:path[0],route:k,title:(window.TITLE&&window.TITLE[k])||path[2]}))});
  }else{
   var pages=await Promise.all(paths.map(async function(p){try{var r=await fetch(p[0],{cache:'force-cache'});if(!r.ok)return[];return extract(await r.text(),{path:p[0],route:p[1],title:p[2]})}catch(e){return[]}}));
   pages.forEach(function(a){all=all.concat(a)});
  }
  index=all;return index;
 })();
 return building;
}
function search(q){
 var terms=plain(q).toLowerCase().split(/\\s+/).filter(Boolean);
 if(terms.join('').length<2){results.innerHTML='<div class="empty">Type at least 2 characters to search.</div>';return}
 buildIndex().then(function(rows){
  var ranked=rows.map(function(r){
   var text=(r.text+' '+r.section+' '+r.title).toLowerCase(),score=0,ok=true;
   terms.forEach(function(term){if(text.indexOf(term)<0)ok=false;else score+=2+(r.title.toLowerCase().indexOf(term)>=0?5:0)+(r.section.toLowerCase().indexOf(term)>=0?3:0)});
   if(text.indexOf(terms.join(' '))>=0)score+=8;
   return {r:r,score:ok?score:0};
  }).filter(function(x){return x.score>0}).sort(function(a,b){return b.score-a.score});
  var seen={},top=[];
  ranked.forEach(function(x){var key=x.r.page.route+'|'+x.r.section+'|'+x.r.text.slice(0,70);if(!seen[key]&&top.length<12){seen[key]=1;top.push(x.r)}});
  results.textContent='';
  if(!top.length){var empty=document.createElement('div');empty.className='empty';empty.textContent='No matches found. Try a broader term or a different spelling.';results.appendChild(empty);return}
  top.forEach(function(r){
   var b=document.createElement('button');b.type='button';
   var title=document.createElement('b');title.textContent=r.section;
   var small=document.createElement('small');small.textContent=r.page.title;
   var span=document.createElement('span');span.textContent=makeSnippet(r,terms);
   b.append(title,small,span);
   b.addEventListener('click',function(){
    panel.classList.remove('open');launch.setAttribute('aria-expanded','false');
    if(window.PG&&typeof window.show==='function'){
     window.show(r.page.route);
     var h=r.page.route==='home'?'':r.page.route;if(location.hash.slice(1)!==h)location.hash=h;
     var tries=0;function markFrame(){var frame=frames[r.page.route];try{if(frame&&frame.contentDocument){var found=highlightDoc(frame.contentDocument,input.value);if(found)return}}catch(e){}if(++tries<25)setTimeout(markFrame,120)}
     markFrame();
    }else{
     var dest=new URL(r.page.path,location.href);dest.searchParams.set('reefHighlight',input.value);location.href=dest.href;
    }
   });
   results.appendChild(b);
  });
 });
}
input.addEventListener('input',function(){search(this.value)});
input.addEventListener('keydown',function(e){if(e.key==='Enter'){var first=results.querySelector('button');if(first)first.click()}});
})();
