"use strict";
/* Christmas (Eric, 19 Dec 2026). Typing one of the names in XMN (core.js) on a desktop keyboard starts it, once a session, and it lasts for the rest
   of the session (kept through a refresh in the same tab: sessionStorage "ea-xmas", tied to the session's start; a new visit opens without it):
   - the session's song fades out and his Christmas song plays (xmas.mp3, "Christmas Bells" by Mike Franklyn, levelled to -16.5 LUFS like the others);
     it is the session's song from then on, so the speaker, films and disco treat it like any other;
   - the accent colour eases to red over 1.6 s (unless it is red already);
   - a big Christmas tree (about 7 m with its star, XS scales it) grows out of the floor at the front left from a stump (see xmTiers), turning as it
     grows, and is still by 7.4 s; the lights come on from 7.8 s, baubles pop onto the branch tips from 8.4 s and swing to rest,
     presents drop in and squash from 10.4 s, the star spins on at 12 s;
   - at 13 s, where the song gets going, the star starts to shine and "Merry Christmas <Name>!" rises over the whole site (Alex Brush, loaded only then; chosen
     19 Dec 2026 from twelve scripts for a clear capital: Great Vibes made the A of Aileen read as a C), written on stroke by stroke, lands on the beat at about 14.75 s, stays 10 s and fades. After a refresh the tree, star, red and song are there at once; the words are not.
   The tree is drawn with the people (sorted by depth), blocked in the walk grid, and visitors come to look at it. In the collapse it rides its piece
   of floor; it is not a solid body there. */
var XT={x:7.0,y:14.2},XS=1.45,XGOLD="255,190,60",XRED="255,38,38",XROT=1.25*TAU,xmBuf="";
/* presents round the foot of the tree: x, y offset of a corner, width, depth, height */
var XPRES=[[.55,.75,.48,.48,.36],[1.2,-.05,.4,.55,.44],[-.55,1.25,.55,.4,.3],[1.05,-1.05,.36,.36,.5],[-1.6,-.35,.42,.42,.34]];
/* the two Christmas songs, half the sessions each, chosen by the session's seed so a refresh keeps it (Eric, 19 Dec 2026): loop length, and when
   the song really gets going (its big hit), where the name lands and the star is fully lit. Both get going properly about 13 s in. */
var XSONG={xmas:{L:110.5,hit:14.75},xmas2:{L:197.5,hit:14.26}};   /* xmas: "Christmas Bells" (Mike Franklyn); xmas2: "Christmas Celebration" (PW), levelled to -16.5 LUFS */
function xmSong(){return "xmas2";}   /* only "Christmas Celebration", the one with drums (Eric, 20 Dec 2026); xmas.mp3 is no longer played */
/* each floating word: period, sideways drift, rise, tilt, start offset */
var XFL=[[4.1,.025,-.07,-.9,0],[5.3,-.03,-.055,.8,.6],[3.6,.02,-.08,-1.1,.3],[4.7,-.025,-.06,.7,.9]];
var XMX={annie:"145k is so much!"},XMG={yosef:"Happy Holidays",katarina:"God jul",olof:"God jul"};var XMS={katarina:"Önskar Eric x",olof:"Önskar Eric x"};   /* XMS: a different signature for one person (Eric, 19 Dec 2026: his mum and dad get it in Swedish) */   /* XMG: a different greeting for one person (Eric, 19 Dec 2026: Yosef is Muslim) */   /* a few words for one person, beside "Love, Eric x" */
function xmCap(n){return n.charAt(0).toUpperCase()+n.slice(1);}
/* a name that begins a longer one (bill, billy) waits .8 s for the next key before it counts; the longest name typed wins */
var xmWait=null;
function xmasKey(c){xmBuf=(xmBuf+c).slice(-24);if(xmWait){clearTimeout(xmWait);xmWait=null;}var hit=null,i,n;
  for(i=0;i<XMN.length;i++){n=XMN[i];if(xmBuf.slice(-n.length)===n&&(!hit||n.length>hit.length))hit=n;
    if(n.length>3&&xmBuf.slice(-3)===n.slice(0,3)&&!XM){if(AC){need(xmSong());if(!snd.xmtype)loadSnd("xmtype");}xmFont();}}   /* the first three letters of a name: fetch the song and the font early */
  if(!hit)return;var longer=XMN.concat(["christmas"]).some(function(m){return m.length>hit.length&&m.indexOf(hit)===0;});   /* "chris" also waits: typing christmas is not Chris */
  if(longer){var h=hit;xmWait=setTimeout(function(){xmWait=null;xmasGo(h);},800);}else xmasGo(hit);}
