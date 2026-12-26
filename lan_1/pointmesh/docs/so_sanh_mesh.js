// So sanh mesh hai khung: ket qua dung san bang CGAL tren Linux, so lieu trong so_lieu.js
{
const $=i=>document.getElementById(i),vn=(x,n=0)=>x.toLocaleString('vi-VN',{minimumFractionDigits:n,maximumFractionDigits:n}),K=[...document.querySelectorAll('#xem .khung')];
// SO.mat[vung][o][khoa] = {S,xa,e95,vong,F,V,ok,n}; SO.canh[cm] = {n,voxel,tam,ngau}; SO.cl[tep] = so byte
const O=[30,50,75,100],NG=[.15,.25,.5,1,0],PP={diem:'Chỉ point cloud',af:'Advancing front',ss:'Scale space',ps:'Poisson, hướng theo MST',pm:'Poisson, hướng về máy'},cm=o=>vn(o/10,o%10?1:0)+' cm',tenNg=(n,pp)=>n?`Max edge ${vn(n,n<1?(n==.5?1:2):0)} m`:pp=='af'?'Không lọc cạnh':'Không giới hạn cạnh';
const khoa=p=>p.pp=='af'?(p.ng?'af'+p.ng:'af'):p.pp=='ss'?'ss'+p.ng:p.pp+p.k+(p.cat?'c':'');
const m=(pp,ng=0,o=50,k=18,cat=0)=>({pp,ng,o,k,cat});
// kich ban: [ma, cau hoi, vung|goc nhin, khung trai, khung phai, loi, to mau]
const KB=[
['gioi-han','Sao phải giới hạn cạnh?','V1',m('ss',0),m('ss',.25),'Không giới hạn cạnh, 10,8% diện tích mesh nằm cách điểm đo hơn 10 cm (màu đỏ): đó là các tam giác bắc cầu qua khoảng trống. Giới hạn 0,25 m thì phần này còn dưới 0,1%.'],
['nguong','0,5 m hay 0,25 m?','V1',m('ss',.5),m('ss',.25),'0,5 m lấy theo hướng dẫn của CGAL, thử lại thấy chấp nhận được: phần xa 0,6%. Mức 0,25 m tốt nhất trong các mức đã thử: phần xa dưới 0,1%, P95 vẫn 12,2 mm. Hạ tiếp xuống 0,15 m thì mặt bắt đầu rách thêm, vòng biên tăng từ 26 lên 31. Đúng ở cả hai vùng và cả bốn cỡ ô.'],
['hai-cach','Advancing front hay Scale space?','V1',m('af',0),m('ss',.5),'Scale space làm trơn điểm trước rồi dùng lại bước nối của Advancing front, kèm giới hạn cạnh. Đổi khung trái sang "Max edge 0,5 m" thì hai bên gần như nhau: phần xa 0,5% và 0,6%.'],
['poisson','Poisson tự thêm mặt ở đâu?','V1',m('ps'),m('ps',0,50,18,1),'Poisson tìm một mặt kín, mà máy quét chỉ thấy một phía. Phần đỏ, 72,6% diện tích, là mặt tự thêm. Cắt phần đó đi thì sân, cửa và tường vẫn còn.'],
['huong','Hướng pháp tuyến quan trọng cỡ nào?','V1',m('ps',0,75),m('pm',0,75),'Cùng thuật toán, cùng dữ liệu, grid size 7,5 cm. Bên trái chọn hướng pháp tuyến bằng cách lan truyền MST, bên phải quay hết về phía máy quét. Riêng bước đó làm diện tích chênh từ 155 lên 272 m².'],
['thua','Làm thưa quá thì sao?','V1',m('af',0,30),m('af',0,100),'Cùng Advancing front, không lọc cạnh. Ô 3 cm và ô 10 cm: điểm càng thưa, thuật toán càng dễ nối nhầm sang mặt khác, phần xa tăng từ 4,8% lên 25,1%.'],
['vung-2','Vùng khác có đúng nữa không?','V2',m('af',.25),m('ss',.25),'Vùng 2 cho kết luận giống vùng 1: hai cách này gần như không còn mặt thừa. Poisson với 18 láng giềng không chạy xong lần nào ở đây, tăng lên 30 láng giềng thì chạy xong.']];
let vung='V1',P=[null,null],kb='';
// ---- ba chieu
const cv=document.querySelector('#xem canvas'),R=new THREE.WebGLRenderer({canvas:cv,antialias:true});R.outputColorSpace=THREE.LinearSRGBColorSpace;R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.setScissorTest(true);R.setClearColor(0x0b0e13);
const cam=new THREE.PerspectiveCamera(40,1,.05,900);cam.up.set(0,0,1);const oc=new THREE.OrbitControls(cam,cv),S=[new THREE.Scene,new THREE.Scene];let cho=0;
const ve=()=>{cho||=requestAnimationFrame(()=>{cho=0;const b=cv.getBoundingClientRect();if(cv.width!=Math.floor(b.width*R.getPixelRatio())||cv.height!=Math.floor(b.height*R.getPixelRatio()))R.setSize(b.width,b.height,false);K.forEach((k,i)=>{const r=k.getBoundingClientRect(),x=r.left-b.left,y=b.bottom-r.bottom;R.setViewport(x,y,r.width,r.height);R.setScissor(x,y,r.width,r.height);cam.aspect=r.width/r.height;cam.updateProjectionMatrix();R.render(S[i],cam)})})};
oc.addEventListener('change',ve);new ResizeObserver(ve).observe(cv);
let tam=[0,0,0];const nhin=()=>{let e,t,f=40;const a=225*Math.PI/180,h=.42,ps=P.filter(p=>p?.pp[0]=='p'&&!p.cat),r=ps.some(p=>p.o!=50)?19:ps.length?13:11;t=[tam[0],tam[1],tam[2]-.25];e=[t[0]+r*Math.cos(h)*Math.cos(a),t[1]+r*Math.cos(h)*Math.sin(a),t[2]+r*Math.sin(h)];cam.fov=f;cam.position.set(...e);oc.target.set(...t);oc.update();ve()};
// ---- tai va giai nen
const kho={},tai=(tep,bao)=>kho[tep]||=(async()=>{const r=await fetch(`du_lieu/${tep}.json`);if(!r.ok)throw Error(`Không tải được ${tep} (${r.status})`);const d=r.body.getReader(),ds=[];let n=0;for(;;){const x=await d.read();if(x.done)break;ds.push(x.value);n+=x.value.length;bao(n)}return JSON.parse(await new Blob(ds).text())})().catch(e=>{delete kho[tep];throw e});
const giai=async s=>new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(s),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
// toa do: 3 cot, moi cot byte thap roi byte cao cua phan chenh; mau: 3 cot phan chenh
const doDiem=async j=>{if(j.xyz)return j;const b=await giai(j.d),n=j.n,X=new Float32Array(3*n);for(let a=0;a<3;a++){let v=0;const l=2*a*n;for(let i=0;i<n;i++){v=v+b[l+i]+(b[l+n+i]<<8)&65535;X[3*i+a]=j.goc[a]+v*j.buoc}}const q=await giai(j.m),C=new Uint8Array(3*n);for(let a=0;a<3;a++){let v=0;for(let i=0;i<n;i++)C[3*i+a]=v=v+q[a*n+i]&255}delete j.d;delete j.m;j.mau=C;j.xyz=X;return j};
const doMat=async j=>{if(j.I)return j;const b=await giai(j.f),n=j.n,I=new Uint16Array(3*n);let v=0;const u=i=>b[i]+(b[n+i]<<8);for(let i=0;i<n;i++){v=v+u(i)&65535;I[3*i]=v;I[3*i+1]=v+u(2*n+i);I[3*i+2]=v+u(4*n+i)}j.K=await giai(j.k);j.I=I;delete j.f;return j};
const xoa=s=>{for(const x of[...s.children]){x.geometry.dispose();x.material.dispose();s.remove(x)}};
const hinhDiem=(X,C)=>{const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(X,3));g.setAttribute('color',new THREE.BufferAttribute(C,3,true));const o=new THREE.Points(g,new THREE.PointsMaterial({size:+$('co').value*Math.min(devicePixelRatio,1.5),sizeAttenuation:false,vertexColors:true}));o.frustumCulled=false;return o};
const L0=(v=>{const l=Math.hypot(...v);return v.map(x=>x/l)})([-.35,-.75,.6]);
const hinhMat=(D,M,p,mau)=>{const X=D.xyz,C=D.mau,I=M.I,n=I.length/3,V=new Float32Array(9*n),Q=new Uint8Array(9*n);let z=0,soT=0;for(let i=0;i<n;i++){const a=3*I[3*i],b=3*I[3*i+1],d=3*I[3*i+2],e=(s,t)=>Math.hypot(X[s]-X[t],X[s+1]-X[t+1],X[s+2]-X[t+2]),dai=Math.max(e(a,b),e(b,d),e(a,d));if(p.pp=='af'&&p.ng&&dai>p.ng)continue;if(p.cat&&M.K[i]>10)continue;soT++;
const ux=X[b]-X[a],uy=X[b+1]-X[a+1],uz=X[b+2]-X[a+2],wx=X[d]-X[a],wy=X[d+1]-X[a+1],wz=X[d+2]-X[a+2],nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx,s=.5+.5*Math.abs(nx*L0[0]+ny*L0[1]+nz*L0[2])/(Math.hypot(nx,ny,nz)||1),do_=mau=='xa'?M.K[i]>10:mau=='dai'&&dai>.25;
for(const j of[a,b,d]){V.set([X[j],X[j+1],X[j+2]],z);if(mau=='that')for(let t=0;t<3;t++)Q[z+t]=Math.min(255,C[j+t]*(.55+.6*s));else{const q=do_?[232,72,60]:[62,155,214];for(let t=0;t<3;t++)Q[z+t]=q[t]*s}z+=3}}
const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(V.slice(0,z),3));g.setAttribute('color',new THREE.BufferAttribute(Q.slice(0,z),3,true));const o=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}));o.soT=soT;return o};
// ---- ve mot khung
const lan=[0,0],mb=n=>vn(n/1e6,1),o3=a=>a.map(([t,v,x])=>`<div${x?' class="xau"':''}>${t}<b>${v}</b></div>`).join('');
const dung=async i=>{const p=P[i],k=K[i],l=++lan[i],tb=k.querySelector('.tb'),so=k.querySelector('.so'),tep=`mat_${vung}_${p.o}`;let xong=0;
setTimeout(()=>{if(!xong&&l==lan[i]&&!tb.textContent)tb.textContent='Đang tải…'},250);tb.textContent='';
try{const j=await tai(tep,n=>{if(l==lan[i])tb.textContent=`Đang tải ${mb(n)} / ${mb(SO.cl[tep])} MB`});if(l!=lan[i])return;
{const D=await doDiem(j.diem),x=SO.mat[vung][p.o],s=x[khoa(p)];let M=null;const mk=p.pp=='af'?'af':khoa(p).replace('c','');if(p.pp!='diem'&&j.luoi[mk])M=await doMat(j.luoi[mk]);const DV=M?.v?await doDiem(j.luoi[mk].v):D;if(l!=lan[i])return;xoa(S[i]);
if(M){const h=hinhMat(DV,M,p,$('mau').value);S[i].add(h);if($('luoi').checked){const w=new THREE.Mesh(h.geometry.clone(),new THREE.MeshBasicMaterial({color:0x05070a,wireframe:true,transparent:true,opacity:.45}));S[i].add(w)}k.dataset.mat=h.soT}
if(!M||$('diem').checked)S[i].add(hinhDiem(D.xyz,!M||$('mau').value=='that'?D.mau:new Uint8Array(D.mau.length).fill(255)));
if(M)so.innerHTML=o3([['Diện tích',vn(s.S,1)+' m²'],['Phần xa',(s.xa<.05?'< 0,1':vn(s.xa,1))+'%',s.xa>=3],['P95',vn(s.e95,1)+' mm'],['Boundary loops',vn(s.vong)],['Số tam giác',vn(s.F)]]);
else so.innerHTML=o3([['Điểm đo đã làm thưa',vn(D.n)]]);
if(p.pp!='diem'&&!M)tb.textContent=`Poisson không chạy xong: ${s.ok} trên ${s.n} lần, mỗi lần tối đa 60 giây. Đang hiện điểm đo.`}
xong=1;if(tb.textContent.startsWith('Đang tải'))tb.textContent='';ve()}catch(e){xong=1;if(l==lan[i])tb.textContent=`${e.message}. Kiểm tra mạng rồi chọn lại.`}};
// ---- dieu khien
const op=(ds,v)=>ds.map(([a,b])=>`<option value="${a}"${String(a)==String(v)?' selected':''}>${b}</option>`).join('');
const dieu=i=>{const p=P[i],f=K[i].querySelector('form'),ten=i?'khung phải':'khung trái',sel=(n,nhan,ds,v)=>`<select name="${n}" aria-label="${nhan}, ${ten}">${op(ds,v)}</select>`;
f.innerHTML=sel('pp','Phương pháp',Object.entries(PP),p.pp)+sel('o','Grid size',O.map(o=>[o,'Grid '+cm(o)]),p.o)+(p.pp=='af'||p.pp=='ss'?sel('ng','Max edge length',NG.map(n=>[n,tenNg(n,p.pp)]),p.ng):p.pp=='diem'?'':(p.o==50?sel('k','Số láng giềng',[12,18,24,30].map(k=>[k,k+' láng giềng']),p.k):'')+sel('cat','Phần xa',[[0,'Giữ nguyên'],[1,'Cắt phần xa']],p.cat))};
const doi=(i,moi)=>{P[i]=moi;if(moi.o!=50)moi.k=18;dieu(i);dung(i);bang()};
K.forEach((k,i)=>{const f=k.querySelector('form');f.onsubmit=e=>e.preventDefault();f.onchange=e=>{const t=e.target,v=isNaN(t.value)?t.value:+t.value;thoiKB();doi(i,{...P[i],[t.name]:v})}});
const thoiKB=()=>{kb='';for(const b of $('kb').children)b.setAttribute('aria-pressed',false);$('loi').textContent='Đang tự chọn. Bấm một câu hỏi ở trên để quay lại phần có sẵn.'};
oc.minDistance=.5;oc.maxDistance=40;
const datTam=()=>{const t=SO.tam[vung];tam=t};
const chay=(ma,cap=1)=>{const x=KB.find(k=>k[0]==ma);kb=ma;vung=x[2];$('vung').value=vung;datTam();P=[{...x[3]},{...x[4]}];$('mau').value='xa';for(const b of $('kb').children)b.setAttribute('aria-pressed',b.dataset.k==ma);$('loi').textContent=x[5];nhin();[0,1].forEach(i=>{dieu(i);dung(i)});bang();if(cap)try{history.replaceState(null,'','#'+ma)}catch{}};
$('kb').innerHTML=KB.map(k=>`<button type="button" data-k="${k[0]}" aria-pressed="false">${k[1]}</button>`).join('');$('kb').onclick=e=>{const b=e.target.closest('button');if(b)chay(b.dataset.k)};
$('vung').onchange=e=>{vung=e.target.value;datTam();thoiKB();nhin();dung(0);dung(1);bang()};for(const i of['mau','luoi','diem'])$(i).onchange=()=>{dung(0);dung(1)};
$('co').oninput=()=>{for(const s of S)for(const x of s.children)if(x.isPoints)x.material.size=+$('co').value*Math.min(devicePixelRatio,1.5);ve()};$('ve0').onclick=nhin;
// ---- bang moi to hop
const bang=()=>{let h='';const nut=j=>`<td><button type="button" data-i="0" data-j='${j}'>Trái</button><button type="button" data-i="1" data-j='${j}'>Phải</button></td>`,on=x=>P.some(p=>JSON.stringify(p)==JSON.stringify(x))?' class="on"':'';
const o=P[1].o,x=SO.mat[vung][o];$('tenbang').textContent=`Mọi kết quả đã chạy: vùng ${vung[1]}, grid size ${cm(o)}`;$('s-dau').innerHTML='<tr><th>Cấu hình</th><th>Diện tích</th><th>Phần xa</th><th>P95</th><th>Boundary loops</th><th>Tam giác</th><th>Đưa vào khung</th></tr>';
const hang=(p,t)=>{const s=x[khoa(p)];if(!s)return;h+=`<tr${on(p)}><th>${t}${s.ok&&s.ok<s.n?` (xong ${s.ok}/${s.n} lần)`:''}</th>`+(s.ok?`<td>${vn(s.S,1)} m²</td><td><span class="cot" style="width:${Math.max(1,s.xa*1.6)}px"></span>${s.xa<.05?'< 0,1':vn(s.xa,1)}%</td><td>${vn(s.e95,1)} mm</td><td>${vn(s.vong)}</td><td>${vn(s.F)}</td>`:`<td colspan="5">Không chạy xong (${s.ok}/${s.n} lần, tối đa 60 giây mỗi lần)</td>`)+nut(JSON.stringify(p))+'</tr>'};
for(const pp of['af','ss']){h+=`<tr class="moi"><th colspan="7">${PP[pp]}</th></tr>`;for(const n of NG)hang(m(pp,n,o),tenNg(n,pp))}
for(const pp of['ps','pm']){h+=`<tr class="moi"><th colspan="7">${PP[pp]}</th></tr>`;for(const k of o==50?[12,18,24,30]:[18]){hang(m(pp,0,o,k),`${k} láng giềng`);if(x[pp+k+'c'])hang(m(pp,0,o,k,1),`${k} láng giềng, cắt phần xa`)}}
$('ghi').innerHTML='<b>Phần xa</b>: diện tích mesh nằm cách điểm đo hơn 10 cm. <b>P95</b>: 95% điểm đo cách mesh không quá số này. <b>Boundary loops</b>: số mép hở. Với Advancing front, ngưỡng cạnh được áp sau khi nối; với Scale space, ngay trong lúc nối. Poisson cho kết quả hơi khác nhau mỗi lần chạy, bảng ghi một lần. Mesh ở mục này dựng sẵn bằng CGAL 5.6 trên Linux. Muốn dựng trực tiếp thì mở dữ liệu ở trang chính.'
$('than').innerHTML=h};
$('than').onclick=e=>{const b=e.target.closest('button');if(!b)return;thoiKB();doi(+b.dataset.i,JSON.parse(b.dataset.j));document.querySelector('#xem').scrollIntoView({block:'center'})};
const h=location.hash.slice(1);chay(KB.some(k=>k[0]==h)?h:'gioi-han',0);
}
