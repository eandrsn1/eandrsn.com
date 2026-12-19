"use strict";
/* globals, session and per-session rolls, resize(), projection P(), drawing helpers, G() */
/* RND is the one source of chance for the whole site. Normally it is the browser's own; while the destroy simulation is stepping it is
   switched to a seeded stream (destroy/clock.js), so a collapse can be replayed. GRAV: the one gravity, in floor units (1 unit is about 1 m). */
var RND=Math.random,GRAV=9.81;
var cv=document.getElementById("c"),g=cv.getContext("2d"),cvf=document.getElementById("cf"),gf=cvf?cvf.getContext("2d"):null,gfUsed=false;   /* cf: a clear layer above the buttons, for what passes in front of them */
var W=0,H=0,s=20,bx=0,by=0,ox=0,oy=0,gx=0,gy=0,ym=null,eo=0,edir=1,rc=null,DS=null,pf=-1,pfo=null,dark=0,tp=null,dpr=1,zo=0,CX=.866,SY=.5;
var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
var LINE="255,255,255",RED="255,38,38",INK="rgba(5,5,6,.9)",TAU=6.2832;
var hot=null,hotPin=null,hotCv=null,hit={},dprCap=2,lite=false,fN=0,fT=0,fW=0,panMode=false,pan=0,maxPan=0,panV=0,panDrag=false,panMoved=0,panX=0,T=0,reveal=1,flashOn=false,hopOn=false;

var floor=[[0,0],[27,0],[27,8],[30.5,8],[30.5,12],[27,12],[27,19],[4,19],[4,16],[0,16]];
var tall=[[6.78,.6,2.36],[1.2,21.5,-3.6],[2.4,21.5,-2.6],[9.5,.2,5.2],[17.5,.2,5.2],[.5,.5,4],[5.5,.5,4],[.5,5.5,4],[27.9,8.3,3.5],[29.6,8.3,3.5],[13.5,.5,6.3],[13.5,15.1,3.1],[28.75,8.5,4.7],[21.7,-2.5,-.7]];

function clamp(v,a,b){return v<a?a:v>b?b:v;}
/* the seven rainbow colours, vibrant: red, orange, yellow, green, blue, indigo, violet (Eric, 6 Dec 2026) */
// a session lasts 10 minutes from first open: same accent and same weather on refresh, new ones after that
var PAL=["255,38,38","255,130,0","255,230,0","0,235,70","0,160,255","80,80,255","185,60,255"];
var sess=(function(){var now=Date.now(),o=null;try{o=JSON.parse(localStorage.getItem("ea-session"));}catch(_){}
  if(!o||typeof o.start!=="number"||typeof o.seed!=="number"||now-o.start>=600000||now<o.start||(PAL.indexOf(o.c)<0&&o.c!=="iri")){
    var c=RND()<1/225?"iri":PAL[(RND()*PAL.length)|0],nx=null;try{nx=sessionStorage.getItem("ea-next");sessionStorage.removeItem("ea-next");}catch(_){}
    if(nx&&(nx==="iri"||PAL.indexOf(nx)>=0))c=nx;   // the refresh button asks for the next colour in the cycle   // 1 session in 225 is the iridescent one (three times rarer than the first 1 in 75; Eric, 3 Dec 2026)
    o={start:now,seed:(RND()*1e6)|0,c:c};try{localStorage.setItem("ea-session",JSON.stringify(o));}catch(_){}}
  return o;})();
