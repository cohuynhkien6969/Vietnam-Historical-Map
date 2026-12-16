#!/usr/bin/env python3
"""
Build script for data/vietnam-geo.json — Đại Việt Sử Đồ (Bản đồ Lịch sử Việt Nam).

Nguồn hình học:
- Natural Earth 10m public domain (ne_10m_admin_0_countries.geojson,
  ne_10m_rivers_lake_centerlines.geojson): chỉ lọc thuần hình học đường bờ biển,
  biên giới đất liền Việt Nam và vùng đất liền lân cận trung tính.
- Loại bỏ tuyệt đối mọi đảo thuộc Quần đảo Hoàng Sa / Trường Sa bị gắn nhầm
  trong dữ liệu quốc tế; hiệu đính đầy đủ tọa độ Quần đảo Hoàng Sa (Việt Nam),
  Quần đảo Trường Sa (Việt Nam), các đảo ven bờ và 11 tuyến sông lịch sử.
- 100% cục bộ, ZERO Nine-Dash Line, ZERO tile server bên thứ ba.
"""

from __future__ import annotations

import argparse
import json
import math
import os
import tempfile
import urllib.request
from datetime import date
from pathlib import Path
from typing import Any

from shapely.geometry import (
    LineString,
    MultiLineString,
    MultiPolygon,
    Point,
    Polygon,
    box,
    mapping,
    shape,
)
from shapely.ops import unary_union
from shapely.validation import make_valid

ROOT_DIR = Path(__file__).resolve().parent.parent
OUTPUT_PATH = ROOT_DIR / "data" / "vietnam-geo.json"

NE_COUNTRIES_URL = (
    "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/"
    "geojson/ne_10m_admin_0_countries.geojson"
)
NE_RIVERS_URL = (
    "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/"
    "geojson/ne_10m_rivers_lake_centerlines.geojson"
)

BOUNDS = {
    "minLng": 101.0,
    "maxLng": 118.2,
    "minLat": 6.2,
    "maxLat": 24.0,
}

VIEW_BOX = box(BOUNDS["minLng"], BOUNDS["minLat"], BOUNDS["maxLng"], BOUNDS["maxLat"])

# Vùng bảo vệ chủ quyền Hoàng Sa & Trường Sa: cấm tuyệt đối lớp neighbors xâm phạm
HOANG_SA_GUARD_BOX = box(111.0, 15.5, 113.1, 17.5)
TRUONG_SA_GUARD_BOX = box(111.0, 7.4, 116.5, 12.0)


def download_if_needed(url: str, dest: Path) -> Path:
    dest.parent.mkdir(parents=True, exist_ok=True)
    if not dest.exists():
        print(f"Downloading {url} -> {dest}")
        req = urllib.request.Request(url, headers={"User-Agent": "DaiVietSuDo-GeoBuilder/1.0"})
        with urllib.request.urlopen(req, timeout=60) as resp, open(dest, "wb") as f:
            f.write(resp.read())
    return dest


def round_coords(obj: Any, decimals: int = 4) -> Any:
    if isinstance(obj, (list, tuple)):
        if obj and isinstance(obj[0], (int, float)):
            return [round(float(x), decimals) for x in obj]
        return [round_coords(item, decimals) for item in obj]
    return obj


def to_multipolygon(geom) -> MultiPolygon:
    """Chuẩn hóa bất kỳ hình học diện nào thành MultiPolygon hợp lệ, loại rác diện tích nhỏ."""
    if geom is None or geom.is_empty:
        return MultiPolygon([])
    if not geom.is_valid:
        geom = make_valid(geom)

    polys: list[Polygon] = []

    def collect(g):
        if g.is_empty:
            return
        if g.geom_type == "Polygon":
            if g.area > 1e-6:
                polys.append(g)
        elif g.geom_type in ("MultiPolygon", "GeometryCollection"):
            for sub in g.geoms:
                collect(sub)

    collect(geom)
    # Sắp xếp giảm dần theo diện tích để đa giác chính luôn đứng đầu
    polys.sort(key=lambda p: -p.area)
    return MultiPolygon(polys)


def geom_to_geojson(geom, decimals: int = 3) -> dict[str, Any]:
    mp = to_multipolygon(geom)
    data = mapping(mp)
    return {
        "type": "MultiPolygon",
        "coordinates": round_coords(data["coordinates"], decimals),
    }


def linestring_to_geojson(line: LineString, decimals: int = 3) -> dict[str, Any]:
    coords = [[round(float(x), decimals), round(float(y), decimals)] for x, y in line.coords]
    return {"type": "LineString", "coordinates": coords}


def make_small_island_polygon(lng: float, lat: float, rx: float, ry: float, n: int = 12) -> Polygon:
    pts = []
    for i in range(n):
        angle = 2.0 * math.pi * i / n
        pts.append((lng + rx * math.cos(angle), lat + ry * math.sin(angle)))
    pts.append(pts[0])
    return Polygon(pts)


def split_half_plane_north(polyline_pts: list[tuple[float, float]]) -> Polygon:
    """Tạo nửa mặt phẳng phía Bắc đường phân chia (từ Tây sang Đông)."""
    pts = sorted(polyline_pts, key=lambda p: p[0])
    # Kéo dài hai đầu vượt khung bản đồ
    west_y = pts[0][1]
    east_y = pts[-1][1]
    ring = [(100.0, west_y)] + pts + [(119.0, east_y), (119.0, 25.0), (100.0, 25.0), (100.0, west_y)]
    return make_valid(Polygon(ring))


def split_half_plane_south(polyline_pts: list[tuple[float, float]]) -> Polygon:
    """Tạo nửa mặt phẳng phía Nam đường phân chia (bù khít 100% với nửa phía Bắc)."""
    pts = sorted(polyline_pts, key=lambda p: p[0])
    west_y = pts[0][1]
    east_y = pts[-1][1]
    ring = [(100.0, west_y)] + pts + [(119.0, east_y), (119.0, 5.0), (100.0, 5.0), (100.0, west_y)]
    return make_valid(Polygon(ring))


