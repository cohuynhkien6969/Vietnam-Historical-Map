#!/usr/bin/env python3
"""
Build script for data/provinces-geo.json — Đại Việt Sử Đồ (Bản đồ Lịch sử Việt Nam).

Tạo dữ liệu hình học 100% cục bộ cho:
- pre63: 63 tỉnh, thành phố trực thuộc Trung ương trước 01/07/2025.
- post34: 34 đơn vị hành chính cấp tỉnh sau sắp xếp theo Nghị quyết số 202/2025/QH15
  (11 đơn vị giữ nguyên + 23 đơn vị hợp nhất bằng thuật toán shapely.ops.unary_union).

Nguồn hình học:
- GADM 4.1 ADM1 Việt Nam (chuẩn tọa độ WGS84, phi thương mại phục vụ giáo dục & nghiên cứu).
- Kiểm định chủ quyền 100%, ZERO Nine-Dash Line, ZERO tile server bên thứ ba.
- Quần đảo Hoàng Sa (TP. Đà Nẵng) và Quần đảo Trường Sa (tỉnh Khánh Hòa) hiển thị trang trọng
  từ lớp #layer-islands trong data/vietnam-geo.json.
"""

from __future__ import annotations

import argparse
import json
import math
import tempfile
import urllib.request
from datetime import date
from pathlib import Path
from typing import Any

from shapely import set_precision
from shapely.geometry import MultiPolygon, Point, Polygon, box, mapping, shape
from shapely.ops import unary_union
from shapely.validation import make_valid

ROOT_DIR = Path(__file__).resolve().parent.parent
OUTPUT_PATH = ROOT_DIR / "data" / "provinces-geo.json"
PROVINCES_META_PATH = ROOT_DIR / "data" / "provinces.json"

GADM_VNM_ADM1_URL = "https://geodata.ucdavis.edu/gadm/gadm4.1/json/gadm41_VNM_1.json"

# Vùng bảo vệ chủ quyền Hoàng Sa & Trường Sa (lớp địa giới đất liền + đảo ven bờ không tạo trùng lặp)
HOANG_SA_GUARD_BOX = box(111.0, 15.5, 113.1, 17.5)
TRUONG_SA_GUARD_BOX = box(111.0, 7.4, 116.5, 12.0)

# Tọa độ các đảo ven bờ tiêu biểu luôn được giữ lại dù diện tích nhỏ
PROTECTED_COASTAL_ISLANDS = [
    Point(107.728, 20.133),  # Bạch Long Vĩ (Hải Phòng)
    Point(109.119, 15.380),  # Lý Sơn (Quảng Ngãi)
    Point(108.514, 15.955),  # Cù Lao Chàm (Đà Nẵng / Quảng Nam)
    Point(108.944, 10.528),  # Phú Quý (Lâm Đồng / Bình Thuận)
    Point(106.607, 8.698),   # Côn Đảo (TP. Hồ Chí Minh / Bà Rịa - Vũng Tàu)
    Point(103.984, 10.228),  # Phú Quốc (An Giang / Kiên Giang)
    Point(107.015, 20.793),  # Cát Bà (Hải Phòng)
]

