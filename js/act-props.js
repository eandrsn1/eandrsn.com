"use strict";
/* set dressing for the act on the green screen, the podcast chairs */
// set dressing for whichever act this session is filming (drawn in front of the performer)
/* act 8: two people in armchairs facing each other across a low table, each with a mic on a boom, mid-conversation */
function seated(cx,cy,d,t,talk,ph){
  var k=s,hx=cx-.12*d,kx=cx+.38*d,i,oy,tw=d*.44;rc=[cx,cy,cx,cy,Math.cos(tw),Math.sin(tw)];   // each chair is angled a little towards its camera
  st(.5);box(cx-.45,cy-.5,.12,.9,1,.32,.04);box(d>0?cx-.66:cx+.44,cy-.5,.12,.22,1,.92,.04);box(cx-.45,cy-.64,.44,.9,.16,.24,.04);box(cx-.45,cy+.48,.44,.9,.16,.24,.04);
  st(.4);[[-.4,-.45],[.4,-.45],[-.4,.45],[.4,.45]].forEach(function(q){line(P(cx+q[0],cy+q[1],0),P(cx+q[0],cy+q[1],.12));});
  if(!podUp[d>0?0:1]){
  st(.85,false,1.25);for(i=0;i<2;i++){oy=i?.11:-.11;line(P(hx,cy+oy,.54),P(kx,cy+oy,.54));line(P(kx,cy+oy,.54),P(kx+.05*d,cy+oy,0));}
  g.fillStyle=INK;path([P(hx,cy-.3,.56),P(hx,cy+.3,.56),P(kx-.1*d,cy+.22,.56),P(kx-.1*d,cy-.22,.56)],true);g.fill();g.stroke();   // both are women: a dress, its skirt over the knees
  path([P(hx,cy-.15,1.22),P(hx,cy+.15,1.22),P(hx,cy+.3,.52),P(hx,cy-.3,.52)],true);g.fill();g.stroke();
  var ge=talk&&!reduce?Math.sin(t*3.1+ph)*.08:0;line(P(hx,cy-.16,1.17),P(cx+.14*d,cy-.13,.7+Math.max(0,ge)));line(P(hx,cy+.16,1.17),P(cx+.14*d,cy+.13,.7+Math.max(0,-ge)));
  // the head: livelier while speaking, small nods while listening
  var hp=P(hx+.03*d,cy,1.5),hr=.18*k,nx=0,ny=0;
  if(!reduce){if(talk){nx=Math.sin(t*2.3+ph)*.035*k;ny=Math.sin(t*5.1+ph)*.022*k+Math.sin(t*1.3+ph)*.012*k;}else{var nd=Math.max(0,Math.sin(t*.8+ph)-.75)*4;nx=Math.sin(t*.6+ph)*.012*k;ny=Math.abs(Math.sin(t*6))*.03*k*nd;}}
  g.fillStyle=INK;g.beginPath();g.arc(hp[0]+nx,hp[1]+ny,hr,0,TAU);g.fill();g.stroke();
  if(talk&&!reduce){fl(.95);for(i=0;i<3;i++){g.beginPath();g.arc(hp[0]+nx+(i-1)*.14*k,hp[1]-hr-.3*k-Math.max(0,Math.sin(t*9-i*.9))*.07*k,.04*k,0,TAU);g.fill();}}
  }
  // mic on a boom arm
  st(.6);line(P(cx+.78*d,cy+.62,0),P(cx+.78*d,cy+.62,1));line(P(cx+.78*d,cy+.62,1),P(cx+.36*d,cy+.2,1.34));st(.95,false,3);line(P(cx+.36*d,cy+.2,1.34),P(cx+.2*d,cy+.1,1.4));rc=null;
}
function podcast(t){
  var seg=Math.floor(t/4.6),who=rnd(seg*3.3+sess.seed*.01)<.5?0:1,both=rnd(seg*7.1)<.12,p;if(sbOff){who=-1;both=false;}
  pbOn("ch1");seated(2.75,2.9,1,t,who===0||both,0);
  pbOn("tbl");st(.6);p=P(3.7,2.9,.42);g.fillStyle=INK;g.beginPath();g.ellipse(p[0],p[1],.34*CX*s,.34*SY*s,0,0,TAU);g.fill();g.stroke();line(P(3.7,2.9,0),P(3.7,2.9,.42));
  pbOn("ch2");seated(4.65,2.9,-1,t,who===1||both,2.4);pfN();
}
function actProps(t){
  var a=roll.act,p,q,k=s,i;if(reduce)t=1;if(a===7){podcast(t);return;}
  function drum(x,y,z,r,h){p=P(x,y,z);g.fillStyle=INK;g.beginPath();g.ellipse(p[0],p[1]+h*k,r*CX*k,r*SY*k,0,0,TAU);g.fill();g.stroke();g.beginPath();g.rect(p[0]-r*CX*k,p[1],2*r*CX*k,h*k);g.fill();
    g.beginPath();g.moveTo(p[0]-r*CX*k,p[1]);g.lineTo(p[0]-r*CX*k,p[1]+h*k);g.moveTo(p[0]+r*CX*k,p[1]);g.lineTo(p[0]+r*CX*k,p[1]+h*k);g.stroke();g.beginPath();g.ellipse(p[0],p[1],r*CX*k,r*SY*k,0,0,TAU);g.fill();g.stroke();}
  st(.8,false,1.2);
  if(a===0){   // singer: a mic on a round-based stand, and a wedge monitor at their feet
    pbOn("mic");p=P(4.15,2.85,0);q=P(4.15,2.85,1.36);g.beginPath();g.ellipse(p[0],p[1],.17*CX*k,.17*SY*k,0,0,TAU);g.stroke();line(p,q);var mc=[q[0]-.2*k,q[1]-.12*k];line(q,mc);st(.95,false,3);line(mc,[mc[0]-.09*k,mc[1]-.03*k]);st(.8,false,1.2);
    pbOn("wdg");box(2.75,3.5,0,.6,.4,.12,.05);path([P(2.75,3.5,.12),P(3.35,3.5,.12),P(3.35,3.75,.34),P(2.75,3.75,.34)],true);g.stroke();line(P(2.75,3.9,.12),P(2.75,3.75,.34));line(P(3.35,3.9,.12),P(3.35,3.75,.34));pfN();}
  else if(a===1){   // drum kit: hi-hat, snare, rack tom, floor tom, kick and a crash
    var bt=DS!==null?0:Math.max(0,Math.sin(t*9));
    pbOn("hh");p=P(2.95,3.05,0);q=P(2.95,3.05,1.02);line(p,q);[[-.14,.06],[.14,.06],[0,-.1]].forEach(function(e){line(p,[p[0]+e[0]*k,p[1]+e[1]*k]);});
    g.beginPath();g.ellipse(q[0],q[1],.26*CX*k,.26*SY*k*.7,0,0,TAU);g.stroke();g.beginPath();g.ellipse(q[0],q[1]-(.02+.03*bt)*k,.26*CX*k,.26*SY*k*.7,0,0,TAU);g.stroke();
    pbOn("sn");drum(3.3,3.3,.86,.27,.15);line(P(3.3,3.3,.6),P(3.12,3.42,0));line(P(3.3,3.3,.6),P(3.48,3.42,0));line(P(3.3,3.3,.6),P(3.3,3.12,0));
    pbOn("rt");drum(3.78,3.25,1.02,.22,.2);pbOn("ft");drum(4.3,3.25,.68,.33,.42);
    pbOn("kk");p=P(3.78,3.72,.4);g.fillStyle=INK;g.beginPath();g.arc(p[0],p[1],.4*k*(1+.015*bt),0,TAU);g.fill();g.stroke();st(.4);g.beginPath();g.arc(p[0],p[1],.31*k,0,TAU);g.stroke();st(.8,false,1.2);
    pbOn("cr");p=P(4.62,2.75,0);q=P(4.62,2.75,1.5);line(p,q);[[-.14,.06],[.14,.06],[0,-.1]].forEach(function(e){line(p,[p[0]+e[0]*k,p[1]+e[1]*k]);});g.beginPath();g.ellipse(q[0],q[1],.38*CX*k,.38*SY*k*.6,-.14+(DS!==null?0:Math.sin(t*4.5)*.07),0,TAU);g.stroke();pfN();}
  else if(a===2){   // guitarist: a small amp behind, lead trailing to it
    pbOn("amp");st(.7);box(4.5,2.15,0,.7,.4,.62,.05);p=P(4.85,2.55,.34);g.beginPath();g.arc(p[0],p[1],.17*k,0,TAU);g.stroke();st(.4);g.beginPath();g.arc(p[0],p[1],.09*k,0,TAU);g.stroke();
    st(.45);q=P(3.9,2.75,0);p=P(4.5,2.6,.1);g.beginPath();g.moveTo(q[0],q[1]);g.quadraticCurveTo(q[0]+.2*k,q[1]+.2*k,p[0],p[1]);g.stroke();pfN();}
  else if(a===6){/* the dog is drawn with the people */}
}

