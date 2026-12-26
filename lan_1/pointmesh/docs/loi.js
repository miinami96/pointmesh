// Loi tinh toan cua PointMesh: doc tep, bo o rong, lam thua, C2C, xuat tep. Chay trong Web Worker (tho.js) va trong Node (kiem_tra.js).
// Toa do giu nguyen kieu LAS: so nguyen 32 bit + he so (scale) + do doi (offset), nen khong mat chinh xac.
const NEN=65536*16;
class Gom{ // mang tu noi dai
  constructor(K,n=NEN){this.a=new K(n);this.n=0}
  cho(m){if(this.n+m>this.a.length){const b=new this.a.constructor(Math.max(this.n+m,Math.ceil(this.a.length*1.6)));b.set(this.a.subarray(0,this.n));this.a=b}}
  xong(){return this.n==this.a.length?this.a:this.a.slice(0,this.n)}
}
const MAU={2:20,3:28,5:28,7:30,8:30,10:30},loiTep=t=>Object.assign(new Error(t),{tep:true});

// giuRong: giu ca ban ghi (0,0,0) ma may quet ghi cho tia khong phan xa
async function docLAS(tep,{bao=()=>{},giuRong=false}={}){
  const h=new DataView(await tep.slice(0,375).arrayBuffer());
  if(h.byteLength<227||String.fromCharCode(h.getUint8(0),h.getUint8(1),h.getUint8(2),h.getUint8(3))!='LASF')throw loiTep('Tệp này không phải LAS hợp lệ.');
  const pf=h.getUint8(104),dai=h.getUint16(105,true),dau=h.getUint32(96,true),v14=h.getUint8(25)>=4&&h.byteLength>=255;
  if(pf&0x80)throw loiTep('Tệp LAZ đang nén, trang chưa đọc được. Mở bằng CloudCompare rồi lưu lại thành LAS.');
  let tong=h.getUint32(107,true);if(v14){const m=Number(h.getBigUint64(247,true));if(m)tong=m}
  const s=[131,139,147].map(i=>h.getFloat64(i,true)),o=[155,163,171].map(i=>h.getFloat64(i,true)),mau=MAU[pf&63];
  if(dai<20||!s.every(x=>x>0))throw loiTep('Phần đầu tệp LAS bị hỏng.');
  tong=Math.min(tong,Math.floor((tep.size-dau)/dai));if(!(tong>0))throw loiTep('Tệp LAS không có điểm nào.');
  const dat=giuRong?tong:NEN,X=new Gom(Int32Array,3*dat),C=mau?new Gom(Uint8Array,3*dat):null,I=new Gom(Uint16Array,dat),khoi=1e6;let rong=0,sau=0,coMau=false;
  for(let a=0;a<tong;a+=khoi){
    const m=Math.min(khoi,tong-a),v=new DataView(await tep.slice(dau+a*dai,dau+(a+m)*dai).arrayBuffer());X.cho(3*m);C?.cho(3*m);I.cho(m);
    const A=X.a,B=C?.a,G=I.a;let x=X.n,c=C?.n??0,g=I.n;
    for(let i=0,p=0;i<m;i++,p+=dai){const xi=v.getInt32(p,true),yi=v.getInt32(p+4,true),zi=v.getInt32(p+8,true);
      if(Math.abs(xi*s[0]+o[0])<.001&&Math.abs(yi*s[1]+o[1])<.001&&Math.abs(zi*s[2]+o[2])<.001){rong++;if(!giuRong)continue}
      A[x]=xi;A[x+1]=yi;A[x+2]=zi;x+=3;G[g++]=v.getUint16(p+12,true);
      if(B)for(let j=0;j<3;j++){let q=v.getUint16(p+mau+2*j,true);if(q){coMau=true;if(q>255&&!sau){sau=8;B.fill(0,0,c)}}B[c++]=q>>sau}} // gap so tren 255 thi mau la 16 bit, cac so nho truoc do deu bang 0
    X.n=x;I.n=g;if(C)C.n=c;bao((a+m)/tong)}
  const n=I.n;if(!n)throw loiTep('Mọi bản ghi trong tệp đều rỗng.');
  return{n,tong,rong,X:X.xong(),C:coMau?C.xong():null,I:I.xong(),s,o};
}
// tu toa do thuc -> kieu LAS, buoc 0,1 mm
function tuThuc(P,C,n){const o=[1/0,1/0,1/0];for(let i=0;i<3*n;i++)if(P[i]<o[i%3])o[i%3]=P[i];const X=new Int32Array(3*n);for(let i=0;i<3*n;i++)X[i]=Math.round((P[i]-o[i%3])*1e4);return{n,tong:n,rong:0,X,C,I:null,s:[1e-4,1e-4,1e-4],o}}
async function docXYZ(tep,{bao=()=>{}}={}){
  const P=new Gom(Float64Array),C=new Gom(Uint8Array),r=tep.stream().pipeThrough(new TextDecoderStream()).getReader();let du='',b=0,mau=true;
  const dong=t=>{const a=t.trim().split(/[\s,;]+/);if(a.length<3)return;const x=+a[0],y=+a[1],z=+a[2];if(!(isFinite(x)&&isFinite(y)&&isFinite(z)))return;P.cho(3);C.cho(3);P.a.set([x,y,z],P.n);P.n+=3;if(a.length>=6){C.a.set(a.slice(-3).map(Number),C.n)}else mau=false;C.n+=3};
  for(;;){const{done,value}=await r.read();if(done)break;b+=value.length;const L=(du+value).split('\n');du=L.pop();L.forEach(dong);bao(b/tep.size)}dong(du);
  if(!P.n)throw loiTep('Không đọc được điểm nào. Mỗi dòng cần ít nhất ba số x y z.');return tuThuc(P.a,mau?C.xong():null,P.n/3);
}
async function docPLY(tep,{bao=()=>{}}={}){
  const dau=new TextDecoder('latin1').decode(await tep.slice(0,65536).arrayBuffer()),k=dau.indexOf('end_header');if(!dau.startsWith('ply')||k<0)throw loiTep('Tệp này không phải PLY hợp lệ.');
  const het=dau.indexOf('\n',k)+1,L=dau.slice(0,k).split(/\r?\n/),n=+(L.find(l=>l.startsWith('element vertex'))||'').split(/\s+/)[2],i0=L.findIndex(l=>l.startsWith('element vertex'));if(!(n>0))throw loiTep('Tệp PLY không có điểm nào.');
  if(L.slice(0,i0).some(l=>l.startsWith('element')))throw loiTep('Tệp PLY này không để phần điểm lên đầu nên trang chưa đọc được.');
  const pr=[];for(let i=i0+1;i<L.length&&!L[i].startsWith('element');i++){const a=L[i].trim().split(/\s+/);if(a[0]=='property'){if(a[1]=='list')throw loiTep('Tệp PLY có cấu trúc điểm lạ.');pr.push([a[1],a[2]])}}
  const co={char:1,int8:1,uchar:1,uint8:1,short:2,int16:2,ushort:2,uint16:2,int:4,int32:4,uint:4,uint32:4,float:4,float32:4,double:8,float64:8},ten=['x','y','z','red','green','blue'].map(t=>pr.findIndex(p=>p[1]==t));if(ten.slice(0,3).some(i=>i<0))throw loiTep('Tệp PLY thiếu tọa độ x, y, z.');
  const mau=ten[3]>=0,P=new Float64Array(3*n),C=mau?new Uint8Array(3*n):null,nguyen=mau&&!/float|double/.test(pr[ten[3]][0])?1:255;
  if(/format ascii/.test(dau)){const D=(await tep.slice(het).text()).split('\n');for(let i=0;i<n;i++){const a=(D[i]||'').trim().split(/\s+/);for(let j=0;j<3;j++){P[3*i+j]=+a[ten[j]];if(mau)C[3*i+j]=a[ten[3+j]]*nguyen}}}
  else{const le=/binary_little/.test(dau),vt=[];let dai=0;for(const p of pr){vt.push(dai);if(!co[p[0]])throw loiTep('Tệp PLY có kiểu dữ liệu lạ.');dai+=co[p[0]]}if(tep.size<het+n*dai)throw loiTep('Tệp PLY bị cụt, thiếu dữ liệu.');
    const g={char:'Int8',int8:'Int8',uchar:'Uint8',uint8:'Uint8',short:'Int16',int16:'Int16',ushort:'Uint16',uint16:'Uint16',int:'Int32',int32:'Int32',uint:'Uint32',uint32:'Uint32',float:'Float32',float32:'Float32',double:'Float64',float64:'Float64'};
    for(let a=0;a<n;a+=1e6){const m=Math.min(1e6,n-a),v=new DataView(await tep.slice(het+a*dai,het+(a+m)*dai).arrayBuffer());for(let j=0;j<(mau?6:3);j++){const f='get'+g[pr[ten[j]][0]],q=vt[ten[j]];for(let i=0;i<m;i++){const x=v[f](i*dai+q,le);j<3?P[3*(a+i)+j]=x:C[3*(a+i)+j-3]=x*nguyen}}bao((a+m)/n)}}
  for(let i=0;i<3*n;i++)if(!isFinite(P[i]))throw loiTep('Tệp PLY có tọa độ không hợp lệ.');return tuThuc(P,C,n);
}
const docTep=(tep,t)=>/\.la[sz]$/i.test(tep.name)?docLAS(tep,t):/\.ply$/i.test(tep.name)?docPLY(tep,t):/\.(xyz|txt|csv|asc|pts)$/i.test(tep.name)?docXYZ(tep,t):Promise.reject(loiTep('Trang đọc được tệp LAS, PLY và XYZ. Tệp loại khác hãy đổi sang LAS bằng CloudCompare.'));

