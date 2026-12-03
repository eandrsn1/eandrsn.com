"use strict";
/* shot(): the scenes on the big screen. One scene per video clip on the floor timeline, each a little line animation of a film from the Work list.
   Which scene a clip shows is shuffled every time the timeline loops (scrPick, called from draw.js), so the screen re-edits itself: a different
   run of scenes in a different order each pass (Eric, 3 Dec 2026). People in them are the same stick figures as on the floor (scrFig).
   u runs 0..1 left to right, v 0..1 bottom to top; one unit of v is 1/A of one unit of u on screen, so a circle needs A (1.86) times the radius in v. */
var SCN=["pong","pod","star","idk","aipac","liq","inf","house","nc","news","book","candy","gig","tree","glue","reel"];
var scrPerm={p:null,a:null,b:null};
function scrPermOf(p){var a=SCN.map(function(_,i){return i;}),i,j,t;for(i=a.length-1;i>0;i--){j=Math.floor(rnd(sess.seed*.0007+p*13.71+i*1.37)*(i+1));t=a[i];a[i]=a[j];a[j]=t;}return a;}
/* the k-th video clip of pass p (of M video clips a pass): the same shuffled run for the whole pass, and never the scene the last pass ended on */
function scrPick(p,k,M){if(scrPerm.p!==p){var a=scrPermOf(p),b=scrPermOf(p-1),last=b[(M-1)%b.length];if(a[0]===last){var t=a[0];a[0]=a[M%a.length];a[M%a.length]=t;}scrPerm={p:p,a:a};}return SCN[scrPerm.a[k%SCN.length]];}
function shot(m,d,U,red){
  var i,j,pts,a,A=1.86,q,u,v,k;
  function C(cu,cv,r,n){var o=[];n=n||16;for(var k=0;k<n;k++)o.push(U(cu+r*Math.cos(k/n*TAU),cv+r*A*Math.sin(k/n*TAU)));return o;}
  function E(cu,cv,ru,rv,n,a0,a1){var o=[];n=n||20;a0=a0||0;a1=a1===undefined?TAU:a1;for(var k=0;k<n;k++){var an=a0+(a1-a0)*k/(a1===TAU?n:n-1);o.push(U(cu+ru*Math.cos(an),cv+rv*Math.sin(an)));}return o;}
  function L(a,b,c,e){line(U(a,b),U(c,e));}
  function PG(p,close){path(p.map(function(x){return U(x[0],x[1]);}),close);}
  function dot(cu,cv,rv,al){fl(al,red);path(C(cu,cv,rv/A,10),true);g.fill();}
  function ink(){g.fillStyle=INK;}
  function star4(cu,cv,r,al){st(al,red,1.1);L(cu-r/A,cv,cu+r/A,cv);L(cu,cv-r,cu,cv+r);}
  function heart(cu,cv,r,al){var o=[];for(var k=0;k<20;k++){var t=k/20*TAU,x=16*Math.pow(Math.sin(t),3),y=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);o.push(U(cu+x/16*r/A,cv+y/16*r));}fl(al,red);path(o,true);g.fill();}
  /* a stick figure like the people on the floor: round head, trapezoid body, straight limbs. Feet at (fu,fv), h tall (in v).
     p: lean (shoulders sideways), lh/rh hands and lf/rf feet ([u,v]), le/re elbows, f (a dress), sit (1 or -1: seated facing that way), hb (head bob) */
  function fig(fu,fv,h,p){p=p||{};var kk=h/A,ln=p.lean||0,sit=p.sit||0,dn=sit?.2*h:0,hu=fu+ln*.5,hv=fv+.47*h-dn,su=fu+ln,sv=fv+.79*h-dn+(p.hb||0)*.3,hdu=su+ln*.25,hdv=sv+.15*h+(p.hb||0)*.7,hr=.085*h;
    var lf=p.lf||[fu-.07*kk,fv],rf=p.rf||[fu+.07*kk,fv],lh=p.lh||[su-.12*kk,sv-.34*h],rh=p.rh||[su+.12*kk,sv-.34*h];
    st(.9,red,1.3);
    if(sit){var kn=[hu+sit*.26*kk,hv+.02*h];L(hu-.03*kk,hv,kn[0],kn[1]);L(kn[0],kn[1],kn[0]+sit*.02*kk,fv);L(hu+.03*kk,hv,kn[0]+.02*kk,kn[1]-.01);L(kn[0]+.02*kk,kn[1]-.01,kn[0]+(sit*.02+.02)*kk,fv);}
    else if(!p.f){L(hu-.035*kk,hv,lf[0],lf[1]);L(hu+.035*kk,hv,rf[0],rf[1]);}
    ink();if(p.f){PG([[su-.08*kk,sv],[su+.08*kk,sv],[hu+.15*kk,fv+.22*h],[hu-.15*kk,fv+.22*h]],true);g.fill();g.stroke();L(hu-.05*kk,fv+.22*h,lf[0],lf[1]);L(hu+.05*kk,fv+.22*h,rf[0],rf[1]);}
    else{PG([[su-.1*kk,sv],[su+.1*kk,sv],[hu+.06*kk,hv],[hu-.06*kk,hv]],true);g.fill();g.stroke();}
    if(p.le){L(su-.09*kk,sv-.02*h,p.le[0],p.le[1]);L(p.le[0],p.le[1],lh[0],lh[1]);}else L(su-.09*kk,sv-.02*h,lh[0],lh[1]);
    if(p.re){L(su+.09*kk,sv-.02*h,p.re[0],p.re[1]);L(p.re[0],p.re[1],rh[0],rh[1]);}else L(su+.09*kk,sv-.02*h,rh[0],rh[1]);
    ink();path(C(hdu,hdv,hr/A,14),true);g.fill();g.stroke();
    return {head:[hdu,hdv],sh:[su,sv]};}
  st(.9,red,1.3);

  if(m==="pong"){ // ping pong time (Lil & Poe): two players, a proper rally with wind-up, swing and follow-through
    var qq=d*1.2+.35,n=Math.floor(qq),f=qq-n,dir=n%2?-1:1,h0=.44+.14*rnd(n+2),h1=.44+.14*rnd(n+3),Lb=.07,TB=.26;
    st(.35,red);L(.02,.08,.98,.08);st(.9,red,1.3);
    L(.16,TB,.84,TB);L(.5,TB,.5,TB+.09);L(.24,TB,.24,.08);L(.76,TB,.76,.08);
    var x=f/.68,bv=f<.68?h0+(TB-h0)*x+.5*x*(1-x):TB+(h1-TB)*(1-Math.pow(1-(f-.68)/.32,2)),bu=.5+dir*(-.36+.72*f);
    for(var sd=0;sd<2;sd++){var hit=(n%2)===sd,sgn=sd?-1:1,vp,ang;
      if(hit){vp=h0+(.45-h0)*sm(.1,.9,f);ang=.5+.5*sm(0,.12,f)-sm(.15,.6,f);}
      else{vp=.45+(h1-.45)*sm(.2,.85,f);ang=-.7*sm(.45,.9,f)+1.2*sm(.9,1,f);}
      var pu=sd?.9:.1,pv=vp-Lb*A*.9,hu2=pu+sgn*Lb*Math.sin(ang),hv2=pv+Lb*A*Math.cos(ang);
      /* the player holding the bat: stands back from the table, leans in as the ball comes */
      var fu=sd?.97:.03,lean=sgn*(.012+.02*sm(.3,.9,hit?1-f:f));fig(fu,.08,.6,sd?{lean:lean,lh:[pu,pv],le:[pu+.025,pv+.08]}:{lean:lean,rh:[pu,pv],re:[pu-.025,pv+.08]});
      st(.9,red,2.2);line(U(pu,pv),U(pu+sgn*Lb*.45*Math.sin(ang),pv+Lb*A*.45*Math.cos(ang)));
      st(.9,red,1.3);fl(.28,red);path(C(hu2,hv2,.034),true);g.fill();g.stroke();
      if(hit&&f<.3){for(i=1;i<=3;i++){st(.5*(1-f/.3),red);var a0=ang-.25*i;line(U(pu+sgn*(Lb+.045)*Math.sin(a0),pv+(Lb+.045)*A*Math.cos(a0)),U(pu+sgn*(Lb+.045)*Math.sin(a0-.18),pv+(Lb+.045)*A*Math.cos(a0-.18)));}}
      if(hit&&f<.1){st(1-f/.1,red,1.4);for(i=0;i<6;i++){a=i/6*TAU;line(U(hu2+sgn*.045+.018*Math.cos(a),hv2+.018*A*Math.sin(a)),U(hu2+sgn*.045+.036*Math.cos(a),hv2+.036*A*Math.sin(a)));}}
    }
    if(f>.68&&f<.8){st(.6*(1-(f-.68)/.12),red);g.beginPath();a=U(.5+dir*(-.36+.72*.68),TB);g.ellipse(a[0],a[1],.2*s*(f-.6),.06*s*(f-.6),.52,0,TAU);g.stroke();}
    for(i=1;i<4;i++){var fb=f-i*.025;if(fb<0)continue;var xb=fb/.68,bvb=fb<.68?h0+(TB-h0)*xb+.5*xb*(1-xb):TB+(h1-TB)*(1-Math.pow(1-(fb-.68)/.32,2));dot(.5+dir*(-.36+.72*fb),bvb,.014,.25/i);}
    fl(.95,red);path(C(bu,bv,.014,10),true);g.fill();

  }else if(m==="pod"){ // nevermind. podcast: two people at a table with microphones, taking turns; the waveform follows whoever talks
    var spk=Math.floor((d+.2)/1.7)%2,tq=(d+.2)%1.7,talk=sm(0,.15,tq)*(1-sm(1.5,1.7,tq));
    st(.35,red);L(.02,.1,.98,.1);st(.9,red,1.3);
    L(.33,.31,.67,.31);L(.36,.31,.36,.1);L(.64,.31,.64,.1);
    [[.4,1],[.6,-1]].forEach(function(mc){L(mc[0],.31,mc[0],.4);L(mc[0],.4,mc[0]-mc[1]*.03,.46);fl(.3,red);path(E(mc[0]-mc[1]*.04,.48,.016,.045,12),true);g.fill();g.stroke();});
    [[.2,1,0],[.8,-1,1]].forEach(function(pp){var me=spk===pp[2],hb=me?.012*Math.sin(d*15)*talk:0,gs=me?.04*Math.sin(d*6.3)*talk:0;
      L(pp[0]-pp[1]*.06,.1,pp[0]-pp[1]*.06,.42);L(pp[0]-pp[1]*.06,.27,pp[0]+pp[1]*.05,.27);   /* the chair */
      fig(pp[0],.1,.55,{sit:pp[1],hb:hb,lean:pp[1]*.015,rh:pp[1]>0?[pp[0]+.14,.33+gs]:[pp[0]+.1,.27],lh:pp[1]<0?[pp[0]-.14,.33+gs]:[pp[0]-.1,.27]});});
    for(i=0;i<22;i++){u=.37+i*.012;var side=spk?(i/21):(1-i/21),amp=talk*(.012+.09*Math.abs(Math.sin(d*9+i*1.3)*Math.sin(d*4.1+i*.7))*(.5+.5*side));st(.55+.45*side,red,1.4);L(u,.78-amp,u,.78+amp);}
    if(Math.sin(d*3)>-.3){fl(.95,true);path(C(.92,.9,.012,10),true);g.fill();}

  }else if(m==="star"){ // Starboy (CREATURE): the little digital creature in its round screen on a wrist strap, hopping and blinking
    st(.6,red);L(0,.34,.32,.38);L(0,.66,.32,.62);L(.68,.38,1,.34);L(.68,.62,1,.66);
    for(i=0;i<6;i++){st(.25,red);L(.04+i*.05,.37-i*.002,.04+i*.05,.63+i*.002);L(.96-i*.05,.37-i*.002,.96-i*.05,.63+i*.002);}
    st(.9,red,1.6);path(C(.5,.5,.18,40),true);ink();g.fill();g.stroke();st(.45,red);path(C(.5,.5,.155,40),true);g.stroke();
    var hp=(d%1.25)/1.25,air=hp<.55?Math.sin(hp/.55*Math.PI):0,sq=hp>=.55?Math.sin((hp-.55)/.45*Math.PI)*.28:0,cy=.33+air*.16,rx=.07*(1+sq*.7),ry=.1*(1-sq)*(1+air*.08);
    st(.25,red);g.beginPath();a=U(.5,.31);g.ellipse(a[0],a[1],(.06-air*.025)*s*8,.012*s*4.3,0,0,TAU);g.stroke();
    st(.95,red,1.4);fl(.3,red);var bd=E(.5,cy+ry,rx,ry,26);path(bd,true);g.fill();g.stroke();
    PG([[.5-rx*.6,cy+ry*1.75],[.5-rx*.85,cy+ry*2.3],[.5-rx*.25,cy+ry*1.95]],false);g.stroke();PG([[.5+rx*.6,cy+ry*1.75],[.5+rx*.85,cy+ry*2.3],[.5+rx*.25,cy+ry*1.95]],false);g.stroke();
    var bl=(d%2.6)<.12?.15:1;fl(1,red);[-1,1].forEach(function(sd){path(E(.5+sd*rx*.4,cy+ry*1.15,.009,.022*bl,10),true);g.fill();});
    st(.9,red,1.2);path(E(.5,cy+ry*.8,.018,.012+air*.012,10,Math.PI,TAU),false);g.stroke();
    for(i=0;i<3;i++){var hq=((d+i*.83)%2.5)/2.5;if(hq<.8)heart(.5+(i-1)*.07+.02*Math.sin(hq*9+i),.62+hq*.22,.03,.8*(1-hq/.8));}
    for(i=0;i<5;i++){var tw=Math.sin(d*5+i*2.1);if(tw>.3)star4(.12+i*.19,i%2?.86:.14,.035*tw,.7*tw);}

  }else if(m==="idk"){ // I Don't Know Why I Said That: a spinning glass shape that pulses on the beat and throws out glitter
    var bt=d%.5,pb=Math.exp(-bt*9),R0=.2*(1+.12*pb),ra=d*.8,rb=d*.47,ph2=(1+Math.sqrt(5))/2,VV=[];
    [[-1,ph2,0],[1,ph2,0],[-1,-ph2,0],[1,-ph2,0],[0,-1,ph2],[0,1,ph2],[0,-1,-ph2],[0,1,-ph2],[ph2,0,-1],[ph2,0,1],[-ph2,0,-1],[-ph2,0,1]].forEach(function(p){var x1=p[0]*Math.cos(ra)+p[2]*Math.sin(ra),z1=-p[0]*Math.sin(ra)+p[2]*Math.cos(ra),y1=p[1]*Math.cos(rb)-z1*Math.sin(rb),z2=p[1]*Math.sin(rb)+z1*Math.cos(rb);VV.push([.5+x1/1.9*R0/A,.52+y1/1.9*R0,z2]);});
    for(i=0;i<12;i++)for(j=i+1;j<12;j++){var dx=VV[i],dy=VV[j];var dd=Math.hypot((dx[0]-dy[0])*A,dx[1]-dy[1],(dx[2]-dy[2])*R0/1.9);if(Math.abs(dd-2*R0/1.9)<.02){st((dx[2]+dy[2]>0?.95:.35)*(.75+.25*pb),red,dx[2]+dy[2]>0?1.5:1);L(dx[0],dx[1],dy[0],dy[1]);}}
    if(pb>.05){st(.5*pb,red,1.2);path(C(.5,.52,R0*1.25/A*(2-pb),30),true);g.stroke();}
    for(i=0;i<44;i++){var gq=(d*.55+rnd(i*3+1))%1,ga=rnd(i*3+2)*TAU,gs2=.25+.3*rnd(i*7+5),gu=.5+Math.cos(ga)*gs2*gq/A*1.4,gv=.52+Math.sin(ga)*gs2*gq-.35*gq*gq;if(gv<.03||gu<.02||gu>.98)continue;var tw2=.5+.5*Math.sin(d*17+i*2.3);star4(gu,gv,.012+.02*tw2*(1-gq),(1-gq)*(.35+.65*tw2));}

  }else if(m==="aipac"){ // Track AIPAC: a chart that draws itself in, its points light up, the last one is picked out
    var cq=d%4.6,pr=clamp(cq/1.6,0,1);st(.2,red);for(i=0;i<5;i++)L(.1,.14+i*.17,.9,.14+i*.17);st(.6,red);L(.1,.14,.1,.86);L(.1,.14,.9,.14);
    for(i=0;i<8;i++){var bh=outCubic(clamp(cq*2-i*.12,0,1))*(.04+.1*rnd(i+40));fl(.22,red);PG([[.14+i*.1,.14],[.19+i*.1,.14],[.19+i*.1,.14+bh],[.14+i*.1,.14+bh]],true);g.fill();}
    pts=[];for(i=0;i<9;i++)pts.push([.12+i*.095,.24+i*.05+.1*rnd(i+60)]);
    var drawn=pr*8,pp2=[];for(i=0;i<=Math.floor(drawn);i++)pp2.push(pts[i]);if(drawn<8){var fi=Math.floor(drawn),ff=drawn-fi;pp2.push([pts[fi][0]+(pts[fi+1][0]-pts[fi][0])*ff,pts[fi][1]+(pts[fi+1][1]-pts[fi][1])*ff]);}
    st(.95,red,1.8);PG(pp2,false);g.stroke();
    for(i=0;i<9;i++){if(i>drawn+.01)break;var pu3=Math.exp(-Math.max(0,cq-i*.2)*5);fl(.95,red);path(C(pts[i][0],pts[i][1],(.011+.012*pu3)),true);g.fill();}
    if(cq>1.7){var ce=outCubic(clamp((cq-1.7)/.4,0,1)),pz=pts[8];st(.9*ce,red,1.3);path(C(pz[0],pz[1],.03+.01*Math.sin(cq*6)),true);g.stroke();
      var bxu=pz[0]-.27,bxv=pz[1]+.12;fl(.12*ce,red);PG([[bxu,bxv],[bxu+.22*ce,bxv],[bxu+.22*ce,bxv+.14],[bxu,bxv+.14]],true);g.fill();g.stroke();
      for(i=0;i<3;i++){var tl=clamp((cq-2-i*.25)/.4,0,1)*[.16,.12,.08][i];if(tl>0){fl(i?.4:.85,red);PG([[bxu+.025,bxv+.1-i*.035],[bxu+.025+tl,bxv+.1-i*.035],[bxu+.025+tl,bxv+.085-i*.035],[bxu+.025,bxv+.085-i*.035]],true);g.fill();}}}

  }else if(m==="liq"){ // Liquids: a stream pours into a glass, the surface sloshes, drops splash; then it drains and fills again
    var lq=(d%4.2)/4.2,lv=.15+.46*sm(.04,.78,lq)*(1-sm(.86,.99,lq)),pouring=lq<.8,gw=function(vv){return .085+.03*(vv-.12)/.6;};
    st(.35,red);L(.2,.12,.8,.12);
    var surf=[];for(i=0;i<=16;i++){var su2=.5-gw(lv)+i/16*2*gw(lv),wv=.012*Math.sin(i*1.1-d*7)*(pouring?1:.4)+(pouring?.02*Math.exp(-Math.pow((su2-.5)*25,2)):0);surf.push([su2,lv+wv]);}
    fl(.35,red);PG([[.5-gw(.12),.12],[.5+gw(.12),.12]].concat(surf.slice().reverse()),true);g.fill();st(.95,red,1.5);PG(surf,false);g.stroke();
    st(.9,red,1.6);PG([[.5-gw(.72),.72],[.5-gw(.12),.12],[.5+gw(.12),.12],[.5+gw(.72),.72]],false);g.stroke();st(.4,red);L(.5-gw(.6)+.015,.6,.5-gw(.2)+.015,.2);
    if(pouring){var sw3=.006*Math.sin(d*13);st(.9,red,2.4*(1-sm(.7,.8,lq)));PG([[.5,1],[.5+sw3,.85],[.5-sw3,lv+.02]],false);g.stroke();
      for(i=0;i<7;i++){var dq=(d*1.6+rnd(i+80))%1,da=(rnd(i+90)-.5)*1.6;dot(.5+Math.sin(da)*dq*.12,lv+.02+Math.cos(da)*dq*.16-.3*dq*dq,.008,.8*(1-dq));}}
    for(i=0;i<5;i++){var bq=(d*.5+rnd(i+20))%1,bvv=.13+bq*(lv-.13);if(bvv<lv-.02){st(.5,red);path(C(.47+.06*rnd(i+30)+.01*Math.sin(d*4+i),bvv,.008,8),true);g.stroke();}}

  }else if(m==="inf"){ // Inflatables: a puffy shape blows up with a wobble, bounces, squashes on the floor, lets its air out and starts again
    var iq=d%4,inf=iq<1.1?Math.min(1.08,1-Math.cos(iq/1.1*Math.PI*.5)*Math.exp(-iq*2)*Math.cos(iq*9)*.4-(1-iq/1.1)*(1-iq/1.1)):iq>3.4?1-ease((iq-3.4)/.6)*.8:1,
      hop=iq>1.3&&iq<3.3?Math.abs(Math.sin((iq-1.3)/2*Math.PI*2)):0,isq=iq>1.3&&iq<3.3?Math.max(0,.18-hop*.8):0;inf=Math.max(.15,inf);
    st(.35,red);L(.15,.12,.85,.12);
    var Rr=.17*inf,cv2=.12+Rr*(1-isq)+hop*.22,rot=d*.4;
    st(.25,red);g.beginPath();a=U(.5,.12);g.ellipse(a[0],a[1],Rr*(1-hop*.4)*s*8/A*1.1,.012*s*4.3,0,0,TAU);g.stroke();
    var lob=[];for(i=0;i<60;i++){var th=i/60*TAU,rr=Rr*(1+.16*Math.cos(5*th+rot)*inf);lob.push(U(.5+Math.cos(th)*rr/A*(1+isq),cv2+Math.sin(th)*rr*(1-isq)));}
    fl(.22,red);st(.95,red,1.6);path(lob,true);g.fill();g.stroke();
    st(.6,red,1.2);path(E(.5,cv2,Rr*.38/A,Rr*.38,20),true);g.stroke();
    st(.7,red,2);path(E(.5-Rr*.25/A,cv2+Rr*.35,Rr*.3/A,Rr*.22,10,Math.PI*.6,Math.PI*1.1),false);g.stroke();
    if(iq<1.1){for(i=0;i<4;i++){var aq=((iq*2.2+i/4)%1);st(.5*(1-aq),red);L(.5+(.08+aq*.1)/A*1.2,cv2-Rr*.6+aq*.05,.5+(.1+aq*.14)/A*1.2,cv2-Rr*.6+aq*.08);}}

  }else if(m==="house"){ // Svensk Hypotekspension: a house draws itself, the light comes on, smoke curls from the chimney, the couple outside wave
    var segs=[[.36,.12,.64,.12],[.64,.12,.64,.48],[.64,.48,.36,.48],[.36,.48,.36,.12],[.33,.46,.5,.74],[.5,.74,.67,.46],[.57,.62,.57,.72],[.57,.72,.61,.72],[.61,.72,.61,.55],[.46,.12,.46,.3],[.46,.3,.53,.3],[.53,.3,.53,.12],[.39,.33,.44,.33],[.44,.33,.44,.42],[.44,.42,.39,.42],[.39,.42,.39,.33],[.56,.33,.61,.33],[.61,.33,.61,.42],[.61,.42,.56,.42],[.56,.42,.56,.33]];
    st(.35,red);L(.02,.12,.98,.12);st(.95,red,1.5);var dr=d/1.3*segs.length;for(i=0;i<segs.length;i++){var sf=clamp(dr-i,0,1);if(sf<=0)break;var sg=segs[i];L(sg[0],sg[1],sg[0]+(sg[2]-sg[0])*sf,sg[1]+(sg[3]-sg[1])*sf);}
    var lit=sm(1.4,1.7,d);if(lit>0){fl(.55*lit,red);PG([[.39,.33],[.44,.33],[.44,.42],[.39,.42]],true);g.fill();PG([[.56,.33],[.61,.33],[.61,.42],[.56,.42]],true);g.fill();}
    if(d>1.3)for(i=0;i<5;i++){var smq=((d-1.3)*.4+i/5)%1;st(.5*(1-smq)*sm(1.3,1.8,d),red);path(C(.59+.04*Math.sin(smq*5+i)+smq*.06,.76+smq*.22,.012+smq*.025),true);g.stroke();}
    var wv2=d>1.8?Math.sin((d-1.8)*7)*sm(1.8,2.1,d):0;
    fig(.78,.12,.32,{rh:[.82+.025*wv2,.4+.015*Math.abs(wv2)],re:[.815,.34],lh:[.845,.22]});fig(.87,.12,.3,{f:1,lh:[.84,.22],rh:[.91,.2]});
    st(.6,red);L(.2,.12,.2,.3);path(C(.2,.34,.05,12),true);ink();g.fill();g.stroke();

  }else if(m==="nc"){ // Natural Cycles: a ring of days with the fertile window, a temperature curve drawing itself, a thermometer
    var dayF=(d*2.4)%18,day=Math.floor(dayF);
    for(i=0;i<18;i++){a=TAU*.25-i/18*TAU;var fert=i>=6&&i<=10,pul=fert?.5+.5*Math.sin(d*4-i):0;st(.55,red,1.2);fl(fert?.3+.3*pul:0,red);
      path(C(.4+.2*Math.cos(a),.5+.2*A*Math.sin(a),fert?.015+.004*pul:.011,10),true);if(fert)g.fill();g.stroke();}
    a=TAU*.25-dayF/18*TAU;st(1,red,1.6);fl(.95,red);path(C(.4+.2*Math.cos(a),.5+.2*A*Math.sin(a),.022,12),true);g.fill();g.stroke();
    st(.4,red);path(C(.4,.5,.13,30),true);g.stroke();
    pts=[];var nn=dayF/18*12;for(i=0;i<=Math.min(12,nn);i+=.25){pts.push([.31+i*.016,.4+(i>6?.1*sm(6,7.2,i):0)+.025*Math.sin(i*1.7)]);}if(pts.length>1){st(.95,red,1.4);PG(pts,false);g.stroke();dot(pts[pts.length-1][0],pts[pts.length-1][1],.012,.95);}
    var lv2=.34+.3*(.5+.5*Math.sin(d*1.4));st(.8,red,1.2);PG([[.78,.3],[.78,.78],[.82,.78],[.82,.3]],false);g.stroke();fl(.6,red);path(C(.8,.26,.035,12),true);g.fill();g.stroke();
    PG([[.787,.28],[.787,lv2],[.813,lv2],[.813,.28]],true);g.fill();for(i=0;i<5;i++)L(.84,.36+i*.09,.86,.36+i*.09);

  }else if(m==="news"){ // Byline Times: a presenter at the desk, the headline builds, a lower third wipes on, the ticker runs
    var tk=Math.sin(d*11)*sm(.3,.5,d%2.2)*(1-sm(1.8,2.2,d%2.2));
    fig(.24,.02,.62,{hb:.006*tk,lh:[.19,.34],rh:[.3,.34+.02*Math.max(0,Math.sin(d*3))],lean:.004*Math.sin(d*1.3)});
    ink();PG([[.07,.18],[.41,.18],[.43,.34],[.05,.34]],true);g.fill();st(.9,red,1.3);g.stroke();
    for(i=0;i<3;i++){var e=outCubic(clamp(d*1.1-i*.18,0,1)),w=[.42,.34,.24][i]*e;fl(i?.3:.75,red);PG([[.5,.78-i*.1],[.5+w,.78-i*.1],[.5+w,.72-i*.1],[.5,.72-i*.1]],true);g.fill();}
    var lt=outCubic(clamp(d*1.3-.3,0,1));fl(.85,red);PG([[.5,.46],[.5+.42*lt,.46],[.5+.42*lt,.38],[.5,.38]],true);g.fill();ink();PG([[.52,.435],[.52+.2*lt,.435],[.52+.2*lt,.405],[.52,.405]],true);g.fill();
    st(.5,red);L(.02,.14,.98,.14);L(.02,.04,.98,.04);
    for(i=0;i<8;i++){u=.98-((d*.16+i*.15)%1.2);var w2=.05+.06*rnd(i+1);if(u<.02||u+w2>.98)continue;fl(.5,red);PG([[u,.11],[u+w2,.11],[u+w2,.07],[u,.07]],true);g.fill();}
    if(Math.sin(d*6)>0){fl(1,true);path(C(.93,.9,.014,10),true);g.fill();}

  }else if(m==="book"){ // Raklång: a poetry book; the lines of a poem write themselves on the page, then the page turns
    var bq2=d%3.4,turn=sm(2.6,3.3,bq2),nl=Math.min(7,bq2/.32);
    st(.9,red,1.4);ink();PG([[.22,.22],[.5,.18],[.5,.78],[.22,.8]],true);g.fill();g.stroke();PG([[.5,.18],[.78,.22],[.78,.8],[.5,.78]],true);g.fill();g.stroke();
    st(.4,red);for(i=0;i<7;i++){var wl=.12+.09*rnd(i+Math.floor((d-bq2)/3.4)*7+3);L(.26,.7-i*.065,.26+wl,.7-i*.065);}
    for(i=0;i<7;i++){var lp=clamp(nl-i,0,1);if(lp<=0)break;var wl2=(.1+.11*rnd(i+Math.floor(d/3.4)*7+50))*lp;st(.9,red,1.3);L(.54,.7-i*.065,.54+wl2,.7-i*.065);if(lp<1){fl(.9,red);PG([[.54+wl2,.68-i*.065],[.545+wl2,.68-i*.065],[.545+wl2,.72-i*.065],[.54+wl2,.72-i*.065]],true);g.fill();}}
    if(turn>0){var ex=.5+.28*Math.cos(turn*Math.PI),lift=Math.sin(turn*Math.PI)*.06;ink();PG([[.5,.18],[ex,.22+lift*.5],[ex,.8+lift],[.5,.78]],true);g.fill();st(.95,red,1.4);g.stroke();}

  }else if(m==="candy"){ // Bubs Candy: sweets tumble into a bowl; the taster beside it picks one out and eats it
    st(.35,red);L(.02,.1,.98,.1);
    for(i=0;i<6;i++){q=(d*.5+i/6)%1;u=.5+.05*Math.sin(i*2.7)+(1-q)*(rnd(i+5)-.5)*.5;v=.95-q*.68;if(v<.28)continue;a=d*4+i;var cs=Math.cos(a),sn=Math.sin(a),cr2=.024;st(.9,red,1.2);fl(.3,red);path(C(u,v,cr2,10),true);g.fill();g.stroke();
      [-1,1].forEach(function(sd){PG([[u+sd*cr2*cs,v+sd*cr2*A*sn],[u+sd*(.05*cs)-.016*sn,v+sd*.05*A*sn+.016*A*cs],[u+sd*(.05*cs)+.016*sn,v+sd*.05*A*sn-.016*A*cs]],true);g.stroke();});}
    for(i=0;i<5;i++)dot(.44+i*.03,.25+.008*Math.sin(i*3),.018,.5);
    st(.95,red,1.5);ink();path(E(.5,.26,.1,.15,24,Math.PI,TAU),true);g.fill();g.stroke();L(.4,.26,.6,.26);
    var eq=(d%2.4)/2.4,up=sm(.15,.45,eq)*(1-sm(.6,.85,eq)),hh=[.42+(.26-.42)*up,.26+(.6-.26)*up],chew=eq>.45&&eq<.8?.006*Math.sin(d*26):0;
    var fg=fig(.24,.1,.58,{rh:hh,re:[.33-.04*up,.3+.1*up],lean:.012*(1-up),hb:chew});if(up>.05&&up<.98)dot(hh[0],hh[1]+.02,.014,.9);

  }else if(m==="gig"){ // Erik Thorslund at Patricia: singer at the mic, spotlights sweeping, the crowd bouncing in front
    var bt2=d*2.2,beat=Math.abs(Math.sin(bt2*Math.PI));
    [[.08,-1],[.92,1]].forEach(function(sp2){var aim=.5+sp2[1]*(-.08+.1*Math.sin(d*1.1+sp2[1]));fl(.07,red);st(.25,red);PG([[sp2[0],.98],[aim-.09,.22],[aim+.09,.22]],true);g.fill();g.stroke();});
    st(.6,red);L(.02,.22,.98,.22);L(.15,.22,.15,.12);L(.85,.22,.85,.12);
    st(.9,red,1.3);L(.58,.22,.58,.5);L(.58,.5,.555,.54);fl(.4,red);path(C(.55,.55,.012,10),true);g.fill();g.stroke();
    var sway=.015*Math.sin(d*2.2);fig(.5,.22,.48,{lean:sway,hb:.01*beat,rh:[.55,.53],re:[.55,.45],lh:[.43+.02*Math.sin(d*2.2),.5+.12*sm(.3,.8,Math.sin(d*1.1))]});
    for(i=0;i<9;i++){var hu3=.08+i*.105+.01*Math.sin(i),hb3=.02*Math.abs(Math.sin((d*2.2+i*.37)*Math.PI)),hv3=.11+hb3;
      if(rnd(i+70)>.55){st(.8,red);L(hu3+.015,hv3+.02,hu3+.03,hv3+.12+.02*Math.sin(d*4+i));}
      st(.9,red,1.2);ink();PG([[hu3-.035,0],[hu3-.03,hv3-.035],[hu3+.03,hv3-.035],[hu3+.035,0]],true);g.fill();g.stroke();path(C(hu3,hv3,.022,12),true);g.fill();g.stroke();}

  }else if(m==="tree"){ // Little Trees: the road from the driver's seat, the tree air freshener swinging from the mirror
    st(.4,red);L(0,.5,1,.5);st(.8,red,1.3);L(.12,.2,.47,.5);L(.88,.2,.53,.5);
    for(i=0;i<5;i++){var zq=(d*.9+i/5)%1,z0=zq*zq,z1=Math.min(1,(zq+.08))*Math.min(1,(zq+.08));var v0=.5-.3*z0,v1=.5-.3*z1;if(v1<.2)v1=.2;if(v0<=.2)continue;st(.9,red,1+2*zq);L(.5,v0,.5,v1);}
    for(i=0;i<3;i++){var tq=(d*.5+i/3)%1,tz=tq*tq,tu=.5+(.04+.5*tz)*(i%2?1:-1),tv=.5-.08*tz;if(tu<.02||tu>.98)continue;st(.6*Math.min(1,tq*3),red,1.2);L(tu,tv,tu,tv+.05+.25*tz);}
    st(.9,red,1.6);ink();PG([[0,.22],[.2,.25],[.5,.26],[.8,.25],[1,.22],[1,0],[0,0]],true);g.fill();g.stroke();st(.5,red);path(E(.24,.12,.09,.12,20,0,Math.PI),false);g.stroke();
    st(.9,red,1.4);ink();PG([[.4,.93],[.6,.93],[.61,.86],[.39,.86]],true);g.fill();g.stroke();
    var th2=.38*Math.sin(d*2.3)+.12*Math.sin(d*3.9+1),pv2=[.5,.86],sl=.07,TS=1.6,tip=[pv2[0]+Math.sin(th2)*sl/A,pv2[1]-Math.cos(th2)*sl];st(.7,red);L(pv2[0],pv2[1],tip[0],tip[1]);
    var tr=[[0,0],[.035,-.05],[.018,-.05],[.045,-.1],[.022,-.1],[.05,-.15],[.006,-.15],[.006,-.17],[-.006,-.17],[-.006,-.15],[-.05,-.15],[-.022,-.1],[-.045,-.1],[-.018,-.05],[-.035,-.05]];
    fl(.55,red);st(.95,red,1.3);path(tr.map(function(p){var x2=p[0]*Math.cos(th2)-p[1]*Math.sin(th2),y2=p[0]*Math.sin(th2)+p[1]*Math.cos(th2);return U(tip[0]+x2*TS/A,tip[1]+y2*TS);}),true);g.fill();g.stroke();

  }else if(m==="glue"){ // Gorilla Glue: one small glued block holds a grown-up swinging from it, doing pull-ups
    st(.6,red);L(.05,.94,.95,.94);for(i=0;i<9;i++)L(.08+i*.1,.94,.12+i*.1,.98);
    st(.95,red,1.5);ink();PG([[.45,.87],[.55,.87],[.55,.94],[.45,.94]],true);g.fill();g.stroke();
    fl(.6,red);for(i=0;i<3;i++){var dl=.015+.01*rnd(i+3)+.005*Math.sin(d*2+i);PG([[.465+i*.035,.87],[.475+i*.035,.87],[.47+i*.035,.87-dl]],true);g.fill();}
    var pq=(d%3.2)/3.2,pull=sm(.35,.55,pq)*(1-sm(.7,.9,pq)),swg=.06*Math.sin(d*1.9)*(1-pull*.7),fv3=.16+.13*pull;
    fig(.5+swg,fv3,.6,{lean:-swg*.85,lh:[.475,.86],rh:[.525,.86],le:[.45-.02*pull,.78+.04*pull],re:[.55+.02*pull,.78+.04*pull],lf:[.5+swg*1.1-.02,fv3+.01*Math.sin(d*4)],rf:[.5+swg*1.1+.025,fv3-.01*Math.sin(d*4)]});
    st(.25,red);for(i=0;i<3;i++){var cq3=(d*1.4+i/3)%1;L(.44-cq3*.04,.9,.42-cq3*.07,.9+cq3*.02);L(.56+cq3*.04,.9,.58+cq3*.07,.9+cq3*.02);}

  }else if(m==="reel"){ // Showreel: the clapperboard snaps, then a strip of film runs past with a different little scene in every frame
    var rq=d%4.4;
    if(rq<1){var cl=1-sm(.25,.42,rq),op=cl*.55;st(.95,red,1.6);ink();PG([[.34,.2],[.66,.2],[.66,.56],[.34,.56]],true);g.fill();g.stroke();
      var hx=.34,hy=.57,ca=Math.cos(op),sa=Math.sin(op),ap=function(t,o){return [hx+t*ca-o*sa/A,hy+t*sa*A+o*ca];};   /* the arm turns about its hinge on the left */
      fl(.2,red);PG([ap(0,0),ap(.32,0),ap(.32,.06),ap(0,.06)],true);g.fill();g.stroke();
      for(i=0;i<4;i++){L(ap(.02+i*.08,0)[0],ap(.02+i*.08,0)[1],ap(.06+i*.08,.06)[0],ap(.06+i*.08,.06)[1]);}
      for(i=0;i<4;i++){var b0=[.36+i*.08,.5],b1=[.4+i*.08,.56];L(b0[0],b0[1],b1[0],b1[1]);}
      st(.4,red);L(.37,.44,.63,.44);L(.37,.34,.63,.34);L(.5,.2,.5,.44);var sn2=Math.exp(-Math.max(0,rq-.42)*10)*(rq>.42?1:0);if(sn2>.02){st(sn2,red,1.4);for(i=0;i<8;i++){a=i/8*TAU;L(.5+.2*Math.cos(a)/A,.6+.2*Math.sin(a),.5+.28*Math.cos(a)/A,.6+.28*Math.sin(a));}}}
    else{var off=((rq-1)*.22)%.25;st(.9,red,1.4);L(0,.24,1,.24);L(0,.76,1,.76);
      for(i=-1;i<6;i++){var fx=i*.25-off+.03;st(.9,red,1.2);PG([[fx,.3],[fx+.19,.3],[fx+.19,.7],[fx,.7]],true);g.stroke();
        for(j=0;j<3;j++){fl(.5,red);PG([[fx+.02+j*.07,.26],[fx+.05+j*.07,.26],[fx+.05+j*.07,.28],[fx+.02+j*.07,.28]],true);g.fill();PG([[fx+.02+j*.07,.72],[fx+.05+j*.07,.72],[fx+.05+j*.07,.74],[fx+.02+j*.07,.74]],true);g.fill();}
        var ic=((i+Math.floor((rq-1)*.22/.25))%4+4)%4,cxu=fx+.095;st(.8,red,1.2);
        if(ic===0){path(C(cxu,.5,.05,14),true);g.stroke();}else if(ic===1){PG([[cxu-.03,.42],[cxu+.04,.5],[cxu-.03,.58]],true);fl(.4,red);g.fill();g.stroke();}
        else if(ic===2){fig(cxu,.36,.26,{rh:[cxu+.05,.58]});}else{for(j=0;j<3;j++)L(cxu-.06,.42+j*.06,cxu+.06,.46+j*.06*.8);}}}
  }
}
