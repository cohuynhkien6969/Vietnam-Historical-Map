# Hướng dẫn Phát hành lên GitHub & GitHub Pages — Đại Việt Sử Đồ

Tài liệu này hướng dẫn từng bước đưa **Đại Việt Sử Đồ** lên GitHub để xuất bản miễn phí trên **GitHub Pages** và mở luồng tiếp nhận góp ý cộng đồng trực tiếp qua **GitHub Issues**.

Dự án đã được cấu hình sẵn toàn bộ tệp cần thiết:
- `.gitignore` và `.nojekyll`
- `.github/workflows/pages.yml` (tự động xuất bản lên GitHub Pages mỗi khi đẩy mã lên nhánh `main`)
- `.github/ISSUE_TEMPLATE/` (3 biểu mẫu góp ý Tiếng Việt bắt buộc nguồn trích dẫn)
- `.github/PULL_REQUEST_TEMPLATE.md` (danh sách kiểm duyệt chủ quyền và sử liệu)

---

## Bước 1: Tạo kho lưu trữ mới trên GitHub
1. Đăng nhập GitHub và bấm **New repository**.
2. Đặt tên kho là **`Vietnam-Historical-Map`** (`https://github.com/cohuynhkien6969/Vietnam-Historical-Map`), chọn chế độ **Public** (bắt buộc với gói GitHub Pages miễn phí).
3. Không cần tick tạo `README`, `.gitignore` hay `LICENSE` vì dự án đã có đầy đủ. Bấm **Create repository**.

## Bước 2: Đẩy mã nguồn lên nhánh `main`
Kho cục bộ đã được gắn sẵn `origin` tới `https://github.com/cohuynhkien6969/Vietnam-Historical-Map.git`. Mở terminal tại thư mục gốc của dự án và chạy:

```bash
git remote -v
git push -u origin main
```

*(Nếu bạn fork hoặc dùng tài khoản khác, đổi lại `origin` bằng lệnh `git remote set-url origin https://github.com/<tai-khoan>/Vietnam-Historical-Map.git` rồi chạy `git push -u origin main`.)*

## Bước 3: Bật xuất bản tự động bằng GitHub Pages
1. Vào kho lưu trữ trên GitHub → chọn tab **Settings**.
2. Ở menu bên trái, chọn **Pages**.
3. Tại mục **Build and deployment → Source**, chọn **GitHub Actions**.
4. Chuyển sang tab **Actions**: workflow **Deploy Đại Việt Sử Đồ to GitHub Pages** sẽ tự động chạy (hoặc bạn có thể bấm **Run workflow** để chạy ngay).
5. Sau khoảng 1–2 phút, trang web sẽ hoạt động công khai tại địa chỉ:
   `https://cohuynhkien6969.github.io/Vietnam-Historical-Map/`

## Bước 4: Bật GitHub Issues & Discussions cho cộng đồng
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

## Bước 5: Liên kết nút "Mở trang Góp ý trên GitHub" trên giao diện
- Tệp `data/legal.json` đã gắn sẵn `"repositoryUrl": "https://github.com/cohuynhkien6969/Vietnam-Historical-Map"`, nên nút **"Mở trang Góp ý trên GitHub"** hoạt động trực tiếp trên cả máy cục bộ (`localhost`), GitHub Pages và tên miền riêng.
- Nếu bạn fork dự án sang tài khoản khác, chỉ cần cập nhật trường `"repositoryUrl"` trong `data/legal.json` sang URL kho của bạn (hoặc để trống `""` để ứng dụng tự nhận diện khi chạy trên `*.github.io`), rồi commit và push lên `main`.

---

## Quy trình Duyệt đóng góp sau khi ra mắt
- Mọi Issue/PR cộng đồng đều phải qua đối chiếu nguồn sử liệu và danh sách kiểm tra chủ quyền trong `docs/LEGAL_AND_SOVEREIGNTY.md`.
- Chỉ gộp (Merge) Pull Request sau khi xác minh tệp JSON hợp lệ, tọa độ đúng vị trí tại Việt Nam và không phát sinh yêu cầu bản đồ nền bên thứ ba.
