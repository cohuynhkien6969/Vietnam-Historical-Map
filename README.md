# Đại Việt Sử Đồ — Bản đồ Lịch sử Việt Nam

Ứng dụng bản đồ lịch sử Việt Nam tương tác, mã nguồn mở và hoàn toàn miễn phí dành cho cộng đồng học tập, nghiên cứu và tra cứu lịch sử – địa lý Việt Nam. Toàn bộ ứng dụng chạy trực tiếp trên trình duyệt từ dữ liệu tĩnh cục bộ, không cần cài đặt thư viện hay máy chủ ứng dụng.

## Nguyên tắc Chủ quyền và Kỹ thuật Bản đồ

- **Thể hiện đầy đủ chủ quyền Việt Nam**: Đất liền hình chữ S, Quần đảo Hoàng Sa (huyện Hoàng Sa, TP. Đà Nẵng), Quần đảo Trường Sa (huyện Trường Sa, tỉnh Khánh Hòa) và Biển Đông luôn được hiển thị đầy đủ với khung định vị rõ ràng và nút chuyển nhanh vùng biển đảo.
- **Bản đồ vector SVG tự chủ 100%**: Hình học địa lý được tính phép chiếu Mercator trực tiếp trong trình duyệt từ tệp `data/vietnam-geo.json` (hệ tọa độ WGS84). Ứng dụng không kết nối bất kỳ máy chủ bản đồ nền bên thứ ba nào (Google Maps, OpenStreetMap, Mapbox, Carto...), bảo đảm không có nguy cơ phát sinh sai lệch chủ quyền hay "Đường lưỡi bò".
- **Phân biệt ranh giới lịch sử và biên giới hiện đại**: Đường biên giới nước CHXHCN Việt Nam hiện đại luôn giữ làm lớp tham chiếu chuẩn. Các lớp màu triều đại chỉ mang tính minh họa học thuật phạm vi hành chính lịch sử theo chính sử và các công trình sử học tin cậy.

Xem đầy đủ bộ tiêu chuẩn tại [docs/LEGAL_AND_SOVEREIGNTY.md](docs/LEGAL_AND_SOVEREIGNTY.md).

## Nội dung Chính

### 1. Biên niên Lãnh thổ và Tiến trình Nam Tiến (13 giai đoạn)
- Trình bày 13 giai đoạn lịch sử từ thời kỳ Văn Lang – Âu Lạc đến sắp xếp 34 đơn vị hành chính cấp tỉnh (Từ 01/7/2025).
- Thanh thời gian chạy mượt 60fps giống trình phát video, hỗ trợ kéo/tua trực tiếp, tạm dừng/tiếp tục và phím tắt (`←`, `→`, `Space`).
- **Viền so sánh giai đoạn trước (Ghost Boundary)**: Hiển thị nét đứt phạm vi kỳ trước để đối chiếu trực quan quá trình mở mang lãnh thổ về phương Nam cũng như các giai đoạn phân tranh (Đàng Ngoài – Đàng Trong, giới tuyến quân sự tạm thời Vĩ tuyến 17).

### 2. Đối chiếu Địa giới Hành chính 63 ↔ 34 Tỉnh/Thành (Nghị quyết 202/2025/QH15)
- Chuyển đổi trực tiếp giữa bản đồ **63 tỉnh, thành trước ngày 01/7/2025** (mốc 12) và **34 tỉnh, thành sau sáp nhập từ ngày 01/7/2025** (mốc 13), kèm lớp nét đứt ranh giới 63 tỉnh cũ so sánh bên trong 23 đơn vị hợp nhất.
- Thẻ chi tiết đầy đủ cho từng địa phương: tên chính thức, các tỉnh/thành cũ hợp thành, trung tâm chính trị – hành chính, diện tích tự nhiên (`km²`), quy mô dân số (`người`), ghi chú đơn vị hành chính biển đảo (Hoàng Sa – TP. Đà Nẵng, Trường Sa – tỉnh Khánh Hòa) và nguồn Nghị quyết số 202/2025/QH15.
- Tra cứu trực tiếp tên tỉnh cũ sang tỉnh mới ngay trên thanh Tìm kiếm chung (hỗ trợ có dấu và không dấu, ví dụ `binh duong`, `quang nam`, `hai duong`, `dak nong`, `bac lieu`).

