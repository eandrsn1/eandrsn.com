"use strict";
/* destroy: the rope, Eric's run and hang, pets, screen cracks, planRoute() */
/* the rope. A line drops from above over the middle of the floor, and he (the one in the cap, at the desk) goes for it.
   He is on his feet when the lights go, holds on by the desk while the room comes apart, and breaks into a run at the last moment he can:
   off his own slab as it swings down, across the last one standing as it lets go, shouldering past anyone in the way, and a leap for the end of the rope
   as the floor drops from under him. The rope is a chain of links under gravity; his weight on the end, arriving at speed, is what sets it swinging. */
var HERO={mode:"sit",up:false,x:14.2,y:15.35,vx:0,vy:0,dist:0,trail:[],kids:[],dir:1,sp:null,ra:0},ROPE=null,RPW=[15.4,10.6];
function scr3(m){return [ox+(m[0]-m[1])*CX*s,oy+(m[0]+m[1])*SY*s-m[2]*s];}
/* where the rope comes down, and how he gets there, is settled before anything moves, because the floor has to go in the right order for it:
   any one of the nine pieces can be the last one standing, with the rope over it. From a spot by his desk the run to it takes all the time there is,
   across however many pieces lie between; each of those stays up until he is off it and goes a moment after. */
/* the big screen sometimes cracks: from a point where it took the knock, long splits run out to the edges, joined here and there by short ones, like a windscreen */
/* the dog, and the cat that sleeps on the monitor. An animal knows before the people do. It freezes, ears up; then it bolts for whichever piece of floor
   is soundest and crouches there until that starts to go too, and bolts again. The cat first has to get down off the monitor. */
var PETS=[];
function petsInit(){PETS=[];if(roll.act===6){var da=T*.8;PETS.push({k:"dog",x:4.3+.6*Math.cos(da),y:3.7+.45*Math.sin(da),z:0,sc:1,st:"calm",t:R(.3,1),spd:5.6,dir:1,path:[],air:false,jz:0});}
  if(roll.desk===2)PETS.push({k:"cat",x:13.52,y:13.76,z:2.08,sc:.6,st:"calm",t:R(.2,.8),spd:6.6,dir:1,path:[],air:false,jz:0,vz:1.8});}
function petsStep(td,dt){PETS.forEach(function(p){if(p.st==="gone"||p.st==="leap"||p.st==="held")return;p.moving=false;
    if(HERO.mode==="run"&&!p.air&&p.z<=0&&PL.path.length){if(!p.fast){p.fast=1;p.spd*=1.35;}
      if(HERO.pick&&!HERO.pkOff){if(td>(p.rp||0)){p.rp=td+.25;p.path=findPath(p.x,p.y,HERO.x,HERO.y,true);p.st="run";p.arr=1;p.toHero=1;}}   /* he is coming for it: it runs to him */
      else if(p.toHero!==2){p.toHero=2;var pe=PL.path[PL.path.length-1];p.path=findPath(p.x,p.y,pe[0]+R(-.7,.7),pe[1]+R(-.7,.7),true);p.st="run";p.arr=1;}}
    if(p.air){p.fv[2]-=GRAV*dt;p.x+=p.fv[0]*dt;p.y+=p.fv[1]*dt;p.jz+=p.fv[2]*dt;if(p.jz<-80)p.st="gone";return;}
    var pc=pcAt(p.x,p.y),i;p.pcI=pc.i;if(pc.st===2){var m=mapPt(pc,p.x,p.y,p.z);p.air=true;p.x=m[0];p.y=m[1];p.jz=m[2];p.z=0;p.fv=[R(-.6,.6),R(-.6,.6),0];return;}
    if(p.st==="calm"){if(td>p.t){p.st="startle";p.t=td+R(.5,1.1);}return;}
    if(p.st==="startle"){if(td>p.t)p.st="run";return;}
    if(p.z>0){p.vz-=GRAV*dt;p.z=Math.max(0,p.z+p.vz*dt);p.y+=2.2*dt;p.moving=true;return;}                                        // the cat coming down off the monitor, out over the desk
    if(p.st==="cower"){if(td>p.t||td>pc.tb-R(.9,1.3)){p.st="run";p.path=[];}return;}
    if(!p.path.length){var best=null;for(i=0;i<9;i++){var N=PCS[i];if(N.st===0&&td<N.tb-.3&&(!best||N.tb>best.tb))best=N;}if(!best){p.st="cower";p.t=1e9;return;}
      if(best===pc&&p.arr){p.arr=0;p.st="cower";p.t=td+R(1,2.6);return;}p.path=findPath(p.x,p.y,best.c[0]+R(-1.3,1.3),best.c[1]+R(-1.3,1.3),true);p.arr=1;if(!p.path.length){p.st="cower";p.t=td+R(.6,1.4);return;}}
    var wp=p.path[0],ex=wp[0]-p.x,ey=wp[1]-p.y,ed=Math.hypot(ex,ey);if(ed<.2){p.path.shift();return;}var mv=Math.min(ed,p.spd*dt),nx=p.x+ex/ed*mv,ny=p.y+ey/ed*mv,N2=inPoly(nx,ny)?pcAt(nx,ny):null;
    if(!N2||N2.i>=9||N2.st!==0){p.path=[];p.st="cower";p.t=td+R(.6,1.4);return;}
    if(blockedAt(nx,ny,p)&&!blockedAt(p.x,p.y,p)){var sx9=!blockedAt(nx,p.y,p),sy9=!blockedAt(p.x,ny,p);if(sx9)ny=p.y;else if(sy9)nx=p.x;else{p.path=[];p.st="cower";p.t=td+R(.4,.9);return;}}   /* never through the desk, a fallen prop, anything solid: slide along it, or stop and think again */p.x=nx;p.y=ny;if(Math.abs(ex-ey)>.02)p.dir=(ex-ey)>=0?1:-1;p.moving=true;});}                // will not set a paw on anything that is already going
var SCK=null,podUp=[false,false];
function webCrack(u0,v0,asp,big){var L=[],n=(big?10:4)+((RND()*(big?8:3))|0),i,k,rad=[];
  for(i=0;i<n;i++){var an=i/n*TAU+R(-.25,.25),len=Math.pow(RND(),.6)*(big?1.4:.9)+.1,ln=[[u0,v0]],u=u0,v=v0,tr=0;
    while(tr<len){var st3=R(.02,.07)*(1+tr*2);an+=RND()<.22?R(-.6,.6):R(-.04,.04);u+=Math.cos(an)*st3*asp;v+=Math.sin(an)*st3;tr+=st3;if(u<0||u>1||v<0||v>1){ln.push([clamp(u,0,1),clamp(v,0,1)]);break;}ln.push([u,v]);
      if(big&&RND()<.1&&tr>.1){var a2=an+(RND()<.5?1:-1)*R(.4,.9),br=[[u,v]],bu=u,bv=v,bt=0;while(bt<len*.4){var s4=R(.02,.06);bu+=Math.cos(a2)*s4*asp;bv+=Math.sin(a2)*s4;bt+=s4;if(bu<0||bu>1||bv<0||bv>1)break;br.push([bu,bv]);}br.d=.05+tr*.2;br.w=.6;if(br.length>1)L.push(br);}}
    ln.d=R(0,.06);ln.w=R(.8,1.4);rad.push(ln);L.push(ln);}
  // the rings: tight round the point of the blow, fewer and broken further out
  var rings=big?[.035,.07,.12,.2,.32]:[.08,.2];for(k=0;k<rings.length;k++)for(i=0;i<n;i++){if(RND()<.12+k*.17)continue;var A=rad[i],B=rad[(i+1)%n],pa=null,pb=null,j;
      for(j=0;j<A.length;j++)if(Math.hypot((A[j][0]-u0)/asp,A[j][1]-v0)>=rings[k]){pa=A[j];break;}for(j=0;j<B.length;j++)if(Math.hypot((B[j][0]-u0)/asp,B[j][1]-v0)>=rings[k]*R(.85,1.15)){pb=B[j];break;}
      if(!pa||!pb)continue;var ln2=[pa,[(pa[0]+pb[0])/2+(u0-(pa[0]+pb[0])/2)*.12,(pa[1]+pb[1])/2+(v0-(pa[1]+pb[1])/2)*.12],pb];ln2.d=.04+rings[k]*.5;ln2.w=.6;L.push(ln2);}
  return L;}