/* the rare eighth colour is iridescent: it drifts through cyan, violet, pink, gold and mint, like oil on water */
var IRI=sess.c==="iri",IRIS=[[120,230,255],[170,125,255],[255,110,200],[255,200,120],[140,255,190]];
function iriAt(u){u=((u%1)+1)%1*5;var i=Math.floor(u),f=u-i,a=IRIS[i%5],b=IRIS[(i+1)%5];f=f*f*(3-2*f);return Math.round(a[0]+(b[0]-a[0])*f)+","+Math.round(a[1]+(b[1]-a[1])*f)+","+Math.round(a[2]+(b[2]-a[2])*f);}
RED=IRI?iriAt(0):sess.c;
/* Christmas (xmas.js): the names that start it, and whether it is on in this session (it lasts the rest of the session, through a refresh) */
var XMN=["katarina","olof","filippa","robben","jack","joe","ruth","chester","george","aileen","semaj","aoife","sally","rachel","sandy","will","giovanni","ray","ollie","billy","tom","jane","bill","nisse","alice","kobey","lucas","dylan","kiran","isabelle","wänglöv","wanglov","edsmyr","jonathan","megan","kate","adam","amelie","david","paloma","vivian","elin","alva","isabel","emma","chris","peter","hannah","laoise","ciara","harry","ella","andrew","hanna","annie","william","amélie","ross","lily","stevie","diarmuid","yosef","samuel","ben","ricardo","luke","isabella"],XMD={katarina:"Mamma",olof:"Pappa",diarmuid:"Diddler",wanglov:"Wänglöv",amelie:"Amélie","amélie":"Amélie"},XM=null;   /* XMD: how a name is written when it differs from the plain capital (wanglov is for keyboards without å, ä, ö) */
/* kept only in this tab (sessionStorage), so a new visit always opens without Christmas until a name is typed (Eric, 19 Dec 2026); a refresh in the same tab keeps it */
/* only a refresh keeps it (Eric, 19 Dec 2026: closing the tab and coming back still showed Christmas, since browsers hand a reopened tab its
   sessionStorage back): it must be a reload, and the page must have been left under 20 s before (stamped as it goes, "ea-xmas-out").
   A page brought back from the back/forward cache with Christmas on is reloaded without it */
try{localStorage.removeItem("ea-xmas");var xmo=JSON.parse(sessionStorage.getItem("ea-xmas")),xnv=performance.getEntriesByType&&performance.getEntriesByType("navigation")[0],xout=+sessionStorage.getItem("ea-xmas-out")||0;
  if(xmo&&xmo.s===sess.start&&XMN.indexOf(xmo.n)>=0&&xnv&&xnv.type==="reload"&&Date.now()-xout<20000)XM={n:xmo.n,t0:-1e4,c0:"255,38,38",tx:1};else sessionStorage.removeItem("ea-xmas");}catch(_){}
addEventListener("pagehide",function(){try{if(sessionStorage.getItem("ea-xmas"))sessionStorage.setItem("ea-xmas-out",String(Date.now()));}catch(_){}});
addEventListener("pageshow",function(e){if(e.persisted&&XM){try{sessionStorage.removeItem("ea-xmas");}catch(_){}location.reload();}});
if(XM)RED="255,38,38";document.documentElement.style.setProperty("--acc",RED);
// other things rolled once per session, independently of the colour:
// the act being filmed (1 of 7), the thing on the desk (1 of 7), a moose (1 session in 100), and, 1 session in 1000, a whale in the sky. Balloons are separate: about 1 in 20 of the people who come up the escalator carries one.
function rnd(n){var x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);}
var roll={act:(function(u){return u<.05?6:[0,1,2,3,4,5,7][Math.min(6,Math.floor((u-.05)/.95*7))];})(rnd(sess.seed*.013+11)),   /* the dog and handler (6) is rare: 1 session in 20; the other seven acts share the rest evenly */desk:Math.floor(rnd(sess.seed*.017+23)*7),
  visitor:rnd(sess.seed*.011+37)<.01?"moose":null,whale:rnd(sess.seed*.023+53)<.001,sky:rnd(sess.seed*.031+71)<.002?"aurora":null,tl:Math.floor(rnd(sess.seed*.029+41)*7)};
