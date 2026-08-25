from pathlib import Path
import shutil, subprocess
from PIL import Image
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

ROOT=Path(__file__).resolve().parent
TMP=ROOT/'tmp'/'pdfs'
OUT=ROOT.parent/'output'/'digital-platform-product-profiles-v2.pdf'
SIZE=(2480,3508)
def main():
    TMP.mkdir(parents=True,exist_ok=True); OUT.parent.mkdir(exist_ok=True)
    cli=shutil.which('playwright')
    if not cli: raise RuntimeError('Playwright CLI unavailable')
    images=[]
    for page in range(1,7):
        target=TMP/f'{page:02d}.png'
        subprocess.run([cli,'screenshot','--browser','chromium','--viewport-size','2480,3508','--wait-for-timeout','700','--timeout','30000',f'{(ROOT/"report.html").as_uri()}?page={page}',str(target)],check=True)
        with Image.open(target) as im:
            if im.size!=SIZE: raise ValueError(f'Unexpected image size: {im.size}')
        images.append(target)
    c=canvas.Canvas(str(OUT),pagesize=A4,pageCompression=1);c.setTitle('Digital Platform Product Profiles')
    for image in images:
        c.drawImage(str(image),0,0,width=A4[0],height=A4[1],preserveAspectRatio=False);c.showPage()
    c.save();print(OUT.name)
if __name__=='__main__':main()
