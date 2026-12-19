"use strict";
/* panels and routing, copy address, pointer handling, phone swipe */
window.addEventListener("resize",function(){resize();if(reduce)draw(12);});

var scrim=document.getElementById("scrim"),sheets={work:document.getElementById("work"),about:document.getElementById("about")},last=null,shown=null;
function show(name){
  var nw=sheets[name]?name:null;if(nw&&nw!==shown){ding(pick("open"));trk("panel open",{panel:nw});}else if(!nw&&shown)ding(pick("close"));shown=nw;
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
function overWhat(e){for(var k in hit)if(inside(hit[k],e.clientX,e.clientY)||underPin(k,e.clientX,e.clientY))return k;return null;}
/* the strip of room between a button and the thing it sits on (the Work button just above the big screen's slanting top edge: 5 to 50 px of
   empty floor) counts as that thing, so going from the button down onto the screen never leaves the hover (Eric, 4 Dec 2026) */
function underPin(k,x,y){var el=pinEls[k],P0=hit[k];if(!el||!P0||el.style.visibility==="hidden")return false;var r=el.getBoundingClientRect();if(x<r.left||x>r.right||y<r.bottom)return false;
  var i,a,b,yb=1e9;for(i=0;i<P0.length;i++){a=P0[i];b=P0[(i+1)%P0.length];if((a[0]-x)*(b[0]-x)<=0&&a[0]!==b[0]){var yy=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);if(yy>=r.bottom-1&&yy<yb)yb=yy;}}
  return yb-r.bottom<80&&y<=yb;}
function overModel(e){return Math.hypot(e.clientX-objScr[0],e.clientY-objScr[1])<1.75*s;}
function setHot(k){if(k===hotCv)return;hotCv=k;checkWork();for(var n in pinEls)pinEls[n].classList.toggle("hot",n===k);}
cv.addEventListener("pointermove",function(e){if(DS!==null)return;var o=overModel(e);if(o&&!overObj){respin();spinSound();userSpin();}overObj=o;var k=o?null:overWhat(e);setHot(k);
  // over the big screen the pointer shows for a moment, then gets out of the way of the picture
  if(k==="work"){if(!curT&&!curGone)curT=setTimeout(function(){curT=null;curGone=true;cv.style.cursor="none";},650);cv.style.cursor=curGone?"none":"pointer";}
  else{if(curT){clearTimeout(curT);curT=null;}curGone=false;var tvO=!o&&!k&&!!tvHit&&inPolyS(tvHit,e.clientX,e.clientY);if(tvO&&!tvHot){dingAt=-1;ding("tvhover");}tvHot=tvO;   /* the TV screen: the logo lights up, with its own sound */
  cv.style.cursor=o||k||tvO?"pointer":"";}});
var curT=null,curGone=false;
cv.addEventListener("pointerleave",function(e){tvHot=false;var to=e.relatedTarget&&e.relatedTarget.closest?e.relatedTarget.closest(".pin"):null;if(to&&hotCv&&to.dataset.k===hotCv)hotPin=hotCv;   /* off the big screen straight onto the Work button: the hover is handed over, not ended (the same for the desk and the phone) */overObj=false;setHot(null);cv.style.cursor="";if(curT){clearTimeout(curT);curT=null;}curGone=false;});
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
(function(){var b=document.getElementById("dz");if(!b)return;if(!reduce&&!XM)b.classList.add("on");   /* Christmas is on (xmas.js): no destroy button for the rest of the session, "we dont wanna destroy christmas" (Eric, 19 Dec 2026) */
  function go(){b.classList.add("gone");setTimeout(function(){b.classList.remove("on");},350);}
  b.addEventListener("pointerenter",function(){dsLoad();});   /* the collapse sounds start loading as the pointer reaches the button (typing destroy was removed, Eric 3 Dec 2026: the button is the only way in) */
  b.addEventListener("click",function(){go();if(!XM)destroy();});
  setInterval(function(){if((DS!==null||XM)&&b.classList.contains("on")&&!b.classList.contains("gone"))go();},250);})();   /* the room is going by other means (typed): it goes too */

/* every link to another site opens in a new tab, the site stays open behind it. The links already say so (target="_blank"); this makes sure
   of it where a browser or a click passed on from the canvas (the phone, the pins) would not. Only if the browser blocks the new tab does the link work as normal. */
