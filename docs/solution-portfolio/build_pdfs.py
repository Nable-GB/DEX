from __future__ import annotations

from pathlib import Path
import shutil
import subprocess

from PIL import Image
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas


ROOT = Path(__file__).resolve().parent
TMP = ROOT / "tmp"
OUTPUT = ROOT / "output"
PAGE_NAMES = ("verichain", "lart", "realsun")
EXPECTED_SIZE = (2480, 3508)


def render_html_pages() -> list[Path]:
    playwright = shutil.which("playwright")
    if not playwright:
        raise RuntimeError("The Playwright CLI is required to render portfolio.html")

    TMP.mkdir(parents=True, exist_ok=True)
    html_uri = (ROOT / "portfolio.html").as_uri()
    rendered: list[Path] = []
    for index, name in enumerate(PAGE_NAMES, start=1):
        destination = TMP / f"{index:02d}-{name}.png"
        subprocess.run(
            [
                playwright,
                "screenshot",
                "--browser",
                "chromium",
                "--viewport-size",
                "2480,3508",
                "--wait-for-timeout",
                "1200",
                "--timeout",
                "30000",
                f"{html_uri}?page={index}",
                str(destination),
            ],
            check=True,
        )
        rendered.append(destination)
    return rendered


def assert_page_image(path: Path) -> None:
    with Image.open(path) as image:
        if image.size != EXPECTED_SIZE:
            raise ValueError(f"{path.name}: expected {EXPECTED_SIZE}, got {image.size}")


def write_pdf(destination: Path, page_images: list[Path]) -> None:
    width, height = A4
    pdf = canvas.Canvas(str(destination), pagesize=A4, pageCompression=1)
    pdf.setTitle(destination.stem.replace("-", " ").title())
    pdf.setAuthor("Product Portfolio")
    for page_image in page_images:
        assert_page_image(page_image)
        pdf.drawImage(str(page_image), 0, 0, width=width, height=height, preserveAspectRatio=False, mask="auto")
        pdf.showPage()
    pdf.save()


def main() -> None:
    OUTPUT.mkdir(parents=True, exist_ok=True)
    pages = render_html_pages()

    write_pdf(OUTPUT / "digital-product-profiles-updated.pdf", pages)
    for name, image_path in zip(PAGE_NAMES, pages, strict=True):
        write_pdf(OUTPUT / f"{name}-product-profile-updated.pdf", [image_path])


if __name__ == "__main__":
    main()
