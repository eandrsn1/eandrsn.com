"use strict";
/* standing slots, temperaments (PERS), the visitors and step() */
/* ---------- places people stand, grouped by what happens there ---------- */
var slots=[],grpN=0;
function S(kind,x,y,grp){slots.push({kind:kind,x:x,y:y,by:null,grp:grp});}
function GRP(kind,pts){pts.forEach(function(p){S(kind,p[0],p[1],grpN);});grpN++;}
[[10.6,2],[11.9,2.5],[13.1,2],[14.4,2.5],[15.6,2],[16.7,2.4]].forEach(function(p){S("watch",p[0],p[1]);});
[[28.2,10.1],[29.1,10.4],[28.6,10.9]].forEach(function(p){S("selfie",p[0],p[1]);});
[[20.9,13.8],[25.2,15],[22.2,17],[24.6,12.8],[25.3,16.2]].forEach(function(p){S("torus",p[0],p[1]);});

[[4.1,9.45],[4.3,10.6],[5.3,10.4],[1.7,9.35],[6.4,2.4],[6.5,3.8],[6.3,5.3]].forEach(function(p){S("set",p[0],p[1]);});     // the film set: from behind the camera, or in from the side
[[8.5,9],[10.5,9.1],[13.4,9],[16.4,9.1],[18.8,9],[20.6,5],[20.7,6.8]].forEach(function(p){S("timeline",p[0],p[1]);});
S("sofa",2.2,10.262);S("sofa",2.2,11.108);   /* the two seats on the sofa: where you stand to sit down (act-props.js) */
S("desk",12.85,16.2);S("desk",14.2,16.25);S("desk",11.2,14.5);
GRP("chat",[[8.2,11],[9.1,10.8],[8.7,11.8]]);GRP("chat",[[17.7,15.4],[18.6,15.3],[18.2,16.2]]);
GRP("chat",[[23.4,3.6],[24.2,3.9],[23.7,4.5]]);GRP("chat",[[9.8,16.3],[10.7,16.5],[10.2,17.2]]);
var doors=[[7.4,18.4],[26.4,3.4]];
var stay={sofa:[30,70],set:[14,28],watch:[16,32],timeline:[10,20],torus:[12,24],selfie:[9,15],desk:[9,16],chat:[14,28]};
var SHOW=["set","watch","timeline","selfie","desk","torus"];
/* everyone is a visitor, walking round the studio as if it were a museum, and each has a temperament:
   sp how briskly they walk, pat how long they linger, n how many things they see before going, soc how much they seek company
   (0 keeps to themselves, 1 heads for wherever people already are), fav the exhibits they are drawn to */
var PERS=[
  {sp:.78,pat:1.7,n:[6,8],soc:.35},                                  // the lingerer: reads every label
  {sp:1.3,pat:.45,n:[4,6],soc:.2},                                   // the skimmer: a glance at each, then off
  {sp:1,pat:1,n:[4,6],soc:.95},                                      // the sociable one: goes where the people are, stops to talk
  {sp:.95,pat:1.25,n:[4,6],soc:0},                                   // the loner: picks the empty spots
  {sp:1.05,pat:1.15,n:[5,7],soc:.4,fav:["watch","desk","timeline"]}, // the fan: here for the work and the man who made it
  {sp:1,pat:.8,n:[4,6],soc:.3,fav:["selfie","set","torus"]},         // the sightseer: the photogenic bits
  {sp:.9,pat:.7,n:[7,9],soc:.55}                                     // the wanderer: drifts about, sees it all, in no order
];

/* ---------- the people ---------- */
var adults=[],kids=[];
function mk(type,kid){return {type:type,kid:!!kid,scale:kid?R(.56,.66):(type==="f"?R(.93,.99):R(.98,1.05)),x:0,y:0,vx:0,vy:0,dist:R(0,9),alpha:1,seed:R(0,50),
  speed:R(1,1.3),per:PERS[0],state:"act",tAct:0,goal:null,path:[],last:"",left:0,trail:[],stuck:0,think:null,kids:[],role:"V"};}
function dur(a){var r=stay[a.goal.kind]||[8,14];return R(r[0],r[1])*.8*a.per.pat;}
function persona(a){a.per=PERS[(RND()*PERS.length)|0];a.speed=R(1,1.2)*a.per.sp*(a.kids.length?.88:1);a.left=a.per.n[0]+((RND()*(a.per.n[1]-a.per.n[0]+1))|0);}
function freeOf(kinds,not){return slots.filter(function(q){return !q.by&&q!==not&&kinds.indexOf(q.kind)>=0;});}
function go2(a,slot){if(a.goal&&a.goal.by===a)a.goal.by=null;slot.by=a;a.goal=slot;a.last=slot.kind;a.path=findPath(a.x,a.y,slot.x,slot.y);a.state="walk";a.stuck=0;a.think={k:slot.kind,t:T};}
function leave(a,w){if(a.goal&&a.goal.by===a)a.goal.by=null;var r=RND(),d=w===undefined?(r<.4?null:doors[r<.7?0:1]):(w===2?null:doors[w]);
  a.goal=d?{kind:"leave",x:d[0]+R(-.2,.2),y:d[1]+R(-.15,.15)}:{kind:"leave",esc:true,x:21.1,y:1.25};   // by either door, or down the escalator
  a.last="leave";a.path=findPath(a.x,a.y,a.goal.x,a.goal.y);a.state="walk";a.think={k:"leave",t:T};}
