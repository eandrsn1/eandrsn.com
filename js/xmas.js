"use strict";
/* Christmas (Eric, 19 Dec 2026). Typing one of the names in XMN (core.js) on a desktop keyboard starts it, once a session, and it lasts for the rest
   of the session (kept through a refresh: localStorage "ea-xmas", tied to the session's start):
   - the session's song fades out and his Christmas song plays (xmas.mp3, "Christmas Bells" by Mike Franklyn, levelled to -16.5 LUFS like the others);
     it is the session's song from then on, so the speaker, films and disco treat it like any other;
   - the accent colour eases to red over 1.6 s (unless it is red already);
   - a big Christmas tree (about 7 m with its star, XS scales it) grows out of the floor at the front left from a stump (see xmTiers), turning as it
     grows, and comes to rest at 11.4 s; garland lights wind up it from 7.6 s, baubles pop onto the settled branch tips from 8.4 s and swing to rest,
     presents drop in and squash from 10.4 s, the star spins on at 12 s;
   - at 13 s, where the song gets going, the star starts to shine and "Merry Christmas <Name>!" rises over the whole site (Alex Brush, loaded only then; chosen
     19 Dec 2026 from twelve scripts for a clear capital: Great Vibes made the A of Aileen read as a C), written on stroke by stroke, lands on the beat at about 14.75 s, stays a full 10 s and fades. After a refresh the tree, star, red and song are there at once; the words are not.
   The tree is drawn with the people (sorted by depth), blocked in the walk grid, and visitors come to look at it. In the collapse it rides its piece
   of floor; it is not a solid body there. */
var XT={x:7.0,y:14.2},XS=1.45,XGOLD="255,190,60",XRED="255,38,38",XROT=2.75*TAU,xmBuf="";
/* the five tiers, bottom to top: base height, apex height, radius, branch tips */
var XTIER=[[.45,1.85,1.32,9],[1.15,2.55,1.1,8],[1.85,3.25,.88,7],[2.55,3.95,.66,6],[3.25,4.62,.44,5]];
/* presents round the foot of the tree: x, y offset of a corner, width, depth, height */
var XPRES=[[.55,.75,.48,.48,.36],[1.2,-.05,.4,.55,.44],[-.55,1.25,.55,.4,.3],[1.05,-1.05,.36,.36,.5],[-1.6,-.35,.42,.42,.34]];
function xmCap(n){return n.charAt(0).toUpperCase()+n.slice(1);}
/* a name that begins a longer one (bill, billy) waits .8 s for the next key before it counts; the longest name typed wins */
var xmWait=null;
function xmasKey(c){xmBuf=(xmBuf+c).slice(-24);if(xmWait){clearTimeout(xmWait);xmWait=null;}var hit=null,i,n;
  for(i=0;i<XMN.length;i++){n=XMN[i];if(xmBuf.slice(-n.length)===n&&(!hit||n.length>hit.length))hit=n;
    if(n.length>3&&xmBuf.slice(-3)===n.slice(0,3)&&!XM){if(AC)need("xmas");xmFont();}}   /* the first three letters of a name: fetch the song and the font early */
  if(!hit)return;var longer=XMN.concat(["christmas"]).some(function(m){return m.length>hit.length&&m.indexOf(hit)===0;});   /* "chris" also waits: typing christmas is not Chris */
  if(longer){var h=hit;xmWait=setTimeout(function(){xmWait=null;xmasGo(h);},800);}else xmasGo(hit);}