def build_vietnam_mainland_and_coastal(countries_gj: dict[str, Any]):
    vn_feat = next(
        f for f in countries_gj["features"] if f["properties"].get("ADMIN") == "Vietnam"
    )
    raw_vn = make_valid(shape(vn_feat["geometry"]))
    polys = list(raw_vn.geoms) if raw_vn.geom_type == "MultiPolygon" else [raw_vn]

    # Tách các đảo ven bờ lớn theo vị trí địa lý để đặt vào lớp islands.coastal
    coastal_polys: dict[str, Polygon] = {}
    mainland_parts: list[Polygon] = []

    for poly in polys:
        c = poly.centroid
        # Bỏ các chấm vi mô quá nhỏ để giữ file nhẹ, giữ lại các mảnh đất liền và đảo có ý nghĩa
        if poly.area < 0.0012:
            continue
        s_poly = poly.simplify(0.0085, preserve_topology=True)
        if not s_poly.is_valid:
            s_poly = make_valid(s_poly)

        # Nhận diện 4 đảo ven bờ lớn có sẵn hình học Natural Earth 10m
        if 103.8 <= c.x <= 104.2 and 10.0 <= c.y <= 10.5:
            coastal_polys["phu-quoc"] = s_poly
            mainland_parts.append(s_poly)
        elif 106.9 <= c.x <= 107.15 and 20.7 <= c.y <= 20.9:
            coastal_polys["cat-ba"] = s_poly
            mainland_parts.append(s_poly)
        elif 106.5 <= c.x <= 106.7 and 8.6 <= c.y <= 8.8:
            coastal_polys["con-dao"] = s_poly
            mainland_parts.append(s_poly)
        elif 108.85 <= c.x <= 109.05 and 10.45 <= c.y <= 10.6:
            coastal_polys["phu-quy"] = s_poly
            mainland_parts.append(s_poly)
        else:
            mainland_parts.append(s_poly)

    mainland_mp = to_multipolygon(unary_union(mainland_parts))
    return mainland_mp, coastal_polys


def build_neighbors(countries_gj: dict[str, Any]) -> list[dict[str, Any]]:
    neighbors: list[dict[str, Any]] = []

    def find_admin(name: str):
        for f in countries_gj["features"]:
            if f["properties"].get("ADMIN") == name:
                return make_valid(shape(f["geometry"]))
        raise ValueError(f"Không tìm thấy {name} trong Natural Earth")

    # 1. Lào
    laos = find_admin("Laos").intersection(VIEW_BOX).simplify(0.014, preserve_topology=True)
    neighbors.append(
        {
            "id": "laos",
            "name": "Lào",
            "labelCoords": [103.65, 18.6],
            "geometry": geom_to_geojson(laos),
        }
    )

    # 2. Campuchia
    cambodia = find_admin("Cambodia").intersection(VIEW_BOX).simplify(0.014, preserve_topology=True)
    neighbors.append(
        {
            "id": "cambodia",
            "name": "Campuchia",
            "labelCoords": [104.9, 12.7],
            "geometry": geom_to_geojson(cambodia),
        }
    )

    # 3. Thái Lan (chỉ phần phía Tây tiếp giáp Lào & Campuchia trong khung nhìn)
    thailand = find_admin("Thailand").intersection(VIEW_BOX).simplify(0.016, preserve_topology=True)
    neighbors.append(
        {
            "id": "thailand",
            "name": "Thái Lan",
            "labelCoords": [102.2, 15.6],
            "geometry": geom_to_geojson(thailand),
        }
    )

    # 4. Vùng đất liền phía Bắc & Đảo Hải Nam — LỌC SẠCH TUYỆT ĐỐI mọi đảo phía Nam 18.1°N
    china_raw = find_admin("China")
    china_polys = list(china_raw.geoms) if china_raw.geom_type == "MultiPolygon" else [china_raw]

    north_parts: list[Polygon] = []
    hainan_parts: list[Polygon] = []

    for poly in china_polys:
        minx, miny, maxx, maxy = poly.bounds
        # Chặn tuyệt đối bất kỳ đảo nào nằm dưới vĩ độ 18.1°N (tránh 7 đảo Hoàng Sa bị Natural Earth gán nhầm)
        if miny < 18.1:
            continue
        if not poly.intersects(VIEW_BOX):
            continue
        clipped = poly.intersection(VIEW_BOX)
        if clipped.area < 0.01:
            continue
        # Phân tách Đảo Hải Nam (108.5–111.2°E, 18.1–20.2°N) khỏi phần đất liền phía Bắc
        c = poly.centroid
        if 108.5 <= c.x <= 111.2 and 18.1 <= c.y <= 20.25 and poly.area < 5.0:
            hainan_parts.append(clipped.simplify(0.012, preserve_topology=True))
        elif miny >= 20.1:
            north_parts.append(clipped.simplify(0.014, preserve_topology=True))

    neighbors.append(
        {
            "id": "north_mainland",
            "name": "Trung Quốc",
            "labelCoords": [108.0, 23.2],
            "geometry": geom_to_geojson(unary_union(north_parts)),
        }
    )
    neighbors.append(
        {
            "id": "hainan",
            "name": "Đảo Hải Nam",
            "labelCoords": [109.75, 19.2],
            "geometry": geom_to_geojson(unary_union(hainan_parts)),
        }
    )

    return neighbors