function nearBusy(q,rad){return slots.some(function(z){return z!==q&&z.by&&Math.hypot(z.x-q.x,z.y-q.y)<rad;});}
// what to do when someone has finished looking at something
function next(a){
  var pr=a.per,kinds,f,w=[],tot=0,i,k;
  a.left--;if(a.left<=0){leave(a);return;}
  kinds=SHOW.concat(["chat","sofa"]);
  for(i=0;i<kinds.length;i++){k=kinds[i];var wt=k===a.last?0:k==="sofa"?(a.kids.length||a.special?0:.7):k==="chat"?pr.soc*1.6:pr.fav&&pr.fav.indexOf(k)>=0?3:1;if(wt&&!freeOf([k],a.goal).length)wt=0;w.push(wt);tot+=wt;}
  if(!tot){a.tAct=R(5,10);return;}
  var r=RND()*tot;for(i=0;i<kinds.length;i++){r-=w[i];if(r<=0&&w[i])break;}
  f=freeOf([kinds[Math.min(i,kinds.length-1)]],a.goal);
  // the sociable stand next to someone; the solitary look for a spot to themselves
  var near=f.filter(function(q){return nearBusy(q,1.7);}),apart=f.filter(function(q){return !nearBusy(q,2.4);});
  if(near.length&&RND()<pr.soc)f=near;else if(apart.length&&RND()>pr.soc)f=apart;
  go2(a,f[(RND()*f.length)|0]);
}
function spawn(a){var d=doors[RND()<.5?0:1];a.type=RND()<.5?"f":"m";a.scale=a.type==="f"?R(.93,.99):R(.98,1.05);a.x=d[0];a.y=d[1];a.vx=a.vy=0;a.alpha=0;persona(a);a.trail=[];a.last="";a.goal=null;
  a.kids.forEach(function(k,i){k.type=RND()<.5?"f":"m";k.x=d[0]+.2*(i+1);k.y=d[1]+.15;});a.left++;
  if(a.keepType)a.type=a.keepType;
  a.poke=0;if(a.mooseNext){a.mooseNext=false;a.special="moose";a.viaEsc=true;}
  if(a.special!=="moose")a.special=null;a.kids.forEach(function(k){k.special=null;});
  if(a.viaEsc||RND()<.88){a.viaEsc=false;a.side=a.kids.length>0&&RND()<.6;a.x=a.side?1.55:1.8;a.y=21.6;a.state="rideIn";
    if(a.special!=="moose"&&RND()<(roll.balloon||.05))a.special="balloon";
    a.kids.forEach(function(k,i){k.x=a.x;k.y=21.7+.1*i;if(RND()<(roll.balloon||.05))k.special="balloon";});return;}   // most people arrive up the escalator
  next(a);}