# Ánh xạ 63 tỉnh, thành GADM NAME_1 -> (id chuẩn kebab-case khớp data/provinces.json, tên hiển thị)
PRE63_SPECS: list[tuple[str, str, str]] = [
    ("HàNội", "ha-noi", "Thành phố Hà Nội"),
    ("ThừaThiênHuế", "hue", "Thành phố Huế"),
    ("CaoBằng", "cao-bang", "Tỉnh Cao Bằng"),
    ("ĐiệnBiên", "dien-bien", "Tỉnh Điện Biên"),
    ("HàTĩnh", "ha-tinh", "Tỉnh Hà Tĩnh"),
    ("LaiChâu", "lai-chau", "Tỉnh Lai Châu"),
    ("LạngSơn", "lang-son", "Tỉnh Lạng Sơn"),
    ("NghệAn", "nghe-an", "Tỉnh Nghệ An"),
    ("QuảngNinh", "quang-ninh", "Tỉnh Quảng Ninh"),
    ("ThanhHóa", "thanh-hoa", "Tỉnh Thanh Hóa"),
    ("SơnLa", "son-la", "Tỉnh Sơn La"),
    ("HàGiang", "ha-giang", "Tỉnh Hà Giang"),
    ("TuyênQuang", "tuyen-quang", "Tỉnh Tuyên Quang"),
    ("YênBái", "yen-bai", "Tỉnh Yên Bái"),
    ("LàoCai", "lao-cai", "Tỉnh Lào Cai"),
    ("BắcKạn", "bac-kan", "Tỉnh Bắc Kạn"),
    ("TháiNguyên", "thai-nguyen", "Tỉnh Thái Nguyên"),
    ("VĩnhPhúc", "vinh-phuc", "Tỉnh Vĩnh Phúc"),
    ("HoàBình", "hoa-binh", "Tỉnh Hòa Bình"),
    ("PhúThọ", "phu-tho", "Tỉnh Phú Thọ"),
    ("BắcGiang", "bac-giang", "Tỉnh Bắc Giang"),
    ("BắcNinh", "bac-ninh", "Tỉnh Bắc Ninh"),
    ("TháiBình", "thai-binh", "Tỉnh Thái Bình"),
    ("HưngYên", "hung-yen", "Tỉnh Hưng Yên"),
    ("HảiPhòng", "hai-phong", "Thành phố Hải Phòng"),
    ("HảiDương", "hai-duong", "Tỉnh Hải Dương"),
    ("HàNam", "ha-nam", "Tỉnh Hà Nam"),
    ("NamĐịnh", "nam-dinh", "Tỉnh Nam Định"),
    ("NinhBình", "ninh-binh", "Tỉnh Ninh Bình"),
    ("QuảngBình", "quang-binh", "Tỉnh Quảng Bình"),
    ("QuảngTrị", "quang-tri", "Tỉnh Quảng Trị"),
    ("ĐàNẵng", "da-nang", "Thành phố Đà Nẵng"),
    ("QuảngNam", "quang-nam", "Tỉnh Quảng Nam"),
    ("KonTum", "kon-tum", "Tỉnh Kon Tum"),
    ("QuảngNgãi", "quang-ngai", "Tỉnh Quảng Ngãi"),
    ("BìnhĐịnh", "binh-dinh", "Tỉnh Bình Định"),
    ("GiaLai", "gia-lai", "Tỉnh Gia Lai"),
    ("NinhThuận", "ninh-thuan", "Tỉnh Ninh Thuận"),
    ("KhánhHòa", "khanh-hoa", "Tỉnh Khánh Hòa"),
    ("ĐắkNông", "dak-nong", "Tỉnh Đắk Nông"),
    ("BìnhThuận", "binh-thuan", "Tỉnh Bình Thuận"),
    ("LâmĐồng", "lam-dong", "Tỉnh Lâm Đồng"),
    ("PhúYên", "phu-yen", "Tỉnh Phú Yên"),
    ("ĐắkLắk", "dak-lak", "Tỉnh Đắk Lắk"),
    ("HồChíMinh", "ho-chi-minh", "Thành phố Hồ Chí Minh"),
    ("BàRịa-VũngTàu", "ba-ria-vung-tau", "Tỉnh Bà Rịa – Vũng Tàu"),
    ("BìnhDương", "binh-duong", "Tỉnh Bình Dương"),
    ("BìnhPhước", "binh-phuoc", "Tỉnh Bình Phước"),
    ("ĐồngNai", "dong-nai", "Tỉnh Đồng Nai"),
    ("LongAn", "long-an", "Tỉnh Long An"),
    ("TâyNinh", "tay-ninh", "Tỉnh Tây Ninh"),
    ("CầnThơ", "can-tho", "Thành phố Cần Thơ"),
    ("SócTrăng", "soc-trang", "Tỉnh Sóc Trăng"),
    ("HậuGiang", "hau-giang", "Tỉnh Hậu Giang"),
    ("BếnTre", "ben-tre", "Tỉnh Bến Tre"),
    ("TràVinh", "tra-vinh", "Tỉnh Trà Vinh"),
    ("VĩnhLong", "vinh-long", "Tỉnh Vĩnh Long"),
    ("TiềnGiang", "tien-giang", "Tỉnh Tiền Giang"),
    ("ĐồngTháp", "dong-thap", "Tỉnh Đồng Tháp"),
    ("BạcLiêu", "bac-lieu", "Tỉnh Bạc Liêu"),
    ("CàMau", "ca-mau", "Tỉnh Cà Mau"),
    ("KiênGiang", "kien-giang", "Tỉnh Kiên Giang"),
    ("AnGiang", "an-giang", "Tỉnh An Giang"),
]