function xmFont(){if(document.getElementById("xmf"))return;var l=document.createElement("link");l.id="xmf";l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Alex+Brush&display=swap";document.head.appendChild(l);}
function xmasGo(n){if(XM||DS!==null||reduce||!document.body.classList.contains("in"))return;
  XM={n:n,t0:null,c0:RED,tx:0};try{localStorage.setItem("ea-xmas",JSON.stringify({s:sess.start,n:n}));}catch(_){}
  trk("christmas",{name:n});xmFont();xmasBlock();xmSnow(false);
  var go=function(){if(XM.t0!==null)return;XM.t0=T;if(AC&&snd.xmas)xmasSong();};
  if(AC){(snd.xmas?Promise.resolve():loadSnd("xmas")).then(go);setTimeout(go,3000);}else go();}   /* the tree starts with the song, so the 13 s line up; if the song cannot load it starts anyway */
/* the Christmas song takes the session song's place in its own gain (sgGain), so the speaker, the films and the disco keep working on it */
function xmasSong(){var n=AC.currentTime,lv=musicOff||pOn||vidOn?0:.34;
  if(!sgGain){sgGain=AC.createGain();sgGain.connect(master);}
  if(sgSrc){var old=sgSrc,fo=AC.createGain();fo.gain.value=1;try{old.disconnect();}catch(_){}old.connect(fo);fo.connect(sgGain);fo.gain.setTargetAtTime(0,n,.18);try{old.stop(n+1.5);}catch(_){}}
  var src=AC.createBufferSource();src.buffer=snd.xmas;src.loop=true;src.loopStart=.15;src.loopEnd=.15+110.5;src.connect(sgGain);src.start(n,.15);sgSrc=src;
  sgGain.gain.cancelScheduledValues(n);sgGain.gain.setValueAtTime(lv,n);}
/* the tree's floor is blocked for walkers, and five places round it are a new exhibit */
function xmasBlock(){var ix,iy;for(iy=0;iy<NY;iy++)for(ix=0;ix<NX;ix++){var x=(ix+.5)*c,y=(iy+.5)*c;if(Math.hypot(x-XT.x,y-XT.y)<2.6)walk[ix+iy*NX]=0;}
  var pts=[],A=[.25,.85,1.45,2.1,-.45];A.forEach(function(a){var x=XT.x+3.25*Math.cos(a),y=XT.y+3.25*Math.sin(a);if(wk(x,y))pts.push([x,y]);});
  if(pts.length){GRP("tree",pts);if(SHOW.indexOf("tree")<0)SHOW.push("tree");}}
if(XM)xmasBlock();
/* it snows for the rest of the session (Eric, 19 Dec 2026): a held weather (weather.js) that does not end; what was there fades out first */
function xmSnow(now){var had=!now&&skyNow.fade>0&&skyNow.kind!=="clear"&&skyNow.kind!=="snow";wxOv={kind:"snow",amt:.8,t0:now?-100:T+(had?3:0),dur:1e9,auto:false,from:now?null:[skyNow.kind,skyNow.amt,skyNow.fade]};try{localStorage.removeItem("ea-wx");}catch(_){}}
/* every frame, before drawing: the colour, the words, and nobody standing inside the tree */
function xmasTick(){if(!XM||XM.t0===null)return;var e=T-XM.t0;
  if(XM.c0!==XRED){var k=sm(0,1.6,e),a=XM.c0.split(","),b=XRED.split(",");RED=a.map(function(v,i){return Math.round(+v+(b[i]-v)*k);}).join(",");document.documentElement.style.setProperty("--acc",RED);if(k>=1)XM.c0=XRED;}
  if(e>=13&&!XM.tx){XM.tx=1;xmasText();}
  if(DS===null){var L=adults.concat(kids);for(var i=0;i<L.length;i++){var p=L[i];if(!p||p.state==="gone"||p.state==="rideIn")continue;var dx=p.x-XT.x,dy=p.y-XT.y,d=Math.hypot(dx,dy),R0=p.kid?2.4:2.5;if(d<R0&&d>1e-3){p.x=XT.x+dx/d*R0;p.y=XT.y+dy/d*R0;}}}}
/* "Merry Christmas <Name>!" (Eric, 19 Dec 2026: nicer animated, nicer font, stays 10 s). From 13 s, where the song gets going, each line is
   written on left to right like a pen stroke (a soft-edged mask sweeping across) with a gold spark at the pen's tip, rising a little and coming into
   focus: "Merry Christmas" in 1.2 s, the name from .9 s, finishing on the beat at 14.75 s. Then a glow blooms, a gleam runs across the words, and
   they float gently for 10 s before rising away and fading. */
function xmasText(){var el=document.createElement("div");el.className="xm";
  var ln=function(cls,str,d0,dur){var l=document.createElement("div");l.className="ln "+cls;l.style.setProperty("--d0",d0+"s");l.style.setProperty("--dw",dur+"s");
    var tx=document.createElement("span");tx.className="tx";tx.textContent=str;tx.setAttribute("data-t",str);var pen=document.createElement("i");pen.className="pen";l.appendChild(tx);l.appendChild(pen);return l;};
  el.appendChild(ln("l1","Merry Christmas",0,1.2));el.appendChild(ln("l2",(XMD[XM.n]||xmCap(XM.n))+"!",.9,.85));document.body.appendChild(el);
  requestAnimationFrame(function(){el.classList.add("on");});
  setTimeout(function(){el.classList.add("out");setTimeout(function(){el.remove();},1700);},1750+10000);}
/* ---------- drawing: called from draw.js as an item of the depth-sorted list ---------- */
function xmBack(u){var c1=1.9,c3=c1+1;return 1+c3*Math.pow(u-1,3)+c1*Math.pow(u-1,2);}
function xmHull(p){p=p.slice().sort(function(a,b){return a[0]-b[0]||a[1]-b[1];});var cr=function(o,a,b){return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);},lo=[],up=[],i;
  for(i=0;i<p.length;i++){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p[i])<=0)lo.pop();lo.push(p[i]);}
  for(i=p.length-1;i>=0;i--){while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p[i])<=0)up.pop();up.push(p[i]);}
  up.pop();lo.pop();return lo.concat(up);}
