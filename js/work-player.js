"use strict";
/* where the films are served from: Bunny (storage zone eandrsn-video, pull zone eandrsn-video.b-cdn.net), where the files sit at the top level
   under the same names as in video/. Empty: the video/ folder next to the page. If Bunny cannot be reached the player falls back to video/ */
var VBASE="https://eandrsn-video.b-cdn.net/";
function vsrc(src){return VBASE?VBASE+src.replace(/^video\//,""):src;}
/* the Work list and the video player */
/* the work list: every title has its own small sound when the pointer reaches it; clicking opens the film in a window over the room,
   leaving the name and the weather showing round it. It counts up to 100% on black, then plays by itself with nothing on top of the picture.
   The controls only appear while the pointer is over it or it is paused. */
(function(){var pl=document.getElementById("player"),sc=document.getElementById("plScrim"),v=document.getElementById("plV"),pct=document.getElementById("plPct"),bar=document.getElementById("plBar"),pp=document.getElementById("plPP"),tm=document.getElementById("plT"),raf=0,t0=0,has=false,hov=false,dragging=false,
    HV=["confirm1","confirm2","confirm3","confirm4","confirm5","confirm6","ding","ding2"];
  var prevG=1;
  function fmt(x){x=Math.max(0,x|0);return ((x/60)|0)+":"+("0"+(x%60)).slice(-2);}
  function show(){pl.classList.toggle("show",pl.classList.contains("ready")&&has&&(hov||v.paused));pp.textContent=v.paused?"Play":"Pause";}
  /* the count always starts at 0 and climbs smoothly to 100: it waits for the window to finish fading in (.3 s), then the number shown (q) only ever
     rises, at most 1/0.33 a second (three times quicker again, Eric 3 Dec 2026: the whole count takes about a third of the time), towards a target: 100% once the film can play, until then whichever is higher of how much has loaded and
     a slow crawl that never reaches 90% (Eric, 3 Dec 2026: it often appeared to start at 15%) */
  var q=0,lastF=0;
  function tick(){var now=performance.now(),el=(now-t0)/1000-.1,dt=Math.min(.25,(now-(lastF||now))/1000),p;lastF=now;if(el<0){pct.textContent="0%";raf=requestAnimationFrame(tick);return;}
    if(has){var buf=0;try{if(v.buffered.length&&v.duration)buf=v.buffered.end(v.buffered.length-1)/Math.min(v.duration,12);}catch(e){}var tg=v.readyState>=3?1:Math.min(.9,Math.max(buf*.9,.9*(1-Math.exp(-el/.7))));q=Math.min(tg,q+dt/.33);p=q;}else p=Math.min(1,el/.53);
    pct.textContent=has||p<1?Math.round(p*100)+"%":"video coming soon";if(p>=1&&has){pct.textContent="100%";var k=t0;setTimeout(function(){if(k!==t0||!pl.classList.contains("on"))return;pl.classList.add("ready");v.play().catch(function(){});show();},95);return;}   /* 100% stays up a moment before the film starts (Eric, 3 Dec 2026) */if(p<1||has)raf=requestAnimationFrame(tick);}
  var fNow="",fMax=0;function fName(el){var li=el.closest?el.closest("li"):null,t=li&&li.querySelector(".t"),n=t&&t.firstChild?String(t.firstChild.textContent).trim():"";if(el!==li&&el.textContent)n+=": "+el.textContent.trim();return n.slice(0,120);}
  function open(li,clk,via){var src=li.getAttribute("data-v");has=!!src;pl.classList.remove("ready","show","vert");var ar=(li.getAttribute("data-ar")||"16x9").split("x");AR=(+ar[0]||16)/(+ar[1]||9);fit();pct.textContent="0%";q=0;lastF=0;bar.value=0;tm.textContent="0:00";if(has){fNow=fName(li);fMax=0;trk("film open",{film:fNow,via:via||"list"});v.src=vsrc(src);v.dataset.fb=src;v.load();}else v.removeAttribute("src");pl.classList.add("on");sc.classList.add("on");t0=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(tick);
    if(sgGain&&AC&&has){prevG=sgGain.gain.value||1;sgGain.gain.setTargetAtTime(.0001,AC.currentTime,.4);}
    if(has){vidOn=true;asType("playback");var lag=clk?.3:0;if(master&&AC){master.gain.setTargetAtTime(0,AC.currentTime+lag,.3);setTimeout(function(){if(vidOn&&AC)try{AC.suspend();}catch(_){}},700+lag*1000);}}}   /* after a click the room fades a moment later, so the click sound is heard whole */   /* the room's sound is stopped outright, not just silenced, so on iPhone it starts afresh as background sound when the film closes */   /* the room goes completely quiet while a film plays: music, rain, thunder, everything (Eric, 3 Dec 2026) */
  window.openFilm=function(el,via){if(!el||!el.getAttribute("data-v"))return;enterClick();open(el,true,via);};   /* for the play showreel button (ui.js) */
  function close(){if(!pl.classList.contains("on"))return;pl.classList.remove("on","show","ready");sc.classList.remove("on");cancelAnimationFrame(raf);try{v.pause();}catch(e){}if(document.fullscreenElement){try{document.exitFullscreen().catch(function(){});}catch(e){}}if(v.webkitDisplayingFullscreen){try{v.webkitExitFullscreen();}catch(e){}}fsOut();   /* closing in full screen (a phone on its side) leaves full screen too: an invisible full-screen player used to sit over everything and swallow every swipe and scroll */delete v.dataset.fb;v.removeAttribute("src");try{v.load();}catch(e){}   /* the film is let go of completely: a paused film stayed in the Dynamic Island and on the lock screen with a play button */
    vidOn=false;asType("ambient");if(AC)try{AC.resume();}catch(_){}if(master&&AC)master.gain.setTargetAtTime(sndOn?1:0,AC.currentTime,.4);if(sgGain&&AC&&has)sgGain.gain.setTargetAtTime(musicOff?0:.34,AC.currentTime,.6)   /* back to the music's own level, not whatever it was at when the film opened (it may still have been fading in: the music then stayed almost silent) */;}
  /* scrolling the list under a still mouse plays the same sound for every film that passes under the pointer (Eric, 4 Dec 2026): browsers fire no
     mouseenter while scrolling, so on every scroll the item under the pointer's last position is looked up. wkLi (the item last sounded) stops a
     film sounding twice when the browser does fire mouseenter after the scroll. Mouse only */
  var wkLi=null,wkX=-1,wkY=-1,wkAt=-1e9;   /* wkAt: when a title last sounded; a phone sends the title a mouseenter as a finger taps it, so a tap on one of its films does not sound twice */document.addEventListener("pointermove",function(e){if(e.pointerType==="mouse"){wkX=e.clientX;wkY=e.clientY;}},{passive:true});
  Array.prototype.forEach.call(document.querySelectorAll(".sheet .body"),function(bd){bd.addEventListener("scroll",function(){if(TOUCH||wkX<0)return;
    var el=document.elementFromPoint(wkX,wkY),li=el&&el.closest?el.closest("ol.work li"):null;if(li&&li!==wkLi){wkLi=li;dingAt=-1;ding("close2");}else if(!li)wkLi=null;},{passive:true});});
  Array.prototype.forEach.call(document.querySelectorAll("ol.work li"),function(li,i){li.addEventListener("mouseenter",function(){if(li===wkLi)return;wkLi=li;wkAt=performance.now();dingAt=-1;ding("close2");});li.addEventListener("mouseleave",function(){if(wkLi===li)wkLi=null;});
    /* each film of a title with several (Natural Cycles, Personal projects…) makes the same sound as a title when the mouse reaches it (Eric, 4 Dec 2026) */
    Array.prototype.forEach.call(li.querySelectorAll(".opts button"),function(bt){bt.addEventListener("pointerenter",function(e){if(e.pointerType!=="mouse")return;dingAt=-1;ding("close2");});});   /* every film in the list makes the panel-closing sound (Eric, 3 Dec 2026; was a different sound per item from HV) */
    function go2(e){if(e&&e.target&&e.target.closest&&e.target.closest("a"))return;   /* a link in the line (a client's site) opens that, not the film */
    var b=e&&e.target&&e.target.closest?e.target.closest("button[data-v]"):null;if(!b&&li.querySelector(".opts"))return;var tg=b||li;if(!tg.getAttribute("data-v"))return;if(b&&TOUCH&&performance.now()-wkAt>400){dingAt=-1;ding("close2");}   /* on a touch screen there is no hover: tapping one film of several makes that sound as it opens (Eric, 4 Dec 2026) */enterClick();open(tg,true);}   /* the click of the floor timeline and the phone, as the film is chosen (Eric, 4 Dec 2026): on the click or tap only, not when the film starts */   /* nothing to play yet (Byline Times): no empty player */   /* no sound as a film starts. An item with more than one film (Natural Cycles) opens the one whose button was clicked */
    li.addEventListener("click",go2);li.addEventListener("keydown",function(e){if(e.key==="Enter")go2(e);});});
  /* the window is exactly the shape of the film: as large as fits between the name at the top and the bottom edge, centred. Until the film
     has said its size, the size written on the list item (data-ar, "1920x1080") is used, so the window does not jump when it loads */
  var AR=16/9;function fit(){var mob=innerWidth<=700,top=mob?74:88,bot=mob?16:innerHeight*.05,side=mob?10:innerWidth*.04,aw=innerWidth-2*side,ah=Math.max(120,innerHeight-top-bot),w=aw,h=w/AR;if(h>ah){h=ah;w=h*AR;}
    w=Math.round(w);h=Math.round(h);pl.style.width=w+"px";pl.style.height=h+"px";pl.style.left=Math.round((innerWidth-w)/2)+"px";pl.style.top=Math.round(top+(ah-h)/2)+"px";pl.style.right="auto";pl.style.bottom="auto";}
  v.addEventListener("error",function(){var fb=v.dataset.fb;if(fb&&v.getAttribute("src")!==fb){v.src=fb;v.load();}});   /* Bunny unreachable: the copy next to the page */
  v.addEventListener("loadedmetadata",function(){if(v.videoWidth&&v.videoHeight){AR=v.videoWidth/v.videoHeight;fit();}});window.addEventListener("resize",function(){if(pl.classList.contains("on"))fit();});
  function fsCheck(){if(!pl.classList.contains("on")||!has)return;var land=window.innerWidth>window.innerHeight,small=Math.min(window.innerWidth,window.innerHeight)<560;
    if(land&&small&&!document.fullscreenElement){try{if(pl.requestFullscreen)pl.requestFullscreen().catch(function(){});else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();}catch(e){}}
    else if(!land&&document.fullscreenElement===pl){try{document.exitFullscreen();}catch(e){}}}   /* only the player's own automatic full screen: never the film's, which may be upright on purpose (the full-screen button below) */
  /* the full-screen button (Eric, 4 Dec 2026): the film alone, full screen, in the device's own player. On iPhone that is Apple's player
     (webkitEnterFullscreen: the only full screen an iPhone gives a page); elsewhere the film element itself goes full screen with the browser's
     own controls (Chrome and Samsung Internet on Android, desktop browsers), and on phones the screen is turned to suit the film: sideways for a
     wide film, upright for a tall one (screen.orientation.lock, which only works in full screen; Android browsers allow it, iPhone does not:
     there the film turns when the phone is turned). Leaving full screen puts the film back in its window, still playing. */
  var fsB=document.getElementById("plF"),IOS=/iP(hone|od)/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1&&!v.requestFullscreen);
  function fsOut(){v.controls=false;try{if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock();}catch(e){}}
  function goFull(via){if(!has)return;trk("full screen",{film:fNow,via:via||"button"});var wide=(v.videoWidth&&v.videoHeight?v.videoWidth/v.videoHeight:AR)>1;
    if(v.paused)v.play().catch(function(){});
    if(IOS&&v.webkitEnterFullscreen){try{v.webkitEnterFullscreen();}catch(_){}return;}
    var rq=v.requestFullscreen||v.webkitRequestFullscreen;if(!rq){if(v.webkitEnterFullscreen)try{v.webkitEnterFullscreen();}catch(_){}return;}
    v.controls=true;var pr;try{pr=rq.call(v);}catch(_){v.controls=false;return;}
    function turn(){if(TOUCH&&screen.orientation&&screen.orientation.lock)screen.orientation.lock(wide?"landscape":"portrait").catch(function(){});}
    if(pr&&pr.then)pr.then(turn,function(){v.controls=false;});else turn();
    setTimeout(function(){var f=document.fullscreenElement||document.webkitFullscreenElement;if(f!==v)fsOut();},2000);}
  fsB.addEventListener("click",function(e){e.stopPropagation();goFull();});
  /* a quick pinch outwards on the film opens it full screen too (Eric, 4 Dec 2026), the way a photo opens on a phone. It has to be a real zoom: two
     fingers on the film from the start, spreading apart to at least 1.4 times their first distance and by at least 50 px, within 0.6 s, while the
     film is playing or ready. A pinch inwards, a two-finger tap, one finger, or a slow spread does nothing. While two fingers are on the film the
     page itself is not zoomed. Full screen may only be asked for as a finger lifts (browsers count touchend as a tap, not touchmove), so it opens
     the moment the fingers come off. A trackpad pinch on a laptop cannot open full screen (browsers do not allow it from a pinch), so it is touch only. */
  var pz=null;function pd(t){return Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);}
  pl.addEventListener("touchstart",function(e){if(e.touches.length===2&&has&&pl.classList.contains("ready")&&!v.controls){pz={d0:pd(e.touches),t0:performance.now(),ok:false};}else if(e.touches.length>2)pz=null;},{passive:true});
  pl.addEventListener("touchmove",function(e){if(!pz)return;if(e.touches.length!==2){pz=null;return;}e.preventDefault();var d=pd(e.touches);
    if(!pz.ok&&performance.now()-pz.t0<=600&&d>=pz.d0*1.4&&d-pz.d0>=50)pz.ok=true;},{passive:false});
  pl.addEventListener("touchend",function(e){if(!pz)return;var ok=pz.ok;if(e.touches.length===0||ok)pz=null;if(ok){e.preventDefault();goFull("pinch");}},{passive:false});
  pl.addEventListener("touchcancel",function(){pz=null;});   /* a browser that never answers (or says no): the film's own controls go again */
  ["fullscreenchange","webkitfullscreenchange"].forEach(function(n){document.addEventListener(n,function(){var f=document.fullscreenElement||document.webkitFullscreenElement;if(f!==v)fsOut();});});
  v.addEventListener("webkitendfullscreen",fsOut);
  window.addEventListener("orientationchange",function(){setTimeout(fsCheck,250);});window.addEventListener("resize",fsCheck);
  v.addEventListener("click",function(){if(v.controls)return;   /* in full screen the browser's own controls handle clicks */if(v.paused)v.play();else v.pause();});v.addEventListener("play",show);v.addEventListener("pause",show);
  v.addEventListener("ended",function(){if(has&&fMax<4){fMax=4;trk("film watched",{film:fNow,reached:"100%"});}});   /* how far people watch: once per quarter per opening (Umami) */
  v.addEventListener("timeupdate",function(){if(has&&v.duration&&pl.classList.contains("on")){var q4=Math.floor(v.currentTime/v.duration*4);if(q4>fMax&&q4<4){fMax=q4;trk("film watched",{film:fNow,reached:(q4*25)+"%"});}}if(!dragging&&v.duration){bar.value=Math.round(v.currentTime/v.duration*1000);}tm.textContent=fmt(v.currentTime);});
  bar.addEventListener("input",function(){dragging=true;if(v.duration)v.currentTime=bar.value/1000*v.duration;});bar.addEventListener("change",function(){dragging=false;});
  pp.addEventListener("click",function(){if(v.paused)v.play();else v.pause();});pl.addEventListener("mouseenter",function(){hov=true;show();});pl.addEventListener("mouseleave",function(){hov=false;show();});
  document.getElementById("plX").addEventListener("click",close);sc.addEventListener("click",close);document.addEventListener("keydown",function(e){if(e.key==="Escape"&&pl.classList.contains("on")){e.stopImmediatePropagation();close();}else if(e.key===" "&&pl.classList.contains("on")&&has){e.preventDefault();e.stopImmediatePropagation();if(v.paused)v.play();else v.pause();}},true);})();
