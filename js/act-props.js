"use strict";
/* set dressing for the act on the green screen, the podcast chairs */
// set dressing for whichever act this session is filming (drawn in front of the performer)
/* act 8: two people in armchairs facing each other across a low table, each with a mic on a boom, mid-conversation */
/* a closed solid drawn the way the set camera's pieces are (draw.js): a prism, its cross-section sec (points counter-clockwise in u,v) swept
   along w from o; only the faces turned to us are filled (opaque) and only its outline and the rims of its end faces are stroked, so a
   rounded section reads as a smooth roll. Faces are oriented from the vectors, so a mirrored chair (d<0) still culls the right way */
function prism(o,u,v,w,sec,a,red){
  var n=sec.length,f0=[],f1=[],k,sv=[];if((u[1]*v[2]-u[2]*v[1])*w[0]+(u[2]*v[0]-u[0]*v[2])*w[1]+(u[0]*v[1]-u[1]*v[0])*w[2]>0)sec=sec.slice().reverse();
  for(k=0;k<n;k++){var X=o[0]+sec[k][0]*u[0]+sec[k][1]*v[0],Y=o[1]+sec[k][0]*u[1]+sec[k][1]*v[1],Z=o[2]+sec[k][0]*u[2]+sec[k][1]*v[2];f0.push(P(X,Y,Z));f1.push(P(X+w[0],Y+w[1],Z+w[2]));}
  function vis(q){var A=0,i2;for(i2=0;i2<q.length;i2++){var p1=q[i2],p2=q[(i2+1)%q.length];A+=p1[0]*p2[1]-p2[0]*p1[1];}return A>0;}
  g.fillStyle="rgb(5,5,6)";st(a,red);var cv0=vis(f0),cv1=vis(f1.slice().reverse());
  g.beginPath();for(k=0;k<n;k++){var k2=(k+1)%n,q=[f0[k],f1[k],f1[k2],f0[k2]];sv.push(vis(q));if(sv[k]){g.moveTo(q[0][0],q[0][1]);g.lineTo(q[1][0],q[1][1]);g.lineTo(q[2][0],q[2][1]);g.lineTo(q[3][0],q[3][1]);g.closePath();}}g.fill();   /* one fill for all the facets: filled one by one their shared edges showed as faint seams */
  for(k=0;k<n;k++){var k3=(k+1)%n;if(sv[k]!==sv[(k+n-1)%n])line(f0[k],f1[k]);if(sv[k]&&!cv0)line(f0[k],f0[k3]);if(sv[k]&&!cv1)line(f1[k],f1[k3]);}
  if(cv0){path(f0,true);g.fill();g.stroke();}if(cv1){path(f1,true);g.fill();g.stroke();}
}
function rrect(w,h,r,m){var o=[],c=[[w/2-r,h/2-r,0],[-w/2+r,h/2-r,1],[-w/2+r,-h/2+r,2],[w/2-r,-h/2+r,3]],i,j;m=m||4;for(i=0;i<4;i++)for(j=0;j<=m;j++){var th=(c[i][2]+j/m)*Math.PI/2;o.push([c[i][0]+r*Math.cos(th),c[i][1]+r*Math.sin(th)]);}return o;}   /* a rounded rectangle, counter-clockwise */
function circ(r,n){var o=[],i;for(i=0;i<n;i++)o.push([r*Math.cos(i/n*TAU),r*Math.sin(i/n*TAU)]);return o;}
/* the armchairs and mics are modelled on the ones in Eric's Natural Cycles UK podcast (Eric, 6 Dec 2026): a low boucle tub chair, its
   thick rounded arms and rounded back in one soft mass, on four chunky round wooden legs; a dynamic mic with a cube mic flag (the
   accent colour, as NC's is their purple) on an angled two-part boom arm. Every piece is solid and the pieces, the sitter and the mic
   are drawn far to near, so nothing shows through anything */
