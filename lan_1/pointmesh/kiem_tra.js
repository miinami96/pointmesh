// node kiem_tra.js <SCN0001_no_origin.las> : doi chieu loi JS voi so trong bao cao (tinh bang Python)
const L=require('./docs/loi.js'),fs=require('fs'),assert=require('assert');
(async()=>{const mo=async f=>Object.assign(await fs.openAsBlob(f),{name:f}),f=process.argv[2];
 // cay KD so voi vet can
 {const r=Math.random,P=Float32Array.from({length:3000},r),Q=P.slice(),c=new L.CayKD(P);for(let i=0;i<500;i++){const q=[r(),r(),r()];let d=9;for(let j=0;j<1000;j++)d=Math.min(d,Math.hypot(Q[3*j]-q[0],Q[3*j+1]-q[1],Q[3*j+2]-q[2]));assert(Math.abs(d-c.gan(...q))<1e-6)}}
 let t=Date.now();const D=await L.docLAS(await mo(f));console.log('doc',D.n,(Date.now()-t)/1000,'s');assert.equal(D.n,11236561);
 for(const [o,n,tb,p95,max] of [[.05,1264772,17.398,31.828,69.296],[.02,3269529,5.786,12.728,28.018]]){t=Date.now();const R=L.lamThua(D,o),t1=Date.now(),e=L.tomTat(L.c2c(D,R));console.log('voxel',o,R.n,[e.tb,e.p95,e.max].map(x=>(x*1000).toFixed(3)).join(' / '),'mm | lam thua',(t1-t)/1000,'s, C2C mot luong',(Date.now()-t1)/1000,'s');
  assert.equal(R.n,n);assert(Math.abs(e.tb*1e3-tb)<.01&&Math.abs(e.p95*1e3-p95)<.02&&Math.abs(e.max*1e3-max)<.02);
  if(o==.05){const b=L.xuatLAS(R),f2=require('path').join(require('os').tmpdir(),'pointmesh_kiem_tra.las');assert.equal(b.byteLength,227+26*n);fs.writeFileSync(f2,Buffer.from(b));const T=await L.docLAS(await mo(f2));assert.deepEqual(T.X,R.X);assert.deepEqual(T.C,R.C);fs.unlinkSync(f2)}}
 // trong tam o khop bao cao (toa do luu tron 1 mm nen cho lech nhieu nhat xe dich duoi 0,9 mm); boc ngau nhien dung so diem
 {const T=L.tomTat(L.c2c(D,L.lamThua(D,.05,'tam')));assert(Math.abs(T.tb*1e3-16.634)<.02&&Math.abs(T.max*1e3-50.308)<.9);assert.equal(L.lamThua(D,.05,'ngau').n,1264772)}
 console.log('DAT')})().catch(e=>{console.error(e);process.exit(1)});
