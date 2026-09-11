from pathlib import Path

from pypdf import PdfReader, PdfWriter


page_dir = Path(r"C:\Users\anant\OneDrive\เดสก์ท็อป\Verichain\tmp\pdfs\trj-prepaid-card\pages")
output_path = Path(r"C:\Users\anant\OneDrive\เดสก์ท็อป\Verichain\output\pdf\TRJ-Prepaid-Card-Service-Proposal.pdf")

writer = PdfWriter()
for page_number in range(1, 13):
    reader = PdfReader(page_dir / f"page-{page_number:02d}.pdf")
    writer.add_page(reader.pages[0])

writer.add_metadata(
    {
        "/Title": "TRJ Prepaid Card Service Proposal",
        "/Author": "TRJ Project",
        "/Subject": "Korea-Thailand prepaid card service proposal",
    }
)

with output_path.open("wb") as output_file:
    writer.write(output_file)