function seated(cx,cy,d,t,talk,ph){
  var k=s,hx=cx-.12*d,kx=cx+.38*d,i,oy,tw=d*.44,cs=Math.cos(tw),sn=Math.sin(tw);rc=[cx,cy,cx,cy,cs,sn];   // each chair is angled a little towards its camera
  function L(a,b,z){return [cx+a*d,cy+b,z];}
  function dep(a,b,z){var X=a*d,Y=b;return X*cs-Y*sn+X*sn+Y*cs+z*.3;}   /* nearness on screen of a point given in the chair's own frame */
  var A=[d,0,0],B=[0,1,0],Z=[0,0,1],it=[];
  [[-.34,-.38],[.34,-.38],[-.34,.38],[.34,.38]].forEach(function(q){it.push({d:dep(q[0],q[1],0)-1,f:function(){prism(L(q[0],q[1],0),A,B,Z.map(function(v){return v*.15;}),circ(.055,10),.5);}});});   /* legs */
  it.push({d:-.6,f:function(){prism(L(0,0,.15),A,B,[0,0,.25],rrect(.92,1.04,.16),.55);}});   /* the base */
  it.push({d:dep(-.36,0,.6),f:function(){prism(L(-.36,-.52,.4),[0,0,1],A,[0,1.04,0],rrect(.6,.22,.1).map(function(q){return [q[0]+.3,q[1]];}),.55);}});   /* the back, rounded on top */
  it.push({d:dep(.1,0,.5),f:function(){prism(L(-.25,-.34,.4),[0,0,1],A,[0,.68,0],rrect(.15,.7,.07).map(function(q){return [q[0]+.075,q[1]+.35];}),.5);}});   /* seat cushion */
  [-1,1].forEach(function(sd){it.push({d:dep(.1,.43*sd,.55),f:function(){prism(L(-.25,.43*sd,.56),B,[0,0,1],[.7*d,0,0],rrect(.18,.34,.085),.55);}});});   /* the arms: thick rolls */
  var who={d:dep(.1,0,.6),f:function(){
    st(.85,false,1.25);for(i=0;i<2;i++){oy=i?.11:-.11;line(P(hx,cy+oy,.54),P(kx,cy+oy,.54));line(P(kx,cy+oy,.54),P(kx+.05*d,cy+oy,0));}
  g.fillStyle=INK;path([P(hx,cy-.3,.56),P(hx,cy+.3,.56),P(kx-.1*d,cy+.22,.56),P(kx-.1*d,cy-.22,.56)],true);g.fill();g.stroke();   // both are women: a dress, its skirt over the knees
  path([P(hx,cy-.15,1.22),P(hx,cy+.15,1.22),P(hx,cy+.3,.52),P(hx,cy-.3,.52)],true);g.fill();g.stroke();
  var ge=talk&&!reduce?Math.sin(t*3.1+ph)*.08:0;line(P(hx,cy-.16,1.17),P(cx+.14*d,cy-.13,.7+Math.max(0,ge)));line(P(hx,cy+.16,1.17),P(cx+.14*d,cy+.13,.7+Math.max(0,-ge)));
  // the head: livelier while speaking, small nods while listening
  var hp=P(hx+.03*d,cy,1.5),hr=.18*k,nx=0,ny=0;
  if(!reduce){if(talk){nx=Math.sin(t*2.3+ph)*.035*k;ny=Math.sin(t*5.1+ph)*.022*k+Math.sin(t*1.3+ph)*.012*k;}else{var nd=Math.max(0,Math.sin(t*.8+ph)-.75)*4;nx=Math.sin(t*.6+ph)*.012*k;ny=Math.abs(Math.sin(t*6))*.03*k*nd;}}
  g.fillStyle=INK;g.beginPath();g.arc(hp[0]+nx,hp[1]+ny,hr,0,TAU);g.fill();g.stroke();
  if(talk&&!reduce){fl(.95);for(i=0;i<3;i++){g.beginPath();g.arc(hp[0]+nx+(i-1)*.14*k,hp[1]-hr-.3*k-Math.max(0,Math.sin(t*9-i*.9))*.07*k,.04*k,0,TAU);g.fill();}}
  
  }};if(!podUp[d>0?0:1])it.push(who);
  /* the mic stand: a round weighted base and a pole beside the chair's front corner, then the boom: up to an elbow, down to the mic. On the chair's far side, away from the cameras (Eric, 7 Dec 2026) */
  var sb=L(-.12,-.76,0),pt=L(-.12,-.76,1.05),el=L(.55,-.5,1.9),mt=L(.45,-.2,1.4);
  it.push({d:dep(-.12,-.76,.4),f:function(){prism(sb,A,B,[0,0,.035],circ(.15,14),.5);st(.6,false,1.2);line(P(sb[0],sb[1],.035),P(pt[0],pt[1],pt[2]));}});
  var mic={d:d>0?9:dep(.1,0,.6)-.01,f:function(){
    st(.75,false,1.5);line(P(pt[0],pt[1],pt[2]),P(el[0],el[1],el[2]));line(P(el[0],el[1],el[2]),P(mt[0],mt[1],mt[2]));
    var e=P(el[0],el[1],el[2]);g.fillStyle="rgb(5,5,6)";g.beginPath();g.arc(e[0],e[1],.035*k,0,TAU);g.fill();st(.75);g.stroke();
    /* the mic: a fat cylinder pointing at the mouth, the flag a cube round it just behind the grille */
    var m0=L(.44,-.2,1.35),m1=L(.17,-.07,1.42),ax=[m1[0]-m0[0],m1[1]-m0[1],m1[2]-m0[2]],al=Math.hypot(ax[0],ax[1],ax[2]),n=[ax[0]/al,ax[1]/al,ax[2]/al];
    var u=[-n[1],n[0],0],ul=Math.hypot(u[0],u[1]);u=[u[0]/ul,u[1]/ul,0];var v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];
    function at(f){return [m0[0]+ax[0]*f,m0[1]+ax[1]*f,m0[2]+ax[2]*f];}
    var parts=[function(){prism(m0,u,v,ax.map(function(q){return q*.55;}),circ(.052,12),.85);},function(){prism(at(.55),u,v,ax.map(function(q){return q*.22;}),rrect(.13,.13,.012,1),.9,true);},function(){prism(at(.77),u,v,ax.map(function(q){return q*.23;}),circ(.058,12),.9);}];
    if(d<0)parts.reverse();parts.forEach(function(f){f();});}};
  it.push(mic);
  it.sort(function(p,q){return p.d-q.d;});it.forEach(function(o){o.f();});rc=null;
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
var SPK={x:6.78,y:.6,sc:2.4,w:.52,d:.6,z:0,h:.98,fx:1.44,fy:1.248};   /* on the back edge between the green screen and the Work screen, its front turned into the room (+y; Eric, 10 Dec 2026; centred in the gap, 1.1 from the green wall's end and from the screen, after he found it too close to the screen: was by the left edge at .3, 9.9, facing +x). fx, fy: its footprint in the world */   /* well inside one piece of floor: across the border of two (as it first was) it was dragged round, and left perched on one piece over the other's hole */   /* sc: its size (Eric: about three times the first one; then 2.4, a little smaller, 10 Dec 2026); fx = d*sc, fy = w*sc; the rest are in its own units */
var SPKN={list:[],next:0,n:0};   /* the speaker's notes in the air (drawing only; nothing in the simulation reads them) */
function noteGlyph(x,y,r,a){g.save();g.translate(x,y);g.rotate(a);st(1,true,1.2);fl(1,true);g.beginPath();g.ellipse(-.3*r,.55*r,.42*r,.3*r,-.45,0,TAU);g.fill();
  g.beginPath();g.moveTo(.08*r,.48*r);g.lineTo(.08*r,-.9*r);g.quadraticCurveTo(.5*r,-.7*r,.62*r,-.25*r);g.stroke();g.restore();}