function xmGlowDot(q,r,col,a){var gr=g.createRadialGradient(q[0],q[1],0,q[0],q[1],r);gr.addColorStop(0,"rgba("+col+","+a+")");gr.addColorStop(1,"rgba("+col+",0)");g.fillStyle=gr;g.beginPath();g.arc(q[0],q[1],r,0,TAU);g.fill();}
/* growth curves: smootherstep, and a branch that springs open and settles (about 8% past, then back) */
function xmSS(a,b,x){x=clamp((x-a)/(b-a),0,1);return x*x*x*(x*(x*6-15)+10);}
function xmSpring(u){if(u<=0)return 0;if(u>=1)return 1;return 1-Math.exp(-6*u)*Math.cos(7.5*u)*(1-u*u*u)-(u*u*u)*0;}
/* how it grows (Eric, 19 Dec 2026: "start as a little stump and grow very beautifully"):
   0 to .9 s   a stump pushes up out of the floor;
   .5 to 4 s   a slender stem shoots up from it;
   from 1 s    the five tiers of branches unfurl round the stem one after another from the bottom, each springing open from pointing up,
               spreading past its size and settling (3 s each), while the whole tree swells from a sapling to full size and turns,
               easing in and out, coming to rest at 11.4 s */
var XTS=[];function xmTiers(e){var sc=.3+.7*xmSS(.6,10.8,e);XTS.length=0;for(var i=0;i<XTIER.length;i++){var q=XTIER[i],u=(e-1-i*1.5)/3,f=xmSpring(u),o=clamp(u*4,0,1);
  XTS.push({zb:q[0]*sc,za:q[1]*sc,r:q[2]*sc*f,n:q[3],f:f,o:o,end:1+i*1.5+3,R:q[2]*sc});}return sc;}
