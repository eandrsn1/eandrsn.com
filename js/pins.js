"use strict";
/* the Work / About / Instagram buttons pinned into the scene */
var pinEls={};[].forEach.call(document.querySelectorAll("#pins .pin"),function(el){pinEls[el.dataset.k]=el;
  el.addEventListener("pointerenter",function(){hotPin=el.dataset.k;checkWork();});el.addEventListener("pointerleave",function(e){if(el.dataset.k!=="work")otherPinAt=performance.now();if(DS===null&&overWhat(e)===el.dataset.k)setHot(el.dataset.k);hotPin=null;checkWork();});   /* off the button straight onto its own thing in the room (the Work button onto the big screen): the hover carries on, so no second sound (Eric, 4 Dec 2026). Off into empty room it ends, and coming back starts it again */
  el.addEventListener("focus",function(){hotPin=el.dataset.k;checkWork();});el.addEventListener("blur",function(){hotPin=null;checkWork();});});
function measure(){for(var k in pinEls)pinEls[k]._w=pinEls[k].offsetWidth;}
function place(k,from,to,ground,ground2){
  var el=pinEls[k];if(ground&&pinFall(k,el,to,ground,ground2,clamp(T-dsPrev,0,.05)))return;el._amp=(el._amp||0)+((hot===k&&!reduce?1:0)-(el._amp||0))*.14;var fb=Math.sin(T*3.2)*3*el._amp,x=to[0],y=to[1]+fb,hwid=(el._w||el.offsetWidth)/2;
  if(!panMode)x=clamp(x,8+hwid,W-8-hwid);
  st(.9,true);g.setLineDash([2,4]);g.lineDashOffset=-T*14;line(from,[x,y]);g.setLineDash([]);g.lineDashOffset=0;
  el.style.transform="translate("+x.toFixed(1)+"px,"+y.toFixed(1)+"px) translate(-50%,-100%)";
}