const thuc=(D,i,j)=>D.X[3*i+j]*D.s[j]+D.o[j];
function hopBao(D){const a=[1/0,1/0,1/0],b=[-1/0,-1/0,-1/0],X=D.X;for(let i=0;i<X.length;i+=3)for(let j=0;j<3;j++){const v=X[i+j];if(v<a[j])a[j]=v;if(v>b[j])b[j]=v}return[a,b].map(q=>q.map((v,j)=>v*D.s[j]+D.o[j]))}
const ngauNhien=h=>()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

// Lam thua tren luoi o canh a (met). cach: 'voxel' giu diem dau tien moi o, 'tam' lay trong tam o, 'ngau' boc ngau nhien dung bang so diem cua voxel
function lamThua(D,a,cach='voxel',bao=()=>{}){
  const n=D.n,[lo,hi]=hopBao(D),ky=Math.floor((hi[1]-lo[1])/a)+1,kz=Math.floor((hi[2]-lo[2])/a)+1;if((Math.floor((hi[0]-lo[0])/a)+1)*ky*kz>9e15)throw loiTep('Ô quá nhỏ so với kích thước cảnh.');
  // bang bam lon dan theo so o that co, nen tep nhieu diem trung nhau van nhe
  let mk=2**20-1,kh=new Float64Array(mk+1).fill(-1),so=new Int32Array(mk+1);const giu=new Gom(Uint32Array),tam=cach=='tam',T=tam?new Gom(Float64Array):null,X=D.X,s=D.s,o=D.o;
  const cho=k=>{let h=Math.imul(k%4294967296|0,0x9E3779B1)^Math.imul(k/4294967296|0,0x85EBCA6B);h=(h^h>>>15)&mk;while(kh[h]!=-1&&kh[h]!=k)h=h+1&mk;return h};
  for(let i=0;i<n;i++){const x=X[3*i]*s[0]+o[0],y=X[3*i+1]*s[1]+o[1],z=X[3*i+2]*s[2]+o[2],k=(Math.floor((x-lo[0])/a)*ky+Math.floor((y-lo[1])/a))*kz+Math.floor((z-lo[2])/a);let h=cho(k);
    if(kh[h]==-1){if(giu.n>.6*mk){const c=kh,d=so;mk=2*mk+1;kh=new Float64Array(mk+1).fill(-1);so=new Int32Array(mk+1);for(let j=0;j<c.length;j++)if(c[j]!=-1){const g=cho(c[j]);kh[g]=c[j];so[g]=d[j]}h=cho(k)}kh[h]=k;so[h]=giu.n;giu.cho(1);giu.a[giu.n++]=i;if(tam){T.cho(4);T.n+=4}}
    if(tam){const q=4*so[h];T.a[q]+=x;T.a[q+1]+=y;T.a[q+2]+=z;T.a[q+3]++}if(!(i&1048575))bao(i/n)}
  const m=giu.n,id=giu.a;if(cach=='ngau'){const r=ngauNhien(42);for(let i=0,k=0;k<m;i++)if(r()*(n-i)<m-k)id[k++]=i}
  const R={n:m,tong:m,rong:0,X:new Int32Array(3*m),C:D.C&&new Uint8Array(3*m),I:D.I&&new Uint16Array(m),s,o};
  for(let i=0;i<m;i++){const q=3*id[i];for(let j=0;j<3;j++){R.X[3*i+j]=tam?Math.round((T.a[4*i+j]/T.a[4*i+3]-o[j])/s[j]):X[q+j];if(R.C)R.C[3*i+j]=D.C[q+j]}if(R.I)R.I[i]=D.I[id[i]]}
  return R;
}
// ---- KD-tree tren mang phang: goc cua doan [l,r] nam o giua, truc xoay vong x, y, z
class CayKD{
  constructor(P,xep){const n=this.n=P.length/3;this.P=P;if(xep)return;const st=[0,n-1,0];while(st.length){const t=st.pop(),r=st.pop(),l=st.pop();if(r-l<8)continue;const m=l+r>>1;this.chon(m,l,r,t);st.push(l,m-1,(t+1)%3,m+1,r,(t+1)%3)}}
  doi(i,j){const P=this.P;for(let a=0;a<3;a++){const t=P[3*i+a];P[3*i+a]=P[3*j+a];P[3*j+a]=t}}
  chon(k,l,r,t){const P=this.P;while(r>l){if(r-l>600){const n=r-l+1,m=k-l+1,z=Math.log(n),s=.5*Math.exp(2*z/3),d=.5*Math.sqrt(z*s*(n-s)/n)*(m-n/2<0?-1:1);this.chon(k,Math.max(l,Math.floor(k-m*s/n+d)),Math.min(r,Math.floor(k+(n-m)*s/n+d)),t)}
    const v=P[3*k+t];let i=l,j=r;this.doi(l,k);if(P[3*r+t]>v)this.doi(l,r);while(i<j){this.doi(i,j);i++;j--;while(P[3*i+t]<v)i++;while(P[3*j+t]>v)j--}if(P[3*l+t]==v)this.doi(l,j);else{j++;this.doi(j,r)}if(j<=k)l=j+1;if(k<=j)r=j-1}}
  gan(x,y,z){const P=this.P,q=[x,y,z],S=this.S||=new Float64Array(400);let d=1/0,p=0,l=0,r=this.n-1,t=0,kc=0;for(;;){
    if(kc<d){if(r-l<8){for(let i=l;i<=r;i++){const a=P[3*i]-x,b=P[3*i+1]-y,c=P[3*i+2]-z,e=a*a+b*b+c*c;if(e<d)d=e}}
      else{const m=l+r>>1,a=P[3*m]-x,b=P[3*m+1]-y,c=P[3*m+2]-z,e=a*a+b*b+c*c;if(e<d)d=e;const h=q[t]-P[3*m+t],u=(t+1)%3;if(h<0){S[p++]=m+1;S[p++]=r;S[p++]=u;S[p++]=h*h;r=m-1}else{S[p++]=l;S[p++]=m-1;S[p++]=u;S[p++]=h*h;l=m+1}t=u;kc=0;if(r>=l)continue}}
    if(!p)return Math.sqrt(d);kc=S[--p];t=S[--p];r=S[--p];l=S[--p];if(r<l)kc=1/0}}
}
const tamHop=D=>{const[a,b]=hopBao(D);return a.map((v,j)=>(v+b[j])/2)};
const thanhThuc32=(D,c)=>{const P=new Float32Array(3*D.n);for(let i=0;i<D.n;i++)for(let j=0;j<3;j++)P[3*i+j]=thuc(D,i,j)-c[j];return P};
// tom tat day khoang cach: trung binh, muc ma 95% so diem khong vuot, lon nhat
function tomTat(d){let t=0;for(const x of d)t+=x;const n=d.length,b=d.slice().sort(),v=.95*(n-1),i=Math.floor(v);return{tb:t/n,p95:b[i]+(v-i)*((b[i+1]??b[i])-b[i]),max:b[n-1]}}
// toa do diem l..l+m cua D quanh c, 64 bit de khong mat chinh xac khi do
const doan=(D,c,l,m)=>{const q=new Float64Array(3*m);for(let i=0;i<m;i++)for(let j=0;j<3;j++)q[3*i+j]=thuc(D,l+i,j)-c[j];return q};
const ganNhat=(cay,q)=>{const m=q.length/3,d=new Float32Array(m);for(let i=0;i<m;i++)d[i]=cay.gan(q[3*i],q[3*i+1],q[3*i+2]);return d};
const cayCua=(R,c)=>new CayKD(thanhThuc32(R,c));
// khoang cach tu moi diem cua D toi diem gan nhat cua R (C2C), mot luong. tho.js chia viec nay cho nhieu luong.
const c2c=(D,R)=>{const c=tamHop(D);return ganNhat(cayCua(R,c),doan(D,c,0,D.n))};
// chi so mau deu theo thu tu tep, toi da m diem
function layMau(n,m){if(n<=m)return null;const r=ngauNhien(7),q=new Uint32Array(m);for(let i=0;i<m;i++)q[i]=Math.min(n-1,Math.floor((i+r())*n/m));return q}
// diem trong khoi vuong canh L quanh tam
function trongHop(D,t,L){const h=L/2,g=new Gom(Float64Array);for(let i=0;i<D.n;i++){const x=thuc(D,i,0),y=thuc(D,i,1),z=thuc(D,i,2);if(Math.abs(x-t[0])<=h&&Math.abs(y-t[1])<=h&&Math.abs(z-t[2])<=h){g.cho(3);g.a[g.n]=x;g.a[g.n+1]=y;g.a[g.n+2]=z;g.n+=3}}return g.xong()}

