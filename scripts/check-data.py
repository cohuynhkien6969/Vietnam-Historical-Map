"""Kiểm tra giới hạn pháp lý, tính toàn vẹn dữ liệu và cấu hình phát hành an toàn."""

import json
from pathlib import Path
import unittest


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
        self.assertIn('path: "_site"', wf)
        self.assertNotIn('path: "."', wf)


if __name__ == "__main__":
    unittest.main()