function mkScrCrack(){var m=RND();SCK=m<.3?null:{mode:m<.5?"early":"land",t:m<.5?R(2.4,6):-1,L:webCrack(R(.12,.88),R(.15,.85),.55,true)};if(SCK&&RND()<.35)SCK.L=SCK.L.concat(webCrack(R(.1,.9),R(.1,.9),.55,false));
  WCK=[null,null];[0,1].forEach(function(j){if(RND()<.45)WCK[j]={t:-1,L:webCrack(R(.2,.8),R(.2,.8),.8,false)};});}
var WCK=[null,null];
var ZM=1,ZC=[0,0];
var PTL=["hit refresh!","the refresh button! down there!","press refresh!","refresh. please!","that button! hit it!"];   /* what he says as he points at the refresh button */
var PL=null,LSI=6,sayEl=null,SAY=["i'm too young to die!","why aren't you helping me?!","hit refresh. please.","help!","i can't hold on!","don't just watch!","somebody do something!","is anyone there?","please. the button!","not like this!","i don't want to fall!","hello?!","my hands are slipping!","press it. press it!","help me!","please hurry!","oh f**k!"];
function say(h){if(!sayEl){sayEl=document.createElement("div");sayEl.className="say";document.body.appendChild(sayEl);SAY.sort(function(){return RND()-.5;});var hi9=SAY.indexOf("help!");if(hi9>0){SAY.splice(hi9,1);SAY.unshift("help!");}}var dgL=null;if(!h.sayX&&!h.dogSaid&&h.sayN>=1&&PETS.some(function(q){return q.st==="held";})){h.dogSaid=1;dgL=h.dogLine;}sayEl.textContent=tapW(h.sayX||dgL||SAY[h.sayN++%SAY.length]);h.sayX=null;sayEl.classList.add("on");h.sayT=T;h.sayD=clamp(1.5+sayEl.textContent.length*.075,2.2,6);   /* long enough to read comfortably: about 0.075 s a character, never under 2.2 s */if(/refresh|button|press/.test(sayEl.textContent)){var rb7=document.getElementById("re");if(rb7&&!rb7.classList.contains("flc")){rb7.classList.remove("fl2");void rb7.offsetWidth;rb7.classList.add("fl2");}}}
function sayPos(h){if(!sayEl)return;var scr=h.scrT&&h.sp&&(h.mode==="fall"||h.mode==="hang");   /* the scream after the rope goes: it falls with him and shakes */
  if(!scr&&(!h.sayT||T-h.sayT>(h.sayD||4.6)||h.mode!=="hang"||ROPE.snap)){sayEl.classList.remove("on");return;}var cb=cv.getBoundingClientRect(),w=sayEl.offsetWidth,x=ZC[0]+(h.sp[0]-ZC[0])*ZM+30,y=ZC[1]+(h.sp[1]-ZC[1])*ZM+s*.5;if(h.sayL===undefined)h.sayL=ROPE.ax>W*.5;if(h.sayL)x=ZC[0]+(h.sp[0]-ZC[0])*ZM-30-w;   /* rope on the right half: bubbles always on his left, and the other way round; never flipping */if(W<700){x=clamp(ZC[0]+(h.sp[0]-ZC[0])*ZM-w/2,10,W-w-10);y=ZC[1]+(h.sp[1]-ZC[1])*ZM+s*1.9*ZM;}else x=clamp(x,10,W-w-10);   /* a narrow screen: under him, centred, always inside the screen */var jx=0,jy=0,rot=0;
  /* while he hangs, every line appears in one and the same spot (Eric, 4 Dec 2026: they swung with him and were hard to read). It is fixed when he
     catches the rope: a bit below the middle of the rope's full length, just beyond the widest his swing goes (`swR`, worked out from
     the speed he catches it with; measured over 12 runs he gets to about .85 of it on the side he jumped towards, .6 on the way back), on the side with more room; the inner edge stays put whatever the line's width. On a narrow screen: centred under the
     lowest he can hang. Only the rope's top (which a swipe carries along, panShift) and the zoom are followed */
  if(!scr&&h.mode==="hang"&&ROPE){var r9=ROPE;
    if(!h.sayP){var L9=r9.seg*(r9.n-1),Lh9=Math.hypot(h.sp[0]-r9.ax,h.sp[1]-r9.ay);h.sayP=W<700?[0,r9.ay+Math.max(L9,Lh9)+s*2.6]:[(h.sayL?-1:1)*(Math.max((h.swR||0)*((h.sayL?-1:1)===h.swD?.9:.66),70)+45+s*.35),clamp(r9.ay+L9*.58,60,H-120)];}
    var bx9=ZC[0]+(r9.ax+h.sayP[0]-ZC[0])*ZM,by9=ZC[1]+(h.sayP[1]-ZC[1])*ZM;
    if(W<700){x=clamp(bx9-w/2,10,W-w-10);y=by9;}else{x=clamp(h.sayL?bx9-w:bx9,10,W-w-10);y=by9;}}if(scr){if(performance.now()-h.scrR>2100){sayEl.style.transition="opacity .45s";sayEl.classList.remove("on");return;}if(!h.scrP)h.scrP=W<700?[cb.left+x,cb.top+y+s*.45]:[cb.left+x+(h.sayL?-1:1)*38,cb.top+y-s*.2];sayEl.style.transform="translate("+h.scrP[0].toFixed(1)+"px,"+h.scrP[1].toFixed(1)+"px)";return;}   /* the swear: stays where it appeared, does not move, 0.7 s of real time, then fades */
  sayEl.style.transform="translate("+(cb.left+x+jx).toFixed(1)+"px,"+(cb.top+y+jy).toFixed(1)+"px)"+(rot?" rotate("+rot.toFixed(1)+"deg)":"");}