function xuatLAS(D){const n=D.n,b=new ArrayBuffer(227+26*n),v=new DataView(b),u=new Uint8Array(b),[lo,hi]=hopBao(D),chu=(t,p)=>{for(let i=0;i<t.length;i++)u[p+i]=t.charCodeAt(i)};
  chu('LASF',0);u[24]=1;u[25]=2;chu('PointMesh',26);chu('PointMesh',58);const g=new Date;v.setUint16(90,Math.floor((g-new Date(g.getFullYear(),0,0))/864e5),true);v.setUint16(92,g.getFullYear(),true);v.setUint16(94,227,true);v.setUint32(96,227,true);u[104]=2;v.setUint16(105,26,true);v.setUint32(107,n,true);v.setUint32(111,n,true);
  for(let j=0;j<3;j++){v.setFloat64(131+8*j,D.s[j],true);v.setFloat64(155+8*j,D.o[j],true);v.setFloat64(179+16*j,hi[j],true);v.setFloat64(187+16*j,lo[j],true)}
  for(let i=0,p=227;i<n;i++,p+=26){for(let j=0;j<3;j++){v.setInt32(p+4*j,D.X[3*i+j],true);v.setUint16(p+20+2*j,D.C?D.C[3*i+j]<<8:0,true)}v.setUint16(p+12,D.I?D.I[i]:0,true);u[p+14]=9}return b}
