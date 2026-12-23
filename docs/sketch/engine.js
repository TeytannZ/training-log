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
 let cl=qa([0,0,m?-1:1],0);const gc=P.gc&&(m?mx(P.gc):P.gc),aim=gc?ad(T.chest,qr(Q.chest,su(gc,J.chest))):g('g'),pole=g('gp'),ax=nm(g('ga'));
 for(let it=0;it<3;it++){ch('clav'+s,'chest',cl);T['ua'+s]=ad(T['clav'+s],qr(Q['clav'+s],su(J['ua'+s],J['clav'+s])));let S=T['ua'+s],hd=it?a._h:nm(su(aim,S)),pn=it?a._p:[0,0,0],W=ad(ad(aim,hd,-.085),pn,-.03),r=ik(S,W,pole,a.l1,a.l2);
  for(let j=0;j<3;j++){const f=nm(su(r.W,r.E));hd=orth(ad(f,g('gh')||[0,0,0]),ax);pn=cr(hd,ax).map(x=>x*a.ps);W=ad(ad(aim,hd,-.085),pn,-(P.gr||.03));r=ik(S,W,pole,a.l1,a.l2)}
  a._h=hd;a._p=pn;a._r=r;const u=qr(inv(Q.chest),nm(su(r.E,S))),up=Math.max(-.25,u[1]),fw=u[2];cl=qm(qa([0,1,0],(m?1:-1)*(Math.max(0,fw)*14+(P.pro||0))),qa([0,0,m?-1:1],Math.max(0,(up+.35))*22+(P.shr||0)))}
 const r=a._r,S=T['ua'+s],d1=nm(su(r.E,S)),d2=nm(su(r.W,r.E)),full=qm(fr(d1,r.n),inv(fr(a.d1,a.n))),sw=qm(qb(qr(Q['clav'+s],a.d1),d1),Q['clav'+s]);
 Q['ua1'+s]=qs(sw,full,.5);Q['ua2'+s]=full;T['ua1'+s]=T['ua2'+s]=S;
 const f2=qm(fr(d2,r.n),inv(fr(a.d2,a.n))),hq=qm(fr(a._h,ax),inv(fr(a.h,a.k)));T['la1'+s]=T['la2'+s]=r.E;Q['la1'+s]=f2;const hs=qm(qb(qr(hq,a.d2),d2),hq);Q['la1'+s]=qs(f2,hs,.25);Q['la2'+s]=qs(f2,hs,.75);
 T['hand'+s]=r.W;Q['hand'+s]=hq;const c=P.c==null?1:P.c,kx=a.k.map(x=>x*-a.ps);let pk='hand'+s;
 for(const[f,d]of[['f1',68],['f2',88],['f3',55]]){ch(f+s,pk,qa(kx,d*c));pk=f+s}
 ch('t1'+s,'hand'+s,qm(qa(a.h,-a.ps*62*c),qa(kx,26*c)));ch('t2'+s,'t1'+s,qa(kx,42*c));
 // leg
 ch('ul'+s,'pelvis');const H=T['ul'+s],l=ik(H,g('f'),g('kp')||[m?-.2:.2,0,1],a.L1,a.L2),e1=nm(su(l.E,H)),e2=nm(su(l.W,l.E)),n1=orth(X,a.e1),n2=orth(X,a.e2),lf=qm(fr(e1,l.n),inv(fr(a.e1,n1))),ls=qm(qb(qr(Q.pelvis,a.e1),e1),Q.pelvis);
 Q['ul1'+s]=qs(ls,lf,.5);Q['ul2'+s]=lf;T['ul1'+s]=T['ul2'+s]=H;const kq=qm(fr(e2,l.n),inv(fr(a.e2,n2)));Q['ll1'+s]=Q['ll2'+s]=kq;T['ll1'+s]=T['ll2'+s]=l.E;
 T['foot'+s]=l.W;Q['foot'+s]=qm(qa([0,1,0],(m?-1:1)*(P.fy==null?8:P.fy)),qa(X,-(P.fp||0)));if(P.fl)Q['foot'+s]=qm(Q['foot'+s],qa([0,0,1],(m?-1:1)*P.fl));ch('toe'+s,'foot'+s,qa(X,P.tp||0));
 T['E'+s]=r.E;T['K'+s]=l.E}