function pathLen(x,y,p){var L=0,i;for(i=0;i<p.length;i++){L+=Math.hypot(p[i][0]-x,p[i][1]-y);x=p[i][0];y=p[i][1];}return L;}
function planRoute(){var WP=[[16.7,16.3],[11.5,15.9],[12.4,16.6],[14.2,15.4],[9.6,16.9],[17.3,14.6],[15.8,16.9]],tr,i;
  for(tr=0;tr<400;tr++){var loose=tr>250,LS=PCS[(RND()*9)|0],b0=1e9,b1=1e9,b2=-1e9,b3=-1e9;LS.p.forEach(function(v){b0=Math.min(b0,v[0]);b1=Math.min(b1,v[1]);b2=Math.max(b2,v[0]);b3=Math.max(b3,v[1]);});
    var pj=[R(b0+.6,b2-.6),R(b1+.6,b3-.6)];if(!inP(LS.p,pj[0],pj[1])||!wk(pj[0],pj[1]))continue;   /* the take-off point, on the last piece of floor; the rope hangs a long jump away from it, out over the room */
    var S0=RND()<.6?[R(1.5,29),R(1.5,17)]:WP[(RND()*WP.length)|0];if(!inPoly(S0[0],S0[1])||pcAt(S0[0],S0[1]).i>=9||!wk(S0[0],S0[1]))continue;
    var wpath=findPath(14.2,15.4,S0[0],S0[1]),wL=pathLen(14.2,15.4,wpath),wl={},wx=14.2,wy=15.4,wc=0,wok=true,wi,wk2;if(wL>20)continue;
    for(wi=0;wi<wpath.length&&wok;wi++){var wex=wpath[wi][0]-wx,wey=wpath[wi][1]-wy,wel=Math.hypot(wex,wey),wn=Math.max(1,Math.ceil(wel/.2));for(wk2=1;wk2<=wn;wk2++){var wpx=wx+wex*wk2/wn,wpy=wy+wey*wk2/wn;if(!inPoly(wpx,wpy)){wok=false;break;}var wq=pcAt(wpx,wpy);if(wq.i>=9){wok=false;break;}wc+=wel/wn;wl[wq.i]=-9.5+wc/3.6;}wx=wpath[wi][0];wy=wpath[wi][1];}
    if(!wok)continue;wl[pcAt(S0[0],S0[1]).i]=-3;if(wl[7]===undefined||wl[7]<-9.5)wl[7]=-9.4;
    var ja=R(0,TAU),jd=R(8,9.75),rp=[pj[0]+Math.cos(ja)*jd,pj[1]+Math.sin(ja)*jd];if(!inPoly(rp[0],rp[1])||!inPoly(rp[0]+.7,rp[1])||!inPoly(rp[0]-.7,rp[1]))continue;   /* a jump of 8 to 9.75 units (Eric: 2.5 times the old 3.2 to 3.9), out over the void to the rope */
    var ru=R(loose?4:4.8,9),v=[pj[0]-Math.cos(ja)*ru,pj[1]-Math.sin(ja)*ru],d=ru+jd,cl9=true,c9;if(!inPoly(v[0],v[1])||!wk(v[0],v[1]))continue;   /* and a straight run-up of at least 4.8 (4 if nothing else will do) */
    for(c9=1;c9<8;c9++)if(!wk(v[0]+(pj[0]-v[0])*c9/8,v[1]+(pj[1]-v[1])*c9/8)){cl9=false;break;}if(!cl9)continue;
    var pin=findPath(S0[0],S0[1],v[0],v[1]),pb9=pin.length>1?pin[pin.length-2]:S0,ix=v[0]-pb9[0],iy=v[1]-pb9[1],il=Math.hypot(ix,iy)||1,ux=(pj[0]-v[0])/(d-jd),uy=(pj[1]-v[1])/(d-jd);
    if(il>.4&&(ix*ux+iy*uy)/il<.4)continue;   /* he comes into his run-up already heading the right way: no turning round at the last moment */
    var trip=RND()<.4,path=pin.concat([pj.slice()]),   /* the run-up itself is one straight line (checked clear above) */L=pathLen(S0[0],S0[1],path),avail=2.96-(trip?.34:0),spd=L*.8833/avail;if(spd<(loose?3.6:4.8)||spd>(loose?7.2:6.8))continue;
    var leave={},x=S0[0],y=S0[1],t=0,cum=0,last=-1,okp=true;for(i=0;i<path.length&&okp;i++){var ex=path[i][0]-x,ey=path[i][1]-y,el=Math.hypot(ex,ey),n=Math.max(1,Math.ceil(el/.15)),k;
      for(k=1;k<=n;k++){var px=x+ex*k/n,py=y+ey*k/n,pc=pcAt(px,py);cum+=el/n;t+=el/n/(cum>L*.65?spd*1.5:spd);if(pc.i>=9||!inPoly(px,py)){okp=false;break;}leave[pc.i]=t;last=pc.i;}x=path[i][0];y=path[i][1];}
    if(!okp||last!==LS.i)continue;delete leave[LS.i];return {LS:LS.i,rp:rp,S0:S0,path:path,spd:spd,L:L,trip:trip,leave:leave,wl:wl,wpath:wpath};}
  var c6=PCS[6].c,pth=findPath(14.2,15.4,c6[0],c6[1]+1.8);return {LS:6,rp:[c6[0],c6[1]],S0:[14.2,15.4],path:pth,spd:clamp(pathLen(14.2,15.4,pth)*.8833/2.96,3,7),L:pathLen(14.2,15.4,pth),trip:false,leave:{7:.5},wl:{7:-3},wpath:[]};}
/* phones (the sideways swipe view): as the collapse starts the view eases over to put the rope in the middle, so he and his bubbles will be on
   screen. That is the only time it moves by itself: once you swipe, it is yours. The rope, the leap and the fall are worked out in screen
   space, so whatever moves the view moves them with it (panShift); nothing jumps. Desktop never pans. */
function panShift(dp){if(!dp)return;var h=HERO,i;if(ROPE){ROPE.ax+=dp;for(i=0;i<ROPE.p.length;i++){ROPE.p[i][0]+=dp;ROPE.q[i][0]+=dp;}}if(h.s0)h.s0[0]+=dp;if(h.sp&&(h.mode==="fall"||h.mode==="gone"))h.sp[0]+=dp;if(h.cap)h.cap.x+=dp;
  PETS.forEach(function(q){if(q.scr)q.scr[0]+=dp;if(q.s0)q.s0[0]+=dp;if(q.pk0)q.pk0[0]+=dp;});ZC[0]+=dp;}
var dsPanLast=0,panUserT=-1e9,dsPanR=0;
function dsPan(dt){if(!panMode||DS===null||!ROPE){dsPanLast=pan;return;}panShift(pan-dsPanLast);dsPanLast=pan;}   /* the view never moves by itself in the collapse (Eric, 3 Dec 2026: "it literally should not change the camera perspective whatsoever"); only a swipe moves it, and the rope and the rest move with the room */
function heroInit(gT){RPW=PL.rp.slice();
  var h=HERO,n=46,i,ax=bx+pan+(RPW[0]-RPW[1])*CX*s,endY=by+(RPW[0]+RPW[1])*SY*s-3.1*s,   /* the end hangs well above head height: he has to jump up for it */
    ay=-40;h.mode="sit";h.up=false;h.x=14.2;h.y=15.35;h.gT=gT;h.scrT=0;h.snapR=0;h.dogSaid=0;h.dogLine=["you're really gonna let this dog fall?!","puppy's life hangs in the balance!","at least save the dog!"][(RND()*3)|0];   /* one of the three, if he ends up holding the dog */h.t0=gT-1.25;h.flc=0;h.stT=0;h.sndS=0;h.sayT=0;h.sayN=0;h.homed=0;h.fsnd=0;h.cap=null;h.pops=0;
  h.trip=PL.trip?R(.5,1.2):0;h.landT2=0;h.sp=null;h.dsS="cling";h.hold=[14.3,14.62,.9];h.air=false;h.trail=[];
  ROPE={n:n,seg:(endY-ay)/(n-1),ax:ax,ay:ay,p:[],q:[],att:false,on:false,cut:-1,snap:0,lk:n/20};h.rk=n-1;h.act="rest";h.face=0;h.cp=0;h.gn=0;for(i=0;i<n;i++){ROPE.p.push([ax,ay-(n-1-i)*ROPE.seg]);ROPE.q.push([ax,ay-(n-1-i)*ROPE.seg]);}}