# Bảng ánh xạ 34 đơn vị sau sáp nhập theo Nghị quyết 202/2025/QH15 (11 giữ nguyên + 23 hợp nhất)
POST34_SPECS: list[tuple[str, str, list[str]]] = [
    # 11 đơn vị giữ nguyên
    ("ha-noi", "Thành phố Hà Nội", ["ha-noi"]),
    ("hue", "Thành phố Huế", ["hue"]),
    ("cao-bang", "Tỉnh Cao Bằng", ["cao-bang"]),
    ("dien-bien", "Tỉnh Điện Biên", ["dien-bien"]),
    ("ha-tinh", "Tỉnh Hà Tĩnh", ["ha-tinh"]),
    ("lai-chau", "Tỉnh Lai Châu", ["lai-chau"]),
    ("lang-son", "Tỉnh Lạng Sơn", ["lang-son"]),
    ("nghe-an", "Tỉnh Nghệ An", ["nghe-an"]),
    ("quang-ninh", "Tỉnh Quảng Ninh", ["quang-ninh"]),
    ("thanh-hoa", "Tỉnh Thanh Hóa", ["thanh-hoa"]),
    ("son-la", "Tỉnh Sơn La", ["son-la"]),
    # 23 đơn vị hợp nhất
    ("tuyen-quang", "Tỉnh Tuyên Quang", ["ha-giang", "tuyen-quang"]),
    ("lao-cai", "Tỉnh Lào Cai", ["yen-bai", "lao-cai"]),
    ("thai-nguyen", "Tỉnh Thái Nguyên", ["bac-kan", "thai-nguyen"]),
    ("phu-tho", "Tỉnh Phú Thọ", ["vinh-phuc", "hoa-binh", "phu-tho"]),
    ("bac-ninh", "Tỉnh Bắc Ninh", ["bac-giang", "bac-ninh"]),
    ("hung-yen", "Tỉnh Hưng Yên", ["thai-binh", "hung-yen"]),
    ("hai-phong", "Thành phố Hải Phòng", ["hai-phong", "hai-duong"]),
    ("ninh-binh", "Tỉnh Ninh Bình", ["ha-nam", "nam-dinh", "ninh-binh"]),
    ("quang-tri", "Tỉnh Quảng Trị", ["quang-binh", "quang-tri"]),
    ("da-nang", "Thành phố Đà Nẵng", ["da-nang", "quang-nam"]),
    ("quang-ngai", "Tỉnh Quảng Ngãi", ["kon-tum", "quang-ngai"]),
    ("gia-lai", "Tỉnh Gia Lai", ["binh-dinh", "gia-lai"]),
    ("khanh-hoa", "Tỉnh Khánh Hòa", ["ninh-thuan", "khanh-hoa"]),
    ("lam-dong", "Tỉnh Lâm Đồng", ["dak-nong", "binh-thuan", "lam-dong"]),
    ("dak-lak", "Tỉnh Đắk Lắk", ["phu-yen", "dak-lak"]),
    ("ho-chi-minh", "Thành phố Hồ Chí Minh", ["ho-chi-minh", "ba-ria-vung-tau", "binh-duong"]),
    ("dong-nai", "Tỉnh Đồng Nai", ["binh-phuoc", "dong-nai"]),
    ("tay-ninh", "Tỉnh Tây Ninh", ["long-an", "tay-ninh"]),
    ("can-tho", "Thành phố Cần Thơ", ["can-tho", "soc-trang", "hau-giang"]),
    ("vinh-long", "Tỉnh Vĩnh Long", ["ben-tre", "tra-vinh", "vinh-long"]),
    ("dong-thap", "Tỉnh Đồng Tháp", ["tien-giang", "dong-thap"]),
    ("ca-mau", "Tỉnh Cà Mau", ["bac-lieu", "ca-mau"]),
    ("an-giang", "Tỉnh An Giang", ["kien-giang", "an-giang"]),
]