function drawSpeaker(t){var k=SPK,c=k.sc,X=k.x,Y=k.y,i,a,pts,on=!musicOff&&sndOn&&DS===null;   /* lit from the very first frame (it used to wait for the song to finish loading, so it was dark for a moment after "enter") */if(DS!==null&&PB.spk)pbOn("spk");else{pf=-1;pfo=null;}   /* in the collapse it is a loose heavy body (bodies.js): drawn where it rests, carried to where its body is */
  function Q(u,v,w){return P(X+u*c,Y+v*c,w*c);}
  /* cabinet */
  st(.8);var ik=INK;INK="rgb(5,5,6)";box(X,Y,k.z*c,k.fx,k.fy,k.h*c,.08);INK=ik;   /* filled solid black: the usual 90% fill let the floor's edge behind it show through faintly (Eric, 6 Dec 2026) */
  function F(u,v){return Q(k.d-u,k.w,k.z+v);}   /* its front, the +y face; u runs right to left so the outline winds as faceOn() expects */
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
  var hc=[],hx2=0,hy2=0;[0,k.d].forEach(function(u){[0,k.w].forEach(function(v){[k.z,k.z+k.h].forEach(function(w){hc.push(Q(u,v,w));});});});for(i=0;i<40;i++){a=i/40*TAU;hc.push(F(k.d/2+.26*Math.cos(a),.33+.26*Math.sin(a)));}hc=hull2(hc);hc.forEach(function(q){hx2+=q[0];hy2+=q[1];});hx2/=hc.length;hy2/=hc.length;   /* what can be clicked: the whole speaker as it is seen, the lit ring included, and a few pixels round it (Eric: it felt hit and miss) */
  spkHit=hc.map(function(q){var ex=q[0]-hx2,ey=q[1]-hy2,el=Math.hypot(ex,ey)||1;return [q[0]+ex/el*8,q[1]+ey/el*8];});
  /* notes drifting up out of it: a new one about every 0.85 s while the music plays. Switching the music off only stops new ones;
     those already in the air finish rising and fade out */
  if(!reduce){if(on&&t>=SPKN.next){SPKN.list.push({t0:t,n:SPKN.n++});SPKN.next=t+(partyK()?.28:.85);}if(!on)SPKN.next=Math.max(SPKN.next,t);
    for(i=SPKN.list.length-1;i>=0;i--){var q=SPKN.list[i],u=(t-q.t0)/4.2;if(u>=1||u<0){SPKN.list.splice(i,1);continue;}var ph=rnd(q.n*3.3)*TAU,np=Q(.3+Math.sin(u*6+ph)*.15,k.w+.05+u*.35,k.z+k.h+.04+u*.75);
      g.globalAlpha=Math.sin(u*Math.PI)*.9;noteGlyph(np[0],np[1],(.1+u*.07)*s,Math.sin(u*5+ph)*.3);}}
  g.globalAlpha=1;unclip();pf=-1;pfo=null;}