/* the box that draws itself round a work title on hover: one rounded rectangle, traced from its top-left corner (styled in style.css). The line is
   built point by point up to how far it has drawn, so nothing exists ahead of it. (A dashed stroke was used before: Safari showed the not-yet-drawn
   part as a grey outline, with pathLength and with lengths in px alike.) Draws in 0.8 s on hover or focus, takes itself back in 0.15 s on leaving. */
[].forEach.call(document.querySelectorAll("ol.work li"),function(li){var t=li.querySelector(".t");if(!t)return;var ns="http://www.w3.org/2000/svg",sv=document.createElementNS(ns,"svg"),pa=document.createElementNS(ns,"path");
  sv.setAttribute("class","box");sv.setAttribute("aria-hidden","true");sv.appendChild(pa);t.appendChild(sv);
  var pts=[],cum=[],L=1,k=0,k0=0,goal=0,t0=0,raf=0,hov=false,foc=false;
  function build(){var w=sv.clientWidth||sv.getBoundingClientRect().width,h=sv.clientHeight||sv.getBoundingClientRect().height,r=Math.min(8,w/2,h/2),n=10,q,a;pts=[];
    function arc(cx,cy,a0){for(q=0;q<=n;q++){a=a0+q/n*Math.PI/2;pts.push([cx+r*Math.cos(a),cy+r*Math.sin(a)]);}}
    pts.push([r,0]);arc(w-r,r,-Math.PI/2);arc(w-r,h-r,0);arc(r,h-r,Math.PI/2);arc(r,r,Math.PI);
    cum=[0];for(q=1;q<pts.length;q++)cum.push(cum[q-1]+Math.hypot(pts[q][0]-pts[q-1][0],pts[q][1]-pts[q-1][1]));L=cum[cum.length-1]||1;paint();}
  function paint(){if(k<=0){pa.setAttribute("d","");sv.style.opacity="0";return;}sv.style.opacity="1";var d=k*L,o="M"+pts[0][0].toFixed(1)+" "+pts[0][1].toFixed(1),q;
    for(q=1;q<pts.length;q++){if(cum[q]<=d){o+="L"+pts[q][0].toFixed(1)+" "+pts[q][1].toFixed(1);continue;}var f=(d-cum[q-1])/((cum[q]-cum[q-1])||1);o+="L"+(pts[q-1][0]+(pts[q][0]-pts[q-1][0])*f).toFixed(1)+" "+(pts[q-1][1]+(pts[q][1]-pts[q-1][1])*f).toFixed(1);break;}
    pa.setAttribute("d",o);}
  function tick(now){var dur=goal?.8:.15,u=Math.min(1,(now-t0)/1000/dur),e=goal?1-Math.pow(1-u,3):u;k=k0+(goal-k0)*e;paint();raf=u<1?requestAnimationFrame(tick):0;}
  function set(){var g=hov||foc?1:0;if(g===goal)return;goal=g;k0=k;t0=performance.now();if(g){k0=0;k=0;}if(!raf)raf=requestAnimationFrame(tick);}
  if(window.matchMedia&&matchMedia("(hover:hover)").matches){li.addEventListener("mouseenter",function(){hov=true;set();});li.addEventListener("mouseleave",function(){hov=false;set();});}
  li.addEventListener("focus",function(){foc=li.matches(":focus-visible");set();});li.addEventListener("blur",function(){foc=false;set();});
  build();if(window.ResizeObserver)new ResizeObserver(build).observe(t);});

