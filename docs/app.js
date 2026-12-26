// Giao dien PointMesh: mo tep, lam thua, do sai so, dung mat bang CGAL, do khoang cach, tai ve
{
const $=i=>document.getElementById(i),man=$('x-man'),than=document.body;
const vn=(x,n=0)=>x.toLocaleString('vi-VN',{minimumFractionDigits:n,maximumFractionDigits:n}),kq=a=>a.map(([t,v])=>`<div>${t}<b>${v}</b></div>`).join('');
const mm=m=>m<1?vn(m*1000,1)+' mm':vn(m,2)+' m'; // C2C ghi bang mm nhu trong bao cao
const dai=m=>m<.01?vn(m*1000,1)+' mm':m<1?vn(m*100,1)+' cm':vn(m,2)+' m';

// ---- goi tho xu ly du lieu
const tho=new Worker('tho.js'),cho=new Map;let stt=0;
tho.onmessage=({data:m})=>{const c=cho.get(m.id);if(!c)return;if('tien'in m)return c.tien(m.tien,m.chu);cho.delete(m.id);m.loi?c.hong(Error(m.loi)):c.ok(m.k)};
tho.onerror=()=>{for(const c of cho.values())c.hong(Error('Phần xử lý bị dừng. Tải lại trang rồi thử lại.'));cho.clear()};
const goi=(viec,t={},tien=(p,chu)=>bao(chu,p))=>new Promise((ok,hong)=>{cho.set(++stt,{ok,hong,tien});tho.postMessage({id:stt,viec,...t})});

// ---- thong bao
let tat;const tb=$('x-tb');
const bao=(t,p)=>{clearTimeout(tat);tb.className='';tb.hidden=false;tb.replaceChildren(t,Object.assign(document.createElement('progress'),p===undefined?{}:{max:1,value:p}))};
const noi=(t,loi)=>{clearTimeout(tat);tb.className=loi?'loi':'';tb.hidden=!t;tb.textContent=t||'';if(t)tat=setTimeout(()=>tb.hidden=true,loi?9000:5000)};
let ban=0;const lam=async f=>{if(ban)return;ban=1;nut();try{await f()}catch(e){noi(e.message,1)}ban=0;nut()};

// ---- trang thai: D dam may goc, R da lam thua, M mat da dung, hop khung vang
let D=null,R=null,M=null,hop=null,che='goc',mode='',diemDo=[],tenTep='',luot=0;

// ---- ve ba chieu
const chia=()=>che=='doi'&&R?2:1;
const{S,cam,oc,cv,ve,suc,veCPU,anh}=taoKhung3D({man,chia,dam:()=>[D,R],chon:i=>i||che=='thua'&&R?R:D,hien:()=>$('x-hdiem').checked,co:$('x-co'),sau:()=>{if(diemDo.length)datNhan()}});
oc.addEventListener('start',()=>$('x-meo').hidden=true);

// ---- mau
const toMau=A=>{
  const{P,C}=A.ht,a=A.ve.geometry.attributes.color,X=a.array,kieu=$('x-mau').value;
  if(kieu=='sai'&&A==D&&R?.d)toTheo(X,i=>R.d[i]/R.tren,SAI);else if(kieu=='cao')toTheo(X,i=>(P[3*i+2]-D.z[0])/(D.z[1]-D.z[0]||1),CAO);else if(kieu=='cuong')toTheo(X,i=>.15+.85*A.ht.I[i]/D.im,XAM);else for(let i=0;i<X.length;i++)X[i]=SANG[C[i]];
  a.needsUpdate=true};
const doiMau=()=>{for(const A of[D,R])if(A)toMau(A);nhanTinh();ve()};
const bo=o=>boHinh(S,o),them=o=>themHinh(S,o);
const damDiem=A=>{A.ve=diemVe(S,A.ht.P,new Uint8Array(A.ht.P.length));toMau(A)};
const duong=(P,mau)=>{const o=them(new THREE.LineSegments(hinh(Float32Array.from(P)),new THREE.LineBasicMaterial({color:mau,depthTest:false})));o.renderOrder=9;return o};
const HOP=[];for(let a=0;a<8;a++)for(const b of[1,2,4])if(!(a&b))for(const k of[a,a|b])HOP.push((k&1)-.5,(k>>1&1)-.5,(k>>2&1)-.5);
const khungVang=duong(HOP,0xffd23f);let doanDo=null;khungVang.visible=false;
const datHop=()=>{khungVang.visible=!!hop;if(hop){khungVang.position.set(...hop.tam.map((v,j)=>v-D.c[j]));khungVang.scale.setScalar(hop.canh)}ve()};
const datDo=()=>{bo(doanDo);doanDo=diemDo.length==2?duong(diemDo.flat(),0xff5a4f):null;datNhan();ve()};
const L0=[-.342,-.733,.587];
const datMat=()=>{ // tam giac to do la phan cach diem do hon nguong, tuc phan thuat toan tu them
  const n=M.F.length/3,V=new Float32Array(9*n),Q=new Uint8Array(9*n),c=D.c;
  for(let i=0;i<n;i++){for(let a=0;a<3;a++)for(let j=0;j<3;j++)V[9*i+3*a+j]=M.V[3*M.F[3*i+a]+j]-c[j];
    const u=[0,1,2].map(j=>V[9*i+3+j]-V[9*i+j]),w=[0,1,2].map(j=>V[9*i+6+j]-V[9*i+j]),x=u[1]*w[2]-u[2]*w[1],y=u[2]*w[0]-u[0]*w[2],z=u[0]*w[1]-u[1]*w[0],s=.5+.5*Math.abs(x*L0[0]+y*L0[1]+z*L0[2])/(Math.hypot(x,y,z)||1),q=M.kc[i]>M.nguong?[232,72,60]:[62,155,214];for(let k=0;k<9;k++)Q[9*i+k]=q[k%3]*s}
  M.mat=them(new THREE.Mesh(hinh(V,Q),new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1})));
  M.luoi=them(new THREE.Mesh(M.mat.geometry.clone(),new THREE.MeshBasicMaterial({color:0x05070a,wireframe:true,transparent:true,opacity:.45})));hienMat()};
