# PROJECT_MEMORY.md — Nhật ký Kiến trúc & Bàn giao Liên phiên (Antigravity ↔ Codex)

> **Mục đích tệp này**: Tài liệu sống ghi nhận trạng thái hiện tại, quy ước kỹ thuật bất biến và lịch sử các phiên xây dựng/review dự án **Đại Việt Sử Đồ (`Vietnam-Historical-Map`)** để mọi IDE (Antigravity, Codex, VS Code...) và mọi AI model tiếp nhận đều nắm nhanh bối cảnh mà không cần đọc quét lại toàn bộ mã nguồn.
>
> **Quy tắc cập nhật**: Sau mỗi phiên chỉnh sửa có ý nghĩa (thêm tính năng, sửa bug, đổi schema dữ liệu, thay đổi cấu hình phát hành), cập nhật ngắn gọn 2 mục: **[1. Tóm tắt Trạng thái Hiện tại]** và thêm một mục mới vào đầu **[5. Nhật ký Các Phiên Build & Review]**.

---

## 1. Tóm tắt Trạng thái Hiện tại (Cập nhật: 2026-12-17)

- **Tên dự án**: Đại Việt Sử Đồ — Bản đồ Lịch sử Việt Nam (`Vietnam-Historical-Map`)
- **GitHub** — Đã triển khai [5616465](https://github.com/kico9669/Vietnam-Historical-Map/commit/5616465c82fdb55c0585f7d585035110da2fc9f8). Nhánh `main` yêu cầu pull request và `build` thành công trên mã đã cập nhật với nhánh chính, kể cả với quản trị viên. Chặn ép ghi đè và xóa nhánh. Không bắt buộc người thứ hai duyệt.
- **Tra cứu** — 64 sự kiện trong 13 giai đoạn. Có thể tìm tên hoặc năm và sao chép liên kết đến đúng sự kiện. 18 mục bổ sung có liên kết nguồn riêng. Đã gỡ ảnh xem trước chia sẻ `og-map` (chỉ giữ thẻ `og:title/description/url` + `twitter:card=summary`) và bỏ đường dẫn máy cục bộ khỏi `scripts/build-mae-geo.py`.
- **Tài khoản dự án** — `kico9669`. Dùng tên này cho liên kết Pages, kho mã, biểu mẫu góp ý và cấu hình Git cục bộ.
- **Kho GitHub**: `https://github.com/kico9669/Vietnam-Historical-Map`
- **Website trực tuyến (GitHub Pages)**: `https://kico9669.github.io/Vietnam-Historical-Map/` (workflow `.github/workflows/pages.yml` đã tách sạch thành 2 job `build` [`actions/checkout@v7`, `scripts/check-data.py`, đóng gói `_site/`, `actions/configure-pages@v6`, `actions/upload-pages-artifact@v5` kèm `include-hidden-files: true`] và `deploy` [`needs: build`, `actions/deploy-pages@v5`] — an toàn cho PR không cần quyền `pages: write`).
- **Ưu tiên cao nhất trong mọi phiên** — Kiểm tra quyền sử dụng, chỉnh sửa, công bố và phân phối lại trước khi đưa dữ liệu vào dự án. Không rõ quyền thì chỉ dẫn nguồn.
- **Mục đích** — Mã nguồn mở, phi lợi nhuận, chia sẻ kiến thức lịch sử Việt Nam phục vụ giáo dục. `MIT` cho mã đủ quyền, `CC BY-SA 4.0` cho nội dung gốc đủ quyền. Dữ liệu nền đất liền và 34 tỉnh/TP hiện dùng theo giấy phép `CC BY 4.0` từ Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam (đã ghi công đầy đủ).
- **Bản đồ 63 ↔ 34 · A + B công bố qua PR (`publish/pre63-reference-map`)**
  + **34 tỉnh, thành từ 01/7/2025** — Dùng đường bao của Bộ từ `HCVN_9tr_2025` (CC BY 4.0). Không đổi hình học trong phiên 17/12. Có thể bật nét đứt ranh cũ trong mục Lớp.
  + **63 tỉnh trước sắp xếp** — Tương tác ở trạng thái lớp tham khảo (kèm cảnh báo minh họa 2020). Chỉ đường nội bộ giữa các tỉnh sáp nhập lấy từ geoBoundaries năm 2020 (Government of Viet Nam, HDX, CC BY 3.0 IGO và phần xử lý CC BY 4.0). Tra cứu tên theo năm 2025. Lớp tham khảo chưa xác nhận địa giới đúng ngày 30/6/2025 hoặc các thời điểm trước đó.
  + **Số liệu 11 đơn vị giữ nguyên**: Đã bổ sung đầy đủ trích dẫn nguồn (Nghị quyết 202/2025/QH15 Khoản 24 Điều 1 & Hồ sơ Đề án sắp xếp ĐVHC cấp tỉnh năm 2025).
- **Điểm tiếp tục** — Merge PR `publish/pre63-reference-map` vào `main` để GitHub Pages cập nhật lớp 63 tỉnh tham khảo, sau đó gửi hồ sơ VNSDI ([docs/VNSDI.md](docs/VNSDI.md)) kèm link web công khai để xin dữ liệu vector chính thức đúng mốc thời điểm và đối chiếu biên giới, biển đảo. Xem [kết quả mục 4.4](docs/LEGAL_AND_SOVEREIGNTY.md#44-kết-quả-đối-chiếu-phát-hành-ngày-17122026).
- **Ngăn xếp kỹ thuật**: Thuần Web tĩnh (`HTML5` + `CSS3` + `ES Modules JS` + bản đồ `SVG` tự chiếu Mercator từ dữ liệu `JSON/GeoJSON` cục bộ). Không dùng framework nặng, không cần bước build Node để chạy ứng dụng.
- **Quy mô dữ liệu nghiên cứu, đã kiểm tra cấu trúc**:
  - `13` giai đoạn lịch sử (`data/eras.json`, `14` vùng lãnh thổ lịch sử `historicalTerritories` trong `data/vietnam-geo.json`).
  - `33` địa danh cổ – kim (`data/places.json`) kèm 34 mục thư mục đọc thêm (`title`, `author`, `source`).
  - `7` chiến dịch giữ nước & thống nhất (`data/campaigns.json`: 938, 1077, 1288, 1427, 1789, 1954, 1975).
  - `13` tuyến sông lịch sử (`data/vietnam-geo.json`).
  - `34` tỉnh/thành sau 01/7/2025 có bản đồ đa giác `CC BY 4.0` tương tác (`data/provinces-34-mae.json`) + `63 ↔ 34` tra cứu đầy đủ trong `data/provinces.json`.
- **Trạng thái Git và phát hành**
  - Đã loại tệp địa giới GADM khỏi lịch sử nhánh chính và xóa gói Pages cũ chứa tệp. Đường dẫn trực tiếp theo mã commit cũ vẫn trả HTTP 200 lúc kiểm tra. Tránh đẩy lại lịch sử từ bản sao cũ.
  - GitHub Actions chạy `scripts/check-data.py` trong bước `build` trước khi triển khai (`11` bài kiểm tra cục bộ có Shapely / `10` bài đạt + `1` bài bỏ qua trên GitHub Actions không có Shapely).
  - Toàn bộ liên kết nguồn trong `data/*.json`, `docs/*.md`, `README.md` và UI đã chuyển sang URL trực tiếp đã kiểm chứng HTTP 200 (0 link trang chủ chung chung); Modal Miễn trừ và bảng 34 tỉnh hiển thị rõ khối ghi công đủ 4 nghĩa vụ `CC BY 4.0` kèm liên kết trực tiếp `target="_blank" rel="noopener noreferrer"`.

---

## 2. Nguyên tắc Bất biến (Cấm vi phạm khi review/sửa code)

0. **Quyền sử dụng dữ liệu và tuân thủ pháp luật** — Lưu chủ thể quyền, nguồn trực tiếp, phiên bản, ngày đối chiếu, giấy phép, quyền chỉnh sửa và phân phối lại, yêu cầu ghi công. Phân biệt dữ kiện, lời biên soạn, bản dịch, hình học, ảnh và phông. Không tự xác nhận thay người đóng góp. Không coi kết quả kiểm thử là giấy chứng nhận hợp pháp.
1. **Chủ quyền lãnh thổ và bản đồ**
   - **TUYỆT ĐỐI KHÔNG** gọi map tile/basemap bên thứ ba (Google, OSM, Mapbox, Carto, Amap, Baidu...). Toàn bộ hình học bản đồ phải render từ dữ liệu cục bộ (`data/vietnam-geo.json`).
   - Luôn hiển thị đầy đủ đất liền Việt Nam hình chữ S, **Quần đảo Hoàng Sa** (Đặc khu Hoàng Sa, TP. Đà Nẵng), **Quần đảo Trường Sa** (Đặc khu Trường Sa, tỉnh Khánh Hòa), và nhãn **BIỂN ĐÔNG** đứng độc lập (không gắn phụ chú sai chuẩn pháp lý dưới tên biển).
   - Lớp `neighbors` chỉ làm nền trung tính mờ, tuyệt đối không có đường lưỡi bò hay đảo xâm phạm vùng Hoàng Sa / Trường Sa.
   - Tách bạch rõ phạm vi hành chính lịch sử các triều đại với đường biên giới quốc gia CHXHCN Việt Nam hiện đại; giai đoạn 1954–1975 ghi rõ Vĩ tuyến 17 / Sông Bến Hải chỉ là *giới tuyến quân sự tạm thời* theo Hiệp định Genève 1954.
2. **Kiểm chứng nguồn và nêu giới hạn**
   - Mọi giai đoạn, sự kiện, địa danh, chặng chiến dịch, trích dẫn văn học và số liệu diện tích/dân số tỉnh thành đều phải có trường `sources`/`source` đối chiếu từ chính sử, văn bản Quốc hội/Chính phủ hoặc UNESCO. Tuyệt đối không bịa số liệu hay dùng placeholder.
   - Với trích dẫn cổ văn chữ Hán, ghi rõ bản dịch Hán–Việt/ấn bản; với sự kiện âm lịch trước thế kỷ XX, ghi kèm đối chiếu dương lịch.
3. **Văn phong & Thẩm mỹ Giấy cổ / Sử thi (Anti-AI-Slop)**:
   - Ngôn ngữ biên khảo sử học điềm đạm, khách quan, súc tích; tránh tính từ tán tụng sáo rỗng, tránh thuật ngữ nội bộ lọt lên giao diện (như *"Mảng 1/2/3"*), tránh emoji thô trên UI (dùng icon SVG đồng bộ màu mực cổ).
4. **Hiệu năng Bản đồ SVG 60–120fps**:
   - **Cấm** gắn SVG `<filter>`/`feDropShadow` lên đường biên đất liền hoặc các nhóm chịu biến đổi pan/zoom trong `#map-world`.
   - **Cấm** dùng `font-size: calc(... * var(--inv-scale))` hay `stroke-width: calc(... * var(--inv-scale))` trên nhãn `<text>`; luôn bọc nhãn trong `<g transform="translate(x,y)"><g class="marker-scalable">` với `transform: scale(var(--inv-scale))` quanh tâm `(0, 0)`.
5. **Quy tắc Git cục bộ**:
   - Kho dùng email ẩn danh GitHub `350087487+kico9669@users.noreply.github.com` (đã cấu hình trong `.git/config` cục bộ) để tránh lỗi `GH007` chặn lộ Gmail cá nhân khi push.

---

## 3. Bản đồ Cấu trúc Tệp & Hợp đồng Kỹ thuật

### 3.1. Giao diện & Mã nguồn Frontend
| Tệp | Vai trò | Lưu ý cho dev/AI |
|---|---|---|
| `index.html` | Khung ứng dụng, `<svg id="atlas-svg">` với thứ tự 13 `<g>` layer, header/search/mode tabs, timeline dock, footer, 2 modal | Không thêm `<script>` tile ngoài; giữ đúng thứ tự layer SVG (`provinces` trước `rivers` và `modern-border`) |
| `css/style.css` | Hệ thống thiết kế Giấy cổ / Sử thi (giấy dó `#F4ECE0`, mực `#2A241E`, son `#9E2A2B`, ngọc `#255957`), lớp vẽ tỉnh đang tạm dừng | Dùng biến `--era-count` (hiện là `13`) để căn tâm thanh timeline |
| `js/map-renderer.js` | `AtlasMapRenderer`: phép chiếu Mercator cục bộ, `Continuous Target-Scale Wheel Integrator`, pinch-to-zoom, thước tỷ lệ km, tọa độ chuột `unproject`, render 13 lớp SVG | Mọi zoom (wheel, `+`/`−`, `dblclick`) đi qua bộ tích lũy `wheelTargetK` để giữ mượt |
| `js/panels.js` | Render Legend và Inspector Panel (Biên niên lãnh thổ, Đối chiếu 63 ↔ 34 & thẻ chi tiết tỉnh, Chiến dịch, Khảo cứu địa danh) | Mọi chuỗi đưa vào HTML phải qua `escapeHtml()` |
| `js/contribute.js` | `LegalAndCommunityController`: đọc `data/legal.json`, Modal Miễn trừ trách nhiệm & Modal Đóng góp bắt buộc nhập nguồn, mở GitHub Issue điền sẵn | Tự nhận diện repo từ `legal.repositoryUrl` hoặc `*.github.io/<repo>` |
| `js/app.js` | `DaiVietSuDoApp`: điều phối state, nạp 7 tệp JSON (gồm `provinces-34-mae.json`), timeline `requestAnimationFrame` fill 60fps & kéo tua (scrub), tìm kiếm tiếng Việt không dấu, deep link, tự thu gọn panel khi mở trên màn hình `<= 860px` | Hỗ trợ query params: `?era=`, `?place=`, `?campaign=`, `?province=` |

### 3.2. Dữ liệu & Script Tạo Dữ liệu Địa lý
| Tệp | Vai trò & Hợp đồng ID |
|---|---|
| `data/vietnam-geo.json` | Bản đồ nền cục bộ (`313,8 KB`): `mainland` và `neighbors` trích từ `HCVN_9tr_2025` (`CC BY 4.0`), `islands` (Hoàng Sa, Trường Sa, 7 đảo ven bờ), `rivers` (13 sông), `seaLabels`, `historicalTerritories` (14 ID) |
| `data/provinces-34-mae.json` | Đa giác 34 tỉnh, thành phố từ 01/7/2025 (`67,4 KB`), trích xuất từ `HCVN_9tr_2025` (`CC BY 4.0`) kèm metadata ghi công đầy đủ |
| `scripts/build-mae-geo.py` | Chuyển đổi trực tiếp PDF `HCVN_9tr_2025-mae.pdf` (VN-2000 Lambert Conformal Conic → WGS84) bằng Python chuẩn + `shapely` xuất `provinces-34-mae.json` và đồng bộ `vietnam-geo.json` |
| `scripts/build-geo.py` | Script nền địa lý cũ từ Natural Earth 10m (giữ tham khảo) |
| `data/provinces.json` | Danh sách đối chiếu `preMerger63` và `postMerger34` kèm diện tích, dân số và trích dẫn nguồn đầy đủ cho cả 23 đơn vị hợp nhất và 11 đơn vị giữ nguyên |
| `scripts/build-provinces-geo.py` | Mã nghiên cứu GADM cũ. Đã dừng trình tải và xuất. Không khôi phục `data/provinces-geo.json` |
| `scripts/build-pre63.py` | Tạo `data/provinces-63-reference.json` từ đúng tệp geoBoundaries theo mã băm và đường bao 34 tỉnh. Dựng lại sau khi thay đổi dữ liệu nền và kiểm tra từng nhóm. |
| `scripts/check-data.py` | 9 kiểm tra cục bộ với Shapely. Khi thiếu Shapely, bài kiểm tra phân vùng bị bỏ qua. |
| `data/eras.json` | 13 giai đoạn lịch sử; `geoFeatureId` & `ghostFromGeoId` phải khớp 14 key trong `vietnam-geo.json`; 2 mốc cuối khai báo `adminLayerMode` (`pre63` / `post34`) |
| `data/places.json` | 33 địa danh cổ – kim (`capital`, `battlefield`, `landmark`, `island`, `port`), `eraId` tham chiếu `eras.json` |
| `data/campaigns.json` | 7 chiến dịch giữ nước theo trình tự thời gian, tọa độ `[lng, lat]` WGS84 |
| `data/legal.json` | Nội dung miễn trừ trách nhiệm, chủ quyền, danh mục đóng góp, `repositoryUrl` và cảnh báo về quyền sử dụng |

### 3.3. Pháp lý, Tài liệu & Hạ tầng GitHub
- `LICENSE`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `README.md`
- `docs/LEGAL_AND_SOVEREIGNTY.md`, `docs/historical-research.md`, `docs/GITHUB_LAUNCH.md`
- `.gitignore`, `.nojekyll`, `.github/workflows/pages.yml`, `.github/PULL_REQUEST_TEMPLATE.md`, `.github/ISSUE_TEMPLATE/{config.yml,01-dinh-chinh-su-lieu.yml,02-bo-sung-dia-danh-chien-dich.yml,03-gop-y-ban-do-ky-thuat.yml}`

---

## 4. Hướng dẫn Kiểm thử Nhanh cho Các Phiên Sau

1. Chạy `python -B scripts/check-data.py` và `node --check` cho từng tệp JS thay đổi. Kiểm tra YAML nếu sửa workflow hay biểu mẫu.
2. Chạy `python -m http.server 8080 --bind 127.0.0.1`, mở `http://127.0.0.1:8080/`. Không phát hành bản nghiên cứu ra Internet.
3. Kiểm tra không lỗi console, không yêu cầu tệp địa giới cũ hay tile ngoài. Thử cuộn bản đồ, phát, dừng và kéo giữa các nút thời gian. Mở địa danh, chiến dịch, phần nguồn và góp ý. Không tự gửi Issue.
4. Thử tìm `binh duong` → Bình Dương cũ → TP.HCM. Đổi danh sách 63 ↔ 34, lọc 23 hợp nhất và 11 giữ nguyên. Tải lại `?era=vn-1975-2025&province=da-nang` phải giữ mốc cũ.
5. Trước phát hành, kiểm tra toàn cảnh Hoàng Sa, Trường Sa và Biển Đông trên nhiều kích thước theo hồ sơ pháp lý. Cập nhật mục 1 và thêm nhật ký vào đầu mục 5.

---

## 5. Nhật ký Các Phiên Build & Review

> **Mẫu ghi nhận cho phiên mới (copy lên đầu danh sách dưới đây):**
> ```markdown
> ### [YYYY-MM-DD HH:mm] — <Tiêu đề ngắn gọn thay đổi> (<IDE / Model>)
> - **Mục tiêu**: ...
> - **Đã thay đổi**: `path/file1`, `path/file2` — tóm tắt cụ thể đã sửa/thêm gì.
> - **Kiểm chứng**: kết quả chạy thử thực tế (console/network/test script/browser).
> - **Lưu ý bàn giao / Còn tồn đọng**: ...
> ```

### [2026-12-17 12:45] — Gỡ ảnh chia sẻ, xóa đường dẫn cục bộ và dọn nhánh cũ (`Antigravity`)
- **Mục tiêu**: Dọn sạch kho mã trước khi chia sẻ rộng rãi trên mạng xã hội: gỡ tệp ảnh xem trước chia sẻ, xóa đường dẫn máy cục bộ trong `scripts/build-mae-geo.py` và `PROJECT_MEMORY.md`, đồng thời dọn các nhánh đã merge trên GitHub.
- **Đã thay đổi**: `index.html`, `.github/workflows/pages.yml`, `README.md`, `scripts/check-data.py`, `scripts/build-mae-geo.py`, `PROJECT_MEMORY.md` (và xóa tệp ảnh xem trước cũ) — giữ thẻ `og:title/description/url` + `twitter:card=summary`, đổi `build-mae-geo.py` sang nhận đường dẫn qua CLI/`MAE_PDF_PATH`, cập nhật kiểm thử chia sẻ.
- **Kiểm chứng**: `py_compile`, `node --check` 4/4 tệp JS, `check-data.py` 11/11 cục bộ & 10/10 + 1 skip kiểu CI đạt; quét tên tài khoản máy cục bộ, đường dẫn ẩn ngoài kho cho 0 kết quả.
- **Lưu ý bàn giao / Còn tồn đọng**: Đẩy nhánh `cleanup/privacy-and-remove-og-image` để tạo Pull Request vào `main`.

### [2026-12-17 12:30] — Đóng gói & đẩy nhánh công bố lớp 63 tỉnh tham khảo qua Pull Request (`Antigravity`)
- **Mục tiêu**: Đồng bộ tài liệu pháp lý/hiện trạng theo Phương án A được duyệt và đẩy bản dựng lớp 63 tỉnh tham khảo (2020) + nét đứt ranh cũ trên 34 tỉnh lên nhánh mới để mở Pull Request vào `main`.
- **Đã thay đổi**: `docs/LEGAL_AND_SOVEREIGNTY.md`, `docs/VNSDI.md`, `PROJECT_MEMORY.md` — cập nhật quyết định và ghi chú công bố lớp 63 tỉnh ở trạng thái ranh cũ tham khảo (nguồn 2020) kèm cảnh báo giới hạn minh bạch và tiếp tục chờ đối chiếu VNSDI.
- **Kiểm chứng**: `node --check` 4/4 tệp JS sạch; `python -B scripts/check-data.py` đạt **11/11** cục bộ và **10/10 + 1 skip** khi giả lập môi trường GitHub Actions không có Shapely.
- **Lưu ý bàn giao / Còn tồn đọng**: Đã đẩy nhánh `publish/pre63-reference-map` lên `origin`; chờ người dùng tạo và merge Pull Request vào `main` để GitHub Pages tự xuất bản.

### [2026-12-17 12:17] — Đối chiếu điều kiện phát hành lớp 63 tỉnh

- Xác minh hồ sơ nguồn 2020, giấy phép và mã băm tệp. Tái dựng khớp từng byte. Chạy đủ 11 kiểm tra với Shapely và thử Chrome trên hai cỡ màn hình.
- Còn chồng lấn giữa các nhóm tỉnh, 76 mảnh rời chưa xác định tỉnh cũ và các nét nối ước lệ chưa đối chiếu với hồ sơ đúng mốc. Phần biên giới, chủ quyền cần đối chiếu riêng với tài liệu chuẩn.
- Kết quả và điều kiện còn thiếu được ghi tại mục 4.4 của hồ sơ pháp lý. Lớp 63 giữ trên máy, GitHub Pages tiếp tục tra cứu danh sách.

### [2026-12-17 11:02] — Đồng bộ tên tài khoản GitHub

- Đã đối chiếu mã chủ kho và đổi liên kết sang `kico9669` trong website, ảnh chia sẻ, tài liệu, thông tin pháp lý và kiểm thử. Cập nhật `origin`, tên tác giả và email ẩn danh trong riêng kho này. Giữ nguyên lịch sử commit.
- Khi chia sẻ hoặc điền hồ sơ VNSDI, dùng [địa chỉ Pages mới](https://kico9669.github.io/Vietnam-Historical-Map/). Trang cũ trả HTTP 404, không tự chuyển hướng.
- Đã hợp nhất [PR #1](https://github.com/kico9669/Vietnam-Historical-Map/pull/1). [GitHub Actions](https://github.com/kico9669/Vietnam-Historical-Map/actions/runs/49972617426) đã kiểm tra và triển khai thành công. Đã thử trên Chrome với trang chính thức, liên kết sự kiện, thông tin chia sẻ, địa chỉ góp ý và 34 tỉnh. Lớp 63 cục bộ vẫn tách khỏi bản phát hành.

### [2026-12-17 10:49] — Làm sạch lịch sử, bổ sung sử liệu và chia sẻ liên kết

- Đã thay lịch sử nhánh chính bằng bản bỏ tệp GADM, giữ nguyên các tệp khác tại từng mốc. Đã cập nhật mô tả, địa chỉ website và chủ đề GitHub.
- Bổ sung 18 sự kiện trong 11 giai đoạn. Nội dung viết lại kèm nguồn. Mỗi sự kiện có mã riêng để mở lại bằng `?era=...&event=...`. Từng có ảnh xem trước chia sẻ kích thước 1200 × 630 (đã gỡ lúc 12:45 ngày 17/12).
- Đã kiểm tra tìm kiếm và mở lại đúng sự kiện trên Chrome ở kích thước máy tính và điện thoại, thử cả trường hợp trình duyệt từ chối sao chép.
- [Lần chạy GitHub Actions 49970742128](https://github.com/kico9669/Vietnam-Historical-Map/actions/runs/49970742128) thành công cả `build` và `deploy`. Bản phát hành qua 9/9 kiểm tra, bản trên máy qua 11/11. Đã xác nhận quy tắc bảo vệ `main` qua API. Các lần tới dùng nhánh riêng và pull request.
- Chrome trên Pages mở đúng Bình dân học vụ và Hà Nội năm 2008 sau tải lại, hiển thị 34 tỉnh ở mốc mới. HTML, ảnh, CSS, JS và dữ liệu sự kiện khớp commit. Lớp 63 cục bộ chưa xuất bản (HTTP 404).
- Không có nhánh hoặc thẻ công khai còn trỏ đến tệp GADM. Đường dẫn raw của mã commit cũ vẫn trả HTTP 200. Chưa thể xác nhận đã gỡ hoàn toàn. Tránh đẩy nhánh từ bản sao cũ. Chưa liên hệ bên ngoài.

### [2026-12-17 09:45] — Ghép ranh cũ tham khảo 63 ↔ 34 (Codex)

- **A · Tìm nguồn** — Chọn [bản lưu geoBoundaries VNM-ADM1-80891907](https://media.githubusercontent.com/media/wmgeolab/geoBoundaries/9469f09592ced973a3448cf66b6100b741b64c0d/releaseData/gbHumanitarian/VNM/ADM1/geoBoundaries-VNM-ADM1-metaData.json) năm 2020. Hồ sơ nguồn, nghĩa vụ ghi công, cách dựng và giới hạn ở [mục 4.3](docs/LEGAL_AND_SOVEREIGNTY.md). Không sử dụng GADM hoặc ảnh còn Hà Tây. Không gửi đơn VNSDI.
- **B · Ghép vùng** — Giữ 11 tỉnh nguyên trạng. Chia đất liền 23 nhóm hợp nhất theo ranh chung đã giản lược. Giữ 76 mảnh rời trên nền, không gán theo khoảng cách. Bổ sung tìm, chọn, phóng tới tỉnh cũ, chuyển sang tỉnh mới và bật nét đứt nội bộ. Nếu tệp tham khảo thiếu, vẫn tra được danh sách và dùng bản đồ 34 tỉnh.
- **Kiểm tra** — 9/9 kiểm tra cục bộ đạt với Shapely. Chrome thử 63 sự kiện chọn, nhấp trực tiếp Quảng Nam → Đà Nẵng, tìm Bình Dương → TP.HCM, liên kết Đà Nẵng cũ, bộ lọc 23/11, chuyển thời kỳ và lỗi tải lớp 63. Thử ở 1366×768, 768×1024, 390×844.
- **Bàn giao** — Bản HTML ngoại tuyến và tệp nguồn lưu ngoài kho tại thư mục lưu trữ cục bộ ngoài kho. Cần đối chiếu đặc biệt ngã ba TP.HCM – Bà Rịa - Vũng Tàu – Đồng Nai và Cà Mau – Bạc Liêu. Có chồng lấn nhỏ từ lớp 34 gốc giữa các nhóm. Chưa thay đổi GitHub hoặc lịch sử Git.

### [2026-12-16 17:12] — Nâng cấp Workflow Pages 2-Job (Phương án A), Tổng Kiểm toán Pháp lý CC BY 4.0 & Chuẩn hóa 100% Link Nguồn Trực tiếp (`Antigravity Swarm`)

- **Mục tiêu**: Tách sạch `.github/workflows/pages.yml` thành 2 job `build` và `deploy` theo các phiên bản Action mới nhất (an toàn cho PR), hiển thị đầy đủ ghi công `CC BY 4.0` và liên kết nguồn trực tiếp trên UI, kiểm toán pháp lý 100% nguồn dữ liệu và gỡ bỏ toàn bộ URL trang chủ chung chung.
- **Đã thay đổi**:
  - `.github/workflows/pages.yml`: Tách thành 2 job riêng — `build` (`actions/checkout@v7` với `persist-credentials: false`, `python3 -B scripts/check-data.py`, đóng gói `_site/`, và chỉ chạy `actions/configure-pages@v6` + `actions/upload-pages-artifact@v5` [`path: "_site"`, `include-hidden-files: true`] trên `main`) và `deploy` (`needs: build`, chạy riêng `actions/deploy-pages@v5` trên `main` với `pages: write`, `id-token: write`).
  - `index.html`, `js/contribute.js`, `js/panels.js`, `js/app.js`, `css/style.css`: Sửa liên kết `CONTRIBUTING.md` (tránh 404 khi đóng gói `_site/` trên GitHub Pages) sang URL trực tiếp trên GitHub với `target="_blank" rel="noopener noreferrer"`; bổ sung khối **Ghi công Dữ liệu Bản đồ (`CC BY 4.0`)** đầy đủ 4 nghĩa vụ (tên tác phẩm + URL trực tiếp trang bộ dữ liệu MAE, cơ quan phát hành, link giấy phép `CC BY 4.0`, mô tả chỉnh sửa kỹ thuật, tuyên bố `noEndorsement`) và danh mục `legalReferences` trực tiếp trong Modal Pháp lý; gắn link trực tiếp nguồn `CC BY 4.0` vào bảng 34 tỉnh và thẻ chi tiết từng tỉnh.
  - `scripts/check-data.py`: Mở rộng lên **7/7 tests**, bổ sung kiểm tra cấu trúc 2-job + YAML của `.github/workflows/pages.yml` và `test_source_urls_valid` kiểm tra toàn bộ URL trong `data/*.json` (bắt buộc `https://`, cấm URL trang chủ chung chung).
  - Đồng bộ cùng `@geo-cartographer` (trích 7 đảo ven bờ trực tiếp từ nguồn `CC BY 4.0`, bỏ trùng đa giác Đảo Hải Nam trong `neighbors`, đồng bộ tên Đặc khu 2025, gắn cờ `isSchematicHistorical`), `@legal` (kiểm toán đủ 4 nghĩa vụ `CC BY 4.0`, Điều 15 & 25 Luật SHTT, bổ sung `mapAttribution` & `legalReferences` xác minh HTTP 200), và `@research` (gỡ toàn bộ 8 link trang chủ, thay bằng 19 URL trực tiếp văn bản pháp luật/UNESCO đã kiểm chứng HTTP 200, cập nhật đồng bộ `province` của 33 địa danh & 7 chiến dịch theo 34 tỉnh/TP từ 01/7/2025).
- **Kiểm chứng**:
  - `node --check` 4/4 tệp JS sạch; `python -B scripts/check-data.py`: **7/7 PASS** (`0.036s`); YAML `.github/workflows/pages.yml` hợp lệ.
  - Kiểm thử Chrome headless trên 3 route (`DEFAULT`, `?era=vn-2025-nay`, `?province=da-nang`): **0** liên kết thiếu `rel="noopener noreferrer"`, **0** liên kết `CONTRIBUTING.md` tương đối gãy trên `_site/`, hiển thị đủ khối ghi công `CC BY 4.0` cùng URL trực tiếp `dulieu.mae.gov.vn/downloads/01a17658-5a97-763b-a0d0-a94a6c720c35` và các văn bản `vanban.chinhphu.vn`.
- **Lưu ý bàn giao / Bước tiếp theo**:
  - Chưa commit/push theo yêu cầu; toàn bộ thay đổi đã sẵn sàng để người dùng kiểm tra `git diff` rồi commit & push lên `origin/main`.

### [2026-12-16 16:45] — Khôi phục 34 tỉnh từ PDF CC BY 4.0 của Bộ, sửa responsive & cấu hình Website Online (`Antigravity` · `Gemini 4 Hydrogen (High)`)

- **Mục tiêu**: Triển khai Phương án A đã chốt (chuyển đổi 34 vùng từ PDF `CC BY 4.0` của Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam sang WGS84 để khôi phục lớp tương tác 34 tỉnh mà tuyệt đối không dùng GADM), hoàn thiện nguồn 11 tỉnh giữ nguyên, sửa lỗi che lấp trên màn hình nhỏ (`390×844`, `768×1024`) và cấu hình GitHub Pages sạch để người dùng xuất bản web online gửi xét duyệt VNSDI.
- **Đã thay đổi**:
  - `scripts/build-mae-geo.py`, `data/provinces-34-mae.json`, `data/vietnam-geo.json`: Dùng tham số GeoPDF `/VP` (`VN-2000 Lambert_Conformal_Conic`, độ lệch kiểm chứng 4 góc `< 0,001°`) trích xuất `Layer_18` (34 tỉnh/TP, `67,4 KB`), đồng bộ nền `mainland` + `neighbors` (`Layer_12` + Hải Nam) trong `data/vietnam-geo.json` (`313,8 KB`) kèm metadata ghi công `CC BY 4.0` đầy đủ.
  - `index.html`, `js/app.js`, `js/panels.js`, `js/map-renderer.js`, `css/style.css`: Khôi phục nạp & tương tác bấm/hover/zoom 34 tỉnh từ `provinces-34-mae.json` (gắn lại callback `onProvinceClick` và nút `Phóng tới trên bản đồ`), giữ 63 tỉnh cũ ở chế độ danh sách chờ VNSDI; đặt `minScale = 0.25`, tự thu gọn panel khi mới mở trên màn hình `<= 860px` và căn lại khoảng đệm `top` để thanh điều hướng không đè nút vùng miền trên `390×844` và `768×1024`.
  - `data/provinces.json`, `data/legal.json`, `docs/LEGAL_AND_SOVEREIGNTY.md`, `docs/GITHUB_LAUNCH.md`, `README.md`: Bổ sung trích dẫn nguồn cho 11 đơn vị giữ nguyên; cập nhật hồ sơ `CC BY 4.0`.
  - `scripts/check-data.py`, `.github/workflows/pages.yml`: Nâng bộ kiểm tra lên 6/6 tests (xác minh 0 GADM, đủ 34 tỉnh `CC BY 4.0`, đủ 63 ↔ 34, 33 thư mục địa danh, 13 giai đoạn, workflow đóng gói riêng `_site/` lên GitHub Pages).
- **Kiểm chứng**:
  - `python -B scripts/check-data.py`: **6/6 PASS** (`0.031s`); `node --check` 4/4 tệp JS sạch; YAML workflow hợp lệ.
  - Kiểm thử Chrome headless CDP trên 3 kích thước (`1440×900`, `768×1024`, `390×844`): **0** lỗi console, **0** HTTP 404, **0** tile ngoài; `34/34` path tỉnh hiển thị; click `Đà Nẵng` mở đúng thẻ + Đặc khu Hoàng Sa + nút zoom; tìm kiếm `binh duong` nhảy tới TP.HCM; wheel zoom 24 bước mượt (`backward: 0`); Hoàng Sa & Trường Sa & Biển Đông hiển thị trọn vẹn và `overflowX: false` trên cả `768×1024` và `390×844`.
- **Lưu ý bàn giao / Bước tiếp theo**:
  - Toàn bộ thay đổi đang sẵn sàng trên máy (chưa commit/push). Cần chạy `git add -A && git commit ... && git push` lên `origin/main` và bật **Settings → Pages → Source: GitHub Actions** trên GitHub để website chạy công khai tại `https://kico9669.github.io/Vietnam-Historical-Map/`.

### [2026-12-16 16:21] — Bàn giao tiến độ khôi phục lớp địa giới 63 ↔ 34 (Codex)

- **Đã đối chiếu bản cũ** — Trong commit `254d06e`, script dùng 63 vùng GADM, giữ 11 đơn vị và gộp các vùng còn lại thành 23 đơn vị. Có thể thử cách gộp này khi có nguồn thay thế phù hợp, sau đó cần kiểm tra kết quả với bản đồ chính thức năm 2025. Không dùng một lớp 63 tỉnh để đại diện cho toàn bộ giai đoạn 1975–6/2025.
- **Còn thiếu trong ứng dụng chính** — Hình học hai mốc cùng hệ tọa độ, chuyển lớp 63 ↔ 34, chồng đường địa giới cũ lên bản đồ mới, chọn và tự phóng tới tỉnh. Khi tích hợp cần thử chọn Quảng Nam ở lớp cũ, chuyển sang Đà Nẵng ở lớp mới và kiểm tra đường ranh cũ khi bật lớp đối chiếu.
- **Khi nhận phản hồi VNSDI** — Kiểm tra ngày tham chiếu, mã đơn vị, hệ tọa độ và điều kiện từng bộ. Phân biệt quyền xem, tải, chỉnh sửa, gửi dữ liệu đến trình duyệt và phân phối qua GitHub đối với tệp gốc và tệp đã xử lý. Tài khoản được duyệt không tự cấp các quyền này. Ghi kết quả vào [hồ sơ quyền](docs/LEGAL_AND_SOVEREIGNTY.md) và đối chiếu biên giới, biển đảo trước khi xem xét phát hành.
- **Phạm vi phiên này** — Chỉ cập nhật bộ nhớ dự án. Bản thử, bằng chứng giấy phép và kết quả kiểm tra nằm trong mục 16:09 bên dưới. Chưa sửa ứng dụng hoặc thay đổi GitHub.

### [2026-12-16 16:09] — Đối chiếu PDF của Bộ và chuẩn bị đề nghị VNSDI (Codex)

- **Nguồn** — Chủ dự án đồng ý tải và kiểm tra theo CC BY 4.0. [Hồ sơ hai PDF](docs/LEGAL_AND_SOVEREIGNTY.md#41-đối-chiếu-hai-pdf-ngày-16122026) ghi mã băm, nguồn, phiên bản và phạm vi. PDF từ cổng dữ liệu Bộ có lớp vector, bản cùng tên trên VNSDI chỉ có ảnh trong lần kiểm tra này.
- **Đã làm** — [scripts/preview-mae.py](scripts/preview-mae.py) dựng bản HTML ngoại tuyến từ đúng PDF, ghi công và giữ toàn trang. PDF, ảnh chứng cứ và `doi-chieu-34.html` nằm ngoài dự án trong thư mục lưu trữ cục bộ ngoài kho. [docs/VNSDI.md](docs/VNSDI.md) có mẫu ngắn và thư đầy đủ, chưa gửi.
- **Kiểm chứng** — Chrome chọn đúng 34/34 vùng tại điểm thử theo nhãn bản in, kiểm tra riêng Hà Nội và Phú Thọ. Phóng to và toàn cảnh ở 1366×768 và 390×844, không lỗi console. Script từ chối tệp khác mã băm. Bộ kiểm tra dữ liệu đạt 5/5.
- **Giới hạn** — Chỉ chọn lớp địa phận trên đất liền theo tọa độ trang in. Biển đảo hiển thị theo PDF gốc. Chưa kiểm định toàn tuyến biên giới hay chuyển sang GeoJSON. Cần đối chiếu nguồn chuẩn, quyền của từng bộ và phản hồi VNSDI. Không thay đổi ứng dụng, kho GitHub hay trạng thái phát hành.

### [2026-12-16 14:53] — Rà soát quyền dữ liệu và tạm ngừng phát hành bản đồ (Codex)

- **Phản biện** — Nguồn công khai chưa chứng minh quyền phân phối lại. [GADM](https://gadm.org/license.html) yêu cầu cho phép trước khi phân phối lại. [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) công bố dữ liệu gốc thuộc phạm vi công cộng, chưa thay thế bước đối chiếu biên giới theo Điều 18 và 49 Luật Đo đạc và bản đồ. Không áp dụng CC BY-SA cho mọi tệp, nguyên tác và bản dịch.
- **Đã thực hiện theo phương án A** — Loại hình học GADM, dừng quy trình tải và xuất, bỏ yêu cầu JSON và nút vẽ tỉnh. Giữ đủ 97 dòng tra cứu cũ/mới, sửa phục hồi liên kết trùng tên. Thay 34 trích đoạn bằng thư mục. Cập nhật thông tin nguồn trong JSON, giao diện, LICENSE, README, quy định đóng góp, biểu mẫu, tài liệu và workflow. Bỏ trường đồng ý cấp phép tự điền. Chỉ sửa trên máy.
- **Kiểm chứng** — Trước sửa có 3/5 kiểm tra thất bại đúng dự kiến. Sau sửa đạt 5/5. Đã kiểm tra cú pháp JS, Python, JSON, YAML, liên kết tài liệu cục bộ, so sánh dữ liệu với Git và xác nhận lệnh dựng GADM dừng. Chrome cục bộ 1440×900, mô phỏng phông dự phòng và chặn truy cập ngoài, tải 6 JSON, không lỗi console hoặc HTTP. Đã thử phát/dừng/kéo thời gian, cuộn, chọn địa danh, chiến dịch, tra cứu, lọc, tải lại liên kết cũ và kiểm tra biểu mẫu mà không đăng.
- **Còn mở** — Bản công khai và lịch sử Git cũ, nguồn chuẩn biên giới, quyền và nguồn của các phần bổ sung, nguồn số liệu 11 đơn vị giữ nguyên, kiểm chứng từng sử liệu và các lỗi che nhãn trên màn hình nhỏ. Cần rà soát riêng trước khi xuất bản. Không tự động bật lại Pages.

### [2026-12-16 14:34] — Khởi tạo & Hoàn thiện Phiên bản Đầu tiên v1.0 (`Antigravity` · `Gemini 4 Neon (High)` + `Gemini 4 Hydrogen (High)`)
- **Mục tiêu**: Xây dựng ứng dụng bản đồ lịch sử Việt Nam mã nguồn mở miễn phí phong cách Giấy cổ / Sử thi (lấy cảm hứng trải nghiệm từ `DeanChensj/jiangshan-map`), tích hợp cả 3 mảng (Nam Tiến & triều đại, Chiến dịch giữ nước, Truy nguyên địa danh cổ – kim gắn thơ văn), bổ sung đối chiếu địa giới hành chính 63 ↔ 34 theo Nghị quyết 202/2025/QH15, đảm bảo 100% có nguồn sử liệu & chuẩn chủ quyền.
- **Đã xây dựng qua 4 vòng lặp review & kiểm thử**:
  - **Vòng 1 (Khởi tạo lõi)**: Dựng khung ứng dụng SVG cục bộ, `data/vietnam-geo.json` lọc từ Natural Earth 10m (gỡ bỏ 7 đa giác Hoàng Sa bị nguồn gốc gắn sai), 12 giai đoạn, 28 địa danh, 5 chiến dịch, bộ pháp lý & biểu mẫu góp ý bắt buộc nguồn.
  - **Vòng 2 (Deep Review chống AI slop & Sửa giật Wheel Zoom)**:
    + Sửa triệt để giật mouse wheel zoom bằng `Continuous Target-Scale Wheel Integrator` (`wheelTargetK`, chuẩn hóa `deltaMode`, hỗ trợ pinch-to-zoom), gỡ bỏ `feDropShadow` trên đất liền và `font-size: calc(...--inv-scale)` trên nhãn SVG (đo 36 sự kiện `wheel`: độ lệch tâm tối đa `0,069 px`).
    + Gọt sạch văn mẫu AI trên toàn bộ UI và tư liệu; chuẩn hóa nhãn `BIỂN ĐÔNG` độc lập; bổ sung đối chiếu âm–dương lịch & nguồn dịch Hán–Việt; mở rộng lên **7 chiến dịch** (thêm Bạch Đằng 938 & Điện Biên Phủ 1954), **33 địa danh** (thêm Phong Châu – Đền Hùng, Ải Nam Quan – Hữu Nghị, Tân Trào, Thành Điện Hải, Đất Mũi – Cà Mau), **13 tuyến sông** (thêm Sông Đà, Sông Lô), thước tỷ lệ `km` và tọa độ trỏ chuột trực tiếp.
    + Dựng hạ tầng GitHub Pages & Issue Templates.
  - **Vòng 3 (Timeline Video Fill 60fps)**: Nâng cấp thanh Timeline chạy fill liên tục 60fps qua `requestAnimationFrame` kèm đầu kim trượt playhead, hỗ trợ Pause giữa chặng và kéo tua (scrub) trực tiếp trên rãnh; căn đường kẻ xuyên chính tâm vòng tròn mốc (sai số `0,00 px`).
  - **Vòng 4 (Địa giới 63 ↔ 34 & Đổi tên kho `Vietnam-Historical-Map`)**:
    + Tạo `scripts/build-provinces-geo.py` + `data/provinces-geo.json` (từ GADM 4.1 ADM1 + Côn Đảo, gộp `unary_union` 63 → 34 khít 100%) và `data/provinces.json` (đủ diện tích, dân số, trung tâm chính trị – hành chính, ghi chú Đặc khu Hoàng Sa / Trường Sa / Côn Đảo..., điều khoản NQ 202/2025/QH15).
    + Mở rộng `data/eras.json` lên **13 giai đoạn** (`1975 – 6/2025` và `7/2025 – Nay`), bổ sung công tắc `63 ↔ 34`, lớp ranh giới cũ nét đứt so sánh, tra cứu tỉnh cũ → tỉnh mới ngay trên ô Tìm kiếm `/`, và deep-link `?province=`.
    + Đổi tên kho chính thức sang `https://github.com/kico9669/Vietnam-Historical-Map`.
- **Kiểm chứng**:
  - Đã kiểm thử thực tế trên Chromium (1440×900): **0** Console Error, **0** HTTP 404, **0** tile ngoài, **0** điểm xâm phạm guard-box Hoàng Sa/Trường Sa; test wheel zoom trên lớp 34 tỉnh đạt độ lệch tâm tối đa `0,063 px`.
  - Đã đẩy thành công commit `254d06e` (30 tệp) lên nhánh `main` của `origin` (`https://github.com/kico9669/Vietnam-Historical-Map.git`) với email ẩn danh GitHub tại thời điểm đó.
- **Lưu ý bàn giao / Bước kế tiếp**:
  - Người dùng cần bật **Settings → Pages → Source: GitHub Actions** trên GitHub Web UI rồi **Re-run all jobs** để xuất bản trang web lần đầu.
  - Cần đưa thêm `PROJECT_MEMORY.md` lên kho GitHub ở lần commit tiếp theo nếu muốn đồng bộ giữa các máy.
