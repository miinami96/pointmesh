// Trang so sanh: hai dam may lam thua san tu cung mot lan quet, dung chung mot goc nhin
{
const $=i=>document.getElementById(i),man=$('x-man'),vn=(x,n=0)=>x.toLocaleString('vi-VN',{minimumFractionDigits:n,maximumFractionDigits:n});
const mm=x=>x<1000?vn(x,1)+' mm':vn(x/1000,1)+' m',GOC=11236561;
// voxel size (cm) -> so diem va C2C [trung binh, P95, max] tinh bang mm, tren du 11.236.561 diem. Tinh bang Python (thi_nghiem/so_sanh_giam_mau.py)
const BANG={"1":{"n":5779391,"voxel":[2.23,6.481,15.033],"tam":[2.248,5.295,9.366],"ngau":[4.79,22.517,11617.509]},"2":{"n":3269529,"voxel":[5.786,12.728,28.018],"tam":[5.695,11.02,21.817],"ngau":[9.106,35.482,11617.509]},"3":{"n":2204565,"voxel":[9.702,19.209,42.071],"tam":[9.366,16.941,29.856],"ngau":[12.557,48.477,11617.509]},"5":{"n":1264772,"voxel":[17.398,31.828,69.296],"tam":[16.634,28.471,50.308],"ngau":[18.342,68.125,14817.32]},"10":{"n":502634,"voxel":[36.751,63.411,137.735],"tam":[34.406,57.015,110.442],"ngau":[31.864,117.243,18093.241]}},TEN={voxel:'Voxel grid',tam:'Trọng tâm ô',ngau:'Random'};
const MB={day_du:66,voxel_1:37,voxel_2:22,voxel_3:15,voxel_5:9,voxel_10:4,tam_5:8,tam_10:3,ngau_5:7,ngau_10:3},ten=t=>{const[k,o]=t.split('_');return k=='day'?'Bản gốc đã lọc':`${TEN[k]} ${o} cm`};
const so=t=>{const[k,o]=t.split('_');return k=='day'?{n:GOC}:{n:BANG[o].n,c:BANG[o][k]}};
// [cau hoi, trai, phai, goc nhin, loi, co tinh C2C truc tiep khong]
const HOI=[
['Voxel 5 cm hay 10 cm?','voxel_5','voxel_10','may','Voxel 10 cm ít điểm hơn 2,5 lần, đổi lại C2C trung bình tăng từ 17,4 lên 36,8 mm.'],
['Voxel hay random?','voxel_5','ngau_5','thap','Hai bên có đúng 1.264.772 điểm. Ở tháp cách máy 60 m, voxel giữ 77,5% số điểm, random chỉ giữ 11,3%. C2C trung bình gần bằng nhau (17,4 và 18,3 mm) nhưng C2C max của random lên tới 14,8 m, vì vật ở xa bị mất hẳn.'],
['Voxel hay trọng tâm ô?','voxel_5','tam_5','may','Trọng tâm ô cho C2C thấp hơn một chút (16,6 so với 17,4 mm, max 50,3 so với 69,3 mm). Đổi lại, điểm của nó là điểm tính ra, không còn là điểm máy đo được.'],
['Có cần voxel 2 cm?','voxel_2','voxel_5','may','Voxel 2 cm có C2C trung bình 5,8 mm nhưng nhiều điểm gấp 2,6 lần voxel 5 cm. Hợp khi cần chi tiết nhỏ.'],
['C2C lớn ở đâu?','voxel_5','ngau_10','tong','Khung trái tô màu theo khoảng cách tới điểm gần nhất của khung phải. Random 10 cm mất nhiều nhất ở vùng xa máy.',1]];
const A=[null,null];const{S,cam,oc,ve,suc,anh}=taoKhung3D({man,chia:()=>2,dam:()=>A,chon:i=>A[i],co:$('x-co')});
oc.minDistance=.01;oc.maxDistance=400;
const nhin=g=>{const[e,t,f]={tong:[[60,-75,55],[0,0,0],40],tren:[[0,-1,190],[0,0,0],40],truoc:[[0,-150,30],[0,0,8],40],sau:[[0,150,30],[0,0,8],40],trai:[[-150,0,30],[0,0,8],40],phai:[[150,0,30],[0,0,8],40],may:[[0,0,0],[-.24,-.18,-.012],65],thap:[[0,0,0],[46.07,22.87,30.9],30]}[g];cam.fov=f;cam.position.set(...e);oc.target.set(...t);oc.update();ve()};

// ---- tai: moi dam may mot lan, giu lai de doi qua doi lai khong phai tai nua
const tho=new Worker('tho.js'),cho=new Map,kho={};let stt=0;
tho.onmessage=({data:m})=>{const c=cho.get(m.id);if(!c)return;if('tien'in m)return c.tien(m.tien);cho.delete(m.id);m.loi?c.hong(Error(m.loi)):c.ok(m.k)};
const tai=(ten,tien)=>kho[ten]||=new Promise((ok,hong)=>{cho.set(++stt,{ok,hong,tien});tho.postMessage({id:stt,viec:'canh',ten})}).catch(e=>{delete kho[ten];throw e});
let lan=0;const dat=async(i,ten)=>{
  boC2C();const o=$('s-'+i),l=o.dataset.lan=String(++lan),p=o.querySelector('p');o.querySelector('select').value=ten;o.dataset.ten=ten;const s=so(ten),con=()=>o.dataset.lan==l;p.textContent='Đang tải';
  try{const k=await tai(ten,t=>{for(const j of[0,1])if($('s-'+j).dataset.ten==ten)$('s-'+j).querySelector('p').textContent=t===undefined?'Đang tải':`Đang tải ${vn(100*t)}%`});if(!con())return;
    const cu=A[i],C=Uint8Array.from(k.ht.C,x=>SANG[x]);A[i]={ten,rgb:C,ve:diemVe(S,k.ht.P,C.slice())};if(cu)boHinh(S,cu.ve);p.innerHTML=`<b>${vn(s.n)} điểm</b>${s.c?`C2C ${mm(s.c[0])}, max ${mm(s.c[2])}`:'chưa downsample'}`;ve()}
  catch(e){if(con())p.textContent='Không tải được. Kiểm tra mạng rồi chọn lại.'}};
// ---- C2C truc tiep giua hai khung, tinh trong trinh duyet: tu moi diem ben trai toi diem gan nhat ben phai
let lc=0;const boC2C=()=>{lc++;$('s-c2c').setAttribute('aria-pressed',false);$('s-kq').textContent='';if(A[0]&&A[0].to){A[0].to=false;const a=A[0].ve.geometry.attributes.color;a.array.set(A[0].rgb);a.needsUpdate=true;ve()}};
const doC2C=async()=>{if(!A[0]||!A[1])return;boC2C();const l=lc,[a,b]=A;$('s-c2c').setAttribute('aria-pressed',true);
  try{const e=await new Promise((ok,hong)=>{cho.set(++stt,{ok,hong,tien:t=>{if(l==lc)$('s-kq').textContent=`Đang tính C2C ${vn(100*t)}%`}});tho.postMessage({id:stt,viec:'soC2C',a:a.ten,b:b.ten})});if(l!=lc)return;
    const tren=Math.max(e.p95*1.25,1e-6),c=a.ve.geometry.attributes.color;toTheo(c.array,i=>e.d[i]/tren,SAI);c.needsUpdate=true;a.to=true;ve();
    $('s-kq').innerHTML=`<b>${ten(a.ten)} so với ${ten(b.ten)}</b>: C2C trung bình ${mm(e.tb*1e3)}, P95 ${mm(e.p95*1e3)}, max ${mm(e.max*1e3)}. Khung trái: xanh gần 0, đỏ từ ${mm(tren*1e3)}.`}
  catch(e){if(l==lc)$('s-kq').textContent='Không tính được C2C. Bấm lại để thử.'}};
$('s-c2c').onclick=()=>A[0]?.to?boC2C():doC2C();$('s-anh').onclick=()=>anh(`so_sanh_${A.map(a=>a?.ten).join('_')}.png`);
const hoi=async i=>{const[,a,b,g,loi,c]=HOI[i];$('s-loi').textContent=loi;danh(i);nhin(g);const l=lan;await Promise.all([dat(0,a),dat(1,b)]);if(c&&lan==l+2)doC2C()},danh=i=>[...$('s-hoi').children].forEach((b,j)=>b.setAttribute('aria-pressed',i==j));
$('s-hoi').append(...HOI.map(([t],i)=>Object.assign(document.createElement('button'),{type:'button',textContent:t,onclick:()=>hoi(i)})));
for(const i of[0,1]){const s=$('s-'+i).querySelector('select');s.innerHTML=Object.entries(MB).map(([k,mb])=>`<option value="${k}">${ten(k)} (${mb} MB)</option>`).join('');s.onchange=()=>{danh(-1);$('s-loi').textContent='';dat(i,s.value)}}
$('s-goc').onchange=e=>{nhin(e.target.value);e.target.value=''};$('x-co').oninput=ve;
$('s-bang').innerHTML='<thead><tr><th>Phương pháp</th><th>Số điểm</th><th>Giữ lại</th><th>LAS</th><th>C2C trung bình</th><th>P95</th><th>Max</th></tr></thead>'+Object.entries(BANG).map(([o,b])=>`<tbody>${Object.keys(TEN).map(k=>`<tr><th>${TEN[k]} ${o} cm</th><td>${vn(b.n)}</td><td>${vn(100*b.n/GOC,1)}%</td><td>${vn((227+26*b.n)/1e6,1)} MB</td><td>${mm(b[k][0])}</td><td><i style="width:${b[k][1]}px"></i>${mm(b[k][1])}</td><td>${mm(b[k][2])}</td></tr>`).join('')}</tbody>`).join('');
// C2C trung binh (mm) theo khoang cach toi may quet. Tinh bang Python tren du 11.236.561 diem
const XA={"goc":[7804846,1976025,925112,425976,104602],"voxel_5":[18.7,16.9,12.5,9.8,3.9],"ngau_5":[8.1,23.1,54.9,71.1,158.0],"voxel_10":[37.9,36.1,32.6,32.7,19.6],"ngau_10":[13.5,40.5,96.5,123.5,292.4]},VACH=['0 đến 10 m','10 đến 20 m','20 đến 40 m','40 đến 60 m','trên 60 m'];
$('s-xa').innerHTML='<thead><tr><th>Cách máy quét</th><th>Số điểm gốc</th><th>Voxel 5 cm</th><th>Random 5 cm</th><th>Voxel 10 cm</th><th>Random 10 cm</th></tr></thead><tbody>'+VACH.map((v,i)=>`<tr><th>${v}</th><td>${vn(XA.goc[i])} (${vn(100*XA.goc[i]/GOC,1)}%)</td>${['voxel_5','ngau_5','voxel_10','ngau_10'].map(k=>`<td><i style="width:${XA[k][i]/2.5}px"></i>${mm(XA[k][i])}</td>`).join('')}</tr>`).join('')+'</tbody>';
hoi(0);
window.xemSo=()=>({A:A.map(a=>a&&[a.ten,a.ve.geometry.attributes.position.count]),suc:suc(),to:!!A[0]?.to}); // cho bai kiem tra tu dong
}