/* the TV corner (Eric, 10 Dec 2026), where the speaker used to stand by the left edge: his own TV bench, IKEA's KALLAX TV bench (146.6 x 39.2 x 59.6 cm; drawn 25% wider, 1.84 m, at Eric's request,
   white stained oak effect; drawn in white lines like everything else): four open cubes below, an open shelf above, a storage box in each end cube.
   On it a big TV on two feet (2.36 x 1.35 m, about 107 inches: way bigger, then 25% bigger again with the bench, same shape; Eric 10 Dec 2026; it overhangs the bench, its feet stand on it), its screen turned into the room showing the Letterboxd dots (orange, green, blue, white where they overlap,
   as in Letterboxd's own logo file). Hovering the screen lights the logo up with a soft glow and plays tvhover.mp3 (Eric's Epidemic "Games, Video, Menu UI, Notification 01", cut to .7 s, +9 dB); clicking anywhere on the screen opens his Letterboxd, silently. A sofa faces it, its back to the room: IKEA's EKTORP 2-seat (179 x 88 x 88 cm, seat 45 cm high and 49 deep, arms 24 cm wide), thick arms with rounded edges, two plump seat cushions, two back cushions leaning on the frame; drawn wider and a little deeper than the real one (2.4 x .98 m) at Eric's request. Two people sit on it watching the TV (`sofaSit`); in the collapse they stay seated until they notice, then become ordinary visitors standing in front of it (as the podcast pair do, `a.sofa`, `sofaUp`). World units are metres. */