def download_if_needed(url: str, dest: Path) -> Path:
    dest.parent.mkdir(parents=True, exist_ok=True)
    if not dest.exists():
        print(f"Downloading {url} -> {dest}")
        req = urllib.request.Request(url, headers={"User-Agent": "DaiVietSuDo-ProvincesBuilder/1.0"})
        with urllib.request.urlopen(req, timeout=60) as resp, open(dest, "wb") as f:
            f.write(resp.read())
    return dest


def round_coords(obj: Any, decimals: int = 3) -> Any:
    if isinstance(obj, (list, tuple)):
        if obj and isinstance(obj[0], (int, float)):
            return [round(float(x), decimals) for x in obj]
        return [round_coords(item, decimals) for item in obj]
    return obj


def is_protected_island(poly: Polygon) -> bool:
    for pt in PROTECTED_COASTAL_ISLANDS:
        if poly.buffer(0.03).contains(pt):
            return True
    return False


def clean_polygons(geom, min_area: float = 0.0012, drop_small_holes: float = 0.002) -> MultiPolygon:
    """Chuẩn hóa hình học thành MultiPolygon hợp lệ, loại mảnh đá vi mô & khe hở đường nối."""
    if geom is None or geom.is_empty:
        return MultiPolygon([])
    if not geom.is_valid:
        geom = make_valid(geom)

    raw_polys: list[Polygon] = []

    def collect(g):
        if g.is_empty:
            return
        if g.geom_type == "Polygon":
            raw_polys.append(g)
        elif g.geom_type in ("MultiPolygon", "GeometryCollection"):
            for sub in g.geoms:
                collect(sub)

    collect(geom)

    cleaned: list[Polygon] = []
    for p in raw_polys:
        # Không đưa đa giác xa bờ vượt 110.2°E vào lớp địa giới tỉnh (Hoàng Sa/Trường Sa vẽ ở #layer-islands)
        if p.bounds[0] > 110.2:
            continue
        if p.area < min_area and not is_protected_island(p):
            continue
        # Loại bỏ các lỗ hở vi mô phát sinh khi gộp ranh giới
        kept_holes = [ring for ring in p.interiors if Polygon(ring).area >= drop_small_holes]
        np_poly = Polygon(p.exterior, kept_holes)
        if not np_poly.is_valid:
            np_poly = make_valid(np_poly)
            if np_poly.geom_type != "Polygon":
                for sub in getattr(np_poly, "geoms", []):
                    if sub.geom_type == "Polygon" and sub.area > 1e-6:
                        cleaned.append(sub)
                continue
        if np_poly.area > 1e-6:
            cleaned.append(np_poly)

    # Bảo đảm không bao giờ rỗng (giữ đa giác lớn nhất nếu bị lọc quá tay)
    if not cleaned and raw_polys:
        biggest = max(raw_polys, key=lambda x: x.area)
        cleaned.append(Polygon(biggest.exterior))

    cleaned.sort(key=lambda p: -p.area)
    return MultiPolygon(cleaned)


def geom_to_geojson(mp: MultiPolygon, decimals: int = 4) -> dict[str, Any]:
    grid = 10 ** (-decimals)
    snapped = clean_polygons(make_valid(set_precision(mp, grid)), min_area=0.0001)
    data = mapping(snapped)
    return {
        "type": "MultiPolygon",
        "coordinates": round_coords(data["coordinates"], decimals),
    }


