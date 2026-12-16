# HỒ SƠ NGHIÊN CỨU SỬ HỌC VÀ KIỂM CHỨNG NGUỒN TƯ LIỆU
**Dự án:** Đại Việt Sử Đồ — Bản đồ Lịch sử Việt Nam (Dự án mã nguồn mở, phi lợi nhuận)  
**Phiên bản dữ liệu:** 2.2.0 (Tổng kiểm toán link nguồn trực tiếp và đối chiếu 34 tỉnh/TP sau 01/7/2025: 2026-12-16)  
**Phạm vi nghiên cứu:** `data/eras.json` (13 giai đoạn), `data/campaigns.json` (7 chiến dịch: 938–1975), `data/places.json` (33 địa danh cổ – kim), `data/provinces.json` (63 tỉnh, thành trước 01/7/2025 và 34 tỉnh, thành từ 01/7/2025).

---

## 1. Quy chuẩn Biên khảo và Kiểm chứng Sử liệu

1. **Văn phong biên khảo sử học**: Sử dụng ngôn ngữ điềm đạm, cô đọng, khách quan bằng dữ kiện đã kiểm chứng; không dùng từ ngữ tán tụng cảm tính hay suy diễn ngoài sử liệu.
2. **Minh bạch học thuật với các mốc có nhiều giả thuyết**:
   - **Thời đại Hùng Vương – Văn Lang**: Trình bày song song niên đại chính sử truyền thống (*Đại Việt Sử Ký Toàn Thư*, Ngoại kỷ Q.I: 2879 TCN) và niên đại khảo cổ học gắn với văn hóa Đông Sơn (khoảng thế kỷ VII – II TCN).
   - **Phạm vi lãnh thổ lịch sử**: Ghi chú rõ ranh giới các thời kỳ phong kiến mang tính minh họa khái quát theo sử liệu hành chính cổ, tách bạch với lớp tham chiếu biên giới quốc gia và chủ quyền biển đảo hiện đại của nước CHXHCN Việt Nam.
   - **Giai đoạn 1954–1975**: Ghi chính xác **Vĩ tuyến 17 (Sông Bến Hải)** là *giới tuyến quân sự tạm thời* theo Điều 6 Tuyên bố cuối cùng Hội nghị Genève (20/7/1954), không phải biên giới quốc gia hay lãnh thổ.
3. **Đối chiếu âm lịch – dương lịch và dịch thuật**:
   - Các chiến dịch trước thế kỷ XX ghi rõ cả ngày dương lịch và ngày âm lịch tương ứng (đặc biệt là Bạch Đằng 1288, Chi Lăng – Xương Giang 1427, Rạch Gầm – Xoài Mút 1785, Ngọc Hồi – Đống Đa Tết Kỷ Dậu 1789).
   - Khi đối chiếu tác phẩm chữ Hán, cần xác định riêng dịch giả và ấn bản. Danh sách sau là chỉ dẫn nghiên cứu, chưa phải hồ sơ cấp phép.

---

## 2. Bảng Đối chiếu 13 Giai đoạn Lịch sử (`data/eras.json`)