const hienMat=()=>{if(M){M.mat.visible=$('x-hmat').checked;M.luoi.visible=$('x-hmat').checked&&$('x-luoi').checked}ve()};
const boMat=()=>{if(M){bo(M.mat);bo(M.luoi);M=null}$('x-cuamat').hidden=$('x-taiply').hidden=true;$('x-hdiem').checked=true;$('x-kqmat').innerHTML=$('x-matghi').textContent=''};
const boThua=()=>{if(R){bo(R.ve);R=null}luot++;che='goc';if($('x-mau').value=='sai')$('x-mau').value=D?.mau?'mau':'cao';$('x-kqthua').innerHTML='';$('x-tailas').hidden=true};

// ---- nhan tren canh
const chieu=p=>{const v=new THREE.Vector3(...p).project(cam),w=man.clientWidth/chia();return v.z>1?null:[(v.x+1)/2*w,(1-v.y)/2*man.clientHeight]};
const nhanDo=document.createElement('span'),nhanTinh=()=>{const e=(t,x)=>Object.assign(document.createElement('em'),{textContent:t,style:`left:${x}`}),a=[];
  if(chia()==2)a.push(e(`Gốc: ${vn(D.n)} điểm`,'10px'),e(`${{voxel:'Voxel',tam:'Trọng tâm ô',ngau:'Random'}[R.cach]}: ${vn(R.n)} điểm`,'calc(50% + 12px)'));else if($('x-mau').value=='sai'&&R?.d)a.push(e(`C2C: xanh gần 0, đỏ từ ${mm(R.tren)}`,'10px'));$('x-nhan').replaceChildren(...a,nhanDo)};
const datNhan=()=>{const[a,b]=diemDo,q=a&&chieu(b?a.map((v,j)=>(v+b[j])/2):a);nhanDo.hidden=!q;if(!q)return;nhanDo.style.left=q[0]+'px';nhanDo.style.top=q[1]+'px';
  if(b){const d=a.map((v,j)=>b[j]-v);nhanDo.innerHTML=`${dai(Math.hypot(...d))}<small>ngang ${dai(Math.hypot(d[0],d[1]))}, cao ${dai(Math.abs(d[2]))}</small>`}else nhanDo.textContent='Điểm 1'};

