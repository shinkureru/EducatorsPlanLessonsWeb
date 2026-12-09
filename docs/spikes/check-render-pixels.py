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


# Candidate pages: sample actual composited iframe pixels, not untrusted DOM text.
# Colors are unique to the fixture content, never drawn in the React controls.
# A 3-page screenshot suite in each aspect catches stale pages, missing PNG and
# missing table fills/text. It does not certify exact Office typography/layout.
from math import isfinite
expected = {
    1: {'title': ((93,31,144), 20), 'shape': ((218,106,38), 100)},
    2: {'title': ((32,92,139), 20), 'png': ((22,127,131), 100)},
    3: {'title': ((105,44,86), 20), 'table_header': ((222,187,103), 100),
        'table_body': ((171,209,176), 100), 'table_text': ((24,86,42), 15)},
}
titles = [expected[i]['title'][0] for i in (1,2,3)]
records = list(root.glob('candidate-reader-*-page*.json'))
assert len(records)==6, f'expected 6 candidate page geometry records, got {len(records)}'
seen = set()
for f in sorted(records):
    r = json.loads(f.read_text())
    page = r['page']
    # viewport is encoded by the fixed evidence filename; verify only the exact six files.
    name = f.stem.split('-')
    viewport = int(name[2])
    assert viewport in (1280,390) and r['viewportWidth']==viewport and page in (1,2,3) and name[3]==f'page{page}'
    assert (viewport,page) not in seen
    seen.add((viewport,page))
    assert r['devicePixelRatio']==1
    x,y,iw,ih = (r[k] for k in ('left','top','iframeWidth','height'))
    assert all(isfinite(v) for v in (x,y,iw,ih)) and iw>0 and ih>0
    im = Image.open(f.with_suffix('.png')).convert('RGB')
    assert im.width==viewport and x>=-1 and y>=-1 and x+iw<=im.width+1 and y+ih<=im.height+1
    crop = im.crop((max(0,round(x)),max(0,round(y)),min(im.width,round(x+iw)),min(im.height,round(y+ih))))
    colors = list(crop.getdata())
    def count(color):
        return sum(1 for p in colors if max(abs(p[i]-color[i]) for i in range(3))<=18)
    counts = {}
    for label,(color,minimum) in expected[page].items():
        n=count(color); counts[label]=n
        assert n>=minimum, f'{f.stem}: {label} pixels absent ({n}, expected {minimum})'
    for other in (1,2,3):
        if other!=page:
            n=count(titles[other-1])
            assert n<20, f'{f.stem}: stale page {other} title pixels ({n})'
    print('CANDIDATE_PIXEL_QA',viewport,page,json.dumps(counts,sort_keys=True))
assert seen=={(w,p) for w in (1280,390) for p in (1,2,3)}
