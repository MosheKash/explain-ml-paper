#!/usr/bin/env python3
"""Build one self-contained HTML page from a page source.

Usage: python3 -I build_page.py page.src.html page.html
Replaces {{KIT_CSS}} / {{KIT_JS}} with the page kit and {{img:relative/path}} with a data URI
(a .pdf is converted to SVG first, so embedded TikZ figures stay sharp at any zoom).
"""
import base64, mimetypes, pathlib, re, subprocess, sys, tempfile

KIT = pathlib.Path(__file__).resolve().parent.parent / "assets" / "page_kit"


def data_uri(path: pathlib.Path) -> str:
    if not path.is_file():
        sys.exit(f"missing image: {path}")
    if path.suffix == ".pdf":
        with tempfile.TemporaryDirectory() as d:
            out = pathlib.Path(d) / "f.svg"
            subprocess.run(["pdftocairo", "-svg", str(path), str(out)], check=True)
            raw, mime = out.read_bytes(), "image/svg+xml"
    else:
        raw, mime = path.read_bytes(), mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    return f"data:{mime};base64,{base64.b64encode(raw).decode()}"


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    src, dst = map(pathlib.Path, sys.argv[1:])
    if src.resolve() == dst.resolve():
        sys.exit("source and output must be different files")
    html = src.read_text()
    html = html.replace("{{KIT_CSS}}", (KIT / "kit.css").read_text()).replace("{{KIT_JS}}", (KIT / "kit.js").read_text())
    html = re.sub(r"\{\{img:([^}]+)\}\}", lambda m: data_uri(src.parent / m[1].strip()), html)
    left = re.findall(r"\{\{[^}]*\}\}|TODO", html)
    if left:
        print("warning: unfilled placeholders:", sorted(set(left)))
    dst.write_text(html)
    print(f"built {dst} ({dst.stat().st_size / 1e6:.1f} MB)")


main()
