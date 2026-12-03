"use strict";
/* destroy: why the floor breaks, and when.

   Each of the nine floor slabs is held up along its edges: by the building along the outer rim of the room, and by its neighbours along every
   ragged edge it shares with one (a joint). A slab's weight (its own, what stands on it, anyone on it, a slab hanging from it) is shared out
   over whatever of its edges still hold, per metre of edge. The quake makes all of that worse, more and more as it goes on (QDYN).
   When the load per metre on an edge passes what that edge can take, it starts to crack, faster the further over it is (damage D, 0 to 1).
   At 1 it has gone: the slabs either side lose that much support, so their other edges take more, and the failure runs on through the room.
   A heavy blow on a slab (something landing on it) cracks the edges nearest to it. When a slab has lost more than half of what held it,
   it lets go: it swings down from the strongest edge it has left (if the slab on the other side still stands) or drops. Hanging from a
   neighbour, its whole weight is on that one edge, which then tears.

   How strong each edge is comes from the kind of collapse drawn for this run (destroy() sets a planned order, pc.tb): each edge is made
   just strong enough to last until about then under the planned load, with every edge a little different and some weak spots. What actually
   happens depends on the load, so things landing, people crowding, a neighbour going early or a slab hanging from another change it.
   pc.tb is no longer a timer: until the slab goes it is the forecast of when it will (people read it as a sense of danger), afterwards it is
   when it went.

   One thing is not physics: Eric's escape. The slabs on his route and the last slab hold (their edges stop just short of breaking) until he is
   off them; then they go at once, already overloaded. */
var STR=null,SELFM=120,ZLEAD=.7;
function QDYN(td){var u=Math.max(0,td)/6;return 1+1.2*u*u;}   /* (squares are written out: Math.pow can come out a hair different once the browser optimises it, which would make a replay drift) */   /* how much the quake multiplies the load on every edge, growing as it goes on */
function jointOf(a,b){if(!STR)return null;var k=a.i<b.i?a.i+"_"+b.i:b.i+"_"+a.i;return STR.jk[k]||null;}
function strInit(){var i,k,pc,J={},jl=[],S=[],gT=HERO.gT||16.7;
  for(i=0;i<9;i++){pc=PCS[i];var area=polyArea(pc.j),rim=0;S[i]={pc:pc,area:area,W0:area*SELFM*GRAV,sup:[],rimLen:0,rimD:0,rimCap:0,len0:0,live:0,hang:0,first:false};
    for(k=0;k<pc.j.length;k++){var a=pc.j[k],b=pc.j[(k+1)%pc.j.length],el=Math.hypot(b[0]-a[0],b[1]-a[1]);if(el<1e-4)continue;
      if(!a[3]){S[i].rimLen+=el;continue;}
      var mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,nx=(b[1]-a[1])/el*.35,ny=-(b[0]-a[0])/el*.35,ox=mx+nx,oy=my+ny;if(inP(pc.p,ox,oy)){ox=mx-nx;oy=my-ny;}
      var N=inPoly(ox,oy)?pcAt(ox,oy):null;if(!N||N===pc||N.i>=9){S[i].rimLen+=el;continue;}
      var key=pc.i<N.i?pc.i+"_"+N.i:N.i+"_"+pc.i,jj=J[key];if(!jj){jj=J[key]={a:Math.min(pc.i,N.i),b:Math.max(pc.i,N.i),len:0,D:0,failed:false,segs:[],lastSnd:0,f0:0};jl.push(jj);}
      if(pc.i===jj.a)jj.len+=el;jj.segs.push({i:pc.i,k:k,m:[mx,my]});}
    S[i].len0=S[i].rimLen;}
  for(k=0;k<jl.length;k++){var jj2=jl[k];if(jj2.len<.2){jj2.failed=true;continue;}S[jj2.a].len0+=jj2.len;S[jj2.b].len0+=jj2.len;S[jj2.a].sup.push(jj2);S[jj2.b].sup.push(jj2);
    /* where along it the crack starts: one end or the other, and how far along each of its pieces is from there */
    var e0=jj2.segs[0].m,far=0;jj2.segs.forEach(function(q){q.d=Math.hypot(q.m[0]-e0[0],q.m[1]-e0[1]);far=Math.max(far,q.d);});var flip=RND()<.5;jj2.segs.forEach(function(q){q.f=far?(flip?1-q.d/far:q.d/far):0;});}
  STR={S:S,J:jl,jk:J,gT:gT,nextF:0,snd:0,big:[0,1,2,3,4,5,6,7,8].sort(function(){return RND()-.5;}).slice(0,2)};
  /* strengths: each edge just able to carry its planned load until shortly before its planned moment (with the quake as it will be then) */
  /* the planned load per metre on slab i at time t: its weight over the edges that, by the plan, still hold it then */
  function qPlan(i,t){var s0=S[i],L=PCS[i].tb>t?s0.rimLen:0;s0.sup.forEach(function(j2){if(Math.min(PCS[j2.a].tb,PCS[j2.b].tb)>t)L+=j2.len;});return (s0.W0+liveOn(i))/Math.max(.5,L);}
  for(i=0;i<9;i++){var s0=S[i],tr=PCS[i].tb-ZLEAD;s0.rimCap=qPlan(i,tr)*QDYN(tr)*R(.92,1.1);}
  for(k=0;k<jl.length;k++){jj2=jl[k];if(jj2.failed)continue;var tr2=Math.min(PCS[jj2.a].tb,PCS[jj2.b].tb)-ZLEAD,weak=RND()<.18?R(.8,.92):1;
    jj2.cap=(qPlan(jj2.a,tr2)+qPlan(jj2.b,tr2))*QDYN(tr2)*R(.92,1.1)*weak;jj2.weak=weak<1;}
  for(i=0;i<9;i++){PCS[i].tbD=PCS[i].tb;PCS[i].ln=null;pc=PCS[i];if(pc.rv)for(k=0;k<pc.j.length;k++)if(pc.j[k][3])pc.rv[k]=1e9;}
  strCuts();}
