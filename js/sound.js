"use strict";
/* sound: Web Audio graph, loops, thunder, dings */
// sound: rain loops that follow the weather, and a clap of thunder just after each lightning flash.
// Browsers only allow audio after a click, so it all starts when you click enter.
var vidOn=false,AC=null,master=null,uiBus=null,wxBus=null,snd={},gains={},sndBtn=document.getElementById("snd"),sndOn=true;
/* mute lasts only for this tab (survives a refresh); every new visit starts with sound on (Eric, 7 Dec 2026). The old saved setting is cleared. */
try{localStorage.removeItem("ea-sound");sndOn=sessionStorage.getItem("ea-sound")!=="0";}catch(_){}
sndBtn.setAttribute("aria-pressed",sndOn?"true":"false");
function loadSnd(name){return fetch(name+".mp3").then(function(r){if(!r.ok)throw 0;return r.arrayBuffer();}).then(function(b){return new Promise(function(res,rej){AC.decodeAudioData(b,res,rej);});}).then(function(buf){snd[name]=buf;}).catch(function(){});}
// each loop file carries a little of itself before and after, so any window exactly L seconds long repeats without a seam
function loopSnd(name,L){if(!snd[name])return;var gn=AC.createGain();gn.gain.value=0;gn.connect(wxBus);var src=AC.createBufferSource();src.buffer=snd[name];src.loop=true;src.loopStart=.15;src.loopEnd=.15+L;src.connect(gn);src.start(0,.15);gains[name]={node:gn,v:0};}
function startSound(){
  var Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx||AC)return;
  try{AC=new Ctx();}catch(_){AC=null;return;}
  try{if(AC.state!=="running")AC.resume();}catch(_){}   /* some browsers make it suspended even inside the enter click: wake it right there, in the click */
  master=AC.createGain();master.gain.value=sndOn?1:0;master.connect(AC.destination);
  // after a refresh the browser may hold the sound until the first touch or key
  /* the browser may hold the sound (after a refresh, which goes straight in with no click; on iPhone after a call or another app): every touch,
     click or key wakes it. On phones only the END of a touch counts as a click, so pointerup, touchend and click are listened to as well. */
  var wake=function(){if(AC&&AC.state!=="running"&&!document.hidden&&!vidOn)AC.resume();};["pointerdown","pointerup","touchend","click","keydown"].forEach(function(n){document.addEventListener(n,wake,true);});
  asType("ambient");   /* iPhone: the site's sounds are background sound, not "now playing" media, so the music never shows in the Dynamic Island or on the lock screen with a pause button (Eric, 3 Dec 2026). The cost: with the ring switch on silent the room is silent, as in games and most sites. A film in the player switches to "playback" while it is open (work-player.js), so films still play with the switch on silent */
  /* interface sounds share one channel: a little quieter than the rest, with a short soft echo. Weather and music bypass it. */
  uiBus=AC.createGain();uiBus.gain.value=.6;uiBus.connect(master);
  var dl=AC.createDelay(1),fb=AC.createGain(),wet=AC.createGain(),lp=AC.createBiquadFilter();dl.delayTime.value=.17;fb.gain.value=.28;wet.gain.value=.32;lp.type="lowpass";lp.frequency.value=3200;
  uiBus.connect(dl);dl.connect(lp);lp.connect(wet);wet.connect(master);lp.connect(fb);fb.connect(dl);
  /* weather has its own channel with a slight, darker echo */
  wxBus=AC.createGain();wxBus.connect(master);
  var wd=AC.createDelay(1),wf=AC.createGain(),ww=AC.createGain(),wl=AC.createBiquadFilter();wd.delayTime.value=.24;wf.gain.value=.22;ww.gain.value=.22;wl.type="lowpass";wl.frequency.value=2400;
  wxBus.connect(wd);wd.connect(wl);wl.connect(ww);ww.connect(master);wl.connect(wf);wf.connect(wd);
  /* eight songs (song9 is "Abortion Part I" from the Jesus Camp soundtrack, added 13 Dec 2026: the whole piece, silence to silence, so it loops by fading back in), each cut as a seamless loop (L = loop length in seconds); every visit gets one at random, whatever its colour, and never the one played last time. The rare iridescent session has its own eighth song. */
  var SONGS=[["song1",63.879],["song2",176.684],["song3",30.57],["song4",62.088],["song5",26.833],["song6",88.811],["song7",56.611],["song9",49.95]],sgLast=-1,sgI;try{sgLast=parseInt(localStorage.getItem("ea-song"),10);}catch(_){}
  do{sgI=(RND()*SONGS.length)|0;}while(sgI===sgLast);if(!IRI)try{localStorage.setItem("ea-song",sgI);}catch(_){}
  var sgNow=XM?[xmSong(),XSONG[xmSong()].L]:IRI?["song8",63.788]:SONGS[sgI];
  loadSnd(sgNow[0]).then(function(){var b=snd[sgNow[0]];if(!b||sgSrc)return;var sg=AC.createGain(),src=AC.createBufferSource();sgGain=sg;sgSrc=src;sg.gain.value=0;sg.gain.setTargetAtTime(musicOff?0:.34,AC.currentTime,1.2);src.buffer=b;src.loop=true;src.loopStart=.15;src.loopEnd=.15+sgNow[1];src.connect(sg);sg.connect(master);src.start(0,.15);});
  loadSnd("ding");[1,2,3,4,5,6].forEach(function(n){loadSnd("confirm"+n);});loadSnd("spin3");loadSnd("spinv");["sw1","sw2","spkon","spkoff","re1","re2","pop","ding2","open1","open2","open3","open4","open5","close2","tvhover","xmtype"].forEach(loadSnd);
}
function setGain(name,v){var gg=gains[name];if(!gg||Math.abs(gg.v-v)<.002)return;gg.v=v;gg.node.gain.setTargetAtTime(v,AC.currentTime,1.1);}
var want={};
function needLoop(name,L){if(want[name])return;want[name]=1;loadSnd(name).then(function(){loopSnd(name,L);});}
function need(name){if(want[name])return;want[name]=1;loadSnd(name);}
function soundFrame(){if(!AC)return;partyTick();var k=skyNow.kind,f=skyNow.fade;
  if(k==="rain")needLoop("rain",100);
  if(k==="storm"){needLoop("storm-rain",28);need("thunder1");need("thunder2");need("thunder3");}
  setGain("rain",k==="rain"?f*f*(.075+.18*skyNow.amt):0);setGain("storm-rain",k==="storm"?f*f*.35:0);   /* rain a quarter quieter (Eric, 3 Dec 2026) */}
