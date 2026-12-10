"use strict";
/* the walkable grid and A* pathfinding */
/* ---------- the floor as the crowd understands it: a walkable grid ---------- */
var c=.5,NX=62,NY=38,walk=new Uint8Array(NX*NY);
var obs=[[0,0,5.7,7.1],[9.1,0,17.9,.9],[7.1,3.5,19.9,8.3],[3.3,6.6,6.75,8.5],[11.9,13.2,16.1,14.9],[13,14.7,14,15.7],[21.6,13.3,24.4,16.1],[27.5,8,30,9],[1.05,14.4,1.25,16],[2.35,14.4,2.55,16],[20.35,0,20.55,1.6],[21.55,0,21.75,1.6],[6.78,.6,8.22,1.85],[.3,9.72,.8,11.65],[2.55,9.44,3.63,11.93],[.25,8.55,.63,9.45],[1.2,10.235,1.65,11.135]];   /* ... and the DVD bookcase */   /* then the TV bench and the couch (10 Dec 2026) */   /* the last: the speaker, on the back edge between the green screen and the Work screen (Eric, 10 Dec 2026); before it was blocked here, people walked through it */
function inPoly(x,y){var k=false;for(var i=0,j=floor.length-1;i<floor.length;j=i++){var a=floor[i],b=floor[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])k=!k;}return k;}
(function(){for(var iy=0;iy<NY;iy++)for(var ix=0;ix<NX;ix++){var x=(ix+.5)*c,y=(iy+.5)*c,ok=inPoly(x,y)&&inPoly(x-.35,y)&&inPoly(x+.35,y)&&inPoly(x,y-.35)&&inPoly(x,y+.35);
  for(var k=0;ok&&k<obs.length;k++){var o=obs[k];if(x>o[0]-.15&&x<o[2]+.15&&y>o[1]-.15&&y<o[3]+.15)ok=false;}walk[ix+iy*NX]=ok?1:0;}})();
var dots=[];(function(){for(var x=1;x<31;x++)for(var y=1;y<18;y++)if(inPoly(x,y))dots.push([x,y]);})();
function wk(x,y){var ix=Math.floor(x/c),iy=Math.floor(y/c);return ix>=0&&iy>=0&&ix<NX&&iy<NY&&walk[ix+iy*NX]===1;}
function nearest(x,y){var ix=clamp(Math.floor(x/c),0,NX-1),iy=clamp(Math.floor(y/c),0,NY-1);if(walk[ix+iy*NX])return ix+iy*NX;
  var best=-1,bd=1e9;for(var dy=-6;dy<=6;dy++)for(var dx=-6;dx<=6;dx++){var nx=ix+dx,ny=iy+dy;if(nx<0||ny<0||nx>=NX||ny>=NY||!walk[nx+ny*NX])continue;
    var d=Math.hypot((nx+.5)*c-x,(ny+.5)*c-y);if(d<bd){bd=d;best=nx+ny*NX;}}return best;}
function los(a,b){var d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(d/.2));for(var k=0;k<=n;k++)if(!wk(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))return false;return true;}
// A* over the grid, then pull the route tight so they cut corners like people do
function findPath(ax,ay,bx2,by2,strict){   /* strict (the pets): never a straight line through anything. No route: an empty path; a goal inside furniture: the nearest open spot instead */
  var S=nearest(ax,ay),E=nearest(bx2,by2);if(S<0||E<0)return strict?[]:[[bx2,by2]];if(strict&&!wk(bx2,by2)){bx2=(E%NX+.5)*c;by2=(((E/NX)|0)+.5)*c;}
  var N=NX*NY,gs=new Float32Array(N),from=new Int32Array(N),cl=new Uint8Array(N),open=[S],i,found=false;
  for(i=0;i<N;i++){gs[i]=1e9;from[i]=-1;}gs[S]=0;var ex=E%NX,ey=(E/NX)|0;
  while(open.length){
    var bi=0,bf=1e9;for(i=0;i<open.length;i++){var n=open[i],hx=Math.abs(n%NX-ex),hy=Math.abs(((n/NX)|0)-ey),f=gs[n]+Math.max(hx,hy)+.414*Math.min(hx,hy);if(f<bf){bf=f;bi=i;}}
    var cur=open[bi];open.splice(bi,1);if(cur===E){found=true;break;}if(cl[cur])continue;cl[cur]=1;
    var cx=cur%NX,cy=(cur/NX)|0;
    for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;var nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=NX||ny>=NY)continue;var ni=nx+ny*NX;
      if(!walk[ni]||cl[ni])continue;if(dx&&dy&&(!walk[cx+dx+cy*NX]||!walk[cx+ny*NX]))continue;
      var ng=gs[cur]+(dx&&dy?1.414:1);if(ng<gs[ni]){gs[ni]=ng;from[ni]=cur;open.push(ni);}}
  }
  if(!found)return strict?[]:[[bx2,by2]];
  var pts=[];for(i=E;i!==-1;i=from[i])pts.push([(i%NX+.5)*c,(((i/NX)|0)+.5)*c]);pts.reverse();
  var out=[],at=[ax,ay];i=0;while(i<pts.length){var j=pts.length-1;while(j>i&&!los(at,pts[j]))j--;out.push(pts[j]);at=pts[j];i=j+1;}
  out.push([bx2,by2]);return out;
}

