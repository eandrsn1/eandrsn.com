"use strict";
/* destroy: destroy() itself, topple, quake, floor pieces, chips */
function destroy(){if(DS!==null||reduce||!document.body.classList.contains("in"))return;DS=T;dsPrev=T;cLight=null;
  // the order the slabs go in, how they spin, and when each thing topples are all drawn afresh
  /* no two collapses are the same kind of earthquake. Each of the twelve has its own order for the floor to go in, its own rhythm
     (steady, quickening, a sudden early loss and a long wait, in pairs, a long dread and then everything at once) and its own way of shaking. */
  reshape();PL=planRoute();LSI=PL.LS;mkScrCrack();
  var QT=[[0,0,0],[1,1,1],[2,1,3],[3,2,2],[4,4,5],[0,3,4],[4,1,0],[1,2,1],[2,4,3],[3,0,2],[5,3,5],[5,2,4]][(RND()*12)|0];QK=QT[2];
  var tms=[[6.2,7.4,8.7,10,11.3,12.6,13.9],[5.4,7.9,9.9,11.4,12.6,13.5,14.2],[4.8,5.3,5.9,11.2,12.4,13.3,14.1],[5.8,6.1,8.7,9,11.6,11.9,13.9],[9.3,10.5,11.5,12.4,13.2,13.8,14.3]][QT[1]],i2,gT=16.7+R(-.2,.2),
    key=[function(c){return RND();},function(c){return -c[0];},function(c){return c[0];},function(c){return c[1];},function(c){return -Math.hypot(c[0]-13.5,c[1]-15);},function(c){return Math.abs(c[0]-14)*(RND()<.5?1:-1);}][QT[0]],
    ordS=[0,1,2,3,4,5,6,7,8].filter(function(i){return i!==PL.LS&&PL.leave[i]===undefined;}).map(function(i){var c=PCS[i].c;return [i,key(c)+R(-1.5,1.5)];}).sort(function(a,b){return a[1]-b[1];}).map(function(q){return q[0];});
  for(i2=0;i2<9;i2++){var pcq=PCS[i2];pcq.tb=i2===PL.LS?gT:PL.leave[i2]!==undefined?Math.min(gT-.04,gT-3.08+PL.leave[i2]+R(.3,.55)+(PL.trip?.36:0)):tms[Math.round(ordS.indexOf(i2)*6/Math.max(1,ordS.length-1))]+R(-.25,.25);if(i2!==PL.LS&&PL.leave[i2]===undefined&&PL.wl[i2]!==undefined)pcq.tb=Math.max(pcq.tb,gT+PL.wl[i2]+R(.8,1.4));   /* nothing he has yet to cross goes before he has crossed it */pcq.wx=R(-.32,.32);pcq.wy=R(-.32,.32);pcq.ln=null;if(RND()<.55&&pcq.tb>5.6){var la=R(0,TAU),lm=R(.1,.21)*(i2===PL.LS||PL.leave[i2]!==undefined?.55:1);pcq.ln={t:R(Math.max(3.5,pcq.tb-4.6),pcq.tb-1.3),dz:R(.15,.5),ax:Math.cos(la)*lm,ay:Math.sin(la)*lm,hit:0};}pcq.dx=R(-.5,.5);pcq.dy=R(-.5,.5);pcq.st=0;pcq.vx=pcq.vy=pcq.vz=0;pcq.wvx=pcq.wvy=0;pcq.tb2=0;}qPrev=T;
  for(i2=9;i2<PCS.length;i2++){PCS[i2].wx=R(-.7,.7);PCS[i2].wy=R(-.7,.7);PCS[i2].dx=R(-.4,.4);PCS[i2].dy=R(-.4,.4);}
  // an escalator cannot outlast the slab it hangs from: its lengths go with that slab at the latest, or break away sooner
  [[0,5],[1,3]].forEach(function(d){var hold=PCS[d[1]].tb,first=Math.min(R(5.2,9.5),hold-.2);ESEG[d[0]].forEach(function(sg,k){sg.wx=Math.abs(sg.wx)*(d[0]?1:-1);sg.dy=Math.abs(sg.dy)*(d[0]?-1:1);   /* a length of truss tips its far end down and drifts away from the floor edge, never in under the floor */sg.tb=Math.min(first+(k===0?R(.5,1.4):R(0,1.6)),hold);sg.sag=Math.max(1.5,Math.min(R(3.2,4.6),first-1));});});
  var A=PCS[0].tb,kit=roll.act===1,pod2=roll.act===7,w1=Math.min(R(4.6,9.5),A-3.4),sa=R(0,TAU);
  TOPS={scr:{pv:[13.5,.5],d:[0,1],L:5.2,w:4,t0:Math.min(R(4.4,8),PCS[1].tb-2.2),dur:R(1.2,1.6)},
    ph:{pv:[28.75,8.5],d:[0,1],L:3.45,w:.9,t0:Math.min(R(3.8,6.5),PCS[4].tb-1.8),dur:R(.9,1.2)},
    w1:{pv:[3,.5],d:[0,1],L:4,w:2.5,t0:w1,dur:R(1.3,1.7)},
    w2:{pv:[.5,3],d:[1,0],L:4,w:2.5,t0:Math.min(w1+R(.5,1.9),A-1.7),dur:R(1.3,1.7)},
    sb:{pv:[2.39,6.28],d:[Math.sin(sa),Math.cos(sa)],L:3.1,w:.6,t0:R(3,5.2),dur:R(.8,1.1),c:Math.cos(sa),s:Math.sin(sa)},
    cam:{d:[1,0],L:2.1,w:.45,t0:R(3.8,6),dur:.8,c:1},cam2:{d:[1,0],L:2.1,w:.45,t0:R(3.8,6),dur:.8,c:1},
    d1:{pv:[7.4,19],d:[0,-1],L:2.3,w:.6,sg:1,t0:RND()<.8?R(3.6,9):99,dur:1},d2:{pv:[27,3.4],d:[-1,0],L:2.3,w:.6,sg:1,t0:RND()<.8?R(3.6,9):99,dur:1}};
  /* The walls meet at a corner, so both cannot come down inwards at once. One goes first. The other waits for it and lands on top of it,
     or goes over backwards off the edge of the floor; sometimes both go backwards. The screen stands on the back edge too and can do the same. */
  (function(){var f=RND()<.5?"w1":"w2",sc=f==="w1"?"w2":"w1",ta=Math.min(TOPS.w1.t0,TOPS.w2.t0),tb=Math.max(TOPS.w1.t0,TOPS.w2.t0),wm=RND();TOPS[f].t0=ta;TOPS[sc].t0=tb;TOPS.w1.sg=TOPS.w2.sg=TOPS.scr.sg=1;
    function out(o){o.sg=-1;o.d=[-o.d[0],-o.d[1]];o.out=true;}
    if(wm<.42)TOPS[sc].wait=f;else if(wm<.7)out(TOPS[sc]);else if(wm<.84){out(TOPS.w1);out(TOPS.w2);}else{out(TOPS[f]);}
    if(RND()<.24)out(TOPS.scr);if(RND()<.35)out(TOPS.d1);if(RND()<.35)out(TOPS.d2);TOPS.phd={pv:null,d:[RND()<.5?1:-1,0],L:.7,w:2.4,t0:3.3+R(.05,.5),dur:1};})();   // the playhead: a standing pane of light, over it goes when the power cuts
  ["cam","cam2"].forEach(function(k){if(RND()<.5){TOPS[k].c=-1;TOPS[k].d=[-1,0];}});
  TOPS.cam.pv=roll.act===7?[3.35,7.3]:[3.7+4.7*Math.cos(dth0()),2.6+4.7*Math.sin(dth0())];if(roll.act===7)TOPS.cam2.pv=[5.05,6.95];else delete TOPS.cam2;
  dollyT=T;for(var tk2 in TOPS){TOPS[tk2].max=Math.PI/2;TOPS[tk2].ang=0;}perfHit=null;hulls();fbInit();pbInit();petsInit();mkCracks();heroInit(gT);strInit();
  if(roll.act===7)[[2.75,3.85],[4.65,3.85]].forEach(function(q,i){var a=mk("f");a.role="V";a.state="act";a.x=q[0];a.y=q[1];a.pod=i;a.alpha=1;a.kids=a.kids||[];a.trail=a.trail||[];adults.push(a);});
  SOFA.forEach(function(q,i){var a=mk(q.t);a.role="V";a.state="act";a.x=COU.x-.8;a.y=q.y;a.sofa=i;a.alpha=1;a.kids=a.kids||[];a.trail=a.trail||[];adults.push(a);});   /* the two on the sofa: seated until they notice, then on their feet in front of it like everyone else (.8 in front: closer, lying or crawling they ended up partly inside it) */
  adults.forEach(function(a){if(a.state==="gone")return;var onEsc=a.state==="rideIn"||a.state==="rideOut",b=null,bd=1e9;
    ANC.forEach(function(q){var d=Math.hypot(q[0]-a.x,q[1]-a.y);if(d<bd){bd=d;b=q;}});
    a.dsS="calm";a.onEsc=onEsc;a.notice=R(.5,3.1);a.dsT=R(.45,1.8);a.anc=onEsc?[a.x+(a.x<10?(a.x>1.8?.55:-.55):(a.x>21.1?.55:-.55)),a.y]:[b[0]+R(-.25,.25),b[1]+R(-.25,.25)];a.hold=onEsc?[a.anc[0],a.anc[1],.95]:[b[0],b[1],b[2]];
    a.grip=R(.35,2.6);a.trip=RND()<.12;a.alert=R(0,1);a.up=R(.8,2);a.rst=(RND()*5)|0;a.froze=RND()<.1;a.stay=RND()<.3;a.agile=R(.3,1);a.air=false;a.jz=0;if(!onEsc)a.path=findPath(a.x,a.y,a.anc[0],a.anc[1]);a.spd=R(2.2,3.3)*(a.kids.length?.85:1);});
  adults.forEach(function(a){if(a.sofa===undefined)return;a.anc=[1.15,a.y+R(-.15,.15)];a.hold=[TVB.x+TVB.w+.02,a.y,TVB.h];a.path=findPath(a.x,a.y,a.anc[0],a.anc[1]);});   /* the two from the sofa brace on the TV bench in front of them: their nearest handhold was across the sofa, and crossing it they fell and crawled along it, half inside it */hotPin=hotCv=null;setHot(null);overObj=false;cv.style.cursor="";
  go(null);document.getElementById("pins").inert=true;document.body.classList.add("ds");dsLoad();destroySound();}