// each recording's first crack falls at a known moment (hit). Sound is slower than light, so the crack is timed to land
// 1.8 to 4.5 seconds after the flash, as for a storm roughly half a mile to a mile off; the nearer the strike, the louder.
var THUNDER=[{n:"thunder1",hit:1.5},{n:"thunder2",hit:.38},{n:"thunder3",hit:.81}];
function thunder(slot){var th=THUNDER[Math.floor(rnd(sess.seed*.043+97)*3)],   /* one clap for the whole session (Eric, 4 Dec 2026: one sound per thing per session) */b=snd[th.n];if(!AC||!b||AC.state!=="running")return;
  var delay=1.8+rnd(slot*4.1)*2.7,src=AC.createBufferSource(),gn=AC.createGain();src.buffer=b;gn.gain.value=(1.05-(delay-1.8)/2.7*.45)*skyNow.fade;src.connect(gn);gn.connect(wxBus);src.start(AC.currentTime+Math.max(0,delay-th.hit));}
// a soft ding when the mouse lands on something you can press
var dingAt=0,dingEl=null,spinN=0,workN=0,workOn=false,otherPinAt=-1e9;   // otherPinAt: when the mouse last left the About or Instagram button
/* bringing the big screen to life (hovering it or the Work button) makes one of six sounds, the same one all session (Eric, 4 Dec 2026: one sound per thing
   per session; they used to take turns) */