def build_islands(coastal_polys: dict[str, Polygon]) -> list[dict[str, Any]]:
    """
    Xuất mảng islands tương thích trực tiếp với AtlasMapRenderer._normalizeIslands:
    - 2 mục quần đảo (hoang-sa, truong-sa) chứa mảng con `islands` với đầy đủ tọa độ chuẩn Việt Nam.
    - 7 đảo ven bờ tiêu biểu ở cấp gốc (không có trường `archipelago` để hiện nhãn đảo ven bờ).
    """
    hoang_sa_group = {
        "id": "hoang-sa",
        "archipelago": "hoang-sa",
        "label": "Quần đảo Hoàng Sa",
        "sublabel": "Việt Nam",
        "adminUnit": "Huyện Hoàng Sa, TP. Đà Nẵng — Việt Nam",
        "center": [112.0, 16.48],
        "bounds": {"minLng": 111.05, "maxLng": 112.95, "minLat": 15.65, "maxLat": 17.2},
        "islands": [
            {"id": "phu-lam", "name": "Đảo Phú Lâm", "group": "Nhóm An Vĩnh", "archipelago": "hoang-sa", "coords": [112.3333, 16.8339], "size": "major"},
            {"id": "hoang-sa-island", "name": "Đảo Hoàng Sa", "group": "Nhóm Lưỡi Liềm", "archipelago": "hoang-sa", "coords": [111.6083, 16.5347], "size": "major"},
            {"id": "linh-con", "name": "Đảo Linh Côn", "group": "Nhóm An Vĩnh", "archipelago": "hoang-sa", "coords": [112.7267, 16.6675], "size": "major"},
            {"id": "tri-ton", "name": "Đảo Tri Tôn", "group": "Nhóm Lưỡi Liềm", "archipelago": "hoang-sa", "coords": [111.2028, 15.7853], "size": "major"},
            {"id": "quang-hoa", "name": "Đảo Quang Hòa", "group": "Nhóm Lưỡi Liềm", "archipelago": "hoang-sa", "coords": [111.7100, 16.4530], "size": "major"},
            {"id": "huu-nhat", "name": "Đảo Hữu Nhật", "group": "Nhóm Lưỡi Liềm", "archipelago": "hoang-sa", "coords": [111.5880, 16.5060], "size": "medium"},
            {"id": "cam-tuyen", "name": "Đảo Cam Tuyền", "group": "Nhóm Lưỡi Liềm", "archipelago": "hoang-sa", "coords": [111.5290, 16.5360], "size": "medium"},
            {"id": "duy-mong", "name": "Đảo Duy Mộng", "group": "Nhóm Lưỡi Liềm", "archipelago": "hoang-sa", "coords": [111.7450, 16.4670], "size": "medium"},
            {"id": "quang-anh", "name": "Đảo Quang Ảnh", "group": "Nhóm Lưỡi Liềm", "archipelago": "hoang-sa", "coords": [111.5170, 16.4500], "size": "medium"},
            {"id": "bach-quy", "name": "Đảo Bạch Quy", "group": "Nhóm Lưỡi Liềm", "archipelago": "hoang-sa", "coords": [112.3610, 16.0580], "size": "medium"},
            {"id": "cay", "name": "Đảo Cây", "group": "Nhóm An Vĩnh", "archipelago": "hoang-sa", "coords": [112.2730, 16.9790], "size": "medium"},
            {"id": "bac", "name": "Đảo Bắc", "group": "Nhóm An Vĩnh", "archipelago": "hoang-sa", "coords": [112.3100, 16.9630], "size": "small"},
            {"id": "trung", "name": "Đảo Trung", "group": "Nhóm An Vĩnh", "archipelago": "hoang-sa", "coords": [112.3230, 16.9560], "size": "small"},
            {"id": "nam", "name": "Đảo Nam", "group": "Nhóm An Vĩnh", "archipelago": "hoang-sa", "coords": [112.3370, 16.9460], "size": "small"},
        ],
    }

    truong_sa_group = {
        "id": "truong-sa",
        "archipelago": "truong-sa",
        "label": "Quần đảo Trường Sa",
        "sublabel": "Việt Nam",
        "adminUnit": "Huyện Trường Sa, tỉnh Khánh Hòa — Việt Nam",
        "center": [113.85, 9.7],
        "bounds": {"minLng": 111.5, "maxLng": 116.0, "minLat": 7.7, "maxLat": 11.65},
        "islands": [
            {"id": "truong-sa-lon", "name": "Đảo Trường Sa Lớn", "group": "Cụm Trường Sa", "archipelago": "truong-sa", "coords": [111.9319, 8.6417], "size": "major"},
            {"id": "song-tu-tay", "name": "Đảo Song Tử Tây", "group": "Cụm Song Tử", "archipelago": "truong-sa", "coords": [114.3317, 11.4294], "size": "major"},
            {"id": "nam-yet", "name": "Đảo Nam Yết", "group": "Cụm Nam Yết", "archipelago": "truong-sa", "coords": [114.3600, 10.1817], "size": "major"},
            {"id": "sinh-ton", "name": "Đảo Sinh Tồn", "group": "Cụm Sinh Tồn", "archipelago": "truong-sa", "coords": [114.3297, 9.8853], "size": "major"},
            {"id": "son-ca", "name": "Đảo Sơn Ca", "group": "Cụm Nam Yết", "archipelago": "truong-sa", "coords": [114.4783, 10.3767], "size": "major"},
            {"id": "phan-vinh", "name": "Đảo Phan Vinh", "group": "Cụm Phan Vinh", "archipelago": "truong-sa", "coords": [113.7086, 8.9753], "size": "major"},
            {"id": "an-bang", "name": "Đảo An Bang", "group": "Cụm An Bang", "archipelago": "truong-sa", "coords": [112.9028, 7.8694], "size": "major"},
            {"id": "truong-sa-dong", "name": "Đảo Trường Sa Đông", "group": "Cụm Trường Sa", "archipelago": "truong-sa", "coords": [112.3450, 8.9360], "size": "medium"},
            {"id": "da-lat", "name": "Đảo Đá Lát", "group": "Cụm Trường Sa", "archipelago": "truong-sa", "coords": [111.6690, 8.6720], "size": "medium"},
            {"id": "da-tay", "name": "Đảo Đá Tây", "group": "Cụm Trường Sa", "archipelago": "truong-sa", "coords": [112.2260, 8.8590], "size": "medium"},
            {"id": "sinh-ton-dong", "name": "Đảo Sinh Tồn Đông", "group": "Cụm Sinh Tồn", "archipelago": "truong-sa", "coords": [114.5610, 9.9030], "size": "medium"},
            {"id": "co-lin", "name": "Đảo Cô Lin", "group": "Cụm Sinh Tồn", "archipelago": "truong-sa", "coords": [114.2540, 9.7730], "size": "medium"},
            {"id": "len-dao", "name": "Đảo Len Đao", "group": "Cụm Sinh Tồn", "archipelago": "truong-sa", "coords": [114.3710, 9.7760], "size": "medium"},
            {"id": "tien-nu", "name": "Đảo Tiên Nữ", "group": "Cụm Phan Vinh", "archipelago": "truong-sa", "coords": [114.6610, 8.8530], "size": "medium"},
            {"id": "toc-tan", "name": "Đảo Tốc Tan", "group": "Cụm Phan Vinh", "archipelago": "truong-sa", "coords": [114.0720, 8.8150], "size": "medium"},
            {"id": "thuyen-chai", "name": "Đảo Thuyền Chài", "group": "Cụm An Bang", "archipelago": "truong-sa", "coords": [113.2850, 8.1740], "size": "medium"},
            {"id": "thi-tu", "name": "Đảo Thị Tứ", "group": "Cụm Thị Tứ", "archipelago": "truong-sa", "coords": [114.2850, 11.0530], "size": "medium"},
            {"id": "loai-ta", "name": "Đảo Loại Ta", "group": "Cụm Loại Ta", "archipelago": "truong-sa", "coords": [114.4200, 10.6690], "size": "medium"},
            {"id": "ba-binh", "name": "Đảo Ba Bình", "group": "Cụm Nam Yết", "archipelago": "truong-sa", "coords": [114.3650, 10.3760], "size": "medium"},
            {"id": "vinh-vien", "name": "Đảo Vĩnh Viễn", "group": "Cụm Bình Nguyên", "archipelago": "truong-sa", "coords": [115.8030, 10.7330], "size": "medium"},
        ],
    }

    coastal_specs = [
        ("phu-quoc", "Phú Quốc", "Kiên Giang", "TP. Phú Quốc, tỉnh Kiên Giang", [103.984, 10.228], 0.08, 0.14),
        ("con-dao", "Côn Đảo", "Bà Rịa – Vũng Tàu", "Huyện Côn Đảo, tỉnh Bà Rịa – Vũng Tàu", [106.607, 8.698], 0.045, 0.045),
        ("bach-long-vi", "Bạch Long Vĩ", "TP. Hải Phòng", "Huyện Bạch Long Vĩ, TP. Hải Phòng", [107.728, 20.133], 0.035, 0.03),
        ("cat-ba", "Cát Bà", "TP. Hải Phòng", "Huyện Cát Hải, TP. Hải Phòng", [107.015, 20.793], 0.06, 0.05),
        ("ly-son", "Lý Sơn", "Quảng Ngãi", "Huyện Lý Sơn, tỉnh Quảng Ngãi (nơi xuất phát của Đội Hoàng Sa xưa)", [109.119, 15.380], 0.032, 0.028),
        ("cu-lao-cham", "Cù Lao Chàm", "Quảng Nam", "TP. Hội An, tỉnh Quảng Nam", [108.514, 15.955], 0.03, 0.03),
        ("phu-quy", "Phú Quý", "Bình Thuận", "Huyện Phú Quý, tỉnh Bình Thuận", [108.944, 10.528], 0.035, 0.035),
    ]

    result: list[dict[str, Any]] = [hoang_sa_group, truong_sa_group]
    for cid, name, province, note, coords, rx, ry in coastal_specs:
        poly = coastal_polys.get(cid) or make_small_island_polygon(coords[0], coords[1], rx, ry)
        result.append(
            {
                "id": cid,
                "name": name,
                "province": province,
                "note": note,
                "coords": coords,
                "geometry": geom_to_geojson(poly),
            }
        )

    return result