document.addEventListener("click",function(e){var a=e.target&&e.target.closest?e.target.closest('a[href^="http"]'):null;if(!a||e.defaultPrevented||e.button>0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  var w=null;try{w=window.open(a.href,"_blank");}catch(_){}if(w){try{w.opener=null;}catch(_){}e.preventDefault();}});

/* Touch screens: the panels scroll the browser's own way again (Eric, 4 Dec 2026). Taking the scrolling over in code (3 Dec) froze just the same:
   the cause was the room, which went on drawing 60 frames a second behind the panel and kept iPhone too busy to scroll. While a panel or a film
   is open on a touch screen the room now stops drawing (loop.js), and the panel is scrolled by iPhone itself. */

/* play showreel (Eric, 6 Dec 2026): opens the showreel straight away, from the room, without the Work panel. It sits just right of the
   refresh button, the same height; if that would run into the destroy button (a narrow phone) it stands just above refresh instead.
   It fades out when the room starts to collapse, like the destroy button */
(function(){var b=document.getElementById("sr"),re=document.getElementById("re"),dz=document.getElementById("dz");if(!b||!re)return;
  function place(){var r=re.getBoundingClientRect();if(!r.width)return;var gap=Math.max(10,r.height*.28),w=b.offsetWidth,d=dz&&dz.classList.contains("on")&&!dz.classList.contains("gone")?dz.getBoundingClientRect():null;
    if(d&&d.width&&r.right+gap+w>d.left-gap){b.style.left=r.left+"px";b.style.bottom=(window.innerHeight-r.top+gap)+"px";}else{b.style.left=(r.right+gap)+"px";b.style.bottom=(window.innerHeight-r.bottom)+"px";}}
  addEventListener("resize",place);if(window.MutationObserver)new MutationObserver(place).observe(document.body,{attributes:true,attributeFilter:["class"]});   /* placed the moment enter shows the room (body.in), before that frame is painted, so it appears with refresh; it used to wait for the half-second timer */
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(place);setInterval(place,500);place();
  b.addEventListener("pointerenter",function(e){if(e.pointerType==="mouse")ding("re1");});
  b.addEventListener("click",function(){openFilm(document.querySelector('ol.work li[data-v="video/showreel.mp4"]'),"showreel button");});
  setInterval(function(){if(DS!==null&&!b.classList.contains("gone"))b.classList.add("gone");},250);})();

/* visitor counts (Umami events, see trk in core.js): the buttons and links that matter. One listener for the whole page, so nothing is missed */
document.addEventListener("click",function(e){var t=e.target&&e.target.closest?e.target:null;if(!t)return;var a;
  if(t.closest('[data-k="insta"]'))trk("instagram");
  else if(t.closest(".cta"))trk("email");
  else if(t.closest("#copy"))trk("copy address");
  else if(t.closest("#re"))trk("refresh");
  else if(t.closest("#dz"))trk("destroy");
  else if(t.closest("#sr"))trk("showreel button");
  else if((a=t.closest("a[href^='http']"))){var h="";try{h=new URL(a.href).hostname.replace(/^www\./,"");}catch(_){}trk("link out",{to:h,where:a.closest("#about")?"about":a.closest("#work")?"work":"page"});}},true);
/* on a phone the Work and About panels come up from the bottom as a sheet: its top strip (the handle and the title row, not the Close button) can
   be dragged (Eric, 11 Dec 2026). The sheet follows the finger down, and a little way up with growing resistance; let go past a quarter of its
   height, or with a flick downwards, and it slides away and closes; otherwise it springs back. The dim over the room fades with it */
(function(){
  function bottom(){return innerWidth<=700&&!(innerHeight<=500&&innerWidth>=560);}   /* the bottom-sheet layout in style.css */
  var EZ="cubic-bezier(.2,.8,.2,1)";
  Object.keys(sheets).forEach(function(k){var sh=sheets[k],hd=sh.querySelector("header"),drag=null;
    function setY(y){sh.style.transform="translateY("+y+"px)";scrim.style.opacity=String(clamp(1-y/sh.offsetHeight,0,1));}
    function tidy(){sh.style.transition="";sh.style.transform="";scrim.style.transition="";scrim.style.opacity="";}
    hd.addEventListener("pointerdown",function(e){if(!bottom()||!sh.classList.contains("on")||e.button>0||(e.target.closest&&e.target.closest("button")))return;
      drag={id:e.pointerId,y0:e.clientY,y:0,s:[[e.timeStamp,e.clientY]]};try{hd.setPointerCapture(e.pointerId);}catch(_){}sh.style.transition="none";scrim.style.transition="none";e.preventDefault();});
    hd.addEventListener("pointermove",function(e){if(!drag||e.pointerId!==drag.id)return;var d=e.clientY-drag.y0;drag.y=d>=0?d:-28*(1-Math.exp(d/90));setY(drag.y);
      drag.s.push([e.timeStamp,e.clientY]);if(drag.s.length>6)drag.s.shift();});
    function end(e){if(!drag||e.pointerId!==drag.id)return;var dr=drag,h=sh.offsetHeight,b=dr.s[dr.s.length-1],a=dr.s[0],q;for(q=dr.s.length-1;q>=0&&b[0]-dr.s[q][0]<=110;q--)a=dr.s[q];var v=b[0]>a[0]?(b[1]-a[1])/(b[0]-a[0]):0;drag=null;   /* px a ms over the last few moves */
      if(e.type!=="pointercancel"&&(dr.y>h*.25||(v>.4&&dr.y>12))){var ms=Math.round(clamp((h-dr.y)/Math.max(1.6,v*1.2),140,320));
        sh.style.transition="transform "+ms+"ms "+EZ;scrim.style.transition="opacity "+ms+"ms";sh.style.transform="translateY(103%)";scrim.style.opacity="0";
        setTimeout(function(){go(null);tidy();},ms+20);}
      else{sh.style.transition="transform .34s "+EZ;scrim.style.transition="opacity .34s";sh.style.transform="";scrim.style.opacity="";setTimeout(function(){if(!drag){sh.style.transition="";scrim.style.transition="";}},360);}}
    hd.addEventListener("pointerup",end);hd.addEventListener("pointercancel",end);});
})();