/* weight on slab i besides its own: what the solver says is pressing on it (things standing, things landing), and the people on it */
function liveOn(i){var w=0,c,k,pl=PLT[i],C=PH.W.contacts;if(pl)for(k=0;k<C.length;k++){c=C[k];if(c.A===pl&&c.jn>0)w+=c.jn/SIMH;}
  for(k=0;k<adults.length;k++){var a=adults[k];if(a.state!=="gone"&&!a.air&&a.dsS!=="loose"&&a.pcI===i)w+=75*GRAV;}return w;}
/* is this slab still being held up for Eric (see the note at the top)? */
function held(i){if(!PL)return false;var h=HERO,gT=STR.gT,td=T-DS;
  if(i===LSI)return !(h.mode==="leap"||h.mode==="hang"||h.mode==="fall"||h.mode==="gone");
  if((h.mode==="sit"||h.mode==="stand"||h.mode==="run")&&STR.ahead&&STR.ahead[i])return true;   /* wherever he actually is, and every slab on the rest of his way, even if he is running late */
  if(PL.leave&&PL.leave[i]!==undefined&&td<gT-3.08+PL.leave[i]+.3+(PL.trip?.36:0))return true;
  if(PL.wl&&PL.wl[i]!==undefined&&td<gT+PL.wl[i]+.8)return true;
  return false;}
/* the slabs still ahead of Eric: the one he is on and every one the rest of his way crosses (his wander, then his run) */
function aheadOf(){var h=HERO,o={},P=[],k,n;if(!PL)return o;if(inPoly(h.x,h.y))o[pcAt(h.x,h.y).i]=1;if(h.mode==="sit"||h.mode==="stand")P=P.concat(PL.wpath||[]);P=P.concat(PL.path||[]);
  var best=0,bd=1e9;if(h.mode==="run")for(k=0;k<P.length;k++){var d=Math.hypot(P[k][0]-h.x,P[k][1]-h.y);if(d<bd){bd=d;best=k;}}
  var x=h.x,y=h.y;for(k=best;k<P.length;k++){var ex=P[k][0]-x,ey=P[k][1]-y,el=Math.hypot(ex,ey);for(n=1;n<=Math.ceil(el/.3);n++){var px=x+ex*n/Math.ceil(el/.3),py=y+ey*n/Math.ceil(el/.3);if(inPoly(px,py)){var q=pcAt(px,py);if(q.i<9)o[q.i]=1;}}x=P[k][0];y=P[k][1];}return o;}