// how far something has toppled: slow to start, then over, a small bounce where it lands
function topple(t0,dur){var u=(T-DS-t0)/dur;if(u<=0)return 0;return (Math.PI/2)*(u<1?u*u:1-.07*Math.exp(-(u-1)*3.5)*Math.abs(Math.cos((u-1)*8)));}
/* smooth value noise in 0..1: random values at whole numbers of x, eased between, so it never jumps (k picks the stream) */
function sNoise(x,k){var i=Math.floor(x),f=x-i,u=f*f*(3-2*f),a=rnd(i*k+k*31),b=rnd((i+1)*k+k*31);return a+(b-a)*u;}
function quake(t){
  var td=t-DS,i,pc,tau,amp=Math.min(1,td/2)*.9*(.7+.3*sm(2,12,td))*(1-sm(18.5,21,td));   /* the tremor builds: gentle at first, full strength by twelve seconds */
  // the lights: a flicker, then nothing
  dark=td<1.2?0:td<3.3?(rnd(Math.floor(td*5)*1.7)<(td-1.2)/2.1?1:0):1;if(td>3.3){sbOff=true;lampOff=true;tlPause=true;}
  var dq=clamp(t-qPrev,0,.05);qPrev=t;strStep(td,dq);   /* the structure decides who goes when (destroy/structure.js) */
  for(i=0;i<PCS.length;i++){pc=PCS[i];tau=td-pc.tb;
    var pre=i<9?(pc.dmg||0):sm(pc.tb-4,pc.tb,td),jit=   /* a slab sags as the edges holding it crack */Math.sin(t*37+i*2)*.012*Math.min(1,td/1.5);
    if(i>=9){   // lengths of escalator: sag from the top, then drop
      pc.z=jit-pre*.1;pc.ax=pc.wx*.05*pre;pc.ay=pc.wy*.05*pre;pc.ox=pc.oy=0;
      if(td>pc.sag){if(!pc.sgd){pc.sgd=1;if(pc===ESEG[pc.e][0]){puffW(pc.e?21.1:1.8,pc.e?.4:15.6,6,45,10);}}var u=(td-pc.sag)/.55,bn=1-Math.exp(-u*3.2)*Math.cos(u*8);if(pc!==ESEG[pc.e][0])pc.z-=.55*bn;pc.ax+=.09*bn*(pc.e?1:-1);amp+=Math.exp(-(td-pc.sag)*3.5)*1.6;}
      if(pc===ESEG[pc.e][0]&&tau<=0){var hs=PCS[pc.e?3:5],hy=pc.e?0:16,zw=mapPt(hs,pc.c[0],hy,0)[2];pc.z=0;pc.z=zw-mapPt(pc,pc.c[0],hy,0)[2];}   /* the top length still hangs on the floor edge: it turns about that edge and its top stays level with the floor there */
      if(tau>0){pc.z-=GRAV/2*tau*tau;pc.ax+=pc.wx*tau*(1+.7*tau);pc.ay+=pc.wy*tau*(1+.7*tau);var dr=Math.max(0,tau-.5);pc.ox=pc.dx*dr;pc.oy=pc.dy*dr;amp+=Math.exp(-tau*3)*2.4;}
      continue;}
    if(pc.st===0){pc.z=jit-pre*.1;pc.ax=pc.wx*.05*pre;pc.ay=pc.wy*.05*pre;pc.ox=pc.oy=0;
      /* something under it gives: the piece drops a hand's breadth on one side and stays there, leaning. It is heavy, so it arrives with a thud,
         rocks once and is still. Whatever is on it now stands on a slope. */
      if(pc.ln&&td>pc.ln.t&&pc.i<9){var lu=td-pc.ln.t,T0=Math.sqrt(2*pc.ln.dz/GRAV)*1.2,u0=lu/T0,le=u0<1?u0*u0:1+.05*Math.exp(-(u0-1)*4)*Math.sin((u0-1)*7);   /* it drops no faster than something falling (a little slower: it is still partly held), then settles with a small rebound */pc.z-=pc.ln.dz*le;pc.ax+=pc.ln.ax*le;pc.ay+=pc.ln.ay*le;amp+=Math.exp(-lu*3.2)*2.2;
        if(!pc.ln.hit){pc.ln.hit=1;dsNow("crushC",R(.45,.65),pc.c[0],pc.c[1],R(.7,.9));dsNow("rock"+(1+((RND()*5)|0)),.5,pc.c[0],pc.c[1],R(.8,1));for(var lk=0;lk<pc.j.length;lk+=3)if(pc.j[lk][3]){puffW(pc.j[lk][0],pc.j[lk][1],1,30,10);if(lk%6===0)impactCracks(pc.j[lk][0]+(pc.c[0]-pc.j[lk][0])*.08,pc.j[lk][1]+(pc.c[1]-pc.j[lk][1])*.08,2,1.8);}}}
      if(tau>0){
        // which neighbour is it still joined to? The one that will stand longest holds it by their shared edge, like a hinge
        var bestN=null,k,pl=pc.p;for(k=0;k<pl.length;k++){var e0=pl[k],e1=pl[(k+1)%pl.length],mx2=(e0[0]+e1[0])/2,my2=(e0[1]+e1[1])/2,el=Math.hypot(e1[0]-e0[0],e1[1]-e0[1]),ox2=mx2+(e1[1]-e0[1])/el*.3,oy2=my2-(e1[0]-e0[0])/el*.3;
          if(inP(pl,ox2,oy2)){ox2=mx2-(e1[1]-e0[1])/el*.3;oy2=my2+(e1[0]-e0[0])/el*.3;}if(!inPoly(ox2,oy2))continue;var N=pcAt(ox2,oy2);if(N===pc||N.i>=9||N.st!==0||td>N.tb-.45)continue;var jh=jointOf(pc,N);if(!jh||jh.failed)continue;   /* only an edge that still holds can be a hinge */
          if(!bestN||jh.cap*(1-jh.D)>bestN.s)bestN={s:jh.cap*(1-jh.D),J:jh,N:N,h:[mx2,my2],u:[(e1[0]-e0[0])/el,(e1[1]-e0[1])/el]};}
        pc.ax0=pc.ax;pc.ay0=pc.ay;
        strGone(pc);if(bestN){pc.st=1;pc.hg=bestN;pc.hj=bestN.J;pc.th=0;pc.tv=.25;var rx=pc.c[0]-bestN.h[0],ry=pc.c[1]-bestN.h[1];pc.sg=(ry*bestN.u[0]-rx*bestN.u[1])>0?-1:1;pc.rel=R(1.1,1.4);pc.pv=[0,0,pc.z];pc.h0=mapPt(pc,bestN.h[0],bestN.h[1],0);pc.nz0=bestN.N.z;}   /* h0: where the hinge line is at this moment. It stays there (following the neighbour from now on); it used to jump to the neighbour's height */
        else{pc.st=2;pc.vx=pc.dx*.4;pc.vy=pc.dy*.4;pc.vz=0;pc.wvx=pc.wx*.8;pc.wvy=pc.wy*.8;shardsGo(pc);}}}
    if(pc.st===1){var H=pc.hg;pc.tv+=1.9*Math.cos(pc.th*.6)*dq;pc.th+=pc.tv*dq;pc.ax=pc.ax0+pc.sg*pc.th*H.u[0];pc.ay=pc.ay0+pc.sg*pc.th*H.u[1];
      // swing about the joined edge: turn it about its own middle, then shift it so the hinge line has not moved
      pc.ox=pc.oy=0;pc.z=0;var mh=mapPt(pc,H.h[0],H.h[1],0),nx2=pc.h0[0]-mh[0],ny2=pc.h0[1]-mh[1],nz2=pc.h0[2]+(H.N.z-pc.nz0)-mh[2];
      if(dq>0){pc.vx=(nx2-pc.pv[0])/dq;pc.vy=(ny2-pc.pv[1])/dq;pc.vz=(nz2-pc.pv[2])/dq;}pc.pv=[nx2,ny2,nz2];pc.ox=nx2;pc.oy=ny2;pc.z=nz2;
      if(pc.th>pc.rel||H.N.st!==0||td>H.N.tb||(pc.hj&&pc.hj.failed)){   /* the edge it hangs from tears (structure.js), or it swings past what any edge could hold */
        dsNow("crushB",R(.2,.35),pc.c[0],pc.c[1],R(.7,.95));pc.st=2;pc.wvx=pc.sg*pc.tv*H.u[0]+R(-.25,.25);pc.wvy=pc.sg*pc.tv*H.u[1]+R(-.25,.25);pc.tb2=td;pc.vr=[pc.vx||0,pc.vy||0,pc.vz||0];pc.vx=clamp(pc.vx||0,-2,2);pc.vy=clamp(pc.vy||0,-2,2);pc.vz=clamp(pc.vz||0,-4,0);shardsGo(pc);}}   // the joint tears
    else if(pc.st===2){shardsStep(pc,dq);pc.vz-=GRAV*dq;pc.z+=pc.vz*dq;pc.ox+=pc.vx*dq;pc.oy+=pc.vy*dq;pc.ax+=pc.wvx*dq;pc.ay+=pc.wvy*dq;}
    if(tau>0)amp+=Math.exp(-tau*3)*2+(pc.tb2?Math.exp(-(td-pc.tb2)*4)*1.6:0);}
  // things that fall over. Each comes down freely until it meets someone or something: whoever is under it is knocked flat,
  // and it comes to rest propped on them instead of lying on the floor
  fbStep(dq);pbStep(td,dq);
  for(var tk in TOPS){var o=TOPS[tk],free;
    if(o.wait&&td>o.t0){var fw=TOPS[o.wait];if(!fw.go||(fw.th<fw.max-.02&&fw.th<1.45)){o.t0=td+.25;}                 // the other wall is still coming down: this one cannot start yet
      else{if(fw.th<1.38){o.sg=-1;o.d=[-o.d[0],-o.d[1]];o.out=true;}else{o.max=Math.min(o.max,1.49);o.onW=fw;}o.wait=null;o.t0=td+R(.1,.9);}}   // it is propped up on something, so this one can only go the other way; otherwise it comes down on top
    if(tk==="scr"&&o.go&&o.sg>0&&o.th>.5&&TOPS.phd&&TOPS.phd.t0>td)TOPS.phd.t0=td;
    if(!o.go&&FB[tk]&&TPH[tk]&&o.pv&&td<=o.t0&&!o.wait){var fpc=pcAt(clamp(o.pv[0],.1,30),clamp(o.pv[1],.1,18.9));if(fpc.st!==0||fpc.ln&&td>fpc.ln.t)o.t0=td;}   /* the floor under a door, the screen or a wall is going before it was due to topple: it goes now, with the floor, instead of being left standing in the air */
    if(td>o.t0){if(!o.go){o.go=true;o.th=.05;o.av=.2;}if(!TPH[tk]){o.av+=1.5*GRAV/o.L*Math.sin(Math.min(o.th,Math.PI/2))*dq;o.th+=o.av*dq;}}   /* TPH: this one is a hinged body in the solver (destroy/bodies.js); its angle comes from there */   // a rod pivoting at its foot: long things come down slower than short ones
    free=o.th||0;
    if(o.pv&&free>.03){
      // anyone who sees it coming and is quick enough gets out from under it
      if(free>.1&&free<.75)for(i=0;i<adults.length;i++){var a=adults[i];if(a.state==="gone"||a.dodged||a.froze||!(a.dsS==="brace"||a.dsS==="flee"||a.dsS==="cling"))continue;
        var al3=(a.x-o.pv[0])*o.d[0]+(a.y-o.pv[1])*o.d[1],lat3=(a.x-o.pv[0])*o.d[1]-(a.y-o.pv[1])*o.d[0];if(al3<.25||al3>o.L||Math.abs(lat3)>o.w)continue;a.dodged=true;if(RND()>a.agile)continue;
        var sd=lat3>=0?1:-1,k3,done=false;for(k3=0;k3<2&&!done;k3++){var tx=o.pv[0]+o.d[0]*al3+o.d[1]*sd*(o.w+.8),ty=o.pv[1]+o.d[1]*al3-o.d[0]*sd*(o.w+.8);
          if(inPoly(tx,ty)&&!solidAt(tx,ty,pcAt(tx,ty).i)&&Math.hypot(tx-a.x,ty-a.y)<3.2){a.path=[[tx,ty]];a.dsS="dodge";done=true;}sd=-sd;}}
      // anyone standing where it lands
      if(tk==="scr")for(i=kids.length-1;i>=0;i--){var kq=kids[i],alk=(kq.x-o.pv[0])*o.d[0]+(kq.y-o.pv[1])*o.d[1],latk=(kq.x-o.pv[0])*o.d[1]-(kq.y-o.pv[1])*o.d[0];
        if(kq.parent.state==="gone"||kq.parent.air||alk<.25||Math.abs(latk)>o.w||Math.hypot(alk,.9)>o.L||free<Math.atan2(alk,.9))continue;soloKid(kq,td);adults[adults.length-1].dsS="brace";}   /* a child under it is caught by it like anyone else */
      for(i=0;i<adults.length;i++){var a=adults[i];if(a.state==="gone"||!a.dsS||a.dsS==="loose"||a.air)continue;
        var al2=(a.x-o.pv[0])*o.d[0]+(a.y-o.pv[1])*o.d[1],lat=(a.x-o.pv[0])*o.d[1]-(a.y-o.pv[1])*o.d[0];if(al2<.25||Math.abs(lat)>o.w)continue;
        var down=a.dsS==="fallen",hp=down?.35:a.dsS==="cling"?1:1.5;if(Math.hypot(al2,down?.35:hp)>o.L)continue;
        if(!down&&free>=Math.atan2(al2,hp)){a.dsS="fallen";a.fallT=T;a.fdr=o.d[0]-o.d[1]>=0?1:-1;a.pin=true;a.hitBy=o;a.hitT=T;a.hitA=Math.atan2(al2,hp);a.hitM=Math.atan2(al2,.35);down=true;}
        if(down&&a.hitBy!==o&&tk==="scr"&&free>=Math.atan2(al2,.35)-.06){a.pin=true;a.hitBy=o;a.hitM=Math.atan2(al2,.35);a.hitA=a.hitM-.05;a.path=[];}   /* already on the floor when it arrives: it lands on them all the same */
        if(down&&tk==="scr"&&a.hitBy===o){a.dead=true;a.pin=true;}
        if(down&&tk!=="scr"&&Math.atan2(al2,.35)>free-.2)o.max=Math.min(o.max,Math.atan2(al2,.35));}
      // anything solid in the way: it stops on the nearest top edge it reaches
      /* the loose things in its way. What is light and standing is knocked flat in the direction it is falling and ends up underneath;
         what is heavy stops it, and it comes to rest across the top */
      if(!TPH[tk])for(var bk in PB){var pb=PB[bk];if(pb.free||pb.gone)continue;var bX=pb.x+pb.sx-o.pv[0],bY=pb.y+pb.sy-o.pv[1],bal=bX*o.d[0]+bY*o.d[1],blt=bX*o.d[1]-bY*o.d[0];if(bal<.25||bal>o.L||Math.abs(blt)>o.w+pb.rr*.5)continue;
        var bz=pb.z0+pb.dz,up9=pb.th<1,hb=bz+(up9?pb.h:.22),lmb=Math.atan2(bal,hb);if(Math.hypot(bal,hb)>o.L+.2&&up9)hb=Math.sqrt(Math.max(.05,o.L*o.L-bal*bal));if(free<lmb-.03)continue;
        if(up9&&pb.m<30){pb.t0=Math.min(pb.t0,td);pb.dx=o.d[0];pb.dy=o.d[1];pb.av=Math.max(pb.av,o.av*.8);hb=bz+.22;}var lm2=Math.atan2(bal,hb);if(lm2>free-.25)o.max=Math.min(o.max,lm2);}
      if(!TPH[tk])for(i=0;i<COL.length;i++){var q=COL[i];if(q.pb||q[5]===tk||(q[5]&&q[5].charAt(0)==="w"&&tk.charAt(0)==="w"))continue;var oth=q[5]&&TOPS[q[5]]?TOPS[q[5]].ang:0,hq=q[4]*Math.max(.12,Math.cos(oth)),mn=1e9,mx=-1e9,l0=1e9,l1=-1e9,cx2,cy2,k2;
        for(k2=0;k2<4;k2++){cx2=(k2&1?q[2]:q[0])-o.pv[0];cy2=(k2&2?q[3]:q[1])-o.pv[1];var av=cx2*o.d[0]+cy2*o.d[1],lv=cx2*o.d[1]-cy2*o.d[0];if(av<mn)mn=av;if(av>mx)mx=av;if(lv<l0)l0=lv;if(lv>l1)l1=lv;}
        if(mx<.2||l1<-o.w||l0>o.w||mn<-.05)continue;var dn=Math.max(.12,mn);if(Math.hypot(dn,hq)>o.L)continue;
        if(q[5]==="perf"){if(perfHit===null&&free>=Math.atan2(dn,hq))perfHit=T;if(perfHit===null)continue;hq=.35;}   // the performer is knocked down, and it ends up lying across them
        var lim=Math.atan2(dn,hq);if(free>=lim&&lim>free-.2)o.max=Math.min(o.max,lim);}}
    if(o.onW&&o.th>=o.max&&!o.hitW&&PCS[0].st===0){o.hitW=true;dsNow("crushD",R(.45,.65),3,3,R(.85,1.05));puffW(2.5,2.5,7,70,6);}
    if(TPH[tk]?o.land:o.th>=o.max){if(tk==="sb"&&!PB.sbh&&!o.brk&&o.av>.7){o.brk=1;if(RND()<.65&&pcAt(o.pv[0],o.pv[1]).st===0){pbAdd("sbh",o.pv[0]+o.d[0]*2.4,o.pv[1]+o.d[1]*2.4,.3,.6,3,2.2,o.d[0]*R(1.2,2.6)+R(-.5,.5),o.d[1]*R(1.2,2.6)+R(-.5,.5),R(.3,1));dsNow("crushE",.3,o.pv[0],o.pv[1],1.3);}}
      if(tk==="scr"&&SCK&&SCK.t<0&&o.av>.6){SCK.t=td;dsNow("gdeb"+(1+((RND()*2)|0)),.4,13.5,3,R(1.1,1.4));}
      if(o.av>.9&&o.pv&&!o.snd&&pcAt(o.pv[0],o.pv[1]).st===0&&!o.out){o.snd=true;impactCracks(o.pv[0]+o.d[0]*o.L*.9,o.pv[1]+o.d[1]*o.L*.9,o.L>3.3?7:3,o.L>3.3?2.4:1);if(o.L>3.3)impactCracks(o.pv[0]+o.d[0]*o.L*.5+o.d[1]*R(-1.5,1.5),o.pv[1]+o.d[1]*o.L*.5+o.d[0]*R(-1.5,1.5),4,1.4);var bigT=o.L>3.3,mT=TPH[tk]?TPH[tk][1]:20,vT=(o.av||1)*o.L*.6,lx=o.pv[0]+o.d[0]*o.L*.6,ly=o.pv[1]+o.d[1]*o.L*.6;if(inPoly(lx,ly)){var wT=mapPt(pcAt(lx,ly),lx,ly,0);fxBurst(wT[0],wT[1],wT[2],.5*mT*vT*vT,{mat:tk==="scr"||tk==="ph"||tk==="mon"?"glass":tk.charAt(0)==="w"||tk.charAt(0)==="d"?"wood":"light",up:.25});}   /* where it comes down, as big as the blow */dsNow(bigT?(RND()<.5?"crushA":"crushD"):(RND()<.5?"crushB":"crushE"),bigT?R(.6,.85):R(.25,.4),o.pv[0],o.pv[1],bigT?R(.8,1):R(1,1.3));}if(TPH[tk])o.land=0;else{o.th=o.max;o.av=o.av>1.1?-o.av*.24:0;}}o.ang=o.th||0;}
  clipsPhys(t);shapePhys(td,dq);shkAmp=amp;
  /* the tremor's random part: smooth noise, eased between random values 20 times a second, not a fresh number 40 times a second. Stepped values made the whole picture snap a few
     pixels on an uneven 2-1-2-1 frame rhythm at 60 fps, which read as stutter (Eric, 4 Dec 2026: "glitchy") */
  var jx=(sNoise(t*20,1.3)-.5)*2,jy=(sNoise(t*20,2.9)-.5)*2;
  if(QK===1){shkX=(Math.sin(t*17)*1.5+jx*.35)*amp;shkY=jy*.3*amp;}                                                                     // a long sideways sway
  else if(QK===2){var tb3=(t*2.6)%1;shkX=jx*.3*amp;shkY=(Math.exp(-tb3*7)*Math.cos(tb3*40)*2.4+jy*.25)*amp;}                            // heavy thumps from below
  else if(QK===3){shkX=(Math.cos(t*14)*1.25+jx*.3)*amp;shkY=(Math.sin(t*14)*.9+jy*.3)*amp;}                                             // rolling, round and round
  else if(QK===4){var pu=Math.pow(.5+.5*Math.sin(t*2.1+Math.sin(t*.9)*2),3)*2.2+.15;shkX=jx*pu*amp;shkY=jy*pu*amp;}                     // in waves: it eases, then comes back harder
  else if(QK===5){var lu=Math.exp(-((t*.55)%1)*6);shkX=((sNoise(t*25,.7)-.5)*.9+lu*Math.sin(t*23)*2.6)*amp;shkY=(sNoise(t*25,3.7)-.5)*.9*amp;}   // a fine hard buzz, with sudden lurches
  else{shkX=jx*amp;shkY=jy*amp;}
}
/* the cracks across a slab. Drawn with the floor, and drawn again over whatever lies flat on the floor (the timeline's tracks and clips):
   a crack runs through what is laid on the floor, it is not hidden by it. Things standing on the floor (people, furniture) still cover them */
