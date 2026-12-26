// Phan ve 3D dung chung cho trang chinh va trang so sanh
THREE.ColorManagement.enabled=false;
const luuTep=(b,ten)=>{const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(b),download:ten});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3e4)};
const themHinh=(S,o)=>{o.frustumCulled=false;S.add(o);return o},boHinh=(S,o)=>{if(o){S.remove(o);o.geometry.dispose();o.material.dispose()}};
const hinh=(P,C)=>{const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(P,3));if(C)g.setAttribute('color',new THREE.BufferAttribute(C,3,true));return g};
const diemVe=(S,P,C)=>themHinh(S,new THREE.Points(hinh(P,C),new THREE.PointsMaterial({sizeAttenuation:false,vertexColors:true})));
// ---- bang mau 256 muc. SANG lam sang mau may quet cho de nhin
const bangMau=A=>{const B=new Uint8Array(768);for(let i=0;i<256;i++){const t=i/255.01*(A.length-1),k=t|0;for(let j=0;j<3;j++)B[3*i+j]=A[k][j]+(t-k)*(A[k+1][j]-A[k][j])}return B};
const SANG=Uint8Array.from({length:256},(_,i)=>Math.min(255,Math.round(((i/255)**.6)*1.15*255))),CAO=bangMau([[40,60,160],[30,150,200],[90,200,120],[240,210,70],[225,70,50]]),SAI=bangMau([[45,90,190],[70,190,220],[245,225,90],[230,50,40]]),XAM=bangMau([[0,0,0],[255,255,255]]);
const toTheo=(X,f,B)=>{for(let i=0;i<X.length/3;i++){const k=3*Math.max(0,Math.min(255,f(i)*255|0));X[3*i]=B[k];X[3*i+1]=B[k+1];X[3*i+2]=B[k+2]}};
// man: khung chua canvas. chia(): so o nhin. dam(): moi dam may {ve}. chon(i): dam may hien o o nhin i. co: thanh truot co diem
function taoKhung3D({man,chia,dam,chon,hien=()=>true,co,sau=()=>{}}){
  const cv=man.querySelector('canvas'),veCPU=(()=>{const g=document.createElement('canvas').getContext('webgl2',{failIfMajorPerformanceCaveat:true}),e=g?.getExtension('WEBGL_debug_renderer_info');return!g||/swiftshader|basic render|llvmpipe|software/i.test(e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'')})();
  let W;try{W=new THREE.WebGLRenderer({canvas:cv,antialias:!veCPU,powerPreference:'high-performance'})}catch{document.body.prepend(Object.assign(document.createElement('p'),{className:'khong3d',textContent:'Trình duyệt này không bật được đồ họa 3D (WebGL2). Thử Chrome, Edge hoặc Firefox bản mới.'}));throw Error('WebGL2')}
  const dp=Math.min(devicePixelRatio,veCPU?1:1.5);W.outputColorSpace=THREE.LinearSRGBColorSpace;W.setPixelRatio(dp);W.setScissorTest(true);W.setClearColor(0x0b0e13);
  const cam=new THREE.PerspectiveCamera(50,1,.05,5000);cam.up.set(0,0,1);const oc=new THREE.OrbitControls(cam,cv),S=new THREE.Scene;
  // Dang xoay thi chi ve bao nhieu diem ma may kip ve (khoang 30 hinh/giay), dung tay moi ve du. Diem da xao tron san nen ve phan dau van deu.
  let hen=0,xoay=false,giu=false,cuoi=0,truoc=0,suc=3e5;
  const ve=()=>{hen||=requestAnimationFrame(khung)};
  const khung=t=>{
    hen=0;const w=man.clientWidth,h=man.clientHeight,n=chia();if(!w||!dam().some(Boolean))return;
    if(xoay){if(truoc){const dt=t-truoc;if(dt>40)suc=Math.max(3e4,suc*Math.max(.4,30/dt));else if(dt<22)suc=Math.min(8e6,suc*1.2)}truoc=t}
    if(cv.width!=Math.floor(w*dp)||cv.height!=Math.floor(h*dp))W.setSize(w,h,false);
    // hai o nhin phai ve cung mot ty le diem, neu khong thi luc xoay ben nhieu diem trong se thua di
    const lon=Math.max(...Array.from({length:n},(_,i)=>chon(i)?.ve.geometry.attributes.position.count||0)),tyLe=xoay?Math.min(1,suc/n/lon):1;
    for(let i=0;i<n;i++){
      const A=chon(i);for(const B of dam())if(B){B.ve.visible=B==A&&hien();B.ve.geometry.setDrawRange(0,Math.ceil(B.ve.geometry.attributes.position.count*tyLe));B.ve.material.size=co.value*dp*Math.min(2,Math.sqrt(1/tyLe))}
      W.setViewport(i*w/n,0,w/n,h);W.setScissor(i*w/n,0,w/n,h);cam.aspect=w/n/h;cam.updateProjectionMatrix();W.render(S,cam)}
    sau();
    if(xoay){if(performance.now()-cuoi<180)ve();else{truoc=0;if(!giu){xoay=false;ve()}}}
  };
  oc.addEventListener('change',()=>{cuoi=performance.now();xoay=true;ve()});oc.addEventListener('start',()=>{giu=true});oc.addEventListener('end',()=>{giu=false;ve()});new ResizeObserver(ve).observe(man);
  // luu dung hinh dang thay; phai ve lai ngay truoc khi chup vi trinh duyet xoa khung hinh sau moi lan ve
  const anh=ten=>{xoay=false;cancelAnimationFrame(hen);khung(0);cv.toBlob(b=>luuTep(b,ten))};
  return{S,cam,oc,cv,ve,veCPU,anh,suc:()=>suc};
}