def extract_ne_river(rivers_gj: dict[str, Any], name_match: str, clip_geom) -> LineString | None:
    parts = []
    for feat in rivers_gj["features"]:
        if feat["properties"].get("name") == name_match:
            g = shape(feat["geometry"]).intersection(clip_geom)
            if not g.is_empty:
                if g.geom_type == "LineString":
                    parts.append(g)
                elif g.geom_type in ("MultiLineString", "GeometryCollection"):
                    for sub in g.geoms:
                        if sub.geom_type == "LineString":
                            parts.append(sub)
    if not parts:
        return None
    # Chọn nhánh dài nhất sau khi gộp nếu cần
    parts.sort(key=lambda ln: -ln.length)
    return parts[0].simplify(0.012, preserve_topology=True)


def build_rivers(rivers_gj: dict[str, Any], mainland: MultiPolygon) -> list[dict[str, Any]]:
    vn_clip = mainland.buffer(0.03)

    ne_hong = extract_ne_river(rivers_gj, "Hong", vn_clip)
    if ne_hong is not None and ne_hong.coords[0][1] < ne_hong.coords[-1][1]:
        ne_hong = LineString(list(ne_hong.coords)[::-1])
    ne_da = extract_ne_river(rivers_gj, "Da", vn_clip)
    if ne_da is not None and ne_da.coords[0][1] < ne_da.coords[-1][1]:
        ne_da = LineString(list(ne_da.coords)[::-1])
    ne_ca = extract_ne_river(rivers_gj, "Ca", vn_clip)

    # 13 tuyến sông lịch sử chuẩn tọa độ WGS84
    song_hong = ne_hong or LineString(
        [
            (103.97, 22.50), (104.35, 22.15), (104.88, 21.70), (105.38, 21.31),
            (105.86, 21.03), (106.04, 20.66), (106.28, 20.43), (106.56, 20.26),
        ]
    )
    song_da = ne_da or LineString(
        [
            (102.30, 22.56), (103.15, 22.05), (103.85, 21.48), (104.45, 21.12),
            (104.92, 20.82), (105.34, 20.82), (105.34, 21.27),
        ]
    )
    song_lam = ne_ca or LineString(
        [
            (104.15, 19.38), (104.60, 19.22), (104.95, 19.04),
            (105.30, 18.88), (105.52, 18.69), (105.70, 18.66), (105.76, 18.75),
        ]
    )

    river_defs = [
        (
            "song-hong",
            "Sông Hồng",
            "Nhĩ Hà, Sông Cái",
            song_hong,
            [105.62, 21.18],
            False,
            "Sông chính vùng Bắc Bộ, chảy từ Lào Cai qua Phú Thọ, Hà Nội ra cửa Ba Lạt.",
        ),
        (
            "song-da",
            "Sông Đà",
            "Đà Giang",
            song_da,
            [104.35, 21.18],
            False,
            "Phụ lưu lớn nhất của sông Hồng, chảy qua vùng Tây Bắc (Lai Châu, Sơn La, Hòa Bình) hợp lưu gần ngã ba Bạch Hạc.",
        ),
        (
            "song-lo",
            "Sông Lô",
            "Lô Giang",
            LineString(
                [
                    (104.98, 22.82), (104.97, 22.48), (105.12, 22.15),
                    (105.21, 21.82), (105.19, 21.62), (105.31, 21.45), (105.41, 21.30),
                ]
            ),
            [105.18, 21.95],
            False,
            "Phụ lưu phía Bắc của sông Hồng, chảy qua Hà Giang, Tuyên Quang và hợp lưu tại ngã ba Bạch Hạc (Phú Thọ).",
        ),
        (
            "song-bach-dang",
            "Sông Bạch Đằng",
            "Bạch Đằng Giang",
            LineString(
                [
                    (106.56, 21.02), (106.66, 20.98), (106.74, 20.94),
                    (106.78, 20.89), (106.82, 20.82),
                ]
            ),
            [106.78, 20.95],
            False,
            "Cửa sông vùng Đông Bắc (Quảng Ninh – Hải Phòng), địa điểm các trận thủy chiến năm 938, 981 và 1288.",
        ),
        (
            "song-cau",
            "Sông Cầu (Như Nguyệt)",
            "Sông Như Nguyệt",
            LineString(
                [
                    (105.84, 21.84), (105.85, 21.56), (105.89, 21.30),
                    (105.97, 21.20), (106.10, 21.21), (106.24, 21.15), (106.31, 21.11),
                ]
            ),
            [106.03, 21.27],
            False,
            "Tuyến sông chắn phía Bắc Thăng Long, nơi lập phòng tuyến kháng Tống năm 1077.",
        ),
        (
            "song-ma",
            "Sông Mã",
            "Mã Giang",
            LineString(
                [
                    (103.85, 21.02), (104.35, 20.72), (104.88, 20.43),
                    (105.28, 20.24), (105.58, 19.98), (105.78, 19.84), (105.92, 19.78),
                ]
            ),
            [105.38, 20.15],
            False,
            "Sông lớn vùng Thanh Hóa, gắn với khu vực văn hóa Đông Sơn và căn cứ khởi nghĩa Lam Sơn.",
        ),
        (
            "song-lam",
            "Sông Lam",
            "Sông Cả, Lam Giang",
            song_lam,
            [105.22, 18.92],
            False,
            "Sông chính vùng Nghệ An – Hà Tĩnh, chảy từ miền Tây xứ Nghệ ra Cửa Hội.",
        ),
        (
            "song-gianh",
            "Sông Gianh",
            "Linh Giang",
            LineString(
                [
                    (105.82, 17.84), (106.00, 17.80), (106.18, 17.75),
                    (106.34, 17.71), (106.45, 17.70), (106.49, 17.70),
                ]
            ),
            [106.25, 17.79],
            True,
            "Sông thuộc tỉnh Quảng Bình, là ranh giới phân tranh Đàng Ngoài – Đàng Trong (1627–1775).",
        ),
        (
            "song-ben-hai",
            "Sông Bến Hải (Vĩ tuyến 17)",
            "Giới tuyến quân sự tạm thời 1954",
            LineString(
                [
                    (106.66, 16.97), (106.82, 16.99), (106.96, 17.00),
                    (107.05, 17.00), (107.11, 17.01),
                ]
            ),
            [106.92, 17.06],
            True,
            "Sông thuộc tỉnh Quảng Trị, được quy định là giới tuyến quân sự tạm thời theo Hiệp định Genève năm 1954 (chấm dứt năm 1975).",
        ),
        (
            "song-huong",
            "Sông Hương",
            "Hương Giang",
            LineString(
                [
                    (107.42, 16.29), (107.50, 16.39), (107.57, 16.46),
                    (107.61, 16.51), (107.64, 16.55),
                ]
            ),
            [107.54, 16.45],
            False,
            "Sông chảy qua kinh đô Phú Xuân – Huế và đổ ra cửa Thuận An.",
        ),
        (
            "song-thu-bon",
            "Sông Thu Bồn",
            "Đại Chiêm Giang",
            LineString(
                [
                    (107.98, 15.60), (108.06, 15.72), (108.16, 15.83),
                    (108.28, 15.86), (108.34, 15.87), (108.40, 15.88),
                ]
            ),
            [108.22, 15.81],
            False,
            "Sông chính tỉnh Quảng Nam, nối vùng Mỹ Sơn với thương cảng cổ Hội An và Cửa Đại.",
        ),
        (
            "song-tien",
            "Sông Tiền",
            "Tiền Giang (Cửu Long)",
            LineString(
                [
                    (105.14, 10.90), (105.33, 10.72), (105.62, 10.46),
                    (105.90, 10.27), (106.16, 10.33), (106.36, 10.35),
                    (106.58, 10.26), (106.74, 10.22),
                ]
            ),
            [105.95, 10.40],
            False,
            "Nhánh Bắc sông Cửu Long tại Nam Bộ, địa điểm trận Rạch Gầm – Xoài Mút năm 1785.",
        ),
        (
            "song-hau",
            "Sông Hậu",
            "Hậu Giang (Cửu Long)",
            LineString(
                [
                    (105.09, 10.94), (105.13, 10.71), (105.44, 10.38),
                    (105.79, 10.04), (106.00, 9.82), (106.21, 9.53),
                ]
            ),
            [105.60, 10.12],
            False,
            "Nhánh Nam sông Cửu Long, chảy từ Châu Đốc qua Long Xuyên, Cần Thơ ra Biển Đông.",
        ),
    ]

    rivers_out = []
    for rid, name, historic_name, line, label_coords, is_divider, note in river_defs:
        rivers_out.append(
            {
                "id": rid,
                "name": name,
                "historicName": historic_name,
                "labelCoords": label_coords,
                "isHistoricalDivider": is_divider,
                "note": note,
                "geometry": linestring_to_geojson(line),
            }
        )
    return rivers_out