| STT | `eraId` | Giai đoạn | `geoFeatureId` | Phạm vi hành chính lịch sử minh họa | Nguồn chính đối chiếu |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | `van-lang-au-lac` | Văn Lang – Âu Lạc (TK VII – 179 TCN; sử cũ: 2879 TCN) | `vanlang_aulac` | Bắc Bộ đến Bắc Trung Bộ (~18.0°N, vùng sông Hồng – Mã – Cả tới Hoành Sơn) | *Đại Việt Sử Ký Toàn Thư* (Ngoại kỷ Q.I–II); Viện Sử học (T.1) |
| 2 | `bac-thuoc` | Bắc thuộc và Khởi nghĩa giành độc lập (179 TCN – 938) | `bac_thuoc` | Giao Chỉ – Giao Châu (Bắc Bộ tới Hoành Sơn ~17.95°N; ghi chú quận Nhật Nam xưa) | *Đại Việt Sử Ký Toàn Thư* (Ngoại kỷ Q.III–V); *Cương Mục* |
| 3 | `ngo-dinh-tien-le` | Ngô – Đinh – Tiền Lê (939 – 1009) | `ngo_dinh_tienle` | Đại Cồ Việt: biên giới Bắc đến Đèo Ngang / Hoành Sơn (~17.95°N) | *Đại Việt Sử Ký Toàn Thư* (Bản kỷ Q.I); UNESCO Tràng An – Hoa Lư |
| 4 | `ly` | Triều Lý (1009 – 1225) | `ly` | Mở mốc Nam Tiến 1069: tiếp nhận 3 châu Địa Lý, Ma Linh, Bố Chính (~16.85°N) | *Đại Việt Sử Ký Toàn Thư* (Bản kỷ Q.II–IV); UNESCO Thăng Long |
| 5 | `tran-ho` | Triều Trần và Triều Hồ (1226 – 1407) | `tran_ho` | Mốc 1306: châu Ô, châu Lý (Thuận Hóa đến Đèo Hải Vân ~16.15°N; chú thích mốc 1402 nhà Hồ) | *Đại Việt Sử Ký Toàn Thư* (Bản kỷ Q.V–VIII); UNESCO Thành Nhà Hồ |
| 6 | `le-so` | Triều Lê Sơ (1428 – 1527) | `le_so` | Mốc 1471: lập đạo thừa tuyên Quảng Nam đến Đèo Cù Mông (~13.55°N), bia Thạch Bi | *Đại Việt Sử Ký Toàn Thư* (Bản kỷ Q.X–XV); Viện Sử học (T.3) |
| 7 | `trinh-nguyen` | Nam – Bắc Triều và Trịnh – Nguyễn (1527 – 1788) | `dang_ngoai`, `dang_trong` | Giới tuyến Sông Gianh (~17.70°N); Đàng Trong mở rộng: 1611, 1653, 1693–1697, 1698, 1708, 1757 + Đội Hoàng Sa, Đội Bắc Hải | *Đại Nam Thực Lục Tiền Biên*; *Phủ Biên Tạp Lục* (1776); *Cương Mục* |
| 8 | `tay-son` | Triều đại Tây Sơn (1771 – 1802) | `tay_son` | Xóa bỏ giới tuyến Sông Gianh (1786); khu vực kiểm soát ổn định thời Quang Trung (Bắc Hà – Nam Trung Bộ ~11.0°N; chú thích 1786–1787 tại Gia Định) | *Hoàng Lê Nhất Thống Chí*; Viện Sử học (T.4) |
| 9 | `nguyen` | Triều Nguyễn (1802 – 1884) | `nguyen` | Thống nhất đất liền hình chữ S (quốc hiệu Việt Nam 1804); Gia Long (1816) và Minh Mạng (1833–1838) khẳng định chủ quyền Hoàng Sa – Vạn Lý Trường Sa | *Đại Nam Thực Lục Chính Biên*; *Châu bản triều Nguyễn* (UNESCO 2017); UNESCO Huế |
| 10 | `phap-thuoc` | Thời kỳ Pháp thuộc (1884 – 1945) | `phap_thuoc` | Ba kỳ Bắc – Trung – Nam; Nghị định 21/12/1933 (Trường Sa) và Dụ số 10 / Nghị định 15/6/1938 (Hoàng Sa) | Viện Sử học (T.6–9); Bộ Ngoại giao Việt Nam |
| 11 | `viet-nam-1945-1975` | 1945 – 1975 (Vĩ tuyến 17 và Thống nhất) | `vn_bac_1954`, `vn_nam_1954` | Giới tuyến quân sự tạm thời Vĩ tuyến 17 – Sông Bến Hải (~17.00°N) đến 30/4/1975 | Cổng TTĐT Chính phủ; Viện Sử học (T.10–14) |
| 12 | `vn-1975-2025` | CHXHCN Việt Nam (1975 – 6/2025, 63 tỉnh, thành) | `vn_hien_dai` (`pre63`) | Toàn vẹn đất liền cùng Quần đảo Hoàng Sa (TP. Đà Nẵng) và Quần đảo Trường Sa (tỉnh Khánh Hòa); Huế trở thành TP trực thuộc TW từ 01/01/2025 | Cổng TTĐT Chính phủ; Luật Biển Việt Nam 2012; NQ 175/2024/QH15 |
| 13 | `vn-2025-nay` | Sắp xếp 34 đơn vị hành chính cấp tỉnh (01/7/2025) | `vn_hien_dai` (`post34`) | 34 tỉnh, thành phố (6 TP trực thuộc TW + 28 tỉnh; 11 giữ nguyên, 23 hợp nhất) cùng Đặc khu Hoàng Sa (TP. Đà Nẵng) và Đặc khu Trường Sa (tỉnh Khánh Hòa) | Nghị quyết 202/2025/QH15 (12/6/2025); Nghị quyết 60-NQ/TW; Cổng TTĐT Chính phủ |

