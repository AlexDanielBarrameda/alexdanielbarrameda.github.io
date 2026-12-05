"""Render the resume PDF to the WebP image shown on phones and tablets.

Touch devices can't display an inline PDF well (Android shows nothing, iOS a static first page),
so the resume viewer shows this image there instead. Re-run after replacing the PDF:

    pip install pypdfium2 pillow
    python scripts/render-resume-preview.py

Output: src/assets/resume/resume-preview-<n>.webp, one file per page.
"""
from pathlib import Path

import pypdfium2 as pdfium

ROOT = Path(__file__).resolve().parent.parent
RESUME_DIR = ROOT / "src" / "assets" / "resume"
TARGET_WIDTH = 1400  # px: sharp on 3x phone screens, small enough to load fast

pdfs = sorted(RESUME_DIR.glob("*.pdf"))
if len(pdfs) != 1:
    raise SystemExit(f"Expected exactly one PDF in {RESUME_DIR}, found {len(pdfs)}")

doc = pdfium.PdfDocument(str(pdfs[0]))
for old in RESUME_DIR.glob("resume-preview-*.webp"):
    old.unlink()

for i, page in enumerate(doc, start=1):
    scale = TARGET_WIDTH / page.get_width()
    image = page.render(scale=scale).to_pil().convert("RGB")
    out = RESUME_DIR / f"resume-preview-{i}.webp"
    image.save(out, "WEBP", quality=88, method=6)
    print(f"{out.relative_to(ROOT)}  {image.width}x{image.height}  {out.stat().st_size // 1024} KB")
