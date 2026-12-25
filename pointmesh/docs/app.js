// Giao dien PointMesh: mo tep, lam thua, do sai so, dung mat bang CGAL, do khoang cach, tai ve
{
const $=i=>document.getElementById(i),man=$('x-man'),than=document.body;
const vn=(x,n=0)=>x.toLocaleString('vi-VN',{minimumFractionDigits:n,maximumFractionDigits:n}),kq=a=>a.map(([t,v])=>`<div>${t}<b>${v}</b></div>`).join('');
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
THREE.ColorManagement.enabled=false;
const cv=man.querySelector('canvas'),veCPU=!document.createElement('canvas').getContext('webgl2',{failIfMajorPerformanceCaveat:true});
let W;try{W=new THREE.WebGLRenderer({canvas:cv,antialias:!veCPU,powerPreference:'high-performance'})}catch{noi('Trình duyệt này không bật được đồ họa 3D (WebGL2). Thử Chrome, Edge hoặc Firefox bản mới.',1);throw Error('WebGL2')}
const dp=Math.min(devicePixelRatio,veCPU?1:1.5);W.outputColorSpace=THREE.LinearSRGBColorSpace;W.setPixelRatio(dp);W.setScissorTest(true);W.setClearColor(0x0b0e13);
const cam=new THREE.PerspectiveCamera(50,1,.05,5000);cam.up.set(0,0,1);const oc=new THREE.OrbitControls(cam,cv),S=new THREE.Scene;
const chia=()=>che=='doi'&&R?2:1;
// Dang xoay thi chi ve bao nhieu diem ma may kip ve (khoang 30 hinh/giay), dung tay moi ve du. Diem da xao tron san nen ve phan dau van deu.
let hen=0,xoay=false,giu=false,cuoi=0,truoc=0,suc=3e5;
const ve=()=>{hen||=requestAnimationFrame(khung)};
const khung=t=>{
  hen=0;const w=man.clientWidth,h=man.clientHeight,n=chia();if(!w||!D)return;
  if(xoay){if(truoc){const dt=t-truoc;if(dt>40)suc=Math.max(3e4,suc*Math.max(.4,30/dt));else if(dt<22)suc=Math.min(4e6,suc*1.2)}truoc=t}
  if(cv.width!=Math.floor(w*dp)||cv.height!=Math.floor(h*dp))W.setSize(w,h,false);
  for(let i=0;i<n;i++){
    const A=i||che=='thua'&&R?R:D;for(const B of[D,R])if(B){const s=B.ve.geometry.attributes.position.count,m=xoay?Math.min(s,Math.floor(suc/n)):s;B.ve.visible=B==A&&$('x-hdiem').checked;B.ve.geometry.setDrawRange(0,m);B.ve.material.size=$('x-co').value*dp*Math.min(2,Math.sqrt(s/m))}
    W.setViewport(i*w/n,0,w/n,h);W.setScissor(i*w/n,0,w/n,h);cam.aspect=w/n/h;cam.updateProjectionMatrix();W.render(S,cam)}
  if(diemDo.length)datNhan();
  if(xoay){if(performance.now()-cuoi<180)ve();else{truoc=0;if(!giu){xoay=false;ve()}}}
};
oc.addEventListener('change',()=>{cuoi=performance.now();xoay=true;ve()});oc.addEventListener('start',()=>{giu=true;$('x-meo').hidden=true});oc.addEventListener('end',()=>{giu=false;ve()});new ResizeObserver(ve).observe(man);

// ---- mau
const bang=A=>{const B=new Uint8Array(768);for(let i=0;i<256;i++){const t=i/255.01*(A.length-1),k=t|0;for(let j=0;j<3;j++)B[3*i+j]=A[k][j]+(t-k)*(A[k+1][j]-A[k][j])}return B};
const SANG=Uint8Array.from({length:256},(_,i)=>Math.min(255,Math.round(((i/255)**.6)*1.15*255))),CAO=bang([[40,60,160],[30,150,200],[90,200,120],[240,210,70],[225,70,50]]),SAI=bang([[45,90,190],[70,190,220],[245,225,90],[230,50,40]]);
const toMau=A=>{
  const{P,C}=A.ht,a=A.ve.geometry.attributes.color,X=a.array,n=P.length/3,kieu=$('x-mau').value,theo=(f,B)=>{for(let i=0;i<n;i++){const k=3*Math.max(0,Math.min(255,f(i)*255|0));X[3*i]=B[k];X[3*i+1]=B[k+1];X[3*i+2]=B[k+2]}};
  if(kieu=='sai'&&A==D&&R?.d)theo(i=>R.d[i]/R.tren,SAI);else if(kieu=='cao')theo(i=>(P[3*i+2]-D.z[0])/(D.z[1]-D.z[0]||1),CAO);else for(let i=0;i<3*n;i++)X[i]=SANG[C[i]];
  a.needsUpdate=true};
const doiMau=()=>{for(const A of[D,R])if(A)toMau(A);nhanTinh();ve()};
const bo=o=>{if(o){S.remove(o);o.geometry.dispose();o.material.dispose()}},them=o=>{o.frustumCulled=false;S.add(o);return o};
const hinh=(P,C)=>{const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(P,3));if(C)g.setAttribute('color',new THREE.BufferAttribute(C,3,true));return g};
const damDiem=A=>{A.ve=them(new THREE.Points(hinh(A.ht.P,new Uint8Array(A.ht.P.length)),new THREE.PointsMaterial({sizeAttenuation:false,vertexColors:true})));toMau(A)};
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
  if(chia()==2)a.push(e(`Gốc: ${vn(D.n)} điểm`,'10px'),e(`Đã làm thưa: ${vn(R.n)} điểm`,'calc(50% + 12px)'));else if($('x-mau').value=='sai'&&R?.d)a.push(e(`Xanh: lệch ít. Đỏ: lệch từ ${dai(R.tren)}`,'10px'));$('x-nhan').replaceChildren(...a,nhanDo)};