---

## 3. Bảng Đối chiếu 7 Chiến dịch Giữ nước và Thống nhất (`data/campaigns.json`)

| STT | `id` | Chiến dịch | Mốc thời gian cần đối chiếu (âm – dương lịch) | Chặng địa lý chính | Nguồn chính |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | `bach-dang-938` | Chiến thắng Bạch Đằng (938) | 937 – 939 (quyết chiến cuối năm 938) | Ái Châu → Thành Đại La → Cửa sông Bạch Đằng → Cổ Loa | *Đại Việt Sử Ký Toàn Thư* (Ngoại kỷ Q.V) |
| 2 | `nhu-nguyet-1077` | Kháng chiến chống Tống và Phòng tuyến Như Nguyệt | 1075 – 03/1077 (8/1 và 18/1/1077, phản công tháng 3/1077) | Thăng Long → Lạng Sơn → Phòng tuyến Như Nguyệt → Bờ Bắc (Mai Đình) → Cửa ải Bắc | *Đại Việt Sử Ký Toàn Thư* (Bản kỷ Q.III) |
| 3 | `bach-dang-1288` | Chiến dịch Bạch Đằng chống Nguyên – Mông | 01 – 04/1288 (Trúc Động 7/3 âm lịch = 8/4; Bạch Đằng 8/3 âm lịch = 9/4/1288) | Thăng Long → Vân Đồn → Vạn Kiếp → Trúc Động → Bãi cọc Bạch Đằng | *Đại Việt Sử Ký Toàn Thư* (Bản kỷ Q.V); Hà Văn Tấn – Phạm Thị Tâm |
| 4 | `chi-lang-xuong-giang-1427` | Chi Lăng – Xương Giang và Hội thề Đông Quan | 10 – 12/1427 (Chi Lăng 20/9 ÂL = 10/10; Cần Trạm 15/10; Phố Cát 18/10; Xương Giang 15/10 ÂL = 3/11; Hội thề Đông Quan 22/11 ÂL = 10/12/1427) | Bồ Đề → Ải Chi Lăng → Cần Trạm – Phố Cát → Thành Xương Giang → Đông Quan | *Đại Việt Sử Ký Toàn Thư* (Bản kỷ Q.X); *Bình Ngô đại cáo* |
| 5 | `quang-trung-1789` | Chiến dịch Ngọc Hồi – Đống Đa của Quang Trung | 12/1788 – 01/1789 (Phú Xuân 25/11 ÂL = 22/12/1788; Nghệ An 29/11 ÂL = 26/12; Tam Điệp 20 Chạp = 15/1/1789; Hà Hồi đêm mùng 3 Tết = 28/1; Ngọc Hồi – Đống Đa & Thăng Long mùng 5 Tết Kỷ Dậu = 30/1/1789) | Phú Xuân → Nghệ An → Tam Điệp → Hà Hồi → Ngọc Hồi – Đống Đa → Thăng Long | *Hoàng Lê Nhất Thống Chí* (Hồi 14); Viện Sử học |
| 6 | `dien-bien-phu-1954` | Chiến dịch Điện Biên Phủ | 13/03/1954 – 07/05/1954 (56 ngày đêm; 3 đợt; Đồi A1 30/3 – sáng 7/5; bắt sống De Castries 17h30 ngày 7/5/1954) | Tuần Giáo → Sở chỉ huy Mường Phăng → Him Lam → Đồi A1 → Hầm De Castries | Cổng TTĐT Chính phủ; Bảo tàng Lịch sử Quốc gia |
| 7 | `mua-xuan-1975` | Tổng tiến công và Nổi dậy Mùa Xuân 1975 | 04/03 – 30/04/1975 (Buôn Ma Thuột 10–11/3; Huế 26/3; Đà Nẵng 29/3; Xuân Lộc 9–21/4; Dinh Độc Lập 11h30 ngày 30/4/1975) | Buôn Ma Thuột → Huế → Đà Nẵng → Xuân Lộc → Dinh Độc Lập (Sài Gòn) | Cổng TTĐT Chính phủ; Bảo tàng Lịch sử Quốc gia |