// ---- goc nhin: quanh trung vi cua diem, bo phan xa nhat
const diemThat=n=>{const P=D.ht.P,c=D.c,b=[];for(let i=0;i<P.length&&b.length<n;i+=3)if(Math.abs(P[i]+c[0])>.01||Math.abs(P[i+1]+c[1])>.01||Math.abs(P[i+2]+c[2])>.01)b.push([P[i],P[i+1],P[i+2]]);return b}; // bo qua o rong (0,0,0) khi mo ban chua loc
const HUONG={truoc:[0,-1],sau:[0,1],trai:[-1,0],phai:[1,0]};
const nhin=k=>{
  if(!D)return;const b=diemThat(2e4);if(!b.length)return;
  let t=[0,1,2].map(j=>b.map(p=>p[j]).sort((x,y)=>x-y)[b.length>>1]),r=b.map(p=>Math.hypot(...p.map((v,j)=>v-t[j]))).sort((x,y)=>x-y)[Math.floor(b.length*.82)]||1,e;
  if(k=='vung'&&hop){t=hop.tam.map((v,j)=>v-D.c[j]);r=hop.canh*.75;if(M)for(let i=0;i<M.V.length;i++)r=Math.max(r,Math.abs(M.V[i]-hop.tam[i%3]));
    const g=t.map((v,j)=>-D.c[j]-v),l=Math.hypot(g[0],g[1]),a=l>hop.canh*.4&&l<200?[g[0]/l,g[1]/l]:[-.7,-.7];e=[t[0]+a[0]*r*2.1,t[1]+a[1]*r*2.1,t[2]+r*1.15]} // nhin tu phia may quet, phia co du lieu
  else if(k=='may'){e=D.c.map(v=>-v);const g=[t[0]-e[0],t[1]-e[1]],l=Math.hypot(...g)||1;t=[e[0]+g[0]/l*.3,e[1]+g[1]/l*.3,e[2]]} // tam xoay sat mat nen keo chuot la nhin quanh nhu dung tai may
  else if(HUONG[k])e=[t[0]+2.1*r*HUONG[k][0],t[1]+2.1*r*HUONG[k][1],t[2]+.45*r];
  else e=k=='tren'?[t[0],t[1]-.01*r,t[2]+2.6*r]:[t[0]-1.1*r,t[1]-1.35*r,t[2]+1.05*r];
  cam.near=r/2000;cam.far=r*60;oc.minDistance=r/1000;oc.maxDistance=r*20;cam.position.set(...e);oc.target.set(...t);oc.update();ve()};

// ---- cham vao canh: trong 9 pixel, lay diem gan mat nhat
const cham=(x,y)=>{
  const n=chia(),w=man.clientWidth/n,i=Math.min(n-1,Math.floor(x/w)),h=man.clientHeight,P=(i||che=='thua'&&R?R:D).ht.P,m=cam.matrixWorldInverse.clone().premultiply(cam.projectionMatrix).elements,qx=(x-i*w)/w*2-1,qy=1-y/h*2,ex=18/w,ey=18/h;let z=1/0,k=-1;
  for(let a=0;a<P.length;a+=3){const X=P[a],Y=P[a+1],Z=P[a+2],s=m[3]*X+m[7]*Y+m[11]*Z+m[15];if(s<=0||s>=z)continue;const u=(m[0]*X+m[4]*Y+m[8]*Z+m[12])/s-qx;if(u>ex||u<-ex)continue;const v=(m[1]*X+m[5]*Y+m[9]*Z+m[13])/s-qy;if(v<=ey&&v>=-ey){z=s;k=a}}
  return k<0?null:[P[k],P[k+1],P[k+2]]};
const datMode=m=>{mode=m;man.classList.toggle('nham',!!m);$('x-do').setAttribute('aria-pressed',m=='do');$('x-chon').setAttribute('aria-pressed',m=='vung');$('x-tai').setAttribute('aria-pressed',m=='mesh');diemDo=[];datDo();noi({vung:'Bấm vào một điểm trên cảnh để đặt tâm vùng chọn.',do:'Bấm lần lượt hai điểm để đo.',mesh:`Bấm vào chỗ muốn dựng mesh. Vùng dựng rộng ${$('x-canh').value} m, chỉnh ở bước 3.`}[m])};
let nhan=null;cv.addEventListener('pointerdown',e=>nhan=[e.clientX,e.clientY]);
cv.addEventListener('pointerup',e=>{
  if(!nhan||!mode||!D||Math.hypot(e.clientX-nhan[0],e.clientY-nhan[1])>6)return;const b=cv.getBoundingClientRect(),p=cham(e.clientX-b.left,e.clientY-b.top);if(!p)return noi('Chưa trúng điểm nào. Phóng to rồi bấm lại.');
  if(mode=='do'){if(diemDo.length==2)diemDo=[];diemDo.push(p);datDo()}else{const dung=mode=='mesh';hop={tam:p.map((v,j)=>v+D.c[j]),canh:+$('x-canh').value};datMode('');datHop();demVung();quenMat();if(dung)$('x-dung').click()}});