return{Q,T}};
const LT=`vec3 lit(vec3 c,vec3 N,vec3 W){vec3 n=normalize(N),v=normalize(E-W);float d=dot(n,L)*.5+.5,h=n.y*.5+.5;vec3 k=c*(mix(.30,1.10,d*d)*vec3(1.,.985,.96)+h*vec3(.10,.12,.17));float r=pow(1.-max(dot(n,v),0.),3.);return k+r*rim*vec3(.75,.85,1.);}`;
const VG=`attribute vec3 p,n,r;varying vec3 R;uniform mat4 V,O;uniform vec3 L;uniform float sh,tp;varying vec3 N,W;void main(){R=r;vec3 q=p;q.xz*=mix(1.,tp,p.y+.5);vec4 w=O*vec4(q,1.);N=O[0].xyz/dot(O[0],O[0])*n.x+O[1].xyz/dot(O[1],O[1])*n.y+O[2].xyz/dot(O[2],O[2])*n.z;if(sh>.5){w.xyz-=L*(w.y/L.y);w.y=.002;}W=w.xyz;gl_Position=V*vec4(w.xyz,1.);}`;
const FG=`precision highp float;varying vec3 N,W,R;uniform int mn;uniform vec3 mc[9],ms[9],mk[9];uniform float me[9];uniform vec3 L,E,col;uniform float rim,sh,al,em;${LT}void main(){if(sh>.5){gl_FragColor=vec4(0.,0.,0.,al);return;}vec3 c=col;float e=em;for(int i=0;i<9;i++){if(i>=mn)break;float d=length((R-mc[i])/ms[i]);float w=smoothstep(1.03,.985,d);c=mix(c,mk[i],w);c*=1.-.38*smoothstep(1.10,1.02,d)*smoothstep(.94,1.0,d);e=mix(e,me[i],w);}gl_FragColor=vec4(mix(lit(c,N,W),c*1.12,e),al);}`;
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
// One smooth surface through several rings {c centre, q rotation, x half width, f depth in front, b depth behind, r where the centre is at rest}.
// mir: 1 the same on both sides, 2 the other side of the body. Muscles are painted on it in rest coordinates [centre, half sizes, colour, height, glow], so they stay exactly where they are while the limb moves.
const SL=5,CS={},IX={},side=(n)=>CS[n]||=Array.from({length:n},(_,j)=>{const a=j/n*2*Math.PI,c=Math.cos(a),s=Math.sin(a),e=.88;return[Math.sign(c)*Math.abs(c)**e,Math.sign(s)*Math.abs(s)**e]}),cm=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
const loft=(R,col,mus=[],K=24,mir=0)=>{const n=(R.length-1)*SL+1,cs=side(K),p=new Float32Array(n*K*3),N=new Float32Array(n*K*3),r=new Float32Array(n*K*3);let o=0;
for(let i=0;i<n;i++){const k=Math.min(R.length-2,Math.floor(i/SL)),t=i/SL-k,A=R[Math.max(0,k-1)],B=R[k],C=R[k+1],E=R[Math.min(R.length-1,k+2)],m=(g,j)=>j==null?Math.max(.002,cm(A[g],B[g],C[g],E[g],t)):cm(A[g][j],B[g][j],C[g][j],E[g][j],t),q=qs(B.q,C.q,t),X=qr(q,[1,0,0]),Z=qr(q,[0,0,1]),x=m('x'),f=m('f'),b=m('b'),c0=m('c',0),c1=m('c',1),c2=m('c',2),r0=m('r',0),r1=m('r',1),r2=m('r',2);
for(let j=0;j<K;j++){const u=cs[j][0],w=cs[j][1],h0=w>0?f:b;let rx=r0+u*x,rz=r2+w*h0,up=0;const ax=mir===1?Math.abs(rx):mir===2?-rx:rx;for(const[c,s,,h]of mus){const e=((ax-c[0])/s[0])**2+((r1-c[1])/s[1])**2+((rz-c[2])/s[2])**2;if(e<1)up=Math.max(up,h*(1-e)*(1-e)*1.6)}
const l=Math.hypot(u,w),du=u*x+u/l*up,dw=w*h0+w/l*up;p[o]=c0+X[0]*du+Z[0]*dw;p[o+1]=c1+X[1]*du+Z[1]*dw;p[o+2]=c2+X[2]*du+Z[2]*dw;r[o]=ax;r[o+1]=r1;r[o+2]=rz;o+=3}}
for(let i=0;i<n;i++)for(let j=0;j<K;j++){const a=(Math.min(n-1,i+1)*K+j)*3,b=(Math.max(0,i-1)*K+j)*3,c=(i*K+(j+1)%K)*3,d=(i*K+(j+K-1)%K)*3,x1=p[a]-p[b],y1=p[a+1]-p[b+1],z1=p[a+2]-p[b+2],x2=p[c]-p[d],y2=p[c+1]-p[d+1],z2=p[c+2]-p[d+2];let x=y1*z2-z1*y2,y=z1*x2-x1*z2,z=x1*y2-y1*x2;const l=Math.hypot(x,y,z)||1,q=(i*K+j)*3;N[q]=x/l;N[q+1]=y/l;N[q+2]=z/l}
const m=(Math.floor(n/2)*K)*3,g=m+K/2*3;if(N[m]*(p[m]-p[g])+N[m+1]*(p[m+1]-p[g+1])+N[m+2]*(p[m+2]-p[g+2])<0)for(let i=0;i<N.length;i++)N[i]=-N[i];
const key=n+'x'+K;if(!IX[key]){const ix=[];for(let i=0;i<n-1;i++)for(let j=0;j<K;j++){const l=(j+1)%K,a=i*K+j,b=i*K+l,c=a+K,d=b+K;ix.push(a,b,d,a,d,c)}IX[key]=new Uint16Array(ix)}return{m:'d',p,N,r,key,mus,M:ID,col}},ID=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
class View{
constructor(cv){this.cv=cv;const g=this.g=cv.getContext('webgl',{antialias:true,alpha:true,stencil:true,premultipliedAlpha:false});if(!g)throw Error('no webgl');
const pr=(v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(p,h)}['p','n','r'].forEach((a,i)=>g.bindAttribLocation(p,i,a));g.linkProgram(p);const u={};for(let i=0;i<g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i++){const k=g.getActiveUniform(p,i).name;u[k.replace('[0]','')]=g.getUniformLocation(p,k)}return{p,u}};
this.Q=pr(VG,FG);const bf=(d,t=g.ARRAY_BUFFER)=>{const b=g.createBuffer();g.bindBuffer(t,b);g.bufferData(t,d,g.STATIC_DRAW);return b};
this.sh={};for(const[k,m]of[['b',boxM()],['c',cylM()],['s',balM()]])this.sh[k]=[bf(new Float32Array(m[0])),bf(new Float32Array(m[1])),m[0].length/3];
this.dy=[0,1,2].map(()=>bf(new Float32Array(3)));this.ix={};this.bf=bf;this.th={rim:.25,al:.13}}
size(){if(this.wh){const[w,h]=this.wh;if(this.cv.width!==w||this.cv.height!==h){this.cv.width=w;this.cv.height=h}return}const r=Math.min(2,devicePixelRatio||1),w=Math.round(this.cv.clientWidth*r),h=Math.round(this.cv.clientHeight*r);if(this.cv.width!==w||this.cv.height!==h){this.cv.width=w;this.cv.height=h}}
project(p){const v=this.VP,x=v[0]*p[0]+v[4]*p[1]+v[8]*p[2]+v[12],y=v[1]*p[0]+v[5]*p[1]+v[9]*p[2]+v[13],w=v[3]*p[0]+v[7]*p[1]+v[11]*p[2]+v[15];return[(x/w*.5+.5)*100,(.5-y/w*.5)*100]}
draw(k,gear,cam){this.size();this.k=k;const g=this.g,{width:w,height:h}=this.cv,az0=(this.lz==null?cam[0]:this.lz)-12,L=nm([.72*Math.sin(az0*D),1,.72*Math.cos(az0*D)]);g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT|g.STENCIL_BUFFER_BIT);
const[az,el,di,tg,sf]=cam,e=ad(tg,[di*Math.sin(az*D)*Math.cos(el*D),di*Math.sin(el*D),di*Math.cos(az*D)*Math.cos(el*D)]),asp=w/h,fv=asp<1?2*Math.atan(Math.tan(15*D)/asp)/D:30;{const p=persp(fv,asp,.1,20);if(sf){p[8]=-sf[0];p[9]=-sf[1]}this.VP=mul(p,look(e,tg))}this.eye=e;
const things=sh=>{const{p,u}=this.Q;g.useProgram(p);g.uniformMatrix4fv(u.V,false,this.VP);g.uniform3fv(u.L,L);g.uniform3fv(u.E,e);g.uniform1f(u.sh,sh);g.uniform1f(u.rim,this.th.rim*.5);g.uniform1f(u.al,sh?this.th.al:1);for(const o of gear){const own=o.m==='d',m=own?this.dy:this.sh[o.m];for(let i=0;i<2+own;i++){g.bindBuffer(g.ARRAY_BUFFER,m[i]);if(own)g.bufferData(g.ARRAY_BUFFER,[o.p,o.N,o.r][i],g.DYNAMIC_DRAW);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,3,g.FLOAT,false,0,0)}if(!own){g.disableVertexAttribArray(2);g.vertexAttrib3f(2,0,0,0)}
g.uniformMatrix4fv(u.O,false,o.M);g.uniform3fv(u.col,o.col);g.uniform1f(u.em,o.em||0);g.uniform1f(u.tp,o.tp||1);const M=o.mus||[];g.uniform1i(u.mn,M.length);if(M.length&&!sh){g.uniform3fv(u.mc,M.flatMap(x=>x[0]));g.uniform3fv(u.ms,M.flatMap(x=>x[1]));g.uniform3fv(u.mk,M.flatMap(x=>x[2]));g.uniform1fv(u.me,M.map(x=>x[4]))}
if(own){const I=this.ix[o.key]||=this.bf(IX[o.key],g.ELEMENT_ARRAY_BUFFER);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,I);g.drawElements(g.TRIANGLES,IX[o.key].length,g.UNSIGNED_SHORT,0)}else g.drawArrays(g.TRIANGLES,0,m[2])}};
g.enable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE_MINUS_SRC_ALPHA);
g.enable(g.STENCIL_TEST);g.stencilFunc(g.EQUAL,0,255);g.stencilOp(g.KEEP,g.KEEP,g.INCR);g.depthMask(false);things(1);g.depthMask(true);g.disable(g.STENCIL_TEST);things(0)}}
const mixP=(a,b,t)=>{const o={};for(const k in{...a,...b}){const x=a[k]??b[k],y=b[k]??a[k];o[k]=Array.isArray(x)?x.map((v,i)=>lerp(v,y[i],t)):typeof x==='number'?lerp(x,y,t):x}return o};
return{load,View,mixP,box,rod,ball,taper,egg,loft,qm,cr,fr,orth,ad,su,nm,len,dot,qa,qr,solve,lerp,D,get G(){return G}}})();