const datNhan=()=>{const[a,b]=diemDo,q=a&&chieu(b?a.map((v,j)=>(v+b[j])/2):a);nhanDo.hidden=!q;if(!q)return;nhanDo.style.left=q[0]+'px';nhanDo.style.top=q[1]+'px';
  if(b){const d=a.map((v,j)=>b[j]-v);nhanDo.innerHTML=`${dai(Math.hypot(...d))}<small>ngang ${dai(Math.hypot(d[0],d[1]))}, cao ${dai(Math.abs(d[2]))}</small>`}else nhanDo.textContent='Điểm 1'};

// ---- goc nhin: quanh trung vi cua diem, bo phan xa nhat
const nhin=k=>{
  if(!D)return;const P=D.ht.P,b=[];for(let i=0;i<Math.min(P.length,6e4);i+=3)b.push([P[i],P[i+1],P[i+2]]);
  let t=[0,1,2].map(j=>b.map(p=>p[j]).sort((x,y)=>x-y)[b.length>>1]),r=b.map(p=>Math.hypot(...p.map((v,j)=>v-t[j]))).sort((x,y)=>x-y)[Math.floor(b.length*.82)]||1,e;
  if(k=='vung'&&hop){t=hop.tam.map((v,j)=>v-D.c[j]);r=hop.canh*.75;if(M)for(let i=0;i<M.V.length;i++)r=Math.max(r,Math.abs(M.V[i]-hop.tam[i%3]));
    const g=t.map((v,j)=>-D.c[j]-v),l=Math.hypot(g[0],g[1]),a=l>hop.canh*.4&&l<200?[g[0]/l,g[1]/l]:[-.7,-.7];e=[t[0]+a[0]*r*2.1,t[1]+a[1]*r*2.1,t[2]+r*1.15]} // nhin tu phia may quet, phia co du lieu
  else e=k=='tren'?[t[0],t[1]-.01*r,t[2]+2.6*r]:[t[0]-1.1*r,t[1]-1.35*r,t[2]+1.05*r];
  cam.near=r/2000;cam.far=r*60;oc.minDistance=r/1000;oc.maxDistance=r*20;cam.position.set(...e);oc.target.set(...t);oc.update();ve()};