function xmFont(){if(document.getElementById("xmf"))return;var l=document.createElement("link");l.id="xmf";l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Alex+Brush&display=swap";document.head.appendChild(l);}
function xmasGo(n){if(XM||DS!==null||reduce||!document.body.classList.contains("in"))return;
  XM={n:n,t0:null,c0:RED,tx:0};try{sessionStorage.setItem("ea-xmas",JSON.stringify({s:sess.start,n:n}));}catch(_){}
  trk("christmas",{name:n});if(AC){if(!snd.xmtype)loadSnd("xmtype");loadSnd("xmchime");loadSnd("xmtinsel");if(xmVoiceFor(n))loadSnd("xmvoice");for(var bq=1;bq<5;bq++)loadSnd("xmbox"+bq);}xmFont();xmasBlock();xmSnow(false);xmClear();XM.t0=T;xmChime("xmtype",.6);
  var nm=xmSong();if(AC){if(snd[nm])xmasSong(0);else loadSnd(nm).then(function(){if(XM&&XM.t0!==null&&snd[nm])xmasSong(T-XM.t0);});}}   /* it all starts on the last letter of the name, with a little "select" sound (Eric's Epidemic "Games, Video, Menu UI, Select, Notification 24", xmtype.mp3; Eric, 20 Dec 2026); a song still loading joins in at the point it would have reached, so the 13 s still line up */
/* anyone where the tree will stand walks off as it starts (Eric, 19 Dec 2026: they used to be shoved out as it appeared, which looked like a
   jump). Its floor is blocked at once, so every walker is given a new route round it (someone inside walks to the nearest open spot first);
   the room they must keep clear grows with the tree's lowest branches, over about 3 s, so anyone still in the way is eased out with it */
function xmClear(){adults.forEach(function(a){if(!a||a.state==="gone"||a.state==="rideIn"||a.sit)return;var inn=Math.hypot(a.x-XT.x,a.y-XT.y)<2.75;
  if(a.state==="walk"&&a.goal)a.path=findPath(a.x,a.y,a.goal.x,a.goal.y);else if(inn)next(a);});}
/* a bell-tree run, Eric's Epidemic "Musical, Chime, Christmas Bell Tree, Without Windchimes", cut to 5 s and levelled (Eric, 19 Dec 2026):
   it swells in over about .5 s, so started at 8.2 s it rises as the first baubles pop; and "Musical, Chime, Bright, Chimes 06", cut to 4.5 s, as the
   tinsel winds on; four cardboard thumps cut from "Objects, Container, Item Pick Up, Cardboard Box, Large, Gameplay" (xmbox1 to 4), quiet, as the presents land; through the interface echo like every sound */
/* Eric's voice recording (xmvoice.mp3, "wesbite christmas audio", 19 Dec 2026, replacing his "New Recording 4"): plays once as the dancing elf fades in, for everyone with a face (XNOV, names left out, is empty since Eric asked for everyone); the echo is in the file
   (two soft repeats, .19 and .38 s, highs rolled off), levelled to -18.5 LUFS and played at .6 (was .5, raised 20% by Eric, 20 Dec 2026), a little under the Christmas song ("not too loud"). A click that sends the elf away fades it out with it */
var XNOV=[],xmVo=null;
function xmVoiceFor(n){return XNOV.indexOf(n)<0;}   /* everyone, with a dancing elf or not (Eric, 20 Dec 2026) */
function xmVoice(){var b=snd.xmvoice;if(!AC||!b||AC.state!=="running"||vidOn||!XM||!xmVoiceFor(XM.n))return;var src=AC.createBufferSource(),gn=AC.createGain();src.buffer=b;gn.gain.value=.6;src.connect(gn);gn.connect(master);src.start();xmVo={s:src,g:gn};src.onended=function(){if(xmVo&&xmVo.s===src)xmVo=null;};}
function xmVoiceStop(){if(!xmVo)return;var v=xmVo;xmVo=null;v.g.gain.setTargetAtTime(0,AC.currentTime,.2);try{v.s.stop(AC.currentTime+1.2);}catch(_){}}
function xmChime(nm,lv){var b=snd[nm];if(!AC||!b||AC.state!=="running"||vidOn)return;var src=AC.createBufferSource(),gn=AC.createGain();src.buffer=b;gn.gain.value=lv||.45;src.connect(gn);gn.connect(uiBus);src.start();}
/* the Christmas song takes the session song's place in its own gain (sgGain), so the speaker, the films and the disco keep working on it */
function xmasSong(off){var n=AC.currentTime,lv=musicOff||pOn||vidOn?0:.34;
  if(!sgGain){sgGain=AC.createGain();sgGain.connect(master);}
  if(sgSrc){var old=sgSrc,fo=AC.createGain();fo.gain.value=1;try{old.disconnect();}catch(_){}old.connect(fo);fo.connect(sgGain);fo.gain.setTargetAtTime(0,n,.18);try{old.stop(n+1.5);}catch(_){}}
  var src=AC.createBufferSource();var nm=xmSong();src.buffer=snd[nm];src.loop=true;src.loopStart=.15;src.loopEnd=.15+XSONG[nm].L;src.connect(sgGain);src.start(n,.15+((off||0)%XSONG[nm].L));sgSrc=src;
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
  if(e>=7.6&&!XM.cg){XM.cg=1;if(e<8.1)xmChime("xmtinsel");}   /* a bright chime as the tinsel winds on (7.7 to 9.3 s) */
  if(e>=8.2&&!XM.ch){XM.ch=1;if(e<8.7)xmChime("xmchime");}
  for(var q=0;q<XPRES.length;q++){var ld=10.82+q*.32;if(e>=ld-.03&&!((XM.pb||0)&1<<q)){XM.pb=(XM.pb||0)|1<<q;if(e<ld+.25)xmChime("xmbox"+(1+q%4),.2);}}   /* each present lands (10.4 s + .32 s each + .42 s fall) with a quiet cardboard thump, a different one each (the sound files start .03 s before the hit) */   /* the bell tree as the baubles go on (from 8.4 s); not after a refresh, when the tree is already dressed */
  if(DS===null){var L=adults.concat(kids);for(var i=0;i<L.length;i++){var p=L[i];if(!p||p.state==="gone"||p.state==="rideIn")continue;var dx=p.x-XT.x,dy=p.y-XT.y,d=Math.hypot(dx,dy),R0=(p.kid?2.4:2.5)*xmSS(.3,3.6,e);if(d<R0&&d>1e-3){p.x=XT.x+dx/d*R0;p.y=XT.y+dy/d*R0;}}}}
/* children and the tree (Eric, 19 Dec 2026: "a little bit more interested in the christmas tree, they walk up to it and look at the
   presents"). Once the tree is decorated, a child whose parent is within 7.5 of it now and then (a look every 5 to 12 s; nine times in ten
   if the parent has come to see the tree, else four in ten) runs off to a spot by one of the presents in front, stands there facing the tree
   for 3.5 to 7 s, and walks back to the parent. Never in the collapse; called from the children's step in people.js */
function xmKid(k,p,dt){if(!XM||XM.t0===null)return false;var e=T-XM.t0,m=k.xm,i;
  if(m){if(p.state==="leaving"||p.state==="rideOut"||p.state==="gone"||p.state==="rideIn"){k.xm=null;return false;}
    if(m.ph==="look"){k.vx=k.vy=0;k.dir=((XT.x-k.x)-(XT.y-k.y))>=0?1:-1;if(T>m.t1){k.xm={ph:"back",path:findPath(k.x,k.y,p.x,p.y),i:0};}return true;}
    if(m.ph==="back"&&Math.hypot(p.x-k.x,p.y-k.y)<1.1){k.xm=null;return false;}
    var tg=m.path[m.i];if(!tg){if(m.ph==="go"){m.ph="look";m.t1=T+R(3.5,7);k.vx=k.vy=0;}else k.xm=null;return true;}
    if(m.ph==="back"&&m.i===m.path.length-1){tg=[p.x,p.y];}
    var dx=tg[0]-k.x,dy=tg[1]-k.y,d=Math.hypot(dx,dy),sp=m.ph==="go"?1.75:1.6,st2=Math.min(d,sp*dt);
    if(d<.08){m.i++;return true;}k.vx=dx/d*sp;k.vy=dy/d*sp;k.x+=dx/d*st2;k.y+=dy/d*st2;k.dist+=st2;return true;}
  if(e<11.5||(k.xmN||0)>T||!(p.state==="walk"||p.state==="act")||Math.hypot(p.x-XT.x,p.y-XT.y)>7.5)return false;
  k.xmN=T+R(5,12);if(RND()>(p.goal&&p.goal.kind==="tree"?.9:.4))return false;
  var cand=[];for(i=0;i<XPRES.length;i++){var b=XPRES[i],cx=b[0]+b[2]/2,cy=b[1]+b[3]/2;if(cx+cy>-.3)cand.push(Math.atan2(cy,cx));}
  for(var n=0;n<cand.length*2;n++){var a=cand[(RND()*cand.length)|0]+(RND()-.5)*.35,sx=XT.x+2.75*Math.cos(a),sy=XT.y+2.75*Math.sin(a);   /* just outside the tree's footprint in the depth sort, so the child is drawn in front of the presents */if(!wk(sx,sy))continue;
    var busy=false;for(i=0;i<kids.length;i++){var o=kids[i];if(o!==k&&o.xm&&o.xm.sx!==undefined&&Math.hypot(o.xm.sx-sx,o.xm.sy-sy)<.5)busy=true;}if(busy)continue;
    var pa=findPath(k.x,k.y,sx,sy);if(pa&&pa.length){k.xm={ph:"go",path:pa,i:0,sx:sx,sy:sy};return true;}}
  return false;}
/* "Merry Christmas <Name>!" (Eric, 19 Dec 2026: nicer animated, nicer font, stays 10 s). From 13 s, where the song gets going, each line is
   written on left to right like a pen stroke (a soft-edged mask sweeping across) with a gold spark at the pen's tip, rising a little and coming into
   focus: "Merry Christmas" in 1.2 s, the name from .9 s, finishing on the beat at 14.75 s. Then a glow blooms, a gleam runs across the words, and
   they float gently for 10 s before rising away and fading. Underneath, small and written on after the name: "Love, Eric x". */
function xmasText(){var el=document.createElement("div");el.className="xm";var Ld=XSONG[xmSong()].hit-13;el.style.setProperty("--land",Ld+"s");   /* the name lands on the song's hit */

  var nw=0,ln=function(cls,str,d0,dur){var l=document.createElement("div");l.className="ln "+cls;l.style.setProperty("--d0",d0+"s");l.style.setProperty("--dw",dur+"s");
    var pen=document.createElement("i");pen.className="pen";
    /* in the big lines each word floats on its own (Eric, 19 Dec 2026: "Merry", "Christmas" and the name drifting a little independently):
       its own slow drift up and sideways and a slight tilt, each on its own period and starting as the name lands */
    if(cls==="l1"||cls==="l2"){str.split(" ").forEach(function(wd,i){if(i)l.appendChild(document.createTextNode(" "));var w=document.createElement("span"),q=XFL[nw++%XFL.length];w.className="w";
        w.style.cssText="--fd:"+q[0]+"s;--fx:"+q[1]+"em;--fy:"+q[2]+"em;--fr:"+q[3]+"deg;--fl:"+(Ld+.2+q[4])+"s";var tx=document.createElement("span");tx.className="tx";tx.textContent=wd;tx.setAttribute("data-t",wd);w.appendChild(tx);l.appendChild(w);});}
    else{var tx=document.createElement("span");tx.className="tx";tx.textContent=str;tx.setAttribute("data-t",str);l.appendChild(tx);}
    l.appendChild(pen);return l;};
  el.appendChild(ln("l1",XMG[XM.n]||"Merry Christmas",0,Ld*.69));el.appendChild(ln("l2",(XMD[XM.n]||xmCap(XM.n))+"!",Ld*.51,Ld*.49));var xx=XMX[XM.n],l3=ln("l3"+(xx?" wide":""),(XMS[XM.n]||"Love, Eric x")+(xx?"\u2003\u2003"+xx:""),Ld+.35,xx?1.5:.75);el.appendChild(l3);   /* a name in XMX gets its own line beside the signature (Eric, 19 Dec 2026) */   /* signed underneath, small, written on after the name (Eric, 19 Dec 2026) */document.body.appendChild(el);
  requestAnimationFrame(function(){el.classList.add("on");});var dn=XFACE.indexOf(XM.n)>=0?xmDance(Ld+.35+(xx?1.5:.75),el):null;if(!dn){var vt=Date.now()+(Ld+.35+(xx?1.5:.75))*1000+150,vq=function(){if(!XM)return;if(!snd.xmvoice&&Date.now()<vt+6000){setTimeout(vq,200);return;}xmVoice();};setTimeout(vq,vt-Date.now());}   /* no dancer: the voice still plays, when the dancer would have appeared */   /* right after "Love, Eric x", popping in once it is written (Eric, 19 Dec 2026) */   /* only for people whose face we have (Eric, 19 Dec 2026) */
  xmDodge(el);var rz=function(){xmDodge(el);};window.addEventListener("resize",rz);if(document.fonts)document.fonts.ready.then(rz);   /* measured again once Alex Brush is in, if it was still loading */
  var bye=function(){if(xmVo){setTimeout(bye,150);return;}el.classList.add("out");setTimeout(function(){el.remove();window.removeEventListener("resize",rz);},1700);};setTimeout(bye,Ld*1000+10000);}   /* while Eric's voice recording plays the words stay up, and go as it ends (Eric, 20 Dec 2026) */   /* the elf stays on after the words, until a click (xmDance) */   /* held 10 s after the name lands (Eric, 19 Dec 2026: back from 7) */
/* the dancing elf (Eric, 19 Dec 2026: "a funny christmas dancing gif, we will add the face of each person to its body during the text"):
   Tinopolis Cymru's "Happy Dance" GIF from Giphy (a presenter in an elf costume), as 46 frames in one sheet, xmelf.webp (8 across, 320 px each), drawn on a canvas at 29.97 fps (a film showed a play button and let the face slip; Eric, 19 Dec 2026), beside the signature.
   The person's face, xmface/<name>.webp, is just the face (Eric, 19 Dec 2026: "JUST FACE. no ears, no background"): cut along its outline from the brow to the chin, found with MediaPipe's face landmarks, with the photo's own pixels, nothing smoothed or filled.
   xmface/<name>.json holds, for each of the 46 frames, the affine matrix [a,b,c,d,e,f] (canvas transform order) taking that cut onto the elf's face in a 480 px frame: fitted to his landmarks in that frame (so it turns, tilts and scales with him), then grown just enough that it covers all of his skin in every frame ("the faces must fully cover the presenters face").
   Names without a photo (not in XFACE) get no dancer at all */
var XFACE=["yosef","aoife","kiran","kate","lily","semaj","sandy","aileen","chester","george","robben","sally","ollie","emma","chris","hannah","peter","paloma","vivian","ben","ricardo","jack","alva","luke","olof","katarina","diarmuid","isabelle","megan","nick","annie","ture","bill","jane","kobey","dylan","alice","nisse","lucas","max"];   /* names with a face photo in xmface/ (Eric, 19 Dec 2026) */
function xmDance(Ld,at){var d=document.createElement("div");d.className="xmdance";
  var cv=document.createElement("canvas"),g=cv.getContext("2d"),sh=new Image(),fc=new Image(),fm=null,shown=false,t0=performance.now();d.appendChild(cv);fetch("xmface/"+encodeURIComponent(XM.n)+".json").then(function(r){return r.json();}).then(function(m){fm=m;}).catch(function(){});sh.src="xmelf.webp";fc.src="xmface/"+encodeURIComponent(XM.n)+".webp";
  /* each frame: the elf's frame from the sheet, then the face with that frame's matrix, drawn together so they never part */
  var fit=function(){var w=Math.round(d.clientWidth*Math.min(devicePixelRatio||1,2));if(w&&cv.width!==w){cv.width=cv.height=w;}};
  var draw=function(now){if(!d.isConnected)return;requestAnimationFrame(draw);fit();var W=cv.width;if(!W||!sh.complete||!sh.naturalWidth)return;
    /* it fades in smoothly just after the "x" of the signature has been written (Eric, 19 Dec 2026), and never before the elf and the face have both loaded, so its first frame is already the picture */
    if(!shown){if(now-t0<Ld*1000+150||!fm||!fc.complete||!fc.naturalWidth)return;shown=true;d.classList.add("on");xmVoice();}
    var k=Math.floor((now-t0)/1000*30000/1001)%46,N=sh.naturalWidth/8;g.drawImage(sh,(k%8)*N,Math.floor(k/8)*N,N,N,0,0,W,W);
    if(fm&&fc.complete&&fc.naturalWidth){var m=fm[k];g.save();g.scale(W/480,W/480);g.transform(m[0],m[1],m[2],m[3],m[4],m[5]);g.drawImage(fc,0,0);g.restore();}};
  requestAnimationFrame(draw);document.body.appendChild(d);
  /* placed under "Christmas", to the right of the name and of the "x" of the signature, its right edge lined up with the "s" where the name leaves room, its top just under the line (Eric, 19 Dec 2026:
     "neatly under christmas, to the right of x, not blocking anything or wasting space"); until it shows it follows the words as they dodge
     the star; then it stays put, floating gently on the spot; kept on screen */
  var R=function(q){var e=at.querySelector(q);return e?e.getBoundingClientRect():null;};var mode=0;
  var fol=function(){if(!d.isConnected||d.classList.contains("out"))return;requestAnimationFrame(fol);
      /* once it shows, its place is fixed and it floats gently about it for as long as it is there, slowly and a few pixels each way (Eric, 20 Dec 2026: it used to follow the words, and rose with them as they left) */
      if(d._fx){var q=performance.now()/1000;d.style.translate=(3*Math.sin(q*.61+.4)).toFixed(2)+"px "+(5*Math.sin(q*.83)).toFixed(2)+"px";d.style.rotate=(.6*Math.sin(q*.47+1.3)).toFixed(3)+"deg";return;}
      if(!at.isConnected)return;
      var C=at.querySelectorAll(".l1 .tx"),c=C.length?C[C.length-1].getBoundingClientRect():null,n=R(".l2 .tx"),l=R(".l3 .tx");if(!c||!n||!l)return;
      /* never close to the "!" after the name (Eric, 19 Dec 2026: "Diddler!" nearly touched it): at least half the name's height clear of it, glow included. Until it shows, it picks
         the place, beside the name or below it next to the signature, where it can be largest without coming that close, and shrinks to fit where the screen is short of room;
         once it shows, its place and size stay as they are (it still floats with the words) */
      var gp=Math.max(12,l.height*.3),gN=Math.max(32,n.height*.5),H=6;
      if(!d.classList.contains("on")){var base=Math.max(220,Math.min(460,.34*Math.min(innerWidth,innerHeight))),y1=c.bottom+gp*.4,x1=Math.max(n.right+gN,l.right+gp),
          y2=Math.max(y1,n.bottom+gN*.45),x2=Math.max(l.right+gp,n.left+n.width*.55),a1=Math.min(base,innerWidth-8-H-x1,innerHeight-8-H-y1),a2=Math.min(base,innerWidth-8-H-x2,innerHeight-8-H-y2);
        mode=a1>=a2-20?1:2;d.style.width=Math.max(150,Math.floor((mode===1?a1:a2)/4)*4)+"px";}
      var w=d.offsetWidth,x=Math.max(n.right+gN,l.right+gp,c.right-w),y=c.bottom+gp*.4;
      if(mode===2){x=Math.max(l.right+gp,c.right-w,n.left+n.width*.55);y=Math.max(y,n.bottom+gN*.45);}
      d.style.left=Math.round(Math.max(8,Math.min(innerWidth-8-w,x)))+"px";d.style.top=Math.round(Math.max(8,Math.min(innerHeight-8-w,y)))+"px";if(d.classList.contains("on"))d._fx=1;};fol();
  /* it keeps dancing after the words have gone, staying where it was, until a click or tap anywhere (Eric, 19 Dec 2026) */
  /* it can be dragged anywhere on the screen, and clicking it does nothing else; a click anywhere but on it sends it away (Eric, 20 Dec 2026) */
  var dg=null;d.addEventListener("pointerdown",function(ev){if(!d.classList.contains("on")||ev.button>0)return;ev.preventDefault();ev.stopPropagation();dg={x:ev.clientX,y:ev.clientY,l:parseFloat(d.style.left)||0,t:parseFloat(d.style.top)||0,id:ev.pointerId};try{d.setPointerCapture(ev.pointerId);}catch(_){}d.classList.add("drag");});
  d.addEventListener("pointermove",function(ev){if(!dg||ev.pointerId!==dg.id)return;var w=d.offsetWidth;d.style.left=Math.round(Math.max(8-w*.5,Math.min(innerWidth-8-w*.5,dg.l+ev.clientX-dg.x)))+"px";d.style.top=Math.round(Math.max(8-w*.5,Math.min(innerHeight-8-w*.5,dg.t+ev.clientY-dg.y)))+"px";});
  var dEnd=function(ev){if(!dg||ev.pointerId!==dg.id)return;dg=null;d.classList.remove("drag");};d.addEventListener("pointerup",dEnd);d.addEventListener("pointercancel",dEnd);
  ["click","mousedown","mouseup"].forEach(function(n){d.addEventListener(n,function(ev){ev.stopPropagation();});});
  d.addEventListener("pointerenter",function(ev){if(ev.pointerType==="mouse"&&d.classList.contains("on")&&!dg&&AC){dingAt=-1;ding(PINSND.about);}});   /* hovering it makes the About button's hover sound, this session's (Eric, 20 Dec 2026) */
  var bye=function(ev){if(ev&&ev.target&&d.contains(ev.target))return;if(ev&&d.classList.contains("on")){var bb=d.getBoundingClientRect();if(ev.clientX>=bb.left&&ev.clientX<=bb.right&&ev.clientY>=bb.top&&ev.clientY<=bb.bottom)return;}document.removeEventListener("pointerdown",bye,true);d.classList.add("out");xmVoiceStop();if(AC){dingAt=-1;ding(pick("close"));}   /* the panel-closing sound (Eric, 20 Dec 2026) */setTimeout(function(){d.remove();},800);};document.addEventListener("pointerdown",bye,true);
  return d;}
/* the words never cover the star (Eric, 19 Dec 2026: the M of Merry hid it): if a line's letters would sit over the star, the words move the
   shortest way, sideways or down or up, that clears it and keeps them on screen */
function xmDodge(el){el.style.translate="";var cv=document.getElementById("c").getBoundingClientRect(),sp=P(XT.x,XT.y,4.92*XS),r=s*XS*.42*1.6+10,
    S={l:cv.left+sp[0]-r,r:cv.left+sp[0]+r,t:cv.top+sp[1]-r,b:cv.top+sp[1]+r},R=[].map.call(el.querySelectorAll(".tx"),function(x){var b=x.getBoundingClientRect(),f=parseFloat(getComputedStyle(x).fontSize)||0;return {left:b.left-.3*f,right:b.right+.15*f,top:b.top-.05*f,bottom:b.bottom};});   /* the script's swashes reach past the letters' box, the M's furthest */
  var hit=function(dx,dy){return R.some(function(q){return q.left+dx<S.r&&q.right+dx>S.l&&q.top+dy<S.b&&q.bottom+dy>S.t;});};if(!hit(0,0))return;
  var L=Math.min.apply(0,R.map(function(q){return q.left;})),Rt=Math.max.apply(0,R.map(function(q){return q.right;})),Tp=Math.min.apply(0,R.map(function(q){return q.top;})),Bt=Math.max.apply(0,R.map(function(q){return q.bottom;})),best=null;
  [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){for(var k=4;k<=innerHeight;k+=4){var dx=d[0]*k,dy=d[1]*k;if(L+dx<4||Rt+dx>innerWidth-4||Tp+dy<4||Bt+dy>innerHeight-4)break;if(!hit(dx,dy)){if(!best||k<best[2])best=[dx,dy,k];break;}}});
  if(best)el.style.translate=best[0]+"px "+best[1]+"px";}
