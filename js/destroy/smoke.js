"use strict";
/* destroy: smoke and debris */
/* smoke. Soft billows made of overlapping blobs that swell as they thin: they burst out sideways where something heavy lands,
   pour off a torn edge when a slab lets go, and keep rising out of the hole it leaves for a few seconds afterwards. */
var smoke=[],smEm=[],smSp=null,smSpD=null,smPrev=0;
function smk(x,y,vx,vy,r,life,a){if(smoke.length>(lite?45:250))return;smoke.push({x:x,y:y,vx:vx,vy:vy,r:r,t:T,life:life,a:a||1,ph:R(0,TAU),gw:R(1.3,2.5),rs:R(-.5,.5)});}
function puff(x,y,n,sp,up){for(var i=0;i<n;i++){var an=R(0,TAU),v=sp*R(.35,1);smk(x+R(-.35,.35)*s,y+R(-.16,.16)*s,Math.cos(an)*v,Math.sin(an)*v*.45-up*R(.3,1),s*R(.3,.75),R(1.1,2.1),R(.55,1));
    if(!lite){an+=R(-.5,.5);v*=R(1.5,2.3);smk(x+R(-.2,.2)*s,y+R(-.1,.1)*s,Math.cos(an)*v,Math.sin(an)*v*.45-up*R(.5,1.3),s*R(.12,.3),R(.6,1.2),R(.5,.9));}}}
function puffW(wx,wy,n,sp,up){if(DS!==null&&(T-DS>HERO.gT+.8||!inPoly(wx,wy)||pcAt(wx,wy).st!==0))return;var S=pcAt(wx,wy),w=mapPt(S,wx,wy,0);fxBurst(w[0],w[1],w[2],n*sp*sp*.4,{mat:"light",chips:.3,up:up/10});}   /* old callers: an amount of dust, now in the room */
function smokeDraw(){var dt=clamp(T-smPrev,0,.05),i,q,u,late=DS!==null&&HERO.gT&&T-DS>HERO.gT+1.2;smPrev=T;if(late)smEm.length=0;
  if(!smSp){smSp=[0,1,2].map(function(){var cvs=document.createElement("canvas");cvs.width=cvs.height=128;var c2=cvs.getContext("2d"),j;
      for(j=0;j<11;j++){var bx9=64+R(-26,26)*(j?1:0),by9=64+R(-24,24)*(j?1:0),br9=j?R(14,30):38,gr=c2.createRadialGradient(bx9,by9,0,bx9,by9,br9),ba=j?R(.25,.6):.55;
        gr.addColorStop(0,"rgba(255,255,255,"+ba+")");gr.addColorStop(.5,"rgba(255,255,255,"+(ba*.4).toFixed(3)+")");gr.addColorStop(1,"rgba(255,255,255,0)");c2.fillStyle=gr;c2.fillRect(0,0,128,128);}return cvs;});
    smSpD=smSp.map(function(sc){var cvs=document.createElement("canvas");cvs.width=cvs.height=128;var c2=cvs.getContext("2d");c2.drawImage(sc,0,0);c2.globalCompositeOperation="source-in";c2.fillStyle="#000";c2.fillRect(0,0,128,128);return cvs;});}
  for(i=smEm.length-1;i>=0;i--){q=smEm[i];u=(T-q.t)/q.dur;if(u>=1){smEm.splice(i,1);continue;}if(u>0&&RND()<q.rate*(1-u*.7)*dt)smk(q.x+R(-q.w,q.w),q.y+R(-.2,.5)*s,R(-7,7),-R(16,44),s*R(.45,1.05),R(1.5,2.6),R(.35,.7));}
  g.save();
  for(i=smoke.length-1;i>=0;i--){q=smoke[i];if(late)q.t-=dt*1.6;u=(T-q.t)/q.life;if(u>=1){smoke.splice(i,1);continue;}
    var dg=u<.15?4.5:1.5;q.vx*=1-Math.min(1,dg*dt);q.vy=q.vy*(1-Math.min(1,dg*.8*dt))-(9+6*u)*dt;q.x+=(q.vx+Math.sin(T*1.25+q.ph)*5+Math.sin(T*.6+q.ph*2.3+q.y*.012)*7)*dt;q.y+=q.vy*dt;
    var rr=q.r*(1+Math.pow(u,.6)*q.gw),al=q.a*.2*Math.min(1,u*9)*Math.pow(1-u,1.4)*(.82+.18*Math.sin(T*2.1+q.ph*3)),o1=q.ph+u*2.4*q.rs*4,ox1=Math.cos(o1)*rr*.34,oy1=Math.sin(o1)*rr*.24;
    var sp1=smSp[(q.ph*10|0)%3],ra=q.ph+(T-q.t)*q.rs*.9,st9=1+u*.35;g.save();g.translate(q.x,q.y);g.rotate(ra);if(!lite){g.globalAlpha=Math.min(1,al*2.6);g.drawImage(smSpD[(q.ph*10|0)%3],-rr*1.05,-rr*.95*st9,rr*2.2,rr*2.2*st9);}g.globalAlpha=Math.min(1,al*1.5);g.drawImage(sp1,-rr*1.15,-rr*1.15*st9,rr*2.3,rr*2.3*st9);g.restore();
    g.globalAlpha=al*.7;g.drawImage(smSp[(q.ph*10|0)%3===0?1:0],q.x+ox1-rr*.8,q.y+oy1-rr*(.85+u*.4),rr*1.6,rr*1.6);}
  g.restore();}