function ropeStep(dt){var r=ROPE,i,k;if(!r||!r.on)return;dt=Math.min(dt,.033);
  /* the drop: the rope is let down straight and at full length, fast, then handed to the physics with a small sideways swing,
     so its end is hanging free (not still folded) long before he jumps for it */
  if(r.dropT===undefined){r.dropT=T;r.wph=R(0,TAU);r.wsd=RND()<.5?-1:1;}if(!r.dropped){var de=clamp((T-r.dropT)/1.15,0,1),e3=1-de,dy0=(r.n-1)*r.seg*e3*e3*e3,kk=r.kick||(r.kick=R(.6,1.1)*(RND()<.5?-1:1)*s*.04*dt*60);
    for(i=0;i<r.n;i++){var fi=i/(r.n-1),A9=s*1.15*Math.pow(e3,.9)*fi*fi,fold=.24*e3*fi*fi;   /* slack running down it as it uncoils, and the lower end still catching up */
      r.q[i][0]=r.p[i][0];r.q[i][1]=r.p[i][1];r.p[i][0]=r.ax+r.wsd*A9*Math.sin(fi*7.5-de*9+r.wph);r.p[i][1]=r.ay-dy0+i*r.seg*(1-fold);}
    if(de>=1){r.dropped=true;for(i=1;i<r.n;i++){r.q[i][0]=r.p[i][0]-kk*i/(r.n-1);r.q[i][1]=r.p[i][1];}}return;}var hi=r.att?clamp(Math.round(HERO.rk),1,r.n-1):-1;
  /* the load on it: how hard his hands are pulling, as a multiple of his weight, from how his hand-hold is accelerating (1 hanging still, more when
     he lands on it, stops a slide or hauls). The rope above his hands stretches with it (about 2% for his weight, as a static rope does), so a
     jolt shows as a dip and a spring back; and the rope sounds when it is suddenly loaded, a creak for a tug, the strands tightening for a hard jolt */
  if(r.att&&!r.snap){var hv=r.p[hi][1]-r.q[hi][1],ay2=r.hv===undefined?0:(hv-r.hv)/(dt*dt),ld=clamp((GRAV*s-ay2)/(GRAV*s),0,6);r.hv=hv;r.tn=(r.tn===undefined?1:r.tn)+(ld-(r.tn===undefined?1:r.tn))*Math.min(1,dt*25);
    if(r.tn>(r.tnP||0)+.0001&&r.tn>1.35&&!r.up){r.up=1;if(T>(r.ckT||0)){r.ckT=T+.7;if(r.tn>1.9)dsDry("tight",clamp(.08+(r.tn-1.9)*.08,.08,.24),R(.95,1.15));else dsDry("creak"+(1+((RND()*3)|0)),clamp(.06+(r.tn-1.35)*.12,.06,.16),R(.9,1.1));}}
    if(r.tn<1.15)r.up=0;r.tnP=r.tn;if(r.tn>(r.tnM||0))r.tnM=r.tn;}else{r.tn=r.att?r.tn:0;r.hv=undefined;}
  var eps=r.att&&!r.snap?clamp(.02*(r.tn||1),0,.07):0;
  for(i=r.rel?0:1;i<r.n;i++){var p=r.p[i],q=r.q[i],lost=r.snap&&(i>r.cut||r.rel),up5=r.snap&&!lost,hg=r.att&&!r.snap,vx=(p[0]-q[0])*Math.pow(lost?.998:up5?.955:hg?.9985:.985,dt*60),vy=(p[1]-q[1])*Math.pow(lost?.999:up5?.94:hg?.995:.98,dt*60);q[0]=p[0];q[1]=p[1];if(p[1]>H+900)continue;p[0]+=vx;p[1]+=vy+GRAV*s*dt*dt;}   /* damping per second, not per step; one gravity */
  for(k=0;k<34;k++){if(!r.rel){r.p[0][0]=r.ax+(DS!==null?shkX*.5:0);r.p[0][1]=r.ay;}for(i=0;i<r.n-1;i++){if(i===r.cut)continue;   // a snapped rope is two ropes
      var a=r.p[i],b=r.p[i+1],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,df=(d-r.seg*(i<hi?1+eps:1))/d,wa=i===0&&!r.rel?0:i===hi?.012:1,wb=i+1===hi?.012:1,ws=wa+wb;   // the link he hangs from is the hardest to move
      a[0]+=dx*df*wa/ws;a[1]+=dy*df*wa/ws;b[0]-=dx*df*wb/ws;b[1]-=dy*df*wb/ws;}}}