def compute_label_coords(mp: MultiPolygon) -> list[float]:
    """Lấy representative_point() trên đa giác lớn nhất để nhãn luôn nằm gọn trong phần đất liền tỉnh."""
    largest = max(mp.geoms, key=lambda p: p.area)
    pt = largest.representative_point()
    return [round(float(pt.x), 3), round(float(pt.y), 3)]


def compute_graph_coloring(items: list[tuple[str, MultiPolygon]], num_colors: int = 7) -> dict[str, int]:
    """Tô màu đồ thị cân bằng bảo đảm không có hai tỉnh giáp ranh nào trùng màu nền pastel."""
    buffered = {pid: geom.buffer(0.015) for pid, geom in items}
    adj: dict[str, set[str]] = {pid: set() for pid, _ in items}

    ids = [pid for pid, _ in items]
    for i in range(len(ids)):
        id_a = ids[i]
        ga = buffered[id_a]
        ba = ga.bounds
        for j in range(i + 1, len(ids)):
            id_b = ids[j]
            gb = buffered[id_b]
            bb = gb.bounds
            if ba[2] < bb[0] or bb[2] < ba[0] or ba[3] < bb[1] or bb[3] < ba[1]:
                continue
            if ga.intersects(gb):
                adj[id_a].add(id_b)
                adj[id_b].add(id_a)

    # Sắp xếp theo bậc giảm dần và chọn màu ít dùng nhất trong các màu hợp lệ để phân bổ đều bảng màu
    ordered = sorted(ids, key=lambda x: (-len(adj[x]), x))
    colors: dict[str, int] = {}
    usage = [0] * num_colors
    for pid in ordered:
        used = {colors[nb] for nb in adj[pid] if nb in colors}
        candidates = [c for c in range(num_colors) if c not in used]
        chosen = min(candidates, key=lambda c: (usage[c], c)) if candidates else 0
        colors[pid] = chosen
        usage[chosen] += 1
    return colors


def load_con_dao_geometry() -> Any | None:
    """Nạp đa giác Côn Đảo chuẩn WGS84 từ data/vietnam-geo.json để bổ sung cho Bà Rịa – Vũng Tàu / TP.HCM."""
    vgeo_path = ROOT_DIR / "data" / "vietnam-geo.json"
    if not vgeo_path.exists():
        return None
    vgeo = json.loads(vgeo_path.read_text(encoding="utf-8"))
    for item in vgeo.get("islands", []):
        if item.get("id") == "con-dao" and item.get("geometry"):
            return make_valid(shape(item["geometry"])).buffer(0)
    return None


