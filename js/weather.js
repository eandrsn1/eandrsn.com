"use strict";
/* weather spells, lightning, whale, northern lights, meteors */
// weather behind the set: it drifts between clear, light rain, heavy rain and snow
var drops=[];for(var i=0;i<260;i++)drops.push({x:rnd(i*3+1),y:rnd(i*3+2),d:rnd(i*3+7),ph:rnd(i+9)*TAU});
var SNB=[];for(var i=0;i<25;i++)SNB.push([]);for(var i=0;i<drops.length;i++)SNB[Math.round(drops[i].d*24)].push(i);   /* snowflakes by brightness, for batched fills */
var KINDS=[["clear",0],["rain",.3],["rain",1],["snow",.4],["snow",.9],["storm",1]],PHASE=300,kindMemo={},bolt=0,skyNow={kind:"clear",amt:0,fade:0},lastBolt=-1;
// very rare, and only in season: a meteor shower in summer (Jun-Aug), northern lights in winter (Dec-Feb)
var MONTH=new Date().getMonth(),RARE=MONTH>=5&&MONTH<=7?"meteors":null;
var PREVIEW={"thunderstorm":"storm","northern-lights":"aurora","meteor-shower":"meteors"};
// how likely each kind of spell is: clear, light rain, heavy rain, light snow, heavy snow, thunderstorm (about 1 spell in 24)
var KW=[5,.9,.55,1.9,1.2,.5];   /* snow clearly more common than rain (Eric, 3 Dec 2026) */
function wpick(r,ex){var tot=0,i;for(i=0;i<KW.length;i++)if(i!==ex)tot+=KW[i];r*=tot;for(i=0;i<KW.length;i++){if(i===ex)continue;r-=KW[i];if(r<=0)return i;}return 0;}
// five-minute spells in a random order that is different every session and never repeats back to back
function kindAt(k){
  if(RARE&&rnd(sess.seed*.0019+k*5.3)<.04)return [RARE,1];
  if(kindMemo[k]===undefined){var prev=-1,cur=0;
    for(var i=0;i<=k;i++){cur=wpick(rnd(sess.seed*.731+i*7.13),-1);if(cur===prev&&cur!==0)cur=wpick(rnd(sess.seed*.377+i*3.7),prev);prev=cur;}
    kindMemo[k]=cur;}
  return KINDS[kindMemo[k]];}
/* a held-key weather (loader.js) lasts WXHOLD seconds and is remembered in localStorage "ea-wx" {k, a, at}, so a refresh keeps it until its time is up */
var WXHOLD=600;
(function(){try{var o=JSON.parse(localStorage.getItem("ea-wx"));if(!o)return;var gone=(Date.now()-o.at)/1000;
  if(gone>=0&&gone<WXHOLD&&["rain","storm","snow","aurora","clear"].indexOf(o.k)>=0)wxOv={kind:o.k,amt:+o.a||0,t0:-gone,dur:WXHOLD,auto:false,from:null};else localStorage.removeItem("ea-wx");}catch(_){}})();
