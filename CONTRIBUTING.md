# Hướng dẫn Đóng góp Cộng đồng — Đại Việt Sử Đồ

**Đại Việt Sử Đồ — Bản đồ Lịch sử Việt Nam** là dự án mã nguồn mở, phi lợi nhuận và miễn phí hoàn toàn. Mọi đóng góp về đính chính sử liệu, bổ sung địa danh cổ – kim, đề xuất chiến dịch, hiệu đính tọa độ hoặc cải tiến kỹ thuật đều được trân trọng và xem xét công khai.

---

## 1. Tiêu chuẩn Bắt buộc Khi Đóng góp

1. **Tuân thủ Chủ quyền Lãnh thổ Việt Nam**:
   - Đọc trước quy chuẩn tại [docs/LEGAL_AND_SOVEREIGNTY.md](docs/LEGAL_AND_SOVEREIGNTY.md).
   - Mọi dữ liệu bản đồ và văn bản phải thể hiện đầy đủ, chuẩn xác chủ quyền Việt Nam đối với đất liền hình chữ S, **Quần đảo Hoàng Sa** (Đặc khu Hoàng Sa, TP. Đà Nẵng), **Quần đảo Trường Sa** (Đặc khu Trường Sa, tỉnh Khánh Hòa) và danh xưng **Biển Đông**.
   - **Chính sách Zero Nine-Dash Line**: Không nhúng dịch vụ bản đồ nền bên thứ ba (Google Maps, OSM tiles, Mapbox, Carto...) và tuyệt đối không gửi tài liệu có yếu tố "Đường lưỡi bò".
2. **Mọi dữ liệu đều phải có nguồn trích dẫn kiểm chứng**:
   - Không chấp nhận thông tin suy diễn, thiếu nguồn hoặc sao chép từ nguồn không rõ xuất xứ.
   - Với văn bản pháp luật, cổng dữ liệu mở và bài viết trực tuyến, bắt buộc dẫn **URL trực tiếp** tới đúng tài liệu gốc (không dẫn liên kết trang chủ chung chung). Với sách in chính sử (*Đại Việt Sử Ký Toàn Thư*, *Khâm Định Việt Sử Thông Giám Cương Mục*, *Đại Nam Thực Lục*, *Phủ Biên Tạp Lục*...), ghi rõ tên sách, tác giả/cơ quan biên soạn, nhà xuất bản và tập/quyển.
   - Trình bày bằng văn phong biên khảo khách quan, gọn gàng; ghi rõ đối chiếu âm lịch – dương lịch hoặc giả thuyết khảo cổ khi cần thiết.
3. **Chuẩn xác tọa độ và cấu trúc dữ liệu**:
   - Tọa độ theo hệ WGS84, đúng thứ tự `[lng, lat]` (kinh độ trước, vĩ độ sau).
   - Phạm vi lịch sử các triều đại luôn tách bạch minh bạch với đường biên giới quốc gia hiện đại.