var TVB={x:.35,y:9.765,w:.39,d:1.84,h:.6},TVS={x:.5,y:9.505,w:.06,d:2.36,z:.68,h:1.35},COU={x:2.6,y:9.485,w:.98,d:2.4},sofaUp=[false,false],SOFA=[{t:"m",y:10.262},{t:"f",y:11.108}]   /* where the two sit: across the seat between the arms (y + arm + .55 and 1.45 of half the seat); fixed, since the collapse places them from these */,tvHit=null,tvHot=false,tvGl=0,tvGT=0,LBURL="https://letterboxd.com/eandrsn/";   /* tvHot: the pointer is over the screen; tvGl: how lit the logo is (drawing only) */
function drawTV(t){var b=TVB,X1=b.x+b.w,i,ik=INK,tt=.025,cw=(b.d-5*tt)/4,zs=.37;
  if(DS!==null&&PB.tvb)pbOn("tvb");else{pf=-1;pfo=null;}
  INK="rgb(5,5,6)";st(.8);box(b.x,b.y,0,b.w,b.d,b.h);
  function Fb(y,z){return P(X1,y,z);}
  function hole(y0,y1,z0,z1,bx){st(.6);path([Fb(y0,z0),Fb(y1,z0),Fb(y1,z1),Fb(y0,z1)],true);g.stroke();
    st(.18);path([Fb(y0+.03,z0+.03),Fb(y1-.03,z0+.03),Fb(y1-.03,z1-.03),Fb(y0+.03,z1-.03)],true);g.stroke();   /* the inside of the cube, set back */
    if(bx){var m=.035;fl(.05);path([Fb(y0+m,z0+.005),Fb(y1-m,z0+.005),Fb(y1-m,z1-.06),Fb(y0+m,z1-.06)],true);g.fill();st(.5);g.stroke();
      var hm=(y0+y1)/2;st(.45);path([Fb(hm-.05,z1-.13),Fb(hm+.05,z1-.13),Fb(hm+.05,z1-.1),Fb(hm-.05,z1-.1)],true);g.stroke();}}   /* a storage box with its hand hole */
  for(i=0;i<4;i++){var y0=b.y+tt+i*(cw+tt);hole(y0,y0+cw,tt,zs,i===0||i===3);}
  hole(b.y+tt,b.y+b.d/2-tt/2,zs+tt,b.h-tt,false);hole(b.y+b.d/2+tt/2,b.y+b.d-tt,zs+tt,b.h-tt,false);
  INK=ik;
  /* the TV */
  if(DS!==null&&PB.tv)pbOn("tv");else{pf=-1;pfo=null;}
  var v=TVS,Xs=v.x+v.w;INK="rgb(5,5,6)";st(.75);box(v.x-.07,10.05,v.z-.08,.22,.05,.08);box(v.x-.07,11.27,v.z-.08,.22,.05,.08);   /* its two feet */
  box(v.x,v.y,v.z,v.w,v.d,v.h);INK=ik;
  var m=.022,sc=[P(Xs,v.y+v.d-m,v.z+m),P(Xs,v.y+m,v.z+m),P(Xs,v.y+m,v.z+v.h-m),P(Xs,v.y+v.d-m,v.z+v.h-m)];
  if(faceOn([P(Xs,v.y,v.z),P(Xs,v.y+v.d,v.z),P(Xs,v.y+v.d,v.z+v.h),P(Xs,v.y,v.z+v.h)])){   /* the screen only while it is turned to us (it can turn away in the collapse) */
    g.fillStyle="#08080b";path(sc,true);g.fill();st(.35);g.stroke();
    var lit=DS===null?1:Math.max(0,1-dark*1.2),c0=P(Xs,v.y+v.d/2,v.z+v.h/2),eu=P(Xs,v.y+v.d/2-1,v.z+v.h/2),ev=P(Xs,v.y+v.d/2,v.z+v.h/2+1);
    if(lit>.01){g.save();g.translate(c0[0],c0[1]);g.transform(eu[0]-c0[0],eu[1]-c0[1],ev[0]-c0[0],ev[1]-c0[1],0,0);   /* face coordinates: u to the right across the screen, v up, in metres */
      var r=.2375,sp=.4,cs=["255,128,0","0,224,84","64,188,244"],gd=Math.min(.1,Math.max(0,t-tvGT));tvGT=t;tvGl=tvHot&&DS===null?1:Math.max(0,tvGl-gd/.32);var ge=tvGl*tvGl*(3-2*tvGl);   /* on at once; off as a quick dim over about .3 s, eased, all three dots alike (Eric, 10 Dec 2026: it used to drop three quarters in the first frame) */
      g.globalAlpha=lit;
      for(i=0;i<3;i++){var cc=cs[i].split(",").map(function(q){q=+q;return Math.round(q+(255-q)*.28*ge);}).join(",");   /* lit: each colour lighter by the same share. Resting at full colour: dimmed by alpha the orange went a muddy brown and seemed to go out before the others */
        if(ge>.01&&!lite){g.shadowColor="rgba("+cs[i]+","+(.9*ge)+")";g.shadowBlur=26*ge;}g.fillStyle="rgb("+cc+")";g.beginPath();g.arc((i-1)*sp,0,r,0,TAU);g.fill();}g.shadowBlur=0;
      for(i=0;i<2;i++){g.save();g.beginPath();g.arc((i-1)*sp,0,r,0,TAU);g.clip();g.fillStyle="#fff";g.beginPath();g.arc(i*sp,0,r,0,TAU);g.fill();g.restore();}   /* the overlaps: white, as in the logo */
      g.restore();g.globalAlpha=1;}}
  tvHit=DS===null&&faceOn([P(Xs,v.y,v.z),P(Xs,v.y+v.d,v.z),P(Xs,v.y+v.d,v.z+v.h),P(Xs,v.y,v.z+v.h)])?[P(Xs,v.y,v.z),P(Xs,v.y+v.d,v.z),P(Xs,v.y+v.d,v.z+v.h),P(Xs,v.y,v.z+v.h)]:null;   /* what can be clicked: the whole screen, nothing else */
  unclip();pf=-1;pfo=null;}
