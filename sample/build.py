"""Rebuild the original authoring pack and eight-page picture reader."""
import shutil
import subprocess
import sys
from pathlib import Path

if __name__ == '__main__':
    here = Path(__file__).resolve().parent
    work = here / 'build'
    source = here / 'Cebuano-pack'
    for folder in ('source', 'images'):
        shutil.copytree(source / folder, work / 'Cebuano-pack' / folder, dirs_exist_ok=True)
    for script in ('material.py', 'reader.py', 'pack.py'):
        subprocess.run([sys.executable, str(here / script)], cwd=work, check=True)

    # A small reading copy for GitHub. Keep the original PNGs in the full PDF.
    import fitz
    with fitz.open(work / 'Sa-baybayon.pdf') as pdf:
        pdf.rewrite_images(quality=90)
        pdf.save(work / 'Sa-baybayon-compact.pdf', garbage=4, deflate=True)
    with fitz.open(work / 'Sa-baybayon-compact.pdf') as copy, fitz.open(work / 'Sa-baybayon.pdf') as full:
        assert len(copy) == len(full) == 8
        assert copy.embfile_get(0) == full.embfile_get(0)
        for a, b in zip(copy, full):
            assert a.get_text() == b.get_text()
            assert len(a.get_images()) == len(b.get_images())
            assert [x.get('uri') for x in a.get_links()] == [x.get('uri') for x in b.get_links()]
