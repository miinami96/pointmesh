# PointMesh

Biến một lần quét laser thành mô hình 3D, ngay trong trình duyệt.

Mở tệp LAS, PLY hoặc XYZ, làm thưa, đo sai số, dựng mặt 3D bằng CGAL, đo khoảng cách rồi tải kết quả về. Mọi phép tính chạy trên máy người dùng, tệp không bị gửi đi đâu.

Đồ án 1, ngành Kỹ thuật Điện tử – Viễn thông, Đại học Bách khoa Hà Nội. Thực hiện: Đỗ Hoàng Minh, Ngô Quang Vinh.

## Chạy trên máy bằng Node.js và Express

    npm install
    npm start

rồi mở http://127.0.0.1:3000. Trên Windows có thể bấm đúp `chay.bat`. Muốn chia sẻ tạm từ máy mình thì bấm đúp `chay_cong_khai.bat`.

## Cấu trúc

- `server.js`: máy chủ Express, phát tệp trong `docs`.
- `docs/app.js`: giao diện và phần vẽ 3D bằng Three.js
- `docs/loi.js`: đọc tệp, làm thưa voxel, KD-tree, xuất LAS và PLY
- `docs/tho.js`, `docs/tho_cgal.js`: Web Worker cho phần xử lý và phần CGAL
- `docs/cgal.js`: CGAL 5.6 biên dịch sang WebAssembly, mã nguồn ở `docs/ma_nguon`
- `kiem_tra.js`: đối chiếu với kết quả tính bằng Python

## Giấy phép

GPL v3, vì các gói dựng mặt của CGAL theo GPL v3.
