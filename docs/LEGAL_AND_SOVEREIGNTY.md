# TIÊU CHUẨN PHÁP LÝ, CHỦ QUYỀN LÃNH THỔ & QUẢN TRỊ CỘNG ĐỒNG
**Dự án:** Đại Việt Sử Đồ — Bản đồ Lịch sử Việt Nam (Dự án mã nguồn mở phi lợi nhuận)  
**Phạm vi áp dụng:** Bắt buộc đối với toàn bộ mã nguồn, dữ liệu địa lý, cơ sở dữ liệu sử liệu, giao diện hiển thị và mọi đóng góp cộng đồng.

---

## 1. Quy chuẩn Thể hiện Chủ quyền Lãnh thổ Việt Nam

**Trạng thái kiểm toán pháp lý (cập nhật 16/12/2026) — Đủ điều kiện pháp lý phát hành công khai mã nguồn mở phi thương mại trên GitHub Pages.** Toàn bộ dữ liệu GADM và trích đoạn văn học còn nguy cơ bản quyền đã được gỡ bỏ hoàn toàn. Lớp nền đất liền quốc gia, vùng lân cận nền và đa giác 34 tỉnh/thành phố sau sắp xếp 01/7/2025 sử dụng trực tiếp dữ liệu chuyển đổi từ **Bản đồ hành chính Việt Nam 2025, tỷ lệ 1:9.000.000 (`HCVN_9tr_2025`)** do Trung tâm Biên giới và Địa giới · Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam (Bộ Nông nghiệp và Môi trường) công bố theo giấy phép **[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)**. Lớp 63 tỉnh trước sắp xếp giữ ở dạng tra cứu danh sách theo văn bản quy phạm pháp luật trong khi chờ VNSDI cấp quyền dữ liệu vector.

