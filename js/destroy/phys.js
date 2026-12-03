"use strict";
/* destroy: the rigid-body solver. One small engine, written for exactly what this room contains.

   Units: floor units (1 is about a metre), seconds, kilograms. x and y lie in the floor, z is up. Gravity is GRAV.
   Bodies: boxes and spheres with real mass and inertia, and "plates": flat pieces of floor with an outline, which are moved from outside
           (a tilting slab) and push whatever is on them but are not pushed back.
   Each step: gravity, find every contact (box/box by separating axes with a clipped contact patch, corners and spheres against plates),
           then solve all contacts together by sequential impulses: no sinking in, Coulomb friction, a bounce only above a threshold speed.
           Overlap is taken out with separate "pseudo" velocities that are thrown away afterwards, so correcting a position never adds energy.
           Impulses are remembered from the step before (warm start), which is what lets a stack stand still. Bodies at rest go to sleep and
           are woken by anything that touches them moving, or by their support moving or going.
   Nothing here draws, and nothing here uses chance: the same bodies always do the same thing. */
var PH=(function(){
  var J=[],W={bodies:[],iter:12,piter:4,beta:.25,slop:.004,restV:.9,sleepV:.02,sleepT:.6,contacts:[],steps:0,lift:0,jmax:4000},cache={},nid=1;
  function add(a,b){return [a[0]+b[0],a[1]+b[1],a[2]+b[2]];}
  function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
  function sc(a,s){return [a[0]*s,a[1]*s,a[2]*s];}
  function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
  function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
  function len(a){return Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]);}
  function col(R,k){return [R[k],R[3+k],R[6+k]];}
  function mul(M,v){return [M[0]*v[0]+M[1]*v[1]+M[2]*v[2],M[3]*v[0]+M[4]*v[1]+M[5]*v[2],M[6]*v[0]+M[7]*v[1]+M[8]*v[2]];}
  function mulT(M,v){return [M[0]*v[0]+M[3]*v[1]+M[6]*v[2],M[1]*v[0]+M[4]*v[1]+M[7]*v[2],M[2]*v[0]+M[5]*v[1]+M[8]*v[2]];}
  function qmat(q){var w=q[0],x=q[1],y=q[2],z=q[3];return [1-2*(y*y+z*z),2*(x*y-w*z),2*(x*z+w*y),2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x),2*(x*z-w*y),2*(y*z+w*x),1-2*(x*x+y*y)];}
  /* a rotation given as an axis and an angle, as a quaternion */
  function quat(ax,an){var l=len(ax)||1,s=Math.sin(an/2)/l;return [Math.cos(an/2),ax[0]*s,ax[1]*s,ax[2]*s];}
  function refresh(b){b.R=qmat(b.q);if(b.im){var R=b.R,i=b.ii,M=[],r,c;for(r=0;r<3;r++)for(c=0;c<3;c++)M[r*3+c]=R[r*3]*i[0]*R[c*3]+R[r*3+1]*i[1]*R[c*3+1]+R[r*3+2]*i[2]*R[c*3+2];b.iI=M;}}
  function base(o,t){var b={id:nid++,t:t,p:o.p.slice(),v:(o.v||[0,0,0]).slice(),w:(o.w||[0,0,0]).slice(),q:(o.q||[1,0,0,0]).slice(),mu:o.mu===undefined?.5:o.mu,e:o.e||0,
      m:o.m||0,im:0,ii:[0,0,0],iI:[0,0,0,0,0,0,0,0,0],pv:[0,0,0],pw:[0,0,0],sleep:false,st:0,nc:0,e2:1,kin:false,user:o.user||null};W.bodies.push(b);return b;}
  /* a box: p centre, h half-sizes along its own axes, m mass */
  function box(o){var b=base(o,"box"),h=o.h;b.h=h.slice();b.rad=len(h);if(o.kin){b.kin=true;b.R=qmat(b.q);return b;}   /* kin: moved from outside like a plate (something fixed to the floor) */
    b.im=1/o.m;b.ii=[3/(o.m*(h[1]*h[1]+h[2]*h[2])),3/(o.m*(h[0]*h[0]+h[2]*h[2])),3/(o.m*(h[0]*h[0]+h[1]*h[1]))];if(o.pts)b.pts=o.pts;refresh(b);return b;}
  function sphere(o){var b=base(o,"sph");b.r=o.r;b.rad=o.r;b.im=1/o.m;var i=2.5/(o.m*o.r*o.r);b.ii=[i,i,i];refresh(b);return b;}
  /* a plate: p a point on its top surface, q its attitude, poly its outline in its own x,y, thick how far below the top it still catches things */
  function plate(o){var b=base(o,"plate"),i,r=0;b.poly=o.poly;b.thick=o.thick||.6;b.kin=true;b.R=qmat(b.q);for(i=0;i<b.poly.length;i++)r=Math.max(r,Math.hypot(b.poly[i][0],b.poly[i][1]));b.br=r;return b;}
  function far(Pl,X){var d=sub(X.p,Pl.p),r=Pl.br+X.rad;return dot(d,d)>r*r;}
  function remove(b){var i=W.bodies.indexOf(b);if(i>=0)W.bodies.splice(i,1);for(i=J.length-1;i>=0;i--)if(J[i].A===b||J[i].B===b)J.splice(i,1);}
  /* turn a fixed box into a free one of mass m (something that was part of the room comes loose) */
  function setMass(b,m){var h=b.h;b.kin=false;b.m=m;b.im=1/m;b.ii=[3/(m*(h[1]*h[1]+h[2]*h[2])),3/(m*(h[0]*h[0]+h[2]*h[2])),3/(m*(h[0]*h[0]+h[1]*h[1]))];b.sleep=false;b.st=0;b.e2=1;refresh(b);}
  /* a pin joint: the two bodies are held together at this point (given in the room). Two of them along a line make a hinge. */
  function joint(A,B,pt){var j={A:A,B:B,la:mulT(A.R,sub(pt,A.p)),lb:mulT(B.R,sub(pt,B.p))};J.push(j);return j;}
  function unjoint(j){var i=J.indexOf(j);if(i>=0)J.splice(i,1);}
  function clear(){W.bodies.length=0;W.contacts.length=0;J.length=0;cache={};W.steps=0;nid=1;}
  function inPoly(P,x,y){var k=false,i,j;for(i=0,j=P.length-1;i<P.length;j=i++){var a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])k=!k;}return k;}
  function velAt(b,r){var w=b.w,v=b.v;return [v[0]+w[1]*r[2]-w[2]*r[1],v[1]+w[2]*r[0]-w[0]*r[2],v[2]+w[0]*r[1]-w[1]*r[0]];}
  function moving(b){return dot(b.v,b.v)+dot(b.w,b.w)>1e-5;}
  /* moving enough to wake a sleeping neighbour: clearly more than the speed at which things fall asleep, or a resting stack keeps waking itself */
  function lively(b){return b.e2>9*W.sleepV*W.sleepV;}   /* e2: its speed at the end of the last step (this step's gravity has not been answered by its contacts yet) */

  /* one touching point: n points from A to B, pt is where, pen how deep, f names the feature so the impulse can be found again next step */
  function contact(A,B,n,pt,pen,f){
    if(A.sleep&&(B.kin?moving(B):!B.sleep&&lively(B))){A.sleep=false;A.st=0;}if(B.sleep&&(A.kin?moving(A):!A.sleep&&lively(A))){B.sleep=false;B.st=0;}
    A.nc++;B.nc++;var key=A.id+"_"+B.id+"_"+f,old=cache[key],t1=Math.abs(n[2])<.9?cross(n,[0,0,1]):cross(n,[1,0,0]),l=len(t1);t1=sc(t1,1/l);
    W.contacts.push({A:A,B:B,n:n,pt:pt,pen:pen,key:key,t1:t1,t2:cross(n,t1),jn:old?Math.min(old[0]*.9,W.jmax):0,j1:old?old[1]*.9:0,j2:old?old[2]*.9:0,jp:0});}   /* remembered impulses are carried over a little reduced and capped, so a thing wedged where it cannot be satisfied does not wind up force step after step */

  function cornersVsPlate(X,Pl){if(far(Pl,X))return;var h=X.h,R=X.R,up=col(Pl.R,2),i,Q=X.pts,n=Q?Q.length:8;   /* pts: the thing's own surface points, for a shape that is not a box (it then meets the floor as itself) */
    for(i=0;i<n;i++){var c=Q?Q[i]:[(i&1?h[0]:-h[0]),(i&2?h[1]:-h[1]),(i&4?h[2]:-h[2])],wpt=add(X.p,mul(R,c)),lp=mulT(Pl.R,sub(wpt,Pl.p));
      if(lp[2]<0&&lp[2]>-Pl.thick&&inPoly(Pl.poly,lp[0],lp[1]))contact(Pl,X,up,wpt,-lp[2],"c"+i);}}
  /* where the outline of a plate passes through a box: without these a box overhanging the edge of the floor would have nothing under its middle.
     Each stretch of outline inside the box gives two points, as deep as the box has sunk past the plate's surface there. */
  function edgesVsBox(Pl,X){if(X.pts||far(Pl,X))return;var lc=mulT(Pl.R,sub(X.p,Pl.p)),r2=X.rad*X.rad;if(Math.abs(lc[2])>X.rad)return;var P=Pl.poly,h=X.h,up=col(Pl.R,2),ul=mulT(X.R,up),i,k,e;
    for(i=0;i<P.length;i++){var a=P[i],b=P[(i+1)%P.length],ex=b[0]-a[0],ey=b[1]-a[1],el=ex*ex+ey*ey,u=el>0?Math.max(0,Math.min(1,((lc[0]-a[0])*ex+(lc[1]-a[1])*ey)/el)):0,dx=a[0]+ex*u-lc[0],dy=a[1]+ey*u-lc[1];
      if(dx*dx+dy*dy>r2)continue;
      var A=mulT(X.R,sub(add(Pl.p,mul(Pl.R,[a[0],a[1],0])),X.p)),B=mulT(X.R,sub(add(Pl.p,mul(Pl.R,[b[0],b[1],0])),X.p)),D=sub(B,A),t0=0,t1=1,ok=true;
      for(k=0;k<3&&ok;k++){if(Math.abs(D[k])<1e-9){if(A[k]<-h[k]||A[k]>h[k])ok=false;}else{var ta=(-h[k]-A[k])/D[k],tb=(h[k]-A[k])/D[k];if(ta>tb){var sw=ta;ta=tb;tb=sw;}if(ta>t0)t0=ta;if(tb<t1)t1=tb;if(t0>t1)ok=false;}}
      if(!ok)continue;
      for(e=0;e<2;e++){var t=e?t1:t0,q=add(A,sc(D,t)),pen=1e9;for(k=0;k<3;k++){var d=-ul[k];if(Math.abs(d)>1e-6){var x=((d>0?h[k]:-h[k])-q[k])/d;if(x<pen)pen=x;}}
        if(pen>1e-5&&pen<Pl.thick)contact(Pl,X,up,add(X.p,mul(X.R,q)),pen,"g"+i+"_"+e);if(t1-t0<1e-6)break;}}}
  function sphereVsPlate(S,Pl){if(far(Pl,S))return;var lp=mulT(Pl.R,sub(S.p,Pl.p));if(lp[2]>=S.r||lp[2]<=-Pl.thick)return;
    if(inPoly(Pl.poly,lp[0],lp[1])){var up=col(Pl.R,2);contact(Pl,S,up,sub(S.p,sc(up,lp[2])),S.r-lp[2],"s");return;}
    /* its middle is past the edge of the floor: it rests on the edge itself, and rolls off round it, instead of dropping through the corner */
    var P=Pl.poly,i,bd=S.r*S.r,bx=0,by=0,hit=false;for(i=0;i<P.length;i++){var a=P[i],b=P[(i+1)%P.length],ex=b[0]-a[0],ey=b[1]-a[1],el=ex*ex+ey*ey,u=el>0?Math.max(0,Math.min(1,((lp[0]-a[0])*ex+(lp[1]-a[1])*ey)/el)):0,qx=a[0]+ex*u,qy=a[1]+ey*u,d2=(lp[0]-qx)*(lp[0]-qx)+(lp[1]-qy)*(lp[1]-qy)+lp[2]*lp[2];if(d2<bd){bd=d2;bx=qx;by=qy;hit=true;}}
    if(hit&&bd>1e-8){var d=Math.sqrt(bd),n=mul(Pl.R,[(lp[0]-bx)/d,(lp[1]-by)/d,lp[2]/d]);contact(Pl,S,n,add(Pl.p,mul(Pl.R,[bx,by,0])),S.r-d,"se");}}
  function sphereVsSphere(A,B){var d=sub(B.p,A.p),l=len(d),r=A.r+B.r;if(l<r&&l>1e-6){var n=sc(d,1/l);contact(A,B,n,add(A.p,sc(n,A.r-(r-l)/2)),r-l,"s");}}
  function sphereVsBox(S,X){var c=mulT(X.R,sub(S.p,X.p)),h=X.h,q=[Math.max(-h[0],Math.min(h[0],c[0])),Math.max(-h[1],Math.min(h[1],c[1])),Math.max(-h[2],Math.min(h[2],c[2]))],d=sub(c,q),l=len(d);
    if(l>=S.r)return;var n,pen;
    if(l>1e-6){n=sc(d,1/l);pen=S.r-l;}else{var k=0,m=1e9,i;for(i=0;i<3;i++){var f=h[i]-Math.abs(c[i]);if(f<m){m=f;k=i;}}n=[0,0,0];n[k]=c[k]<0?-1:1;q[k]=n[k]*h[k];pen=S.r+m;}
    contact(X,S,mul(X.R,n),add(X.p,mul(X.R,q)),pen,"s");}
  function clip(P,ax,o,lim){var out=[],i;for(i=0;i<P.length;i++){var a=P[i],b=P[(i+1)%P.length],da=dot(sub(a,o),ax)-lim,db=dot(sub(b,o),ax)-lim;
      if(da<=0)out.push(a);if((da<0&&db>0)||(da>0&&db<0)){var u=da/(da-db);out.push(add(a,sc(sub(b,a),u)));}}return out;}
  /* the patch where a face of Ref meets Inc: Inc's most opposed face, cut down to the outline of Ref's face */
  function facePatch(Ref,Inc,ri,n,flip,tag){var rc=add(Ref.p,sc(n,Ref.h[ri])),i1=(ri+1)%3,i2=(ri+2)%3,u=col(Ref.R,i1),v=col(Ref.R,i2),j=0,m=0,k,d;
    for(k=0;k<3;k++){d=dot(col(Inc.R,k),n);if(Math.abs(d)>Math.abs(m)){m=d;j=k;}}
    var jn=sc(col(Inc.R,j),m>0?-1:1),j1=(j+1)%3,j2=(j+2)%3,a=sc(col(Inc.R,j1),Inc.h[j1]),b=sc(col(Inc.R,j2),Inc.h[j2]),ic=add(Inc.p,sc(jn,Inc.h[j])),
        P=[add(add(ic,a),b),add(sub(ic,a),b),sub(sub(ic,a),b),sub(add(ic,a),b)];
    P=clip(P,u,rc,Ref.h[i1]);P=clip(P,sc(u,-1),rc,Ref.h[i1]);P=clip(P,v,rc,Ref.h[i2]);P=clip(P,sc(v,-1),rc,Ref.h[i2]);
    for(k=0;k<P.length;k++){d=dot(sub(P[k],rc),n);if(d<=0){if(flip)contact(Inc,Ref,sc(n,-1),P[k],-d,tag+k);else contact(Ref,Inc,n,P[k],-d,tag+k);}}}
  function boxVsBox(A,B){var d=sub(B.p,A.p);if(len(d)>A.rad+B.rad)return;
    var Aa=[col(A.R,0),col(A.R,1),col(A.R,2)],Ba=[col(B.R,0),col(B.R,1),col(B.R,2)],ea=A.h,eb=B.h,C=[[],[],[]],i,j,s,best=-1e9,type=0,idx=0;
    for(i=0;i<3;i++)for(j=0;j<3;j++)C[i][j]=Math.abs(dot(Aa[i],Ba[j]))+1e-6;
    var ta=[dot(d,Aa[0]),dot(d,Aa[1]),dot(d,Aa[2])],tb=[dot(d,Ba[0]),dot(d,Ba[1]),dot(d,Ba[2])];
    for(i=0;i<3;i++){s=Math.abs(ta[i])-(ea[i]+eb[0]*C[i][0]+eb[1]*C[i][1]+eb[2]*C[i][2]);if(s>0)return;if(s>best){best=s;type=1;idx=i;}}
    for(j=0;j<3;j++){s=Math.abs(tb[j])-(eb[j]+ea[0]*C[0][j]+ea[1]*C[1][j]+ea[2]*C[2][j]);if(s>0)return;if(s>best+.002){best=s;type=2;idx=j;}}
    var eb2=-1e9,ei=0,ej=0,en=null;
    for(i=0;i<3;i++)for(j=0;j<3;j++){var ax=cross(Aa[i],Ba[j]),l=len(ax);if(l<1e-3)continue;ax=sc(ax,1/l);var ds=dot(d,ax);if(ds<0){ax=sc(ax,-1);ds=-ds;}
      s=ds-(ea[0]*Math.abs(dot(Aa[0],ax))+ea[1]*Math.abs(dot(Aa[1],ax))+ea[2]*Math.abs(dot(Aa[2],ax)))-(eb[0]*Math.abs(dot(Ba[0],ax))+eb[1]*Math.abs(dot(Ba[1],ax))+eb[2]*Math.abs(dot(Ba[2],ax)));
      if(s>0)return;if(s>eb2){eb2=s;ei=i;ej=j;en=ax;}}
    if(en&&eb2>best*.95+.01){   /* edge against edge: one point, midway between the two edges where they pass closest */
      var pa=A.p.slice(),pb=B.p.slice(),k;for(k=0;k<3;k++){if(k!==ei)pa=add(pa,sc(Aa[k],ea[k]*(dot(Aa[k],en)>0?1:-1)));if(k!==ej)pb=sub(pb,sc(Ba[k],eb[k]*(dot(Ba[k],en)>0?1:-1)));}
      var da=Aa[ei],db=Ba[ej],r=sub(pa,pb),b1=dot(da,db),c1=dot(da,r),f1=dot(db,r),dn=1-b1*b1,sa=dn>1e-6?(b1*f1-c1)/dn:0,sb=dn>1e-6?(f1-b1*c1)/dn:0;
      sa=Math.max(-ea[ei],Math.min(ea[ei],sa));sb=Math.max(-eb[ej],Math.min(eb[ej],sb));
      contact(A,B,en,sc(add(add(pa,sc(da,sa)),add(pb,sc(db,sb))),.5),-eb2,"e"+ei+ej);return;}
    if(type===1)facePatch(A,B,idx,sc(Aa[idx],ta[idx]>0?1:-1),false,"a"+idx);else facePatch(B,A,idx,sc(Ba[idx],tb[idx]>0?-1:1),true,"b"+idx);}
  function collide(){var B=W.bodies,n=B.length,i,j,a,b;W.contacts.length=0;for(i=0;i<n;i++)B[i].nc=0;
    for(i=0;i<n;i++){a=B[i];for(j=i+1;j<n;j++){b=B[j];if(a.kin&&b.kin||a.grp&&a.grp===b.grp)continue;   /* grp: parts of one thing (a stand and the head that has broken off it) do not collide with each other */
        if(a.t==="plate"){if(b.t==="box"){cornersVsPlate(b,a);edgesVsBox(a,b);}else if(b.t==="sph")sphereVsPlate(b,a);}
        else if(b.t==="plate"){if(a.t==="box"){cornersVsPlate(a,b);edgesVsBox(b,a);}else if(a.t==="sph")sphereVsPlate(a,b);}
        else if(a.t==="box"&&b.t==="box")boxVsBox(a,b);
        else if(a.t==="sph"&&b.t==="sph")sphereVsSphere(a,b);
        else if(a.t==="sph")sphereVsBox(a,b);else sphereVsBox(b,a);}}}

  function push(b,P,r,s){if(b.kin||b.sleep)return;var im=b.im;b.v[0]+=P[0]*im*s;b.v[1]+=P[1]*im*s;b.v[2]+=P[2]*im*s;var t=mul(b.iI,cross(r,P));b.w[0]+=t[0]*s;b.w[1]+=t[1]*s;b.w[2]+=t[2]*s;}
  function ppush(b,P,r,s){if(b.kin||b.sleep)return;var im=b.im;b.pv[0]+=P[0]*im*s;b.pv[1]+=P[1]*im*s;b.pv[2]+=P[2]*im*s;var t=mul(b.iI,cross(r,P));b.pw[0]+=t[0]*s;b.pw[1]+=t[1]*s;b.pw[2]+=t[2]*s;}
  function kOf(A,B,ra,rb,d){var k=0,c;if(!A.kin&&!A.sleep){c=cross(ra,d);k+=A.im+dot(cross(mul(A.iI,c),ra),d);}if(!B.kin&&!B.sleep){c=cross(rb,d);k+=B.im+dot(cross(mul(B.iI,c),rb),d);}return k;}
  /* who stands on whom: level 0 is the floor, 1 whatever rests on it, 2 whatever rests on that. Used below so that weight is carried down a stack
     properly however unequal the masses are (a 200 kg thing on a 2 kg thing would otherwise sink through it). */
  function levels(){var B=W.bodies,C=W.contacts,i,k,c,ch=true;for(i=0;i<B.length;i++)B[i].lv=B[i].kin?0:1e9;
    for(k=0;k<12&&ch;k++){ch=false;for(i=0;i<C.length;i++){c=C[i];var lo=c.n[2]>.35?c.A:c.n[2]<-.35?c.B:null;if(!lo)continue;var hi=lo===c.A?c.B:c.A;if(lo.lv+1<hi.lv){hi.lv=lo.lv+1;ch=true;}}}
    for(i=0;i<C.length;i++){c=C[i];c.lo=c.A.lv<c.B.lv?c.A:c.B.lv<c.A.lv?c.B:null;c.lvl=Math.min(c.A.lv,c.B.lv);}C.sort(function(a,b){return a.lvl-b.lvl;});}
  function kOne(U,r,d){var c=cross(r,d);return U.im+dot(cross(mul(U.iI,c),r),d);}
  function solve(dt){var C=W.contacts,n=C.length,i,it,c,A,B,rv,l,o;levels();
    for(i=0;i<n;i++){c=C[i];A=c.A;B=c.B;c.ra=sub(c.pt,A.p);c.rb=sub(c.pt,B.p);c.kn=kOf(A,B,c.ra,c.rb,c.n);c.k1=kOf(A,B,c.ra,c.rb,c.t1);c.k2=kOf(A,B,c.ra,c.rb,c.t2);
      c.mu=Math.sqrt(A.mu*B.mu);rv=sub(velAt(B,c.rb),velAt(A,c.ra));c.vn0=dot(rv,c.n);
      c.pk=A.id+"_"+B.id;}
    /* the bounce: one value for the whole patch where two things meet, from how fast they are closing on average there. Bouncing each point of a
       patch by its own speed can add energy to something that is spinning. */
    var pm={},q;for(i=0;i<n;i++){c=C[i];q=pm[c.pk]||(pm[c.pk]=[0,0]);q[0]+=c.vn0;q[1]++;}
    for(i=0;i<n;i++){c=C[i];A=c.A;B=c.B;q=pm[c.pk];var vm=q[0]/q[1];c.bounce=vm<-W.restV?-Math.max(A.e,B.e)*vm:0;
      if(c.kn>0){var P=add(add(sc(c.n,c.jn),sc(c.t1,c.j1)),sc(c.t2,c.j2));push(A,P,c.ra,-1);push(B,P,c.rb,1);}else c.jn=c.j1=c.j2=0;}
    var AX=[[1,0,0],[0,1,0],[0,0,1]],jn2=J.length,jj,ax;
    for(i=0;i<jn2;i++){jj=J[i];A=jj.A;B=jj.B;if(B.sleep&&!A.kin)continue;if(B.sleep&&moving(A)){B.sleep=false;B.st=0;}jj.ra=mul(A.R,jj.la);jj.rb=mul(B.R,jj.lb);jj.er=sub(add(B.p,jj.rb),add(A.p,jj.ra));jj.k=[kOf(A,B,jj.ra,jj.rb,AX[0]),kOf(A,B,jj.ra,jj.rb,AX[1]),kOf(A,B,jj.ra,jj.rb,AX[2])];}
    for(it=0;it<W.iter;it++){for(i=0;i<jn2;i++){jj=J[i];if(!jj.k||!(jj.k[0]>0))continue;A=jj.A;B=jj.B;for(ax=0;ax<3;ax++){rv=sub(velAt(B,jj.rb),velAt(A,jj.ra));l=-rv[ax]/jj.k[ax];push(A,sc(AX[ax],l),jj.ra,-1);push(B,sc(AX[ax],l),jj.rb,1);}}
     for(i=0;i<n;i++){c=C[i];if(!(c.kn>0))continue;A=c.A;B=c.B;
      rv=sub(velAt(B,c.rb),velAt(A,c.ra));l=-(dot(rv,c.n)-c.bounce)/c.kn;o=c.jn;c.jn=Math.min(W.jmax,Math.max(0,o+l));l=c.jn-o;push(A,sc(c.n,l),c.ra,-1);push(B,sc(c.n,l),c.rb,1);
      var mx=c.mu*c.jn;rv=sub(velAt(B,c.rb),velAt(A,c.ra));
      l=-dot(rv,c.t1)/c.k1;o=c.j1;c.j1=Math.max(-mx,Math.min(mx,o+l));l=c.j1-o;push(A,sc(c.t1,l),c.ra,-1);push(B,sc(c.t1,l),c.rb,1);
      rv=sub(velAt(B,c.rb),velAt(A,c.ra));l=-dot(rv,c.t2)/c.k2;o=c.j2;c.j2=Math.max(-mx,Math.min(mx,o+l));l=c.j2-o;push(A,sc(c.t2,l),c.ra,-1);push(B,sc(c.t2,l),c.rb,1);}}
    /* last, from the floor upwards: whatever is still closing on something that is itself held up is stopped against it as against a wall.
       This only ever takes speed away. */
    for(it=0;it<2;it++)for(i=0;i<n;i++){c=C[i];if(!c.lo||c.lvl>1e8||!(c.kn>0))continue;var U=c.lo===c.A?c.B:c.A;if(U.kin||U.sleep)continue;var sg=U===c.B?1:-1,ru=U===c.B?c.rb:c.ra,L=c.lo,rl=L===c.A?c.ra:c.rb;
      var vu=velAt(U,ru),own=sg*dot(vu,c.n),vn2=Math.max(sg*dot(sub(vu,velAt(L,rl)),c.n)-c.bounce,own);   /* no more than its own speed into the thing below: that is what makes this pass unable to add energy */
      if(vn2<-.03){l=-vn2/kOne(U,ru,c.n);push(U,sc(c.n,l),ru,sg);}}
    /* overlap: pushed apart with velocities that exist only for this step. A joint that has been pulled open is closed the same way,
       so closing it never feeds energy into what it holds. */
    for(it=0;it<W.piter;it++){for(i=0;i<jn2;i++){jj=J[i];if(!jj.k||!(jj.k[0]>0))continue;A=jj.A;B=jj.B;for(ax=0;ax<3;ax++){
        var qa=A.kin||A.sleep?0:A.pv[ax]+cross(A.pw,jj.ra)[ax],qb=B.kin||B.sleep?0:B.pv[ax]+cross(B.pw,jj.rb)[ax];l=(-.3*jj.er[ax]/dt-(qb-qa))/jj.k[ax];ppush(A,sc(AX[ax],l),jj.ra,-1);ppush(B,sc(AX[ax],l),jj.rb,1);}}
     for(i=0;i<n;i++){c=C[i];if(!(c.kn>0)||c.pen<=W.slop)continue;A=c.A;B=c.B;
      var pa=A.kin||A.sleep?[0,0,0]:add(A.pv,cross(A.pw,c.ra)),pb=B.kin||B.sleep?[0,0,0]:add(B.pv,cross(B.pw,c.rb));
      l=(W.beta*(c.pen-W.slop)/dt-dot(sub(pb,pa),c.n))/c.kn;o=c.jp;c.jp=Math.max(0,o+l);l=c.jp-o;ppush(A,sc(c.n,l),c.ra,-1);ppush(B,sc(c.n,l),c.rb,1);}}
    for(i=0;i<n;i++){c=C[i];if(!c.lo||c.lvl>1e8||!(c.kn>0)||c.pen<=W.slop*3)continue;var U2=c.lo===c.A?c.B:c.A;if(U2.kin||U2.sleep)continue;var s2=U2===c.B?1:-1,r2=U2===c.B?c.rb:c.ra,L2=c.lo,rl2=L2===c.A?c.ra:c.rb;
      var pl2=L2.kin||L2.sleep?[0,0,0]:add(L2.pv,cross(L2.pw,rl2)),pu2=add(U2.pv,cross(U2.pw,r2)),need=W.beta*(c.pen-W.slop)/dt-s2*dot(sub(pu2,pl2),c.n);if(need>0)ppush(U2,sc(c.n,need/kOne(U2,r2,c.n)),r2,s2);}
    cache={};for(i=0;i<n;i++){c=C[i];cache[c.key]=[c.jn,c.j1,c.j2];}}
  function spin(b,w,dt){var q=b.q,x=w[0],y=w[1],z=w[2],h=dt*.5,a=q[0],bq=q[1],cq=q[2],dq=q[3];
    q[0]=a-h*(x*bq+y*cq+z*dq);q[1]=bq+h*(x*a+y*dq-z*cq);q[2]=cq+h*(y*a+z*bq-x*dq);q[3]=dq+h*(z*a+x*cq-y*bq);var l=Math.sqrt(q[0]*q[0]+q[1]*q[1]+q[2]*q[2]+q[3]*q[3]);q[0]/=l;q[1]/=l;q[2]/=l;q[3]/=l;}
  /* one step of dt seconds. Plates are moved by whoever owns them: set their p, q, v and w before calling (see movePlate). */
  function step(dt){var B=W.bodies,n=B.length,i,b;W.steps++;W.lift=0;
    for(i=0;i<n;i++){b=B[i];if(b.kin){b.R=qmat(b.q);continue;}if(b.sleep)continue;b.v[2]-=GRAV*dt;}
    collide();for(i=0;i<n;i++){b=B[i];if(b.sleep&&!b.kin&&b.nc===0){b.sleep=false;b.st=0;b.v[2]-=GRAV*dt;}}   /* what it was resting on has gone */
    solve(dt);
    for(i=0;i<n;i++){b=B[i];if(b.kin||b.sleep)continue;
      W.lift+=b.m*GRAV*b.pv[2]*dt;b.p[0]+=(b.v[0]+b.pv[0])*dt;b.p[1]+=(b.v[1]+b.pv[1])*dt;b.p[2]+=(b.v[2]+b.pv[2])*dt;spin(b,add(b.w,b.pw),dt);b.pv=[0,0,0];b.pw=[0,0,0];refresh(b);
      b.e2=dot(b.v,b.v)+dot(b.w,b.w)*b.rad*b.rad;if(b.e2<W.sleepV*W.sleepV&&b.nc>0){b.st+=dt;if(b.st>W.sleepT){b.sleep=true;b.v=[0,0,0];b.w=[0,0,0];b.e2=0;}}else b.st=0;}}
  /* move a plate to a new place and attitude over dt, giving it the velocity that takes it there, so what stands on it is carried and thrown properly */
  function movePlate(b,p,q,dt){if(!(dt>0))dt=1/120;var d=sub(p,b.p),q0=b.q,dq=[q[0]*q0[0]+q[1]*q0[1]+q[2]*q0[2]+q[3]*q0[3],q[1]*q0[0]-q[0]*q0[1]-q[2]*q0[3]+q[3]*q0[2],q[2]*q0[0]-q[0]*q0[2]-q[3]*q0[1]+q[1]*q0[3],q[3]*q0[0]-q[0]*q0[3]-q[1]*q0[2]+q[2]*q0[1]];
    if(dq[0]<0)dq=[-dq[0],-dq[1],-dq[2],-dq[3]];b.v=sc(d,1/dt);b.w=sc([dq[1],dq[2],dq[3]],2/dt);b.p=p.slice();b.q=q.slice();b.R=qmat(b.q);}
  function wake(b){b.sleep=false;b.st=0;}
  /* kinetic plus potential energy of everything that can move: it must never go up on its own */
  function energy(){var E=0,i,b;for(i=0;i<W.bodies.length;i++){b=W.bodies[i];if(b.kin)continue;var wl=mulT(b.R,b.w);
      E+=.5*b.m*dot(b.v,b.v)+.5*(wl[0]*wl[0]/b.ii[0]+wl[1]*wl[1]/b.ii[1]+wl[2]*wl[2]/b.ii[2])+b.m*GRAV*b.p[2];}return E;}
  function momentum(){var P=[0,0,0],i,b;for(i=0;i<W.bodies.length;i++){b=W.bodies[i];if(!b.kin)P=add(P,sc(b.v,b.m));}return P;}
  /* how far any two bodies are pushed into each other right now (after a step: what is left over) */
  function deepest(){var d=0,i;for(i=0;i<W.contacts.length;i++)if(W.contacts[i].pen>d)d=W.contacts[i].pen;return d;}
  return {W:W,box:box,sphere:sphere,plate:plate,remove:remove,clear:clear,setMass:setMass,joint:joint,unjoint:unjoint,step:step,movePlate:movePlate,wake:wake,quat:quat,energy:energy,momentum:momentum,deepest:deepest,collide:collide};
})();
