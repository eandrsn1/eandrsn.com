"use strict";
/* floor timeline clips and the 3D shapes and poses */
// timeline clips: track 0 picture (drives the big screen), 1 overlays, 2 audio
/* seven edits of the floor timeline, one per session, picked independently of the colour:
   0 an ordinary cut, 1 fast cutting, 2 long takes, 3 one unbroken sound bed, 4 a montage that speeds up, 5 densely layered, 6 long-short-long */
var clips=[];(function(){var C=roll.tl|0;
  function tlLen(tr,i,x){var r=rnd(tr*31+i+C*101);
    if(C===1)return .6+r*.9;if(C===2)return tr===0?2.8+r*1.8:1.2+r*2.6;if(C===3)return tr===2?12:1.2+r*1.6;
    if(C===4)return Math.max(.45,(tr===0?3:2.4)*(1-(x-7)/13)+r*.5);if(C===5)return tr===1?.7+r*1.1:tr===2?.5+r*.8:1.6+r*2;
    if(C===6)return i%2?.6+r*.5:2.6+r*1.4;return (tr===0?1.7:.9)+r*2.4;}
  function tlKeep(tr,i){var r=rnd(tr*17+i+5+C*53);if(C===2&&tr===1)return r>.55;if(C===3)return tr===2||i%2===0;if(C===5)return true;if(C===1)return r>.15;return r>.25;}
  for(var tr=0;tr<3;tr++){var x=7,i=0;while(x<18.7){var len=tlLen(tr,i,x);if(x+len>19)len=19-x;
  if(tr===0||tlKeep(tr,i))clips.push({x:x,y:3.1+tr*1.3,len:len,tr:tr,i:i});x+=len+(tr===0?0:.12);i++;}}})();
// the 3D department's model: one shape per accent colour, so a new session brings a new object
function grid(fn,nu,nv,cu,cv){var v=[],f=[],i,j;for(i=0;i<nu;i++)for(j=0;j<nv;j++)v.push(fn(i/(cu?nu:nu-1),j/(cv?nv:nv-1)));
  for(i=0;i<(cu?nu:nu-1);i++)for(j=0;j<(cv?nv:nv-1);j++)f.push([i*nv+j,((i+1)%nu)*nv+j,((i+1)%nu)*nv+(j+1)%nv,i*nv+(j+1)%nv]);return {v:v,f:f};}
function lathe(pr,nu){return grid(function(a,b){var p=pr[Math.round(b*(pr.length-1))];return [p[0]*Math.cos(a*TAU),p[0]*Math.sin(a*TAU),p[1]];},nu,pr.length,true,false);}
var SHAPES=[
  function(){return grid(function(a,b){a*=TAU;b*=TAU;return [(1.2+.48*Math.cos(b))*Math.cos(a),(1.2+.48*Math.cos(b))*Math.sin(a),.48*Math.sin(b)];},18,10,true,true);},   // pink: donut
  function(){return lathe([[0,1.45],[1.15,-1],[0,-1]],16);},                                                                                                    // orange: cone
  function(){return lathe([[0,1.2],[.95,1.2],[.95,-1.2],[0,-1.2]],16);},                                                                                        // yellow: cylinder
  function(){return lathe([[0,.6],[.72,.6],[1.3,.22],[0,-1.3]],8);},                                                                                            // green: cut gem
  function(){var v=[],k;for(k=0;k<8;k++)v.push([(k&1?1:-1)*.98,(k&2?1:-1)*.98,(k&4?1:-1)*.98]);return {v:v,f:[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]]};}, // ice: cube
  function(){var pr=[],k;for(k=0;k<=8;k++)pr.push([1.3*Math.sin(k*Math.PI/8),1.3*Math.cos(k*Math.PI/8)]);return lathe(pr,14);},                                 // blue: sphere
  function(){function c(a){var r=2+Math.cos(3*a);return [r*Math.cos(2*a)*.46,r*Math.sin(2*a)*.46,Math.sin(3*a)*.46];}                                            // violet: trefoil knot
    return grid(function(a,b){a*=TAU;b*=TAU;var p=c(a),q=c(a+.01),tx=q[0]-p[0],ty=q[1]-p[1],tz=q[2]-p[2],tl=Math.hypot(tx,ty,tz);tx/=tl;ty/=tl;tz/=tl;
      var nx=ty,ny=-tx,nl=Math.hypot(nx,ny)||1;nx/=nl;ny/=nl;var bx3=ty*0-tz*ny,by3=tz*nx-tx*0,bz3=tx*ny-ty*nx,r=.2;
      return [p[0]+r*(Math.cos(b)*nx+Math.sin(b)*bx3),p[1]+r*(Math.cos(b)*ny+Math.sin(b)*by3),p[2]+r*Math.sin(b)*bz3];},64,6,true,true);}
];
// iridescent: a twisted ribbon
if(IRI)SHAPES[0]=function(){return grid(function(a,b){a*=TAU;var w=(b-.5)*1.1,c=Math.cos(a),d=Math.sin(a);return [(1.15+w*c)*Math.cos(a),(1.15+w*c)*Math.sin(a),w*d];},40,4,true,false);};
var mesh=SHAPES[Math.max(0,PAL.indexOf(sess.c))]();
// its pose: hover (or tap) the model and it turns to a random x, y and z angle
/* five set poses per session, one for each keyframe marker on the floor beside it; each turn moves on to the next */
var POSES=[0,1,2,3,4].map(function(i){return [rnd(sess.seed*.007+i*3.1+1)*TAU,rnd(sess.seed*.009+i*5.7+2)*TAU,rnd(sess.seed*.005+i*7.3+3)*TAU];});
var spin={a:POSES[0],b:POSES[0],t0:-9,n:0,wait:0,vt:-9},objScr=[0,0],overObj=false;
function pose(){var u=reduce?1:clamp((T-spin.t0)/1.15,0,1),e=back(u);var vv=reduce?1:clamp((T-spin.vt)/1.4,0,1);return [spin.a[0]+(spin.b[0]-spin.a[0])*e,spin.a[1]+(spin.b[1]-spin.a[1])*e,spin.a[2]+(spin.b[2]-spin.a[2])*e+(vv<1?TAU*2*outCubic(vv):0)];}
function respin(){spin.a=pose();spin.n++;var tg=POSES[spin.n%5];spin.b=spin.a.map(function(v,i){var d=((tg[i]-v+Math.PI)%TAU+TAU)%TAU-Math.PI;return v+d*.6;});spin.t0=T;spin.wait=R(0,5);if(reduce)draw(12);}   /* each turn goes 60% of the way to the next pose, the short way round: a smaller turn every time (Eric, 3 Dec 2026) */