try{var pv=JSON.parse(localStorage.getItem("ea-preview"));if(pv)for(var pk in pv)roll[pk]=pv[pk];}catch(_){}
if(location.hash==="#podcast")roll.act=7;   // a link straight to the two-chair conversation
function resize(){
  dpr=Math.min(window.devicePixelRatio||1,dprCap);
  W=window.innerWidth;H=window.innerHeight;
  cv.width=W*dpr;cv.height=H*dpr;if(cvf){cvf.width=W*dpr;cvf.height=H*dpr;}
  var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,i,px,py;
  function ext(x,y,z){px=(x-y)*CX;py=(x+y)*SY-z;if(px<x0)x0=px;if(px>x1)x1=px;if(py<y0)y0=py;if(py>y1)y1=py;}
  for(i=0;i<floor.length;i++){ext(floor[i][0],floor[i][1],0);ext(floor[i][0],floor[i][1],-.45);}
  for(i=0;i<tall.length;i++)ext(tall[i][0],tall[i][1],tall[i][2]);
  var side=W<700?14:34,top=(W<700?80:50)+42,bot=30;
  /* a phone on its side (short and wide): the margins shrink with the height, as they are on a laptop, so the room fills the screen as it does there (Eric, 4 Dec 2026: the fixed margins left the room tiny) */
  if(H<=500&&W>=560){top=Math.round(H*.12);bot=Math.round(H*.04);side=24;}
  // on a phone the set is drawn at full height and you swipe sideways to look along it
  panMode=W<700&&H>W&&matchMedia("(pointer:coarse)").matches;
  s=panMode?(H-top-bot)/(y1-y0):Math.min((W-side*2)/(x1-x0),(H-top-bot)/(y1-y0));
  maxPan=panMode?Math.max(0,((x1-x0)*s-W)/2+70):0;pan=clamp(pan,-maxPan,maxPan);
  if(typeof measure==="function")measure();
  bx=side+(W-side*2-(x1-x0)*s)/2-x0*s;
  by=top+(H-top-bot-(y1-y0)*s)/2-y0*s;
  /* a portrait phone opens looking a little to the right of the room's middle (Eric, 7 Dec 2026, from a screenshot of his iPhone): the screen's centre falls 71% of the way
     from the green-screen corner to the Work screen's left edge, so the desk sits on the left, the Work screen on the right and the 3D shape near the middle. Until he swipes, a resize keeps it there */
  if(panMode&&!(typeof panUserT==="number"&&panUserT>0))pan=clamp(W/2-(bx+(8-.2)*CX*.71*s),-maxPan,maxPan);
}
function P(x,y,z){z=(z||0)+zo;if(rc){var X=x-rc[0],Y=y-rc[1];x=rc[2]+X*rc[4]-Y*rc[5];y=rc[3]+X*rc[5]+Y*rc[4];}x+=gx;y=ym===null?y+gy:ym-y;
  if(DS!==null){
    if(tp){var TX=x-tp[0],TY=y-tp[1],c1=Math.cos(tp[2]),s1=Math.sin(tp[2]),c2=Math.cos(tp[3]),s2=Math.sin(tp[3]),TY2=TY*c1-z*s1,TZ=TY*s1+z*c1;x=tp[0]+TX*c2+TZ*s2;y=tp[1]+TY2;z=-TX*s2+TZ*c2;}
    var pc=pfo||(pf>=0?PCS[pf]:pcAt(x,y)),X1=x-pc.c[0],Y1=y-pc.c[1],Z1=z-pc.cz;
    if(pc.M){var pm=pc.M;x=pc.o[0]+pm[0]*X1+pm[1]*Y1+pm[2]*Z1;y=pc.o[1]+pm[3]*X1+pm[4]*Y1+pm[5]*Z1;z=pc.o[2]+pm[6]*X1+pm[7]*Y1+pm[8]*Z1;}   /* a rigid body from the solver: any attitude at all (destroy/bodies.js) */
    else{var ca=Math.cos(pc.ax),sa=Math.sin(pc.ax),cb=Math.cos(pc.ay),sb=Math.sin(pc.ay),Y2=Y1*ca-Z1*sa,Z2=Y1*sa+Z1*ca;x=pc.c[0]+X1*cb+Z2*sb+pc.ox;y=pc.c[1]+Y2+pc.oy;z=-X1*sb+Z2*cb+pc.z+pc.cz;}}
  return [ox+(x-y)*CX*s, oy+(x+y)*SY*s-z*s];}
function st(a,red,w){g.strokeStyle="rgba("+(red?RED:LINE)+","+(red&&dark?a*(1-.88*dark):a)+")";g.lineWidth=w||1;}
function fl(a,red){g.fillStyle="rgba("+(red?RED:LINE)+","+(red&&dark?a*(1-.88*dark):a)+")";}
function path(pts,close){g.beginPath();for(var i=0;i<pts.length;i++){var p=pts[i];if(i)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1]);}if(close)g.closePath();}
function line(a,b){g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();}
function glow(a,red){if(lite||dark>.5){g.shadowBlur=0;return;}g.shadowColor="rgba("+(red?RED:LINE)+","+a+")";g.shadowBlur=a?14:0;}
// solid-looking wire box: faces are filled with the background so lines behind it are hidden
/* a box, modelled whole: all six faces, of which only those turned towards the camera are drawn, at any attitude (a prop can be on its side
   in the collapse and its far corner must then be there). At rest this is exactly the old drawing: top, the two front faces, nine edges.
   A face is towards the camera when its corners, listed anticlockwise round its outward side, wind clockwise on screen (y down). */