function strStep(td,dq){if(!STR)return;var S=STR.S,i,k,jj,s0,dyn=QDYN(td);if(td>=(STR.nextA||0)){STR.nextA=td+.1;STR.ahead=aheadOf();}
  /* what each slab carries now */
  for(i=0;i<9;i++){s0=S[i];var pc=PCS[i];s0.hang=0;s0.alive=pc.st===0;s0.live+=(liveOn(i)-s0.live)*Math.min(1,dq*20);}
  for(i=0;i<9;i++){var ph=PCS[i];if(ph.st===1&&ph.hg){var hj=ph.hj;if(hj&&!hj.failed)S[ph.hg.N.i].hang+=S[i].W0+S[i].live;}}
  for(i=0;i<9;i++){s0=S[i];var al=s0.rimD<1?s0.rimLen:0;for(k=0;k<s0.sup.length;k++)if(!s0.sup[k].failed)al+=s0.sup[k].len;s0.alen=al;
    s0.q=s0.alive?(s0.W0+s0.live+s0.hang)*dyn/Math.max(.05,al):0;}
  /* how near breaking each edge is, and the damage that does */
  function wear(D,r){var x=Math.max(0,r-.8);return D+16*x*x*dq;}
  for(i=0;i<9;i++){s0=S[i];if(!s0.alive||s0.rimLen<=0||s0.rimD>=1)continue;var D0=s0.rimD;s0.rimD=wear(s0.rimD,s0.q/s0.rimCap);if(held(i))s0.rimD=Math.min(s0.rimD,.96);sndCross(PCS[i],D0,s0.rimD,PCS[i].c);}
  for(k=0;k<STR.J.length;k++){jj=STR.J[k];if(jj.failed)continue;var A=PCS[jj.a],B=PCS[jj.b],qa=0,qb=0;
    if(A.st===2||B.st===2||(A.st===1&&A.hj!==jj)||(B.st===1&&B.hj!==jj)){jj.failed=true;jj.D=1;continue;}   /* one side has gone (or is swinging down from another edge): this edge has parted */
    qa=A.st===1?(S[jj.a].W0+S[jj.a].live)*(1+1.6*(A.th||0))*dyn/jj.len:S[jj.a].q;qb=B.st===1?(S[jj.b].W0+S[jj.b].live)*(1+1.6*(B.th||0))*dyn/jj.len:S[jj.b].q;
    var D1=jj.D;jj.D=wear(jj.D,(qa+qb)/jj.cap);if((held(jj.a)&&A.st===0)||(held(jj.b)&&B.st===0))jj.D=Math.min(jj.D,.96);
    sndCross(jj.D>D1?(qa>qb?A:B):A,D1,jj.D,jj.segs[0].m);
    if(jj.D>=1){jj.failed=true;jj.D=1;jj.t=td;jj.segs.forEach(function(q,n){if(n%2)return;var P0=PCS[q.i];if(P0.st===0){var w=mapPt(P0,q.m[0],q.m[1],0);fxBurst(w[0],w[1],w[2],700,{mat:"stone",up:.5,smoke:.7});}});   /* the edge snaps: a line of grit and dust along it */

      [A,B].forEach(function(pc2){var s2=S[pc2.i];if(pc2.st===0&&!s2.first){s2.first=true;var m=jj.segs.reduce(function(a,q){return [a[0]+q.m[0],a[1]+q.m[1]];},[0,0]);m=[m[0]/jj.segs.length,m[1]/jj.segs.length];
          /* the first edge to go: the slab drops a hand's breadth on that side and leans there (quake draws it) */
          var dx=m[0]-pc2.c[0],dy=m[1]-pc2.c[1],dl=Math.hypot(dx,dy)||1,lm=R(.1,.2)*(held(pc2.i)?.55:1);pc2.ln={t:td,dz:R(.15,.45)*(held(pc2.i)?.55:1),ax:-dy/dl*lm,ay:dx/dl*lm,hit:0};}});}}
  /* a blow on a slab cracks the edges nearest to where it landed */
  var C=PH.W.contacts;for(k=0;k<C.length;k++){var c=C[k];if(!(c.jn>90)||!c.A.kin)continue;for(i=0;i<9;i++)if(PLT[i]===c.A)break;if(i>8||PCS[i].st!==0)continue;
    var best=null,bd=2.2;S[i].sup.forEach(function(j2){if(j2.failed)return;j2.segs.forEach(function(q){var d=Math.hypot(q.m[0]-c.pt[0],q.m[1]-c.pt[1]);if(d<bd){bd=d;best=j2;}});});
    if(best)best.D=Math.min(held(best.a)||held(best.b)?.96:1.2,best.D+c.jn/(best.cap*best.len*.0035)*(1-bd/2.2));}
  /* a slab that has lost more than half of what held it lets go (quake makes it swing or drop from here) */
  for(i=0;i<9;i++){s0=S[i];var pc3=PCS[i];if(pc3.st!==0||pc3.tb<=td)continue;if(s0.alen<s0.len0*.5&&!held(i)){pc3.tb=td;s0.goneT=td;if(PL&&PL.trip&&i===LSI)pc3.tb=td;}}
  /* an escalator cannot outlast the slab it hangs from */
  [[0,5],[1,3]].forEach(function(d){var host=PCS[d[1]];if(host.tb<=td)ESEG[d[0]].forEach(function(sg,k2){if(sg.tb>td+.15+.12*k2)sg.tb=td+.15+.12*k2;});});
  /* the forecast, which is what people sense: when each slab still standing will go, if the load and the quake carry on as they are */
  if(td>=STR.nextF){STR.nextF=td+.05;for(i=0;i<9;i++){pc3=PCS[i];if(pc3.st!==0||pc3.tb<=td)continue;var f=forecast(i,td);if(held(i))f=Math.max(f,holdUntil(i,td));pc3.tb=Math.max(td+.06,pc3.tb+(f-pc3.tb)*.35);}}
  /* how the cracks show: each edge opens from its starting end as its damage grows */
  for(k=0;k<STR.J.length;k++){jj=STR.J[k];var pr=clamp((jj.D-.18)/.78,0,1);jj.segs.forEach(function(q){var p2=PCS[q.i];if(p2.rv&&p2.rv[q.k]>1e8&&pr>=q.f)p2.rv[q.k]=td;});}
  /* how far gone each slab looks: the share of what held it that has cracked or gone, scaled so that it reads 1 at the moment it lets go */
  for(i=0;i<9;i++){s0=S[i];var ok=s0.rimLen>0&&s0.rimD<1?s0.rimLen*(1-s0.rimD):0;s0.sup.forEach(function(j2){if(!j2.failed)ok+=j2.len*(1-j2.D);});PCS[i].dmg=PCS[i].st?1:clamp((1-ok/Math.max(.05,s0.len0))/.5,0,1);}
  for(i=0;i<9;i++){var pq=PCS[i],cg0=pq.cg||0;pq.cg=cg0+clamp((pq.dmg||0)*1.05-cg0,0,(pq.st?1.2:.42)*dq);}}   /* cg: how far the cracks across the slab have spread. It follows the damage but never faster than about 2.4 s from nothing to all of them, so they creep across the floor instead of appearing at once (faster once the slab is actually going) */