function heroStep(td,dt){var h=HERO,r=ROPE,G6=PCS[6];if(!r)return;
  if(td>h.gT-3.3&&!r.on)r.on=true;ropeStep(dt);var end=r.p[r.n-1],prv=r.p[r.n-2];   // the rope is thrown down late, a few seconds before the end
  if(h.mode==="sit"){if(td>.3){h.mode="stand";h.up=true;h.landT=T;h.dsS="brace";h.next=td+R(.5,.9);h.wp=0;}}   // on his feet the moment the shaking starts
  else if(h.mode==="stand"){h.pcI=pcAt(h.x,h.y).i;
    // looking for a way out: to one side of his slab, then the other, stopping to look about. He ends up at the spot the run will start from
    var WP=[[16.7,16.3],[11.5,15.9],[16.6,13.45],[12.4,16.6],[14.2,15.4],[9.6,16.9],[17.3,14.6]],home=td>h.gT-9.5?2:td>h.gT-11.6?1:0;
    if(home===1&&!h.homed){h.homed=1;h.path=findPath(h.x,h.y,14.2,15.4);}
    if(home===2&&h.homed<2){h.homed=2;h.path=findPath(h.x,h.y,14.2,15.4).concat(PL.wpath.map(function(q){return q.slice();}));}   // off across the floor, looking for a way out, to wherever the run will begin
    if(h.path&&h.path.length){h.dsS="flee";if(runPath(h,dt,home?4:3.6)){h.dsS="brace";h.landT=T;h.next=td+R(.5,1.3);}h.dir=(h.vx-h.vy)>=0?1:-1;}
    else{h.vx=h.vy=0;h.dsS="brace";if(Math.floor(td*2.5)%2===0)h.dir=1;else h.dir=-1;
      if(td>h.next&&!home){var W7=WP.filter(function(q){return pcAt(q[0],q[1]).i===7;});if(!W7.length)W7=[[14.2,15.4]];h.wp=(h.wp+1+((RND()*3)|0))%W7.length;var wp7=findPath(h.x,h.y,W7[h.wp][0],W7[h.wp][1]);if(okPath(wp7))h.path=wp7;else h.next=td+.5;}}
    /* the rope comes down. A beat to see it, then he drops whatever he was doing and runs for it, flat out, with each piece of floor going behind him,
       to a take-off point a long jump short of the rope. */
    if(r.on&&td>h.gT-3.3+.22){var d0=Math.hypot(PL.S0[0]-h.x,PL.S0[1]-h.y);h.mode="run";h.pick=PETS.some(function(q){return q.st!=="gone"&&!q.air;})&&RND()<.7;   /* usually (Eric, 3 Dec 2026) he scoops the dog (or cat) up off the floor on his way and jumps with it under his arm; otherwise it leaps and he catches it in the air */h.dsS="flee";h.spd=Math.min(7.2,PL.spd*(1+d0/Math.max(6,pathLen(PL.S0[0],PL.S0[1],PL.path))));h.runT=T;h.landT=T;
      h.path=(d0>.5?findPath(h.x,h.y,PL.S0[0],PL.S0[1]):[]).concat(PL.path.map(function(q){return q.slice();}));}}
  else if(h.mode==="run"){if(h.trip&&!h.stT&&T-h.runT>h.trip&&td<h.gT-1.3&&pathLen(h.x,h.y,h.path)>PL.L*.42)h.stT=T;var stum=h.stT&&T-h.stT<.34;h.dsS=stum?"brace":"flee";if(stum&&!h.landT2){h.landT2=1;h.landT=T;}   // sometimes his footing goes for a moment
    var rem9=pathLen(h.x,h.y,h.path),sprint=rem9<PL.L*.35;
    if(h.pick&&!h.pkT&&!h.pkOff){if(rem9<PL.L*.22)h.pkOff=1;else{var pp=PETS.filter(function(q){return q.st!=="gone"&&q.st!=="held"&&q.st!=="leap"&&!q.air&&q.z<=0&&Math.hypot(q.x-h.x,q.y-h.y)<.85;})[0];
      if(pp){h.pkT=T;h.landT=T;pp.st="held";pp.pkT=T;pp.pk0=scr3(mapPt(pcAt(pp.x,pp.y),pp.x,pp.y,0));}}}   /* close enough: he stops, crouches and scoops it up (0.42 s), then runs on with it */
    var pk=h.pkT&&T-h.pkT<.42,need9=rem9/Math.max(.06,h.gT-.12-td-(h.trip&&!h.stT&&!sprint?.34:0)-(pk?.42-(T-h.pkT):0));if(pk)h.dsS="brace";
    /* his pace is set by what is left to cover and the time left to cover it, so whatever holds him up he still reaches the take-off point at a full sprint,
       running straight at the rope, and never has to jump from anywhere else */
    if(pk){h.vx=h.vy=0;}var done=stum||pk?false:runPath(h,dt,clamp(sprint?need9:need9*.8833,3.4,10.5)),pc=pcAt(h.x,h.y);h.spr=sprint;h.pcI=pc.i;h.dir=(h.vx-h.vy)>=0?1:-1;
    if(done||td>h.gT+.3){PETS.forEach(function(p){if(p.st!=="gone"&&p.st!=="calm"&&p.st!=="held"&&!p.air&&p.z<=0&&Math.hypot(p.x-h.x,p.y-h.y)<10){p.st="leap";p.lt=T;p.s0=scr3(mapPt(pcAt(p.x,p.y),p.x,p.y,0));p.scr=p.s0.slice();}});
      if(AC){var wJ=AC.currentTime+.14,pJ=panOf(RPW[0],RPW[1]);dsHit("jump",wJ,.85,pJ,1);dsHit("boom",wJ,.9,pJ,1);dsHit("bighit",wJ,.95,pJ,1);}h.mode="leap";h.dsS="jump";h.lt=T;h.s0=scr3(mapPt(pc,h.x,h.y,0));h.sp=h.s0;
      /* the leap is a real projectile: his speed off the run carries him across, gravity alone shapes the arc. tf is how long it really takes;
         it is shown slowed down to .92 s, but its shape and the speed he arrives with are the real ones */
      var lD=Math.hypot(RPW[0]-h.x,RPW[1]-h.y)||1,lS=Math.max(7.5,Math.min(10.5,Math.hypot(h.vx||0,h.vy||0)||9));h.tf=clamp(lD/lS,.42,1.1);h.lv=[(RPW[0]-h.x)/h.tf,(RPW[1]-h.y)/h.tf];}}                       // the floor is going: jump for it
  else if(h.mode==="leap"){var u=clamp((T-h.lt)/Math.max(.92,(h.tf||0)*1.15),0,1);h.lu=u;var tx=end[0],ty=end[1]+2.2*s;var tf=h.tf||.6,gs=GRAV*s*tf*tf/2;h.sp=[h.s0[0]+(tx-h.s0[0])*u,h.s0[1]+(ty-h.s0[1])*u-gs*u*(1-u)];h.dir=tx>=h.s0[0]?1:-1;
    if(u>=1){dsNow("grab",.8,RPW[0],RPW[1],1);h.crk=T+R(2,3.5);h.mode="hang";h.dsS="ledge";r.att=true;h.ht=T;h.snapT=R(24,26.5);h.pn=0;h.rk=r.n-1;h.act="rest";h.an=T+R(1.6,2.2);h.cutF=R(.12,.82);
      /* his velocity as his hands close on it (screen px/s): across the screen, and straight down; motion towards or away from us cannot swing a rope drawn flat, so it is left out.
         He weighs far more than the end of the rope, so it takes nearly all of it */
      var dtr=Math.min(dt,.033),cvx=(h.lv[0]-h.lv[1])*CX*s,cvy=((ty-h.s0[1])+gs)/tf-(h.lv[0]+h.lv[1])*SY*s;
      /* the whole rope takes up his motion as one swing about its anchor (each link moving in proportion to how far down it is), replacing
         whatever swing it had from being thrown down: it can only swing the way he was going, as hard as he was going */
      /* he carries on in his jump: the rope swings out the way he was going, well past where it hung, and back, several times (Eric, 4 Dec 2026:
         he used to stop dead under it). A touch more than his real speed, for the picture, but never so far that he swings out of the screen */
      var sv=cvx*1.45,Lh=Math.max(s,Math.hypot(r.p[r.n-1][0]-r.ax,r.p[r.n-1][1]-r.ay)),room=sv>0?W*.92-r.ax:r.ax-W*.08,sA=Math.asin(clamp(room/Lh,0,1)),vM=Math.sqrt(2*GRAV*s*Lh*(1-Math.cos(sA)));sv=clamp(sv,-vM,vM);h.swR=Lh*Math.sin(Math.acos(clamp(1-sv*sv/(2*GRAV*s*Lh),0,1)));h.swD=sv<0?-1:1;   /* how far out that swing will carry him (screen px), for placing his speech bubbles */
      for(var ci=1;ci<r.n;ci++){var cf=ci/(r.n-1);r.q[ci][0]=r.p[ci][0]-sv*cf*dtr;r.q[ci][1]=r.p[ci][1]-Math.max(0,cvy)*.92*cf*cf*dtr;}}}   // caught it: his speed goes into the rope
  if(h.mode==="hang"){var tH=T-h.ht,hi=clamp(Math.round(h.rk),1,r.n-1),dg=PETS.some(function(q){return q.st==="held";});   /* dg: the dog is under his arm, one hand left for the rope */
    /* on the rope: he hauls himself up hand over hand, loses his grip and slides back down, and tries again. Every pull and every
       sudden stop goes into the rope as a real knock, so it sways and whips under him. Between attempts he hangs by one hand,
       looks out at whoever is watching, waves, and points down at the refresh button. After about a minute the rope gives. */
    if(!r.snap){
      if(h.act==="rest"){if(T>h.an){
          if(!dg&&tH>3.2&&(RND()<.45||(tH>11&&!h.pn))){h.act=tH>11&&!h.pn?"point":RND()<.55?"point":"wave";h.gn++;h.an=T+R(1.7,2.8);
            var rbe=document.getElementById("re"),cb=cv.getBoundingClientRect();if(rbe){var rb=rbe.getBoundingClientRect();h.pt=[rb.left+rb.width/2-cb.left,rb.top+rb.height/2-cb.top];
              if(h.act==="point"){h.pn++;rbe.classList.remove("fl2");void rbe.offsetWidth;rbe.classList.add("fl2");h.sayX=PTL[(h.pn-1+((RND()*PTL.length)|0))%PTL.length];say(h);}   /* whenever he points at it he says so */}}                         // each time he points at it, it lights up twice
          else if(!dg&&tH>4&&T>(h.swN||0)&&RND()<.3){h.act="swing";h.crk=Math.min(h.crk,T+.8);h.an=T+R(4.5,6.5);h.swN=T+R(9,14);h.sd=RND()<.5?1:-1;}   // tries to get the rope swinging, to reach something
          else{h.act="climb";say(h);h.goal=Math.max(r.n-12*r.lk,h.rk-(dg?R(.8,2.2):R(3,7.5))*r.lk);h.slipAt=RND()<(dg?.9:.82)?h.rk-(dg?R(.5,1.8):R(1.5,6.5))*r.lk:-9;h.cp=0;}}}
      else if(h.act==="climb"){if(T-h.sayT>(h.sayD||2.8)+.6)say(h);   /* he keeps calling out while he climbs: a new line once the last has been on screen long enough to read */
        var gq=dg?1:2,cpi=Math.floor(h.cp*gq+(dg?.75:.5));h.cp+=dt*(dg?.75:.625);if(Math.floor(h.cp*gq+(dg?.75:.5))>cpi)dsDry(   /* one grab sound each time a hand reaches the top and closes on the rope: the right at sin(cp·2π) = 1, the left at -1, so they alternate.
            Holding the dog only one hand climbs: one grab a cycle. (Eric, 3 Dec 2026: the hands used to go twice as fast as the grabs, which only the right hand had) */
          "glove"+(1+((RND()*4)|0)),R(.15,.22)*.7,R(.92,1.1));var sn=Math.sin(h.cp*TAU),pl=dg?Math.max(0,sn):Math.abs(sn);h.rk-=dt*(dg?2.3:1.15)*r.lk*pl*pl*(dg?.5:1);   /* he pulls on both hands now, at half the hand speed: the same overall speed up the rope */r.q[hi][1]-=pl*1.2*dt*dt*60;r.q[hi][0]+=Math.cos(h.cp*Math.PI)*1.1*dt*dt*60;   // each pull tugs the rope
        if(h.rk<=h.slipAt){h.act="slip";h.sv=0;h.stop=RND()<.24?r.n-1:Math.min(r.n-1,h.rk+R(.5,3.2)*r.lk);}
        else if(h.rk<=h.goal){h.act="rest";h.an=T+(dg?R(1.8,3.4):R(.5,1.5));}}
      else if(h.act==="swing"){var svx=(r.p[hi][0]-r.q[hi][0])/(dt*60),off=r.p[hi][0]-r.ax;if(Math.abs(svx)>.1)h.sd=svx>0?1:-1;r.q[hi][0]-=h.sd*.95*dt*dt*60;h.dir=h.sd;h.kv=svx;   // throws his weight with the swing, every pass a little wider
        var wide=clamp((Math.abs(off)-1.2*s)/(2.6*s),0,1);h.rk=Math.min(r.n-1,h.rk+dt*wide*r.lk*(.5+.9*Math.abs(Math.sin(T*5))));                         // the wider it goes the less he can hold: his hands creep down
        if(Math.abs(off)>3.9*s||T>h.an||(wide>.5&&RND()<dt*.5)){h.act="slip";h.sv=2*r.lk;h.stop=RND()<.3?r.n-1:Math.min(r.n-1,h.rk+R(1,4)*r.lk);}}
      else if(h.act==="slip"){h.sv+=10*r.lk*dt;h.rk+=h.sv*dt;
        if(h.rk>=h.stop){h.rk=h.stop;hi=clamp(Math.round(h.rk),1,r.n-1);r.q[hi][1]-=Math.min(1.3,h.sv/r.lk*.25)*dt*60;r.q[hi][0]+=R(-.5,.5)*dt*60;h.act="rest";h.an=T+R(.9,2);dsDry("glove"+(1+((RND()*4)|0)),.22*.7,1);}}   // caught himself: the jolt runs up the rope
      else if(T>h.an){h.act="rest";h.an=T+R(.3,.9);}
      var fT=h.act==="wave"||h.act==="point"||(h.act==="rest"&&tH>5)?1:0;h.face+=(fT-h.face)*Math.min(1,dt*7);
      if(tH>h.snapT-1.7&&!r.fray){r.fray=T;h.sayX=["i'm slipping!","no no no!","it's going!","not now. not now!"][(RND()*4)|0];   /* never "oh f**k!" here: this is the last thing he says before the snap, and the snap has its own "f**k" */say(h);dsNow("tight",.5,RPW[0],RPW[1],.85);dsNow("creak"+(1+((RND()*3)|0)),.45,RPW[0],RPW[1],1.15);}   // the strands start to part
      r.fc=clamp(Math.round(2+(h.cutF||.3)*(hi-8)),2,Math.max(2,hi-5));   /* the weak spot: anywhere from near the top to just above his hands, different each time */if(r.fray){var np9=Math.floor(clamp((T-r.fray)/1.7,0,1)*6);if(np9>(h.pops||0)){h.pops=np9;r.q[hi][1]-=.7*dt*60;r.q[hi][0]+=R(-.4,.4)*dt*60;gritAt(r.p[r.fc][0],r.p[r.fc][1],4,36);dsDry('tight',.07,R(1.5,1.9));h.face=0;}}
      if(tH>h.snapT-.32&&!h.sndS&&AC){h.sndS=1;var wS=AC.currentTime+Math.max(.295,h.snapT-tH),pS=panOf(RPW[0],RPW[1]);dsHit("sword",wS,.55,pS,1);dsHit("snap",wS,.9,pS,1);dsHit("hit2",wS,.8,pS,1);dsHit("boom",wS,.9,pS,1);dsHit("bighit",wS,.95,pS,1);}
      if(tH>h.snapT){r.snap=T;r.cut=r.fc;var cp2=r.p[r.cut],i3;
        for(i3=Math.max(1,r.cut-3);i3<=r.cut;i3++){r.q[i3][1]+=(.5+(i3-r.cut+3)*.25)*dt*60;r.q[i3][0]+=R(-.6,.6)*dt*60;}                                           // the upper half springs back
        for(i3=0;i3<7;i3++)chips.push({x:cp2[0],y:cp2[1],vx:R(-60,60),vy:R(-120,20),r:R(0,6),vr:R(-12,12),sz:R(1,2.4),t:T,life:R(.6,1.2)});
        puff(cp2[0],cp2[1],5,34,8);for(i3=Math.max(0,smoke.length-5);i3<smoke.length;i3++){smoke[i3].t=T-.22*smoke[i3].life;smoke[i3].r*=.7;}gritAt(cp2[0],cp2[1],22,110);h.act="slip";h.sv=0;h.stop=r.n-1;h.face=0;}}
    hi=clamp(Math.round(h.rk),1,r.n-1);var k0=clamp(Math.floor(h.rk),0,r.n-2),kf=clamp(h.rk-k0,0,1),pa=r.p[k0],pb=r.p[k0+1];
    h.sp=[pa[0]+(pb[0]-pa[0])*kf,pa[1]+(pb[1]-pa[1])*kf];var pu2=r.p[Math.max(r.cut+1,0,k0-5)];h.ra=Math.atan2(-(pb[0]-pu2[0]),pb[1]-pu2[1]);
    if(r.snap&&T-r.snap>.3){var lv=1/Math.max(.008,Math.min(dt,.033));h.fv=[(r.p[hi][0]-r.q[hi][0])*lv,(r.p[hi][1]-r.q[hi][1])*lv];   // he lets go of the dead rope and falls on his own
      h.cap={x:h.sp[0],y:h.sp[1]+.2*s,vx:R(-30,30)+(r.p[hi][0]-r.q[hi][0])*20/(dt*60),vy:-R(30,70),a:0,w:R(-3,3),sd:R(0,9)};h.mode="fall";h.dsS="loose";h.looseT=T;h.spin=R(1.1,1.9)*(RND()<.5?-1:1);h.sp=[h.sp[0],h.sp[1]+2.12*s*1.04];r.att=false;}}
  var zt=1,zp=h.sp&&(h.mode==="leap"||h.mode==="hang"||h.mode==="fall")?h.sp:scr3(mapPt(pcAt(h.x,h.y),h.x,h.y,1));
  if(ZM<1.003&&zt>1){ZC=[zp[0],zp[1]];}else if(zt>1){ZC[0]+=(zp[0]-ZC[0])*Math.min(1,dt*4);ZC[1]+=(zp[1]-ZC[1])*Math.min(1,dt*4);}ZM+=(zt-ZM)*Math.min(1,dt*(zt>ZM?9:3));
  PETS.forEach(function(p){var hsp=h.sp;if(p.st==="held"&&(h.mode==="run"||h.mode==="stand"))hsp=scr3(mapPt(pcAt(h.x,h.y),h.x,h.y,0));if(!hsp)return;if(p.st==="leap"){var pu=clamp((T-p.lt)/.6,0,1),hd9=holdPt(h,hsp,0),tn9=heroTurn();if(tn9){var c9=Math.cos(tn9[2]),s9=Math.sin(tn9[2]),dx9=hd9[0]-tn9[0],dy9=hd9[1]-tn9[1];hd9=[tn9[0]+dx9*c9-dy9*s9,tn9[1]+dx9*s9+dy9*c9];}var tx=hd9[0],ty=hd9[1];   /* it leaps for the very spot it will be held at, as he is turned now */p.dir=tx>=p.s0[0]?1:-1;p.scr=[p.s0[0]+(tx-p.s0[0])*pu*pu,p.s0[1]+(ty-p.s0[1])*pu-Math.sin(pu*Math.PI)*1.1*s*(1-pu*.5)];if(pu>=1)p.st="held";}   // it is dropping away under him when his arm closes round it
    else if(p.st==="held"){var low=!p.pk0?0:h.mode==="run"||h.mode==="stand"?1:h.mode==="leap"?1-ease(h.lu||0):0,hd8=holdPt(h,hsp,low),hcx=hd8[0],hcy=hd8[1]+Math.sin(T*5)*.015*s;   /* picked up off the floor: carried under his arm at the hip while he runs */if(p.pk0&&T-p.pkT<.42){var pq=ease(clamp((T-p.pkT)/.42,0,1));hcx=p.pk0[0]+(hcx-p.pk0[0])*pq;hcy=p.pk0[1]+(hcy-p.pk0[1])*pq;}p.scr=[hcx,hcy];   /* lifted from the floor up under his arm */if(h.mode==="gone")p.st="gone";}});
  if(r.snap&&!h.snapR)h.snapR=performance.now();if(r.snap&&!h.scrT&&performance.now()-h.snapR>400&&sayEl){h.scrT=T;h.scrR=performance.now();h.scrP=null;sayEl.style.transition="opacity .45s ease-out";sayEl.textContent="f**k";sayEl.classList.add("on");}   /* 0.4 s (real time: the snap is in slow motion) after the rope goes: a quick "fuck" (UI only; real-time clock, not the simulation) */
  sayPos(h);if(r.snap&&!h.fsnd&&T-r.snap>1.1){h.fsnd=1;fallSound();}
  /* ten seconds after he falls, someone out of sight above hauls up what is left of the rope: 1 to 5 separate pulls (the shorter the end left hanging, the fewer), each a quick heave on the top
     end with a pause after it, the rope jerking and swinging below; the last one takes it out of the picture. Silent (Eric asked for no sound on it) */
  if(r.snap&&!r.hz&&T-r.snap>10.3){var hy=r.p[Math.max(0,r.cut)][1],hn=hy<H*.12?1:hy<H*.25?2:hy<H*.42?3:3+((RND()*3)|0),fr=[],ft=0,k8;for(k8=0;k8<hn;k8++){fr.push(R(.7,1.3));ft+=fr[k8];}   /* fewer pulls for a short end: only one if hardly any of it hangs into the picture */
    var ft2=ft-fr[hn-1],up1=hn>1?Math.max(20,hy-28):0;   /* the first pulls bring its end up to just under the top of the picture, the last takes it out of sight */
    r.hz={n:hn,k:0,am:fr.map(function(q,i){return i<hn-1?up1*q/ft2:Math.max(70,hy-up1+60);}),t:T,y0:r.ay,from:r.ay,to:r.ay,du:0,lastS:0};}
  if(r.hz&&r.hz.k<=r.hz.n){var Z=r.hz;if(T>=Z.t){if(Z.k<Z.n){Z.from=r.ay;Z.to=Z.from-Z.am[Z.k];Z.t0=T;Z.du=R(.42,.62);Z.t=T+Z.du+R(.55,1.2);}Z.k++;}
    if(Z.t0!==undefined){var hu=clamp((T-Z.t0)/Z.du,0,1);r.ay=Z.from+(Z.to-Z.from)*hu*hu*(3-2*hu);}}
  if(r.snap&&!h.flc&&T-r.snap>2){h.flc=1;var rf=document.getElementById("re");if(rf){rf.classList.remove("fl2");rf.classList.add("flc");}}   // two seconds after the rope goes, the button starts to pulse and does not stop
  if(h.cap){var cq=h.cap;cq.vy=Math.min(150,cq.vy+260*dt);cq.vx*=1-.8*dt;cq.x+=(cq.vx+Math.sin(T*3.1+cq.sd)*46)*dt;cq.y+=cq.vy*dt;cq.a=Math.sin(T*3.1+cq.sd+1)*.7;if(cq.y>H+60)h.cap=null;}   // light, so it flutters down long after he has gone
  if(h.mode==="fall"){h.fv[1]+=GRAV*s*dt;h.sp[0]+=h.fv[0]*dt;h.sp[1]+=h.fv[1]*dt;if(h.sp[1]>H+300)h.mode="gone";}}
