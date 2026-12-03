"use strict";
/* destroy: support heights, old pin plate physics (unused), the falling 3D shape */
/* a button that has lost its footing is a real rigid body: a flat rectangular plate with mass and its own moment of inertia.
   It tips off its stalk, falls, and whichever corner meets the floor first takes the knock, which is what sets it spinning, skidding
   and bouncing until it has lost its energy and lies down. The floor under it is the surface of its slab, slope and all,
   so it slides when the slab tilts and drops away with it when the slab goes. */
var PINW={work:[13.5,.5,6.3],about:[13.5,15.1,3.1],insta:[28.75,8.5,4.7]};
// how high the top of whatever is standing or lying at this spot is: furniture, the raised clips, anything that has come down flat
function topAt(x,y,skip,nopb){var h=0,i,q,o;for(i=0;i<COL.length;i++){q=COL[i];if(skip&&skip.indexOf(q)>=0||nopb&&q.pb)continue;o=q[5]&&TOPS[q[5]];
    if(o){if(o.pv&&o.ang>1.2&&!o.out){var al=(x-o.pv[0])*o.d[0]+(y-o.pv[1])*o.d[1],lt=(x-o.pv[0])*o.d[1]-(y-o.pv[1])*o.d[0];if(al>0&&al<o.L*Math.sin(o.ang)&&Math.abs(lt)<o.w)h=Math.max(h,al/Math.tan(o.ang)+.04);}continue;}
    if(q[5]||q[4]>1.05||Math.min(q[2]-q[0],q[3]-q[1])<.5)continue;if(x>q[0]&&x<q[2]&&y>q[1]&&y<q[3])h=Math.max(h,q[4]);}return h;}
/* a button that has lost its power is a thin stiff plate, out in the room rather than on the glass. It drops, lands on its bottom edge on the floor
   or on whatever is under it, and goes over: usually onto its back, so the label ends up facing the ceiling, now and then onto its face.
   Lying down it belongs to the slab it is on: it slides when that leans and tumbles away, turning over and over, when that goes. */
function pinFall(k,el,to,g0,g1,dt){
  var td=T-DS,q=pinS[k],S,sg2;
  el.classList.toggle("dead",dark>.5);var fo=td<PINT[k]?1:Math.max(0,1-(td-PINT[k])/1.1);el.style.opacity=fo;if(fo<=0)el.style.visibility="hidden";return false;
  if(!q){if(td<PINT[k]){el.classList.toggle("dead",dark>.5);return false;}
    var hwp=(el._w||el.offsetWidth)/2,hhp=el.offsetHeight/2,W0=PINW[k];
    q=pinS[k]={x:W0[0],y:W0[1],z:W0[2]+hhp/s,vx:R(.5,1.5),vy:R(.5,1.5),vz:R(0,1.2),ph:0,w:0,ps:-Math.PI/4,wps:R(-.7,.7),hw:hwp/s,hh:hhp/s,hwp:hwp,hhp:hhp,dirF:RND()<.78?-1:1,st:0,home:-1,fz:0,lab:k==="insta"?"INSTAGRAM":k.toUpperCase()};el.style.visibility="hidden";}
  dt=Math.min(dt,.04);
  if(q.st===0){q.vz-=9*dt;q.z+=q.vz*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.ps+=q.wps*dt;var low=q.hh*Math.max(.03,Math.abs(Math.cos(q.ph)));
    S=inPoly(q.x,q.y)?pcAt(q.x,q.y):null;if(S&&(S.i>=9||S.st!==0))S=null;
    if(S){var fz=topAt(q.x,q.y);if(q.z-low<=fz&&q.z>fz-.5){q.z=fz+low;
        if(q.vz<-4.5&&!q.bn){q.bn=1;q.vz=-q.vz*.2;q.wps+=R(-1.5,1.5);}                                                         // comes down hard on its edge: one short hop
        else{q.home=S.i;q.fz=fz;q.vz=0;if(Math.abs(q.ph)>1.2){q.st=2;q.ph=(q.ph>0?1:-1)*Math.PI/2;}else{q.st=1;q.ph=q.dirF*R(.05,.14);q.w=q.dirF*R(.2,.9);}}}}}
  else if(q.st===1||q.st===2){S=PCS[q.home];var gxs=Math.sin(S.ay),gys=-Math.sin(S.ax),tl=Math.hypot(gxs,gys);
    if(q.st===1){q.w+=13.5/(2*q.hh)*Math.sin(q.ph)*dt;q.ph+=q.w*dt;q.ps+=q.wps*dt*.4;
      if(Math.abs(q.ph)>=Math.PI/2){sg2=q.ph>0?1:-1;if(Math.abs(q.w)>1.6&&!q.b2){q.b2=1;q.w=-q.w*.2;q.ph=sg2*(Math.PI/2-.002);}else{q.st=2;q.ph=sg2*Math.PI/2;q.w=0;q.vx+=-Math.sin(q.ps)*sg2*R(.2,.8);q.vy+=Math.cos(q.ps)*sg2*R(.2,.8);}}}   // slaps down flat, and skids a little the way it fell
    var kick=shkAmp*(q.st===2?.5:.15);q.vx+=(R(-1,1)*kick*4+(tl>.1?gxs*5.4:0))*dt;q.vy+=(R(-1,1)*kick*4+(tl>.1?gys*5.4:0))*dt;var dm=Math.max(0,1-(tl>.2?.8:3)*dt);q.vx*=dm;q.vy*=dm;
    var nx=q.x+q.vx*dt,ny=q.y+q.vy*dt,nt=topAt(nx,ny);if(nt>q.fz+.12){q.vx*=-.3;q.vy*=-.3;}else{q.x=nx;q.y=ny;}                 // brought up against something solid: it stops there
    var off=!inP(S.p,q.x,q.y),N=off&&inPoly(q.x,q.y)?pcAt(q.x,q.y):null,gone=S.st===2||(S.st===1&&S.th>.4);
    if(off&&N&&N.i<9&&N.st===0&&!gone){q.home=N.i;}
    else if(off||gone){var c0=pinC(q),m=mapPt(S,c0[0],c0[1],c0[2]);q.x=m[0];q.y=m[1];q.z=m[2];q.st=3;q.vx+=(S.vx||0)+R(-.5,.5);q.vy+=(S.vy||0)+R(-.5,.5);q.vz=off?0:(S.vz||0);q.w=R(-3,3);q.wps=R(-2.5,2.5);}
    else if(topAt(q.x,q.y)<q.fz-.08){var c1=pinC(q);q.x=c1[0];q.y=c1[1];q.z=c1[2];q.st=0;q.vz=0;q.bn=1;q.wps=R(-.6,.6);}}                                       // slid off whatever it was lying on
  else if(q.z>-90){q.vz-=5.4*dt;q.z+=q.vz*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.ph+=q.w*dt;q.ps+=q.wps*dt;}
  return true;}
