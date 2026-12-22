/**
 * COMPRA, ERRO, DERROTA e os dois botões (principal e cancelar). Mono.
 * Portado sem redigitar da fonte das prévias que o dono aprovou (22/12/2026). Síntese do zero, melodias próprias:
 * nenhum áudio de referência é lido. Mudou uma constante aqui, mudou o som aprovado — remedir (`sonsInterface.loudness.test.ts`).
 */
export const SR = 44100;
let seed=7;const rnd=()=>((seed=(seed*48271)%2147483647)/2147483647)*2-1;
type Filtro = 'lp' | 'hp' | 'bp';
type Onda = 'sine' | 'tri' | 'saw' | 'sq';
interface Tom { t?: number; d: number; f: number; f1?: number; w?: Onda; g?: number; a?: number; r?: number; dec?: number; am?: number; amd?: number; vib?: number; vr?: number; glide?: number }
const buf=(s: number)=>new Float64Array(Math.round(s*SR));
const W={sine:(p: number)=>Math.sin(2*Math.PI*p),tri:(p: number)=>2/Math.PI*Math.asin(Math.sin(2*Math.PI*p)),
 // serrote/quadrada limitados em banda (sem aliasing)
 saw:(p: number,f: number)=>{let v=0;for(let h=1;h<=24&&h*f<9000;h++)v+=Math.sin(2*Math.PI*p*h)/h;return v*.6},
 sq:(p: number,f: number)=>{let v=0;for(let h=1;h<=23&&h*f<9000;h+=2)v+=Math.sin(2*Math.PI*p*h)/h;return v}};
// env: ataque linear a, sustento, queda linear r; dec = dB perdidos ao longo da nota
function tone(o: Float64Array,{t=0,d,f,f1=f,w='sine',g=1,a=.004,r=.012,dec=0,am=0,amd=.5,vib=0,vr=0,glide=1}: Tom){let p=0;const n=Math.round(d*SR),s=Math.round(t*SR);
 for(let i=0;i<n&&s+i<o.length;i++){const x=i/SR,k=Math.min(1,x/(d*glide));const hz=f*Math.pow(f1/f,k)*(1+vib*Math.sin(2*Math.PI*vr*x));p+=hz/SR;
 const e=Math.min(1,x/a,(d-x)/r)*Math.pow(10,-dec*x/d/20)*(am?1-amd*(.5+.5*Math.sin(2*Math.PI*am*x)):1);o[s+i]+=g*e*W[w](p,hz)}}
function biquad(x: Float64Array,type: Filtro,f: number,q=.707){const w=2*Math.PI*f/SR,c=Math.cos(w),al=Math.sin(w)/(2*q);let b0,b1,b2;
 if(type==='lp'){b1=1-c;b0=b2=b1/2}else if(type==='hp'){b1=-(1+c);b0=b2=(1+c)/2}else{b0=al;b1=0;b2=-al}
 const a0=1+al,a1=-2*c,a2=1-al,y=new Float64Array(x.length);let x1=0,x2=0,y1=0,y2=0;
 for(let i=0;i<x.length;i++){const v=(b0*x[i]+b1*x1+b2*x2-a1*y1-a2*y2)/a0;x2=x1;x1=x[i];y2=y1;y1=v;y[i]=v}return y}
const mix=(o: Float64Array,x: Float64Array,g=1,t=0)=>{const s=Math.round(t*SR);for(let i=0;i<x.length&&s+i<o.length;i++)o[s+i]+=g*x[i];return o};
function noise(d: number,type: Filtro,f: number,q: number,{a=.004,r=.02,dec=0}={}){const x=buf(d);for(let i=0;i<x.length;i++){const t=i/SR;x[i]=rnd()*Math.min(1,t/a,(d-t)/r)*Math.pow(10,-dec*t/d/20)}return biquad(x,type,f,q)}