(function(){
  var cast=[["V","m"],["V","m"],["V","f"],["V","m"],["V","f"],["V","m"],["V","f"],["V","m"],["V","f"],["V","f",["f","m"]],["V","m",["m"]],["V","f",["f"]]];
  cast.forEach(function(cdef){var a=mk(cdef[1]);a.role="V";var f=freeOf(SHOW.concat(["chat"])),sl=f[(RND()*f.length)|0];
    a.x=sl.x;a.y=sl.y;sl.by=a;a.goal=sl;a.last=sl.kind;a.tAct=R(4,26);if(cdef[2])a.kids.length=0;persona(a);a.left=1+((RND()*a.per.n[1])|0);
    if(cdef[2]){a.speed*=.88;cdef[2].forEach(function(kt,j){var k=mk(kt,true);k.parent=a;k.gap=.55+j*.5;k.x=a.x+.5+j*.45;k.y=a.y+.3+j*.2;a.trail.unshift([k.x,k.y]);a.kids.push(k);kids.push(k);});}
    adults.push(a);});
  [0,2].forEach(function(n,i){var a=adults[n],q=slots.filter(function(z){return z.kind==="sofa";})[i];if(a.goal)a.goal.by=null;a.x=q.x;a.y=q.y;q.by=a;a.goal=q;a.last="sofa";a.sit={t0:-99,dn:1};a.tAct=R(15,45);});   /* two are on the sofa when you arrive */
  // two more visitors who are on their way: the first rides up the escalator a few seconds after you enter
  [["m",4],["f",40]].forEach(function(d,i){var a=mk(d[0]);a.role="V";a.state="gone";a.alpha=0;a.tAct=d[1];a.viaEsc=true;a.x=1.8;a.y=21.6;
    if(i===1&&roll.visitor){a.special=roll.visitor;a.tAct=14;}   // one session in seven, someone unusual comes up the escalator
    adults.push(a);});
  // a mother and child who come and go, so the escalator sees a family regularly
  (function(){var a=mk("f");a.role="V";a.keepType="f";a.state="gone";a.alpha=0;a.tAct=24;a.viaEsc=true;a.x=1.8;a.y=21.6;
    var k=mk(RND()<.5?"f":"m",true);k.parent=a;k.gap=.55;k.x=1.8;k.y=21.7;a.kids.push(k);kids.push(k);adults.push(a);})();
})();
var actT=0,actK=1,sbOffAt=-99;
function step(dt){var wantA=sbOff||DS!==null?0:1;if(sbOff&&sbOffAt<0)sbOffAt=T;if(!sbOff)sbOffAt=-99;if(wantA||T-sbOffAt>.4)actK+=(wantA-actK)*Math.min(1,dt*(wantA?2.2:2.6));actT+=dt*actK;
  
  var i,j,a,b;
  if(DS!==null){var td=T-DS;heroStep(td,dt);petsStep(td,dt);
    for(var s1=0;s1<adults.length;s1++){var A1=adults[s1];if(A1.state==="gone"||A1.air||!(A1.dsS==="brace"||A1.dsS==="flee"||A1.dsS==="crawl"||A1.dsS==="rise"))continue;for(var s2=s1+1;s2<adults.length;s2++){var A2=adults[s2];if(A2.state==="gone"||A2.air||!(A2.dsS==="brace"||A2.dsS==="flee"||A2.dsS==="crawl"||A2.dsS==="rise"||A2.dsS==="fallen"))continue;
        var sx9=A1.x-A2.x,sy9=A1.y-A2.y,sd9=Math.hypot(sx9,sy9);if(sd9<.42&&sd9>.001){var sp8=(.42-sd9)*.5,n1x=A1.x+sx9/sd9*sp8,n1y=A1.y+sy9/sd9*sp8;if(wk(n1x,n1y)){A1.x=n1x;A1.y=n1y;}if(A2.dsS!=="fallen"){var n2x=A2.x-sx9/sd9*sp8,n2y=A2.y-sy9/sd9*sp8;if(wk(n2x,n2y)){A2.x=n2x;A2.y=n2y;}}}}}
    for(i=0;i<adults.length;i++){a=adults[i];if(a.state==="gone"||!a.dsS)continue;
      if((a.lastS==="fallen"||a.lastS==="crawl")&&UPRIGHT[a.dsS]&&!a.air){riseStart(a,R(1.5,2.1),0);a.path=[];}a.lastS=a.dsS;   /* lying down to on their feet only ever goes through a proper get-up */
      if(a.dsS==="loose"){if(a.fv){a.fv[2]-=GRAV*dt;a.x+=a.fv[0]*dt;a.y+=a.fv[1]*dt;a.jz+=a.fv[2]*dt;}continue;}a.vx=a.vy=0;
      a.escRun=false;
      if(a.onEsc&&(a.dsS==="calm"||a.dsS==="cling")){var er=td<2.7?1:Math.exp(-(td-2.7)*2.6),pcE=pcAt(a.x,a.y),okE=td<pcE.tb,run=a.dsS==="cling"&&okE?1:0;
        /* on an escalator when it starts. Until they take it in they are simply carried. Then they run for the floor: going up, the steps help and they are off
           in no time; going down they have to run back up against the steps, and make hardly any ground until those slow and stop. */
        if(okE||er>.02){a.escRun=!!run;if(a.hold){a.hold[1]=a.y;a.anc[1]=a.y;}
          if(a.state==="rideIn"){a.y-=(.6*er+run*2.4)*dt;if(run){a.vy=-1;a.dist+=2.4*dt*1.5;}if(a.y<=14.85){a.onEsc=false;a.escRun=false;a.state="act";a.dsS="brace";a.dsT=td+R(.2,.6);a.landT=T;}}
          else if(a.state==="rideOut"){a.x+=(21.1-a.x)*Math.min(1,dt*3);a.y+=(run*1.75-.6*er)*dt;if(run){a.vy=1;a.dist+=1.75*dt*1.5;}
            if(a.y>=.45){a.y=.5;a.onEsc=false;a.escRun=false;a.state="act";a.dsS="brace";a.dsT=td+R(.2,.6);a.landT=T;}else if(a.y<-4.6){a.state="gone";a.alpha=0;continue;}}
          if(a.escRun)continue;}}
      // in the air: carried along the arc of the jump towards a landing spot that is itself moving
      if(a.dsS==="jump"){   /* in the air: a body thrown with the speed they could put into it, under gravity, until it meets the slab it was aimed at, or misses */
        var M=a.plan.M,jv=a.jv,lp0=unmapPt(M,[a.x,a.y,a.jz]);jv[2]-=GRAV*dt;a.x+=jv[0]*dt;a.y+=jv[1]*dt;a.jz+=jv[2]*dt;a.vx=jv[0];a.vy=jv[1];
        var lp=unmapPt(M,[a.x,a.y,a.jz]),inM=M.st===0&&inP(M.j,lp[0],lp[1]);
        if(inM&&lp[2]<=0&&lp0[2]>0){a.dsS="brace";a.air=false;a.jz=0;a.x=lp[0];a.y=lp[1];a.pcI=M.i;a.dsT=td+R(.3,.7);a.landT=T;a.jv=null;continue;}   /* came down on it: made it */
        if(inM&&lp[2]<0&&lp[2]>-1.35&&RND()<.45+.45*a.agile){   /* hit its side with the hands above the top: caught the edge */
          var J=M.j,bx=lp[0],by=lp[1],bd=1e9;for(var k9=0;k9<J.length;k9++){var c0=J[k9],c1=J[(k9+1)%J.length],ex=c1[0]-c0[0],ey=c1[1]-c0[1],l2=ex*ex+ey*ey,u=l2?clamp(((lp[0]-c0[0])*ex+(lp[1]-c0[1])*ey)/l2,0,1):0,px=c0[0]+ex*u,py=c0[1]+ey*u,dd=Math.hypot(lp[0]-px,lp[1]-py);if(dd<bd){bd=dd;bx=px;by=py;}}
          callHelp(a,M);a.dsS="ledge";a.air=false;a.jz=0;a.x=bx+(M.c[0]-bx)*.03;a.y=by+(M.c[1]-by)*.03;a.pcI=M.i;a.lt=T;a.ld=R(1.8,5.5)*(.55+a.agile*.6);a.pull=false;a.att=T+R(.6,1.3);a.legs=null;a.jv=null;continue;}
        if((inM&&lp[2]<=-1.35)||lp[2]<-2.5||T-a.jt>2.5||(inM&&lp[2]<0)){   /* short of it, or under it: from here they just fall, with the speed they had (off its side if they hit it) */
          a.dsS="loose";a.looseT=T;a.air=true;a.lay=false;a.fv=inM?[-jv[0]*.25,-jv[1]*.25,Math.min(jv[2],0)]:[jv[0],jv[1],jv[2]];a.spin=R(.6,1.8)*(RND()<.5?-1:1);a.jv=null;}
        continue;}
      if(a.dsS==="lunge"){var lu9=clamp((T-a.lgT)/a.lgD,0,1),M9=a.plan.M;a.x=a.lg0[0]+(a.lg1[0]-a.lg0[0])*lu9;a.y=a.lg0[1]+(a.lg1[1]-a.lg0[1])*lu9;a.jz=a.lg0[2]*(1-lu9)+.5*Math.sin(lu9*Math.PI)-.2*lu9;a.vx=a.lg1[0]-a.lg0[0];a.vy=a.lg1[1]-a.lg0[1];
        if(lu9>=1){if(M9.st!==0){a.dsS="loose";a.looseT=T;a.lay=false;a.fv=[a.vx*.5,a.vy*.5,-1];a.spin=R(.6,1.8)*(RND()<.5?-1:1);}else{a.dsS="ledge";a.air=false;a.jz=0;a.pcI=M9.i;a.lt=T;a.att=T+R(.8,1.6);callHelp(a,M9);}}continue;}
      if(a.dsS==="legs"){var hd=a.on;if(!hd||hd.dsS!=="ledge"||hd.legs!==a||T-a.lt>a.ld){if(hd&&hd.legs===a)hd.legs=null;release(a,PCS[a.pcI],-2.6);}else{a.x=hd.x;a.y=hd.y;a.pcI=hd.pcI;}continue;}
      if(a.dsS==="ledge"&&!a.legs&&!a.pull&&T>(a.att||0)){a.att=T+R(1,2.1);a.puT=T;if(RND()<.14+.3*a.agile){a.pull=true;a.ld=Math.min(a.ld,T-a.lt+.65);}}
      if(a.dsS==="ledge"){var ML=PCS[a.pcI],hp2=a.helper&&a.helper.dsS==="cling"&&a.helper.helping===a;if(hp2&&T-a.lt>.5){a.pull=true;a.ld=Math.min(a.ld,T-a.lt);}   // someone has them by the wrists
        else if(a.helper&&a.helper.helping===a&&a.helper.dsS==="flee")a.ld=Math.max(a.ld,T-a.lt+.25);                                                                  // hanging on while help comes
        if(td>ML.tb+.25||ML.st!==0&&T-a.lt>.3||(!a.pull&&T-a.lt>a.ld)){release(a,ML,-1.2);}else if(a.pull&&T-a.lt>a.ld){a.dsS="climb";a.ct=T;a.c0=[a.x,a.y];}continue;}
      if(a.dsS==="climb"){var cu9=ease(clamp((T-a.ct)/.6,0,1));if(a.c0){a.x=a.c0[0]+(a.plan.lx-a.c0[0])*cu9;a.y=a.c0[1]+(a.plan.ly-a.c0[1])*cu9;}if(T-a.ct>.6){a.dsS="brace";a.x=a.plan.lx;a.y=a.plan.ly;a.c0=null;a.dsT=td+R(.3,.6);}continue;}
      var pc=pcAt(a.x,a.y),broke=td>pc.tb,gxs=Math.sin(pc.ay),gys=-Math.sin(pc.ax),tilt=Math.hypot(gxs,gys),tau=td-pc.tb,danger=!!pc.p&&td>pc.tb-a.alert,pl;a.pcI=pc.i;
      if(pc.st===2||(!pc.p&&tau>.35)){if(a.relT===undefined)a.relT=T+(a.dsS==="cling"?R(.06,.28):R(0,.08));if(T>=a.relT){if(!a.grabL){a.grabL=1;if((!a.grabT&&grabEdge(a,pc,td))||grabLegs(a))continue;}release(a,pc);continue;}}
      if(broke&&pc.p&&!a.grabT&&a.dsS!=="escape"&&a.dsS!=="dodge"&&!a.pin&&tau>(a.lungeT||(a.lungeT=R(.05,.6)))){a.grabT=1;if(grabEdge(a,pc,td))continue;}   // the floor is going: a lunge for the nearest edge that is not   // the slab is in free fall: nothing holds them to it
      if(a.dsS==="calm"){if(td>a.notice||dark>.5||broke||tilt>.08){a.dsS=a.onEsc?"cling":"brace";a.dsT=td+R(.3,1.1);a.dir=-(a.dir||1);}else continue;}   // has not taken it in yet
      if(a.froze&&ADJ[pc.i]&&td>3.3){for(var fz=0;fz<ADJ[pc.i].length;fz++)if(ADJ[pc.i][fz].st!==0){a.froze=false;a.dsT=Math.min(a.dsT||0,td+R(.1,.5));break;}}   // rooted to the spot, until the piece next to them goes
      if((a.dsS==="brace"||a.dsS==="flee")&&a.pinFree===undefined&&!a.helping2&&!broke&&td>3.6&&RND()<dt*.6){for(var pz=0;pz<adults.length;pz++){var PZ=adults[pz];if(PZ===a||PZ.state==="gone"||!PZ.pin||PZ.dead||PZ.dug||PZ.pcI!==a.pcI||Math.hypot(PZ.x-a.x,PZ.y-a.y)>4.5)continue;
          var dpth=findPath(a.x,a.y,PZ.x+R(-.4,.4),PZ.y+.5);if(okPath(dpth)){a.pinFree=PZ;PZ.dug=a;a.path=dpth;a.goal="dig";a.dsS="flee";}break;}}   // someone is trapped under something: go and get them out
      /* falling over because the floor tips or shakes is now a matter of balance: humanStep (destroy/humans.js) */
      if(a.dsS==="brace"){
        if(broke&&tau>1.1||tilt>.3){a.dsS="fallen";a.fallT=T;}
        else if((td>a.dsT||broke)&&!a.froze&&(td>3.3+(a.alert||0)*.5||danger||broke)){   // uneasy, looking about, until the lights go: then everybody moves
          if(danger&&(pl=nbrPlan(a,pc,td))){a.plan=pl;a.path=findPath(a.x,a.y,pl.ex,pl.ey);a.dsS="escape";}
          else if(!broke&&ROPE&&ROPE.on&&pc.i===LSI&&!a.ropeTry&&Math.hypot(RPW[0]-a.x,RPW[1]-a.y)<8){a.ropeTry=1;var rpth=findPath(a.x,a.y,RPW[0]+R(-.7,.7),RPW[1]+R(-.5,.9));if(okPath(rpth)){a.path=rpth;a.goal="rope";a.dsS="flee";}else decide(a,pc,td);}
          else if(!broke&&tilt>.06&&!a.hiT&&highSide(a,pc)){a.hiT=1;}                                                           // the floor has dropped on one side: up the slope, away from the low edge
          else if(!broke){decide(a,pc,td);}}}
      else if(a.dsS==="flee"){
        if(broke&&tau>.75||tilt>.2||(a.trip&&td>a.dsT+.6)){a.dsS="fallen";a.fallT=T;}      // the floor goes from under them, or they simply lose their feet
        else if(danger&&!a.helping&&(pl=nbrPlan(a,pc,td))){a.plan=pl;a.path=findPath(a.x,a.y,pl.ex,pl.ey);a.dsS="escape";}
        else if(runPath(a,dt,a.spd)){if(a.goal==="exit"){a.dsS="brace";a.exitDone=1;a.pound=T+R(1.6,3.2);a.dsT=td+R(1.6,3.2);a.dir=a.x-a.y>12?1:-1;}else if(a.goal==="dig"){var PZ2=a.pinFree;a.dsS="brace";a.dsT=td+R(1.2,2);a.pound=T+1.4;if(PZ2&&PZ2.pin&&!PZ2.dead&&PZ2.dsS==="fallen"){PZ2.pin=false;PZ2.up=0;PZ2.fallT=T-1;}}else if(a.goal==="rope"){a.dsS="brace";a.reach=T+20;a.dsT=td+20;}else if(a.goal==="sound"){a.dsS="brace";a.dsT=td+R(.5,2.2);a.landT=T;}else a.dsS="cling";}}
      else if(a.dsS==="dodge"){if(broke&&tau>.75||tilt>.2){a.dsS="fallen";a.fallT=T;}else if(runPath(a,dt,a.spd*1.45)){a.dsS="brace";a.dsT=td+R(.2,.5);a.landT=T;}}
      else if(a.dsS==="escape"){var M2=a.plan.M;
        if(tilt>.55||tau>1.5){a.dsS="fallen";a.fallT=T;}
        else if(td>M2.tb-.15){a.dsS="brace";a.dsT=td+.15;}                                   // the place they were making for has gone: think again
        else if(runPath(a,dt,a.spd*1.2)){
          if(!broke&&td<M2.tb&&Math.abs(pc.z-M2.z)<.25){a.path=[[a.plan.lx,a.plan.ly]];a.goal="sound";a.dsS="flee";}   // both sides still level: straight across
          else{if(a.hes===undefined)a.hes=T+R(.03,.22);
            if(T>=a.hes){a.hes=undefined;a.j0=mapPt(pc,a.x,a.y,0);var q2=mapPt(M2,a.plan.lx,a.plan.ly,0);a.rise=q2[2]-a.j0[2];a.jt=T;a.jd=R(.42,.58);kidsGo(a,.35,td);a.dsS="jump";a.air=true;a.x=a.j0[0];a.y=a.j0[1];a.jz=a.j0[2];
              /* the take-off: as fast across as they can run-and-jump, and as much lift as their legs have; aimed where they want to land. If that is
                 more than they have, they still go, and come up short */
              var dxj=q2[0]-a.j0[0],dyj=q2[1]-a.j0[1],Dh=Math.hypot(dxj,dyj)||.01,vh=3.2+2.4*a.agile,vzm=2.2+1.6*a.agile,tf=Math.max(.32,Dh/vh),vz0=(a.rise+.5*GRAV*tf*tf)/tf;if(vz0>vzm)vz0=vzm;
              a.jv=[dxj/tf,dyj/tf,vz0];}}}}   // a breath at the edge, then the leap
      else if(a.dsS==="rise"){   // pushing up off the floor: a knee, a hand, then the feet. A hard jolt at the wrong moment puts them straight back down
        var ru=(T-a.riT)/a.riD;if(broke&&tau>1||tilt>.3||(a.riF&&ru>a.riF)){a.dsS="fallen";a.fallT=T-.5;a.up=R(.4,1.2);a.tries=(a.tries||0)+1;}
        else if(ru>=1){if(a.riW){a.x+=a.riW[0];a.y+=a.riW[1];if(a._px!==undefined){a._px+=a.riW[0];a._py+=a.riW[1];}a.riW=null;}a.dsS="brace";a.dsT=td+R(.2,.45);a.landT=T;}}
      else if(a.dsS==="crawl"){
        if(broke&&tau>1||tilt>.3){a.dsS="fallen";a.fallT=T-1;}
        else{var cst=a.cst||0;runPath(a,dt,[.75,.5,.34,.6,1.25][cst]*(cst===2?.35+Math.pow(Math.max(0,Math.sin(T*3.4+(a.seed||0))),2)*1.6:1));                       // dragging themselves goes in heaves
          if(T-a.crT>a.crD){riseStart(a,R(1.25,1.9)/(.6+a.agile*.6),RND()<clamp(.1+shkAmp*.15-(a.tries||0)*.04,0.03,.7)?R(.35,.85):0);}}}
      else if(a.dsS==="cling"){
        if(a.helping){if(a.helping.dsS!=="ledge"&&a.helping.dsS!=="climb"){a.helping=null;a.dsS="brace";a.dsT=td+.3;}else if(td>pc.tb+.3||tilt>.25){a.helping=null;a.dsS="fallen";a.fallT=T;}continue;}
        if(danger&&(!a.stay||broke&&a.agile>.5)&&(!broke||tau<.6)&&(pl=nbrPlan(a,pc,td))){a.plan=pl;a.path=findPath(a.x,a.y,pl.ex,pl.ey);a.dsS="escape";}   // some let go and run while there is still time
        else if(td>pc.tb+a.grip||(tilt>.5&&td>pc.tb+a.grip*.4)){a.dsS="fallen";a.fallT=T;}}                                  // the grip gives out
      else if(a.dsS==="fallen"){
        // someone close by who is still on their feet may stop, take hold of them and haul them up
        if(a.kidSolo&&!a.hlp&&!a.pin&&RND()<dt*2){for(var pk9=0;pk9<adults.length;pk9++){var PK=adults[pk9];if(PK===a||PK.state==="gone"||PK.air||PK.kidSolo||PK.helping2||!(PK.dsS==="brace"||PK.dsS==="flee"||PK.dsS==="cling")||Math.hypot(PK.x-a.x,PK.y-a.y)>5)continue;
            var kp9=findPath(PK.x,PK.y,a.x+R(-.3,.3),a.y+R(-.3,.3));if(okPath(kp9)){PK.path=kp9;PK.goal="sound";PK.dsS="flee";PK.froze=false;}break;}}   // a child is down: the nearest grown-up runs to them, and will pull them up when they get there
        if(a.hlp){var hp9=a.hlp;if(hp9.helping2!==a||hp9.dsS!=="cling"){a.hlp=null;}else if(T>hp9.helpEnd){riseStart(a,1.5,0);hp9.dsS="brace";hp9.dsT=td+R(.2,.5);hp9.helping2=null;a.hlp=null;continue;}}
        else if(!a.pin&&!broke&&tilt<.12&&T-a.fallT>.5&&RND()<dt*.9){for(var h9=0;h9<adults.length;h9++){var o9=adults[h9];if(o9===a||o9.state==="gone"||o9.froze||o9.helping2||!(o9.dsS==="brace"||o9.dsS==="flee")||o9.pcI!==a.pcI||Math.hypot(o9.x-a.x,o9.y-a.y)>1.9)continue;
            a.hlp=o9;o9.helping2=a;o9.dsS="cling";o9.hold=[a.x,a.y,.35];o9.anc=[o9.x,o9.y];o9.path=[];o9.helpEnd=T+R(.8,1.3);o9.dir=a.x-a.y>o9.x-o9.y?1:-1;break;}}
        // on the floor: once the slab leans far enough to beat the friction they start to slide, faster as it steepens, and go off its low edge
        if(tilt>.13&&!a.pin||tilt>.45){var acc=Math.max(.3,(tilt-.1)*9)/tilt*tilt/Math.max(tilt,.01);a.svx=(a.svx||0)+gxs*acc*dt;a.svy=(a.svy||0)+gys*acc*dt;var sx2=a.x+a.svx*dt,sy2=a.y+a.svy*dt;
          if(solidAt(sx2,sy2,pc.i)){if(!solidAt(sx2,a.y,pc.i)){a.x=sx2;a.svy=0;}else if(!solidAt(a.x,sy2,pc.i)){a.y=sy2;a.svx=0;}else{a.svx=a.svy=0;}}else{a.x=sx2;a.y=sy2;}   // brought up short by anything solid, or deflected along it
          if(pc.p?!inP(pc.p,a.x,a.y):(td>pc.tb+.5)){if(pc.p&&!a.grabO){a.grabO=1;if(grabEdge(a,pc,td,true)){a.svx=a.svy=0;continue;}}release(a,pc);continue;}}
        else if(!a.pin&&!broke&&tilt<.12&&T-a.fallT>a.up&&!a.hlp){a.trip=false;if(a.cst===undefined)a.cst=[0,1,2,4,0][(RND()*5)|0];   /* no "shuffling backwards sat down" (3): drawn as a stiff body leaning back off its feet, it read as someone stuck standing at 45 degrees (Eric, 3 Dec 2026) */if(RND()<.12+.25*a.agile){riseStart(a,R(1.5,2.2),RND()<clamp(.15+shkAmp*.18,0,.75)?R(.3,.8):0);}else{a.dsS="crawl";a.crT=T;a.crD=R(1.4,3.6);pickAnchor(a,pc);}}                                   // not hurt, and the floor is still there: on to hands and knees   // only tripped, and the floor is still there: back on their feet
        }}
    humanStep(td,dt);
    /* which way each of them faces, from how they are moving. (The drawing used to set this; anything the simulation reads has to be set in the simulation.) */
    for(i=0;i<adults.length;i++){a=adults[i];if(Math.hypot(a.vx||0,a.vy||0)>.12)a.dir=(a.vx-a.vy)>=0?1:-1;}for(i=0;i<kids.length;i++){a=kids[i];if(Math.hypot(a.vx||0,a.vy||0)>.12)a.dir=(a.vx-a.vy)>=0?1:-1;}
  }else{
  var NB=[];for(i=0;i<adults.length;i++){a=adults[i];if(a.state!=="gone"&&a.state!=="rideIn"&&a.state!=="rideOut"&&a.state!=="leaving")NB.push(a);}for(i=0;i<kids.length;i++){a=kids[i];if(a.parent&&a.parent.state!=="gone"&&a.parent.state!=="rideIn"&&a.parent.state!=="rideOut")NB.push(a);}   /* everyone on the floor, for keeping out of each other's way */
  for(i=0;i<adults.length;i++){a=adults[i];
    if(a.state==="gone"){a.tAct-=dt;if(a.tAct<=0)spawn(a);continue;}
    a.alpha+=((a.state==="leaving"?0:1)-a.alpha)*Math.min(1,dt*4);
    if(a.state==="leaving"){if(a.alpha<.04){a.state="gone";a.alpha=0;a.tAct=R(2,7);}continue;}
    if(a.state==="rideIn"){a.vx=a.vy=0;a.y-=.6*dt;
      var rt2=a.trail[a.trail.length-1];if(!rt2||Math.hypot(rt2[0]-a.x,rt2[1]-a.y)>.12){a.trail.push([a.x,a.y]);if(a.trail.length>26)a.trail.shift();}
      if(a.y<=14.85)next(a);continue;}
    if(a.state==="rideOut"){a.vx=a.vy=0;a.x+=(21.1-a.x)*Math.min(1,dt*3);a.y-=.6*dt;
      var rt3=a.trail[a.trail.length-1];if(!rt3||Math.hypot(rt3[0]-a.x,rt3[1]-a.y)>.12){a.trail.push([a.x,a.y]);if(a.trail.length>26)a.trail.shift();}
      if(a.y<-4.6){a.state="gone";a.alpha=0;a.tAct=R(2,7);}continue;}
    if(a.state==="act"){a.vx*=.7;a.vy*=.7;
      if(a.goal&&a.goal.kind==="sofa"&&!a.sit){if(Math.hypot(a.goal.x-a.x,a.goal.y-a.y)<.35){a.x=a.goal.x;a.y=a.goal.y;a.sit={t0:T,dn:1};}else a.tAct=0;}   /* at a seat: sit down (only from the spot in front of it) */
      a.tAct-=dt;if(a.tAct<=0){if(a.sit&&a.sit.dn>0){a.sit={t0:T,dn:-1};a.tAct=.95;continue;}a.sit=null;next(a);}continue;}   /* done watching: get up first, then move on */
    if(a.stun>T){a.vx*=.6;a.vy*=.6;continue;}
    var tg=a.path[0],dx=tg[0]-a.x,dy=tg[1]-a.y,d=Math.hypot(dx,dy);
    if(d<.14){a.path.shift();if(!a.path.length){if(a.goal.kind==="leave")a.state=a.goal.esc?"rideOut":"leaving";else{a.state="act";a.tAct=dur(a);}continue;}
      tg=a.path[0];dx=tg[0]-a.x;dy=tg[1]-a.y;d=Math.hypot(dx,dy)||1;}
    var sp=a.speed*(a.path.length===1?clamp(d/.7,.3,1):1),wx=dx/d*sp,wy=dy/d*sp,sx=0,sy=0;
    /* like people in a museum: everyone they might bump into, children too, is seen coming. Whoever is on course to pass too close
       steps aside early (always to the same hand, so two people meeting head on both give way and pass), and slows if it is tight;
       and nobody ever ends up inside anybody else (Eric, 3 Dec 2026: they walked straight into each other, and adults through children) */
    var ux=wx/(Math.hypot(wx,wy)||1),uy=wy/(Math.hypot(wx,wy)||1),brk=0;
    for(j=0;j<NB.length;j++){b=NB[j];if(b===a||b.parent===a)continue;var rr=b.kid?.36:.44,rx=b.x-a.x,ry=b.y-a.y,dd=Math.hypot(rx,ry);if(dd>3.2||dd<.001)continue;
      if(dd<rr+.3){var f=(rr+.3-dd)/.3*1.3;sx-=rx/dd*f;sy-=ry/dd*f;}                                                  /* personal space */
      var rvx=(b.vx||0)-wx,rvy=(b.vy||0)-wy,vv=rvx*rvx+rvy*rvy;if(vv<1e-4)continue;var tc=-(rx*rvx+ry*rvy)/vv;if(tc<=0||tc>2.6)continue;
      var cx=rx+rvx*tc,cy=ry+rvy*tc,need=rr+.32,cd=Math.hypot(cx,cy);if(cd>=need)continue;
      var wq=(1-tc/2.6)*(need-cd)/need,sd=ux*cy-uy*cx>=0?1:-1;sx+=uy*sd*wq*sp*1.7;sy+=-ux*sd*wq*sp*1.7;if(tc<.9)brk=Math.max(brk,wq*(1-tc/.9));}   /* step aside: away from where they will be. Not round their own children, who follow on their trail: turning back, a parent and child used to block each other on the spot */
    var sl=Math.hypot(sx,sy),sm2=sp*1.1;if(sl>sm2){sx*=sm2/sl;sy*=sm2/sl;}var q=Math.min(1,dt*4.5);a.vx+=(wx*(1-.6*brk)+sx-a.vx)*q;a.vy+=(wy*(1-.6*brk)+sy-a.vy)*q;
    var nx=a.x+a.vx*dt,ny=a.y+a.vy*dt;
    if(!wk(nx,ny)&&wk(a.x,a.y)){if(wk(nx,a.y)){ny=a.y;a.vy*=.5;}else if(wk(a.x,ny)){nx=a.x;a.vx*=.5;}else{a.vx=wx;a.vy=wy;nx=a.x+wx*dt;ny=a.y+wy*dt;}}   /* stepping aside into something: slide along it rather than snap round */
    for(j=0;j<NB.length;j++){b=NB[j];if(b===a)continue;var rr2=b.parent===a?.22:b.kid?.34:.42,ex2=nx-b.x,ey2=ny-b.y,dd2=Math.hypot(ex2,ey2);if(dd2<rr2&&dd2>.001){var px2=nx+ex2/dd2*(rr2-dd2),py2=ny+ey2/dd2*(rr2-dd2);if(wk(px2,py2)){nx=px2;ny=py2;}}}   /* never inside anyone */
    var mv=Math.hypot(nx-a.x,ny-a.y);a.x=nx;a.y=ny;a.dist+=mv;
    var lt=a.trail[a.trail.length-1];if(!lt||Math.hypot(lt[0]-a.x,lt[1]-a.y)>.12){a.trail.push([a.x,a.y]);if(a.trail.length>26)a.trail.shift();}
    if(mv<.12*dt){a.stuck+=dt;if(a.stuck>1.4){a.path=findPath(a.x,a.y,a.goal.x,a.goal.y);a.stuck=0;}}else a.stuck=0;
    /* no headway: someone hemmed in by others edges back and forth on the spot, and their legs flick between walking and standing
       (Eric, 9 Dec 2026: "his legs are vibrating"). If they have got under .3 further in 1.6 s, they look for another way;
       the second time, or if they are nearly there, they stop where they are and look from there */
    if(DS===null){if(!a.pg||a.pg[3]!==a.goal)a.pg=[a.x,a.y,T,a.goal,0];else if(T-a.pg[2]>1.6){if(Math.hypot(a.x-a.pg[0],a.y-a.pg[1])<.3){a.pg[4]++;
        if(a.goal.kind!=="leave"&&(a.pg[4]>=2||Math.hypot(a.goal.x-a.x,a.goal.y-a.y)<1.6)){a.state="act";a.tAct=dur(a);a.path=[];a.pg=null;continue;}
        a.path=findPath(a.x,a.y,a.goal.x,a.goal.y);}a.pg[0]=a.x;a.pg[1]=a.y;a.pg[2]=T;}}
  }}
  // kids trail their parent, a step or two behind
  for(i=0;i<kids.length;i++){var k=kids[i],p=k.parent;k.alpha=p.alpha;if(p.state==="gone")continue;
    if(p.state==="rideIn"&&p.side&&k===p.kids[0]){k.x=p.x+.48;k.y=p.y+.04;k.vx=k.vy=0;continue;}
    if(DS!==null&&(p.dsS==="jump"||p.dsS==="lunge"||p.dsS==="ledge"||p.dsS==="legs"||p.dsS==="climb"||p.dsS==="loose")){k.x=p.x-.28;k.y=p.y+.22;k.vx=k.vy=0;continue;}   // a child goes with the parent, held on to
    if(DS===null&&XM&&xmKid(k,p,dt))continue;   /* at Christmas a child may run off to look at the presents under the tree (xmas.js) */
    if(k.stun>T||(DS!==null&&p.dsS!=="flee"&&p.dsS!=="escape"&&p.dsS!=="dodge"&&p.dsS!=="crawl")){k.vx=k.vy=0;continue;}
    var px=p.x,py=p.y,tx=px,ty=py,acc=0;for(j=p.trail.length-1;j>=0;j--){var t2=p.trail[j];acc+=Math.hypot(t2[0]-px,t2[1]-py);px=t2[0];py=t2[1];tx=px;ty=py;if(acc>=k.gap)break;}
    var kx=tx-k.x,ky=ty-k.y,kd=Math.hypot(kx,ky);
    if(kd>.1){var ks=Math.min(2,kd*3.5),m=ks*dt;k.vx=kx/kd*ks;k.vy=ky/kd*ks;k.x+=kx/kd*m;k.y+=ky/kd*m;k.dist+=m;}else{k.vx=k.vy=0;}
    if(DS===null&&NB){for(j=0;j<NB.length;j++){var o2=NB[j];if(o2===k||o2===p)continue;var rr3=o2.kid?.3:.36,ex3=k.x-o2.x,ey3=k.y-o2.y,dd3=Math.hypot(ex3,ey3);if(dd3<rr3&&dd3>.001){var px3=k.x+ex3/dd3*(rr3-dd3),py3=k.y+ey3/dd3*(rr3-dd3);if(wk(px3,py3)){k.x=px3;k.y=py3;}}}}   /* a child keeps out of strangers (and brothers and sisters) too */
  }
}

// pictogram people: men, women (dress; nobody has hair), kids (small, big head)

