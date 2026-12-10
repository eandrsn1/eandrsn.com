"use strict";
/* hidden secrets: balloons, eric, moose, hearts, three clicks */
/* a secret: click a balloon and it pops. Nothing gives it away on hover. */
var balloons=[],pops=[],freeB=[],fbPrev=0;
// a balloon nobody is holding: helium takes it straight up, string trailing, swaying a little as it goes
function drawFreeB(){var dt=clamp(T-fbPrev,0,.05),i,b;fbPrev=T;for(i=freeB.length-1;i>=0;i--){b=freeB[i];b.vy=Math.max(-95,b.vy-70*dt);b.y+=b.vy*dt;b.x+=Math.sin(T*1.7+b.sd)*9*dt;if(b.y<-80){freeB.splice(i,1);continue;}
    var k=b.r,sw=Math.sin(T*2.3+b.sd)*.08*k;g.globalAlpha=1;g.strokeStyle="rgba(255,255,255,.55)";g.lineWidth=1;g.beginPath();g.moveTo(b.x,b.y+.24*k);g.quadraticCurveTo(b.x+sw*2,b.y+.6*k,b.x-sw,b.y+.95*k);g.stroke();
    g.fillStyle=balFill();g.strokeStyle="rgba("+RED+",.95)";g.lineWidth=1.4;g.beginPath();g.ellipse(b.x,b.y,.2*k,.24*k,0,0,TAU);g.fill();g.stroke();}}
/* more secrets, none of them hinted at: type "eric" and he tips his cap; click the softbox and it goes dark for a few seconds;
   click the donut lamp to switch it; click the floor timeline to move the playhead; click the tip of the edge light to send it back
   the other way; click the moose and it stops and stares; hold R for three seconds for a shower of your own;
   turn the 3D shape from the fifth keyframe marker back to the first for a victory spin */
var ericT=-99,sbOff=false,sbHit=null,lampOff=false,lampScr=null,phOff=0,tlNow=0,cDir=1,cHead=null,cPrevT=0,mooseHit=null,wxOv=null,wxBack=-99,spinRun=0,spinLast=0;
/* and five more: click the phone for a burst of hearts; click the same person three times and they head for the nearest way out;
   space bar pauses the floor timeline; type "moose" and one comes up the escalator; leave the page alone for two minutes and he has a stretch */
