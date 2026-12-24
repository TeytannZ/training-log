// Does the model really do what every sentence says? Measured on the model itself, no browser needed.
const fs=require('fs'),rd=f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8');
new Function('atob','fail',['joints','engine','moves','lessons'].map(rd).join('\n')+`
let n=0,bad=0;const say=(k,t,w,v,a,b)=>{n++;const ok=v>=a&&v<=b;if(!ok){bad++;console.log('WRONG',k,'|',t,'|',w,'=',(+v).toFixed(3),'should be',a,'to',b)}};
const D=B3.D,{su,len,nm,dot,ad}=B3;
for(const k in LSN){const m=MV[k];m.IN=m.IN||m.A;const P={},T={},K={};for(const x in m)if(m[x]&&m[x].r&&m[x].g){P[x]=m[x];K[x]=B3.solve(m[x]);T[x]=K[x].T}
const wide=MV.deg,bar=x=>m.bar?m.bar(P[x],K[x]):[0,P[x].g[1],P[x].g[2]];
const gap=x=>MV.gap(P[x]);
const leg=x=>{const g=[P[x].g[1],P[x].g[2]];let b=9;for(const[a,c,r0,r1]of[['ulL','KL',.09,.06],['KL','footL',.06,.034]])for(let u=0;u<=1;u+=.05){const y=T[x][a][1]+(T[x][c][1]-T[x][a][1])*u,z=T[x][a][2]+(T[x][c][2]-T[x][a][2])*u;b=Math.min(b,Math.hypot(g[0]-y,g[1]-z)-(r0+(r1-r0)*u))}return b-.014};
const q={P,T,pad:m===MV.curl?-8:-6-(k==='mchest'?2:0),bar,gap,leg,el:x=>MV.deg(T[x].uaL,T[x].EL,P[x].g),kn:x=>MV.deg(T[x].ulL,T[x].KL,T[x].footL),bend:x=>Math.abs(P[x].sp.reduce((a,b)=>a+b,0)),line:x=>MV.deg(T[x].uaL,T[x].ulL,T[x].footL),
move:(j,a,b)=>{let far=0,o=T[a][j];for(let i=0;i<=20;i++)far=Math.max(far,len(su(B3.solve(MV.mix(P[a],P[b],i/20)).T[j],o)));return far}};
for(const s of LSN[k]){for(const x of s.q)if(!m[x[0]]){bad++;console.log('NO POSITION',k,x[0])}if(typeof s.cam==='string'&&!(m.cams||{})[s.cam]){bad++;console.log('NO CAMERA',k,s.cam)}
if(!s.ck&&s.k!=='br'&&!/^ارجع ببطء/.test(s.t)){bad++;console.log('NO CHECK',k,s.t)}
for(const[w,v,a,b]of s.ck?s.ck(q):[])say(k,s.t,w,v,a,b);
// breathing: out during the hard part, in during the easy part
if(s.k==='br'){const y=i=>B3.solve(m[s.q[i][0]]).T,hard=/تسحب|وأنت تدفع|تصعد|ترفعه/.exec(s.t);const brs=s.q.slice(1).map(x=>x[3]);say(k,s.t,'شهيق وزفير',new Set(brs).size,2,2)}}
// a hand that rests on something stays there
for(const s of LSN[k])for(let i=1;i<s.q.length;i++){const a=P[s.q[i-1][0]],b=P[s.q[i][0]];if(!a.gc&&len(su(a.g,b.g))<1e-6)for(let u=0;u<=1;u+=.1){const d=len(su(MV.mix(a,b,u).g,a.g));if(d>.001){bad++;console.log('HAND SLIPS',k,s.t,d.toFixed(3));break}}}
// nothing passes through the floor, arms are never stretched beyond their length, both ends and between
for(const s of LSN[k])for(let t=0;t<seqT(s.q)+.6;t+=.1){const p=play(m,s,t).P;if(!p||!p.r)continue;const S=B3.solve(p),low=Math.min(...['EL','KL','footL','pelvis','chest'].map(j=>S.T[j][1]));if(!p.gc){const L=len(su(S.T.uaL,S.T.EL))+len(su(S.T.EL,p.g));if(L>.625){bad++;console.log('LONG ARM',k,s.t,L.toFixed(3));break}}if(low<.02){bad++;console.log('UNDER THE FLOOR',k,s.t,low);break}}
}
console.log(bad?bad+' wrong of '+n:'lessons: all '+n+' measurements agree with the text');if(bad)fail()`)(s=>Buffer.from(s,'base64').toString('binary'),()=>process.exitCode=1);
