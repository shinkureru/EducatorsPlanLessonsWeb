"""Generate standards-based synthetic PPTX using the pinned python-pptx library.
Install is isolated in the workflow; no real lesson material."""
from pathlib import Path
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.chart.data import CategoryChartData
from pptx.enum.chart import XL_CHART_TYPE
from PIL import Image, ImageDraw
from io import BytesIO
out = Path(__file__).parent / 'fixtures'
out.mkdir(exist_ok=True)
for name, width in [('zh-teaching', 13.333333), ('zh-teaching-4x3', 10)]:
    deck = Presentation()
    deck.slide_width, deck.slide_height = Inches(width), Inches(7.5)
    for title, body in [('現代詩的意象','從景物理解抽象情感'),('閱讀與討論','找出感官描寫'),('課堂練習','用三個意象描寫心情')]:
        slide = deck.slides.add_slide(deck.slide_layouts[6])
        fill = slide.background.fill
        fill.solid()
        fill.fore_color.rgb = RGBColor(243,238,228)
        for y, text, size in [(1.2,title,36),(3.0,body,22)]:
            shape=slide.shapes.add_textbox(Inches(.8),Inches(y),Inches(width-1.6),Inches(1))
            run=shape.text_frame.paragraphs[0].add_run()
            run.text=text
            run.font.name='Microsoft JhengHei'
            run.font.size=Pt(size)
            run.font.color.rgb=RGBColor(37,54,74)
        shape=slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(.8), Inches(5), Inches(2), Inches(.2))
        shape.fill.solid()
        shape.fill.fore_color.rgb=RGBColor(139,158,170)
    slide = deck.slides[1]
    image = Image.new('RGB', (240, 120), '#eef4f4')
    ImageDraw.Draw(image).rectangle((30, 20, 210, 100), fill='#305878')
    stream = BytesIO()
    image.save(stream, format='PNG')
    stream.seek(0)
    slide.shapes.add_picture(stream, Inches(width-3.5), Inches(4.4), width=Inches(2.5))
    slide = deck.slides[2]
    data = CategoryChartData()
    data.categories = ['甲', '乙', '丙']
    data.add_series('合成數據', (2, 5, 3))
    slide.shapes.add_chart(XL_CHART_TYPE.COLUMN_CLUSTERED, Inches(width-5), Inches(3.8), Inches(4), Inches(2.8), data)
    deck.save(out / (name+'.pptx'))

# Inert negative fixtures: mutate known XML, never execute or render these decks.
from zipfile import ZipFile, ZIP_DEFLATED
from xml.etree import ElementTree as ET
REL = 'http://schemas.openxmlformats.org/package/2006/relationships'
def mutate(name, transform):
    with ZipFile(out / 'zh-teaching.pptx') as source, ZipFile(out / (name+'.pptx'),'w',ZIP_DEFLATED) as dest:
        for part in source.namelist():
            dest.writestr(part, transform(part,source.read(part)))
def external(part,data):
    if part != '_rels/.rels': return data
    root=ET.fromstring(data)
    ET.SubElement(root,'{'+REL+'}Relationship',Id='rIdNegative',Type='http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink',Target='https://example.invalid/',TargetMode='External')
    return ET.tostring(root,encoding='utf-8')
def dtd(part,data):
    if part != 'ppt/presentation.xml': return data
    return b'<!DOCTYPE p:presentation>'+data.split(b'?>',1)[-1]
def macro(part,data):
    if part != '[Content_Types].xml': return data
    return data.replace(b'presentationml.presentation.main+xml',b'presentation.macroEnabled.main+xml')
def missing(part,data):
    if part != '_rels/.rels': return data
    return data.replace(b'ppt/presentation.xml',b'ppt/missing.xml')
for name,transform in [('reject-external',external),('reject-dtd',dtd),('reject-macro-type',macro),('reject-missing-target',missing)]:
    mutate(name,transform)

