"use strict";
/* destroy: the loose things of the room as rigid bodies in the solver (PH, destroy/phys.js).

   The nine floor slabs are plates: each step they are moved to wherever quake() has put the slab, so whatever stands on a slab is carried by it,
   slides when it leans past what friction will hold, and is left in the air when it drops away. Things fixed to the floor that have not come
   loose yet (walls, the screen, the phone and its plinth, stands) are fixed boxes on their slab, so loose things stop against them.
   Every loose prop (desk, monitor, keyboard, mouse, desk object, drawer, lamp, chair, the drum kit, mic, wedge, amp, armchairs, table) and every
   clip of the floor timeline is a box with its real size and weight. Nothing tips or slides on a timer any more: the shaking is a real ground
   acceleration, so tall narrow things go over, things on wheels roll away, heavy things stay, and a thing on the desk goes where the desk goes.
   Drawing is unchanged: each prop is still drawn in its resting place and P() carries it to where its body is (the M and o of its handle). */
/* full size of each prop in floor units: across x, across y, height */
var PBD={desk:[2.6,1.1,.9],mon:[1.5,.25,1.18],kbd:[.8,.26,.035],mouse:[.12,.2,.05],thing:[.25,.25,.35],drw:[.8,.8,.6],lamp:[.5,.5,.1],chair:[.6,.6,1],
  hh:[.24,.24,1.05],sn:[.44,.44,1],rt:[.4,.4,1.2],ft:[.5,.5,1.1],kk:[.5,.44,.8],cr:[.3,.3,1.5],mic:[.3,.3,1.4],wdg:[.6,.4,.34],amp:[.7,.4,.62],ch1:[1.1,1.2,1],ch2:[1.1,1.2,1],tbl:[.7,.7,.42],sbh:[.6,.6,.6],spk:[1.44,1.248,2.352],tvb:[.39,1.84,.6],tv:[.22,2.36,1.43],cch:[.98,2.4,.9],bkc:[.28,.8,1.3],ctb:[.45,.9,.42]};
var PLT=[],WELD=[],gAcc=[0,0,0],gPh=[0,0,0,0,0],FLOORMU=.7;
/* the things that topple: thickness and mass. Each is fixed to its slab until its moment comes (o.go, still decided by quake), then it is a box
   hinged along its bottom edge on the side it falls to: it comes down under gravity, lands on whatever is really there, and is stopped by what is
   heavy enough to stop it. The screen, walls and doors break free of the hinge when their slab goes. The playhead pane is light, not a body. */
var TPH={scr:[.3,160],ph:[.2,90],w1:[.2,60],w2:[.2,60],sb:[.4,9],cam:[.5,18],cam2:[.5,18],d1:[.1,30],d2:[.1,30]},TPB={};
function qmul(a,b){return [a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]];}
function rot9(R9,v){return [R9[0]*v[0]+R9[1]*v[1]+R9[2]*v[2],R9[3]*v[0]+R9[4]*v[1]+R9[5]*v[2],R9[6]*v[0]+R9[7]*v[1]+R9[8]*v[2]];}
function tpGo(k,o,dq){var T9=TPH[k],t=T9[0],d=o.d,z0=k==="ph"?.35:0,L=o.L-z0,w=(k==="sb"?.2:o.w)*(k==="w1"||k==="w2"?.9:.96),   /* z0: the phone stands on its plinth. A little narrower than drawn, so a wall is not jammed against the wall it meets at the corner */
    centre=!FB[k]&&k!=="ph",E=centre?[o.pv[0]+d[0]*t/2,o.pv[1]+d[1]*t/2]:o.pv,   /* E: the edge it turns on */
    c3=[E[0]-d[0]*t/2,E[1]-d[1]*t/2,z0+L/2],hx=[d[1],-d[0]],pc=pcAt(clamp(o.pv[0],.1,30),clamp(o.pv[1],.1,18.9)),pl=PLT[pc.i];if(!pl)return null;
  var ph=Math.atan2(hx[1],hx[0]),q0=[Math.cos(ph/2),0,0,Math.sin(ph/2)],qs=qAxAy(pc.ax,pc.ay),B=PH.box({p:mapPt(pc,c3[0],c3[1],c3[2]),q:qmul(qs,q0),h:[w,t/2,L/2],m:T9[1],mu:.5,e:.05}),
      r=Math.hypot(t/2,L/2),al=Math.atan(t/L),w0=1.3*Math.sqrt(2*GRAV*r*(1-Math.cos(al)))/r+.15,om=rot9(pl.R,[-d[1]*w0,d[0]*w0,0]),Ew=mapPt(pc,E[0],E[1],z0),rc=[B.p[0]-Ew[0],B.p[1]-Ew[1],B.p[2]-Ew[2]];
  B.w=om;B.v=[pl.v[0]+om[1]*rc[2]-om[2]*rc[1],pl.v[1]+om[2]*rc[0]-om[0]*rc[2],pl.v[2]+om[0]*rc[1]-om[1]*rc[0]];
  var b={k:k,o:o,body:B,pc:pc,c3:c3,R0:[hx[0],d[0],0,hx[1],d[1],0,0,0,1],m:T9[1],sT:-9,wPrev:0,j:[PH.joint(pl,B,mapPt(pc,E[0]+hx[0]*w,E[1]+hx[1]*w,z0)),PH.joint(pl,B,mapPt(pc,E[0]-hx[0]*w,E[1]-hx[1]*w,z0))]};B.user=b;TPB[k]=b;return b;}
