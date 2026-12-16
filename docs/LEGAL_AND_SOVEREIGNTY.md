# TIÊU CHUẨN PHÁP LÝ, CHỦ QUYỀN LÃNH THỔ & QUẢN TRỊ CỘNG ĐỒNG
**Dự án:** Đại Việt Sử Đồ — Bản đồ Lịch sử Việt Nam (Dự án mã nguồn mở phi lợi nhuận)  
**Phạm vi áp dụng:** Bắt buộc đối với toàn bộ mã nguồn, dữ liệu địa lý, cơ sở dữ liệu sử liệu, giao diện hiển thị và mọi đóng góp cộng đồng.

---

## 1. Quy chuẩn Thể hiện Chủ quyền Lãnh thổ Việt Nam

Dự án tuân thủ **Luật Đo đạc và Bản đồ số 27/2018/QH14 (năm 2018)**, **Nghị định 27/2019/NĐ-CP**, **Luật Biển Việt Nam số 18/2012/QH13** và hướng dẫn trình bày bản đồ hành chính của Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam.

### 1.1. Các thành phần địa lý bắt buộc
Mọi góc nhìn tổng thể và lớp bản đồ nền phải thể hiện đầy đủ, đúng vị trí và đúng danh xưng:
1. **Đất liền Việt Nam** theo đường biên giới quốc gia và đường bờ biển hình chữ S thực tế (hệ tọa độ WGS84 `[lng, lat]`).
2. **Quần đảo Hoàng Sa** (Đặc khu Hoàng Sa, TP. Đà Nẵng, Việt Nam; trước 01/7/2025 là huyện Hoàng Sa) — hiển thị rõ nhóm đảo chính kèm nhãn khẳng định chủ quyền Việt Nam.
3. **Quần đảo Trường Sa** (Đặc khu Trường Sa, tỉnh Khánh Hòa, Việt Nam; trước 01/7/2025 là huyện Trường Sa) — hiển thị rõ các đảo/bãi tiêu biểu kèm nhãn khẳng định chủ quyền Việt Nam.
4. **Danh xưng vùng biển chuẩn mực**: Hiển thị trang trọng, độc lập tên **BIỂN ĐÔNG** (không kèm phụ chú dễ gây hiểu chưa chuẩn xác về mặt pháp lý quốc tế đối với toàn bộ vùng biển), cùng **Vịnh Bắc Bộ** và **Vịnh Thái Lan**. Không sử dụng các tên gọi sai lệch chủ quyền.
5. **Các đảo ven bờ tiêu biểu**: Phú Quốc, Côn Đảo, Bạch Long Vĩ, Cát Bà, Lý Sơn, Cù Lao Chàm, Phú Quý đúng tọa độ địa lý.

### 1.2. Chính sách Zero Nine-Dash Line (Loại trừ tuyệt đối "Đường lưỡi bò")
- Nghiêm cấm mọi hình ảnh, đường nét, tọa độ hoặc chú thích liên quan đến "Đường lưỡi bò" / "Đường chín đoạn" / "Đường mười đoạn" phi pháp dưới mọi hình thức.
- **Không sử dụng dịch vụ bản đồ nền (basemap / tile server) bên thứ ba**: Không nhúng Google Maps, OpenStreetMap tiles công cộng, Mapbox, Carto, ArcGIS Online, Baidu hay Amap do rủi ro thay đổi nhãn địa danh hoặc sai lệch chủ quyền ngoài tầm kiểm soát.
- **Kiến trúc bản đồ vector cục bộ**:
  - Toàn bộ hình học địa lý lưu tại `data/vietnam-geo.json` và hiển thị bằng SVG nội bộ.
  - Lớp đất liền lân cận (`neighbors`) chỉ làm nền định vị trung tính, không xâm phạm vùng tọa độ Hoàng Sa – Trường Sa và không gắn nhãn sai chủ quyền.
  - Khung bản đồ tổng thể (`101.0°E–118.2°E`, `6.2°N–24.0°N`) bao trọn đất liền cùng hai quần đảo Hoàng Sa và Trường Sa, kèm nút nhảy nhanh và khung định vị rõ ràng.

---

## 2. Phân biệt Phạm vi Hành chính Lịch sử & Chủ quyền Quốc gia Hiện đại

Để vừa trung thực với thư tịch cổ vừa chuẩn mực về chủ quyền hiện đại, toàn bộ nội dung bản đồ tuân thủ bốn nguyên tắc sau:

1. **Tách bạch lớp nền hiện đại và lớp lịch sử**:
   - Đường biên giới đất liền hiện đại của nước CHXHCN Việt Nam cùng **Quần đảo Hoàng Sa** và **Quần đảo Trường Sa** luôn là lớp tham chiếu chuẩn, không bị che khuất hay thay thế.
   - Các lớp tô màu theo 13 giai đoạn chỉ minh họa khái quát phạm vi hành chính và tiến trình mở cõi qua từng triều đại.