4. **Giấy phép và kiểm soát bản quyền đóng góp**:
   - Chỉ gửi nội dung Bạn có quyền công khai. Mã gốc đóng góp phát hành theo MIT; phần biên soạn gốc đủ quyền phát hành theo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
   - Hình học nền & 34 tỉnh/TP hiện sử dụng [Bản đồ hành chính Việt Nam 2025, tỷ lệ 1:9.000.000 (`HCVN_9tr_2025`)](https://dulieu.mae.gov.vn/downloads/01a17658-5a97-763b-a0d0-a94a6c720c35) theo giấy phép [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Với bất kỳ dữ liệu bên thứ ba nào khác, phải nêu rõ chủ thể quyền, URL trực tiếp trang dữ liệu, giấy phép và phạm vi được phép sửa đổi, phân phối lại.
   - **Không gửi** tệp GADM, bản chuyển đổi từ nguồn cấm phân phối lại, bản chụp hoặc trích đoạn văn bản còn bản quyền (phần `literature` trong `data/places.json` chỉ lưu thông tin thư mục `{title, author, source}`). Không đính kèm thông tin cá nhân hay giấy tờ riêng tư trong Issue.
   - Mọi đóng góp sẽ được người duyệt xác minh nguồn và quyền sử dụng trước khi tích hợp.

---

## 2. Các Cách Gửi Đóng góp

### Cách 1: Gửi trực tiếp qua Giao diện Web hoặc GitHub Issues (Không cần biết lập trình)
1. Bấm nút **"Đóng góp / Góp ý bổ sung"** trên giao diện ứng dụng, chọn danh mục phù hợp, điền nội dung và **nguồn trích dẫn kiểm chứng**, sau đó bấm **"Mở trang Góp ý trên GitHub"** (hoặc sao chép Markdown / tải tệp `.json`).
2. Hoặc mở trực tiếp tab **Issues → New Issue** tại kho lưu trữ [Vietnam-Historical-Map](https://github.com/cohuynhkien6969/Vietnam-Historical-Map/issues/new/choose) và chọn đúng biểu mẫu có sẵn:
   - **Đính chính sử liệu** (`.github/ISSUE_TEMPLATE/01-dinh-chinh-su-lieu.yml`)
   - **Đề xuất bổ sung địa danh / chiến dịch** (`.github/ISSUE_TEMPLATE/02-bo-sung-dia-danh-chien-dich.yml`)
   - **Góp ý bản đồ & kỹ thuật** (`.github/ISSUE_TEMPLATE/03-gop-y-ban-do-ky-thuat.yml`)

### Cách 2: Gửi Pull Request trực tiếp trên Mã nguồn / Dữ liệu
1. Fork kho dự án và tạo nhánh riêng theo nội dung sửa đổi (ví dụ: `fix/dia-danh-co-loa` hoặc `data/them-chien-dich`).
2. Chỉnh sửa đúng tệp theo phạm vi:
   - Giai đoạn lịch sử: `data/eras.json`
   - Địa danh cổ – kim & thư mục đọc thêm: `data/places.json`
   - Chiến dịch & tuyến hành quân: `data/campaigns.json`
   - Danh sách đối chiếu 63 ↔ 34 theo [Nghị quyết 202/2025/QH15](https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/6/202qh.signed.pdf): `data/provinces.json` (không gửi tệp hình học 63 tỉnh chưa rõ giấy phép).
   - Hình học bản đồ cục bộ (`data/vietnam-geo.json`, `data/provinces-34-mae.json`): cần chứng minh nguồn mở hợp lệ và căn cứ biên giới trước khi đưa vào kho.
   - Giao diện & bản đồ SVG: `index.html`, `css/style.css`, `js/*.js`
3. Tự kiểm tra trước khi mở Pull Request:
   - Chạy `python -B scripts/check-data.py` đảm bảo vượt qua toàn bộ kiểm tra bản quyền và toàn vẹn dữ liệu.
   - Kiểm tra tệp JSON hợp lệ UTF-8, không thiếu nguồn, không có `TODO`/`placeholder`, tọa độ `[lng, lat]` rơi đúng vị trí thực tế trên bản đồ.
   - Giao diện chạy ổn định trên trình duyệt, không lỗi Console và không phát sinh yêu cầu tải bản đồ nền bên thứ ba.
4. Mở Pull Request theo mẫu `.github/PULL_REQUEST_TEMPLATE.md` kèm đầy đủ nguồn đối chiếu.

---

## 3. Quy trình Xét duyệt & Phát hành

1. **Kiểm tra pháp lý và chủ quyền**: Đối chiếu với [docs/LEGAL_AND_SOVEREIGNTY.md](docs/LEGAL_AND_SOVEREIGNTY.md) và [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
2. **Đối chiếu sử liệu và liên kết trực tiếp**: Xác minh mốc thời gian, tên gọi, thông tin thư mục và trạng thái sống của các URL dẫn nguồn.
3. **Kiểm tra tự động & kỹ thuật**: Pull Request tự động chạy `scripts/check-data.py` qua GitHub Actions; người duyệt kiểm tra hiển thị thực tế trên bản đồ SVG cục bộ.
4. **Gộp và xuất bản**: Khi hồ sơ quyền và dữ liệu đạt chuẩn, Pull Request được gộp vào nhánh `main`; workflow `.github/workflows/pages.yml` chỉ đóng gói thư mục web sạch `_site/` (`index.html`, `.nojekyll`, `css/`, `js/`, `data/`) và triển khai lên GitHub Pages.

Phản ánh liên quan đến **chủ quyền lãnh thổ Việt Nam** hoặc **bản quyền dữ liệu** luôn được ưu tiên xử lý ở mức cao nhất (P0).
