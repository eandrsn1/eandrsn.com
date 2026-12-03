"use strict";
/* panels and routing, copy address, pointer handling, phone swipe */
window.addEventListener("resize",function(){resize();if(reduce)draw(12);});

var scrim=document.getElementById("scrim"),sheets={work:document.getElementById("work"),about:document.getElementById("about")},last=null,shown=null;
function show(name){
  var nw=sheets[name]?name:null;if(nw&&nw!==shown)ding(pick("open"));else if(!nw&&shown)ding(pick("close"));shown=nw;
  for(var k in sheets){var on=k===name;sheets[k].classList.toggle("on",on);sheets[k].setAttribute("aria-hidden",on?"false":"true");}
  scrim.classList.toggle("on",!!sheets[name]);document.getElementById("pins").inert=!!sheets[name];
  if(sheets[name])sheets[name].querySelector(".close").focus();else if(last){last.focus();last=null;}
}
function route(){var h=location.hash.replace("#","");show(sheets[h]?h:null);}
function go(name){try{if(name)location.hash=name;else history.replaceState(null,"",location.pathname+location.search);}catch(_){}show(name);}
[].forEach.call(document.querySelectorAll("[data-open]"),function(b){b.addEventListener("click",function(){last=b;go(b.dataset.open);});});
[].forEach.call(document.querySelectorAll("[data-close]"),function(b){b.addEventListener("click",function(){go(null);});});
scrim.addEventListener("click",function(){go(null);});
document.addEventListener("keydown",function(e){if(e.key==="Escape")go(null);});
window.addEventListener("hashchange",route);
var copyBtn=document.getElementById("copy");copyBtn.addEventListener("click",function(){var done=function(ok){copyBtn.textContent=ok?"Copied":"hello@eandrsn.com";setTimeout(function(){copyBtn.textContent="Copy address";},1600);};
  try{navigator.clipboard.writeText("hello@eandrsn.com").then(function(){done(true);},function(){done(false);});}catch(_){done(false);}});
resize();   /* the first route() is in loader.js: opening a panel plays a sound, and sound.js loads after this file */
function inside(pts,x,y){var k=false;for(var i=0,j=pts.length-1;i<pts.length;j=i++){var a=pts[i],b=pts[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])k=!k;}return k;}
function overWhat(e){for(var k in hit)if(inside(hit[k],e.clientX,e.clientY))return k;return null;}
function overModel(e){return Math.hypot(e.clientX-objScr[0],e.clientY-objScr[1])<1.75*s;}
function setHot(k){if(k===hotCv)return;hotCv=k;checkWork();for(var n in pinEls)pinEls[n].classList.toggle("hot",n===k);}
cv.addEventListener("pointermove",function(e){if(DS!==null)return;var o=overModel(e);if(o&&!overObj){respin();spinSound();userSpin();}overObj=o;var k=o?null:overWhat(e);setHot(k);
  // over the big screen the pointer shows for a moment, then gets out of the way of the picture
  if(k==="work"){if(!curT&&!curGone)curT=setTimeout(function(){curT=null;curGone=true;cv.style.cursor="none";},650);cv.style.cursor=curGone?"none":"pointer";}
  else{if(curT){clearTimeout(curT);curT=null;}curGone=false;cv.style.cursor=o||k?"pointer":"";}});
var curT=null,curGone=false;
cv.addEventListener("pointerleave",function(){overObj=false;setHot(null);cv.style.cursor="";if(curT){clearTimeout(curT);curT=null;}curGone=false;});
// the screen, the desk and the phone are clickable themselves, not only their labels
// sideways swipe on phones
/* a swipe can start anywhere on the room, on the Work, About and Instagram buttons too (on a phone they cover a good part of it); a swipe that
   started on a button does not then press it. Not while a panel is open: the panel scrolls itself. */
var panId=null;
document.addEventListener("pointerdown",function(e){if(!panMode||e.button>0||scrim.classList.contains("on"))return;var t=e.target;if(!(t===cv||(t.closest&&t.closest(".pin"))))return;panDrag=true;panMoved=0;panX=e.clientX;panV=0;panId=e.pointerId;},true);
document.addEventListener("pointermove",function(e){if(!panDrag||e.pointerId!==panId)return;var dx=e.clientX-panX;panX=e.clientX;panUserT=performance.now();panMoved+=Math.abs(dx);pan=clamp(pan+dx,-maxPan,maxPan);panV=panV*.6+dx*60*.4;if(reduce)draw(12);},true);
["pointerup","pointercancel"].forEach(function(n){document.addEventListener(n,function(e){if(e.pointerId===panId)panDrag=false;},true);});
document.addEventListener("click",function(e){if(panMoved>8&&e.target.closest&&e.target.closest(".pin")){e.preventDefault();e.stopPropagation();panMoved=0;}},true);
cv.addEventListener("click",function(e){if(DS!==null)return;if(panMoved>8){panMoved=0;return;}if(popAt(e.clientX,e.clientY))return;if(overModel(e))return;var k=overWhat(e);if(k)pinEls[k].click();else secretClick(e.clientX,e.clientY);});
cv.addEventListener("pointerup",function(e){if(e.pointerType!=="mouse"&&panMoved<=8&&overModel(e)){respin();spinSound();userSpin();}});

