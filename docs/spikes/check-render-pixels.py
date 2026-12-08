"""Check synthetic slide 1 actual text-colored pixels, not merely DOM text.
Not a glyph-by-glyph fidelity test; catches the previously blank text region."""
from pathlib import Path
import json
from PIL import Image
root=Path(__file__).parent/'evidence'
files=list(root.glob('*-slide1.json'))
assert len(files)==4, f'expected four slide geometry records, got {len(files)}'
for f in files:
    r=json.loads(f.read_text())
    im=Image.open(f.with_suffix('.png')).convert('RGB')
    # Text boxes are above the midpoint; synthetic rectangle is below it.
    x,y=r['left'],r['top']; w,h=r['width'],r['height']
    crop=im.crop((round(x+w*.03),round(y+h*.04),round(x+w*.97),round(y+h*.49)))
    count=sum(1 for p in crop.getdata() if max(abs(p[i]-c) for i,c in enumerate((37,54,74)))<=24)
    assert count>=30, f'{f.stem}: text-colored pixels absent ({count})'
    print(f'{f.stem}: {count} text-colored pixels')
