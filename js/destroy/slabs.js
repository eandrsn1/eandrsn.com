"use strict";
/* destroy: slabs, escalator pieces, reshape(), hulls, timeline clips as bodies, topplers */
/* ---------- type "destroy" ----------
   About twenty seconds: a tremor, the lights flicker and die, the music winds down, people go over, the escalators sag and tear away,
   and the floor cracks into nine slabs that tilt and drop one after another, taking everything standing on them. Nothing is left;
   only a refresh brings it back. Every point that is drawn is carried by whichever slab it stands on, so things fall as solid objects. */
var PF=[-1,0,1,2,0,7,8,4,-1],PCS=[
  {p:[[0,0],[7,0],[6.8,4.2],[7.2,8.6],[3.4,9.1],[0,8.8]],tb:13.6},                                              // 0 green screen and camera
  {p:[[7,0],[19.2,0],[19.6,3],[13.2,3.3],[6.9,2.9]],tb:10.6},                                                   // 1 the big screen
  {p:[[6.9,2.9],[13.2,3.3],[19.6,3],[20.4,8.4],[13.5,8.9],[7.2,8.6],[6.8,4.2]],tb:16.3},                        // 2 the timeline
  {p:[[19.2,0],[27,0],[27,8],[23.5,8.6],[20.4,8.4],[19.6,3]],tb:9},                                             // 3 back right
  {p:[[27,8],[30.5,8],[30.5,12],[27,12],[23.8,12.3],[23.5,8.6]],tb:7.6},                                        // 4 the phone
  {p:[[0,8.8],[3.4,9.1],[7.2,8.6],[8.3,12.6],[4,16],[0,16]],tb:17.2},                                           // 5 left
  {p:[[7.2,8.6],[13.5,8.9],[20.4,8.4],[23.5,8.6],[23.8,12.3],[19,12.2],[17.2,12.9],[11.3,12.8],[8.3,12.6]],tb:15}, // 6 the middle
  {p:[[8.3,12.6],[11.3,12.8],[17.2,12.9],[18.3,19],[4,19],[4,16]],tb:12.2},                                     // 7 the desk
  {p:[[17.2,12.9],[19,12.2],[23.8,12.3],[27,12],[27,19],[18.3,19]],tb:6.2},                                     // 8 the 3D corner
];
// each escalator snaps into a random number of lengths, two to six, cut between steps; e: 0 the way up, 1 the way down. y0..y1 in the escalator's own measure
var ESEG=[[],[]];[[0,4.4,7.2],[1,3.4,5.6]].forEach(function(d){var e=d[0],n=2+((RND()*5)|0),pool=[16.5,17,17.5,18,18.5,19,19.5,20,20.5,21],cuts=[],k;
  while(cuts.length<n-1)cuts.push(pool.splice((RND()*pool.length)|0,1)[0]);cuts.sort(function(a,b){return a-b;});cuts.unshift(14.4);cuts.push(22.5);
  for(k=0;k<n;k++){var m=(Math.max(16,cuts[k])+Math.min(22,cuts[k+1]))/2,pc={p:null,e:e,y0:cuts[k],y1:cuts[k+1],c:[e?21.1:1.8,e?16-m:m],cz:-(m-16)*4/6,sag:d[1],tb:d[2]+RND()*2.2+(k===0?1.1:0)};ESEG[e].push(pc);PCS.push(pc);}});