// ---- cham vao canh: trong 9 pixel, lay diem gan mat nhat
const cham=(x,y)=>{
  const n=chia(),w=man.clientWidth/n,i=Math.min(n-1,Math.floor(x/w)),h=man.clientHeight,P=(i||che=='thua'&&R?R:D).ht.P,m=cam.matrixWorldInverse.clone().premultiply(cam.projectionMatrix).elements,qx=(x-i*w)/w*2-1,qy=1-y/h*2,ex=18/w,ey=18/h;let z=1/0,k=-1;
  for(let a=0;a<P.length;a+=3){const X=P[a],Y=P[a+1],Z=P[a+2],s=m[3]*X+m[7]*Y+m[11]*Z+m[15];if(s<=0||s>=z)continue;const u=(m[0]*X+m[4]*Y+m[8]*Z+m[12])/s-qx;if(u>ex||u<-ex)continue;const v=(m[1]*X+m[5]*Y+m[9]*Z+m[13])/s-qy;if(v<=ey&&v>=-ey){z=s;k=a}}
  return k<0?null:[P[k],P[k+1],P[k+2]]};
const datMode=m=>{mode=m;man.classList.toggle('nham',!!m);$('x-do').setAttribute('aria-pressed',m=='do');$('x-chon').setAttribute('aria-pressed',m=='vung');diemDo=[];datDo();noi({vung:'Bấm vào một điểm trên cảnh để đặt khung vàng.',do:'Bấm lần lượt hai điểm để đo.'}[m])};
let nhan=null;cv.addEventListener('pointerdown',e=>nhan=[e.clientX,e.clientY]);
cv.addEventListener('pointerup',e=>{
  if(!nhan||!mode||!D||Math.hypot(e.clientX-nhan[0],e.clientY-nhan[1])>6)return;const b=cv.getBoundingClientRect(),p=cham(e.clientX-b.left,e.clientY-b.top);if(!p)return noi('Chưa trúng điểm nào. Phóng to rồi bấm lại.');
  if(mode=='do'){if(diemDo.length==2)diemDo=[];diemDo.push(p);datDo()}else{hop={tam:p.map((v,j)=>v+D.c[j]),canh:+$('x-canh').value};datMode('');datHop();demVung()}});
addEventListener('keydown',e=>{if(e.key=='Escape'&&mode)datMode('')});

// ---- buoc 1: mo du lieu
const mo=(t,ten)=>lam(async()=>{
  bao('Đang mở '+ten);const k=await goi('mo',t),mau=t.mau;boMat();boThua();if(D)bo(D.ve);diemDo=[];datDo();D=k;tenTep=ten;
  const z=Array.from({length:Math.min(2e4,D.ht.P.length/3)},(_,i)=>D.ht.P[3*i+2]).sort((a,b)=>a-b);D.z=[z[Math.floor(z.length*.02)],z[Math.floor(z.length*.98)]];
  $('x-mau').options[0].disabled=!D.mau;$('x-mau').value=D.mau?'mau':'cao';damDiem(D);
  const c=D.hop[1].map((v,j)=>v-D.hop[0][j]),d=Math.max(...c);$('x-ten').textContent=ten;
  $('x-kqtep').innerHTML=kq([['Số điểm',vn(D.n)],['Kích thước',c.map(v=>vn(v,v<10?1:0)).join(' × ')+' m'],...D.rong?[['Đã bỏ tia không phản xạ',`${vn(D.rong)} (${vn(100*D.rong/D.tong)}%)`]]:[]]);
  $('x-ghitep').textContent=veCPU?'Trình duyệt đang vẽ bằng CPU nên khi xoay sẽ tạm bớt điểm. Muốn nhanh hơn, bật "tăng tốc đồ họa" trong cài đặt trình duyệt.':'';
  const o=d>60?5:d>10?2:d>2?1:.2;$('x-o').value=mau=='mau_san'?10:o;$('x-om').value=mau?5:o;hop=mau?{tam:[-4.45,-1.185,.456],canh:5}:chonDay(d>40?5:Math.max(1,Math.round(d/4)));
  $('x-canh').value=hop.canh;canhO();$('x-canhso').textContent=$('x-canh').value+' m';datHop();than.classList.remove('dau');scrollTo(0,0);noi('');nhanTinh();nhin(mau=='mau_cua'?'vung':'');demVung();tcgal.postMessage({}); // nap san CGAL
  $('x-meo').textContent=matchMedia('(pointer:coarse)').matches?'Một ngón để xoay, hai ngón để phóng to và dời cảnh':'Kéo chuột để xoay, lăn để phóng to, giữ chuột phải để dời cảnh';if(!mo.roi){mo.roi=true;$('x-meo').hidden=false;setTimeout(()=>$('x-meo').hidden=true,6000)}
});
// khoi co nhieu diem nhat, tim tren phan diem dau (da xao tron nen la mau deu)
const chonDay=L=>{const P=D.ht.P,m=new Map,n=Math.min(P.length,9e5);let b=0,k;for(let i=0;i<n;i+=3){const q=Math.floor(P[i]/L)+','+Math.floor(P[i+1]/L)+','+Math.floor(P[i+2]/L),s=(m.get(q)||0)+1;m.set(q,s);if(s>b){b=s;k=q}}return{tam:k.split(',').map((v,j)=>(+v+.5)*L+D.c[j]),canh:L}};
const demVung=async()=>{const h=hop,k=await goi('dem',h).catch(()=>null);if(k&&h==hop)$('x-demvung').textContent=`Mặt được dựng trong khung vàng trên cảnh, đang có ${vn(k.n)} điểm.`};

