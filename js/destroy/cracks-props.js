"use strict";
/* destroy: cracks, loose props (PB), below-floor occlusion, free bodies (FB) */
/* the big screen and the two green walls are bodies of their own, not part of the floor. Standing, each is carried by the slab it is fixed to.
   Once it is down it lies on whichever slab its middle rests on, so it stays put when the slab it used to stand on goes,
   and when what is under its middle goes it tips into the hole and falls on its own, turning its own way. */
/* cracks. Every collapse fractures differently. A crack starts at a torn edge, or at a point of stress out on the slab, and wanders:
   short uneven steps, the odd sharp kink, forks that fork again and thin as they go. Each has its own moment to start and its own speed,
   so the floor crazes a little at a time, fine lines first and the long ones racing across near the end. */
function crackLine(pc,x,y,an,len,w,d,depth,out){var ln=[[x,y]],tr=0,stp,g0=Math.max(.02,(1-d)*R(.03,.16));ln.w=w;ln.d=d;ln.g=g0;ln.al=R(.5,1);
  while(tr<len&&ln.length<40){stp=R(.2,.8);an+=RND()<.42?(RND()<.5?1:-1)*R(.35,1.1):R(-.05,.05);x+=Math.cos(an)*stp;y+=Math.sin(an)*stp;if(!inP(pc.p,x,y))break;ln.push([x,y]);tr+=stp;
    if(depth<3&&RND()<(depth?.16:.3))crackLine(pc,x,y,an+(RND()<.5?1:-1)*R(.6,1.35),len*R(.2,.6),w*.64,Math.min(.97,d+g0*tr/len),depth+1,out);}
  if(ln.length>1)out.push(ln);}
function impactCracks(x,y,n,len){if(DS===null||!inPoly(x,y))return;var pc=pcAt(x,y),td=T-DS,out=[],i,a0=R(0,TAU);if(pc.i>=9||pc.st!==0||!pc.h||pc.h.length>90)return;
  for(i=0;i<n;i++)crackLine(pc,x,y,a0+i*TAU/n+R(-.4,.4),len*R(.4,1.2),R(.7,1.3),0,1,out);out.forEach(function(l){l.abs=td+l.d*.3+R(0,.06);l.dur=R(.06,.2);l.al=R(.6,1);pc.h.push(l);});}
