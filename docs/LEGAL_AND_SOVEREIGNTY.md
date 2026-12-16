# TIÊU CHUẨN PHÁP LÝ, CHỦ QUYỀN LÃNH THỔ & QUẢN TRỊ CỘNG ĐỒNG
**Dự án:** Đại Việt Sử Đồ — Bản đồ Lịch sử Việt Nam (Dự án mã nguồn mở phi lợi nhuận)  
**Phạm vi áp dụng:** Bắt buộc đối với toàn bộ mã nguồn, dữ liệu địa lý, cơ sở dữ liệu sử liệu, giao diện hiển thị và mọi đóng góp cộng đồng.

---

## 1. Quy chuẩn Thể hiện Chủ quyền Lãnh thổ Việt Nam

**Trạng thái ngày 16/12/2026 — Phiên bản xem trước trực tuyến phục vụ đăng ký sử dụng dữ liệu VNSDI.** Đã gỡ bỏ hoàn toàn GADM và các đoạn trích văn bản; nền đất liền, vùng lân cận nền và 34 tỉnh/thành sau sắp xếp 01/7/2025 sử dụng trực tiếp dữ liệu trích xuất từ bản đồ tỷ lệ 1:9.000.000 (`CC BY 4.0`) của Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam. Lớp đa giác 63 tỉnh trước sắp xếp giữ ở dạng tra cứu danh sách trong khi chờ VNSDI cấp quyền. Kiểm tra kỹ thuật và lời miễn trừ không thay thế việc thẩm định chính thức khi sử dụng ở quy mô phát hành chính thức.