/* an item with several films (Natural Cycles, the personal projects) opens out on hover; near the bottom of the list its buttons would open
   out of sight. While it grows, the list scrolls up with it, so every button stays in view; it never scrolls the other way. */
Array.prototype.forEach.call(document.querySelectorAll("ol.work li"),function(li){if(!li.querySelector(".opts"))return;
  function follow(){var box=li.closest(".body"),t0=performance.now();if(!box||TOUCH)return;   /* not on touch screens: the buttons are always open there, and nudging the list fought a finger scrolling it */
    (function f(){var lb=li.getBoundingClientRect().bottom,bb=box.getBoundingClientRect().bottom-30;if(lb>bb)box.scrollTop+=Math.min(lb-bb,Math.max(2,(lb-bb)*.35));if(performance.now()-t0<900)requestAnimationFrame(f);})();}
  var o=li.querySelector(".opts");function oh(){o.style.setProperty("--oh",o.scrollHeight+"px");}   /* the row's real height, so it opens and closes evenly */
  oh();window.addEventListener("resize",oh);
  li.addEventListener("mouseenter",function(){oh();follow();});li.addEventListener("focusin",function(){oh();follow();});});

/* the section heading of the Work list stays pinned under "work" while you scroll, so you always see which part of the list you are in
   (Eric, 21 Dec 2026). It is a copy of the headings (.group) laid over the top of the list: hidden while the section's own heading is
   still in view, shown the moment that heading slides under it, so the hand-over is seamless. When the next section's heading reaches it,
   the label flips over like a split-flap sign: the old name folds away and the new one folds in, downwards when you scroll down, upwards
   when you scroll back up */
