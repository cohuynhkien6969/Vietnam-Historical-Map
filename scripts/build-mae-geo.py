#!/usr/bin/env python3
"""
Trích xuất và chuyển đổi hệ tọa độ (VN-2000 Lambert Conformal Conic -> WGS84)
từ PDF công khai CC BY 4.0 của Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam:
  "Bản đồ hành chính Việt Nam 2025, tỷ lệ 1:9.000.000" (HCVN_9tr_2025)
  Nguồn: https://dulieu.mae.gov.vn/downloads/01a17658-5a97-763b-a0d0-a94a6c720c35
  Giấy phép: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)

Đầu ra:
  1. data/provinces-34-mae.json — 34 đơn vị hành chính cấp tỉnh từ 01/7/2025
  2. Cập nhật đồng bộ mainland, neighbors, historicalTerritories trong data/vietnam-geo.json
     để khớp 100% đường biên giới và đường bờ biển từ bản đồ CC BY 4.0 của Bộ.

Tuyệt đối KHÔNG dùng dữ liệu GADM và KHÔNG tự đặt thêm đa giác ngoài lãnh thổ.
"""

from __future__ import annotations

import hashlib
import json
import math
import re
import sys
import zlib
from datetime import date
from pathlib import Path
from typing import Any

import numpy as np
from shapely import set_precision
from shapely.geometry import MultiPolygon, Point, Polygon, box, mapping, shape
from shapely.ops import unary_union
from shapely.validation import make_valid

ROOT_DIR = Path(__file__).resolve().parent.parent
PROVINCES_META_PATH = ROOT_DIR / "data" / "provinces.json"
VIETNAM_GEO_PATH = ROOT_DIR / "data" / "vietnam-geo.json"
OUT_PROVINCES_34_PATH = ROOT_DIR / "data" / "provinces-34-mae.json"

EXPECTED_SHA256 = "8caa80f799a05960f6343f1e93a77e55997d0e3933bbf2e2f66f5a51289d2cf9"
DEFAULT_PDF_PATH = Path(
    r"C:\Users\dds0201\.codex\visualizations\2026\12\16\01a27db3-a2f6-71c0-a6f3-5f03dab8d42e\HCVN_9tr_2025-mae.pdf"
)

# Thứ tự 34 vùng tô f* trong /Layer_18 của HCVN_9tr_2025-mae.pdf (đối chiếu với Layer_47)
LAYER18_IDS: list[str] = """
can-tho ha-noi hai-phong da-nang ho-chi-minh dong-thap dong-nai hung-yen
thanh-hoa tuyen-quang dien-bien quang-ninh vinh-long dak-lak hue an-giang tay-ninh
bac-ninh phu-tho cao-bang lai-chau ha-tinh lam-dong quang-ngai quang-tri lang-son
lao-cai gia-lai nghe-an thai-nguyen ninh-binh son-la ca-mau khanh-hoa
""".split()

BOUNDS = {
    "minLng": 101.0,
    "maxLng": 118.2,
    "minLat": 6.2,
    "maxLat": 24.0,
}
VIEW_BOX = box(BOUNDS["minLng"], BOUNDS["minLat"], BOUNDS["maxLng"], BOUNDS["maxLat"])

HOANG_SA_GUARD_BOX = box(111.0, 15.5, 113.1, 17.5)
TRUONG_SA_GUARD_BOX = box(111.0, 7.4, 116.5, 12.0)

ATTRIBUTION_META = {
    "sourceTitle": "Bản đồ hành chính Việt Nam 2025, tỷ lệ 1:9.000.000 (HCVN_9tr_2025)",
    "author": "Trung tâm Biên giới và Địa giới · Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam",
    "sourceUrl": "https://dulieu.mae.gov.vn/downloads/01a17658-5a97-763b-a0d0-a94a6c720c35",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "pdfSha256": EXPECTED_SHA256,
    "changesMade": (
        "Trích xuất lớp địa phận 34 đơn vị hành chính trên đất liền và lớp nền quốc gia/lân cận "
        "từ tệp PDF gốc; chuyển đổi từ hệ chiếu VN-2000 Lambert Conformal Conic (tọa độ trang PDF) "
        "sang WGS84 [lng, lat], gán mã định danh theo Nghị quyết 202/2025/QH15, giản lược đỉnh và "
        "tính tọa độ nhãn phục vụ hiển thị bản đồ SVG trên web."
    ),
}