// ---- buoc 2: lam thua, hien ngay; sai so do sau trong nen
const canhO=()=>{const o=+$('x-o').value/100;$('x-can').textContent=o>0?`Sai số không vượt quá ${dai(o*Math.sqrt(3))} (đường chéo của ô).`:''};
$('x-chay').onclick=()=>lam(async()=>{
  const o=+$('x-o').value/100;if(!(o>0))throw Error('Cạnh ô phải lớn hơn 0.');const k=await goi('thua',{o});boThua();R=k;R.o=o;damDiem(R);che='doi';noi('');$('x-tailas').hidden=nhung;nhanTinh();ve();
  if(innerWidth<=900)$('x-kqthua').scrollIntoView({block:'nearest'});
  const l=luot,bang=s=>$('x-kqthua').innerHTML=kq([['Còn lại',`${vn(R.n)} (${vn(100*R.n/D.n,1)}%)`],...s]);bang([['Sai số','đang đo']]);
  goi('c2c',{},p=>l==luot&&bang([['Sai số',`đang đo ${vn(100*p)}%`]])).then(e=>{if(l!=luot)return;R.d=e.d;R.tren=Math.max(e.p95*1.25,1e-9);bang([['Sai số trung bình',dai(e.tb)],['95% số điểm lệch dưới',dai(e.p95)],['Lệch nhiều nhất',dai(e.max)]]);nut()}).catch(e=>l==luot&&bang([['Sai số','không đo được']]))});

// ---- buoc 3: CGAL trong tho rieng de dung duoc giua chung
let tcgal=new Worker('tho_cgal.js');
$('x-dung').onclick=()=>lam(async()=>{
  const pp=+$('x-pp').value,o=+$('x-om').value/100;if(!(o>0))throw Error('Khoảng cách giữa các điểm phải lớn hơn 0.');bao('Đang lấy điểm trong khung vàng');const v=await goi('vung',{...hop,o}),n=v.P.length/3;if(n<20)throw Error('Khung vàng gần như không có điểm nào. Đặt khung chỗ khác hoặc tăng cạnh khung.');
  $('x-dung').hidden=true;$('x-huy').hidden=false;const t0=performance.now(),chay=()=>bao(`Đang dựng mặt từ ${vn(n)} điểm, ${vn((performance.now()-t0)/1000)} giây`),dh=setInterval(chay,500);chay();let het;
  try{const m=await new Promise((ok,hong)=>{const dung=t=>{tcgal.terminate();tcgal=new Worker('tho_cgal.js');hong(Error(t))};het=setTimeout(dung,12e4,'Quá 2 phút nên đã dừng. Thử khung nhỏ hơn hoặc khoảng cách điểm lớn hơn.');$('x-huy').onclick=()=>dung('Đã dừng.');
      tcgal.onmessage=({data})=>data.loi?hong(Error(data.loi)):ok(data);tcgal.onerror=()=>dung('Trình duyệt này không chạy được phần dựng mặt.');tcgal.postMessage({P:v.P,pp,o,ng:+$('x-ng').value,c:D.c},[v.P.buffer])});
    boMat();M=m;M.nguong=2*o;datMat();$('x-cuamat').hidden=false;$('x-taiply').hidden=nhung;$('x-hdiem').checked=false;che=che=='doi'?'goc':che;
    $('x-kqmat').innerHTML=kq([['Số tam giác',vn(m.F.length/3)],['Diện tích',vn(m.S,1)+' m²'],['Phần tự thêm',(m.xa<.05?'< 0,1':vn(m.xa,1))+'%'],['Thời gian',vn(m.ms/1000,1)+' giây']]);
    $('x-matghi').textContent=`Phần tự thêm tô đỏ trên hình: chỗ mặt cách điểm đo hơn ${vn(200*o,o<.05?1:0)} cm.`;noi('');nhanTinh();nhin('vung')}
  finally{clearInterval(dh);clearTimeout(het);$('x-dung').hidden=false;$('x-huy').hidden=true}});

