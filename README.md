# Đại Việt Sử Đồ — Bản đồ Lịch sử Việt Nam

**Phiên bản xem trước trực tuyến phục vụ giáo dục và đăng ký sử dụng dữ liệu VNSDI**

Đại Việt Sử Đồ là dự án mã nguồn mở, phi lợi nhuận giúp người đọc tìm hiểu lịch sử Việt Nam qua 13 giai đoạn, 7 chiến dịch giữ nước, 33 địa danh cổ – kim và tra cứu sắp xếp địa giới hành chính năm 2025 (63 ↔ 34).

Bản này đã loại bỏ hoàn toàn dữ liệu GADM và các đoạn trích dẫn văn bản dài. Lớp nền đất liền quốc gia và đa giác 34 tỉnh, thành phố từ 01/7/2025 (`data/provinces-34-mae.json`) được chuyển đổi hệ tọa độ sang WGS84 từ tác phẩm **Bản đồ hành chính Việt Nam 2025, tỷ lệ 1:9.000.000 (`HCVN_9tr_2025`)** của **Trung tâm Biên giới và Địa giới · Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam** theo giấy phép **[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)**. Đa giác 63 tỉnh trước sắp xếp giữ ở dạng tra cứu danh sách trong khi chờ VNSDI cấp quyền sử dụng dữ liệu vector.

Xem [hồ sơ pháp lý, chủ quyền và nguồn dữ liệu](docs/LEGAL_AND_SOVEREIGNTY.md). Không dùng bản đồ để thay thế bản đồ hành chính pháp lý hoặc phục vụ dẫn đường.

## Nội dung Chính

### 1. Biên niên Lãnh thổ và Tiến trình Nam Tiến (13 giai đoạn)
- Trình bày 13 giai đoạn lịch sử từ thời kỳ Văn Lang – Âu Lạc đến sắp xếp 34 đơn vị hành chính cấp tỉnh (Từ 01/7/2025).
- Thanh thời gian chạy mượt 60fps giống trình phát video, hỗ trợ kéo/tua trực tiếp, tạm dừng/tiếp tục và phím tắt (`←`, `→`, `Space`).
- **Viền so sánh giai đoạn trước (Ghost Boundary)**: Hiển thị nét đứt phạm vi kỳ trước để đối chiếu trực quan quá trình mở mang lãnh thổ về phương Nam cũng như các giai đoạn phân tranh (Đàng Ngoài – Đàng Trong, giới tuyến quân sự tạm thời Vĩ tuyến 17).

### 2. Đối chiếu Địa giới Hành chính 63 ↔ 34 Tỉnh/Thành (Nghị quyết 202/2025/QH15)
- **Từ 01/7/2025 (34 tỉnh, thành phố)**: Hiển thị trực tiếp **34 đơn vị tương tác trên bản đồ** (chuyển đổi từ bản đồ `CC BY 4.0` của Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam); bấm vào bất kỳ tỉnh/thành nào để tự phóng tới và xem đầy đủ diện tích, quy mô dân số, trung tâm hành chính, các tỉnh cũ hợp thành, ghi chú đặc khu biển đảo và điều khoản Nghị quyết 202/2025/QH15.
- **Trước 01/7/2025 (63 tỉnh, thành phố)**: Tra cứu danh sách 63 đơn vị và liên kết chuyển tiếp sang đơn vị hợp nhất tương ứng (phần đa giác 63 tỉnh đang chờ cấp dữ liệu vector từ VNSDI).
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
- Hồ sơ có dòng thời gian đổi tên, sự kiện và danh mục đọc thêm. Dự án chỉ dẫn thông tin thư mục của tác phẩm và bản dịch.

### 5. Tiện ích Bản đồ và Chia sẻ
- Kéo thả, cuộn chuột/trackpad mượt theo mục tiêu liên tục, nhấp đúp phóng to, chụm 2 ngón trên màn hình cảm ứng, thước tỷ lệ km động và hiển thị tọa độ con trỏ thời gian thực.
- Chia sẻ liên kết trực tiếp (Deep Link) tới từng giai đoạn, tỉnh/thành, địa danh hoặc chiến dịch qua tham số URL (`?era=...`, `?province=...`, `?place=...`, `?campaign=...`).

## Cách Chạy Cục bộ

Ứng dụng dùng HTML, CSS và JavaScript chuẩn (ES Modules), không cần bước build. Khởi chạy một máy chủ HTTP tĩnh tại thư mục gốc để trình duyệt nạp các tệp `data/*.json`:

### Dùng Python 3
```bash
python -m http.server 8000 --bind 127.0.0.1
```
Mở trình duyệt tại `http://127.0.0.1:8000`.