### 3. Chiến dịch Giữ nước và Thống nhất (7 chiến dịch)
- Chiến thắng Bạch Đằng (938)
- Kháng chiến chống Tống và Phòng tuyến Như Nguyệt (1075–1077)
- Chiến dịch Bạch Đằng (1288)
- Chiến dịch Chi Lăng – Xương Giang và Hội thề Đông Quan (1427)
- Cuộc hành quân Quang Trung — Ngọc Hồi – Đống Đa (1788–1789)
- Chiến dịch Điện Biên Phủ (1954)
- Tổng tiến công và Nổi dậy Mùa Xuân 1975 — Chiến dịch Hồ Chí Minh
- Hiển thị tuyến hành quân từng chặng kèm điều khiển Chặng trước, Chặng sau, Chạy tự động và nguồn sử liệu đối chiếu.

### 4. Khảo cứu Địa danh Cổ – Kim và Văn học / Sử liệu (33 địa danh)
- Bao quát 5 nhóm địa danh: Kinh đô, Chiến trường, Di tích lịch sử, Hải đảo chủ quyền và Thương cảng cổ từ cực Bắc (Ải Nam Quan / Hữu Nghị) đến cực Nam (Đất Mũi – Cà Mau) và hai quần đảo Hoàng Sa, Trường Sa.
- Tìm kiếm nhanh hỗ trợ tiếng Việt có dấu và không dấu (phím tắt `/`) theo tên cổ, tên hiện đại, tỉnh cũ/mới, triều đại hoặc chiến dịch.
- Mỗi địa danh có dòng thời gian đổi tên cổ – kim, biên niên sự kiện, trích dẫn nguyên văn thơ văn / sử liệu (có ghi rõ bản dịch với tác phẩm chữ Hán) và danh mục nguồn kiểm chứng.

### 5. Tiện ích Bản đồ và Chia sẻ
- Kéo thả, cuộn chuột/trackpad mượt theo mục tiêu liên tục, nhấp đúp phóng to, chụm 2 ngón trên màn hình cảm ứng, thước tỷ lệ km động và hiển thị tọa độ con trỏ thời gian thực.
- Chia sẻ liên kết trực tiếp (Deep Link) tới từng giai đoạn, tỉnh/thành, địa danh hoặc chiến dịch qua tham số URL (`?era=...`, `?province=...`, `?place=...`, `?campaign=...`).

## Cách Chạy Cục bộ

Ứng dụng dùng HTML, CSS và JavaScript chuẩn (ES Modules), không cần bước build. Khởi chạy một máy chủ HTTP tĩnh tại thư mục gốc để trình duyệt nạp các tệp `data/*.json`:

### Dùng Python 3
```bash
python -m http.server 8000
```
Mở trình duyệt tại `http://localhost:8000`.

### Dùng Node.js
```bash
npx serve . -l 8000
```
Mở trình duyệt tại `http://localhost:8000`.

Ứng dụng hoạt động đầy đủ ngay cả khi ngắt kết nối Internet (phông chữ tự động chuyển sang bộ phông hệ thống).

## Triển khai lên GitHub Pages và Đóng góp Cộng đồng

