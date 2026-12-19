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
  setTimeout(function(){pctEl.classList.add("fade");setTimeout(function(){pctEl.hidden=true;enterEl.hidden=false;enterEl.classList.add("pop");},300);},250);   /* 100% fades away, then enter pops in (Eric, 3 Dec 2026) */   /* always: 0-100%, then you click enter (every visit and every refresh; Eric, 3 Dec 2026). It is also the click the browser needs before it allows sound */
}
// the refresh button starts a brand-new session (new colour, new everything): the counter runs as always, then it goes straight in, without enter
try{sessionStorage.removeItem("ea-skip");}catch(_){}
var reEl=document.getElementById("re"),reGo=false;reEl.addEventListener("pointerenter",function(e){if(e.pointerType==="mouse")ding("re1");});
reEl.addEventListener("click",function(){if(reGo)return;reGo=true;dingAt=-1;ding("re2");var cyc=PAL.concat(["iri"]);try{localStorage.removeItem("ea-session");var nx8=cyc[(cyc.indexOf(sess.c)+1)%8];if(nx8==="iri"&&RND()>=1/3)nx8=PAL[0];sessionStorage.setItem("ea-next",nx8);   /* the cycle reaches iridescent only one time in three; otherwise it goes round to the first colour again */}catch(_){}setTimeout(function(){location.reload();},AC&&snd.re2?330:0);});   // a beat for the click sound to be heard
if(reduce){pctEl.hidden=true;enterEl.hidden=false;}else requestAnimationFrame(counting);
var typed="",rHold={},WXK={r:["rain",.7],t:["storm",1],s:["snow",.7],n:["aurora",1],c:["clear",0]};   // hold R, T, S, N or C for three seconds: rain, thunderstorm, snow, northern lights, clear. It stays 10 minutes (WXHOLD, weather.js)
["pointermove","pointerdown"].forEach(function(n){document.addEventListener(n,function(){lastInput=performance.now();},{passive:true});});
document.addEventListener("keydown",function(e){if(TOUCH||e.metaKey||e.ctrlKey||e.altKey||!e.key)return;var c=e.key.toLowerCase();   /* phones and tablets: no typed secrets at all (Eric, 3 Dec 2026) */

  lastInput=performance.now();
  if(c.length===1&&c!==" "){typed=(typed+c).slice(-7);if(typed.slice(-4)==="eric")ericT=T;if(typed.slice(-5)==="moose")callMoose();if(typed.slice(-2)==="di")partyLoad();if(typed.slice(-5)==="disco")partyGo();xmasKey(c);if(typed.slice(-5)==="cheat"||typed.slice(-6)==="secret")cheatT();}
  if(c===" "&&document.body.classList.contains("in")&&!scrim.classList.contains("on")&&!(document.activeElement&&/^(BUTTON|A)$/.test(document.activeElement.tagName))){e.preventDefault();tlPause=!tlPause;}
  if(WXK[c]&&!e.repeat&&!rHold[c])rHold[c]=setTimeout(function(){rHold[c]=null;var w=WXK[c],had=skyNow.fade>0&&skyNow.kind!=="clear";wxOv={kind:w[0],amt:w[1],t0:T+(had?3:0),dur:WXHOLD,auto:false,from:[skyNow.kind,skyNow.amt,skyNow.fade]};try{localStorage.setItem("ea-wx",JSON.stringify({k:w[0],a:w[1],at:Date.now()+(had?3000:0)}));}catch(_){}},3000);});
document.addEventListener("keyup",function(e){var c=e.key?e.key.toLowerCase():"";if(rHold[c]){clearTimeout(rHold[c]);rHold[c]=null;}});
document.addEventListener("keydown",function(e){if(e.key==="Enter"&&!enterEl.hidden&&!loadEl.classList.contains("out")){e.preventDefault();enterEl.click();}});
/* the click sound on enter: fetched while the counter runs, so it can play the moment the click builds the sound (Eric, 3 Dec 2026; first click of the Epidemic "User Interface, Click, Button, Press" variations) */
var enterBytes=null;fetch("enter.mp3").then(function(r){return r.ok?r.arrayBuffer():null;}).then(function(b){enterBytes=b;}).catch(function(){});
var enterBuf=null;function enterClick(){if(!AC||!uiBus)return;var go=function(buf){enterBuf=buf;var src=AC.createBufferSource(),gn=AC.createGain();src.buffer=buf;gn.gain.value=.5;src.connect(gn);gn.connect(uiBus);src.start();};if(enterBuf)go(enterBuf);else if(enterBytes)AC.decodeAudioData(enterBytes.slice(0),go,function(){});}   /* also played on every click of the phone (secrets.js); decoded once, then kept */
enterEl.addEventListener("click",function(){
  loadEl.classList.add("out");document.body.classList.add("in");startSound();
  enterClick();
  t0=performance.now();lastT=0;resize();
  if(reduce)draw(12);else requestAnimationFrame(loop);
});
/* open the panel named in the address (#work, #about), e.g. after a reload with a panel open. It runs here, after sound.js, because opening a panel plays a sound */
route();
/* the cheat sheet: a card above the refresh button listing everything you can do (Eric, 3 Dec 2026). Opened only by typing "cheat" (or "cheats")
   or "secret"; typing it again, Escape, or a click anywhere closes it. Never on a phone or a touch screen; a narrow desktop window is fine (it used to be blocked below 700 px wide) */
var chEl=document.getElementById("cheats"),chT=0;if(chEl&&TOUCH){var tw9=document.createTreeWalker(chEl,NodeFilter.SHOW_TEXT),tn9;while((tn9=tw9.nextNode()))tn9.nodeValue=tapW(tn9.nodeValue);}   /* "tap" on touch devices */if(chEl)[].forEach.call(chEl.querySelectorAll("li"),function(li,i){li.style.setProperty("--i",i);});
function cheatT(){if(!chEl||!document.body.classList.contains("in")||matchMedia("(hover:none)").matches)return;if(chEl.classList.contains("on"))cheatX();else{clearTimeout(chT);chEl.hidden=false;chEl.scrollTop=0;void chEl.offsetWidth;chEl.classList.add("on");dingAt=-1;ding("open3");}}
function cheatX(){if(!chEl||!chEl.classList.contains("on"))return;chEl.classList.remove("on");dingAt=-1;ding("close2");clearTimeout(chT);chT=setTimeout(function(){chEl.hidden=true;},450);}
document.addEventListener("keydown",function(e){if(e.key==="Escape")cheatX();});document.addEventListener("pointerdown",function(e){if(chEl&&chEl.classList.contains("on")&&!(e.target.closest&&e.target.closest("#cheats")))cheatX();},true);if(chEl)chEl.addEventListener("click",cheatX);
enterEl.addEventListener("animationend",function(e){if(e.animationName==="enterPop")enterEl.classList.remove("pop");});   /* so the hover flash works afterwards */