addEventListener('keydown',e=>{if(e.key=='Escape'&&mode)datMode('')});

// ---- cac lan da thu, de so cac co o va cac kieu dung tren cung mot tep
let lanThua=[],lanMat=[];const quenMat=()=>{lanMat=[];$('x-lanmat').hidden=true}; // khung vang doi thi ket qua cu khong con so duoc
const ghiLan=(ds,ten,cot,bang,dau)=>{const i=ds.findIndex(x=>x[0]==ten),h=[ten,...cot];i<0?ds.push(h):ds[i]=h;veLan(ds,bang,dau)};
const veLan=(ds,bang,dau)=>{const b=$(bang);b.hidden=ds.length<2;b.innerHTML=`<caption>Các lần đã thử</caption><thead><tr>${dau.map(t=>`<th>${t}</th>`).join('')}</tr></thead><tbody>${ds.map(h=>`<tr>${h.map((v,i)=>i?`<td>${v}</td>`:`<th>${v}</th>`).join('')}</tr>`).join('')}</tbody>`};

// ---- buoc 1: mo du lieu
const mo=(t,ten,hienTen=ten)=>lam(async()=>{
  bao('Đang mở '+hienTen);const VE=(navigator.deviceMemory||8)<=4||matchMedia('(pointer:coarse)').matches?3e6:12e6,k=await goi('mo',{...t,hien:VE}),mau=t.mau;boMat();boThua();lanThua=[];lanMat=[];$('x-lanthua').hidden=$('x-lanmat').hidden=true;if(D)bo(D.ve);diemDo=[];datDo();D=k;tenTep=ten;
  const that=diemThat(2e4),z=that.map(p=>p[2]).sort((a,b)=>a-b);D.z=z.length?[z[Math.floor(z.length*.02)],z[Math.floor(z.length*.98)]]:[0,1];
  if(D.cuong){const s=Array.from(D.ht.I.subarray(0,2e5)).filter(x=>x).sort((a,b)=>a-b);D.im=s[Math.floor(s.length*.97)]||1}$('x-mau').querySelector('[value=cuong]').disabled=!D.cuong;
  $('x-mau').options[0].disabled=!D.mau;$('x-mau').value=D.mau?'mau':'cao';damDiem(D);
  const c=D.hop[1].map((v,j)=>v-D.hop[0][j]),d=Math.max(...c);$('x-ten').textContent=hienTen;
  $('x-kqtep').innerHTML=kq([['Số điểm',vn(D.n)],['Bounding box',c.map(v=>vn(v,v<10?1:0)).join(' × ')+' m'],...D.rong?[[t.giuRong?'No-return (đang giữ)':'No-return đã lọc',`${vn(D.rong)} (${vn(100*D.rong/D.tong,1)}%)`]]:[]]);
  $('x-ghitep').textContent=(t.giuRong&&D.rong?'Các điểm no-return trùng nhau tại (0, 0, 0) nên C2C của chúng bằng 0 và kéo C2C trung bình xuống. Muốn số đúng thì mở bản đã lọc. ':'')+(D.n>VE?`Màn hình vẽ ${vn(D.ht.P.length/3)} điểm, phép tính vẫn dùng đủ điểm. `:'')+(veCPU?'Trình duyệt đang vẽ bằng CPU nên khi xoay sẽ tạm bớt điểm. Muốn nhanh hơn, bật "tăng tốc đồ họa" trong cài đặt trình duyệt.':'');
  const o=d>60?5:d>10?2:d>2?1:.2;$('x-o').value=mau?{day_du:5,voxel_1:5,voxel_2:5,mau_cua:10,voxel_10:20}[mau]||10:o;$('x-om').value=mau?mau=='voxel_10'?10:5:o;hop=mau?{tam:[-4.45,-1.185,.456],canh:5}:chonDay(d>40?5:Math.max(1,Math.round(d/4)));
  $('x-canh').value=hop.canh;canhO();$('x-canhso').textContent=$('x-canh').value+' m';datHop();than.classList.remove('dau');scrollTo(0,0);noi('');nhanTinh();nhin(mau=='mau_cua'?'vung':'');demVung();tcgal.postMessage({}); // nap san CGAL
  $('x-meo').textContent=matchMedia('(pointer:coarse)').matches?'Một ngón để xoay, hai ngón để phóng to và dời cảnh':'Kéo chuột để xoay, lăn để phóng to, giữ chuột phải để dời cảnh';if(!mo.roi){mo.roi=true;$('x-meo').hidden=false;setTimeout(()=>$('x-meo').hidden=true,6000)}
});
// khoi co nhieu diem nhat, tim tren phan diem dau (da xao tron nen la mau deu)
const chonDay=L=>{const m=new Map;let b=0,k='0,0,0';for(const p of diemThat(3e5)){const q=p.map(v=>Math.floor(v/L)).join(),s=(m.get(q)||0)+1;m.set(q,s);if(s>b){b=s;k=q}}return{tam:k.split(',').map((v,j)=>(+v+.5)*L+D.c[j]),canh:L}};
const demVung=async()=>{const h=hop,k=await goi('dem',h).catch(()=>null);if(k&&h==hop)$('x-demvung').textContent=`Vùng chọn (khung vàng): ${vn(k.n)} điểm.`};