def build_datasets(gadm_gj: dict[str, Any], simplify_tol: float = 0.0085) -> dict[str, Any]:
    raw_by_gadm: dict[str, Any] = {}
    for feat in gadm_gj["features"]:
        name_1 = feat["properties"]["NAME_1"]
        raw_by_gadm[name_1] = make_valid(shape(feat["geometry"])).buffer(0)

    # Bổ sung hình học Côn Đảo (WGS84) vào Bà Rịa – Vũng Tàu (GADM 4.1 bỏ sót đảo này)
    con_dao_geom = load_con_dao_geometry()
    if con_dao_geom is not None and "BàRịa-VũngTàu" in raw_by_gadm:
        raw_by_gadm["BàRịa-VũngTàu"] = unary_union([raw_by_gadm["BàRịa-VũngTàu"], con_dao_geom])

    # 1. Xây dựng 63 tỉnh trước sáp nhập
    pre63_raw: dict[str, Any] = {}
    pre63_clean: list[tuple[str, str, MultiPolygon]] = []

    for gadm_name, pid, vn_name in PRE63_SPECS:
        if gadm_name not in raw_by_gadm:
            raise KeyError(f"Thiếu tỉnh {gadm_name} trong dữ liệu GADM")
        raw_geom = raw_by_gadm[gadm_name]
        pre63_raw[pid] = raw_geom

        simp = raw_geom.simplify(simplify_tol, preserve_topology=True)
        mp = clean_polygons(simp)
        pre63_clean.append((pid, vn_name, mp))

    pre_colors = compute_graph_coloring([(pid, mp) for pid, _, mp in pre63_clean], num_colors=7)

    pre63_entries = []
    for pid, vn_name, mp in pre63_clean:
        b = mp.bounds
        pre63_entries.append(
            {
                "id": pid,
                "name": vn_name,
                "colorIndex": pre_colors[pid],
                "labelCoords": compute_label_coords(mp),
                "bounds": [round(b[0], 3), round(b[1], 3), round(b[2], 3), round(b[3], 3)],
                "geometry": geom_to_geojson(mp),
            }
        )

    # 2. Gộp hình học 63 -> 34 bằng shapely.ops.unary_union (xóa triệt để đường ranh nội bộ)
    post34_clean: list[tuple[str, str, MultiPolygon]] = []
    for new_id, new_name, member_ids in POST34_SPECS:
        parts = [pre63_raw[mid] for mid in member_ids]
        if len(parts) == 1:
            merged = parts[0]
        else:
            # Đóng khe hở vi mô (~45m) dọc biên giới chung giữa các tỉnh hợp nhất rồi trả về biên gốc
            merged = unary_union([p.buffer(0.00045) for p in parts]).buffer(-0.00045)
            merged = make_valid(merged).buffer(0)
        simp = merged.simplify(simplify_tol, preserve_topology=True)
        mp = clean_polygons(simp)
        post34_clean.append((new_id, new_name, mp))

    post_colors = compute_graph_coloring([(pid, mp) for pid, _, mp in post34_clean], num_colors=7)

    post34_entries = []
    for new_id, new_name, mp in post34_clean:
        b = mp.bounds
        post34_entries.append(
            {
                "id": new_id,
                "name": new_name,
                "colorIndex": post_colors[new_id],
                "labelCoords": compute_label_coords(mp),
                "bounds": [round(b[0], 3), round(b[1], 3), round(b[2], 3), round(b[3], 3)],
                "geometry": geom_to_geojson(mp),
            }
        )

    return {
        "meta": {
            "title": "Dữ liệu Địa giới Hành chính Việt Nam 63 ↔ 34 — Đại Việt Sử Đồ",
            "version": "1.0.0",
            "generatedAt": date.today().isoformat(),
            "projection": "WGS84",
            "source": (
                "Ranh giới cấp tỉnh chuẩn hóa từ GADM 4.1 ADM1 Việt Nam (WGS84, dùng cho mục đích "
                "giáo dục và nghiên cứu phi thương mại); gộp 63 → 34 đơn vị bằng thuật toán "
                "shapely.ops.unary_union theo Nghị quyết số 202/2025/QH15 ngày 12/6/2025 của Quốc hội khóa XV."
            ),
            "sovereigntyNote": (
                "Dữ liệu 100% cục bộ, không chứa đường lưỡi bò. Quần đảo Hoàng Sa (TP. Đà Nẵng) "
                "và Quần đảo Trường Sa (tỉnh Khánh Hòa) hiển thị trang trọng từ lớp #layer-islands "
                "trong data/vietnam-geo.json."
            ),
            "zeroNineDashLine": True,
            "thirdPartyTiles": False,
            "preCount": len(pre63_entries),
            "postCount": len(post34_entries),
        },
        "pre63": pre63_entries,
        "post34": post34_entries,
    }


