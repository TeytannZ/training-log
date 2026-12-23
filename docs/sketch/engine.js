// Draws equipment and the moving limbs as smooth plain shapes, written for this project. No library.
// It never draws a head, a neck, a face, fingers or skin. See ../DESIGN.md, section 7.
const B3=(()=>{
const D=Math.PI/180,ad=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],su=(a,b)=>ad(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),nm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},mx=a=>[-a[0],a[1],a[2]],lerp=(a,b,t)=>a+(b-a)*t;
const orth=(a,n)=>nm(ad(a,n,-dot(a,n)));
// quaternions [x,y,z,w]
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],qa=(ax,d)=>{const s=Math.sin(d*D/2);return[ax[0]*s,ax[1]*s,ax[2]*s,Math.cos(d*D/2)]},qr=(q,v)=>{const t=cr(q,v).map(x=>2*x);return ad(ad(v,t,q[3]),cr(q,t))};
const qs=(a,b,t)=>{const s=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?-1:1,q=a.map((x,i)=>x+(s*b[i]-x)*t),l=Math.hypot(...q);return q.map(x=>x/l)};
const qf=(x,y,z)=>{const m=[x[0],y[0],z[0],x[1],y[1],z[1],x[2],y[2],z[2]],t=m[0]+m[4]+m[8];let q;if(t>0){const s=2*Math.sqrt(t+1);q=[(m[7]-m[5])/s,(m[2]-m[6])/s,(m[3]-m[1])/s,s/4]}else if(m[0]>m[4]&&m[0]>m[8]){const s=2*Math.sqrt(1+m[0]-m[4]-m[8]);q=[s/4,(m[1]+m[3])/s,(m[2]+m[6])/s,(m[7]-m[5])/s]}else if(m[4]>m[8]){const s=2*Math.sqrt(1+m[4]-m[0]-m[8]);q=[(m[1]+m[3])/s,s/4,(m[5]+m[7])/s,(m[2]-m[6])/s]}else{const s=2*Math.sqrt(1+m[8]-m[0]-m[4]);q=[(m[2]+m[6])/s,(m[5]+m[7])/s,s/4,(m[3]-m[1])/s]}return q};
const inv=q=>[-q[0],-q[1],-q[2],q[3]],fr=(d,n)=>qf(d,n,cr(d,n)),qb=(a,b)=>{const c=cr(a,b),w=1+dot(a,b);if(w<1e-5)return qa(orth([.3,1,.2],a),180);const l=Math.hypot(...c,w);return[c[0]/l,c[1]/l,c[2]/l,w/l]};
let G=null;
const load=async()=>{if(G)return G;const J={...JOINTS};
// what each limb looks like at rest
const R={};for(const s of'LR'){const S=J['ua'+s],E=J['la'+s],W=J['hand'+s],H=J['ul'+s],K=J['ll'+s],A=J['foot'+s],a={};a.l1=len(su(E,S));a.l2=len(su(W,E));a.d1=nm(su(E,S));a.d2=nm(su(W,E));a.n=nm(cr(a.d1,a.d2));a.h=nm(su(J['f1'+s],W));a.k=orth(su(J['k2'+s],J['k5'+s]),a.h);a.p=cr(a.h,a.k);if(dot(a.p,su(J['ft'+s],J['f1'+s]))<0)a.p=a.p.map(x=>-x);a.ps=dot(a.p,cr(a.h,a.k));a.L1=len(su(K,H));a.L2=len(su(A,K));a.e1=nm(su(K,H));a.e2=nm(su(A,K));R[s]=a}
return G={R,J}};
const ik=(S,W,pole,l1,l2)=>{let d=su(W,S),L=len(d);const M=(l1+l2)*.998;if(L>M){W=ad(S,nm(d),M);L=M;d=su(W,S)}L=Math.max(L,Math.abs(l1-l2)*1.02);const u=nm(d),p=orth(pole,u),c=(l1*l1+L*L-l2*l2)/(2*l1*L),x=Math.acos(Math.max(-1,Math.min(1,c)));return{E:ad(ad(S,u,l1*Math.cos(x)),p,l1*Math.sin(x)),W,n:nm(cr(p,u))}};
// pose -> one rotation and one place for every bone
const solve=P=>{const{J,R}=G,Q={},T={},X=[1,0,0];
Q.pelvis=qm(qa([0,1,0],P.yaw||0),qa(X,P.p||0));T.pelvis=P.r;
const ch=(k,pk,q)=>{T[k]=ad(T[pk],qr(Q[pk],su(J[k],J[pk])));Q[k]=q?qm(Q[pk],q):Q[pk]};
const s=P.sp||[0,0,0];ch('spA','pelvis',qa(X,s[0]));ch('spB','spA',qa(X,s[1]));ch('chest','spB',qa(X,s[2]));
for(const s of'LR'){const m=s==='R',a=R[s],g=k=>P[k+s]||(m&&P[k]?mx(P[k]):P[k]),q=(x)=>x;
 // arm
 // the forearm always has the same length, from the elbow to the middle of the grip, so an arm that looks straight is straight
 let cl=qa([0,0,1],0),r,S;const gc=P.gc&&(m?mx(P.gc):P.gc),aim=gc?ad(T.chest,qr(Q.chest,su(gc,J.chest))):g('g'),pole=g('gp');
 for(let it=0;it<3;it++){ch('clav'+s,'chest',cl);S=T['ua'+s]=ad(T['clav'+s],qr(Q['clav'+s],su(J['ua'+s],J['clav'+s])));r=ik(S,aim,pole,a.l1,.345);if(it===2)break;
  const u=qr(inv(Q.chest),nm(su(r.E,S))),up=Math.max(-.25,u[1]),fw=u[2];cl=qm(qa([0,1,0],(m?1:-1)*(Math.max(0,fw)*14+(P.pro||0))),qa([0,0,m?-1:1],Math.max(0,(up+.35))*22+(P.shr||0)))}
 const d1=nm(su(r.E,S)),d2=nm(su(r.W,r.E)),full=qm(fr(d1,r.n),inv(fr(a.d1,a.n))),sw=qm(qb(qr(Q['clav'+s],a.d1),d1),Q['clav'+s]);
 Q['ua1'+s]=qs(sw,full,.5);Q['ua2'+s]=full;T['E'+s]=r.E;T['hand'+s]=r.W;
 // leg
 ch('ul'+s,'pelvis');const H=T['ul'+s],l=ik(H,g('f'),g('kp')||[m?-.2:.2,0,1],a.L1,a.L2),e1=nm(su(l.E,H)),e2=nm(su(l.W,l.E)),n1=orth(X,a.e1),n2=orth(X,a.e2),lf=qm(fr(e1,l.n),inv(fr(a.e1,n1))),ls=qm(qb(qr(Q.pelvis,a.e1),e1),Q.pelvis);
 Q['ul1'+s]=qs(ls,lf,.5);Q['ul2'+s]=lf;T['ul1'+s]=T['ul2'+s]=H;const kq=qm(fr(e2,l.n),inv(fr(a.e2,n2)));Q['ll1'+s]=Q['ll2'+s]=kq;T['ll1'+s]=T['ll2'+s]=l.E;
 T['foot'+s]=l.W;Q['foot'+s]=qm(qa([0,1,0],(m?-1:1)*(P.fy==null?8:P.fy)),qa(X,-(P.fp||0)));if(P.fl)Q['foot'+s]=qm(Q['foot'+s],qa([0,0,1],(m?-1:1)*P.fl));ch('toe'+s,'foot'+s,qa(X,P.tp||0));
 T['E'+s]=r.E;T['K'+s]=l.E}
return{Q,T}};
const LT=`vec3 lit(vec3 c,vec3 N,vec3 W){vec3 n=normalize(N),v=normalize(E-W);float d=dot(n,L)*.5+.5,h=n.y*.5+.5;vec3 k=c*(mix(.30,1.10,d*d)*vec3(1.,.985,.96)+h*vec3(.10,.12,.17));float r=pow(1.-max(dot(n,v),0.),3.);return k+r*rim*vec3(.75,.85,1.);}`;
const VG=`attribute vec3 p,n,r;varying vec2 R;uniform mat4 V,O;uniform vec3 L;uniform float sh,tp;varying vec3 N,W;void main(){R=r.xy;vec3 q=p;q.xz*=mix(1.,tp,p.y+.5);vec4 w=O*vec4(q,1.);N=O[0].xyz/dot(O[0],O[0])*n.x+O[1].xyz/dot(O[1],O[1])*n.y+O[2].xyz/dot(O[2],O[2])*n.z;if(sh>.5){w.xyz-=L*(w.y/L.y);w.y=.002;}W=w.xyz;gl_Position=V*vec4(w.xyz,1.);}`;
const FG=`precision highp float;varying vec3 N,W;varying vec2 R;uniform sampler2D sk;uniform vec3 L,E,col;uniform float rim,sh,al,em,tx;${LT}void main(){if(sh>.5){gl_FragColor=vec4(0.,0.,0.,al);return;}vec3 c=col;float e=em;if(tx>.5){vec4 k=texture2D(sk,R);c=mix(c,k.rgb,k.a);e=.16*k.a;}gl_FragColor=vec4(mix(lit(c,N,W),c*1.10,e),al);}`;
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o};
const persp=(f,a,n,z)=>{const t=1/Math.tan(f*D/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0])};
const look=(e,t)=>{const z=nm(su(e,t)),x=nm(cr([0,1,0],z)),y=cr(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])};
// shapes for the equipment
const boxM=()=>{const p=[],n=[],b=.12;const q=(o,u,v,N)=>{for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){p.push(...ad(ad(o,u,i),v,j));n.push(...N)}};for(const[a,b2,c]of[[0,1,2],[1,2,0],[2,0,1]])for(const s of[1,-1]){const N=[0,0,0],u=[0,0,0],v=[0,0,0];N[a]=s;u[b2]=.5*s;v[c]=.5;q(N.map(x=>x*.5),u,v,N)}return[p,n]};
const cylM=(k=28)=>{const p=[],n=[];for(let i=0;i<k;i++){const a=i/k*2*Math.PI,b=(i+1)/k*2*Math.PI,A=[Math.cos(a),0,Math.sin(a)],C=[Math.cos(b),0,Math.sin(b)];const u=v=>[v[0],.5,v[2]],d=v=>[v[0],-.5,v[2]];p.push(...d(A),...u(A),...u(C),...d(A),...u(C),...d(C));n.push(...A,...A,...C,...A,...C,...C);p.push(0,.5,0,...u(C),...u(A));n.push(0,1,0,0,1,0,0,1,0);p.push(0,-.5,0,...d(A),...d(C));n.push(0,-1,0,0,-1,0,0,-1,0)}return[p,n]};
const balM=(k=18)=>{const p=[],n=[],at=(i,j)=>{const a=i/k*Math.PI,b=j/k*2*Math.PI;return[Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)]};for(let i=0;i<k;i++)for(let j=0;j<k;j++)for(const v of[at(i,j),at(i,j+1),at(i+1,j+1),at(i,j),at(i+1,j+1),at(i+1,j)]){p.push(...v);n.push(...v)}return[p,n]};
const place=(q,t,s)=>{const x=qr(q,[s[0],0,0]),y=qr(q,[0,s[1],0]),z=qr(q,[0,0,s[2]]);return new Float32Array([...x,0,...y,0,...z,0,...t,1])};
const box=(c,s,col,rx=0,q)=>({m:'b',M:place(q||qa([1,0,0],rx),c,s),col}),rod=(a,b,r,col)=>{const d=su(b,a);return{m:'c',M:place(qb([0,1,0],nm(d)),ad(a,d,.5),[r,len(d),r]),col}};
const ball=(c,r,col)=>({m:'s',M:place([0,0,0,1],c,[r,r,r]),col});
// a limb that gets thinner towards b, and an egg shape turned by q. Neither ever changes size
const taper=(a,b,r0,r1,col)=>({...rod(a,b,r0,col),tp:r1/r0}),egg=(q,c,s,col,em=0)=>({m:'s',M:place(q,c,s),col,em});
// ---------- muscles. Each is a closed outline on one part of the stand, so it can never slide, stretch or come off.
// trunk [side, height]: side 0 middle of the front, .5 the flank, 1 the spine. Both halves are the same. Height in metres when standing.
// limbs [round, along]: round 0 front, .25 outside, .5 back, -.25 inside. Along 0 is the upper joint, 1 the lower one.
const MUS={
lat:[['t',[.89,1.20],[.87,1.09],[.80,1.05],[.68,1.11],[.56,1.20],[.49,1.29],[.52,1.33],[.62,1.29],[.76,1.255]]],
low:[['t',[.980,1.165],[.980,.965],[.925,.962],[.885,1.01],[.885,1.10],[.930,1.175]]],
mid:[['t',[.984,1.385],[.984,1.18],[.955,1.185],[.905,1.255],[.862,1.31],[.850,1.375],[.915,1.395]]],
rc:[['t',[.60,1.365],[.60,1.325],[.70,1.285],[.82,1.265],[.848,1.30],[.835,1.365],[.71,1.383]]],
trap:[['t',[.985,1.455],[.985,1.402],[.86,1.397],[.68,1.398],[.52,1.408],[.42,1.428],[.46,1.455]]],
glute:[['t',[.984,.965],[.984,.850],[.92,.822],[.76,.828],[.60,.875],[.56,.935],[.66,.985],[.86,.998]],['leg',[.25,-.16],[.38,-.20],[.52,-.20],[.70,-.12],[.68,.10],[.58,.185],[.42,.195],[.29,.10]]],
obl:[['t',[.185,1.165],[.31,1.205],[.44,1.175],[.50,1.08],[.49,.995],[.36,.965],[.215,.955],[.185,1.03]]],
serr:[['t',[.345,1.262],[.45,1.300],[.475,1.288],[.40,1.245]],['t',[.335,1.235],[.455,1.275],[.48,1.262],[.39,1.216]],['t',[.325,1.206],[.45,1.248],[.485,1.234],[.38,1.188]]],
abs:[['t',[.018,1.205],[.140,1.215],[.155,1.165],[.018,1.160]],['t',[.018,1.150],[.158,1.155],[.160,1.105],[.018,1.102]],['t',[.018,1.092],[.162,1.095],[.162,1.045],[.018,1.042]],['t',[.018,1.032],[.162,1.035],[.150,.965],[.075,.885],[.018,.870]]],
chest:[['t',[.020,1.365],[.020,1.245],[.075,1.222],[.190,1.222],[.300,1.250],[.385,1.300],[.430,1.352],[.250,1.352]]],
upch:[['t',[.020,1.408],[.020,1.376],[.250,1.364],[.435,1.364],[.440,1.392],[.320,1.412],[.150,1.418]]],
fd:[['arm',[-.17,.02],[-.09,-.14],[.03,-.20],[.115,-.20],[.125,.05],[.170,.44],[.085,.33],[-.07,.17]]],
sd:[['arm',[.130,-.20],[.270,-.20],[.268,.08],[.215,.47],[.180,.42],[.142,.05]]],
rd:[['arm',[.285,-.20],[.400,-.19],[.520,-.08],[.530,.05],[.430,.19],[.300,.34],[.232,.46],[.283,.10]]],
bi:[['arm',[-.170,.33],[-.080,.24],[.030,.30],[.090,.47],[.085,.68],[.030,.88],[-.040,.97],[-.120,.88],[-.190,.62]]],
tri:[['arm',[.245,.50],[.330,.33],[.450,.205],[.490,.26],[.490,.60],[.430,.88],[.350,.90],[.265,.74]],['arm',[.510,.26],[.570,.20],[.690,.34],[.735,.58],[.690,.84],[.600,.89],[.515,.62]]],
fore:[['fore',[-.33,.06],[-.18,-.02],[.03,.10],[.03,.40],[-.04,.74],[-.15,.72],[-.30,.38]],['fore',[.05,.08],[.17,-.08],[.29,-.02],[.30,.26],[.17,.68],[.08,.72],[.05,.42]],['fore',[.33,.02],[.50,.06],[.60,.16],[.56,.48],[.42,.70],[.32,.62]]],
quad:[['leg',[-.050,.04],[.040,.03],[.085,.22],[.088,.52],[.050,.80],[.000,.86],[-.045,.78],[-.075,.48],[-.075,.20]],['leg',[.090,.10],[.230,.05],[.300,.28],[.290,.62],[.210,.88],[.110,.90],[.072,.84],[.102,.55]],['leg',[-.092,.46],[-.060,.80],[-.030,.91],[-.090,.98],[-.180,.93],[-.215,.76],[-.175,.54]]],
add:[['leg',[-.085,.14],[-.120,.00],[-.230,-.06],[-.325,.00],[-.335,.24],[-.275,.52],[-.205,.60],[-.150,.46],[-.095,.36]]],
ham:[['leg',[.325,.26],[.410,.205],[.488,.215],[.488,.62],[.440,.93],[.360,1.0],[.315,.70]],['leg',[.512,.215],[.590,.205],[.660,.27],[.685,.66],[.650,1.0],[.560,.93],[.512,.62]]],
calf:[['shin',[.330,.10],[.410,.02],[.488,.05],[.488,.40],[.430,.53],[.350,.48],[.300,.28]],['shin',[.512,.05],[.600,.02],[.680,.12],[.710,.32],[.650,.53],[.560,.57],[.512,.42]],['shin',[.330,.53],[.425,.585],[.500,.60],[.570,.62],[.665,.56],[.610,.80],[.540,.92],[.460,.92],[.390,.78]]]};
const TL={t:[0,0,512],arm:[512,0,256],fore:[768,0,256],leg:[512,256,256],shin:[768,256,256]},Y0=.79,YH=.69;
const uv=(n,a,b)=>{const[x,y,w]=TL[n],m=w-16;return n==='t'?[x+8+a*m,y+8+(1-(b-Y0)/YH)*m]:[x+8+(a+.5)*m,y+8+(b+.25)/1.5*m]};
const trace=(c,n,P,sh=0)=>{const q=P.map(([a,b])=>uv(n,a+sh,b)),k=q.length,t=.155;c.beginPath();c.moveTo(...q[0]);for(let i=0;i<k;i++){const a=q[(i+k-1)%k],b=q[i],d=q[(i+1)%k],e=q[(i+2)%k];c.bezierCurveTo(b[0]+(d[0]-a[0])*t,b[1]+(d[1]-a[1])*t,d[0]-(e[0]-b[0])*t,d[1]-(e[1]-b[1])*t,...d)}c.closePath()};
const each=(c,f)=>{for(const m in MUS)for(const[n,...P]of MUS[m]){const[x,y,w]=TL[n];c.save();c.beginPath();c.rect(x,y,w,w);c.clip();for(const sh of n==='t'?[0]:[0,-1,1]){trace(c,n,P,sh);f(m)}c.restore()}};
// the stand is always a little fuller where a muscle is, working or not, so it never changes shape
let HM=null;const HX=256,HY=128,rise=(n,a,b)=>{if(!HM)return 0;const[x,y]=uv(n,a,b),X=Math.max(0,Math.min(HX-2,x/4-.5)),Y=Math.max(0,Math.min(HY-2,y/4-.5)),i=X|0,j=Y|0,u=X-i,v=Y-j,h=(p,q)=>HM[q*HX+p];return((h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v)*(n==='t'?.008:.006)};
const swell=()=>{if(typeof document==='undefined')return;const c=document.createElement('canvas');c.width=HX;c.height=HY;const x=c.getContext('2d',{willReadFrequently:true});x.scale(.25,.25);x.fillStyle='#fff';each(x,()=>x.fill());const d=x.getImageData(0,0,HX,HY).data;let a=Float32Array.from({length:HX*HY},(_,i)=>d[i*4+3]/255);for(let r=0;r<3;r++){const b=new Float32Array(a.length);for(let j=0;j<HY;j++)for(let i=0;i<HX;i++){let s=0,k=0;for(let v=-2;v<3;v++)for(let u=-2;u<3;u++){const p=i+u,q=j+v;if(p>=0&&q>=0&&p<HX&&q<HY){s+=a[q*HX+p];k++}}b[j*HX+i]=s/k}a=b}HM=a};
// One smooth surface through several rings {c centre, q rotation, x half width, f depth in front, b depth behind, v place on the muscle map}. n is the part. mir 2: the other side of the body.
const SL=5,CS={},IX={},side=(n)=>CS[n]||=Array.from({length:n+1},(_,j)=>{const a=(j/n-.25)*2*Math.PI,c=Math.cos(a),s=Math.sin(a),e=.88;return[Math.sign(c)*Math.abs(c)**e,Math.sign(s)*Math.abs(s)**e,Math.atan2(c,s)/2/Math.PI]}),cm=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
const loft=(R,col,part,K=24,mir=0,ht=[])=>{const n=(R.length-1)*SL+1,cs=side(K),C=K+1,p=new Float32Array(n*C*3),N=new Float32Array(n*C*3),r=new Float32Array(n*C*3);let o=0;
for(let i=0;i<n;i++){const k=Math.min(R.length-2,Math.floor(i/SL)),t=i/SL-k,A=R[Math.max(0,k-1)],B=R[k],Q=R[k+1],E=R[Math.min(R.length-1,k+2)],m=(g,j)=>j==null?Math.max(.002,cm(A[g],B[g],Q[g],E[g],t)):cm(A[g][j],B[g][j],Q[g][j],E[g][j],t),q=qs(B.q,Q.q,t),X=qr(q,[1,0,0]),Z=qr(q,[0,0,1]),x=m('x'),f=m('f'),b=m('b'),c0=m('c',0),c1=m('c',1),c2=m('c',2),v=lerp(B.v,Q.v,t);
for(let j=0;j<C;j++){const u=cs[j][0],w=cs[j][1],h0=w>0?f:b;let a=j===0?-.5:j===K?.5:cs[j][2];if(part==='t')a=Math.abs(a)*2;else if(mir===2)a=-a;const up=rise(part,a,v)*Math.min(1,x/.03),l=Math.hypot(u,w),du=u*x+u/l*up,dw=w*h0+w/l*up,U=uv(part,a,v);p[o]=c0+X[0]*du+Z[0]*dw;p[o+1]=c1+X[1]*du+Z[1]*dw;p[o+2]=c2+X[2]*du+Z[2]*dw;r[o]=U[0]/1024;r[o+1]=U[1]/512;o+=3}}
for(let i=0;i<n;i++)for(let j=0;j<C;j++){const a=(Math.min(n-1,i+1)*C+j)*3,b=(Math.max(0,i-1)*C+j)*3,c=(i*C+(j+1>K?1:j+1))*3,d=(i*C+(j?j-1:K-1))*3,x1=p[a]-p[b],y1=p[a+1]-p[b+1],z1=p[a+2]-p[b+2],x2=p[c]-p[d],y2=p[c+1]-p[d+1],z2=p[c+2]-p[d+2];let x=y1*z2-z1*y2,y=z1*x2-x1*z2,z=x1*y2-y1*x2;const l=Math.hypot(x,y,z)||1,q=(i*C+j)*3;N[q]=x/l;N[q+1]=y/l;N[q+2]=z/l}
const m=(Math.floor(n/2)*C)*3,g=m+K/2*3;if(N[m]*(p[m]-p[g])+N[m+1]*(p[m+1]-p[g+1])+N[m+2]*(p[m+2]-p[g+2])<0)for(let i=0;i<N.length;i++)N[i]=-N[i];
const key=n+'x'+K;if(!IX[key]){const ix=[];for(let i=0;i<n-1;i++)for(let j=0;j<K;j++){const a=i*C+j,b=a+1,c=a+C,d=b+C;ix.push(a,b,d,a,d,c)}IX[key]=new Uint16Array(ix)}return{m:'d',p,N,r,key,part,ht,M:ID,col}},ID=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
class View{
constructor(cv){this.cv=cv;const g=this.g=cv.getContext('webgl',{antialias:true,alpha:true,stencil:true,premultipliedAlpha:false});if(!g)throw Error('no webgl');
const pr=(v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(p,h)}['p','n','r'].forEach((a,i)=>g.bindAttribLocation(p,i,a));g.linkProgram(p);const u={};for(let i=0;i<g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i++){const k=g.getActiveUniform(p,i).name;u[k.replace('[0]','')]=g.getUniformLocation(p,k)}return{p,u}};
this.Q=pr(VG,FG);const bf=(d,t=g.ARRAY_BUFFER)=>{const b=g.createBuffer();g.bindBuffer(t,b);g.bufferData(t,d,g.STATIC_DRAW);return b};
this.sh={};for(const[k,m]of[['b',boxM()],['c',cylM()],['s',balM()]])this.sh[k]=[bf(new Float32Array(m[0])),bf(new Float32Array(m[1])),m[0].length/3];
this.dy=[0,1,2].map(()=>bf(new Float32Array(3)));this.ix={};this.bf=bf;this.th={rim:.25,al:.13};swell();const t=this.tx=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);const s=this.sk=document.createElement('canvas');s.width=2048;s.height=1024;this.sc=s.getContext('2d')}
// paint the muscles once, then the picture stays on the stand. ht: [name, colour] of the working ones. The others are not shown
skin(ht){const key=JSON.stringify(ht);if(key===this.key)return;this.key=key;const c=this.sc,g=this.g,on={};ht.forEach(([n,v,h])=>on[n]=[v,h]);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,2048,1024);c.scale(2,2);c.lineJoin='round';const css=(v,a=1)=>`rgba(${v.map(x=>Math.round(x*255))},${a})`;
each(c,m=>{if(!on[m])return;const[v,h]=on[m];c.fillStyle=css(v);c.fill();
// steadying muscles are striped, so they are told apart without colour too
if(h){c.save();c.clip();c.lineWidth=3.2;c.strokeStyle=css(v.map(x=>x*.70));c.beginPath();for(let i=-512;i<1024;i+=9){c.moveTo(i,0);c.lineTo(i+512,512)}c.stroke();c.restore()}});
each(c,m=>{if(on[m]){c.lineWidth=2.6;c.strokeStyle=css(on[m][0].map(x=>x*.42),.85);c.stroke()}});
g.bindTexture(g.TEXTURE_2D,this.tx);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,this.sk);g.generateMipmap(g.TEXTURE_2D)}
size(){if(this.wh){const[w,h]=this.wh;if(this.cv.width!==w||this.cv.height!==h){this.cv.width=w;this.cv.height=h}return}const r=Math.min(2,devicePixelRatio||1),w=Math.round(this.cv.clientWidth*r),h=Math.round(this.cv.clientHeight*r);if(this.cv.width!==w||this.cv.height!==h){this.cv.width=w;this.cv.height=h}}
project(p){const v=this.VP,x=v[0]*p[0]+v[4]*p[1]+v[8]*p[2]+v[12],y=v[1]*p[0]+v[5]*p[1]+v[9]*p[2]+v[13],w=v[3]*p[0]+v[7]*p[1]+v[11]*p[2]+v[15];return[(x/w*.5+.5)*100,(.5-y/w*.5)*100]}
draw(k,gear,cam){this.size();this.k=k;const g=this.g,{width:w,height:h}=this.cv,az0=(this.lz==null?cam[0]:this.lz)-12,L=nm([.72*Math.sin(az0*D),1,.72*Math.cos(az0*D)]);g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT|g.STENCIL_BUFFER_BIT);
const[az,el,di,tg,sf]=cam,e=ad(tg,[di*Math.sin(az*D)*Math.cos(el*D),di*Math.sin(el*D),di*Math.cos(az*D)*Math.cos(el*D)]),asp=w/h,fv=asp<1?2*Math.atan(Math.tan(15*D)/asp)/D:30;{const p=persp(fv,asp,.1,20);if(sf){p[8]=-sf[0];p[9]=-sf[1]}this.VP=mul(p,look(e,tg))}this.eye=e;
const things=sh=>{const{p,u}=this.Q;g.useProgram(p);g.uniformMatrix4fv(u.V,false,this.VP);g.uniform3fv(u.L,L);g.uniform3fv(u.E,e);g.uniform1f(u.sh,sh);g.uniform1f(u.rim,this.th.rim*.5);g.uniform1f(u.al,sh?this.th.al:1);for(const o of gear){const own=o.m==='d',m=own?this.dy:this.sh[o.m];for(let i=0;i<2+own;i++){g.bindBuffer(g.ARRAY_BUFFER,m[i]);if(own)g.bufferData(g.ARRAY_BUFFER,[o.p,o.N,o.r][i],g.DYNAMIC_DRAW);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,3,g.FLOAT,false,0,0)}if(!own){g.disableVertexAttribArray(2);g.vertexAttrib3f(2,0,0,0)}
g.uniformMatrix4fv(u.O,false,o.M);g.uniform3fv(u.col,o.col);g.uniform1f(u.em,o.em||0);g.uniform1f(u.tp,o.tp||1);g.uniform1f(u.tx,own&&!sh?1:0);if(own&&!sh)this.skin(o.ht);
if(own){const I=this.ix[o.key]||=this.bf(IX[o.key],g.ELEMENT_ARRAY_BUFFER);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,I);g.drawElements(g.TRIANGLES,IX[o.key].length,g.UNSIGNED_SHORT,0)}else g.drawArrays(g.TRIANGLES,0,m[2])}};
g.enable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE_MINUS_SRC_ALPHA);
g.enable(g.STENCIL_TEST);g.stencilFunc(g.EQUAL,0,255);g.stencilOp(g.KEEP,g.KEEP,g.INCR);g.depthMask(false);things(1);g.depthMask(true);g.disable(g.STENCIL_TEST);things(0)}}
const mixP=(a,b,t)=>{const o={};for(const k in{...a,...b}){const x=a[k]??b[k],y=b[k]??a[k];o[k]=Array.isArray(x)?x.map((v,i)=>lerp(v,y[i],t)):typeof x==='number'?lerp(x,y,t):x}return o};
return{load,View,mixP,box,rod,ball,taper,egg,loft,MUS,qm,cr,fr,orth,ad,su,nm,len,dot,qa,qr,solve,lerp,D,get G(){return G}}})();