/* how his figure is turned as person() draws it, and about which point (screen): leaning into a sprint, the jump, the rope's angle while he hangs,
   the tumble once it snaps. Mirrors the rotations in figures.js for him (k is his figure scale, 1.04); null when he is drawn upright */
/* where he holds a pet (screen, before heroTurn turns it with him): under his arm, a touch to the side of his hip (figures.js draws his hip .78 of his
   height-unit k above his feet, k = 1.04 s), the same spot in every pose: running, jumping, hanging, falling. Carried off the floor (low 1) it rides
   a little lower and further out while he runs, and comes up to the hip during the jump. It used to sit at his chest in the jump and the fall and at
   his hip on the rope, so it jumped up and down him at the catch and at the snap (Eric, 4 Dec 2026: it should be stuck to him) */
function holdPt(h,hsp,low){var k=s*1.04,ft=h.mode==="hang"?[hsp[0],hsp[1]+2.12*k]:hsp;return [ft[0]+(.26+.1*low)*s,ft[1]-.78*k+(.03+.16*low)*s];}
function heroTurn(){var h=HERO,k=s*1.04;
  if((h.mode==="run"||h.mode==="stand")&&h.dsS==="flee"){var fp=scr3(mapPt(pcAt(h.x,h.y),h.x,h.y,0));return [fp[0],fp[1],(h.dir||1)*(h.spr?.2:.11)];}
  if(!h.sp)return null;
  if(h.mode==="leap"&&h.dsS==="jump"){var jl=(h.dir||1)*(.42*(1-(h.lu||0)*1.6));return [h.sp[0],h.sp[1]-.9*k,jl<0?jl*.5:jl];}
  if(h.mode==="hang"&&(h.dsS==="ledge"||h.dsS==="climb"||h.dsS==="legs"))return [h.sp[0],h.sp[1],h.ra||0];
  if(h.mode==="fall"&&h.dsS==="loose")return [h.sp[0],h.sp[1],(h.fdr||(rnd(1*7.7+3)<.5?-1:1))*(h.lay?Math.PI/2:0)+(h.spin||1)*Math.max(0,T-h.looseT)];
  return null;}
