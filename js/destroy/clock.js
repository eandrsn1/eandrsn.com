"use strict";
/* destroy: one clock and one stream of chance for the whole simulation.
   Everything physical (slabs, props, topplers, clips, the 3D shape, people, Eric, the rope) advances in simStep(), a fixed 1/120 s at a time,
   however fast or slowly the browser is drawing; draw() only draws. Chance inside the simulation comes from dRand, seeded per collapse (DSEED),
   so the same seed from the same starting room gives the same collapse. Things that only decorate (smoke, grit, which recording plays) take their
   chance from the browser instead (looseRand), so quality settings and the sound switch cannot change how the room falls.
   To replay a collapse: localStorage "ea-preview" {"dseed":12345}. */
var SIMH=1/120,simT=0,simAcc=0,simN=0,simSlow=1,DSEED=0,dsSt=0,NRND=RND;
function dRand(){dsSt=(dsSt+0x6D2B79F5)|0;var t=Math.imul(dsSt^(dsSt>>>15),1|dsSt);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;}
function looseRand(f){return function(){var k=RND;RND=NRND;try{return f.apply(this,arguments);}finally{RND=k;}};}
smk=looseRand(smk);puff=looseRand(puff);puffW=looseRand(puffW);gritAt=looseRand(gritAt);
impactCracks=looseRand(impactCracks);fxBurst=looseRand(fxBurst);fxPlume=looseRand(fxPlume);webCrack=looseRand(webCrack);   /* cracks added at an impact are drawn detail: how many numbers they use depends on the cracks already there, some of which the drawing adds */
dsNow=looseRand(dsNow);dsHit=looseRand(dsHit);dsDry=looseRand(dsDry);dsMix=looseRand(dsMix);destroySound=looseRand(destroySound);fallSound=looseRand(fallSound);dsLoad=looseRand(dsLoad);
destroy=(function(f){return function(){if(DS!==null)return;DSEED=roll.dseed!==undefined?roll.dseed|0:(NRND()*2147483647)|0;dsSt=DSEED;var k=RND;RND=dRand;try{f();}finally{RND=k;}if(DS!==null){simT=DS;simAcc=0;simN=0;}};})(destroy);
function simStep(h){h=h||SIMH;simT+=h;simN++;T=simT;var k=RND;RND=dRand;try{dsPan(h);if(!tlPause)tlClock+=h*.8;SBM=mesh;SBR=pose();quake(simT);if(TOPS.phd&&!TOPS.phd.pv&&simT-DS>TOPS.phd.t0)TOPS.phd.pv=[7+((tlClock+phOff)%12)+.5,5.7];ox=bx+pan+shkX;oy=by+shkY;step(h);}   /* the shake offset is set here too, so nothing in the simulation reads a value left over from the last drawn frame */finally{RND=k;}}
/* called once per drawn frame with the time that has passed; runs as many whole steps as fit and returns the time to draw */
/* It runs the NEAREST whole number of steps, carrying the rest (up to half a step either way) to the next frame. Taking only steps that fit
   whole made a 60 Hz frame run 1 step, then 3, then 2 (rounding, and frame times that wobble by a millisecond), and with nothing drawn
   between steps everything moving stuttered: falling floor, props, people (Eric, 4 Dec 2026: "glitchy floor bits"). The total stays exact. */
/* Slow motion (the leap, the catch, the snap; simSlow, set by loop.js) makes each step shorter instead of making steps rarer: at 60 Hz there
   are still two a frame. Rarer steps meant 0.4 to 0.8 steps a frame, so the picture moved on some frames and froze on others: a judder right
   through the leap and the snap. The fixed step's replay by seed holds at any steady frame rate; in slow motion steps follow the frames. */
function simFrame(fdt){var sl=clamp(simSlow||1,.05,1);simAcc+=Math.min(.25,Math.max(0,fdt))/sl;while(simAcc>=SIMH*.5){simAcc-=SIMH;simStep(SIMH*sl);}return simT;}
