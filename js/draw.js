"use strict";
/* draw(t): the frame, painted back to front */
var PHH=.45;
/* Things that glow but stand still (the floor's outline, the square of light by the phone) are painted once into a canvas of their own,
   lined up on whole device pixels, and stamped each frame: the same pixels for far less work. Every glow (a canvas shadow) costs the graphics
   card a fixed amount however small it is, and the floor's alone, a blur over most of the screen, was about a third of its work per frame.
   stamp(id,key,pts,paint): key holds everything the picture depends on apart from where it is; pts are the points that bound it (CSS px);
   paint() draws it with the usual helpers. The canvas is painted again when the key changes, or when it has moved by part of a pixel; while
   a swipe is under way it is shifted to the nearest pixel instead (half a device pixel at most) and painted exactly once the view rests */
var STC={};
function stamp(id,key,pts,paint){var D=dpr,fx=pts[0][0]*D,fy=pts[0][1]*D,lc=g.lineCap,k=[key,s,D,lite,lc,g.lineJoin,W,H].join(),c=STC[id],dx=0,dy=0;
  if(c&&c.k===k){dx=fx-c.fx;dy=fy-c.fy;
    if(Math.abs(dx-Math.round(dx))>1e-6||Math.abs(dy-Math.round(dy))>1e-6){if(panDrag||Math.abs(panV)>4){dx=Math.round(dx);dy=Math.round(dy);}else c.k="";}}
  if(!c||c.k!==k){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,i,q,M=40,lj=g.lineJoin;for(i=0;i<pts.length;i++){q=pts[i];if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1];}
    if(!c)c=STC[id]={c:document.createElement("canvas"),k:""};
    var X0=Math.floor(x0*D)-M,Y0=Math.floor(y0*D)-M;c.k=k;c.fx=fx;c.fy=fy;c.X0=X0;c.Y0=Y0;dx=dy=0;c.c.width=Math.ceil(x1*D)+M-X0;c.c.height=Math.ceil(y1*D)+M-Y0;
    var g0=g;g=c.c.getContext("2d");g.setTransform(D,0,0,D,-X0,-Y0);g.lineJoin=lj;g.lineCap=lc;try{paint();}finally{g=g0;}}
  g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.drawImage(c.c,c.X0+dx,c.Y0+dy);g.restore();}
function floorPaint(top,bot){var i,a;g.fillStyle="#050506";path(top,true);g.fill();fl(.025);g.fill();
  fl(.13);if(!lite)for(i=0;i<dots.length;i++){a=P(dots[i][0],dots[i][1],0);g.fillRect(a[0]-.6,a[1]-.6,1.2,1.2);}
  st(.22);path(bot,true);g.stroke();for(i=0;i<top.length;i++)line(top[i],bot[i]);
  glow(Math.min(1,.5+bolt));st(Math.min(1,.75+bolt*.6),false,1.2+bolt*1.2);path(top,true);g.stroke();glow(0);}
function floorBase(top,bot){if(bolt||dark){floorPaint(top,bot);return;}
  stamp("floor",LINE,top.concat(bot),function(){floorPaint(top,bot);});
  fl(.13);glow(0);st(.75,false,1.2);path(top,true);}   /* leave the colours, width and path exactly as painting it live does: later drawing relies on them */   /* leave the colours, width and path exactly as painting it live does: later drawing relies on them */   /* the playhead pane's height (Eric: 60% of the original 1.5, then half of that) */
