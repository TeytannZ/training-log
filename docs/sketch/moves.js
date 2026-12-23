// Every exercise is two body positions (start, end) in metres, plus the equipment and the usual mistakes.
// Wrong versions change only what is wrong, so the eye sees one difference.
const MV=(()=>{const{box,rod,ball,band,orth,ad,su,nm,len,qa,qr,D}=B3;
const ME=[.55,.59,.66],DK=[.16,.20,.30],PA=[.20,.26,.42],PL=[.13,.30,.86],YE=[.98,.74,.12],IR=[.36,.40,.48];
// a machine-like look on purpose: same thickness everywhere, coloured joints
const LN=[1,1,1],JT=[1,1,1],HO=[1,.3,.1];
// colours come from the look: metal, dark, pad, plate, moving part, frame, line, joint, muscle
const theme=t=>[ME,DK,PA,PL,YE,IR,LN,JT,HO].forEach((a,i)=>t[i].forEach((v,j)=>a[j]=v));
// side: seen from the side, so plates get small and the near post goes away
const H=Object.fromEntries('chest upch quad glute ham back delt tri low bi shin'.split(' ').map(k=>[k,[k]]));const hh=(...k)=>k.flatMap(x=>H[x]);
const opt={side:0,big:1};const bar=(y,z,w=1.02,r0=.215,c=PL)=>{const r=r0*(opt.side?.42:1)*opt.big;return[rod([-w,y,z],[w,y,z],.014,ME),...[-1,1].flatMap(s=>[rod([s*(w-.30),y,z],[s*(w-.25),y,z],r,c),rod([s*(w-.245),y,z],[s*(w-.205),y,z],r*.72,DK),rod([s*(w-.33),y,z],[s*(w-.30),y,z],.028,ME)])]};
const db=(g,ax=[1,0,0],c=PL)=>{const e=k=>ad(g,ax,k);return[rod(e(-.11),e(.11),.015,ME),rod(e(-.15),e(-.07),.055,c),rod(e(.07),e(.15),.055,c)]};
const two=(P,f)=>[P.g,[-P.g[0],P.g[1],P.g[2]]].flatMap(f);
const benchG=(a=0)=>{const q=qa([1,0,0],a),pv=[0,.41,.02],up=x=>ad(pv,qr(q,[0,-.005,-x]));return[box(up(.42),[.29,.075,.84],PA,0,q),box([0,.405,.22],[.29,.075,.34],PA),rod([0,.37,.28],[0,.02,.34],.03,IR),rod([0,.37,-.35],[0,.02,-.5],.03,IR),box([0,.025,.34],[.5,.05,.07],IR),box([0,.025,-.5],[.5,.05,.07],IR),...(a?[rod(up(.55),[0,.05,-.35],.022,IR)]:[])]};
// what is drawn of the person: only the joints that matter for this exercise. a arms, t back line, l legs, p one straight line from hip to floor. Never a head
const lines=(P,k,show,heat=[],hot=1)=>{const{T,Q}=k,o=[],seg=(a,b,r)=>o.push(rod(a,b,r,LN)),dot=(c,r)=>o.push(ball(c,r,JT)),has=x=>show.includes(x);
const f=(b,v)=>ad(T[b],qr(Q[b],v));
if(has('t')){seg(T.pelvis,T.spA,.024);seg(T.spA,T.spB,.024);seg(T.spB,T.chest,.024);dot(T.spA,.027);dot(T.spB,.027);dot(T.chest,.03)}
if(has('t')||has('a')){for(const s of'LR'){seg(T.chest,T['ua'+s],.022);dot(T['ua'+s],.04)}}
if(has('t')||has('l')){seg(T.ulL,T.ulR,.026);for(const s of'LR')dot(T['ul'+s],.042)}
if(has('p')){const e=ad(T.footL,su(T.footR,T.footL),.5);seg(T.pelvis,e,.028);dot(e,.034)}
for(const s of'LR'){const m=s==='R',sg=m?-1:1;
if(has('a')){const g=P['g'+s]||(P.gc?null:m?[-P.g[0],P.g[1],P.g[2]]:P.g),e=T['E'+s];seg(T['ua'+s],e,.024);seg(e,g||T['hand'+s],.021);dot(e,.036);dot(g||T['hand'+s],.031)}
if(has('l')){const h=T['ul'+s],n=T['K'+s],a=T['foot'+s],to=f('toe'+s,[0,-.02,.07]),he=f('foot'+s,[0,-.055,-.06]);seg(h,n,.03);seg(n,a,.026);dot(n,.042);dot(a,.032);seg(he,to,.022);seg(a,he,.018);dot(he,.022);dot(to,.022)}
const U=T['ua'+s],E=T['E'+s],au=nm(su(E,U)),mir=v=>m?[-v[0],v[1],v[2]]:v,cv=orth(P['gp'+s]||mir(P.gp||[1,0,-1]),au),HP=T['ul'+s],K=T['K'+s],lu=nm(su(K,HP)),kf=orth(P['kp'+s]||mir(P.kp||[0,0,1]),lu);
for(const x of heat){const n=x.n||x,w=(x.k||1)*hot,b=(a,c,r,rest)=>o.push(band(a,c,r*Math.min(1.35,Math.max(.75,Math.sqrt(rest/len(su(c,a))))),HO.map((v,i)=>LN[i]+(v-LN[i])*Math.max(.12,w)),.25+.35*w));const up=q=>ad(U,su(E,U),q),lg=q=>ad(HP,su(K,HP),q);
if(n==='chest')b(f('chest',[sg*.025,-.10,.12]),up(.34),.046,.26);if(n==='upch')b(f('chest',[sg*.025,.0,.11]),up(.3),.040,.25);
if(n==='back'){b(f('spB',[sg*.03,-.02,-.05]),up(.2),.046,.33);b(f('chest',[sg*.03,.0,-.06]),ad(U,[0,0,0]),.032,.2)}
if(n==='delt')b(ad(ad(U,cv,.02),au,-.035),ad(up(.42),cv,.025),.047,.2);
if(n==='tri')b(ad(up(.10),cv,.045),ad(up(.92),cv,.035),.036,.24);if(n==='bi')b(ad(up(.15),cv,-.045),ad(up(.95),cv,-.035),.034,.22);
if(n==='quad')b(ad(lg(.08),kf,.05),ad(lg(.95),kf,.045),.054,.36);if(n==='ham')b(ad(lg(.12),kf,-.055),ad(lg(.95),kf,-.045),.044,.34);
if(n==='glute')b(f('pelvis',[sg*.05,.04,-.10]),ad(lg(.28),kf,-.055),.058,.2);
if(n==='low')b(f('pelvis',[sg*.03,.03,-.05]),f('spB',[sg*.03,0,-.05]),.028,.2);if(n==='shin')b(ad(K,su(T['foot'+s],K),.1),ad(K,su(T['foot'+s],K),.7),.04,.25)}}
return o};
const lie={r:[0,.555,.02],p:-90,sp:[0,-7,-5],hd:-4,f:[.24,.075,.44],kp:[.35,1,.25],fy:16,ga:[-1,0,0]};
const seat=(y,b=-.17,t=.62,a=-8)=>[box([0,y-.17,.12],[.38,.07,.44],PA),box([0,y+.27,b-.035],[.32,t,.07],PA,a),rod([0,y-.2,.1],[0,.03,.1],.04,IR),box([0,.025,.1],[.55,.05,.7],IR)];
const M={};
// ---------- bench press
{const A={...lie,g:[.40,1.10,-.45],gp:[.9,-1,.55]},B={...lie,g:[.40,.745,-.335],gp:[.95,-1,1.03]};
M.bench={show:'at',A,B,up:1,heat:hh('chest'),also:hh('tri'),gear:P=>[...benchG(),...bar(P.g[1],P.g[2]),...(opt.side?[-1]:[-1,1]).flatMap(s=>[rod([s*.56,.02,-.62],[s*.56,1.12,-.62],.028,IR),box([s*.56,.025,-.62],[.08,.05,.55],IR)])],
 cam:[52,16,3.5,[0,.62,-.12]],cams:{top:[0,78,3.0,[0,.7,-.28]],side:[88,6,3.0,[0,.62,-.1]]},
 er:[{k:'elbow',cam:'top',W:{A:{gp:[1,-.55,-.10]},B:{gp:[1,-.35,.16],g:[.40,.745,-.40]}},ang:1},
     {k:'bounce',cam:'side',W:{fx:'bounce'}},
     {k:'heavy',cam:'side',W:{A:{r:[0,.60,.02],p:-84,sp:[0,-12,-8]},B:{g:[.40,.90,-.38],r:[0,.655,.02],p:-76,sp:[0,-16,-12]},fx:'shake'}}]}}
// ---------- incline bench press
{const tilt=(a,top)=>{const s=.47,S=[0,.555+s*Math.sin(a*D),.02-s*Math.cos(a*D)];return{...lie,p:-90+a,g:top?[.40,S[1]+.53,S[2]+.05]:[.40,S[1]+.17,S[2]+.12+.05*a/30],gp:top?[.9,-1,.5]:[.95,-1,.6]}};
M.incline={show:'at',A:tilt(30,1),B:tilt(30,0),up:1,heat:hh('upch'),also:hh('delt'),ang:30,tilt,gear:(P)=>[...benchG(90+P.p),...bar(P.g[1],P.g[2])],cam:[60,14,3.6,[0,.78,-.1]],cams:{side:[88,5,3.3,[0,.78,-.1]]},
 er:[{k:'steep',cam:'side',W:{A:tilt(60,1),B:tilt(60,0),heat:hh('delt')},ang:2}]}}
// ---------- chest machine
{const s={r:[0,.56,0],p:-8,sp:[0,-3,-2],hd:8,f:[.19,.075,.42],kp:[.2,1,.4],ga:[-1,0,0]},A={...s,g:[.37,.95,.21],gp:[1,-.55,-.35],pro:-8},B={...s,g:[.31,.95,.54],gp:[1,-.7,0]};
const arm=(P,k)=>two(P,g=>{const o=Math.sign(g[0]);return[rod(ad(g,[-.07,0,0]),ad(g,[.07,0,0]),.019,DK),rod(ad(g,[o*.07,0,0]),[o*.50,g[1]-.03,g[2]-.04],.02,YE),rod([o*.50,g[1]-.03,g[2]-.04],[o*.50,.16,.02],.024,YE)]});
M.mchest={show:'at',A,B,heat:hh('chest'),also:hh('tri'),gear:P=>[...seat(.56),rod([-.52,.16,.02],[.52,.16,.02],.03,IR),box([0,.78,-.42],[.34,1.5,.12],DK),...arm(P)],cam:[48,12,3.5,[0,.82,.08]],cams:{top:[0,66,3.0,[0,.95,.1]],side:[88,4,3.2,[0,.82,.1]]},
 er:[{k:'shrug',cam:[25,8,2.7,[0,1.05,.1]],W:{A:{shr:20,g:[.37,1.10,.21],gp:[1,.1,-.3]},B:{shr:22,g:[.31,1.10,.52],gp:[1,.1,0]}}},{k:'half',cam:'side',W:{A:{g:[.33,.95,.40]},fx:'fast'}},{k:'lift',cam:'side',W:{A:{sp:[-6,-10,-6],r:[0,.56,.10],p:-14},B:{sp:[-9,-14,-8],r:[0,.57,.15],p:-14},fx:'shake'}}]}}
// ---------- leg press
{const d=[0,Math.sin(45*D),Math.cos(45*D)],h=[0,.42,0],at=k=>[.15,h[1]+d[1]*k-.02,h[2]+d[2]*k],s={r:h,p:-52,sp:[2,2,2],hd:16,kp:[.38,.8,-.5],fp:128,fy:10,g:[.33,.36,.06],ga:[0,.6,.8],gp:[.7,0,-1]};
M.leg={show:'lt',A:{...s,f:at(.83)},B:{...s,f:at(.50)},up:1,heat:hh('quad'),also:hh('glute'),gear:P=>{const c=ad([0,P.f[1],P.f[2]],d,.105),u=[0,.707,-.707];return[box(ad(c,u,.05),[.62,.05,.52],DK,45),...[-1,1].flatMap(k=>[rod([k*.17,.10,.42],[k*.17,.80,1.12],.024,IR),rod(ad(ad(c,u,.02),[k*.31,0,0]),ad(ad(c,u,.02),[k*.52,0,0]),.02,ME),rod(ad(ad(c,u,.02),[k*.40,0,0]),ad(ad(c,u,.02),[k*.47,0,0]),.19,PL),rod([k*.33,.27,-.01],[k*.33,.44,.13],.017,YE)]),box([0,.52,-.44],[.42,.80,.08],PA,-50),box([0,.265,.04],[.42,.08,.34],PA,-12),box([0,.06,-.2],[.5,.06,1.0],IR),rod([0,.4,-.5],[0,.05,-.6],.03,IR),rod([.17,.80,1.12],[.17,.02,1.12],.024,IR),rod([-.17,.80,1.12],[-.17,.02,1.12],.024,IR),box([0,.025,.75],[.4,.05,.9],IR)]},cam:[62,14,4.0,[0,.62,.15]],cams:{side:[88,4,3.7,[0,.62,.15]],front:[22,58,3.3,[0,.62,.1]]},
 er:[{k:'lowback',cam:'side',W:{B:{f:at(.36),r:[0,.45,.03],p:-34,sp:[12,14,6]}}},{k:'knees',cam:'front',W:{A:{kp:[.1,.8,-.5]},B:{kp:[-.16,.8,-.5]}}},{k:'lock',cam:'side',W:{A:{f:at(.90)}}}]}}
// ---------- squat
{const s={f:[.18,.075,0],fy:18,kp:[.36,0,1],gc:[.40,1.445,-.135],g:[0,0,0],ga:[-1,0,0],gp:[.25,-1,-.55],gr:.02},A={...s,r:[0,.925,-.01],p:6,sp:[0,-2,-3],hd:-2},B={...s,r:[0,.465,-.25],p:36,sp:[2,-3,-4],hd:-20};
const bk=(P,k)=>ad(k.T.chest,qr(k.Q.chest,B3.su([0,1.445,-.135],B3.G.J.chest)));
M.squat={show:'lt',A,B,up:1,heat:hh('quad'),also:hh('glute'),gear:(P,k)=>{const c=bk(P,k);return[...bar(c[1],c[2]),...(opt.side?[-1]:[-1,1]).flatMap(s=>[rod([s*.60,.02,-.55],[s*.60,1.95,-.55],.028,IR),rod([s*.60,.56,-.55],[s*.60,.56,.25],.02,YE),box([s*.60,.025,-.15],[.07,.05,1.0],IR)])]},cam:[52,8,4.4,[0,.92,-.05]],cams:{front:[8,8,4.1,[0,.85,0]],side:[88,4,4.1,[0,.88,-.05]]},
 er:[{k:'heels',cam:'side',W:{B:{fp:-24,f:[.18,.118,-.03],r:[0,.53,-.12],p:42}}},{k:'knees',cam:'front',W:{A:{},B:{kp:[-.12,0,1]}}},{k:'round',cam:'side',W:{A:{sp:[2,6,8]},B:{sp:[16,22,14],p:44,r:[0,.52,-.27]}}}]}}
// ---------- cable row
{const s={r:[0,.44,0],f:[.13,.30,.80],fp:58,fy:4,kp:[.18,1,0],ga:[0,1,.15],c:1},A={...s,p:6,sp:[3,4,3],hd:-6,g:[.055,.80,.60],gp:[.35,-1,-.2],pro:12},B={...s,p:-3,sp:[-1,-3,-3],hd:4,g:[.07,.66,.24],gp:[.25,-.25,-1],pro:-16};
M.row={show:'at',A,B,heat:hh('back'),also:hh('bi'),gear:P=>{const c=[0,P.g[1],P.g[2]+.10];return[box([0,.27,.05],[.34,.08,.75],PA),rod([0,.25,.05],[0,.03,.05],.04,IR),box([0,.025,.55],[.12,.05,1.5],IR),box([0,.27,.985],[.52,.34,.05],DK,-32),...two(P,g=>[rod(ad(g,[0,-.06,0]),ad(g,[0,.06,0]),.017,DK),rod(ad(g,[0,.06,0]),c,.011,ME),rod(ad(g,[0,-.06,0]),c,.011,ME)]),rod(c,[0,.72,1.32],.007,DK),rod([-.03,.72,1.34],[.03,.72,1.34],.07,YE),box([0,.62,1.45],[.42,1.24,.12],DK)]},cam:[-128,14,3.7,[0,.62,.42]],cams:{side:[-88,4,3.5,[0,.70,.42]],back:[-140,16,3.2,[0,.8,.25]]},
 er:[{k:'swing',cam:'side',W:{A:{p:34,sp:[8,8,6],g:[.055,.70,.84]},B:{p:-30,g:[.07,.72,.02],gp:[.3,-.3,-1]},fx:'fast'}},{k:'round',cam:'side',W:{A:{sp:[14,18,14],p:4,g:[.055,.78,.62]},B:{sp:[13,17,12],p:-4,pro:12,g:[.07,.70,.30]}}}]}}
// ---------- shoulder machine
{const s={r:[0,.52,0],p:-6,sp:[0,-3,-2],hd:6,f:[.20,.075,.40],kp:[.25,1,.4],ga:[-1,0,0]},A={...s,g:[.35,1.14,.10],gp:[.9,-1,.45]},B={...s,g:[.29,1.50,.05],gp:[1,-.6,.3]};
M.mpress={show:'at',A,B,heat:hh('delt'),also:hh('tri'),gear:P=>[...seat(.52,-.17,.78,-6),box([0,.9,-.45],[.34,1.75,.12],DK),...two(P,g=>{const o=Math.sign(g[0]);return[rod(ad(g,[-.07,0,0]),ad(g,[.07,0,0]),.019,DK),rod(ad(g,[o*.07,0,0]),[o*.52,g[1],g[2]-.04],.02,YE),rod([o*.52,g[1],g[2]-.04],[o*.42,1.22,-.42],.024,YE)]}),rod([-.45,1.22,-.42],[.45,1.22,-.42],.03,IR)],cam:[42,10,3.4,[0,1.02,0]],cams:{side:[88,4,3.2,[0,1.0,0]]},
 er:[{k:'arch',cam:'side',W:{A:{sp:[-6,-14,-8],r:[0,.52,.08],p:-12},B:{sp:[-9,-19,-10],r:[0,.52,.12],p:-14},fx:'shake'}},{k:'shrug',cam:[25,8,2.8,[0,1.1,0]],W:{A:{shr:8},B:{shr:30}}}]}}
// ---------- rope pushdown
{const s={r:[0,.925,0],p:7,sp:[1,1,1],hd:0,f:[.14,.075,0],kp:[.2,0,1],ga:[0,1,.25]},A={...s,g:[.10,1.20,.36],gp:[.2,-.35,-1]},B={...s,g:[.19,.80,.24],gp:[.15,.1,-1],ga:[0,.55,1]};
M.rope={show:'at',A,B,heat:hh('tri'),gear:P=>{const k=[0,P.g[1]+.16,P.g[2]+.10];return[...two(P,g=>[rod(ad(g,[0,-.09,-.03]),k,.013,DK),rod(ad(g,[0,-.10,-.035]),ad(g,[0,-.065,-.02]),.024,DK)]),rod(k,[0,2.02,.62],.007,DK),rod([-.03,2.04,.64],[.03,2.04,.64],.07,YE),box([0,1.05,.80],[.40,2.1,.12],DK),box([0,.025,.75],[.7,.05,.5],IR)]},cam:[-58,10,2.9,[0,1.22,.22]],cams:{side:[-88,4,2.7,[0,1.18,.2]]},
 er:[{k:'elbowmove',cam:'side',W:{A:{g:[.10,1.42,.42],gp:[.3,-.9,-.3]},B:{g:[.19,.86,.34],gp:[.3,-.2,-1],p:20}}}]}}
// ---------- dumbbell bench, push-up, dumbbell row, goblet squat, deadlift
{const A={...lie,g:[.27,1.09,-.44],gp:[.9,-1,.5]},B={...lie,g:[.43,.80,-.36],gp:[.95,-1,1.3]};
M.dbbench={show:'at',A,B,up:1,heat:hh('chest'),also:hh('tri'),gear:P=>[...benchG(),...two(P,g=>db(g))],cam:[52,16,3.5,[0,.62,-.12]],cams:{top:[0,78,3.0,[0,.7,-.28]]},er:[{k:'elbow',cam:'top',W:{A:{gp:[1,-.55,-.10]},B:{gp:[1,-.35,.16],g:[.43,.80,-.42]}},ang:1}]}}
{const s={hd:-14,fp:-72,fy:0,tp:55,c:0,ga:[-.92,0,.3],gh:[0,0,1.2],kp:[0,-1,.1],gr:0},T=(y,p,g)=>({...s,r:[0,y,0],p,f:[.10,.135,-.86],g,gp:[.9,.55,-1]});
M.pushup={show:'atp',A:T(.45,71,[.30,.035,.56]),B:T(.235,86,[.30,.035,.50]),up:1,heat:hh('chest'),also:hh('tri'),gear:()=>[],cam:[58,14,3.6,[0,.3,-.1]],cams:{side:[88,5,3.4,[0,.35,-.1]]},er:[{k:'sag',cam:'side',W:{A:{r:[0,.33,0],p:58,sp:[-12,-10,0]},B:{r:[0,.155,.0],p:76,sp:[-14,-10,0]}}}]}}
{const s={f:[.18,.075,0],fy:20,kp:[.4,0,1],ga:[0,1,.1],gr:.05},A={...s,r:[0,.925,-.01],p:4,sp:[0,-2,-2],hd:0,g:[.05,1.22,.27],gp:[.5,-1,-.1]},B={...s,r:[0,.46,-.20],p:24,sp:[2,-1,-2],hd:-12,g:[.05,.80,.26],gp:[.5,-1,.1]};
M.goblet={show:'lt',A,B,up:1,heat:hh('quad'),also:hh('glute'),gear:P=>{const c=[0,P.g[1],P.g[2]];return[rod(ad(c,[0,-.14,0]),ad(c,[0,.10,0]),.02,ME),rod(ad(c,[0,.07,0]),ad(c,[0,.15,0]),.085,PL),rod(ad(c,[0,-.19,0]),ad(c,[0,-.11,0]),.085,PL)]},cam:[40,8,4.3,[0,.85,0]],cams:{front:[8,8,4.0,[0,.8,0]],side:[88,4,4.0,[0,.85,-.05]]},er:[{k:'knees',cam:'front',W:{B:{kp:[-.12,0,1]}}},{k:'round',cam:'side',W:{A:{sp:[2,6,6]},B:{sp:[14,18,12],p:32,r:[0,.50,-.22]}}}]}}
{const s={f:[.13,.075,0],fy:8,kp:[.25,0,1],ga:[-1,0,0],gr:.02},A={...s,r:[0,.62,-.30],p:58,sp:[0,-3,-3],hd:-34,g:[.27,.235,.085],gp:[.6,0,-1]},B={...s,r:[0,.925,0],p:0,sp:[0,-1,-2],hd:0,g:[.27,.79,.13],gp:[.6,0,-1]};
M.dead={show:'lt',A,B,heat:[...hh('ham'),...hh('glute')],also:hh('low'),gear:P=>bar(P.g[1],P.g[2]),cam:[55,8,4.4,[0,.85,0]],cams:{side:[88,4,4.0,[0,.8,0]]},
 er:[{k:'round',cam:'side',W:{A:{sp:[18,24,16],p:46,r:[0,.66,-.30]},B:{}}},{k:'far',cam:'side',W:{A:{g:[.27,.235,.30],r:[0,.66,-.22],p:66},B:{g:[.27,.80,.30],p:6}}}]}}
// ---------- walking warm-up
{const s={r:[0,.925,0],p:2,sp:[1,0,0],hd:0,c:.7,fy:4,kp:[.15,0,1]};
// the treadmill alone, with its belt running
M.walk={show:'',...(q=>({A:q,B:q}))({r:[0,.928,0],p:0,sp:[0,0,0],hd:0,f:[.13,.075,0],kp:[.15,0,1],ga:[0,.3,1],gp:[.35,0,-1],g:[.36,.84,.04]}),up:1,heat:[],gear:()=>{const p=((opt.t||0)*.9)%.24;return[box([0,.06,0],[.60,.12,1.62],DK),...[-1,1].map(d=>box([d*.36,.09,0],[.10,.16,1.72],IR)),...Array.from({length:6},(_,i)=>{const z=.70-p-i*.24;return Math.abs(z)<.77?box([0,.122,z],[.52,.006,.05],PL):null}).filter(Boolean),box([0,.10,.98],[.82,.20,.36],PA),...[-1,1].flatMap(d=>[rod([d*.38,.1,.92],[d*.38,1.16,1.06],.03,IR),rod([d*.38,.98,1.04],[d*.38,.94,.42],.024,ME),rod([d*.38,.94,.42],[d*.38,.12,.40],.02,IR)]),box([0,1.20,1.05],[.82,.26,.06],DK,-25),box([0,1.215,1.015],[.42,.13,.02],YE,-25)]},cam:[146,20,4.1,[0,.60,.12]],cams:{}}}
// ---------- swaps, for when the machine is busy or missing
{const s={f:[.14,.075,0],fy:10,kp:[.2,0,1],ga:[-.25,0,1],r:[0,.80,-.27],p:58,sp:[0,-3,-3],hd:-30},A={...s,g:[.25,.50,.17],gp:[.4,0,-1]},B={...s,g:[.25,.80,-.02],gp:[.35,.6,-1],pro:-12};
M.dbrow={show:'at',A,B,heat:hh('back'),also:hh('bi'),gear:P=>two(P,g=>db(g,[0,0,1])),cam:[118,12,2.4,[0,.95,.1]],cams:{side:[88,4,2.3,[0,.95,.15]]},er:[{k:'swing',cam:'side',W:{B:{p:22,sp:[0,-3,-3],g:[.25,.98,.06],r:[0,.88,-.12]},fx:'fast'}},{k:'round',cam:'side',W:{A:{sp:[16,20,14],p:42},B:{sp:[16,20,14],p:42,g:[.25,.78,.04]}}}]}}
{const s={r:[0,.52,0],p:-6,sp:[0,-3,-2],hd:6,f:[.20,.075,.40],kp:[.25,1,.4],ga:[-1,0,0]},A={...s,g:[.35,1.13,.09],gp:[.9,-1,.45]},B={...s,g:[.20,1.51,.05],gp:[1,-.6,.3]};
M.dbpress={show:'at',A,B,heat:hh('delt'),also:hh('tri'),gear:P=>[...seat(.52,-.17,.78,-6),...two(P,g=>db(g))],cam:[42,10,3.3,[0,1.0,0]],cams:{side:[88,4,3.2,[0,1.0,0]]},er:[{k:'arch',cam:'side',W:{A:{sp:[-6,-14,-8],r:[0,.52,.08],p:-12},B:{sp:[-9,-19,-10],r:[0,.52,.12],p:-14},fx:'shake'}}]}}
{const s={r:[0,.925,0],p:2,sp:[0,-1,-1],hd:0,f:[.14,.075,0],kp:[.2,0,1],ga:[-.5,.2,1],gr:.045},A={...s,g:[.04,1.55,-.21],gp:[.35,1,.75]},B={...s,g:[.04,1.98,-.04],gp:[.6,.4,1]};
M.dbext={show:'at',A,B,heat:hh('tri'),gear:P=>{const c=[0,P.g[1],P.g[2]];return[rod(ad(c,[0,-.13,0]),ad(c,[0,.07,0]),.018,ME),rod(ad(c,[0,.03,0]),ad(c,[0,.11,0]),.07,PL),rod(ad(c,[0,-.18,0]),ad(c,[0,-.10,0]),.07,PL)]},cam:[142,10,2.9,[0,1.45,0]],cams:{side:[88,4,2.9,[0,1.45,0]]},er:[]}}
{const s={r:[0,.62,0],p:-8,sp:[0,-1,-1],hd:6,g:[.30,.60,.06],ga:[0,.3,1],gp:[.3,0,-1],kp:[.12,1,.2],fy:4},A={...s,f:[.12,.50,.80],fp:20},B={...s,f:[.12,.25,.20],fp:-20};
M.curl={show:'lt',A,B,heat:hh('ham'),gear:P=>[...seat(.62,-.17,.66,-8),rod([-.24,P.f[1]-.06,P.f[2]-.05],[.24,P.f[1]-.06,P.f[2]-.05],.05,DK),rod([.24,P.f[1]-.06,P.f[2]-.05],[.24,.56,.40],.02,YE),rod([-.22,.70,.34],[.22,.70,.34],.045,DK),rod([.24,.70,.34],[.24,.40,.30],.02,IR)],cam:[66,10,3.6,[0,.68,.12]],cams:{side:[88,2,3.4,[0,.66,.12]]},er:[{k:'liftoff',cam:'side',W:{B:{r:[0,.69,.03],p:-2},fx:'fast'}}]}}
// ---------- equipment alone, for the intro and quiet screens
{const s={r:[0,.928,0],p:0,sp:[0,0,0],hd:0,f:[.13,.075,0],kp:[.15,0,1],ga:[0,.3,1],gp:[.35,0,-1],g:[.36,.84,.04]};
const load=(y,z,n,out=0)=>{const w=1.02,L=[[.10,.030],[.225,.055],[.225,.055],[.19,.045]],o=[rod([-w,y,z],[w,y,z],.014,ME)];for(const d of[-1,1]){let x=.62;o.push(rod([d*(x-.03),y,z],[d*x,y,z],.03,ME),rod([d*x,y,z],[d*w,y,z],.022,ME));L.forEach(([r,t],i)=>{const u=Math.max(0,Math.min(1,n-i));if(!u)return;const e=(1-u)**2*1.3;o.push(rod([d*(x+e),y,z],[d*(x+e+t),y,z],r,[YE,PL,DK,PL][i]),rod([d*(x+e+t),y,z],[d*(x+e+t+.004),y,z],r*.32,ME));x+=t+.006})}return o};
const rack=()=>[-1,1].flatMap(d=>[rod([d*.48,.02,-.05],[d*.48,1.55,-.05],.03,IR),box([d*.48,.025,0],[.09,.05,.9],IR),box([d*.48,1.02,.05],[.05,.05,.16],YE)]).concat(rod([-.48,1.5,-.05],[.48,1.5,-.05],.024,IR));
opt.n=3;opt.y=0;opt.path=0;
M.rack={A:s,B:s,show:'',up:1,heat:[],gear:()=>[...rack(),...load(1.07+opt.y,.06,opt.n),...(opt.path?[{...rod([.0,1.07,.06],[.0,1.07-.62*opt.path,.06],.012,HO),em:.9},ball([0,1.07+opt.y,.06],.035,HO)]:[])],cam:[28,10,4.3,[0,.92,0]],cams:{}};
M.dumb={A:s,B:s,show:'',up:1,heat:[],gear:()=>{const t=opt.t||0,c=[0,.62+.03*Math.sin(t*1.6),0],q=qa([0,0,1],22),v=x=>ad(c,qr(q,[x,0,0]));return[rod(v(-.16),v(.16),.026,ME),...[-1,1].flatMap(d=>[rod(v(d*.13),v(d*.21),.13,PL),rod(v(d*.21),v(d*.27),.10,DK),rod(v(d*.27),v(d*.29),.035,ME)])]},cam:[24,12,1.75,[0,.62,0]],cams:{}}}
const FO={"elbow": "E", "bounce": "g", "heavy": "pelvis", "steep": "ua", "shrug": "ua", "half": "g", "lift": "spA", "lowback": "pelvis", "knees": "K", "lock": "K", "heels": "foot", "round": "spB", "swing": "chest", "arch": "spA", "elbowmove": "E", "sag": "pelvis", "far": "g", "liftoff": "pelvis"};M.foc=FO;M.H=H;M.theme=theme;M.opt=opt;M.lines=lines;
return M})();
// where the body is at time t (seconds): slow down, a short stop, then back
const B3pose=(m,t,w)=>{if(m.fn)return[m.fn(t),0];const W=w||{},A={...m.A,...W.A},B={...m.B,...W.B},fx=W.fx;const ez=x=>x*x*(3-2*x);let k;t+=0;const go=fx==='fast'||fx==='bounce'?.55:fx==='shake'?1.5:m.up?1.9:1.2,bk=fx==='fast'||fx==='bounce'?.45:fx==='shake'?2.4:m.up?1.2:1.9,h1=fx==='bounce'?0:.35,h2=fx==='bounce'?0:.35,T=go+h1+bk+h2;const x=t%T;k=x<go?(fx==='bounce'?(x/go)**2:ez(x/go)):x<go+h1?1:x<go+h1+bk?(fx==='bounce'?1-Math.sqrt((x-go-h1)/bk):1-ez((x-go-h1)/bk)):0;const P=B3.mixP(A,B,k);if(fx==='shake'){const s=Math.sin(t*38)*.007+Math.sin(t*23)*.006;P.g=[P.g[0],P.g[1]+s,P.g[2]+s*.5];if(!P.gR)P.gR=[-P.g[0],P.g[1]-s*2+Math.sin(t*3)*.02,P.g[2]]}return[P,k,T]};