def build_historical_territories(mainland: MultiPolygon) -> dict[str, Any]:
    """
    Cắt chính xác 14 vùng phạm vi hành chính lịch sử dựa trực tiếp trên polygon
    đất liền chuẩn Việt Nam (khớp 100% danh sách geoFeatureId của @research).
    """
    # Các đường phân chia tự nhiên theo địa danh / vĩ độ lịch sử
    hoanh_son_1800 = [(102.0, 18.02), (105.5, 18.02), (106.45, 17.98), (110.0, 17.98)]
    hoanh_son_1795 = [(102.0, 17.96), (105.5, 17.96), (106.45, 17.94), (110.0, 17.94)]
    song_gianh_cut = [
        (105.60, 17.85), (105.82, 17.84), (106.00, 17.80),
        (106.18, 17.75), (106.34, 17.71), (106.49, 17.70), (107.20, 17.70),
    ]
    ben_hai_17 = [
        (106.40, 16.96), (106.66, 16.97), (106.82, 16.99),
        (106.96, 17.00), (107.05, 17.00), (107.11, 17.01), (107.80, 17.01),
    ]
    ly_1069_cut = [(105.5, 16.85), (107.5, 16.85)]
    hai_van_1306_cut = [(106.5, 16.14), (107.55, 16.16), (108.13, 16.19), (109.0, 16.19)]
    cu_mong_1471_cut = [(107.0, 13.55), (109.5, 13.55)]
    tay_son_1100_cut = [(106.0, 11.00), (109.5, 11.00)]

    specs = [
        (
            "vanlang_aulac",
            "Văn Lang – Âu Lạc",
            "Bắc Bộ đến Bắc Trung Bộ (~18.0°N, Hoành Sơn)",
            "Phạm vi hành chính lịch sử ước lệ vùng sông Hồng – sông Mã – sông Cả tới dãy Hoành Sơn.",
            mainland.intersection(split_half_plane_north(hoanh_son_1800)),
        ),
        (
            "bac_thuoc",
            "Thời kỳ Bắc thuộc & các cuộc khởi nghĩa",
            "Giao Châu / Bắc Bộ đến Hoành Sơn (~17.95°N)",
            "Phạm vi vùng Giao Chỉ – Cửu Chân (có ghi nhận quận Nhật Nam phía Nam Hoành Sơn theo sử cũ).",
            mainland.intersection(split_half_plane_north(hoanh_son_1795)),
        ),
        (
            "ngo_dinh_tienle",
            "Ngô – Đinh – Tiền Lê (939–1009)",
            "Biên giới phía Bắc đến Đèo Ngang / Hoành Sơn (~17.95°N)",
            "Phạm vi lãnh thổ quốc gia độc lập buổi đầu từ biên giới phía Bắc tới Hoành Sơn.",
            mainland.intersection(split_half_plane_north(hoanh_son_1795)),
        ),
        (
            "ly",
            "Nhà Lý (1009–1225)",
            "Biên giới phía Bắc đến Quảng Bình – Bắc Quảng Trị (~16.85°N)",
            "Mở rộng về phía Nam sau mốc năm 1069 (ba châu Địa Lý, Ma Linh, Bố Chính).",
            mainland.intersection(split_half_plane_north(ly_1069_cut)),
        ),
        (
            "tran_ho",
            "Nhà Trần – Nhà Hồ (1226–1407)",
            "Biên giới phía Bắc đến Đèo Hải Vân (~16.15°N)",
            "Mở rộng đất Thuận Hóa sau mốc năm 1306 (châu Ô, châu Lý); thời nhà Hồ 1402–1407 mở tạm tới Cổ Lũy.",
            mainland.intersection(split_half_plane_north(hai_van_1306_cut)),
        ),
        (
            "le_so",
            "Nhà Lê sơ (1428–1527)",
            "Biên giới phía Bắc đến Đèo Cù Mông / Bình Định (~13.55°N)",
            "Mở rộng đất Quảng Nam – Bình Định sau năm 1471 (mốc Thạch Bi).",
            mainland.intersection(split_half_plane_north(cu_mong_1471_cut)),
        ),
        (
            "dang_ngoai",
            "Đàng Ngoài (Chúa Trịnh)",
            "Biên giới phía Bắc đến Sông Gianh (~17.70°N)",
            "Phạm vi quản lý của chính quyền Lê – Trịnh phía Bắc Sông Gianh trong thời kỳ Trịnh – Nguyễn phân tranh.",
            mainland.intersection(split_half_plane_north(song_gianh_cut)),
        ),
        (
            "dang_trong",
            "Đàng Trong (Chúa Nguyễn)",
            "Từ Sông Gianh (~17.70°N) tới mũi Cà Mau (~8.55°N)",
            "Phạm vi quản lý và tiến trình mở cõi Nam Bộ của các chúa Nguyễn (hoàn tất vùng Nam Bộ năm 1757), cùng Đội Hoàng Sa – Bắc Hải.",
            mainland.intersection(split_half_plane_south(song_gianh_cut)),
        ),
        (
            "tay_son",
            "Nhà Tây Sơn (1771–1802)",
            "Biên giới phía Bắc đến Nam Trung Bộ (~11.0°N)",
            "Vùng kiểm soát ổn định thời Hoàng đế Quang Trung (1788–1792) sau khi xóa bỏ ranh giới Sông Gianh.",
            mainland.intersection(split_half_plane_north(tay_son_1100_cut)),
        ),
        (
            "nguyen",
            "Nhà Nguyễn thống nhất (1802–1884)",
            "Toàn vẹn đất liền chữ S từ Bắc vào Nam",
            "Thống nhất lãnh thổ đất liền từ ải Nam Quan tới mũi Cà Mau và thực thi chủ quyền nhà nước đối với Hoàng Sa – Trường Sa.",
            mainland,
        ),
        (
            "phap_thuoc",
            "Thời kỳ Pháp thuộc (1884–1945)",
            "Toàn bộ đất liền Việt Nam (Bắc Kỳ – Trung Kỳ – Nam Kỳ)",
            "Toàn bộ lãnh thổ đất liền Việt Nam dưới chế độ chia tách 3 kỳ thuộc địa và bảo hộ.",
            mainland,
        ),
        (
            "vn_bac_1954",
            "Miền Bắc (Việt Nam Dân chủ Cộng hòa, 1954–1975)",
            "Biên giới phía Bắc đến Vĩ tuyến 17 / Sông Bến Hải (~17.00°N)",
            "Vùng tập kết phía Bắc Vĩ tuyến 17 (giới tuyến quân sự tạm thời theo Hiệp định Genève 1954, không phải biên giới quốc gia).",
            mainland.intersection(split_half_plane_north(ben_hai_17)),
        ),
        (
            "vn_nam_1954",
            "Miền Nam (1954–1975)",
            "Từ Vĩ tuyến 17 / Sông Bến Hải (~17.00°N) đến mũi Cà Mau",
            "Vùng phía Nam giới tuyến quân sự tạm thời Vĩ tuyến 17 theo Hiệp định Genève 1954, chấm dứt khi đất nước thống nhất năm 1975.",
            mainland.intersection(split_half_plane_south(ben_hai_17)),
        ),
        (
            "vn_hien_dai",
            "CHXHCN Việt Nam (1975–nay)",
            "Toàn vẹn lãnh thổ đất liền hình chữ S, Quần đảo Hoàng Sa & Trường Sa",
            "Lãnh thổ thống nhất, toàn vẹn chủ quyền của nước Cộng hòa xã hội chủ nghĩa Việt Nam.",
            mainland,
        ),
    ]

    result: dict[str, Any] = {}
    for tid, label, south_note, note, geom in specs:
        mp = to_multipolygon(geom)
        c = mp.centroid
        b = mp.bounds
        result[tid] = {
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
            "geometry": geom_to_geojson(mp),
        }
    return result


