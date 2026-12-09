"use strict";
/* person(): the pictogram people */
function person(o){
  if(o.perf&&DS===null&&!o._w){o._w=1;var Ts9=T;T=actT;person(o);T=Ts9;o._w=0;return;}   // the performer lives on their own clock, which winds down when the light goes off
  var air=0;if(DS!==null&&o.src){var own=o.src.parent||o.src;if(own.air){pfo=IDP;air=own.jz||0;}else if(own.pcI!==undefined)pf=own.pcI;}
  var p=P(o.x,o.y,escZ(o.x,o.y)+air),upP=DS!==null&&!air?P(o.x,o.y,escZ(o.x,o.y)+1):null,pcOwn=pf;pf=-1;pfo=null;if(o.hero&&HERO.sp&&(HERO.mode==="leap"||HERO.mode==="hang"||HERO.mode==="fall"))p=[HERO.sp[0],HERO.sp[1]];var k=s*(o.scale||1),kid=o.kid,fem=o.type==="f",red=o.red,t=T+(o.seed||0);
  var mv=o.moving&&!reduce,ph=(o.dist||0)*(DS!==null&&!kid?(o.hero?(HERO.spr?2.1:2.5):4.4):kid?10:6.4),gw=o.gait===undefined?1:o.gait,sw=mv?Math.sin(ph)*gw:0,bob=mv?Math.abs(Math.cos(ph))*.045*k*gw:0,act=mv&&gw>.5?"":o.act;
  var A7=act==="green"?roll.act:-1;if(o.eric){drawEric(o);pfN();return;}if(o.dog)return drawDog(o);if(o.special==="moose")return drawMoose(o);
  var x=p[0],y0=p[1],ln=0,ja=1;
  // the juggler works in takes: a run of juggling, then catches the balls, shifts back onto the mark, settles, and goes again
  if(A7===4&&!reduce){var jc=t%24;ja=jc<15?1:jc<15.7?1-ease((jc-15)/.7):jc<22.6?0:ease((jc-22.6)/1.4);
    if(jc>16.2&&jc<21.6){var jq=(jc-16.2)/5.4;x+=Math.sin(jq*Math.PI*2)*.16*k*(1-jq);bob=Math.abs(Math.sin(jq*Math.PI*6))*.02*k*(1-jq);}}
  // each act has its own way of moving
  var yg=y0,seat=0,tilt=0,dc=t*2.3;
  if(A7>=0&&!reduce){
    if(A7===0){x+=Math.sin(t*1.5)*.06*k;bob=Math.abs(Math.sin(t*3))*.022*k;}                                  // singer sways with the song
    else if(A7===1){seat=.3*k;bob=Math.abs(Math.sin(t*9))*.014*k;}                                             // drummer sits, nodding on the beat
    else if(A7===2){x+=Math.sin(t*1.2)*.05*k;bob=Math.abs(Math.sin(t*4.2))*.018*k;}                            // guitarist rocks on the spot
    else if(A7===3){x+=Math.sin(dc)*.24*k;bob=Math.abs(Math.sin(dc*2))*.075*k;sw=Math.sin(dc*2)*.75;}          // dancer steps side to side
    else if(A7===5){var sk=t*.75,jp=Math.pow(Math.max(0,Math.sin(sk*2+.6)),10);x+=Math.sin(sk)*.55*k;y0-=jp*.34*k;tilt=jp*Math.cos(sk*2+.6)*1.1;bob=-Math.pow(Math.max(0,Math.sin(sk*2+.6-.5)),6)*(1-jp)*.1*k;}   // skater rolls back and forth and pops an ollie
  }
  var shY=y0-(kid?1.25:1.32)*k-bob+seat,hipY=y0-(fem?.52:.78)*k-bob+seat,hr=(kid?.24:.18)*k,hx=x+ln*1.4,hdY=shY-hr-.1*k,shW=(fem?.17:.23)*k,hipW=(fem?.31:.13)*k,lw=(fem?.09:.07)*k;
  var al=reveal*(o.alpha===undefined?1:o.alpha);if(al<=.01)return;g.globalAlpha=al;if(o.src&&al>.5)pplHit.push([x,y0,o.src,k]);
  var hadClip=clipOn;if(DS!==null&&!o.hero&&!clipOn){var ow3=o.src?(o.src.parent||o.src):null;var z09=null,hz9=1.8*(o.scale||1)*(o.kid?.7:1);if(ow3&&ow3.air&&ow3!==HERO)z09=ow3.jz||0;else if(pcOwn>=0&&PCS[pcOwn]&&!stands(PCS[pcOwn]))z09=mapPt(PCS[pcOwn],o.x,o.y,0)[2];   /* falling, or on floor that has gone: clipped exactly at the standing floor, like everything else (cracks-props.js) */
    if(z09!==null&&z09<-.02){var sv9=[pf,pfo];clipCorners(spanCorners(o.x,o.y,z09,z09+hz9,.32),o.x,o.y);pf=sv9[0];pfo=sv9[1];}}
  var slR=0;if(upP&&!(o.hero&&HERO.sp&&(HERO.mode==="leap"||HERO.mode==="hang"||HERO.mode==="fall"))&&o.dsS!=="loose"){slR=clamp(Math.atan2(upP[0]-p[0],p[1]-upP[1])*.8,-.24,.24);if(Math.abs(slR)<.035||o.hero)slR=0;else{g.save();g.translate(p[0],p[1]);g.rotate(slR);g.translate(-p[0],-p[1]);}}
  var fell=false,cl=null;
  if(DS!==null){var dS=o.dsS,own2=o.src?(o.src.parent||o.src):null,fdr=own2&&own2.fdr&&!o.kid?own2.fdr:(rnd((o.seed||0)*7.7+3)<.5?-1:1),ft=-1;
    if(!dS){ft=T-DS-1.6-rnd((o.seed||0)*3.1+1)*3.6;if(o.perf&&perfHit!==null)ft=Math.max(ft,T-perfHit);}else if(dS==="fallen")ft=T-o.fallT;
    var w9=clamp((T-DS-.8)/2.6,.12,1);if(dS==="brace"){seat=.14*k*w9+(own2&&own2.landT?Math.max(0,1-(T-own2.landT)/.45)*.28*k:0);shY+=seat;hipY+=seat;hdY+=seat;}   // crouched; lower still for a moment after landing a jump
    else if(dS==="jump"&&o.hero){var ju=HERO.lu||0,jl=(o.dir||1)*(.42*(1-ju*1.6));fell=true;g.save();g.translate(x,y0-.9*k);g.rotate(jl<0?jl*.5:jl);g.translate(-x,-(y0-.9*k));}   // leans into the take-off, then lies back in the air
    else if(dS==="jump"){seat=.1*k;shY+=seat;hipY+=seat;hdY+=seat;sw=.95*(o.dir||1);}                                             // mid-leap: knees up, legs split
    else if(dS==="ledge"||dS==="climb"||dS==="legs"){if(dS==="legs"){y0+=1.3*k;shY+=1.3*k;hipY+=1.3*k;hdY+=1.3*k;x+=Math.sin(T*2.6+(o.seed||0))*.05*k;}var hg=1.34*k*(dS==="climb"?1-ease(clamp((T-own2.ct)/.6,0,1)):1);if(o.hero)hg=2.12*k;else if(dS==="ledge"&&own2&&own2.puT&&T-own2.puT<.75)hg*=1-.32*Math.sin((T-own2.puT)/.75*Math.PI);y0+=hg;shY+=hg;hipY+=hg;hdY+=hg;cl=[x,y0-hg];sw=dS==="climb"?.6:dS==="ledge"&&own2&&own2.puT&&T-own2.puT<.75?Math.sin(T*17)*.8:Math.sin(T*4.5+(o.seed||0))*.3;if(o.hero){sw=HERO.act==="climb"?Math.sin((HERO.cp||0)*TAU)*.75:HERO.act==="slip"?Math.sin(T*15)*.7:HERO.act==="swing"?clamp((HERO.kv||0)*.6,-1,1):Math.sin(T*3.1)*.22;fell=true;g.save();g.translate(cl[0],cl[1]);g.rotate(HERO.ra);g.translate(-cl[0],-cl[1]);}}   // hanging from the edge by the hands
    else if(dS==="cling"){seat=.32*k;shY+=seat;hipY+=seat;hdY+=seat+.03*k;cl=P(o.hold[0],o.hold[1],o.hold[2]);var pcc=pcOwn>=0?PCS[pcOwn]:pcAt(o.x,o.y),hang=clamp((pcc.ay-pcc.ax)*1.3,-1.35,1.35);
      if(Math.abs(hang)>.02){fell=true;g.save();g.translate(cl[0],cl[1]);g.rotate(hang);g.translate(-cl[0],-cl[1]);}}
    else if(dS==="loose"){var lt=Math.max(0,T-o.looseT);fell=true;g.save();g.translate(x,y0);g.rotate(fdr*(own2&&own2.lay?Math.PI/2:0)+(own2&&own2.spin||1)*lt);g.translate(-x,-y0);sw=Math.sin(T*14+(o.seed||0));}   // their own body in the air, turning slowly, limbs going
    var cst=o.cst||0,rst=o.hero?3:(o.rst||0),riU=dS==="rise"&&own2?clamp((T-own2.riT)/own2.riD,0,1):0,running=(dS==="flee"||dS==="escape"||dS==="dodge")&&o.moving;
    if(dS==="crawl"){ft=9;fdr=o.dir||1;sw=[Math.sin(T*8+(o.seed||0))*.8,Math.sin(T*5+(o.seed||0))*.35,0,Math.sin(T*6+(o.seed||0))*.6,Math.sin(T*12+(o.seed||0))][cst];}
    if(dS==="rise"){ft=9;fdr=o.dir||1;sw=.5*(1-riU);seat=.46*k*(riU<.34?0:riU<.64?ease((riU-.34)/.3):1-ease((riU-.64)/.36));shY+=seat;hipY+=seat;hdY+=seat;}
    if(running){if(rst===3){fell=true;g.save();g.translate(x,y0);g.rotate((o.dir||1)*(o.hero&&HERO.spr?.2:.11));g.translate(-x,-y0);sw*=1.3;}                 // flat out, leaning into it
      else if(rst===2){seat=.12*k;shY+=seat;hipY+=seat;hdY+=seat+.04*k;}                                                                            // ducked low, hands over the head
      else if(rst===4){sw*=1.4;}}                                                                                 // staggering, all over the place
    var faT9=0;if(ft>0&&dS!=="loose"){var fu=ft/.8,fa=fdr*(Math.PI/2)*(fu<1?fu*fu:1+.07*Math.exp(-(fu-1)*5)*Math.cos((fu-1)*14));
      if(dS==="crawl")fa=cst===3?-fdr*(.55+Math.sin(T*6)*.05):fdr*[1.32,1.5,1.52,0,1.05][cst]+Math.sin(T*8)*.03;                                    // hands and knees; flat on the elbows; dragging; shuffling backwards sat down; a low scramble
      if(dS==="rise")fa=fdr*((riU<.34?1.52-.44*ease(riU/.34):riU<.64?1.08-.56*ease((riU-.34)/.3):.52*(1-ease((riU-.64)/.36)))+Math.sin(T*16)*.035*Math.sin(riU*Math.PI));   /* arms push the chest up off the floor; the knees come under; hands on the knees; up */
      if(dS==="fallen"&&own2&&own2.hitBy){var hq=own2.hitT!==undefined?clamp((T-own2.hitT)/.5,0,1):1;fa=fdr*(Math.PI/2)*Math.max(clamp((own2.hitBy.th-own2.hitA)/Math.max(.04,own2.hitM-own2.hitA),0,1),hq*hq);}   /* knocked down: they go all the way to the floor in half a second, like anything falling, whether or not what hit them comes all the way down (it used to leave them frozen leaning at whatever angle it stopped) */
      faT9=fa;}
    var sm9=o.src;if(sm9&&dS!=="loose"&&!o.hero){var fd9=clamp(T-(sm9._ft||T),0,.05);sm9._ft=T;if(sm9._fa===undefined||(dS==="fallen"&&own2&&own2.hitBy))sm9._fa=faT9;if(sm9._fa*faT9<0&&Math.abs(sm9._fa)>.8&&Math.abs(faT9)>.8)sm9._fa=faT9;   /* lying one way, now the other: they roll over on the ground; never swing up through standing */
    var df9=faT9-sm9._fa,mx9=6.5*fd9;sm9._fa+=Math.abs(df9)<mx9?df9:(df9>0?mx9:-mx9);faT9=sm9._fa;}
    var rx9=dS==="rise"&&own2===o.src&&own2.riS?(o.dir||1)*own2.riS*.75*1.55*k*ease(clamp((riU-.12)/.62,0,1)):0;   /* the feet are drawn in under the body as they get up */
    if((Math.abs(faT9)>.012||rx9)&&!fell){fell=true;g.save();g.translate(x+rx9,y0);g.rotate(faT9);g.translate(-x,-y0);}}
  if(!(o.hero&&HERO.sp&&(HERO.mode==="leap"||HERO.mode==="hang"||HERO.mode==="fall"))){fl(.1);g.beginPath();g.ellipse(x,yg,.3*k,.15*k,0,0,TAU);g.fill();}
  st(o.a||.8,red,red?1.6:1.15);
  if(seat){g.beginPath();g.moveTo(x-lw,hipY);g.lineTo(x-lw-.2*k,hipY+.05*k);g.lineTo(x-lw-.2*k,y0);g.moveTo(x+lw,hipY);g.lineTo(x+lw+.2*k,hipY+.05*k);g.lineTo(x+lw+.2*k,y0);g.stroke();}
  else{var sd2=running?(o.hero?.5:.36):.2,kl=running?.2:.08,f1=[x-lw+sw*sd2*k,y0-Math.max(0,sw)*kl*k],f2=[x+lw-sw*sd2*k,y0-Math.max(0,-sw)*kl*k];g.beginPath();
    if(DS!==null&&o.dsS&&o.dsS!=="calm"){var kd=o.dir||1,br=o.dsS==="brace"||o.dsS==="rise",fl9=o.dsS==="fallen"&&!running,sd9=rnd((o.seed||0)*5.1+1),b1=fl9?(.1+.16*sd9)*k:running?kd*(.05+.15*Math.max(0,sw))*k:br?-.09*k:o.dsS==="crawl"?kd*.12*k:o.dsS==="loose"||o.dsS==="jump"?kd*.1*k*(1+sw):.02*k,b2=fl9?-(.04+.2*(1-sd9))*k:running?kd*(.05+.15*Math.max(0,-sw))*k:br?.09*k:o.dsS==="crawl"?kd*.12*k:o.dsS==="loose"||o.dsS==="jump"?kd*.1*k*(1-sw):-.02*k;
      if(fl9){f1=[x-lw-(.1+.25*sd9)*k,y0-(.12+.2*sd9)*k];f2=[x+lw+(.3-.2*sd9)*k,y0-(.3*(1-sd9))*k];}   // one knee drawn up, the other leg fallen open
      if(o.hero&&o.dsS==="jump"){   /* off one foot. The free knee drives up and through while the take-off leg trails long behind him;
           in the air the trailing leg comes through to join it, and at the end both swing forward and up towards the rope */
        var ju2=HERO.lu||0,drv=Math.min(1,ju2*3.2),gat=clamp((ju2-.35)/.4,0,1),rch=clamp((ju2-.7)/.3,0,1);
        f1=[x+kd*(.34*drv+.12*rch)*k,y0-(.5*drv-.22*gat+.2*rch)*k];b1=kd*(.2*drv+.05)*k;                                           // the driving leg
        f2=[x-kd*(.5*(1-gat)-.3*gat*(1-rch)-.4*rch)*k*(drv>.2?1:drv*5),y0-(.06+.24*gat+.2*rch)*k];b2=kd*(.04+.18*gat)*k;}          // the leg he took off from
      g.moveTo(x-lw,hipY);g.lineTo((x-lw+f1[0])/2+b1,(hipY+f1[1])/2);g.lineTo(f1[0],f1[1]);g.moveTo(x+lw,hipY);g.lineTo((x+lw+f2[0])/2+b2,(hipY+f2[1])/2);g.lineTo(f2[0],f2[1]);}   // thigh, knee, shin
    else{g.moveTo(x-lw,hipY);g.lineTo(f1[0],f1[1]);g.moveTo(x+lw,hipY);g.lineTo(f2[0],f2[1]);}g.stroke();}
  // arms
  var lsx=x-shW,rsx=x+shW,ay=shY+.04*k,lh=[lsx-.06*k,shY+.52*k],rh=[rsx+.06*k,shY+.52*k];
  var tt=reduce?1:t;
  if(A7===0){rh=[rsx+.12*k,shY-.02*k];var sg2=Math.max(0,Math.sin(tt*.9));lh=[lsx-(.08+.2*sg2)*k,shY+(.5-.55*sg2)*k];}                                                             // singer: hand on the mic
  else if(A7===1){lh=[lsx-.02*k,shY+(.36+.1*Math.sin(tt*9))*k];rh=[rsx+.02*k,shY+(.36-.1*Math.sin(tt*9))*k];}   // drummer
  else if(A7===2){lh=[lsx-.3*k,shY+.14*k];rh=[rsx-.1*k,shY+(.44+.03*Math.sin(tt*10))*k];}         // guitarist
  else if(A7===3){var da2=.5+.5*Math.sin(dc),db2=.5-.5*Math.sin(dc);lh=[lsx-(.12+.2*da2)*k,shY+(.42-.85*da2)*k];rh=[rsx+(.12+.2*db2)*k,shY+(.42-.85*db2)*k];}   // dancer
  else if(A7===4){lh=[lsx-.14*k+(1-ja)*.08*k,shY+(.3+.05*Math.sin(tt*5)*ja+(1-ja)*.2)*k];rh=[rsx+.14*k-(1-ja)*.08*k,shY+(.3-.05*Math.sin(tt*5)*ja+(1-ja)*.2)*k];}   // juggler
  else if(A7===5){lh=[lsx-.28*k,shY+(.22-tilt*.12)*k];rh=[rsx+.28*k,shY+(.22+tilt*.12)*k];}
  else if(A7===6){var dg2=reduce?1:tt*.8;rh=[rsx+(.2+.08*Math.cos(dg2))*k,shY+(.3+.06*Math.sin(dg2))*k];}   // handler points the dog round                             // skater, arms out
  if(o.special==="balloon")rh=[rsx+.16*k,shY+.1*k];
  if(o.special==="box"){lh=[lsx-.2*k,shY+.3*k];rh=[rsx+.2*k,shY+.3*k];}
  if(DS!==null){
    if(o.dsS==="ledge"||o.dsS==="climb"||o.dsS==="legs"){lh=[x-.13*k,cl[1]];rh=[x+.13*k,cl[1]];if(o.dsS==="legs"){lh=[x-.07*k,cl[1]];rh=[x+.07*k,cl[1]+.12*k];}
      else if(o.dsS==="ledge"&&!o.hero&&o.src&&o.src.ld-(T-o.src.lt)<.9&&!o.src.pull)rh=[rsx+.12*k,shY+(.45+.08*Math.sin(T*9))*k];   // down to one hand
      if(o.hero&&HERO.mode==="hang"){var hA=HERO.act,hc=Math.sin((HERO.cp||0)*TAU)*.17*k;lh=[x-.04*k,cl[1]+.05*k];rh=[x+.04*k,cl[1]-.05*k];
        if(hA==="climb"){lh=[x-.04*k,cl[1]+hc];rh=[x+.04*k,cl[1]-hc];}                                                             // hand over hand
        else if(hA==="slip"){lh=[x-.04*k,cl[1]-.07*k];rh=[x+.04*k,cl[1]+.08*k];}
        else if(hA==="wave"){var wv=Math.sin(T*21),wv2=Math.sin(T*3.3);rh=[rsx+(.34+.3*wv+.06*wv2)*k,ay-(.58+.1*Math.abs(wv)+.08*wv2)*k];}                                     // one hand off the rope, waving
        else if(hA==="point"&&HERO.pt){var pdx=HERO.pt[0]-lsx,pdy=HERO.pt[1]-ay,pdl=Math.hypot(pdx,pdy)||1,jq=(T*1.9)%1,jb=.42+.58*(jq<.22?ease(jq/.22):jq<.55?1:jq<.8?1-ease((jq-.55)/.25):0);lh=[lsx+pdx/pdl*.7*k*jb-pdy/pdl*.1*k*(1-jb),ay+pdy/pdl*.7*k*jb+pdx/pdl*.1*k*(1-jb)+.12*k*(1-jb)];}   /* out, hold, back to the chest, out again */var hp=PETS.filter(function(q){return q.st==="held"&&q.scr;})[0];if(hp){var kd=s*.62*(hp.sc||1)*.92,hcU=Math.max(0,Math.sin((HERO.cp||0)*TAU));rh=[hp.scr[0]-.1*kd,hp.scr[1]-.62*kd];lh=[x-.03*k,cl[1]-(hA==="climb"?hcU*.2*k:hA==="slip"?-.07*k:0)];}   /* the dog under one arm: that hand round its middle, the other alone on the rope, reaching up and pulling */}}   // jabbing a finger at the refresh button
    else if(o.dsS==="jump"&&o.hero){var ju3=HERO.lu||0,jd3=o.dir||1,rc3=clamp((ju3-.45)/.5,0,1);lh=[lsx+jd3*(.34-.5*Math.min(1,ju3*2.5)+.42*rc3)*k,shY+(.1-.2*Math.min(1,ju3*2.5)-.62*rc3)*k];rh=[rsx+jd3*(-.3+.62*Math.min(1,ju3*2.5)+.02*rc3)*k,shY-(.3*Math.min(1,ju3*2.5)+.5*rc3)*k];}   // one arm punches forward with the knee, then both reach
    else if(o.dsS==="jump"){lh=[lsx-.2*k,shY-.34*k];rh=[rsx+.22*k,shY-.3*k];}   // arms thrown forward and up
    else if(cl){var reach=function(sx){var vx=cl[0]-sx,vy=cl[1]-ay,vl=Math.hypot(vx,vy)||1,m=Math.min(vl,.66*k);return [sx+vx/vl*m,ay+vy/vl*m];};lh=reach(lsx);rh=reach(rsx);}   // both hands on whatever they reached
    else if(o.dsS==="crawl"){var cs2=o.cst||0,cf=o.dir||1,cq=Math.sin(T*8+(o.seed||0));
      if(cs2===1){lh=[lsx+cf*.1*k,shY-(.3+.16*Math.sin(T*5+(o.seed||0)))*k];rh=[rsx+cf*.1*k,shY-(.3-.16*Math.sin(T*5+(o.seed||0)))*k];}              // elbows out ahead, one then the other
      else if(cs2===2){var hv=Math.pow(Math.max(0,Math.sin(T*3.4+(o.seed||0))),2);lh=[lsx+cf*.12*k,shY-(.5-.3*hv)*k];rh=[rsx+.05*k,shY+.45*k];}       // one arm reaching, hauling the rest along
      else if(cs2===3){lh=[lsx-cf*.34*k,shY+.36*k];rh=[rsx-cf*.3*k,shY+(.36+.05*cq)*k];}                                                              // hands planted behind
      else{lh=[lsx+cf*(.34+.1*cq)*k,shY+.12*k];rh=[rsx+cf*(.34-.1*cq)*k,shY+.12*k];}}                                                                 // hands on the floor, alternating
    else if(o.dsS==="rise"){var ru2=o.src&&o.src.riT?clamp((T-o.src.riT)/o.src.riD,0,1):1,cf2=o.dir||1,th2=Math.abs(faT9||0),
        gl2=function(sx){var d=(y0-shY)*Math.sin(th2)+cf2*(sx-x)*Math.cos(th2)+.1*k,hx=x+cf2*d*Math.cos(th2),hy=y0-d*Math.sin(th2),L=Math.hypot(hx-sx,hy-shY),m=.8*k;if(L>m){hx=sx+(hx-sx)*m/L;hy=shY+(hy-shY)*m/L;}return [hx,hy];},
        kn2=function(sg){return [x+sg*(lw+.18*k),hipY+.07*k];},e2=[lsx-.3*k,shY+.32*k],e3=[rsx+.3*k,shY+.32*k+Math.sin(T*17)*.05*k],m2,A2,B2;
      if(ru2<.6){lh=gl2(lsx);rh=gl2(rsx);}else if(ru2<.82){m2=ease((ru2-.6)/.22);A2=gl2(lsx);B2=kn2(-1);lh=[A2[0]+(B2[0]-A2[0])*m2,A2[1]+(B2[1]-A2[1])*m2];A2=gl2(rsx);B2=kn2(1);rh=[A2[0]+(B2[0]-A2[0])*m2,A2[1]+(B2[1]-A2[1])*m2];}
      else{m2=ease((ru2-.82)/.18);A2=kn2(-1);lh=[A2[0]+(e2[0]-A2[0])*m2,A2[1]+(e2[1]-A2[1])*m2];A2=kn2(1);rh=[A2[0]+(e3[0]-A2[0])*m2,A2[1]+(e3[1]-A2[1])*m2];}}   /* hands planted on the floor under the shoulders, then on the knees, then out for balance */
    else if((o.dsS==="flee"||o.dsS==="escape"||o.dsS==="dodge")&&o.moving&&!o.hero&&(o.rst===1||o.rst===2||o.rst===4)){var rq=Math.sin(T*13+(o.seed||0));
      if(o.rst===1){lh=[lsx-(.2+.08*rq)*k,shY-(.42+.1*rq)*k];rh=[rsx+(.2-.08*rq)*k,shY-(.42-.1*rq)*k];}                                             // arms in the air
      else if(o.rst===2){lh=[x-.07*k,hdY-hr*.9];rh=[x+.07*k,hdY-hr*.9];}                                                                             // hands clasped over the head
      else{lh=[lsx-.36*k,shY+(.1+.2*rq)*k];rh=[rsx+.36*k,shY+(.1-.2*rq)*k];}}                                                                         // arms wide, fighting for balance
    else if(o.dsS==="brace"&&o.src&&o.src.reach>T){var rj=Math.abs(Math.sin(T*4.2+(o.seed||0)));lh=[lsx-.07*k,shY-(.5+.12*rj)*k];rh=[rsx+.07*k,shY-(.55+.1*rj)*k];}   // arms up, straining for a rope they cannot reach
    else if(o.dsS==="brace"&&o.src&&o.src.pound>T){var pb9=Math.sin(T*13+(o.seed||0));lh=[lsx+(o.dir||1)*.2*k,shY-(.25+.22*Math.max(0,pb9))*k];rh=[rsx+(o.dir||1)*.2*k,shY-(.25+.22*Math.max(0,-pb9))*k];}   // hammering on a door that will not open
    else if(o.dsS==="brace"){lh=[lsx-(.06+.24*w9)*k,shY+(.52-.22*w9)*k+Math.sin(T*19)*.04*k*w9];rh=[rsx+(.06+.24*w9)*k,shY+(.52-.22*w9)*k-Math.sin(T*19)*.04*k*w9];}                                                        // arms out, trying to stay up
    else if(o.dsS==="loose"){lh=[lsx-.28*k,shY-.3*k*Math.sin(T*13)];rh=[rsx+.28*k,shY+.3*k*Math.sin(T*13)];}}
  if(DS!==null&&o.hero&&(HERO.mode==="run"||HERO.mode==="leap")){var hpq=PETS.filter(function(q){return q.st==="held"&&q.scr;})[0];if(hpq){var kq=s*.62*(hpq.sc||1)*.92;rh=[hpq.scr[0]-.1*kq,hpq.scr[1]-.62*kq];}}   /* the dog (or cat) under his arm: that hand round its middle, from the moment he scoops it up to the rope */                                                                // flailing
  g.beginPath();if(DS!==null&&o.dsS&&o.dsS!=="calm"){var e1=Math.hypot(lh[0]-lsx,lh[1]-ay),e2=Math.hypot(rh[0]-rsx,rh[1]-ay),eb1=Math.max(0,.62*k-e1)*.5+.035*k,eb2=Math.max(0,.62*k-e2)*.5+.035*k;   // the nearer the hand, the more the elbow sticks out
    g.moveTo(lsx,ay);g.lineTo((lsx+lh[0])/2-(lh[1]-ay)/(e1||1)*eb1,(ay+lh[1])/2+(lh[0]-lsx)/(e1||1)*eb1);g.lineTo(lh[0],lh[1]);g.moveTo(rsx,ay);g.lineTo((rsx+rh[0])/2+(rh[1]-ay)/(e2||1)*eb2,(ay+rh[1])/2-(rh[0]-rsx)/(e2||1)*eb2);g.lineTo(rh[0],rh[1]);}
  else{g.moveTo(lsx,ay);g.lineTo(lh[0],lh[1]);g.moveTo(rsx,ay);g.lineTo(rh[0],rh[1]);}g.stroke();
  g.fillStyle=INK;path([[lsx,shY],[rsx,shY],[x+hipW,hipY],[x-hipW,hipY]],true);g.fill();g.stroke();
  g.beginPath();g.arc(hx,hdY,hr,0,TAU);g.fillStyle=INK;g.fill();g.stroke();
  if(o.hero&&!HERO.cap&&HERO.mode!=="fall"&&HERO.mode!=="gone"){var cd=o.dir||1,fc=HERO.mode==="hang"?HERO.face||0:0;fl(.92);g.beginPath();g.ellipse(hx+cd*hr*1.05*(1-fc),hdY-hr*(.12-.1*fc),hr*(.72+.34*fc),hr*(.28+.06*fc),0,0,TAU);g.fill();g.beginPath();g.ellipse(hx,hdY-hr*.2,hr*1.1,hr*1.02,0,Math.PI,TAU);g.closePath();g.fill();g.fillStyle=INK;}   // the cap
  // caught in the edge light: the nearer it passes, the more of them picks up its colour
  if(cLight&&!red){var du=(x-cLight[0])/(CX*s),dv=(y0-cLight[1])/(SY*s),li=cLight[2]*sm(3.6,.7,Math.hypot((du+dv)/2,(dv-du)/2));
    if(li>.02){fl(li*.16,true);path([[lsx,shY],[rsx,shY],[x+hipW,hipY],[x-hipW,hipY]],true);g.fill();g.beginPath();g.arc(hx,hdY,hr,0,TAU);g.fill();
      glow(li*.7,true);st(li,true,1.3);g.beginPath();g.moveTo(x-lw,hipY);g.lineTo(x-lw+sw*.2*k,y0-Math.max(0,sw)*.08*k);g.moveTo(x+lw,hipY);g.lineTo(x+lw-sw*.2*k,y0-Math.max(0,-sw)*.08*k);
      g.moveTo(lsx,ay);g.lineTo(lh[0],lh[1]);g.moveTo(rsx,ay);g.lineTo(rh[0],rh[1]);g.stroke();path([[lsx,shY],[rsx,shY],[x+hipW,hipY],[x-hipW,hipY]],true);g.stroke();g.beginPath();g.arc(hx,hdY,hr,0,TAU);g.stroke();glow(0);
      fl(li*.22,true);g.beginPath();g.ellipse(x,y0,.34*k,.17*k,0,0,TAU);g.fill();st(o.a||.8,red,red?1.6:1.15);}}
  var i2;
  if(A7===1){st(.9,red,1.1);g.beginPath();g.moveTo(lh[0],lh[1]);g.lineTo(lh[0]-.1*k,lh[1]+.26*k);g.moveTo(rh[0],rh[1]);g.lineTo(rh[0]+.1*k,rh[1]+.26*k);g.stroke();}
  if(A7===2){var gy2=hipY-.04*k;st(.9,red,2);g.beginPath();g.moveTo(x-.02*k,gy2);g.lineTo(x-.5*k,shY+.02*k);g.stroke();st(.9,red,1.1);g.beginPath();g.moveTo(x-.5*k,shY+.02*k);g.lineTo(x-.58*k,shY-.06*k);g.lineTo(x-.52*k,shY-.1*k);g.stroke();
    g.fillStyle=INK;g.beginPath();g.ellipse(x+.16*k,gy2+.06*k,.2*k,.15*k,-.5,0,TAU);g.fill();g.stroke();g.beginPath();g.ellipse(x+.02*k,gy2-.03*k,.14*k,.11*k,-.5,0,TAU);g.fill();g.stroke();g.beginPath();g.arc(x+.08*k,gy2+.01*k,.04*k,0,TAU);g.stroke();
    st(.5,red,1);g.beginPath();g.moveTo(lsx,shY+.02*k);g.lineTo(x+.2*k,gy2-.06*k);g.stroke();lh=[x-.34*k+Math.sin(tt*.7)*.06*k,shY+.2*k];}
  if(A7===4){for(i2=0;i2<3;i2++){var jf=tt*2.6+i2*TAU/3,hb=i2===0?lh:rh,bx0=x+.3*k*Math.sin(jf),by0=shY-.15*k-.6*k*Math.abs(Math.cos(jf));fl(.9,i2===0);g.beginPath();g.arc(bx0*ja+(hb[0]+(i2===2?.09*k:0))*(1-ja),by0*ja+(hb[1]+.03*k)*(1-ja),.055*k,0,TAU);g.fill();}}
  if(A7===5){g.save();g.translate(x,y0);g.rotate(-tilt*.5);st(.9,red,1.6);g.beginPath();g.moveTo(-.4*k,-.07*k);g.lineTo(-.32*k,0);g.lineTo(.32*k,0);g.lineTo(.4*k,-.07*k);g.stroke();st(.8,red,1);g.beginPath();g.arc(-.2*k,.05*k,.04*k,0,TAU);g.moveTo(.24*k,.05*k);g.arc(.2*k,.05*k,.04*k,0,TAU);g.stroke();g.restore();}
  if(o.src)o.src.hd=[hx,hdY,k,T];   /* where their head is on screen, for the bubble after a balloon pop (popSays) */
  if(o.special==="balloon"&&DS!==null&&o.src){if(o.src.bRel===undefined)o.src.bRel=T+R(.6,2.6);if(T>o.src.bRel||o.dsS==="fallen"||o.dsS==="loose"){freeB.push({x:rh[0]+.12*k,y:hdY-1.0*k,r:k,vy:0,sd:R(0,9),t:T});o.src.special=null;o.special=null;}}
  if(o.special==="balloon"){var bxx=rh[0]+.12*k+Math.sin(tt*1.3)*.05*k,byy=hdY-1.0*k;st(.6);g.beginPath();g.moveTo(rh[0],rh[1]);g.quadraticCurveTo(rh[0]+.02*k,byy+.5*k,bxx,byy+.22*k);g.stroke();
    st(.95,true,1.4);if(DS!==null)g.strokeStyle="rgba("+RED+",.95)";g.fillStyle=balFill();g.beginPath();g.ellipse(bxx,byy,.2*k,.24*k,0,0,TAU);g.fill();g.stroke();if(o.src&&al>.5&&DS===null)balloons.push([bxx,byy,.24*k,o.src,x,y0,o.y>16&&o.x<3.2]);}
  if(o.special==="box"){g.fillStyle=INK;st(.9,false,1.3);g.beginPath();g.rect(x-.46*k,shY-.12*k,.92*k,.8*k);g.fill();g.stroke();st(.5);g.beginPath();g.moveTo(x-.46*k,shY+.08*k);g.lineTo(x+.46*k,shY+.08*k);g.moveTo(x,shY-.12*k);g.lineTo(x,shY+.08*k);g.stroke();}
  // what's on their mind
  var iy=hdY-hr-.34*s,is=.13*s;
  if(o.speaking){fl(.95,red);for(var i=0;i<3;i++){g.beginPath();g.arc(hx+(i-1)*is*1.1,iy-Math.max(0,Math.sin(t*9-i*.9))*is*.5,is*.3,0,TAU);g.fill();}}
  else if(o.think&&!reduce&&DS===null){var u=(T-o.think.t)/1.8;if(u<1){g.globalAlpha=al*Math.sin(u*Math.PI);iy-=u*.25*s;icon(o.think.k,hx,iy,is);g.globalAlpha=al;}}
  if(fell)g.restore();if(slR)g.restore();if(!hadClip)unclip();
}