function holdUntil(i,td){var gT=STR.gT;if(i===LSI)return gT;var t=td+.2;if(PL.leave&&PL.leave[i]!==undefined)t=Math.max(t,gT-3.08+PL.leave[i]+.35);if(PL.wl&&PL.wl[i]!==undefined)t=Math.max(t,gT+PL.wl[i]+.85);return t;}
/* run this slab's edges forward in coarse steps with the load as it is now and the quake growing as it will, until less than half holds */
function forecast(i,td){var s0=STR.S[i],sup=[],k,need=s0.len0*.5,dyn0=QDYN(td);
  if(s0.rimLen>0&&s0.rimD<1)sup.push({L:s0.rimLen,D:s0.rimD,r:s0.q/s0.rimCap});
  for(k=0;k<s0.sup.length;k++){var jj=s0.sup[k];if(jj.failed)continue;var o=STR.S[jj.a===i?jj.b:jj.a];sup.push({L:jj.len,D:jj.D,r:(s0.q+(o.alive?o.q:0))/jj.cap});}
  for(var t=td,n=0;n<160;n++){t+=.15;var g2=QDYN(t)/dyn0,al=0;for(k=0;k<sup.length;k++){var u=sup[k];if(u.D<1){var x2=Math.max(0,u.r*g2-.8);u.D+=16*x2*x2*.15;if(u.D<1)al+=u.L;}}if(al<need)return t;}
  return td+24;}
/* the lines a slab will break up along (its shards), drawn in as cracks that only show as it nears breaking: these are the real breaks */
function strCuts(){for(var i=0;i<9;i++){var pc=PCS[i];if(!pc.sh||!pc.h)continue;var seen={};
    pc.sh.forEach(function(S){var P=S.pts;for(var k=0;k<P.length;k++){var a=P[k],b=P[(k+1)%P.length],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,key=Math.round(mx*20)+","+Math.round(my*20),el=Math.hypot(b[0]-a[0],b[1]-a[1]);
      if(seen[key]||el<.15)continue;seen[key]=1;var dmin=1e9,j;for(j=0;j<pc.j.length;j++){var c=pc.j[j],d2=pc.j[(j+1)%pc.j.length],ex=d2[0]-c[0],ey=d2[1]-c[1],l2=ex*ex+ey*ey,u=l2?clamp(((mx-c[0])*ex+(my-c[1])*ey)/l2,0,1):0;dmin=Math.min(dmin,Math.hypot(c[0]+ex*u-mx,c[1]+ey*u-my));}
      if(dmin<.06)continue;   /* that side is the slab's own edge, not a cut */
      var n=Math.max(2,Math.ceil(el/.35)),ln=[],m;for(m=0;m<=n;m++){var w=m&&m<n?R(-.035,.035):0;ln.push([a[0]+(b[0]-a[0])*m/n-(b[1]-a[1])/el*w,a[1]+(b[1]-a[1])*m/n+(b[0]-a[0])/el*w]);}
      ln.w=R(.9,1.4);ln.d=R(.6,.82);ln.g=R(.12,.22);ln.al=R(.7,1);ln.cut=1;pc.h.push(ln);}});}}
