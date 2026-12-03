"use strict";
/* destroy: the recorded destruction and the fall sound */
var sgGain=null,sgSrc=null;
function destroySound(){if(!AC||AC.state!=="running")return;var n=AC.currentTime,i;
  // the song winds down like a record losing power
  if(sgSrc){sgSrc.playbackRate.setValueAtTime(1,n+2.2);sgSrc.playbackRate.linearRampToValueAtTime(.2,n+3.5);}if(sgGain){sgGain.gain.cancelScheduledValues(n);sgGain.gain.setValueAtTime(.34,n+2.2);sgGain.gain.linearRampToValueAtTime(0,n+3.6);}
  // a steady rumble made on the spot from filtered noise: it swells with the tremor and dies away at the end
  var len=AC.sampleRate*2,buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0),v=0;for(i=0;i<len;i++){v+=(RND()*2-1-v)*.06;d[i]=v*3;}
  var src=AC.createBufferSource(),lp=AC.createBiquadFilter(),gn=AC.createGain();
  src.buffer=buf;src.loop=true;lp.type="lowpass";lp.frequency.value=140;gn.gain.value=0;src.connect(lp);lp.connect(gn);gn.connect(master);src.start();
  gn.gain.setValueAtTime(0,n);gn.gain.linearRampToValueAtTime(.3,n+2.5);gn.gain.linearRampToValueAtTime(.42,n+12);
  gn.gain.setTargetAtTime(0,n+19.5,.8);src.stop(n+26);
  dsN0=n;dsMix();}
/* the recorded destruction. Loading starts as "des" is typed. What plays:
   - one of five takes of a building coming down, as the bed under everything: each builds for about ten seconds and is loudest as the main slabs go
   - spring snaps as the buttons and the 3D shape lose their hold, and as each escalator first sags
   - metal crunches, picked at random, as each length of escalator tears off and as each slab lets go; a couple of the slabs get the big crash instead
   - a crunch, sized to the object, the moment anything that topples actually lands; a small one when a hinge tears
   Which take, which recording goes with which event, the pitch, the level and where it sits left to right are all drawn afresh, so no two runs sound alike. */
var DSH={crushA:.06,crushB:.19,crushC:.36,crushD:.09,crushE:.1,crash:.23,spring1:.03,spring2:.09,spring3:.01,spring4:.03,spring5:.05,jump:.053,snap:.064,grab:0,tight:0,creak1:0,creak2:0,creak3:0,glove1:0,glove2:0,glove3:0,glove4:0,gslow1:0,gslow2:0,gslow3:0,gdeb1:0,gdeb2:0,rock1:0,rock2:0,rock3:0,rock4:0,rock5:0,sword:.294,hit2:.136,boom:.137,bighit:.005,fallsp:0,splat:0,boom1:0},dsTake=1+((RND()*5)|0),dsN0=0,dsLoaded=false,dsMixed=false;
function dsLoad(){if(dsLoaded||!AC)return;dsLoaded=true;var ps=[loadSnd("col"+dsTake)];for(var k in DSH)ps.push(loadSnd(k));Promise.all(ps).then(function(){if(DS!==null)dsMix();});}
function dsHit(name,when,gain,pan,rate){var b=snd[name];if(!AC||!b||AC.state!=="running")return;var src=AC.createBufferSource(),gn=AC.createGain(),t=Math.max(AC.currentTime,when-(DSH[name]||0)/(rate||1)),off=Math.max(0,(AC.currentTime-(when-(DSH[name]||0)))*(rate||1));
  if(off>b.duration-.1)return;src.buffer=b;src.playbackRate.value=rate||1;gn.gain.value=gain;src.connect(gn);if(AC.createStereoPanner){var pn=AC.createStereoPanner();pn.pan.value=clamp(pan||0,-1,1);gn.connect(pn);pn.connect(wxBus);}else gn.connect(wxBus);src.start(t,off);}
