(function(){
var y=document.getElementById("yr");if(y)y.textContent=new Date().getFullYear();
var f=document.getElementById("filters");
if(f){f.addEventListener("click",function(ev){var b=ev.target.closest("button");if(!b)return;var c=b.dataset.f;
f.querySelectorAll("button").forEach(function(x){x.classList.toggle("on",x===b)});
document.querySelectorAll("#grid .tile").forEach(function(t){t.hidden=!(c==="All"||t.dataset.cat===c)})})}
var imgs=[].slice.call(document.querySelectorAll(".stack img,.vy-body img"));
if(imgs.length){var lb=document.createElement("div");lb.id="lb";
lb.innerHTML='<button class="x" aria-label="Close">✕</button><button class="p" aria-label="Previous">←</button><img alt=""><button class="n" aria-label="Next">→</button>';
document.body.appendChild(lb);var im=lb.querySelector("img"),i=0;
function show(n){i=(n+imgs.length)%imgs.length;im.src=imgs[i].src;im.alt=imgs[i].alt}
function open(n){show(n);lb.classList.add("open")}function close(){lb.classList.remove("open")}
imgs.forEach(function(el,k){el.addEventListener("click",function(){open(k)})});
lb.querySelector(".x").onclick=close;lb.querySelector(".p").onclick=function(){show(i-1)};lb.querySelector(".n").onclick=function(){show(i+1)};
lb.addEventListener("click",function(e){if(e.target===lb)close()});
document.addEventListener("keydown",function(e){if(!lb.classList.contains("open"))return;if(e.key==="Escape")close();if(e.key==="ArrowRight")show(i+1);if(e.key==="ArrowLeft")show(i-1)});
var sx=null;lb.addEventListener("touchstart",function(e){sx=e.touches[0].clientX},{passive:true});
lb.addEventListener("touchend",function(e){if(sx===null)return;var d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>50)show(i+(d<0?1:-1));sx=null})}
})();