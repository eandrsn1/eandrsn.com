"use strict";
/* shot(): the scenes on the big screen. One scene per video clip on the floor timeline, each a little line animation drawn from one film in the
   Work list, made to look like that film (Eric, 3 Dec 2026: he wanted to be able to tell what each one is).
   The scenes are shuffled every time the timeline loops (scrPick, called from draw.js), so the screen re-edits itself. Starboy is the hero: it is in
   every pass and takes two clips running, as one long shot. People are stick figures like the ones on the floor (fig).
   u runs 0..1 left to right, v 0..1 bottom to top; one unit of v is 1/A of one unit of u on screen, so a circle needs A (1.86) times the radius in v. */
var SCN=["pong","pill","star","idk","aipac","liq","inf","skate","nc","byline","rak","candy","gig","car","glue"];
var scrCache={p:null,M:0,a:null};
function scrSeq(p,M){var o=SCN.filter(function(n){return n!=="star";}),i,j,t,seq=[],oi=0;
  for(i=o.length-1;i>0;i--){j=Math.floor(rnd(sess.seed*.0007+p*13.71+i*1.37)*(i+1));t=o[i];o[i]=o[j];o[j]=t;}
  var sj=M>=2?Math.floor(rnd(sess.seed*.0011+p*7.31)*(M-1)):-1;
  for(i=0;i<M;i++)seq.push(i===sj||i===sj+1?"star":o[(oi++)%o.length]);
  seq.spare=o[o.length-1];return seq;}
/* the k-th video clip of pass p (of M video clips a pass): one shuffled run for the whole pass; a pass never opens on the scene the last one ended on */
function scrPick(p,k,M){if(scrCache.p!==p||scrCache.M!==M){var a=scrSeq(p,M),b=scrSeq(p-1,M);
    if(M>1&&a[0]===b[M-1]){if(a[0]!=="star")a[0]=a.spare;else if(M>=3){var x=a[2];a[2]="star";a[0]=x;}}
    scrCache={p:p,M:M,a:a};}return scrCache.a[k%M];}
