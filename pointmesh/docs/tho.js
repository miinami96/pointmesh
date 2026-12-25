// Tho xu ly du lieu: giu ca dam may trong Web Worker de trang khong bi treo
importScripts('loi.js');
let D=null,R=null,Q=null,cay=null,huy=()=>{};
const HIEN=2e6; // shortcut: man hinh ve toi da 2 trieu diem chon deu, can hon thi phai chia o theo goc nhin
const bao=(id,chu)=>t=>postMessage({id,tien:t,chu});
const gonGzip=async b=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());

async function docMau(ten,tien){
  const r=await fetch(`du_lieu/${ten}.bin`);if(!r.ok)throw loiTep(`Không tải được cảnh mẫu (mã ${r.status}).`);
  const dai=+r.headers.get('content-length'),g=r.body.getReader(),ds=[];let b=0;
  for(;;){const{done,value}=await g.read();if(done)break;ds.push(value);b+=value.length;tien(dai?Math.min(1,b/dai):undefined)}
  const B=new Uint8Array(await new Blob(ds).arrayBuffer()),k=4+new DataView(B.buffer).getUint32(0,true),j=JSON.parse(new TextDecoder().decode(B.subarray(4,k)));
  const[d,c]=await Promise.all([gonGzip(B.subarray(k,k+j.d)),gonGzip(B.subarray(k+j.d,k+j.d+j.c))]),n=j.n,X=new Int32Array(3*n),C=new Uint8Array(3*n);
  // moi truc luu hieu so voi diem truoc, tach theo tung byte
  for(let a=0;a<3;a++){let v=0,w=0;const l=4*a*n;for(let i=0;i<n;i++){v=v+(d[l+i]|d[l+n+i]<<8|d[l+2*n+i]<<16|d[l+3*n+i]<<24)|0;X[3*i+a]=v;C[3*i+a]=w=w+c[a*n+i]&255}}
  return{n,tong:n,rong:0,X,C,I:null,s:j.s,o:j.o,c:j.tam};
}
// Phan de ve, da xao tron: ve bao nhieu diem dau tien cung la mot mau deu cua ca canh
function hien(A,c){
  const q=layMau(A.n,HIEN)||Uint32Array.from({length:A.n},(_,i)=>i),m=q.length,r=ngauNhien(5),P=new Float32Array(3*m),C=new Uint8Array(3*m);
  for(let i=m-1;i>0;i--){const j=Math.floor(r()*(i+1)),t=q[i];q[i]=q[j];q[j]=t}
  for(let i=0;i<m;i++)for(let j=0;j<3;j++){P[3*i+j]=thuc(A,q[i],j)-c[j];C[3*i+j]=A.C?A.C[3*q[i]+j]:200}
  return{q,ht:{P,C}};
}
// C2C tren toan bo diem, chia tung doan cho cac luong phu
async function doC2C(A,B,c,tien){
  const g=cayCua(B,c),n=A.n,d=new Float32Array(n),K=2e5,so=Math.max(1,Math.min(6,(navigator.hardwareConcurrency||2)-1));let a=0,xong=0,ds=[];
  const dung=new Promise((_,hong)=>huy=()=>hong(loiTep('huy')));
  const mot=w=>new Promise((ok,hong)=>{let l;const tiep=()=>{if(a>=n)return ok();l=a;const m=Math.min(K,n-l);a+=m;const q=doan(A,c,l,m);w.postMessage({viec:'gan',q},[q.buffer])};
    w.onerror=e=>{e.preventDefault();hong(Error('luong phu'))};w.onmessage=({data:{k,loi}})=>{if(loi)return hong(Error(loi));d.set(k.d,l);xong+=k.d.length;tien(xong/n);tiep()};w.postMessage({viec:'cay',P:g.P});tiep()});
  try{ds=Array.from({length:so},()=>new Worker('tho.js'));await Promise.race([Promise.all(ds.map(mot)),dung])}
  catch(e){if(e.tep)throw e;return ganNhat(g,doan(A,c,0,n))} // trinh duyet khong cho mo luong phu thi do mot luong
  finally{for(const w of ds)w.terminate()}
  return d;
}
const VIEC={
  async mo({tep,mau},id){
    huy();const A=mau?await docMau(mau,bao(id,'Đang tải cảnh mẫu')):await docTep(tep,{bao:bao(id,'Đang đọc tệp')}),hop=hopBao(A),c=A.c||=tamHop(A),h=hien(A,c);
    D=A;R=null;Q=h.q;return[{n:D.n,tong:D.tong,rong:D.rong,hop,c,mau:!!D.C,ht:h.ht},[h.ht.P.buffer,h.ht.C.buffer]]},
  thua({o},id){huy();const t=performance.now();R=lamThua(D,o,bao(id,'Đang làm thưa'));const ms=performance.now()-t,{ht}=hien(R,D.c);return[{n:R.n,ms,ht},[ht.P.buffer,ht.C.buffer]]},
  async c2c(_,id){const q=Q,d=await doC2C(D,R,D.c,bao(id,'')),h=Float32Array.from(q,i=>d[i]);return[{...tomTat(d),d:h},[h.buffer]]},
  cay({P}){cay=new CayKD(P,true);return null},
  gan({q}){const d=ganNhat(cay,q);return[{d},[d.buffer]]},
  // diem trong vung de dung mat; day qua thi lam thua truoc bang voxel nho hon o cua CGAL
  vung({tam,canh,o}){let P=trongHop(D,tam,canh),truoc=0;const n=P.length/3;if(n>12e4){truoc=o*.6;for(let l=0;l<6&&P.length/3>12e4;l++){if(l)truoc*=1.3;const T=lamThua(tuThuc(P,null,P.length/3),truoc);P=doan(T,[0,0,0],0,T.n)}}return[{P,truoc},[P.buffer]]},
  dem({tam,canh}){return[{n:trongHop(D,tam,canh).length/3}]},
  las(){const b=xuatLAS(R);return[{b},[b]]}
};
onmessage=async({data:{id,viec,...t}})=>{try{const r=await VIEC[viec](t,id);if(r)postMessage({id,k:r[0]},r[1]||[])}catch(e){postMessage({id,loi:e.tep?e.message:e instanceof RangeError?'Không đủ bộ nhớ cho tệp này. Thử tệp nhỏ hơn hoặc ô to hơn.':'Có lỗi khi xử lý: '+e.message})}};
