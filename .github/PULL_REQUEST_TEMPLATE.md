## Tóm tắt thay đổi
- Mô tả ngắn gọn nội dung thêm mới hoặc chỉnh sửa:
- Issue liên quan (nếu có): `#...`

## Danh sách kiểm tra bắt buộc (Gatekeeper Checklist)

### 1. Chủ quyền lãnh thổ & Chính sách Zero Nine-Dash Line
- [ ] **Không** thêm bất kỳ URL bản đồ nền / tile server bên thứ ba nào (Google Maps, OSM tiles, Mapbox, Carto, Amap, Baidu...).
- [ ] **Không** chứa bất kỳ đường nét, tọa độ hay chú thích nào liên quan đến "Đường lưỡi bò" phi pháp.
- [ ] Bảo đảm hiển thị đầy đủ, rõ ràng đất liền hình chữ S, **Quần đảo Hoàng Sa (TP. Đà Nẵng)**, **Quần đảo Trường Sa (tỉnh Khánh Hòa)** và danh xưng **BIỂN ĐÔNG**.

### 2. Sử liệu, Tọa độ & Văn phong biên khảo
- [ ] 100% dữ liệu sử liệu mới/chỉnh sửa có trường `sources` cụ thể từ nguồn kiểm chứng được (chính sử, Viện Sử học, cơ quan Nhà nước, bảo tàng, UNESCO).
- [ ] Văn phong khách quan, cô đọng; không để lại `TODO`, `TBD`, `placeholder` hay ngôn từ phô trương.
- [ ] Tệp JSON hợp lệ UTF-8; mọi tọa độ tuân thủ chuẩn WGS84 theo đúng thứ tự `[lng, lat]`.

### 3. Kiểm thử & Giấy phép
- [ ] Đã chạy thử cục bộ trên trình duyệt, không phát sinh lỗi Console hoặc HTTP 404.
- [ ] Đồng ý phát hành phần mã nguồn đóng góp theo **MIT License** và phần dữ liệu/tài liệu theo **CC BY-SA 4.0**.