function xuatPLY(V,F){const n=V.length/3,m=F.length/3,h=new TextEncoder().encode(`ply\nformat binary_little_endian 1.0\ncomment PointMesh, don vi met\nelement vertex ${n}\nproperty double x\nproperty double y\nproperty double z\nelement face ${m}\nproperty list uchar int vertex_indices\nend_header\n`),b=new ArrayBuffer(h.length+24*n+13*m),v=new DataView(b);new Uint8Array(b).set(h);let p=h.length;for(let i=0;i<3*n;i++,p+=8)v.setFloat64(p,V[i],true);for(let i=0;i<m;i++){v.setUint8(p++,3);for(let j=0;j<3;j++,p+=4)v.setInt32(p,F[3*i+j],true)}return b}

// so do cua mesh: dien tich, % dien tich cach diem do hon nguong; kem khoang cach cua tung tam giac de to mau
function doMesh(V,F,S,nguong){const m=F.length/3,c=[S[0],S[1],S[2]],P=new Float32Array(S.length);for(let i=0;i<S.length;i++)P[i]=S[i]-c[i%3];const cay=new CayKD(P),A=new Float64Array(m+1),kc=new Float32Array(m),d=(i,j)=>V[3*F[i]+j]-c[j];
  for(let i=0;i<m;i++){const a=[0,1,2].map(j=>d(3*i,j)),b=[0,1,2].map(j=>d(3*i+1,j)-a[j]),e=[0,1,2].map(j=>d(3*i+2,j)-a[j]);A[i+1]=A[i]+.5*Math.hypot(b[1]*e[2]-b[2]*e[1],b[2]*e[0]-b[0]*e[2],b[0]*e[1]-b[1]*e[0]);kc[i]=cay.gan(a[0]+(b[0]+e[0])/3,a[1]+(b[1]+e[1])/3,a[2]+(b[2]+e[2])/3)}
  const r=ngauNhien(3),N=200000;let xa=0;for(let i=0;i<N;i++){const s=(i+r())/N*A[m];let l=0,h=m;while(h-l>1){const g=l+h>>1;A[g]<=s?l=g:h=g}let u=r(),w=r();if(u+w>1){u=1-u;w=1-w}const q=[0,1,2].map(j=>{const a=d(3*l,j);return a+u*(d(3*l+1,j)-a)+w*(d(3*l+2,j)-a)});if(cay.gan(...q)>nguong)xa++}
  return{S:A[m],xa:100*xa/N,kc}}
if(typeof module!='undefined')module.exports={docLAS,docTep,lamThua,c2c,tomTat,xuatLAS,CayKD};
