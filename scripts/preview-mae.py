"""Dựng bản đối chiếu riêng từ đúng PDF của Bộ, không xuất dữ liệu cho website."""
import base64
import hashlib
import io
import json
import sys
from html import escape
from pathlib import Path

import pypdfium2
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
SHA256 = "8caa80f799a05960f6343f1e93a77e55997d0e3933bbf2e2f66f5a51289d2cf9"
# Thứ tự 34 phép tô f* của Layer_18, đối chiếu nhãn Layer_47 trên bản in này.
IDS = """can-tho ha-noi hai-phong da-nang ho-chi-minh dong-thap dong-nai hung-yen
thanh-hoa tuyen-quang dien-bien quang-ninh vinh-long dak-lak hue an-giang tay-ninh
bac-ninh phu-tho cao-bang lai-chau ha-tinh lam-dong quang-ngai quang-tri lang-son
lao-cai gia-lai nghe-an thai-nguyen ninh-binh son-la ca-mau khanh-hoa""".split()


def paths(data):
    # Tọa độ trang in. Không dùng như kinh độ, vĩ độ hoặc ghép vào nền Mercator.
    page = PdfReader(io.BytesIO(data)).pages[0]
    stream = page["/Resources"]["/XObject"]["/Group_6"].get_data()
    layer = stream.split(b"/Layer_18 BDC")[1].split(b"EMC")[0]
    commands = []
    for line in layer.decode("ascii").splitlines():
        if not line.strip():
            continue
        *args, op = line.split()
        if op in ("m", "l", "h"):
            commands.append("Z" if op == "h" else op.upper() + " ".join(args))
        elif op == "n":
            commands.clear()
        elif op == "f*":
            yield "".join(commands)
            commands.clear()


def build(src):
    if src.is_relative_to(ROOT):
        sys.exit("Giữ PDF và bản đối chiếu ngoài thư mục dự án.")
    data = src.read_bytes()
    if hashlib.sha256(data).hexdigest() != SHA256:
        sys.exit("PDF khác bản đã kiểm tra. Cần xác minh lại nguồn, giấy phép và thứ tự vùng.")
    dest = src.with_name("doi-chieu-34.html")
    provinces = json.loads((ROOT / "data/provinces.json").read_text(encoding="utf8"))
    records = provinces["postMerger34"]
    if len(records) != 34 or {p["id"] for p in records} != set(IDS):
        sys.exit("Danh sách tỉnh đã thay đổi.")
    options = ['<option value="">Chọn tỉnh, thành</option>']
    for row in sorted(records, key=lambda r: r["shortName"]):
        former = escape(" + ".join(row["formerProvinceNames"])) if row["status"] != "unchanged" else ""
        options.append(f'<option value="{row["id"]}" data-former="{former}">{escape(row["name"])}</option>')
    geometry = "".join(f'<path id="{key}" d="{d}"/>' for key, d in zip(IDS, paths(data), strict=True))
    # Giữ toàn trang, kể cả chú giải và các lớp biển đảo riêng với lớp tô.
    buffer = io.BytesIO()
    with pypdfium2.PdfDocument(data) as pdf:
        pdf[0].render(scale=4).to_pil().save(buffer, format="PNG")
    background = base64.b64encode(buffer.getvalue()).decode("ascii")
    html = TEMPLATE.replace("@IMAGE@", background).replace("@PATHS@", geometry).replace("@OPTIONS@", "".join(options))
    dest.write_text(html, encoding="utf8")
    print(dest)


