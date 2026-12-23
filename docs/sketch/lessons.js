// What the lesson shows for every sentence. One sentence, one movement, one thing to look at.
// k: pre before you start, go the movement, br breathing, easy an easier way. t the sentence, s a short addition.
// q: positions of moves.js in order: [name, seconds to get there, seconds to wait, breath (1 in, 2 out)]. cam: which side to look from.
// mk: marks drawn over the picture. ring [part], width [part] (between both sides), line [point,point], say [point,text]. A part is a joint of the stand or a function of (T joints, P position).
// ck: what must be true on the model for the sentence to be true: [what, value, least, most]. test-lessons.cjs measures them.
const LSN=(()=>{const dn=(a='A',b='B')=>[[a,0,.5],[b,2.0,1.1]],up=(a='B',b='A')=>[[a,0,.5],[b,1.3,1.2]],set=(a,b='A')=>[[a,0,.8],[b,1.3,1.6]],stay=(a='A')=>[[a,0,4]];
// breathing: A start, B end. push: breathe in on the way back. The start of a pull is the hard part
const brD=[['A',0,.3,1],['B',2.2,.3,1],['A',1.6,.3,2]],brP=[['A',0,.3,2],['B',1.5,.3,2],['A',2.2,.3,1]];
const hand=(T,P)=>P.g,W=.39,str=q=>['ذراع مفرودة',q.el('A'),164,180],strB=q=>['ذراع مفرودة',q.el('B'),164,180],grip=(n)=>q=>[['عرض القبضة إلى عرض الكتفين',2*q.P[n].g[0]/W,1.2,1.6]],feet=n=>q=>[['عرض القدمين إلى عرض الكتفين',2*q.P[n].f[0]/W,.85,1.15]],still=(j,a,b)=>q=>['لا يتحرك '+j,q.move(j,a,b),0,.025];
const eye=[0,.58,-.67],backOn=q=>[['ميل الظهر مثل المسند',Math.abs(q.P.A.p-q.pad),0,4],['كان بعيداً عن المسند',q.P.off.p-q.P.A.p,12,40]],flatHeel=q=>[['الكعب على الأرض',Math.max(Math.abs(q.P.A.fp||0),Math.abs(q.P.B.fp||0)),0,1],['ثبات القدم',q.move('footL','A','B'),0,.02]];
return{
bench:[
{k:'pre',t:'استلقِ حتى تصير عيناك تحت البار.',q:stay('R'),cam:'side',mk:{line:[eye,[0,.965,-.665]],say:[eye,'عيناك هنا']},ck:q=>[['البار فوق مكان العينين',q.P.R.g[2]-(q.T.R.uaL[2]-.20),-.05,.05]]},
{k:'pre',t:'امسك البار أوسع من كتفيك بقليل.',q:stay('R'),cam:'back',mk:{width:hand},ck:grip('R')},
{k:'pre',t:'ارجع كتفيك للخلف، وثبّتهما على البنش.',q:set('R0','R'),cam:'back',mk:{ring:'ua'},ck:q=>[['رجوع الكتف',q.T.R0.uaL[1]-q.T.R.uaL[1],.03,.12]]},
{k:'go',t:'أنزل البار ببطء حتى يلمس أسفل صدرك.',q:dn(),mk:{ring:(T,P)=>[0,P.g[1],P.g[2]],at:1},ck:q=>[['بُعد البار عن الصدر',q.gap('B'),-.02,.03],str(q)]},
{k:'go',t:'ادفعه للأعلى حتى تفرد ذراعيك.',q:up(),mk:{ring:'E',at:1},ck:q=>[str(q)]},
{k:'br',t:'خذ نفساً وأنت تنزل، وأخرجه وأنت تدفع.',q:brD}],
incline:[
{k:'pre',t:'ارفع البنش إلى 30 درجة تقريباً.',s:'في بنش فيه 9 درجات، هذه الثالثة.',bare:1,tilt:1,q:[['flat',0,.7],['A',1.6,1.8]],cam:'side',ck:q=>[['زاوية البنش',90+q.P.A.p,28,32]]},
{k:'pre',t:'امسك البار أوسع من كتفيك بقليل.',q:stay('R'),cam:'top',mk:{width:hand},ck:grip('R')},
{k:'go',t:'أنزل البار ببطء إلى أعلى صدرك.',q:dn(),mk:{ring:(T,P)=>[0,P.g[1],P.g[2]],at:1},ck:q=>[['بُعد البار عن الصدر',q.gap('B'),-.02,.035],str(q)]},
{k:'go',t:'ادفعه للأعلى حتى تفرد ذراعيك.',q:up(),mk:{ring:'E',at:1},ck:q=>[str(q)]},
{k:'br',t:'خذ نفساً وأنت تنزل، وأخرجه وأنت تدفع.',q:brD}],
mchest:[
{k:'pre',t:'ارفع الكرسي حتى يصير المقبض أمام وسط صدرك.',q:set('low'),cam:'side',mk:{line:[(T,P)=>[P.g[0],P.g[1],P.g[2]],(T,P)=>[P.g[0],P.g[1],-.02]]},ck:q=>[['المقبض عند وسط الصدر',q.P.A.g[1]-q.T.A.chest[1],-.04,.04]]},
{k:'pre',t:'ألصق ظهرك كله بالمسند.',q:set('off'),cam:'side',mk:{ring:'spB'},ck:backOn},
{k:'pre',t:'اجعل كوعيك أخفض من كتفيك بقليل.',q:stay(),mk:{ring:'E'},ck:q=>[['الكوع تحت الكتف',q.T.A.uaL[1]-q.T.A.EL[1],.05,.18]]},
{k:'go',t:'ادفع حتى تفرد ذراعيك.',q:[['A',0,.5],['B',1.3,1.2]],mk:{ring:'E',at:1},ck:q=>[strB(q)]},
{k:'go',t:'ارجع ببطء حتى تحس بشدّ خفيف في صدرك.',q:[['B',0,.5],['A',2,1.1]],ck:q=>[['الكوع يرجع خلف الكتف',q.T.A.uaL[2]-q.T.A.EL[2],.02,.14]]},
{k:'br',t:'أخرج النفس وأنت تدفع، وخذه وأنت ترجع.',q:brP}],
leg:[
{k:'pre',t:'ضع قدميك وسط اللوح، بعرض كتفيك.',q:stay(),cam:'feet',mk:{width:'foot'},ck:feet('A')},
{k:'pre',t:'ألصق أسفل ظهرك بالمسند.',q:set('off','C'),cam:'side',mk:{ring:'spA'},ck:q=>[['مثل وضع التمرين',Math.abs(q.P.C.p-q.P.A.p),0,1],['كان بعيداً',q.P.off.p-q.P.C.p,12,40]]},
{k:'pre',t:'اعرف مكان ذراع الأمان قبل أن تبدأ.',q:stay(),mk:{ring:hand,say:[(T,P)=>[P.g[0]+.02,P.g[1]-.2,P.g[2]],'ذراع الأمان']},ck:q=>[['اليد على الذراع',Math.hypot(q.P.A.g[1]-.355,q.P.A.g[2]-.06),0,.04]]},
{k:'go',t:'أنزل اللوح ببطء، وركبتاك باتجاه أصابع قدميك.',q:dn(),cam:'feet',mk:{ring:'K'},ck:q=>[['الركبة لا تدخل للداخل',q.T.B.KL[0]-q.T.B.footL[0],-.01,.12]]},
{k:'go',t:'توقّف قبل أن ترتفع مؤخرتك عن المقعد.',q:[['A',0,.3],['B',1.6,2.2]],cam:'side',mk:{ring:'pelvis',at:1},ck:q=>[['الحوض مكانه',q.move('pelvis','A','B'),0,.005]]},
{k:'go',t:'ادفع بكامل قدمك، ولا تقفل ركبتيك.',q:up(),cam:'side',mk:{ring:'K',at:1},ck:q=>[['ثنية بسيطة في الركبة',q.kn('A'),138,166]]},
{k:'br',t:'خذ نفساً وأنت تنزل، وأخرجه وأنت تدفع.',q:brD}],
squat:[
{k:'pre',t:'ضع البار على أعلى ظهرك، وليس على رقبتك.',q:stay(),cam:'back',mk:{ring:(T,P,k)=>MV.squat.bar(P,k)},ck:q=>[['البار بارتفاع الكتف',q.bar('A')[1]-q.T.A.uaL[1],-.06,.05]]},
{k:'pre',t:'اجعل قدميك بعرض كتفيك.',q:stay(),cam:'front',mk:{width:'foot'},ck:feet('A')},
{k:'go',t:'خذ نفساً وشدّ بطنك.',q:[['A',0,.4,1],['IN',1.4,2,1]],mk:{ring:(T)=>[0,T.spA[1]+.06,T.spA[2]+.09]},ck:q=>[['لم ينزل بعد',q.kn('IN'),160,180]]},
{k:'go',t:'انزل كأنك تجلس على كرسي، وكعباك على الأرض.',q:dn(),cam:'side',mk:{ring:(T)=>[T.footL[0],.045,T.footL[2]-.04],line:[(T,P,k)=>MV.squat.bar(P,k),(T,P,k)=>{const b=MV.squat.bar(P,k);return[b[0],.01,b[2]]}]},ck:q=>[...flatHeel(q),['البار فوق منتصف القدم في الأسفل',q.bar('B')[2]-.06,-.07,.07],['البار فوق منتصف القدم في الأعلى',q.bar('A')[2]-.06,-.1,.07],['ينزل حتى يستوي الفخذ',q.T.B.ulL[1]-q.T.B.KL[1],-.12,.06]]},
{k:'go',t:'اصعد وأنت تدفع الأرض بقدميك.',s:'أخرج النفس وأنت تصعد.',q:[['B',0,.5,1],['A',1.6,1,2]],cam:'side',mk:{ring:(T)=>[T.footL[0],.05,T.footL[2]+.05]},ck:flatHeel}],
row:[
{k:'pre',t:'اجلس وركبتاك مثنيتان قليلاً.',q:stay(),cam:'side',mk:{ring:'K'},ck:q=>[['ثنية الركبة',q.kn('A'),125,160]]},
{k:'pre',t:'ارفع صدرك واجعل ظهرك مستقيماً.',q:set('slump'),cam:'side',mk:{ring:'spB'},ck:q=>[['استقامة الظهر',q.bend('A'),0,8],['كان منحنياً',q.bend('slump'),30,60]]},
{k:'go',t:'ارجع كتفيك للخلف، ثم اسحب المقبض إلى بطنك.',s:'إلى بطنك، وليس إلى صدرك.',q:[['A',0,.5],['M',.8,.5],['B',1.1,1.3]],mk:{ring:[(T)=>T.uaL,(T)=>T.uaL,hand]},ck:q=>[['الكتف يرجع أولاً',q.T.A.uaL[2]-q.T.M.uaL[2],.04,.2],['والذراع ما زالت مفرودة',q.el('M'),160,180],['المقبض عند البطن',q.P.B.g[1]-q.P.B.r[1],.12,.28],['قريب من البطن',q.gap('B'),-.02,.11]]},
{k:'go',t:'أرجعه ببطء حتى تفرد ذراعيك.',q:[['B',0,.5],['A',2.1,1.1]],mk:{ring:'E',at:1},ck:q=>[str(q)]},
{k:'br',t:'أخرج النفس وأنت تسحب، وخذه وأنت ترجع.',q:brP}],
mpress:[
{k:'pre',t:'ارفع الكرسي حتى يصير المقبض أعلى من كتفيك بقليل.',q:set('low'),cam:'side',mk:{line:[hand,(T,P)=>[P.g[0],P.g[1],-.12]]},ck:q=>[['المقبض فوق الكتف',q.P.A.g[1]-q.T.A.uaL[1],.03,.14],['كان عالياً عليه',q.P.low.g[1]-q.T.low.uaL[1],.16,.4]]},
{k:'pre',t:'ألصق ظهرك بالمسند.',q:set('off'),cam:'side',mk:{ring:'spB'},ck:backOn},
{k:'pre',t:'اجعل كوعيك أمامك قليلاً، وليس للخلف.',q:stay(),cam:'side',mk:{ring:'E'},ck:q=>[['الكوع أمام الكتف',q.T.A.EL[2]-q.T.A.uaL[2],.04,.18]]},
{k:'go',t:'ادفع للأعلى حتى تفرد ذراعيك.',q:[['A',0,.5],['B',1.3,1.2]],mk:{ring:'E',at:1},ck:q=>[strB(q)]},
{k:'go',t:'أنزل ببطء حتى يعود المقبض فوق كتفيك بقليل.',q:[['B',0,.5],['A',2,1.1]],mk:{ring:hand,at:1},ck:q=>[['المقبض فوق الكتف',q.P.A.g[1]-q.T.A.uaL[1],.03,.14]]},
{k:'br',t:'أخرج النفس وأنت تدفع، وخذه وأنت تنزل.',q:brP}],
rope:[
{k:'pre',t:'ارفع الكيبل فوق مستوى رأسك.',q:set('cab'),cam:'tall',mk:{ring:(T,P)=>[0,P.py||2.04,.64]},ck:()=>[['ارتفاع الكيبل',2.04,1.85,2.3]]},
{k:'pre',t:'ثبّت كوعيك بجانب جسمك.',q:set('wide'),mk:{ring:'E'},ck:q=>[['الكوع بجانب الجسم',q.T.A.EL[0]-q.T.A.uaL[0],-.03,.04],['كان بعيداً',q.T.wide.EL[0]-q.T.wide.uaL[0],.1,.3]]},
{k:'pre',t:'مِل للأمام قليلاً.',q:set('tall'),cam:'side',mk:{ring:'spB'},ck:q=>[['ميل الجسم',q.P.A.p-q.P.tall.p,5,15]]},
{k:'go',t:'ادفع الحبل للأسفل حتى تفرد ذراعيك.',q:[['A',0,.5],['B',1.3,1.2]],cam:'near',mk:{ring:'E',at:1},ck:q=>[strB(q),still('EL','A','B')(q)]},
{k:'go',t:'ارجع ببطء، وكوعاك في مكانهما.',q:[['B',0,.5],['A',2,1.1]],cam:'near',mk:{ring:'E'},ck:q=>[still('EL','B','A')(q)]},
{k:'br',t:'أخرج النفس وأنت تدفع، وخذه وأنت ترجع.',q:brP}],
curl:[
{k:'pre',t:'اجلس حتى تصير ركبتك أمام محور الجهاز.',s:'المحور هو النقطة التي يدور حولها ذراع الجهاز.',q:set('far'),cam:'side',mk:{ring:()=>[.27,.62,.43]},ck:q=>[['الركبة عند المحور',Math.hypot(q.T.A.KL[1]-.62,q.T.A.KL[2]-.43),0,.03],['كانت بعيدة',q.T.far.KL[2]-.43,.08,.2]]},
{k:'pre',t:'ألصق ظهرك بالمسند.',q:set('off'),cam:'side',mk:{ring:'spB'},ck:backOn},
{k:'go',t:'اسحب كعبيك تحت الكرسي، وفخذك ثابت.',q:[['A',0,.5],['B',1.4,1.2]],mk:{ring:'foot'},ck:q=>[['ثنية الركبة',q.kn('B'),50,85],still('KL','A','B')(q),still('pelvis','A','B')(q)]},
{k:'go',t:'ارجع ببطء.',q:[['B',0,.5],['A',2.1,1.1]],ck:q=>[['ساق ممدودة',q.kn('A'),160,180]]},
{k:'br',t:'أخرج النفس وأنت تسحب، وخذه وأنت ترجع.',q:brP}],
dead:[
{k:'pre',t:'قف والبار فوق منتصف قدميك.',q:stay('U'),cam:'side',mk:{line:[()=>[.13,.235,.075],()=>[.13,.01,.075]],ring:()=>[.13,.04,.075]},ck:q=>[['البار فوق منتصف القدم',q.P.U.bar[1]-(q.T.U.footL[2]-.04+q.T.U.toeL[2]+.06)/2,-.04,.04]]},
{k:'pre',t:'اثنِ ركبتيك وأمسك البار.',q:set('U'),cam:'side',mk:{ring:hand,at:1},ck:q=>[['اليد على البار',Math.hypot(q.P.A.g[1]-.235,q.P.A.g[2]-.075),0,.01],str(q)]},
{k:'pre',t:'اجعل ظهرك مستقيماً، وخذ نفساً وشدّ بطنك.',q:set('slack'),cam:'side',mk:{ring:'spB'},ck:q=>[['استقامة الظهر',q.bend('A'),0,8],['كان منحنياً',q.bend('slack'),30,60]]},
{k:'go',t:'ادفع الأرض بقدميك، والبار قريب من ساقيك.',q:[['A',0,.5],['M',1.6,1.2]],cam:'side',mk:{ring:hand},ck:q=>[['بُعد البار عن الساق',q.leg('A'),-.02,.05],['بُعد البار عن الركبة',q.leg('M'),-.02,.05],['الظهر ما زال مستقيماً',q.bend('M'),0,8]]},
{k:'go',t:'قف مستقيماً، ولا تمل للخلف.',s:'أخرج النفس بعد أن تقف.',q:[['M',0,.4],['B',1.3,1.5]],cam:'side',mk:{ring:'pelvis',at:1},ck:q=>[['الجسم مستقيم',Math.abs(q.P.B.p),0,3],['الركبة مفرودة',q.kn('B'),160,180],['بُعد البار عن الفخذ',q.leg('B'),-.03,.05]]}],
dbbench:[
{k:'pre',t:'اجلس والدمبل على فخذيك، ثم استلقِ ببطء.',q:[['S',0,1.2],['B',2.2,1]],cam:'side',mk:{ring:[hand,null]},ck:q=>[['الدمبل فوق الفخذ',q.P.S.g[1]-(q.T.S.ulL[1]*.3+q.T.S.KL[1]*.7),.08,.24],['يستلقي',-q.P.B.p,80,95]]},
{k:'pre',t:'ضع قدميك على الأرض.',q:stay('B'),mk:{ring:'foot'},ck:q=>[['ارتفاع القدم',q.T.B.footL[1],.05,.1]]},
{k:'go',t:'أنزل الدمبل ببطء بجانب صدرك.',q:dn(),mk:{ring:hand,at:1},ck:q=>[['بمستوى الصدر',q.P.B.g[1]-q.T.B.chest[1],.05,.18],['بجانب الصدر',q.P.B.g[0],.3,.45],str(q)]},
{k:'go',t:'ادفع حتى تفرد ذراعيك.',q:up(),mk:{ring:'E',at:1},ck:q=>[str(q)]},
{k:'br',t:'خذ نفساً وأنت تنزل، وأخرجه وأنت تدفع.',q:brD}],
pushup:[
{k:'pre',t:'ضع يديك على الأرض، أوسع من كتفيك بقليل.',q:stay(),cam:'top',mk:{width:hand},ck:grip('A')},
{k:'pre',t:'اجعل جسمك مستقيماً من كتفيك إلى قدميك.',q:set('low'),cam:'side',mk:{line:[(T)=>[T.uaL[0],T.uaL[1],T.uaL[2]],(T)=>[T.uaL[0],T.footL[1],T.footL[2]]]},ck:q=>[['استقامة الجسم',q.line('A'),168,180],['كان متدلياً',q.line('low'),120,165]]},
{k:'go',t:'انزل حتى يقترب صدرك من الأرض.',q:dn(),cam:'side',mk:{ring:(T)=>[0,T.chest[1]-.14,T.chest[2]],at:1},ck:q=>[['بُعد الصدر عن الأرض',q.T.B.chest[1]-.155,.005,.08],['ويبقى الجسم مستقيماً',q.line('B'),165,180],str(q)]},
{k:'go',t:'ادفع الأرض حتى تفرد ذراعيك.',q:up(),cam:'side',mk:{ring:'E',at:1},ck:q=>[str(q)]},
{k:'br',t:'خذ نفساً وأنت تنزل، وأخرجه وأنت تدفع.',q:brD},
{k:'easy',t:'صعب عليك؟ ضع يديك على بنش أو طاولة.',q:[['T',0,.4],['TB',1.8,.4],['T',1.3,.3]],mk:{ring:hand},ck:q=>[['اليد على البنش',q.P.T.g[1],.42,.52],['ذراع مفرودة',q.el('T'),164,180]]}],
goblet:[
{k:'pre',t:'امسك الدمبل بيديك أمام صدرك.',q:stay(),mk:{ring:(T,P)=>[0,P.g[1],P.g[2]]},ck:q=>[['الدمبل أمام الصدر',q.P.A.g[1]-q.T.A.chest[1],-.12,.08],['قريب من الصدر',q.gap('A')-.071,-.01,.07]]},
{k:'pre',t:'اجعل قدميك بعرض كتفيك.',q:stay(),cam:'front',mk:{width:'foot'},ck:feet('A')},
{k:'go',t:'انزل كأنك تجلس على كرسي، وكعباك على الأرض.',q:dn(),cam:'side',mk:{ring:(T)=>[T.footL[0],.045,T.footL[2]-.04]},ck:q=>[...flatHeel(q),['ينزل حتى يستوي الفخذ',q.T.B.ulL[1]-q.T.B.KL[1],-.12,.06]]},
{k:'go',t:'اصعد وأنت تدفع الأرض بقدميك.',q:[['B',0,.5],['A',1.5,1]],cam:'side',mk:{ring:(T)=>[T.footL[0],.05,T.footL[2]+.05]},ck:flatHeel},
{k:'br',t:'خذ نفساً وأنت تنزل، وأخرجه وأنت تصعد.',q:brD}],
dbrow:[
{k:'pre',t:'اثنِ ركبتيك قليلاً، ومِل للأمام وظهرك مستقيم.',q:set('U'),cam:'side',mk:{ring:'spB'},ck:q=>[['ميل الجسم',q.P.A.p,45,75],['استقامة الظهر',q.bend('A'),0,8],['ثنية الركبة',q.kn('A'),115,155]]},
{k:'go',t:'اسحب الدمبل نحو جنبك.',q:[['A',0,.5],['B',1.2,1.2]],cam:'side',mk:{ring:hand,at:1},ck:q=>[['بجانب الجسم',q.P.B.g[0],.18,.3],['الدمبل يصل إلى الخصر',q.P.B.g[2]-(q.T.B.pelvis[2]+q.T.B.chest[2])/2,-.1,.12],['الجسم ثابت',Math.abs(q.P.A.p-q.P.B.p),0,1]]},
{k:'go',t:'أنزله ببطء حتى تفرد ذراعيك.',q:[['B',0,.5],['A',2,1.1]],cam:'side',mk:{ring:'E',at:1},ck:q=>[str(q)]},
{k:'br',t:'أخرج النفس وأنت تسحب، وخذه وأنت تنزل.',q:brP}],
dbpress:[
{k:'pre',t:'اجلس وألصق ظهرك بالمسند.',q:set('off','S'),cam:'side',mk:{ring:'spB'},ck:backOn},
{k:'pre',t:'ارفع الدمبل إلى أعلى من كتفيك بقليل.',q:set('S'),mk:{ring:hand,at:1},ck:q=>[['الدمبل فوق الكتف',q.P.A.g[1]-q.T.A.uaL[1],.03,.15]]},
{k:'go',t:'ادفع للأعلى حتى تفرد ذراعيك.',q:[['A',0,.5],['B',1.3,1.2]],mk:{ring:'E',at:1},ck:q=>[strB(q)]},
{k:'go',t:'أنزل ببطء حتى يعود فوق كتفيك بقليل.',q:[['B',0,.5],['A',2,1.1]],mk:{ring:hand,at:1},ck:q=>[['الدمبل فوق الكتف',q.P.A.g[1]-q.T.A.uaL[1],.03,.15]]},
{k:'br',t:'أخرج النفس وأنت تدفع، وخذه وأنت تنزل.',q:brP}],
dbext:[
{k:'pre',t:'امسك دمبلاً واحداً بيديك، وارفعه فوقك.',q:set('low','B'),mk:{ring:(T,P)=>[0,P.g[1],P.g[2]]},ck:q=>[strB(q)]},
{k:'go',t:'أنزله ببطء خلف رأسك، وكوعاك في مكانهما.',q:[['B',0,.5],['A',2,1.1]],cam:'side',mk:{ring:'E'},ck:q=>[still('EL','B','A')(q),['خلف الرأس',q.T.A.uaL[2]-q.P.A.g[2],.15,.4]]},
{k:'go',t:'ارفعه حتى تفرد ذراعيك.',q:[['A',0,.5],['B',1.3,1.2]],cam:'side',mk:{ring:'E',at:1},ck:q=>[strB(q),still('EL','A','B')(q)]},
{k:'br',t:'خذ نفساً وأنت تنزله، وأخرجه وأنت ترفعه.',q:[['B',0,.3,1],['A',2.2,.3,1],['B',1.5,.3,2]]}]}})();
// play a list of positions. Returns the position, which part of the list (for the marks), how far, the breath, and how visible (it fades between two rounds instead of playing backwards)
const LEZ=x=>x*x*(3-2*x),seqT=q=>q.reduce((a,x,i)=>a+(i?x[1]:0)+x[2],0);
const play=(m,x,t)=>{const q=x.q,T=seqT(q),loop=q[0][0]===q.at(-1)[0],F=loop?0:.3,u=t%(T+F*2),v=Math.max(0,Math.min(T,u-F)),fade=!F||q.length<2?1:Math.min(1,u/F,(T+F*2-u)/F),pose=n=>x.bare?{...m[n],bare:1}:m[n];let a=0;for(let i=0;i<q.length;i++){if(i&&v<a+q[i][1]){const k=LEZ((v-a)/q[i][1]);return{P:x.tilt?{...m.tilt(1+29*k,0),bare:1}:MV.mix(pose(q[i-1][0]),pose(q[i][0]),k),i,k,br:q[i][3],end:0,fade}}if(i)a+=q[i][1];if(v<=a+q[i][2])return{P:pose(q[i][0]),i,k:1,br:q[i][3]&&(q[i+1]||q[i])[3],end:i===q.length-1?1:0,fade};a+=q[i][2]}return{P:pose(q.at(-1)[0]),i:q.length-1,k:1,br:q.at(-1)[3],end:1,fade}};