# Preserve normal printer metadata, but reject unrelated binary parts or misleading references.
with ZipFile(out / 'zh-teaching.pptx') as source, ZipFile(out / 'reject-unrelated-bin.pptx','w',ZIP_DEFLATED) as dest:
    for part in source.namelist():
        dest.writestr(part,source.read(part))
    dest.writestr('ppt/unrelated.bin',b'inert test data')
def printer_type(part,data):
    if part != '[Content_Types].xml': return data
    return data.replace(b'application/vnd.openxmlformats-officedocument.presentationml.printerSettings',b'application/octet-stream')
def printer_relationship(part,data):
    if part != 'ppt/_rels/presentation.xml.rels': return data
    return data.replace(b'/relationships/printerSettings"',b'/relationships/image"')
mutate('reject-printer-type',printer_type)
mutate('reject-printer-relationship',printer_relationship)

# Mutate chart workbooks without executing them.
def workbook_mutation(name, transform):
    def replace(part,data):
        if not part.endswith('.xlsx'): return data
        buf=BytesIO()
        with ZipFile(BytesIO(data)) as source, ZipFile(buf,'w',ZIP_DEFLATED) as dest:
            for n in source.namelist(): dest.writestr(n,transform(n,source.read(n)))
        return buf.getvalue()
    mutate(name,replace)
def nested_external(part,data):
    if part!='xl/_rels/workbook.xml.rels': return data
    root=ET.fromstring(data)
    ET.SubElement(root,'{'+REL+'}Relationship',Id='rIdNegative',Type='http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink',Target='https://example.invalid/',TargetMode='External')
    return ET.tostring(root,encoding='utf-8')
def nested_formula(part,data):
    if part!='xl/worksheets/sheet1.xml': return data
    root=ET.fromstring(data)
    ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main'
    cell=root.find('.//{'+ns+'}c')
    ET.SubElement(cell,'{'+ns+'}f').text='1+1'
    return ET.tostring(root,encoding='utf-8')
workbook_mutation('reject-nested-external',nested_external)
workbook_mutation('reject-nested-formula',nested_formula)

# Strict outer package regressions, inert XML mutations only.
def wrong_slide_type(part,data):
    if part!='[Content_Types].xml': return data
    return data.replace(b'presentationml.slide+xml',b'presentationml.slideLayout+xml')
def wrong_slide_rel(part,data):
    if part!='ppt/_rels/presentation.xml.rels': return data
    return data.replace(b'/relationships/slide"',b'/relationships/theme"')
mutate('reject-outer-mime',wrong_slide_type)
mutate('reject-outer-rel',wrong_slide_rel)
with ZipFile(out / 'zh-teaching.pptx') as source, ZipFile(out / 'reject-outer-unknown.pptx','w',ZIP_DEFLATED) as dest:
    for part in source.namelist():
        dest.writestr(part,source.read(part))
    dest.writestr('ppt/unknown.xml',b'<test/>')

# Media screening cases; these never enter the renderer.
from struct import pack
from zlib import crc32
def bad_png_signature(part,data):
    return b'not a PNG' if part.startswith('ppt/media/') and part.endswith('.png') else data
def bad_png_dimensions(part,data):
    if not(part.startswith('ppt/media/') and part.endswith('.png')): return data
    header=data[12:16]+pack('>II',5000,5000)+data[24:29]
    return data[:12]+header+pack('>I',crc32(header)&0xffffffff)+data[33:]
def bad_png_trailing(part,data):
    return data+b'trailing' if part.startswith('ppt/media/') and part.endswith('.png') else data
mutate('reject-media-signature',bad_png_signature)
mutate('reject-media-dimensions',bad_png_dimensions)
mutate('reject-media-trailing',bad_png_trailing)

