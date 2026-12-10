(function(){
var yr=document.getElementById('yr');if(yr)yr.textContent=new Date().getFullYear();
// studio wall: fill each row edge to edge at a shared height, so every piece keeps its own shape
var wall=document.querySelector('.wall');
if(wall&&'ResizeObserver' in window){
  var pcs=[].slice.call(wall.querySelectorAll('.pc')),lastW=0;
  function lay(){
    var W=wall.clientWidth;if(!W||W===lastW)return;lastW=W;
    var gap=parseFloat(getComputedStyle(wall).columnGap)||16,target=W<560?190:W<900?230:Math.min(340,W*.24),n=pcs.length;
    pcs.forEach(function(p){p._ar=parseFloat(p.style.getPropertyValue('--ar'))});
    function h(i,j){var s=0;for(var k=i;k<j;k++)s+=pcs[k]._ar;return (W-gap*(j-i-1))/s}
    // pick the row breaks that keep every row closest to the target height
    var best=[0],from=[0];
    for(var j=1;j<=n;j++){best[j]=Infinity;for(var i=0;i<j;i++){var hh=h(i,j),c=best[i]+Math.pow(Math.log(hh/target),2)*(j-i);if(c<best[j]){best[j]=c;from[j]=i}}}
    var cuts=[],j2=n;while(j2>0){cuts.unshift([from[j2],j2]);j2=from[j2]}
    cuts.forEach(function(r){var hh=h(r[0],r[1])-.5;for(var k=r[0];k<r[1];k++)pcs[k].style.width=Math.floor(pcs[k]._ar*hh)+'px'});
    wall.classList.add('is-set');
  }
  new ResizeObserver(lay).observe(wall);
}
var smooth=matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';

// film strip arrows: scroll by most of a screen, and dim an arrow at the end of its strip
[].forEach.call(document.querySelectorAll('.tone'),function(s){
  var st=s.querySelector('.strip'),pv=s.querySelector('.prev'),nx=s.querySelector('.next');
  function step(dir){st.scrollBy({left:dir*st.clientWidth*.8,behavior:smooth})}
  function upd(){pv.disabled=st.scrollLeft<4;nx.disabled=st.scrollLeft+st.clientWidth>=st.scrollWidth-4}
  pv.onclick=function(){step(-1)};nx.onclick=function(){step(1)};
  st.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();
  st.addEventListener('keydown',function(e){if(e.target!==st)return;if(e.key==='ArrowRight'){e.preventDefault();step(1)}if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}});
});

// lightbox: moves through the photos of one series at a time
var lb=document.createElement('div');lb.id='lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Photo viewer');
lb.innerHTML='<button class="x" aria-label="Close">✕</button><button class="p" aria-label="Previous photo">←</button><img alt=""><button class="n" aria-label="Next photo">→</button>';
document.body.appendChild(lb);
var im=lb.querySelector('img'),set=[],i=0,back=null;
function show(n){i=(n+set.length)%set.length;im.src=set[i].dataset.big;im.alt=set[i].getAttribute('aria-label').replace(', open large','')}
function open(btn){set=[].slice.call(btn.closest('.strip').querySelectorAll('.ph'));back=btn;show(set.indexOf(btn));lb.classList.add('open');lb.querySelector('.x').focus()}
function close(){lb.classList.remove('open');if(back)back.focus()}
document.addEventListener('click',function(e){var b=e.target.closest('.ph');if(b)open(b)});
lb.querySelector('.x').onclick=close;lb.querySelector('.p').onclick=function(){show(i-1)};lb.querySelector('.n').onclick=function(){show(i+1)};
lb.addEventListener('click',function(e){if(e.target===lb)close()});
document.addEventListener('keydown',function(e){if(!lb.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowRight')show(i+1);if(e.key==='ArrowLeft')show(i-1)});
var sx=null;lb.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
lb.addEventListener('touchend',function(e){if(sx===null)return;var d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>50)show(i+(d<0?1:-1));sx=null});
})();