/* the destroy button: the refresh button's twin, bottom right, there from the moment you enter. One click starts the collapse (as typing destroy
   does) and it fades away quickly; it comes back with the page, when refresh is pressed. Never shown to someone who has asked for reduced motion. */
(function(){var b=document.getElementById("dz");if(!b)return;if(!reduce)b.classList.add("on");
  function go(){b.classList.add("gone");setTimeout(function(){b.classList.remove("on");},350);}
  b.addEventListener("pointerenter",function(){dsLoad();});   /* the collapse sounds start loading as the pointer reaches the button (typing destroy was removed, Eric 3 Dec 2026: the button is the only way in) */
  b.addEventListener("click",function(){go();destroy();});
  setInterval(function(){if(DS!==null&&b.classList.contains("on")&&!b.classList.contains("gone"))go();},250);})();   /* the room is going by other means (typed): it goes too */

/* every link to another site opens in a new tab, the site stays open behind it. The links already say so (target="_blank"); this makes sure
   of it where a browser or a click passed on from the canvas (the phone, the pins) would not. Only if the browser blocks the new tab does the link work as normal. */
document.addEventListener("click",function(e){var a=e.target&&e.target.closest?e.target.closest('a[href^="http"]'):null;if(!a||e.defaultPrevented||e.button>0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  var w=null;try{w=window.open(a.href,"_blank");}catch(_){}if(w){try{w.opener=null;}catch(_){}e.preventDefault();}});

/* Touch screens: the panels are scrolled here, not by the browser. iPhone kept freezing the browser's own scrolling of a panel now and then
   (a panel at its very top or bottom handing the swipe to the page, which cannot move; a one-pixel nudge did not cure it; Eric, 3 Dec 2026).
   So every one-finger drag on a panel is taken over: the panel follows the finger exactly, and a flick carries on and slows like iPhone's own
   scrolling (about 0.998 of its speed kept each millisecond). A finger landing while it still glides stops it, and that tap does not press
   anything, as on iPhone. Nothing here runs with a mouse or trackpad. */
if(TOUCH)[].forEach.call(document.querySelectorAll(".sheet .body"),function(b){var act=false,id=null,ly=0,lt=0,vel=0,raf=0,eat=false,sx=0,sy=0,drag=false;
  function stop(){if(raf)cancelAnimationFrame(raf);raf=0;}
  function glide(){var prev=performance.now();stop();raf=requestAnimationFrame(function f(now){var dt=Math.min(50,now-prev);prev=now;var m=b.scrollHeight-b.clientHeight,y=b.scrollTop+vel*dt;
    b.scrollTop=y;vel*=Math.pow(.998,dt);if(Math.abs(vel)<.015||y<=0||y>=m){raf=0;return;}raf=requestAnimationFrame(f);});}
  function find(e){for(var i=0;i<e.changedTouches.length;i++)if(e.changedTouches[i].identifier===id)return e.changedTouches[i];return null;}
  b.addEventListener("touchstart",function(e){if(e.touches.length!==1){act=false;return;}eat=!!raf;stop();var t=e.touches[0];id=t.identifier;ly=sy=t.clientY;sx=t.clientX;lt=e.timeStamp;vel=0;act=true;drag=false;},{passive:true});
  b.addEventListener("touchmove",function(e){if(!act)return;var t=find(e);if(!t)return;e.preventDefault();
    if(!drag&&Math.abs(t.clientY-sy)<4&&Math.abs(t.clientX-sx)<4)return;drag=true;
    var dy=t.clientY-ly,dt=Math.max(1,e.timeStamp-lt);ly=t.clientY;lt=e.timeStamp;b.scrollTop-=dy;vel=vel*.3+(-dy/dt)*.7;},{passive:false});
  b.addEventListener("touchend",function(e){if(!act||!find(e))return;act=false;if(drag){eat=true;if(e.timeStamp-lt>70)vel=0;if(Math.abs(vel)>.05)glide();}},{passive:true});
  b.addEventListener("touchcancel",function(){act=false;vel=0;},{passive:true});
  b.addEventListener("click",function(e){if(eat){eat=false;e.preventDefault();e.stopPropagation();}},true);
});
