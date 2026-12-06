"use strict";
/* shape spin by the visitor, balloon pops */
function userSpin(){if(spin.n%5===0){spin.vt=T;dingAt=-1;ding("spinv");}}   /* the victory spin: the turn that takes it from the fifth keyframe marker back round to the first, however slowly (Eric, 3 Dec 2026; it used to be any five quick turns) */
function popAt(x,y){for(var i=balloons.length-1;i>=0;i--){var b=balloons[i];if(Math.hypot(x-b[0],y-b[1])<Math.max(13,b[2]*1.25)){b[3].special=null;b[3].stun=T+3.4;popSay(b[3]);if(b[3].parent)b[3].parent.stun=T+3.4;   // they stop dead: what was that for?
  var sh=[],n=5,j,th=Math.atan2(y-b[1],x-b[0]);for(j=0;j<n;j++){var an=th+Math.PI+R(-1.5,1.5);sh.push({a:an,v:R(420,900)*(b[2]/12),l:R(.22,.5)*b[2],rot:R(0,TAU),sp:R(-30,30),c:R(-.9,.9),ph:R(0,TAU),dl:R(-.4,.4)});}
  pops.push({x:b[0],y:b[1],r:b[2],t:T,th:th,sh:sh,sd:R(0,9),fx:b[4],fy:b[5],esc:b[6],rm:{dl:R(-.15,.15)}});balloons.splice(i,1);popSound();return true;}}return false;}
/* where a falling piece meets the ground: the floor around the carrier's feet, or, on the escalator, the slope of the steps.
   Once down it lies still and fades; on the escalator it is carried up with the steps for a moment first. */
function popLand(q,h,x,y,age){
  if(h.tl===undefined){var m=(q.fx+h.dl*CX*s-x)/(CX*s),gy=q.fy+h.dl*SY*s+m*(SY+(q.esc?.667:0))*s;
    if(age>.1&&y>=gy){h.tl=age;h.lx=x;h.ly=gy;}else return [x,y,1,false];}
  var td=age-h.tl,mv=q.esc&&!reduce?.6*td:0;return [h.lx+CX*s*mv,h.ly-(SY+.667)*s*mv,Math.max(0,1-td/.45),true];}