function heroDraw(){var r=ROPE,h=HERO,i;if(!r||!r.on)return;g.globalAlpha=1;st(.85,false,1.5);g.beginPath();g.moveTo(r.p[0][0],r.p[0][1]);
  for(i=1;i<r.n;i++){if(i-1===r.cut)g.moveTo(r.p[i][0],r.p[i][1]);else g.lineTo(r.p[i][0],r.p[i][1]);}g.stroke();
  if(r.cut>=0){st(.7,false,1);for(i=0;i<2;i++){var e=r.p[r.cut+i],o2=r.p[r.cut+i+(i?1:-1)],fx=e[0]-o2[0],fy=e[1]-o2[1],fl2=Math.hypot(fx,fy)||1;fx/=fl2;fy/=fl2;   // frayed ends
      line(e,[e[0]+fx*5-fy*2.5,e[1]+fy*5+fx*2.5]);line(e,[e[0]+fx*6,e[1]+fy*6]);line(e,[e[0]+fx*4+fy*2.5,e[1]+fy*4-fx*2.5]);}}
  if(r.fray&&!r.snap&&r.fc){var fu=clamp((T-r.fray)/1.7,0,1),fp=r.p[r.fc],fq=r.p[r.fc+1],fdx=fq[0]-fp[0],fdy=fq[1]-fp[1],fl3=Math.hypot(fdx,fdy)||1;fdx/=fl3;fdy/=fl3;   // strands spring out one after another, and the rope thins where it will go
    g.strokeStyle="#050506";g.lineWidth=1.5*fu;line([fp[0]-fdy*.5,fp[1]+fdx*.5],[fq[0]-fdy*.5,fq[1]+fdx*.5]);
    for(i=0;i<6;i++){var fs=clamp(fu*6-i,0,1);if(fs<=0)continue;var sdn=i%2?1:-1,ft=i/6,bx3=fp[0]+(fq[0]-fp[0])*ft,by3=fp[1]+(fq[1]-fp[1])*ft,ln3=(3+i*1.1)*fs,up3=i%3===0?-1:1;st(.8,false,.8);
      g.beginPath();g.moveTo(bx3,by3);g.quadraticCurveTo(bx3-fdy*sdn*ln3,by3+fdx*sdn*ln3,bx3-fdy*sdn*ln3*1.3+fdx*up3*ln3,by3+fdx*sdn*ln3*1.3+fdy*up3*ln3+Math.sin(T*30+i)*.6);g.stroke();}}
  fl(.9);g.beginPath();g.arc(r.p[r.n-1][0],r.p[r.n-1][1],2.2,0,TAU);g.fill();
  if(h.cap){var cq=h.cap,hr2=.18*s*1.04;g.save();g.globalAlpha=1;g.translate(cq.x,cq.y);g.rotate(cq.a);fl(.92);g.beginPath();g.ellipse(hr2*1.05,hr2*.08,hr2*.72,hr2*.28,0,0,TAU);g.fill();g.beginPath();g.ellipse(0,0,hr2*1.1,hr2*1.02,0,Math.PI,TAU);g.closePath();g.fill();g.restore();}
  /* a pet he carries is drawn turned exactly as his body is (heroTurn), about the same point, so it stays tucked under his arm while he leans into
     his run, jumps, swings on the rope and tumbles (Eric, 4 Dec 2026: it drifted off him as he swung; it was always drawn upright) */
  PETS.forEach(function(q){if((q.st==="leap"||q.st==="held")&&q.scr){reveal=1;var ht9=q.st==="held"?heroTurn():null;if(ht9){g.save();g.translate(ht9[0],ht9[1]);g.rotate(ht9[2]);g.translate(-ht9[0],-ht9[1]);}
    drawDog({dog:true,scr:q.scr,x:0,y:0,z:0,sit:q.st==="held",curl:q.st==="held"&&h.mode==="hang",str:q.st==="leap",dir:q.st==="held"?(h.dir||1):q.dir||1,sc:q.sc*.92});if(ht9)g.restore();}});
  if(h.mode==="leap"||h.mode==="hang"||h.mode==="fall")person({hero:true,src:h,x:h.x,y:h.y,type:"m",dsS:h.dsS,looseT:h.looseT,dir:h.dir,a:.95,seed:1,scale:1.04,moving:false,dist:0});}