// ---- buoc 2: lam thua, hien ngay; sai so do sau trong nen
const canhO=()=>{const o=+$('x-o').value/100,co=+(/(?:voxel|tam|ngau)_(\d+)/.exec(tenTep)?.[1]||0);$('x-can').textContent=[`Mỗi voxel giữ điểm đo đầu tiên.`,`Mỗi voxel lấy trọng tâm các điểm. Điểm mới là điểm tính ra, không phải điểm đo.`,`Giữ cùng số điểm với voxel, chọn ngẫu nhiên. Không có cận sai số.`][['voxel','tam','ngau'].indexOf($('x-cach').value)]+(o>0&&$('x-cach').value!='ngau'?` C2C ≤ a√3 = ${mm(o*Math.sqrt(3))}.`:'')+(co&&o*100<=co?` Lưu ý: dữ liệu đang mở đã ở voxel ${co} cm, chọn cỡ bằng hoặc nhỏ hơn thì gần như không bớt điểm và không thêm chi tiết.`:'')};
$('x-chay').onclick=()=>lam(async()=>{
  const o=+$('x-o').value/100,cach=$('x-cach').value;if(!(o>0))throw Error('Voxel size phải lớn hơn 0.');const k=await goi('thua',{o,cach});boThua();R=k;R.o=o;R.cach=cach;damDiem(R);che='doi';$('x-hdiem').checked=true;$('x-hmat').checked=false;hienMat();noi('');$('x-tailas').hidden=nhung;nhanTinh();ve();
  if(innerWidth<=900)$('x-kqthua').scrollIntoView({block:'nearest'});
  const l=luot,bang=s=>$('x-kqthua').innerHTML=kq([['Số điểm còn lại',`${vn(R.n)} (${vn(100*R.n/D.n,1)}%)`],...s]);bang([['C2C','đang tính']]);
  goi('c2c',{},p=>l==luot&&bang([['C2C',`đang tính ${vn(100*p)}%`]])).then(e=>{if(l!=luot)return;R.d=e.d;R.tren=Math.max(e.p95*1.25,1e-9);bang([['C2C trung bình',mm(e.tb)],['C2C P95',mm(e.p95)],['C2C max',mm(e.max)]]);ghiLan(lanThua,`${{voxel:'Voxel',tam:'Centroid',ngau:'Random'}[R.cach]} ${vn(R.o*100,+(R.o*100).toFixed(1)%1?1:0)}`,[vn(R.n),vn(e.tb*1e3,1),vn(e.p95*1e3,1),vn(e.max*1e3,1)],'x-lanthua',['Cách, cm','Số điểm','TB','P95','Max (mm)']);nut()}).catch(e=>l==luot&&bang([['C2C','không tính được']]))});