/* ---------- drawing: called from draw.js as an item of the depth-sorted list ---------- */
function xmBack(u){var c1=1.9,c3=c1+1;return 1+c3*Math.pow(u-1,3)+c1*Math.pow(u-1,2);}
function xmHull(p){p=p.slice().sort(function(a,b){return a[0]-b[0]||a[1]-b[1];});var cr=function(o,a,b){return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);},lo=[],up=[],i;
  for(i=0;i<p.length;i++){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p[i])<=0)lo.pop();lo.push(p[i]);}
  for(i=p.length-1;i>=0;i--){while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p[i])<=0)up.pop();up.push(p[i]);}
  up.pop();lo.pop();return lo.concat(up);}
/* a bauble, after Eric's reference (19 Dec 2026): glass balls in red, green and white, glossy, shaded round, a metal cap with its loop, a bright
   window highlight, and on some a pattern in a contrasting colour: a glittery snowflake, a swirl, or bands. Each bauble keeps its colour and
   pattern (by its number); patterns only where the ball is big enough on screen to read */
var XBC=[["225,32,42","255,120,110","120,8,16"],["22,150,72","110,220,140","6,70,30"],["238,238,242","255,255,255","150,152,165"]];
function xmBauble(c,r,ph,my){var col=XBC[(my*7+Math.floor(rnd(my*5.1)*3))%3],pat=Math.floor(rnd(my*2.7+.3)*4),x=c[0],y=c[1];
  var gr=g.createRadialGradient(x-r*.38,y-r*.42,r*.05,x,y,r);gr.addColorStop(0,"rgb("+col[1]+")");gr.addColorStop(.45,"rgb("+col[0]+")");gr.addColorStop(1,"rgb("+col[2]+")");
  g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
  if(r>3.2&&pat){var pc=col[0]==="238,238,242"?"rgba(225,32,42,.9)":"rgba(255,245,235,.85)";g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();g.strokeStyle=pc;g.lineWidth=Math.max(.6,r*.09);
    if(pat===1){for(var a=0;a<6;a++){var aa=a*Math.PI/3+.2,cx2=x+r*.1,cy2=y+r*.05,l=r*.5;g.beginPath();g.moveTo(cx2,cy2);g.lineTo(cx2+Math.cos(aa)*l,cy2+Math.sin(aa)*l*.9);g.stroke();
      g.beginPath();g.moveTo(cx2+Math.cos(aa)*l*.55,cy2+Math.sin(aa)*l*.5);g.lineTo(cx2+Math.cos(aa+.5)*l*.75,cy2+Math.sin(aa+.5)*l*.68);g.stroke();}}
    else if(pat===2){g.beginPath();g.arc(x-r*.15,y+r*.1,r*.42,Math.PI*.2,Math.PI*1.7);g.stroke();g.beginPath();g.arc(x+r*.38,y-r*.2,r*.26,Math.PI*1.1,Math.PI*2.4);g.stroke();}
    else{for(var b=-1;b<=1;b++){g.beginPath();g.ellipse(x,y+b*r*.42,r*1.05,r*.22,-.25,0,Math.PI);g.stroke();}}g.restore();}
  /* rim shade, the window highlight and a small glint */
  var rg2=g.createRadialGradient(x,y,r*.65,x,y,r);rg2.addColorStop(0,"rgba(0,0,0,0)");rg2.addColorStop(1,"rgba(0,0,0,.35)");g.fillStyle=rg2;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
  g.fillStyle="rgba(255,255,255,.75)";g.beginPath();g.ellipse(x-r*.38,y-r*.42,r*.26,r*.15,-.7,0,TAU);g.fill();g.fillStyle="rgba(255,255,255,.35)";g.beginPath();g.arc(x+r*.42,y+r*.38,r*.08,0,TAU);g.fill();
  /* the cap: a little metal collar turned with the swing, and its loop */
  var cw=r*.42,ch=r*.26,ux=-Math.sin(ph),uy=-Math.cos(ph),cx3=x+ux*r*.98,cy3=y+uy*r*.98;g.save();g.translate(cx3,cy3);g.rotate(-ph);var cg=g.createLinearGradient(-cw/2,0,cw/2,0);cg.addColorStop(0,"#8a8f99");cg.addColorStop(.4,"#f2f4f8");cg.addColorStop(1,"#6d727c");
  g.fillStyle=cg;g.fillRect(-cw/2,-ch,cw,ch);g.strokeStyle="rgba(230,232,238,.9)";g.lineWidth=Math.max(.5,r*.06);g.beginPath();g.arc(0,-ch-r*.1,r*.11,0,TAU);g.stroke();g.restore();}
