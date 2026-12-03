"use strict";
/* destroy: people as bodies. What each of them decides to do is still people.js and survival.js; this is what their bodies allow.

   Balance. Each person on their feet is an inverted pendulum: a centre of mass about a metre up, over feet that give it some room either way
   (more when they brace, crouched and wide; much more when they are holding on to something). The floor shaking under them, and the floor
   leaning, push the centre of mass off over the feet; they push it back, as hard as their legs allow. If it goes further than their feet can
   hold, they take a step under it, which carries them a little way in that direction. If even a step cannot catch it (too far, or no room to
   step), they go down, in the direction they were pushed. Nobody falls at random any more.

   Room. Two people are never in the same place: standing, each is a circle; lying down, a line of circles from feet to head. They push apart,
   the lighter one giving more, only to where there is floor and nothing solid. Someone who finds themselves inside something solid is eased
   out to the nearest free spot, a little each step.

   Falling. Someone falling past a slab that still stands either lands on it (coming down onto it) or is stopped by its side. */
var HUMB={gH:10.3};
function humGround(a){var pc=inPoly(a.x,a.y)?pcAt(a.x,a.y):null;if(!pc)return null;return pc;}
function humFree(x,y,a){return wk(x,y)&&!blockedAt(x,y,a);}
function humMove(a,dx,dy){var nx=a.x+dx,ny=a.y+dy;if(humFree(nx,ny,a)){a.x=nx;a.y=ny;return true;}if(humFree(a.x+dx,a.y,a)){a.x+=dx;return true;}if(humFree(a.x,a.y+dy,a)){a.y+=dy;return true;}return false;}
/* the circles a person takes up on the floor: one if standing, a row from feet to head if lying (lying "to the right" on screen is towards +x, -y) */
function humDiscs(a){var r=.2*(a.scale||1),out=[[a.x,a.y,r]];if(a.dsS==="fallen"||a.dsS==="crawl"||a.dsS==="rise"&&T-a.riT<a.riD*.5){var d=(a.fdr||a.dir||1)/Math.SQRT2,L=1.45*(a.scale||1);for(var k=1;k<=3;k++)out.push([a.x+d*L*k/3,a.y-d*L*k/3,r*.9]);}return out;}
function humOnFeet(a){return a.dsS==="calm"||a.dsS==="brace"||a.dsS==="flee"||a.dsS==="escape"||a.dsS==="dodge"||a.dsS==="cling";}
function humPair(a,b){return a.helping===b||b.helping===a||a.hlp===b||b.hlp===a||a.helping2===b||b.helping2===a||a.on===b||b.on===a||a.legs===b||b.legs===a;}
function humanStep(td,dt){var i,j,a,b,P=[],k;
  for(i=0;i<adults.length;i++){a=adults[i];if(a.state!=="gone"&&!a.air&&a.dsS&&a.dsS!=="loose"&&a.dsS!=="jump"&&a.dsS!=="lunge"&&a.dsS!=="ledge"&&a.dsS!=="legs"&&a.dsS!=="climb"&&!a.onEsc)P.push(a);}
  /* balance */
  for(i=0;i<P.length;i++){a=P[i];if(!humOnFeet(a)){a.bx=a.by=a.bvx=a.bvy=0;continue;}if(a.bx===undefined){a.bx=a.by=a.bvx=a.bvy=0;a.stepT=-9;}
    var pc=humGround(a);if(!pc||pc.st===2)continue;var sc=a.scale||1,hc=.95*sc,w2=GRAV/hc,ag=a.agile===undefined?.5:a.agile,
        brace=a.dsS==="brace",hold=a.dsS==="cling",foot=(hold?.32:brace?.17:.11)*sc,
        gxs=Math.sin(pc.ay),gys=-Math.sin(pc.ax),
        ax=-(gAcc[0]||0)+GRAV*gxs,ay=-(gAcc[1]||0)+GRAV*gys,   /* the floor shaking under them, and the pull down the slope */
        Kp=w2*(2.2+ag*1.3)*(hold?2.5:1),Kd=2*Math.sqrt(Kp)*.8,um=w2*foot*(hold?4:1.6),
        ux=clamp(-Kp*a.bx-Kd*a.bvx,-um,um),uy=clamp(-Kp*a.by-Kd*a.bvy,-um,um);
    a.bvx+=(w2*a.bx+ax+ux)*dt;a.bvy+=(w2*a.by+ay+uy)*dt;a.bx+=a.bvx*dt;a.by+=a.bvy*dt;
    var off=Math.hypot(a.bx,a.by);if(off>(a.bMax||0))a.bMax=off;
    if(off>foot*1.1&&T>a.stepT){   /* a step under it */
      var st=Math.min(.42*sc,off*1.25),ex=a.bx/off,ey=a.by/off;
      if(off<foot+.5*sc&&humMove(a,ex*st,ey*st)){a.bx-=ex*st*.85;a.by-=ey*st*.85;a.bvx*=.45;a.bvy*=.45;a.stepT=T+.26;a.stumbles=(a.stumbles||0)+1;}
      else{a.dsS="fallen";a.fallT=T;a.up=R(.7,1.8);a.path=[];a.fdr=(ex-ey)>=0?1:-1;a.knock=(a.knock||0)+1;a.bx=a.by=a.bvx=a.bvy=0;}}}   /* no step will catch it: down they go */
  /* nobody in the same place as anyone else */
  for(i=0;i<P.length;i++){a=P[i];var da=humDiscs(a),ma=a.kids&&a.kids.length?85:70;
    for(j=i+1;j<P.length;j++){b=P[j];if(humPair(a,b))continue;if(Math.abs(a.x-b.x)>2.2||Math.abs(a.y-b.y)>2.2)continue;var db=humDiscs(b),mb=70;
      for(var p=0;p<da.length;p++)for(var q=0;q<db.length;q++){var dx=da[p][0]-db[q][0],dy=da[p][1]-db[q][1],d=Math.hypot(dx,dy),rr=da[p][2]+db[q][2];if(d>=rr)continue;
        if(d<1e-4){dx=1;dy=0;d=1;}var pen=Math.min(rr-d,.05),fa=humOnFeet(a)?mb/(ma+mb):.15,fb=humOnFeet(b)?ma/(ma+mb):.15;   /* someone lying down is hard to shift: the one on their feet steps aside */
        humMove(a,dx/d*pen*fa,dy/d*pen*fa);humMove(b,-dx/d*pen*fb,-dy/d*pen*fb);}}}
  /* and nobody inside anything solid: eased out, never jumped out */
  for(i=0;i<P.length;i++){a=P[i];if(!blockedAt(a.x,a.y,a))continue;var best=null,bd=1e9;
    for(k=0;k<16;k++){var an=k*Math.PI/8;for(var rr2=.1;rr2<=.9;rr2+=.1){var x=a.x+Math.cos(an)*rr2,y=a.y+Math.sin(an)*rr2;if(humFree(x,y,a)){if(rr2<bd){bd=rr2;best=[Math.cos(an),Math.sin(an)];}break;}}}
    if(best){var mv=Math.min(bd+.02,.09);a.x+=best[0]*mv;a.y+=best[1]*mv;}}
  /* falling past floor that still stands: onto it, or stopped by its side */
  for(i=0;i<adults.length;i++){a=adults[i];if(a.state==="gone"||a.dsS!=="loose"||!a.fv||a.jz===undefined||a.jz<-3)continue;if(!inPoly(a.x,a.y))continue;var S=pcAt(a.x,a.y);if(S.i>=9||S.st!==0||!inP(S.j,a.x,a.y))continue;
    var top=mapPt(S,a.x,a.y,0)[2];if(a.jz>top)continue;
    if((a.jzP===undefined||a.jzP>=top-.06)&&a.fv[2]<0){   /* came down onto it: they land on it, hard */
      var hit=-a.fv[2];a.dsS="fallen";a.air=false;a.jz=0;a.fallT=T;a.up=R(1.2,2.6)+Math.min(2,hit*.3);a.path=[];a.fv=null;a.pcI=S.i;a.relT=undefined;a.grabT=0;a.grabL=0;a.grabO=0;if(hit>2)dsNow("crushE",clamp(hit*.04,.05,.2),a.x,a.y,R(1.4,1.8));var wl=mapPt(S,a.x,a.y,0);fxBurst(wl[0],wl[1],wl[2],.5*75*hit*hit,{mat:"light",chips:0,up:.2});continue;}
    if(a.jz>top-.5){   /* came at it from the side: stopped against its edge, and keep falling beside it */
      var J=S.j,bx2=a.x,by2=a.y,bd2=1e9,nx=0,ny=0;for(k=0;k<J.length;k++){var c0=J[k],c1=J[(k+1)%J.length],ex2=c1[0]-c0[0],ey2=c1[1]-c0[1],l2=ex2*ex2+ey2*ey2,u=l2?clamp(((a.x-c0[0])*ex2+(a.y-c0[1])*ey2)/l2,0,1):0,px=c0[0]+ex2*u,py=c0[1]+ey2*u,dd=Math.hypot(a.x-px,a.y-py);if(dd<bd2){bd2=dd;bx2=px;by2=py;var el=Math.sqrt(l2)||1;nx=ey2/el;ny=-ex2/el;}}
      if(inP(S.j,bx2+nx*.1,by2+ny*.1)){nx=-nx;ny=-ny;}a.x=bx2+nx*.06;a.y=by2+ny*.06;var vn=a.fv[0]*nx+a.fv[1]*ny;if(vn<0){a.fv[0]-=vn*nx*1.2;a.fv[1]-=vn*ny*1.2;}}}
  for(i=0;i<adults.length;i++){a=adults[i];a.jzP=a.jz;}}
