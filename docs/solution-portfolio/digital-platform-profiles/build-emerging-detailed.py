from pathlib import Path
import shutil
import subprocess

from PIL import Image
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parent
TMP = ROOT / "tmp" / "pdfs" / "emerging-detailed"
OUT = ROOT.parent / "output" / "emerging-businesses" / "detailed"
BUSINESSES = [
    "zetapay",
    "artreasure-life",
    "blockpay",
    "lart-nft-open-market",
    "starpay",
    "canabi-auto-bloging",
    "predicfuture",
]
KEYS = ["zeta", "art", "block", "lart", "star", "auto", "predic"]
LANGS = ["en", "ja", "ko", "vi", "th"]
SIZE = (2480, 3508)


def screenshot(cli: str, url: str, output: Path, wait: str) -> None:
    subprocess.run(
        [
            cli,
            "screenshot",
            "--browser",
            "chromium",
            "--viewport-size",
            "2480,3508",
            "--wait-for-timeout",
            wait,
            "--timeout",
            "45000",
            url,
            str(output),
        ],
        check=True,
    )
    with Image.open(output) as image:
        if image.size != SIZE:
            raise ValueError(f"Unexpected screenshot size: {image.size}")


def main() -> None:
    TMP.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    cli = shutil.which("playwright")
    if not cli:
        raise RuntimeError("Playwright CLI unavailable")

    html = ROOT / "emerging-detailed.html"
    for filename, key in zip(BUSINESSES, KEYS):
        pages = []
        cover = TMP / f"{filename}-00.png"
        screenshot(cli, f"{html.as_uri()}?business={key}&mode=cover", cover, "500")
        pages.append(cover)

        for index, lang in enumerate(LANGS, 1):
            png = TMP / f"{filename}-{index:02d}.png"
            screenshot(
                cli,
                f"{html.as_uri()}?business={key}&lang={lang}",
                png,
                "600",
            )
            pages.append(png)

        output = OUT / f"{filename}-detailed-product-profile-5-languages.pdf"
        pdf = canvas.Canvas(str(output), pagesize=A4, pageCompression=1)
        pdf.setTitle(f"{filename} Detailed Product Profile")
        pdf.setAuthor("Verichain Product Portfolio")
        for png in pages:
            pdf.drawImage(
                str(png),
                0,
                0,
                width=A4[0],
                height=A4[1],
                preserveAspectRatio=False,
            )
            pdf.showPage()
        pdf.save()
        print(output.name)


if __name__ == "__main__":
    main()