function crackLines(pc,td,cpg){var k,i;
  for(k=0;k<pc.h.length;k++){var hl=pc.h[k],gp=hl.abs?clamp((td-hl.abs)/hl.dur,0,1):clamp((cpg-hl.d)/hl.g,0,1);if(gp<=0)continue;
      var Lh=gp*(hl.length-1),hn=Math.floor(Lh),fr=Lh-hn,ca9=hl.al*(hl.abs?.8:.4+.45*cpg),sp9=Math.max(1,Math.round(hl.length*.4)),pt9=[];
      for(i=0;i<=hn;i++)pt9.push(P(hl[i][0],hl[i][1],0));if(fr>0&&hn<hl.length-1)pt9.push(P(hl[hn][0]+(hl[hn+1][0]-hl[hn][0])*fr,hl[hn][1]+(hl[hn+1][1]-hl[hn][1])*fr,0));
      // wide and open where it started, a hairline at the tip
      var h1=pt9.slice(0,sp9+1),h2=pt9.slice(sp9);if(h1.length>1){if(hl.w>1){g.strokeStyle="rgba(0,0,0,.9)";g.lineWidth=hl.w*(1.3+gp);path(h1,false);g.stroke();}st(ca9,false,hl.w*(.7+.4*gp));path(h1,false);g.stroke();}
      if(h2.length>1){st(ca9*.7,false,Math.max(.5,hl.w*.45));path(h2,false);g.stroke();}}}