- **Kho mã nguồn chính thức**: [https://github.com/cohuynhkien6969/Vietnam-Historical-Map](https://github.com/cohuynhkien6969/Vietnam-Historical-Map)
- **Xuất bản web miễn phí qua GitHub Pages**: Dự án đã tích hợp sẵn `.nojekyll` và quy trình `.github/workflows/pages.yml`. Xem hướng dẫn từng bước tại [docs/GITHUB_LAUNCH.md](docs/GITHUB_LAUNCH.md).
- **Góp ý và bổ sung dữ liệu**:
  1. Bấm nút **"Đóng góp / Góp ý bổ sung"** ở thanh chân trang ngay trong ứng dụng, điền nội dung cùng **Nguồn trích dẫn kiểm chứng (bắt buộc)**, sau đó chọn **"Mở trang Góp ý trên GitHub"** để mở thẳng trang tạo Issue tại `Vietnam-Historical-Map` (hoặc sao chép Markdown / tải tệp `.json`).
  2. Hoặc gửi trực tiếp Issue / Pull Request chỉnh sửa các tệp trong thư mục `data/` theo đúng cấu trúc JSON và quy ước nguồn tại [CONTRIBUTING.md](CONTRIBUTING.md).

## Cấu trúc Thư mục

```text
.
├── index.html                      # Trang chính của Đại Việt Sử Đồ
├── css/style.css                   # Giao diện Giấy cổ / Sử thi (Parchment Epic Atlas)
├── js/
│   ├── app.js                      # Điều phối trạng thái, tìm kiếm, thanh thời gian 60fps, deep link
│   ├── map-renderer.js             # Bộ vẽ SVG cục bộ, phép chiếu Mercator, lớp 63↔34 & thước tỷ lệ
│   ├── panels.js                   # Chú giải và bảng thông tin chi tiết (triều đại, tỉnh/thành, chiến dịch, địa danh)
│   └── contribute.js               # Miễn trừ trách nhiệm, chủ quyền & luồng góp ý GitHub Issues
├── data/
│   ├── vietnam-geo.json            # Dữ liệu địa lý SVG sạch (đất liền, Hoàng Sa, Trường Sa, 13 sông, 14 vùng lịch sử)
│   ├── provinces-geo.json          # Dữ liệu địa giới hành chính 63 tỉnh cũ & 34 tỉnh/thành sau sáp nhập (SVG cục bộ)
│   ├── provinces.json              # Dữ liệu đối chiếu 63 ↔ 34 tỉnh/thành theo Nghị quyết 202/2025/QH15
│   ├── eras.json                   # 13 giai đoạn lịch sử Việt Nam
│   ├── places.json                 # 33 địa danh cổ – kim & trích dẫn thơ văn / sử liệu
│   ├── campaigns.json              # 7 chiến dịch giữ nước & thống nhất
│   └── legal.json                  # Tuyên bố chủ quyền, miễn trừ trách nhiệm & cấu hình đóng góp
├── docs/
│   ├── LEGAL_AND_SOVEREIGNTY.md    # Tiêu chuẩn chủ quyền, pháp lý & bản quyền trích dẫn
│   ├── historical-research.md      # Hồ sơ đối chiếu nguồn tư liệu sử học & Nghị quyết 202/2025/QH15
│   └── GITHUB_LAUNCH.md            # Hướng dẫn đẩy lên GitHub và bật GitHub Pages
├── scripts/
│   ├── build-geo.py                # Script lọc và kiểm định dữ liệu địa lý lịch sử
│   └── build-provinces-geo.py      # Script dựng và gộp hình học 63 → 34 tỉnh/thành
├── .github/                        # Workflow GitHub Pages, mẫu Issue & mẫu Pull Request
├── LICENSE                         # MIT (mã nguồn) & CC BY-SA 4.0 (dữ liệu sử liệu)
├── CONTRIBUTING.md                 # Quy trình đóng góp cộng đồng
└── CODE_OF_CONDUCT.md              # Quy tắc ứng xử cộng đồng
```

## Nguồn Tư liệu và Giấy phép

- **Nguồn sử liệu chính**: *Đại Việt Sử Ký Toàn Thư*, *Khâm Định Việt Sử Thông Giám Cương Mục*, *Đại Nam Thực Lục*, *Phủ Biên Tạp Lục*, công trình của Viện Sử học Việt Nam, Bảo tàng Lịch sử Quốc gia, Cổng Thông tin Điện tử Chính phủ, Bộ Ngoại giao Việt Nam và hồ sơ di sản UNESCO.
- **Giấy phép kép**: Mã nguồn phát hành theo **MIT License**; dữ liệu sử liệu và tài liệu biên soạn phát hành theo **CC BY-SA 4.0**. Chi tiết xem tại [LICENSE](LICENSE).