if(XM)xmSnow(true);   /* Christmas (xmas.js): snow for the rest of the session */
function weather(t){
  var w=Math.max(0,(Date.now()-sess.start)/1000),k=Math.floor(w/PHASE),u=w-k*PHASE,i,p,forced=PREVIEW[location.hash.slice(1)]||roll.sky;
  var ph=forced?[forced,1]:kindAt(k),fade=forced||reduce?1:clamp(Math.min(u,PHASE-u)/8,0,1),amt=ph[1],kind=ph[0];bolt=0;
  // weather asked for with a held key: what was there fades out, the new weather fades in and stays 10 minutes (Eric, 7 Dec 2026; it used to stay
  // under two minutes and then wander off to something else), also through a refresh, and then the session's own weather comes back
  if(wxOv&&!reduce){var we=T-wxOv.t0;
    if(we>wxOv.dur){wxOv=null;wxBack=T;try{localStorage.removeItem("ea-wx");}catch(_){}}
    if(wxOv){if(we<0){kind=wxOv.from[0];amt=wxOv.from[1];fade=wxOv.from[2]*(-we/3);}else{kind=wxOv.kind;amt=wxOv.amt;fade=Math.min(1,we/4,(wxOv.dur-we)/4);}}}
  if(!wxOv&&T-wxBack<5)fade*=(T-wxBack)/5;
  skyNow.kind=kind;skyNow.amt=amt;skyNow.fade=fade;
  if(kind==="clear"||fade<=0)return;
  if(kind==="rain"||kind==="storm"){
    var n=Math.round((40+amt*220)*(lite?.5:1)),sp=.75+amt*.7,len=(.025+amt*.035)*H,sl=.18+amt*.1,bk;g.lineCap="butt";
    for(bk=0;bk<3;bk++){g.beginPath();for(i=bk;i<n;i+=3){p=drops[i];var v=sp*(.7+p.d*.6),y=((p.y+t*v)%1)*(H+len)-len*.2,x=((p.x+(p.y+t*v)*sl*H/W)%1)*(W+60)-30,l=len*(.5+p.d*.8);g.moveTo(x,y);g.lineTo(x-l*sl,y-l);}
      st((.16+bk*.13+amt*.12)*.62*fade,false,bk===2?1.3:1);g.stroke();}
    g.lineCap="round";
    if(kind==="storm"&&!reduce)lightning(t,fade);
  }else if(kind==="snow"){
    var m=Math.round((60+amt*200)*(lite?.5:1));
    /* flakes are filled in 25 batches by brightness (brightness rounded to 1/40 at most) instead of one fill each */
    for(var sb=0;sb<SNB.length;sb++){var sl2=SNB[sb],any=false;g.beginPath();
      for(var sj=0;sj<sl2.length;sj++){i=sl2[sj];if(i>=m)break;p=drops[i];var vy=.02+p.d*.05,yy=((p.y+t*vy)%1)*(H+12)-6,xx=((p.x+Math.sin(t*.5+p.ph)*.012*(.4+p.d)+t*.004)%1)*W,sr=.8+p.d*1.9;g.moveTo(xx+sr,yy);g.arc(xx,yy,sr,0,TAU);any=true;}
      if(any){fl((.2+sb/24*.55)*fade);g.fill();}}
  }else if(kind==="aurora")aurora(t,fade);
  else if(kind==="meteors")meteors(t,fade);
}
// a fork every few seconds; the sky flashes and the room's outline catches it
function lightning(t,fade){
  var slot=Math.floor(t/32),fire=slot*32+rnd(slot*3.1+sess.seed*.001)*18,age=t-fire,i;if(age<0||age>.7)return;
  if(slot!==lastBolt){lastBolt=slot;thunder(slot);}
  var inten=Math.exp(-age*4.6)*(age<.1||(age>.18&&age<.28)?1:.45)*fade;bolt=Math.min(1.4,inten*1.4);
  g.fillStyle="rgba(232,238,255,"+(.24*inten).toFixed(3)+")";g.fillRect(0,0,W,H);
  if(age<.32){var x=W*(.1+.8*rnd(slot*7.7)),pts=[[x,0]],bi=3+Math.floor(rnd(slot*5)*3);
    for(i=1;i<=9;i++){x+=(rnd(slot*13+i)-.5)*W*.085;pts.push([x,H*.66*i/9]);}
    if(!lite){var lg=g.createRadialGradient(pts[5][0],pts[5][1],0,pts[5][0],pts[5][1],H*.6);lg.addColorStop(0,"rgba(225,232,255,"+(.2*inten).toFixed(3)+")");lg.addColorStop(1,"rgba(225,232,255,0)");g.fillStyle=lg;g.fillRect(0,0,W,H);}
    g.shadowColor="rgba(255,255,255,1)";g.shadowBlur=lite?0:30;g.strokeStyle="rgba(255,255,255,"+Math.min(1,inten*1.3).toFixed(3)+")";g.lineWidth=2.8;path(pts,false);g.stroke();
    var bp=[pts[bi]],bx2=pts[bi][0],by2=pts[bi][1],sg=rnd(slot*2.2)<.5?-1:1;for(i=1;i<=4;i++){bx2+=sg*(.3+rnd(slot*17+i))*W*.035;by2+=H*.05;bp.push([bx2,by2]);}
    g.lineWidth=1.1;path(bp,false);g.stroke();g.shadowBlur=0;}
}
// one session in a thousand: a whale swims slowly across the sky behind the room
function whale(t){
  if(!(roll.whale||location.hash==="#sky-whale"))return;
  var per=75,u=reduce?.5:((t+16)%per)/48;if(u>1)return;
  var L=Math.min(W*.42,560),x0=W*1.15-(W*1.3+L)*u,y0=H*.3+Math.sin(t*.35)*H*.03,fl2=reduce?0:Math.sin(t*1.25)*.38,i;
  function Q(px,py){return [x0+px*L,y0+(py+Math.sin(t*1.25-px*3.2)*.012*(reduce?0:1))*L];}
  function T(px,py){var dx=px-.9,dy=py,c=Math.cos(fl2),sn=Math.sin(fl2);return Q(.9+dx*c-dy*sn,dx*sn+dy*c);}
  var out=[Q(0,.01),Q(.03,-.06),Q(.12,-.12),Q(.3,-.165),Q(.5,-.14),Q(.7,-.08),Q(.84,-.035),T(.92,-.02),T(1.01,-.15),T(.985,-.02),T(1.01,.11),T(.92,.025),Q(.84,.03),Q(.7,.09),Q(.5,.16),Q(.3,.175),Q(.12,.13),Q(.03,.07)];
  g.beginPath();g.moveTo((out[0][0]+out[out.length-1][0])/2,(out[0][1]+out[out.length-1][1])/2);
  for(i=0;i<out.length;i++){var nx=out[(i+1)%out.length];g.quadraticCurveTo(out[i][0],out[i][1],(out[i][0]+nx[0])/2,(out[i][1]+nx[1])/2);}
  g.fillStyle="rgba(5,5,6,.75)";g.fill();glow(.5);st(.85,false,1.4);g.stroke();glow(0);
  st(.4);for(i=0;i<5;i++){var a=Q(.06+i*.012,.075+i*.018),b=Q(.34-i*.02,.165-i*.004),c=Q(.2,.15+i*.012);g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo(c[0],c[1],b[0],b[1]);g.stroke();}
  st(.7);var m0=Q(0,.01),m1=Q(.1,.03),m2=Q(.19,.0);g.beginPath();g.moveTo(m0[0],m0[1]);g.quadraticCurveTo(m1[0],m1[1],m2[0],m2[1]);g.stroke();
  var e=Q(.165,-.035);fl(.95,true);g.beginPath();g.arc(e[0],e[1],Math.max(1.6,L*.007),0,TAU);g.fill();
  var fs=reduce?0:Math.sin(t*.9)*.03,f0=Q(.27,.15),f1=Q(.36,.33+fs),f2=Q(.4,.14);st(.8,false,1.3);g.fillStyle="rgba(5,5,6,.75)";g.beginPath();g.moveTo(f0[0],f0[1]);g.quadraticCurveTo(Q(.27,.3+fs)[0],Q(.27,.3+fs)[1],f1[0],f1[1]);g.quadraticCurveTo(Q(.41,.24)[0],Q(.41,.24)[1],f2[0],f2[1]);g.fill();g.stroke();
}
// winter: slow curtains of the session colour
function vn(x){var i=Math.floor(x),f=x-i;f=f*f*(3-2*f);return rnd(i)*(1-f)+rnd(i+1)*f;}
var auC=null,auG=null,auS=null;
function aurora(t,fade){
  var c,i,k;if(reduce)t=20;
  for(i=0;i<110;i++){var p=drops[i];fl((.2+.5*(.5+.5*Math.sin(t*1.5+p.ph)))*fade*(.4+.6*p.d));g.fillRect(p.x*W,p.y*H*.8,1.3,1.3);}
  // painted small and stretched up, so every ray comes out soft
  var q=lite?6:4,aw=Math.ceil(W/q),ah=Math.ceil(H*.8/q);
  if(!auC){auC=document.createElement("canvas");auG=auC.getContext("2d");
    // one ray, bottom to top: a thin pink lower fringe, the bright green band, then a long fade through teal into deep red
    auS=document.createElement("canvas");auS.width=1;auS.height=96;var sg=auS.getContext("2d"),gr=sg.createLinearGradient(0,0,0,96);
    [[0,"150,30,90,0"],[.18,"175,40,105,.2"],[.4,"110,90,130,.24"],[.58,"50,205,150,.36"],[.8,"70,255,135,.8"],[.93,"150,255,165,1"],[.972,"255,120,205,.5"],[1,"255,120,205,0"]].forEach(function(e){gr.addColorStop(e[0],"rgba("+e[1]+")");});
    sg.fillStyle=gr;sg.fillRect(0,0,1,96);}
  if(auC.width!==aw||auC.height!==ah){auC.width=aw;auC.height=ah;}
  auG.globalCompositeOperation="source-over";auG.globalAlpha=1;auG.clearRect(0,0,aw,ah);auG.globalCompositeOperation="lighter";
  // a low green haze along the horizon under the curtains
  var hz=auG.createLinearGradient(0,ah*.35,0,ah);hz.addColorStop(0,"rgba(40,200,120,0)");hz.addColorStop(.7,"rgba(40,200,120,"+(.05+.02*Math.sin(t*.2)).toFixed(3)+")");hz.addColorStop(1,"rgba(40,200,120,0)");auG.fillStyle=hz;auG.fillRect(0,0,aw,ah);
  var n=lite?260:520,u=aw/360;
  for(c=0;c<3;c++){var dir=c===1?-1:1,o=c*37.7;
    for(k=0;k<n;k++){var sx=k/n;
      // the curtain is a ribbon that folds back on itself; where it turns towards us the rays pile up and it burns brighter
      var x=(sx*1.34-.17)*aw+(46*Math.sin(sx*8.2+t*.07*dir+o)+20*Math.sin(sx*21-t*.11+o*.5)+7*Math.sin(sx*55+t*.23*dir))*u;
      if(x<-2||x>aw+2)continue;
      var env=vn(sx*2.6+t*.035*dir+o);env=sm(.3,.85,env);
      var I=env*(.3+.7*vn(sx*95+t*.75*dir+o))*(.55+.45*vn(sx*5-t*.22+o*2))*(.75+.25*vn(sx*260+t*2.2));
      if(I<.02)continue;
      var yb=ah*(.54-.13*c)+(Math.sin(sx*5.1+t*.09+o)*.07+Math.sin(sx*13-t*.13+o)*.03)*ah+Math.sin(sx*8.2+t*.07*dir+o+1.3)*.035*ah;
      var hgt=ah*(.2+.11*c)*(.45+.75*vn(sx*38+t*.3*dir+o))*(.6+.4*env);
      auG.globalAlpha=Math.min(1,I*(.3+.07*c));auG.drawImage(auS,x,yb-hgt,1.6,hgt);}}
  g.save();g.globalCompositeOperation="lighter";g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";g.globalAlpha=fade;
  g.drawImage(auC,0,0,aw*q,ah*q);g.globalAlpha=fade*.5;g.drawImage(auC,-q*1.5,-q,aw*q+q*3,ah*q+q*3);g.restore();g.globalAlpha=1;
}
// summer: a still field of stars and the odd shooting star
function meteors(t,fade){
  var i,j;if(reduce)t=20.4;
  for(i=0;i<110;i++){var p=drops[i];fl((.12+.4*p.d*(.6+.4*Math.sin(t*1.3+p.ph)))*fade);g.fillRect(p.x*W,p.y*H,1+p.d,1+p.d);}
  for(j=0;j<2;j++){var slot=Math.floor(t/1.3)-j;if(rnd(slot*9.1)>.7)continue;
    var age=t-(slot*1.3+rnd(slot*2.3)*1.3),dur=.75;if(age<0||age>dur)continue;
    var x0=W*(.2+.8*rnd(slot*4.4)),y0=H*(.02+.42*rnd(slot*6.6)),dist=age/dur*W*.3,tail=Math.min(dist,W*.13),hx=x0-.82*dist,hy=y0+.57*dist,a=(1-age/dur)*fade,col=slot%3?"255,255,255":RED;
    var gr=g.createLinearGradient(hx,hy,hx+.82*tail,hy-.57*tail);gr.addColorStop(0,"rgba("+col+","+a.toFixed(3)+")");gr.addColorStop(1,"rgba("+col+",0)");
    g.strokeStyle=gr;g.lineWidth=1.8;g.beginPath();g.moveTo(hx,hy);g.lineTo(hx+.82*tail,hy-.57*tail);g.stroke();
    g.fillStyle="rgba("+col+","+a.toFixed(3)+")";g.beginPath();g.arc(hx,hy,1.6,0,TAU);g.fill();}
}

