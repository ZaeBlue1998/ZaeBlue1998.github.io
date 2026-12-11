(function(){
var yr=document.getElementById('yr');if(yr)yr.textContent=new Date().getFullYear();
var all=window.NOTES||[],by={};all.forEach(function(n){by[n.id]=n});
// pieces with no text yet stay out of the contents until they're written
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
all.forEach(function(n){var c=clean(n.h);n._h=c.h;n._ref=c.ref;n._w=words(c.h)});
// pieces that are still only the template stay out of the contents until they're written
var N=all.filter(function(n){return n.c!=='Hubs'&&n._w>=6});
var CH=[
  {key:'Mom',label:'Mom',kind:'Poems',test:function(n){return n.c==='Poetry'&&n.s==='Mom'}},
  {key:'Dad',label:'Dad',kind:'Poems',test:function(n){return n.c==='Poetry'&&n.s==='Dad'}},
  {key:'Love',label:'Love',kind:'Poems',test:function(n){return n.c==='Poetry'&&n.s==='Love'}},
  {key:'Essays',label:'Essays',test:function(n){return n.c==='Essays'}},
  {key:'Scripts',label:'Scripts',test:function(n){return n.c==='Scripts'}},
  {key:'Book Reports',label:'Book reports',test:function(n){return n.c==='Book Reports'}}
];
var order=[];
CH.forEach(function(c){c.items=N.filter(c.test).sort(function(a,b){return a.t.localeCompare(b.t)});c.items.forEach(function(n){n._ch=c;order.push(n)})});
var visible={};N.forEach(function(n){visible[n.id]=1});

var book=document.getElementById('cw'),toc=document.getElementById('toc'),rd=document.getElementById('rd'),q=document.getElementById('q'),none=document.getElementById('none');
var wide=matchMedia('(min-width:901px)');
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

function drawToc(){
  var html='',shown=0;
  CH.forEach(function(c){
    var items=c.items.filter(function(n){return visible[n.id]});if(!items.length)return;shown+=items.length;
    html+='<section class="ch" data-key="'+c.key+'"><h2>'+esc(c.label)+' <small>'+items.length+'</small></h2>'+(c.kind?'<p class="kind">'+c.kind+'</p>':'')+
      '<ol>'+items.map(function(n){return'<li><a href="#'+n.id+'" data-id="'+n.id+'">'+esc(n.t)+'</a></li>'}).join('')+'</ol></section>'});
  toc.innerHTML=html;none.hidden=shown>0;mark();
}
var current=null;
function mark(){[].forEach.call(toc.querySelectorAll('a'),function(a){if(a.dataset.id===(current&&current.id))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})}

function open(n,fromUser){
  current=n;var c=n._ch,i=c.items.indexOf(n),prev=c.items[i-1],next=c.items[i+1];
  var noun=c.kind==='Poems'?'poem':c.key==='Essays'?'essay':c.key==='Scripts'?'script':'book report';
  var meta=(c.kind?'A poem about '+esc(c.label):esc(c.label.replace(/s$/,'')))+', '+n._w+' words'+(n._ref?'. Reference: '+esc(n._ref.replace(/<[^>]+>/g,'')):'');
  var out=(n.l||[]).filter(function(id){return by[id]&&by[id]._w>=6&&by[id].c!=='Hubs'}),bk=(n.b||[]).filter(function(id){return by[id]&&by[id]._w>=6&&by[id].c!=='Hubs'});
  var links=out.concat(bk.filter(function(id){return out.indexOf(id)<0}));
  rd.innerHTML='<a class="rd-back" href="#">← All writing</a>'+
    '<h2 class="rd-t">'+esc(n.t)+'</h2><p class="rd-m">'+meta+'</p>'+
    '<div class="rd-b'+(c.kind?' poem':'')+'">'+n._h+'</div>'+
    '<nav class="rd-nav" aria-label="More from '+esc(c.label)+'">'+
      (prev?'<a href="#'+prev.id+'">← Previous '+noun+'<span>'+esc(prev.t)+'</span></a>':'')+
      (next?'<a href="#'+next.id+'">Next '+noun+' →<span>'+esc(next.t)+'</span></a>':'')+'</nav>'+
    (links.length?'<div class="rd-links"><h3>Connected pieces</h3><div>'+links.map(function(id){return'<a href="#'+id+'">'+esc(by[id].t)+'</a>'}).join('')+'</div></div>':'');
  // links inside the notes point at "#/id"; send them through the same router
  [].forEach.call(rd.querySelectorAll('.rd-b a[href^="#/"]'),function(a){a.setAttribute('href','#'+a.getAttribute('href').slice(2))});
  book.classList.add('is-reading');mark();
  document.title=n.t+' — Creative Writing — Zae Blue';
  if(fromUser){
    if(wide.matches){var top=book.getBoundingClientRect().top+scrollY-90;if(scrollY>top)scrollTo(0,top)}
    else scrollTo(0,book.getBoundingClientRect().top+scrollY-80);
    var cur=toc.querySelector('[aria-current]');if(cur&&wide.matches){var r=cur.getBoundingClientRect(),tr=toc.getBoundingClientRect();if(r.top<tr.top||r.bottom>tr.bottom)cur.scrollIntoView({block:'nearest'})}
  }
}
function route(fromUser){
  var h=decodeURIComponent(location.hash.replace(/^#\/?/,''));
  var n=by[h];
  if(n&&N.indexOf(n)>-1){open(n,fromUser);return}
  book.classList.remove('is-reading');document.title='Creative Writing — Zae Blue';
  if(wide.matches&&order.length){open(order[0],false);book.classList.remove('is-reading')}
  else{current=null;mark()}
}
q.addEventListener('input',function(){
  var s=q.value.toLowerCase().trim();visible={};
  N.forEach(function(n){if(!s||n.t.toLowerCase().indexOf(s)>-1||(n.x||'').indexOf(s)>-1)visible[n.id]=1});
  drawToc();
});
addEventListener('hashchange',function(){route(true)});
wide.addEventListener&&wide.addEventListener('change',function(){route(false)});
drawToc();route(false);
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
  var sec=document.querySelector('.ch[data-key="'+b.dataset.ch+'"]');if(!sec)return;
  var first=sec.querySelector('a[data-id]');if(first)location.hash='#'+first.dataset.id;
  sec.scrollIntoView({block:'nearest'});});
})();
