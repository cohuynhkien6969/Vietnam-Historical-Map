# Phát hành Đại Việt Sử Đồ lên GitHub Pages (Bản sạch CC BY 4.0 phục vụ thẩm định VNSDI)

## Trạng thái ngày 16/12/2026

Kho dự án đã loại bỏ hoàn toàn hình học GADM (`data/provinces-geo.json`) và các đoạn trích dẫn văn bản dài. Lớp đất liền quốc gia và ranh giới 34 tỉnh/thành từ 01/7/2025 trong `data/provinces-34-mae.json` và `data/vietnam-geo.json` được chuyển đổi từ bản đồ `HCVN_9tr_2025` (`CC BY 4.0`) của Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam kèm ghi công đầy đủ.

Workflow `.github/workflows/pages.yml` chạy `python3 -B scripts/check-data.py` kiểm tra toàn vẹn dữ liệu rồi đóng gói riêng thư mục `_site/` (`index.html`, `.nojekyll`, `css/`, `js/`, `data/`) lên GitHub Pages — không đóng gói mã script nội bộ hay tài liệu nháp.

## Cách bật GitHub Pages lần đầu trên `Vietnam-Historical-Map`

1. Đẩy commit mới lên nhánh `main` (`git push`) để thay thế bản cũ `254d06e`.
2. Trên trang kho GitHub → **Settings → Pages → Build and deployment → Source** → chọn **GitHub Actions**.
3. Nếu workflow chưa tự chạy, vào tab **Actions** → chọn **Kiểm tra và xuất bản Đại Việt Sử Đồ lên GitHub Pages** → bấm **Run workflow**.
4. Khi xuất bản xong, địa chỉ xem trực tuyến là:
   `https://cohuynhkien6969.github.io/Vietnam-Historical-Map/` (có thể gửi kèm đường dẫn này trong hồ sơ đăng ký VNSDI để cơ quan quản lý xem trực tiếp sản phẩm).

## Cấu hình cộng đồng

1. Vào **Settings → General → Features**:
   - Đảm bảo mục **Issues** đang được bật (để biểu mẫu góp ý trong `.github/ISSUE_TEMPLATE/` hoạt động).
   - (Tùy chọn) Bật thêm **Discussions** nếu muốn mở diễn đàn trao đổi học thuật và bình luận sử liệu dài hơn.
2. Vào **Issues → Labels** và tạo sẵn các nhãn để khớp với biểu mẫu:
   - `dinh-chinh-su-lieu`
   - `bo-sung-tu-lieu`
   - `dia-danh`
   - `chien-dich`
   - `ban-do-ky-thuat`
   - `chu-quyen`
   - `can-kiem-chung`

Ứng dụng dùng `repositoryUrl` trong `data/legal.json`. Biểu mẫu mở trang tạo Issue với tiêu đề và nội dung. Người gửi tự quyết định việc đăng công khai. Nhãn do quản trị viên hoặc mẫu Issue của kho quản lý.

## Quy trình Duyệt đóng góp sau khi ra mắt
- Mọi Issue/PR cộng đồng đều phải qua đối chiếu nguồn sử liệu và danh sách kiểm tra chủ quyền trong `docs/LEGAL_AND_SOVEREIGNTY.md`.
- Chỉ gộp Pull Request sau khi xác minh quyền sử dụng, quyền phân phối, tệp JSON hợp lệ, tọa độ đúng vị trí tại Việt Nam và không phát sinh yêu cầu bản đồ nền bên thứ ba.
