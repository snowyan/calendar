# scripts/make_months.py: the twelve pictures behind a calendar without a photo, one a month: a woman out for a walk with a
# hot drink, dressed for the season, everything behind her out of focus. Made on this Mac by an open model
# (Z-Image-Turbo, Apache 2.0) from the words below, so they are the project's own.
#
#   uv run --with mflux --with pillow scripts/make_months.py <a new folder for the large pictures> [06 11 ...]
#
# Without months all twelve are made. Each is also written, smaller, to page/months/<month>.webp.
import os
import subprocess
import sys

# MODEL=<folder>: the model already on this disk
MODEL = os.environ.get("MODEL", "filipstrand/Z-Image-Turbo-mflux-4bit")
WIDTH, HEIGHT = 1536, 1024
STEPS = 9
PAGE_WIDTH = 1500

STYLE = (
	"Stylized 3D animated film still, wide shot, soft painterly textures, warm rim light, gentle film grain. "
	"One elegant caricature of an adult woman in her thirties with a long slender neck, slim long limbs, a small head and "
	"wind-blown hair with fine flying strands, seen exactly from the side in profile, walking to the right with a calm smile, "
	"one large step, holding a paper cup of steaming coffee in front of her. Her whole figure from head to shoes is visible, "
	"small in the picture, standing entirely in the left quarter of the wide frame. The right three quarters of the frame are empty of people: "
	"only the background, extremely out of focus, very shallow depth of field, large soft round bokeh. "
)
MONTHS = {
	"01": (11, "She wears a long cream wool coat, a big powder blue knitted scarf flying behind her, a white beanie, pale grey "
		"wide trousers and snow boots, with a quilted tote bag. Background: a snowy park in soft pale blue and rose morning light, light snow falling."),
	"02": (12, "She wears a dusty rose teddy coat, a burgundy beret, a cream turtleneck, a plaid midi skirt, thick tights and ankle "
		"boots, with a small red heart-shaped bag. Background: a frosty avenue in pink late winter light, bare trees."),
	"03": (13, "She wears a beige trench coat open in the wind, a lilac scarf, a striped sweater, straight blue jeans and white "
		"sneakers, with a woven basket of yellow tulips. Background: a park in early spring, fresh pale green buds, soft lemon light."),
	"04": (14, "She wears a pale pink cardigan, a white blouse, a long pleated sage green skirt and ballet flats, with a canvas tote bag "
		"with a cherry embroidered on it. Background: rows of cherry trees in full pink blossom, petals in the air."),
	"05": (15, "She wears a light denim jacket, a long floral dress in cream and lavender and white sneakers, with a straw bag full of "
		"lilac flowers. Background: a garden of lilac and fresh green trees in clear warm light."),
	"06": (16, "She wears a flowing white linen midi dress, a wide straw hat with a blue ribbon, tan sandals, with a wicker basket of "
		"daisies. Background: a green summer meadow with birch trees in long golden evening light."),
	"07": (17, "She wears a navy striped short sleeve top, wide coral linen trousers, espadrilles and round sunglasses, with a large "
		"beach bag with a towel. Background: a seaside promenade, turquoise sea and pale sand in bright sunlight."),
	"08": (18, "She wears a sunflower yellow wrap midi skirt, a white short sleeve shirt, a green headscarf and leather sandals, with a "
		"crochet flower bag. Background: a field of sunflowers in hot golden light."),
	"09": (19, "She wears an olive green blazer, a cream knitted sweater, wide camel trousers and loafers, with a brown leather "
		"satchel and books. Background: a city park where the leaves begin to turn, amber and green, low sun."),
	"10": (20, "She wears a chunky rust orange sweater, a mustard scarf in the wind, a dark plum corduroy skirt, tights and brown lace-up "
		"boots, with a suede bucket bag. Background: maple trees in blazing red and orange, falling leaves."),
	"11": (21, "She wears a long chocolate brown wool coat, a brick red scarf, a grey knitted dress and tall boots, with a transparent "
		"umbrella folded under her arm. Background: a wet street at dusk, blue mist, round glowing lights of cafes."),
	"12": (22, "She wears an elegant deep red coat, a white fluffy scarf, dark green velvet trousers, warm boots and cream mittens, with "
		"a bag of wrapped presents and a small fir branch. Background: a Christmas market at blue hour, warm golden lights, snow."),
}


def make(month, folder):
	from PIL import Image

	seed, words = MONTHS[month]
	large = os.path.join(folder, f"{month}.png")
	if not os.path.exists(large):
		subprocess.run([
			"mflux-generate-z-image-turbo", "--model", MODEL, "--prompt", STYLE + words, "--width", str(WIDTH), "--height", str(HEIGHT),
			"--steps", str(STEPS), "--seed", str(seed), "--output", large,
		], check=True)
	picture = Image.open(large).convert("RGB")
	picture = picture.resize((PAGE_WIDTH, round(PAGE_WIDTH * picture.height / picture.width)), Image.LANCZOS)
	picture.save(os.path.join("page", "months", f"{month}.webp"), quality=80, method=6)
	print(f"{month}: {os.path.getsize(os.path.join('page', 'months', f'{month}.webp')) // 1000} KB")


folder = sys.argv[1]
os.makedirs(folder, exist_ok=True)
os.makedirs(os.path.join("page", "months"), exist_ok=True)
for month in sys.argv[2:] or MONTHS:
	make(month, folder)