function debris(dt){var i,q,u;smokeDraw();fxStep(dt);fxDraw(0);holeClip();fxDraw(1);unclip();
  if(!lite){g.save();g.globalCompositeOperation="lighter";for(i=dust.length-1;i>=0;i--){q=dust[i];u=(T-q.t)/q.life;if(u>=1){dust.splice(i,1);continue;}var rr=q.r*(1+u*2.2),gr=g.createRadialGradient(q.x+q.vx*u*3,q.y-u*26,0,q.x+q.vx*u*3,q.y-u*26,rr);gr.addColorStop(0,"rgba(255,255,255,"+(.075*(1-u)*Math.min(1,u*8)).toFixed(4)+")");gr.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=gr;g.fillRect(q.x+q.vx*u*3-rr,q.y-u*26-rr,rr*2,rr*2);}g.restore();}else dust.length=0;
  /* chips are small flat shards that tumble end over end; grains leave a short streak. Anything that has dropped below the level of the
     floor it came off is drawn only where there is no floor left standing in front of it. */
  var j,ps,c,sn,fy,al,an,rr2,lx,ly;
  for(i=chips.length-1;i>=0;i--){q=chips[i];u=(T-q.t)/q.life;if(u>=1||q.y>H+30){chips.splice(i,1);continue;}if(q.gy===undefined){q.gy=q.y+3;q.nv=3+(((q.r*7)|0)%3);q.fp=q.r*3;q.fs=R(5,15);}
    q.vy+=900*dt;q.vx*=1-.7*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.r+=q.vr*dt;q.fp+=q.fs*dt;if(RND()<dt*6)gritAt(q.x,q.y,1,12,q.gy);}
  for(i=grit.length-1;i>=0;i--){q=grit[i];u=(T-q.t)/q.life;if(u>=1||q.y>H+20){grit.splice(i,1);continue;}if(q.gy===undefined)q.gy=q.y+3;
    if(q.m){q.vy+=46*dt;q.vx*=1-2.6*dt;q.vy*=1-2.2*dt;q.x+=(q.vx+Math.sin(T*1.9+q.ph)*7)*dt;q.y+=q.vy*dt;}else{q.vy+=820*dt;q.vx*=1-1.5*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;}}
  for(ps=0;ps<2;ps++){if(ps)holeClip();
    for(i=0;i<chips.length;i++){q=chips[i];if((q.y>q.gy?1:0)!==ps)continue;u=(T-q.t)/q.life;al=1-u*u;c=Math.cos(q.r);sn=Math.sin(q.r);fy=.3+.7*Math.abs(Math.cos(q.fp));
      st(.8*al,false,1);g.fillStyle="rgba(8,8,9,"+al.toFixed(2)+")";g.beginPath();for(j=0;j<q.nv;j++){an=j/q.nv*TAU;rr2=q.sz*(.6+.55*rnd(q.fs*3.1+j*1.7));lx=Math.cos(an)*rr2;ly=Math.sin(an)*rr2*fy;if(j)g.lineTo(q.x+lx*c-ly*sn,q.y+lx*sn+ly*c);else g.moveTo(q.x+lx*c-ly*sn,q.y+lx*sn+ly*c);}g.closePath();g.fill();g.stroke();}
    g.lineCap="round";for(i=0;i<grit.length;i++){q=grit[i];if((q.y>q.gy?1:0)!==ps)continue;u=(T-q.t)/q.life;
      if(q.m){g.fillStyle="rgba(255,255,255,"+(.3*(1-u)*Math.min(1,u*7)).toFixed(3)+")";g.fillRect(q.x,q.y,q.sz,q.sz);}
      else{g.strokeStyle="rgba(255,255,255,"+(.6*(1-u)).toFixed(3)+")";g.lineWidth=q.sz;g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x-q.vx*.02,q.y-q.vy*.02-.5);g.stroke();}}}
  unclip();g.lineCap="butt";
}
/* ---------- the room's dust, smoke and debris, in the room itself (floor units, metres) ----------
   Everything here starts from something that happened: a heavy thing landing, an edge of floor breaking, a slab letting go, someone hitting the
   floor. How much there is follows the energy of it: a dropped mouse raises a wisp, a falling screen a cloud, a slab tearing away a wall of it.
   Chips (bits of floor, glass, wood) fly with the blow, fall under gravity, bounce off whatever floor still stands, skid to a stop and lie there,
   riding their piece of floor until it goes. Grit is the same but tiny, and some of it is fine enough to hang in the air. Smoke bursts outwards
   from the blow, is quickly slowed by the air, then rises slowly, spreads, thins and drifts.
   Nothing here touches the simulation; it only reads where the floor is. Anything below floor level is drawn only where no floor stands in front. */