/* a soft glow whose brightness falls away smoothly, like light rather than a disc */
function xmGlow(q,r,col,a){if(a<=0||r<=0)return;var gr=g.createRadialGradient(q[0],q[1],0,q[0],q[1],r),c="rgba("+col+",";gr.addColorStop(0,c+a+")");gr.addColorStop(.2,c+(a*.6)+")");gr.addColorStop(.45,c+(a*.22)+")");gr.addColorStop(.7,c+(a*.06)+")");gr.addColorStop(1,c+"0)");g.fillStyle=gr;g.beginPath();g.arc(q[0],q[1],r,0,TAU);g.fill();}
function xmGlowDot(q,r,col,a){var gr=g.createRadialGradient(q[0],q[1],0,q[0],q[1],r);gr.addColorStop(0,"rgba("+col+","+a+")");gr.addColorStop(1,"rgba("+col+",0)");g.fillStyle=gr;g.beginPath();g.arc(q[0],q[1],r,0,TAU);g.fill();}
/* growth curves */
function xmSS(a,b,x){x=clamp((x-a)/(b-a),0,1);return x*x*x*(x*(x*6-15)+10);}
/* how it grows (Eric, 19 Dec 2026: "start as a little stump", then "the tree is growing in a cheap way, i want real nice growth"), the way a
   fir grows rather than a cone being scaled up:
   0 to .9 s     a stump pushes up out of the floor through a ring of broken earth;
   .4 to 6.4 s   the leader (the top shoot) climbs from the stump to full height, slow, quick, slow, a bright bud at its tip;
   as it climbs  each of the seven whorls buds where the leader has just passed and grows outwards for 3 s, easing in and out, its tips first pointing up
                 like new shoots and bowing down under their own length as they reach it, glinting while new; the tips are of uneven length,
                 needles sprouting along the branches as they lengthen; lower whorls start first, so the tree fills out from the bottom up;
   .2 to 8 s     it turns 1.25 times, slowly, easing in and out (it used to turn 2.75 times and felt jerky), and is still before any decoration goes on (they used to ride the turn round it) */