function tpStep(td,dq){var k,b,B,o,i;
  for(k in TPH){o=TOPS[k];if(!o||!o.go||TPB[k]||!o.pv)continue;for(i=WELD.length-1;i>=0;i--)if(WELD[i].k===k){PH.remove(WELD[i].body);WELD.splice(i,1);}tpGo(k,o,dq);}
  for(k in TPB){b=TPB[k];B=b.body;if(b.gone)continue;if(b.j&&FB[k]&&(b.pc.st!==0||!PLT[b.pc.i])){PH.unjoint(b.j[0]);PH.unjoint(b.j[1]);b.j=null;PH.wake(B);}   /* its slab is going: the fixings tear out */
    if(b.j&&(k==="d1"||k==="d2"||k==="w1"||k==="w2"||k==="scr")&&b.o.th>.3){PH.unjoint(b.j[0]);PH.unjoint(b.j[1]);b.j=null;PH.wake(B);}   /* a door's frame, a green wall's or the screen's fixings give as soon as it tips: from then on it is a loose body that lands on the floor or, if most of it is past the edge, tips over it and falls (held by its hinge, a wall falling backwards used to lie jammed over the edge) */
    if(b.j&&!PLT[b.pc.i]){PH.remove(B);b.gone=true;continue;}}
  /* someone pinned under a wall, a door or the phone holds it up: they are a low fixed block on the floor for as long as they lie there */
  for(i=0;i<adults.length;i++){var a=adults[i],hb=a.hitBy,pin=a.state!=="gone"&&!a.air&&a.pin&&hb&&hb!==TOPS.scr&&hb.pv&&a.dsS==="fallen"&&inPoly(a.x,a.y)&&(a.x-hb.pv[0])*hb.d[0]+(a.y-hb.pv[1])*hb.d[1]>.6;   /* not right at its foot, where a block would be inside the thing itself */
    if(pin){var ps=pcAt(a.x,a.y);if(ps.i>8||!PLT[ps.i])pin=false;else{var pp=mapPt(ps,a.x,a.y,.17),pq=qAxAy(ps.ax,ps.ay);if(!a.pinB)a.pinB=PH.box({p:pp,q:pq,h:[.25,.25,.15],kin:true,mu:.6});PH.movePlate(a.pinB,pp,pq,dq);}}
    if(!pin&&a.pinB){PH.remove(a.pinB);a.pinB=null;}}}
