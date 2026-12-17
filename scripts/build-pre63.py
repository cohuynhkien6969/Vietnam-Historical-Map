"""Ghép các đường nội tỉnh tham khảo năm 2020 vào đường bao của Bộ năm 2025.
Python 3.10+, Shapely 2.x. Chỉ đọc bản geoBoundaries đã xác nhận trong hồ sơ.
"""
import hashlib
import json
import re
import sys
from collections import Counter
from itertools import combinations
from pathlib import Path

import shapely as s
from shapely.geometry import LineString, MultiLineString, Point, mapping, shape
from shapely.ops import nearest_points, substring

DATA = Path(__file__).resolve().parents[1] / "data"
SHA = "19db0cec4a50150338b3d52fdebcbb5a63583dc55b1f51a725aa6fc98929cbc9"
ARCHIVE = "https://media.githubusercontent.com/media/wmgeolab/geoBoundaries/9469f09592ced973a3448cf66b6100b741b64c0d/releaseData/gbHumanitarian/VNM/ADM1/"
META = {
    "title": "63 đơn vị trước sắp xếp · ranh giới minh họa",
    "boundaryID": "VNM-ADM1-80891907", "referenceYear": 2020, "sha256": SHA,
    "credits": "Government of Viet Nam, HDX (CC BY 3.0 IGO) · geoBoundaries (CC BY 4.0)",
    "sourceUrl": ARCHIVE + "geoBoundaries-VNM-ADM1-metaData.json",
    "fileUrl": ARCHIVE + "geoBoundaries-VNM-ADM1.geojson",
    "citationUrl": ARCHIVE + "CITATION-AND-USE-geoBoundaries.txt",
    "hdxUrl": "https://data.humdata.org/dataset/cod-ab-vnm",
    "geoBoundaries": "https://www.geoboundaries.org/",
    "licenseUrls": ["https://creativecommons.org/licenses/by/3.0/igo/",
                    "https://creativecommons.org/licenses/by/4.0/"],
    "changesMade": "Giản lược ranh nội bộ 2020, nối vào khung 34 tỉnh năm 2025. Tên theo danh sách trước sắp xếp. Chỉ để đối chiếu, không xác nhận địa giới pháp lý hay hàm ý nguồn bảo trợ.",
}


def split_land(key, ids, land, old):
    # Chỉ lấy ranh chung giữa các tỉnh cùng nhóm. Giữ nguyên các nút ba nhánh.
    lines = []
    for a, b in combinations(ids, 2):
        common = s.line_merge(old[a].boundary.intersection(old[b].boundary))
        for line in s.get_parts(common):
            if line.length <= 0.001:
                continue
            line = line.simplify(0.0025)
            # Ở Cà Mau, đầu ranh đi ra ngoài rồi cắt ngược mép nền thành mảnh vụn.
            if key == "ca-mau":
                main = max(s.get_parts(line.intersection(land)), key=lambda g: g.length)
                start, stop = sorted(line.project(Point(main.coords[i])) for i in (0, -1))
                line = substring(line, max(0, start - 1e-6), min(line.length, stop + 1e-6))
            lines.append(line)
    ends = Counter(pt for line in lines for pt in (line.coords[0], line.coords[-1]))
    for xy, count in ends.items():
        point = Point(xy)
        if count != 1 or not land.contains(point):
            continue
        edge = land.exterior
        # Ngã ba Cần Giờ – Bà Rịa/Vũng Tàu – Đồng Nai. Mép gần nhất là bờ biển.
        if key == "ho-chi-minh" and point.y < 10.6:
            edge = edge.intersection(old["dong-nai"])
        end = nearest_points(point, edge)[1]
        if point.distance(end) > 0.08:
            raise ValueError(f"Đầu ranh quá xa đường bao tại {key}")
        # Kéo qua mép để tạo giao điểm. Chỉ giữ phần trong vùng gốc.
        lines.append(LineString([xy, (end.x + .02*(end.x-point.x), end.y + .02*(end.y-point.y))]))
    network = s.union_all([land.boundary, *lines])
    pieces = {i: [] for i in ids}
    for part in s.get_parts(s.polygonize(s.get_parts(network))):
        if land.covers(part.representative_point()):
            overlap, owner = max((old[i].intersection(part).area, i) for i in ids)
            if overlap < 0.90 * part.area:
                raise ValueError(f"Mảnh đất liền chưa xác định tại {key}")
            pieces[owner].append(part)
    return {i: s.union_all(parts) for i, parts in pieces.items()}


def build(src):
    raw = src.read_bytes()
    if hashlib.sha256(raw).hexdigest() != SHA:
        raise ValueError("Khác bản geoBoundaries đã đối chiếu. Kiểm tra nguồn và quyền trước.")
    old = {}
    for f in json.loads(raw)["features"]:
        name = f["properties"]["shapeName"].lower().removesuffix(" city")
        key = re.sub("[^a-z]+", "-", name) if name != "thua thien hue" else "hue"
        old[key] = s.make_valid(shape(f["geometry"]))
    doc = json.loads((DATA / "provinces.json").read_bytes())
    mae = json.loads((DATA / "provinces-34-mae.json").read_bytes())
    parents = {p["id"]: p for p in mae["post34"]}
    before = {p["id"]: p for p in doc["preMerger63"]}
    if old.keys() != before.keys() or len(old) != 63:
        raise ValueError("Sai danh sách 63 tỉnh")
    features, dividers, neutral = [], {}, {}
    for group in doc["postMerger34"]:
        key, ids = group["id"], group["formerProvinceIds"]
        parent = parents[key]
        if len(ids) == 1:
            features.append(parent)
            continue
        parts = sorted(s.get_parts(shape(parent["geometry"])), key=lambda g: -g.area)
        land = parts[0]
        children = split_land(key, ids, land, old)
        union = s.union_all(list(children.values()))
        if land.symmetric_difference(union).area > 1e-10 or sum(v.area for v in children.values()) - union.area > 1e-10:
            raise ValueError(f"Khe hở hoặc chồng lấn trong {key}")
        segments = []
        for a, b in combinations(ids, 2):
            edge = s.line_merge(children[a].boundary.intersection(children[b].boundary))
            segments.extend(s.get_parts(edge))
        dividers[key] = mapping(MultiLineString(segments))
        # Giữ các mảnh rời trên nền Bộ. Không suy đoán địa giới đảo từ khoảng cách.
        if parts[1:]:
            neutral[key] = mapping(s.union_all(parts[1:]))
        for i, region in children.items():
            if region.is_empty or not region.is_valid or region.geom_type != "Polygon":
                raise ValueError(f"Thiếu vùng hợp lệ cho {i}")
            label = max(s.get_parts(region), key=lambda p: p.area).representative_point()
            features.append({
                "id": i, "name": before[i]["name"].removeprefix("Tỉnh ").replace("Thành phố ", "TP. "),
                "labelCoords": [round(label.x, 5), round(label.y, 5)],
                "geometry": json.loads(s.to_geojson(region)),
            })
    result = {"meta": {**META, "base": mae["meta"]["attribution"]}, "pre63": features,
              "dividers": dividers, "neutral": neutral}
    target = DATA / "provinces-63-reference.json"
    target.write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{len(features)} đơn vị, {len(dividers)} nhóm có ranh nội bộ")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Cần đường dẫn đến geoBoundaries-VNM-ADM1.geojson ở ngoài kho.")
    build(Path(sys.argv[1]))
