"use strict";
/* loop(): frame timing, quality steps, sub-stepping */
var t0=performance.now(),lastT=0,loopPrev=0;
function loop(now){if(DS!==null&&loopPrev){var slow=HERO.mode==="leap"?1-.58*sm(.18,.32,HERO.lu||0):HERO.mode==="hang"&&T-HERO.ht<.5?.34+.66*(T-HERO.ht)/.5:1;if(ROPE&&ROPE.snap&&T-ROPE.snap<1.1)slow=.22+.78*Math.pow((T-ROPE.snap)/1.1,3);t0+=Math.min(100,now-loopPrev)*(1-slow);simSlow=slow;}else simSlow=1;loopPrev=now;   // the leap for the rope: the take-off at full speed, then, the moment he is off the ground, it eases quickly into slow motion
  t0+=cutHold(now);   /* "cut": the clock is held (secrets.js) */
  var ms=now-t0,t=ms/1000,fdt=t-lastT;T=t;
  // every second and a half, check the frame rate; if the device is struggling, step the quality down (sharpness first, then glows)
  // (judged only by how long each frame takes to draw. Not by the frame rate: a hidden or background tab, a throttled window or a 30 Hz screen
  // gets few frames without being slow, and used to drop the room to its lowest quality for the rest of the visit)
  var cnt=fdt<.1&&!document.hidden;if(cnt){fN++;fT+=fdt;if(fT>=1.5){var fps=fN/fT,work=fW/fN;fN=0;fT=0;fW=0;if(work>12){if(dprCap>1.5){dprCap=1.5;resize();}else if(dprCap>1){dprCap=1;resize();}else lite=true;}}}
  var rem7=Math.min(.25,Math.max(0,fdt));lastT=t;var rest=TOUCH&&DS===null&&(shown||vidOn);   /* phones and tablets: while a panel or a film is open the room stands still and is not drawn, so iPhone has all its power for scrolling and the film (Eric, 4 Dec 2026: the panel scrolling kept freezing) */
  if(DS!==null){t=simFrame(rem7);T=t;}else if(!rest)step(Math.min(.05,rem7));xmasTick();if(!rest)draw(t);cutUI(now);   /* destroy runs on its own fixed clock (destroy/clock.js) */
  soundFrame();if(cnt)fW+=performance.now()-now;requestAnimationFrame(loop);}