var FXS=[],FXC=[],FXG=[],FXE=[],FXN={smoke:0,chips:0,grit:0},fxPrev=0,
    FXM={stone:{chip:1,e:.22,mu:.9,glass:0},glass:{chip:1.3,e:.35,mu:.5,glass:1},wood:{chip:.6,e:.3,mu:.8,glass:0},light:{chip:.15,e:.3,mu:.7,glass:0}};
function fxCap(){return lite?{s:70,c:90,g:220}:{s:260,c:320,g:900};}
/* a blow at (x,y,z) with energy E (joules); o.mat what breaks, o.up how much goes upwards, o.dir a direction it is thrown in, o.smoke/o.chips scale */
function fxBurst(x,y,z,E,o){o=o||{};if(!(E>1))return;var m=FXM[o.mat||"stone"],cap=fxCap(),lg=Math.log(E)/Math.LN10,i,an,v,
    ns=Math.round(clamp(Math.pow(E,.33)/3.2,1,12)*(o.smoke===undefined?1:o.smoke)*(lite?.5:1)),nc=Math.round(clamp(Math.sqrt(E)/9,0,20)*m.chip*(o.chips===undefined?1:o.chips)*(lite?.35:1)),r0=.16+.09*lg,v0=.8+.55*lg,dx=o.dir?o.dir[0]:0,dy=o.dir?o.dir[1]:0;
  /* when full, the newest event wins: the oldest goes (for chips, the oldest lying still) */
  function room(A,c,still){if(A.length<c)return;var k=0;if(still)for(k=0;k<A.length&&!A[k].rest;k++);A.splice(k<A.length?k:0,1);}
  for(i=0;i<ns;i++){room(FXS,cap.s);an=R(0,TAU);v=v0*R(.35,1.1);FXS.push({x:x+R(-.2,.2)*r0*3,y:y+R(-.2,.2)*r0*3,z:z+R(0,.15),vx:Math.cos(an)*v+dx*v*.6,vy:Math.sin(an)*v+dy*v*.6,vz:(o.up||.5)*v*R(.2,.8),r:r0*R(.6,1.3),t:T,life:R(1.8,3.2)+lg*.55,a:R(.5,1),ph:R(0,TAU),gw:R(1.6,3),rs:R(-.5,.5)});FXN.smoke++;}
  for(i=0;i<nc;i++){room(FXC,cap.c,1);an=R(0,TAU);v=v0*R(.4,1.6);FXC.push({x:x,y:y,z:z+.02,v:[Math.cos(an)*v+dx*v,Math.sin(an)*v+dy*v,v*R(.4,1.3)*(o.up===undefined?1:o.up+.4)],sz:R(.03,.09)*(m.glass?.8:1)*(1+lg*.08),rot:R(0,TAU),vr:R(-14,14),nv:3+((RND()*3)|0),seed:R(0,99),m:m,t:T,rest:null,glass:m.glass});FXN.chips++;}
  for(i=0;i<nc*2+ns;i++){room(FXG,cap.g);an=R(0,TAU);v=v0*R(.2,1.3);var fine=RND()<.45;FXG.push({x:x,y:y,z:z+.02,v:[Math.cos(an)*v,Math.sin(an)*v,v*R(.2,1.1)],fine:fine,sz:R(.5,1.4),t:T,life:fine?R(2.5,5.5):R(1,2.2),ph:R(0,TAU),rest:null});FXN.grit++;}}
