(function(){
if(!window.matchMedia("(hover:hover) and (pointer:fine)").matches||window.matchMedia("(prefers-reduced-motion:reduce)").matches)return;
var last=0,lx=-99,ly=-99;
document.addEventListener("mousemove",function(e){
var n=performance.now();if(n-last<45)return;
var dx=e.clientX-lx,dy=e.clientY-ly;if(dx*dx+dy*dy<64)return;
last=n;lx=e.clientX;ly=e.clientY;
var s=document.createElement("i");s.className="sp";
s.style.setProperty("--x",e.clientX+"px");s.style.setProperty("--y",e.clientY+"px");
s.style.setProperty("--dx",(Math.random()*16-8)+"px");s.style.setProperty("--dy",(Math.random()*18+4)+"px");
var z=8+Math.random()*10;s.style.width=s.style.height=z+"px";s.style.margin=(-z/2)+"px 0 0 "+(-z/2)+"px";
document.body.appendChild(s);setTimeout(function(){s.remove()},800)},{passive:true});
})();
