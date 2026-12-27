/**
 * COMPRA (moedas caindo), ESPECIAL ANUNCIADO (só a carga) e VITÓRIA (FM, unison, reverb próprio).
 * Portado sem redigitar da fonte das prévias que o dono aprovou (22/12/2026). Síntese do zero, melodias próprias:
 * nenhum áudio de referência é lido. Mudou uma constante aqui, mudou o som aprovado — remedir (`sonsInterface.loudness.test.ts`).
 */
export const SR = 44100;
let seed=7;const rnd=()=>((seed=(seed*48271)%2147483647)/2147483647)*2-1;
type Filtro = 'lp' | 'hp' | 'bp';
const TAU=2*Math.PI;
const buf=(s: number)=>new Float64Array(Math.round(s*SR));
const st=(s: number)=>[buf(s),buf(s)];
function put(o: Float64Array[],x: Float64Array,g=1,t=0,pan=0){const s=Math.round(t*SR);[1-pan,1+pan].forEach((p,c)=>{for(let i=0;i<x.length&&s+i<o[c].length;i++)o[c][s+i]+=g*p*x[i]})}
function bq(x: Float64Array,type: Filtro,f: number,q=.707){const w=TAU*Math.min(f,19000)/SR,c=Math.cos(w),al=Math.sin(w)/(2*q);let b0,b1,b2;
 if(type==='lp'){b1=1-c;b0=b2=b1/2}else if(type==='hp'){b1=-(1+c);b0=b2=(1+c)/2}else{b0=al;b1=0;b2=-al}
 const a0=1+al,a1=-2*c,a2=1-al,y=new Float64Array(x.length);let x1=0,x2=0,y1=0,y2=0;
 for(let i=0;i<x.length;i++){const v=(b0*x[i]+b1*x1+b2*x2-a1*y1-a2*y2)/a0;x2=x1;x1=x[i];y2=y1;y1=v;y[i]=v}return y}
// passa-baixa com corte variável (abre/fecha o timbre)
function sweepLp(x: Float64Array,fn: (t: number)=>number){let a=0,b=0;const y=new Float64Array(x.length);for(let i=0;i<x.length;i++){const k=1-Math.exp(-TAU*fn(i/SR)/SR);a+=k*(x[i]-a);b+=k*(a-b);y[i]=b}return y}
const env=(x: Float64Array,a: number,r: number,dec=0)=>{const d=x.length/SR;for(let i=0;i<x.length;i++){const t=i/SR;x[i]*=Math.max(0,Math.min(1,t/a,(d-t)/r))*10**(-dec*t/d/20)}return x};
const blep=(p: number,dp: number)=>p<dp?(p/=dp,p+p-p*p-1):p>1-dp?(p=(p-1)/dp,p*p+p+p+1):0;
// serrotes em unison desafinado
function saws(d: number,f: number,{n=5,det=.009,f1=f,vib=0,vr=5.5,gl=1}={}){const x=buf(d);for(let v=0;v<n;v++){const k=1+det*(v-(n-1)/2)/((n-1)/2||1);let p=(v*.37)%1;
 for(let i=0;i<x.length;i++){const t=i/SR,h=f*(f1/f)**Math.min(1,t/(d*gl))*k*(1+vib*Math.min(1,t/.25)*Math.sin(TAU*vr*t+v));const dp=h/SR;p=(p+dp)%1;x[i]+=(2*p-1-blep(p,dp))/n}}return x}
function fm(d: number,f: number,{ratio=1.4,idx=3,idxDec=3,f1=f,vib=0,vr=6}={}){const x=buf(d);let p=0,m=0;for(let i=0;i<x.length;i++){const t=i/SR,h=f*(f1/f)**(t/d)*(1+vib*Math.sin(TAU*vr*t));p+=h/SR;m+=h*ratio/SR;x[i]=Math.sin(TAU*p+idx*Math.exp(-idxDec*t)*Math.sin(TAU*m))}return x}
const noise=(d: number,type: Filtro,f: number,q=.707)=>{const x=buf(d);for(let i=0;i<x.length;i++)x[i]=rnd();return bq(x,type,f,q)};
const drum=(d=.3,f=120,f1=45)=>{const x=fm(d,f,{ratio:.5,idx:.6,f1});const n=noise(d,'lp',900);for(let i=0;i<x.length;i++)x[i]+=n[i]*.8*Math.exp(-i/SR*40);return env(x,.002,.05,30)};
function reverb(o: Float64Array[],mixg: number,fb=.74,damp=3500){return o.map((x,c)=>{const wet=buf(x.length/SR);for(const d of [1557,1617,1491,1422,1277,1356]){const D=d+c*43,line=new Float64Array(D);let j=0,lp=0;const k=1-Math.exp(-TAU*damp/SR);
  for(let i=0;i<x.length;i++){const v=line[j];lp+=k*(v-lp);line[j]=x[i]+lp*fb;wet[i]+=v/6;j=(j+1)%D}}
 let y=wet;for(const D of [225+c*11,556+c*17]){const line=new Float64Array(D),z=new Float64Array(y.length);let j=0;for(let i=0;i<y.length;i++){const v=line[j];z[i]=v-.5*y[i];line[j]=y[i]+.5*v;j=(j+1)%D}y=z}
 return x.map((v,i)=>v+mixg*y[i])})}