/* the sound of an edge starting to go: stone splitting as it starts, glass straining, a sharper split, and loose fragments just before */
function sndCross(pc,D0,D1,at){if(STR.snd>T-DS)return;var marks=[.25,.55,.85,.97],nm=null,i;for(i=0;i<4;i++)if(D0<marks[i]&&D1>=marks[i])nm=i;if(nm===null)return;STR.snd=T-DS+.22;
  var name=nm===1?"gslow"+(1+((RND()*3)|0)):nm===3?"gdeb"+(1+((RND()*2)|0)):"rock"+(1+((RND()*5)|0));
  if(name.charAt(0)==="g"&&!PCS.some(function(q,i){return i<9&&q.st!==0;}))name="rock"+(1+((RND()*5)|0));   /* no glass until a piece of floor has really gone: before that, cracks are heard as stone */dsNow(name,nm===0?R(.26,.4):nm===1?R(.18,.3):nm===2?R(.38,.55):R(.26,.42),at[0],at[1],R(.8,1.2));}
/* a slab letting go */
function strGone(pc){if(!STR)return;var big=STR.big.indexOf(pc.i)>=0,k;
  /* the break: chips and dust all along its torn edges, and smoke rising out of the hole it leaves */
  for(k=0;k<pc.j.length;k+=2)if(pc.j[k][3]){var w=mapPt(pc,pc.j[k][0],pc.j[k][1],0),dl=Math.hypot(pc.j[k][0]-pc.c[0],pc.j[k][1]-pc.c[1])||1;fxBurst(w[0],w[1],w[2],2200,{mat:"stone",up:.7,dir:[(pc.j[k][0]-pc.c[0])/dl*.4,(pc.j[k][1]-pc.c[1])/dl*.4]});}
  var wc=mapPt(pc,pc.c[0],pc.c[1],0);fxPlume(wc[0],wc[1],wc[2],Math.sqrt(polyArea(pc.j))*.35,pc.i===LSI?3.4:2,pc.i===LSI?10:7);dsNow(big?"crash":["crushA","crushB","crushC","crushD","crushE"][(RND()*5)|0],big?R(.7,.9):R(.45,.75),pc.c[0],pc.c[1],R(.86,1.12));}
/* a slab coming apart into its shards: each piece is its own falling body from here, starting exactly where it was and moving as the slab was */
function shardsGo(pc){if(!pc.sh||pc.shG)return;pc.shG=true;pc.sh.forEach(function(S){var t=mapPt(pc,S.c[0],S.c[1],0),r=[S.c[0]-pc.c[0],S.c[1]-pc.c[1]];
    S.L={c:S.c,cz:0,ax:pc.ax,ay:pc.ay,ox:t[0]-S.c[0],oy:t[1]-S.c[1],z:t[2]};
    /* the slab's own velocity at that piece (moving plus turning), plus the snap of the break pushing the pieces a little apart */
    var wx=pc.wvx||0,wy=pc.wvy||0,vc=pc.vr||[pc.vx||0,pc.vy||0,pc.vz||0];   /* vr: the slab's real velocity as it tore off its hinge (vx/vy/vz are clamped for the slab itself; using those here threw the far pieces upwards) */
    S.v=[vc[0]+S.dv[0]*.35,vc[1]+S.dv[1]*.35,Math.min(.4,vc[2]+wx*r[1]-wy*r[0]+S.dv[2]*.25)];S.wv=[wx+S.w[0]*.6,wy+S.w[1]*.6];});}
function shardsStep(pc,dq){if(!pc.shG)return;pc.sh.forEach(function(S){var L=S.L;S.v[2]-=GRAV*dq;L.ox+=S.v[0]*dq;L.oy+=S.v[1]*dq;L.z+=S.v[2]*dq;L.ax+=S.wv[0]*dq;L.ay+=S.wv[1]*dq;});}