// ---- buoc 3: CGAL trong tho rieng de dung duoc giua chung
let tcgal=new Worker('tho_cgal.js');
$('x-dung').onclick=()=>lam(async()=>{
  const pp=+$('x-pp').value,o=+$('x-om').value/100;if(!(o>0))throw Error('Grid size phải lớn hơn 0.');bao('Đang lấy điểm trong vùng chọn');const v=await goi('vung',{...hop,o}),n=v.P.length/3;if(n<20)throw Error('Vùng chọn gần như không có điểm nào. Chọn vùng khác hoặc tăng cạnh vùng.');
  $('x-dung').hidden=true;$('x-huy').hidden=false;const t0=performance.now(),chay=()=>bao(`CGAL đang dựng mesh từ ${vn(n)} điểm, ${vn((performance.now()-t0)/1000)} giây`),dh=setInterval(chay,500);chay();let het;
  try{const m=await new Promise((ok,hong)=>{const dung=t=>{tcgal.terminate();tcgal=new Worker('tho_cgal.js');hong(Error(t))};het=setTimeout(dung,12e4,'Quá 2 phút nên đã dừng. Thử vùng nhỏ hơn hoặc grid size lớn hơn.');$('x-huy').onclick=()=>dung('Đã dừng.');
      tcgal.onmessage=({data})=>data.loi?hong(Error(data.loi)):ok(data);tcgal.onerror=()=>dung('Trình duyệt này không chạy được phần dựng mặt.');tcgal.postMessage({P:v.P,pp,o,ng:+$('x-ng').value,k:+$('x-k').value,loai:+$('x-loai').value,c:D.c},[v.P.buffer])});
    boMat();M=m;M.nguong=2*o;datMat();$('x-cuamat').hidden=false;$('x-taiply').hidden=nhung;$('x-hdiem').checked=false;$('x-hmat').checked=true;hienMat();che=che=='doi'?'goc':che;
    $('x-kqmat').innerHTML=kq([['Số tam giác',vn(m.F.length/3)],['Diện tích',vn(m.S,1)+' m²'],['Phần xa điểm đo',(m.xa<.05?'< 0,1':vn(m.xa,1))+'%'],['Thời gian',vn(m.ms/1000,1)+' giây']]);
    const tuy=pp==1&&+$('x-ng').value?`, ${vn(+$('x-ng').value,2)} m`:'';ghiLan(lanMat,['AF','Scale space','Poisson','Poisson (máy quét)'][pp]+tuy,[vn(m.S,1)+' m²',(m.xa<.05?'< 0,1':vn(m.xa,1))+'%'],'x-lanmat',['Phương pháp','Diện tích','Phần xa']);
    $('x-matghi').textContent=`Phần xa (tô đỏ): diện tích mesh cách điểm đo hơn ${vn(200*o,o<.05?1:0)} cm.`;noi('');nhanTinh();nhin('vung')}
  finally{clearInterval(dh);clearTimeout(het);$('x-dung').hidden=false;$('x-huy').hidden=true}});

