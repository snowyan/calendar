# scripts/make_icon_drawing.py: icon/icon.svg and icon/lady.jpg: the walking woman of the cover from her hair to her cup, the year large under
# her. The year's figures are outlines, so no font is needed to draw the icon. Source Serif 4 (SIL Open Font License), a .woff2 file:
#   uv run --with pillow --with fonttools --with brotli python scripts/make_icon_drawing.py 2027 <source-serif-4-latin-700-normal.woff2>
import sys
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from PIL import Image

# where she stands on calendars/pictures/cover.webp: left, top, right, bottom
PART = (880, 40, 1400, 560)
# the icon's own square on its 1024 points
EDGE, SIDE, CORNER = 100, 824, 186
YEAR_WIDTH = 670
YEAR_FOOT = 850

year, font_file = sys.argv[1:]
Image.open("calendars/pictures/cover.webp").convert("RGB").crop(PART).resize((SIDE, SIDE), Image.LANCZOS).save("icon/lady.jpg", quality=92)

font = TTFont(font_file)
glyphs, names = font.getGlyphSet(), font.getBestCmap()


def draw(pen):
	at = 0
	for figure in year:
		name = names[ord(figure)]
		glyphs[name].draw(TransformPen(pen, (1, 0, 0, 1, at, 0)))
		at += glyphs[name].width


bounds = BoundsPen(glyphs)
draw(bounds)
left, bottom, right, top = bounds.bounds
scale = YEAR_WIDTH / (right - left)
outline = SVGPathPen(glyphs, ntos=lambda number: str(round(number, 1)))
draw(TransformPen(outline, (scale, 0, 0, -scale, 512 - scale * (left + right) / 2, YEAR_FOOT + scale * bottom)))
open("icon/icon.svg", "w").write(f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
	<defs>
		<clipPath id="shape"><rect x="{EDGE}" y="{EDGE}" width="{SIDE}" height="{SIDE}" rx="{CORNER}"/></clipPath>
		<linearGradient id="shade" x2="0" y2="1">
			<stop offset="0.42" stop-color="#4a1f2e" stop-opacity="0"/><stop offset="0.75" stop-color="#4a1f2e" stop-opacity="0.72"/>
			<stop offset="1" stop-color="#4a1f2e" stop-opacity="0.88"/>
		</linearGradient>
	</defs>
	<g clip-path="url(#shape)">
		<image href="lady.jpg" x="{EDGE}" y="{EDGE}" width="{SIDE}" height="{SIDE}"/>
		<rect x="{EDGE}" y="{EDGE}" width="{SIDE}" height="{SIDE}" fill="url(#shade)"/>
		<path fill="#fff" d="{outline.getCommands()}"/>
	</g>
</svg>
""")
print("✓ icon/icon.svg, icon/lady.jpg")
