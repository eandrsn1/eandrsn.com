"use strict";
/* Christmas (Eric, 19 Dec 2026). Typing one of the names in XMN (core.js) on a desktop keyboard starts it, once a session, and it lasts for the rest
   of the session (kept through a refresh: localStorage "ea-xmas", tied to the session's start):
   - the session's song fades out and his Christmas song plays (xmas.mp3, "Christmas Bells" by Mike Franklyn, levelled to -16.5 LUFS like the others);
     it is the session's song from then on, so the speaker, films and disco treat it like any other;
   - the accent colour eases to red over 1.6 s (unless it is red already);
   - a big Christmas tree (about 7 m with its star, XS scales it) grows out of the floor at the front left, turning as it grows, and stops at 11.4 s; garland lights wind up it from 7.6 s,
     baubles pop onto the branch tips from 8.6 s, presents drop in from 10.6 s, the star appears at 12 s;
   - at 13 s, where the song gets going, the star starts to shine and "Merry Christmas <Name>!" rises over the whole site (Great Vibes, loaded only
     then), lands on the beat at about 14.8 s, stays 10 s and fades. After a refresh the tree, star, red and song are there at once; the words are not.
   The tree is drawn with the people (sorted by depth), blocked in the walk grid, and visitors come to look at it. In the collapse it rides its piece
   of floor; it is not a solid body there. */
var XT={x:7.0,y:14.2},XS=1.45,XRED="255,38,38",XROT=2.75*TAU,xmBuf="";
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
  if(!hit)return;var longer=XMN.some(function(m){return m.length>hit.length&&m.indexOf(hit)===0;});
  if(longer){var h=hit;xmWait=setTimeout(function(){xmWait=null;xmasGo(h);},800);}else xmasGo(hit);}
function xmFont(){if(document.getElementById("xmf"))return;var l=document.createElement("link");l.id="xmf";l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap";document.head.appendChild(l);}
function xmasGo(n){if(XM||DS!==null||reduce||!document.body.classList.contains("in"))return;
  XM={n:n,t0:null,c0:RED,tx:0};try{localStorage.setItem("ea-xmas",JSON.stringify({s:sess.start,n:n}));}catch(_){}
  trk("christmas",{name:n});xmFont();xmasBlock();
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
/* every frame, before drawing: the colour, the words, and nobody standing inside the tree */
function xmasTick(){if(!XM||XM.t0===null)return;var e=T-XM.t0;
  if(XM.c0!==XRED){var k=sm(0,1.6,e),a=XM.c0.split(","),b=XRED.split(",");RED=a.map(function(v,i){return Math.round(+v+(b[i]-v)*k);}).join(",");document.documentElement.style.setProperty("--acc",RED);if(k>=1)XM.c0=XRED;}
  if(e>=13&&!XM.tx){XM.tx=1;xmasText();}
  if(DS===null){var L=adults.concat(kids);for(var i=0;i<L.length;i++){var p=L[i];if(!p||p.state==="gone"||p.state==="rideIn")continue;var dx=p.x-XT.x,dy=p.y-XT.y,d=Math.hypot(dx,dy),R0=p.kid?2.4:2.5;if(d<R0&&d>1e-3){p.x=XT.x+dx/d*R0;p.y=XT.y+dy/d*R0;}}}}
/* "Merry Christmas <Name>!" rises over the whole site letter by letter, the name landing on the beat at about 14.8 s */
function xmasText(){var el=document.createElement("div");el.className="xm";var l1=document.createElement("div"),l2=document.createElement("div");l1.className="l1";l2.className="l2";
  var put=function(box,str,d0){for(var i=0;i<str.length;i++){var sp=document.createElement("span");sp.textContent=str[i]===" "?"\u00a0":str[i];sp.style.animationDelay=(d0+i*.045).toFixed(3)+"s";box.appendChild(sp);}};
  put(l1,"Merry Christmas",0);put(l2,xmCap(XM.n)+"!",.8);el.appendChild(l1);el.appendChild(l2);document.body.appendChild(el);
  requestAnimationFrame(function(){el.classList.add("on");});
  setTimeout(function(){el.classList.add("out");setTimeout(function(){el.remove();},1600);},11000);}
/* ---------- drawing: called from draw.js as an item of the depth-sorted list ---------- */
function xmBack(u){var c1=1.9,c3=c1+1;return 1+c3*Math.pow(u-1,3)+c1*Math.pow(u-1,2);}
function xmHull(p){p=p.slice().sort(function(a,b){return a[0]-b[0]||a[1]-b[1];});var cr=function(o,a,b){return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);},lo=[],up=[],i;
  for(i=0;i<p.length;i++){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p[i])<=0)lo.pop();lo.push(p[i]);}
  for(i=p.length-1;i>=0;i--){while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p[i])<=0)up.pop();up.push(p[i]);}
  up.pop();lo.pop();return lo.concat(up);}