def build_vn2000_converter():
    """Khởi tạo hàm chuyển đổi tọa độ cục bộ PDF -> WGS84 [lng, lat] từ tham số GeoPDF /VP."""
    a = 6378137.0
    f = 1.0 / 298.257223563
    e2 = 2.0 * f - f * f
    e = math.sqrt(e2)

    lon0, lat0, lat1, lat2 = map(math.radians, [108.0, 4.0, 11.0, 21.0])
    fe, fn = 1000000.0, 0.0

    def m_fn(phi: float) -> float:
        return math.cos(phi) / math.sqrt(1.0 - e2 * math.sin(phi) ** 2)

    def t_fn(phi: float) -> float:
        s = e * math.sin(phi)
        return math.tan(math.pi / 4.0 - phi / 2.0) / ((1.0 - s) / (1.0 + s)) ** (e / 2.0)

    m1, m2 = m_fn(lat1), m_fn(lat2)
    t0, t1, t2 = t_fn(lat0), t_fn(lat1), t_fn(lat2)
    n = (math.log(m1) - math.log(m2)) / (math.log(t1) - math.log(t2))
    cap_f = m1 / (n * (t1**n))
    rho0 = a * cap_f * (t0**n)

    def fwd_lcc(lat_deg: float, lon_deg: float) -> tuple[float, float]:
        phi, lam = math.radians(lat_deg), math.radians(lon_deg)
        rho = a * cap_f * (t_fn(phi) ** n)
        theta = n * (lam - lon0)
        return fe + rho * math.sin(theta), fn + rho0 - rho * math.cos(theta)

    def inv_lcc(east: float, north: float) -> tuple[float, float]:
        d_e = east - fe
        d_n = rho0 - (north - fn)
        rho = math.copysign(math.hypot(d_e, d_n), n)
        theta = math.atan2(d_e, d_n)
        t = (rho / (a * cap_f)) ** (1.0 / n)
        phi = math.pi / 2.0 - 2.0 * math.atan(t)
        for _ in range(10):
            s = e * math.sin(phi)
            phi = math.pi / 2.0 - 2.0 * math.atan(t * ((1.0 - s) / (1.0 + s)) ** (e / 2.0))
        return math.degrees(phi), math.degrees(theta / n + lon0)

    bx0, by0, bx1, by1 = 11.3386, 85.0392, 586.771, 779.526
    corners = [
        (bx0, by0, 4.33134, 101.927),
        (bx0, by1, 24.2165, 101.296),
        (bx1, by1, 24.0404, 119.16),
        (bx1, by0, 4.17324, 118.111),
    ]
    ens = [fwd_lcc(la, lo) for _, _, la, lo in corners]
    mat_a = np.array([[1.0, px, py] for px, py, _, _ in corners])
    c_e = np.linalg.lstsq(mat_a, [val[0] for val in ens], rcond=None)[0]
    c_n = np.linalg.lstsq(mat_a, [val[1] for val in ens], rcond=None)[0]

    # Kiểm chứng độ lệch chuyển đổi 4 góc < 0.001 độ
    for px, py, lat, lon in corners:
        rlat, rlon = inv_lcc(c_e[0] + c_e[1] * px + c_e[2] * py, c_n[0] + c_n[1] * px + c_n[2] * py)
        assert abs(rlat - lat) < 1e-3 and abs(rlon - lon) < 1e-3

    # CTM tích hợp từ stream 0: 0.24 0 0 -0.24 0 841.88808 và 4.166666667 0 0 -4.166666667 1246.0605 1706.6895
    x_offset = 299.05452
    y_offset = 841.88808 - 409.60548

    def local_to_wgs84(lx: float, ly: float) -> tuple[float, float]:
        px = lx + x_offset
        py = ly + y_offset
        east = c_e[0] + c_e[1] * px + c_e[2] * py
        north = c_n[0] + c_n[1] * px + c_n[2] * py
        lat, lon = inv_lcc(east, north)
        return (lon, lat)

    return local_to_wgs84