TEMPLATE = """<!doctype html>
<html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Đại Việt Sử Đồ · Đối chiếu 34 tỉnh, thành</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#242d28;background:#f3f0e8;font:16px/1.5 system-ui}
main{display:grid;grid-template-columns:340px 1fr;max-width:1600px;margin:auto}aside{padding:26px}
small{color:#874324;font-weight:700}h1{font:700 32px/1.15 Georgia,serif;margin:12px 0}
select,button{padding:10px;background:white;border:1px solid #918c81;border-radius:5px;font:inherit}
select{width:100%}button{cursor:pointer;margin:4px 0}output{display:block;margin:16px 0;color:#0b5748;font-weight:600}
footer{font-size:13px;border-top:1px solid #c9c5ba;padding-top:14px}a{color:#16594b}
section{height:100dvh;overflow:auto;background:#e2ded3}svg{display:block;width:min(100%,70.71dvh);margin:auto}
path{cursor:pointer;fill:transparent}path:hover,path.active{fill:#94174540;stroke:#721039;stroke-width:.85}
@media(max-width:760px){main{display:flex;flex-direction:column}aside{display:contents}aside>*{margin:8px 16px}
select{width:calc(100% - 32px)}h1{font-size:23px}section{height:auto;max-height:75dvh}footer{order:2}}
</style><main><aside>
<small>ĐẠI VIỆT SỬ ĐỒ · BẢN NỘI BỘ</small><h1>34 tỉnh, thành</h1>
<p>Mốc vận hành 01/07/2025. Chọn vùng trên bản đồ hoặc tra theo tên.</p>
<select aria-label="Tỉnh, thành">@OPTIONS@</select>
<output aria-live="polite">Chọn một đơn vị để xem các tỉnh, thành trước sắp xếp.</output>
<div><button id="zoom">Phóng to</button> <button id="reset">Toàn cảnh</button></div>
<p>Chỉ lớp địa phận trên đất liền hỗ trợ chọn. Biển đảo theo bản gốc, gồm Hoàng Sa (Đà Nẵng) và Trường Sa (Khánh Hòa).</p>
<footer>Trung tâm Biên giới và Địa giới · Cục Đo đạc, Bản đồ và Thông tin địa lý Việt Nam.
<a href="https://dulieu.mae.gov.vn/downloads/01a17658-5a97-763b-a0d0-a94a6c720c35">Bản đồ hành chính Việt Nam 2025, tỷ lệ 1:9.000.000</a> ·
<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
Dự án chuyển trang PDF thành ảnh và thêm lớp chọn SVG cùng dữ kiện từ
<a href="https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/6/202qh.signed.pdf">Nghị quyết 202/2025/QH15</a>.
Bản thử nghiệm chưa được thẩm định.</footer></aside>
<section><svg viewBox="0 0 595.2744 841.88808" aria-label="Bản đồ hành chính Việt Nam 2025">
<image width="595.2744" height="841.88808" preserveAspectRatio="none" href="data:image/png;base64,@IMAGE@"/>
<g transform="translate(299.05452 409.60548) scale(1 -1)" fill-rule="evenodd">@PATHS@</g></svg></section>
</main><script>
const pick=document.querySelector('select'), map=document.querySelector('svg'), panel=map.parentElement;
const info=document.querySelector('output'), initial=info.textContent;
function update(){
  map.querySelector('.active')?.classList.remove('active');
  const option=pick.selectedOptions[0];
  info.textContent=pick.value ? (option.dataset.former ? 'Trước sắp xếp gồm '+option.dataset.former : option.text+' giữ nguyên trong đợt sắp xếp này.') : initial;
  if(pick.value) document.getElementById(pick.value).classList.add('active');
}
pick.onchange=update;
map.onclick=e=>{if(e.target.tagName==='path'){pick.value=e.target.id;update()}};
document.getElementById('zoom').onclick=()=>{
  map.style.width=Math.min(2381,Math.max(panel.clientWidth,map.clientWidth*1.6))+'px';
  const rect=(map.querySelector('.active')||map).getBoundingClientRect(), box=panel.getBoundingClientRect();
  panel.scrollBy(rect.left+rect.width/2-box.left-box.width/2,rect.top+rect.height/2-box.top-box.height/2);
};
document.getElementById('reset').onclick=()=>{map.style.width='';panel.scrollTo(0,0);pick.value='';update()};
</script></html>"""

if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Cần đường dẫn tới PDF của Bộ ở ngoài dự án.")
    build(Path(sys.argv[1]).resolve())