function mkCracks(){for(var pi=0;pi<9;pi++){var pc=PCS[pi],out=[],n=6+((RND()*7)|0),m,k,J=pc.j,torn=[];for(k=0;k<J.length;k++)if(J[k][3])torn.push(k);
    for(m=0;m<n&&torn.length;m++){k=torn[(RND()*torn.length)|0];var a=J[k],b=J[(k+1)%J.length],u=RND(),x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u;
      crackLine(pc,x,y,Math.atan2(pc.c[1]-y,pc.c[0]-x)+R(-1.15,1.15),.5+Math.pow(RND(),2.2)*6.5,R(.75,1.5),Math.pow(RND(),.7)*.78,0,out);}
    for(m=0,n=1+((RND()*3)|0);m<n;m++){var sx=pc.c[0]+R(-2.5,2.5),sy=pc.c[1]+R(-2.5,2.5),a0=R(0,TAU),rays=3+((RND()*3)|0),d0=R(.3,.8);if(!inP(pc.p,sx,sy))continue;   // a star where the slab is under strain
      for(k=0;k<rays;k++)crackLine(pc,sx,sy,a0+k*TAU/rays+R(-.5,.5),R(.35,1.9),R(.6,1.1),d0+R(0,.08),1,out);}
    pc.h=out;
    // when each stretch of this slab's broken edge opens: spreading out from one point, and always before the slab on the other side of it goes
    var O=torn.length?J[torn[(RND()*torn.length)|0]]:J[0],far=0,ds=[];pc.rv=[];
    for(k=0;k<J.length;k++){var a3=J[k],b3=J[(k+1)%J.length],mx3=(a3[0]+b3[0])/2,my3=(a3[1]+b3[1])/2,el3=Math.hypot(b3[0]-a3[0],b3[1]-a3[1])||1,nx3=(b3[1]-a3[1])/el3*.35,ny3=-(b3[0]-a3[0])/el3*.35,ox3=mx3+nx3,oy3=my3+ny3;
      if(inP(pc.p,ox3,oy3)){ox3=mx3-nx3;oy3=my3-ny3;}var N3=inPoly(ox3,oy3)?pcAt(ox3,oy3):null,lim=Math.min(pc.tb,N3&&N3.i<9&&N3!==pc?N3.tb:99);ds.push([Math.hypot(mx3-O[0],my3-O[1]),lim]);far=Math.max(far,ds[k][0]);}
    for(k=0;k<J.length;k++){var t9=Math.max(1.9,ds[k][1]-1.1);pc.rv.push(1.7+(t9-1.7)*Math.pow(ds[k][0]/(far||1),.8)*R(.82,1));}}
  // where an escalator sags it drags the lip of the floor down with it: the floor breaks around the landing the moment it drops
  [[0,1.3,2.3,16,-1],[1,20.6,21.6,0,1]].forEach(function(q){var sg=ESEG[q[0]][0].sag,y0=q[3]+q[4]*.03,pc=pcAt((q[1]+q[2])/2,q[3]+q[4]*.6),out=[],k,m;
    for(m=0;m<2;m++){var cx=m?q[2]:q[1],nr=3+((RND()*3)|0);for(k=0;k<nr;k++)crackLine(pc,cx+R(-.08,.08),y0,q[4]*Math.PI/2+(m?-1:1)*R(-.25,1.25),R(.5,2.6),R(.8,1.6),0,1,out);}
    for(m=0;m<2;m++){var arc=[],r0=R(.75,1.5),mx=(q[1]+q[2])/2,na=9+((RND()*5)|0);for(k=0;k<=na;k++){var th=Math.PI*k/na,rr=r0*R(.86,1.14),ax=mx-Math.cos(th)*rr*1.05,ay=q[3]+q[4]*(.04+Math.sin(th)*rr);if(inP(pc.p,ax,ay))arc.push([ax,ay]);}   // a ragged arc round the landing
      arc.w=R(.8,1.4);arc.d=0;arc.g=1;arc.al=R(.6,1);if(arc.length>2)out.push(arc);}
    out.forEach(function(l){l.abs=sg+l.d*.5+R(0,.12);l.dur=R(.18,.6);pc.h.push(l);});});}
/* loose things. The monitor, the keyboard, the lamp, each drum, each chair: none of it is fixed down. Each has a weight, a height and a footprint.
   Tall light things rock and go over early, in whatever direction the shaking takes them; flat things skate about; things on the desk slide to its edge
   and drop to the floor; things on wheels roll. Everything slides downhill when its slab leans, moves on to the next slab if there is one,
   and when the floor under it goes it falls on its own, light things tumbling faster than heavy ones. */
var PB={};
function pbOn(k){if(DS!==null&&PB[k])bOn(PB[k]);}
/* pbInit, pbAdd and pbStep now live in destroy/bodies.js: every loose thing is a rigid body in the solver. */
/* what is in front of what. Anything that has fallen below the level of the floor can only be seen through the holes and past the edges:
   whatever floor is still up hides it. So a thing that is on its way down is drawn clipped to everywhere the standing floor is not. */
var clipOn=false;
function unclip(){if(clipOn){g.restore();clipOn=false;}}
/* holeClip(hull): the same, but whatever lies inside hull (the outline on screen of the part of a thing still above the floor) is never hidden.
   The clip is one path under the nonzero rule: the screen (+1), each piece of standing floor traced the other way round (-1, so it cuts a hole)
   and the hull traced like the screen (+1, so it shows through the holes as well as outside them). Without this, a thing half through a hole
   was either drawn whole, its lower part showing through the floor, or hidden whole, vanishing while half of it was still in sight. */