def parse_pdf_filled_layer(stream_text: str, layer_name: str, to_wgs84) -> list[MultiPolygon]:
    part = stream_text.split(f"/{layer_name} BDC")[1].split("EMC")[0]
    feats: list[MultiPolygon] = []
    rings: list[list[tuple[float, float]]] = []
    cur: list[tuple[float, float]] = []

    for line in part.splitlines():
        line = line.strip()
        if not line or line.endswith("cm"):
            continue
        parts = line.split()
        op = parts[-1]
        args = parts[:-1]
        if op == "m" and len(args) >= 2:
            if cur:
                rings.append(cur)
                cur = []
            cur.append(to_wgs84(float(args[0]), float(args[1])))
        elif op == "l" and len(args) >= 2:
            cur.append(to_wgs84(float(args[0]), float(args[1])))
        elif op == "h":
            if len(cur) >= 3:
                cur.append(cur[0])
                rings.append(cur)
            cur = []
        elif op == "n":
            rings.clear()
            cur.clear()
        elif op in ("f", "f*"):
            if len(cur) >= 3:
                cur.append(cur[0])
                rings.append(cur)
            cur = []
            polys = []
            for r in rings:
                if len(r) >= 4:
                    p = make_valid(Polygon(r))
                    if not p.is_empty:
                        polys.append(p)
            if polys:
                feats.append(to_multipolygon(unary_union(polys)))
            rings = []
    return feats


def parse_pdf_layer16_rings(stream_text: str, to_wgs84) -> list[Polygon]:
    part = stream_text.split("/Layer_16 BDC")[1].split("EMC")[0]
    polys: list[Polygon] = []
    cur: list[tuple[float, float]] = []
    for line in part.splitlines():
        line = line.strip()
        if not line or line.endswith("cm"):
            continue
        parts = line.split()
        op = parts[-1]
        args = parts[:-1]
        if op == "m" and len(args) >= 2:
            cur = [to_wgs84(float(args[0]), float(args[1]))]
        elif op == "l" and len(args) >= 2:
            cur.append(to_wgs84(float(args[0]), float(args[1])))
        elif op == "h":
            if len(cur) >= 3:
                cur.append(cur[0])
                p = make_valid(Polygon(cur))
                if p.geom_type == "Polygon" and p.area > 1e-6:
                    polys.append(p)
            cur = []
    return polys


def round_coords(obj: Any, decimals: int = 3) -> Any:
    if isinstance(obj, (list, tuple)):
        if obj and isinstance(obj[0], (int, float)):
            return [round(float(x), decimals) for x in obj]
        return [round_coords(item, decimals) for item in obj]
    return obj


def to_multipolygon(geom, min_area: float = 1e-6) -> MultiPolygon:
    if geom is None or geom.is_empty:
        return MultiPolygon([])
    if not geom.is_valid:
        geom = make_valid(geom)
    polys: list[Polygon] = []

    def collect(g):
        if g.is_empty:
            return
        if g.geom_type == "Polygon":
            if g.area > min_area:
                polys.append(g)
        elif g.geom_type in ("MultiPolygon", "GeometryCollection"):
            for sub in g.geoms:
                collect(sub)

    collect(geom)
    polys.sort(key=lambda p: -p.area)
    return MultiPolygon(polys)


def geom_to_geojson(geom, decimals: int = 3) -> dict[str, Any]:
    mp = to_multipolygon(geom)
    data = mapping(mp)
    return {
        "type": "MultiPolygon",
        "coordinates": round_coords(data["coordinates"], decimals),
    }


def compute_graph_colors(geoms: dict[str, MultiPolygon], n_colors: int = 7) -> dict[str, int]:
    ids = list(geoms.keys())
    adj: dict[str, set[str]] = {k: set() for k in ids}
    buffered = {k: g.buffer(0.015) for k, g in geoms.items()}
    for i, id1 in enumerate(ids):
        for id2 in ids[i + 1 :]:
            if buffered[id1].intersects(buffered[id2]):
                adj[id1].add(id2)
                adj[id2].add(id1)

    order = sorted(ids, key=lambda k: -len(adj[k]))
    colors: dict[str, int] = {}
    counts = [0] * n_colors
    for k in order:
        used = {colors[nb] for nb in adj[k] if nb in colors}
        avail = [c for c in range(n_colors) if c not in used]
        chosen = min(avail, key=lambda c: counts[c]) if avail else 0
        colors[k] = chosen
        counts[chosen] += 1
    return colors