/* the Work, About and Instagram buttons each have their own hover sound, never the same as each other, and every session deals them afresh from the eight
   (Eric, 6 Dec 2026): a shuffle seeded by the session */
var PINSND=(function(){var a=["confirm1","confirm2","confirm3","confirm4","confirm5","confirm6","ding","ding2"],i,j,x;for(i=a.length-1;i>0;i--){j=Math.floor(rnd(sess.seed*.037+83+i*7.3)*(i+1));x=a[i];a[i]=a[j];a[j]=x;}return {work:a[0],about:a[1],insta:a[2]};})();
var workSnd=PINSND.work;
function checkWork(){var on=hotPin==="work"||hotCv==="work";if(on&&!workOn)ding(workSnd);workOn=on;}
function spinSound(){ding("spin3");}
/* sounds of a kind share a pool; each session draws one from it and keeps it (Eric, 4 Dec 2026: one sound per thing per session; it used to draw afresh each time) */
/* the pop: quite quiet, and sent through a long dark echo of its own so it seems to come from across the big room */
var popBus=null;
function popSound(){var b=snd.pop;if(!AC||!b||AC.state!=="running")return;
  if(!popBus){popBus=AC.createGain();popBus.gain.value=.16;var lp0=AC.createBiquadFilter();lp0.type="lowpass";lp0.frequency.value=5200;popBus.connect(lp0);lp0.connect(master);
    [[.11,.5],[.23,.34],[.41,.2]].forEach(function(e){var d=AC.createDelay(1),w=AC.createGain(),l=AC.createBiquadFilter(),f=AC.createGain();d.delayTime.value=e[0];w.gain.value=e[1];l.type="lowpass";l.frequency.value=1700;f.gain.value=.3;popBus.connect(d);d.connect(l);l.connect(w);w.connect(master);l.connect(f);f.connect(d);});}
  var src=AC.createBufferSource();src.buffer=b;src.playbackRate.value=R(.94,1.06);src.connect(popBus);src.start();}
var POOL={note:["ding","ding2"],open:["open1","open2","open3","open4","open5"],close:["close2"]},PKS={note:.047,open:.053,close:.059};
function pick(p){var a=POOL[p];return a[Math.floor(rnd(sess.seed*PKS[p]+101)*a.length)];}
function ding(which){var b=snd[which||"ding"];if(!AC||!b||AC.state!=="running"||AC.currentTime-dingAt<.09)return;dingAt=AC.currentTime;var src=AC.createBufferSource(),gn=AC.createGain();src.buffer=b;gn.gain.value=which==="close2"?.2:which&&which.indexOf("ding")<0?.3:.22;   /* the panel-closing sound, also on every film in the Work list, a third quieter (Eric, 3 Dec 2026) */src.connect(gn);gn.connect(uiBus);src.start();}
document.addEventListener("pointerover",function(e){if(e.pointerType!=="mouse")return;var el=e.target.closest?e.target.closest("a,button"):null;if(el&&el!==dingEl&&el.dataset.k!=="work"&&el.id!=="re"&&el.id!=="dz"&&(el.dataset.k||(el.getAttribute("href")||"").indexOf("mailto")===0||el.id==="enter"))ding(PINSND[el.dataset.k]||pick("note"));dingEl=el;});
sndBtn.addEventListener("click",function(){sndOn=!sndOn;sndBtn.setAttribute("aria-pressed",sndOn?"true":"false");try{sessionStorage.setItem("ea-sound",sndOn?"1":"0");}catch(_){}
  if(master)master.gain.setTargetAtTime(sndOn&&!vidOn?1:0,AC.currentTime,.08);});
document.addEventListener("visibilitychange",function(){if(!AC)return;if(document.hidden)AC.suspend();else if(!vidOn)AC.resume();});

/* the iPhone audio session type: "ambient" for the room, "playback" while a film is open (see startSound) */
asType("ambient");   /* set as the page loads, before any sound: iPhone fixes the kind of sound when the audio starts */
function asType(t){try{if(navigator.audioSession&&navigator.audioSession.type!==t)navigator.audioSession.type=t;}catch(_){}}