/* seven whorls, bottom to top: base height, apex height, radius, branch tips (Eric, 19 Dec 2026: "even nicer modelled") */
var XTIER=[[.4,1.55,1.38,13],[.92,2.08,1.2,12],[1.45,2.6,1.02,11],[1.98,3.12,.84,10],[2.5,3.62,.66,8],[3.02,4.12,.48,7],[3.55,4.62,.3,5]];
var XTS=[];function xmLead(e){return .55+(4.62-.55)*xmSS(.4,6.4,e);}
function xmTiers(e){var H=xmLead(e);XTS.length=0;for(var i=0;i<XTIER.length;i++){var q=XTIER[i],bt=.4+6*xmInv((q[0]+.55*(q[1]-q[0])-.55)/(4.62-.55)),u=(e-bt)/3,gr=xmSS(0,1,u*.85+.15*Math.sqrt(clamp(u,0,1))),o=xmSS(0,.35,u);
  XTS.push({zb:q[0],za:Math.min(q[1],H),r:q[2]*gr,R:q[2],n:q[3],g:gr,u:u,o:o,end:bt+3});}return H;}
/* when the leader passes a height (fraction of its climb): the inverse of smootherstep, found by bisection */
function xmInv(f){f=clamp(f,0,1);var a=0,b=1;for(var k=0;k<24;k++){var m=(a+b)/2,v=m*m*m*(m*(m*6-15)+10);if(v<f)a=m;else b=m;}return (a+b)/2;}
/* the outermost surface of the tree at a height, as it is now, for the lights */
function xmEnv(z){var r=0;for(var i=0;i<XTS.length;i++){var q=XTS[i];if(q.o>0&&z>=q.zb&&z<=q.za)r=Math.max(r,q.r*(q.za-z)/(q.za-q.zb));}return r;}
function xmasDraw(t){if(!XM||XM.t0===null)return;var e=T-XM.t0,i,j,k;
  unclip();pf=-1;if(DS!==null){var pi=PCS.indexOf(pcAt(XT.x,XT.y));if(pi>=0)PS(pi);}
  if(e<0)return;var H=xmTiers(e),sc=1,th=XROT*xmSS(.2,8,e),stump=xmBack(clamp(e/.9,0,1));
  var Q=function(dx,dy,z){return P(XT.x+dx*XS,XT.y+dy*XS,z*XS);},dep=function(dx,dy){return dx+dy;};
  g.save();g.lineJoin="round";g.lineCap="round";
  /* the floor under it: a glow where it breaks through, then the lights' soft red pool */
  var fg=.13+.35*(1-sm(5,10,e))*sm(0,.6,e),C0=P(XT.x,XT.y,0);g.save();g.globalCompositeOperation="lighter";g.setTransform(dpr,0,0,dpr*.58,0,C0[1]*dpr*.42);xmGlowDot(C0,s*XS*(.5+1.9*xmSS(0,7,e)),RED,fg);g.restore();
  if(e<2.2){var ru=e/2.2;st(.7*(1-ru),false,1);g.beginPath();for(k=0;k<=24;k++){var ak=k/24*TAU,rr0=(.2+.55*Math.sqrt(ru))*(1+.12*Math.sin(k*2.7)),pq=Q(rr0*Math.cos(ak),rr0*Math.sin(ak),0);if(k)g.lineTo(pq[0],pq[1]);else g.moveTo(pq[0],pq[1]);}g.stroke();}
  /* presents: each drops in, lands, squashes and springs back, and settles */
  var pres=function(front){for(var q=0;q<XPRES.length;q++){var b=XPRES[q],cx=b[0]+b[2]/2,cy=b[1]+b[3]/2;if((dep(cx,cy)>-.3)!==front)continue;var t0=10.4+q*.32,u=(e-t0)/.42;if(u<=0)continue;
    var z=u<1?(1-u*u)*1.3:0,la=e-t0-.42,sq=u<1?-.08*u:.22*Math.exp(-7*la)*Math.cos(16*la),W0=b[2]*XS,D0=b[3]*XS,H0=b[4]*XS,w=W0*(1+sq*.5),d=D0*(1+sq*.5),h=H0*(1-sq);
    var x0=XT.x+cx*XS-w/2,y0=XT.y+cy*XS-d/2;g.globalAlpha=Math.min(1,u*4);st(.95,false,1.1);box(x0,y0,z,w,d,h,0);
    st(.95,true,1.6);line(P(x0+w/2,y0,z+h),P(x0+w/2,y0+d,z+h));line(P(x0,y0+d/2,z+h),P(x0+w,y0+d/2,z+h));
    line(P(x0+w/2,y0+d,z),P(x0+w/2,y0+d,z+h));line(P(x0+w,y0+d/2,z),P(x0+w,y0+d/2,z+h));
    var tc=P(x0+w/2,y0+d/2,z+h),bw=s*XS*.09*xmBack(clamp((u-.6)/.8,0,1));if(bw>0){g.beginPath();g.ellipse(tc[0]-bw*.9,tc[1]-bw*.45,bw,bw*.5,-.4,0,TAU);g.ellipse(tc[0]+bw*.9,tc[1]-bw*.45,bw,bw*.5,.4,0,TAU);g.stroke();}g.globalAlpha=1;}};
  pres(false);
  /* the stump, then the leader climbing from it with a bright bud at its tip */
  var tk=.16/1.414*(.6+.4*xmSS(.4,6.4,e)),tz=.55*stump,a1=Q(-tk,tk,0),a2=Q(tk,-tk,0),b1=Q(-tk,tk,tz),b2=Q(tk,-tk,tz);g.fillStyle="#050506";path([a1,a2,b2,b1],true);g.fill();st(.9,false,1.1);line(a1,b1);line(a2,b2);
  var cap=[];for(k=0;k<16;k++){var ac=k/16*TAU;cap.push(Q(tk*1.414*Math.cos(ac),tk*1.414*Math.sin(ac),tz));}path(cap,true);g.fill();st(.6,false,.9);g.stroke();
  if(e>.4){st(.9,false,1.3);line(Q(0,0,tz),Q(0,0,H));}
  /* the whorls, bottom to top. Each is a fan of drooping branches round the trunk: every branch arches up from the trunk and bows down to its
     tip, and the edge runs through the gaps between tips in soft rounded lobes that hang at each branch, so the outline is a fir's, not a saw (Eric, 19 Dec 2026: "less jagged").
     Each piece of the fan is filled so a whorl hides what is behind it. Baubles hang from the front tips and pop on once it has grown */
  var bi=0,QC=function(p0,c,p1){g.moveTo(p0[0],p0[1]);g.quadraticCurveTo(c[0],c[1],p1[0],p1[1]);};
  for(i=0;i<XTS.length;i++){var TS=XTS[i],nb=Math.ceil(TS.n/2);if(TS.o<=0){bi+=nb;continue;}var zb=TS.zb,za=TS.za,R=TS.R,gr=TS.g,n=TS.n,rot=th+i*.41,tips=[],vals=[],A=Q(0,0,za),up=1-gr,rg=R*gr;
    for(j=0;j<n;j++){var a=rot+(j+.22*(rnd(i*17+j*3.1)-.5))/n*TAU,ln2=.88+.22*rnd(i*31+j*7.7),rr=rg*ln2,tz=zb+(za-zb)*.8*up-.12*R*ln2*gr*gr;
      tips.push([rr*Math.cos(a),rr*Math.sin(a),tz]);}
    for(j=0;j<n;j++){var t1=tips[j],t2=tips[(j+1)%n],mx=(t1[0]+t2[0])/2,my2=(t1[1]+t2[1])/2,mr=Math.hypot(mx,my2)||1e-6,vr=mr*.84;vals.push([mx/mr*vr,my2/mr*vr,(t1[2]+t2[2])/2+.1*R*gr]);}
    var pt=tips.map(function(q){return Q(q[0],q[1],q[2]);}),pv=vals.map(function(q){return Q(q[0],q[1],q[2]);}),tl=[];
    /* the lowest point of each lobe, where the branch ends and a bauble hangs: halfway along the curve */
    for(j=0;j<n;j++){var v0=vals[(j+n-1)%n],v1=vals[j],tq0=tips[j];tl.push([.25*v0[0]+.5*tq0[0]+.25*v1[0],.25*v0[1]+.5*tq0[1]+.25*v1[1],.25*v0[2]+.5*tq0[2]+.25*v1[2]]);}
    var pl=tl.map(function(q){return Q(q[0],q[1],q[2]);});
    /* the pieces of the fan, one per branch, painted from the back to the front, each filled, its seams sealed in black, and its stretch of
       edge drawn in white straight after, so a nearer piece hides exactly what it covers of the ones behind: the edge of the whorl is whole all
       the way round, round the back too where it shows (Eric, 19 Dec 2026: "flashing jaggedy lines" as it grows; the back of the edge was
       faded out by a guess, so the side lines ended in mid air and the edge came and went) */
    var ord=[];for(j=0;j<n;j++)ord.push(j);ord.sort(function(x,y){return dep(tl[x][0],tl[x][1])-dep(tl[y][0],tl[y][1]);});
    g.globalAlpha=TS.o;
    for(var oi=0;oi<n;oi++){j=ord[oi];var vp=pv[(j+n-1)%n],vn=pv[j];g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(vp[0],vp[1]);g.quadraticCurveTo(pt[j][0],pt[j][1],vn[0],vn[1]);g.closePath();g.fillStyle="#050506";g.fill();
      g.strokeStyle="#050506";g.lineWidth=1.3;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(A[0]+(vp[0]-A[0])*.95,A[1]+(vp[1]-A[1])*.95);g.moveTo(A[0],A[1]);g.lineTo(A[0]+(vn[0]-A[0])*.95,A[1]+(vn[1]-A[1])*.95);g.stroke();
      st(.95,false,1.15);g.beginPath();QC(vp,pt[j],vn);g.stroke();}
    /* the two sides, from the top down to where the edge turns away from us: the hull of the edge sampled finely along every lobe, so they
       slide smoothly as it turns and always end on the drawn edge */
    var sil=[A];for(j=0;j<n;j++){var c0=pv[(j+n-1)%n],c1=pt[j],c2=pv[j];for(var sq=0;sq<8;sq++){var uq=sq/8,a0=(1-uq)*(1-uq),a1=2*uq*(1-uq),a2=uq*uq;sil.push([a0*c0[0]+a1*c1[0]+a2*c2[0],a0*c0[1]+a1*c1[1]+a2*c2[1]]);}}
    var hl=xmHull(sil),ai=hl.indexOf(A);st(.95,false,1.15);if(ai>=0){line(A,hl[(ai+1)%hl.length]);line(A,hl[(ai+hl.length-1)%hl.length]);}
    /* branches on the front: arching out from the trunk and bowing to the tip, feathered with needles that sprout as they lengthen, a little
       fan of needles at each tip */
    var nd=xmSS(.15,.9,gr);g.save();path(hl,true);g.clip();   /* the branches and their needles stay inside the whorl's outline */
    for(j=0;j<n;j++){var tq=tl[j],wb=xmSS(.02,.42,dep(tq[0],tq[1])/(rg+1e-6));if(wb<=0)continue;g.globalAlpha=TS.o*wb;var B0=[0,0,za-.04],BC=[tq[0]*.55,tq[1]*.55,za-(za-tq[2])*.12+.04*R],pb=Q(B0[0],B0[1],B0[2]),pc=Q(BC[0],BC[1],BC[2]);
      st(.45,false,.85);g.beginPath();QC(pb,pc,pl[j]);g.stroke();
      if(nd>0){var hx=-tq[1],hy=tq[0],hn=Math.hypot(hx,hy)||1,ox=tq[0]/(Math.hypot(tq[0],tq[1])||1),oy=tq[1]/(Math.hypot(tq[0],tq[1])||1);hx/=hn;hy/=hn;st(.22*nd,false,1);   /* needles a touch wider and fainter: a hairline shimmers as it turns */g.beginPath();
        for(var f2=.28;f2<.97;f2+=.09){var w0=(1-f2)*(1-f2),w1=2*f2*(1-f2),w2=f2*f2,px=w0*B0[0]+w1*BC[0]+w2*tq[0],py=w0*B0[1]+w1*BC[1]+w2*tq[1],pz=w0*B0[2]+w1*BC[2]+w2*tq[2],nl=.085*R*nd*(1.15-f2*.5),P0=Q(px,py,pz);
          for(var sd=-1;sd<=1;sd+=2){var P1=Q(px+ox*nl*.75+hx*nl*sd,py+oy*nl*.75+hy*nl*sd,pz-nl*.45);g.moveTo(P0[0],P0[1]);g.lineTo(P1[0],P1[1]);}}g.stroke();
        st(.55*nd,false,.8);g.beginPath();for(var fa=-1;fa<=1;fa++){var fl3=.07*R*nd,P2=Q(tq[0]+ox*fl3+hx*fl3*.6*fa,tq[1]+oy*fl3+hy*fl3*.6*fa,tq[2]-fl3*.3);g.moveTo(pl[j][0],pl[j][1]);g.lineTo(P2[0],P2[1]);}g.stroke();}
      if(TS.u>0&&TS.u<1.4){var gl=(1-xmSS(.4,1.4,TS.u))*xmSS(0,.3,TS.u)*.7;g.save();g.globalCompositeOperation="lighter";xmGlow(pl[j],s*XS*.08,LINE,gl);g.restore();}}
    g.restore();g.globalAlpha=1;
    for(k=0;k<n;k++){if((i+k)%2)continue;var my=bi++,q=tl[k];if(i===0)continue;   /* no baubles on the lowest whorl (Eric, 20 Dec 2026) */if(dep(q[0],q[1])<-.25*rg)continue;var ta=Math.max(8.4+my*.15,TS.end+.4),la2=e-ta,u2=clamp(la2/.4,0,1);if(u2<=0)continue;
      var bs=xmBack(u2),br=(.085+.05*rnd(my*3.3))*s*XS*bs,tp2=pl[k],L=s*XS*(i===0?.04:i===1?.08:.12),ph=.3*Math.exp(-3.5*la2)*Math.sin(8*la2+.3)+.03*Math.sin(t*1.3+my),bc=[tp2[0]+Math.sin(ph)*(L+br),tp2[1]+Math.cos(ph)*(L+br)];
      /* shorter strings on the two lowest whorls (Eric, 20 Dec 2026: the lowest hung too low) */st(.6,false,.8);line(tp2,[bc[0]-Math.sin(ph)*br*1.15,bc[1]-Math.cos(ph)*br*1.15]);xmBauble(bc,br,ph,my);
      if(la2<.55){var fk=la2/.55;for(var sp=0;sp<6;sp++){var sa=sp/6*TAU+my,sdd=br*(1.2+2.8*fk);fl(.9*(1-fk),sp%2===0);g.beginPath();g.arc(bc[0]+Math.cos(sa)*sdd,bc[1]+Math.sin(sa)*sdd,Math.max(.8,s*XS*.012),0,TAU);g.fill();}}}}
  /* the bud at the leader's tip while it climbs */
  if(e>.3&&e<7.2){var bud=Q(0,0,H),bk=sm(.3,.8,e)*(1-sm(6.4,7.2,e));g.save();g.globalCompositeOperation="lighter";xmGlowDot(bud,s*XS*.16,LINE,.7*bk);g.restore();fl(.95*bk,false);g.beginPath();g.arc(bud[0],bud[1],Math.max(1.2,s*XS*.03),0,TAU);g.fill();}
  /* the tinsel (Eric, 19 Dec 2026, after his reference): one long silver garland wound round the whole tree from the foot to near the top,
     lying on the branches in gentle swags; it finishes near the top, round the back of the tree, out of sight (Eric, 19 Dec 2026: first
     it stopped on the side, then it ended on the front; now he wants the end hidden behind the tree at the top), its end tapering. It is a thick fuzzy rope of fine silver strands, each strand its own length, direction and shine,
     catching the light slowly; it winds itself on from the bottom up once the tree is still (7.7 to 9.3 s), and fades round the back */
  var tk2=xmSS(7.7,9.3,e);if(tk2>0){var NT=520,TT=3.4,th2=th+Math.PI*1.25-XROT-TT*TAU,sl=s*XS,pts2=[];
    for(k=0;k<=NT;k++){var u=k/NT;if(u>tk2)break;var an=th2+u*TAU*TT,sw=Math.abs(Math.sin(an*2.5)),z=.5+u*3.8-.07*sw,rr=xmEnv(z)*1.05+.02,dx=rr*Math.cos(an),dy=rr*Math.sin(an),f=(Math.cos(an)+Math.sin(an))*.7071;
      pts2.push({p:Q(dx,dy,z),w:xmSS(-.2,.25,f)*Math.min(1,(tk2-u)*30+.2),k:k});}
    /* the rope's body: a soft silver band under the strands */
    g.save();g.lineCap="round";for(k=1;k<pts2.length;k++){var A2=pts2[k-1],B2=pts2[k],w2=Math.min(A2.w,B2.w);if(w2<=0)continue;g.strokeStyle="rgba(150,156,170,"+(.55*w2)+")";g.lineWidth=sl*.065;g.beginPath();g.moveTo(A2.p[0],A2.p[1]);g.lineTo(B2.p[0],B2.p[1]);g.stroke();}
    /* the strands, in three shades so they are drawn as three paths */
    var SH=["165,170,182","210,214,224","245,247,252"],L2=sl*.058;for(var b2=0;b2<3;b2++){g.lineWidth=Math.max(.6,sl*.008);for(var al=0;al<2;al++){g.beginPath();var any=false;
      for(k=0;k<pts2.length;k++){var q3=pts2[k];if(q3.w<=.5)continue;for(var m=0;m<4;m++){var id=q3.k*4+m;if(Math.floor(rnd(id*1.37+.11)*3)!==b2)continue;var ga=.6+.4*Math.sin(t*.9+id*.77);if((ga>.8)!==(al===1))continue;
        var dir=rnd(id*2.13+.5)*TAU,ln4=L2*(.5+.7*rnd(id*.91+.3))*Math.min(1,(NT-q3.k)/14+.35);g.moveTo(q3.p[0],q3.p[1]);g.lineTo(q3.p[0]+Math.cos(dir)*ln4,q3.p[1]+Math.sin(dir)*ln4*.9);any=true;}}
      if(any){g.strokeStyle="rgba("+SH[b2]+","+(al?.95:.6)+")";g.stroke();}}}
    /* a few glints that come and go slowly along it */
    g.globalCompositeOperation="lighter";for(k=0;k<pts2.length;k+=9){var q4=pts2[k];if(q4.w<=.3)continue;var gl2=Math.pow(Math.max(0,Math.sin(t*.8+q4.k*1.91)),6)*q4.w;if(gl2<.05)continue;xmGlow(q4.p,sl*.07,"240,244,255",.55*gl2);}
    g.restore();}
  /* the lights: once the tree is still, a faint red string fades in round it and the lights come on one by one from the bottom up with a flash,
     then twinkle (Eric, 19 Dec 2026: the decorations swirled round it as it turned) */
  var gk=sm(7.8,8.6,e);if(gk>0){var NB=36,prev=null;st(.5*gk,true,1);g.beginPath();
    for(k=0;k<=160;k++){var u=k/160,z0=.6+u*3.75,rr2=xmEnv(z0)*1.02,an=th+u*TAU*3.2,dx2=rr2*Math.cos(an),dy2=rr2*Math.sin(an),p3=Q(dx2,dy2,z0-.04);
      if(rr2>0&&dep(dx2,dy2)>.05*rr2){if(prev)g.lineTo(p3[0],p3[1]);else g.moveTo(p3[0],p3[1]);prev=p3;}else prev=null;}g.stroke();
    /* each light: a wide soft halo, a brighter glow and a hot core, the falloff smooth (xmGlow); they swell on with a soft flash and then
       breathe slowly, never going dark (Eric, 19 Dec 2026: "glow a bit more and nicer and smoother"); the lit tree gives off a faint red warmth */
    g.save();g.globalCompositeOperation="lighter";var TC=Q(0,0,2.2);xmGlow(TC,s*XS*2.3,RED,.09*sm(8.2,10.6,e));
    for(k=0;k<NB;k++){var u3=(k+.5)/NB,lb=e-(8.2+2.2*u3);if(lb<=0)continue;var z1=.6+u3*3.75,rr3=xmEnv(z1)*1.02,an3=th+u3*TAU*3.2,dx3=rr3*Math.cos(an3),dy3=rr3*Math.sin(an3);if(rr3<=0||dep(dx3,dy3)<=.05*rr3)continue;
      var pop=xmSS(0,.45,lb),fls=Math.exp(-lb*3.2)*pop,p4=Q(dx3,dy3,z1-.04),tw=.78+.22*Math.sin(t*1.5+k*2.39)*Math.sin(t*.53+k*1.1),col=k%2?LINE:RED;
      xmGlow(p4,s*XS*.36*(1+.8*fls)*pop,col,.22*tw*pop+.14*fls);xmGlow(p4,s*XS*.14*(1+fls)*pop,col,(.7*tw+.3*fls)*pop);
      xmGlow(p4,s*XS*.045*pop,"255,255,255",(.7+.3*tw)*pop);}g.restore();}
  /* the star (Eric, 19 Dec 2026: better modelled, gold, not the accent): a bevelled five-pointed star of gold, each point two facets, lit and
     shaded, the light moving across them as it turns, on a little gold cap on the tip of the tree. It pops on at 12 s spinning a turn as it grows,
     settles, and starts to shine at 13 s, with the song */
  var su=clamp((e-12)/.6,0,1);if(su>0){var sz=(4.62+.3)*sc,SC=Q(0,0,sz),SR=s*XS*.42*sc*xmBack(su),sh=sm(13,XSONG[xmSong()].hit-.15,e),pl=1+.05*Math.sin(t*3.1)*sh,spin=(1-outCubic(su))*TAU+.12*Math.sin(t*.7)*sh,cs=Math.cos(spin),pts=[],gd=function(c,a){return "rgba("+c+","+a+")";};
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