/* the outermost surface of the tree at a height, as it is now, for the lights */
function xmEnv(z){var r=0;for(var i=0;i<XTS.length;i++){var q=XTS[i];if(q.o>0&&z>=q.zb&&z<=q.za)r=Math.max(r,q.r*(q.za-z)/(q.za-q.zb));}return r;}
function xmasDraw(t){if(!XM||XM.t0===null)return;var e=T-XM.t0,i,j,k;
  unclip();pf=-1;if(DS!==null){var pi=PCS.indexOf(pcAt(XT.x,XT.y));if(pi>=0)PS(pi);}
  var sc=xmTiers(e),th=XROT*xmSS(.3,11.4,e),stump=xmBack(clamp(e/.9,0,1)),stem=xmSS(.5,4,e);if(e<0)return;
  var Q=function(dx,dy,z){return P(XT.x+dx*XS,XT.y+dy*XS,z*XS);},dep=function(dx,dy){return dx+dy;};
  g.save();g.lineJoin="round";g.lineCap="round";
  /* the floor under it: a glow where it breaks through, then the lights' soft red pool */
  var fg=.13+.35*(1-sm(6,12,e))*sm(0,.6,e),C0=P(XT.x,XT.y,0);g.save();g.globalCompositeOperation="lighter";g.setTransform(dpr,0,0,dpr*.58,0,C0[1]*dpr*.42);xmGlowDot(C0,s*XS*(.5+1.9*sc*xmSS(0,6,e)),RED,fg);g.restore();
  /* a ring of earth breaking as the stump comes up */
  if(e<2.2){var ru=e/2.2;st(.7*(1-ru),false,1);g.beginPath();for(k=0;k<=24;k++){var ak=k/24*TAU,rr0=(.2+.55*Math.sqrt(ru))*(1+.12*Math.sin(k*2.7)),pq=Q(rr0*Math.cos(ak),rr0*Math.sin(ak),0);if(k)g.lineTo(pq[0],pq[1]);else g.moveTo(pq[0],pq[1]);}g.stroke();}
  /* sparkles spiralling up while it grows: those behind first */
  var spk=function(front){if(e>12.5)return;for(var q=0;q<40;q++){var b0=.6+q/40*9.6,u=(e-b0)/2.3;if(u<0||u>1)continue;var z=u*4.9*sc,a=th*1.15+q*2.4+u*3.2,rr=xmEnv(z)+.22,dx=rr*Math.cos(a),dy=rr*Math.sin(a);
    if((dep(dx,dy)>0)!==front)continue;var p=Q(dx,dy,z),al=Math.sin(Math.PI*u)*.9;fl(al,q%3===0);g.beginPath();g.arc(p[0],p[1],(.8+rnd(q*7.1)*1.1)*Math.max(1,s*XS/40),0,TAU);g.fill();}};
  /* presents: each drops in, lands, squashes and springs back, and settles */
  var pres=function(front){for(var q=0;q<XPRES.length;q++){var b=XPRES[q],cx=b[0]+b[2]/2,cy=b[1]+b[3]/2;if((dep(cx,cy)>-.3)!==front)continue;var t0=10.4+q*.32,u=(e-t0)/.42;if(u<=0)continue;
    var z=u<1?(1-u*u)*1.3:0,la=e-t0-.42,sq=u<1?-.08*u:.22*Math.exp(-7*la)*Math.cos(16*la),W0=b[2]*XS,D0=b[3]*XS,H0=b[4]*XS,w=W0*(1+sq*.5),d=D0*(1+sq*.5),h=H0*(1-sq);
    var x0=XT.x+cx*XS-w/2,y0=XT.y+cy*XS-d/2;g.globalAlpha=Math.min(1,u*4);st(.95,false,1.1);box(x0,y0,z,w,d,h,0);
    st(.95,true,1.6);line(P(x0+w/2,y0,z+h),P(x0+w/2,y0+d,z+h));line(P(x0,y0+d/2,z+h),P(x0+w,y0+d/2,z+h));
    line(P(x0+w/2,y0+d,z),P(x0+w/2,y0+d,z+h));line(P(x0+w,y0+d/2,z),P(x0+w,y0+d/2,z+h));
    var tc=P(x0+w/2,y0+d/2,z+h),bw=s*XS*.09*xmBack(clamp((u-.6)/.8,0,1));if(bw>0){g.beginPath();g.ellipse(tc[0]-bw*.9,tc[1]-bw*.45,bw,bw*.5,-.4,0,TAU);g.ellipse(tc[0]+bw*.9,tc[1]-bw*.45,bw,bw*.5,.4,0,TAU);g.stroke();}g.globalAlpha=1;}};
  pres(false);spk(false);
  /* the stump, then the stem shooting up from it */
  var tk=.16*(.55+.45*sc)/1.414,tz=.55*stump*(.7+.3*sc),a1=Q(-tk,tk,0),a2=Q(tk,-tk,0),b1=Q(-tk,tk,tz),b2=Q(tk,-tk,tz);g.fillStyle="#050506";path([a1,a2,b2,b1],true);g.fill();st(.9,false,1.1);line(a1,b1);line(a2,b2);
  var cap=[];for(k=0;k<16;k++){var ac=k/16*TAU;cap.push(Q(tk*1.414*Math.cos(ac),tk*1.414*Math.sin(ac),tz));}path(cap,true);g.fill();st(.6,false,.9);g.stroke();
  if(stem>0){var stT=Math.min(XTIER[4][1]*sc,.55+(XTIER[4][1]*sc-.55)*stem);st(.9,false,1.3);line(Q(0,0,tz),Q(0,0,stT));}
  /* the tiers, bottom to top, each filled so the one above hides what it covers; baubles hang from the front tips of each, pop on once the tier has
     settled, swing on their hooks and come to rest */
  var bi=0;
  for(i=0;i<XTS.length;i++){var TS=XTS[i];if(TS.o<=0){bi+=Math.ceil(TS.n/2);continue;}var zb=TS.zb,za=TS.za,r=Math.max(.02,TS.r),n=TS.n,rot=th+i*.37,ring=[],A=Q(0,0,za),up=1-Math.min(1,TS.f);
    for(j=0;j<n;j++){var a=rot+j/n*TAU,a2b=a+Math.PI/n;ring.push([r*Math.cos(a),r*Math.sin(a),zb-.14*r+(za-zb)*.6*up]);ring.push([.8*r*Math.cos(a2b),.8*r*Math.sin(a2b),zb+.06*sc+(za-zb)*.6*up]);}
    var pr=ring.map(function(q){return Q(q[0],q[1],q[2]);}),hl=xmHull(pr.concat([A]));
    g.globalAlpha=TS.o;g.fillStyle="#050506";path(hl,true);g.fill();
    var ai=hl.indexOf(A);st(.95,false,1.15);if(ai>=0){line(A,hl[(ai+1)%hl.length]);line(A,hl[(ai+hl.length-1)%hl.length]);}
    for(k=0;k<ring.length;k++){var q1=ring[k],q2=ring[(k+1)%ring.length];if(dep(q1[0]+q2[0],q1[1]+q2[1])>-.1*r)line(pr[k],pr[(k+1)%ring.length]);}
    st(.4,false,.85);for(k=0;k<ring.length;k+=2)if(dep(ring[k][0],ring[k][1])>.15*r){var m=Q(ring[k][0]*.55,ring[k][1]*.55,zb+(za-zb)*.45);line(A,pr[k]);line(m,Q(ring[k][0]*.62+ring[(k+1)%ring.length][0]*.2,ring[k][1]*.62+ring[(k+1)%ring.length][1]*.2,zb+(za-zb)*.3));}
    g.globalAlpha=1;
    for(k=0;k<ring.length;k+=2){if((i+k/2)%2)continue;var my=bi++,q=ring[k];if(dep(q[0],q[1])<-.25*r)continue;var ta=Math.max(8.4+my*.16,TS.end-.4),la2=e-ta,u2=clamp(la2/.4,0,1);if(u2<=0)continue;
      var bs=xmBack(u2),br=(.085+.025*rnd(my*3.3))*s*XS*sc*bs,tp2=pr[k],L=s*XS*.13*sc,ph=.55*Math.exp(-3.2*la2)*Math.sin(9*la2+.3)+.035*Math.sin(t*1.3+my),bc=[tp2[0]+Math.sin(ph)*(L+br),tp2[1]+Math.cos(ph)*(L+br)];
      st(.6,false,.8);line(tp2,[bc[0]-Math.sin(ph)*br,bc[1]-Math.cos(ph)*br]);g.fillStyle="rgba("+(my%3===2?LINE:RED)+",1)";g.beginPath();g.arc(bc[0],bc[1],br,0,TAU);g.fill();st(.9,false,.8);g.stroke();
      fl(.85,false);g.beginPath();g.arc(bc[0]-br*.35,bc[1]-br*.35,br*.22,0,TAU);g.fill();
      if(la2<.55){var fk=la2/.55;for(var sp=0;sp<6;sp++){var sa=sp/6*TAU+my,sd=br*(1.2+2.8*fk);fl(.9*(1-fk),sp%2===0);g.beginPath();g.arc(bc[0]+Math.cos(sa)*sd,bc[1]+Math.sin(sa)*sd,Math.max(.8,s*XS*.012),0,TAU);g.fill();}}}}
  /* the garland: a red string winds up it from 7.6 s and each light pops on as the string reaches it, with a flash, then twinkles */
  var gk=sm(7.6,10.6,e);if(gk>0){var NB=36,prev=null;st(.55,true,1);g.beginPath();
    for(k=0;k<=160;k++){var u=k/160;if(u>gk)break;var z0=(.6+u*3.75)*sc,rr2=xmEnv(z0)*1.02,an=th+u*TAU*3.2,dx2=rr2*Math.cos(an),dy2=rr2*Math.sin(an),p3=Q(dx2,dy2,z0-.04*sc);
      if(rr2>0&&dep(dx2,dy2)>.05*rr2){if(prev)g.lineTo(p3[0],p3[1]);else g.moveTo(p3[0],p3[1]);prev=p3;}else prev=null;}g.stroke();
    g.save();g.globalCompositeOperation="lighter";for(k=0;k<NB;k++){var u3=(k+.5)/NB;if(u3>gk)break;var z1=(.6+u3*3.75)*sc,rr3=xmEnv(z1)*1.02,an3=th+u3*TAU*3.2,dx3=rr3*Math.cos(an3),dy3=rr3*Math.sin(an3);if(rr3<=0||dep(dx3,dy3)<=.05*rr3)continue;
      var lb=e-(7.6+3*u3*.98),pop=xmBack(clamp(lb/.3,0,1)),fls=Math.exp(-Math.max(0,lb)*5),p4=Q(dx3,dy3,z1-.04*sc),tw=.55+.45*Math.sin(t*2.6+k*1.7),col=k%2?LINE:RED;
      xmGlowDot(p4,s*XS*.11*(1+1.6*fls)*pop,col,(.5*tw+.4*fls)*Math.min(1,pop));fl(Math.min(1,.6+.4*tw+fls),!!(k%2===0));g.beginPath();g.arc(p4[0],p4[1],Math.max(1.1,s*XS*.028)*pop,0,TAU);g.fill();}g.restore();}
  spk(true);
  /* the star (Eric, 19 Dec 2026: better modelled, gold, not the accent): a bevelled five-pointed star of gold, each point two facets, lit and
     shaded, the light moving across them as it turns, on a little gold cap on the tip of the tree. It pops on at 12 s spinning a turn as it grows,
     settles, and starts to shine at 13 s, with the song */
  var su=clamp((e-12)/.6,0,1);if(su>0){var sz=(4.62+.3)*sc,SC=Q(0,0,sz),SR=s*XS*.42*sc*xmBack(su),sh=sm(13,14.6,e),pl=1+.05*Math.sin(t*3.1)*sh,spin=(1-outCubic(su))*TAU+.12*Math.sin(t*.7)*sh,cs=Math.cos(spin),pts=[],gd=function(c,a){return "rgba("+c+","+a+")";};
    var Gl="255,236,170",Gm="244,190,60",Gd="170,112,16",Gk="110,70,10";
    if(sh>0){g.save();g.globalCompositeOperation="lighter";xmGlowDot(SC,SR*(3.4+.5*Math.sin(t*2.2))*sh,XGOLD,.42*sh);xmGlowDot(SC,SR*1.6*sh,"255,250,225",.4*sh);
      for(k=0;k<12;k++){var ra=t*.25+k*TAU/12,rl=SR*(1.4+.9*(k%2)+.35*Math.sin(t*3+k))*sh;g.strokeStyle=gd(k%2?XGOLD:"255,248,220",.55*sh*(k%2?.7:1));g.lineWidth=1.1;line([SC[0]+Math.cos(ra)*SR*.75,SC[1]+Math.sin(ra)*SR*.75],[SC[0]+Math.cos(ra)*(SR*.75+rl),SC[1]+Math.sin(ra)*(SR*.75+rl)]);}g.restore();}
    var cp=Q(0,0,(4.62+.04)*sc),cr=SR*.16;g.fillStyle=gd(Gd,1);g.beginPath();g.moveTo(cp[0]-cr,cp[1]);g.lineTo(SC[0]-cr*.55,SC[1]+SR*.3);g.lineTo(SC[0]+cr*.55,SC[1]+SR*.3);g.lineTo(cp[0]+cr,cp[1]);g.closePath();g.fill();
    g.fillStyle=gd(Gm,1);g.beginPath();g.ellipse(cp[0],cp[1],cr*1.15,cr*.55,0,0,TAU);g.fill();
    for(k=0;k<10;k++){var aa=-Math.PI/2+k*Math.PI/5,rr4=(k%2?.44:1)*SR*pl;pts.push([SC[0]+rr4*Math.cos(aa)*cs,SC[1]+rr4*Math.sin(aa)]);}
    var thk=SR*.1*Math.abs(Math.sin(spin))+SR*.05;g.fillStyle=gd(Gk,1);path(pts.map(function(p){return [p[0]+thk*.6,p[1]+thk];}),true);g.fill();
    var lit=.5+.5*Math.sin(spin+.9),cc=[SC[0]+SR*.02*cs,SC[1]-SR*.02];
    for(k=0;k<10;k++){var pa=pts[k],pb=pts[(k+1)%10],ang=-Math.PI/2+(k+.5)*Math.PI/5,lf=.5+.5*Math.cos(ang+2.3)*(cs>=0?1:-1),side=k%2===0;
      var v=clamp(lf*.75+(side?.25:0)*lit,0,1),col=v>.66?Gl:v>.33?Gm:Gd;g.fillStyle=gd(col,1);g.beginPath();g.moveTo(cc[0],cc[1]);g.lineTo(pa[0],pa[1]);g.lineTo(pb[0],pb[1]);g.closePath();g.fill();}
    g.strokeStyle=gd("255,240,190",.55);g.lineWidth=.7;for(k=0;k<10;k+=2)line(cc,pts[k]);
    g.strokeStyle=gd(Gl,.95);g.lineWidth=1.1;path(pts,true);if(sh>0&&!lite){g.shadowColor=gd(XGOLD,.9);g.shadowBlur=16*sh;}g.stroke();g.shadowBlur=0;
    if(sh>0){var gx2=SC[0]-SR*.25*cs,gy2=SC[1]-SR*.3,tw2=.6+.4*Math.sin(t*4.3);g.save();g.globalCompositeOperation="lighter";g.strokeStyle=gd("255,255,240",.8*sh*tw2);g.lineWidth=1;line([gx2-SR*.22,gy2],[gx2+SR*.22,gy2]);line([gx2,gy2-SR*.22],[gx2,gy2+SR*.22]);g.restore();}}
  pres(true);
  g.restore();}