---

## 4. Kiểm chứng 33 Địa danh Cổ – Kim và Trích dẫn Văn học / Sử liệu (`data/places.json`)

- **Phân bố địa lý và hệ quy chiếu**: Toàn bộ 33 địa danh phủ đều từ cực Bắc (Ải Nam Quan – Hữu Nghị `21.972°B`, Tân Trào `21.777°B`, Phong Châu – Đền Hùng `21.368°B`) qua Bắc Bộ, Trung Bộ (bổ sung Thành Điện Hải `16.076°B`), Tây Nguyên, Nam Bộ tới cực Nam đất liền (Đất Mũi – Cà Mau `8.625°B`) và biển đảo (**Quần đảo Hoàng Sa**, **Quần đảo Trường Sa**, Côn Đảo, Phú Quốc). Tất cả tuân thủ chuẩn WGS84 `[lng, lat]` trong phạm vi `103.016°Đ – 113.800°Đ`, `8.625°B – 21.972°B`.
- **Danh mục đọc thêm, không kèm bản sao**:
  - *Chiếu dời đô* (Lý Thái Tổ, 1010): bản dịch Hán–Việt Viện Khoa học Xã hội Việt Nam (*Đại Việt Sử Ký Toàn Thư*, Bản kỷ Q.II).
  - *Quốc tộ* (Thiền sư Pháp Thuận): nguyên tác phiên âm Hán–Việt và bản dịch thơ Đoàn Thăng (*Thiền Uyển Tập Anh*).
  - *Nam quốc sơn hà* (1077): phiên âm Hán–Việt theo *Đại Việt Sử Ký Toàn Thư* và bản dịch thơ Trần Trọng Kim (*Việt Nam Sử Lược*).
  - *Hịch tướng sĩ* (Trần Quốc Tuấn, ~1285): bản dịch Hán–Việt phổ biến trong SGK Ngữ văn – Viện Văn học.
  - *Bạch Đằng giang phú* (Trương Hán Siêu): bản dịch thơ Đông Châu Nguyễn Hữu Tiến, Bùi Văn Nguyên chỉnh lý.
  - *Bình Ngô đại cáo* (Nguyễn Trãi, 1428): bản dịch Hán–Việt của Ngô Tất Tố.
  - *Phủ Biên Tạp Lục* (Lê Quý Đôn, 1776): bản dịch Hán–Việt Viện Sử học Việt Nam (Quyển II và IV).
  - *Hiệu dụ tướng sĩ* (Quang Trung, 1788): trích theo Hoa Bằng (*Quang Trung Anh hùng dân tộc*) và Bảo tàng Lịch sử Quốc gia.
  - *Tuyên ngôn Độc lập* (2/9/1945) và lời căn dặn tại Đền Hùng (19/9/1954), Lán Nà Nưa (8/1945): nguyên văn theo *Hồ Chí Minh Toàn tập* và Cổng TTĐT Chính phủ.
  - Tác phẩm cận – hiện đại gồm *Chạy giặc*, *Đập đá ở Côn Lôn*, *Hoan hô chiến sĩ Điện Biên*, *Mũi Cà Mau* và *Lời gọi bên sông*. Về tên bài và các phiên bản của Lê Bá Dương, xem [phỏng vấn tác giả](https://www.qdnd.vn/phong-su-dieu-tra/phong-su/ky-uc-quang-tri-lua-va-hoa-tiep-theo-va-het-449643).
  - Chỉ giữ thông tin thư mục cho 34 mục đọc thêm. Việc trích dẫn hoặc cấp phép lại cần được xét riêng theo [quy định của dự án](LEGAL_AND_SOVEREIGNTY.md).

---

## 5. Hồ sơ Chứng cứ Chủ quyền Hoàng Sa và Trường Sa

1. **Thế kỷ XVII – XVIII (Chúa Nguyễn)**: *Toản Tập Thiên Nam Tứ Chí Lộ Đồ Thư* (Đỗ Bá, 1686) và *Phủ Biên Tạp Lục* (Lê Quý Đôn, 1776) ghi chép cụ thể việc tổ chức **Đội Hoàng Sa** (70 suất dân xã An Vĩnh) và **Đội Bắc Hải** hằng năm ra khai thác, đo đạc, tuần tra Hoàng Sa và Trường Sa.
2. **Thế kỷ XIX (Triều Nguyễn)**:
   - *Đại Nam Thực Lục Chính Biên* chép sự kiện vua Gia Long (1816) phái thủy quân ra Hoàng Sa xác lập chủ quyền; vua Minh Mạng (1833–1838) sai dựng miếu, trồng cây, cắm mốc bài gỗ (suất đội Phạm Hữu Nhật, 1836).
   - *Đại Nam Nhất Thống Toàn Đồ* (1838) thể hiện rõ **"Hoàng Sa"** và **"Vạn Lý Trường Sa"** thuộc lãnh thổ Đại Nam.
   - **Châu bản triều Nguyễn** (UNESCO công nhận Di sản Tư liệu Thế giới ngày 30/10/2017) lưu giữ nhiều văn bản hành chính gốc có ngự phê mực son về quản lý Hoàng Sa – Trường Sa.
3. **Thế kỷ XX – Nay**:
   - Nghị định số 4762-CP ngày 21/12/1933 của Thống đốc Nam Kỳ nhập quần đảo Trường Sa vào tỉnh Bà Rịa; Dụ số 10 ngày 30/3/1938 của vua Bảo Đại và Nghị định ngày 15/6/1938 lập đơn vị hành chính Hoàng Sa thuộc tỉnh Thừa Thiên.
   - Cần phân biệt hồ sơ xác lập, thực thi chủ quyền lãnh thổ với các quy định về vùng biển theo UNCLOS 1982. Xem [phạm vi của Công ước](https://docs.pca-cpa.org/2016/07/PH-CN-20160712-Award.pdf#page=23). Từ ngày 01/7/2025, hai huyện đảo chuyển đổi mô hình tổ chức thành **Đặc khu Hoàng Sa** (trực thuộc TP. Đà Nẵng) và **Đặc khu Trường Sa** (trực thuộc tỉnh Khánh Hòa).

---

## 5B. Đối chiếu Địa giới Hành chính 63 ↔ 34 (`data/provinces.json`)

- **Căn cứ pháp lý**: **Nghị quyết số 202/2025/QH15** ngày 12/6/2025 của Quốc hội khóa XV về việc sắp xếp đơn vị hành chính cấp tỉnh (vận hành từ 01/7/2025), **Nghị quyết số 60-NQ/TW** ngày 12/4/2025 của Ban Chấp hành Trung ương Đảng khóa XIII (xác định nơi đặt trung tâm chính trị – hành chính), và **Nghị quyết số 175/2024/QH15** (Thành phố Huế trực thuộc Trung ương từ 01/01/2025).
- **Tổng quan cấu trúc**:
  - **Trước 01/7/2025 (`preMerger63`)**: 63 đơn vị (6 TP trực thuộc Trung ương gồm Hà Nội, Huế, Hải Phòng, Đà Nẵng, TP. Hồ Chí Minh, Cần Thơ và 57 tỉnh).
  - **Tại ngày 01/7/2025 (`postMerger34`)**: 34 đơn vị (6 TP trực thuộc Trung ương và 28 tỉnh), bao gồm **11 địa phương không thực hiện sắp xếp** (Khoản 24 Điều 1: Hà Nội, Huế, Cao Bằng, Điện Biên, Hà Tĩnh, Lai Châu, Lạng Sơn, Nghệ An, Quảng Ninh, Thanh Hóa, Sơn La) và **23 tỉnh, thành phố mới hợp nhất từ 52 tỉnh, thành phố cũ** (Khoản 1 đến Khoản 23 Điều 1).
- **Kiểm chứng số liệu** — Diện tích và dân số 23 đơn vị hợp nhất khớp trực tiếp [Điều 1 Nghị quyết 202/2025/QH15](https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/6/202qh.signed.pdf). Đối với 11 đơn vị không thực hiện sắp xếp (Khoản 24 Điều 1 Nghị quyết 202/2025/QH15), số liệu diện tích và quy mô dân số (gồm dân số thường trú và tạm trú quy đổi) tổng hợp theo Hồ sơ Đề án sắp xếp đơn vị hành chính cấp tỉnh năm 2025 của Bộ Nội vụ / Chính phủ. Các đặc khu biển đảo trọng yếu được đối chiếu trực tiếp với các Nghị quyết ngày 16/6/2025 của Ủy ban Thường vụ Quốc hội: [1659/NQ-UBTVQH15 (Đà Nẵng — Đặc khu Hoàng Sa)](https://vanban.chinhphu.vn/?pageid=27160&docid=213991), [1667/NQ-UBTVQH15 (Khánh Hòa — Đặc khu Trường Sa)](https://vanban.chinhphu.vn/?pageid=27160&docid=213979), [1685/NQ-UBTVQH15 (TP. Hồ Chí Minh — Đặc khu Côn Đảo)](https://vanban.chinhphu.vn/?pageid=27160&docid=214007), [1654/NQ-UBTVQH15 (An Giang — Đặc khu Phú Quốc)](https://vanban.chinhphu.vn/?pageid=27160&docid=214010). Lưu ý 7 địa phương mới có trung tâm chính trị – hành chính đặt tại tỉnh lỵ không trùng tên tỉnh mới: Lào Cai (tại Yên Bái cũ), Bắc Ninh (tại Bắc Giang cũ), Quảng Trị (tại Đồng Hới – Quảng Bình cũ), Gia Lai (tại Quy Nhơn – Bình Định cũ), Tây Ninh (tại Tân An – Long An cũ), Đồng Tháp (tại Mỹ Tho – Tiền Giang cũ), An Giang (tại Rạch Giá – Kiên Giang cũ).

---

## 6. Danh mục Tài liệu Tham khảo Chính thống

### 6.1. Chính sử, Thư tịch cổ và Công trình Nghiên cứu (Bản in học thuật)
- Ngô Sĩ Liên và các sử thần triều Lê, *Đại Việt Sử Ký Toàn Thư*, bản dịch Viện Khoa học Xã hội Việt Nam, NXB Khoa học Xã hội.
- Quốc sử quán triều Nguyễn, *Khâm Định Việt Sử Thông Giám Cương Mục*, bản dịch Viện Sử học Việt Nam, NXB Giáo dục.
- Quốc sử quán triều Nguyễn, *Đại Nam Thực Lục* (Tiền Biên và Chính Biên), bản dịch Viện Sử học Việt Nam, NXB Giáo dục.
- Quốc sử quán triều Nguyễn, *Đại Nam Nhất Thống Chí*, bản dịch Viện Sử học Việt Nam, NXB Thuận Hóa.
- Lê Quý Đôn (1776), *Phủ Biên Tạp Lục*, bản dịch Viện Sử học Việt Nam, NXB Khoa học Xã hội.
- Trịnh Hoài Đức, *Gia Định Thành Thông Chí*.
- Ngô gia văn phái, *Hoàng Lê Nhất Thống Chí*.
- Viện Sử học (Viện Hàn lâm KHXH Việt Nam), *Lịch sử Việt Nam* (15 tập, NXB Khoa học Xã hội, 2017).
- Hà Văn Tấn – Phạm Thị Tâm, *Kháng chiến chống xâm lược Nguyên Mông thế kỷ XIII*, NXB Khoa học Xã hội.

### 6.2. Văn bản Pháp luật và Hồ sơ Di sản Trực tuyến (URL trực tiếp đã kiểm chứng)
- [Nghị quyết số 202/2025/QH15 ngày 12/6/2025 của Quốc hội khóa XV (PDF bản ký chính thức)](https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/6/202qh.signed.pdf) — Sắp xếp đơn vị hành chính cấp tỉnh (63 → 34).
- [Nghị quyết số 60-NQ/TW ngày 12/4/2025 (Cổng Xây dựng chính sách, pháp luật — Chính phủ)](https://xaydungchinhsach.chinhphu.vn/du-kien-ten-goi-cac-don-vi-hanh-chinh-cap-tinh-moi-sau-sap-nhap-hop-nhat-119250414065709871.htm) — Tên gọi và trung tâm chính trị – hành chính 34 tỉnh, thành phố.
- [Danh sách 3.321 đơn vị hành chính cấp xã tại 34 tỉnh, thành phố sau sắp xếp (Chính phủ)](https://xaydungchinhsach.chinhphu.vn/danh-sach-3321-don-vi-hanh-chinh-cap-xa-tai-34-tinh-thanh-sau-sap-xep-sap-nhap-119250710102358656.htm).
- [Nghị quyết số 175/2024/QH15 ngày 30/11/2024](https://vanban.chinhphu.vn/?pageid=27160&docid=211916) — Thành lập Thành phố Huế trực thuộc Trung ương.
- [Nghị quyết số 1659/NQ-UBTVQH15 ngày 16/6/2025](https://vanban.chinhphu.vn/?pageid=27160&docid=213991) — ĐVHC cấp xã TP. Đà Nẵng (Đặc khu Hoàng Sa).
- [Nghị quyết số 1667/NQ-UBTVQH15 ngày 16/6/2025](https://vanban.chinhphu.vn/?pageid=27160&docid=213979) — ĐVHC cấp xã tỉnh Khánh Hòa (Đặc khu Trường Sa).
- [Nghị quyết số 1685/NQ-UBTVQH15 ngày 16/6/2025](https://vanban.chinhphu.vn/?pageid=27160&docid=214007) — ĐVHC cấp xã TP. Hồ Chí Minh (Đặc khu Côn Đảo).
- [Nghị quyết số 1654/NQ-UBTVQH15 ngày 16/6/2025](https://vanban.chinhphu.vn/?pageid=27160&docid=214010) — ĐVHC cấp xã tỉnh An Giang (Đặc khu Phú Quốc).
- [Luật Biển Việt Nam số 18/2012/QH13 ngày 21/6/2012](https://vanban.chinhphu.vn/?pageid=27160&docid=163056).
- [Châu bản triều Nguyễn — UNESCO Memory of the World (2017)](https://www.unesco.org/en/memory-world/imperial-archives-nguyen-dynasty-1802-1945).
- [Tín ngưỡng thờ cúng Hùng Vương ở Phú Thọ — UNESCO Intangible Cultural Heritage (2012)](https://ich.unesco.org/en/RL/worship-of-hung-kings-in-phu-th-00735).
- [Không gian Văn hóa Cồng chiêng Tây Nguyên — UNESCO Intangible Cultural Heritage (2005/2008)](https://ich.unesco.org/en/RL/space-of-gong-culture-00120).
- UNESCO World Heritage Centre: [Cố đô Huế](https://whc.unesco.org/en/list/678/), [Đô thị cổ Hội An](https://whc.unesco.org/en/list/948/), [Hoàng thành Thăng Long](https://whc.unesco.org/en/list/1328/), [Thành Nhà Hồ](https://whc.unesco.org/en/list/1358/), [Quần thể Tràng An – Hoa Lư](https://whc.unesco.org/en/list/1438/).