function tpSync(){var k,b,B,o;for(k in TPB){b=TPB[k];if(b.gone)continue;B=b.body;o=b.o;var pl=PLT[b.pc.i],up=pl?[pl.R[2],pl.R[5],pl.R[8]]:[0,0,1],th=Math.acos(clamp(B.R[2]*up[0]+B.R[5]*up[1]+B.R[8]*up[2],-1,1)),wn=Math.hypot(B.w[0],B.w[1],B.w[2]);
    /* it has landed when what it was doing is suddenly stopped: that is the moment for the crash, the dust and the cracks (quake does those) */
    if(!b.landed&&th>.5&&b.wPrev>.4&&wn<b.wPrev*.55){b.landed=true;o.land=1;o.av=b.wPrev;o.max=0;}b.wPrev=wn;o.th=th;if(!b.landed)o.av=wn;
    var f=FB[k];if(f){var R9=B.R,R0=b.R0,M=[],r,c;for(r=0;r<3;r++)for(c=0;c<3;c++)M[r*3+c]=R9[r*3]*R0[c*3]+R9[r*3+1]*R0[c*3+1]+R9[r*3+2]*R0[c*3+2];   /* body attitude times the inverse of its resting attitude */
      f.body=B;f.M=M;f.o=B.p;f.c=[b.c3[0],b.c3[1]];f.cz=b.c3[2];f.free=true;f.z=B.p[2]+B.rad<-.3?B.p[2]:0;}
    if(B.p[2]<-60){PH.remove(B);b.gone=true;if(f)f.z=-99;}}}
function qAxAy(ax,ay){var cx=Math.cos(ax/2),sx=Math.sin(ax/2),cy=Math.cos(ay/2),sy=Math.sin(ay/2);return [cy*cx,cy*sx,sy*cx,-sy*sx];}   /* a slab's attitude (about x, then about y) as the solver wants it */
function unmapPt(pc,w){var X=w[0]-pc.c[0]-pc.ox,Y=w[1]-pc.c[1]-pc.oy,Z=w[2]-pc.z-pc.cz,cb=Math.cos(pc.ay),sb=Math.sin(pc.ay),ca=Math.cos(pc.ax),sa=Math.sin(pc.ax),X1=X*cb-Z*sb,Z2=X*sb+Z*cb;return [pc.c[0]+X1,pc.c[1]+Y*ca+Z2*sa,pc.cz-Y*sa+Z2*ca];}   /* mapPt backwards */
function pbMake(k,x,y,z0,h,m,mu,v){var d=PBD[k]||[.5,.5,h],hh=(k==="thing"?h:d[2])/2,want=clamp(mu/8+.15,.12,.8),
    hs=inPoly(x,y)?pcAt(x,y):null,at=hs&&hs.i<9?mapPt(hs,x,y,z0+hh):[x,y,z0+hh],   /* placed on the slab as it is now (something that breaks off mid-collapse lands on a floor that has already moved) */
    B=PH.box({p:at,q:hs&&hs.i<9?qAxAy(hs.ax,hs.ay):[1,0,0,0],h:[d[0]/2,d[1]/2,hh],m:m,mu:want*want/FLOORMU,e:.12,v:v||[0,0,0]}),
    b={x:x,y:y,z0:z0,h:hh*2,hh:hh,m:m,c:[x,y],cz:z0,ax:0,ay:0,ox:0,oy:0,z:0,M:B.R,o:[x,y,z0],sx:0,sy:0,dz:0,th:0,av:0,t0:99,dx:1,dy:0,rr:Math.hypot(d[0],d[1])*.36,home:pcAt(x,y).i,free:false,gone:false,body:B,sT:-9};
  B.user=b;PB[k]=b;if(k==="sbh"){B.grp=1;if(TPB.sb)TPB.sb.body.grp=1;}return b;}