/* a bookcase of DVDs on the right of the TV, against the left edge (Eric, 10 Dec 2026): 80 cm wide, 28 deep, 1.3 m tall, four shelves of DVD cases,
   some fuller than others, the last case on a part-full shelf leaning on its neighbours. White lines like everything else; its front faces +x */
var BKC={x:.3,y:8.6,w:.28,d:.8,h:1.3},BKF=[.92,.64,.83,.5];
function drawBook(){var b=BKC,X1=b.x+b.w,ik=INK,i,j,tt=.022,sh=(b.h-.06-5*tt)/4;
  if(DS!==null&&PB.bkc)pbOn("bkc");else{pf=-1;pfo=null;}
  INK="rgb(5,5,6)";st(.8);box(b.x,b.y,0,b.w,b.d,b.h);INK=ik;
  function F(y,z){return P(X1,y,z);}
  for(i=0;i<4;i++){var z0=.06+tt+i*(sh+tt),z1=z0+sh,y0=b.y+tt,y1=b.y+b.d-tt;
    st(.6);path([F(y0,z0),F(y1,z0),F(y1,z1),F(y0,z1)],true);g.stroke();
    var n=Math.round(BKF[i]*(y1-y0-.02)/.028),hc=.19;
    for(j=0;j<n;j++){var yy=y1-.012-j*.028,hh=hc+((j*7+i*3)%5===0?.02:0)-((j*5+i)%7===0?.012:0);   /* a box set a little taller here and there */
      st((j*13+i*5)%4===0?.75:.45);line(F(yy,z0),F(yy,z0+hh));line(F(yy-.022,z0),F(yy-.022,z0+hh));line(F(yy,z0+hh),F(yy-.022,z0+hh));}
    if(n<(y1-y0-.02)/.028-2){var yl=y1-.012-n*.028,ang=.33;   /* the last one leans over */
      var pA=F(yl,z0),pB=F(yl-hc*Math.sin(ang),z0+hc*Math.cos(ang)),pC=F(yl-hc*Math.sin(ang)-.022*Math.cos(ang),z0+hc*Math.cos(ang)-.022*Math.sin(ang)),pD=F(yl-.022/Math.cos(ang),z0);
      st(.55);path([pA,pB,pC,pD],true);g.stroke();}}
  unclip();pf=-1;pfo=null;}
/* someone sitting on the sofa, facing the TV (-x), seen mostly from behind: legs along the seat and down to the floor, the body leaning back a little,
   hands on the thighs, hands in the lap (hidden from behind), the head now and then giving a small nod or turning a little towards the other one. A woman has long hair down her back */