var HB=[],HBN=0;   /* heart bursts: every click on the phone adds one; the hearts already in the air carry on */
function inPolyS(p,x,y){var c=false;for(var i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c;}   /* a point inside a screen outline */
var spkHit=null,musicOff=false,heartT=-99,phoneHit=null,pplHit=[],tlPause=false,tlClock=0,tlPrev=0,stretchT=-99,lastInput=performance.now();
function poke(a){if(a.parent)a=a.parent;if(a.state!=="act"&&a.state!=="walk")return;if(a.goal&&a.goal.kind==="leave")return;a.poke=(a.poke||0)+1;if(a.poke<3)return;a.poke=0;
  var ex=[doors[0],doors[1],[21.1,1.25]],b=0,i;for(i=1;i<3;i++)if(Math.hypot(ex[i][0]-a.x,ex[i][1]-a.y)<Math.hypot(ex[b][0]-a.x,ex[b][1]-a.y))b=i;leave(a,b);}
function callMoose(){var i,a,c=null;for(i=0;i<adults.length;i++){a=adults[i];if(a.special==="moose")return;if(!a.kids.length&&!a.keepType&&(!c||(a.state==="gone"&&c.state!=="gone")))c=a;}
  if(!c)return;if(c.state==="gone"){c.special="moose";c.viaEsc=true;c.tAct=1.2;}else{c.mooseNext=true;c.tAct=0;if(c.state==="act"||c.state==="walk")leave(c);}}
function secretClick(x,y){
  if(phoneHit&&Math.abs(x-phoneHit[0])<phoneHit[2]&&Math.abs(y-phoneHit[1])<phoneHit[3]){heartT=T;HB.push({t:T,sd:HBN++*17.3});if(HB.length>14)HB.shift();enterClick();return true;}   /* every burst plays the enter click (Eric, 3 Dec 2026) */
  if(tvHit&&DS===null&&inPolyS(tvHit,x,y)){trk("letterboxd");if(LBURL){var w=null;try{w=window.open(LBURL,"_blank");}catch(_){}if(w)try{w.opener=null;}catch(_){}}return true;}   /* the TV: his Letterboxd, in a new tab, with no sound (Eric, 10 Dec 2026) */
  if(spkHit&&DS===null&&inPolyS(spkHit,x,y)){musicOff=!musicOff;if(sgGain&&AC)sgGain.gain.setTargetAtTime(musicOff||pOn?0:.34,AC.currentTime,.25);if(pGain&&AC)pGain.gain.setTargetAtTime(musicOff?0:.34,AC.currentTime,.25);dingAt=-1;ding(musicOff?"spkoff":"spkon");return true;}   /* the speaker: the music off, or back on, each with its own button sound (the two presses of Eric's Epidemic "Opel Calibra 1989, Cockpit, Button" file: the first for on, the second for off) */
  for(var pi2=pplHit.length-1;pi2>=0;pi2--){var ph2=pplHit[pi2];if(Math.abs(x-ph2[0])<.32*ph2[3]&&y<ph2[1]+.1*ph2[3]&&y>ph2[1]-1.75*ph2[3]){poke(ph2[2]);return true;}}
  if(cLight&&Math.hypot(x-cLight[0],y-cLight[1])<16){cDir=-cDir;return true;}
  if(mooseHit&&Math.hypot(x-mooseHit[0],y-mooseHit[1])<mooseHit[2]){mooseHit[3].stun=mooseHit[3].stare=T+3.2;return true;}
  if(sbHit&&Math.hypot(x-sbHit[0],y-sbHit[1])<sbHit[2]){sbOff=!sbOff;dingAt=-1;ding("sw1");return true;}
  if(lampScr&&Math.hypot(x-lampScr[0],y-lampScr[1])<lampScr[2]){lampOff=!lampOff;dingAt=-1;ding("sw2");return true;}
  var X=(x-ox)/(CX*s),Y=(y-oy)/(SY*s),lx=(X+Y)/2-.5,ly=(Y-X)/2-.9;
  if(lx>=7&&lx<=19&&ly>=2.5&&ly<=7.15){phOff=(((lx-7-tlNow)%12)+12)%12;enterClick();return true;}   /* the same click as the phone (Eric, 3 Dec 2026) */
  return false;}

/* type "cut": Eric calls cut from his desk and the whole room freezes like a film set (people mid-step, rain and snow hanging in the air,
   the performer mid-move); about three seconds later he calls "action!" and everything carries on. The clock is held in loop() (cutHold),
   so nothing is skipped or jumps. Not during destroy, not with reduced motion. */
var cutA=-1,cutP=0,cutAct=false,cutEl=null,ericHead=null,CUTH=3300;
function cutGo(){if(DS!==null||reduce||cutA>=0||!document.body.classList.contains("in"))return;cutA=performance.now();cutAct=false;cutSay("cut!");}
function cutSay(s){if(!cutEl){cutEl=document.createElement("div");cutEl.className="say";document.body.appendChild(cutEl);}cutEl.textContent=s;cutEl.classList.add("on");}
function cutHold(now){var h=cutA>=0&&DS===null&&cutP?Math.max(0,Math.min(now,cutA+CUTH)-Math.max(cutP,cutA)):0;cutP=now;return h;}   /* exactly the part of this frame that falls inside the hold, so even throttled frames freeze cleanly */
function cutUI(now){if(cutA<0||!cutEl)return;var e=now-cutA;if(DS!==null)e=1e9;
  if(e>=CUTH&&!cutAct){cutAct=true;cutSay("action!");}
  if(e>CUTH+1500){cutEl.classList.remove("on");cutA=-1;return;}
  if(!ericHead)return;var cb=cv.getBoundingClientRect(),w=cutEl.offsetWidth;cutEl.style.transform="translate("+(cb.left+Math.max(8,ericHead[0]-w-22)).toFixed(1)+"px,"+(cb.top+ericHead[1]-cutEl.offsetHeight*.5).toFixed(1)+"px)";}

/* type "disco": a dance party. For fifteen seconds coloured spots sweep the floor, everyone in the room bounces (not Eric: he stays at his desk)
   on the beat, and the speaker throws out notes three times as fast. Not during destroy, not with reduced motion. Drawing only: nobody's
   path or plan changes. Added 3 Dec 2026, the second secret for Eric to find. */
var partyT=-99,PARTY=15,PCOL=["255,38,38","255,130,0","255,230,0","0,235,70","0,160,255","80,80,255","185,60,255"];
function partyGo(){if(DS!==null||reduce||!document.body.classList.contains("in"))return;partyT=T;partySong();}
/* the party has its own song: the session's music fades out and a party song plays for the fifteen seconds, then the music comes back. An iridescent session
   already plays song8 (Eric's "song_9-2"), so it always gets party (his "song_2"); any other colour gets one of the two at random. Typing disco again
   mid-party only makes it last longer: the same song carries on. */
var pSrc=null,pGain=null,pOn=false;
function partyLoad(){if(AC){if(!snd.party)need("party");if(!snd.song8)need("song8");}}
function partySong(){if(!AC||pOn)return;var nm=IRI?"party":RND()<.5?"party":"song8";pOn=true;
  var go=function(){if(!pOn||pSrc||!snd[nm])return;var n=AC.currentTime;pGain=AC.createGain();pGain.gain.value=0;pGain.gain.setTargetAtTime(musicOff?0:.34,n,.12);pSrc=AC.createBufferSource();pSrc.buffer=snd[nm];pSrc.connect(pGain);pGain.connect(master);pSrc.start(0,nm==="song8"?.15:0);};
  if(sgGain)sgGain.gain.setTargetAtTime(0,AC.currentTime,.15);
  if(snd[nm])go();else loadSnd(nm).then(go);}
/* every frame (soundFrame): end the party song as the party ends or the room starts to collapse, and bring the session's music back */
function partyTick(){if(!pOn)return;var n=AC.currentTime;
  if(DS===null&&T-partyT<PARTY-1.2){if(sgGain&&sgGain.gain.value>.01)sgGain.gain.setTargetAtTime(0,n,.15);return;}   /* closing a film mid-party brings the music back up: keep it down */
  pOn=false;if(pGain){pGain.gain.cancelScheduledValues(n);pGain.gain.setTargetAtTime(0,n,.35);}if(pSrc){try{pSrc.stop(n+2.5);}catch(_){}}pSrc=null;pGain=null;
  if(DS===null&&sgGain&&!vidOn)sgGain.gain.setTargetAtTime(musicOff?0:.34,n,.5);}
function partyK(){var e=T-partyT;return DS!==null||e<0||e>PARTY?0:Math.min(1,e/.6,(PARTY-e)/1.2);}
function partyHop(o){var k=partyK();if(!k||o.eric)return 0;var ph=(o.seed||0)*.37+(o.x||0)*.11,b=Math.abs(Math.sin((T-partyT)*Math.PI*2.1+ph));return k*b*b*(o.kid?.16:.2);}
function partyFloor(t,top){var k=partyK();if(!k)return;var e=T-partyT,i;g.save();path(top,true);g.clip();g.globalCompositeOperation="lighter";
  for(i=0;i<9;i++){var a=e*(.5+.07*i)+i*2.1,x=15.25+Math.cos(a)*(6+i%3*3)+Math.sin(e*.9+i)*2,y=9.5+Math.sin(a*1.3+i)*(4+i%2*2.5),c=P(x,y,0),r=s*(2.3+.5*Math.sin(e*2.1*Math.PI+i)),gr=g.createRadialGradient(c[0],c[1],0,c[0],c[1],r);
    var col=PCOL[i%7],al=.62*k*(.6+.4*Math.abs(Math.sin(e*Math.PI*2.1+i)));gr.addColorStop(0,"rgba("+col+","+al+")");gr.addColorStop(1,"rgba("+col+",0)");g.fillStyle=gr;
    g.setTransform(dpr,0,0,dpr*.58,0,c[1]*dpr*.42);g.beginPath();g.arc(c[0],c[1],r,0,TAU);g.fill();g.setTransform(dpr,0,0,dpr,0,0);}
  g.restore();}