Cơ sở pháp lý đối chiếu trực tiếp:
- [Luật Đo đạc và bản đồ (VBHN 70/VBHN-VPQH)](https://chinhphu.vn/?docid=217343&pageid=27160) — Điều 18 và Điều 49 về thể hiện đường biên giới quốc gia, chủ quyền lãnh thổ và xuất bản bản đồ.
- [Quy định kỹ thuật 103/2026/VBHN-TT-BNNMT](https://vanban.chinhphu.vn/?docid=220164&orggroupid=4&pageid=27160) — Quy định kỹ thuật thành lập, cập nhật bộ bản đồ chuẩn biên giới quốc gia và thể hiện đường biên giới quốc gia, chủ quyền lãnh thổ.
- [Luật Biển Việt Nam số 18/2012/QH13](https://vanban.chinhphu.vn/default.aspx?pageid=27160&docid=163056) — Quy định về các vùng biển, đảo, Quần đảo Hoàng Sa và Quần đảo Trường Sa thuộc chủ quyền Việt Nam.

### 1.1. Các thành phần địa lý bắt buộc
Mọi góc nhìn tổng thể và lớp bản đồ nền phải thể hiện đầy đủ, đúng vị trí và đúng danh xưng:
1. **Đất liền Việt Nam** theo đường biên giới quốc gia và đường bờ biển hình chữ S thực tế (hệ tọa độ WGS84 `[lng, lat]`).
2. **Quần đảo Hoàng Sa** (Đặc khu Hoàng Sa, TP. Đà Nẵng, Việt Nam; trước 01/7/2025 là huyện Hoàng Sa) — hiển thị rõ nhóm đảo chính kèm nhãn khẳng định chủ quyền Việt Nam.
3. **Quần đảo Trường Sa** (Đặc khu Trường Sa, tỉnh Khánh Hòa, Việt Nam; trước 01/7/2025 là huyện Trường Sa) — hiển thị rõ các đảo/bãi tiêu biểu kèm nhãn khẳng định chủ quyền Việt Nam.
4. **Danh xưng vùng biển chuẩn mực**: Hiển thị trang trọng, độc lập tên **BIỂN ĐÔNG** (`sublabel: ""`, không gắn phụ chú dễ gây hiểu chưa chuẩn xác về mặt pháp lý quốc tế đối với toàn vùng biển), cùng **Vịnh Bắc Bộ** và **Vịnh Thái Lan**. Không sử dụng các tên gọi sai lệch chủ quyền.
5. **Các đảo ven bờ tiêu biểu**: Phú Quốc, Côn Đảo, Bạch Long Vĩ, Cát Bà, Lý Sơn, Cù Lao Chàm, Phú Quý đúng tọa độ địa lý.

### 1.2. Chính sách Zero Nine-Dash Line (Loại trừ tuyệt đối "Đường lưỡi bò")
- Nghiêm cấm mọi hình ảnh, đường nét, tọa độ hoặc chú thích liên quan đến "Đường lưỡi bò" / "Đường chín đoạn" / "Đường mười đoạn" phi pháp dưới mọi hình thức.
- **Không sử dụng dịch vụ bản đồ nền (basemap / tile server) bên thứ ba**: Không nhúng Google Maps, OpenStreetMap tiles công cộng, Mapbox, Carto, ArcGIS Online, Baidu hay Amap do rủi ro thay đổi nhãn địa danh hoặc sai lệch chủ quyền ngoài tầm kiểm soát.
- **Kiến trúc bản đồ vector cục bộ**:
  - Toàn bộ hình học địa lý lưu tại `data/vietnam-geo.json` và `data/provinces-34-mae.json`, hiển thị trực tiếp bằng SVG nội bộ.
  - Lớp đất liền lân cận (`neighbors`) chỉ làm nền định vị trung tính, không xâm phạm vùng tọa độ Hoàng Sa – Trường Sa và không gắn nhãn sai chủ quyền.
  - Khung bản đồ tổng thể (`101.0°E–118.2°E`, `6.2°N–24.0°N`) bao trọn đất liền cùng hai quần đảo Hoàng Sa và Trường Sa, kèm nút nhảy nhanh và khung định vị rõ ràng.

---

## 2. Phân biệt Phạm vi Hành chính Lịch sử & Chủ quyền Quốc gia Hiện đại

Để vừa trung thực với thư tịch cổ vừa chuẩn mực về chủ quyền hiện đại, áp dụng năm nguyên tắc sau:

1. **Tách bạch lớp nền hiện đại và lớp lịch sử**:
   - Đường biên giới đất liền hiện đại của nước CHXHCN Việt Nam cùng **Quần đảo Hoàng Sa** và **Quần đảo Trường Sa** phải được kiểm tra trên toàn cảnh để tránh bị che khuất.
   - Các lớp tô màu theo 13 giai đoạn chỉ minh họa khái quát phạm vi hành chính và tiến trình mở cõi qua từng triều đại.
2. **Không vẽ ranh giới cổ đại tùy tiện**:
   - Các đa giác trong `historicalTerritories` được cắt ước lệ trên lớp đất liền hiện đại dựa trên các mốc lịch sử (Đèo Ngang, Sông Gianh, Đèo Hải Vân, Đèo Cù Mông, Sông Bến Hải...), không vẽ khối lơ lửng ngoài biển hay lấn sang lãnh thổ nước khác thiếu căn cứ.
   - Giao diện luôn chú thích rõ ranh giới thời phong kiến mang tính minh họa ước lệ theo sử liệu.
3. **Diễn đạt chính xác giai đoạn 1954–1975 (Vĩ tuyến 17)**:
   - Ghi rõ **Vĩ tuyến 17 (Sông Bến Hải)** là *giới tuyến quân sự tạm thời* theo Điều 6 Tuyên bố cuối cùng của Hiệp định Genève năm 1954, không phải biên giới quốc gia hay biên giới chính trị, chấm dứt khi đất nước thống nhất năm 1975.
4. **Ghi nhận trung thực quá trình xác lập và thực thi chủ quyền biển đảo**:
   - Phản ánh mạch lạc các mốc sử liệu xác thực từ Đội Hoàng Sa, Đội Bắc Hải thời chúa Nguyễn (*Phủ Biên Tạp Lục*), hoạt động đo đạc, cắm mốc, lập bia và vẽ *Đại Nam Nhất Thống Toàn Đồ* thời Gia Long – Minh Mạng (*Đại Nam Thực Lục*, Châu bản triều Nguyễn) đến quản lý hành chính hiện nay của Nhà nước CHXHCN Việt Nam.
5. **Quy chuẩn lớp đối chiếu địa giới hành chính cấp tỉnh 63 ↔ 34 (Từ 01/7/2025)**:
   - Dữ liệu đối chiếu trước và sau sắp xếp đơn vị hành chính cấp tỉnh (63 tỉnh, thành phố → 34 tỉnh, thành phố) căn cứ theo [Nghị quyết số 202/2025/QH15 ngày 12/6/2025](https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/6/202qh.signed.pdf), [Nghị quyết số 175/2024/QH15 về thành lập TP. Huế trực thuộc Trung ương](https://chinhphu.vn/?docid=211916&pageid=27160), [Nghị quyết 60-NQ/TW](https://xaydungchinhsach.chinhphu.vn/du-kien-ten-goi-cac-don-vi-hanh-chinh-cap-tinh-moi-sau-sap-nhap-hop-nhat-119250414065709871.htm) và [Danh mục 3.321 đơn vị hành chính cấp xã tại 34 tỉnh, thành từ 01/7/2025](https://xaydungchinhsach.chinhphu.vn/danh-sach-3321-don-vi-hanh-chinh-cap-xa-tai-34-tinh-thanh-sau-sap-xep-sap-nhap-119250710102358656.htm).
   - **34 đơn vị sau sắp xếp**: hiển thị đa giác tương tác (`data/provinces-34-mae.json`) chuyển đổi từ bản đồ CC BY 4.0 của Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam; phục vụ mục đích tra cứu giáo dục – trực quan hóa, không thay thế bản đồ hành chính pháp lý chính thức.
   - **63 tỉnh trước sắp xếp**: chỉ giữ dạng danh sách đối chiếu hợp pháp theo Nghị quyết 202/2025/QH15 (không sử dụng đa giác GADM hoặc nguồn không rõ quyền phân phối lại) trong khi chờ phản hồi đăng ký dữ liệu từ VNSDI.
   - Thể hiện rõ đơn vị hành chính biển đảo từ 01/7/2025: **Đặc khu Hoàng Sa** (TP. Đà Nẵng) và **Đặc khu Trường Sa** (tỉnh Khánh Hòa).

---

## 3. Tiêu chuẩn Kiểm chứng Sử liệu, Văn phong & Tọa độ

### 3.1. Nguồn dẫn & Văn phong biên khảo
- Mọi giai đoạn (`data/eras.json`), địa danh (`data/places.json`), chiến dịch (`data/campaigns.json`) và đơn vị hành chính (`data/provinces.json`) bắt buộc có nguồn cụ thể, đối chiếu được.
- **Quy tắc dẫn liên kết**: Với tài liệu pháp lý, cổng dữ liệu mở hoặc bài viết chính thống trực tuyến, phải dẫn **URL trực tiếp** tới đúng văn bản/bài viết đã kiểm chứng sống (không dẫn link trang chủ chung chung). Với sách in chính sử không có bản điện tử chính thống ổn định, chỉ ghi trích dẫn thư mục học thuật đầy đủ (tên sách, tác giả/cơ quan biên soạn, NXB, tập/quyển).
- **Nhóm nguồn ưu tiên**:
  1. Chính sử và thư tịch cổ: *Đại Việt Sử Ký Toàn Thư*, *Khâm Định Việt Sử Thông Giám Cương Mục*, *Đại Nam Thực Lục*, *Đại Nam Nhất Thống Chí*, *Phủ Biên Tạp Lục*, *Lịch Triều Hiến Chương Loại Chí*, *Việt Nam Sử Lược*.
  2. Công trình học thuật và cơ quan Nhà nước: Viện Sử học Việt Nam, Bảo tàng Lịch sử Quốc gia, Cổng Thông tin điện tử Chính phủ, Bộ Ngoại giao, Bộ Nông nghiệp và Môi trường (Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam), Cục Di sản văn hóa.
  3. Hồ sơ di sản và tư liệu khảo cổ được thẩm định (UNESCO).
- **Văn phong biên khảo chuẩn mực**: Điềm đạm, khách quan, cô đọng bằng dữ kiện thực; tránh ngôn từ tán tụng sáo rỗng, phô trương hoặc lặp khuôn mẫu.
- **Minh bạch với giả thuyết học thuật**: Niên đại cổ sử như thời Văn Lang cần nêu song song mốc chính sử truyền thống (2879 TCN) và mốc khảo cổ học văn hóa Đông Sơn (khoảng thế kỷ VII–II TCN).
- **Không chấp nhận dữ liệu tạm**: Không để lại `TODO`, `TBD`, `placeholder`, `demo` hay trích dẫn sai nguyên văn.

### 3.2. Quy chuẩn tọa độ & địa danh
- Tọa độ chuẩn WGS84 theo thứ tự `[lng, lat]` (kinh độ trước, vĩ độ sau), nằm trong phạm vi `102.0°E–117.5°E` và `7.0°N–23.5°N`.
- Địa danh cổ gắn với đúng triều đại/thời kỳ và đối chiếu rõ tên gọi, đơn vị hành chính hiện đại (34 tỉnh/TP sau 01/7/2025).

---

## 4. Hồ sơ quyền sử dụng và quyền phân phối

| Nhóm dữ liệu / tài nguyên | Căn cứ pháp lý & Giấy phép | Trạng thái tuân thủ trong bản phát hành |
|---|---|---|
| Mã nguồn và nội dung tự biên soạn (`index.html`, `css/`, `js/`, `eras.json`, `campaigns.json`, `docs/`) | [LICENSE](../LICENSE): MIT cho mã nguồn; [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) cho nội dung gốc đủ quyền | Hợp pháp công khai. Sự kiện, mốc năm lịch sử là dữ kiện thực tế; phần diễn đạt tóm tắt do dự án tự biên soạn. Mục đích phi lợi nhuận của dự án không đặt thêm hạn chế ngoài điều khoản MIT / CC BY-SA 4.0. |
| [Bản đồ hành chính Việt Nam 2025, tỷ lệ 1:9.000.000 (`HCVN_9tr_2025`)](https://dulieu.mae.gov.vn/downloads/01a17658-5a97-763b-a0d0-a94a6c720c35) | Trung tâm Biên giới và Địa giới · Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam (Bộ Nông nghiệp và Môi trường) công bố theo **[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)** | Hợp pháp công khai. Đã trích xuất lớp 34 tỉnh đất liền và lớp nền quốc gia/lân cận qua [build-mae-geo.py](../scripts/build-mae-geo.py) sang `data/provinces-34-mae.json` và `data/vietnam-geo.json`, tuân thủ đủ 4 nghĩa vụ CC BY 4.0 (xem mục 4.1). |
| Số liệu 63 ↔ 34 đơn vị hành chính (`data/provinces.json`) | [Điều 15 Luật Sở hữu trí tuệ](https://vanban.chinhphu.vn/?classid=2629&docid=219876&orggroupid=1&pageid=27160) (văn bản quy phạm pháp luật không thuộc đối tượng bảo hộ quyền tác giả); [Nghị quyết 202/2025/QH15](https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/6/202qh.signed.pdf); [Nghị quyết 175/2024/QH15](https://chinhphu.vn/?docid=211916&pageid=27160) | Hợp pháp công khai. Đã đối chiếu số liệu cả 23 đơn vị hợp nhất và 11 đơn vị giữ nguyên; đa giác 63 tỉnh cũ chờ phản hồi từ VNSDI. |
| Danh mục đọc thêm trong `data/places.json` (`literature`) | [Luật Sở hữu trí tuệ, Điều 25](https://vanban.chinhphu.vn/?classid=2629&docid=219876&orggroupid=1&pageid=27160) | Hợp pháp công khai. Chỉ lưu thông tin thư mục (`title`, `author`, `source`), đã gỡ bỏ hoàn toàn trích đoạn nguyên văn tác phẩm/bản dịch; được kiểm tra tự động bởi `scripts/check-data.py`. |
| Các đảo, sông, vùng lịch sử ước lệ và tuyến chiến dịch | 7 đảo ven bờ trích trực tiếp từ `HCVN_9tr_2025` (CC BY 4.0); 13 tuyến sông lịch sử (3 sông chính tham chiếu Natural Earth 1:10m Public Domain, còn lại lược đồ WGS84); 14 vùng lịch sử gắn cờ `isSchematicHistorical: true` | Hợp pháp công khai. Tách bạch rõ với ranh giới hành chính pháp lý hiện đại; tiếp tục đối chiếu nếu nhận được bộ vector chính thức từ VNSDI. |
| Natural Earth 1:10m (bản nghiên cứu trước) | [Điều khoản Natural Earth (Public Domain)](https://www.naturalearthdata.com/about/terms-of-use/) | Đã thay lớp `mainland` và `neighbors` trong `vietnam-geo.json` bằng dữ liệu `HCVN_9tr_2025` (CC BY 4.0) để đồng bộ biên giới quốc gia và 34 tỉnh; `scripts/build-geo.py` chỉ lưu trữ lịch sử nghiên cứu, không đóng gói lên GitHub Pages. |
| GADM 4.1 ADM1 | [Giấy phép GADM](https://gadm.org/license.html) yêu cầu xin phép trước để phân phối lại | **Đã gỡ bỏ hoàn toàn** `data/provinces-geo.json` và mọi dữ liệu GADM khỏi ứng dụng; `scripts/build-provinces-geo.py` đã bị vô hiệu hóa và không đóng gói lên GitHub Pages (`_site/`). |
| Phông chữ và lưu trữ web | Google Fonts (`Be Vietnam Pro`, `Cormorant Garamond` — SIL OFL 1.1); [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) | Hợp pháp công khai. Không đóng gói tệp phông vào repo; có phông hệ thống dự phòng khi ngoại tuyến. Đã thông báo minh bạch việc GitHub Pages ghi nhận IP truy cập trong `data/legal.json`. |

### 4.1. Kiểm tra đủ 4 nghĩa vụ giấy phép CC BY 4.0 đối với `HCVN_9tr_2025`
1. **Ghi tên tác phẩm và cơ quan phát hành**: *Bản đồ hành chính Việt Nam 2025, tỷ lệ 1:9.000.000 (`HCVN_9tr_2025`)* — Trung tâm Biên giới và Địa giới · Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam (Bộ Nông nghiệp và Môi trường).
2. **Dẫn liên kết trực tiếp tới trang bộ dữ liệu và giấy phép**:
   - Trang bộ dữ liệu gốc trên Cổng dữ liệu mở của Bộ: `https://dulieu.mae.gov.vn/downloads/01a17658-5a97-763b-a0d0-a94a6c720c35` (tệp PDF 1.737.279 byte, SHA-256 `8caa80f799a05960f6343f1e93a77e55997d0e3933bbf2e2f66f5a51289d2cf9`).
   - Liên kết giấy phép: `https://creativecommons.org/licenses/by/4.0/`.
3. **Mô tả rõ các chỉnh sửa kỹ thuật đã thực hiện**: Trích xuất lớp địa phận 34 tỉnh/thành trên đất liền và lớp nền quốc gia/lân cận từ tệp PDF vector gốc; chuyển đổi từ hệ tọa độ trang in VN-2000 Lambert Conformal Conic sang hệ WGS84 `[lng, lat]`, gán mã định danh theo Nghị quyết 202/2025/QH15, giản lược đỉnh và tính tọa độ nhãn cho SVG.
4. **Tuyên bố không hàm ý chứng thực (No-endorsement)**: Việc sử dụng và ghi công nguồn theo giấy phép CC BY 4.0 **không hàm ý** Bộ Nông nghiệp và Môi trường hay Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam chứng thực, tài trợ hay xác nhận dự án Đại Việt Sử Đồ.

### 4.2. Đối chiếu hai tệp PDF nguồn ngày 16/12/2026
- **Cổng dữ liệu mở Bộ Nông nghiệp và Môi trường (`HCVN_9tr_2025-mae.pdf`)**: 1.737.279 byte, SHA-256 `8caa80f799a05960f6343f1e93a77e55997d0e3933bbf2e2f66f5a51289d2cf9`, giữ nguyên lớp vector địa phận 34 đơn vị; đã lưu bằng chứng trang nguồn và hộp thoại giấy phép CC BY 4.0 ngoài kho. Đây là nguồn chính thức được dùng để sinh `data/provinces-34-mae.json` và đồng bộ `data/vietnam-geo.json`.
- **[PDF công khai trên VNSDI](https://vnsdi.mae.gov.vn/downloads/hcvn_9tr_2025.pdf)**: 548.586 byte, SHA-256 `b6fdc91566943f0e966c2a5605d396bd4600a450f67c16895cf5b0b1e45b3c28` — chỉ chứa ảnh raster 1240 × 1754, không dùng thay bản vector của Cổng dữ liệu mở Bộ.
- **Lưu ý phạm vi địa giới 63 tỉnh cũ**: Chưa có bộ đa giác 63 tỉnh trước sắp xếp do cơ quan trong nước công bố kèm giấy phép phân phối lại phù hợp; không dùng bản đồ 2025 để suy ngược ranh giới thời kỳ khác và giữ nguyên đề nghị đăng ký qua VNSDI (xem [docs/VNSDI.md](VNSDI.md)).

---

## 5. Quy trình trước khi công bố & Tiếp nhận phản ánh

1. Với từng nguồn mới, ghi rõ chủ thể quyền, URL trực tiếp trang dữ liệu/văn bản, ấn bản/phiên bản, ngày truy cập, giấy phép, mô tả chỉnh sửa, nghĩa vụ ghi công và phạm vi phân phối. Giữ riêng giấy tờ có thông tin cá nhân ngoài kho công khai.
2. Kiểm tra riêng quyền sao chép, chỉnh sửa và phân phối lại đối với cả tệp tải xuống. Nếu chưa rõ quyền, chỉ dẫn liên kết và không đưa bản sao vào kho, kể cả qua Issue hoặc PR.
3. Đối chiếu biên giới, biển đảo (Đặc khu Hoàng Sa, Đặc khu Trường Sa, Biển Đông), nhãn và vị trí trên toàn cảnh và nhiều kích thước màn hình.
4. Chạy `python -B scripts/check-data.py` và kiểm thử trên trình duyệt trước mỗi bản phát hành; workflow `.github/workflows/pages.yml` tự động chạy `scripts/check-data.py` và chỉ đóng gói `_site/` (`index.html`, `.nojekyll`, `css/`, `js/`, `data/`) khi xuất bản lên GitHub Pages.
5. Khi phát hiện nghi vấn về chủ quyền hoặc bản quyền, ghi nhận đường dẫn và phiên bản liên quan, ưu tiên xử lý mức cao nhất (P0), tạm ngừng phân phối phần bị nghi vấn để đối chiếu và ghi quyết định công khai.
