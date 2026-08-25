from __future__ import annotations

from pathlib import Path
import shutil
import subprocess

from PIL import Image
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas


ROOT = Path(__file__).resolve().parent
TMP = ROOT / "tmp"
OUTPUT = ROOT.parent / "output" / "digital-product-profiles-white-report.pdf"
PAGE_NAMES = ("verichain", "lart", "realsun")
EXPECTED_SIZE = (2480, 3508)


def render_pages() -> list[Path]:
    playwright = shutil.which("playwright")
    if not playwright:
        raise RuntimeError("Playwright CLI is required")
    TMP.mkdir(parents=True, exist_ok=True)
    html_uri = (ROOT / "report.html").as_uri()
    pages: list[Path] = []
    for index, name in enumerate(PAGE_NAMES, start=1):
        target = TMP / f"{index:02d}-{name}.png"
        subprocess.run(
            [
                playwright,
                "screenshot",
                "--browser",
                "chromium",
                "--viewport-size",
                "2480,3508",
                "--wait-for-timeout",
                "900",
                "--timeout",
                "30000",
                f"{html_uri}?page={index}",
                str(target),
            ],
            check=True,
        )
        with Image.open(target) as image:
            if image.size != EXPECTED_SIZE:
                raise ValueError(f"{target.name}: expected {EXPECTED_SIZE}, got {image.size}")
        pages.append(target)
    return pages


def build_pdf(pages: list[Path]) -> None:
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    width, height = A4
    pdf = canvas.Canvas(str(OUTPUT), pagesize=A4, pageCompression=1)
    pdf.setTitle("Digital Product Profiles - White Report")
    pdf.setAuthor("Product Portfolio")
    for page in pages:
        pdf.drawImage(str(page), 0, 0, width=width, height=height, preserveAspectRatio=False)
        pdf.showPage()
    pdf.save()


def main() -> None:
    build_pdf(render_pages())
    print(OUTPUT.name)


if __name__ == "__main__":
    main()