(function(){var bd=document.querySelector("#work .body");if(!bd)return;var G=[].slice.call(bd.querySelectorAll(".group"));if(!G.length)return;
  var sk=document.createElement("div");sk.className="stk";sk.setAttribute("aria-hidden","true");sk.innerHTML='<div class="group stk-g"><span class="stk-w"></span></div>';bd.insertBefore(sk,bd.firstChild);
  var W=sk.querySelector(".stk-w"),cur=-1,lbl=null,red=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
  function fit(){var cs=getComputedStyle(bd),pl=cs.paddingLeft,pr=cs.paddingRight,pt=parseFloat(cs.paddingTop)||0;sk.style.marginLeft="-"+pl;sk.style.marginRight="-"+pr;sk.style.paddingLeft=pl;sk.style.paddingRight=pr;
    sk.style.top=(-pt)+"px";sk.style.marginTop=(-pt)+"px";sk.style.paddingTop=(pt+8)+"px";sk.style.marginBottom=(-sk.offsetHeight+pt)+"px";}
  function set(k,dir){var t=G[k].textContent,n=document.createElement("span");n.className="stk-l";n.textContent=t;
    if(lbl&&dir&&!red){var o=lbl;o.className="stk-l out"+(dir>0?"-dn":"-up");n.className="stk-l in"+(dir>0?"-dn":"-up");setTimeout(function(){o.remove();},560);}else if(lbl)lbl.remove();
    W.appendChild(n);lbl=n;}
  function upd(){var line=W.getBoundingClientRect().top+1,k=-1;for(var i=0;i<G.length;i++)if(G[i].getBoundingClientRect().top<=line)k=i;
    if(k===cur)return;var was=cur;cur=k;if(k<0){sk.classList.remove("on");return;}
    set(k,was<0?0:(k>was?1:-1));sk.classList.add("on");}
  bd.addEventListener("scroll",upd,{passive:true});window.addEventListener("resize",function(){fit();upd();});
  fit();upd();new MutationObserver(function(){fit();upd();}).observe(document.getElementById("work"),{attributes:true,attributeFilter:["class"]});})();
