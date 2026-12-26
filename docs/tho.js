// Tho xu ly du lieu: giu ca dam may trong Web Worker de trang khong bi treo
importScripts('loi.js');
let D=null,R=null,Q=null,cay=null,huy=()=>{};const kho={};
let HIEN=2e6; // so diem toi da dua ra man hinh, chon deu; trang dat lai theo may co GPU hay khong
const bao=(id,chu)=>t=>postMessage({id,tien:t,chu});
const gonGzip=async b=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());

// Tep nam san tren may, do server.js chay o may nguoi dung dua ra. LAS doc tung khuc nen tep vai GB cung khong phai nap het.
async function tepMay(ten){
  const u='api/tep/'+encodeURIComponent(ten);if(!/\.las$/i.test(ten)){const r=await fetch(u);if(!r.ok)throw loiTep('Không mở được tệp này trên máy.');return Object.assign(await r.blob(),{name:ten})}
  const h=await fetch(u,{method:'HEAD'});if(!h.ok)throw loiTep('Không mở được tệp này trên máy.');
  return{name:ten,size:+h.headers.get('content-length'),slice:(a,b)=>({arrayBuffer:async()=>{const r=await fetch(u,{headers:{Range:`bytes=${a}-${b-1}`}});if(r.status!=206)throw loiTep('Đọc tệp trên máy bị gián đoạn. Mở lại lần nữa.');return r.arrayBuffer()}})};
}
const PHAN={day_du:3,voxel_1:2}; // tep qua 25 MB cat thanh nhieu phan vi gioi han cua GitHub, xem tao_mau.py
async function docMau(ten,tien){
  const so=PHAN[ten]||1,R=await Promise.all(Array.from({length:so},(_,i)=>fetch(`du_lieu/${ten}${so>1?'.'+i:''}.bin`))),hu=R.find(r=>!r.ok);if(hu)throw loiTep(`Không tải được dữ liệu mẫu (mã ${hu.status}).`);
  const dai=R.reduce((t,r)=>t+ +r.headers.get('content-length'),0);let b=0;
  const ds=(await Promise.all(R.map(async r=>{const g=r.body.getReader(),p=[];for(;;){const{done,value}=await g.read();if(done)return p;p.push(value);b+=value.length;tien(dai?Math.min(1,b/dai):undefined)}}))).flat();
  const B=new Uint8Array(await new Blob(ds).arrayBuffer()),k=4+new DataView(B.buffer).getUint32(0,true),j=JSON.parse(new TextDecoder().decode(B.subarray(4,k)));
  const[d,c,e]=await Promise.all([gonGzip(B.subarray(k,k+j.d)),gonGzip(B.subarray(k+j.d,k+j.d+j.c)),j.i?gonGzip(B.subarray(k+j.d+j.c)):null]),n=j.n,X=new Int32Array(3*n),C=new Uint8Array(3*n);
  // moi truc luu hieu so voi diem truoc, tach theo tung byte
  for(let a=0;a<3;a++){let v=0,w=0;const l=4*a*n;for(let i=0;i<n;i++){v=v+(d[l+i]|d[l+n+i]<<8|d[l+2*n+i]<<16|d[l+3*n+i]<<24)|0;X[3*i+a]=v;C[3*i+a]=w=w+c[a*n+i]&255}}
  let I=null;if(e){I=new Uint16Array(n);for(let i=0;i<n;i++)I[i]=e[i]|e[n+i]<<8}
  return{n,tong:n,rong:0,X,C,I,s:j.s,o:j.o,c:j.tam};
}
// Phan de ve, da xao tron: ve bao nhieu diem dau tien cung la mot mau deu cua ca canh
function hien(A,c,toiDa=HIEN){
  let q=layMau(A.n,toiDa)||Uint32Array.from({length:A.n},(_,i)=>i);
  if(A.rong&&A.n==A.tong&&A.n>toiDa){let k=0;const id=new Uint32Array(A.n-A.rong);for(let i=0;i<A.n;i++)if([0,1,2].some(j=>Math.abs(thuc(A,i,j))>=.001))id[k++]=i;q=layMau(k,toiDa)?.map(i=>id[i])||id} // ban chua loc: khong phi cho ve vao cac diem (0,0,0) trung nhau
  const m=q.length,r=ngauNhien(5),P=new Float32Array(3*m),C=new Uint8Array(3*m),I=A.I&&new Uint16Array(m);
  for(let i=m-1;i>0;i--){const j=Math.floor(r()*(i+1)),t=q[i];q[i]=q[j];q[j]=t}
  for(let i=0;i<m;i++)for(let j=0;j<3;j++){P[3*i+j]=thuc(A,q[i],j)-c[j];C[3*i+j]=A.C?A.C[3*q[i]+j]:200}
  if(I)for(let i=0;i<m;i++)I[i]=A.I[q[i]];
  return{q,ht:{P,C,I},ch:[P.buffer,C.buffer,...I?[I.buffer]:[]]};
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
  async mo({tep,mau,may,giuRong,hien:toiDa},id){
    HIEN=toiDa;    huy();const A=mau?await docMau(mau,bao(id,'Đang tải cảnh mẫu')):await docTep(may?await tepMay(may):tep,{bao:bao(id,'Đang đọc tệp'),giuRong}),hop=hopBao(A),c=A.c||=tamHop(A),h=hien(A,c);
    D=A;R=null;Q=h.q;return[{n:D.n,tong:D.tong,rong:D.rong,hop,c,mau:!!D.C,cuong:!!D.I&&D.I.some(x=>x),ht:h.ht},h.ch]},
  thua({o,cach},id){huy();const t=performance.now();R=lamThua(D,o,cach,bao(id,'Đang làm thưa'));const ms=performance.now()-t,{ht,ch}=hien(R,D.c);return[{n:R.n,ms,ht},ch]},
  async c2c(_,id){const q=Q,d=await doC2C(D,R,D.c,bao(id,'')),h=Float32Array.from(q,i=>d[i]);return[{...tomTat(d),d:h},[h.buffer]]},
  // mot dam may dung san cho trang so sanh, ve du moi diem
  async canh({ten},id){const A=await docMau(ten,bao(id,'')),{ht,q,ch}=hien(A,[0,0,0],1/0);kho[ten]={A,q};return[{n:A.n,ht},ch]},
  // C2C giua hai ban bat ky cua trang so sanh: tu moi diem cua a toi diem gan nhat cua b
  async soC2C({a,b},id){huy();const d=await doC2C(kho[a].A,kho[b].A,kho[a].A.c,bao(id,'')),h=Float32Array.from(kho[a].q,i=>d[i]);return[{...tomTat(d),d:h},[h.buffer]]},
  cay({P}){cay=new CayKD(P,true);return null},
  gan({q}){const d=ganNhat(cay,q);return[{d},[d.buffer]]},
  // diem trong vung de dung mat; day qua thi lam thua truoc bang voxel nho hon o cua CGAL
  vung({tam,canh,o}){let P=trongHop(D,tam,canh),truoc=0;const n=P.length/3;if(n>12e4){truoc=o*.6;for(let l=0;l<6&&P.length/3>12e4;l++){if(l)truoc*=1.3;const T=lamThua(tuThuc(P,null,P.length/3),truoc);P=doan(T,[0,0,0],0,T.n)}}return[{P,truoc},[P.buffer]]},
  dem({tam,canh}){return[{n:trongHop(D,tam,canh).length/3}]},
  las(){const b=xuatLAS(R);return[{b},[b]]}
};
onmessage=async({data:{id,viec,...t}})=>{try{const r=await VIEC[viec](t,id);if(r)postMessage({id,k:r[0]},r[1]||[])}catch(e){postMessage({id,loi:e.tep?e.message:e instanceof RangeError?'Không đủ bộ nhớ cho tệp này. Thử tệp nhỏ hơn hoặc ô to hơn.':'Có lỗi khi xử lý: '+e.message})}};