def validate_provinces_geo(data: dict[str, Any], raw_bytes: int) -> None:
    print("\n=== KIỂM ĐỊNH CHẤT LƯỢNG & CHỦ QUYỀN data/provinces-geo.json ===")

    size_kb = raw_bytes / 1024.0
    print(f"[OK] Dung lượng tệp: {size_kb:.1f} KB (ngưỡng < 450 KB)")
    assert size_kb < 450.0, f"File quá lớn: {size_kb:.1f} KB"

    pre63 = data["pre63"]
    post34 = data["post34"]
    assert len(pre63) == 63, f"Cần đúng 63 tỉnh cũ, hiện có {len(pre63)}"
    assert len(post34) == 34, f"Cần đúng 34 tỉnh mới, hiện có {len(post34)}"

    # Kiểm tra bảo toàn tổng số 63 tỉnh khi ánh xạ vào 34 tỉnh
    all_mapped = [mid for _, _, mids in POST34_SPECS for mid in mids]
    assert len(all_mapped) == 63 and len(set(all_mapped)) == 63, "Ánh xạ 63 -> 34 bị trùng hoặc sót!"
    assert set(all_mapped) == {p["id"] for p in pre63}, "ID trong POST34_SPECS không khớp pre63!"

    for group_name, entries in [("pre63", pre63), ("post34", post34)]:
        seen_ids = set()
        total_holes = 0
        for item in entries:
            pid = item["id"]
            assert pid not in seen_ids, f"Trùng ID {pid} trong {group_name}"
            seen_ids.add(pid)
            g = shape(item["geometry"])
            assert g.is_valid and not g.is_empty, f"{group_name}/{pid} không hợp lệ"
            assert not g.intersects(HOANG_SA_GUARD_BOX), f"{group_name}/{pid} trùng lặp vùng Hoàng Sa"
            assert not g.intersects(TRUONG_SA_GUARD_BOX), f"{group_name}/{pid} trùng lặp vùng Trường Sa"
            lx, ly = item["labelCoords"]
            assert 102.0 <= lx <= 109.6 and 8.4 <= ly <= 23.5, f"labelCoords ngoài phạm vi: {pid}"
            assert g.buffer(0.002).contains(Point(lx, ly)), f"labelCoords nằm ngoài polygon: {pid}"
            for pl in g.geoms:
                total_holes += len(pl.interiors)
        print(f"[OK] {group_name}: {len(entries)}/{len(entries)} polygon hợp lệ, 0 trùng ID, {total_holes} lỗ nội bộ")

    # Kiểm tra bảo toàn diện tích tổng giữa 63 và 34 tỉnh (chênh lệch < 0.5%)
    area63 = sum(shape(x["geometry"]).area for x in pre63)
    area34 = sum(shape(x["geometry"]).area for x in post34)
    diff_pct = abs(area34 - area63) / area63 * 100.0
    print(f"[OK] Bảo toàn diện tích: pre63={area63:.4f} deg², post34={area34:.4f} deg² (sai lệch {diff_pct:.3f}%)")
    assert diff_pct < 0.5, f"Sai lệch diện tích quá lớn: {diff_pct:.3f}%"

    # Đối chiếu chéo trực tiếp với data/provinces.json nếu đã tồn tại
    if PROVINCES_META_PATH.exists():
        meta_json = json.loads(PROVINCES_META_PATH.read_text(encoding="utf-8"))
        meta_pre = {p["id"] for p in meta_json.get("preMerger63", [])}
        meta_post = {p["id"] for p in meta_json.get("postMerger34", [])}
        geo_pre = {p["id"] for p in pre63}
        geo_post = {p["id"] for p in post34}
        assert meta_pre == geo_pre, f"Lệch pre63 với provinces.json: {meta_pre ^ geo_pre}"
        assert meta_post == geo_post, f"Lệch post34 với provinces.json: {meta_post ^ geo_post}"
        print("[OK] Đối chiếu khớp 100% (63/63 & 34/34 ID) với data/provinces.json")
    else:
        print("[INFO] data/provinces.json chưa tồn tại lúc chạy; sẽ đối chiếu lại ngay khi @research xuất xong")

    # Quét ZERO tile URL bên thứ ba
    dump = json.dumps(data, ensure_ascii=False).lower()
    for bad in ("openstreetmap", "mapbox", "cartocdn", "google.com/maps", "amap", "baidu"):
        assert bad not in dump, f"Phát hiện chuỗi cấm: {bad}"
    print("[OK] ZERO tile server bên thứ 3 & ZERO Nine-Dash Line")


