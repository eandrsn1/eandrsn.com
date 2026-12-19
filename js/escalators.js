"use strict";
var escGr={k:"",g:null,c:null};
/* the two escalators, the edge light round the floor rim, floor lettering, soft light pools */
// one escalator, up only: it climbs out of the dark below the room's left edge and delivers people through a doorway
function escZ(x,y){return y>16&&x<3.2?-(Math.min(y,22)-16)*4/6:y<0&&x>20&&x<22.4?-Math.min(-y,6)*4/6:0;}
function escFade(y){return 1-sm(18.4-eo,21.4-eo,y);}
function escRail(x,front){
  var i,y0,y1,a,gl=front?"rgba(5,5,6,.5)":"rgba(5,5,6,.3)";
  // rounded newel, then a level stretch, then the handrail and skirt following the slope and fading with depth
  var D=DS!==null,ee=edir<0?1:0;if(D)pf=ee?3:5;   /* the newels and the level stretch sit on the floor: they move with the slab under them, never with the truss (they used to drop through standing floor) */
  var tc=[[15.1,0],[14.72,.08],[14.48,.38],[14.52,.72],[14.78,.93],[15.1,.95]],top=[],ci,cj;   /* the newel curve: a smooth spline through its six points, not six straight pieces */
  for(ci=0;ci<5;ci++){var c0=tc[Math.max(0,ci-1)],c1=tc[ci],c2=tc[ci+1],c3=tc[Math.min(5,ci+2)];for(cj=0;cj<8;cj++){var u=cj/8,u2=u*u,u3=u2*u,cr=function(a,b,c,d){return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u2+(3*b-a-3*c+d)*u3);};top.push(P(x,cr(c0[0],c1[0],c2[0],c3[0]),cr(c0[1],c1[1],c2[1],c3[1])));}}top.push(P(x,15.1,.95));
  g.fillStyle=gl;path(top,true);g.fill();st(.9,false,1.4);path(top,false);g.stroke();
  g.fillStyle=gl;path([P(x,15.1,0),P(x,16,0),P(x,16,.95),P(x,15.1,.95)],true);g.fill();st(.9,false,1.4);line(P(x,15.1,.95),P(x,16,.95));st(.9);line(P(x,15.1,0),P(x,16,0));   /* the lower edge as white as the handrail (Eric, 7 Dec 2026: it was grey) */
  /* down the slope it fades into the dark smoothly: each length is shaded from how bright its top end is to how bright its bottom end is
     (it used to be one flat brightness per half unit, so the fade went down in visible steps, Eric 3 Dec 2026). The shading runs across the
     screen only, since the joins between lengths are upright on screen: shaded along the slope, the panel under the rail stepped at every join */
  var gr=function(p0,p1,a0,a1,rgb){var q=g.createLinearGradient(p0[0],0,p1[0],0);q.addColorStop(0,"rgba("+rgb+","+a0.toFixed(3)+")");q.addColorStop(1,"rgba("+rgb+","+a1.toFixed(3)+")");return q;};
  if(!D){   /* whole: one fill and one unbroken line each, shaded with stops all the way down, so there is no join anywhere (separate lengths showed faint cuts, Eric 3 Dec 2026) */
    var ye=21.5,ys=[],bs=[],ts=[],yy;for(yy=16;yy<=ye+1e-6;yy+=.25){ys.push(yy);bs.push(P(x,yy,escZ(0,yy)));ts.push(P(x,yy,escZ(0,yy)+.95));}
    var xa=bs[0][0],xb=bs[bs.length-1][0],grs=function(base,rgb){var q=g.createLinearGradient(xa,0,xb,0);for(var j=0;j<ys.length;j++)q.addColorStop(clamp((bs[j][0]-xa)/(xb-xa),0,1),"rgba("+rgb+","+(base*escFade(ys[j])).toFixed(3)+")");return q;};
    g.fillStyle=grs(front?.5:.3,"5,5,6");path(bs.concat(ts.slice().reverse()),true);g.fill();
    st(1,false,1.4);g.strokeStyle=grs(.9,LINE);path(ts,false);g.stroke();st(1);g.strokeStyle=grs(.9,LINE);path(bs,false);g.stroke();return;}
  for(i=0;i<11;i++){y0=16+i*.5;y1=y0+.5;var a0=escFade(y0),a1=escFade(y1);if(a0<=.01)break;if(D)pf=escPc(ee,(y0+y1)/2).i;
    var b0=P(x,y0,escZ(0,y0)),b1=P(x,y1,escZ(0,y1)),t0=P(x,y0,escZ(0,y0)+.95),t1=P(x,y1,escZ(0,y1)+.95),fa=front?.5:.3;
    g.fillStyle=gr(b0,b1,fa*a0,fa*a1,"5,5,6");path([b0,b1,t1,t0],true);g.fill();
    st(1,false,1.4);g.strokeStyle=gr(t0,t1,.9*a0,.9*a1,LINE);line(t0,t1);st(1);g.strokeStyle=gr(b0,b1,.9*a0,.9*a1,LINE);line(b0,b1);}
}
function escBack(t){
  var k,kk,mir=ym!==null;
  escRail(1.2,false);   /* the far side first, so the steps hide it where they pass in front (it used to be drawn last and showed through them, Eric 7 Dec 2026) */
  /* the steps, far to near. On the way out (mirrored) the steps run down away from us: far is further down, and the risers face away, so only the treads are drawn
     (they used to be drawn near to far with their risers outlined, so they looked see-through) */
  var us=[];for(k=0;k<14;k++)us.push(reduce?k/14:(((k/14-eT(t)*.1*edir)%1)+1)%1);us.sort(function(p,q){return mir?q-p:p-q;});
  for(kk=0;kk<14;kk++){var u=us[kk],y=16+6*u,z=-4*u,al=escFade(y);if(al<=.01)continue;if(DS!==null)pf=escPc(edir<0?1:0,y+.2).i;
    var a=P(1.3,y,z),b=P(2.3,y,z),c=P(2.3,y+.43,z),d=P(1.3,y+.43,z),e=P(2.3,y+.43,z-.286),f=P(1.3,y+.43,z-.286);
    if(mir){g.fillStyle="#050506";path([a,b,c,d],true);g.fill();st(.6*al);path([a,b,c,d],true);g.stroke();continue;}
    g.fillStyle="#050506";path([a,b,c,e,f,d],true);g.fill();st(.6*al);path([a,b,c,d],true);g.stroke();path([c,e,f,d],false);g.stroke();}
  // the level run: steps flatten out and slide under the comb plate
  if(DS!==null)pf=edir<0?3:5;
  g.fillStyle="#050506";path([P(1.3,14.95,0),P(2.3,14.95,0),P(2.3,16,0),P(1.3,16,0)],true);g.fill();
  st(.5);for(k=0;k<3;k++){var fy=15.1+((((k*.3-(reduce?0:eT(t))*.6*edir)%.9)+.9)%.9);line(P(1.3,fy,0),P(2.3,fy,0));}
  st(.8);path([P(1.3,14.95,0),P(2.3,14.95,0),P(2.3,15.1,0),P(1.3,15.1,0)],true);fl(.12);g.fill();g.stroke();
}
function escFront(){
  escRail(2.4,true);
}
/* the way out: a second escalator on the back edge, to the right of the big screen, running down and away.
   It is the first one mirrored and moved across, with its steps running the other way. */
