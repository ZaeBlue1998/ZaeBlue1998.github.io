(function(){
var list=document.getElementById('ixl'),fl=document.getElementById('ixfl'),fimg=fl.querySelector('img'),body=document.body;
var links=[].slice.call(list.querySelectorAll('a'));
var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
var x=0,y=0,cx=0,cy=0,raf=0,active=null;

// warm the cache so a piece is ready the moment its title is reached
links.forEach(function(a){var i=new Image();i.src=a.dataset.img});

function place(){
  var w=fl.offsetWidth,h=fl.offsetHeight,vw=innerWidth,vh=innerHeight;
  // sit above the cursor so the title you're on stays readable; drop below if there's no room
  var tx=x-w*.35,ty=y-h-34;
  if(openDd&&active&&openDd.contains(active)){var mr=openDd.querySelector('.ix-menu').getBoundingClientRect();tx=mr.right+24;ty=y-h*.4;if(tx+w>vw-16)tx=mr.left-w-24}
  else if(ty<76)ty=y+44;
  tx=Math.max(16,Math.min(tx,vw-w-16));
  ty=Math.max(76,Math.min(ty,vh-h-16));
  if(still){cx=tx;cy=ty}else{cx+=(tx-cx)*.18;cy+=(ty-cy)*.18}
  fl.style.transform='translate3d('+cx.toFixed(1)+'px,'+cy.toFixed(1)+'px,0)';
  if(!still&&active&&(Math.abs(tx-cx)>.5||Math.abs(ty-cy)>.5))raf=requestAnimationFrame(place);else raf=0;
}
function kick(){if(!raf)raf=requestAnimationFrame(place)}
function show(a,fromKey){
  if(active)active.classList.remove('is-on');
  active=a;a.classList.add('is-on');if(list.contains(a))list.classList.add('is-looking');
  if(fimg.getAttribute('src')!==a.dataset.img)fimg.src=a.dataset.img;
  fl.classList.add('on');
  body.style.setProperty('--room',a.dataset.tint);
  if(fromKey){var r=a.getBoundingClientRect();x=r.left+Math.min(r.width*.55,innerWidth*.5);y=r.top+r.height/2;cx=x;cy=y-200}
  kick();
}
function hide(){
  if(active)active.classList.remove('is-on');active=null;
  list.classList.remove('is-looking');fl.classList.remove('on');
  body.style.removeProperty('--room');
}
links.forEach(function(a){
  a.addEventListener('mouseenter',function(e){x=e.clientX;y=e.clientY;if(!fl.classList.contains('on')){cx=x-fl.offsetWidth*.35;cy=y-fl.offsetHeight-34}show(a)});
  a.addEventListener('focus',function(){show(a,true)});
  a.addEventListener('blur',function(){if(active===a)hide()});
});
list.addEventListener('mousemove',function(e){x=e.clientX;y=e.clientY;kick()});
list.addEventListener('mouseleave',hide);
addEventListener('scroll',function(){if(active&&!active.matches(':hover')&&document.activeElement!==active)hide()},{passive:true});

// type menus: each opens a mini index of that type's projects
var dds=[].slice.call(document.querySelectorAll('.ix-dd')),openDd=null,hoverOk=matchMedia('(hover:hover) and (pointer:fine)').matches,shut=0;
function setOpen(dd,on){
  var b=dd.querySelector('button'),m=dd.querySelector('.ix-menu');
  b.setAttribute('aria-expanded',on);m.hidden=!on;
  if(on){if(openDd&&openDd!==dd)setOpen(openDd,false);openDd=dd;
    m.style.left='';var r=m.getBoundingClientRect();if(r.right>innerWidth-12)m.style.left=(parseFloat(getComputedStyle(m).left)-(r.right-innerWidth+12))+'px';}
  else if(openDd===dd){openDd=null;hide()}
}
dds.forEach(function(dd){
  var b=dd.querySelector('button');
  b.addEventListener('click',function(){setOpen(dd,b.getAttribute('aria-expanded')!=='true')});
  if(hoverOk){
    dd.addEventListener('mouseenter',function(){clearTimeout(shut);setOpen(dd,true)});
    dd.addEventListener('mouseleave',function(){shut=setTimeout(function(){setOpen(dd,false)},260)});
  }
  [].forEach.call(dd.querySelectorAll('.ix-menu a'),function(a){
    a.addEventListener('mouseenter',function(e){x=e.clientX;y=e.clientY;show(a)});
    a.addEventListener('mousemove',function(e){x=e.clientX;y=e.clientY;kick()});
    a.addEventListener('mouseleave',hide);
    a.addEventListener('focus',function(){show(a,true)});
    a.addEventListener('blur',function(){if(active===a)hide()});
  });
});
document.addEventListener('click',function(e){if(openDd&&!openDd.contains(e.target))setOpen(openDd,false)});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&openDd){var b=openDd.querySelector('button');setOpen(openDd,false);b.focus()}});

var yr=document.getElementById('yr');if(yr)yr.textContent=new Date().getFullYear();
})();

// ---- show work by where it came from: all / student / personal / client (work.html?c=student etc.) ----
(function(){
var bar=document.getElementById('ixc');if(!bar)return;
var soon=document.getElementById('ixs'),list=document.getElementById('ixl');
var btns=[].slice.call(bar.querySelectorAll('button'));
function set(k,push){
  if(!btns.some(function(b){return b.dataset.ctx===k}))k='all';
  btns.forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.ctx===k))});
  [].forEach.call(document.querySelectorAll('#ixl>li,.ix-menu li'),function(li){li.hidden=!(k==='all'||li.dataset.ctx===k)});
  // each type menu counts only what's showing, and hides when it has nothing
  [].forEach.call(document.querySelectorAll('.ix-dd'),function(dd){
    var n=dd.querySelectorAll('.ix-menu li:not([hidden])').length,sup=dd.querySelector('button sup');
    if(sup)sup.textContent=n;dd.hidden=!n});
  var empty=!list.querySelector('li:not([hidden])');
  soon.hidden=!empty;document.getElementById('ixf').hidden=empty;
  if(push){var u=new URL(location.href);if(k==='all')u.searchParams.delete('c');else u.searchParams.set('c',k);history.replaceState(null,'',u)}
}
btns.forEach(function(b){b.addEventListener('click',function(){set(b.dataset.ctx,true)})});
set(new URLSearchParams(location.search).get('c')||'all',false);
})();