def build_sea_labels() -> list[dict[str, Any]]:
    return [
        {
            "id": "bien-dong",
            "name": "BIỂN ĐÔNG",
            "sublabel": "",
            "coords": [113.35, 13.55],
            "primary": True,
            "tier": "primary",
        },
        {
            "id": "vinh-bac-bo",
            "name": "Vịnh Bắc Bộ",
            "coords": [107.65, 19.45],
            "primary": False,
            "tier": "secondary",
        },
        {
            "id": "vinh-thai-lan",
            "name": "Vịnh Thái Lan",
            "coords": [102.6, 9.75],
            "primary": False,
            "tier": "secondary",
        },
    ]


def validate_dataset(data: dict[str, Any], raw_json_bytes: int) -> None:
    print("\n=== KIỂM ĐỊNH CHẤT LƯỢNG & CHỦ QUYỀN data/vietnam-geo.json ===")

    # 1. Kích thước gọn nhẹ (< 400 KB)
    size_kb = raw_json_bytes / 1024.0
    print(f"[OK] Dung lượng tệp: {size_kb:.1f} KB (ngưỡng < 400 KB)")
    assert size_kb < 400.0, f"File quá lớn: {size_kb:.1f} KB"

    # 2. Kiểm tra mainland hợp lệ
    mainland_geom = shape(data["mainland"])
    assert mainland_geom.is_valid and not mainland_geom.is_empty, "mainland không hợp lệ"
    print(f"[OK] mainland hợp lệ: {len(mainland_geom.geoms)} đa giác, bounds={[round(x, 3) for x in mainland_geom.bounds]}")

    # 3. Kiểm tra neighbors KHÔNG xâm phạm vùng Hoàng Sa / Trường Sa
    for nb in data["neighbors"]:
        g = shape(nb["geometry"])
        assert g.is_valid and not g.is_empty, f"Neighbor {nb['id']} không hợp lệ"
        assert not g.intersects(HOANG_SA_GUARD_BOX), f"LỖI CHỦ QUYỀN: {nb['id']} xâm phạm vùng Hoàng Sa!"
        assert not g.intersects(TRUONG_SA_GUARD_BOX), f"LỖI CHỦ QUYỀN: {nb['id']} xâm phạm vùng Trường Sa!"
    print(f"[OK] neighbors ({len(data['neighbors'])} vùng): 100% sạch, không có bất kỳ đa giác nào xâm phạm Hoàng Sa/Trường Sa")

    # 4. Kiểm tra đủ 14 historicalTerritories & độ khớp với mainland
    expected_ids = [
        "vanlang_aulac", "bac_thuoc", "ngo_dinh_tienle", "ly", "tran_ho",
        "le_so", "dang_ngoai", "dang_trong", "tay_son", "nguyen",
        "phap_thuoc", "vn_bac_1954", "vn_nam_1954", "vn_hien_dai",
    ]
    ht = data["historicalTerritories"]
    assert set(ht.keys()) == set(expected_ids), f"Thiếu/thừa geoFeatureId: {set(ht.keys()) ^ set(expected_ids)}"

    mainland_buf = mainland_geom.buffer(0.01)
    for tid in expected_ids:
        g = shape(ht[tid]["geometry"])
        assert g.is_valid and not g.is_empty, f"Territory {tid} không hợp lệ"
        overflow = g.difference(mainland_buf).area
        assert overflow < 1e-4, f"Territory {tid} tràn ra ngoài đất liền ({overflow})"

    # Kiểm tra các cặp phân chia khớp khít không chồng lấn
    overlap_tn = shape(ht["dang_ngoai"]["geometry"]).intersection(shape(ht["dang_trong"]["geometry"])).area
    overlap_54 = shape(ht["vn_bac_1954"]["geometry"]).intersection(shape(ht["vn_nam_1954"]["geometry"])).area
    assert overlap_tn < 1e-4, f"Đàng Ngoài & Đàng Trong chồng lấn: {overlap_tn}"
    assert overlap_54 < 1e-4, f"Miền Bắc & Miền Nam 1954 chồng lấn: {overlap_54}"
    print(f"[OK] 14 historicalTerritories hợp lệ 100%, cắt khít trên đất liền chuẩn (overlap={overlap_tn:.6f}, {overlap_54:.6f})")

    # 5. Kiểm tra Hoàng Sa, Trường Sa, đảo ven bờ & tọa độ WGS84 [lng, lat]
    archipelagos = [item for item in data["islands"] if isinstance(item.get("islands"), list)]
    coastal_items = [item for item in data["islands"] if not isinstance(item.get("islands"), list)]
    arch_ids = {a["id"] for a in archipelagos}
    assert arch_ids == {"hoang-sa", "truong-sa"}, "Thiếu quần đảo Hoàng Sa hoặc Trường Sa"
    for arch in archipelagos:
        assert arch["sublabel"] == "Việt Nam", f"Thiếu nhãn Việt Nam cho {arch['id']}"
        for f in arch["islands"]:
            lng, lat = f["coords"]
            assert BOUNDS["minLng"] <= lng <= BOUNDS["maxLng"], f"Kinh độ ngoài khung: {f}"
            assert BOUNDS["minLat"] <= lat <= BOUNDS["maxLat"], f"Vĩ độ ngoài khung: {f}"
    for c_item in coastal_items:
        assert "archipelago" not in c_item, f"Đảo ven bờ {c_item['id']} không nên gán archipelago"
        lng, lat = c_item["coords"]
        assert BOUNDS["minLng"] <= lng <= BOUNDS["maxLng"], f"Kinh độ ngoài khung: {c_item}"
        assert BOUNDS["minLat"] <= lat <= BOUNDS["maxLat"], f"Vĩ độ ngoài khung: {c_item}"
    print(
        f"[OK] Quần đảo Hoàng Sa ({len(archipelagos[0]['islands'])} đảo), "
        f"Quần đảo Trường Sa ({len(archipelagos[1]['islands'])} đảo), "
        f"{len(coastal_items)} đảo ven bờ"
    )

    # 6. Kiểm tra 13 tuyến sông lịch sử (gồm Sông Đà & Sông Lô nối ngã ba Bạch Hạc)
    assert len(data["rivers"]) == 13, f"Cần 13 sông, hiện có {len(data['rivers'])}"
    river_ids = {r["id"] for r in data["rivers"]}
    assert {"song-hong", "song-da", "song-lo", "song-bach-dang", "song-gianh", "song-ben-hai"}.issubset(river_ids)
    for r in data["rivers"]:
        ln = shape(r["geometry"])
        assert ln.is_valid and not ln.is_empty, f"Sông {r['id']} không hợp lệ"
        for lng, lat in ln.coords:
            assert 102.0 <= lng <= 110.0 and 8.5 <= lat <= 23.5, f"Tọa độ sông bất thường: {r['id']} ({lng}, {lat})"
    print(f"[OK] {len(data['rivers'])} tuyến sông lịch sử hợp lệ (đã bổ sung Sông Đà & Sông Lô)")

    # 7. Kiểm tra nhãn biển chuẩn (BIỂN ĐÔNG độc lập theo Luật Biển VN 2012 & UNCLOS 1982)
    sea_map = {s["id"]: s for s in data["seaLabels"]}
    assert set(sea_map.keys()) == {"bien-dong", "vinh-bac-bo", "vinh-thai-lan"}, "Thiếu nhãn vùng biển chuẩn"
    assert sea_map["bien-dong"].get("sublabel", "") == "", "Nhãn BIỂN ĐÔNG phải để sublabel rỗng theo chuẩn bản đồ hành chính"
    print("[OK] Nhãn vùng biển chuẩn: BIỂN ĐÔNG (độc lập, sublabel=''), Vịnh Bắc Bộ, Vịnh Thái Lan")

    # 8. Quét chuỗi đảm bảo ZERO tile URL bên thứ 3
    text_dump = json.dumps(data, ensure_ascii=False).lower()
    for forbidden in ("openstreetmap", "mapbox", "cartocdn", "google.com/maps", "amap", "baidu", "tile.osm"):
        assert forbidden not in text_dump, f"Phát hiện chuỗi cấm: {forbidden}"
    print("[OK] ZERO tile server bên thứ 3 & ZERO Nine-Dash Line")


