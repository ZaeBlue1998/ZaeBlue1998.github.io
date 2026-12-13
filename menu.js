// phone menu: the header's menu button opens the whole site menu full-screen
(function(){
var h=document.querySelector('header.site'),b=h&&h.querySelector('.nav-toggle');if(!b)return;
var nav=h.querySelector('nav');nav.id=nav.id||'site-nav';b.setAttribute('aria-controls',nav.id);
function set(open){h.classList.toggle('open',open);document.documentElement.classList.toggle('menu-open',open);
  b.setAttribute('aria-expanded',open);b.querySelector('.nt-l').textContent=open?'close':'menu';
  if(open){var f=nav.querySelector('a');f&&f.focus({preventScroll:true})}}
b.addEventListener('click',function(){set(!h.classList.contains('open'))});
addEventListener('keydown',function(e){if(e.key==='Escape'&&h.classList.contains('open')){set(false);b.focus()}});
// going back to a page from the back button must not leave the menu open
addEventListener('pageshow',function(){set(false)});
matchMedia('(min-width:701px)').addEventListener('change',function(e){if(e.matches)set(false)});
})();
// browsing any page keeps the visit going, so the landing intro doesn't replay mid-visit
try{if(sessionStorage.getItem('zb-seen'))sessionStorage.setItem('zb-seen',String(Date.now()))}catch(e){}
// phone helpers
(function(){
if(!matchMedia('(max-width:700px)').matches)return;
// a text-art scene wider than the screen starts centred on its middle (the medicine cabinet), and you swipe for the rest
document.querySelectorAll('.su-wrap').forEach(function(w){
  if(w.scrollWidth>w.clientWidth+4){w.scrollLeft=(w.scrollWidth-w.clientWidth)/2;w.classList.add('swipe')}
});
// long introductions show their first lines, with a button for the rest
document.querySelectorAll('.cw-intro').forEach(function(p){
  if(p.scrollHeight<=p.clientHeight+4)return;
  var b=document.createElement('button');b.type='button';b.className='more-btn';b.textContent='Read more';b.setAttribute('aria-expanded','false');
  b.addEventListener('click',function(){var o=p.classList.toggle('full');b.textContent=o?'Show less':'Read more';b.setAttribute('aria-expanded',o)});
  p.after(b);
});
})();
// share button on projects, artworks and posts: the phone's share sheet, or copy the link
document.querySelectorAll('.share-btn').forEach(function(b){
  var ok=b.parentNode.querySelector('.share-ok');
  b.addEventListener('click',function(){
    var c=document.querySelector('link[rel=canonical]'),url=c?c.href:location.href.split('#')[0],title=document.title;
    if(navigator.share){navigator.share({title:title,url:url}).catch(function(){});return}
    var done=function(){ok.textContent='Link copied';clearTimeout(b._t);b._t=setTimeout(function(){ok.textContent=''},2500)};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(url).then(done,function(){prompt('Copy this link:',url)});
    else prompt('Copy this link:',url);
  });
});
