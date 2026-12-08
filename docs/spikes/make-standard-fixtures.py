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