Đối chiếu Điều 18 và 49 của [Luật Đo đạc và bản đồ, VBHN 70/VBHN-VPQH](https://chinhphu.vn/?docid=217343&pageid=27160) và [quy định kỹ thuật hợp nhất 103/2026/VBHN-TT-BNNMT](https://vanban.chinhphu.vn/?docid=220164&orggroupid=4&pageid=27160). Khi sản phẩm thuộc phạm vi điều chỉnh, phải dùng bản đồ chuẩn biên giới quốc gia hoặc nguồn do cơ quan có thẩm quyền cung cấp cho khu vực chưa có bản đồ chuẩn theo quy định. Cần xác định cả quyền công bố dữ liệu số và yêu cầu đối với hình thức xuất bản cụ thể.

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

Để vừa trung thực với thư tịch cổ vừa chuẩn mực về chủ quyền hiện đại, áp dụng năm nguyên tắc sau:

1. **Tách bạch lớp nền hiện đại và lớp lịch sử**:
   - Đường biên giới đất liền hiện đại của nước CHXHCN Việt Nam cùng **Quần đảo Hoàng Sa** và **Quần đảo Trường Sa** phải được kiểm tra trên toàn cảnh để tránh bị che khuất.
   - Các lớp tô màu theo 13 giai đoạn chỉ minh họa khái quát phạm vi hành chính và tiến trình mở cõi qua từng triều đại.
2. **Không vẽ ranh giới cổ đại tùy tiện**:
   - Các đa giác trong `historicalTerritories` được ước lệ bằng phép cắt lớp đất liền hiện đại dựa trên các mốc lịch sử (Đèo Ngang, Sông Gianh, Đèo Hải Vân, Đèo Cù Mông, Sông Bến Hải...), không vẽ khối lơ lửng ngoài biển hay lấn sang lãnh thổ nước khác thiếu căn cứ.
   - Giao diện cần chú thích rõ ranh giới thời phong kiến mang tính ước lệ theo sử liệu.
3. **Diễn đạt chính xác giai đoạn 1954–1975 (Vĩ tuyến 17)**:
   - Ghi rõ **Vĩ tuyến 17 (Sông Bến Hải)** là *giới tuyến quân sự tạm thời* theo Điều 6 Tuyên bố cuối cùng của Hiệp định Genève năm 1954, không phải biên giới quốc gia hay biên giới chính trị, chấm dứt khi đất nước thống nhất năm 1975.
4. **Ghi nhận trung thực quá trình xác lập và thực thi chủ quyền biển đảo**:
   - Phản ánh mạch lạc các mốc sử liệu xác thực từ Đội Hoàng Sa, Đội Bắc Hải thời chúa Nguyễn (*Phủ Biên Tạp Lục*), hoạt động đo đạc, cắm mốc, lập bia và vẽ *Đại Nam Nhất Thống Toàn Đồ* thời Gia Long – Minh Mạng (*Đại Nam Thực Lục*, Châu bản triều Nguyễn) đến quản lý hành chính hiện nay của Nhà nước CHXHCN Việt Nam.
5. **Quy chuẩn lớp đối chiếu địa giới hành chính cấp tỉnh 63 ↔ 34 (Từ 01/7/2025)**:
   - Dữ liệu đối chiếu trước và sau sắp xếp đơn vị hành chính cấp tỉnh (63 tỉnh, thành phố → 34 tỉnh, thành phố) căn cứ theo **Nghị quyết số 202/2025/QH15 ngày 12/6/2025 của Quốc hội khóa XV** (vận hành chính thức từ ngày 01/7/2025) cùng các nguồn thống kê chính thống của cơ quan Nhà nước.
   - Chỉ tra cứu danh sách theo [Nghị quyết 202/2025/QH15](https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/6/202qh.signed.pdf). Văn bản về sắp xếp đơn vị không cấp quyền sử dụng đa giác địa giới của bên thứ ba.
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

## 4. Hồ sơ quyền sử dụng và quyền phân phối

| Nhóm | Căn cứ, phạm vi | Quyết định trong bản nghiên cứu |
|---|---|---|
| Mã và nội dung tự biên soạn | [LICENSE](../LICENSE), MIT cho mã, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) cho nội dung gốc đủ quyền | Cần lưu xác nhận của tác giả. Mục đích phi lợi nhuận của dự án không đặt thêm hạn chế cho người nhận. |
| Natural Earth 1:10m (bản nghiên cứu trước) | [Điều khoản Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) | Đã thay lớp `mainland` và `neighbors` trong `vietnam-geo.json` bằng dữ liệu trích xuất từ `HCVN_9tr_2025` (`CC BY 4.0`) của Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam để đồng bộ biên giới và 34 tỉnh. |
| [HCVN_9tr_2025](https://dulieu.mae.gov.vn/downloads/01a17658-5a97-763b-a0d0-a94a6c720c35) của Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam | PDF mẫu do Trung tâm Biên giới và Địa giới thành lập năm 2025, công bố theo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Đã dùng [build-mae-geo.py](../scripts/build-mae-geo.py) chuyển hệ tọa độ VN-2000 Lambert Conformal Conic → WGS84 xuất `data/provinces-34-mae.json` (34 tỉnh/TP) và đồng bộ nền `data/vietnam-geo.json`. Đã ghi công, dẫn liên kết gốc, liên kết giấy phép và mô tả rõ phần chuyển đổi. |
| Các đảo, sông, vùng lịch sử ước lệ và tuyến sự kiện | Xem chú giải nguồn trong `vietnam-geo.json`, `places.json`, `campaigns.json` | Phục vụ minh họa học tập lịch sử – giáo dục, tách bạch với ranh giới hành chính pháp lý hiện đại; tiếp tục đối chiếu bổ sung nếu nhận được bộ vector chính thức từ VNSDI. |
| GADM 4.1 ADM1, kể cả bản giản lược, gộp, chuyển định dạng | [Giấy phép GADM](https://gadm.org/license.html) yêu cầu xin phép trước để phân phối lại | Đã gỡ bỏ hoàn toàn khỏi ứng dụng, dữ liệu và quy trình dựng (`provinces-geo.json`). Không sử dụng lại. |
| Danh sách 63 ↔ 34 & số liệu 11 đơn vị giữ nguyên | [Nghị quyết 202](https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/6/202qh.signed.pdf), Điều 1 và 2; Hồ sơ Đề án sắp xếp ĐVHC cấp tỉnh năm 2025 (Bộ Nội vụ / Cổng TTĐT Chính phủ) | Đã ghi rõ căn cứ pháp lý và nguồn thống kê cho cả 23 đơn vị hợp nhất và 11 đơn vị giữ nguyên; đa giác 63 tỉnh cũ chờ phản hồi từ VNSDI. |
| Thơ, văn, bản dịch, tài liệu bảo tàng | [Luật Sở hữu trí tuệ, Điều 25](https://vanban.chinhphu.vn/?classid=2629&docid=219876&orggroupid=1&pageid=27160) quy định điều kiện của ngoại lệ trích dẫn | Giữ thư mục, bỏ nội dung trích. Xét riêng nguyên tác, dịch giả và ấn bản. Ngoại lệ trích dẫn không trao quyền cấp phép lại cho người khác. |
| Phông chữ và lưu trữ | Trang gọi Google Fonts. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) có ghi nhận IP khi truy cập. | Không đóng gói tệp phông. Nếu lưu cục bộ về sau, phải kiểm tra và kèm giấy phép phù hợp. |

### 4.1. Đối chiếu hai PDF ngày 16/12/2026

- **Cổng dữ liệu Bộ** — 1.737.279 byte, SHA-256 `8caa80f799a05960f6343f1e93a77e55997d0e3933bbf2e2f66f5a51289d2cf9`. Đã lưu bằng chứng trang nguồn và hộp thoại giấy phép ngoài kho. Bản thử giữ toàn trang gốc, thêm 34 vùng chọn theo lớp địa phận trên đất liền và danh sách theo Nghị quyết 202. Dùng tọa độ trang in. Không suy ra địa giới pháp lý từ vị trí nhãn chữ hay dùng tọa độ SVG như kinh, vĩ độ.
- **[PDF công khai trên VNSDI](https://vnsdi.mae.gov.vn/downloads/hcvn_9tr_2025.pdf)** — 548.586 byte, SHA-256 `b6fdc91566943f0e966c2a5605d396bd4600a450f67c16895cf5b0b1e45b3c28`. Lần kiểm tra này chỉ có ảnh 1240 × 1754 với thông tin tham chiếu địa lý. Không dùng thay bản vector của Bộ.
- **Dựng lại bản nội bộ** — Với Python 3.10+, pypdf, pypdfium2 và Pillow, chạy `python -B scripts/preview-mae.py "đường-dẫn-ngoài-kho/HCVN_9tr_2025-mae.pdf"`. Tạo hoặc cập nhật `doi-chieu-34.html` cạnh PDF. Chỉ dùng đúng tệp đã kiểm tra. Khi tệp thay đổi phải xác minh lại thứ tự vùng và quyền sử dụng.
- **Trước khi tích hợp** — Đối chiếu từng vùng với mã đơn vị, nguồn chuẩn biên giới và phạm vi biển đảo. Xác nhận yêu cầu áp dụng cho sản phẩm cụ thể. Chưa tìm thấy bộ đa giác 63 tỉnh trước sắp xếp do cơ quan trong nước công bố kèm quyền phân phối phù hợp. Không dùng bản đồ 2025 để suy ngược ranh giới thời kỳ khác.

## 5. Quy trình trước khi công bố

1. Với từng nguồn mới, lưu trong hồ sơ thay đổi tên chủ thể quyền, liên kết gốc, ấn bản hoặc phiên bản, ngày truy cập, giấy phép hoặc bằng chứng cấp quyền, phần chỉnh sửa, nghĩa vụ ghi công và phạm vi phân phối. Giữ riêng giấy tờ có thông tin cá nhân.
2. Kiểm tra riêng quyền sao chép, chỉnh sửa và phân phối lại cả tệp tải xuống. Nếu chưa rõ, chỉ dẫn nguồn và không đưa bản sao vào kho, kể cả qua Issue hoặc PR.
3. Đối chiếu biên giới, biển đảo, nhãn và vị trí với nguồn chuẩn. Lưu căn cứ và kết quả theo phiên bản. Kiểm tra toàn cảnh trên điện thoại, máy tính bảng và máy tính, nhất là 390×844, 768×1024, 1280×720 và 1366×768.
4. Chạy `python -B scripts/check-data.py` và thử tra cứu trên trình duyệt. Kiểm tra này phát hiện một số lỗi đã biết, không xác nhận tính hợp pháp hoặc tính chính xác của từng nguồn.
5. Khi còn mục chưa được xác minh, tạm dừng công bố bản đồ. Chỉ khôi phục quy trình phát hành có chọn lọc sau khi người phụ trách chốt hồ sơ và phạm vi được phép. Xem [xử lý bản công khai cũ](GITHUB_LAUNCH.md).

Khi phát hiện nghi vấn về quyền, ghi nhận đường dẫn và phiên bản liên quan, ngừng phân phối phần bị nghi vấn, đối chiếu với chủ thể quyền và ghi quyết định vào nhật ký. Không đăng lại tài liệu bị phản ánh trong Issue công khai.