2. **Không vẽ ranh giới cổ đại tùy tiện**:
   - Các đa giác trong `historicalTerritories` được cắt khớp theo đường bờ biển và biên giới thực tế của Việt Nam dựa trên các mốc lịch sử (Đèo Ngang, Sông Gianh, Đèo Hải Vân, Đèo Cù Mông, Sông Bến Hải...), không vẽ khối lơ lửng ngoài biển hay lấn sang lãnh thổ nước khác thiếu căn cứ.
   - Giao diện luôn chú thích rõ ranh giới thời phong kiến mang tính ước lệ theo sử liệu.
3. **Diễn đạt chính xác giai đoạn 1954–1975 (Vĩ tuyến 17)**:
   - Ghi rõ **Vĩ tuyến 17 (Sông Bến Hải)** là *giới tuyến quân sự tạm thời* theo Điều 6 Tuyên bố cuối cùng của Hiệp định Genève năm 1954, không phải biên giới quốc gia hay biên giới chính trị, chấm dứt khi đất nước thống nhất năm 1975.
4. **Ghi nhận trung thực quá trình xác lập và thực thi chủ quyền biển đảo**:
   - Phản ánh mạch lạc các mốc sử liệu xác thực từ Đội Hoàng Sa, Đội Bắc Hải thời chúa Nguyễn (*Phủ Biên Tạp Lục*), hoạt động đo đạc, cắm mốc, lập bia và vẽ *Đại Nam Nhất Thống Toàn Đồ* thời Gia Long – Minh Mạng (*Đại Nam Thực Lục*, Châu bản triều Nguyễn) đến quản lý hành chính hiện nay của Nhà nước CHXHCN Việt Nam.
5. **Quy chuẩn lớp đối chiếu địa giới hành chính cấp tỉnh 63 ↔ 34 (Từ 01/7/2025)**:
   - Dữ liệu đối chiếu trước và sau sắp xếp đơn vị hành chính cấp tỉnh (63 tỉnh, thành phố → 34 tỉnh, thành phố) căn cứ theo **Nghị quyết số 202/2025/QH15 ngày 12/6/2025 của Quốc hội khóa XV** (vận hành chính thức từ ngày 01/7/2025) cùng các nguồn thống kê chính thống của cơ quan Nhà nước.
   - Ranh giới cấp tỉnh hiển thị trong `data/provinces-geo.json` được tổng hợp từ nguồn mở cục bộ (không tile ngoài, không yếu tố đường lưỡi bò) phục vụ mục đích tra cứu lịch sử – giáo dục trực quan, **không thay thế bản đồ hành chính pháp lý chính thức** của cơ quan Nhà nước có thẩm quyền.
   - Đảm bảo thể hiện rõ liên kết đơn vị hành chính biển đảo đối với Quần đảo Hoàng Sa (TP. Đà Nẵng) và Quần đảo Trường Sa (tỉnh Khánh Hòa) theo đúng quy định hiện hành.

---

## 3. Tiêu chuẩn Kiểm chứng Sử liệu, Văn phong & Tọa độ

### 3.1. Nguồn dẫn & Văn phong biên khảo
- Mọi giai đoạn (`data/eras.json`), địa danh (`data/places.json`), chiến dịch (`data/campaigns.json`) và trích dẫn văn học bắt buộc có trường `sources` cụ thể, đối chiếu được.
- **Nhóm nguồn ưu tiên**:
  1. Chính sử và thư tịch cổ: *Đại Việt Sử Ký Toàn Thư*, *Khâm Định Việt Sử Thông Giám Cương Mục*, *Đại Nam Thực Lục*, *Đại Nam Nhất Thống Chí*, *Phủ Biên Tạp Lục*, *Lịch Triều Hiến Chương Loại Chí*, *Việt Nam Sử Lược*.
  2. Công trình học thuật và cơ quan Nhà nước: Viện Sử học Việt Nam, Bảo tàng Lịch sử Quốc gia, Cổng Thông tin điện tử Chính phủ, Bộ Ngoại giao, Bộ Tài nguyên và Môi trường (Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam), Cục Di sản văn hóa.
  3. Hồ sơ di sản và tư liệu khảo cổ được thẩm định (UNESCO).