var CLPOLY=[];
/* the outline of a set of screen points (gift wrapping): a clip's silhouette */
function hull2(pts){var o=[],i,p=0,q,n=pts.length;for(i=1;i<n;i++)if(pts[i][0]<pts[p][0])p=i;var s0=p,g9=0;do{o.push(pts[p]);q=(p+1)%n;for(i=0;i<n;i++){var cr=(pts[q][0]-pts[p][0])*(pts[i][1]-pts[p][1])-(pts[q][1]-pts[p][1])*(pts[i][0]-pts[p][0]);if(cr<0)q=i;}p=q;}while(p!==s0&&++g9<n+1);return o;}
/* cracks over the timeline's tracks, never over a clip: the clips are frosted glass, so under them the crack shows only as a faint blur (Eric, 3 Dec 2026) */
function crackOverlay(){if(DS===null)return;var td=T-DS,n,pc,k;for(n=0;n<9;n++){pc=PCS[n];if(pc.st===2||!pc.h||!(pc.cg>0||pc.h.some(function(l){return l.abs&&td>l.abs;})))continue;PS(pc.i);gx=gy=0;zo=0;tp=null;g.globalAlpha=1;
  var fp=[P(9.6,2.9,0),P(18.4,2.9,0),P(18.4,8.6,0),P(9.6,8.6,0)];
  g.save();g.beginPath();fp.forEach(function(q,i){if(i)g.lineTo(q[0],q[1]);else g.moveTo(q[0],q[1]);});g.closePath();
  for(k=0;k<CLPOLY.length;k++){var cq=CLPOLY[k];g.moveTo(cq[0][0],cq[0][1]);for(var m=1;m<cq.length;m++)g.lineTo(cq[m][0],cq[m][1]);g.closePath();}
  g.clip("evenodd");crackLines(pc,td,clamp(pc.cg||0,0,1));g.restore();
  if(CLPOLY.length){g.save();g.beginPath();for(k=0;k<CLPOLY.length;k++){var cp=CLPOLY[k];g.moveTo(cp[0][0],cp[0][1]);for(var m2=1;m2<cp.length;m2++)g.lineTo(cp[m2][0],cp[m2][1]);g.closePath();}g.clip("nonzero");g.globalAlpha=.16;crackLines(pc,td,clamp(pc.cg||0,0,1));g.filter="none";g.globalAlpha=1;g.restore();}}
  unclip();pf=-1;}   /* only over the floor timeline's footprint: elsewhere what stands on the floor must keep covering them */