function draw(t){unclip();if(gf&&gfUsed){gf.setTransform(1,0,0,1,0,0);gf.clearRect(0,0,cvf.width,cvf.height);gfUsed=false;}
  T=t;hot=hotPin||hotCv;
  if(performance.now()-lastInput>120000){stretchT=t;lastInput=performance.now();}
  if(IRI&&!reduce&&!XM){RED=iriAt(t*.11);if((fN&3)===0)document.documentElement.style.setProperty("--acc",RED);}
  g.setTransform(dpr,0,0,dpr,0,0);g.globalAlpha=1;zo=0;reveal=1;
  g.clearRect(0,0,W,H);if(DS!==null&&ZM>1.002)g.setTransform(dpr*ZM,0,0,dpr*ZM,dpr*ZC[0]*(1-ZM),dpr*ZC[1]*(1-ZM));
  if(!panDrag&&Math.abs(panV)>4){pan=clamp(pan+panV/60,-maxPan,maxPan);panV*=.93;}
  ox=bx+pan+(DS!==null?shkX:0);oy=by+(DS!==null?shkY:0);
  g.lineJoin="round";g.lineCap="round";
  var i,j,pts,a,b;
  var fz=reduce?0:Math.pow(Math.max(0,Math.sin(t*1.05)),40);flashOn=!reduce&&Math.sin(t*1.05)>.82;

  weather(t);whale(t);

  // floor slab
  G(0);
  var top=floor.map(function(p){return P(p[0],p[1],0);}),bot=floor.map(function(p){return P(p[0],p[1],-.45);});
  if(DS!==null){
    if(t-DS>21.5){g.globalAlpha=1;for(var pk2 in pinEls)pinEls[pk2].style.visibility="hidden";unclip();pf=-1;tp=null;smokeDraw();drawFreeB();heroDraw();g.globalAlpha=1;return;}   // nothing left
    floorPieces(t);drawPins(true);escBack(t);esc2(false,t);unclip();pf=3;bOn(FB.d2);tp=[27,3.4,0,-tA("d2")*TOPS.d2.sg];
  }else{
  floorBase(top,bot);
  comet(t,0,top);partyFloor(t,top);
  escBack(t);esc2(false,t);
  }
  /* back door, at y 2.8 to 4 (it stood at 1.9 to 3.1, where the floor's back edge crossed it on screen) */
  st(.6);path([P(27,2.8,0),P(27,2.8,2.3),P(27,4,2.3),P(27,4,0)],false);g.stroke();fl(.9,true);path([P(27,3.1,2.45),P(27,3.7,2.45),P(27,3.7,2.7),P(27,3.1,2.7)],true);g.fill();

  // green-screen corner
  G(1);
  st(.5);
  function wallDraw(j){var TW=DS===null?null:j?[.5,3,0,tA("w2")*TOPS.w2.sg]:[3,.5,-tA("w1")*TOPS.w1.sg,0],a2,b2,mi=j;G(1);st(.5);tp=TW;bOn(DS!==null?(j?FB.w2:FB.w1):null);
    path(j?[P(.5,.5,0),P(.5,5.5,0),P(.5,5.5,4),P(.5,.5,4)]:[P(.5,.5,0),P(5.5,.5,0),P(5.5,.5,4),P(.5,.5,4)],true);g.fillStyle="#050506";g.fill();fl(.025);g.fill();fl(.045,true);g.fill();g.stroke();
    var cur=Math.floor(t/.55)%24;
    for(a2=1;a2<=4;a2++)for(b2=1;b2<=3;b2++){var q=.11,age=((cur-mi)%24+24)%24,on=age<6&&!reduce&&dark<.5;
      /* the plus lies flat on its wall: one arm along the wall, one upright (Eric, 9 Dec 2026; they used to face the camera) */
      st(on?.95-age*.1:.4,on&&age<3);if(j){line(P(.5,.5+a2-q,b2),P(.5,.5+a2+q,b2));line(P(.5,.5+a2,b2-q),P(.5,.5+a2,b2+q));}else{line(P(.5+a2-q,.5,b2),P(.5+a2+q,.5,b2));line(P(.5+a2,.5,b2-q),P(.5+a2,.5,b2+q));}mi+=2;}
    if(DS!==null&&WCK[j]){var wo9=TOPS[j?"w2":"w1"],wc=WCK[j];if(wc.t<0&&wo9.th>=wo9.max-.01&&wo9.go)wc.t=T-DS;if(wc.t>=0){var wk9=T-DS-wc.t,wi,wj;for(wi=0;wi<wc.L.length;wi++){var wl=wc.L[wi],wg=clamp((wk9-wl.d)/.08,0,1);if(wg<=0)continue;var wn=Math.max(1,Math.round(wg*(wl.length-1)));
          st(.5,false,wl.w||.8);g.beginPath();for(wj=0;wj<=wn;wj++){var wp=j?P(.5,.5+wl[wj][0]*5,wl[wj][1]*4):P(.5+wl[wj][0]*5,.5,wl[wj][1]*4);if(wj)g.lineTo(wp[0],wp[1]);else g.moveTo(wp[0],wp[1]);}g.stroke();}}}
    tp=null;pfN();}
  var wLate=[0,1].map(function(j){var o=DS!==null?TOPS[j?"w2":"w1"]:null;return !!o&&o.sg>0&&o.ang>.1;});
  // whichever came down first lies underneath
  if(!wLate[0])wallDraw(0);if(!wLate[1])wallDraw(1);G(1);
  // the softbox's light, falling on the performer's mark
  var sbDark=sbOff||dark>.5;
  if(!lite&&!sbDark){g.save();path(top,true);g.clip();var sb0=P(3.7,3,0);g.globalCompositeOperation="lighter";g.translate(sb0[0],sb0[1]);g.scale(1,SY/CX);var sg=g.createRadialGradient(0,0,0,0,0,3.2*s);
    for(i=0;i<=12;i++){var sp2=i/12;sg.addColorStop(sp2,"rgba(255,255,255,"+(i===12?0:.12*(Math.exp(-sp2*sp2*5)-Math.exp(-5))).toFixed(4)+")");}g.fillStyle=sg;g.fillRect(-3.2*s,-3.2*s,6.4*s,6.4*s);g.restore();}
  // key light: a softbox on a stand, nearer the camera than the performer and angled diagonally at them. From here we see its back.
  tp=DS===null?null:[2.39,6.28,-tA("sb")*TOPS.sb.c,tA("sb")*TOPS.sb.s];
  var SBc=[2.6,5.7,2.45],SBn=[.334,-.943],SBu=[.943,.334],SBh=.68;
  function sbP(a2,b2,dn){return P(SBc[0]+SBu[0]*a2+SBn[0]*dn,SBc[1]+SBu[1]*a2+SBn[1]*dn,SBc[2]+b2);}
  var sbF=[sbP(-SBh,-SBh,0),sbP(SBh,-SBh,0),sbP(SBh,SBh,0),sbP(-SBh,SBh,0)],sbB=[sbP(-.14,-.14,-.6),sbP(.14,-.14,-.6),sbP(.14,.14,-.6),sbP(-.14,.14,-.6)],sbFoot=[SBc[0]-SBn[0]*.62,SBc[1]-SBn[1]*.62];
  st(.6);var base=P(sbFoot[0],sbFoot[1],.55);[[.1,.55],[-.5,-.2],[.45,-.3]].forEach(function(q){line(base,P(sbFoot[0]+q[0],sbFoot[1]+q[1],0));line(P(sbFoot[0],sbFoot[1],.2),P(sbFoot[0]+q[0]*.55,sbFoot[1]+q[1]*.55,.25));});
  st(.7,false,1.3);line(P(sbFoot[0],sbFoot[1],.2),P(sbFoot[0],sbFoot[1],2.45));
  if(DS!==null&&PB.sbh){pbOn("sbh");sbF=[sbP(-SBh,-SBh,0),sbP(SBh,-SBh,0),sbP(SBh,SBh,0),sbP(-SBh,SBh,0)];sbB=[sbP(-.14,-.14,-.6),sbP(.14,-.14,-.6),sbP(.14,.14,-.6),sbP(-.14,.14,-.6)];}   // the head has parted from the stand
  /* the head is a closed solid (Eric, 19 Dec 2026: it looked see-through): only the faces turned to us are drawn, culled by their winding on
     screen as prism() does (each face listed counter-clockwise seen from outside: the lit front as sbF, the back as sbB reversed, side i as
     B i, B i+1, F i+1, F i); the hidden edges and ribs are no longer drawn */
  var sbV=function(q){var A=0,i2;for(i2=0;i2<q.length;i2++){var p1=q[i2],p2=q[(i2+1)%q.length];A+=p1[0]*p2[1]-p2[0]*p1[1];}return A>0;},sbS=[],sbFv=sbV(sbF),sbBv=sbV(sbB.slice().reverse());
  for(i=0;i<4;i++)sbS.push(sbV([sbB[i],sbB[(i+1)%4],sbF[(i+1)%4],sbF[i]]));
  if(sbFv){if(sbDark){st(.5,false,1.2);path(sbF,true);g.stroke();g.fillStyle=INK;g.fill();fl(.04);g.fill();}else{glow(.9);st(1,false,2.2);path(sbF,true);g.stroke();g.fillStyle=INK;g.fill();fl(.5);g.fill();glow(0);}}
  sbHit=[(sbF[0][0]+sbF[2][0])/2,(sbF[0][1]+sbF[2][1])/2,Math.hypot(sbF[0][0]-sbF[2][0],sbF[0][1]-sbF[2][1])*.5+.5*s];
  g.fillStyle=INK;g.beginPath();for(i=0;i<4;i++)if(sbS[i]){var sq=[sbB[i],sbB[(i+1)%4],sbF[(i+1)%4],sbF[i]];g.moveTo(sq[0][0],sq[0][1]);for(var j2=1;j2<4;j2++)g.lineTo(sq[j2][0],sq[j2][1]);g.closePath();}g.fill();
  if(sbBv){path(sbB,true);g.fill();}
  st(.65);for(i=0;i<4;i++)if(sbS[i]){line(sbB[i],sbF[i]);line(sbB[(i+1)%4],sbF[(i+1)%4]);line(sbF[i],sbF[(i+1)%4]);line(sbB[i],sbB[(i+1)%4]);}if(sbBv){path(sbB,true);g.stroke();}
  st(.35);for(i=0;i<4;i++)if(sbS[i]){var mb=[(sbB[i][0]+sbB[(i+1)%4][0])/2,(sbB[i][1]+sbB[(i+1)%4][1])/2],mf=[(sbF[i][0]+sbF[(i+1)%4][0])/2,(sbF[i][1]+sbF[(i+1)%4][1])/2];line(mb,mf);}
  if(!sbDark){glow(.8);st(.95,false,1.2);for(i=0;i<4;i++)if(sbS[i]||sbFv)line(sbF[i],sbF[(i+1)%4]);glow(0);}pfN();

  /* the speaker is drawn with the people, sorted by depth like them (below), so nobody walking behind it shows through it */
  // big screen (WORK)
  G(2);gx=1.5;if(DS!==null){tp=[13.5,.5,-tA("scr")*TOPS.scr.sg,0];bOn(FB.scr);}
  var hw=hot==="work",ph=0,playing=null;if(!tlPause&&DS===null)tlClock+=clamp(t-tlPrev,0,.1)*.8;tlPrev=t;   /* during destroy the playhead is moved by the simulation (clock.js), because where it stands decides where its pane falls */
  ph=reduce?12.4:7+((tlClock+phOff)%12);tlNow=tlClock%12;
  var vX=[],vk=-1,pass=reduce?0:Math.floor((tlClock+phOff)/12);for(i=0;i<clips.length;i++){var c0=clips[i];if(c0.tr!==0)continue;if(ph>=c0.x&&ph<=c0.x+c0.len)vk=vX.length;vX.push(c0.x);}if(vk<0&&vX.length)vk=vX.length-1;   /* past the last clip (some edits end a little short of the loop) the shot carries on */
  if(vk>=0){var vM=vX.length,shS=scrAt(pass*vM+vk),sG=Math.floor(shS.c0/vM)*12+vX[shS.c0%vM]-7;playing={m:shS.m,d:(pass*12+ph-7-sG)/.8};}   /* each shot runs over two or three video clips and on across the timeline looping round (screen.js) */
  function U(u,v){return P(8+8*u,.5,.9+4.3*v);}
  var flash=playing&&!reduce&&!dark?Math.exp(-playing.d*9):0;
  // the screen is a solid panel. Standing, it is drawn here; once it starts to go over it is drawn later, after whoever it lands on, so it hides them
  function scrDraw(){g.globalAlpha=1;gx=1.5;gy=0;zo=0;if(DS!==null){pf=1;bOn(FB.scr);tp=[13.5,.5,-tA("scr")*TOPS.scr.sg,0];}
  st(.5);line(P(8.6,.5,0),P(8.6,.5,.9));line(P(15.4,.5,0),P(15.4,.5,.9));
  /* a solid slab: only the faces turned to us (front, top, right end) are filled and outlined; the left end and the bottom are hidden behind it (Eric, 6 Dec 2026: lines showed through) */
  g.fillStyle="#050506";path([U(0,0),U(1,0),P(16,.2,.9),P(16,.2,5.2),P(8,.2,5.2),U(0,1)],true);g.fill();
  st(.4,hw);path([U(0,1),P(8,.2,5.2),P(16,.2,5.2),P(16,.2,.9),U(1,0)],false);g.stroke();line(U(1,1),P(16,.2,5.2));
  fl(.05+flash*.5,hw);path([U(0,0),U(1,0),U(1,1),U(0,1)],true);g.fill();
  if(playing&&dark<.5)shot(playing.m,playing.d,U,hw);
  if(DS!==null&&SCK&&SCK.t>=0&&T-DS>SCK.t){var ck=T-DS-SCK.t,ci,cj;g.shadowBlur=0;for(ci=0;ci<SCK.L.length;ci++){var cl2=SCK.L[ci],cg=clamp((ck-cl2.d)/.07,0,1);if(cg<=0)continue;var cn=Math.max(1,Math.round(cg*(cl2.length-1)));
      st(.62,false,cl2.w||.8);g.beginPath();for(cj=0;cj<=cn;cj++){var cp3=U(cl2[cj][0],cl2[cj][1]);if(cj)g.lineTo(cp3[0],cp3[1]);else g.moveTo(cp3[0],cp3[1]);}g.stroke();}}
  glow(.7+flash*.3,hw);st(.95,hw,1.6);path([U(0,0),U(1,0),U(1,1),U(0,1)],true);g.stroke();glow(0);
    tp=null;unclip();pfo=null;if(DS!==null)pf=-1;gx=gy=0;}
  var scrLate=DS!==null&&TOPS.scr&&TOPS.scr.ang>.12;if(!scrLate)scrDraw();

  // timeline on the floor
  G(3);gx=.5;gy=.9;
  st(.22);for(i=0;i<4;i++)line(P(7,3+i*1.3,0),P(19,3+i*1.3,0));
  for(i=0;i<=12;i++)line(P(7+i,2.55,0),P(7+i,i%4?2.8:2.95,0));
  // clips swell up as the playhead arrives and settle back after it has gone
  CLPOLY=[];   /* each clip's outline on screen, for the cracks drawn over the timeline (crackOverlay): clips are frosted, a crack shows only faintly through them */
  for(i=0;i<clips.length;i++){var c1=clips[i],d=ph-c1.x,act2=reduce?(d>=0&&d<=c1.len?1:0):sm(-.45,.2,d)*(1-sm(c1.len-.1,c1.len+.7,d));
    if(DS!==null){act2*=1-dark;if(clipB){var cb=clipB[i];gx=.5+cb.ox;gy=.9+cb.oy;zo=cb.hz;if(cb.free&&cb.pc.z<-70)continue;bOn(cb.free?cb.pc:null,true);}}
    if(c1.tr<2){var bump=Math.exp(-Math.pow((d-.3)/.42,2)),lift=act2*(.12+.3*bump);
      st(.45+.5*act2,hw&&act2>.5);box(c1.x,c1.y,lift,c1.len,1.1,.2,.05+.2*act2,hw&&act2>.5);if(DS!==null)CLPOLY.push(hull2([P(c1.x,c1.y,lift),P(c1.x+c1.len,c1.y,lift),P(c1.x+c1.len,c1.y+1.1,lift),P(c1.x,c1.y+1.1,lift),P(c1.x,c1.y,lift+.2),P(c1.x+c1.len,c1.y,lift+.2),P(c1.x+c1.len,c1.y+1.1,lift+.2),P(c1.x,c1.y+1.1,lift+.2)]));}
    else{var aq=[P(c1.x,c1.y,0),P(c1.x+c1.len,c1.y,0),P(c1.x+c1.len,c1.y+1.1,0),P(c1.x,c1.y+1.1,0)];if(DS!==null){g.fillStyle=INK;path(aq,true);g.fill();CLPOLY.push(aq);}st(.45+.3*act2);path(aq,true);g.stroke();   /* the audio clips are solid too in the collapse, so a crack is not seen through them */
      for(var wx=c1.x+.12;wx<c1.x+c1.len-.05;wx+=.2){var dx=wx-ph,near=reduce||dark?0:(dx>0?Math.exp(-Math.pow(dx*2.6,2)):Math.exp(dx*1.1)),amp=(.08+rnd(wx*13)*.34)*(1+near*.55),zl=near*.42*(.4+.6*rnd(wx*7));
        a=P(wx,c1.y+.55-amp,zl);b=P(wx,c1.y+.55+amp,zl);st(.35+near*.3);line(a,b);if(near>.03){st(near,true);line(a,b);}}}
  }
  if(DS!==null){gx=.5;gy=.9;zo=0;pfN();}
  if(DS===null){g.save();g.setTransform(dpr*CX*s,dpr*SY*s,-dpr*CX*s,dpr*SY*s,dpr*ox,dpr*oy);g.globalCompositeOperation="lighter";
  g.translate(ph+gx,4.85+gy);g.scale(1,1.55);g.fillStyle=soft(g.createRadialGradient(0,0,0,0,0,2.9),.2);g.fillRect(-2.9,-2.9,5.8,5.8);g.restore();}
  if(DS!==null&&TOPS.phd){var phd=TOPS.phd;if(!phd.pv&&T-DS>phd.t0)phd.pv=[ph+.5,5.7];tp=[ph+.5,0,0,phd.d[0]*tA("phd")];}
  glow(.9,true);st(1,true,1.6);
  path([P(ph,2.5,0),P(ph,7.15,0),P(ph,7.15,PHH),P(ph,2.5,PHH)],true);g.stroke();fl(.1,true);g.fill();glow(0);
  fl(1,true);path([P(ph-.2,2.5,PHH+.18),P(ph+.2,2.5,PHH+.18),P(ph,2.5,PHH)],true);g.fill();tp=null;var phG=[gx,gy];   /* the timeline section's offset, so the frosted layer below sits exactly on this pane */

  crackOverlay();   /* cracks over the timeline and anything else lying on the floor (destroy/sequence.js) */
  // the camera. For one performer it rides a curved track round them, kept to the right so the softbox never drifts into shot.
  // For the two-chair conversation there is no track: two locked-off cameras, one on each speaker.
  G(4);
  var SUB=[3.7,2.6],pod=roll.act===7,du=((DS!==null?dollyT:t)*.045)%1,dd=du<.5?ease(clamp(du*2.4-.1,0,1)):ease(clamp((1-du)*2.4-.1,0,1));
  var dth=(84-22*dd)*Math.PI/180,dpx=SUB[0]+4.7*Math.cos(dth),dpy=SUB[1]+4.7*Math.sin(dth),opx=SUB[0]+5.65*Math.cos(dth),opy=SUB[1]+5.65*Math.sin(dth);
  function camAt(px,py,tx,ty,dolly,fr){
    var ph=Math.atan2(ty-py,tx-px)+Math.PI/2,dxp=2,lz=dolly?.3:0;rc=[2.6,7.8,px,py,Math.cos(ph),Math.sin(ph)];
    if(DS!==null){var ck=px>4.2&&!dolly?"cam2":"cam";tp=[px,py,0,tA(ck)*TOPS[ck].c];}
    /* the camera as solid pieces (Eric, 6 Dec 2026: the old see-through stack of boxes "not modelled very good"): each piece is a closed solid
       whose faces are listed counter-clockwise seen from outside, so a face is drawn only if it faces us (its outline turns the right way on
       screen), filled black and outlined; the pieces are drawn far to near. Local frame: the lens looks along -y, the dolly runs along x,
       its wheels sit on the two rails (y 7.5 and 8.1) */
    var cx=dxp+.6,PCS3=[],K=12;
    function wd(q){var X=q[0]-2.6,Y=q[1]-7.8;return px+X*Math.cos(ph)-Y*Math.sin(ph)+py+X*Math.sin(ph)+Y*Math.cos(ph)+q[2];}
    function sbox(x0,y0,z0,x1,y1,z1,a){PCS3.push({d:wd([(x0+x1)/2,(y0+y1)/2,(z0+z1)/2]),a:a,f:[
      [[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[x1,y0,z0]],
      [[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],[[x0,y1,z0],[x0,y1,z1],[x1,y1,z1],[x1,y1,z0]],
      [[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]]]});}
    function scyl(x,z,r,y0,y1,a){var c=[],k;for(k=0;k<K;k++){var th=k/K*TAU;c.push([x+r*Math.cos(th),z+r*Math.sin(th)]);}PCS3.push({d:wd([x,(y0+y1)/2,z]),a:a,cyl:{c:c,y0:y0,y1:y1}});}
    function vis(q){var A=0,i2;for(i2=0;i2<q.length;i2++){var u=q[i2],w=q[(i2+1)%q.length];A+=u[0]*w[1]-w[0]*u[1];}return A>0;}
    function sP(v){return P(v[0],v[1],v[2]);}
    function drawSolid(o){g.fillStyle="rgb(5,5,6)";st(o.a);
      if(o.f){o.f.forEach(function(f){var q=f.map(sP);if(vis(q)){path(q,true);g.fill();g.stroke();}});return;}
      var c=o.cyl.c,y0=o.cyl.y0,y1=o.cyl.y1,n=c.length,sv=[],k,f0=[],f1=[];
      for(k=0;k<n;k++){f0.push(P(c[k][0],y0,c[k][1]));f1.push(P(c[k][0],y1,c[k][1]));}
      var cv0=vis(f0),cv1=vis(f1.slice().reverse());
      for(k=0;k<n;k++){var k2=(k+1)%n,q=[f0[k],f1[k],f1[k2],f0[k2]];sv.push(vis(q));if(sv[k]){path(q,true);g.fill();}}
      for(k=0;k<n;k++){var k2b=(k+1)%n;if(sv[k]!==sv[(k+n-1)%n])line(f0[k],f1[k]);if(sv[k]&&!cv0)line(f0[k],f0[k2b]);if(sv[k]&&!cv1)line(f1[k],f1[k2b]);}
      if(cv0){path(f0,true);g.fill();g.stroke();}if(cv1){path(f1,true);g.fill();g.stroke();}}
    if(dolly){
      [[2.12,7.42,7.52],[3.08,7.42,7.52],[2.12,8.08,8.18],[3.08,8.08,8.18]].forEach(function(w){scyl(w[0],.1,.1,w[1],w[2],.75);});
      sbox(2.0,7.38,.13,3.2,8.22,.25,.85);
      sbox(2.12,8.12,.25,2.17,8.17,.95,.7);sbox(3.03,8.12,.25,3.08,8.17,.95,.7);sbox(2.12,8.12,.9,3.08,8.17,.95,.7);   /* push bar */
      sbox(cx-.14,7.66,.25,cx+.14,7.94,.38,.8);sbox(cx-.065,7.735,.38,cx+.065,7.865,1.24,.8);   /* column */
    }else{
      var hd=P(cx,7.8,1.24);st(.8,false,1.2);[[cx-.4,7.55],[cx+.4,7.55],[cx,8.12]].forEach(function(q){line(hd,P(q[0],q[1],0));});
      st(.5);line(P(cx-.26,7.63,.72),P(cx+.26,7.63,.72));line(P(cx+.26,7.63,.72),P(cx,8,.72));line(P(cx,8,.72),P(cx-.26,7.63,.72));
    }
    sbox(cx-.15,7.66,1.24,cx+.15,7.94,1.36,.85);   /* fluid head */
    sbox(cx-.025,7.94,1.28,cx+.025,8.5,1.32,.75);sbox(cx-.04,8.44,1.22,cx+.04,8.52,1.32,.75);   /* pan bar and grip */
    sbox(cx-.17,7.5,1.36,cx+.17,8.1,1.72,.9);   /* body */
    sbox(cx-.14,8.1,1.4,cx+.14,8.2,1.66,.8);   /* battery */
    scyl(cx,1.54,.1,7.2,7.5,.9);scyl(cx,1.54,.125,7.12,7.2,.9);   /* lens, front ring */
    sbox(cx-.16,6.99,1.38,cx+.16,7.11,1.7,.85);   /* matte box */
    sbox(cx-.12,7.58,1.72,cx-.08,7.62,1.84,.8);sbox(cx-.12,7.9,1.72,cx-.08,7.94,1.84,.8);sbox(cx-.12,7.58,1.84,cx-.08,7.94,1.88,.8);   /* top handle */
    sbox(cx+.02,7.96,1.74,cx+.17,8.0,1.9,.85);   /* little monitor */
    PCS3.sort(function(u,w){return u.d-w.d;});st(.85,false,1.2);PCS3.forEach(drawSolid);
    var tl=P(cx,7.52,1.73);fl(reduce?1:.5+.5*Math.sin(t*6),true);g.beginPath();g.arc(tl[0],tl[1],.04*s,0,TAU);g.fill();rc=null;tp=null;}
  if(pod){
    camAt(3.35,7.3,4.65,2.9,false,[P(4.05,3.4,.3),P(5.25,3.4,.3),P(5.25,3.4,1.95),P(4.05,3.4,1.95)]);
    camAt(5.05,6.95,2.75,2.9,false,[P(2.15,3.4,.3),P(3.35,3.4,.3),P(3.35,3.4,1.95),P(2.15,3.4,1.95)]);
  }else{
    for(j=0;j<2;j++){pts=[];for(a=56;a<=90;a+=2)pts.push(P(SUB[0]+(4.4+j*.6)*Math.cos(a*Math.PI/180),SUB[1]+(4.4+j*.6)*Math.sin(a*Math.PI/180),0));st(.45);path(pts,false);g.stroke();}
    st(.22);for(a=56;a<=90;a+=3.4)line(P(SUB[0]+4.3*Math.cos(a*Math.PI/180),SUB[1]+4.3*Math.sin(a*Math.PI/180),0),P(SUB[0]+5.1*Math.cos(a*Math.PI/180),SUB[1]+5.1*Math.sin(a*Math.PI/180),0));
    camAt(dpx,dpy,SUB[0],SUB[1],true,[P(2.5,3.1,.2),P(4.9,3.1,.2),P(4.9,3.1,2.5),P(2.5,3.1,2.5)]);
  }
  /* (the crew monitor behind the camera operator, "video village", was removed at Eric's request, 10 Dec 2026) */
  // flight cases
  

  // desk (ABOUT): a real desk with a monitor, keyboard, mouse and the warm donut lamp
  G(5);gx=1.8;gy=2.1;
  var ha=hot==="about",WARM="255,168,82";
  // the lamp's glow, pooled softly on the floor around the desk
  if(!lite&&!lampOff&&dark<.5){g.save();path(top,true);g.clip();var lp0=P(13.65,11.95,0);g.globalCompositeOperation="lighter";g.translate(lp0[0],lp0[1]);g.scale(1,SY/CX);var wg=g.createRadialGradient(0,0,0,0,0,4.8*s);
    for(i=0;i<=12;i++){var pp=i/12;wg.addColorStop(pp,"rgba("+WARM+","+(i===12?0:.22*(Math.exp(-pp*pp*5)-Math.exp(-5))).toFixed(4)+")");}g.fillStyle=wg;g.fillRect(-4.8*s,-4.8*s,9.6*s,9.6*s);g.restore();}
  gx=gy=0;
  /* the desk and everything on it (monitor, keyboard, mouse, drawer, lamp, the desk object) is drawn in depth order with the people
     (Eric, 10 Dec 2026): it used to be drawn before anyone, so people walking behind it were drawn over it, legs in front of the monitor */
  function deskDraw(){var i;G(5);gx=1.8;gy=2.1;
  st(.6,ha);pbOn("desk");
  /* the desk as solids (Eric, 6 Dec 2026: "not just stick legs"): a rail under the top, four square legs drawn far to near, then the top; filled opaque so nothing shows through */
  var ik2=INK;INK="rgb(5,5,6)";box(10.53,11.53,.7,2.34,.84,.12);
  [[10.45,11.45],[12.87,11.45],[10.45,12.37],[12.87,12.37]].sort(function(a,b){return a[0]+a[1]-b[0]-b[1];}).forEach(function(q){box(q[0],q[1],0,.08,.08,.82);});
  box(10.4,11.4,.82,2.6,1.1,.08);INK=ik2;
  var dg=g.createLinearGradient(P(10.4,12,.9)[0],0,P(13,12,.9)[0],0);dg.addColorStop(0,"rgba("+WARM+",.02)");dg.addColorStop(1,"rgba("+WARM+","+(lampOff?0:.2)+")");g.fillStyle=dg;path([P(10.4,11.4,.9),P(13,11.4,.9),P(13,12.5,.9),P(10.4,12.5,.9)],true);g.fill();
  // monitor on a stand
  pbOn("mon");st(.6,ha);box(11.45,11.5,.9,.5,.25,.03);line(P(11.7,11.62,.93),P(11.7,11.62,1.1));
  box(10.95,11.6,1.08,1.5,.08,1,0,ha);
  function M(u,v){return P(10.95+1.5*u,11.68,1.08+v);}
  g.fillStyle="rgba(5,5,6,.92)";path([M(0,0),M(1,0),M(1,1),M(0,1)],true);g.fill();
  // an editing layout: browser top left, viewer top right, timeline along the bottom
  st(.35,ha);line(M(0,.5),M(1,.5));line(M(.4,.5),M(.4,1));
  fl(.3,ha);for(i=0;i<6;i++){var bu=.04+(i%3)*.12,bv=.78-Math.floor(i/3)*.2;path([M(bu,bv),M(bu+.09,bv),M(bu+.09,bv+.14),M(bu,bv+.14)],true);g.fill();}
  fl(.16,ha);path([M(.45,.56),M(.96,.56),M(.96,.95),M(.45,.95)],true);g.fill();
  fl(.8,ha);path([M(.67,.68),M(.67,.84),M(.76,.76)],true);g.fill();
  var cu=.03;
  for(i=0;i<8;i++){var cw=.07+.1*rnd(i+3);if(cu+cw>.97)break;
    fl(.6,true);path([M(cu,.26),M(cu+cw-.01,.26),M(cu+cw-.01,.36),M(cu,.36)],true);g.fill();
    fl(.3,ha);path([M(cu,.12),M(cu+cw-.01,.12),M(cu+cw-.01,.22),M(cu,.22)],true);g.fill();
    if(i%3===1){fl(.45,ha);path([M(cu+.01,.39),M(cu+cw*.7,.39),M(cu+cw*.7,.45),M(cu+.01,.45)],true);g.fill();}
    cu+=cw;}
  st(1,false,1.2);var mu=.03+.94*(ph-7)/12;line(M(mu,.08),M(mu,.48));
  // keyboard and mouse
  pbOn("kbd");st(.6,ha);box(11.3,12.1,.9,.8,.26,.035);st(.3,ha);line(P(11.3,12.19,.94),P(12.1,12.19,.94));line(P(11.3,12.27,.94),P(12.1,12.27,.94));
  pbOn("mouse");st(.6,ha);var mf=mouseOff(reduce||DS!==null?0:t),mo=P(12.35+mf[0],12.22+mf[1],.92);g.fillStyle=INK;g.beginPath();g.ellipse(mo[0],mo[1],.09*s,.055*s,-.5,0,TAU);g.fill();g.stroke();
  // drawer unit
  pbOn("drw");st(.5,ha);box(13.25,11.55,0,.8,.8,.6);line(P(13.3,12.35,.32),P(14,12.35,.32));var kb=P(13.65,12.35,.46),kb2=P(13.65,12.35,.17);fl(.7,ha);g.fillRect(kb[0]-1.5,kb[1]-1.5,3,3);g.fillRect(kb2[0]-1.5,kb2[1]-1.5,3,3);
  // the donut lamp: an orange glass ring lying flat on the bedside drawer, lit
  pbOn("lamp");var lc=P(13.65,11.95,.68),lrx=.27*1.22*s,lry=.27*.707*s;
  lampScr=[lc[0],lc[1],lrx*1.6];
  if(!lampOff){g.save();g.shadowColor="rgba("+WARM+",.95)";g.shadowBlur=lite?0:24;g.strokeStyle="rgba("+WARM+",.95)";g.lineWidth=.24*s;g.beginPath();g.ellipse(lc[0],lc[1],lrx,lry,0,0,TAU);g.stroke();g.restore();}
  g.strokeStyle=lampOff?"rgba(255,255,255,.5)":"rgba("+WARM+",1)";g.lineWidth=1;g.beginPath();g.ellipse(lc[0],lc[1],lrx+.12*s,lry+.1*s,0,0,TAU);g.stroke();g.beginPath();g.ellipse(lc[0],lc[1],Math.max(2,lrx-.12*s),Math.max(1,lry-.1*s),0,0,TAU);g.stroke();
  pbOn("thing");deskThing(t);pfN();
  if(DS!==null&&PB.thing&&PB.thing.spill){var sq=PB.thing.spill,su=clamp((T-sq.t)/1.6,0,1),sr=.06+.26*Math.pow(su,.5),sn,sp9=[];gx=gy=0;if(sq.on)pbOn("desk");else pf=PB.thing.home;   // the coffee, spreading across the desk in the direction it went over
    for(sn=0;sn<14;sn++){var sa=sn/14*TAU,rr9=sr*(1+.5*Math.max(0,Math.cos(sa-sq.a)))*(.85+.2*rnd(sn*3.3));sp9.push(P(sq.x+Math.cos(sa)*rr9+Math.cos(sq.a)*sr*.5,sq.y+Math.sin(sa)*rr9+Math.sin(sq.a)*sr*.5,sq.z+.01));}fl(.16);st(.45,false,.8);path(sp9,true);g.fill();g.stroke();pfN();PS(7);}
  gx=gy=0;}

  // gather everyone, back to front
  var deskGuest=false,ppl=[];balloons.length=0;mooseHit=null;pplHit.length=0;
  function talker(gk){var m=slots.filter(function(z){return z.grp===gk.grp&&z.by&&z.by.state==="act";});return m.length>1?m[Math.floor(T/2.4+gk.grp*.7)%m.length]:null;}
  function add(a2,kid){
    var par2=kid?a2.parent:a2,gk=par2.goal,inAct=par2.state==="act",sp=Math.hypot(a2.vx,a2.vy),speaking=false;
    if(!kid&&inAct&&gk){
      if(gk.grp!==undefined)speaking=talker(gk)===gk;
    }
    if(sp>.12&&DS===null)a2.dir=(a2.vx-a2.vy)>=0?1:-1;
    /* the legs ease into and out of a walk over about .2 s instead of switching on and off with the speed, so someone hovering round
       walking pace does not flicker between striding and standing (drawing only: nothing in the simulation reads _gt) */
    var gq9=clamp(T-(a2._gT===undefined?T:a2._gT),0,.1);a2._gT=T;if(a2._gt===undefined)a2._gt=sp>.12?1:0;a2._gt+=((sp>.12?1:0)-a2._gt)*Math.min(1,gq9*7);var gt9=DS!==null||reduce?(sp>.12?1:0):a2._gt;
    var px9=a2.x,py9=a2.y;if(DS!==null&&!kid){var pt9=clamp(T-(a2._pt||T),0,.05);a2._pt=T;if(a2._px===undefined||a2.air||a2.dsS==="loose"||a2.dsS==="jump"||a2.dsS==="lunge"||a2.dsS==="legs"){a2._px=px9;a2._py=py9;}else{var dd9=Math.hypot(px9-a2._px,py9-a2._py),ms9=11*pt9;if(dd9>ms9&&dd9<4){a2._px+=(px9-a2._px)/dd9*ms9;a2._py+=(py9-a2._py)/dd9*ms9;}else{a2._px=px9;a2._py=py9;}}a2._pc=a2.pcI;px9=a2._px;py9=a2._py;}
    var ds9=par2.escRun?"flee":par2.dsS==="lunge"?"jump":par2.dsS,sq9=Math.hypot(a2.vx||0,a2.vy||0);if((ds9==="flee"||ds9==="escape"||ds9==="dodge")&&sq9<=.12&&Math.hypot((par2.vx||0),(par2.vy||0))<=.12)ds9="brace";var ft9=par2.fallT;if(kid&&DS!==null){if(a2.lag9===undefined){a2.lag9=R(.15,.7);a2.kst=[[0,1,2,4,0][(RND()*5)|0],(RND()*5)|0];}if(a2.pds!==ds9){a2.pds=ds9;a2.pdT=T+(ds9==="loose"||ds9==="jump"||ds9==="ledge"?0:a2.lag9);}
      if(T<a2.pdT&&a2.kds!==undefined)ds9=a2.kds;else{if(ds9==="fallen"&&a2.kds!=="fallen")a2.kfT=T;a2.kds=ds9;}if(ds9==="fallen")ft9=a2.kfT||ft9;}
    ppl.push({perf:false,cst:kid&&a2.kst?a2.kst[0]:par2.cst||0,rst:kid&&a2.kst?a2.kst[1]:par2.rst||0,dsS:ds9,hold:kid?[par2.x,par2.y,.7]:par2.hold,fallT:ft9,looseT:par2.looseT,src:a2,special:a2.special,dir:a2.dir||1,x:px9,y:py9,scale:a2.scale,type:a2.type,kid:kid||!!a2.kidSolo,dist:a2.dist,moving:gt9>.02,gait:gt9,lean:(a2.vx-a2.vy)/1.2,act:inAct&&gk?gk.kind:"",alpha:DS!==null?Math.max(a2.alpha,Math.min(1,(T-DS)*2)):a2.alpha*(a2.y>16&&a2.x<3.2?escFade(a2.y):a2.y<0?1-sm(1,4,-a2.y):1),seed:a2.seed,think:kid?null:a2.think,speaking:speaking&&!reduce&&DS===null,a:kid?.75:.8});
  }
  podUp=[false,false];for(i=0;i<adults.length;i++){var ad9=adults[i];if(ad9.pod!==undefined&&DS!==null){if(ad9.dsS==="calm")continue;podUp[ad9.pod]=true;}if(sitShown(ad9))continue;if(ad9.state!=="gone")add(ad9,false);}
  for(i=0;i<kids.length;i++)if(kids[i].parent.state!=="gone")add(kids[i],true);
  if(DS!==null)PETS.forEach(function(q){if(q.st!=="gone"&&q.st!=="leap"&&q.st!=="held")ppl.push({dog:true,pet:q,x:q.x,y:q.y,z:q.z,sit:!q.moving,dir:q.dir,sc:q.sc});});
  else if(roll.act===6){var da=reduce?1:actT*.8,dk9=actK;ppl.push({dog:true,x:4.3+.6*Math.cos(da),y:3.7+.45*Math.sin(da),z:reduce?0:dk9*Math.pow(Math.max(0,Math.sin(da*3)),6)*.28,sit:sbOff,dir:(-Math.sin(da)*.75-Math.cos(da)*.5)>=0?1:-1});}
  if(DS!==null&&HERO.up&&(HERO.mode==="stand"||HERO.mode==="run"))ppl.push({hero:true,src:HERO,x:HERO.x,y:HERO.y,type:"m",dsS:HERO.dsS,hold:HERO.hold,moving:HERO.mode==="run"||HERO.dsS==="flee",dist:HERO.dist,dir:HERO.dir,a:.95,seed:1,scale:1.04});
  if(pod)ppl.push({x:4.3,y:8.15,type:"m",dist:0,moving:false,a:.8,seed:3});else ppl.push({x:opx,y:opy,type:"m",dist:dd*8,moving:!reduce&&DS===null&&dd>.01&&dd<.99,lean:du<.5?1:-1,dir:du<.5?1:-1,a:.8,seed:3});
  if(!pod)ppl.push({x:3.7,y:2.6,type:rnd(sess.seed*.041+13)<.5?"f":"m",act:(sbOff&&actK<.04)||DS!==null?"":"green",dist:0,moving:false,a:.8,seed:2,perf:true});   // the performer: always on their mark, lit by the softbox
  ppl.push({eric:true,x:13.5,y:15.1,type:"m",red:true,a:1,seed:1});
  var spB=DS!==null&&PB.spk&&PB.spk.body?PB.spk.body.p:null;if(!(spB&&scr3([spB[0],spB[1],spB[2]+PB.spk.hh*1.3])[1]>H+40))ppl.push({spk:true,x:spB?spB[0]:SPK.x+SPK.fx/2,y:spB?spB[1]:SPK.y+SPK.fy/2});   /* the speaker: where its body is in the collapse, drawn whole until all of it has left the bottom of the picture */
  [["tvset","tvb",TVB.x+TVB.w/2,TVB.y+TVB.d/2],["couch","cch",COU.x+COU.w/2,COU.y+COU.d/2],["bkcase","bkc",BKC.x+BKC.w/2,BKC.y+BKC.d/2],["ctable","ctb",TBL.x+TBL.w/2,TBL.y+TBL.d/2]].forEach(function(q){var B=DS!==null&&PB[q[1]]&&PB[q[1]].body?PB[q[1]].body.p:null;if(B&&B[2]<-25)return;var o={x:B?B[0]:q[2],y:B?B[1]:q[3]};o[q[0]]=true;ppl.push(o);});   /* the TV corner: sorted in with the people like the speaker */
  var deskB=DS!==null&&PB.desk&&PB.desk.body?PB.desk.body.p:null;if(!(deskB&&deskB[2]<-25))ppl.push({desk:true,x:deskB?deskB[0]+.525:14.025,y:deskB?deskB[1]:14.05});
  /* the act's set props, each with its footprint (x0,y0,x1,y1), where its body is in the collapse */
  (function(){var A=roll.act,L=A===0?[["mic",4.15,2.85,.17,.17],["wdg",3.05,3.7,.3,.2]]:A===1?[["kit",3.78,3.33,.84,.38,"kk"]]:A===2?[["amp",4.85,2.35,.35,.2]]:A===7?[["ch1",2.75,2.9,.5,.52],["tbl",3.7,2.9,.34,.34],["ch2",4.65,2.9,.5,.52]]:[];
    L.forEach(function(q){var b=PB[q[5]||q[0]],bp=DS!==null&&b&&b.body?b.body.p:null;if(bp&&bp[2]<-25)return;ppl.push({prop:q[0],x:bp?bp[0]:q[1],y:bp?bp[1]:q[2],hx:q[3],hy:q[4]});});})();
  var phX=ph+phG[0],phY=phG[1];if(DS===null)ppl.push({pane:true,x:phX,y:phY+4.825});
  /* what is in front of what (Eric, 10 Dec 2026: people under the speaker, on the desk, passing each other the wrong way round). There is no depth
     buffer, so the order things are drawn in is the occlusion. Each thing standing on the floor has a footprint: a person a small square, the
     speaker, the desk, the TV corner and the playhead's glass pane their real ones. Two things that share some of the screen go far one first: if
     their footprints are apart along x the one with the smaller x, else along y the smaller y; if the footprints overlap, by depth (x+y) for two
     people, else along the axis they overlap least. A big thing sorted by its middle alone got this wrong near its ends. A topological sort,
     ties to the nearer-the-back, so the order holds even when the rules cannot all be met (then it falls back on depth) */
  function fpr(o){var hx=.18,hy=.18;if(o.spk){hx=SPK.fx/2;hy=SPK.fy/2;}else if(o.tvset){hx=.2;hy=1.18;}else if(o.couch){hx=COU.w/2;hy=COU.d/2;}else if(o.bkcase){hx=BKC.w/2;hy=BKC.d/2;}
    else if(o.ctable){hx=TBL.w/2;hy=TBL.d/2;}else if(o.desk){hx=1.825;hy=.55;}else if(o.pane){hx=.02;hy=2.325;}else if(o.prop){hx=o.hx;hy=o.hy;}else if(o.xmtree){hx=hy=2.45;}return [o.x-hx,o.y-hy,o.x+hx,o.y+hy];}
  if(XM&&XM.t0!==null)ppl.push({xmtree:1,x:XT.x,y:XT.y});
  function dsort(L){var n=L.length,Bx=L.map(fpr),K=L.map(function(o){return o.x+o.y;}),pt=L.map(function(o){return !(o.spk||o.tvset||o.couch||o.bkcase||o.ctable||o.desk||o.pane||o.prop||o.xmtree);}),ind=[],adj=[],i2,j2,out=[],dn2=[];
    for(i2=0;i2<n;i2++){ind.push(0);adj.push([]);dn2.push(false);}
    for(i2=0;i2<n;i2++)for(j2=i2+1;j2<n;j2++){var A=Bx[i2],B=Bx[j2],r=0;if(A[2]-A[1]<=B[0]-B[3]||B[2]-B[1]<=A[0]-A[3])continue;   /* not sharing any of the screen's width */
      if(A[2]<=B[0])r=-1;else if(B[2]<=A[0])r=1;else if(A[3]<=B[1])r=-1;else if(B[3]<=A[1])r=1;
      else if(pt[i2]&&pt[j2])r=K[i2]<K[j2]?-1:1;
      else{var ox2=Math.min(A[2],B[2])-Math.max(A[0],B[0]),oy2=Math.min(A[3],B[3])-Math.max(A[1],B[1]);r=ox2<oy2?(L[i2].x<L[j2].x?-1:1):(L[i2].y<L[j2].y?-1:1);}
      if(r<0){adj[i2].push(j2);ind[j2]++;}else{adj[j2].push(i2);ind[i2]++;}}
    for(var c2=0;c2<n;c2++){var bi=-1;for(i2=0;i2<n;i2++)if(!dn2[i2]&&ind[i2]===0&&(bi<0||K[i2]<K[bi]))bi=i2;
      if(bi<0)for(i2=0;i2<n;i2++)if(!dn2[i2]&&(bi<0||K[i2]<K[bi]))bi=i2;   /* a loop in the rules: the one furthest back goes first */
      dn2[bi]=true;out.push(L[bi]);for(j2=0;j2<adj[bi].length;j2++)ind[adj[bi][j2]]--;}
    return out;}
  ppl=dsort(ppl);
  function drawP(o){if(o.spk){drawSpeaker(t);G(8);zo=0;}else if(o.tvset){drawTV(t);G(8);zo=0;}else if(o.couch){drawCouch(t);G(8);zo=0;}else if(o.bkcase){drawBook();G(8);zo=0;}else if(o.ctable){drawTable(t);G(8);zo=0;}else if(o.desk){deskDraw();G(8);zo=0;}else if(o.pane){paneDraw();G(8);zo=0;}else if(o.xmtree){xmasDraw(t);G(8);zo=0;}else if(o.prop){unclip();pf=-1;if(DS!==null)PS(0);actProps(DS===null?actT:t,o.prop);unclip();G(8);zo=0;}else{zo=partyHop(o);person(o);zo=0;}}
  var cx=20,cy=13.1,pi=0;
  // anyone further back than the torus is drawn first, so the torus covers them
  if(DS!==null){G(8);
    if(scrLate){var sth=TOPS.scr.sg>0?TOPS.scr.ang:0,yl=.5+5.2*Math.sin(sth)+.2;for(i=0;i<ppl.length;i++){var pu=ppl[i],po=pu.src?(pu.src.parent||pu.src):null;if(sth>.3&&pu.x>9.3&&pu.x<17.7&&pu.y>.5&&pu.y<yl&&po&&!po.air&&po.pin&&po.hitBy===TOPS.scr){person(pu);pu.dn=true;}}scrDraw();}}
  G(8);zo=0;for(i=0;i<ppl.length;i++)if(ppl[i].y<0&&!ppl[i].dn)drawP(ppl[i]);g.globalAlpha=1;esc2(true,t);unclip();pf=-1;
  /* the playhead is a pane of frosted glass: whoever walks behind it is drawn first, then the pane over them, blurred and dimmed where it covers them */
  /* the playhead is a pane of frosted glass, drawn in depth order with the people: whoever is behind it is already drawn, and the pane goes over
     them blurred and dimmed where it covers them. (It used to draw everyone behind it first of all, out of order: someone just in front of
     the speaker ended up under it.) The blur only when someone is behind it */
  function paneDraw(){var i,bh=false,px0=phX,py0=phY;for(i=0;i<ppl.length;i++){var pq=ppl[i];if(pq.pane)break;if(!pq.prop&&!pq.xmtree&&!pq.spk&&!pq.desk&&!pq.tvset&&!pq.couch&&!pq.bkcase&&!pq.ctable&&!(pq.y<0)&&pq.x<px0-.05&&pq.x>px0-6&&pq.y>2.2+py0&&pq.y<7.45+py0)bh=true;}
    gx=phG[0];gy=phG[1];var pnl=[P(ph,2.5,0),P(ph,7.15,0),P(ph,7.15,PHH),P(ph,2.5,PHH)];gx=gy=0;g.save();path(pnl,true);g.clip();
    if(bh&&!lite&&g.filter!==undefined){var bm=Math.ceil(7*dpr)+2,bx0=1e9,by0=1e9,bx1=-1e9,by1=-1e9;for(i=0;i<4;i++){bx0=Math.min(bx0,pnl[i][0]);bx1=Math.max(bx1,pnl[i][0]);by0=Math.min(by0,pnl[i][1]);by1=Math.max(by1,pnl[i][1]);}
      /* only the pane's own patch of the picture (plus three blur widths) is blurred, not the whole screen */
      bx0=Math.max(0,Math.floor(bx0*dpr)-bm);by0=Math.max(0,Math.floor(by0*dpr)-bm);bx1=Math.min(cv.width,Math.ceil(bx1*dpr)+bm);by1=Math.min(cv.height,Math.ceil(by1*dpr)+bm);
      if(bx1>bx0&&by1>by0){g.setTransform(1,0,0,1,0,0);g.filter="blur("+(2.2*dpr).toFixed(1)+"px)";g.drawImage(cv,bx0,by0,bx1-bx0,by1-by0,bx0,by0,bx1-bx0,by1-by0);g.filter="none";g.setTransform(dpr,0,0,dpr,0,0);}}
    g.fillStyle="rgba(5,5,6,.42)";g.fillRect(0,0,W,H);fl(.07,true);g.fillRect(0,0,W,H);g.restore();st(1,true,1.6);path(pnl,true);g.stroke();}
  G(8);zo=0;for(i=0;i<ppl.length;i++)if(!(ppl[i].y<0)&&!ppl[i].dn&&ppl[i].x+ppl[i].y<37.7){drawP(ppl[i]);ppl[i].dn=true;}   /* everyone further back than the torus (at 23, 14.7), so it covers them */
  g.globalAlpha=1;escFront();unclip();pf=-1;comet(t,1);
  if(wLate[0]||wLate[1]){var wo=wLate[0]&&wLate[1]&&TOPS.w2.ang>TOPS.w1.ang?[1,0]:[0,1];if(wLate[wo[0]])wallDraw(wo[0]);if(wLate[wo[1]])wallDraw(wo[1]);}

  // 3D viewport
  G(6);gx=3;gy=1.6;
  st(.16);for(i=0;i<=6;i++)line(P(17+i,10.8,0),P(17+i,15.6,0));for(i=0;i<=4;i++)line(P(17,10.8+i*1.2,0),P(23,10.8+i*1.2,0));
  var u=reduce?1:clamp((t-spin.t0)/1.15,0,1),hop=u<1?Math.sin(u*Math.PI):0,rt=pose();hopOn=hop>.25;SBM=mesh;SBR=rt;var sbA=DS!==null&&SB3.on;if(sbA)rt=[rt[0]+SB3.rx,rt[1]+SB3.ry,rt[2]];
  var cz=2.3+hop*.7,Rr=1.2,c1x=Math.cos(rt[0]),s1x=Math.sin(rt[0]),c1y=Math.cos(rt[1]),s1y=Math.sin(rt[1]),c1z=Math.cos(rt[2]),s1z=Math.sin(rt[2]);
  if(sbA){gx=gy=0;cx=SB3.x;cy=SB3.y;cz=SB3.z;if(SB3.free){pfo=IDP;clipCorners(spanCorners(SB3.x,SB3.y,SB3.z-SB3.r,SB3.z+SB3.r,SB3.r*.8),SB3.x,SB3.y);pfo=IDP;}else pf=-1;}
  objScr=P(cx,cy,2.3);
  if(!sbA&&!(DS!==null&&T-DS>3)){var e0=P(cx,cy,0),sq=1-hop*.3,rf2=DS!==null?1-sm(1.6,3,T-DS):1;g.globalAlpha*=rf2;fl(.06);g.beginPath();g.ellipse(e0[0],e0[1],Rr*CX*s*sq,Rr*SY*s*sq,0,0,TAU);g.fill();st(.3);g.stroke();if(rf2>0)g.globalAlpha/=rf2;}
  var SM=sbA?SB3.M:null,tv=mesh.v.map(function(p){var x=p[0],y=p[1]*c1x-p[2]*s1x,z=p[1]*s1x+p[2]*c1x,x2=x*c1y+z*s1y,z2=-x*s1y+z*c1y,x3=x2*c1z-y*s1z,y3=x2*s1z+y*c1z;
    if(SM){var a0=p[0]-SB3.cen[0],a1=p[1]-SB3.cen[1],a2=p[2]-SB3.cen[2];x3=SM[0]*a0+SM[1]*a1+SM[2]*a2;y3=SM[3]*a0+SM[4]*a1+SM[5]*a2;z2=SM[6]*a0+SM[7]*a1+SM[8]*a2;}   /* once it has dropped, its attitude is its solver body's */
    var q9=P(cx+x3,cy+y3,cz+z2);q9[2]=x3+y3+z2;return q9;});
  // frosted glass: every face is a thin milky pane, drawn from the back forwards, so the far side shows through dimmed and blurred by the near side
  var fo=mesh.f.map(function(fc){var d9=0;for(var q=0;q<fc.length;q++)d9+=tv[fc[q]][2];return [d9/fc.length,fc];}).sort(function(a,b){return a[0]-b[0];}),fmn=fo[0][0],fmx=fo[fo.length-1][0]||1;
  for(i=0;i<fo.length;i++){var fc=fo[i][1],fn=(fo[i][0]-fmn)/((fmx-fmn)||1);g.beginPath();g.moveTo(tv[fc[0]][0],tv[fc[0]][1]);for(j=1;j<fc.length;j++)g.lineTo(tv[fc[j]][0],tv[fc[j]][1]);g.closePath();
    g.fillStyle="rgba(5,5,6,.5)";g.fill();g.fillStyle="rgba(236,240,255,"+(.035+.06*fn).toFixed(3)+")";g.fill();st((overObj?.75:.55)*(.45+.55*fn),false,1.1);g.stroke();}
  if(sbA){gx=3;gy=1.6;cx=20;cy=13.1;pfN();PS(8);}
  st(.3);line(P(17.4,15.2,0),P(22.6,15.2,0));
  for(i=0;i<5;i++){var kp=P(17.6+i*1.2,15.2,0),act=(spin.n%5)===i,kr=(act?.16+.08*(1-u):.1)*s;fl(act?1:.5,act);g.beginPath();g.moveTo(kp[0],kp[1]-kr);g.lineTo(kp[0]+kr,kp[1]);g.lineTo(kp[0],kp[1]+kr);g.lineTo(kp[0]-kr,kp[1]);g.closePath();g.fill();}

  // phone in the alcove (INSTAGRAM)
  G(7);gx=3.1;gy=1.3;
  var hi=hot==="insta";
  function F(u2,v2){return P(24.8+1.7*u2,7.2,.35+3.1*v2);}
  // where to stand: a square of light let into the floor, in the accent colour. It goes out with the power
  var ml=1-dark;if(ml>.02){var mq=[P(24.45,8.1,0),P(26.85,8.1,0),P(26.85,10.1,0),P(24.45,10.1,0)];
    var mqPaint=function(){g.strokeStyle="rgba("+RED+","+(.16*ml).toFixed(3)+")";g.lineWidth=5;path(mq,true);g.stroke();
    glow(.8*ml,true);g.strokeStyle="rgba("+RED+","+((hi?.95:.6)*ml).toFixed(3)+")";g.lineWidth=1.2;path(mq,true);g.stroke();g.fillStyle="rgba("+RED+","+((hi?.07:.035)*ml).toFixed(3)+")";g.fill();
    [[24.45,8.1,1,1],[26.85,8.1,-1,1],[26.85,10.1,-1,-1],[24.45,10.1,1,-1]].forEach(function(q){g.strokeStyle="rgba("+RED+","+ml.toFixed(3)+")";g.lineWidth=1.8;line(P(q[0],q[1],0),P(q[0]+q[2]*.35,q[1],0));line(P(q[0],q[1],0),P(q[0],q[1]+q[3]*.35,0));});glow(0);};
    /* standing still in the normal room (and not iridescent, whose colour drifts every frame): stamped, ten glows fewer per frame */
    if(DS===null&&!IRI&&ml===1){stamp("square",[RED,hi].join(),mq,mqPaint);g.strokeStyle="rgba("+RED+",1.000)";g.lineWidth=1.8;g.fillStyle="rgba("+RED+","+(hi?.07:.035).toFixed(3)+")";glow(0);var mq0=P(24.45,10.1,0),mq1=P(24.45,10.1-.35,0);g.beginPath();g.moveTo(mq0[0],mq0[1]);g.lineTo(mq1[0],mq1[1]);}
    else mqPaint();}
  if(DS!==null)tp=[28.75,8.5,-tA("ph"),0];
  st(.55,hi);box(24.5,6.85,0,2.3,.6,.35,.04);st(.45,hi);box(24.8,7,.35,1.7,.2,3.1);
  glow(.7+fz*.3,hi);st(.95,hi,1.5);path([F(0,0),F(1,0),F(1,1),F(0,1)],true);g.stroke();glow(0);
  fl(.06+fz*.6,hi);path([F(.08,.05),F(.92,.05),F(.92,.95),F(.08,.95)],true);g.fill();
  /* the Instagram logo, in world units on the face: a rounded square .88 across (corners .26 round), the lens .44 across, the flash dot top right */
  var Fw=function(dx,dz){return F(.5+dx/1.7,.5+dz/3.1);},lh=.44,lr=.26,lq;st(.85,hi);pts=[];
  [[1,1],[-1,1],[-1,-1],[1,-1]].forEach(function(c,k){for(lq=0;lq<=6;lq++){var la=(k+lq/6)*TAU/4;pts.push(Fw(c[0]*(lh-lr)+lr*Math.cos(la),c[1]*(lh-lr)+lr*Math.sin(la)));}});path(pts,true);g.stroke();
  pts=[];for(i=0;i<24;i++)pts.push(Fw(.22*Math.cos(i/24*TAU),.22*Math.sin(i/24*TAU)));path(pts,true);g.stroke();
  pts=[];for(i=0;i<10;i++)pts.push(Fw(.255+.045*Math.cos(i/10*TAU),.255+.045*Math.sin(i/10*TAU)));path(pts,true);fl(.85,hi);g.fill();
  var pc=F(.5,.5),pa=F(0,.5),pb=F(1,.5),pt2=F(.5,1);phoneHit=[pc[0],pc[1],Math.abs(pb[0]-pa[0])*.55,Math.abs(pt2[1]-pc[1])*1.05];
  var g0=g,gF=gf&&g.getTransform?gf:null,front=function(j){return rnd(j*7.7)<.5;};if(gF)gF.setTransform(g.getTransform());   /* gF: the layer in front of the Instagram button, where the browser can match its transform */
  for(var hbi=HB.length-1;hbi>=0;hbi--){if(T-HB[hbi].t>3.4)HB.splice(hbi,1);}HB.forEach(function(B){var hb=T-B.t,sd=B.sd,i;if(hb>=0&&hb<3.4&&!reduce)for(i=0;i<22;i++){g=gF&&front(i+sd)?gF:g0;if(g!==g0)gfUsed=true;var hu2=hb/2.3-rnd(i*3.7+sd)*.4;if(hu2<=0||hu2>=1)continue;var hq=P(25.65+(rnd(i*5.1+sd)-.5)*1.7*(.3+hu2)+Math.sin(hu2*6+i)*.2,7.2,3.4+hu2*(1.8+rnd(i*9.3+sd)*2.4));st(Math.sin(hu2*Math.PI)*.95,true,1.3);heart(hq[0],hq[1],(.09+hu2*.12+rnd(i)*.05)*s);g.stroke();}});
  g=g0;
  if(!reduce)for(i=0;i<4;i++){g=gF&&i%2?gF:g0;if(g!==g0)gfUsed=true;var hu=((t*.32+i*.25)%1),hp=P(25.65+Math.sin(hu*7+i*2)*.35,7.2,3.5+hu*2.4);st(Math.sin(hu*Math.PI)*.95,true,1.3);heart(hp[0],hp[1],(.1+hu*.1)*s);g.stroke();}
  g=g0;

  // everyone in front of the torus
  G(8);zo=0;for(i=0;i<ppl.length;i++)if(!(ppl[i].y<0)&&!ppl[i].dn)drawP(ppl[i]);
  drawPops();popSays();if(DS!==null){drawPins(false);gx=gy=0;drawFreeB();}
  if(DS!==null){unclip();pf=-1;heroDraw();pf=7;bOn(FB.d1);tp=[7.4,19,tA("d1")*TOPS.d1.sg,0];}
  /* front door (drawn last: it stands in front of the floor), at x 6.8 to 8: its top corner as far from the floor's edge on screen as the back door's (it stood at 6.4, touching it; Eric, 6 Dec 2026) */
  g.globalAlpha=reveal;st(.6);path([P(6.8,19,0),P(6.8,19,2.3),P(8,19,2.3),P(8,19,0)],false);g.stroke();fl(.9,true);path([P(7.1,19,2.45),P(7.7,19,2.45),P(7.7,19,2.7),P(7.1,19,2.7)],true);g.fill();

  g.globalAlpha=1;zo=0;
  var D=DS!==null;tp=null;unclip();pfo=null;if(D){pf=-1;debris(clamp(t-dsPrev,0,.05));}
  gx=1.5;gy=0;if(D)pf=1;hit.work=[U(0,0),U(1,0),U(1,1),U(0,1)];
  place("work",P(12,.5,5.2),P(12,.5,6.3),D?P(12,1.5,0):null,D?P(13,.5,0):null);
  gx=1.8;gy=2.1;if(D)pf=7;place("about",P(11.7,13,2.0),P(11.7,13,3.1),D?P(11.2,13.7,0):null,D?P(12.2,12.7,0):null);
  gx=3.1;gy=1.3;if(D)pf=4;place("insta",P(25.65,7.2,3.45),P(25.65,7.2,4.7),D?P(25.65,8.4,0):null,D?P(26.65,7.4,0):null);
  gx=gy=0;unclip();pf=-1;dsPrev=t;
  g.globalAlpha=1;
}