var BOXF=[[4,5,6,7],[0,3,2,1],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];   /* top, bottom, -y, +x, +y, -x */
function faceOn(q){var a=0;for(var i=0;i<q.length;i++){var u=q[i],v=q[(i+1)%q.length];a+=u[0]*v[1]-v[0]*u[1];}return a>0;}
function box(x,y,z,w,d,h,fillA,red){
  var c=[P(x,y,z),P(x+w,y,z),P(x+w,y+d,z),P(x,y+d,z),P(x,y,z+h),P(x+w,y,z+h),P(x+w,y+d,z+h),P(x,y+d,z+h)],f,i,on=[],seen={};
  for(f=0;f<6;f++){var q=BOXF[f].map(function(n){return c[n];});if(faceOn(q))on.push(f);}
  g.fillStyle=INK;g.beginPath();on.forEach(function(f){var q=BOXF[f];g.moveTo(c[q[0]][0],c[q[0]][1]);for(i=1;i<4;i++)g.lineTo(c[q[i]][0],c[q[i]][1]);g.closePath();});g.fill();
  if(fillA){var lid=on.indexOf(0)>=0?0:on.indexOf(1)>=0?1:-1;if(lid>=0){fl(fillA,red);path(BOXF[lid].map(function(n){return c[n];}),true);g.fill();}}
  g.beginPath();on.forEach(function(f){var q=BOXF[f];for(i=0;i<4;i++){var a=q[i],b=q[(i+1)%4],k=a<b?a+"-"+b:b+"-"+a;if(seen[k])continue;seen[k]=1;g.moveTo(c[a][0],c[a][1]);g.lineTo(c[b][0],c[b][1]);}});g.stroke();
}
function R(a,b){return a+RND()*(b-a);}
function ease(u){return u*u*(3-2*u);}
function sm(a,b,x){x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);}
function outCubic(u){u=1-u;return 1-u*u*u;}
function back(u){var c=1.70158*1.4;return u<.5?(Math.pow(2*u,2)*((c+1)*2*u-c))/2:(Math.pow(2*u-2,2)*((c+1)*(u*2-2)+c)+2)/2;}
function G(i){unclip();g.globalAlpha=1;zo=0;reveal=1;gx=gy=0;pfo=null;pf=DS===null?-1:PF[i];tp=null;if(DS!==null&&pf>=0&&PCS[pf].st===2&&PCS[pf].z<-.5)holeClip();if(IRI&&!reduce&&!XM)RED=iriAt(T*.11+i*.055);}
/* touch devices (phone, iPad: no hover, a finger for a pointer) say "tap" where the site says "click". A laptop with a touch screen still has a trackpad, so it keeps "click". */
/* visitor counts: an event for Umami (cloud.umami.is, Events; Eric, 6 Dec 2026). Nothing personal is sent; it only counts on eandrsn.com
   (the script's data-domains), and does nothing when the script has not loaded or is blocked */
/* a balloon's fill (Eric, 6 Dec 2026: only 3% see-through): the colour it always had over the black room (35% accent on #050506), now 97%
   opaque, so whoever walks behind it no longer shows through. Dims in a dark room as before; in the collapse, as before, it does not */
function balFill(){var q=RED.split(","),m=.35*(dark&&DS===null?1-.88*dark:1),c=[5,5,6].map(function(b,i){return Math.round(b+(+q[i]-b)*m);});return "rgba("+c.join(",")+",.97)";}
function trk(n,d){try{if(window.umami&&typeof umami.track==="function")umami.track(n,d);}catch(_){}}
var TOUCH=!!(window.matchMedia&&matchMedia("(hover:none) and (pointer:coarse)").matches);if(TOUCH)document.documentElement.classList.add("touch");
function tapW(s){return TOUCH?String(s).replace(/\bclick/g,"tap").replace(/\bClick/g,"Tap").replace(/\bCLICK/g,"TAP"):s;}