function pbInit(){PB={};PH.clear();PLT=[];WELD=[];TPB={};clipB=null;var a=roll.act,i,q;for(i=0;i<5;i++)gPh[i]=R(0,TAU);
  for(i=0;i<9;i++){var pc=PCS[i];PLT[i]=PH.plate({p:mapPt(pc,pc.c[0],pc.c[1],0),q:qAxAy(pc.ax,pc.ay),poly:pc.j.map(function(j){return [j[0]-pc.c[0],j[1]-pc.c[1]];}),mu:FLOORMU,thick:.6});PLT[i].c0=[pc.c[0],pc.c[1]];}   /* c0: one fixed point of the slab; its turning centre (pc.c) moves when it starts to hinge */
  function mk(k,x,y,z0,h,m,stab,mu){pbMake(k,x,y,z0,h,m,mu);}
  mk("desk",13.5,14.05,0,.9,45,2.6,7);mk("mon",13.5,13.74,.9,1.2,5,.32,3.2);mk("kbd",13.5,14.33,.9,.05,.8,3,2.2);mk("mouse",14.15,14.32,.9,.04,.1,3,1.4);
  (function(){var d=roll.desk,q=[[.22,.35,.75,2.2,1],[.5,1.2,.7,3,0],null,[.34,.5,.55,3,0],[.6,.9,.32,1.6,1],[.45,.8,.4,2.5,0]][d];if(!q)return;   // cup, plant, (the cat is its own creature), horse, lava lamp, trophy: height, weight, steadiness, grip, does it roll
    mk("thing",14.52,14.15,.9,q[0],q[1],q[2],q[3]);PB.thing.rolls=q[4];PB.thing.cup=d===0;})();mk("drw",15.45,14.05,0,.6,18,1.5,5.5);mk("lamp",15.45,14.05,.6,.1,.7,3,1.8);mk("chair",13.5,15.15,0,1,8,.95,.7);mk("spk",6.78+.72,.6+.624,0,2.352,31,1.2,6);PB.spk.pin=true;PB.spk.pinS=PB.spk.home;PB.spk.wA=0;PB.spk.wp=R(0,TAU);PB.spk.body.kin=true;   /* the big speaker on the back edge, between the green screen and the Work screen */
  mk("tvb",.545,10.685,0,.6,25,2,6);mk("tv",.53,10.685,.6,1.43,55,.6,3);mk("cch",3.09,10.685,0,.9,60,2.4,7);mk("bkc",.44,9,0,1.3,30,.9,5);mk("ctb",1.425,10.685,0,.42,12,1.6,5);   /* the TV corner by the left edge: the KALLAX bench, the TV on it, the couch */
  if(a===1){mk("hh",2.95,3.05,0,1.05,3,.3,3);mk("sn",3.3,3.3,0,1,4,.55,3);mk("rt",3.78,3.25,0,1.2,5,.7,3.5);mk("ft",4.3,3.25,0,1.1,7,.8,3.5);mk("kk",3.78,3.72,0,.8,11,1.2,2.2);mk("cr",4.62,2.75,0,1.5,3,.24,3);}
  else if(a===0){mk("mic",4.15,2.85,0,1.4,2.5,.3,3);mk("wdg",3.05,3.7,0,.34,7,2,4.5);}
  else if(a===2){mk("amp",4.85,2.35,0,.62,12,1.3,4.5);}
  else if(a===7){mk("ch1",2.75,2.9,0,1.5,70,1.25,6);mk("tbl",3.7,2.9,0,.42,6,.75,3);mk("ch2",4.65,2.9,0,1.5,70,1.25,6);}
  /* hulls that belong to a loose prop are marked, so people are stopped by the prop where it now is, not where it was */
  for(var k in PB){var b=PB[k];COL.forEach(function(q){if(!q[5]&&b.x>q[0]-.3&&b.x<q[2]+.3&&b.y>q[1]-.3&&b.y<q[3]+.3)q.pb=true;});}
  /* what is still fixed to the floor: a fixed box on its slab until it comes loose (its own toppling is still done by quake) */
  for(i=0;i<COL.length;i++){q=COL[i];if(q.pb||q[5]==="perf"||q[4]===1.65||(q[2]-q[0]>10&&q[4]<.5))continue;var cx=(q[0]+q[2])/2,cy=(q[1]+q[3])/2;if(!inPoly(cx,cy))continue;var hs=pcAt(cx,cy);if(hs.i>8)continue;
    WELD.push({k:q[5]||null,pc:hs,c:[cx,cy,q[4]/2],body:PH.box({p:[cx,cy,q[4]/2],h:[Math.max(.06,(q[2]-q[0])/2),Math.max(.06,(q[3]-q[1])/2),q[4]/2],kin:true,mu:.6})});}
  /* the clips of the floor timeline */
  clipB=clips.map(function(c){var thin=c.tr>=2,hh=thin?.03:.1,cx=c.x+.5+c.len/2,cy=c.y+.9+.55,B=PH.box({p:[cx,cy,hh],h:[c.len/2,.55,hh],m:c.len*(thin?4:12),mu:.36,e:.1}),
      b={ox:0,oy:0,hz:0,free:true,pin:false,m:c.len,hh:hh,body:B,sT:-9,clip:true,pc:{c:[cx,cy],cz:0,ax:0,ay:0,ox:0,oy:0,z:0,M:B.R,o:[cx,cy,0],free:true}};B.user=b;return b;});
}
function pbAdd(k,x,y,z0,h,m,mu,vx,vy){pbMake(k,x,y,z0,h,m,mu,[vx,vy,0]);}
var gA=0,gDq=0;
/* the ground acceleration of this step, given to one body (a sleeping one is woken only if the shaking is strong enough to move it) */
function shake(B){var A=gA,dq=gDq;if(B.kin)return;if(B.sleep){var hz=B.h?B.h[2]:B.r,hw=B.h?Math.min(B.h[0],B.h[1]):B.r;if(A>.45*Math.sqrt(B.mu*FLOORMU)*GRAV||A>GRAV*hw/hz*.8)PH.wake(B);else return;}B.v[0]-=gAcc[0]*dq;B.v[1]-=gAcc[1]*dq;B.v[2]-=gAcc[2]*dq;}
/* is there something too heavy to shove aside standing at this spot? (the desk, an armchair) */
function heavyAt(x,y){if(SB3.body&&!SB3.gone&&SB3.z<SB3.r+1&&SB3.z>-.5&&Math.hypot(x-SB3.x,y-SB3.y)<SB3.r*.85)return true;for(var k in PB){var b=PB[k],B=b.body;if(b.gone||b.m<30||B.p[2]-b.hh>1||B.p[2]+b.hh<-.2)continue;var dx=x-B.p[0],dy=y-B.p[1],R9=B.R,lx=R9[0]*dx+R9[3]*dy,ly=R9[1]*dx+R9[4]*dy;if(Math.abs(lx)<B.h[0]+.18&&Math.abs(ly)<B.h[1]+.18)return true;}return false;}
function pbSync(b,B,cl){var R9=B.R,hh=b.hh,ext=Math.abs(R9[6])*B.h[0]+Math.abs(R9[7])*B.h[1]+Math.abs(R9[8])*B.h[2],h=cl?b.pc:b;if(cl)h.body=B;
  h.M=R9;h.o=[B.p[0]-R9[2]*hh,B.p[1]-R9[5]*hh,B.p[2]-R9[8]*hh];h.z=B.p[2]+ext<-.3?B.p[2]:0;h.free=true;if(cl)return;
  b.sx=B.p[0]-b.x;b.sy=B.p[1]-b.y;b.dz=B.p[2]-ext-b.z0;b.th=Math.acos(clamp(R9[8],-1,1));if(inPoly(B.p[0],B.p[1]))b.home=pcAt(B.p[0],B.p[1]).i;}