// ---- tai ve. Khung xem cua claude.ai khong cho trang tai tep nen an nut
const nhung=!!window.claude;$('x-tainhung').hidden=!nhung;
const tenGon=()=>tenTep.replace(/\.\w+$/,'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^\w.-]+/g,'_'),luu=(b,duoi)=>luuTep(new Blob([b]),tenGon()+duoi);
$('x-anh').hidden=nhung;$('x-anh').onclick=()=>anh(tenGon()+'.png');
$('x-tailas').onclick=()=>lam(async()=>{bao('Đang ghi tệp LAS');luu((await goi('las')).b,`_${R.cach}_${String(+(R.o*100).toFixed(2)).replace('.','p')}cm.las`);noi('Đã tạo tệp LAS.')});
$('x-taiply').onclick=()=>luu(xuatPLY(M.V,M.F),'_mesh.ply');

// ---- noi day
const nut=()=>{for(const i of['x-chay','x-dung','x-tai','x-chon','x-tailas','x-doi'])$(i).disabled=!!ban;for(const b of document.querySelectorAll('[data-mau],[data-may]'))b.disabled=!!ban;$('x-mau').querySelector('[value=sai]').disabled=!R?.d;$('x-che').hidden=!R;for(const b of $('x-che').children)b.setAttribute('aria-pressed',b.dataset.k==che);$('x-vach').hidden=chia()==1};
const giuRong=()=>!$('x-rong').checked,moTep=f=>f&&mo({tep:f,giuRong:giuRong()},f.name);$('x-tep').onchange=e=>{moTep(e.target.files[0]);e.target.value=''};
for(const b of document.querySelectorAll('[data-mau]'))b.onclick=()=>mo({mau:b.dataset.mau},b.dataset.mau+'.las',b.dataset.ten);
// Chay tren may bang server.js thi hien san cac tep quet trong thu muc du lieu
const TEN={'las-GC-0-ST1-SCN0001.las':['Bản gốc, chưa lọc',1],'SCN0001_no_origin.las':['Đã lọc no-return',2],'SCN0001_voxel_2cm.las':['Voxel 2 cm',3],'SCN0001_voxel_3cm.las':['Voxel 3 cm',4],'SCN0001_voxel_5cm.las':['Voxel 5 cm',5]};
if(/^(127\.0\.0\.1|localhost)$/.test(location.hostname))fetch('api/tep').then(r=>r.ok?r.json():[]).then(ds=>{if(!ds.length)return;$('x-may').hidden=false;
  ds.sort((a,b)=>(TEN[a.ten]?.[1]||9)-(TEN[b.ten]?.[1]||9)||a.ten.localeCompare(b.ten));
  $('x-may').querySelector('.nut').append(...ds.map(({ten,co})=>{const b=Object.assign(document.createElement('button'),{type:'button',title:ten,onclick:()=>mo({may:ten,giuRong:TEN[ten]?.[1]==1||giuRong()},ten,TEN[ten]?.[0])});b.dataset.may=ten;b.append((TEN[ten]?.[0]||ten)+' ',Object.assign(document.createElement('small'),{textContent:vn(co/1e6)+' MB'}));return b}))}).catch(()=>{});
for(const b of document.querySelectorAll('[data-gt]'))b.onclick=()=>$('gt').showModal();$('gt').onclick=e=>{if(e.target==$('gt'))$('gt').close()};
$('x-doi').onclick=()=>{than.classList.add('dau');$('x-quaylai').hidden=false;scrollTo(0,0)};$('x-quaylai').onclick=()=>{than.classList.remove('dau');ve()};
for(const[t,f]of[['dragover',1],['dragleave',0],['drop',0]])addEventListener(t,e=>{e.preventDefault();than.classList.toggle('keo',!!f);if(t=='drop')moTep(e.dataTransfer.files[0])});
$('x-che').onclick=e=>{const b=e.target.closest('button');if(!b)return;che=b.dataset.k;$('x-hdiem').checked=true;nut();nhanTinh();ve()};
$('x-goc').onchange=e=>{nhin(e.target.value);e.target.value=''};
$('x-mau').onchange=()=>{$('x-hdiem').checked=true;if($('x-mau').value=='sai'&&che=='thua')che='goc';nut();doiMau()};$('x-hdiem').onchange=$('x-co').oninput=ve;$('x-hmat').onchange=$('x-luoi').onchange=hienMat;
$('x-do').onclick=()=>datMode(mode=='do'?'':'do');$('x-chon').onclick=()=>datMode(mode=='vung'?'':'vung');$('x-tai').onclick=()=>datMode(mode=='mesh'?'':'mesh');
$('x-o').oninput=$('x-cach').onchange=canhO;$('x-canh').oninput=()=>{$('x-canhso').textContent=$('x-canh').value+' m';hop={...hop,canh:+$('x-canh').value};datHop()};$('x-canh').onchange=()=>{demVung();quenMat()};
const kieu=()=>{const p=+$('x-pp').value;$('x-lng').hidden=p!=1;$('x-lk').hidden=p<2;$('x-ppghi').textContent=['Nối trực tiếp các điểm đo thành tam giác, giữ chỗ hở.','Làm trơn (jet smoothing) rồi nối bằng Advancing front, trả đỉnh về vị trí đo. Có giới hạn cạnh tam giác.','Giải phương trình Poisson, ra mesh kín. Pháp tuyến định hướng bằng cây khung nhỏ nhất (MST).','Như trên, nhưng pháp tuyến quay về phía máy quét ở gốc tọa độ.'][p]};$('x-pp').onchange=kieu;kieu();nut();
window.xem=()=>({D,R,M,che,ban,hop,diemDo,suc:Math.round(suc()),veCPU}); // cho bai kiem tra tu dong
}
