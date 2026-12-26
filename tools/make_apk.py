#!/usr/bin/env python3
"""Monta o APK do RaliNoid sem o Android SDK: manifesto binário, DEX, recursos e assinatura v2.
Uso: python3 tools/make_apk.py saida.apk chave.pem   (a chave é criada se não existir; não publique)"""
import struct,hashlib,zlib,sys,os,datetime
from cryptography import x509
from cryptography.x509.oid import NameOID
from cryptography.hazmat.primitives import hashes,serialization
from cryptography.hazmat.primitives.asymmetric import rsa,padding
P=struct.pack;PKG='org.ralinoid';ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def pool(ss):
    d=b'';o=[]
    for s in ss:o.append(len(d));e=s.encode('utf-16le');d+=P('<H',len(e)//2)+e+b'\0\0'
    d+=b'\0'*(-len(d)%4);st=28+4*len(ss)
    return P('<HHIIIIII',1,28,st+len(d),len(ss),0,0,st,0)+b''.join(P('<I',x)for x in o)+d
# ---------------- AndroidManifest.xml binário
def manifest():
    A=dict(theme=0x01010000,label=0x01010001,icon=0x01010002,name=0x01010003,exported=0x01010010,screenOrientation=0x0101001e,configChanges=0x0101001f,minSdkVersion=0x0101020c,versionCode=0x0101021b,versionName=0x0101021c,targetSdkVersion=0x01010270,allowBackup=0x01010280,glEsVersion=0x01010281,hardwareAccelerated=0x010102d3,appCategory=0x01010545)
    names=sorted(A,key=A.get);NS='http://schemas.android.com/apk/res/android';S=list(names)
    def s(x):
        if x not in S:S.append(x)
        return S.index(x)
    s('android');s(NS);out=[];N=0xffffffff
    def node(t,body):out.append(P('<HHIII',t,16,16+len(body),1,N)+body)
    def start(tag,at,raw=()):
        at=[(k,v)for k,v in sorted(at.items(),key=lambda kv:A[kv[0]])];b=b''
        for k,v in raw:b+=P('<IIIHBBI',N,s(k),s(v),8,0,3,s(v))
        for k,(t,v) in at:
            if t==3:v=s(v);r=v
            else:r=N
            b+=P('<IIIHBBI',s(NS),s(k),r,8,0,t,v)
        node(0x102,P('<IIHHHHHH',N,s(tag),20,20,len(at)+len(raw),0,0,0)+b)
    end=lambda tag:node(0x103,P('<II',N,s(tag)))
    I=lambda v:(0x10,v);H=lambda v:(0x11,v);B=lambda v:(0x12,N if v else 0);R=lambda v:(1,v);T=lambda v:(3,v)
    node(0x100,P('<II',s('android'),s(NS)))
    start('manifest',dict(versionCode=I(1),versionName=T('1.0')),[('package',PKG)])
    start('uses-sdk',dict(minSdkVersion=I(24),targetSdkVersion=I(34)));end('uses-sdk')
    start('uses-feature',dict(glEsVersion=H(0x30000)));end('uses-feature')
    start('application',dict(label=T('RaliNoid'),icon=R(0x7f010000),allowBackup=B(True),hardwareAccelerated=B(True),theme=R(0x0103000a),appCategory=I(0)))
    start('activity',dict(name=T(PKG+'.MainActivity'),label=T('RaliNoid'),exported=B(True),screenOrientation=I(6),configChanges=H(0x0fb0)))
    start('intent-filter',{});start('action',dict(name=T('android.intent.action.MAIN')));end('action');start('category',dict(name=T('android.intent.category.LAUNCHER')));end('category');end('intent-filter')
    end('activity');end('application');end('manifest');node(0x101,P('<II',s('android'),s(NS)))
    sp=pool(S);rm=P('<HHI',0x180,8,8+4*len(names))+b''.join(P('<I',A[n])for n in names);b=sp+rm+b''.join(out)
    return P('<HHI',3,8,8+len(b))+b
# ---------------- resources.arsc com um único recurso: drawable/icon
def arsc():
    g=pool(['res/drawable/icon.png']);tp=pool(['drawable']);kp=pool(['icon'])
    spec=P('<HHIBBHII',0x202,16,20,1,0,0,1,0);cfg=P('<I',64)+b'\0'*60
    ent=P('<HHI',8,0,0)+P('<HBBI',8,0,3,0);ty=P('<HHIBBHII',0x201,20+64,84+4+len(ent),1,0,0,1,88)+cfg+P('<I',0)+ent
    nm=PKG.encode('utf-16le').ljust(256,b'\0');body=tp+kp+spec+ty
    pk=P('<HHII',0x200,288,288+len(body),0x7f)+nm+P('<IIIII',288,1,288+len(tp),1,0)+body
    return P('<HHII',2,12,12+len(g)+len(pk),1)+g+pk
# ---------------- classes.dex
def uleb(n):
    o=b''
    while True:
        b=n&127;n>>=7
        if n:o+=bytes([b|128])
        else:return o+bytes([b])
def dex():
    ME='L'+PKG.replace('.','/')+'/MainActivity;';AC='Landroid/app/Activity;';WV='Landroid/webkit/WebView;';WS='Landroid/webkit/WebSettings;';WI='Landroid/view/Window;';VW='Landroid/view/View;';BU='Landroid/os/Bundle;';CX='Landroid/content/Context;';ST='Ljava/lang/String;'
    M=dict(ai=(AC,'<init>','V',()),mi=(ME,'<init>','V',()),ao=(AC,'onCreate','V',(BU,)),mo=(ME,'onCreate','V',(BU,)),af=(AC,'onWindowFocusChanged','V',('Z',)),mf=(ME,'onWindowFocusChanged','V',('Z',)),gw=(AC,'getWindow',WI,()),fl=(WI,'addFlags','V',('I',)),dv=(WI,'getDecorView',VW,()),su=(VW,'setSystemUiVisibility','V',('I',)),
      wi=(WV,'<init>','V',(CX,)),gs=(WV,'getSettings',WS,()),lu=(WV,'loadUrl','V',(ST,)),js=(WS,'setJavaScriptEnabled','V',('Z',)),ds=(WS,'setDomStorageEnabled','V',('Z',)),mp=(WS,'setMediaPlaybackRequiresUserGesture','V',('Z',)),cv=(AC,'setContentView','V',(VW,)))
    URL='file:///android_asset/www/index.html';sh=lambda r,p:''.join('L' if t[0]=='L' else t for t in(r,)+p)
    types={'V','Z','I',ME}
    for c,n,r,p in M.values():types|={c,r,*p}
    strs=sorted(types|{URL}|{m[1]for m in M.values()}|{sh(m[2],m[3])for m in M.values()});si=strs.index;tl=sorted(types,key=si);ti=tl.index
    protos=sorted({(m[2],m[3])for m in M.values()},key=lambda q:(ti(q[0]),[ti(x)for x in q[1]]));pi=protos.index
    ml=sorted(set(M.values()),key=lambda m:(ti(m[0]),si(m[1]),pi((m[2],m[3]))));mi=lambda k:ml.index(M[k])
    inv=lambda op,k,*r:[op|len(r)<<12,mi(k),sum(x<<(4*i)for i,x in enumerate(r))]
    V,S,D=0x6e,0x6f,0x70
    code=dict(mi=(1,1,1,inv(D,'ai',0)+[0x0e]),
      mo=(5,2,2,inv(S,'ao',3,4)+inv(V,'gw',3)+[0x0c,0x13|1<<8,0x80]+inv(V,'fl',0,1)+[0x22,ti(WV)]+inv(D,'wi',0,3)+inv(V,'gs',0)+[0x0c|1<<8,0x12|2<<8|1<<12]+inv(V,'js',1,2)+inv(V,'ds',1,2)+[0x12|2<<8]+inv(V,'mp',1,2)+inv(V,'cv',3,0)+[0x1a|1<<8,si(URL)]+inv(V,'lu',0,1)+[0x0e]),
      mf=(4,2,2,inv(S,'af',2,3)+inv(V,'gw',2)+[0x0c]+inv(V,'dv',0)+[0x0c,0x13|1<<8,5894]+inv(V,'su',0,1)+[0x0e]))
    ns,nt,np,nm=len(strs),len(tl),len(protos),len(ml);o_s=0x70;o_t=o_s+4*ns;o_p=o_t+4*nt;o_m=o_p+12*np;o_c=o_m+8*nm;o_d=o_c+32;d=bytearray();pos=lambda:o_d+len(d)
    def al():
        while pos()%4:d.append(0)
    tlo={}
    for r,p in protos:
        if p and p not in tlo:al();tlo[p]=pos();d.extend(P('<I',len(p))+b''.join(P('<H',ti(x))for x in p))
    co={}
    for k,(rg,i,ou,ins) in code.items():al();co[k]=pos();d.extend(P('<HHHHII',rg,i,ou,0,0,len(ins))+b''.join(P('<H',x)for x in ins))
    so=[]
    for s in strs:so.append(pos());d.extend(uleb(len(s))+s.encode()+b'\0')
    cd=pos();vm=sorted(['mo','mf'],key=mi);d.extend(uleb(0)+uleb(0)+uleb(1)+uleb(2)+uleb(mi('mi'))+uleb(0x10001)+uleb(co['mi']));pr=0
    for k in vm:d.extend(uleb(mi(k)-pr)+uleb(1)+uleb(co[k]));pr=mi(k)
    al();mo=pos();first=min(tlo.values());mp=[(0,1,0),(1,ns,o_s),(2,nt,o_t),(3,np,o_p),(5,nm,o_m),(6,1,o_c),(0x1001,len(tlo),first),(0x2001,3,min(co.values())),(0x2002,ns,so[0]),(0x2000,1,cd),(0x1000,1,mo)]
    d.extend(P('<I',len(mp))+b''.join(P('<HHII',t,0,n,o)for t,n,o in mp))
    b=b''.join(P('<I',x)for x in so)+b''.join(P('<I',si(t))for t in tl)+b''.join(P('<III',si(sh(r,p)),ti(r),tlo.get(p,0))for r,p in protos)+b''.join(P('<HHI',ti(c),pi((r,p)),si(n))for c,n,r,p in ml)
    b+=P('<IIIIIIII',ti(ME),1,ti(AC),0,0xffffffff,0,cd,0)+bytes(d);size=0x70+len(b)
    h=P('<IIIIIIIIIIIIIIIIIIII',size,0x70,0x12345678,0,0,mo,ns,o_s,nt,o_t,np,o_p,0,0,nm,o_m,1,o_c,size-o_d,o_d)
    sig=hashlib.sha1(h+b).digest();return b'dex\n035\0'+P('<I',zlib.adler32(sig+h+b))+sig+h+b
# ---------------- ZIP alinhado + assinatura v2
def build(out,keyf):
    files=[('AndroidManifest.xml',manifest(),1),('classes.dex',dex(),0),('resources.arsc',arsc(),0),('res/drawable/icon.png',open(ROOT+'/icon.png','rb').read(),0)]
    for f in['index.html','icon.png','manifest.webmanifest']+sorted('js/'+x for x in os.listdir(ROOT+'/js')):files.append(('assets/www/'+f,open(ROOT+'/'+f,'rb').read(),1))
    z=b'';cd=b''
    for n,data,cmp in files:
        c=zlib.compressobj(9,8,-15);raw=data
        if cmp:raw=c.compress(data)+c.flush()
        nb=n.encode();pad=0 if cmp else -(len(z)+30+len(nb))%4;m=8 if cmp else 0
        hd=P('<HHHHHIII',20,0,m,0,0x5a21,zlib.crc32(data),len(raw),len(data));cd+=P('<IH',0x02014b50,20)+hd+P('<HHHHHII',len(nb),0,0,0,0,0,len(z))+nb;z+=P('<I',0x04034b50)+hd+P('<HH',len(nb),pad)+nb+b'\0'*pad+raw
    eocd=lambda off:P('<IHHHHIIH',0x06054b50,0,0,len(files),len(files),len(cd),off,0)
    if not os.path.exists(keyf):
        k=rsa.generate_private_key(public_exponent=65537,key_size=2048);nm=x509.Name([x509.NameAttribute(NameOID.COMMON_NAME,'RaliNoid')]);now=datetime.datetime(2026,1,1)
        c=x509.CertificateBuilder().subject_name(nm).issuer_name(nm).public_key(k.public_key()).serial_number(2003).not_valid_before(now).not_valid_after(now+datetime.timedelta(days=11000)).sign(k,hashes.SHA256())
        open(keyf,'wb').write(k.private_bytes(serialization.Encoding.PEM,serialization.PrivateFormat.PKCS8,serialization.NoEncryption())+c.public_bytes(serialization.Encoding.PEM))
    pem=open(keyf,'rb').read();k=serialization.load_pem_private_key(pem,None);cert=x509.load_pem_x509_certificate(pem[pem.index(b'-----BEGIN CERT'):])
    ch=[]
    for sec in(z,cd,eocd(len(z))):
        for i in range(0,len(sec),1<<20):c=sec[i:i+(1<<20)];ch.append(hashlib.sha256(b'\xa5'+P('<I',len(c))+c).digest())
    dig=hashlib.sha256(b'\x5a'+P('<I',len(ch))+b''.join(ch)).digest();lp=lambda b:P('<I',len(b))+b;AL=P('<I',0x0103)
    sd=lp(lp(AL+lp(dig)))+lp(lp(cert.public_bytes(serialization.Encoding.DER)))+lp(b'');sg=k.sign(sd,padding.PKCS1v15(),hashes.SHA256());pub=k.public_key().public_bytes(serialization.Encoding.DER,serialization.PublicFormat.SubjectPublicKeyInfo)
    v=lp(lp(lp(sd)+lp(lp(AL+lp(sg)))+lp(pub)));pair=P('<QI',len(v)+4,0x7109871a)+v;n=len(pair)+24;blk=P('<Q',n)+pair+P('<Q',n)+b'APK Sig Block 42'
    open(out,'wb').write(z+blk+cd+eocd(len(z)+len(blk)));print(out,os.path.getsize(out),'bytes')
if __name__=='__main__':build(sys.argv[1],sys.argv[2])