function floorPieces(t){
  var td=t-DS,ord=[0,1,2,3,4,5,6,7,8].sort(function(a,b){return (PCS[a].c[0]+PCS[a].c[1])-(PCS[b].c[0]+PCS[b].c[1]);}),n,i,k,pc,tp,bt,a;
  /* painted nearest last. The line of sight runs along (1,1,1), so what is nearer has the larger x+y+z: sorting by x+y alone (where each slab
     started) painted a piece that had dropped far in front over one barely fallen behind it, and every shard of a shattered slab was painted
     as one block in the order it was made, so pieces flicked in front of one another as they fell (Eric, 4 Dec 2026: "glitchy floor bits").
     Every whole slab and every shard is one item, sorted by where its middle is now. */
  var IT=[];FPC=[];
  for(n=0;n<9;n++){pc=PCS[ord[n]];if(pc.z<-60&&!(pc.shG&&pc.sh.some(function(S){return S.L&&S.L.z>-60;})))continue;   /* a broken slab is drawn while any of its pieces is still in view */
    var shd0=pc.st===2&&pc.sh;if(shd0&&pc.t2===undefined)pc.t2=td;
    if(td>pc.tb&&!pc.done)pc.done=true;   /* the dust and chips of a slab letting go come from the structure (strGone), at the moment it goes */
    if(shd0){for(k=0;k<pc.sh.length;k++){var Lk=shardL(pc,pc.sh[k],td),ck=shardMid(pc.sh[k],Lk);IT.push({pc:pc,s:k,L:Lk,d:ck[0]+ck[1]+ck[2]});}}
    else{var cw=mapPt(pc,pc.c[0],pc.c[1],0);IT.push({pc:pc,s:-1,d:cw[0]+cw[1]+cw[2]+n*1e-6});}}
  IT.sort(function(a,b){return a.d-b.d;});
  for(n=0;n<IT.length;n++){pc=IT[n].pc;PS(pc.i);g.shadowBlur=0;
    if(IT[n].s>=0){var sq=shardDraw(pc.sh[IT[n].s],IT[n].L);FPC.push({d:IT[n].d,q:sq,bb:bbOf(sq[0].concat(sq[1]))});continue;}
    tp=pc.j.map(function(q){return P(q[0],q[1],0);});bt=pc.j.map(function(q){return P(q[0],q[1],-.45);});if(!stands(pc))FPC.push({d:IT[n].d,q:[tp,bt],bb:bbOf(tp.concat(bt))});
    {g.fillStyle="#050506";path(bt,true);g.fill();path(tp,true);g.fill();fl(.025);g.fill();
    fl(.13);if(!lite)for(i=0;i<dots.length;i++)if(dots[i][2]===pc.i){a=P(dots[i][0],dots[i][1],0);g.fillRect(a[0]-.6,a[1]-.6,1.2,1.2);}
    // cracks open along the inside edges shortly before the slab lets go; the true edge of the floor is always drawn
    var cr=pc.dmg||0;
    var cpg=clamp(pc.cg||0,0,1);   /* the cracks across it grow with the damage to the edges holding it (structure.js) */
    crackLines(pc,td,cpg);}
    for(k=0;k<tp.length;k++){var k2=(k+1)%tp.length,q=pc.j[k];
      var ce=q[3]?sm(pc.rv[k],pc.rv[k]+.18,td):1,cp9=sm(pc.rv[(k+tp.length-1)%tp.length],pc.rv[(k+tp.length-1)%tp.length]+.18,td);
      if(q[3]){if(ce>0){st(.2*ce);line(bt[k],bt[k2]);st(.85*ce,false,1+cr*.3);line(tp[k],tp[k2]);}}
      else{st(.22);line(bt[k],bt[k2]);glow(.5);st(.75,false,1.2);line(tp[k],tp[k2]);glow(0);}
      if(q[2]&&(ce>0||!q[3]||!pc.j[(k+tp.length-1)%tp.length][3])){st(.22*(q[3]&&pc.j[(k+tp.length-1)%tp.length][3]?Math.min(ce,cp9):1));line(tp[k],bt[k]);}}
  }
  for(n=9;n<PCS.length;n++){pc=PCS[n];if(td>pc.tb&&!pc.done){pc.done=true;pf=n;dsNow(["crushB","crushD","crushE"][(RND()*3)|0],R(.28,.5),pc.c[0],pc.c[1],R(.8,1.25));   /* sounded as it actually goes (it used to be scheduled in advance) */
    var wE=mapPt(pc,pc.c[0],pc.c[1],pc.cz+.4);fxBurst(wE[0],wE[1],wE[2],4000,{mat:"stone",up:.6});fxPlume(wE[0],wE[1],wE[2],.6,1.4,6);}}
  unclip();pf=-1;
}
var chips=[],dust=[],grit=[];
function gritAt(x,y,n,sp,gy){if(lite)n=Math.ceil(n/3);var i;for(i=0;i<n&&grit.length<520;i++)grit.push({x:x+R(-4,4),y:y+R(-3,3),vx:R(-1,1)*sp,vy:R(-1.2,.2)*sp,t:T,life:R(.7,1.9),sz:R(.5,1.5),gy:gy});
  if(!lite)for(i=0;i<n*.7&&grit.length<700;i++)grit.push({x:x+R(-7,7),y:y+R(-5,4),vx:R(-1,1)*sp*.45,vy:R(-.9,.1)*sp*.45,t:T,life:R(1.5,3.1),sz:R(.6,1.2),gy:gy,m:1,ph:R(0,TAU)});}   /* grains that drop, and a finer dust that hangs and drifts */
