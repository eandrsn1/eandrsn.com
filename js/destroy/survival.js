"use strict";
/* destroy: how people try to survive (decide, grabEdge, grabLegs, callHelp, release) */
// someone left hanging from an edge: the nearest person on that slab with the nerve for it runs over, gets down and hauls them up
/* hanging on. When the floor goes from under someone, the quick ones throw themselves at the nearest edge that is still up and catch it with their hands.
   Someone already going past a person who is hanging may catch that person's legs instead. Whoever is hanging fights for it: every second or two
   they heave themselves up, and now and then one makes it over; otherwise they hold until their grip goes or the piece they hang from goes too.
   Carrying someone on your legs halves your time and rules out climbing; when the one above lets go, both fall. */
/* what a person thinks will save them. Nobody just waits. Some make for a way out, a door or an escalator, and beat on it when they get there.
   Most keep moving to wherever the floor looks soundest: the next piece along whose cracks are furthest behind. The rest find something solid and hold on.
   Nobody steps onto floor that has already gone. None of it works. */
var ADJ=[];
function okPath(pth){for(var i=0;i<pth.length;i++){if(!inPoly(pth[i][0],pth[i][1]))return false;var q=pcAt(pth[i][0],pth[i][1]);if(q.i<9&&q.st!==0)return false;}return pth.length>0;}
function decide(a,pc,td){if(a.mind===undefined)a.mind=RND();var pth,i;
  if(a.mind<.34&&!a.exitDone&&pc.i<9){var EX=[[7,18.1],[26.2,2.6],[1.8,15.5],[21.1,.7]],b=-1,bd=1e9;for(i=0;i<4;i++){var d=Math.hypot(EX[i][0]-a.x,EX[i][1]-a.y);if(d<bd&&d<16&&pcAt(EX[i][0],EX[i][1]).st===0){bd=d;b=i;}}
    if(b>=0){pth=findPath(a.x,a.y,EX[b][0]+R(-.4,.4),EX[b][1]+R(-.3,.3));if(okPath(pth)){a.path=pth;a.goal="exit";a.dsS="flee";return;}}a.exitDone=1;}
  if(a.mind<.82&&pc.i<9&&ADJ[pc.i]){var best=null;ADJ[pc.i].forEach(function(N){if(N.st===0&&N.tb>pc.tb+.8&&(!best||N.tb>best.tb))best=N;});
    if(best)for(i=0;i<6;i++){var tx=best.c[0]+R(-1.8,1.8),ty=best.c[1]+R(-1.8,1.8);if(!inP(best.pj||best.p,tx,ty)||!wk(tx,ty))continue;pth=findPath(a.x,a.y,tx,ty);if(okPath(pth)){a.path=pth;a.goal="sound";a.dsS="flee";return;}}}
  pickAnchor(a,pc);a.goal="hold";a.dsS="flee";}
function highSide(a,pc){var gxs=Math.sin(pc.ay),gys=-Math.sin(pc.ax),tl=Math.hypot(gxs,gys);if(tl<.06||!pc.p)return false;var i,tx,ty;for(i=0;i<6;i++){tx=a.x-gxs/tl*R(1.2,3.2)+R(-.8,.8);ty=a.y-gys/tl*R(1.2,3.2)+R(-.8,.8);
    if(inP(pc.pj||pc.p,tx,ty)&&wk(tx,ty)){var pth=findPath(a.x,a.y,tx,ty);if(okPath(pth)){a.path=pth;a.goal="sound";a.dsS="flee";return true;}}}return false;}
function kidsGo(a,p,td){a.kids.slice().forEach(function(k){if(Math.hypot(k.x-a.x,k.y-a.y)>.85||RND()<p)soloKid(k,td);});}   /* only a child who is right beside the parent can be carried along */
function soloKid(k,td){var a=mk(k.type,true),i;a.x=k.x;a.y=k.y;a.seed=k.seed;a.scale=k.scale;a.dist=k.dist;a.kidSolo=true;a.state="act";a.alpha=1;a.dsS="brace";a.dsT=td+R(.2,.9);a.notice=0;a.hold=[k.x,k.y,.4];a.anc=[k.x,k.y];
  a.grip=R(.3,1.6);a.trip=false;a.alert=R(0,1);a.up=R(.8,2);a.froze=RND()<.35;a.stay=true;a.agile=R(.2,.7);a.air=false;a.jz=0;a.spd=R(1.8,2.6);a.rst=(RND()*5)|0;a.pcI=pcAt(k.x,k.y).i;adults.push(a);
  i=kids.indexOf(k);if(i>=0)kids.splice(i,1);if(k.parent){i=k.parent.kids.indexOf(k);if(i>=0)k.parent.kids.splice(i,1);}}   // from here the child is on its own, with its own luck