def rebuild_historical_territories(mainland: MultiPolygon) -> dict[str, Any]:
    """Tái tạo 14 vùng ước lệ lịch sử cắt khớp gọn trên nền đất liền CC BY 4.0."""
    def half_north(cut_fn):
        xs = np.linspace(101.0, 118.2, 80)
        coords = [(101.0, 24.5), (118.2, 24.5)] + [(float(x), float(cut_fn(x))) for x in reversed(xs)] + [(101.0, 24.5)]
        return make_valid(Polygon(coords))

    def half_south(cut_fn):
        xs = np.linspace(101.0, 118.2, 80)
        coords = [(float(x), float(cut_fn(x))) for x in xs] + [(118.2, 6.0), (101.0, 6.0)]
        coords.append(coords[0])
        return make_valid(Polygon(coords))

    hoanh_son = lambda x: 17.95 + (106.45 - x) * 0.08
    quang_tri_1069 = lambda x: 16.85 + (107.0 - x) * 0.04
    hai_van_1306 = lambda x: 16.15 + (108.1 - x) * 0.03
    cu_mong_1471 = lambda x: 13.55 + (109.1 - x) * 0.02
    song_gianh = lambda x: 17.70 + (106.48 - x) * 0.14
    tay_son_1100 = lambda x: 11.00 + (108.0 - x) * 0.05
    ben_hai_17 = lambda x: 17.00

    specs = [
        ("vanlang_aulac", "Văn Lang – Âu Lạc", "Bắc Bộ đến Hoành Sơn (~18.0°N)", "Cương vực ước lệ vùng lưu vực sông Hồng, sông Mã và sông Cả.", mainland.intersection(half_north(lambda x: 18.02 + (106.4 - x) * 0.06))),
        ("bac_thuoc", "Thời kỳ Bắc thuộc (179 TCN – 938)", "Giao Châu đến Hoành Sơn (~17.95°N)", "Phạm vi Giao Châu và các chính quyền tự chủ họ Khúc, Dương Đình Nghệ.", mainland.intersection(half_north(hoanh_son))),
        ("ngo_dinh_tienle", "Ngô – Đinh – Tiền Lê (939–1009)", "Biên giới phía Bắc đến Đèo Ngang (~17.95°N)", "Cương vực quốc gia độc lập từ biên giới phía Bắc tới dãy Hoành Sơn.", mainland.intersection(half_north(hoanh_son))),
        ("ly", "Triều Lý (1009–1225)", "Biên giới phía Bắc đến Bắc Quảng Trị (~16.85°N)", "Mở rộng ba châu Địa Lý, Ma Linh, Bố Chính từ năm 1069.", mainland.intersection(half_north(quang_tri_1069))),
        ("tran_ho", "Triều Trần – Hồ (1226–1407)", "Biên giới phía Bắc đến Đèo Hải Vân (~16.15°N)", "Tiếp nhận châu Ô, châu Lý (Thuận Hóa) năm 1306.", mainland.intersection(half_north(hai_van_1306))),
        ("le_so", "Triều Lê sơ (1428–1527)", "Biên giới phía Bắc đến Đèo Cù Mông (~13.55°N)", "Mở rộng vùng Thuận – Quảng và lập đạo Quảng Nam năm 1471.", mainland.intersection(half_north(cu_mong_1471))),
        ("dang_ngoai", "Đàng Ngoài (Vua Lê – Chúa Trịnh)", "Biên giới phía Bắc đến Sông Gianh (~17.70°N)", "Kiểm soát Bắc Bộ và Bắc Trung Bộ tới Sông Gianh (Quảng Bình).", mainland.intersection(half_north(song_gianh))),
        ("dang_trong", "Đàng Trong (Các Chúa Nguyễn)", "Từ Sông Gianh (~17.70°N) tới mũi Cà Mau", "Mở mang Nam Trung Bộ và hoàn tất xác lập vùng Nam Bộ năm 1757.", mainland.intersection(half_south(song_gianh))),
        ("tay_son", "Nhà Tây Sơn (1771–1802)", "Biên giới phía Bắc đến Nam Trung Bộ (~11.0°N)", "Vùng kiểm soát thời Quang Trung (1788–1792) sau khi xóa ranh giới Sông Gianh.", mainland.intersection(half_north(tay_son_1100))),
        ("nguyen", "Nhà Nguyễn thống nhất (1802–1884)", "Toàn vẹn đất liền chữ S từ Bắc vào Nam", "Thống nhất đất liền từ Lạng Sơn tới mũi Cà Mau và thực thi chủ quyền Hoàng Sa – Trường Sa.", mainland),
        ("phap_thuoc", "Thời kỳ Pháp thuộc (1884–1945)", "Toàn bộ đất liền Việt Nam", "Đất liền Việt Nam dưới chế độ chia tách Bắc Kỳ – Trung Kỳ – Nam Kỳ.", mainland),
        ("vn_bac_1954", "Miền Bắc (VNDCCH, 1954–1975)", "Biên giới phía Bắc đến Vĩ tuyến 17 / Sông Bến Hải", "Phía Bắc giới tuyến quân sự tạm thời Vĩ tuyến 17 (Hiệp định Genève 1954).", mainland.intersection(half_north(ben_hai_17))),
        ("vn_nam_1954", "Miền Nam (1954–1975)", "Từ Vĩ tuyến 17 / Sông Bến Hải đến mũi Cà Mau", "Phía Nam giới tuyến quân sự tạm thời Vĩ tuyến 17 (1954–1975).", mainland.intersection(half_south(ben_hai_17))),
        ("vn_hien_dai", "CHXHCN Việt Nam (1975–nay)", "Toàn vẹn đất liền chữ S, Hoàng Sa & Trường Sa", "Lãnh thổ thống nhất, toàn vẹn chủ quyền của nước CHXHCN Việt Nam.", mainland),
    ]

    out: dict[str, Any] = {}
    for tid, label, south_note, note, geom in specs:
        mp = to_multipolygon(geom)
        c = mp.centroid
        b = mp.bounds
        out[tid] = {
            "id": tid,
            "label": label,
            "southLimitNote": south_note,
            "note": note,
            "centroid": [round(c.x, 4), round(c.y, 4)],
            "bounds": {
                "minLng": round(b[0], 4),
                "minLat": round(b[1], 4),
                "maxLng": round(b[2], 4),
                "maxLat": round(b[3], 4),
            },
            "geometry": geom_to_geojson(mp, decimals=3),
        }
    return out


