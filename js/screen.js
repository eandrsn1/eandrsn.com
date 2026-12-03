"use strict";
/* shot(): the scenes on the big screen */
function shot(m,d,U,red){
  var i,pts,a,A=1.86,q,u,v;
  function C(cu,cv,r,n){var o=[];n=n||16;for(var k=0;k<n;k++)o.push(U(cu+r*Math.cos(k/n*TAU),cv+r*A*Math.sin(k/n*TAU)));return o;}
  function R2(cu,cv,r,ang){var o=[];for(var k=0;k<4;k++)o.push(U(cu+r*Math.cos(ang+k*TAU/4),cv+r*A*Math.sin(ang+k*TAU/4)));return o;}
  st(.9,red,1.3);
  if(m===0){ // ping pong time: a proper rally, with wind-up, swing and follow-through
    var qq=d*1.2+.35,n=Math.floor(qq),f=qq-n,dir=n%2?-1:1,h0=.44+.14*rnd(n+2),h1=.44+.14*rnd(n+3),L=.07,TB=.26;
    line(U(.16,TB),U(.84,TB));line(U(.5,TB),U(.5,TB+.09));line(U(.24,TB),U(.24,.14));line(U(.76,TB),U(.76,.14));
    // ball: over the net, one bounce on the far half, up into the other bat
    var x=f/.68,bv=f<.68?h0+(TB-h0)*x+.5*x*(1-x):TB+(h1-TB)*(1-Math.pow(1-(f-.68)/.32,2)),bu=.5+dir*(-.36+.72*f);
    for(var sd=0;sd<2;sd++){var hit=(n%2)===sd,sgn=sd?-1:1,vp,ang;
      if(hit){vp=h0+(.45-h0)*sm(.1,.9,f);ang=.5+.5*sm(0,.12,f)-sm(.15,.6,f);}
      else{vp=.45+(h1-.45)*sm(.2,.85,f);ang=-.7*sm(.45,.9,f)+1.2*sm(.9,1,f);}
      var pu=sd?.9:.1,pv=vp-L*A*.9,hu=pu+sgn*L*Math.sin(ang),hv=pv+L*A*Math.cos(ang);
      st(.9,red,2.2);line(U(pu,pv),U(pu+sgn*L*.45*Math.sin(ang),pv+L*A*.45*Math.cos(ang)));
      st(.9,red,1.3);fl(.28,red);path(C(hu,hv,.034),true);g.fill();g.stroke();
      if(hit&&f<.3){for(i=1;i<=3;i++){st(.5*(1-f/.3),red);var a0=ang-.25*i;line(U(pu+sgn*(L+.045)*Math.sin(a0),pv+(L+.045)*A*Math.cos(a0)),U(pu+sgn*(L+.045)*Math.sin(a0-.18),pv+(L+.045)*A*Math.cos(a0-.18)));}}
      if(hit&&f<.1){st(1-f/.1,red,1.4);for(i=0;i<6;i++){a=i/6*TAU;line(U(hu+sgn*.045+.018*Math.cos(a),hv+.018*A*Math.sin(a)),U(hu+sgn*.045+.036*Math.cos(a),hv+.036*A*Math.sin(a)));}}
    }
    if(f>.68&&f<.8){st(.6*(1-(f-.68)/.12),red);g.beginPath();a=U(.5+dir*(-.36+.72*.68),TB);g.ellipse(a[0],a[1],.2*s*(f-.6),.06*s*(f-.6),.52,0,TAU);g.stroke();}
    fl(.95,red);path(C(bu,bv,.014,10),true);g.fill();
  }else if(m===2){ // skateboard kjell: kickflip
    q=(d*.7)%1;u=.18+.64*q;var j=q>.35&&q<.75?Math.sin((q-.35)/.4*Math.PI):0,ang=j>0?(q-.35)/.4*TAU:0;v=.3+j*.36;
    line(U(.08,.24),U(.92,.24));a=[U(u-.09*Math.cos(ang),v-.09*A*Math.sin(ang)),U(u+.09*Math.cos(ang),v+.09*A*Math.sin(ang))];st(.95,red,2);line(a[0],a[1]);st(.9,red,1.3);
    path(C(u-.055*Math.cos(ang)+.02*Math.sin(ang),v-.055*A*Math.sin(ang)-.02*A*Math.cos(ang),.012,8),true);g.stroke();path(C(u+.055*Math.cos(ang)+.02*Math.sin(ang),v+.055*A*Math.sin(ang)-.02*A*Math.cos(ang),.012,8),true);g.stroke();
    for(i=1;i<4;i++){st(.25,red);line(U(u-.12-i*.03,.3+i*.03),U(u-.2-i*.03,.3+i*.03));}
  }else if(m===5){ // swedish candy: it rains sweets
    for(i=0;i<6;i++){q=(d*.33+rnd(i+3))%1;u=.12+i*.15;v=.95-q*.8;a=Math.sin(d*3+i)*.5;var cs=Math.cos(a),sn=Math.sin(a);
      fl(.3,red);path(C(u,v,.028,10),true);g.fill();g.stroke();
      [-1,1].forEach(function(sd){path([U(u+sd*.028*cs,v+sd*.028*A*sn),U(u+sd*(.06*cs)-.018*sn,v+sd*.06*A*sn+.018*A*cs),U(u+sd*(.06*cs)+.018*sn,v+sd*.06*A*sn-.018*A*cs)],true);g.stroke();});}
    
  }else if(m===7){ // a cycle: a ring of days, a temperature curve, a thermometer
    var day=Math.floor(d*3.2)%18;
    for(i=0;i<18;i++){a=TAU*.25-i/18*TAU;var fert=i>=6&&i<=10,on=i===day;st(on?1:.55,red,1.2);fl(on?.95:fert?.4:0,red);
      path(C(.4+.2*Math.cos(a),.5+.2*A*Math.sin(a),on?.022:fert?.017:.012,10),true);if(on||fert)g.fill();g.stroke();}
    pts=[];var nn=2+Math.floor(((d*3.2)%18)/18*9);for(i=0;i<Math.min(nn,10);i++)pts.push(U(.3+i*.022,.46+(i>5?.07:0)+.02*Math.sin(i*2.1)));st(.9,red,1.4);path(pts,false);g.stroke();
    var lv=.34+.3*(.5+.5*Math.sin(d*1.4));st(.8,red,1.2);path([U(.78,.3),U(.78,.78),U(.82,.78),U(.82,.3)],false);g.stroke();fl(.6,red);path(C(.8,.26,.035,12),true);g.fill();g.stroke();
    path([U(.787,.28),U(.787,lv),U(.813,lv),U(.813,.28)],true);g.fill();for(i=0;i<5;i++)line(U(.84,.36+i*.09),U(.86,.36+i*.09));
  }else if(m===8){ // a news bulletin: presenter, headline, lower third, ticker
    var nod=.008*Math.sin(d*5);fl(.25,red);path(C(.24,.6+nod,.062,14),true);g.fill();g.stroke();
    path([U(.1,.3),U(.14,.46),U(.34,.46),U(.38,.3)],false);g.fill();g.stroke();
    for(i=0;i<3;i++){var e=outCubic(clamp(d*1.1-i*.18,0,1)),w=[.42,.34,.24][i]*e;fl(i?.3:.75,red);path([U(.48,.74-i*.1),U(.48+w,.74-i*.1),U(.48+w,.68-i*.1),U(.48,.68-i*.1)],true);g.fill();}
    var lt=outCubic(clamp(d*1.3-.3,0,1));fl(.85,red);path([U(.08,.3),U(.08+.84*lt,.3),U(.08+.84*lt,.2),U(.08,.2)],true);g.fill();
    st(.5,red);line(U(.08,.16),U(.92,.16));line(U(.08,.08),U(.92,.08));
    for(i=0;i<7;i++){u=.92-((d*.16+i*.15)%1.05);var w2=.05+.06*rnd(i+1);if(u<.08||u+w2>.92)continue;fl(.5,red);path([U(u,.145),U(u+w2,.145),U(u+w2,.095),U(u,.095)],true);g.fill();}
    if(Math.sin(d*7)>0){fl(1,true);path(C(.9,.84,.016,10),true);g.fill();}
  }else{ // canvas loops: eight seconds, forever
    for(i=0;i<6;i++){st(.25+.12*i,red,1.2);path(R2(.5,.5,.03+i*.035,d*.9*(i%2?1:-1)+i*.35),true);g.stroke();}
  }
}

