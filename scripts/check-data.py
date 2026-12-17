"""Kiểm tra giới hạn pháp lý, tính toàn vẹn dữ liệu và cấu hình phát hành an toàn."""

import json
from pathlib import Path
import unittest
from urllib.parse import urlparse

try:
    from shapely.geometry import Point, shape
    from shapely.ops import unary_union
except ImportError:
    shape = None

try:
    import yaml
except ImportError:  # pragma: no cover
    yaml = None


ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"


def read_data(name):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


class ResearchData(unittest.TestCase):
    def test_no_gadm_geometry(self):
        self.assertFalse((DATA / "provinces-geo.json").exists())
        for path in DATA.glob("*.json"):
            self.assertNotIn("gadm", path.read_text(encoding="utf-8").lower(), path.name)
        self.assertNotIn("provinces-geo.json", (ROOT / "js/app.js").read_text(encoding="utf-8"))

    def test_mae_34_ccby4(self):
        doc = read_data("provinces-34-mae.json")
        meta = doc.get("meta", {})
        attr = meta.get("attribution", {})
        self.assertEqual(attr.get("license"), "CC BY 4.0")
        self.assertIn("dulieu.mae.gov.vn", attr.get("sourceUrl", ""))
        self.assertIn("creativecommons.org/licenses/by/4.0", attr.get("licenseUrl", ""))
        self.assertTrue(attr.get("changesMade"))

        geo_ids = [p["id"] for p in doc.get("post34", [])]
        meta_ids = [p["id"] for p in read_data("provinces.json")["postMerger34"]]
        self.assertEqual(len(geo_ids), 34)
        self.assertEqual(set(geo_ids), set(meta_ids))

    def test_pre63_reference(self):
        path = DATA / "provinces-63-reference.json"
        self.assertTrue(path.exists(), "Thiếu lớp tham khảo 63 tỉnh")
        doc = read_data(path.name)
        meta = doc["meta"]
        self.assertEqual(meta["referenceYear"], 2020)
        self.assertEqual(meta["boundaryID"], "VNM-ADM1-80891907")
        self.assertIn("CC BY 3.0 IGO", meta["credits"])
        self.assertIn("CC BY 4.0", meta["credits"])
        self.assertTrue(meta["changesMade"])
        groups = read_data("provinces.json")["postMerger34"]
        current = {p["id"]: p["geometry"] for p in read_data("provinces-34-mae.json")["post34"]}
        old = {p["id"]: p["geometry"] for p in doc["pre63"]}
        self.assertEqual(len(doc["pre63"]), 63)
        self.assertEqual(set(old), {p["id"] for p in read_data("provinces.json")["preMerger63"]})
        self.assertEqual(set(doc["dividers"]), {g["id"] for g in groups if g["status"] == "merged"})
        for group in groups:
            key = group["id"]
            if group["status"] == "unchanged":
                self.assertEqual(old[key], current[key])
            else:
                self.assertEqual(doc["dividers"][key]["type"], "MultiLineString")
                self.assertTrue(doc["dividers"][key]["coordinates"])

    @unittest.skipIf(shape is None, "Cần Shapely để kiểm tra hình học cục bộ")
    def test_pre63_partition(self):
        doc = read_data("provinces-63-reference.json")
        old = {p["id"]: shape(p["geometry"]) for p in doc["pre63"]}
        current = {p["id"]: shape(p["geometry"]) for p in read_data("provinces-34-mae.json")["post34"]}
        for p in doc["pre63"]:
            self.assertTrue(old[p["id"]].is_valid, p["id"])
            self.assertTrue(old[p["id"]].contains(Point(p["labelCoords"])), p["id"])
        for group in read_data("provinces.json")["postMerger34"]:
            key = group["id"]
            if key not in doc["dividers"]:
                continue
            zones = [old[i] for i in group["formerProvinceIds"]]
            boundary = unary_union([zone.boundary for zone in zones])
            if key in doc["neutral"]:
                zones.append(shape(doc["neutral"][key]))
            union = unary_union(zones)
            self.assertLess(union.symmetric_difference(current[key]).area, 1e-10, key)
            self.assertLess(sum(z.area for z in zones) - union.area, 1e-10, key)
            lines = shape(doc["dividers"][key])
            self.assertLess(lines.difference(boundary).length, 1e-8, key)
            self.assertLess(lines.intersection(current[key].boundary).length, 1e-8, key)
        # Điểm kiểm tra ở hai phía ranh cũ, đặc biệt ngã ba phía nam Đồng Nai.
        for key, xy in {"da-nang": (108.21, 16.055), "quang-nam": (108.48, 15.57),
                        "ho-chi-minh": (106.69, 10.77), "binh-duong": (106.65, 10.98),
                        "ba-ria-vung-tau": (107.19, 10.5), "dong-nai": (106.83, 10.95),
                        "ca-mau": (105.15, 9.18), "bac-lieu": (105.72, 9.29)}.items():
            self.assertTrue(old[key].contains(Point(xy)), key)

    def test_sharing(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        for key in ("title", "description", "type", "url", "image", "image:alt"):
            self.assertIn(f'property="og:{key}"', html)
        self.assertIn('id="btn-copy-map"', html)
        self.assertIn('https://kico9669.github.io/Vietnam-Historical-Map/og-map.png', html)
        png = (ROOT / "og-map.png").read_bytes()
        self.assertEqual(png[:8], b"\x89PNG\r\n\x1a\n")
        self.assertEqual(int.from_bytes(png[16:20], 'big'), 1200)
        self.assertEqual(int.from_bytes(png[20:24], 'big'), 630)
        self.assertIn("og-map.png", (ROOT / ".github/workflows/pages.yml").read_text(encoding="utf-8"))

    def test_event_sources(self):
        events = [ev for era in read_data("eras.json")["eras"] for ev in era["keyEvents"]]
        self.assertGreaterEqual(len(events), 64)
        self.assertEqual(len(set(ev["id"] for ev in events)), len(events))
        for ev in events:
            self.assertRegex(ev["id"], r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
        self.assertEqual(len({(ev["year"], ev["title"]) for ev in events}), len(events))
        linked = [ev for ev in events if "sourceUrl" in ev]
        self.assertGreaterEqual(len(linked), 18)
        for ev in linked:
            self.assertTrue(ev["source"].strip() and ev["summary"].strip())
            self.assertEqual(urlparse(ev["sourceUrl"]).scheme, "https")
            self.assertTrue(urlparse(ev["sourceUrl"]).hostname)

    def test_reading_references_only(self):
        places = read_data("places.json")["places"]
        self.assertEqual(len(places), 33)
        for place in places:
            self.assertTrue(place["sources"], place["id"])
            for work in place["literature"]:
                self.assertTrue(work["title"] and work["source"])
                self.assertLessEqual(set(work), {"title", "author", "source"}, place["id"])

    def test_lookup_2025(self):
        doc = read_data("provinces.json")
        before, after = doc["preMerger63"], doc["postMerger34"]
        mapping = {p["id"]: p["mergedIntoId"] for p in before}
        self.assertEqual(len(before), len(mapping))
        self.assertEqual(len(mapping), 63)
        self.assertEqual(len(after), 34)
        self.assertEqual(len({p["id"] for p in after}), 34)
        self.assertCountEqual(mapping.items(), [
            (old, p["id"]) for p in after for old in p["formerProvinceIds"]
        ])
        self.assertEqual(mapping["binh-duong"], "ho-chi-minh")
        for p in after:
            self.assertNotIn("cần đối chiếu nguồn riêng", p.get("source", "").lower(), p["id"])

    def test_historical_layers(self):
        regions = read_data("vietnam-geo.json")["historicalTerritories"]
        eras = read_data("eras.json")["eras"]
        self.assertEqual(len(eras), 13)
        for era in eras:
            for polity in era["polities"]:
                self.assertIn(polity["geoFeatureId"], regions)
        for item in read_data("campaigns.json")["campaigns"]:
            self.assertIn(item["eraId"], {e["id"] for e in eras})

    def test_pages_workflow_clean_bundle(self):
        wf = (ROOT / ".github/workflows/pages.yml").read_text(encoding="utf-8")
        self.assertIn("scripts/check-data.py", wf)
        self.assertIn("actions/checkout@v7", wf)
        self.assertIn("persist-credentials: false", wf)
        self.assertIn("actions/configure-pages@v6", wf)
        self.assertIn("actions/upload-pages-artifact@v5", wf)
        self.assertIn("include-hidden-files: true", wf)
        self.assertIn("actions/deploy-pages@v5", wf)
        self.assertIn('path: "_site"', wf)
        self.assertNotIn('path: "."', wf)
        self.assertIn("needs: build", wf)
        if yaml is not None:
            parsed = yaml.safe_load(wf)
            jobs = parsed.get("jobs", {})
            self.assertIn("build", jobs)
            self.assertIn("deploy", jobs)
            self.assertEqual(jobs["deploy"].get("needs"), "build")

    def test_source_urls_valid(self):
        def iter_urls(obj, path=""):
            if isinstance(obj, dict):
                for key, val in obj.items():
                    if isinstance(val, str) and ("url" in key.lower() or val.startswith(("http://", "https://"))):
                        if val.strip():
                            yield f"{path}.{key}", val
                    else:
                        yield from iter_urls(val, f"{path}.{key}")
            elif isinstance(obj, list):
                for idx, val in enumerate(obj):
                    yield from iter_urls(val, f"{path}[{idx}]")

        no_bare_homepages = {
            "dulieu.mae.gov.vn",
            "chinhphu.vn",
            "vanban.chinhphu.vn",
            "xaydungchinhsach.chinhphu.vn",
            "vbpl.vn",
            "baotanglichsu.vn",
            "vass.gov.vn",
            "archives.org.vn",
            "mofa.gov.vn",
            "dsvh.gov.vn",
            "camau.gov.vn",
            "ich.unesco.org",
            "whc.unesco.org",
        }
        for path in sorted(DATA.glob("*.json")):
            doc = json.loads(path.read_text(encoding="utf-8"))
            for loc, url in iter_urls(doc, path.name):
                self.assertNotRegex(url, r"\s", f"URL chứa khoảng trắng tại {loc}: {url}")
                parsed = urlparse(url)
                self.assertEqual(parsed.scheme, "https", f"URL phải dùng https tại {loc}: {url}")
                self.assertTrue(parsed.netloc, f"URL thiếu tên miền tại {loc}: {url}")
                self.assertNotIn("example.com", parsed.netloc, f"URL mẫu tại {loc}: {url}")
                host = parsed.netloc.lower()
                if host in no_bare_homepages:
                    has_target = (parsed.path and parsed.path != "/") or bool(parsed.query)
                    self.assertTrue(has_target, f"URL trỏ về trang chủ chung chung tại {loc}: {url}")


if __name__ == "__main__":
    unittest.main()