const hz=(n: number)=>440*2**((n-69)/12);
function chip(d: number,n: number,{duty=.25,wave=0,arp=null as number[] | null,vib=0,dec=4,slide=0}={}){const x=buf(d);let p=0;for(let i=0;i<x.length;i++){const t=i/SR,m=arp?arp[Math.floor(t/.033)%arp.length]:0;
 p=(p+hz(n+m-slide*Math.max(0,1-t/.04))*(1+(t>.12?vib*Math.sin(TAU*6.5*t):0))/SR)%1;x[i]=wave?Math.round((1-4*Math.abs(p-.5))*7)/7:(p<duty?1-duty:-duty)*2}return env(x,.002,.008,dec)}
const hat=(d: number,rate: number,dec=30)=>{const x=buf(d);let v=1,c=0;for(let i=0;i<x.length;i++){c+=rate/SR;if(c>=1){c--;v=rnd()<0?-1:1}x[i]=v}return env(x,.001,.004,dec)};
const crush=(o: Float64Array[],rate: number,bits: number)=>o.map(x=>{const y=new Float64Array(x.length),pk=x.reduce((m,v)=>Math.max(m,Math.abs(v)),1e-9),q=2**(bits-1),hold=SR/rate;for(let i=0;i<x.length;i++)y[i]=Math.round(x[Math.floor(Math.floor(i/hold)*hold)]/pk*q)/q*pk;return bq(y,'lp',rate*.75)});


// moeda: modos inarmônicos de disco (razões próprias) em pares que batem + estalinho de contato
const coin=(d: number,f: number,dec: number,hi=1)=>{const x=buf(d);[[1,1],[1.006,.35],[1.59,.3*hi],[2.32,.22*hi],[2.97,.3*hi],[4.11,.16*hi],[5.43,.08*hi]].forEach(([r,g],k)=>{if(f*r>16000)return;for(let i=0;i<x.length;i++){const t=i/SR;x[i]+=g*Math.sin(TAU*f*r*t+k)*10**(-dec*(1+k*.25)*t/d/20)}});
 const c=noise(.006,'hp',4000);for(let i=0;i<c.length;i++)x[i]+=c[i]*.9*(1-i/c.length);return env(x,.001,.012)};

export function compra(): Float64Array[] { seed=7;const o=st(.6); // moedas caindo uma a uma, cada uma quica, a última fica tilintando
  [[0,1760,.45,-.4],[.030,2489,.5,.4],[.052,1480,.45,-.2],[.078,2794,.4,.3],[.105,2217,.3,-.3]].forEach(([t,f,g,p])=>{put(o,coin(.08,f,28),g,t,p);put(o,coin(.03,f*1.02,30),g*.35,t+.013,p)});
  put(o,coin(.19,2093,9),.9,.12);put(o,coin(.16,3322,16,.5),.2,.135,.3);put(o,coin(.09,622,30,.4),.3,.05);return o.map(c=>bq(c,'lp',9000))}

export function especial(): Float64Array[] { seed=7;const o=st(1.18); // carga épica: metais subindo, tambores acelerando; só a carga, sem golpe nem acorde
  const r=sweepLp(saws(1.18,110,{n:7,det:.02,f1:440,vib:.008,vr:9}),t=>900+5000*(t/1.18)**2);put(o,env(r,.25,.02),.8,0,-.25);
  const r2=sweepLp(saws(1.18,165,{n:7,det:.02,f1:660}),t=>900+5500*(t/1.18)**2);put(o,env(r2,.4,.02),.6,0,.25);
  const w=sweepLp(noise(1.18,'hp',300),t=>200+5000*(t/1.18)**3);put(o,env(w,.9,.01),.8);
  [0,.3,.54,.73,.88,1,1.09].forEach((t,i)=>put(o,drum(.22,160+i*14,60),.4+i*.06,t,i%2?.3:-.3));
  return reverb(o,.24,.72).map(c=>c.map((v,i)=>v*Math.min(1,(c.length-i)/(SR*.08))))}

export function vitoria(): Float64Array[] { seed=7;const o=st(1.86); // digital "de criatura": piados com vibrato subindo e descendo e um final com power-up
  [[0,.12,76,-5],[.135,.12,71,4],[.27,.12,79,-5],[.405,.12,74,4],[.54,.12,83,-6],[.675,.12,78,5],[.81,.22,86,-8]].forEach(([t,d,n,sl],i)=>{
   put(o,chip(d,n,{duty:.5,slide:sl,vib:.02}),.35,t,i%2?.3:-.3);put(o,chip(d,n-12,{duty:.125,slide:sl,arp:[0,7]}),.3,t);put(o,chip(d,n-31,{wave:1,slide:7}),.7,t);put(o,hat(.05,4000),.2,t)});
  [64,68,71,76,80,83,88].forEach((n,i)=>put(o,chip(.05,n,{duty:.25,dec:2}),.4,1.07+i*.028,i%2?.4:-.4));
  [[76,-.4],[80,.4],[83,0]].forEach(([n,p])=>put(o,chip(.6,n,{duty:.25,arp:[0,12],vib:.01,dec:18}),.35,1.26,p));
  put(o,chip(.79,40,{wave:1,dec:9}),1,1.07);put(o,drum(.4,200,42),1.2,1.07);put(o,hat(.5,11000,36),.35,1.07);
  return reverb(crush(o,13379,8),.22,.7,5000)}