// the middle of the plate, from where its bottom edge rests
function pinC(q){if(q.st===1||q.st===2)return [q.x-Math.sin(q.ps)*q.hh*Math.sin(q.ph),q.y+Math.cos(q.ps)*q.hh*Math.sin(q.ph),q.fz+q.hh*Math.abs(Math.cos(q.ph))+.02];return [q.x,q.y,q.z];}
function drawPins(low){for(var k in pinS){var q=pinS[k];if(q.z<-80)continue;if(((q.st===1||q.st===2)&&q.fz<.25&&Math.abs(q.ph)>1.2)!==!!low)continue;   // lying on the floor: under everything; otherwise over it
    if((q.st===0||q.st===3)&&q.z<-.5)holeClip();var C=pinC(q),ux=Math.cos(q.ps),uy=Math.sin(q.ps),sp=Math.sin(q.ph),cp=Math.cos(q.ph),vx=-uy*sp,vy=ux*sp,vz=cp;
    pfo=null;pf=-1;tp=null;gx=gy=0;zo=0;if(q.st===1||q.st===2)pf=q.home;else pfo=IDP;
    var pc=P(C[0],C[1],C[2]),pu=P(C[0]+ux*q.hw,C[1]+uy*q.hw,C[2]),pv=P(C[0]-vx*q.hh,C[1]-vy*q.hh,C[2]-vz*q.hh);pf=-1;pfo=null;if(pc[1]>H+300)continue;
    var front=(-uy+ux)*cp*.5-sp*.72>0;                                                                                           // which side of it is towards us
    g.save();g.globalAlpha=1;g.transform((pu[0]-pc[0])/q.hwp,(pu[1]-pc[1])/q.hwp,(pv[0]-pc[0])/q.hhp,(pv[1]-pc[1])/q.hhp,pc[0],pc[1]);
    g.fillStyle="#060607";g.strokeStyle="rgba(255,255,255,"+(front?.3:.2)+")";g.lineWidth=1;g.beginPath();if(g.roundRect)g.roundRect(-q.hwp,-q.hhp,q.hwp*2,q.hhp*2,6);else g.rect(-q.hwp,-q.hhp,q.hwp*2,q.hhp*2);g.fill();g.stroke();
    if(front){g.fillStyle="rgba(255,255,255,.34)";g.font="500 12px ui-monospace,SFMono-Regular,Menlo,monospace";g.textAlign="center";g.textBaseline="middle";g.fillText(q.lab,9,1);g.strokeRect(-q.hwp+10,-5,11,10);}g.restore();unclip();}}
/* the 3D shape was hanging in the air under its own power. When the lights go it drops: it lands with a bounce, rolls wherever the floor leans,
   knocks off anything solid, and goes over the edge or down with its slab as a free body, turning as it rolls. */
var SB3={on:false,free:false,x:23,y:14.7,z:2.3,vx:0,vy:0,vz:0,rx:0,ry:0,r:1.15,hit:false};
var SBM=null,SBR=[0,0];
// how high its middle sits when it rests on its lowest point, turned this way
function sbH(rx,ry){var m=SBM;if(!m)return SB3.r;var c1=Math.cos(rx+SBR[0]),s1=Math.sin(rx+SBR[0]),c2=Math.cos(ry+SBR[1]),s2=Math.sin(ry+SBR[1]),mn=1e9,i,p,st9=m.v.length>150?3:1;for(i=0;i<m.v.length;i+=st9){p=m.v[i];var z2=-p[0]*s2+(p[1]*s1+p[2]*c1)*c2;if(z2<mn)mn=z2;}return -mn;}
/* shapePhys now lives in destroy/bodies.js: the shape is a rigid body in the solver. */