// ---- tai ve. Khung xem cua claude.ai khong cho trang tai tep nen an nut
const nhung=!!window.claude;$('x-tainhung').hidden=!nhung;
const luu=(b,duoi)=>{const ten=tenTep.replace(/\.\w+$/,'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^\w.-]+/g,'_'),a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob([b])),download:ten+duoi});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3e4)};
$('x-tailas').onclick=()=>lam(async()=>{bao('Đang ghi tệp LAS');luu((await goi('las')).b,`_voxel_${String(+(R.o*100).toFixed(2)).replace('.','p')}cm.las`);noi('Đã tạo tệp LAS.')});
$('x-taiply').onclick=()=>luu(xuatPLY(M.V,M.F),'_mesh.ply');

// ---- noi day
const nut=()=>{for(const i of['x-chay','x-dung','x-chon','x-tailas','x-doi'])$(i).disabled=!!ban;for(const b of document.querySelectorAll('[data-mau]'))b.disabled=!!ban;$('x-mau').options[2].disabled=!R?.d;$('x-che').hidden=!R;for(const b of $('x-che').children)b.setAttribute('aria-pressed',b.dataset.k==che);$('x-vach').hidden=chia()==1};
const moTep=f=>f&&mo({tep:f},f.name);$('x-tep').onchange=e=>{moTep(e.target.files[0]);e.target.value=''};
for(const b of document.querySelectorAll('[data-mau]'))b.onclick=()=>mo({mau:b.dataset.mau},b.dataset.ten);
for(const b of document.querySelectorAll('[data-gt]'))b.onclick=()=>$('gt').showModal();$('gt').onclick=e=>{if(e.target==$('gt'))$('gt').close()};
$('x-doi').onclick=()=>{than.classList.add('dau');$('x-quaylai').hidden=false;scrollTo(0,0)};$('x-quaylai').onclick=()=>{than.classList.remove('dau');ve()};
for(const[t,f]of[['dragover',1],['dragleave',0],['drop',0]])addEventListener(t,e=>{e.preventDefault();than.classList.toggle('keo',!!f);if(t=='drop')moTep(e.dataTransfer.files[0])});
$('x-che').onclick=e=>{const b=e.target.closest('button');if(!b)return;che=b.dataset.k;$('x-hdiem').checked=true;nut();nhanTinh();ve()};
$('x-goc').onclick=e=>{const b=e.target.closest('button');if(b)nhin(b.dataset.g)};
$('x-mau').onchange=()=>{if($('x-mau').value=='sai'&&che=='thua')che='goc';nut();doiMau()};$('x-hdiem').onchange=$('x-co').oninput=ve;$('x-hmat').onchange=$('x-luoi').onchange=hienMat;
$('x-do').onclick=()=>datMode(mode=='do'?'':'do');$('x-chon').onclick=()=>datMode(mode=='vung'?'':'vung');
$('x-o').oninput=canhO;$('x-canh').oninput=()=>{$('x-canhso').textContent=$('x-canh').value+' m';hop={...hop,canh:+$('x-canh').value};datHop()};$('x-canh').onchange=demVung;
const kieu=()=>{const p=+$('x-pp').value;$('x-lng').hidden=p!=1;$('x-ng').value='0.25';$('x-ppghi').textContent=['Nối thẳng các điểm đo với nhau, chỗ trống để hở.','Làm trơn nhiễu trước khi nối, bỏ tam giác quá dài. Hợp với hầu hết cảnh quét.','Tạo mặt kín, tự lấp chỗ không có dữ liệu. Hợp với vật quét đủ mọi phía.'][p]};$('x-pp').onchange=kieu;kieu();nut();
window.xem=()=>({D,R,M,che,ban,hop,diemDo,suc:Math.round(suc),veCPU}); // cho bai kiem tra tu dong
}