function stands(pc){return !(pc.st===2||(pc.st===1&&pc.th>.5));}
/* FPC: this frame's fallen floor (whole slabs no longer standing, and shards) as outlines on screen with how near each is (x+y+z of its middle;
   floorPieces fills it). A thing below the floor is also hidden behind any of those nearer than itself: a prop riding a piece that has dropped
   used to show over a piece in front of it (Eric, 4 Dec 2026: "things clipping into other objects"). dep: the thing's own x+y+z, bb its box on screen */
var FPC=[];
function bbOf(q){var b=[1e9,1e9,-1e9,-1e9],i;for(i=0;i<q.length;i++){if(q[i][0]<b[0])b[0]=q[i][0];if(q[i][1]<b[1])b[1]=q[i][1];if(q[i][0]>b[2])b[2]=q[i][0];if(q[i][1]>b[3])b[3]=q[i][1];}return b;}
function nearerClip(dep,bb){var i,k,m,f,q;for(i=0;i<FPC.length;i++){f=FPC[i];if(f.d<=dep+.3||f.bb[0]>bb[2]||f.bb[2]<bb[0]||f.bb[1]>bb[3]||f.bb[3]<bb[1])continue;
  for(m=0;m<f.q.length;m++){q=f.q[m];g.beginPath();g.rect(-80,-80,W+160,H+160);for(k=0;k<q.length;k++){if(k)g.lineTo(q[k][0],q[k][1]);else g.moveTo(q[k][0],q[k][1]);}g.closePath();g.clip("evenodd");}}}
function holeClip(hull,dep,bb){unclip();var sv=[pf,pfo,tp,gx,gy,zo,rc,ym],i,k,pc,a,q,ar;g.save();g.beginPath();g.rect(-80,-80,W+160,H+160);pfo=null;tp=null;gx=gy=0;zo=0;rc=null;ym=null;
  for(i=0;i<9;i++){pc=PCS[i];if(!stands(pc))continue;pf=i;q=[];for(k=0;k<pc.j.length;k++)q.push(P(pc.j[k][0],pc.j[k][1],0));ar=0;for(k=0;k<q.length;k++){a=q[(k+1)%q.length];ar+=q[k][0]*a[1]-a[0]*q[k][1];}if(ar>0)q.reverse();
    for(k=0;k<q.length;k++){if(k)g.lineTo(q[k][0],q[k][1]);else g.moveTo(q[k][0],q[k][1]);}g.closePath();}
  if(hull&&hull.length>2){ar=0;for(k=0;k<hull.length;k++){a=hull[(k+1)%hull.length];ar+=hull[k][0]*a[1]-a[0]*hull[k][1];}if(ar<0)hull=hull.slice().reverse();for(k=0;k<hull.length;k++){if(k)g.lineTo(hull[k][0],hull[k][1]);else g.moveTo(hull[k][0],hull[k][1]);}g.closePath();}
  pf=sv[0];pfo=sv[1];tp=sv[2];gx=sv[3];gy=sv[4];zo=sv[5];rc=sv[6];ym=sv[7];g.clip("nonzero");clipOn=true;if(dep!==undefined&&bb&&FPC.length)nearerClip(dep,bb);}
/* the floor's height under a point, where that floor is still standing (0 where there is none): the level below which a thing is out of sight */
function floorZ(x,y){if(!inPoly(x,y))return 0;var pc=pcAt(x,y);if(!pc||pc.i>=9||!stands(pc))return 0;return Math.min(0,mapPt(pc,x,y,0)[2]);}
/* clip for a thing given its corners in the world: wholly above the floor, no clip; wholly below, hidden wherever floor stands; across it,
   hidden only below the floor. The part above is found exactly: the corners above it plus the points where its edges cross it */