/* smoke that keeps coming out of a place for a while (the hole a slab has left, a torn escalator) */
function fxPlume(x,y,z,w,dur,rate){FXE.push({x:x,y:y,z:z,w:w,t:T,dur:dur,rate:rate});}
/* the floor under a point, if any still stands there: [slab, its local coordinates] */
function fxFloor(x,y){if(!inPoly(x,y))return null;var S=pcAt(x,y);if(S.i>=9||S.st!==0)return null;var l=unmapPt(S,[x,y,0]);if(!inP(S.j,l[0],l[1]))return null;return S;}
function fxStep(dt){var i,q,u,cap=fxCap(),late=DS!==null&&HERO.gT&&T-DS>HERO.gT+1.2;if(!(dt>0))return;
  for(i=FXE.length-1;i>=0;i--){q=FXE[i];u=(T-q.t)/q.dur;if(u>=1||late){FXE.splice(i,1);continue;}if(RND()<q.rate*(1-u*.6)*dt&&FXS.length<cap.s)FXS.push({x:q.x+R(-q.w,q.w),y:q.y+R(-q.w,q.w),z:q.z,vx:R(-.3,.3),vy:R(-.3,.3),vz:R(.8,1.8),r:R(.35,.7),t:T,life:R(2.2,3.6),a:R(.35,.7),ph:R(0,TAU),gw:R(1.5,2.6),rs:R(-.5,.5)});}
  for(i=FXS.length-1;i>=0;i--){q=FXS[i];if(late)q.t-=dt*1.6;u=(T-q.t)/q.life;if(u>=1){FXS.splice(i,1);continue;}
    var dg=u<.12?5:1.1;q.vx*=1-Math.min(1,dg*dt);q.vy*=1-Math.min(1,dg*dt);q.vz=q.vz*(1-Math.min(1,dg*.7*dt))+.35*dt;   /* the burst is soon spent; then it lifts a little and wanders */
    q.x+=(q.vx+Math.sin(T*.9+q.ph)*.12+Math.sin(q.y*1.7+T*.5)*.08)*dt;q.y+=(q.vy+Math.cos(T*.7+q.ph*1.3)*.12+Math.sin(q.x*1.3+T*.4)*.08)*dt;q.z+=q.vz*dt;}
  function fly(q,mu,e){if(q.rest){var S=q.rest[0];if(S.st!==0){q.rest=null;q.v=[S.vx||0,S.vy||0,S.vz||0];}else{var w=mapPt(S,q.rest[1],q.rest[2],0);q.x=w[0];q.y=w[1];q.z=w[2];return;}}
    var zb=q.z;q.v[2]-=GRAV*dt;q.v[0]*=1-.25*dt;q.v[1]*=1-.25*dt;q.x+=q.v[0]*dt;q.y+=q.v[1]*dt;q.z+=q.v[2]*dt;
    var S2=fxFloor(q.x,q.y);if(!S2)return;var top=mapPt(S2,q.x,q.y,0)[2];if(q.z>top||zb<top-.25)return;   /* came down onto standing floor */
    q.z=top;if(q.v[2]<-.6){q.v[2]=-q.v[2]*e;q.v[0]*=1-mu*.5;q.v[1]*=1-mu*.5;}else{var sp=Math.hypot(q.v[0],q.v[1]),f=mu*GRAV*dt;if(sp<=f){var l=unmapPt(S2,[q.x,q.y,top]);q.rest=[S2,l[0],l[1]];q.v=[0,0,0];}else{q.v[0]*=1-f/sp;q.v[1]*=1-f/sp;q.v[2]=0;}}}
  for(i=FXC.length-1;i>=0;i--){q=FXC[i];fly(q,q.m.mu,q.m.e);if(!q.rest)q.rot+=q.vr*dt;else q.vr=0;if(q.z<-40)FXC.splice(i,1);}
  if(FXC.length>cap.c)FXC.splice(0,FXC.length-cap.c);
  for(i=FXG.length-1;i>=0;i--){q=FXG[i];u=(T-q.t)/q.life;if(u>=1||q.z<-40){FXG.splice(i,1);continue;}
    if(q.fine){q.v[2]+=(-.6-q.v[2])*Math.min(1,2.5*dt);q.v[0]*=1-2*dt;q.v[1]*=1-2*dt;q.x+=(q.v[0]+Math.sin(T*1.3+q.ph)*.1)*dt;q.y+=q.v[1]*dt;q.z+=q.v[2]*dt;var S3=fxFloor(q.x,q.y);if(S3){var t3=mapPt(S3,q.x,q.y,0)[2];if(q.z<t3)q.z=t3;}}   /* hangs, then settles slowly */
    else fly(q,.9,.15);}}
