(function(){
var yr=document.getElementById('yr');if(yr)yr.textContent=new Date().getFullYear();
var LOCK=window.LOCK,KEY='zb-cw-pw';
var all=[],by={},N=[],CH=[],bySlug={},unlocked=!LOCK;
// Obsidian template lines ({Date} {Time}, Status, Tag, References) open many notes; strip them before reading
function clean(h){
  var m=h.match(/^\s*<p>([\s\S]*?)<\/p>/);if(!m)return {h:h,ref:''};
  var lines=m[1].split(/<br\s*\/?>\s*/),ref='',keep=[],head=true;
  lines.forEach(function(l){
    var t=l.replace(/<[^>]+>/g,'').trim();
    if(head&&(/^\{Date\}/.test(t)||/^Status\b/.test(t)||/^Tags?\b/.test(t)||/^References:?$/i.test(t)||!t))return;
    var r=head&&t.match(/^References:?\s*(.+)$/i);
    if(r&&r[1].split(/\s+/).length<=8){ref=r[1];return}
    if(r){keep.push(l.replace(/^\s*References:?\s*/i,''));head=false;return}
    head=false;keep.push(l);
  });
  var first=keep.join('<br />\n').trim();
  return {h:(first?'<p>'+first+'</p>':'')+h.slice(m[0].length),ref:ref};
}
function words(h){var t=h.replace(/<[^>]+>/g,' ').trim();return t?t.split(/\s+/).length:0}
function firstLine(n){var t=n._h.replace(/<br\s*\/?>/g,'\n').replace(/<\/p>/g,'\n').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ');
  var l=t.split('\n').map(function(x){return x.trim()}).filter(Boolean)[0]||'';
  var tmp=document.createElement('textarea');tmp.innerHTML=l;l=tmp.value;
  return l.length>70?l.slice(0,68).replace(/\s+\S*$/,'')+'…':l}
var DEF=[
  {key:'Mom',slug:'mom',label:'Mom',kind:'Poems',sub:'Poems about my mother',noun:'poem',test:function(n){return n.c==='Poetry'&&n.s==='Mom'}},
  {key:'Dad',slug:'dad',label:'Dad',kind:'Poems',sub:'Poems about my father',noun:'poem',test:function(n){return n.c==='Poetry'&&n.s==='Dad'}},
  {key:'Love',slug:'love',label:'Love',kind:'Poems',sub:'Poems about love',noun:'poem',test:function(n){return n.c==='Poetry'&&n.s==='Love'}},
  {key:'Essays',slug:'essays',label:'Essays',noun:'essay',test:function(n){return n.c==='Essays'}},
  {key:'Scripts',slug:'scripts',label:'Scripts',noun:'script',test:function(n){return n.c==='Scripts'}},
  {key:'Book Reports',slug:'book-reports',label:'Book reports',noun:'book report',test:function(n){return n.c==='Book Reports'}}
];
function load(notes){
  all=notes;by={};all.forEach(function(n){by[n.id]=n;var c=clean(n.h);n._h=c.h;n._ref=c.ref;n._w=words(c.h);var f=firstLine(n);n._f=f.toLowerCase()===n.t.toLowerCase()?'':f});
  // pieces that are still only the template stay out of the contents until they're written
  N=all.filter(function(n){return n.c!=='Hubs'&&n._w>=6});
  CH=DEF.map(function(d){var c=Object.assign({},d);c.items=N.filter(c.test).sort(function(a,b){return a.t.localeCompare(b.t)});c.items.forEach(function(n){n._ch=c});
    // while the poems are locked, a book keeps its name and its count but none of its poems
    c.locked=!c.items.length&&c.kind&&LOCK&&!unlocked;if(c.locked)c.count=(LOCK.counts||{})[c.key]||0;return c})
    .filter(function(c){return c.items.length||c.locked});
  bySlug={};CH.forEach(function(c){bySlug[c.slug]=c});
}
load((window.NOTES||[]).slice());

var shelf=document.getElementById('shelf'),book=document.getElementById('cw'),toc=document.getElementById('toc'),rd=document.getElementById('rd'),q=document.getElementById('q');
var wide=matchMedia('(min-width:901px)'),calm=matchMedia('(prefers-reduced-motion:reduce)');
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function plural(k,noun){return k+' '+noun+(k===1?'':'s')}
var PADLOCK=' .-.\n| |\n[_o_]';
function cover(c,tag){
  if(c.locked)return '<'+tag+(tag==='a'?' href="#book/'+c.slug+'"':'')+' class="cv cv-'+c.slug+' is-locked" aria-label="'+esc(c.label)+', '+plural(c.count,c.noun)+', locked">'+
    '<span class="cv-t">'+esc(c.label)+'</span><span class="cv-s">'+esc(c.sub||'')+'</span>'+
    '<pre class="cv-lock" aria-hidden="true">'+PADLOCK+'</pre><span class="cv-n">'+plural(c.count,c.noun)+'</span></'+tag+'>';
  var pick=c.items.slice().sort(function(a,b){return b._w-a._w})[0];
  return '<'+tag+(tag==='a'?' href="#book/'+c.slug+'"':'')+' class="cv cv-'+c.slug+'">'+
    '<span class="cv-t">'+esc(c.label)+'</span><span class="cv-s">'+esc(c.sub||'')+'</span>'+
    (pick&&pick._f?'<span class="cv-q">“'+esc(pick._f)+'”</span>':'')+
    '<span class="cv-n">'+plural(c.items.length,c.noun)+'</span></'+tag+'>';
}
function entry(n,showBook){return '<li><a href="#'+n.id+'"><span class="en-t">'+esc(n.t)+'</span>'+
  (n._f?'<span class="en-f">'+esc(n._f)+'</span>':'')+(showBook?'<span class="en-b">'+esc(n._ch.label)+'</span>':'')+'</a></li>'}

/* the lock: a text-art key and padlock above the books */
var LOCK_ART=['   .---.','  / .-. \\','  | | | |','.-\'-\'-\'-\'-.','|    o    |','|    |    |','\'---------\''];
function lockPanel(){
  if(!LOCK)return '';
  if(unlocked)return '<p class="lk-done">The poems are unlocked for this visit. <button type="button" class="lk-relock">Lock them again</button></p>';
  return '<form class="lk" id="lk" autocomplete="off">'+
    '<div class="lk-art" aria-hidden="true"><pre class="lk-key">\n\n\n\n\n(O)=-=-=m</pre><pre class="lk-pad"><span class="lk-sh">'+LOCK_ART.slice(0,3).join('\n')+'</span>\n'+LOCK_ART.slice(3).join('\n')+'</pre></div>'+
    '<div class="lk-f"><p class="lk-h">The poems are locked</p><p class="lk-p">Enter the password to read “Love and Other Sins.”</p>'+
    '<div class="lk-row"><label class="sr" for="lkpw">Password</label><input id="lkpw" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Password">'+
    '<button type="submit">Unlock</button></div><p class="lk-err" id="lkerr" role="alert"></p></div></form>';
}
function b64(s){var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function decrypt(pw){
  var enc=new TextEncoder();
  return crypto.subtle.importKey('raw',enc.encode(pw.trim().toLowerCase()),'PBKDF2',false,['deriveKey']).then(function(base){
    return crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(LOCK.salt),iterations:LOCK.iter,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt'])
  }).then(function(key){return crypto.subtle.decrypt({name:'AES-GCM',iv:b64(LOCK.iv)},key,b64(LOCK.ct))})
    .then(function(buf){return JSON.parse(new TextDecoder().decode(buf))});
}
function unlockWith(poems){unlocked=true;load((window.NOTES||[]).concat(poems))}
function wireLock(){
  var f=document.getElementById('lk'),rl=shelf.querySelector('.lk-relock');
  if(rl)rl.addEventListener('click',function(){try{sessionStorage.removeItem(KEY)}catch(e){}unlocked=false;load((window.NOTES||[]).slice());route(false)});
  if(!f)return;
  var inp=f.querySelector('input'),err=f.querySelector('.lk-err'),btn=f.querySelector('button');
  f.addEventListener('submit',function(e){
    e.preventDefault();if(!inp.value.trim()){err.textContent='Type the password first.';inp.focus();return}
    btn.disabled=true;err.textContent='';
    decrypt(inp.value).then(function(poems){
      try{sessionStorage.setItem(KEY,inp.value.trim().toLowerCase())}catch(e){}
      // the key slides in, turns, and the shackle lifts; then the books get their colour back
      var go=function(){unlockWith(poems);route(false);var d=shelf.querySelector('.lk-done');if(d)d.focus&&d.setAttribute('tabindex','-1')};
      if(calm.matches){go();return}
      f.classList.add('opening');
      shelf.querySelectorAll('.cv').forEach(function(c){c.classList.add('waking')});
      setTimeout(function(){f.querySelector('.lk-key').textContent='\n\n\n\n(O)=-=-=+'},620);
      setTimeout(go,2000);
    },function(){
      btn.disabled=false;err.textContent='That password isn’t right.';f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake');inp.select();
    });
  });
}
function focusLock(){var i=document.getElementById('lkpw');if(i){i.focus({preventScroll:true})}}

function showShelf(){
  book.hidden=true;shelf.hidden=false;current=null;
  var books=CH.filter(function(c){return c.kind}),rest=CH.filter(function(c){return !c.kind});
  shelf.innerHTML=lockPanel()+'<div class="covers">'+books.map(function(c){return cover(c,'a')}).join('')+'</div>'+
    '<div class="rest">'+rest.map(function(c){return '<section class="rs"><h2>'+esc(c.label)+'</h2><ul class="en">'+c.items.map(function(n){return entry(n)}).join('')+'</ul></section>'}).join('')+'</div>';
  wireLock();
  document.title='Creative Writing — Zae Blue';
}
function showBook(c){
  book.hidden=true;shelf.hidden=false;current=null;
  shelf.innerHTML='<a class="sh-back" href="#">← All writing</a><div class="bk">'+cover(c,'div')+
    '<div class="bk-c"><h2>Contents</h2><ul class="en">'+c.items.map(function(n){return entry(n)}).join('')+'</ul></div></div>';
  document.title=c.label+' — Creative Writing — Zae Blue';
}
function showSearch(s){
  book.hidden=true;shelf.hidden=false;
  var hits=N.filter(function(n){return n._ch&&(n.t.toLowerCase().indexOf(s)>-1||(n.x||'').indexOf(s)>-1)});
  var note=LOCK&&!unlocked?'<p class="sh-note">Poems are left out of the search until they’re unlocked.</p>':'';
  shelf.innerHTML=(hits.length?'<p class="sh-count">'+plural(hits.length,'piece')+(hits.length===1?' matches ':' match ')+'“'+esc(s)+'”</p><ul class="en en-hits">'+hits.map(function(n){return entry(n,true)}).join('')+'</ul>'
    :'<p class="sh-count">Nothing matches “'+esc(s)+'”. Try a word from a title or a line.</p>')+note;
}
var current=null;
function open(n,fromUser){
  current=n;var c=n._ch,i=c.items.indexOf(n),prev=c.items[i-1],next=c.items[i+1];
  shelf.hidden=true;book.hidden=false;
  toc.innerHTML='<a class="toc-up" href="#book/'+c.slug+'">← '+esc(c.label)+'</a><ol>'+c.items.map(function(m){return'<li><a href="#'+m.id+'"'+(m===n?' aria-current="page"':'')+'>'+esc(m.t)+'</a></li>'}).join('')+'</ol><a class="toc-all" href="#">All writing</a>';
  var meta=(c.kind?'A poem about '+esc(c.label):esc(c.label.replace(/s$/,'')))+', '+n._w+' words'+(n._ref?'. Reference: '+esc(n._ref.replace(/<[^>]+>/g,'')):'');
  var ok=function(id){return by[id]&&by[id]._ch&&N.indexOf(by[id])>-1};
  var out=(n.l||[]).filter(ok),bk=(n.b||[]).filter(ok);
  var links=out.concat(bk.filter(function(id){return out.indexOf(id)<0})).filter(function(id){return id!==n.id});
  rd.innerHTML='<a class="rd-back" href="#book/'+c.slug+'">← '+esc(c.label)+'</a>'+
    '<h2 class="rd-t">'+esc(n.t)+'</h2><p class="rd-m">'+meta+'</p>'+
    '<div class="rd-b'+(c.kind?' poem':'')+'">'+n._h+'</div>'+
    '<nav class="rd-nav" aria-label="More from '+esc(c.label)+'">'+
      (prev?'<a href="#'+prev.id+'">← Previous '+c.noun+'<span>'+esc(prev.t)+'</span></a>':'')+
      (next?'<a href="#'+next.id+'">Next '+c.noun+' →<span>'+esc(next.t)+'</span></a>':'')+'</nav>'+
    (links.length?'<div class="rd-links"><h3>Connected pieces</h3><div>'+links.map(function(id){return'<a href="#'+id+'">'+esc(by[id].t)+'</a>'}).join('')+'</div></div>':'');
  [].forEach.call(rd.querySelectorAll('.rd-b a[href^="#/"]'),function(a){a.setAttribute('href','#'+a.getAttribute('href').slice(2))});
  document.title=n.t+' — Creative Writing — Zae Blue';
  if(fromUser){
    scrollTo(0,book.getBoundingClientRect().top+scrollY-90);
    var cur=toc.querySelector('[aria-current]');if(cur&&wide.matches)cur.scrollIntoView({block:'nearest'});
  }
}
function lift(){var t=document.querySelector('.cw-top');scrollTo(0,t.getBoundingClientRect().top+scrollY-80)}
function route(fromUser){
  var h=decodeURIComponent(location.hash.replace(/^#\/?/,''));
  if(h&&q.value){q.value=''}
  var n=by[h];
  if(n&&n._ch&&N.indexOf(n)>-1){open(n,fromUser);return}
  var m=h.match(/^book\/(.+)$/),c=m&&bySlug[m[1]];
  // a locked book (or a link to a locked poem) lands on the lock
  if(c&&!c.locked){showBook(c);if(fromUser)lift();return}
  if(q.value.trim()){showSearch(q.value.toLowerCase().trim());return}
  showShelf();if(fromUser)lift();if(c||(h&&!n&&LOCK&&!unlocked&&h.indexOf('book/')<0))focusLock();
}
q.addEventListener('input',function(){
  var s=q.value.toLowerCase().trim();
  if(s){if(location.hash)history.replaceState(null,'',location.pathname+location.search);showSearch(s)}else route(false);
});
addEventListener('hashchange',function(){route(true)});
// unlocked earlier in this visit: open straight away
var saved=null;try{saved=sessionStorage.getItem(KEY)}catch(e){}
if(LOCK&&saved&&window.crypto&&crypto.subtle){decrypt(saved).then(function(p){unlockWith(p);route(false)},function(){try{sessionStorage.removeItem(KEY)}catch(e){}route(false)})}
else route(false);
})();
(function(){
// reading nook: chapter books open their first piece; the lamp cord switches the lamp on and off
var nook=document.getElementById('nook');if(!nook)return;
var cord=nook.querySelector('.nk-cord');
function set(on){nook.classList.toggle('on',on);cord.setAttribute('aria-pressed',on);cord.setAttribute('aria-label',on?'Pull the lamp cord to turn the lamp off':'Pull the lamp cord to turn the lamp on')}
// the lamp starts off on every visit, including when you come back with the back button
try{localStorage.removeItem('zb-lamp')}catch(e){}
window.addEventListener('pageshow',function(e){if(e.persisted)set(false)});
cord.addEventListener('click',function(){nook.classList.add('pull');setTimeout(function(){nook.classList.remove('pull')},180);set(!nook.classList.contains('on'))});
nook.addEventListener('click',function(e){var b=e.target.closest('.nk-book');if(!b)return;
  var slug=b.dataset.ch.toLowerCase().replace(/\s+/g,'-');location.hash='#book/'+slug;});
})();