function pickAnchor(a,S){var b=null,bd=1e9;ANC.forEach(function(q){var d=Math.hypot(q[0]-a.x,q[1]-a.y);if(pcAt(q[0],q[1])!==S)d+=50;if(d<bd){bd=d;b=q;}});
  if(bd>40){a.anc=[a.x,a.y];a.hold=[a.x+.3,a.y+.2,.05];a.path=[];}else{a.anc=[b[0]+R(-.25,.25),b[1]+R(-.25,.25)];a.hold=[b[0],b[1],b[2]];a.path=findPath(a.x,a.y,a.anc[0],a.anc[1]);}}
function runPath(a,dt,sp){if(!a.path||!a.path.length)return true;if(a.skT===undefined||T-a.skT>.4){if(a.skT!==undefined&&T-a.skT<.6&&Math.hypot(a.x-a.skX,a.y-a.skY)<.1&&a!==HERO){a.path=[];a.skT=undefined;a.vx=a.vy=0;return true;}a.skT=T;a.skX=a.x;a.skY=a.y;}   // getting nowhere: give it up and do something else
  var wp=a.path[0],ex=wp[0]-a.x,ey=wp[1]-a.y,ed=Math.hypot(ex,ey);if(ed<.18){a.path.shift();return !a.path.length;}
  var mvd=Math.min(ed,sp*dt),j2;if(DS!==null&&a!==HERO&&a.dsS!=="escape"){var nq=inPoly(a.x+ex/ed*(mvd+.25),a.y+ey/ed*(mvd+.25))?pcAt(a.x+ex/ed*(mvd+.25),a.y+ey/ed*(mvd+.25)):null;if(nq&&nq.i<9&&nq.i!==a.pcI&&nq.st!==0){a.path=[];a.vx=a.vy=0;return true;}}
  var sx4=ex/ed*mvd,sy4=ey/ed*mvd;if(DS!==null&&a!==HERO&&!blockedAt(a.x,a.y,a)&&blockedAt(a.x+sx4,a.y+sy4,a)){   /* something solid in the way: slide along it, or stop against it; never through */
    if(!blockedAt(a.x+sx4,a.y,a))sy4=0;else if(!blockedAt(a.x,a.y+sy4,a))sx4=0;else{a.vx=a.vy=0;return false;}}
  a.x+=sx4;a.y+=sy4;var k4=mvd>1e-6?sp/mvd:0;a.vx=sx4*k4;a.vy=sy4*k4;a.dist+=Math.hypot(sx4,sy4)*1.5;
  for(j2=0;j2<adults.length;j2++){var o2=adults[j2];if(o2===a||o2.state==="gone"||o2.air||o2.dsS==="loose")continue;var qx=a.x-o2.x,qy=a.y-o2.y,qd=Math.hypot(qx,qy);if(qd<(a===HERO?.7:.55)&&qd>.001){if(a===HERO){var ps=(.7-qd),ox3=o2.x-qx/qd*ps,oy3=o2.y-qy/qd*ps;if(wk(ox3,oy3)){o2.x=ox3;o2.y=oy3;}else{o2.x+=-qy/qd*ps;o2.y+=qx/qd*ps;}if(DS!==null&&o2.dsS&&o2.dsS!=="fallen"&&o2.dsS!=="ledge"&&o2.dsS!=="climb"&&o2.dsS!=="jump"&&RND()<.5){o2.dsS="fallen";o2.fallT=T;o2.up=R(.6,1.4);o2.path=[];o2.fdr=qx>0?-1:1;}continue;}   // he does not go round: they are shoved aside, and half of them go down
    var pu=(.55-qd)*.5,nx3=a.x+qx/qd*pu,ny3=a.y+qy/qd*pu;if(wk(nx3,ny3)){a.x=nx3;a.y=ny3;}}}   // shouldering past, not through
  var lt2=a.trail[a.trail.length-1];if(!lt2||Math.hypot(lt2[0]-a.x,lt2[1]-a.y)>.12){a.trail.push([a.x,a.y]);if(a.trail.length>26)a.trail.shift();}return false;}
var qPrev=0,shkAmp=0,QK=0;
var shkX=0,shkY=0,pinS={},PINT={work:3.3,about:3.38,insta:3.46},dsPrev=0;
/* whether a person on foot can be at this spot: not inside furniture, a standing wall or screen, or anything leaning over that is higher than a knee */
function blockedAt(x,y,a){return solidAt(x,y,a.pcI)||topAt(x,y,null,true)>.5||heavyAt(x,y);}