Khi chạy bằng máy chủ cục bộ, các tệp dữ liệu được đọc từ máy. Google Fonts và liên kết bên ngoài cần Internet. Để chỉ truy cập trên máy này, dùng lệnh Python ở trên.

## Phát hành và đóng góp

- [Kho dự án](https://github.com/cohuynhkien6969/Vietnam-Historical-Map) · [Xem trực tuyến (GitHub Pages)](https://cohuynhkien6969.github.io/Vietnam-Historical-Map/) · [Hướng dẫn phát hành](docs/GITHUB_LAUNCH.md)
- Workflow `.github/workflows/pages.yml` tự động chạy `scripts/check-data.py` rồi đóng gói riêng các tệp web (`index.html`, `.nojekyll`, `css/`, `js/`, `data/`) lên GitHub Pages khi push nhánh `main`.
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
│   ├── map-renderer.js             # Bộ vẽ SVG cục bộ, phép chiếu Mercator, thước tỷ lệ
│   ├── panels.js                   # Chú giải và bảng thông tin chi tiết (triều đại, tỉnh/thành, chiến dịch, địa danh)
│   └── contribute.js               # Quyền sử dụng, chủ quyền & luồng góp ý GitHub Issues
├── data/
│   ├── vietnam-geo.json            # Dữ liệu địa lý SVG cục bộ (nền đất liền/lân cận CC BY 4.0, Hoàng Sa, Trường Sa, 13 sông, 14 vùng lịch sử)
│   ├── provinces-34-mae.json       # Đa giác 34 tỉnh/TP từ 01/7/2025 (trích từ PDF CC BY 4.0 của Cục Đo đạc, Bản đồ & TTĐL VN)
│   ├── provinces.json              # Dữ liệu đối chiếu 63 ↔ 34 tỉnh/thành theo Nghị quyết 202/2025/QH15
│   ├── eras.json                   # 13 giai đoạn lịch sử Việt Nam
│   ├── places.json                 # 33 địa danh cổ – kim & thư mục đọc thêm
│   ├── campaigns.json              # 7 chiến dịch giữ nước & thống nhất
│   └── legal.json                  # Nguồn, quyền sử dụng và hướng dẫn góp ý
├── docs/
│   ├── LEGAL_AND_SOVEREIGNTY.md    # Tiêu chuẩn chủ quyền, pháp lý & bản quyền trích dẫn
│   ├── historical-research.md      # Hồ sơ đối chiếu nguồn tư liệu sử học & Nghị quyết 202/2025/QH15
│   ├── VNSDI.md                    # Mẫu đề nghị cấp quyền dữ liệu 63 & 34 tỉnh qua VNSDI
│   └── GITHUB_LAUNCH.md            # Hướng dẫn xuất bản GitHub Pages
├── scripts/
│   ├── build-mae-geo.py            # Trích xuất 34 tỉnh & nền đất liền từ PDF CC BY 4.0 của Bộ sang WGS84
│   ├── build-geo.py                # Script nền địa lý cũ (Natural Earth)
│   ├── build-provinces-geo.py      # Mã nghiên cứu cũ (đã dừng GADM)
│   ├── preview-mae.py              # Dựng bản đối chiếu SVG ngoại tuyến từ PDF của Bộ
│   └── check-data.py               # Kiểm tra giới hạn bản quyền và tính toàn vẹn dữ liệu
├── .github/                        # Kiểm tra dữ liệu, mẫu Issue & mẫu Pull Request
├── LICENSE                         # Phạm vi giấy phép và ngoại lệ
├── CONTRIBUTING.md                 # Quy trình đóng góp cộng đồng
└── CODE_OF_CONDUCT.md              # Quy tắc ứng xử cộng đồng
```

## Nguồn Tư liệu và Giấy phép

- **Nguồn sử liệu chính**: *Đại Việt Sử Ký Toàn Thư*, *Khâm Định Việt Sử Thông Giám Cương Mục*, *Đại Nam Thực Lục*, *Phủ Biên Tạp Lục*, công trình của Viện Sử học Việt Nam, Bảo tàng Lịch sử Quốc gia, Cổng Thông tin Điện tử Chính phủ, Bộ Ngoại giao Việt Nam và hồ sơ di sản UNESCO.
- **Quyền sử dụng** — [MIT](LICENSE) áp dụng cho mã thuộc quyền dự án. [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) áp dụng cho nội dung gốc đủ quyền. Cả hai cho phép sử dụng thương mại theo điều kiện tương ứng. Tư liệu, dữ liệu nền và phông chữ bên thứ ba theo điều khoản riêng.
