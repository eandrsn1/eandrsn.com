"use strict";
/* hidden secrets: balloons, eric, moose, hearts, three clicks */
/* a secret: click a balloon and it pops. Nothing gives it away on hover. */
var balloons=[],pops=[],freeB=[],fbPrev=0;
// a balloon nobody is holding: helium takes it straight up, string trailing, swaying a little as it goes
function drawFreeB(){var dt=clamp(T-fbPrev,0,.05),i,b;fbPrev=T;for(i=freeB.length-1;i>=0;i--){b=freeB[i];b.vy=Math.max(-95,b.vy-70*dt);b.y+=b.vy*dt;b.x+=Math.sin(T*1.7+b.sd)*9*dt;if(b.y<-80){freeB.splice(i,1);continue;}
    var k=b.r,sw=Math.sin(T*2.3+b.sd)*.08*k;g.globalAlpha=1;g.strokeStyle="rgba(255,255,255,.55)";g.lineWidth=1;g.beginPath();g.moveTo(b.x,b.y+.24*k);g.quadraticCurveTo(b.x+sw*2,b.y+.6*k,b.x-sw,b.y+.95*k);g.stroke();
    g.fillStyle="rgba("+RED+",.35)";g.strokeStyle="rgba("+RED+",.95)";g.lineWidth=1.4;g.beginPath();g.ellipse(b.x,b.y,.2*k,.24*k,0,0,TAU);g.fill();g.stroke();}}
/* more secrets, none of them hinted at: type "eric" and he tips his cap; click the softbox and it goes dark for a few seconds;
   click the donut lamp to switch it; click the floor timeline to move the playhead; click the tip of the edge light to send it back
   the other way; click the moose and it stops and stares; hold R for three seconds for a shower of your own;
   turn the 3D shape five times in quick succession for a victory spin */
var ericT=-99,sbOff=false,sbHit=null,lampOff=false,lampScr=null,phOff=0,tlNow=0,cDir=1,cHead=null,cPrevT=0,mooseHit=null,wxOv=null,wxBack=-99,spinRun=0,spinLast=0;
/* and five more: click the phone for a burst of hearts; click the same person three times and they head for the nearest way out;
   space bar pauses the floor timeline; type "moose" and one comes up the escalator; leave the page alone for two minutes and he has a stretch */
var spkHit=null,musicOff=false,heartT=-99,phoneHit=null,pplHit=[],tlPause=false,tlClock=0,tlPrev=0,stretchT=-99,lastInput=performance.now();
function poke(a){if(a.parent)a=a.parent;if(a.state!=="act"&&a.state!=="walk")return;if(a.goal&&a.goal.kind==="leave")return;a.poke=(a.poke||0)+1;if(a.poke<3)return;a.poke=0;
  var ex=[doors[0],doors[1],[21.1,1.25]],b=0,i;for(i=1;i<3;i++)if(Math.hypot(ex[i][0]-a.x,ex[i][1]-a.y)<Math.hypot(ex[b][0]-a.x,ex[b][1]-a.y))b=i;leave(a,b);}
function callMoose(){var i,a,c=null;for(i=0;i<adults.length;i++){a=adults[i];if(a.special==="moose")return;if(!a.kids.length&&!a.keepType&&(!c||(a.state==="gone"&&c.state!=="gone")))c=a;}
  if(!c)return;if(c.state==="gone"){c.special="moose";c.viaEsc=true;c.tAct=1.2;}else{c.mooseNext=true;c.tAct=0;if(c.state==="act"||c.state==="walk")leave(c);}}
function secretClick(x,y){
  if(phoneHit&&Math.abs(x-phoneHit[0])<phoneHit[2]&&Math.abs(y-phoneHit[1])<phoneHit[3]){heartT=T;return true;}
  if(spkHit&&DS===null&&Math.abs(x-spkHit[0])<spkHit[2]&&Math.abs(y-spkHit[1])<spkHit[3]){musicOff=!musicOff;if(sgGain&&AC)sgGain.gain.setTargetAtTime(musicOff?0:.34,AC.currentTime,.25);dingAt=-1;ding("sw2");return true;}   /* the speaker: the music off, or back on */
  for(var pi2=pplHit.length-1;pi2>=0;pi2--){var ph2=pplHit[pi2];if(Math.abs(x-ph2[0])<.32*ph2[3]&&y<ph2[1]+.1*ph2[3]&&y>ph2[1]-1.75*ph2[3]){poke(ph2[2]);return true;}}
  if(cLight&&Math.hypot(x-cLight[0],y-cLight[1])<16){cDir=-cDir;return true;}
  if(mooseHit&&Math.hypot(x-mooseHit[0],y-mooseHit[1])<mooseHit[2]){mooseHit[3].stun=mooseHit[3].stare=T+3.2;return true;}
  if(sbHit&&Math.hypot(x-sbHit[0],y-sbHit[1])<sbHit[2]){sbOff=!sbOff;dingAt=-1;ding("sw1");return true;}
  if(lampScr&&Math.hypot(x-lampScr[0],y-lampScr[1])<lampScr[2]){lampOff=!lampOff;dingAt=-1;ding("sw2");return true;}
  var X=(x-ox)/(CX*s),Y=(y-oy)/(SY*s),lx=(X+Y)/2-.5,ly=(Y-X)/2-.9;
  if(lx>=7&&lx<=19&&ly>=2.5&&ly<=7.15){phOff=(((lx-7-tlNow)%12)+12)%12;return true;}
  return false;}
