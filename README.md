# PointMesh

Biến một lần quét laser thành mô hình 3D, ngay trong trình duyệt.

**Dùng ngay: https://miinami96.github.io/pointmesh/**

Mở tệp LAS, PLY hoặc XYZ, làm thưa, đo sai số, dựng mặt 3D bằng CGAL, đo khoảng cách rồi tải kết quả về. Mọi phép tính chạy trên máy người dùng, tệp không bị gửi đi đâu.

Đồ án 1, ngành Kỹ thuật Điện tử – Viễn thông, Đại học Bách khoa Hà Nội. Thực hiện: Đỗ Hoàng Minh, Ngô Quang Vinh.

## Hai phần

- **Xử lý**: mở LAS, PLY, XYZ; lọc no-return; downsampling bằng voxel grid, trọng tâm ô hoặc random; tính C2C; dựng mesh bằng Advancing front, Scale space, Poisson (chọn vùng hoặc bấm vào chỗ muốn dựng); đo khoảng cách; xuất LAS, PLY, ảnh PNG.
- **So sánh**: hai khung chung góc nhìn cho các bản downsampling (có C2C trực tiếp giữa hai bản) và cho 104 mesh dựng sẵn (từ 131 cấu hình đã thử).

## Chạy trên máy bằng Node.js và Express

Trên Windows bấm đúp `chay.bat`. Cách khác:

    npm install
    npm start

rồi mở http://127.0.0.1:3217. Đặt biến `DU_LIEU` thành thư mục chứa tệp quét thì các tệp đó hiện sẵn ở màn hình đầu, chỉ máy đang chạy mới đọc được. `chay_cong_khai.bat` mở một link tạm để người khác xem từ máy của bạn.

## Cấu trúc

- `server.js`: máy chủ Express, phát `docs` và cho mở tệp quét trên máy
- `may_chu.js`: `server.js` gộp sẵn Express để chạy không cần cài (`npm run dong-goi`)
- `docs/index.html`, `docs/app.js`: phần Xử lý
- `docs/so_sanh.*`, `docs/so_sanh_mesh.*`: phần So sánh
- `docs/ve3d.js`: phần vẽ 3D bằng Three.js dùng chung
- `docs/loi.js`: đọc tệp, downsampling, KD-tree, C2C, xuất tệp
- `docs/tho.js`, `docs/tho_cgal.js`: Web Worker cho phần xử lý và phần CGAL
- `docs/cgal.js`: CGAL 5.6 biên dịch sang WebAssembly, mã nguồn ở `docs/ma_nguon`
- `docs/du_lieu`: dữ liệu mẫu, tệp trên 25 MB cắt thành nhiều phần
- `kiem_tra.js`: đối chiếu với kết quả tính bằng Python

## Giấy phép

GPL v3, vì các gói dựng mặt của CGAL theo GPL v3.