function panOf(x,y){return clamp((x-y-3)/16,-.85,.85);}
function dsMix(){if(dsMixed||!AC||AC.state!=="running"||!snd.crushB)return;dsMixed=true;var n=dsN0,b=snd["col"+dsTake],i,pc;
  if(b){var src=AC.createBufferSource(),gn=AC.createGain(),st2=Math.max(AC.currentTime,n+.4),off=Math.max(0,AC.currentTime-(n+.4));src.buffer=b;gn.gain.value=0;gn.gain.setValueAtTime(0,st2);gn.gain.linearRampToValueAtTime(.62,st2+.9);gn.gain.setValueAtTime(.62,n+19.2);gn.gain.linearRampToValueAtTime(0,n+23);src.connect(gn);gn.connect(master);if(off<b.duration-1)src.start(st2,off);}
  var sp=function(){return "spring"+(1+((RND()*5)|0));},cr=["crushA","crushB","crushC","crushD","crushE"],small=["crushB","crushD","crushE"];
  [R(.26,.4)].forEach(function(d){dsHit(sp(),n+3.3+d,R(.3,.5),R(-.5,.5),R(.82,1.2));});                                                    // the buttons and the shape let go
  ESEG.forEach(function(a,e){dsHit(sp(),n+a[0].sag,.5,e?.5:-.6,R(.7,.9));dsHit("crushB",n+a[0].sag+.05,R(.3,.45),e?.5:-.6,R(.8,1));
});   /* each length's crash is sounded when it actually goes (floorPieces) */
  /* the floor cracking. The first hairlines are thin glass ticks from here and there. Then each slab has its own build-up, placed where that slab is:
     stone splitting as its cracks start to run, glass creaking under strain over the top of it, a second sharper split as the break closes round it,
     and a rattle of fragments just before it goes. Pitches and gaps are different every time, so the layers never line up the same way twice. */
  var rk=function(){return "rock"+(1+((RND()*5)|0));},gsl=function(){return "gslow"+(1+((RND()*3)|0));},gdb=function(){return "gdeb"+(1+((RND()*2)|0));};
  /* (no glass at the start: the first seconds are the tremor alone. Glass is heard only when something really cracks: structure.js) */
  /* each slab's own cracking and its crash are no longer scheduled here: they are sounded as its edges actually crack and when it actually goes (structure.js) */
  ESEG.forEach(function(a,e){dsHit(rk(),n+a[0].sag+.02,R(.4,.55),e?.5:-.6,R(1,1.3));});

}
function fallSound(){var b=snd.fallsp;if(!AC||!b||AC.state!=="running")return;var n=AC.currentTime,src=AC.createBufferSource(),dry=AC.createGain(),dl=AC.createDelay(1),fb=AC.createGain(),wet=AC.createGain();
  src.buffer=b;dry.gain.setValueAtTime(.17,n);dry.gain.linearRampToValueAtTime(.1,n+7);   /* (halved, 2 Dec 2026) */
  dl.delayTime.value=.31;fb.gain.setValueAtTime(.2,n);fb.gain.linearRampToValueAtTime(.8,n+6.5);wet.gain.setValueAtTime(.05,n);wet.gain.linearRampToValueAtTime(.48,n+6.5);
  src.connect(dry);dry.connect(master);src.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(master);src.start();
  // and a very long way down, just as that dies away, he lands: dull, small, and ringing round whatever is down there
  var sb=snd.splat;if(sb){var w=n+4.3,s2=AC.createBufferSource(),lp=AC.createBiquadFilter(),g2=AC.createGain(),d2=AC.createDelay(1.5),f2=AC.createGain(),w2=AC.createGain(),d3=AC.createDelay(1.5),w3=AC.createGain();
    s2.buffer=sb;lp.type="lowpass";lp.frequency.value=1500;g2.gain.value=.55;d2.delayTime.value=.47;f2.gain.value=.4;w2.gain.value=.26;d3.delayTime.value=.83;w3.gain.value=.12;
    s2.connect(lp);lp.connect(g2);g2.connect(master);g2.connect(d2);d2.connect(f2);f2.connect(d2);d2.connect(w2);w2.connect(master);g2.connect(d3);d3.connect(w3);w3.connect(master);s2.start(w);var b1=snd.boom1;if(b1){var s3=AC.createBufferSource(),g3=AC.createGain();s3.buffer=b1;g3.gain.value=.6;s3.connect(g3);g3.connect(master);g3.connect(d2);s3.start(Math.max(n,w-.11));}
    try{src.stop(w+.004);}catch(_){}dry.gain.cancelScheduledValues(n);dry.gain.setValueAtTime(.34,n);dry.gain.setValueAtTime(0,w+.004);wet.gain.cancelScheduledValues(n);wet.gain.setValueAtTime(.05,n);wet.gain.linearRampToValueAtTime(.4,w);wet.gain.setValueAtTime(0,w+.004);fb.gain.cancelScheduledValues(n);fb.gain.setValueAtTime(.2,n);fb.gain.linearRampToValueAtTime(.75,w);fb.gain.setValueAtTime(0,w+.004);}}
function dsDry(name,gain,rate){var b=snd[name];if(!AC||!b||AC.state!=="running")return;var src=AC.createBufferSource(),gn=AC.createGain();src.buffer=b;src.playbackRate.value=rate||1;gn.gain.value=gain;src.connect(gn);gn.connect(master);src.start();}
function dsNow(name,gain,x,y,rate){dsHit(name,AC?AC.currentTime+(DSH[name]||0):0,gain,panOf(x,y),rate);}
