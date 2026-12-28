"""Bundle the study site and its two PDFs in a portable, standalone HTML file."""
from pathlib import Path
import base64
import json
import re

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "offline" / "ICS-H-期末复习站-离线版.html"


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


def embed_script(match):
    name = match[1]
    source = read(name)
    if name == "links.js":
        pdfs = {
            path: base64.b64encode((ROOT / path).read_bytes()).decode("ascii")
            for path in ("reference.pdf", "guide.pdf")
        }
        source += "\nfor (let [name,data] of Object.entries(" + json.dumps(pdfs) + """)) {
    const raw=atob(data),array=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)array[i]=raw.charCodeAt(i);
    sources[name]=URL.createObjectURL(new Blob([array],{type:"application/pdf"}));
   }
  """
    if name == "app.js":
        source = source.replace('href="reference.pdf#page=', """href="'+sources['reference.pdf']+'#page=""")
        source = source.replace("""href="'+key+'">下载""", """href="'+sources[key]+'">下载""")
        source = source.replace("上一届 H 班与普通班的复习框架一致。", "前两份 PDF 已内嵌，其余外部资料需要联网。")
    if "</script>" in source.lower():
        raise ValueError(f"Unexpected script terminator in {name}")
    return "<script>\n" + source + "\n</script>\n"


def build():
    html = read("index.html").replace(
        '<link rel="stylesheet" href="style.css">', "<style>" + read("style.css") + "</style>"
    )
    html = re.sub(r'<script src="([^"]+\.js)"></script>', embed_script, html)
    if any(x in html for x in ('script src=', 'href="reference.pdf', """href="'+key+'">下载""")):
        raise ValueError("A local asset was not inlined")
    OUTPUT.parent.mkdir(exist_ok=True)
    OUTPUT.write_bytes(html.encode("utf-8"))
    print(OUTPUT)


if __name__ == "__main__":
    build()