function escPc(e,ly){var a=ESEG[e],i;for(i=0;i<a.length-1;i++)if(ly<a[i].y1)break;return a[i];}
(function(){function onEdge(x,y){for(var i=0,j=floor.length-1;i<floor.length;j=i++){var a=floor[i],b=floor[j],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=clamp(((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/(l*l),0,1);if(Math.hypot(a[0]+(b[0]-a[0])*u-x,a[1]+(b[1]-a[1])*u-y)<.02)return true;}return false;}
  PCS.forEach(function(pc,pi){pc.st=0;pc.z=0;pc.ax=0;pc.ay=0;pc.ox=0;pc.oy=0;if(pc.cz===undefined)pc.cz=0;pc.wx=(rnd(pi*7.3+1)-.5)*.9;pc.wy=(rnd(pi*3.9+2)-.5)*.9;pc.dx=(rnd(pi*5.1+3)-.5)*.8;pc.dy=(rnd(pi*9.7+4)-.5)*.8;if(!pc.p)return;
    var cx=0,cy=0;pc.p.forEach(function(q){cx+=q[0];cy+=q[1];});pc.c=[cx/pc.p.length,cy/pc.p.length];
    // a ragged outline: straight where it is the edge of the floor, broken where it is a crack. j: [x,y,isCorner,nextEdgeIsCrack]
    pc.j=[];pc.p.forEach(function(a,k){var b=pc.p[(k+1)%pc.p.length],crack=!(onEdge(a[0],a[1])&&onEdge(b[0],b[1])&&onEdge((a[0]+b[0])/2,(a[1]+b[1])/2)),l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=crack?Math.max(2,Math.ceil(l/.9)):1,m;
      pc.j.push([a[0],a[1],1,crack]);for(m=1;m<n;m++){var u=m/n,o=(rnd(a[0]*3.1+a[1]*7.7+b[0]*1.3+m*2.9)-.5)*.42;pc.j.push([a[0]+(b[0]-a[0])*u-(b[1]-a[1])/l*o,a[1]+(b[1]-a[1])*u+(b[0]-a[0])/l*o,0,crack]);}});});
  // hairline cracks that creep in from the broken edges of each slab before it goes
  PCS.forEach(function(pc,pi){if(!pc.p)return;pc.h=[];var cr=pc.j.filter(function(q){return q[3]&&!q[2];}),m,k;
    for(m=0;m<7&&cr.length;m++){var q=cr[Math.floor(rnd(pi*11.3+m*5.7)*cr.length)],an=Math.atan2(pc.c[1]-q[1],pc.c[0]-q[0])+(rnd(pi+m*3.3)-.5)*1.5,x=q[0],y=q[1],ln=[[x,y]],nn=3+Math.floor(rnd(m*7.1+pi)*5);
      for(k=0;k<nn;k++){an+=(rnd(pi*2.1+m*4.3+k*9.1)-.5)*1.3;var st2=.35+rnd(k*3.3+m)*.6;x+=Math.cos(an)*st2;y+=Math.sin(an)*st2;if(!inP(pc.p,x,y))break;ln.push([x,y]);
        if(k===1&&rnd(m*13.7+pi)>.45){var a2=an+(rnd(m+pi*5)<.5?1:-1)*.9,bx2=x+Math.cos(a2)*.5,by2=y+Math.sin(a2)*.5;if(inP(pc.p,bx2,by2))pc.h.push([[x,y],[bx2,by2],[bx2+Math.cos(a2+.4)*.4,by2+Math.sin(a2+.4)*.4]]);}}
      if(ln.length>1)pc.h.push(ln);}});
  PCS.forEach(function(pc,i){pc.i=i;});dots.forEach(function(d){d[2]=pcAt(d[0],d[1]).i;});})();
function inP(pl,x,y){var k=false;for(var i=0,j=pl.length-1;i<pl.length;j=i++){var a=pl[i],b=pl[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])k=!k;}return k;}
/* the floor never breaks the same way twice. Before anything moves, the lines it will part along are redrawn: every junction shifts,
   every break is given a fresh ragged course (the same on both sides, so the two pieces fit), and each piece is told how it will come apart
   when it goes: in one lump, snapped in two, or shattered into several shards of whatever shape the cuts make, each with its own drift and spin. */
function clipPoly(pts,px,py,nx,ny){var out=[],i,n=pts.length;for(i=0;i<n;i++){var a=pts[i],b=pts[(i+1)%n],da=(a[0]-px)*nx+(a[1]-py)*ny,db=(b[0]-px)*nx+(b[1]-py)*ny;if(da>=0)out.push(a);if((da>=0)!==(db>=0)){var u=da/(da-db);out.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]);}}return out;}
function polyArea(p){var a=0,i;for(i=0;i<p.length;i++){var q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1];}return Math.abs(a)/2;}
function polyC(p){var x=0,y=0,i;for(i=0;i<p.length;i++){x+=p[i][0];y+=p[i][1];}return [x/p.length,y/p.length];}
function reshape(){
  function onE(x,y){for(var i=0,j=floor.length-1;i<floor.length;j=i++){var a=floor[i],b=floor[j],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=clamp(((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/(l*l),0,1);if(Math.hypot(a[0]+(b[0]-a[0])*u-x,a[1]+(b[1]-a[1])*u-y)<.02)return true;}return false;}
  var mv={},jg={},salt=RND()*100,pi;
  for(pi=0;pi<9;pi++)PCS[pi].p.forEach(function(v){var key=v[0]+","+v[1];if(mv[key])return;var nx=v[0],ny=v[1];
    if(onE(nx,ny)){if(onE(nx+.3,ny)&&onE(nx-.3,ny))nx+=nx>18.5&&nx<20&&ny===0?R(-1.4,.9):R(-1.4,1.4);else if(onE(nx,ny+.3)&&onE(nx,ny-.3))ny+=R(-1.4,1.4);if(!onE(nx,ny)){nx=v[0];ny=v[1];}}
    else{nx+=R(-1.3,1.3);ny+=ny>12&&ny<13.2?R(-1.2,.4):R(-1.3,1.3);}
    /* keep the breaks clear of the speaker and the TV corner (10 Dec 2026): a heavy thing standing across a break slid down past the piece still standing
       when its own piece went. The break between the green screen and the Work screen stays left of the speaker; the one between the green screen
       and the left piece stays behind the TV and the sofa. Only clamps where the drawn value lands, so the random stream is unchanged */
    if(key==="7,0"||key==="6.9,2.9")nx=Math.min(nx,SPK.x-.75);
    if(key==="0,8.8")ny=Math.min(ny,8.1);if(key==="3.4,9.1")ny=Math.min(ny,8.6);   /* (the DVD bookcase by the TV starts at y 8.6) */
    mv[key]=[nx,ny];});
  for(pi=0;pi<9;pi++){var pc=PCS[pi];pc.p=pc.p.map(function(v){return mv[v[0]+","+v[1]].slice();});pc.c=polyC(pc.p);pc.j=[];
    pc.p.forEach(function(a,k){var b=pc.p[(k+1)%pc.p.length],crack=!(onE(a[0],a[1])&&onE(b[0],b[1])&&onE((a[0]+b[0])/2,(a[1]+b[1])/2)),l=Math.hypot(b[0]-a[0],b[1]-a[1]),fw=a[0]<b[0]||(a[0]===b[0]&&a[1]<b[1]),A=fw?a:b,B=fw?b:a,key=A[0]+","+A[1]+">"+B[0]+","+B[1],m;
      pc.j.push([a[0],a[1],1,crack]);if(!crack)return;
      if(!jg[key]){var n=Math.max(2,Math.ceil(l/R(.45,1))),arr=[],o=0;for(m=1;m<n;m++){o=o*.35+R(-.42,.42)+(RND()<.12?R(-.5,.5):0);arr.push([m/n+R(-.25,.25)/n,o]);}jg[key]=arr;}   // one ragged line for the pair of them
      var arr2=jg[key],dx=(B[0]-A[0]),dy=(B[1]-A[1]),pts=arr2.map(function(q){return [A[0]+dx*q[0]-dy/l*q[1],A[1]+dy*q[0]+dx/l*q[1],0,crack];});if(!fw)pts.reverse();pts.forEach(function(q){pc.j.push(q);});});
    // how it comes apart
    var mode=RND(),cuts=mode<.2?0:mode<.45?1:mode<.8?2+((RND()*2)|0):4+((RND()*2)|0),sh=[pc.j.map(function(q){return [q[0],q[1]];})],c2,spread=mode<.45?R(.2,.7):mode<.8?R(.5,1.3):R(.2,.6),k2;
    var cm=RND(),cc0=polyC(sh[0]),cpx=cc0[0]+R(-1.6,1.6),cpy=cc0[1]+R(-1.6,1.6),can=R(0,Math.PI);
    if(cuts>1&&cm<.6){   // from one point outwards, like a dropped plate; or in parallel strips, like planks
      for(c2=0;c2<Math.min(cuts,4);c2++){var an2=cm<.33?can+c2*Math.PI/Math.min(cuts,4)+R(-.25,.25):can+R(-.08,.08),qx2=cm<.33?cpx:cc0[0]+Math.cos(can+Math.PI/2)*(c2-(Math.min(cuts,4)-1)/2)*R(1.1,1.9),qy2=cm<.33?cpy:cc0[1]+Math.sin(can+Math.PI/2)*(c2-(Math.min(cuts,4)-1)/2)*R(1.1,1.9),nw=[];
        sh.forEach(function(T0){var A1=clipPoly(T0,qx2,qy2,Math.cos(an2+Math.PI/2),Math.sin(an2+Math.PI/2)),B1=clipPoly(T0,qx2,qy2,-Math.cos(an2+Math.PI/2),-Math.sin(an2+Math.PI/2));if(A1.length>2&&B1.length>2&&polyArea(A1)>.5&&polyArea(B1)>.5){nw.push(A1);nw.push(B1);}else nw.push(T0);});sh=nw;}cuts=0;}
    for(c2=0;c2<cuts;c2++){var bi=0;for(k2=1;k2<sh.length;k2++)if(polyArea(sh[k2])>polyArea(sh[bi]))bi=k2;var T0=sh[bi],cc=polyC(T0),an=R(0,Math.PI),px=cc[0]+R(-.9,.9),py=cc[1]+R(-.9,.9),A1=clipPoly(T0,px,py,Math.cos(an),Math.sin(an)),B1=clipPoly(T0,px,py,-Math.cos(an),-Math.sin(an));
      if(A1.length>2&&B1.length>2&&polyArea(A1)>.8&&polyArea(B1)>.8)sh.splice(bi,1,A1,B1);}
    pc.sh=sh.length>1?sh.map(function(pts){var c=polyC(pts),ox=c[0]-pc.c[0],oy=c[1]-pc.c[1],ol=Math.hypot(ox,oy)||1;return {pts:pts,c:c,dv:[ox/ol*spread*R(.3,1.2)+R(-.3,.3),oy/ol*spread*R(.3,1.2)+R(-.3,.3),R(-.9,.5)],w:[R(-.7,.7)*(mode>.8?1.5:1),R(-.7,.7)*(mode>.8?1.5:1)],lag:RND()<.3?R(.05,.35):0};}).sort(function(a,b){return (a.c[0]+a.c[1])-(b.c[0]+b.c[1]);}):null;pc.t2=undefined;}
  for(pi=0;pi<9;pi++)PCS[pi].pj=PCS[pi].j.map(function(q){return [q[0],q[1]];});
  ADJ=[];for(pi=0;pi<9;pi++){ADJ[pi]=[];for(var pk=0;pk<9;pk++){if(pk===pi)continue;var sh9=0;PCS[pi].p.forEach(function(v){PCS[pk].p.forEach(function(w){if(v[0]===w[0]&&v[1]===w[1])sh9++;});});if(sh9>=2)ADJ[pi].push(PCS[pk]);}}
  dots.forEach(function(d){d[2]=pcAt(d[0],d[1]).i;});}
/* one shard: where it is (its own falling body, or, before it has one, its slab's path), its middle in the room, and drawing it */
function shardL(pc,S,td){var tt0=td-pc.t2,tt=Math.max(0,tt0-S.lag);return S.L||{c:S.c,cz:0,ax:S.w[0]*tt,ay:S.w[1]*tt,ox:S.dv[0]*tt,oy:S.dv[1]*tt,z:S.dv[2]*tt+(tt0-tt)*1.2};}
function shardMid(S,L){var x=0,y=0,k;for(k=0;k<S.pts.length;k++){x+=S.pts[k][0];y+=S.pts[k][1];}k=S.pts.length||1;return mapPt(L,x/k,y/k,-.2);}
function shardDraw(S,L){var k,q,tp2=[],bt2=[],svo=pfo;if(S.L)pfo=IDP;
  for(k=0;k<S.pts.length;k++){q=mapPt(L,S.pts[k][0],S.pts[k][1],0);tp2.push(P(q[0],q[1],q[2]));q=mapPt(L,S.pts[k][0],S.pts[k][1],-.45);bt2.push(P(q[0],q[1],q[2]));}pfo=svo;
  g.fillStyle="#050506";path(bt2,true);g.fill();st(.2);g.stroke();path(tp2,true);g.fill();fl(.025);g.fill();st(.75,false,1.1);g.stroke();st(.2);for(k=0;k<tp2.length;k+=3)line(tp2[k],bt2[k]);return [tp2,bt2];}
function shards(pc,td){var tt0=td-pc.t2,n,k,q;for(n=0;n<pc.sh.length;n++){var S=pc.sh[n],tt=Math.max(0,tt0-S.lag),L=S.L||{c:S.c,cz:0,ax:S.w[0]*tt,ay:S.w[1]*tt,ox:S.dv[0]*tt,oy:S.dv[1]*tt,z:S.dv[2]*tt+(tt0-tt)*1.2},tp2=[],bt2=[];   /* S.L: the piece's own falling body (structure.js) */   // a shard that hangs on a moment longer is left behind, higher up
    var svo=pfo;if(S.L)pfo=IDP;   /* a piece with its own body is already placed in the room: drawing it through its slab as well made it orbit the slab */
    for(k=0;k<S.pts.length;k++){q=mapPt(L,S.pts[k][0],S.pts[k][1],0);tp2.push(P(q[0],q[1],q[2]));q=mapPt(L,S.pts[k][0],S.pts[k][1],-.45);bt2.push(P(q[0],q[1],q[2]));}pfo=svo;
    g.fillStyle="#050506";path(bt2,true);g.fill();st(.2);g.stroke();path(tp2,true);g.fill();fl(.025);g.fill();st(.75,false,1.1);g.stroke();st(.2);for(k=0;k<tp2.length;k+=3)line(tp2[k],bt2[k]);}}
function pcAt(x,y){if(y>16.01&&x<4)return escPc(0,y);if(y<-.01)return escPc(1,16-y);var i,b=0,bd=1e9,d;for(i=0;i<9;i++)if(inP(PCS[i].pj||PCS[i].p,x,y))return PCS[i];
  for(i=0;i<9;i++){d=Math.hypot(PCS[i].c[0]-x,PCS[i].c[1]-y);if(d<bd){bd=d;b=i;}}return PCS[b];}
// things solid enough to grab: [x, y, height of the handhold]
var ANC=[[12.2,15.3,.9],[16.2,15.2,.9],[14.2,13.3,.9],[10.1,1.25,.9],[16.9,1.25,.9],[13.5,1.3,.9],[28,9.5,.6],[29.5,9.5,.6],[4.5,10.05,1],[1.05,14.3,.9],[2.55,14.3,.9],[20.35,1.75,.9],[21.85,1.75,.9],
  [6.3,18.7,1.2],[7.7,18.7,1.2],[26.7,1.8,1.2],[26.7,3.2,1.2],[7,4.5,.3],[7,7,.3],[20,4.5,.3],[20,7,.3],[11,8.5,.3],[16,8.5,.3],[20.1,14.7,.2],[23,17.4,.2],[6.2,3,.9],[6.2,6,.9]];
/* what is solid. Each thing in the room has a hull the size and shape of what is drawn: boxes [x0,y0,x1,y1,height, toppler it belongs to].
   Falling things come to rest against them, people sliding across a slab are stopped by them, and people running for cover go round them. */
/* the clips on the floor timeline are loose objects in their own right, picture and sound alike. Each has a weight in proportion to its length.
   In the tremor they rattle, hop and creep; they knock into one another and share the blow by weight; they grip the floor until it leans
   past what friction will hold, then slide, pile up against each other, and go over the edge. When their slab breaks away they come apart
   from it one by one and fall as separate plates, each turning and drifting its own way, the short light ones slower than the long heavy ones.
   Anything the big screen has landed on stays pinned under it. */
var clipB=null,clPrev=0;
function mapPt(pc,x,y,z){var X1=x-pc.c[0],Y1=y-pc.c[1],Z1=z-pc.cz,ca=Math.cos(pc.ax),sa=Math.sin(pc.ax),cb=Math.cos(pc.ay),sb=Math.sin(pc.ay),Y2=Y1*ca-Z1*sa,Z2=Y1*sa+Z1*ca;return [pc.c[0]+X1*cb+Z2*sb+pc.ox,pc.c[1]+Y2+pc.oy,-X1*sb+Z2*cb+pc.z+pc.cz];}
/* clipsPhys now lives in destroy/bodies.js: the clips are rigid bodies in the solver. */
var COL=[];
function hulls(){var a=roll.act,c=[
    [12.2,13.5,14.8,14.6,.9],[12.75,13.7,14.25,13.8,2.08],[15.05,13.65,15.85,14.45,.72],[13.2,14.75,13.85,15.5,1.65],     // desk, its monitor, the drawer and lamp, him in his chair
    [7.5,4.0,19.5,6.55,.34],                                                                                              // the raised clips of the timeline
    [9.5,.2,17.5,.5,5.2,"scr"],                                                                                           // the big screen
    [27.6,8.15,29.9,8.75,.35],[27.9,8.3,29.6,8.5,3.45,"ph"],                                                              // phone plinth, phone
    [2.2,6.1,2.6,6.5,2.5,"sb"],                                                                                          // softbox stand (the crew monitor was removed, Eric 10 Dec 2026)
    [.5,.3,5.5,.5,4,"w1"],[.3,.5,.5,5.5,4,"w2"],                                                                          // the two green walls
    [1.1,14.4,1.3,16,.95],[2.3,14.4,2.5,16,.95],[20.4,0,20.6,1.6,.95],[21.6,0,21.8,1.6,.95],                              // escalator newels
    [6.8,17.9,8,18,2.3,"d1"],[26.9,2.8,27,4,2.3,"d2"],[6.78,.6,8.22,1.85,2.35],   // ... the speaker between the green screen and the Work screen
    [.35,9.765,.74,11.605,.6],[.43,9.505,.6,11.865,2.03],[2.6,9.485,3.58,11.885,.9],[.3,8.6,.58,9.4,1.3],[1.2,10.235,1.65,11.135,.42]];   // ... and the DVD bookcase   // ... and the TV corner: bench, TV, couch
  if(a===1)c.push([2.8,2.75,4.75,4.1,.95]);else if(a===7)c.push([2.2,2.3,3.3,3.5,1],[4.1,2.3,5.2,3.5,1],[3.35,2.55,4.05,3.25,.42]);
  else{c.push([3.45,2.35,3.95,2.85,1.6,"perf"]);if(a===0)c.push([2.75,3.5,3.35,3.9,.34],[4.05,2.75,4.25,2.95,1.36]);if(a===2)c.push([4.5,2.15,5.2,2.55,.62]);}
  ["cam","cam2"].forEach(function(k){var o=TOPS[k];if(o&&o.pv)c.push([o.pv[0]-.6,o.pv[1]-.45,o.pv[0]+.6,o.pv[1]+.45,2.05,k]);});
  c.forEach(function(q){q[6]=pcAt((q[0]+q[2])/2,(q[1]+q[3])/2).i;});COL=c;}
function solidAt(x,y,pi){for(var i=0;i<COL.length;i++){var q=COL[i];if(!q.pb&&q[6]===pi&&q[4]>=.3&&x>q[0]-.2&&x<q[2]+.2&&y>q[1]-.2&&y<q[3]+.2&&!(q[5]&&TOPS[q[5]]&&TOPS[q[5]].ang>.6))return true;}return false;}
var TOPS={},perfHit=null,dollyT=0;function tA(k){var o=TOPS[k];return o&&!(FB[k]&&FB[k].M)?o.ang:0;}   /* the angle the drawing turns it by; 0 for the ones drawn straight from their solver body */
function dth0(){var du=(T*.045)%1,dd=du<.5?ease(clamp(du*2.4-.1,0,1)):ease(clamp((1-du)*2.4-.1,0,1));return (84-22*dd)*Math.PI/180;}
/* how people try to live through it. Each has their own nerve: how soon they notice the floor going, whether they freeze, how sure-footed they are.
   When the slab under them starts to crack they look for a neighbouring slab that will hold longer and run for the shared edge.
   If both sides are still level they simply cross. If their own slab is already dropping they jump for it: a short drop is a clean landing,
   a bigger one leaves them hanging from the edge by their hands, to haul themselves up or lose their grip, and too far is a fall. */
var IDP={c:[0,0],cz:0,ax:0,ay:0,ox:0,oy:0,z:0};
function eT(t){if(DS===null||t<DS+2.7)return t;return DS+2.7+(1-Math.exp(-(t-DS-2.7)*2.6))/2.6;}   // the escalators lose power with the lights: the steps coast to a stop
