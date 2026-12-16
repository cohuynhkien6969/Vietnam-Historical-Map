# Hướng dẫn Đóng góp Cộng đồng — Đại Việt Sử Đồ

**Đại Việt Sử Đồ — Bản đồ Lịch sử Việt Nam** là dự án mã nguồn mở, phi lợi nhuận và miễn phí hoàn toàn. Mọi đóng góp về đính chính sử liệu, bổ sung địa danh cổ – kim, đề xuất chiến dịch, hiệu đính tọa độ hoặc cải tiến kỹ thuật đều được trân trọng và xem xét công khai.

---

## 1. Tiêu chuẩn Bắt buộc Khi Đóng góp

1. **Tuân thủ Chủ quyền Lãnh thổ Việt Nam**:
   - Đọc trước quy chuẩn tại `docs/LEGAL_AND_SOVEREIGNTY.md`.
   - Mọi dữ liệu bản đồ và văn bản phải thể hiện đầy đủ, chuẩn xác chủ quyền Việt Nam đối với đất liền hình chữ S, **Quần đảo Hoàng Sa**, **Quần đảo Trường Sa** và danh xưng **Biển Đông**.
   - **Chính sách Zero Nine-Dash Line**: Không nhúng dịch vụ bản đồ nền bên thứ ba (Google Maps, OSM tiles, Mapbox, Carto...) và tuyệt đối không gửi tài liệu có yếu tố "Đường lưỡi bò".
2. **Mọi dữ liệu đều phải có nguồn trích dẫn kiểm chứng**:
   - Không chấp nhận thông tin suy diễn, thiếu nguồn hoặc sao chép từ nguồn không rõ xuất xứ.
   - Ưu tiên chính sử (*Đại Việt Sử Ký Toàn Thư*, *Khâm Định Việt Sử Thông Giám Cương Mục*, *Đại Nam Thực Lục*, *Phủ Biên Tạp Lục*...), công trình của Viện Sử học, văn bản cơ quan Nhà nước, Bảo tàng Lịch sử Quốc gia và hồ sơ UNESCO.
   - Trình bày bằng văn phong biên khảo khách quan, gọn gàng; ghi rõ đối chiếu âm lịch – dương lịch hoặc giả thuyết khảo cổ khi cần thiết.
3. **Chuẩn xác tọa độ và cấu trúc dữ liệu**:
   - Tọa độ theo hệ WGS84, đúng thứ tự `[lng, lat]` (kinh độ trước, vĩ độ sau).
   - Phạm vi lịch sử các triều đại luôn tách bạch minh bạch với đường biên giới quốc gia hiện đại.
4. **Giấy phép đóng góp**:
   - Mã nguồn đóng góp được phát hành theo giấy phép **MIT**; dữ liệu sử liệu và tài liệu được phát hành theo **CC BY-SA 4.0** (chi tiết trong `LICENSE`).

---

## 2. Các Cách Gửi Đóng góp

### Cách 1: Gửi trực tiếp qua Giao diện Web hoặc GitHub Issues (Không cần biết lập trình)
1. Bấm nút **"Đóng góp / Góp ý"** trên giao diện ứng dụng, chọn danh mục phù hợp, điền nội dung và **nguồn trích dẫn kiểm chứng**, sau đó bấm **"Mở trang Góp ý trên GitHub"** (hoặc sao chép Markdown / tải tệp `.json`).
2. Hoặc mở trực tiếp tab **Issues → New Issue** tại kho lưu trữ [Vietnam-Historical-Map](https://github.com/cohuynhkien6969/Vietnam-Historical-Map/issues/new/choose) và chọn đúng biểu mẫu có sẵn:
   - **Đính chính sử liệu** (`.github/ISSUE_TEMPLATE/01-dinh-chinh-su-lieu.yml`)
   - **Đề xuất bổ sung địa danh / chiến dịch** (`.github/ISSUE_TEMPLATE/02-bo-sung-dia-danh-chien-dich.yml`)
   - **Góp ý bản đồ & kỹ thuật** (`.github/ISSUE_TEMPLATE/03-gop-y-ban-do-ky-thuat.yml`)

### Cách 2: Gửi Pull Request trực tiếp trên Mã nguồn / Dữ liệu
1. Fork kho dự án và tạo nhánh riêng theo nội dung sửa đổi (ví dụ: `fix/dia-danh-co-loa` hoặc `data/them-chien-dich`).
2. Chỉnh sửa đúng tệp theo phạm vi:
   - Giai đoạn lịch sử: `data/eras.json`
   - Địa danh cổ – kim & văn học: `data/places.json`
   - Chiến dịch & tuyến hành quân: `data/campaigns.json`
   - Địa giới hành chính cấp tỉnh 63 ↔ 34 (Nghị quyết 202/2025/QH15): `data/provinces.json` và `scripts/build-provinces-geo.py` → `data/provinces-geo.json`
   - Hình học bản đồ cục bộ: `scripts/build-geo.py` → chạy lại để xuất `data/vietnam-geo.json`
   - Giao diện & bản đồ SVG: `index.html`, `css/style.css`, `js/*.js`
3. Tự kiểm tra trước khi mở Pull Request:
   - Tệp JSON hợp lệ UTF-8, không thiếu trường `sources`, không có `TODO`/`placeholder`.
   - Tọa độ `[lng, lat]` rơi đúng vị trí thực tế trên bản đồ.
   - Giao diện chạy ổn định không lỗi Console và không phát sinh yêu cầu tải bản đồ ngoài.
4. Mở Pull Request theo mẫu `.github/PULL_REQUEST_TEMPLATE.md` kèm đầy đủ nguồn đối chiếu.

---

## 3. Quy trình Xét duyệt

1. **Kiểm tra pháp lý và chủ quyền**: Đối chiếu với `docs/LEGAL_AND_SOVEREIGNTY.md` và `CODE_OF_CONDUCT.md`.
2. **Đối chiếu sử liệu**: Xác minh mốc thời gian, tên gọi, trích dẫn nguyên văn và tài liệu dẫn nguồn.
3. **Kiểm tra kỹ thuật**: Xác nhận dữ liệu hợp lệ và hiển thị rõ ràng trên bản đồ SVG cục bộ.
4. **Gộp đóng góp**: Khi đạt đủ tiêu chuẩn, đóng góp được gộp vào nhánh `main` và tự động cập nhật lên trang web qua GitHub Actions.

Phản ánh liên quan đến **chủ quyền lãnh thổ Việt Nam** luôn được ưu tiên xử lý trước tiên.
