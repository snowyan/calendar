# the words of each clip: who she is, what she does, where; and what no clip shall show
import re, sys
from pathlib import Path
CALENDAR = Path(__file__).resolve().parents[2]
sys.argv = [sys.argv[0], *sys.argv[1:]]
source = open(f"{CALENDAR}/scripts/make_months.py").read()
space = {}
exec(source[source.index("MONTHS = {"):source.index("\n}\n", source.index("MONTHS = {")) + 3], space)
MOVE = (
	"Stylized animated film, painterly 3D animation, fixed camera, locked-off tripod shot, the background does not move. The path is empty at first. "
	"Then a chic slender woman walks in from the left edge of the picture, seen exactly from the side, facing right, and strides at a calm, even pace to the right with natural "
	"long steps, one foot firmly on the ground at each step, until she is wholly in the picture. {hair}, blown back by the wind. {outfit} "
	"One arm is bent and holds a paper coffee cup with a wisp of steam. Her eyes are closed, a faint smile. The place: {place} Smooth, fluid walk cycle."
)
COVER = MOVE.replace("from the left edge", "from the right edge").replace("facing right", "facing left").replace("pace to the right", "pace to the left")
WORDS = {}
for month, (_, hair, outfit, place) in space["MONTHS"].items():
	WORDS[month] = (COVER if month == "cover" else MOVE).format(hair=hair[0].upper() + hair[1:], outfit=outfit, place=place)
WORDS["never"] = (
	"static, still picture, sliding feet, floating, moonwalk, walking backwards, extra legs, three legs, extra arms, fused legs, deformed hands, morphing face, a second person, "
	"camera movement, zoom, pan, flicker, cut, fade, dissolve, text, watermark, blurry, low quality, JPEG artifacts"
)