function xmGlowDot(q,r,col,a){var gr=g.createRadialGradient(q[0],q[1],0,q[0],q[1],r);gr.addColorStop(0,"rgba("+col+","+a+")");gr.addColorStop(1,"rgba("+col+",0)");g.fillStyle=gr;g.beginPath();g.arc(q[0],q[1],r,0,TAU);g.fill();}
/* the outermost surface of the tree at a height (unscaled), for the lights */
function xmEnv(z){var r=0;for(var i=0;i<XTIER.length;i++){var q=XTIER[i];if(z>=q[0]&&z<=q[1])r=Math.max(r,q[2]*(q[1]-z)/(q[1]-q[0]));}return r;}
function xmasDraw(t){if(!XM||XM.t0===null)return;var e=T-XM.t0,i,j,k;
  unclip();pf=-1;if(DS!==null){var pi=PCS.indexOf(pcAt(XT.x,XT.y));if(pi>=0)PS(pi);}
  var hk=outCubic(clamp(e/11.2,0,1)),rk=outCubic(clamp((e+.4)/11.4,0,1)),th=XROT*outCubic(clamp(e/11.4,0,1));if(hk<=.002)return;
  var Q=function(dx,dy,z){return P(XT.x+dx*XS,XT.y+dy*XS,z*XS);},dep=function(dx,dy){return dx+dy;};
  g.save();g.lineJoin="round";g.lineCap="round";
  /* the floor under it: a glow where it breaks through, then the lights' soft red pool */
  var fg=.13+.35*(1-sm(6,12,e))*sm(0,.6,e),C0=P(XT.x,XT.y,0);g.save();g.globalCompositeOperation="lighter";g.setTransform(dpr,0,0,dpr*.58,0,C0[1]*dpr*.42);xmGlowDot(C0,s*XS*(.6+1.9*rk),RED,fg);g.restore();
  /* sparkles spiralling up while it grows: those behind first */
  var spk=function(front){if(e>12.5)return;for(var q=0;q<40;q++){var b0=q/40*10.2,u=(e-b0)/2.3;if(u<0||u>1)continue;var z=u*4.9*hk,a=th*1.15+q*2.4+u*3.2,rr=(xmEnv(Math.min(4.6,z/Math.max(hk,.01)))*rk+.22),dx=rr*Math.cos(a),dy=rr*Math.sin(a);
    if((dep(dx,dy)>0)!==front)continue;var p=Q(dx,dy,z),al=Math.sin(Math.PI*u)*.9;fl(al,q%3===0);g.beginPath();g.arc(p[0],p[1],(.8+rnd(q*7.1)*1.1)*Math.max(1,s*XS/40),0,TAU);g.fill();}};
  /* presents behind the tree */
  var pres=function(front){for(var q=0;q<XPRES.length;q++){var b=XPRES[q],cx=b[0]+b[2]/2,cy=b[1]+b[3]/2;if((dep(cx,cy)>-.3)!==front)continue;var u=clamp((e-10.6-q*.35)/.55,0,1);if(u<=0)continue;
    var z=(1-u)*(1-u)*1.2+(u<1?0:0),bo=u<1?0:Math.max(0,Math.sin((e-10.6-q*.35-.55)*14)*.05*Math.exp(-(e-11.15-q*.35)*6));z+=bo;
    var x0=XT.x+b[0]*XS,y0=XT.y+b[1]*XS;b=[b[0],b[1],b[2]*XS,b[3]*XS,b[4]*XS];g.globalAlpha=Math.min(1,u*3);st(.95,false,1.1);box(x0,y0,z,b[2],b[3],b[4],0);
    st(.95,true,1.6);line(P(x0+b[2]/2,y0,z+b[4]),P(x0+b[2]/2,y0+b[3],z+b[4]));line(P(x0,y0+b[3]/2,z+b[4]),P(x0+b[2],y0+b[3]/2,z+b[4]));
    line(P(x0+b[2]/2,y0+b[3],z),P(x0+b[2]/2,y0+b[3],z+b[4]));line(P(x0+b[2],y0+b[3]/2,z),P(x0+b[2],y0+b[3]/2,z+b[4]));
    var tc=P(x0+b[2]/2,y0+b[3]/2,z+b[4]),bw=s*XS*.09;g.beginPath();g.ellipse(tc[0]-bw*.9,tc[1]-bw*.45,bw,bw*.5,-.4,0,TAU);g.ellipse(tc[0]+bw*.9,tc[1]-bw*.45,bw,bw*.5,.4,0,TAU);g.stroke();g.globalAlpha=1;}};
  pres(false);spk(false);
  /* trunk */
  var tk=.16*rk/1.414,tz=.55*hk,a1=Q(-tk,tk,0),a2=Q(tk,-tk,0),b1=Q(-tk,tk,tz),b2=Q(tk,-tk,tz);g.fillStyle="#050506";path([a1,a2,b2,b1],true);g.fill();st(.9,false,1.1);line(a1,b1);line(a2,b2);
  /* the tiers, bottom to top, each filled so the one above hides what it covers; baubles hang from the front tips of each */
  var bi=0;
  for(i=0;i<XTIER.length;i++){var T0=XTIER[i],zb=T0[0]*hk,za=T0[1]*hk,r=T0[2]*rk,n=T0[3],rot=th+i*.37,ring=[],rd=[],A=Q(0,0,za);
    for(j=0;j<n;j++){var a=rot+j/n*TAU,a2b=a+Math.PI/n;ring.push([r*Math.cos(a),r*Math.sin(a),zb-.14*r*hk]);ring.push([.8*r*Math.cos(a2b),.8*r*Math.sin(a2b),zb+.06*hk]);}
    var pr=ring.map(function(q){return Q(q[0],q[1],q[2]);}),hl=xmHull(pr.concat([A]));
    g.fillStyle="#050506";path(hl,true);g.fill();
    var ai=hl.indexOf(A);st(.95,false,1.15);if(ai>=0){line(A,hl[(ai+1)%hl.length]);line(A,hl[(ai+hl.length-1)%hl.length]);}
    for(k=0;k<ring.length;k++){var q1=ring[k],q2=ring[(k+1)%ring.length];if(dep(q1[0]+q2[0],q1[1]+q2[1])>-.1*r)line(pr[k],pr[(k+1)%ring.length]);}
    st(.4,false,.85);for(k=0;k<ring.length;k+=2)if(dep(ring[k][0],ring[k][1])>.15*r){var m=Q(ring[k][0]*.55,ring[k][1]*.55,zb+(za-zb)*.45);line(A,pr[k]);line(m,Q(ring[k][0]*.62+ring[(k+1)%ring.length][0]*.2,ring[k][1]*.62+ring[(k+1)%ring.length][1]*.2,zb+(za-zb)*.3));}
    for(k=0;k<ring.length;k+=2){if((i+k/2)%2)continue;var my=bi++,q=ring[k];if(dep(q[0],q[1])<-.25*r)continue;var u2=clamp((e-8.6-my*.17)/.45,0,1);if(u2<=0)continue;
      var sc=xmBack(u2),br=(.085+.025*rnd(my*3.3))*s*XS*sc*Math.min(1,rk*1.2),tp2=pr[k],bc=[tp2[0],tp2[1]+s*XS*.13+br];
      st(.6,false,.8);line(tp2,[bc[0],bc[1]-br]);g.fillStyle="rgba("+(my%3===2?LINE:RED)+",1)";g.beginPath();g.arc(bc[0],bc[1],br,0,TAU);g.fill();st(.9,false,.8);g.stroke();
      fl(.85,false);g.beginPath();g.arc(bc[0]-br*.35,bc[1]-br*.35,br*.22,0,TAU);g.fill();}}
  /* the garland of lights winding up it */
  var gk=sm(7.6,10.4,e);if(gk>0){var NB=36,prev=null;st(.55,true,1);g.beginPath();
    for(k=0;k<=160;k++){var u=k/160;if(u>gk)break;var z0=.6+u*3.75,rr2=xmEnv(z0)*rk*1.02,an=th+u*TAU*3.2,dx2=rr2*Math.cos(an),dy2=rr2*Math.sin(an),p3=Q(dx2,dy2,z0*hk-.04*hk);
      if(dep(dx2,dy2)>.05*rr2){if(prev)g.lineTo(p3[0],p3[1]);else g.moveTo(p3[0],p3[1]);prev=p3;}else prev=null;}g.stroke();
    g.save();g.globalCompositeOperation="lighter";for(k=0;k<NB;k++){var u3=(k+.5)/NB;if(u3>gk)break;var z1=.6+u3*3.75,rr3=xmEnv(z1)*rk*1.02,an3=th+u3*TAU*3.2,dx3=rr3*Math.cos(an3),dy3=rr3*Math.sin(an3);if(dep(dx3,dy3)<=.05*rr3)continue;
      var p4=Q(dx3,dy3,z1*hk-.04*hk),tw=.55+.45*Math.sin(t*2.6+k*1.7),col=k%2?LINE:RED;xmGlowDot(p4,s*XS*.11,col,.5*tw);fl(.6+.4*tw,!!(k%2===0));g.beginPath();g.arc(p4[0],p4[1],Math.max(1.1,s*XS*.028),0,TAU);g.fill();}g.restore();}
  spk(true);
  /* the star: it appears at 12 s and starts to shine at 13 s, with the song */
  var su=clamp((e-12)/.5,0,1);if(su>0){var sz=(4.62+.26)*hk,SC=Q(0,0,sz),SR=s*XS*.3*xmBack(su),sh=sm(13,14.6,e),pl=1+.06*Math.sin(t*3.1)*sh,pts=[];
    for(k=0;k<10;k++){var aa=-Math.PI/2+k*Math.PI/5,rr4=(k%2?.42:1)*SR*pl;pts.push([SC[0]+rr4*Math.cos(aa),SC[1]+rr4*Math.sin(aa)]);}
    if(sh>0){g.save();g.globalCompositeOperation="lighter";xmGlowDot(SC,SR*(3.2+.5*Math.sin(t*2.2))*sh,RED,.45*sh);xmGlowDot(SC,SR*1.7*sh,LINE,.35*sh);
      for(k=0;k<12;k++){var ra=t*.25+k*TAU/12,rl=SR*(1.5+.8*(k%2)+.35*Math.sin(t*3+k))*sh;st(.5*sh*(k%2?.6:1),k%2===1,1.1);line([SC[0]+Math.cos(ra)*SR*.7,SC[1]+Math.sin(ra)*SR*.7],[SC[0]+Math.cos(ra)*(SR*.7+rl),SC[1]+Math.sin(ra)*(SR*.7+rl)]);}g.restore();}
    g.fillStyle=sh>0?"rgba(255,255,255,"+(.15+.85*sh)+")":"#050506";path(pts,true);g.fill();st(1,sh>.5,1.3);if(sh>0&&!lite){g.shadowColor="rgba("+RED+",.9)";g.shadowBlur=18*sh;}g.stroke();g.shadowBlur=0;}
  pres(true);
  g.restore();}
