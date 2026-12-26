// Tho dung mat: chay CGAL 5.6 bien dich sang WebAssembly (ma_nguon/cgal_web.cpp.txt)
importScripts('loi.js','cgal.js');
let san;const nap=()=>san||=CGAL_WEB();
onmessage=async({data:{P,pp,o,ng,c,k=18,loai=2}})=>{
  let M;try{M=await nap()}catch{san=null;if(P)postMessage({loi:'Nơi đang mở trang này chặn phần dựng mặt. Hãy mở PointMesh bằng link riêng của nó.'});return}
  if(!P)return; // chi nap san cho lan dung dau
  try{
    // tinh quanh tam canh, nhu tep region.xyz cua do an; may quet o goc nen thanh -c. loai: % diem lac bo di, k: so lang gieng cho Poisson
    const n=P.length/3;for(let i=0;i<P.length;i++)P[i]-=c[i%3];const p=M._malloc(P.length*8);M.HEAPF64.set(P,p>>3);
    const t=performance.now(),ma=M._dung(p,n,pp,loai,o,k,ng,-c[0],-c[1],-c[2]),ms=performance.now()-t;M._free(p);
    const lay=(h,q,m,s)=>h.slice(q>>s,(q>>s)+3*m),V=lay(M.HEAPF64,M._ds_dinh(),M._so_dinh(),3),F=lay(M.HEAPU32,M._ds_mat(),M._so_mat(),2),S=lay(M.HEAPF64,M._ds_sach(),M._so_sach(),3);
    if(ma||!F.length)return postMessage({loi:ma==1?'Vùng này quá ít điểm. Chọn vùng to hơn hoặc giảm độ mịn.':'CGAL không dựng được mặt với vùng này. Thử đổi kiểu dựng hoặc chọn vùng khác.'});
    const e=doMesh(V,F,S,2*o);for(let i=0;i<V.length;i++)V[i]+=c[i%3];postMessage({V,F,ms,...e},[V.buffer,F.buffer,e.kc.buffer]);
  }catch{san=null;postMessage({loi:'CGAL không chạy xong với vùng này. Thử vùng nhỏ hơn hoặc đổi kiểu dựng.'})}
};
