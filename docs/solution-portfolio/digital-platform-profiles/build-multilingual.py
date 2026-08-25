from pathlib import Path
import shutil, subprocess
from PIL import Image
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parent
TMP = ROOT / 'tmp' / 'pdfs-multilingual'
OUT = ROOT.parent / 'output' / 'multilingual'
SIZE = (2480, 3508)
BUSINESSES = ['verichain', 'realsun-wallet', 'realsun-nft-mall', 'smfi', 'buyzone', 'hubpay']
KEYS = ['verichain', 'wallet', 'nft', 'smfi', 'buyzone', 'hub']
LANGS = ['en', 'ja', 'ko', 'vi', 'th']

def main():
    TMP.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    cli = shutil.which('playwright')
    if not cli:
        raise RuntimeError('Playwright CLI unavailable')
    for filename, key in zip(BUSINESSES, KEYS):
        images=[]
        for index, lang in enumerate(LANGS, 1):
            target=TMP/f'{filename}-{index:02d}.png'
            url=f'{(ROOT / "multilingual.html").as_uri()}?business={key}&lang={lang}'
            subprocess.run([cli, 'screenshot', '--browser', 'chromium', '--viewport-size', '2480,3508', '--wait-for-timeout', '850', '--timeout', '30000', url, str(target)], check=True)
            with Image.open(target) as im:
                if im.size != SIZE:
                    raise ValueError(f'Unexpected image size: {im.size}')
            images.append(target)
        output=OUT/f'{filename}-product-profile-5-languages.pdf'
        pdf=canvas.Canvas(str(output), pagesize=A4, pageCompression=1)
        pdf.setTitle(f'{filename} Product Profile - 5 Languages')
        for image in images:
            pdf.drawImage(str(image), 0, 0, width=A4[0], height=A4[1], preserveAspectRatio=False)
            pdf.showPage()
        pdf.save()
        print(output.name)

if __name__ == '__main__':
    main()
