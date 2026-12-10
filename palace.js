(function(){
var N=window.NOTES||[],by={};N.forEach(function(n){by[n.id]=n});
var root=document.getElementById('mp'),q='',f='All';
var cols=['All','Essays','Poetry','Book Reports','Scripts'];
function esc(s){return s.replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function label(n){return n.c==='Poetry'&&n.s?'Poetry · '+n.s:n.c}
function list(){
  var qq=q.toLowerCase().trim();
  var r=N.filter(function(n){
    if(n.c==='Hubs')return false;
    if(f!=='All'&&n.c!==f)return false;
    return !qq||n.t.toLowerCase().indexOf(qq)>-1||n.x.indexOf(qq)>-1});
  r.sort(function(a,b){return a.t.localeCompare(b.t)});
  return r}
function home(){
  document.getElementById('mi').style.display='';
  root.innerHTML='<div class="mp-tools"><input id="mq" type="search" placeholder="Search the notes" aria-label="Search the notes" value="'+esc(q)+'"><div class="filters" id="mf">'+cols.map(function(c){return'<button class="'+(c===f?'on':'')+'" data-f="'+c+'">'+c+'</button>'}).join('')+'</div></div><p class="mp-count" id="mc"></p><ul class="mp-list" id="ml"></ul>'+
  (by['creative-projects']?'<p class="mp-hubs">Start from a hub: <a href="#/creative-projects">Creative Projects</a> · <a href="#/love-and-other-sins">Love and Other Sins</a></p>':'');
  var inp=document.getElementById('mq');
  inp.oninput=function(){q=inp.value;draw()};
  document.getElementById('mf').onclick=function(e){var b=e.target.closest('button');if(!b)return;f=b.dataset.f;[].forEach.call(this.children,function(x){x.className=x===b?'on':''});draw()};
  draw()}
function draw(){
  var r=list();document.getElementById('mc').textContent=r.length+(r.length===1?' note':' notes');
  document.getElementById('ml').innerHTML=r.map(function(n){return'<li><a href="#/'+n.id+'"><b>'+esc(n.t)+'</b><span>'+esc(label(n))+' · '+n.w+' words</span></a></li>'}).join('')}
function note(id){
  var n=by[id];if(!n)return home();
  document.getElementById('mi').style.display='none';
  var meta=[label(n)];if(n.d)meta.push(n.d);if(n.st)meta.push('Maturity: '+n.st);
  var out=n.l.filter(function(i){return by[i]}),bk=n.b.filter(function(i){return by[i]});
  function chips(a){return a.map(function(i){return'<a href="#/'+i+'">'+esc(by[i].t)+'</a>'}).join('')}
  root.innerHTML='<a class="back" href="#/">← All notes</a><h2 class="mp-t">'+esc(n.t)+'</h2><p class="mp-meta">'+esc(meta.join(' · '))+'</p><div class="mp-body">'+n.h+'</div>'+
  (out.length?'<h3 class="mp-h">Links to</h3><div class="mp-chips">'+chips(out)+'</div>':'')+
  (bk.length?'<h3 class="mp-h">Linked from</h3><div class="mp-chips">'+chips(bk)+'</div>':'');
  document.title=n.t+' — Creative Writing — Zae Blue';window.scrollTo(0,0)}
function route(){
  var m=location.hash.match(/^#\/(.+)$/);
  if(m){note(decodeURIComponent(m[1]))}else{document.title='Creative Writing — Zae Blue';home();}}
window.addEventListener('hashchange',route);route();
})();