/* the speaker (Eric, 3 Dec 2026: "it should just not move a whole lot"): fixed to its piece of floor, it only wobbles a little on its base with
   the shaking (a few degrees at most, eased in and out), and rides the floor wherever it goes. The moment that piece starts to give way
   (tilting on a hinge, or dropping) it is let go and falls as an ordinary solid body, with the floor's own motion. */
function spkPin(td,dq){var b=PB.spk;if(!b||b.gone||!b.pin)return;var B=b.body,S=PCS[b.pinS];
  if(!S||S.st!==0||S.z<-.04){b.pin=false;B.kin=false;PH.wake(B);return;}
  b.wA+=(clamp(gA/GRAV,0,1)*.055-b.wA)*Math.min(1,dq*2.5);var wx=b.wA*(.6*Math.sin(td*6.1+b.wp)+.4*Math.sin(td*9.7+b.wp*2)),wy=b.wA*(.6*Math.sin(td*5.3+b.wp*3)+.4*Math.sin(td*8.9+b.wp*.5));
  var ax=S.ax+wx,ay=S.ay+wy,up=[Math.cos(ax)*Math.sin(ay),-Math.sin(ax),Math.cos(ax)*Math.cos(ay)],bs=mapPt(S,b.x,b.y,0);
  PH.movePlate(B,[bs[0]+up[0]*b.hh,bs[1]+up[1]*b.hh,bs[2]+up[2]*b.hh],qAxAy(ax,ay),dq);}