function drawPops(){
  for(var i=pops.length-1;i>=0;i--){var q=pops[i],age=T-q.t,j,rx=q.r*.83,ry=q.r,sc=q.r/12,kx=q.x,ky=q.y+ry,ph,live=age<.2,L;if(age>6){pops.splice(i,1);continue;}
    if(age<.075){
      // the skin tears open from where it was pricked; the rip races round both ways while the rubber snaps back towards the knot
      var u=age/.075,gp=u*Math.PI*.93,pl=u*u*.72,pt=[];
      for(j=0;j<=26;j++){ph=q.th+gp+(TAU-2*gp)*j/26;var ex=q.x+Math.cos(ph)*rx,ey=q.y+Math.sin(ph)*ry,wr=Math.sin(ph*11+q.sd)*u*2.4*sc;pt.push([ex+(kx-ex)*pl+Math.cos(ph)*wr,ey+(ky-ey)*pl+Math.sin(ph)*wr]);}
      g.globalAlpha=1;fl(.35*(1-u),true);path(pt,false);g.fill();st(.95,true,1.5);path(pt,false);g.stroke();
      // the air let go: a faint ring, gone at once
      g.globalAlpha=(1-u)*.5;st(.8,false,1);g.beginPath();g.ellipse(q.x,q.y,rx*(1+u*1.1),ry*(1+u*1.1),0,0,TAU);g.stroke();
    }else{
      // what is left: a limp scrap on its string, dropping and fluttering until it lands
      var t2=age-.075,fall=150*sc*(t2-(1-Math.exp(-t2*5))/5)*2.2,sw=Math.sin(t2*8+q.sd)*3.2*sc*Math.min(1,t2*3),cr=q.r*.36;
      L=popLand(q,q.rm,kx+sw,ky+fall,age);var x0=L[0],y0=L[1],fl2=L[3]?.3:1;
      if(L[2]>0){live=true;g.globalAlpha=L[2];st(.95,true,1.4);g.beginPath();g.moveTo(x0-cr,y0-cr*.6*fl2);
        for(j=1;j<=6;j++)g.lineTo(x0-cr+j*cr/3,y0+(j%2?.55:-.5)*cr*fl2*(1+(L[3]?0:.35*Math.sin(t2*13+j+q.sd))));g.stroke();
        st(.6);g.beginPath();g.moveTo(x0,y0);if(L[3])for(j=1;j<=8;j++)g.lineTo(x0+j*q.r*.2,y0+Math.sin(j*1.7+q.sd)*1.5*sc);else for(j=1;j<=8;j++)g.lineTo(x0+Math.sin(t2*7+j*.9+q.sd)*2.2*sc*j/4,y0-j*q.r*.22);g.stroke();}
    }
    // a few small pieces torn clean off: fast at first, then the air stops them and they flutter down
    for(j=0;j<q.sh.length;j++){var h=q.sh[j],d=h.v*(1-Math.exp(-age*11))/11,fa=Math.max(0,age-.08),x=q.x+Math.cos(h.a)*(rx*.7+d)+Math.sin(age*9+h.ph)*2.5*sc*Math.min(1,age*2),y=q.y+Math.sin(h.a)*(ry*.7+d)+95*sc*fa*fa*2.4+50*sc*fa,ro,l=h.l;
      L=popLand(q,h,x,y,age);if(L[2]<=0)continue;live=true;
      if(L[3]){if(h.lr===undefined)h.lr=h.rot+h.sp*(1-Math.exp(-h.tl*4))/4;ro=h.lr;}else ro=h.rot+h.sp*(1-Math.exp(-age*4))/4+Math.sin(age*10+h.ph)*.5;
      var cx2=Math.cos(ro),sy2=Math.sin(ro)*(L[3]?.35:1);
      g.globalAlpha=L[2];st(.95,true,1.4);g.beginPath();g.moveTo(L[0]-cx2*l,L[1]-sy2*l);g.quadraticCurveTo(L[0]-sy2*l*h.c,L[1]+cx2*l*h.c*(L[3]?.35:1),L[0]+cx2*l,L[1]+sy2*l);g.stroke();}
    if(!live){pops.splice(i,1);}
  }g.globalAlpha=1;}
/* the owner of a popped balloon says something in a little speech bubble beside their head ("why?", "ok", "mean" or "..."; Eric, 6 Dec 2026).
   It stays still beside them for as long as they stand still and fades as soon as they walk on. person() leaves their head on screen in o.hd. */
var PSAY=[],PSW=["why?","ok.","mean.","..."];
function popSay(o){var q=null,i;for(i=0;i<PSAY.length;i++)if(PSAY[i].o===o)q=PSAY[i];
  if(!q){var el=document.createElement("div");el.className="say sm";document.body.appendChild(el);q={o:o,el:el};PSAY.push(q);}
  q.el.textContent=PSW[(RND()*PSW.length)|0];q.x=o.x;q.y=o.y;q.t=T;q.end=0;q.el.classList.add("on");}
function popSays(){var cb=null,i;for(i=PSAY.length-1;i>=0;i--){var q=PSAY[i],o=q.o,el=q.el;
  if(q.end){if(T-q.end>.4){el.remove();PSAY.splice(i,1);}continue;}
  if(o.stun>T){q.x=o.x;q.y=o.y;}   /* still sliding to a stop: that is not walking on */
  var seen=o.hd&&T-o.hd[3]<.15;
  if(DS!==null||!seen||o.state==="gone"||Math.hypot(o.x-q.x,o.y-q.y)>.06||T-q.t>40){q.end=T;el.classList.remove("on");continue;}
  if(!cb)cb=cv.getBoundingClientRect();var w=el.offsetWidth,h=el.offsetHeight,x=o.hd[0]+o.hd[2]*.34,y=o.hd[1]-o.hd[2]*.2-h;if(x+w>W-8)x=o.hd[0]-o.hd[2]*.34-w;
  el.style.transform="translate("+(cb.left+x).toFixed(1)+"px,"+(cb.top+y).toFixed(1)+"px)";}}
