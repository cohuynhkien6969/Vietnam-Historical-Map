# Đại Việt Sử Đồ — Bản đồ Lịch sử Việt Nam

**Bản đồ tương tác lịch sử Việt Nam mã nguồn mở, phi lợi nhuận phục vụ giáo dục và tra cứu cộng đồng**

Đại Việt Sử Đồ giúp người đọc tìm hiểu lịch sử Việt Nam qua 13 giai đoạn, 7 chiến dịch giữ nước, 33 địa danh cổ – kim và tra cứu sắp xếp địa giới hành chính năm 2025 (63 ↔ 34) theo [Nghị quyết số 202/2025/QH15 ngày 12/6/2025](https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/6/202qh.signed.pdf).

### Ghi công nguồn bản đồ và phạm vi sử dụng
- Lớp nền đất liền quốc gia, vùng lân cận nền (`data/vietnam-geo.json`) và đa giác 34 tỉnh, thành phố từ 01/7/2025 (`data/provinces-34-mae.json`) được trích xuất, chuyển đổi hệ tọa độ từ trang in PDF VN-2000 sang WGS84 và giản lược đỉnh cho SVG dựa trên tác phẩm **[Bản đồ hành chính Việt Nam 2025, tỷ lệ 1:9.000.000 (`HCVN_9tr_2025`)](https://dulieu.mae.gov.vn/downloads/01a17658-5a97-763b-a0d0-a94a6c720c35)** của **Trung tâm Biên giới và Địa giới · Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam (Bộ Nông nghiệp và Môi trường)**, phát hành theo giấy phép **[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)**.
- *Lưu ý không chứng thực*: Việc ghi công nguồn CC BY 4.0 không hàm ý Bộ Nông nghiệp và Môi trường hay Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam chứng thực, tài trợ hoặc xác nhận dự án này.
- Ranh cũ tham khảo theo [geoBoundaries VNM-ADM1-80891907](https://media.githubusercontent.com/media/wmgeolab/geoBoundaries/9469f09592ced973a3448cf66b6100b741b64c0d/releaseData/gbHumanitarian/VNM/ADM1/geoBoundaries-VNM-ADM1-metaData.json), năm 2020. Nguồn Government of Viet Nam, HDX ([CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/)) qua [geoBoundaries](https://www.geoboundaries.org/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Dự án giản lược ranh nội bộ và nối vào đường bao 34 tỉnh năm 2025. Các đơn vị cung cấp không bảo trợ dự án. Lớp minh họa chưa xác nhận địa giới cụ thể ngày 30/6/2025. Không dùng để dẫn đường hay xác định ranh giới pháp lý.
- Xem chi tiết tại [hồ sơ pháp lý, chủ quyền và nguồn dữ liệu](docs/LEGAL_AND_SOVEREIGNTY.md).

## Nội dung Chính

### 1. Biên niên Lãnh thổ và Tiến trình Nam Tiến (13 giai đoạn)
- Trình bày 13 giai đoạn lịch sử từ thời kỳ Văn Lang – Âu Lạc đến sắp xếp 34 đơn vị hành chính cấp tỉnh (Từ 01/7/2025).
- Thanh thời gian chạy mượt 60fps giống trình phát video, hỗ trợ kéo/tua trực tiếp, tạm dừng/tiếp tục và phím tắt (`←`, `→`, `Space`).
- **Viền so sánh giai đoạn trước (Ghost Boundary)**: Hiển thị nét đứt phạm vi kỳ trước để đối chiếu trực quan quá trình mở mang lãnh thổ về phương Nam cũng như các giai đoạn phân tranh (Đàng Ngoài – Đàng Trong, giới tuyến quân sự tạm thời Vĩ tuyến 17).

### 2. Đối chiếu Địa giới Hành chính 63 ↔ 34 Tỉnh/Thành (Nghị quyết 202/2025/QH15)
- **Từ 01/7/2025 (34 tỉnh, thành phố)**: Hiển thị trực tiếp **34 đơn vị tương tác trên bản đồ** (chuyển đổi từ bản đồ [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) của Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam); bấm vào bất kỳ tỉnh/thành nào để tự phóng tới và xem đầy đủ diện tích, quy mô dân số, trung tâm hành chính, các tỉnh cũ hợp thành, ghi chú đặc khu biển đảo (như Đặc khu Hoàng Sa thuộc TP. Đà Nẵng, Đặc khu Trường Sa thuộc tỉnh Khánh Hòa) và điều khoản [Nghị quyết 202/2025/QH15](https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/6/202qh.signed.pdf).
- **Trước 01/7/2025 (63 tỉnh, thành phố)**: Tra cứu danh sách 63 đơn vị (bao gồm TP. Huế trực thuộc Trung ương từ 01/01/2025 theo [Nghị quyết 175/2024/QH15](https://chinhphu.vn/?docid=211916&pageid=27160)) và chọn vùng trên bản đồ. Thử tìm Quảng Nam, mở đơn vị sau sắp xếp là Đà Nẵng rồi chọn **Lớp → Ranh cũ trên 34 tỉnh** để ẩn hoặc hiện nét đứt. Tên theo danh sách trước sắp xếp năm 2025, hình học minh họa từ dữ liệu năm 2020.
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

### 4. Khảo cứu Địa danh Cổ – Kim và Thư mục Đọc thêm (33 địa danh)
- Bao quát 5 nhóm địa danh: Kinh đô, Chiến trường, Di tích lịch sử, Hải đảo chủ quyền và Thương cảng cổ từ cực Bắc (Ải Nam Quan / Hữu Nghị) đến cực Nam (Đất Mũi – Cà Mau) cùng hai quần đảo Hoàng Sa, Trường Sa.
- Tìm kiếm nhanh hỗ trợ tiếng Việt có dấu và không dấu (phím tắt `/`) theo tên cổ, tên hiện đại, tỉnh cũ/mới, triều đại hoặc chiến dịch.
- Hồ sơ có dòng thời gian đổi tên, sự kiện và danh mục đọc thêm (chỉ lưu thông tin thư mục để tôn trọng quyền tác giả/dịch giả).

### 5. Tiện ích Bản đồ và Chia sẻ
- Kéo thả, cuộn chuột/trackpad mượt theo mục tiêu liên tục, nhấp đúp phóng to, chụm 2 ngón trên màn hình cảm ứng, thước tỷ lệ km động và hiển thị tọa độ con trỏ thời gian thực.
- Tìm trong 64 sự kiện theo tên hoặc năm. Thử gõ “binh dan hoc vu”, chọn kết quả rồi bấm **Sao chép liên kết** để chia sẻ [đúng sự kiện](https://kico9669.github.io/Vietnam-Historical-Map/?era=viet-nam-1945-1975&event=thanh-lap-nha-binh-dan-hoc-vu). Nút này cũng hỗ trợ giai đoạn, tỉnh/thành, địa danh và chiến dịch.

## Cách Chạy Cục bộ

Ứng dụng dùng HTML, CSS và JavaScript chuẩn (ES Modules), không cần bước build. Khởi chạy máy chủ HTTP tĩnh tại thư mục gốc để trình duyệt nạp các tệp `data/*.json`:

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Mở trình duyệt tại `http://127.0.0.1:8000`. Toàn bộ tệp dữ liệu bản đồ và sử liệu được đọc cục bộ từ máy; Google Fonts (`Be Vietnam Pro`, `Cormorant Garamond` — SIL OFL 1.1) và liên kết tài liệu bên ngoài cần kết nối Internet (có phông hệ thống dự phòng khi ngoại tuyến).

## Phát hành và Đóng góp

- [Kho dự án GitHub](https://github.com/kico9669/Vietnam-Historical-Map) · [Địa chỉ GitHub Pages](https://kico9669.github.io/Vietnam-Historical-Map/) · [Hướng dẫn phát hành](docs/GITHUB_LAUNCH.md)
- Workflow `.github/workflows/pages.yml` chạy `python3 -B scripts/check-data.py` kiểm tra tính toàn vẹn dữ liệu trên mọi PR/push, sau đó đóng gói riêng thư mục web sạch `_site/` (`index.html`, `og-map.png`, `.nojekyll`, `css/`, `js/`, `data/`) và triển khai lên GitHub Pages khi push vào nhánh `main`.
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
│   ├── provinces-63-reference.json # Ranh nội bộ tham khảo 2020 trên nền 2025
│   ├── provinces.json              # Dữ liệu đối chiếu 63 ↔ 34 tỉnh/thành theo Nghị quyết 202/2025/QH15
│   ├── eras.json                   # 13 giai đoạn lịch sử Việt Nam
│   ├── places.json                 # 33 địa danh cổ – kim & thư mục đọc thêm
│   ├── campaigns.json              # 7 chiến dịch giữ nước & thống nhất
│   └── legal.json                  # Ghi công nguồn, tuyên bố pháp lý, chủ quyền và hướng dẫn góp ý
├── docs/
│   ├── LEGAL_AND_SOVEREIGNTY.md    # Tiêu chuẩn chủ quyền, hồ sơ bản quyền & kiểm toán pháp lý
│   ├── historical-research.md      # Hồ sơ đối chiếu nguồn tư liệu sử học & Nghị quyết 202/2025/QH15
│   ├── VNSDI.md                    # Mẫu đề nghị cấp quyền dữ liệu vector 63 & 34 tỉnh qua VNSDI
│   └── GITHUB_LAUNCH.md            # Hướng dẫn xuất bản GitHub Pages
├── scripts/
│   ├── build-mae-geo.py            # Trích xuất 34 tỉnh & nền đất liền từ PDF CC BY 4.0 của Bộ sang WGS84
│   ├── preview-mae.py              # Dựng bản đối chiếu SVG ngoại tuyến từ PDF của Bộ
│   ├── check-data.py               # Kiểm tra giới hạn bản quyền và tính toàn vẹn dữ liệu
│   ├── build-geo.py                # Lưu trữ script nền địa lý cũ (Natural Earth, không đóng gói lên web)
│   └── build-provinces-geo.py      # Lưu trữ mã cũ (đã vô hiệu hóa GADM, không đóng gói lên web)
├── .github/                        # Workflow kiểm tra & xuất bản Pages, mẫu Issue & mẫu Pull Request
├── LICENSE                         # Phạm vi giấy phép và ngoại lệ
├── CONTRIBUTING.md                 # Quy trình đóng góp cộng đồng
└── CODE_OF_CONDUCT.md              # Quy tắc ứng xử cộng đồng
```

## Nguồn Tư liệu và Giấy phép

- **Nguồn sử liệu & pháp lý chính**: *Đại Việt Sử Ký Toàn Thư*, *Khâm Định Việt Sử Thông Giám Cương Mục*, *Đại Nam Thực Lục*, *Phủ Biên Tạp Lục*, công trình của Viện Sử học Việt Nam, Bảo tàng Lịch sử Quốc gia, hồ sơ di sản UNESCO, [Nghị quyết 202/2025/QH15](https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/6/202qh.signed.pdf), [Luật Biển Việt Nam 18/2012/QH13](https://vanban.chinhphu.vn/default.aspx?pageid=27160&docid=163056) và [Bản đồ hành chính Việt Nam 2025 (CC BY 4.0)](https://dulieu.mae.gov.vn/downloads/01a17658-5a97-763b-a0d0-a94a6c720c35).
- **Quyền sử dụng**: [MIT](LICENSE) áp dụng cho mã nguồn thuộc quyền dự án; [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) áp dụng cho phần nội dung tự biên soạn đủ quyền; phần hình học bản đồ nền & 34 tỉnh tuân theo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) của cơ quan phát hành. Tài liệu và phông chữ bên thứ ba tuân theo điều khoản riêng.