function pbStep(td,dq){var i,k,b,B,pc;if(!PLT.length||!(dq>0))return;spkPin(td,dq);
  for(i=0;i<9;i++){pc=PCS[i];if(pc.shP){   /* its pieces live on by themselves, each moved with its own falling body and removed only when it has gone */
      pc.sh.forEach(function(S,n){var Pn=pc.shP[n];if(!Pn)return;if(S.L.z<-60){PH.remove(Pn);pc.shP[n]=null;return;}PH.movePlate(Pn,mapPt(S.L,S.c[0],S.c[1],0),qAxAy(S.L.ax,S.L.ay),dq);});continue;}
    if(!PLT[i])continue;if(pc.z<-60&&!pc.shG){PH.remove(PLT[i]);PLT[i]=null;continue;}   /* (used to stop here for a broken slab too, leaving its pieces' plates frozen in mid-air, invisible, with whatever rested on them) */
    if(pc.shG){   /* it has come apart: each piece is its own plate from now on, and anything still hinged to it comes free */
      if(!pc.shP){PH.remove(PLT[i]);pc.shP=pc.sh.map(function(S){return PH.plate({p:mapPt(S.L,S.c[0],S.c[1],0),q:qAxAy(S.L.ax,S.L.ay),poly:S.pts.map(function(v){return [v[0]-S.c[0],v[1]-S.c[1]];}),mu:FLOORMU,thick:.6});});
        for(k in TPB){var tb9=TPB[k];if(tb9.j&&tb9.pc===pc){PH.unjoint(tb9.j[0]);PH.unjoint(tb9.j[1]);tb9.j=null;PH.wake(tb9.body);}}}
      continue;}
    PH.movePlate(PLT[i],mapPt(pc,PLT[i].c0[0],PLT[i].c0[1],0),qAxAy(pc.ax,pc.ay),dq);}
  for(i=WELD.length-1;i>=0;i--){var w=WELD[i];pc=w.pc;if(pc.st===2||(w.k&&TOPS[w.k]&&TOPS[w.k].ang>.1)){PH.remove(w.body);WELD.splice(i,1);continue;}PH.movePlate(w.body,mapPt(pc,w.c[0],w.c[1],w.c[2]),qAxAy(pc.ax,pc.ay),dq);}
  /* the ground shaking under everything: a real sideways (and slightly up-and-down) acceleration, as strong as the tremor is at this moment */
  var A=shkAmp*3,t=T;gAcc[0]=A*(Math.sin(t*10.7+gPh[0])+.6*Math.sin(t*24.5+gPh[1]))/1.6;gAcc[1]=A*(Math.sin(t*9.1+gPh[2])+.6*Math.sin(t*27.3+gPh[3]))/1.6;gAcc[2]=A*.3*Math.sin(t*31+gPh[4]);
  gA=A;gDq=dq;
  for(k in PB){b=PB[k];if(b.gone)continue;B=b.body;shake(B);
    if(b.t0<90&&!b.kn){b.kn=1;PH.wake(B);var kv=Math.max(1,b.av)*b.h*.5;B.v[0]+=b.dx*kv;B.v[1]+=b.dy*kv;B.w[0]+=-b.dy*Math.max(1,b.av);B.w[1]+=b.dx*Math.max(1,b.av);}}   /* knocked by something falling on it (set by quake) */
  if(clipB)for(i=0;i<clipB.length;i++)if(!clipB[i].gone&&!clipB[i].pin)shake(clipB[i].body);
  /* people against things: someone moving into a light thing sends it skidding; heavy things are walked round (heavyAt) */
  var ppl=adults.concat([HERO]);
  for(i=0;i<ppl.length;i++){var p=ppl[i];if(p.state==="gone"||p.air||p.dsS==="loose"||p.dsS==="calm"||p.dsS==="jump"||p.dsS==="ledge"||p.dsS==="legs"||(p===HERO&&(p.mode==="leap"||p.mode==="hang"||p.mode==="fall"||p.mode==="gone"||p.mode==="sit")))continue;
    for(k in PB){b=PB[k];B=b.body;if(b.gone||b.m>=30||B.p[2]-b.hh>1.2||B.p[2]+b.hh<-.3)continue;var dx=B.p[0]-p.x,dy=B.p[1]-p.y,d=Math.hypot(dx,dy),rr=b.rr+.22;if(d>=rr||d<.001)continue;
      var vp=Math.max(0,((p.vx||0)-B.v[0])*dx/d+((p.vy||0)-B.v[1])*dy/d),dv=Math.min(4,(1.2*vp+Math.min(1.2,(rr-d)*6))*70/(70+b.m));PH.wake(B);B.v[0]+=dx/d*dv;B.v[1]+=dy/d*dv;}}
  tpStep(td,dq);for(k in TPB)if(!TPB[k].gone)shake(TPB[k].body);
  PH.step(dq);tpSync();
  /* twisting friction: a thing resting flat on the floor hardly turns about the upright, as real surfaces grip; the solver has no such friction
     of its own, so a heavy box with one corner on a moving slab span round like a turntable (the big speaker) */
  var onFl=new Set();PH.W.contacts.forEach(function(c){if(c.A.t==="plate")onFl.add(c.B);else if(c.B.t==="plate")onFl.add(c.A);});
  for(k in PB){b=PB[k];if(b.gone||!onFl.has(b.body))continue;b.body.w[2]*=Math.max(0,1-40*dq);}
  /* what it sounds and looks like: a thump and a little dust where something heavy comes down hard */
  var C=PH.W.contacts;for(i=0;i<C.length;i++){var c=C[i];if(!(c.vn0<-1.3))continue;var u=c.A.user||c.B.user;if(!u||u.o||T-u.sT<.3)continue;u.sT=T;var mm=u.clip?u.m*10:u.m,hard=-c.vn0;   /* u.o: a toppling thing; quake makes its crash */
    if(mm>.5)dsNow("crushE",clamp(mm*hard*.006,.04,.22),c.pt[0],c.pt[1],R(1.15,1.7));if(hard>1.5)fxBurst(c.pt[0],c.pt[1],c.pt[2],.5*mm*hard*hard,{mat:u.clip?"light":u.m>20?"wood":"light",chips:u.m>20?.6:.25,up:.3});}   /* dust (and the odd splinter) in proportion to the blow */
  for(k in PB){b=PB[k];if(b.gone)continue;B=b.body;pbSync(b,B,false);
    if(b.cup&&!b.spill&&b.th>1){b.spill={x:B.p[0],y:B.p[1],z:B.p[2]-b.hh,t:T,a:Math.atan2(B.R[5],B.R[2]),on:B.p[2]>.6};}   /* a cup on its side empties itself */
    if(B.p[2]<-60){PH.remove(B);b.gone=true;b.z=-99;}}
  if(clipB)for(i=0;i<clipB.length;i++){b=clipB[i];if(b.gone)continue;pbSync(b,b.body,true);if(b.body.p[2]<-60){PH.remove(b.body);b.gone=true;b.pc.z=-99;}}
}
/* the clips are in pbStep with everything else; what is left here is the big screen coming down across the timeline:
   the clips it lands on are held under it (fixed to the slab until that falls), and the ones just past its edge are thrown out and hop */