function sofaSit(cy,type,ph,t,shins){var X=COU.x,hx=X+.5,kx=X-.07,sz=.56,k=s,i,oy,w=type==="f";
  st(.85,false,1.25);g.fillStyle=INK;
  if(shins){for(i=0;i<2;i++){oy=i?.1:-.1;line(P(kx,cy+oy,sz),P(kx-.04,cy+oy,0));}return;}   /* the shins come first: seen from behind, the sofa's base is in front of them */
  for(i=0;i<2;i++){oy=i?.1:-.1;line(P(hx,cy+oy,sz),P(kx,cy+oy,sz));}   /* thighs along the seat to knees just past its front edge (X+.03), shins down in front of it: knees over the cushion put the shins through it (Eric, 10 Dec 2026) */
  var tw=w?.14:.17,bw=w?.16:.12;
   /* (no arms: seen from behind, their hands in their laps, the body hides them; drawn, they showed as an X across the back) */
  path([P(hx+.06,cy-tw,1.2),P(hx+.06,cy+tw,1.2),P(hx,cy+bw,sz),P(hx,cy-bw,sz)],true);g.fill();g.stroke();   /* the body, leaning back */
  var nd=reduce?0:Math.max(0,Math.sin(t*.7+ph)-.8)*5,tr=reduce?0:Math.max(0,Math.sin(t*.23+ph*2)-.85)*6.6*(ph<1?1:-1);
  var hp=P(hx+.08,cy+tr*.05,1.43),hr=.18*k,dy=Math.abs(Math.sin(t*5))*.025*k*nd;
  if(w){g.beginPath();g.moveTo(hp[0]-hr*.95,hp[1]+dy);var h2=P(hx+.08,cy,1.12);g.lineTo(h2[0]-hr*.8,h2[1]);g.lineTo(h2[0]+hr*.8,h2[1]);g.lineTo(hp[0]+hr*.95,hp[1]+dy);g.closePath();g.fill();g.stroke();}   /* long hair */
  g.beginPath();g.arc(hp[0],hp[1]+dy,hr,0,TAU);g.fill();g.stroke();}
function drawCouch(t){var c=COU,X=c.x,Y=c.y,ik=INK,i,ar=.26,ins=c.d-2*ar,hw=ins/2,X1=[1,0,0],Y1=[0,1,0],Z1=[0,0,1];
  if(DS!==null&&PB.cch)pbOn("cch");else{pf=-1;pfo=null;}
  INK="rgb(5,5,6)";st(.75);
  [[.05,.05],[c.w-.1,.05],[.05,c.d-.1],[c.w-.1,c.d-.1]].forEach(function(q){box(X+q[0],Y+q[1],0,.05,.05,.04);});   /* small feet under the cover */
  function lean(w,h,r,t2){return rrect(w,h,r,3).map(function(p){return [p[0]*Math.cos(t2)+p[1]*Math.sin(t2),-p[0]*Math.sin(t2)+p[1]*Math.cos(t2)];});}
  /* drawn far to near, seen from behind it: far arm, base, seat cushions, the two people, back cushions, the back, near arm */
  prism([X,Y+ar/2,.35],Y1,Z1,[c.w,0,0],rrect(ar,.62,.1,3),.75);
  INK=ik;for(i=0;i<2;i++)if(!sofaUp[i])sofaSit(SOFA[i].y,SOFA[i].t,i*2.3+.4,t,true);INK="rgb(5,5,6)";st(.75);
  prism([X+c.w/2,Y+ar,.2],X1,Z1,[0,ins,0],rrect(c.w-.06,.32,.05,3),.6);
  for(i=0;i<2;i++)prism([X+.38,Y+ar+i*hw,.44],X1,Z1,[0,hw,0],rrect(.7,.19,.08,3),.7);
  INK=ik;for(i=0;i<2;i++)if(!sofaUp[i])sofaSit(SOFA[i].y,SOFA[i].t,i*2.3+.4,t,false);INK="rgb(5,5,6)";st(.75);
  for(i=0;i<2;i++)prism([X+.7,Y+ar+i*hw,.66],X1,Z1,[0,hw,0],lean(.24,.5,.1,.2),.7);
  prism([X+c.w-.09,Y+ar,.35],X1,Z1,[0,ins,0],rrect(.18,.62,.06,3),.75);
  prism([X,Y+c.d-ar/2,.35],Y1,Z1,[c.w,0,0],rrect(ar,.62,.1,3),.75);
  INK=ik;unclip();pf=-1;pfo=null;}
