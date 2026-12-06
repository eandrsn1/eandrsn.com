"use strict";
/* Eric, the dog, the moose, the desk object, thought icons */
// his mouse hand: still for a while, then a few small movements, then still again
function mouseOff(t){if(reduce)return [0,0];var on=sm(.15,.5,Math.sin(t*.37)+.4*Math.sin(t*.83+1));return [(.07*Math.sin(t*1.3)+.035*Math.sin(t*2.9+.7))*on,(.04*Math.sin(t*1.05+2)+.02*Math.sin(t*2.3))*on];}
function drawEric(o){
  var k=s,t=reduce?0:T,i,ac=hot==="about";g.globalAlpha=reveal;gx=1.8;gy=2.1;if(DS!==null)PS(7);
  /* typing "eric": he spins his chair round to face us, gives a calm wave (the rope wave in figures.js, slower and smaller), spins back and carries on working (Eric, 3 Dec 2026; was a nod). Everything of him and the chair turns about the chair column: P is swapped for a turned P while he is drawn and put back at the end */
  var en=T-ericT,eon=en>0&&en<4.6&&!reduce&&DS===null,turn=eon?sm(0,1.05,en)*(1-sm(3.55,4.6,en)):0,phi=2.356*turn,P0=P,cR=Math.cos(phi),sR=Math.sin(phi);if(phi>.001)P=function(x,y,z){var dx=x-11.7,dy=y-13.05;return P0(11.7+dx*cR-dy*sR,13.05+dx*sR+dy*cR,z);};
  var sq=T-stretchT,sp=sq>0&&sq<5&&!reduce?sm(0,.9,sq)*(1-sm(4,5,sq)):0,ly=.2*sp;   // now and then, left alone, he leans back and stretches
  /* office chair, after IKEA's ALEFJALL (Eric, 6 Dec 2026): five-star base on casters, gas column, a thick rounded seat cushion, a separate
     rounded back cushion on a stem, and bent tube arms with padded rests. Solid pieces (prism() in act-props.js), drawn far to near */
  pbOn("chair");st(.7,false,2);for(i=0;i<5;i++){var an=i/5*TAU+.3,lx=11.7+.38*Math.cos(an),lyy=13.05+.38*Math.sin(an);line(P(11.7,13.05,.1),P(lx,lyy,.07));var cp=P(lx,lyy,.035);g.fillStyle="rgb(5,5,6)";st(.7,false,1.1);g.beginPath();g.ellipse(cp[0],cp[1],.04*k,.035*k,0,0,TAU);g.fill();g.stroke();st(.7,false,2);}
  prism([11.7,13.05,.08],[1,0,0],[0,1,0],[0,0,.18],circ(.055,10),.65);prism([11.7,13.05,.26],[1,0,0],[0,1,0],[0,0,.18],circ(.032,10),.65);   /* column and its shroud */
  prism([11.7,13.05,.42],[1,0,0],[0,1,0],[0,0,.04],rrect(.3,.3,.04),.55);   /* the mechanism under the seat */
  if(!(DS!==null&&HERO.up)){st(ac?1:.85,ac,ac?1.6:1.25);line(P(11.58,12.55,.62),P(11.58,12.55,0));line(P(11.82,12.55,.62),P(11.82,12.55,0));}   /* his shins, before the seat, which is nearer and hides their tops */
  prism([11.7,13.03,.46],[1,0,0],[0,1,0],[0,0,.13],rrect(.62,.6,.17,5),.75);   /* seat cushion */
  if(DS!==null&&HERO.up)pfN();var hup=DS!==null&&HERO.up;if(hup)g.globalAlpha=0;
  function chairBack(){
  /* chair back and armrests: between him and us, or behind him once the chair has turned more than a quarter */
  g.globalAlpha=reveal;
  [11.36,12.04].forEach(function(ax){var sd=ax<11.7?-1:1;st(.7,false,1.8);g.beginPath();var q1=P(ax-sd*.08,13.12,.47),q2=P(ax,13.2,.5),q3=P(ax,13.22,.7),q4=P(ax,13.1,.84);g.moveTo(q1[0],q1[1]);g.quadraticCurveTo(q2[0],q2[1],q3[0],q3[1]);g.quadraticCurveTo(P(ax,13.2,.82)[0],P(ax,13.2,.82)[1],q4[0],q4[1]);g.stroke();
    prism([ax,12.86,.86],[1,0,0],[0,0,1],[0,.36,0],rrect(.09,.06,.028),.7);});   /* tube arms and their pads */
  prism([11.7,13.33,.56],[1,0,0],[0,1,0],[0,0,.2],rrect(.08,.05,.02),.6);   /* the stem up to the back */
  prism([11.7,13.32,.98],[1,0,0],[0,0,1],[0,.11,0],rrect(.6,.46,.15,5),.75);   /* back cushion */
  st(.4);line(P(11.43,13.43,.94),P(11.97,13.43,.94));   /* a seam across the back */
  }
  if(phi>1.57)chairBack();
  // him: legs under the desk, torso, one hand on the keyboard and one on the mouse
  st(ac?1:.85,ac,ac?1.6:1.25);
  line(P(11.58,12.95,.62),P(11.58,12.55,.62));line(P(11.82,12.95,.62),P(11.82,12.55,.62));
  g.fillStyle=INK;path([P(11.46,13+ly,1.32),P(11.94,13+ly,1.32),P(11.84,13,.6),P(11.56,13,.6)],true);g.fill();g.stroke();
  var ty=reduce?0:Math.sin(t*9)*.012,nod=0,wa=eon?sm(1.05,1.55,en)*(1-sm(3.05,3.6,en)):0,mo2=mouseOff(t),lq=turn*turn*(3-2*turn),LP=function(u,v,q){return [u[0]+(v[0]-u[0])*q,u[1]+(v[1]-u[1])*q,u[2]+(v[2]-u[2])*q];},ln3=function(u,v){line(P(u[0],u[1],u[2]),P(v[0],v[1],v[2]));};
  if(sp>.05){line(P(11.46,13+ly,1.28),P(11.26,13.05+ly,1.28+.85*sp));line(P(11.94,13+ly,1.28),P(12.14,13.05+ly,1.28+.85*sp));}
  else{var lh0=LP([11.55,12.3,.97+ty],[11.6,12.62,.7],lq),le0=LP([11.5,12.65,1.12],[11.47,12.85,.86],lq);ln3([11.46,13,1.28],le0);ln3(le0,lh0);   /* hands off the keys and into his lap while he is turned */
    var rh0=LP([12.33+mo2[0],12.3+mo2[1],.97],[11.8,12.62,.7],lq),re0=LP([12.16,12.65,1.12],[11.93,12.85,.86],lq);
    if(wa<.02){ln3([11.94,13,1.28],re0);ln3(re0,rh0);}
    else{var wv=Math.sin((en-1.3)*8.5)*sm(1.3,1.65,en),wq=wa*wa*(3-2*wa),hw=[12.12+.1*wv,12.92,2.08+.03*Math.abs(wv)],ew=[12.2+.02*wv,12.98,1.5],e2=LP(re0,ew,wq),h2=LP(rh0,hw,wq);ln3([11.94,13,1.28],e2);ln3(e2,h2);}}
  if(phi<=1.57)chairBack();
  // head and cap; every so often he glances to one side
  if(hup)g.globalAlpha=0;
  var cyc=t%13,side=Math.floor(t/13)%2?1:-1,a=reduce?0:side*.8*(cyc<1?ease(cyc):cyc<3?1:cyc<4?1-ease(cyc-3):0);a=a*(1-turn)+phi;
  var hp=P(11.7,13+ly,1.63),hr=.19*k,dx=Math.sin(a),dy=-Math.cos(a),fx=(dx-dy)*CX,fy=(dx+dy)*SY,fn=Math.hypot(fx,fy);fx/=fn;fy/=fn;
  var hx=hp[0]+fx*hr*.15,hy=hp[1]+nod;ericHead=[hx,hy-hr*1.4];   /* for the "cut!" bubble (UI only) */
  g.fillStyle=INK;st(ac?1:.85,ac,ac?1.6:1.25);g.beginPath();g.arc(hx,hy,hr,0,TAU);g.fill();g.stroke();
  // the cap: a full crown that sits down over the head, a button on top, and a proper curved peak out in front
  var cy2=hy-hr*.2,ba=Math.atan2(fy,fx),px2=hx+fx*hr*1.22,py2=cy2+hr*.12+fy*hr*.62;
  fl(.92,ac);st(ac?1:.95,ac,1.2);
  if(fy<=.25){g.beginPath();g.ellipse(px2,py2,hr*.72,hr*.3,ba,0,TAU);g.fill();g.stroke();}
  g.beginPath();g.ellipse(hx,cy2,hr*1.1,hr*1.02,0,Math.PI,TAU);g.quadraticCurveTo(hx,cy2+hr*.3,hx-hr*1.1,cy2);g.closePath();g.fill();g.stroke();
  g.strokeStyle="rgba(5,5,6,.55)";g.lineWidth=1;g.beginPath();g.moveTo(hx,cy2-hr*1.02);g.quadraticCurveTo(hx+fx*hr*.5,cy2-hr*.6,hx+fx*hr*.75,cy2+hr*.1+fy*hr*.12);g.stroke();
  fl(1,ac);g.beginPath();g.arc(hx,cy2-hr*1.02,hr*.11,0,TAU);g.fill();
  if(fy>.25){fl(.92,ac);st(ac?1:.95,ac,1.2);g.beginPath();g.ellipse(px2,py2,hr*.72,hr*.3,ba,0,TAU);g.fill();g.stroke();g.strokeStyle="rgba(5,5,6,.5)";g.lineWidth=1;g.beginPath();g.ellipse(px2-fx*hr*.5,py2-fy*hr*.36,hr*.6,hr*.2,ba,-.2,Math.PI+.2);g.stroke();}   // facing us, the peak sits in front of the crown
  P=P0;g.globalAlpha=1;gx=gy=0;unclip();pf=-1;
}
function drawDog(o){
  if(o.pet){if(o.pet.air)pfo=IDP;else pf=o.pet.pcI;}var p=o.scr||P(o.x,o.y,o.pet&&o.pet.air?o.pet.jz:0),k=s*.62*(o.sc||1),x=p[0],y=p[1],d=o.dir||1,sw=o.str?1.6:reduce||o.sit?0:Math.sin(T*(o.pet?17:11)),bob=reduce||o.sit?0:Math.abs(Math.cos(T*11))*.03*k;
  if(o.pet){pf=-1;pfo=null;}g.globalAlpha=reveal;if(!o.scr){fl(.1);g.beginPath();g.ellipse(x,y,.42*k,.14*k,0,0,TAU);g.fill();}st(.85,false,1.15);y-=(o.z||0)*s;
  if(o.curl){   /* held under Eric's arm on the rope: curled into a ball, legs tucked under, head down on its paws, tail wrapped round */
    k*=1.45;var by=y-.42*k;g.fillStyle=INK;g.beginPath();g.ellipse(x,by,.34*k,.24*k,0,0,TAU);g.fill();g.stroke();
    g.beginPath();g.moveTo(x-.16*k,by+.22*k);g.lineTo(x-.2*k,by+.3*k);g.moveTo(x+.12*k,by+.23*k);g.lineTo(x+.18*k,by+.3*k);g.stroke();
    g.beginPath();g.arc(x+d*.3*k,by+.08*k,.15*k,0,TAU);g.fill();g.stroke();
    g.beginPath();g.moveTo(x+d*.24*k,by-.03*k);g.lineTo(x+d*.2*k,by-.17*k);g.lineTo(x+d*.36*k,by-.06*k);g.stroke();
    g.beginPath();g.moveTo(x-d*.32*k,by);g.quadraticCurveTo(x-d*.3*k,by+.3*k,x+d*.02*k,by+.26*k);g.stroke();return;}
  g.beginPath();[-.28,-.2,.2,.28].forEach(function(lx,i){g.moveTo(x+lx*k,y-.36*k-bob);g.lineTo(x+lx*k+(i%2?1:-1)*sw*.12*k,y);});g.stroke();
  g.fillStyle=INK;g.beginPath();g.ellipse(x,y-.46*k-bob,.4*k,.17*k,0,0,TAU);g.fill();g.stroke();
  g.beginPath();g.moveTo(x-d*.38*k,y-.5*k-bob);g.quadraticCurveTo(x-d*.6*k,y-.75*k-bob,x-d*(.5+.08*sw)*k,y-.92*k-bob);g.stroke();
  g.beginPath();g.arc(x+d*.46*k,y-.72*k-bob,.17*k,0,TAU);g.fill();g.stroke();
  g.beginPath();g.moveTo(x+d*.36*k,y-.86*k-bob);g.lineTo(x+d*.3*k,y-1.04*k-bob);g.lineTo(x+d*.5*k,y-.9*k-bob);g.moveTo(x+d*.6*k,y-.7*k-bob);g.lineTo(x+d*.76*k,y-.66*k-bob);g.stroke();
}
function drawMoose(o){
  var p=P(o.x,o.y,escZ(o.x,o.y)),k=s*1.05,x=p[0],y=p[1],d=o.dir||1,mv=o.moving&&!reduce,sw=mv?Math.sin((o.dist||0)*4.2):0,bob=mv?Math.abs(Math.cos((o.dist||0)*4.2))*.03*k:0,al=reveal*(o.alpha===undefined?1:o.alpha);if(al<=.01)return;
  g.globalAlpha=al;fl(.1);g.beginPath();g.ellipse(x,y,.75*k,.2*k,0,0,TAU);g.fill();st(.9,false,1.25);
  g.beginPath();[-.5,-.38,.36,.48].forEach(function(lx,i){g.moveTo(x+lx*k,y-.95*k-bob);g.lineTo(x+lx*k+(i%2?1:-1)*sw*.16*k,y-.45*k);g.lineTo(x+lx*k+(i%2?1:-1)*sw*.2*k,y);});g.stroke();
  g.fillStyle=INK;g.beginPath();g.ellipse(x,y-1.15*k-bob,.68*k,.34*k,0,0,TAU);g.fill();g.stroke();
  mooseHit=o.src?[x,y-1.1*k,1.1*k,o.src]:null;var stare=o.src&&o.src.stare>T;
  g.beginPath();g.moveTo(x+d*.45*k,y-1.35*k-bob);g.lineTo(x+d*.7*k,y-1.72*k-bob);g.lineTo(x+d*.95*k,y-1.5*k-bob);g.lineTo(x+d*.6*k,y-1.05*k-bob);g.closePath();g.fill();g.stroke();        // neck
  if(stare){g.beginPath();g.ellipse(x+d*.76*k,y-1.42*k,.15*k,.3*k,0,0,TAU);g.fill();g.stroke();fl(.95);[-1,1].forEach(function(sd){g.beginPath();g.arc(x+d*.76*k+sd*.07*k,y-1.52*k,.025*k,0,TAU);g.fill();});g.fillStyle=INK;}
  else{g.beginPath();g.ellipse(x+d*1.02*k,y-1.5*k-bob,.3*k,.15*k,d*.35,0,TAU);g.fill();g.stroke();                                                                                   // long face
  g.beginPath();g.moveTo(x+d*.92*k,y-1.36*k-bob);g.lineTo(x+d*.9*k,y-1.16*k-bob);g.stroke();}                                                                                   // beard
  g.beginPath();[-1,1].forEach(function(sd){var ax=x+d*.74*k+sd*.06*k,ay=y-1.72*k-bob;g.moveTo(ax,ay);g.quadraticCurveTo(ax+sd*.3*k,ay-.1*k,ax+sd*.42*k,ay-.4*k);
    g.moveTo(ax+sd*.2*k,ay-.1*k);g.lineTo(ax+sd*.2*k,ay-.36*k);g.moveTo(ax+sd*.32*k,ay-.2*k);g.lineTo(ax+sd*.34*k,ay-.46*k);});g.stroke();                                  // antlers
  if(o.think&&!reduce){var u=(T-o.think.t)/1.8;if(u<1){g.globalAlpha=al*Math.sin(u*Math.PI);icon(o.think.k,x,y-2.5*k-u*.25*s,.13*s);g.globalAlpha=al;}}
}
// the thing on the desk this session (1 of 7)
function deskThing(t){
  var a=P(12.72,12.05,.9),m=P(11.72,11.66,2.08),k=s,x=a[0],y=a[1],i,d=roll.desk;if(reduce)t=1;
  st(.85,false,1.15);g.fillStyle=INK;
  if(d===0){ // coffee, steaming
    g.beginPath();g.rect(x-.12*k,y-.3*k,.24*k,.3*k);g.fill();g.beginPath();g.moveTo(x-.12*k,y-.3*k);g.lineTo(x-.12*k,y);g.ellipse(x,y,.12*k,.05*k,0,Math.PI,0,true);g.lineTo(x+.12*k,y-.3*k);g.stroke();
    g.beginPath();g.ellipse(x,y-.3*k,.12*k,.05*k,0,0,TAU);g.fill();g.stroke();g.beginPath();g.arc(x+.15*k,y-.15*k,.07*k,-1.3,1.3);g.stroke();
    for(i=0;i<2;i++){var u=(t*.35+i*.5)%1;st(.5*Math.sin(u*Math.PI));g.beginPath();g.moveTo(x-.04*k+i*.08*k,y-.36*k-u*.3*k);g.quadraticCurveTo(x+(i?.1:-.1)*k*Math.sin(t*2+i),y-.5*k-u*.3*k,x-.04*k+i*.08*k,y-.62*k-u*.3*k);g.stroke();}
  }else if(d===1){ /* reed diffuser (Eric likes it as it is; it was drawn as a plant) */
    for(i=0;i<5;i++){var an=-.9+i*.45+Math.sin(t*.8+i)*.04;g.beginPath();g.moveTo(x,y-.22*k);g.quadraticCurveTo(x+Math.sin(an)*.2*k,y-.5*k,x+Math.sin(an)*.4*k,y-(.5+.22*Math.cos(an))*k);g.stroke();}
    path([[x-.13*k,y-.22*k],[x+.13*k,y-.22*k],[x+.09*k,y],[x-.09*k,y]],true);g.fill();g.stroke();
  }else if(d===2&&DS===null){ // cat asleep on the monitor
    x=m[0];y=m[1];var br=1+.04*Math.sin(t*1.4);
    g.beginPath();g.moveTo(x+.28*k,y-.08*k);g.quadraticCurveTo(x+.46*k,y+.05*k,x+.36*k,y+(.34+.04*Math.sin(t*.9))*k);g.stroke();
    g.beginPath();g.ellipse(x,y-.12*k*br,.3*k,.13*k*br,0,0,TAU);g.fill();g.stroke();
    g.beginPath();g.arc(x-.27*k,y-.14*k,.11*k,0,TAU);g.fill();g.stroke();
    g.beginPath();g.moveTo(x-.36*k,y-.2*k);g.lineTo(x-.35*k,y-.33*k);g.lineTo(x-.28*k,y-.25*k);g.moveTo(x-.24*k,y-.25*k);g.lineTo(x-.18*k,y-.33*k);g.lineTo(x-.17*k,y-.2*k);g.stroke();
  }else if(d===3){ // Dala horse
    var H7=[[.2,0],[.2,.42],[.12,.55],[.16,.78],[.04,.74],[.02,.86],[.2,1],[.3,.98],[.4,.72],[.46,.62],[.82,.62],[.94,.52],[.92,0],[.76,0],[.74,.36],[.38,.36],[.36,0]];
    fl(.3,true);st(.95,true,1.3);path(H7.map(function(q){return [x+(q[0]-.5)*.6*k,y-q[1]*.6*k];}),true);g.fill();g.stroke();
  }else if(d===4){ // lava lamp
    path([[x-.1*k,y],[x+.1*k,y],[x+.06*k,y-.16*k],[x-.06*k,y-.16*k]],true);g.fill();g.stroke();
    path([[x-.07*k,y-.16*k],[x+.07*k,y-.16*k],[x+.11*k,y-.42*k],[x+.05*k,y-.72*k],[x-.05*k,y-.72*k],[x-.11*k,y-.42*k]],true);g.fill();g.stroke();
    for(i=0;i<3;i++){var ly=.24+.38*(.5+.5*Math.sin(t*.5+i*2.1));fl(.7,true);g.beginPath();g.arc(x+Math.sin(t*.3+i)*.02*k,y-ly*k,(.03+.012*i)*k,0,TAU);g.fill();}
  }else if(d===5){ // trophy
    g.beginPath();g.rect(x-.12*k,y-.06*k,.24*k,.06*k);g.fill();g.stroke();line([x,y-.06*k],[x,y-.26*k]);
    g.beginPath();g.moveTo(x-.15*k,y-.6*k);g.lineTo(x+.15*k,y-.6*k);g.quadraticCurveTo(x+.14*k,y-.28*k,x,y-.26*k);g.quadraticCurveTo(x-.14*k,y-.28*k,x-.15*k,y-.6*k);g.fill();g.stroke();
    g.beginPath();g.arc(x-.17*k,y-.47*k,.07*k,1.2,4.6);g.moveTo(x+.19*k,y-.54*k);g.arc(x+.17*k,y-.47*k,.07*k,-1.5,1.9);g.stroke();
  }else{ /* a pillar candle (replaced the rubber duck, Eric 6 Dec 2026): a real-looking flame that sways and flickers, and a faint warm glow round it.
     The flame and its glow are the one warm colour in the room, at Eric's request. Drawing only: the flicker is from the clock, nothing random */
    var cw=.11*k,ch=.3*k,ty0=y-ch;
    var fk=reduce?0:.5*Math.sin(t*11.3)+.3*Math.sin(t*17.9+1.3)+.2*Math.sin(t*6.1+.4),sw=reduce?0:Math.sin(t*1.7)*.5+Math.sin(t*3.9+.8)*.3,fh=(.17+.012*fk)*k,fx=x+sw*.012*k,bx=x,by=ty0-.035*k;
    g.save();g.globalCompositeOperation="lighter";var gl=g.createRadialGradient(fx,by-fh*.4,0,fx,by-fh*.4,1.1*k);var ga=.13*(1+.12*fk);
    gl.addColorStop(0,"rgba(255,170,90,"+ga+")");gl.addColorStop(.35,"rgba(255,140,60,"+ga*.4+")");gl.addColorStop(1,"rgba(255,120,40,0)");g.fillStyle=gl;g.fillRect(fx-1.1*k,by-fh*.4-1.1*k,2.2*k,2.2*k);g.restore();
    g.fillStyle="rgb(5,5,6)";g.beginPath();g.moveTo(x-cw,ty0);g.lineTo(x-cw,y);g.ellipse(x,y,cw,cw*.42,0,Math.PI,0,true);g.lineTo(x+cw,ty0);g.closePath();g.fill();g.stroke();
    g.beginPath();g.ellipse(x,ty0,cw,cw*.42,0,0,TAU);g.fill();g.stroke();
    st(.5);g.beginPath();g.ellipse(x,ty0+.012*k,cw*.62,cw*.25,0,0,TAU);g.stroke();   /* the pool of melted wax */
    st(.8,false,1);line([x,ty0],[x+sw*.004*k,by+.01*k]);   /* wick */
    /* the flame: a teardrop leaning with the sway, blue at its root, a white-yellow core, orange at the edge */
    function tear(sc){var h=fh*sc,w2=.045*k*sc,tx=fx+sw*.03*k,ty=by-h;g.beginPath();g.moveTo(bx,by+.012*k*sc);g.bezierCurveTo(bx-w2*1.5,by-.05*k*sc,bx-w2,by-h*.62,tx,ty);g.bezierCurveTo(bx+w2,by-h*.62,bx+w2*1.5,by-.05*k*sc,bx,by+.012*k*sc);g.closePath();}
    g.save();g.globalCompositeOperation="lighter";g.shadowColor="rgba(255,150,60,.9)";g.shadowBlur=.25*k;
    var fg=g.createLinearGradient(0,by,0,by-fh);fg.addColorStop(0,"rgba(90,120,255,.85)");fg.addColorStop(.15,"rgba(255,150,50,.9)");fg.addColorStop(.6,"rgba(255,190,90,.95)");fg.addColorStop(1,"rgba(255,120,40,.6)");
    tear(1);g.fillStyle=fg;g.fill();g.shadowBlur=0;tear(.55);g.fillStyle="rgba(255,245,215,.95)";g.fill();g.restore();
  }
}
function icon(k,x,y,r){
  st(.95,false,1.2);fl(.95);g.beginPath();
  if(k==="watch"){g.moveTo(x-r*.7,y-r);g.lineTo(x+r,y);g.lineTo(x-r*.7,y+r);g.closePath();g.fill();}
  else if(k==="selfie"){fl(.95,true);heart(x,y,r*.95);g.fill();}
  else if(k==="torus"){g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y);g.closePath();g.fill();}
  else if(k==="set"){g.moveTo(x-r,y);g.lineTo(x+r,y);g.moveTo(x,y-r);g.lineTo(x,y+r);g.stroke();}
  else if(k==="timeline"){g.fillRect(x-r,y-r*.8,r*1.1,r*.6);g.fillRect(x-r*.3,y+.1*r,r*1.3,r*.6);}
  else if(k==="desk"){fl(.95,true);g.arc(x,y,r*.75,0,TAU);g.fill();}
  else if(k==="chat"){for(var i=0;i<3;i++){g.moveTo(x+(i-1)*r*1.1+r*.3,y);g.arc(x+(i-1)*r*1.1,y,r*.3,0,TAU);}g.fill();}
  else{g.moveTo(x-r,y);g.lineTo(x+r,y);g.moveTo(x+r*.3,y-r*.7);g.lineTo(x+r,y);g.lineTo(x+r*.3,y+r*.7);g.stroke();}
}

