# Turns the public-domain (CC0) MakeHuman body into one small file for the app.
import json,gzip,base64,sys
import numpy as np
M=sys.argv[1]; out=sys.argv[2]
V=[];F=[];g='';want=('body','helper-l-eye','helper-r-eye')
for l in open(M+'/base.obj'):
    p=l.split()
    if not p: continue
    if p[0]=='v': V.append([float(x) for x in p[1:4]])
    elif p[0]=='g': g=p[1]
    elif p[0]=='f' and g in want:
        i=[int(x.split('/')[0])-1 for x in p[1:]]
        F.append((i[0],i[1],i[2]))
        if len(i)==4: F.append((i[0],i[2],i[3]))
V=np.array(V)
def tgt(n,k):
    for l in open(f'{M}/{n}.target'):
        if l[0]=='#' or not l.strip(): continue
        a=l.split(); V[int(a[0])]+=k*np.array([float(x) for x in a[1:4]])
tgt('caucasian-male-young',1); tgt('universal-male-young-maxmuscle-averageweight',.55)
V*=.1
sk=json.load(open(M+'/default.mhskel')); J={k:V[v].mean(0) for k,v in sk['joints'].items()}
h=lambda b:J[b+'____head']; t=lambda b:J[b+'____tail']
W=json.load(open(M+'/default_weights.mhw'))['weights']
B=['pelvis','spA','spB','chest','neck','head']; S=['clav','ua1','ua2','la1','la2','hand','f1','f2','f3','t1','t2','ul1','ul2','ll1','ll2','foot','toe']
B+=[s+x for x in 'LR' for s in S]; ix={b:i for i,b in enumerate(B)}
def m(b):
    sd=b[-1] if b[-2:] in('.L','.R') else ''; n=b[:-2] if sd else b
    one={'root':'pelvis','spine05':'spA','spine04':'spA','spine03':'spB','spine02':'spB','spine01':'chest','neck01':'neck','neck02':'neck','neck03':'head'}
    if n in one: return [(one[n],1)]
    if n=='pelvis': return [('pelvis',1)]
    if n=='breast': return [('chest',1)]
    d={'clavicle':'clav','upperarm01':'ua1','upperarm02':'ua2','lowerarm01':'la1','lowerarm02':'la2','wrist':'hand','upperleg01':'ul1','upperleg02':'ul2','lowerleg01':'ll1','lowerleg02':'ll2','foot':'foot','finger1-1':'t1','finger1-2':'t2','finger1-3':'t2'}
    if n=='shoulder01': return [('clav'+sd,.5),('ua1'+sd,.5)]
    if n in d: return [(d[n]+sd,1)]
    if n.startswith('metacarpal'): return [('hand'+sd,1)]
    if n.startswith('toe'): return [('toe'+sd,1)]
    if n.startswith('finger'): return [('f'+n[-1]+sd,1)]
    return [('head',1)]
A=np.zeros((len(V),len(B)))
for b,ws in W.items():
    for nb,k in m(b):
        for i,w in ws: A[i,ix[nb]]+=w*k
used=sorted({i for f in F for i in f}); re={o:n for n,o in enumerate(used)}
V2=V[used];A=A[used]; A[A.sum(1)==0,ix['head']]=1
I=np.array([[re[i] for i in f] for f in F],np.uint16)
o=np.argsort(-A,1)[:,:4]; w=np.take_along_axis(A,o,1); w/=w.sum(1,keepdims=True); w=np.round(w*255); w[:,0]+=255-w.sum(1)
fl=V2[:,1].min(); V2[:,1]-=fl
q=np.round(V2*20000).astype(np.int32); assert abs(q).max()<65535,abs(q).max()
P=lambda v:[round(float(v[0]),4),round(float(v[1]-fl),4),round(float(v[2]),4)]
f4=lambda s,k,e:sum(e(f'finger{i}-{k}.{s}') for i in(2,3,4,5))/4
jt={'pelvis':(h('upperleg01.L')+h('upperleg01.R'))/2,'spA':h('spine05'),'spB':h('spine03'),'chest':h('spine01'),'neck':h('neck01'),'head':h('head')}
for s in 'LR':
    jt|={'clav'+s:h('clavicle.'+s),'ua'+s:h('upperarm01.'+s),'la'+s:h('lowerarm01.'+s),'hand'+s:h('wrist.'+s),'f1'+s:f4(s,1,h),'f2'+s:f4(s,2,h),'f3'+s:f4(s,3,h),'ft'+s:f4(s,3,t),
     'k2'+s:h('finger2-1.'+s),'k5'+s:h('finger5-1.'+s),'t1'+s:h('finger1-1.'+s),'t2'+s:h('finger1-2.'+s),'ul'+s:h('upperleg01.'+s),'ll'+s:h('lowerleg01.'+s),'foot'+s:h('foot.'+s),'toe'+s:h('toe1-1.'+s)}
meta={'n':len(V2),'t':len(I),'b':B,'j':{k:P(v) for k,v in jt.items()}}
# int16 positions with an offset so they fit
off=q.min(0); q=(q-off).astype(np.uint16); meta['off']=[int(x) for x in off]
idx=I.astype(np.int32).reshape(-1); d=np.diff(np.concatenate([[0],idx])).astype(np.int16)
dv=np.diff(np.concatenate([[[0,0,0]],q.astype(np.int32)]),axis=0).astype(np.int16)
raw=dv.T.tobytes()+o.astype(np.uint8).T.tobytes()+w.astype(np.uint8).T.tobytes()+d.tobytes()
z=base64.b64encode(gzip.compress(raw,9)).decode()
open(out,'w').write('const BODY='+json.dumps(meta,separators=(',',':'))+';BODY.z="'+z+'";')
print(len(V2),len(I),'height',V2[:,1].max().round(3),len(z)//1024,'KB'); print({k:meta['j'][k] for k in meta['j'] if not k.endswith('R')})