function clipsPhys(t){if(!clipB)return;var S=PCS[2],scr=TOPS.scr,down=scr&&scr.ang>1.15&&scr.sg>0,i,b,B;
  for(i=0;i<clipB.length;i++){b=clipB[i];B=b.body;if(b.gone)continue;
    if(b.pin){if(S.st===2){b.pin=false;B.kin=false;PH.wake(B);}else PH.movePlate(B,mapPt(S,b.lp[0],b.lp[1],b.lp[2]),qAxAy(S.ax,S.ay),SIMH);continue;}
    if(!down)continue;var lp=unmapPt(S,B.p),under=lp[1]-.55<5.2&&lp[0]-B.h[0]<17.5&&lp[0]+B.h[0]>9.5&&Math.abs(lp[2]-b.hh)<.3&&S.st!==2;
    if(under){b.pin=true;b.lp=[lp[0],lp[1],b.hh];B.kin=true;B.v=[0,0,0];B.w=[0,0,0];}
    else if(!clipB.hit&&lp[1]<7.4&&lp[0]-B.h[0]<17.5&&lp[0]+B.h[0]>9.5&&Math.abs(lp[2]-b.hh)<.3){var near=clamp(1-(lp[1]-5.75)/1.6,0,1);PH.wake(B);B.v[1]+=(1+2.2*near)*R(.8,1.2);B.v[0]+=R(-.5,.5);B.v[2]+=(1.2+1.8*near)*R(.8,1.15);B.w[0]+=R(-1.5,1.5)*near;}}
  if(down)clipB.hit=clipB.hit||T;}