function grabEdge(a,pc,td,own){if(RND()>.35+.5*a.agile)return false;var best=null,bd=own?.9:3.5,i,k;
  for(i=0;i<9;i++){var N=PCS[i];if(own?(N!==pc||N.st===2||td>N.tb-.3):(N===pc||N.st!==0||td>N.tb-.4))continue;for(k=0;k<N.p.length;k++){var e0=N.p[k],e1=N.p[(k+1)%N.p.length],ex=e1[0]-e0[0],ey=e1[1]-e0[1],el=Math.hypot(ex,ey)||1,u=clamp(((a.x-e0[0])*ex+(a.y-e0[1])*ey)/(el*el),.08,.92),qx=e0[0]+ex*u,qy=e0[1]+ey*u,d=Math.hypot(qx-a.x,qy-a.y);
      if(d>=bd)continue;var nx=ey/el,ny=-ex/el;if(inP(N.p,qx+nx*.3,qy+ny*.3)){nx=-nx;ny=-ny;}if(nx+ny<.1)continue;var O=inPoly(qx+nx*.4,qy+ny*.4)?pcAt(qx+nx*.4,qy+ny*.4):null;if(O&&O.i<9&&O.st===0)continue;   // only an open edge, and one whose drop faces us
      bd=d;best=[N,qx,qy,nx,ny];}}
  if(!best)return false;var M=best[0];a.plan={M:M,gx:best[1],gy:best[2],lx:best[1]-best[3]*.7,ly:best[2]-best[4]*.7,ex:a.x,ey:a.y};if(!own&&bd>.5){var w0=mapPt(pc,a.x,a.y,0);if(w0[2]<-1.3||((a.dsS==="fallen"||a.dsS==="crawl")&&bd>1.3))return false;a.lg0=w0;a.lg1=[best[1]-best[3]*.06,best[2]-best[4]*.06];a.lgT=T;a.lgD=.22+bd*.11;kidsGo(a,.7,td);a.dsS="lunge";a.air=true;a.x=w0[0];a.y=w0[1];a.jz=w0[2];a.ld=R(2.5,7)*(.55+a.agile*.6);a.pull=false;a.legs=null;a.path=[];return true;}   // a running dive for it
  kidsGo(a,.5,td);a.x=best[1]-best[3]*.06;a.y=best[2]-best[4]*.06;a.pcI=M.i;a.dsS="ledge";a.air=false;a.jz=0;a.lt=T;a.ld=R(2.5,7)*(.55+a.agile*.6);a.pull=false;a.att=T+R(.8,1.6);a.legs=null;a.path=[];callHelp(a,M);return true;}
function grabLegs(a){for(var i=0;i<adults.length;i++){var o=adults[i];if(o===a||o.state==="gone"||o.dsS!=="ledge"||o.legs||Math.hypot(o.x-a.x,o.y-a.y)>1.7||RND()>.6)continue;
    a.dsS="legs";a.on=o;o.legs=a;a.lt=T;a.ld=R(1.5,5);a.air=false;a.jz=0;a.x=o.x;a.y=o.y;a.pcI=o.pcI;a.path=[];o.ld=Math.min(o.ld,T-o.lt+R(1.2,3));o.pull=false;return true;}return false;}
function callHelp(a,M){var b=null,bd=3.6,i,h;for(i=0;i<adults.length;i++){h=adults[i];if(h===a||h.state==="gone"||h.froze||h.helping||h.kids.length||!(h.dsS==="brace"||h.dsS==="cling"||h.dsS==="flee")||h.pcI!==M.i)continue;var d=Math.hypot(h.x-a.plan.gx,h.y-a.plan.gy);if(d<bd){bd=d;b=h;}}
  if(!b||RND()>.75)return;b.helping=a;a.helper=b;b.anc=[a.plan.gx+(a.plan.lx-a.plan.gx)*.75,a.plan.gy+(a.plan.ly-a.plan.gy)*.75];b.hold=[a.plan.gx+(a.plan.lx-a.plan.gx)*.12,a.plan.gy+(a.plan.ly-a.plan.gy)*.12,.02];b.path=[[b.anc[0],b.anc[1]]];b.dsS="flee";}
// let go of the floor: from here they fall on their own, with whatever speed they and the slab had, turning slowly
function release(a,pc,dz){if(a.kids&&a.kids.length)kidsGo(a,pc.st!==2?1:0,T-DS);var m=mapPt(pc,a.x,a.y,dz||0);a.lay=a.dsS==="fallen"||a.dsS==="crawl";a.dsS="loose";a.looseT=T;a.air=true;a.x=m[0];a.y=m[1];a.jz=m[2];
  a.fv=[(pc.vx||0)+(a.svx||0)+R(-.35,.35),(pc.vy||0)+(a.svy||0)+R(-.35,.35),(pc.vz||0)+R(0,.5)];var fh=Math.hypot(a.fv[0],a.fv[1]),fm=a.dsS==="loose"&&a.lay?1.6:3;if(fh>fm){a.fv[0]*=fm/fh;a.fv[1]*=fm/fh;}a.fv[2]=Math.min(a.fv[2],.8);   /* nobody is flung: what they leave with is what the floor under them was doing, a slip at most (a person lying down used to be thrown sideways at up to 11 m/s) */a.spin=R(.5,2)*(RND()<.5?-1:1);}
/* getting up off the floor. Nobody pivots up on their feet: they push up on their arms, bring their knees in under them, hands on the knees, and stand,
   so they end up standing roughly where their hips were, not where their feet were. riW is that step, in floor units, checked against the floor first. */
var UPRIGHT={brace:1,flee:1,escape:1,dodge:1,cling:1,calm:1};
function riseStart(a,d,fail){a.dir=a.lastS==="crawl"?(a.cst===3?-1:1)*(a.dir||1):a.fdr||(rnd((a.seed||0)*7.7+3)<.5?-1:1);   /* get up on the side they are actually lying on, never swinging over through standing */
  a.dsS="rise";a.riT=T;a.riD=Math.max(1.4,d);a.riF=fail;var dr=a.dir||1,D=.75*1.55*(a.scale||1),wx=dr*D/(2*CX),pc0=pcAt(a.x,a.y),f,ok=0;
  for(f=1;f>.01;f-=.25)if(wk(a.x+wx*f,a.y-wx*f)&&pcAt(a.x+wx*f,a.y-wx*f)===pc0){ok=f;break;}
  a.riS=ok;a.riW=ok?[wx*ok,-wx*ok]:null;}