def write_preview_svg(data: dict[str, Any], out_svg: Path) -> None:
    """Xuất bản đồ SVG xem trước vào thư mục scratch để kiểm chứng hình học trực quan."""
    b = data["bounds"]
    w, h = 900, 1000

    def merc_y(lat: float) -> float:
        rad = math.radians(lat)
        return math.log(math.tan(math.pi / 4.0 + rad / 2.0))

    y_min_m = merc_y(b["minLat"])
    y_max_m = merc_y(b["maxLat"])

    def proj(lng: float, lat: float) -> tuple[float, float]:
        x = (lng - b["minLng"]) / (b["maxLng"] - b["minLng"]) * w
        y = (y_max_m - merc_y(lat)) / (y_max_m - y_min_m) * h
        return round(x, 1), round(y, 1)

    def mp_to_path(mp_geojson: dict[str, Any]) -> str:
        segs = []
        for poly in mp_geojson["coordinates"]:
            for ring in poly:
                pts = [proj(p[0], p[1]) for p in ring]
                segs.append("M" + "L".join(f"{x},{y}" for x, y in pts) + "Z")
        return " ".join(segs)

    def ls_to_path(ls_geojson: dict[str, Any]) -> str:
        pts = [proj(p[0], p[1]) for p in ls_geojson["coordinates"]]
        return "M" + "L".join(f"{x},{y}" for x, y in pts)

    lines = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">',
        f'<rect width="{w}" height="{h}" fill="#D8E2E4"/>',
    ]
    for nb in data["neighbors"]:
        lines.append(f'<path d="{mp_to_path(nb["geometry"])}" fill="#E6DEC8" stroke="#BFB49B" stroke-width="0.8"/>')

    # Vẽ thử Đàng Ngoài + Đàng Trong để kiểm chứng cắt khớp Sông Gianh
    lines.append(
        f'<path d="{mp_to_path(data["historicalTerritories"]["dang_ngoai"]["geometry"])}" '
        f'fill="#9E2A2B" fill-opacity="0.35" stroke="#9E2A2B" stroke-width="1"/>'
    )
    lines.append(
        f'<path d="{mp_to_path(data["historicalTerritories"]["dang_trong"]["geometry"])}" '
        f'fill="#255957" fill-opacity="0.35" stroke="#255957" stroke-width="1"/>'
    )
    lines.append(f'<path d="{mp_to_path(data["mainland"])}" fill="none" stroke="#2A241E" stroke-width="1.3"/>')

    for r in data["rivers"]:
        stroke = "#9E2A2B" if r["isHistoricalDivider"] else "#3A6B8A"
        lines.append(f'<path d="{ls_to_path(r["geometry"])}" fill="none" stroke="{stroke}" stroke-width="1.3"/>')

    for item in data["islands"]:
        if isinstance(item.get("islands"), list):
            ab = item["bounds"]
            x1, y1 = proj(ab["minLng"], ab["maxLat"])
            x2, y2 = proj(ab["maxLng"], ab["minLat"])
            lines.append(
                f'<rect x="{x1}" y="{y1}" width="{round(x2 - x1, 1)}" height="{round(y2 - y1, 1)}" '
                f'fill="none" stroke="#9E2A2B" stroke-dasharray="4 3" stroke-width="1"/>'
            )
            for f in item["islands"]:
                cx, cy = proj(f["coords"][0], f["coords"][1])
                rad = 2.6 if f["size"] == "major" else 1.8
                lines.append(f'<circle cx="{cx}" cy="{cy}" r="{rad}" fill="#9E2A2B"/>')
            lx = round((x1 + x2) / 2, 1)
            ly = round(y2 + 15, 1)
            lines.append(
                f'<text x="{lx}" y="{ly}" text-anchor="middle" font-family="serif" font-size="13" '
                f'font-weight="bold" fill="#7A1D1E">{item["label"]} ({item["sublabel"]})</text>'
            )
        else:
            lines.append(f'<path d="{mp_to_path(item["geometry"])}" fill="#C79F59" stroke="#2A241E" stroke-width="0.8"/>')

    for sea in data["seaLabels"]:
        sx, sy = proj(sea["coords"][0], sea["coords"][1])
        size = 18 if sea["tier"] == "primary" else 12
        lines.append(
            f'<text x="{sx}" y="{sy}" text-anchor="middle" font-family="serif" '
            f'font-size="{size}" font-style="italic" fill="#3B5B64">{sea["name"]}</text>'
        )

    lines.append("</svg>")
    out_svg.parent.mkdir(parents=True, exist_ok=True)
    out_svg.write_text("\n".join(lines), encoding="utf-8")
    print(f"[OK] Đã xuất bản xem trước kiểm chứng hình học: {out_svg}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Build local Vietnam GeoJSON for Đại Việt Sử Đồ")
    parser.add_argument(
        "--cache-dir",
        type=Path,
        default=Path(tempfile.gettempdir()) / "daivietsudo_ne_cache",
        help="Thư mục tạm lưu Natural Earth GeoJSON thô",
    )
    parser.add_argument(
        "--preview-svg",
        type=Path,
        default=None,
        help="Xuất thêm ảnh SVG xem trước để kiểm tra hình học",
    )
    args = parser.parse_args()

    countries_path = download_if_needed(NE_COUNTRIES_URL, args.cache_dir / "ne_10m_admin_0_countries.geojson")
    rivers_path = download_if_needed(NE_RIVERS_URL, args.cache_dir / "ne_10m_rivers_lake_centerlines.geojson")

    with open(countries_path, encoding="utf-8") as f:
        countries_gj = json.load(f)
    with open(rivers_path, encoding="utf-8") as f:
        rivers_gj = json.load(f)

    mainland_mp, coastal_polys = build_vietnam_mainland_and_coastal(countries_gj)
    neighbors = build_neighbors(countries_gj)
    islands = build_islands(coastal_polys)
    rivers = build_rivers(rivers_gj, mainland_mp)
    historical_territories = build_historical_territories(mainland_mp)
    sea_labels = build_sea_labels()

    output_data = {
        "meta": {
            "title": "Dữ liệu Địa lý Việt Nam — Đại Việt Sử Đồ",
            "version": "1.1.0",
            "generatedAt": date.today().isoformat(),
            "projection": "WGS84",
            "source": (
                "Natural Earth 10m public domain (đã lọc thuần đường bờ biển, biên giới đất liền Việt Nam "
                "và vùng đất liền lân cận trung tính; loại bỏ hoàn toàn các đảo bị gán sai chủ quyền) "
                "+ hiệu đính tọa độ Quần đảo Hoàng Sa, Quần đảo Trường Sa, các đảo ven bờ và 13 tuyến sông "
                "lịch sử theo dữ liệu địa lý chuẩn Việt Nam."
            ),
            "sovereigntyCommitment": (
                "Dữ liệu địa lý 100% cục bộ, tuyệt đối không chứa đường lưỡi bò (Nine-Dash Line), "
                "không phụ thuộc tile server bên thứ ba; thể hiện đầy đủ đất liền hình chữ S, "
                "Quần đảo Hoàng Sa (Việt Nam), Quần đảo Trường Sa (Việt Nam) và Biển Đông."
            ),
            "historicalTerritoriesNote": (
                "Các đa giác trong historicalTerritories minh họa phạm vi hành chính lịch sử mang tính "
                "ước lệ qua từng triều đại, được cắt khớp theo bờ biển và biên giới chuẩn; luôn tách bạch "
                "với đường biên giới quốc gia và chủ quyền hiện đại của nước CHXHCN Việt Nam."
            ),
            "zeroNineDashLine": True,
            "thirdPartyTiles": False,
        },
        "bounds": BOUNDS,
        "mainland": geom_to_geojson(mainland_mp),
        "neighbors": neighbors,
        "islands": islands,
        "rivers": rivers,
        "historicalTerritories": historical_territories,
        "seaLabels": sea_labels,
    }

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    serialized = json.dumps(output_data, ensure_ascii=False, separators=(",", ":"))
    OUTPUT_PATH.write_text(serialized, encoding="utf-8")

    validate_dataset(output_data, len(serialized.encode("utf-8")))
    print(f"[DONE] Đã tạo {OUTPUT_PATH} ({len(serialized.encode('utf-8')) / 1024:.1f} KB)")

    if args.preview_svg:
        write_preview_svg(output_data, args.preview_svg)


if __name__ == "__main__":
    main()