var BXE=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
function clipCorners(cs,cx,cy){var zf=floorZ(cx,cy)-.08,lo=1e9,hi=-1e9,i,pts=[],dep=0,all=[];for(i=0;i<8;i++){lo=Math.min(lo,cs[i][2]);hi=Math.max(hi,cs[i][2]);dep+=(cs[i][0]+cs[i][1]+cs[i][2])/8;}
  if(lo>=zf){unclip();return;}for(i=0;i<8;i++)all.push(scr3(cs[i]));var bb=bbOf(all);if(hi<=zf){holeClip(null,dep,bb);return;}
  for(i=0;i<8;i++)if(cs[i][2]>=zf)pts.push(scr3(cs[i]));
  BXE.forEach(function(e){var a=cs[e[0]],b=cs[e[1]];if((a[2]-zf)*(b[2]-zf)<0){var u=(zf-a[2])/(b[2]-a[2]);pts.push(scr3([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,zf]));}});
  holeClip(hullOf(pts),dep,bb);}
function hullOf(p){p=p.slice().sort(function(a,b){return a[0]-b[0]||a[1]-b[1];});if(p.length<3)return p;function cr(o,a,b){return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);}
  var lo=[],up=[],i;for(i=0;i<p.length;i++){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p[i])<=0)lo.pop();lo.push(p[i]);}
  for(i=p.length-1;i>=0;i--){while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p[i])<=0)up.pop();up.push(p[i]);}lo.pop();up.pop();return lo.concat(up);}
function boxCorners(B){var R=B.R,h=B.h,out=[],sx,sy,sz;[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].forEach(function(c){sx=c[0]*h[0];sy=c[1]*h[1];sz=c[2]*h[2];
  out.push([B.p[0]+R[0]*sx+R[1]*sy+R[2]*sz,B.p[1]+R[3]*sx+R[4]*sy+R[5]*sz,B.p[2]+R[6]*sx+R[7]*sy+R[8]*sz]);});return out;}
function spanCorners(x,y,z0,z1,r){return [[x-r,y-r,z0],[x+r,y-r,z0],[x+r,y+r,z0],[x-r,y+r,z0],[x-r,y-r,z1],[x+r,y-r,z1],[x+r,y+r,z1],[x-r,y+r,z1]];}
function slabGone(){return DS!==null&&pf>=0&&PCS[pf]&&PCS[pf].st===2&&PCS[pf].z<-.5;}
function bOn(b,loose){unclip();pfo=b;if(b&&(b.free||loose)){var B=b.body;if(B&&B.h&&B.R&&!b.gone){var sv=[pf,pfo];clipCorners(boxCorners(B),B.p[0],B.p[1]);pf=sv[0];pfo=sv[1];}else if(b.z<-.5)holeClip();}else if(slabGone())holeClip();}   /* a solid body: clipped exactly at the floor (clipCorners) */
function pfN(){unclip();pfo=null;if(slabGone())holeClip();}
function PS(i){unclip();pf=i;if(slabGone())holeClip();}
var FB={};
function fbInit(){FB={};[["scr",1],["w1",0],["w2",0],["d1",7],["d2",3]].forEach(function(q){FB[q[0]]={home:q[1],c:[0,0],cz:0,ax:0,ay:0,ox:0,oy:0,z:0,free:false};});}
function fbStep(dq){}   /* the screen, walls and doors are hinged bodies in the solver now: see tpStep in destroy/bodies.js */
function nbrPlan(a,S,td){var best=null,bs=-1e9,i,M;if(!S.p)return null;
  for(i=0;i<9;i++){M=PCS[i];if(M===S||td>M.tb-.5||M.tb<S.tb+.7)continue;
    var dx=M.c[0]-a.x,dy=M.c[1]-a.y,L=Math.hypot(dx,dy),u,ex=a.x,ey=a.y;dx/=L;dy/=L;
    for(u=.15;u<L;u+=.15){ex=a.x+dx*u;ey=a.y+dy*u;if(!inP(S.p,ex,ey))break;}
    var lx=ex+dx*.75,ly=ey+dy*.75;if(u>=L||!inP(M.p,lx,ly)||!inPoly(lx,ly)||solidAt(lx,ly,M.i))continue;
    var sc=M.tb-u*.5;if(sc>bs){bs=sc;best={ex:ex-dx*.3,ey:ey-dy*.3,gx:ex,gy:ey,lx:lx,ly:ly,M:M};}}
  return best;}