/* the speaker: a big floor-standing monitor by the left edge, facing into the room. Woofer (surround, cone, dust cap), tweeter in its
   waveguide, a bass port, a grille line round the front and a small light that is on while the music plays. Clicking it switches the music off
   or on (secrets.js); while it plays, little notes float up out of it. */
var SPK={x:.3,y:9.9,sc:3,w:.52,d:.6,z:0,h:.98};   /* well inside one piece of floor: across the border of two (as it first was) it was dragged round, and left perched on one piece over the other's hole */   /* sc: its size (Eric: about three times the first one); the rest are in its own units */
var SPKN={list:[],next:0,n:0};   /* the speaker's notes in the air (drawing only; nothing in the simulation reads them) */
function noteGlyph(x,y,r,a){g.save();g.translate(x,y);g.rotate(a);st(1,true,1.2);fl(1,true);g.beginPath();g.ellipse(-.3*r,.55*r,.42*r,.3*r,-.45,0,TAU);g.fill();
  g.beginPath();g.moveTo(.08*r,.48*r);g.lineTo(.08*r,-.9*r);g.quadraticCurveTo(.5*r,-.7*r,.62*r,-.25*r);g.stroke();g.restore();}
function drawSpeaker(t){var k=SPK,c=k.sc,X=k.x,Y=k.y,i,a,pts,on=!musicOff&&sndOn&&DS===null;   /* lit from the very first frame (it used to wait for the song to finish loading, so it was dark for a moment after "enter") */if(DS!==null&&PB.spk)pbOn("spk");else{pf=-1;pfo=null;}   /* in the collapse it is a loose heavy body (bodies.js): drawn where it rests, carried to where its body is */
  function Q(u,v,w){return P(X+u*c,Y+v*c,w*c);}
  /* cabinet */
  st(.8);var ik=INK;INK="rgb(5,5,6)";box(X,Y,k.z*c,k.w*c,k.d*c,k.h*c,.08);INK=ik;   /* filled solid black: the usual 90% fill let the floor's edge behind it show through faintly (Eric, 6 Dec 2026) */
  function F(u,v){return Q(k.w,u,k.z+v);}
  if(!faceOn([F(0,0),F(k.d,0),F(k.d,k.h),F(0,k.h)])){spkHit=null;unclip();pf=-1;pfo=null;return;}   /* turned away from us (it can be, in the collapse): its front and all that is on it are out of sight */
  st(.35);path([F(.04,.04),F(k.d-.04,.04),F(k.d-.04,k.h-.04),F(.04,k.h-.04)],true);g.stroke();   /* grille edge */
  function ring(cu,cv,r,al,fill){var q=[];for(var j=0;j<32;j++){var b=j/32*TAU;q.push(F(cu+r*Math.cos(b),cv+r*Math.sin(b)));}if(fill){fl(fill);path(q,true);g.fill();}st(al);path(q,true);g.stroke();}
  var pulse=on&&!reduce?.006*Math.max(0,Math.sin(t*12.6))*Math.max(0,Math.sin(t*3.1)):0;
  ring(k.d/2,.33,.21,.75,.04);ring(k.d/2,.33,.19,.3);ring(k.d/2,.33,.17+pulse,.55);ring(k.d/2,.33,.11+pulse*.6,.35);ring(k.d/2,.33,.05,.7,.12);   /* woofer: surround, cone, dust cap */
  ring(k.d/2,.74,.085,.6);ring(k.d/2,.74,.06,.3);ring(k.d/2,.74,.04,.8,.15);   /* tweeter in its waveguide */
  if(on){var lq=[];for(i=0;i<40;i++){a=i/40*TAU;lq.push(F(k.d/2+.235*Math.cos(a),.33+.235*Math.sin(a)));}glow(.95,true);st(.95,true,1.8);path(lq,true);g.stroke();glow(0);}   /* playing: a lit ring round the woofer, in the accent colour; off, it goes dark */
  st(.5);path([F(.18,.07),F(k.d-.18,.07),F(k.d-.18,.11),F(.18,.11)],true);g.stroke();   /* bass port */
  [[.05,.05],[k.d-.05,.05],[.05,k.h-.05],[k.d-.05,k.h-.05]].forEach(function(q){var sp=F(q[0],q[1]);fl(.5);g.beginPath();g.arc(sp[0],sp[1],Math.max(.8,.008*s*c),0,TAU);g.fill();});   /* the grille's corner screws */
  var led=F(k.d-.08,k.h-.09);if(on)glow(1,true);fl(on?1:.18,on);g.beginPath();g.arc(led[0],led[1],Math.max(1.6,.026*s*c),0,TAU);g.fill();glow(0);   /* the power light, glowing while it plays */
  var hc=[],hx2=0,hy2=0;[0,k.w].forEach(function(u){[0,k.d].forEach(function(v){[k.z,k.z+k.h].forEach(function(w){hc.push(Q(u,v,w));});});});for(i=0;i<40;i++){a=i/40*TAU;hc.push(F(k.d/2+.26*Math.cos(a),.33+.26*Math.sin(a)));}hc=hull2(hc);hc.forEach(function(q){hx2+=q[0];hy2+=q[1];});hx2/=hc.length;hy2/=hc.length;   /* what can be clicked: the whole speaker as it is seen, the lit ring included, and a few pixels round it (Eric: it felt hit and miss) */
  spkHit=hc.map(function(q){var ex=q[0]-hx2,ey=q[1]-hy2,el=Math.hypot(ex,ey)||1;return [q[0]+ex/el*8,q[1]+ey/el*8];});
  /* notes drifting up out of it: a new one about every 0.85 s while the music plays. Switching the music off only stops new ones;
     those already in the air finish rising and fade out */
  if(!reduce){if(on&&t>=SPKN.next){SPKN.list.push({t0:t,n:SPKN.n++});SPKN.next=t+(partyK()?.28:.85);}if(!on)SPKN.next=Math.max(SPKN.next,t);
    for(i=SPKN.list.length-1;i>=0;i--){var q=SPKN.list[i],u=(t-q.t0)/4.2;if(u>=1||u<0){SPKN.list.splice(i,1);continue;}var ph=rnd(q.n*3.3)*TAU,np=Q(k.w+.05+u*.35,.3+Math.sin(u*6+ph)*.15,k.z+k.h+.04+u*.75);
      g.globalAlpha=Math.sin(u*Math.PI)*.9;noteGlyph(np[0],np[1],(.1+u*.07)*s,Math.sin(u*5+ph)*.3);}}
  g.globalAlpha=1;unclip();pf=-1;pfo=null;}
