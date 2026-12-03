"use strict";
/* loading counter, enter, refresh button, keyboard secrets */
// loading count, then the word "enter"; the set only starts once you step in
var loadEl=document.getElementById("load"),pctEl=document.getElementById("pct"),enterEl=document.getElementById("enter"),l0=performance.now(),fontsIn=false;
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){fontsIn=true;resize();});else fontsIn=true;
setTimeout(function(){fontsIn=true;},4000);
function counting(now){
  var u=clamp((now-l0)/2600,0,1),v=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,p=Math.floor(v*100);
  if(!fontsIn&&p>92)p=92;
  pctEl.textContent=p+"%";
  if(p<100){requestAnimationFrame(counting);return;}
  setTimeout(function(){pctEl.hidden=true;if(skip)enterEl.click();else enterEl.hidden=false;},350);   /* after refresh it goes straight in; on a first visit you click enter */
}
// the refresh button starts a brand-new session (new colour, new everything): the counter runs as always, then it goes straight in, without enter
var skip=false;try{skip=sessionStorage.getItem("ea-skip")==="1";sessionStorage.removeItem("ea-skip");}catch(_){}
var reEl=document.getElementById("re"),reGo=false;reEl.addEventListener("pointerenter",function(e){if(e.pointerType==="mouse")ding("re1");});
reEl.addEventListener("click",function(){if(reGo)return;reGo=true;dingAt=-1;ding("re2");var cyc=PAL.concat(["iri"]);try{localStorage.removeItem("ea-session");sessionStorage.setItem("ea-skip","1");sessionStorage.setItem("ea-next",cyc[(cyc.indexOf(sess.c)+1)%8]);}catch(_){}setTimeout(function(){location.reload();},AC&&snd.re2?330:0);});   // a beat for the click sound to be heard
if(reduce){pctEl.hidden=true;if(skip)setTimeout(function(){enterEl.click();},60);else enterEl.hidden=false;}else requestAnimationFrame(counting);
var typed="",rHold={},WXK={r:["rain",.7],t:["storm",1],s:["snow",.7],n:["aurora",1],c:["clear",0]};   // hold R, T, S or N for three seconds: rain, thunderstorm, snow, northern lights
["pointermove","pointerdown"].forEach(function(n){document.addEventListener(n,function(){lastInput=performance.now();},{passive:true});});
document.addEventListener("keydown",function(e){if(e.metaKey||e.ctrlKey||e.altKey||!e.key)return;var c=e.key.toLowerCase();
  lastInput=performance.now();
  if(c.length===1&&c!==" "){typed=(typed+c).slice(-7);if(typed.slice(-3)==="des")dsLoad();if(typed.slice(-4)==="eric")ericT=T;if(typed.slice(-5)==="moose")callMoose();if(typed.slice(-3)==="cut")cutGo();if(typed==="destroy")destroy();}
  if(c===" "&&document.body.classList.contains("in")&&!scrim.classList.contains("on")&&!(document.activeElement&&/^(BUTTON|A)$/.test(document.activeElement.tagName))){e.preventDefault();tlPause=!tlPause;}
  if(WXK[c]&&!e.repeat&&!rHold[c])rHold[c]=setTimeout(function(){rHold[c]=null;var w=WXK[c],had=skyNow.fade>0&&skyNow.kind!=="clear";wxOv={kind:w[0],amt:w[1],t0:T+(had?3:0),dur:w[0]==="clear"?1e9:R(40,110),auto:false,from:[skyNow.kind,skyNow.amt,skyNow.fade]};},3000);});
document.addEventListener("keyup",function(e){var c=e.key?e.key.toLowerCase():"";if(rHold[c]){clearTimeout(rHold[c]);rHold[c]=null;}});
document.addEventListener("keydown",function(e){if(e.key==="Enter"&&!enterEl.hidden&&!loadEl.classList.contains("out")){e.preventDefault();enterEl.click();}});
enterEl.addEventListener("click",function(){
  loadEl.classList.add("out");document.body.classList.add("in");startSound();
  t0=performance.now();lastT=0;resize();
  if(reduce)draw(12);else requestAnimationFrame(loop);
});
/* open the panel named in the address (#work, #about), e.g. after a reload with a panel open. It runs here, after sound.js, because opening a panel plays a sound */
route();
