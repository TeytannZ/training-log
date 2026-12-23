// Every exercise is a few positions in metres (A start, B end, others for getting ready), plus the equipment and the usual mistakes.
// Straight means straight: positions are worked out from the joints, not guessed. lessons.js says what each step shows, and test-lessons.cjs measures it.
// Wrong versions change only what is wrong, so the eye sees one difference.
const MV=(()=>{B3.load();const{box,rod,ball,taper,loft,orth,ad,su,nm,len,dot,qa,qr,D}=B3;
const ME=[.55,.59,.66],DK=[.16,.20,.30],PA=[.20,.26,.42],PL=[.13,.30,.86],YE=[.98,.74,.12],IR=[.36,.40,.48];
const LN=[1,1,1],HO=[1,.3,.1],HE=[1,.7,.45],ST=[.93,.80,.55];
// colours come from the look: metal, dark, pad, plate, moving part, frame, body, helping muscle, main muscle, steadying muscle
const theme=t=>[ME,DK,PA,PL,YE,IR,LN,HE,HO,ST].forEach((a,i)=>t[i].forEach((v,j)=>a[j]=v));
// side: seen from the side, so plates get small and the near post goes away
const opt={side:0,big:1};const bar=(y,z,w=1.02,r0=.215,c=PL)=>{const r=r0*(opt.side?.42:1)*opt.big;return[rod([-w,y,z],[w,y,z],.014,ME),...[-1,1].flatMap(s=>[rod([s*(w-.30),y,z],[s*(w-.25),y,z],r,c),rod([s*(w-.245),y,z],[s*(w-.205),y,z],r*.72,DK),rod([s*(w-.33),y,z],[s*(w-.30),y,z],.028,ME)])]};
const db=(g,ax=[1,0,0],c=PL)=>{const e=k=>ad(g,ax,k);return[rod(e(-.11),e(.11),.015,ME),rod(e(-.15),e(-.07),.055,c),rod(e(.07),e(.15),.055,c)]};
const two=(P,f)=>[P.g,[-P.g[0],P.g[1],P.g[2]]].flatMap(f);
const benchG=(a=0)=>{const q=qa([1,0,0],a),pv=[0,.41,.02],up=x=>ad(pv,qr(q,[0,-.005,-x]));return[box(up(.42),[.29,.075,.84],PA,0,q),box([0,.405,.22],[.29,.075,.34],PA),rod([0,.37,.28],[0,.02,.34],.03,IR),rod([0,.37,-.35],[0,.02,-.5],.03,IR),box([0,.025,.34],[.5,.05,.07],IR),box([0,.025,-.5],[.5,.05,.07],IR),...(a?[rod(up(.55),[0,.05,-.35],.022,IR)]:[])]};
// ---------- working out positions
const deg=(a,b,c)=>Math.acos(Math.max(-1,Math.min(1,dot(nm(su(a,b)),nm(su(c,b))))))/D,elbow=P=>{const S=B3.solve(P).T.uaL,d=len(su(P.g,S)),a=.2545,b=.345;return d>a+b?180:Math.acos((a*a+b*b-d*d)/(2*a*b))/D};
// move the hand along one axis until the elbow has this angle
const reach=(P,i,lo,hi,th=172)=>{let g=[...P.g];for(let n=0;n<16;n++){const m=(lo+hi)/2;g[i]=m;elbow({...P,g})<th?lo=m:hi=m}return{...P,g}};
// upper arm in this direction, forearm in that one. Used when the elbow must not move
const L1=.2545,L2=.345,armTo=(P,e,d)=>{let Q={...P,gp:e};for(let n=0;n<4;n++){const S=B3.solve(Q).T.uaL;Q={...P,gp:e,g:ad(ad(S,nm(e),L1),nm(d),L2)}}return{...Q,ax:[nm(e),nm(d),0]}};
const legTo=(P,e,d)=>{const H=B3.solve({f:[.15,.1,.4],...P}).T.ulL,J=B3.G.J,l=(a,b)=>len(su(J[a],J[b]));return{...P,kp:e,f:ad(ad(H,nm(e),l('ulL','llL')),nm(d),l('llL','footL')),ax:[nm(e),nm(d),1]}};
const sl=(a,b,t)=>{const w=Math.acos(Math.max(-1,Math.min(1,dot(a,b)))),s=Math.sin(w);return s<1e-3?a:ad(a.map(x=>x*Math.sin((1-t)*w)/s),b,Math.sin(t*w)/s)},mix=(a,b,t)=>{const P=B3.mixP(a,b,t);delete P.ax;if(a.ax&&b.ax){const e=sl(a.ax[0],b.ax[0],t),d=sl(a.ax[1],b.ax[1],t);return(a.ax[2]?legTo:armTo)(P,e,d)}
// an arm is never pulled longer than it is
if(P.r&&P.g&&!P.gc&&!P.gR){const S=B3.solve(P).T.uaL,d=su(P.g,S),l=len(d);if(l>.599){if(len(su(a.g||P.g,b.g||P.g))>1e-6)P.g=ad(S,d,.599/l);else P.r=ad(P.r,[0,d[1],d[2]],1-.599/l)}}return P};
// how far a bar or a handle is from the front of the trunk. Below zero is inside it
const FR=[['pelvis',-.03,0,.090],['spA',.055,0,.088],['spB',0,.02,.086],['spB',.10,.026,.098],['chest',-.015,.045,.108],['chest',.055,.045,.106],['chest',.108,.048,.084]];
const gap=(P,off=.014)=>{const k=B3.solve(P),g=[0,P.g[1],P.g[2]];let b=9,o=0;for(let i=0;i<FR.length-1;i++)for(let u=0;u<=1;u+=.1){const pt=j=>{const[n,y,z,f]=FR[j];return ad(k.T[n],qr(k.Q[n],[0,y,z+f]))},a=pt(i),c=pt(i+1),p=ad(a,su(c,a),u),d=su(g,p),l=len(d);if(l<b){b=l;o=dot(d,qr(k.Q[FR[i][0]],[0,0,1]))<0?-l:l}}return o-off};
const touch=(P,lo,hi,w=.006,off)=>{let g=[...P.g];for(let n=0;n<16;n++){const m=(lo+hi)/2;g[1]=m;gap({...P,g},off)>w?hi=m:lo=m}return{...P,g}};
// What is drawn of the person: one plain stand, the same in every exercise, with a flat lid where a neck would start. Never a head, a neck, a face or fingers.
// The muscles are painted on it, see MUS in engine.js. show: t trunk, a arms, l legs, m for the still picture without hands and feet.
const PF={arm:[[0,.057],[.12,.060],[.3,.054],[.55,.050],[.8,.043],[1,.040]],fore:[[0,.040],[.22,.044],[.5,.038],[.8,.028],[1,.026]],leg:[[0,.090],[.2,.092],[.45,.083],[.7,.068],[.9,.058],[1,.056]],shin:[[0,.055],[.25,.060],[.5,.050],[.75,.038],[1,.034]]};
const lines=(P,k,show,heat=[])=>{const{T,Q}=k,o=[],has=x=>show.includes(x),B=LN,f=(b,v)=>ad(T[b],qr(Q[b],v)),R=B3.G.R,J=B3.G.J,ht=heat.map(x=>[x.n||x,(w=>[...(w==null||w===1?HO:w>.3?HE:ST)])(x.k),x.k<.3?1:0]);
if(has('t')){const rg=(b,y,z,x,fr,bk)=>({c:f(b,[0,y,z]),q:Q[b],x,f:fr,b:bk,v:J[b][1]+y});o.push(loft([rg('pelvis',-.126,0,.002,.002,.002),rg('pelvis',-.098,0,.108,.062,.074),rg('pelvis',-.03,0,.162,.090,.108),rg('spA',.055,0,.143,.088,.086),rg('spB',0,.020,.126,.086,.078),rg('spB',.10,.026,.142,.098,.086),rg('chest',-.015,.045,.164,.108,.094),rg('chest',.055,.045,.178,.106,.096),rg('chest',.108,.048,.172,.084,.084),rg('chest',.143,.050,.120,.060,.062),rg('chest',.156,.052,.040,.030,.030)],B,'t',40,1,ht));
o.push(rod(f('chest',[0,.148,.052]),f('chest',[0,.168,.052]),.046,IR))}
const limb=(a,b,q0,q1,pf,m)=>{const d=su(b,a),l=len(d),u=nm(d),r=PF[pf],r0=r[0][1],r1=r.at(-1)[1],at=(y,x,q)=>({c:ad(a,u,y),q,x,f:x,b:x,v:y/l});o.push(loft([at(-r0,.004,q0),at(-r0*.72,r0*.68,q0),...r.map(([t,x])=>at(t*l,x,t<.4?q0:q1)),at(l+r1*.72,r1*.68,q1),at(l+r1,.004,q1)],B,pf,22,m?0:2,ht))};
// a frame for a limb: y down the limb, z to its front
const frm=(a,b,z0)=>{const u=nm(su(b,a)),z=orth(z0,u);return B3.fr(B3.cr(u,z),u)};
for(const s of'LR'){const m=s==='R',U=T['ua'+s],E=T['E'+s],W=T['hand'+s],g=P['g'+s]||(P.gc?ad(T.chest,qr(Q.chest,su(m?[-P.gc[0],P.gc[1],P.gc[2]]:P.gc,J.chest))):m?[-P.g[0],P.g[1],P.g[2]]:P.g),H=T['ul'+s],K=T['K'+s],F=T['foot'+s],r=R[s],q1=Q['ua1'+s],q2=Q['ua2'+s],bend=qr(q2,orth(r.d2,r.d1)),lq=Q['ul2'+s],kq=Q['ll1'+s];
if(has('a')){const c=f('chest',[(m?-1:1)*.115,.070,.050]);o.push(taper(c,U,.070,.058,B),ball(U,.058,B));limb(U,E,frm(U,E,qr(q1,[0,0,1])),frm(U,E,bend),'arm',m);limb(E,g,frm(E,g,bend),frm(E,g,bend),'fore',m);o.push(ball(E,.047,IR));if(!has('m'))o.push(ball(g,.036,IR))}
if(has('l')){const a=frm(H,K,qr(lq,[0,0,1])),b=frm(K,F,qr(kq,[0,0,1]));limb(H,K,a,a,'leg',m);limb(K,F,b,b,'shin',m);o.push(ball(K,.066,IR));if(has('m'))continue;const h=f('foot'+s,[0,-.030,-.040]),t=f('toe'+s,[0,.004,.045]);o.push(taper(h,t,.037,.030,IR),ball(h,.037,IR),ball(t,.030,IR))}}
return o};
const lie={r:[0,.555,.02],p:-90,sp:[0,-7,-5],hd:-4,f:[.24,.075,.44],kp:[.35,1,.25],fy:16,ga:[-1,0,0]};
const seat=(y,b=-.17,t=.62,a=-8)=>[box([0,y-.155,.06],[.38,.07,.34],PA),box([0,y+.27,b-.035],[.32,t,.07],PA,a),rod([0,y-.2,.1],[0,.03,.1],.04,IR),box([0,.025,.1],[.55,.05,.7],IR)];
const M={},F1=[.24,.075,.44];
const rackB=(y,z)=>(opt.side?[-1]:[-1,1]).flatMap(s=>[rod([s*.56,.02,z-.04],[s*.56,y+.14,z-.04],.028,IR),box([s*.56,.025,z+.1],[.08,.05,.62],IR),box([s*.56,y-.03,z+.01],[.05,.03,.11],YE)]);
// ---------- bench press. R: the bar still on its hooks
{const s={...lie,pro:-8},A=reach({...s,g:[.285,1,-.455],gp:[.9,-1,.55]},1,.7,1.3,170),B=touch({...s,g:[.285,.7,-.335],gp:[.95,-1,1.0]},.5,.9),RK={...s,g:[.285,.985,-.665],gp:[.9,-.6,.5]};
M.bench={A,B,R:RK,R0:{...RK,pro:18},up:1,gear:P=>[...benchG(),...bar(P.g[1],P.g[2]),...rackB(.985,-.665)],
 cam:[48,30,3.75,[0,.55,-.05]],cams:{top:[0,80,3.1,[0,.7,-.28]],side:[88,6,3.5,[0,.60,-.22]],back:[140,34,3.4,[0,.62,-.30]]},
 er:[{k:'elbow',cam:'top',W:{A:{gp:[1,-.55,-.10]},B:{gp:[1,-.35,.10],g:[.36,.745,-.42]}},ang:1},
     {k:'bounce',cam:'side',W:{fx:'bounce'}},
     {k:'heavy',cam:'side',W:{A:{r:[0,.585,.02],p:-86,sp:[0,-10,-6]},B:{g:[.285,.88,-.37],r:[0,.655,.02],p:-76,sp:[0,-16,-12]},fx:'shake'}}]}}
// ---------- incline bench press
{const tilt=(a,w)=>{const c=.47,S=[0,.555+c*Math.sin(a*D),.02-c*Math.cos(a*D)],b={...lie,p:-90+a,pro:-8};return w===0?reach({...b,g:[.285,1,S[2]+.03],gp:[.9,-1,.5]},1,S[1]+.1,S[1]+.75,170):w===1?touch({...b,g:[.285,S[1]+.165,S[2]+.09+.05*a/30],gp:[.95,-1,.7]},S[1]-.1,S[1]+.4):{...b,g:[.285,S[1]+.42,S[2]-.20],gp:[.9,-.6,.5]}};
M.incline={A:tilt(30,0),B:tilt(30,1),R:tilt(30,2),flat:tilt(1,0),up:1,ang:30,tilt,gear:P=>[...benchG(90+P.p),...(P.bare?[]:[...bar(P.g[1],P.g[2]),...rackB(1.21,-.587)])],cam:[56,22,3.7,[0,.74,-.02]],cams:{side:[88,5,3.5,[0,.74,-.1]],top:[0,60,3.2,[0,.8,-.2]]},
 er:[{k:'steep',cam:'side',W:{A:tilt(60,0),B:tilt(60,1),heat:['fd']},ang:2}]}}
// ---------- chest machine. The seat follows the hips, so it can be too low
const col=(h,z)=>box([0,h/2,z],[.34,h,.12],DK);
{const s={r:[0,.56,0],p:-8,sp:[0,-3,-2],f:[.19,.075,.42],kp:[.2,1,.4],ga:[-1,0,0]},A={...s,g:[.34,.95,.20],gp:[1,-.55,-.35],pro:-8},B=reach({...s,g:[.27,.95,.5],gp:[1,-.7,0]},2,.3,.75,170);
const arm=P=>two(P,g=>{const o=Math.sign(g[0]);return[rod(ad(g,[-.07,0,0]),ad(g,[.07,0,0]),.019,DK),rod(ad(g,[o*.07,0,0]),[o*.50,g[1]-.03,g[2]-.04],.02,YE),rod([o*.50,g[1]-.03,g[2]-.04],[o*.50,.16,.02],.024,YE)]});
M.mchest={A,B,low:{...A,r:[0,.42,0]},off:{...A,p:14,r:[0,.56,.05],gp:[1,-.4,-.4]},gear:P=>[...seat(P.seat||P.r[1]),rod([-.52,.16,.02],[.52,.16,.02],.03,IR),col(1.5,-.42),...arm(P)],cam:[48,12,3.6,[0,.74,.12]],cams:{top:[0,66,3.0,[0,.95,.1]],side:[88,4,3.4,[0,.74,.12]]},
 er:[{k:'shrug',cam:[25,8,2.7,[0,1.05,.1]],W:{A:{shr:20,g:[.34,1.10,.21],gp:[1,.1,-.3]},B:{shr:22,g:[.27,1.10,.56],gp:[1,.1,0]}}},{k:'half',cam:'side',W:{A:{g:[.30,.95,.40]},fx:'fast'}},{k:'lift',cam:'side',W:{A:{sp:[-6,-10,-6],r:[0,.56,.10],p:-14,seat:.56},B:{sp:[-9,-14,-8],r:[0,.57,.15],p:-14,seat:.56},fx:'shake'}}]}}
// ---------- leg press. The hands rest on the safety handles
{const d=[0,Math.sin(45*D),Math.cos(45*D)],h=[0,.42,0],at=k=>[.18,h[1]+d[1]*k-.02,h[2]+d[2]*k],s={r:h,p:-52,sp:[2,2,2],kp:[.42,.8,-.5],fp:128,fy:10,g:[.33,.36,.06],ga:[0,.6,.8],gp:[.7,0,-1]};
M.leg={A:{...s,f:at(.83)},B:{...s,f:at(.50)},C:{...s,f:at(.62)},off:{...s,f:at(.62),p:-30,r:[0,.44,.05]},up:1,gear:P=>{const c=ad([0,P.f[1],P.f[2]],d,.105),u=[0,.707,-.707];return[box(ad(c,u,.05),[.62,.05,.52],DK,45),...[-1,1].flatMap(k=>[rod([k*.17,.10,.42],[k*.17,.80,1.12],.024,IR),rod(ad(ad(c,u,.02),[k*.31,0,0]),ad(ad(c,u,.02),[k*.52,0,0]),.02,ME),rod(ad(ad(c,u,.02),[k*.40,0,0]),ad(ad(c,u,.02),[k*.47,0,0]),.19,PL),rod([k*.33,.27,-.01],[k*.33,.44,.13],.017,YE)]),box([0,.52,-.44],[.42,.80,.08],PA,-50),box([0,.265,.04],[.42,.08,.34],PA,-12),box([0,.06,-.2],[.5,.06,1.0],IR),rod([0,.4,-.5],[0,.05,-.6],.03,IR),rod([.17,.80,1.12],[.17,.02,1.12],.024,IR),rod([-.17,.80,1.12],[-.17,.02,1.12],.024,IR),box([0,.025,.75],[.4,.05,.9],IR)]},cam:[62,14,4.0,[0,.62,.15]],cams:{side:[88,4,3.7,[0,.62,.15]],front:[22,58,3.3,[0,.62,.1]],feet:[164,34,3.5,[0,.70,.1]]},
 er:[{k:'lowback',cam:'side',W:{B:{f:at(.36),r:[0,.45,.03],p:-34,sp:[12,14,6]}}},{k:'knees',cam:'feet',W:{A:{kp:[.1,.8,-.5]},B:{kp:[-.16,.8,-.5]}}},{k:'lock',cam:'side',W:{A:{f:at(.905)}}}]}}
// ---------- squat
{const s={f:[.19,.075,0],fy:20,kp:[.42,0,1],gc:[.36,1.425,-.115],g:[0,0,0],ga:[-1,0,0],gp:[.25,-1,-.55],gr:.02},A={...s,r:[0,.928,.02],p:8,sp:[0,-1,-2]},B={...s,r:[0,.465,-.185],p:42,sp:[2,-3,-4]};
const bk=(P,k)=>ad(k.T.chest,qr(k.Q.chest,B3.su([0,1.425,-.115],B3.G.J.chest)));
M.squat={A,B,IN:{...A,shr:5,sp:[0,-2,-3]},bar:bk,up:1,gear:(P,k)=>{const c=bk(P,k);return[...bar(c[1],c[2]),...(opt.side?[-1]:[-1,1]).flatMap(s=>[rod([s*.60,.02,-.55],[s*.60,1.95,-.55],.028,IR),rod([s*.60,.56,-.55],[s*.60,.56,.25],.02,YE),box([s*.60,.025,-.15],[.07,.05,1.0],IR)])]},cam:[52,8,4.4,[0,.84,-.05]],cams:{front:[8,8,4.1,[0,.80,0]],side:[88,4,4.1,[0,.82,-.05]],back:[158,18,3.1,[0,1.16,0]]},
 er:[{k:'heels',cam:'side',W:{B:{fp:-24,f:[.19,.118,-.03],r:[0,.53,-.12],p:42}}},{k:'knees',cam:'front',W:{A:{},B:{kp:[-.12,0,1]}}},{k:'round',cam:'side',W:{A:{sp:[2,6,8]},B:{sp:[16,22,14],p:44,r:[0,.52,-.27]}}}]}}
// ---------- cable row. M: shoulders pulled back, arms still straight
{const s={r:[0,.44,0],f:[.13,.30,.80],fp:58,fy:4,kp:[.18,1,0],ga:[0,1,.15],c:1},A=reach({...s,p:5,sp:[1,1,1],g:[.055,.78,.7],gp:[.35,-1,-.2],pro:14},2,.45,.95,170),Mi=reach({...s,p:2,sp:[0,0,0],g:[.055,.77,.6],gp:[.35,-1,-.2],pro:-14},2,.35,.9,168),B={...s,p:-3,sp:[-1,-3,-3],g:[.075,.665,.185],gp:[.22,-.35,-1],pro:-16};
M.row={A,B,M:Mi,slump:reach({...s,p:2,sp:[14,16,14],g:[.055,.76,.7],gp:[.35,-1,-.2],pro:16},2,.45,.98,165),gear:P=>{const c=[0,P.g[1],P.g[2]+.10];return[box([0,.27,.05],[.34,.08,.75],PA),rod([0,.25,.05],[0,.03,.05],.04,IR),box([0,.025,.55],[.12,.05,1.5],IR),box([0,.27,.985],[.52,.34,.05],DK,-32),...two(P,g=>[rod(ad(g,[0,-.06,0]),ad(g,[0,.06,0]),.017,DK),rod(ad(g,[0,.06,0]),c,.011,ME),rod(ad(g,[0,-.06,0]),c,.011,ME)]),rod(c,[0,.72,1.32],.007,DK),rod([-.03,.72,1.34],[.03,.72,1.34],.07,YE),box([0,.62,1.45],[.42,1.24,.12],DK)]},cam:[-128,14,3.7,[0,.62,.42]],cams:{side:[-88,4,4.0,[0,.66,.50]],back:[-140,16,3.2,[0,.8,.25]]},
 er:[{k:'swing',cam:'side',W:{A:{p:34,sp:[8,8,6],g:[.055,.66,.98]},B:{p:-30,g:[.075,.72,-.02],gp:[.3,-.3,-1]},fx:'fast'}},{k:'round',cam:'side',W:{A:{sp:[15,18,14],p:4,g:[.055,.76,.68]},B:{sp:[13,17,12],p:-4,pro:12,g:[.075,.68,.28]}}}]}}
// ---------- shoulder machine
{const s={r:[0,.52,0],p:-6,sp:[0,-3,-2],f:[.20,.075,.40],kp:[.25,1,.4],ga:[-1,0,0]},A={...s,g:[.33,1.07,.14],gp:[.75,-1,1.6]},B=reach({...s,g:[.27,1.5,.04],gp:[1,-.4,.8]},1,1.2,1.75,170);
M.mpress={A,B,low:{...A,r:[0,.40,0]},off:{...A,p:14,r:[0,.52,.05]},gear:P=>[...seat(P.seat||P.r[1],-.17,.78,-6),col(1.75,-.45),...two(P,g=>{const o=Math.sign(g[0]);return[rod(ad(g,[-.07,0,0]),ad(g,[.07,0,0]),.019,DK),rod(ad(g,[o*.07,0,0]),[o*.52,g[1],g[2]-.04],.02,YE),rod([o*.52,g[1],g[2]-.04],[o*.42,1.22,-.42],.024,YE)]}),rod([-.45,1.22,-.42],[.45,1.22,-.42],.03,IR)],cam:[42,10,3.8,[0,.90,.05]],cams:{side:[88,4,3.6,[0,.90,.05]]},
 er:[{k:'arch',cam:'side',W:{A:{sp:[-6,-14,-8],r:[0,.52,.08],p:-12,seat:.52},B:{sp:[-9,-19,-10],r:[0,.52,.12],p:-14,seat:.52},fx:'shake'}}]}}
// ---------- rope pushdown. The upper arm keeps its direction, only the forearm turns
{const s={r:[0,.930,-.03],p:8,sp:[1,1,1],f:[.14,.075,0],kp:[.2,0,1],ga:[0,1,.25]},up=[.06,-1,.06],A=armTo({...s,g:[.1,1.2,.36]},up,[-.22,.30,1]),B=armTo({...s,g:[.19,.8,.24],ga:[0,.55,1]},up,[.05,-1,.14]);
M.rope={A,B,cab:{...A,py:1.45},wide:armTo({...s,g:[.1,1.2,.36]},[.75,-1,.35],[-.75,.35,1]),tall:armTo({...s,p:0,r:[0,.932,0],sp:[0,0,0],g:[.1,1.2,.36]},up,[-.22,.30,1]),gear:P=>{const k=[0,P.g[1]+.16,P.g[2]+.10];return[...two(P,g=>[rod(ad(g,[0,-.09,-.03]),k,.013,DK),rod(ad(g,[0,-.10,-.035]),ad(g,[0,-.065,-.02]),.024,DK)]),rod(k,[0,(P.py||2.04)-.02,.62],.007,DK),rod([-.03,P.py||2.04,.64],[.03,P.py||2.04,.64],.07,YE),box([0,1.05,.80],[.40,2.1,.12],DK),box([0,.025,.75],[.7,.05,.5],IR)]},cam:[-128,12,4.2,[0,.92,.12]],cams:{side:[-88,4,4.2,[0,.95,.2]],near:[-104,8,3.4,[0,1.12,.15]],tall:[-88,4,5.3,[0,1.24,.2]]},
 er:[{k:'elbowmove',cam:'near',W:{A:armTo({...s,g:[.1,1.2,.36]},[.2,-.55,.8],[-.2,1,.35]),B:armTo({...s,p:20,g:[.19,.8,.24]},[.1,-1,-.25],[.05,-1,.35])}}]}}
// ---------- dumbbell bench. S: sitting with the dumbbells on the thighs
{const s={...lie,pro:-8},A=reach({...s,g:[.24,1,-.45],gp:[.9,-1,.5]},1,.7,1.3,170),B={...s,g:[.37,.655,-.36],gp:[.95,-1,1.1]},S={...s,r:[0,.555,.10],p:-4,sp:[0,-1,-1],g:[.17,.72,.36],gp:[1,-.6,-.6],pro:0};
M.dbbench={A,B,S,up:1,gear:P=>[...benchG(),...two(P,g=>db(g))],cam:[48,30,3.75,[0,.55,-.05]],cams:{top:[0,80,3.1,[0,.7,-.28]],side:[88,8,3.6,[0,.64,.05]]},er:[{k:'elbow',cam:'top',W:{A:{gp:[1,-.55,-.10]},B:{gp:[1,-.35,.10],g:[.42,.76,-.43]}},ang:1}]}}
// ---------- push-up. T: hands on a bench, which is easier
{const s={fp:-72,fy:0,tp:55,c:0,ga:[-.92,0,.3],gh:[0,0,1.2],kp:[0,-1,.1],gr:0},T=(y,p,g,x={})=>({...s,r:[0,y,0],p,f:[.10,.135,-.86],g,gp:[.9,.55,-1],...x});
// a straight body turning around the toes. th is its angle to the floor
const pl=(th,g,x)=>T(.135+.862*Math.sin(th*D),90-th,g,{...x,r:[0,.135+.862*Math.sin(th*D),-.86+.862*Math.cos(th*D)]}),up=(g,x,lo=5,hi=50)=>{for(let n=0;n<16;n++){const m=(lo+hi)/2;elbow(pl(m,g,x))<170?lo=m:hi=m}return pl(lo,g,x)};
const A=up([.29,.035,.42]),B=pl(2.2,[.29,.035,.42]);
M.pushup={A,B,low:(()=>{let P;for(let p=A.p-10;p<A.p+40;p++){P={...A,r:[0,A.r[1]-.15,A.r[2]+.04],p,sp:[-12,-11,0]};if(elbow(P)<158)break}return P})(),T:up([.29,.475,.26],{bx:1},20,70),TB:pl(27,[.29,.475,.26],{bx:1}),up:1,gear:P=>P.bx?[box([0,.40,.30],[1.0,.08,.30],PA),rod([-.38,.38,.3],[-.38,.02,.3],.03,IR),rod([.38,.38,.3],[.38,.02,.3],.03,IR)]:[],cam:[58,14,3.6,[0,.3,-.1]],cams:{side:[88,5,3.4,[0,.35,-.1]],top:[20,58,3.4,[0,.2,-.05]]},er:[{k:'sag',cam:'side',W:{A:{r:[0,.33,0],p:58,sp:[-12,-10,0]},B:{r:[0,.155,.0],p:76,sp:[-14,-10,0]}}}]}}
// ---------- goblet squat
{const s={f:[.19,.075,0],fy:20,kp:[.42,0,1],ga:[0,1,.1],gr:.05},A={...s,r:[0,.930,-.01],p:4,sp:[0,-2,-2],g:[.05,1.25,.25],gp:[.35,-1,-.1]},B={...s,r:[0,.46,-.20],p:24,sp:[2,-1,-2],g:[.05,.83,.25],gp:[.25,-1,.0]};
M.goblet={A,B,up:1,gear:P=>{const c=[0,P.g[1],P.g[2]];return[rod(ad(c,[0,-.14,0]),ad(c,[0,.10,0]),.02,ME),rod(ad(c,[0,.07,0]),ad(c,[0,.15,0]),.085,PL),rod(ad(c,[0,-.19,0]),ad(c,[0,-.11,0]),.085,PL)]},cam:[40,10,4.0,[0,.76,0]],cams:{front:[8,8,4.0,[0,.76,0]],side:[88,4,4.0,[0,.80,-.05]]},er:[{k:'knees',cam:'front',W:{B:{kp:[-.12,0,1]}}},{k:'round',cam:'side',W:{A:{sp:[2,6,6]},B:{sp:[14,18,12],p:32,r:[0,.50,-.22]}}}]}}
// ---------- deadlift. U: standing over the bar. M: the bar at the knees
{const s={f:[.13,.075,0],fy:8,kp:[.25,0,1],ga:[-1,0,0],gr:.02},H=(r,p,g,i,lo,hi,x={})=>reach({...s,r,p,sp:[0,-1,-2],g,gp:[.6,0,-1],...x},i,lo,hi,174),lean=(r,g,sp=[0,-1,-2])=>{let lo=20,hi=85;for(let n=0;n<16;n++){const p=(lo+hi)/2;elbow({...s,r,p,sp,g,gp:[.6,0,-1]})>172?lo=p:hi=p}return{...s,r,p:(lo+hi)/2,sp,g,gp:[.6,0,-1]}};
const A=lean([0,.62,-.335],[.30,.235,.075]),Mi=lean([0,.79,-.235],[.30,.53,.138]),B=H([0,.932,0],0,[.27,.8,.115],1,1.1,.6),U={...B,g:[.27,.835,.02],bar:[.235,.075]};
M.dead={A,B,M:Mi,U,slack:lean([0,.68,-.32],[.30,.235,.075],[16,20,14]),gear:P=>bar(...(P.bar||[P.g[1],P.g[2]])),cam:[128,12,4.2,[0,.76,0]],cams:{side:[88,4,4.0,[0,.76,0]],front:[36,12,4.0,[0,.72,0]]},
 er:[{k:'round',cam:'side',at:.03,W:{A:lean([0,.70,-.31],[.30,.235,.075],[24,30,22]),B:{sp:[12,16,10],p:2}}},{k:'far',cam:'side',W:{A:{g:[.30,.235,.30],r:[0,.66,-.24],p:64},B:{g:[.30,.80,.30],p:6}}}]}}
// ---------- walking warm-up
{const s={r:[0,.925,0],p:2,sp:[1,0,0],hd:0,c:.7,fy:4,kp:[.15,0,1]};
// the treadmill alone, with its belt running
M.walk={show:'',...(q=>({A:q,B:q}))({r:[0,.928,0],p:0,sp:[0,0,0],hd:0,f:[.13,.075,0],kp:[.15,0,1],ga:[0,.3,1],gp:[.35,0,-1],g:[.36,.84,.04]}),up:1,heat:[],gear:()=>{const p=((opt.t||0)*.9)%.24;return[box([0,.06,0],[.60,.12,1.62],DK),...[-1,1].map(d=>box([d*.36,.09,0],[.10,.16,1.72],IR)),...Array.from({length:6},(_,i)=>{const z=.70-p-i*.24;return Math.abs(z)<.77?box([0,.122,z],[.52,.006,.05],PL):null}).filter(Boolean),box([0,.10,.98],[.82,.20,.36],PA),...[-1,1].flatMap(d=>[rod([d*.38,.1,.92],[d*.38,1.16,1.06],.03,IR),rod([d*.38,.98,1.04],[d*.38,.94,.42],.024,ME),rod([d*.38,.94,.42],[d*.38,.12,.40],.02,IR)]),box([0,1.20,1.05],[.82,.26,.06],DK,-25),box([0,1.215,1.015],[.42,.13,.02],YE,-25)]},cam:[146,20,4.1,[0,.60,.12]],cams:{}}}
// ---------- swaps, for when the machine is busy or missing
{const s={f:[.14,.075,0],fy:10,kp:[.2,0,1],ga:[-.25,0,1],r:[0,.80,-.27],p:58,sp:[0,-1,-2]},A=reach({...s,g:[.22,.5,.16],gp:[.4,0,-1]},1,.8,.3,172),B={...s,g:[.25,.80,-.06],gp:[.30,.6,-1],pro:-12},U=reach({...s,r:[0,.93,-.01],p:3,g:[.25,.8,.03],gp:[.5,0,-1]},1,1.1,.6,172);
M.dbrow={A,B,U,gear:P=>two(P,g=>db(g,[0,0,1])),cam:[118,12,3.6,[0,.68,-.02]],cams:{side:[88,4,3.6,[0,.68,0]]},er:[{k:'swing',cam:'side',W:{B:{p:22,sp:[0,-3,-3],g:[.25,.98,.06],r:[0,.88,-.12]},fx:'fast'}},{k:'round',cam:'side',W:{A:{sp:[16,20,14],p:42},B:{sp:[16,20,14],p:42,g:[.25,.78,.04]}}}]}}
// ---------- seated dumbbell press. S: dumbbells on the thighs
{const s={r:[0,.52,0],p:-6,sp:[0,-3,-2],f:[.20,.075,.40],kp:[.25,1,.4],ga:[-1,0,0]},A={...s,g:[.35,1.09,.11],gp:[.75,-1,1.6]},B=reach({...s,g:[.19,1.5,.04],gp:[1,-.6,.3]},1,1.2,1.75,170);
M.dbpress={A,B,S:{...s,g:[.20,.70,.30],gp:[1,-.4,-.7]},off:{...s,p:14,r:[0,.52,.05],g:[.20,.70,.32],gp:[1,-.4,-.7]},gear:P=>[...seat(.52,-.17,.78,-6),...two(P,g=>db(g))],cam:[42,10,3.8,[0,.90,.05]],cams:{side:[88,4,3.6,[0,.90,.05]]},er:[{k:'arch',cam:'side',W:{A:{sp:[-6,-14,-8],r:[0,.52,.08],p:-12},B:{sp:[-9,-19,-10],r:[0,.52,.12],p:-14},fx:'shake'}}]}}
// ---------- one dumbbell behind the head. The upper arm points up and stays there
{const s={r:[0,.930,0],p:1,sp:[0,-1,-1],f:[.16,.075,0],kp:[.2,0,1],ga:[-.5,.2,1],gr:.045},up=[-.14,1,.08],A=armTo({...s,g:[.04,1.55,-.21]},up,[-.42,-.62,-1]),B=armTo({...s,g:[.04,1.98,-.04]},up,[-.28,1,-.02]);
M.dbext={A,B,low:{...s,g:[.05,1.18,.27],gp:[.4,-1,-.1]},gear:P=>{const c=[0,P.g[1],P.g[2]];return[rod(ad(c,[0,-.13,0]),ad(c,[0,.07,0]),.018,ME),rod(ad(c,[0,.03,0]),ad(c,[0,.11,0]),.07,PL),rod(ad(c,[0,-.18,0]),ad(c,[0,-.10,0]),.07,PL)]},cam:[142,10,4.3,[0,1.05,0]],cams:{side:[88,4,4.3,[0,1.05,0]],near:[128,8,3.0,[0,1.45,0]]},er:[]}}
// ---------- seated leg curl. The thigh stays still, only the lower leg turns
{const s={r:[0,.62,0],p:-8,sp:[0,-1,-1],g:[.30,.60,.06],ga:[0,.3,1],gp:[.3,0,-1],fy:4},th=[.10,.0,1],A={...legTo(s,th,[0,-.12,1]),fp:12},B={...legTo(s,th,[0,-1,-.42]),fp:-20};
M.curl={A,B,far:{...A,r:[0,.62,.11],f:ad(A.f,[0,0,.11]),ax:0},off:{...A,p:12,r:[0,.62,.02]},gear:P=>{const y=P.f[1],z=P.f[2],dy=y-.62,dz=z-.43,l=Math.hypot(dy,dz),n=[0,-dz/l,dy/l].map((v,i)=>i?v*.075:0),q=[0,y+n[1],z+n[2]];return[...seat(.62,-.17,.66,-8),rod([-.24,q[1],q[2]],[.24,q[1],q[2]],.045,DK),rod([.24,q[1],q[2]],[.24,.62,.43],.02,YE),rod([.22,.62,.43],[.27,.62,.43],.045,YE),rod([-.22,.735,.33],[.22,.735,.33],.045,DK),rod([.24,.735,.33],[.24,.40,.30],.02,IR)]},cam:[66,-7,3.5,[0,.62,.14]],cams:{side:[88,2,3.4,[0,.62,.16]]},er:[{k:'liftoff',cam:'side',W:{B:{r:[0,.69,.03],p:-2},fx:'fast'}}]}}
// ---------- equipment alone, for the intro and quiet screens
{const s={r:[0,.928,0],p:0,sp:[0,0,0],hd:0,f:[.13,.075,0],kp:[.15,0,1],ga:[0,.3,1],gp:[.35,0,-1],g:[.36,.84,.04]};
const load=(y,z,n,out=0)=>{const w=1.02,L=[[.10,.030],[.225,.055],[.225,.055],[.19,.045]],o=[rod([-w,y,z],[w,y,z],.014,ME)];for(const d of[-1,1]){let x=.62;o.push(rod([d*(x-.03),y,z],[d*x,y,z],.03,ME),rod([d*x,y,z],[d*w,y,z],.022,ME));L.forEach(([r,t],i)=>{const u=Math.max(0,Math.min(1,n-i));if(!u)return;const e=(1-u)**2*1.3;o.push(rod([d*(x+e),y,z],[d*(x+e+t),y,z],r,[YE,PL,DK,PL][i]),rod([d*(x+e+t),y,z],[d*(x+e+t+.004),y,z],r*.32,ME));x+=t+.006})}return o};
const rack=()=>[-1,1].flatMap(d=>[rod([d*.48,.02,-.05],[d*.48,1.55,-.05],.03,IR),box([d*.48,.025,0],[.09,.05,.9],IR),box([d*.48,1.02,.05],[.05,.05,.16],YE)]).concat(rod([-.48,1.5,-.05],[.48,1.5,-.05],.024,IR));
opt.n=3;opt.y=0;opt.path=0;
M.rack={A:s,B:s,show:'',up:1,heat:[],gear:()=>[...rack(),...load(1.07+opt.y,.06,opt.n),...(opt.path?[{...rod([.0,1.07,.06],[.0,1.07-.62*opt.path,.06],.012,HO),em:.9},ball([0,1.07+opt.y,.06],.035,HO)]:[])],cam:[28,10,4.3,[0,.92,0]],cams:{}};
M.map={A:{...armTo({...s,g:[.42,.86,.03]},[.42,-1,.0],[.25,-1,.12]),f:[.17,.075,0]},show:'atlm',heat:[],gear:()=>[],cam:[0,3,3.4,[0,.8,0]],cams:{}};
M.dumb={A:s,B:s,show:'',up:1,heat:[],gear:()=>{const t=opt.t||0,c=[0,.62+.03*Math.sin(t*1.6),0],q=qa([0,0,1],22),v=x=>ad(c,qr(q,[x,0,0]));return[rod(v(-.16),v(.16),.026,ME),...[-1,1].flatMap(d=>[rod(v(d*.13),v(d*.21),.13,PL),rod(v(d*.21),v(d*.27),.10,DK),rod(v(d*.27),v(d*.29),.035,ME)])]},cam:[24,12,1.75,[0,.62,0]],cams:{}}}
const FO={"elbow": "E", "bounce": "g", "heavy": "pelvis", "steep": "ua", "shrug": "ua", "half": "g", "lift": "spB", "lowback": "pelvis", "knees": "K", "lock": "K", "heels": "foot", "round": "spB", "swing": "chest", "arch": "spA", "elbowmove": "E", "sag": "pelvis", "far": "g", "liftoff": "pelvis"};M.foc=FO;// which muscles: [work most, help, keep you steady]. Sources: TRAINING.md, section 11
const WHO={bench:['chest','tri fd upch','rc bi fore'],incline:['upch','chest fd tri','rc bi fore'],mchest:['chest','tri fd upch','rc bi'],dbbench:['chest','tri fd upch','rc bi fore'],pushup:['chest','tri fd upch serr','abs obl rc quad glute'],
leg:['quad','glute add ham calf',''],squat:['quad glute','add low calf','ham abs obl mid'],goblet:['quad glute','add low calf','ham abs obl bi fore'],curl:['ham','calf add',''],dead:['low glute ham quad','add trap mid lat fore','abs obl calf'],
row:['lat mid','rd bi fore trap','rc low abs'],dbrow:['lat mid','rd bi fore trap','rc low glute ham'],mpress:['fd sd','tri trap upch serr','rc fore'],dbpress:['fd sd','tri trap upch serr','rc fore abs'],rope:['tri','','fore lat abs'],dbext:['tri','','fd sd fore abs']};
for(const k in WHO){const[a,b,c]=WHO[k].map(x=>x.split(' ').filter(Boolean));Object.assign(M[k],{heat:a,also:b,hold:c,show:'atl'})}
M.mix=mix;M.gap=gap;M.theme=theme;M.opt=opt;M.lines=lines;M.deg=deg;
return M})();
// where the body is at time t (seconds): slow down, a short stop, then back
const B3pose=(m,t,w)=>{if(m.fn)return[m.fn(t),0];const W=w||{},A={...m.A,...W.A},B={...m.B,...W.B},fx=W.fx;const ez=x=>x*x*(3-2*x);let k;t+=0;const go=fx==='fast'||fx==='bounce'?.55:fx==='shake'?1.5:m.up?1.9:1.2,bk=fx==='fast'||fx==='bounce'?.45:fx==='shake'?2.4:m.up?1.2:1.9,h1=fx==='bounce'?0:.35,h2=fx==='bounce'?0:.35,T=go+h1+bk+h2;const x=t%T;k=x<go?(fx==='bounce'?(x/go)**2:ez(x/go)):x<go+h1?1:x<go+h1+bk?(fx==='bounce'?1-Math.sqrt((x-go-h1)/bk):1-ez((x-go-h1)/bk)):0;const P=MV.mix(A,B,k);if(fx==='shake'){const s=Math.sin(t*38)*.007+Math.sin(t*23)*.006;P.g=[P.g[0],P.g[1]+s,P.g[2]+s*.5];if(!P.gR)P.gR=[-P.g[0],P.g[1]-s*2+Math.sin(t*3)*.02,P.g[2]]}return[P,k,T]};
