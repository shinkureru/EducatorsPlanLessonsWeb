"""Generate standards-based synthetic PPTX using the pinned python-pptx library.
Install is isolated in the workflow; no real lesson material."""
from pathlib import Path
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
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
    deck.save(out / (name+'.pptx'))