# Deterministic near-limit raster deck, never rendered. Five distinct RGB PNGs
# at ~1.92 MB each stay below the 2 MiB media capture limit.
from random import Random
rng=Random(20261208)
stress=Presentation(out/'zh-teaching.pptx')
for i in range(5):
    slide=stress.slides.add_slide(stress.slide_layouts[6])
    image=Image.frombytes('RGB',(800,800),rng.randbytes(800*800*3))
    buf=BytesIO()
    image.save(buf,format='PNG')
    assert buf.tell()<2*1024*1024
    buf.seek(0)
    slide.shapes.add_picture(buf,Inches(1),Inches(1),width=Inches(5))
stress.save(out/'stress-raster.pptx')
size=(out/'stress-raster.pptx').stat().st_size
assert 9*1024*1024<size<10*1024*1024, size
print('STRESS_RASTER_BYTES',size)

# Valid outer ZIP and PNG chunk CRC, but invalid decompressed PNG scanline content.
from zlib import compress
def png_data_mutation(part,data,mode):
    if not(part.startswith('ppt/media/') and part.endswith('.png')): return data
    def chunk(tag,payload):
        body=tag+payload
        return pack('>I',len(payload))+body+pack('>I',crc32(body)&0xffffffff)
    width,height=240,120
    row=b'\x00'+bytes(width*3)
    if mode=='filter': payload=(b'\x05'+bytes(width*3))+row*(height-1)
    elif mode=='short': payload=row*(height-1)
    elif mode=='long': payload=row*(height+1)
    else: return data[:8]+chunk(b'IHDR',data[16:28]+b'\x01')+data[33:]
    return data[:33]+chunk(b'IDAT',compress(payload))+chunk(b'IEND',b'')
for mode in ['filter','short','long','interlace']:
    mutate('reject-png-'+mode,lambda part,data,mode=mode:png_data_mutation(part,data,mode))

# JPEG marker regressions (thumbnail is already JPEG in the template).
def jpeg_trailing(part,data):
    return data+b'junk'+b'\xff\xd9' if part=='docProps/thumbnail.jpeg' else data
def jpeg_bad_marker(part,data):
    return data[:2]+b'\xff\xe3\x00\x04xx'+data[2:] if part=='docProps/thumbnail.jpeg' else data
mutate('reject-jpeg-trailing',jpeg_trailing)
mutate('reject-jpeg-marker',jpeg_bad_marker)