- **Văn phong biên khảo chuẩn mực**: Điềm đạm, khách quan, cô đọng bằng dữ kiện thực; tránh ngôn từ tán tụng sáo rỗng, phô trương hoặc lặp khuôn mẫu.
- **Minh bạch với giả thuyết học thuật**: Niên đại cổ sử như thời Văn Lang cần nêu song song mốc chính sử truyền thống (2879 TCN) và mốc khảo cổ học văn hóa Đông Sơn (khoảng thế kỷ VII–II TCN).
- **Không chấp nhận dữ liệu tạm**: Không để lại `TODO`, `TBD`, `placeholder`, `demo` hay trích dẫn sai nguyên văn.

### 3.2. Quy chuẩn tọa độ & địa danh
- Tọa độ chuẩn WGS84 theo thứ tự `[lng, lat]` (kinh độ trước, vĩ độ sau), nằm trong phạm vi `102.0°E–117.5°E` và `7.0°N–23.5°N`.
- Địa danh cổ gắn với đúng triều đại/thời kỳ và đối chiếu rõ tên gọi, đơn vị hành chính hiện nay.

---

## 4. Bản quyền Trích dẫn Văn học & Chính sách Dữ liệu Mở

### 4.1. Trích dẫn văn học và thư tịch cổ
- Các tác phẩm cổ – trung đại và văn kiện lịch sử trọng đại (*Chiếu Dời Đô*, *Nam Quốc Sơn Hà*, *Hịch Tướng Sĩ*, *Bạch Đằng Giang Phú*, *Bình Ngô Đại Cáo*, *Tuyên ngôn Độc lập 1945*...) thuộc **Phạm vi Công cộng (Public Domain)** hoặc trích dẫn hợp pháp cho mục đích giáo dục, nghiên cứu phi thương mại theo **Điều 25 Luật Sở hữu trí tuệ Việt Nam**.
- Với tác phẩm chữ Hán sử dụng bản dịch tiếng Việt phổ biến, luôn ghi rõ tên tác giả gốc, ghi chú bản dịch và nguồn ấn bản đối chiếu.

### 4.2. Giấy phép kép (Mã nguồn mở & Dữ liệu mở)
- **Mã nguồn** (`index.html`, `css/`, `js/`, `scripts/`): Phát hành theo **MIT License**.
- **Dữ liệu sử liệu và tài liệu biên soạn** (`data/`, `docs/`): Phát hành theo **Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)**.
- **Dữ liệu hình học nền**: Xây dựng từ dữ liệu Natural Earth (Public Domain) đã lọc sạch yếu tố sai lệch và hiệu đính tọa độ biển đảo theo chuẩn Việt Nam.

---

## 5. Cổng Kiểm duyệt (Gatekeeper Checklist) Trước Khi Phát Hành

| STT | Hạng mục kiểm duyệt | Tiêu chí bắt buộc |
| :-: | :--- | :--- |
| 1 | Zero Nine-Dash Line & Cục bộ | 0 URL tile bản đồ bên thứ ba; 0 đường nét hoặc nhãn sai chủ quyền trong mã nguồn và JSON. |
| 2 | Hiển thị Chủ quyền chuẩn | Đầy đủ đất liền chữ S, Quần đảo Hoàng Sa (TP. Đà Nẵng), Quần đảo Trường Sa (tỉnh Khánh Hòa), nhãn `BIỂN ĐÔNG` độc lập. |
| 3 | Khớp dữ liệu địa lý – lịch sử | 100% `geoFeatureId` và `ghostFromGeoId` trong `data/eras.json` khớp với `historicalTerritories` trong `data/vietnam-geo.json`. |
| 4 | Sử liệu, địa giới 63 ↔ 34 & nguồn dẫn | 13 giai đoạn, 33 địa danh, 7 chiến dịch, đủ 63/63 tỉnh cũ và 34/34 đơn vị mới (`data/provinces.json`, `data/provinces-geo.json`) đều có căn cứ rõ ràng từ chính sử và Nghị quyết 202/2025/QH15; văn phong biên khảo chuẩn mực, không placeholder. |
| 5 | Tọa độ WGS84 | Mọi tọa độ đúng thứ tự `[lng, lat]`, đúng vị trí địa lý thực tế tại Việt Nam. |
| 6 | Pháp lý & Tiếp nhận góp ý | UI nạp đủ `data/legal.json`, hiển thị tuyên bố chủ quyền, giấy phép mở và luồng gửi góp ý bắt buộc nguồn (kèm biểu mẫu GitHub Issues). |

---

## 6. Tiếp nhận Phản hồi & Ưu tiên Xử lý

Cộng đồng có thể gửi góp ý qua biểu mẫu tích hợp trên giao diện, qua **GitHub Issues** (`.github/ISSUE_TEMPLATE/`) hoặc Pull Request theo `CONTRIBUTING.md`. Mọi phản ánh liên quan đến **chủ quyền lãnh thổ Việt Nam** được ưu tiên kiểm tra và xử lý ở mức cao nhất (P0).