function shot(m,d,U,red){
  var i,j,pts,a,A=1.86,q,u,v,k,RT=null;
  /* Q is U, or U turned about RT=[u,v,angle] (used to tilt a whole figure, e.g. the skater on the ramp) */
  function Q(u,v){if(!RT)return U(u,v);var dx=(u-RT[0])*A,dy=v-RT[1],c=Math.cos(RT[2]),s2=Math.sin(RT[2]);return U(RT[0]+(dx*c-dy*s2)/A,RT[1]+dx*s2+dy*c);}
  function C(cu,cv,r,n){var o=[];n=n||16;for(var k=0;k<n;k++)o.push(Q(cu+r*Math.cos(k/n*TAU),cv+r*A*Math.sin(k/n*TAU)));return o;}
  function E(cu,cv,ru,rv,n,a0,a1){var o=[];n=n||20;a0=a0||0;a1=a1===undefined?TAU:a1;for(var k=0;k<n;k++){var an=a0+(a1-a0)*k/(a1===TAU?n:n-1);o.push(Q(cu+ru*Math.cos(an),cv+rv*Math.sin(an)));}return o;}
  function L(a,b,c,e){line(Q(a,b),Q(c,e));}
  function PG(p,close){path(p.map(function(x){return Q(x[0],x[1]);}),close);}
  function dot(cu,cv,rv,al,acc){fl(al,acc||red);path(C(cu,cv,rv/A,10),true);g.fill();}
  function ink(){g.fillStyle=INK;}
  function star4(cu,cv,r,al){st(al,red,1.1);L(cu-r/A,cv,cu+r/A,cv);L(cu,cv-r,cu,cv+r);}
  function heart(cu,cv,r,al){var o=[];for(var k=0;k<20;k++){var t=k/20*TAU,x=16*Math.pow(Math.sin(t),3),y=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);o.push(Q(cu+x/16*r/A,cv+y/16*r));}fl(al,true);path(o,true);g.fill();}
  function note(cu,cv,r,al){fl(al,red);st(al,red,1.2);path(E(cu,cv,r/A*1.2,r*.8,10,0,TAU),true);g.fill();L(cu+r/A*1.1,cv,cu+r/A*1.1,cv+r*3.2);L(cu+r/A*1.1,cv+r*3.2,cu+r/A*2.2,cv+r*2.4);}
  /* local drawing space for an object: x,y in v units about (cx,cy), scaled, turned by rot, squashed across by sx (a turn about its upright axis) */
  function TF(cx,cy,sc,rot,sx){var c=Math.cos(rot),s2=Math.sin(rot);return function(x,y){x*=sx*sc;y*=sc;return Q(cx+(x*c-y*s2)/A,cy+x*s2+y*c);};}
  function ring(T,x,y,r,n,sy){var o=[];n=n||24;for(var k=0;k<n;k++){var an=k/n*TAU;o.push(T(x+r*Math.cos(an),y+r*(sy||1)*Math.sin(an)));}return o;}
  /* a stick figure like the people on the floor: round head, trapezoid body, straight limbs. Feet at (fu,fv), h tall (in v).
     p: lean (shoulders sideways), lh/rh hands and lf/rf feet ([u,v]), le/re elbows, f (a dress), hair (long hair), cap,
     sit (1 or -1: on a chair facing that way), fsit (on the floor, knees up, facing that way), hb (head bob), big (head size, for a cartoon character) */
  function fig(fu,fv,h,p){p=p||{};var kk=h/A,ln=p.lean||0,dir=p.sit||p.fsit||0,hv=p.fsit?fv+.05*h:p.sit?fv+.27*h:fv+.47*h,hu=fu+ln*.5,su=fu+ln,sv=hv+.32*h+(p.hb||0)*.3,
      bg=p.big||1,hr=.085*h*bg,hdu=su+ln*.25,hdv=sv+.065*h+hr+(p.hb||0)*.7;
    var lf=p.lf||[fu-.07*kk,fv],rf=p.rf||[fu+.07*kk,fv],lh=p.lh||[su-.12*kk,sv-.34*h],rh=p.rh||[su+.12*kk,sv-.34*h];
    st(.9,red,1.3);
    if(p.sit){var kn=[hu+dir*.26*kk,hv+.02*h];L(hu-.03*kk,hv,kn[0],kn[1]);L(kn[0],kn[1],kn[0]+dir*.02*kk,fv);L(hu+.03*kk,hv,kn[0]+.02*kk,kn[1]-.01);L(kn[0]+.02*kk,kn[1]-.01,kn[0]+(dir*.02+.02)*kk,fv);}
    else if(p.fsit){var k2=[hu+dir*.2*kk,fv+.3*h];L(hu,hv,k2[0],k2[1]);L(k2[0],k2[1],hu+dir*.4*kk,fv);L(hu+.02*kk,hv,k2[0]+.03*kk,k2[1]-.01);L(k2[0]+.03*kk,k2[1]-.01,hu+dir*.4*kk+.03*kk,fv);}
    else if(!p.f){L(hu-.035*kk,hv,lf[0],lf[1]);L(hu+.035*kk,hv,rf[0],rf[1]);}
    if(p.hair){ink();var hb2=hdv-hr*(1.2+1.3*(p.hl||1));PG([[hdu-hr*1.05/A,hdv],[hdu-hr*1.2/A,hb2],[hdu+hr*1.2/A,hb2],[hdu+hr*1.05/A,hdv]],true);g.fill();g.stroke();}
    ink();if(p.f&&!dir){PG([[su-.08*kk,sv],[su+.08*kk,sv],[hu+.15*kk,fv+.22*h],[hu-.15*kk,fv+.22*h]],true);g.fill();g.stroke();L(hu-.05*kk,fv+.22*h,lf[0],lf[1]);L(hu+.05*kk,fv+.22*h,rf[0],rf[1]);}
    else{PG([[su-.1*kk,sv],[su+.1*kk,sv],[hu+.06*kk,hv],[hu-.06*kk,hv]],true);g.fill();g.stroke();}
    if(p.le){L(su-.09*kk,sv-.02*h,p.le[0],p.le[1]);L(p.le[0],p.le[1],lh[0],lh[1]);}else L(su-.09*kk,sv-.02*h,lh[0],lh[1]);
    if(p.re){L(su+.09*kk,sv-.02*h,p.re[0],p.re[1]);L(p.re[0],p.re[1],rh[0],rh[1]);}else L(su+.09*kk,sv-.02*h,rh[0],rh[1]);
    ink();path(C(hdu,hdv,hr/A,16),true);g.fill();g.stroke();
    if(p.hair){st(.9,red,1.3);path(E(hdu,hdv,hr/A*1.02,hr*1.02,12,Math.PI*.15,Math.PI*.85),false);g.stroke();L(hdu-hr*.9/A,hdv+hr*.35,hdu+hr*.9/A,hdv+hr*.35);}
    if(p.cap){fl(.5,red);path(E(hdu,hdv+hr*.2,hr/A*1.02,hr*.85,10,0,Math.PI),true);g.fill();g.stroke();L(hdu,hdv+hr*.2,hdu+(p.cap)*hr*1.9/A,hdv+hr*.15);}
    return {head:[hdu,hdv,hr],sh:[su,sv]};}
  st(.9,red,1.3);

  if(m==="pong"){ /* ping pong time (Lil & Poe): two players, a proper rally with wind-up, swing and follow-through */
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

  }else if(m==="star"){ /* Starboy (CREATURE): the puffy star with its round glossy screen and two big eyes; it bursts out of a swarm of others, */
    /* looks about, blinks, squints happily, turns right round, goes sleepy, looks surprised; its keyring swings. Two clips long, every pass */
    var rS=function(th,R){return R*(.6+.4*Math.pow((1+Math.cos(5*(th-Math.PI/2)))/2,.75));};
    var mini=function(cu,cv,r,rot,al){var T=TF(cu,cv,1,rot,1),o=[];for(var k=0;k<40;k++){var th=k/40*TAU,rr=rS(th,r);o.push(T(rr*Math.cos(th),rr*Math.sin(th)));}
      ink();st(al,red,1.1);path(o,true);g.fill();g.stroke();fl(al*.25,true);g.fill();fl(al,false);[-1,1].forEach(function(sd){path(ring(T,sd*r*.2,0,r*.13,8),true);g.fill();});};
    if(d<1.4){var bq=d/1.4;for(i=0;i<18;i++){var ba=rnd(i+3)*TAU,bd=(.12+.42*rnd(i+9))*outCubic(bq),bx=.5+Math.cos(ba)*bd/A*1.7,by=.5+Math.sin(ba)*bd;
      if(by<.06||by>.94||bx<.04||bx>.96)continue;mini(bx,by,.04*(1-.4*bq),ba+d*4*(rnd(i)-.5),.75*(1-bq));}}
    for(i=0;i<6;i++){var mf=(rnd(i+30)+d*(.025+.02*rnd(i+40)))%1,mx=[.09,.19,.81,.91,.13,.87][i]+.02*Math.sin(d*.7+i);mini(mx,.12+.76*mf,.03+.015*rnd(i+50),d*.6*(rnd(i+60)-.5),.3*sm(.8,1.6,d)*Math.sin(mf*Math.PI));}
    var e=(d*1.6)%8,pop=d<.55?(function(x){x-=1;return 1+2.7*x*x*x+1.7*x*x;})(d/.55):1,cx=.5,cy=.5+.025*Math.sin(d*1.7),rot=.12*Math.sin(d*1.1)+.035*Math.sin(d*2.9),
      yaw=.36*Math.sin(d*.9)+(e>4.25&&e<5.25?ease(e-4.25)*TAU:0),sx=Math.cos(yaw),R=.37,front=sx>0;
    var T=TF(cx,cy,pop,rot,sx),Tb=TF(cx+.012*Math.sin(yaw)/A,cy-.022*pop,pop,rot,sx),spts=function(TT,sc){var o=[];for(var k=0;k<90;k++){var th=k/90*TAU,rr=rS(th,R)*sc;o.push(TT(rr*Math.cos(th),rr*Math.sin(th)));}return o;};
    ink();st(.45,red,1.3);path(spts(Tb,1),true);g.fill();g.stroke();
    ink();path(spts(T,1),true);g.fill();fl(.24,true);g.fill();st(.95,red,1.9);g.stroke();st(.3,red,1.1);path(spts(T,.87),true);g.stroke();
    var hth=Math.PI/2+TAU/5,hx=Math.cos(hth)*.25,hy=Math.sin(hth)*.25;ink();st(.8,red,1.2);path(ring(T,hx,hy,.017,10),true);g.fill();g.stroke();
    if(front){
      ink();st(.95,red,1.7);path(ring(T,0,0,.172,40),true);g.fill();g.stroke();st(.45,red,1);path(ring(T,0,0,.152,40),true);g.stroke();
      var ex=.066,ey=.006,er=.054,bl=Math.max(.06,1-Math.exp(-Math.pow((e-2.25)/.06,2))-Math.exp(-Math.pow((e-6.95)/.06,2))-Math.exp(-Math.pow((e-.75)/.06,2))),
        hap=sm(2.55,2.8,e)*(1-sm(3.95,4.2,e)),sl=sm(5.45,5.8,e)*(1-sm(6.6,6.85,e)),sur=sm(7.05,7.25,e)*(1-sm(7.75,8,e)),
        lx=e<2.1?Math.sin(e*2.4):e<5.3?.3*Math.sin(e*1.7):-.35,ly=e<2.1?.3*Math.sin(e*1.3):-.1*sl;er*=1+.2*sur;
      [-1,1].forEach(function(sd){var cxE=sd*ex,o=[],k,an;
        if(hap>.5){st(.95,false,3);for(k=0;k<14;k++){an=Math.PI*(.12+.76*k/13);o.push(T(cxE+er*.85*Math.cos(an),ey-.022+er*.85*Math.sin(an)));}path(o,false);g.stroke();return;}
        var lid=ey+er*(1-1.4*sl);for(k=0;k<28;k++){an=k/28*TAU;o.push(T(cxE+er*Math.cos(an),Math.min(lid,ey+er*Math.sin(an)*bl)));}fl(.95,false);path(o,true);g.fill();
        var pcx=cxE+lx*er*.38,pcy=ey+ly*er*.3*bl,pr=er*.5*(1-.35*sur);o=[];for(k=0;k<20;k++){an=k/20*TAU;o.push(T(pcx+pr*Math.cos(an),Math.min(lid,pcy+pr*Math.sin(an)*bl)));}fl(1,true);path(o,true);g.fill();
        if(bl>.5&&sl<.5){fl(.95,false);path(ring(T,pcx-pr*.3,pcy+pr*.35,pr*.26,8),true);g.fill();}
        if(sl>.2){st(.9,false,1.6);var lw=Math.sqrt(Math.max(0,1-Math.pow((lid-ey)/er,2)))*er;line(T(cxE-lw,lid),T(cxE+lw,lid));}});
      st(.75,false,2.2);var go=[];for(i=0;i<12;i++){var an6=2.1+.75*i/11;go.push(T(.132*Math.cos(an6),.132*Math.sin(an6)));}path(go,false);g.stroke();
      if(hap>.1)for(i=0;i<3;i++){var hq=((e-2.6)*.9+i*.33)%1;if(hq>0)heart(.5+(i-1)*.09+.015*Math.sin(hq*8+i),.86-.2*(1-hq)+.0,.03,.85*hap*Math.sin(hq*Math.PI));}
    }else{st(.4,red,1.2);path(ring(T,0,0,.12,30),true);g.stroke();st(.25,red);path(ring(T,0,0,.07,24),true);g.stroke();}
    if(e>4.25&&e<5.25){for(i=0;i<6;i++){var wq=(e-4.25);st(.5*(1-wq),red);a=i/6*TAU+d;L(.5+Math.cos(a)*.24,.5+Math.sin(a)*.42,.5+Math.cos(a)*.27,.5+Math.sin(a)*.47);}}
    var hp=(function(){var c=Math.cos(rot),s2=Math.sin(rot),x=hx*sx*pop,y=hy*pop;return [cx+(x*c-y*s2)/A,cy+x*s2+y*c];})(),
      sw=-rot*1.6+.22*Math.sin(d*2.4+.5),rc=[hp[0]+Math.sin(sw)*.062/A,hp[1]-Math.cos(sw)*.062];st(.85,red,1.5);path(E(rc[0],rc[1],.075/A*.45,.07,20),true);g.stroke();

  }else if(m==="pill"){ /* nevermind. podcast outro: the crumpled green squiggle blows up into the glossy pill shape, wobbles, bobs, lets go */
    var pq=d%5,inf=pq<.55?0:pq<1.45?(function(x){x-=1;return 1+2.2*x*x*x+1.2*x*x;})((pq-.55)/.9):pq<4.3?1:1-ease((pq-4.3)/.7),
      wob=pq>1.45&&pq<4.3?Math.sin((pq-1.45)*8)*Math.exp(-(pq-1.45)*2.4)*.1:0,bob=pq>1.45&&pq<4.3?.025*Math.sin((pq-1.45)*2.3):0,ci=clamp(inf,0,1),sc=.3+.7*Math.max(0,inf),cr=1-ci;
    st(.3,red);path(E(.5,.17,.22*sc,.022,28),true);g.stroke();
    var pa=.2,pb2=.125,pp=[];for(i=0;i<=20;i++){var t1=-Math.PI/2+i/20*Math.PI;pp.push([pa+pb2*Math.cos(t1),pb2*Math.sin(t1)]);}for(i=0;i<=20;i++){var t2=Math.PI/2+i/20*Math.PI;pp.push([-pa+pb2*Math.cos(t2),pb2*Math.sin(t2)]);}
    var T2=TF(.5,.5+bob,sc,.05*Math.sin(d*1.3)*ci,1),po=pp.map(function(p){var an=Math.atan2(p[1],p[0]),f=1+cr*(.28*Math.sin(7*an+d*9)+.16*Math.sin(13*an-d*6));return T2(p[0]*f*(1+wob),p[1]*f*(1-wob));});
    ink();path(po,true);g.fill();fl(.34,true);g.fill();st(.95,red,2);g.stroke();
    if(ci>.5){st(.85*ci,false,3);var gl=[];for(i=0;i<10;i++){var gx2=-pa*.75+i/9*pa*1.1;gl.push(T2(gx2*(1+wob),pb2*.62*(1-wob)-Math.pow(gx2/pa,2)*.02));}path(gl,false);g.stroke();dot(.5+pa*.55*sc/A,.5+bob+pb2*.45*sc,.012,.8*ci,false);}
    if(pq>1.3&&pq<2.1){var sq2=(pq-1.3)/.8;for(i=0;i<8;i++){a=i/8*TAU;star4(.5+Math.cos(a)*(.24+.06*sq2),.5+Math.sin(a)*(.28+.08*sq2),.025*(1-sq2),1-sq2);}}

  }else if(m==="idk"){ /* I Don't Know Why I Said That: the big-eyed girl with long hair bopping to the beat in a storm of confetti, notes and hearts */
    for(i=0;i<16;i++){a=i/16*TAU+d*.35;dot(.5+Math.cos(a)*.42,.5+Math.sin(a)*.4,.028,.14);a=i/16*TAU-d*.25+.2;dot(.5+Math.cos(a)*.3,.5+Math.sin(a)*.3,.02,.1);}
    var bt=Math.abs(Math.sin(d*Math.PI*2)),sw2=Math.sin(d*Math.PI);
    var gf=fig(.5,.06+.025*bt,.6,{big:2.4,hair:1,hl:1.5,f:1,lean:.01*sw2,lh:[.41,.36+.08*Math.max(0,sw2)],le:[.43,.3],rh:[.59,.36+.08*Math.max(0,-sw2)],re:[.57,.3]});
    var hd=gf.head,hr2=hd[2];[-1,1].forEach(function(sd){var eu=hd[0]+sd*hr2*.38/A,ev=hd[1]-hr2*.12,bk=(d%3.1)<.12?.15:1;fl(.95,false);path(E(eu,ev,hr2*.2/A,hr2*.28*bk,14),true);g.fill();fl(1,true);path(E(eu+.002,ev-.01*bk,hr2*.12/A,hr2*.18*bk,12),true);g.fill();fl(.9,false);path(C(eu-hr2*.05/A,ev+hr2*.08*bk,hr2*.05/A,6),true);g.fill();});
    st(.9,red,1.2);path(E(hd[0],hd[1]-hr2*.48,hr2*.1/A,hr2*.06+.012*bt,10,Math.PI,TAU),false);g.stroke();
    for(i=0;i<26;i++){var cu2=.04+.92*rnd(i+11),cq=(d*(.16+.08*rnd(i+12))+rnd(i+13))%1,cv3=.95-.9*cq,ca=d*(2+3*rnd(i+14))+i,cl=.018;st(.75*Math.sin(cq*Math.PI),i%3===0,1.6);L(cu2-Math.cos(ca)*cl/A,cv3-Math.sin(ca)*cl,cu2+Math.cos(ca)*cl/A,cv3+Math.sin(ca)*cl);}
    for(i=0;i<3;i++){var nq=(d*.3+i/3)%1;note(i%2?.82:.14+.04*i,.12+.65*nq,.018,.85*Math.sin(nq*Math.PI));}
    for(i=0;i<2;i++){var hq2=(d*.35+i*.5)%1;heart(i?.24:.76,.2+.6*hq2,.035,.8*Math.sin(hq2*Math.PI));}

  }else if(m==="aipac"){ /* Track AIPAC: a phone on a dark wall on charge; notifications slide in one after another while banknotes flutter down */
    var rr=function(u0,v0,u1,v1,r){var o=[],k,an,cs=[[u1,v1,0],[u0,v1,Math.PI/2],[u0,v0,Math.PI],[u1,v0,Math.PI*1.5]];cs.forEach(function(c,ci2){var cu3=c[0]+(ci2===0||ci2===3?-r/A:r/A),cv4=c[1]+(ci2<2?-r:r);for(k=0;k<=5;k++){an=c[2]+k/5*Math.PI/2;o.push([cu3+r/A*Math.cos(an),cv4+r*Math.sin(an)]);}});return o;};
    for(i=0;i<6;i++){var mq=(d*.16+rnd(i+70))%1,mx2=i%2?.78+.12*rnd(i+71):.1+.12*rnd(i+71),my2=.9-.8*mq,mr=d*(1+rnd(i+72))+i,mfl=Math.cos(d*3+i*2),T3=TF(mx2+.03*Math.sin(d*2+i),my2,1,mr*.4,mfl);
      var bn=[T3(-.075,-.035),T3(.075,-.035),T3(.075,.035),T3(-.075,.035)];ink();st(.6*Math.sin(mq*Math.PI),red,1.1);path(bn,true);g.fill();fl(.22*Math.sin(mq*Math.PI),true);g.fill();g.stroke();path(ring(T3,0,0,.02,10,1),true);g.stroke();}
    st(.6,red,1.3);path([U(.5,.12),U(.5,.06),U(.53,.04),U(.62,.04),U(.66,.02)],false);g.stroke();
    ink();st(.95,red,1.7);PG(rr(.4,.12,.6,.92,.045),true);g.fill();g.stroke();st(.3,red);PG(rr(.41,.14,.59,.9,.035),true);g.stroke();fl(.9,false);PG(rr(.475,.86,.525,.88,.01),true);g.fill();
    var seg={"8":"abcdefg","4":"bcfg"},sgL={a:[0,1,1,1],b:[1,1,1,.5],c:[1,.5,1,0],d:[0,0,1,0],e:[0,0,0,.5],f:[0,.5,0,1],g:[0,.5,1,.5]};st(.95,false,2.6);
    ["8","4","8"].forEach(function(dg,di){var ox=[.437,.513,.548][di]+(di?.0:0),w=.024,hh=.075;seg[dg].split("").forEach(function(sn){var sgm=sgL[sn];L(ox+sgm[0]*w,.7+sgm[1]*hh,ox+sgm[2]*w,.7+sgm[3]*hh);});});
    dot(.497,.725,.006,.95,false);dot(.497,.755,.006,.95,false);
    var nq2=d%5.6,nn2=Math.min(4,Math.floor(nq2/1.1)+1),fo=1-sm(5.1,5.6,nq2);
    for(i=0;i<nn2;i++){var age=nq2-i*1.1,sl2=outCubic(clamp(age/.35,0,1)),slot=nn2-1-i,cv5=.56-slot*.085+(1-sl2)*.12;if(cv5<.24)continue;var al2=fo*sl2;
      fl(.16*al2,false);st(.55*al2,red,1);PG(rr(.415,cv5,.585,cv5+.07,.018),true);g.fill();g.stroke();dot(.432,cv5+.035,.014,.6*al2,false);fl(.7*al2,false);PG([[.448,cv5+.046],[.51,cv5+.046],[.51,cv5+.052],[.448,cv5+.052]],true);g.fill();fl(.35*al2,false);PG([[.448,cv5+.02],[.56-.03*rnd(i),cv5+.02],[.56-.03*rnd(i),cv5+.026],[.448,cv5+.026]],true);g.fill();}
    st(.7,red,1.2);path(C(.43,.2,.017,12),true);g.stroke();path(C(.57,.2,.017,12),true);g.stroke();st(.9,false,1.6);L(.47,.155,.53,.155);

  }else if(m==="liq"){ /* Liquids: a drop falls into a still pool and throws up a crown of liquid with beads flying off its points, then a jet; rings spread */
    var lq=d%2.6,t=lq-.5,PV=.32;
    fl(.1,red);st(.45,red,1.2);path(E(.5,PV,.42,.075,40),true);g.fill();g.stroke();
    if(lq<.5){var dv=.9-(.9-PV)*Math.pow(lq/.5,2);fl(.55,red);st(.9,red,1.2);path([U(.5,dv+.09)].concat(E(.5,dv,.034/A*1.6,.04,16,Math.PI*.64,Math.PI*2.36)),true);g.fill();g.stroke();}
    if(t>0){for(i=0;i<3;i++){var rt=t-i*.18;if(rt<=0)continue;st(.6*Math.max(0,1-rt/1.9),red,1.1);path(E(.5,PV,Math.min(.4,.05+rt*.22),Math.min(.07,.009+rt*.04),36),true);g.stroke();}
      var cg=clamp(t/.45,0,1),ch=.27*Math.sin(cg*Math.PI/2)*(1-sm(.55,.95,t)),cbr=.08+.1*cg,NS=14,tops=[];
      if(ch>.004){for(i=0;i<NS;i++){var an=i/NS*TAU,bx=.5+Math.cos(an)*cbr/A*1.5,by=PV+Math.sin(an)*cbr*.2,hh2=ch*(.85+.3*rnd(i+5)),tx=bx+Math.cos(an)*.02/A,ty=by+hh2;tops.push([tx,ty,an,bx,by]);}
        fl(.18,red);PG(tops.map(function(p){return [p[0],p[1]];}),true);
        var back=tops.filter(function(p){return Math.sin(p[2])>0;}),frontT=tops.filter(function(p){return Math.sin(p[2])<=0;});
        st(.35,red,1.1);back.forEach(function(p){L(p[3],p[4],p[0],p[1]);});
        fl(.3,red);st(.95,red,1.4);var fr=frontT.slice().sort(function(a2,b2){return a2[0]-b2[0];}),poly=[];fr.forEach(function(p){poly.push([p[3],p[4]]);});fr.slice().reverse().forEach(function(p){poly.push([p[0],p[1]]);});PG(poly,true);g.fill();g.stroke();
        tops.forEach(function(p){dot(p[0],p[1]+.008,.008,.9);});}
      for(i=0;i<NS;i++){var ft=t-.32;if(ft<=0)break;var an2=i/NS*TAU,sp=.1+.06*rnd(i+20),fx=.5+Math.cos(an2)*(.13+sp*ft*1.2)/A*1.5,fy=PV+Math.sin(an2)*.026+.16+.35*ft-1.1*ft*ft;if(fy<PV+Math.sin(an2)*.03)continue;dot(fx,fy,.007,.85);}
      var jt=t-.75;if(jt>0&&jt<.9){var jh=.26*Math.sin(Math.PI*jt/.9);fl(.4,red);st(.95,red,1.3);PG([[.49,PV],[.495,PV+jh],[.505,PV+jh],[.51,PV]],true);g.fill();g.stroke();dot(.5,PV+jh+.025+(jt>.45?.08*(jt-.45):0),.014,.95);}}

  }else if(m==="inf"){ /* Inflatables: glossy blown-up stars and blobs tumble slowly through the air, wobbling as they turn */
    var IS=[[.2,.16,5,.11],[.44,.11,3,.09],[.74,.13,5,.13],[.88,.07,4,.08],[.3,.06,5,.07],[.6,.08,4,.1]];
    IS.sort(function(a3,b3){return a3[3]-b3[3];}).forEach(function(sp2,ii){var ph=(rnd(ii+80)+d*(.06+.04*rnd(ii+81)))%1,cu4=sp2[0]+.04*Math.sin(d*.5+ii),cv6=.16+.68*ph,al3=Math.min(1,Math.sin(ph*Math.PI)*2.2),R2=sp2[3]*(.85+.15*al3),nl=sp2[2],rt=d*(.25+.3*rnd(ii+82))*(ii%2?1:-1)+ii,sq=.7+.3*Math.cos(d*.8+ii);
      var T4=TF(cu4,cv6,1,rt,sq),o=[];for(var k=0;k<60;k++){var th=k/60*TAU,w=.05*Math.sin(d*3+ii+th*2),rr2=nl===5?R2*(.55+.45*Math.pow((1+Math.cos(5*th))/2,.6)+w):R2*(1+.22*Math.cos(nl*th+d*.7)+.08*Math.sin(2*th+ii)+w);o.push(T4(rr2*Math.cos(th),rr2*Math.sin(th)));}
      ink();st(.95*al3,red,1.6);path(o,true);g.fill();fl(.3*al3,true);g.fill();g.stroke();
      st(.8*al3,false,2.2);var go2=[];for(k=0;k<8;k++){var an3=2.0+.8*k/7;go2.push(T4(R2*.55*Math.cos(an3),R2*.55*Math.sin(an3)));}path(go2,false);g.stroke();dot(cu4+R2*.1/A,cv6+R2*.35,.008,.8*al3,false);});

  }else if(m==="skate"){ /* Svensk Hypotekspension: a grey-haired skater rides the half-pipe, pumps through the flat and pops an air off each lip */
    var RR=.27,lc=[.33,.1+RR],rc2=[.67,.1+RR],prof=function(off){var o=[[0,lc[1]+off[1]],[lc[0]-RR/A+off[0],lc[1]+off[1]]],k,th;for(k=0;k<=12;k++){th=Math.PI+k/12*Math.PI/2;o.push([lc[0]+RR*Math.cos(th)/A+off[0],lc[1]+RR*Math.sin(th)+off[1]]);}
      for(k=0;k<=12;k++){th=Math.PI*1.5+k/12*Math.PI/2;o.push([rc2[0]+RR*Math.cos(th)/A+off[0],rc2[1]+RR*Math.sin(th)+off[1]]);}o.push([1,rc2[1]+off[1]]);return o;};
    st(.3,red,1.1);PG(prof([.015,-.05]),false);g.stroke();var pf1=prof([0,0]),pf2=prof([.015,-.05]);for(i=1;i<pf1.length-1;i+=4)L(pf1[i][0],pf1[i][1],pf2[i][0],pf2[i][1]);
    st(.95,red,1.7);PG(pf1,false);g.stroke();dot(lc[0]-RR/A,lc[1],.01,.9);dot(rc2[0]+RR/A,rc2[1],.01,.9);
    var phi=1.24*Math.sin(d*1.45),pu5,pv5,rt2,air=0;
    if(phi<-1){air=(-phi-1)/.24;pu5=lc[0]-RR/A+.012;pv5=lc[1]+.2*(1-Math.pow(1-air,2));rt2=-Math.PI/2*(1-.85*ease(air));}
    else if(phi<-.42){var f2=(phi+1)/.58,th2=Math.PI+f2*Math.PI/2;pu5=lc[0]+RR*Math.cos(th2)/A;pv5=lc[1]+RR*Math.sin(th2);rt2=th2-Math.PI*1.5;}
    else if(phi<=.42){pu5=lc[0]+(phi+.42)/.84*(rc2[0]-lc[0]);pv5=.1;rt2=0;}
    else if(phi<=1){var f3=(phi-.42)/.58,th3=Math.PI*1.5+f3*Math.PI/2;pu5=rc2[0]+RR*Math.cos(th3)/A;pv5=rc2[1]+RR*Math.sin(th3);rt2=th3-Math.PI*1.5;}
    else{air=(phi-1)/.24;pu5=rc2[0]+RR/A-.012;pv5=rc2[1]+.2*(1-Math.pow(1-air,2));rt2=Math.PI/2*(1-.85*ease(air));}
    RT=[pu5,pv5+.012,rt2];var crouch=phi>-.42&&phi<.42?.02*Math.cos(phi*7):air>0?.03:0;
    fig(pu5,pv5+.012,.2-crouch,{cap:Math.sign(Math.cos(d*1.45))||1,lh:[pu5-.035,pv5+.13+.02*Math.sin(d*3)],rh:air>0?[pu5+.012,pv5+.03]:[pu5+.035,pv5+.12-.02*Math.sin(d*3)],lf:[pu5-.012,pv5+.012],rf:[pu5+.012,pv5+.012]});
    st(.95,red,2);L(pu5-.028,pv5+.008,pu5+.028,pv5+.008);dot(pu5-.018,pv5,.006,.9);dot(pu5+.018,pv5,.006,.9);RT=null;
    [[.06,1],[.12,1],[.9,-1]].forEach(function(sp3,ii){var ch2=air>.3&&((sp3[1]>0)===(phi<0))?1:0;fig(sp3[0],lc[1],.17,{f:ii===1,hair:ii===1,lh:ch2?[sp3[0]-.02,lc[1]+.21]:null,rh:ch2?[sp3[0]+.02,lc[1]+.21]:null});});

  }else if(m==="nc"){ /* Natural Cycles: the NC° Ring launch; a white box opens and the ring rises out of it, turning slowly in the light */
    var nq3=d%5.4,lid=sm(.1,.7,nq3)*(1-sm(4.8,5.3,nq3)),rise=sm(.6,1.4,nq3)*(1-sm(4.5,5,nq3));
    for(i=0;i<8;i++){var bu2=.08+i*.12,bv2=.78+.1*Math.sin(i*2.3)+.02*Math.sin(d*.6+i);st(.16+.08*Math.sin(d*1.3+i),red,1);path(C(bu2,bv2,.03+.015*rnd(i+3),14),true);g.stroke();}
    st(.95,red,1.5);ink();PG([[.4,.42],[.6,.42],[.6,.42+.26*lid],[.4,.42+.26*lid]],true);g.fill();g.stroke();
    ink();PG([[.34,.12],[.66,.12],[.66,.3],[.34,.3]],true);g.fill();g.stroke();PG([[.34,.3],[.66,.3],[.6,.42],[.4,.42]],true);g.fill();g.stroke();
    st(.4,red);path(E(.5,.36,.07,.022,24),true);g.stroke();
    var rv=.36+.22*rise+.015*Math.sin(d*1.6)*rise,sp4=d*.9,kx=Math.abs(Math.cos(sp4))*.85+.15,ky=.28+.16*Math.sin(d*.7),Rg=.13;
    if(rise>.01){st(.25*rise,red);path(E(.5,.36,.1*rise,.02,24),true);g.stroke();}
    fl(.35,true);st(.95,red,1.7);var outer=E(.5,rv,Rg/A*kx,Rg*ky,32),inner=E(.5,rv,Rg*.72/A*kx,Rg*.72*ky,32);path(outer,true);g.fill();g.stroke();ink();path(inner,true);g.fill();g.stroke();
    st(.85,false,2.2);path(E(.5,rv,Rg*.86/A*kx,Rg*.86*ky,12,Math.PI*1.1,Math.PI*1.45),false);g.stroke();
    if(rise>.9)for(i=0;i<4;i++){var tw3=Math.sin(d*4+i*1.7);if(tw3>.2)star4(.5+Math.cos(i*1.6+.4)*.16,rv+Math.sin(i*1.6+.4)*.13,.03*tw3,.8*tw3);}

  }else if(m==="byline"){ /* Byline Times: the explainer's look; a red panel and black page, an @ that draws itself, a field of dots counting up, a timeline */
    var bq3=d%4.8,sg2=Math.floor(bq3/1.6),st2=bq3-sg2*1.6,wipe=outCubic(clamp(st2/.35,0,1));
    fl(.9,true);PG([[.03,.06],[.03+.4*wipe,.06],[.03+.4*wipe,.94],[.03,.94]],true);g.fill();
    st(.45,red);L(.47,.9,.97,.9);fl(.85,false);PG([[.06,.86],[.06+.12*wipe,.86],[.06+.12*wipe,.82],[.06,.82]],true);g.fill();
    if(sg2===0){var at=clamp((st2-.2)/1,0,1),ac=[],k;g.strokeStyle=INK;g.lineWidth=3;for(k=0;k<=40*at;k++){var an4=-.3+k/40*TAU*.92;ac.push(U(.23+.13/A*Math.cos(an4),.45+.13*Math.sin(an4)));}if(ac.length>1){path(ac,false);g.stroke();}if(at>.6){path(C(.23,.45,.05/A,16),true);g.stroke();line(U(.23+.05/A,.45),U(.23+.05/A,.37));}
      for(i=0;i<3;i++){var bw=clamp((st2-.3-i*.15)/.4,0,1)*[.4,.32,.2][i];fl(i?.45:.9,false);PG([[.53,.72-i*.1],[.53+bw,.72-i*.1],[.53+bw,.66-i*.1],[.53,.66-i*.1]],true);g.fill();}}
    else if(sg2===1){var nd=Math.floor(clamp(st2/1.3,0,1)*126);for(i=0;i<126;i++){var gx3=i%14,gy3=Math.floor(i/14);dot(.52+gx3*.032,.18+gy3*.075,.012,i<nd?.95:.15,false);}
      g.fillStyle=INK;for(i=0;i<3;i++)PG([[.08,.6-i*.1],[.08+[.26,.2,.14][i]*wipe,.6-i*.1],[.08+[.26,.2,.14][i]*wipe,.55-i*.1],[.08,.55-i*.1]],true),g.fill();}
    else{var tl2=clamp(st2/1.2,0,1);st(.8,false,1.6);L(.52,.45,.52+.42*tl2,.45);for(i=0;i<5;i++){var mx3=.54+i*.095;if(mx3>.52+.42*tl2)break;st(.9,false,1.3);L(mx3,.42,mx3,.48);fl(.6,false);PG([[mx3,.53],[mx3+.06,.53],[mx3+.06,.555],[mx3,.555]],true);g.fill();}
      dot(.52+.42*tl2,.45,.02,1,true);g.lineWidth=4;g.strokeStyle=INK;path([U(.12,.58),U(.16,.62),U(.16,.32)],false);g.stroke();}

  }else if(m==="rak"){ /* Raklång: she sits on the kitchen floor against the oven, reading the book aloud and turning its pages; the fluffy dog wanders in */
    st(.35,red);L(.02,.1,.98,.1);for(i=0;i<3;i++){PG([[.05+i*.14,.72],[.18+i*.14,.72],[.18+i*.14,.92],[.05+i*.14,.92]],true);g.stroke();}
    st(.55,red);L(.05,.42,.47,.42);for(i=0;i<3;i++){PG([[.06+i*.135,.12],[.18+i*.135,.12],[.18+i*.135,.4],[.06+i*.135,.4]],true);g.stroke();}
    st(.8,red,1.3);ink();PG([[.5,.1],[.74,.1],[.74,.52],[.5,.52]],true);g.fill();g.stroke();st(.5,red);PG([[.53,.15],[.71,.15],[.71,.36],[.53,.36]],true);g.stroke();for(i=0;i<4;i++)path(C(.54+i*.05,.46,.01,8),true),g.stroke();
    st(.4,red);PG([[.8,.5],[.96,.5],[.96,.9],[.8,.9]],true);g.stroke();L(.88,.5,.88,.9);L(.8,.7,.96,.7);for(i=0;i<3;i++){st(.12,red,4);L(.82+i*.05,.88,.7+i*.05,.1);}
    var rq=d%2.6,turn=sm(2,2.5,rq),look=sm(.9,1.1,d%5.2)*(1-sm(2.3,2.5,d%5.2)),talk=look*Math.sin(d*13)*.008;
    var wm=fig(.46,.1,.52,{fsit:-1,f:1,hair:1,hl:1.1,lean:-.01,hb:talk+.01*look,lh:[.36,.32],rh:[.40,.31],le:[.40,.25],re:[.44,.24]});
    ink();st(.95,red,1.3);PG([[.375,.31],[.34,.36],[.34,.42],[.375,.37]],true);g.fill();g.stroke();PG([[.375,.31],[.41,.35],[.41,.41],[.375,.37]],true);g.fill();g.stroke();
    if(turn>0&&turn<1){var tx2=.375+(.035*Math.cos(turn*Math.PI)),ty2=.37+.025*Math.sin(turn*Math.PI);PG([[.375,.31],[tx2,ty2-.06],[tx2,ty2],[.375,.37]],true);fl(.4,red);g.fill();g.stroke();}
    var dq=Math.min(1,d/2.4),dx3=.09+.12*ease(dq),walking=dq<1,lg=walking?Math.sin(d*12)*.012:0,sit=walking?0:sm(2.4,2.8,d),tw4=Math.sin(d*(walking?8:14));
    var fur=function(cu,cv,ru,rv,n){var o=[];for(var k=0;k<n;k++){var an5=k/n*TAU,fz=1+.12*Math.sin(an5*11+d*3);o.push(U(cu+ru*fz*Math.cos(an5),cv+rv*fz*Math.sin(an5)));}return o;};
    st(.9,red,1.2);L(dx3-.03+lg,.15,dx3-.03-lg,.1);L(dx3+.03-lg,.15-.02*sit,dx3+.03+lg,.1);L(dx3-.015-lg,.15,dx3-.015+lg,.1);L(dx3+.04+lg,.15,dx3+.045-lg,.1);
    ink();path(fur(dx3,.17-.015*sit,.045,.05,40),true);g.fill();g.stroke();
    ink();path(fur(dx3+.05,.22,.03,.05,32),true);g.fill();g.stroke();fl(.9,false);path(C(dx3+.058,.23,.004,6),true);g.fill();path(C(dx3+.074,.215,.005,6),true);g.fill();
    st(.9,red,1.3);path([U(dx3-.045,.19-.015*sit),U(dx3-.06+.01*tw4,.25),U(dx3-.055+.02*tw4,.27)],false);g.stroke();

  }else if(m==="candy"){ /* Bubs Candy: two tasters at the counter; one holds the green bucket, the other picks a sweet out, eats it and loves it */
    st(.1,red,6);for(i=0;i<17;i++)L(.03+i*.06,.16,.03+i*.06,.97);st(.3,red,1.2);[.14,.86].forEach(function(pu6){path(C(pu6,.75,.09/A*1.86,24),true);g.stroke();path(C(pu6,.75,.06/A*1.86,20),true);g.stroke();});
    var cq2=(d%2.8)/2.8,up=sm(.12,.38,cq2)*(1-sm(.55,.72,cq2)),chew=cq2>.38&&cq2<.75?.007*Math.sin(d*24):0,yum=sm(.72,.8,cq2)*(1-sm(.95,1,cq2));
    fig(.35,.02,.74,{f:1,hair:1,hl:1.2,lh:[.36,.38],rh:[.46,.38],le:[.33,.45],re:[.45,.46],lean:.01*Math.sin(d*1.1),hb:.006*Math.sin(d*2.2)});
    var hm=[.6,.64],hh3=[.46+(hm[0]-.46)*up,.47+(hm[1]-.47)*up];
    fig(.63,.02,.72,{f:1,hair:1,hl:.9,rh:yum>.1?[.71,.55+.1*yum]:[.68,.34],re:yum>.1?[.7,.45]:null,lh:hh3,le:[.57,.45+.08*up],hb:chew+.012*yum});
    if(up>.08&&up<.97)dot(hh3[0],hh3[1]+.012,.012,.9,true);if(yum>.2)star4(.74,.68,.03*yum,yum);
    ink();st(.95,red,1.5);PG([[.37,.35],[.49,.35],[.5,.5],[.36,.5]],true);g.fill();fl(.45,true);g.fill();g.stroke();ink();path(E(.43,.42,.03,.045,16),true);g.fill();g.stroke();st(.6,red);path(E(.43,.5,.07,.012,20),true);g.stroke();
    for(i=0;i<4;i++)dot(.39+i*.025,.505+.006*Math.sin(i*2),.01,.8,false);
    ink();st(.8,red,1.4);PG([[.02,.02],[.98,.02],[.98,.16],[.02,.16]],true);g.fill();g.stroke();

  }else if(m==="gig"){ /* Erik Thorslund at Patricia: him at the mic with an acoustic guitar, strumming; spotlights sweep, the crowd bounces */
    var beat=Math.abs(Math.sin(d*2.2*Math.PI));
    [[.08,-1],[.92,1]].forEach(function(sp2){var aim=.5+sp2[1]*(-.08+.1*Math.sin(d*1.1+sp2[1]));fl(.07,red);st(.25,red);PG([[sp2[0],.97],[aim-.09,.22],[aim+.09,.22]],true);g.fill();g.stroke();});
    st(.6,red);L(.02,.22,.98,.22);L(.15,.22,.15,.12);L(.85,.22,.85,.12);
    var sway=.012*Math.sin(d*2.2),strum=Math.sin(d*17);
    fig(.5,.22,.48,{lean:sway,hb:.008*beat,lh:[.425,.43],le:[.45,.36],rh:[.525,.33+.02*strum],re:[.55,.4]});
    ink();st(.95,red,1.4);path(C(.515,.315,.05/A,20),true);g.fill();fl(.3,true);g.fill();g.stroke();ink();path(C(.493,.36,.037/A,18),true);g.fill();fl(.3,true);g.fill();g.stroke();ink();path(C(.505,.335,.014/A,10),true);g.fill();g.stroke();
    st(.95,red,2);L(.485,.375,.42,.45);st(.95,red,1.4);L(.42,.45,.41,.47);
    st(.9,red,1.3);L(.6,.22,.6,.5);L(.6,.5,.565,.55);fl(.4,red);path(C(.56,.555,.012,10),true);g.fill();g.stroke();
    for(i=0;i<9;i++){var hu3=.08+i*.105+.01*Math.sin(i),hb3=.02*Math.abs(Math.sin((d*2.2+i*.37)*Math.PI)),hv3=.11+hb3;
      if(rnd(i+70)>.55){st(.8,red);L(hu3+.015,hv3+.02,hu3+.03,hv3+.12+.02*Math.sin(d*4+i));}
      st(.9,red,1.2);ink();PG([[hu3-.035,0],[hu3-.03,hv3-.035],[hu3+.03,hv3-.035],[hu3+.035,0]],true);g.fill();g.stroke();path(C(hu3,hv3,.022,12),true);g.fill();g.stroke();}

  }else if(m==="car"){ /* Little Trees (Wunder-Baum): a car show; a gleaming 1958 classic with whitewalls, and the presenter with her mic holds up the little tree */
    st(.5,red);L(.02,.93,.98,.93);L(.02,.97,.98,.97);for(i=0;i<24;i++)L(.02+i*.04,.93,.06+i*.04,.97);for(i=0;i<6;i++){var sx2=.1+i*.16;dot(sx2,.91,.01,.7);fl(.04,red);PG([[sx2-.01,.9],[sx2+.01,.9],[sx2+.07,.5],[sx2-.07,.5]],true);g.fill();}
    st(.35,red);L(.02,.1,.98,.1);
    var bodyP=[[.06,.16],[.06,.25],[.1,.27],[.27,.285],[.31,.37],[.45,.38],[.5,.3],[.62,.3],[.66,.345],[.67,.27],[.68,.16]];
    ink();st(.95,red,1.7);PG(bodyP,true);g.fill();fl(.32,true);g.fill();g.stroke();ink();st(.8,red,1.3);PG([[.29,.29],[.32,.355],[.37,.36],[.37,.29]],true);g.fill();g.stroke();PG([[.39,.29],[.39,.36],[.44,.36],[.48,.29]],true);g.fill();g.stroke();
    st(.85,false,1.5);L(.08,.22,.66,.22);L(.06,.17,.11,.17);L(.64,.17,.68,.17);var gl2=(d*.35)%1.4;if(gl2<1)star4(.08+.58*gl2,.22,.03,.9);
    [.18,.55].forEach(function(wu){ink();st(.95,red,1.5);path(C(wu,.14,.065/A*1,22),true);g.fill();g.stroke();fl(.85,false);path(C(wu,.14,.045/A,20),true);g.fill();ink();path(C(wu,.14,.03/A,16),true);g.fill();g.stroke();
      st(.6,red);var wa=-d*2;L(wu+Math.cos(wa)*.025/A,.14+Math.sin(wa)*.025,wu-Math.cos(wa)*.025/A,.14-Math.sin(wa)*.025);});
    var tq=d%4.4,raise=sm(.8,1.15,tq)*(1-sm(3.6,4,tq)),pop2=raise>.9?1+.15*Math.exp(-(tq-1.15)*6)*Math.sin((tq-1.15)*20):1;
    var th4=[.79-.05*raise,.4+.25*raise];fig(.84,.1,.62,{f:1,hair:1,hl:1.1,rh:[.83,.55],re:[.88,.47],lh:th4,le:[.78,.45],hb:.006*Math.sin(d*9)});
    st(.95,red,1.5);L(.83,.55,.825,.5);fl(.5,red);path(C(.83,.565,.013,10),true);g.fill();g.stroke();
    if(raise>.05){var tr=[[0,0],[.035,-.05],[.018,-.05],[.045,-.1],[.022,-.1],[.05,-.15],[.006,-.15],[.006,-.17],[-.006,-.17],[-.006,-.15],[-.05,-.15],[-.022,-.1],[-.045,-.1],[-.018,-.05],[-.035,-.05]],sc3=1.3*pop2*raise,tp=[th4[0],th4[1]+.2*sc3];
      fl(.7,true);st(.95,red,1.3);path(tr.map(function(p){return U(tp[0]+p[0]*sc3/A,tp[1]+p[1]*sc3);}),true);g.fill();g.stroke();
      if(raise>.9){var tw5=.5+.5*Math.sin(d*6);star4(tp[0]+.05,tp[1]-.04,.02+.015*tw5,tw5);star4(tp[0]-.05,tp[1]-.12,.015+.01*(1-tw5),1-tw5);}}

  }else if(m==="glue"){ /* Gorilla Glue: a drop of super glue on a cap on a bowling ball, the 10-second wait, then he lifts the whole ball by a cord glued to it */
    var gq=d%7.2;for(i=0;i<40;i++)dot(.05+(i%10)*.1,.62+Math.floor(i/10)*.09,.006,.12);
    var lift=sm(3,3.8,gq)*(1-sm(6.3,7,gq)),swing=lift>.9?.025*Math.sin((gq-3.8)*3.2)*Math.exp(-(gq-3.8)*.4):0,bcu=.62+swing,bcv=.32+.26*lift,BR=.11;
    var hand=lift>0?[bcu,bcv+BR+.25+.06*(1-lift)]:gq<1.5?[.6+.01*Math.sin(gq*20)*(gq>.5&&gq<1?1:0),.56]:[.47,.3];
    fig(.42,.02,.76,{rh:hand,re:lift>0?[.55,.66]:gq<1.5?[.55,.5]:[.46,.42],lh:gq>1.5&&gq<3?[.55,.24+.01*Math.sin(gq*18)]:[.36,.3],hb:gq>1.5&&gq<3?.006*Math.sin(gq*9):0,lean:lift>0?.02:0});
    if(gq<1.5){var bt2=[hand[0],hand[1]];ink();st(.95,red,1.4);PG([[bt2[0]-.015,bt2[1]+.02],[bt2[0]+.015,bt2[1]+.02],[bt2[0]+.015,bt2[1]+.12],[bt2[0]-.015,bt2[1]+.12]],true);g.fill();fl(.5,true);g.fill();g.stroke();PG([[bt2[0]-.006,bt2[1]+.02],[bt2[0],bt2[1]-.025],[bt2[0]+.006,bt2[1]+.02]],true);g.stroke();
      var dq2=(gq%.75)/.75;if(gq>.4)dot(bt2[0],bt2[1]-.03-(bt2[1]-.03-(.32+BR+.03))*dq2*dq2,.008,.9,true);}
    if(lift>0){st(.95,red,2.2);path([U(hand[0],hand[1]),U(bcu+.01*Math.sin(gq*2),(hand[1]+bcv+BR)/2),U(bcu,bcv+BR+.02)],false);g.stroke();}
    ink();st(.95,red,1.6);path(C(bcu,bcv,BR/A,30),true);g.fill();fl(.3,true);g.fill();g.stroke();for(i=0;i<3;i++){ink();path(C(bcu-.025+i*.022+(i===2?-.033:0),bcv+.03+(i===2?-.045:0),.012/A,10),true);g.fill();g.stroke();}
    st(.75,false,2);path(E(bcu,bcv,BR*.75/A,BR*.75,10,Math.PI*.6,Math.PI*.95),false);g.stroke();
    ink();st(.95,red,1.3);PG([[bcu-.012,bcv+BR-.005],[bcu+.012,bcv+BR-.005],[bcu+.012,bcv+BR+.02],[bcu-.012,bcv+BR+.02]],true);g.fill();g.stroke();
    var tm=clamp((gq-1.5)/1.4,0,1);ink();st(.8,red,1.3);PG([[.8,.2],[.92,.2],[.92,.23],[.8,.23]],true);g.fill();g.stroke();
    if(gq>1.4&&gq<3.2){st(.25,red,3);path(C(.86,.38,.07/A,30),true);g.stroke();var ta=[];for(i=0;i<=30*(1-tm);i++){a=Math.PI/2-i/30*TAU;ta.push(U(.86+.07/A*Math.cos(a),.38+.07*Math.sin(a)));}if(ta.length>1){st(.95,true,3);path(ta,false);g.stroke();}if(tm>=1)star4(.86,.38,.04,.9);}
    ink();st(.9,red,1.5);PG([[.02,.04],[.98,.04],[.98,.2],[.02,.2]],true);g.fill();g.stroke();st(.15,red);for(i=0;i<8;i++)L(.05+i*.12,.08+.03*rnd(i),.12+i*.12,.06+.04*rnd(i+1));
  }
}