# A separate narrow render-candidate fixture: text, shapes and PNG only.
# Remove default printer/thumbnail package parts and their relationships from the generated
# synthetic presentation; do not alter the existing storage/playback fixtures.
from lxml import etree as candidate_xml
for candidate_name, candidate_width in [('candidate-wide', 13.333333), ('candidate-classic', 10), ('candidate-long-wide', 13.333333), ('candidate-long-classic', 10)]:
    deck = Presentation()
    deck.slide_width, deck.slide_height = Inches(candidate_width), Inches(7.5)
    # Distinct, non-theme colors let the screenshot check distinguish each slide
    # from the reader chrome and detect stale/blank pages, not just DOM geometry.
    candidate_text = [(93,31,144), (32,92,139), (105,44,86)]
    for i in range(3):
        slide = deck.slides.add_slide(deck.slide_layouts[6])
        slide.background.fill.solid()
        slide.background.fill.fore_color.rgb = RGBColor(250,250,246)
        box = slide.shapes.add_textbox(Inches(.8), Inches(.65), Inches(candidate_width-1.6), Inches(1.1))
        run = box.text_frame.paragraphs[0].add_run()
        run.text = ['閱讀理解：尋找線索','觀察圖片：描述細節','整理重點：課堂練習'][i]
        run.font.name = 'Microsoft JhengHei'
        run.font.size = Pt(36)
        run.font.bold = True
        run.font.color.rgb = RGBColor(*candidate_text[i])
    shape = deck.slides[0].shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(.9), Inches(3), Inches(3), Inches(1.2))
    shape.fill.solid()
    shape.fill.fore_color.rgb = RGBColor(218,106,38)
    shape.line.fill.background()
    image = Image.new('RGB', (80, 40), '#167f83')
    buf = BytesIO()
    image.save(buf, format='PNG')
    buf.seek(0)
    deck.slides[1].shapes.add_picture(buf, Inches(1), Inches(3), width=Inches(4))
    # A static native OOXML table, not a chart or embedded workbook.
    table = deck.slides[2].shapes.add_table(2, 2, Inches(1), Inches(2.6), Inches(6), Inches(2.6)).table
    for row in range(2):
        for col in range(2):
            cell = table.cell(row,col)
            cell.fill.solid()
            cell.fill.fore_color.rgb = RGBColor(*( (222,187,103) if row == 0 else (171,209,176) ))
            run = cell.text_frame.paragraphs[0].add_run()
            run.text = [['意象','感官'],['山林','視覺']][row][col]
            run.font.name = 'Microsoft JhengHei'
            run.font.size = Pt(28)
            run.font.bold = True
            run.font.color.rgb = RGBColor(24,86,42)
    if candidate_name.startswith('candidate-long-'):
        # Retain the original three visual regression pages, then add nine pages
        # with multiline Chinese text and three different embedded PNGs.
        for i in range(4,13):
            slide = deck.slides.add_slide(deck.slide_layouts[6])
            slide.background.fill.solid()
            slide.background.fill.fore_color.rgb = RGBColor(250,250,246)
            box = slide.shapes.add_textbox(Inches(.8), Inches(.65), Inches(candidate_width-1.6), Inches(1.1))
            run = box.text_frame.paragraphs[0].add_run()
            run.text = f'第 {i} 頁：閱讀與討論'
            run.font.name = 'Microsoft JhengHei'
            run.font.size = Pt(36)
            run.font.color.rgb = RGBColor(93,31,144)
            body = slide.shapes.add_textbox(Inches(.8), Inches(1.9), Inches(candidate_width-1.6), Inches(2.2))
            for j,text in enumerate(['觀察文本中的線索並記錄關鍵詞。','比較段落之間的異同，說明理由。','以完整句子回答問題，分享觀察。']):
                para = body.text_frame.paragraphs[0] if j==0 else body.text_frame.add_paragraph()
                run = para.add_run()
                run.text = text
                run.font.name = 'Microsoft JhengHei'
                run.font.size = Pt(24)
                run.font.color.rgb = RGBColor(32,92,139)
            if i in (4,8,12):
                image = Image.new('RGB',(160,80),(20*i,127,83))
                buf = BytesIO()
                image.save(buf,format='PNG')
                buf.seek(0)
                slide.shapes.add_picture(buf, Inches(1), Inches(4.5), width=Inches(4))
        assert len(deck.slides)==12
    raw = BytesIO()
    deck.save(raw)
    with ZipFile(raw) as source, ZipFile(out / (candidate_name+'.pptx'), 'w', ZIP_DEFLATED) as dest:
        for part in source.namelist():
            if part.startswith('ppt/printerSettings/') or part.startswith('docProps/thumbnail.'):
                continue
            data = source.read(part)
            if part in ('_rels/.rels', 'ppt/_rels/presentation.xml.rels'):
                root = candidate_xml.fromstring(data)
                for el in list(root):
                    if el.get('Type','').endswith(('/printerSettings','/thumbnail')):
                        root.remove(el)
                data = candidate_xml.tostring(root, encoding='UTF-8', xml_declaration=True, standalone=True)
                assert root.prefix is None and root.nsmap.get(None) == root.tag.split('}')[0][1:]
            elif part == '[Content_Types].xml':
                root = candidate_xml.fromstring(data)
                for el in list(root):
                    name = el.get('PartName','')
                    if name.startswith('/ppt/printerSettings/') or name.startswith('/docProps/thumbnail.'):
                        root.remove(el)
                data = candidate_xml.tostring(root, encoding='UTF-8', xml_declaration=True, standalone=True)
                assert root.prefix is None and root.nsmap.get(None) == root.tag.split('}')[0][1:]
            dest.writestr(part, data)