function fxP(x,y,z){var sv=[pf,pfo,tp,gx,gy,zo,rc,ym];pf=-1;pfo=IDP;tp=null;gx=gy=zo=0;rc=null;ym=null;var p=P(x,y,z);pf=sv[0];pfo=sv[1];tp=sv[2];gx=sv[3];gy=sv[4];zo=sv[5];rc=sv[6];ym=sv[7];return p;}
/* below: 1 for what is under floor level where it is (drawn only through the holes), 0 for the rest */
function fxBelow(q){if(q.z>-.3)return 0;var S=fxFloor(q.x,q.y);if(S)return 1;return q.z<-.6?1:0;}
function fxDraw(pass){var i,q,u;if(!smSp)return;
  g.save();for(i=0;i<FXS.length;i++){q=FXS[i];if(fxBelow(q)!==pass)continue;u=(T-q.t)/q.life;var p=fxP(q.x,q.y,q.z),rr=q.r*s*(1+Math.pow(u,.6)*q.gw),al=q.a*.16*Math.min(1,u*10)*Math.pow(1-u,1.3),k=(q.ph*10|0)%3,ra=q.ph+(T-q.t)*q.rs*.8;
    g.save();g.translate(p[0],p[1]);g.rotate(ra);if(!lite){g.globalAlpha=Math.min(1,al*2.2);g.drawImage(smSpD[k],-rr*1.05,-rr*.85,rr*2.1,rr*1.9);}g.globalAlpha=Math.min(1,al*1.4);g.drawImage(smSp[k],-rr*1.15,-rr,rr*2.3,rr*2);
    g.globalAlpha=al*.55;g.drawImage(smSp[(k+1)%3],-rr*.7+Math.cos(q.ph+u*3)*rr*.3,-rr*.9+Math.sin(q.ph)*rr*.2,rr*1.4,rr*1.3);g.restore();}   /* three overlapping, turning layers: never one round blob */
  g.restore();g.globalAlpha=1;
  for(i=0;i<FXC.length;i++){q=FXC[i];if(fxBelow(q)!==pass)continue;var c=fxP(q.x,q.y,q.z),sz=q.sz*s,cs=Math.cos(q.rot),sn=Math.sin(q.rot),fy=q.rest?.45:.3+.7*Math.abs(Math.cos(q.rot*1.7)),j;
    g.fillStyle=q.glass?"rgba(220,230,255,.18)":"rgba(8,8,9,.95)";st(q.glass?.7:.75,false,1);g.beginPath();for(j=0;j<q.nv;j++){var an=j/q.nv*TAU,r2=sz*(.6+.55*rnd(q.seed+j*1.7)),lx=Math.cos(an)*r2,ly=Math.sin(an)*r2*fy;if(j)g.lineTo(c[0]+lx*cs-ly*sn,c[1]+lx*sn+ly*cs);else g.moveTo(c[0]+lx*cs-ly*sn,c[1]+lx*sn+ly*cs);}g.closePath();g.fill();g.stroke();}
  g.lineCap="round";for(i=0;i<FXG.length;i++){q=FXG[i];if(fxBelow(q)!==pass)continue;u=(T-q.t)/q.life;var gp=fxP(q.x,q.y,q.z);
    if(q.fine){g.fillStyle="rgba(255,255,255,"+(.28*(1-u)*Math.min(1,u*6)).toFixed(3)+")";g.fillRect(gp[0],gp[1],q.sz,q.sz);}
    else{var gq=fxP(q.x-q.v[0]*.02,q.y-q.v[1]*.02,q.z-q.v[2]*.02);g.strokeStyle="rgba(255,255,255,"+(.55*(1-u)).toFixed(3)+")";g.lineWidth=q.sz;g.beginPath();g.moveTo(gp[0],gp[1]);g.lineTo(gq[0],gq[1]+(q.rest?0:-.4));g.stroke();}}
  g.lineCap="butt";}