export function compra(): Float64Array[] { seed=7; const P=Object.assign({br:1,low:1,tail:1},{low:1.4});const o=buf(.60);
  [[0,1400,.5],[.018,2600,.7],[.038,1900,.6],[.055,3300,.5],[.072,2200,.4]].forEach(([t,f,g])=>{mix(o,noise(.035,'bp',f,4,{a:.001,dec:18}),g*2.2,t);tone(o,{t,d:.03,f:f*1.31,g:g*.12,a:.001,dec:20})});
  mix(o,noise(.11,'bp',600,1,{dec:14}),.9*P.low,.02);
  tone(o,{t:.052,d:.262,f:2349,g:.55*P.br,a:.004,r:.006,dec:1});tone(o,{t:.052,d:.14,f:1175,g:.12,dec:20});return [o]}

export function erro(): Float64Array[] { seed=7; const P=Object.assign({br:1,low:1,tail:1},{low:0.8,br:1.2});const o=buf(.25);for(const [t,d,f] of [[0,.118,138],[.158,.092,123]]){const x=buf(d);
   tone(x,{d,f,w:'saw',g:1,am:47,amd:.6,a:.005,r:.008});tone(x,{d,f:f*1.49,w:'sq',g:.35,am:61,a:.005,r:.008});mix(x,noise(d,'bp',900,.8,{r:.008}),.9);
   const y=biquad(x,'lp',1900*P.br);mix(y,biquad(x,'bp',430,3),1.1*P.low);mix(y,biquad(x,'bp',1220,4),4.5);mix(o,biquad(y,'hp',330),1,t)}return [o]}

export function derrota(): Float64Array[] { seed=7; const P=Object.assign({br:1,low:1,tail:1},{low:0.3,br:1.3,tail:1.5});const o=buf(.96);
  // duas notas que descem (mi bemol, dó) e um lamento menor que balança
  for(const [t,d,f] of [[0,.13,1245],[.14,.13,1047]]){tone(o,{t,d,f,f1:f*.97,w:'tri',g:.55*P.br,dec:3});tone(o,{t,d,f:f/2,w:'sq',g:.14,dec:4});tone(o,{t,d,f:98,f1:55,g:.6*P.low,dec:6})}
  const x=buf(.66);for(const [f,g] of [[415,.4],[494,.34],[622,.3],[831,.2]])tone(x,{d:.66,f,f1:f*.94,w:'saw',g,vib:.012,vr:7,am:9,amd:.45,dec:5,r:.14});
  mix(o,biquad(x,'lp',2600*P.br),.75*P.tail,.285);
  tone(o,{t:.285,d:.3,f:1661,f1:1480,w:'tri',g:.16*P.br,vib:.03,vr:11,dec:9});
  tone(o,{t:.285,d:.36,f:190,f1:38,g:1.1*P.low,a:.006,r:.1,dec:6});return [o]}

export function cancelar(): Float64Array[] { seed=7; const P=Object.assign({br:1,low:1,tail:1},{low:0.35,br:1.3});const o=buf(.13);
  tone(o,{d:.068,f:1760,g:.6,a:.002});tone(o,{d:.066,f:3520,g:.22*P.br,a:.002});
  tone(o,{t:.02,d:.048,f:1319,g:.45,a:.002});tone(o,{t:.037,d:.033,f:880,g:.5,a:.002});
  tone(o,{d:.07,f:62,f1:44,g:.9*P.low,a:.008,r:.012});return [o]}

export function principal(): Float64Array[] { seed=7; const P=Object.assign({br:1,low:1,tail:1},{br:1.2,low:0.8});const o=buf(.30);tone(o,{d:.072,f:740,w:'tri',g:.8*P.low,a:.002,r:.02});
  [.074,.142,.206].forEach((t,i)=>{tone(o,{t,d:i<2?.064:.058,f:1760*1.012,f1:1760,glide:.25,g:Math.pow(.72,i),a:.002,r:.012,dec:3});tone(o,{t,d:.03,f:3520,g:.1*P.br,a:.001})});return [o]}