function esc2(front,t){gx=19.3;ym=16;eo=1.4;edir=-1;if(front)escRail(2.4,true);else escBack(t);gx=0;ym=null;eo=0;edir=1;}
/* the edge light: it runs round the rim of the floor, but at the escalator it climbs the near handrail, rides it down into the dark,
   comes back up the far handrail and steps onto the rim again */
var cRt=[],cLen=[],cTot=0,cOld=0,cEs=[],cLight=null;
function cAt(d){d=((d%cTot)+cTot)%cTot;for(var i=0;i<cRt.length;i++){if(d<=cLen[i]||i===cRt.length-1){var a=cRt[i],b=cRt[(i+1)%cRt.length],u=cLen[i]?d/cLen[i]:0;return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u,cEs.some(function(e){return i>=e[0]&&i<e[1];})?1:0,i];}d-=cLen[i];}}
function comet(t,part,top){
  if(reduce||DS!==null)return;var i,k,y,q;
  if(part===0){cLight=null;
    cRt=[];cOld=0;cEs=[];
    var NW=[[15.1,0],[14.72,.08],[14.48,.38],[14.52,.72],[14.78,.93],[15.1,.95]];
    var rp=function(x,y2,z,a,j){q=P(x,y2,z);cRt.push([q[0],q[1],a,j||0]);};
    // onto the first rail it meets, round the newel, down the handrail into the dark; back up the other rail and off again
    var det=function(xa,xb,yEnd){var i0=cRt.length;rp(xa,16,0,1);for(i=0;i<6;i++)rp(xa,NW[i][0],NW[i][1],1);rp(xa,16,.95,1);
      for(y=16.5;y<=yEnd;y+=.5)rp(xa,y,escZ(0,y)+.95,escFade(y));rp(xb,yEnd,escZ(0,yEnd)+.95,0,1);
      for(y=yEnd-.5;y>=16;y-=.5)rp(xb,y,escZ(0,y)+.95,escFade(y));for(i=5;i>=0;i--)rp(xb,NW[i][0],NW[i][1],1);cEs.push([i0,cRt.length]);rp(xb,16,0,1);};
    for(i=0;i<top.length;i++){var nb=top[(i+1)%top.length];cOld+=Math.hypot(nb[0]-top[i][0],nb[1]-top[i][1]);}
    cRt.push([top[0][0],top[0][1],1,0]);gx=19.3;ym=16;eo=1.4;det(1.2,2.4,20);gx=0;ym=null;eo=0;
    for(i=1;i<top.length-1;i++)cRt.push([top[i][0],top[i][1],1,0]);
    det(2.4,1.2,21.5);rp(0,16,0,1);
    cLen=[];cTot=0;for(i=0;i<cRt.length;i++){var nx=cRt[(i+1)%cRt.length],l=nx[3]?0:Math.hypot(nx[0]-cRt[i][0],nx[1]-cRt[i][1]);cLen.push(l);cTot+=l;}
  }
  if(!cTot)return;
  if(part===0){if(cHead===null)cHead=cOld*.07;cHead+=clamp(t-cPrevT,0,.1)*.06*cOld*cDir;cPrevT=t;}
  var head=cHead,tail=cOld*.1,N=56,stp=tail/N*cDir,hp=cAt(head);
  if(part===0){cLight=hp;
    // the light it throws: bright right at the tip, then falling away with distance the way a real point of light does
    var rr=8.5*s,gr=escGr.k===rr+RED&&escGr.c===g?escGr.g:null;   /* the same 41-stop gradient every frame, so it is made once (again after a resize or, iridescent, as the colour drifts) */
    if(!gr){gr=g.createRadialGradient(0,0,0,0,0,rr);for(k=0;k<=40;k++){var pp=k/40,w=1-pp*pp;gr.addColorStop(pp,"rgba("+RED+","+(.4*w*w/(1+Math.pow(pp/.24,2))).toFixed(4)+")");}escGr={k:rr+RED,g:gr,c:g};}
    /* behind the green-screen walls (x or y under .5, out to 5.5) the walls stand between the light and the floor in front, so it throws
       no light there: the pool fades out as the tip goes behind a wall's end and back in as it comes out. u,v: the tip on the floor plane */
    var o0=P(0,0,0),ex=P(1,0,0),ey=P(0,1,0),ax=ex[0]-o0[0],ay=ex[1]-o0[1],bx=ey[0]-o0[0],by=ey[1]-o0[1],dt=ax*by-ay*bx,hx=hp[0]-o0[0],hy=hp[1]-o0[1],
      u=(hx*by-hy*bx)/dt,v=(ax*hy-ay*hx)/dt,gd=Math.min(v<.5?u-5.5:9,u<.5?v-5.5:9),gv=hp[3]?1:clamp((gd+.3)/1.8,0,1);
    cLight=[hp[0],hp[1],hp[2]*gv,hp[3],hp[4]];   /* people near it pick up its colour (figures.js): not through the wall either */
    if(gv>0){g.save();path(top,true);g.clip();g.globalCompositeOperation="lighter";g.globalAlpha=hp[2]*gv;g.translate(hp[0],hp[1]);g.scale(1,SY/CX);g.fillStyle=gr;g.fillRect(-rr,-rr,rr*2,rr*2);g.restore();}g.globalAlpha=1;}
  g.lineCap="butt";
  /* the glow round the head of the light. It was one canvas shadow per segment (about 23 a frame), and each shadow costs the graphics card
     a fixed amount, together more than the rest of the room. Now three neighbouring segments share one shadow, with their average strength
     and width; the lines themselves are drawn exactly as before. Same colour on same colour composites the same in either order, so drawing
     all the glow first changes nothing. The shadow is cast by a copy of the path moved off the canvas, so only the glow lands */
  var segs=[],sg,gi;for(k=N-1;k>=0;k--){var a=cAt(head-k*stp),b=cAt(head-(k+1)*stp);
    if((a[3]||b[3])!==part)continue;if(Math.hypot(a[0]-b[0],a[1]-b[1])>Math.abs(stp)*1.6)continue;
    var f=1-k/N,al=Math.pow(f,1.7)*Math.min(a[2],b[2]);if(al<.01)continue;segs.push([a,b,f,al,k]);}
  if(!lite&&dark<=.5){var mx=W;for(i=0;i<segs.length;i++)mx=Math.max(mx,segs[i][0][0],segs[i][1][0]);
    /* the copy must leave the canvas whatever is in view: on a portrait phone the room runs far past the screen's right edge, and with
       a fixed W+400 the far-right segments' copies landed on screen as a stray orange line (Eric, 4 Dec 2026). The offset is in device
       pixels, so it uses the canvas's real scale, which includes the collapse's zoom */
    var OFF=mx+W+400,sxs=g.getTransform?g.getTransform().a:dpr;g.save();g.translate(-OFF,0);g.shadowOffsetX=OFF*sxs;g.shadowOffsetY=0;g.shadowBlur=14;
    for(i=0;i<segs.length;){if(segs[i][2]<=.6){i++;continue;}var n=0,sa=0,sw=0,sk=0;g.beginPath();
      for(gi=i;gi<segs.length&&n<3&&segs[gi][2]>.6;gi++,n++){sg=segs[gi];g.moveTo(sg[0][0],sg[0][1]);g.lineTo(sg[1][0],sg[1][1]);sa+=sg[3];sw+=1.1+1.7*sg[2];sk+=sg[4];}
      if(IRI&&!XM)RED=iriAt(T*.11+sk/n*.012);g.shadowColor="rgba("+RED+","+sa/n+")";g.strokeStyle="rgba("+RED+",1)";g.lineWidth=sw/n;g.stroke();i=gi;}
    g.restore();}
  glow(0);for(i=0;i<segs.length;i++){sg=segs[i];if(IRI&&!XM)RED=iriAt(T*.11+sg[4]*.012);st(sg[3],true,1.1+1.7*sg[2]);line(sg[0],sg[1]);}
  if(IRI&&!XM)RED=iriAt(T*.11);
  // the tip itself: the brightest point
  if(hp[3]===part&&hp[2]>.02){g.globalAlpha=hp[2];g.shadowColor="rgba("+RED+",1)";g.shadowBlur=lite?0:18;fl(1,true);g.beginPath();g.arc(hp[0],hp[1],2.6,0,TAU);g.fill();g.fill();g.shadowBlur=0;g.fillStyle="rgba(255,255,255,.9)";g.beginPath();g.arc(hp[0],hp[1],1.3,0,TAU);g.fill();g.globalAlpha=1;}
  glow(0);g.lineCap="round";
}
// lettering painted flat on the floor
function ftext(num,str,x,y){var p=P(x,y,0),a=g.globalAlpha;g.save();g.transform(CX,SY,-CX,SY,p[0],p[1]);
  g.font="500 "+(.44*s).toFixed(1)+"px 'IBM Plex Mono',monospace";g.textBaseline="alphabetic";var off=0;
  if(num){fl(.9,true);g.fillText(num,0,0);off=g.measureText(num+" ").width;}fl(.42);g.fillText(str,off,0);g.restore();g.globalAlpha=a;}
// a soft, bell-shaped falloff for light pools (no visible edge or rings)
function soft(gr,peak){for(var k=0;k<=12;k++){var p=k/12;gr.addColorStop(p,"rgba("+RED+","+(k===12?0:peak*(Math.exp(-p*p*5)-Math.exp(-5))).toFixed(4)+")");}return gr;}
function heart(x,y,r){g.beginPath();g.moveTo(x,y+r*.9);g.bezierCurveTo(x-r*1.7,y-r*.2,x-r*.7,y-r*1.3,x,y-r*.4);g.bezierCurveTo(x+r*.7,y-r*1.3,x+r*1.7,y-r*.2,x,y+r*.9);}