def write_preview_svg(data: dict[str, Any], out_svg: Path) -> None:
    b = {"minLng": 101.8, "maxLng": 110.2, "minLat": 8.2, "maxLat": 23.6}
    w, h = 760, 1280
    palette = ["#E8D7B7", "#D9DFC8", "#E9D1C0", "#D5DFE2", "#E4D4CE", "#DCE2C8", "#E6DEC3"]

    def merc_y(lat: float) -> float:
        rad = math.radians(lat)
        return math.log(math.tan(math.pi / 4.0 + rad / 2.0))

    ymin, ymax = merc_y(b["minLat"]), merc_y(b["maxLat"])

    def proj(lng: float, lat: float) -> tuple[float, float]:
        x = (lng - b["minLng"]) / (b["maxLng"] - b["minLng"]) * w
        y = (ymax - merc_y(lat)) / (ymax - ymin) * h
        return round(x, 1), round(y, 1)

    def mp_to_d(geom: dict[str, Any]) -> str:
        parts = []
        for poly in geom["coordinates"]:
            for ring in poly:
                pts = [proj(p[0], p[1]) for p in ring]
                parts.append("M" + "L".join(f"{x},{y}" for x, y in pts) + "Z")
        return " ".join(parts)

    lines = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">',
        f'<rect width="{w}" height="{h}" fill="#D8E2E4"/>',
    ]
    for item in data["post34"]:
        fill = palette[item["colorIndex"] % len(palette)]
        lines.append(f'<path d="{mp_to_d(item["geometry"])}" fill="{fill}" stroke="#5C4936" stroke-width="1.2"/>')
    for item in data["pre63"]:
        lines.append(
            f'<path d="{mp_to_d(item["geometry"])}" fill="none" stroke="#9E2A2B" '
            f'stroke-opacity="0.45" stroke-dasharray="3 3" stroke-width="0.6"/>'
        )
    for item in data["post34"]:
        lx, ly = proj(item["labelCoords"][0], item["labelCoords"][1])
        short = item["name"].replace("Thành phố ", "").replace("Tỉnh ", "")
        lines.append(
            f'<text x="{lx}" y="{ly}" text-anchor="middle" font-family="sans-serif" '
            f'font-size="9" font-weight="600" fill="#2A241E">{short}</text>'
        )
    lines.append("</svg>")
    out_svg.parent.mkdir(parents=True, exist_ok=True)
    out_svg.write_text("\n".join(lines), encoding="utf-8")
    print(f"[OK] Đã xuất bản xem trước kiểm chứng 34/63 tỉnh: {out_svg}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Build data/provinces-geo.json (63 -> 34 provinces)")
    parser.add_argument(
        "--cache-dir",
        type=Path,
        default=Path(tempfile.gettempdir()) / "daivietsudo_provinces_cache",
        help="Thư mục tạm lưu dữ liệu GADM thô",
    )
    parser.add_argument(
        "--simplify",
        type=float,
        default=0.006,
        help="Độ giản lược Douglas-Peucker (độ WGS84, mặc định 0.006)",
    )
    parser.add_argument(
        "--preview-svg",
        type=Path,
        default=None,
        help="Xuất bản xem trước SVG để kiểm tra hình học trực quan",
    )
    args = parser.parse_args()

    gadm_path = download_if_needed(GADM_VNM_ADM1_URL, args.cache_dir / "gadm41_VNM_1.json")
    with open(gadm_path, encoding="utf-8") as f:
        gadm_gj = json.load(f)

    dataset = build_datasets(gadm_gj, simplify_tol=args.simplify)
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    serialized = json.dumps(dataset, ensure_ascii=False, separators=(",", ":"))
    OUTPUT_PATH.write_text(serialized, encoding="utf-8")

    validate_provinces_geo(dataset, len(serialized.encode("utf-8")))
    print(f"[DONE] Đã tạo {OUTPUT_PATH} ({len(serialized.encode('utf-8')) / 1024:.1f} KB)")

    if args.preview_svg:
        write_preview_svg(dataset, args.preview_svg)


if __name__ == "__main__":
    main()