/* the 3D shape. It hangs in the air under its own power; when the lights go it is a body like any other, with the attitude it had at that moment.
   A sphere is a sphere; every other shape is a box the size of its own mesh, so a cube lands on a face and the ring falls flat. */
function shapePhys(td,dq){var b=SB3,B=b.body,i;if(td<3.3||b.gone)return;
  if(!b.on){b.on=true;var mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9],v=mesh.v,k;for(i=0;i<v.length;i++)for(k=0;k<3;k++){if(v[i][k]<mn[k])mn[k]=v[i][k];if(v[i][k]>mx[k])mx[k]=v[i][k];}
    var h=[(mx[0]-mn[0])/2,(mx[1]-mn[1])/2,(mx[2]-mn[2])/2],rt=pose(),q=qmul([Math.cos(rt[2]/2),0,0,Math.sin(rt[2]/2)],qmul([Math.cos(rt[1]/2),0,Math.sin(rt[1]/2),0],[Math.cos(rt[0]/2),Math.sin(rt[0]/2),0,0])),
        hs=pcAt(b.x,b.y),at=mapPt(hs,b.x,b.y,b.z),round=Math.max(h[0],h[1],h[2])-Math.min(h[0],h[1],h[2])<.08&&v.length>60,o={p:at,q:q,m:80,mu:.45,e:.3,v:[R(-.3,.3),R(-.3,.3),0],w:[R(-.4,.4),R(-.4,.4),0]};
    b.cen=[(mx[0]+mn[0])/2,(mx[1]+mn[1])/2,(mx[2]+mn[2])/2];if(round){o.r=(h[0]+h[1]+h[2])/3;B=PH.sphere(o);}else{o.h=h;var stp=Math.max(1,Math.ceil(v.length/72)),cen=[(mx[0]+mn[0])/2,(mx[1]+mn[1])/2,(mx[2]+mn[2])/2];o.pts=[];for(i=0;i<v.length;i+=stp)o.pts.push([v[i][0]-cen[0],v[i][1]-cen[1],v[i][2]-cen[2]]);B=PH.box(o);}   /* up to 72 of its own mesh points meet the floor */b.body=B;b.r=Math.max(h[0],h[1],h[2]);B.user={m:80,sT:-9,o:1};}
  shake(B);b.x=B.p[0];b.y=B.p[1];b.z=B.p[2];b.M=B.R;b.free=true;
  if(!b.hit){var C=PH.W.contacts;for(i=0;i<C.length;i++)if((C[i].A===B||C[i].B===B)&&C[i].vn0<-.8){b.hit=true;dsNow("crushB",.3,b.x,b.y,.8);if(inPoly(b.x,b.y)&&pcAt(b.x,b.y).st===0)impactCracks(b.x,b.y,5,1.3);break;}}
  if(B.p[2]<-60){PH.remove(B);b.gone=true;}}