def main() -> None:
    pdf_path = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else DEFAULT_PDF_PATH
    if not pdf_path.exists():
        raise SystemExit(f"Không tìm thấy PDF nguồn: {pdf_path}")
    if pdf_path.is_relative_to(ROOT_DIR):
        raise SystemExit("Giữ PDF gốc ngoài thư mục dự án.")

    pdf_bytes = pdf_path.read_bytes()
    actual_sha = hashlib.sha256(pdf_bytes).hexdigest()
    if actual_sha != EXPECTED_SHA256:
        raise SystemExit(f"SHA-256 PDF không khớp: {actual_sha}")

    provinces_meta = json.loads(PROVINCES_META_PATH.read_text(encoding="utf-8"))
    meta_by_id = {p["id"]: p for p in provinces_meta["postMerger34"]}
    assert set(meta_by_id.keys()) == set(LAYER18_IDS)

    raw_streams = re.findall(rb"stream\r?\n(.*?)\r?\nendstream", pdf_bytes, re.S)
    stream0 = zlib.decompress(raw_streams[0]).decode("latin1", "replace")

    to_wgs84 = build_vn2000_converter()

    # 1. Trích xuất và chuẩn hóa 34 tỉnh từ Layer_18
    raw_feats = parse_pdf_filled_layer(stream0, "Layer_18", to_wgs84)
    assert len(raw_feats) == 34, f"Kỳ vọng 34 vùng Layer_18, đọc được {len(raw_feats)}"

    geoms34: dict[str, MultiPolygon] = {}
    for fid, mp in zip(LAYER18_IDS, raw_feats, strict=True):
        # Đóng khe hở nhỏ bằng set_precision & simplify nhẹ để giữ sắc nét khi zoom
        simplified = mp.simplify(0.004, preserve_topology=True)
        snapped = set_precision(simplified, 1e-4)
        geoms34[fid] = to_multipolygon(snapped)

    colors = compute_graph_colors(geoms34, n_colors=7)

    post34_features = []
    for item in provinces_meta["postMerger34"]:
        fid = item["id"]
        mp = geoms34[fid]
        largest = max(mp.geoms, key=lambda p: p.area)
        rep = largest.representative_point()
        b = mp.bounds
        post34_features.append(
            {
                "id": fid,
                "name": item["name"],
                "shortName": item["shortName"],
                "colorIndex": colors[fid],
                "labelCoords": [round(rep.x, 3), round(rep.y, 3)],
                "bounds": [round(b[0], 3), round(b[1], 3), round(b[2], 3), round(b[3], 3)],
                "geometry": geom_to_geojson(mp, decimals=3),
            }
        )

    out_34 = {
        "meta": {
            "title": "Địa giới 34 tỉnh, thành phố Việt Nam từ 01/7/2025 (Nguồn CC BY 4.0 của Bộ)",
            "version": "1.0.0-mae-ccby4",
            "generatedAt": date.today().isoformat(),
            "projection": "WGS84",
            "postCount": len(post34_features),
            "attribution": ATTRIBUTION_META,
            "note": (
                "Chuyển đổi từ lớp địa phận đất liền trong bản đồ tỷ lệ 1:9.000.000 của Cục Đo đạc, "
                "Bản đồ và Thông tin địa lý Việt Nam (CC BY 4.0) phục vụ hiển thị web tương tác. "
                "Đối với 63 tỉnh trước sắp xếp năm 2025, dự án giữ tra cứu dạng danh sách "
                "trong khi chờ cấp quyền dữ liệu vector từ VNSDI."
            ),
        },
        "post34": post34_features,
    }

    OUT_PROVINCES_34_PATH.write_text(
        json.dumps(out_34, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )

    # 2. Đồng bộ mainland, neighbors và historicalTerritories trong vietnam-geo.json
    #    từ chính nguồn CC BY 4.0 để khớp khít 100% và không lệ thuộc biên giới Natural Earth.
    vgeo = json.loads(VIETNAM_GEO_PATH.read_text(encoding="utf-8"))

    # Gộp 34 tỉnh thành phần đất liền quốc gia chuẩn xác (kèm buffer nhẹ 0.002 để hàn khe hở số học giữa các tỉnh)
    merged_mainland = unary_union([mp.buffer(0.002) for mp in geoms34.values()]).buffer(-0.002)
    mainland_mp = to_multipolygon(set_precision(merged_mainland.simplify(0.004, preserve_topology=True), 1e-4))
    assert mainland_mp.is_valid and not mainland_mp.is_empty

    # Trích xuất vùng lân cận từ Layer_12 + đảo Hải Nam từ Layer_16 (cắt gọn theo VIEW_BOX, trừ mainland)
    raw_neighbors = parse_pdf_filled_layer(stream0, "Layer_12", to_wgs84)
    rings16 = parse_pdf_layer16_rings(stream0, to_wgs84)
    hainan_polys = [
        p for p in rings16
        if 2.0 < p.area < 4.5 and 108.5 <= p.centroid.x <= 111.0 and 18.0 <= p.centroid.y <= 20.5
    ]

    neighbor_specs = []
    mainland_guard = mainland_mp.buffer(0.003)
    for idx, nmp in enumerate(raw_neighbors):
        clipped = nmp.intersection(VIEW_BOX).difference(mainland_guard)
        clipped = clipped.difference(HOANG_SA_GUARD_BOX).difference(TRUONG_SA_GUARD_BOX)
        clean_mp = to_multipolygon(set_precision(clipped.simplify(0.006, preserve_topology=True), 1e-4), min_area=0.5)
        if clean_mp.is_empty:
            continue
        c = clean_mp.centroid
        # Chỉ giữ các quốc gia đất liền lân cận Việt Nam (bỏ các góc đảo xa ở rìa Đông Nam)
        if c.y < 10.5 and c.x > 109.0:
            continue
        label = None
        if 101.0 <= c.x <= 107.0 and 17.5 <= c.y <= 22.0:
            label = "LÀO"
        elif 102.5 <= c.x <= 107.5 and 10.5 <= c.y <= 14.5:
            label = "CAMPUCHIA"
        elif 101.0 <= c.x <= 104.5 and 12.0 <= c.y <= 18.0:
            label = "THÁI LAN"
        elif c.y > 20.5:
            label = "TRUNG QUỐC"
        entry: dict[str, Any] = {
            "id": f"neighbor-{idx}",
            "geometry": geom_to_geojson(clean_mp, decimals=3),
        }
        if label:
            entry["label"] = label
            entry["labelCoords"] = [round(c.x, 2), round(c.y, 2)]
        neighbor_specs.append(entry)

    if hainan_polys:
        hn_u = unary_union(hainan_polys).intersection(VIEW_BOX)
        hn_mp = to_multipolygon(set_precision(hn_u.simplify(0.006, preserve_topology=True), 1e-4), min_area=0.01)
        if not hn_mp.is_empty:
            neighbor_specs.append(
                {
                    "id": "hainan",
                    "label": "ĐẢO HẢI NAM",
                    "labelCoords": [109.75, 19.2],
                    "geometry": geom_to_geojson(hn_mp, decimals=3),
                }
            )

    # Kiểm định neighbors tuyệt đối không xâm phạm Hoàng Sa / Trường Sa
    for nb in neighbor_specs:
        g_nb = shape(nb["geometry"])
        assert not g_nb.intersects(HOANG_SA_GUARD_BOX), f"Xâm phạm Hoàng Sa: {nb['id']}"
        assert not g_nb.intersects(TRUONG_SA_GUARD_BOX), f"Xâm phạm Trường Sa: {nb['id']}"

    vgeo["meta"] = {
        "title": "Dữ liệu Địa lý Việt Nam — Đại Việt Sử Đồ",
        "version": "1.1.0-mae-ccby4",
        "generatedAt": date.today().isoformat(),
        "projection": "WGS84",
        "source": (
            "Đất liền, đường biên giới, vùng lân cận nền: trích xuất và chuyển đổi từ "
            "Bản đồ hành chính Việt Nam 2025, tỷ lệ 1:9.000.000 (HCVN_9tr_2025) của "
            "Trung tâm Biên giới và Địa giới · Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam "
            "(CC BY 4.0). Quần đảo Hoàng Sa, Trường Sa, các đảo ven bờ và 13 tuyến sông lịch sử "
            "được chú giải riêng phục vụ học tập."
        ),
        "attribution": ATTRIBUTION_META,
        "sovereigntyCommitment": (
            "Dữ liệu địa lý 100% cục bộ, không dùng tile server bên thứ ba, không chứa đường lưỡi bò; "
            "thể hiện đầy đủ đất liền Việt Nam, Quần đảo Hoàng Sa (Đà Nẵng), Quần đảo Trường Sa (Khánh Hòa) và Biển Đông."
        ),
        "historicalTerritoriesNote": (
            "Các đa giác trong historicalTerritories cắt ước lệ trên phần đất liền để minh họa tiến trình "
            "lịch sử các triều đại; không đại diện đường biên giới pháp lý cổ đại."
        ),
        "zeroNineDashLine": True,
        "thirdPartyTiles": False,
    }
    vgeo["mainland"] = geom_to_geojson(mainland_mp, decimals=3)
    vgeo["neighbors"] = neighbor_specs
    vgeo["historicalTerritories"] = rebuild_historical_territories(mainland_mp)

    VIETNAM_GEO_PATH.write_text(
        json.dumps(vgeo, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )

    p34_kb = OUT_PROVINCES_34_PATH.stat().st_size / 1024.0
    vg_kb = VIETNAM_GEO_PATH.stat().st_size / 1024.0
    print(f"[OK] Xuất {OUT_PROVINCES_34_PATH.name}: {len(post34_features)} tỉnh/TP, {p34_kb:.1f} KB")
    print(f"[OK] Cập nhật {VIETNAM_GEO_PATH.name}: mainland {len(mainland_mp.geoms)} đa giác, {len(neighbor_specs)} lân cận, {vg_kb:.1f} KB")


if __name__ == "__main__":
    main()
