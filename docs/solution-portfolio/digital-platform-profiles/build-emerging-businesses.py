from pathlib import Path
import shutil, subprocess
from PIL import Image
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

ROOT=Path(__file__).resolve().parent
TMP=ROOT/'tmp'/'emerging-pdfs'
OUT=ROOT.parent/'output'/'emerging-businesses'
BUSINESSES=['zetapay','artreasure-life','blockpay','lart-nft-open-market','starpay','canabi-auto-bloging','predicfuture']
KEYS=['zeta','art','block','lart','star','auto','predic']
LANGS=['en','ja','ko','vi','th']
SIZE=(2480,3508)
def main():
    TMP.mkdir(parents=True,exist_ok=True);OUT.mkdir(parents=True,exist_ok=True)
    cli=shutil.which('playwright')
    if not cli: raise RuntimeError('Playwright CLI unavailable')
    for filename,key in zip(BUSINESSES,KEYS):
        pages=[]
        cover=TMP/f'{filename}-00.png'
        cover_url=f'{(ROOT/"cover.html").as_uri()}?business={key}'
        subprocess.run([cli,'screenshot','--browser','chromium','--viewport-size','2480,3508','--wait-for-timeout','500','--timeout','30000',cover_url,str(cover)],check=True)
        with Image.open(cover) as image:
            if image.size!=SIZE: raise ValueError(image.size)
        pages.append(cover)
        for i,lang in enumerate(LANGS,1):
            png=TMP/f'{filename}-{i:02d}.png'
            url=f'{(ROOT/"emerging-businesses-v2.html").as_uri()}?business={key}&lang={lang}'
            subprocess.run([cli,'screenshot','--browser','chromium','--viewport-size','2480,3508','--wait-for-timeout','450','--timeout','30000',url,str(png)],check=True)
            with Image.open(png) as image:
                if image.size!=SIZE: raise ValueError(image.size)
            pages.append(png)
        output=OUT/f'{filename}-product-profile-5-languages.pdf'
        pdf=canvas.Canvas(str(output),pagesize=A4,pageCompression=1);pdf.setTitle(f'{filename} Product Profile')
        for png in pages:
            pdf.drawImage(str(png),0,0,width=A4[0],height=A4[1],preserveAspectRatio=False);pdf.showPage()
        pdf.save();print(output.name)
if __name__=='__main__':main()
