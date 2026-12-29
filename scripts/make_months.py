# scripts/make_months.py: the twelve pictures behind a calendar without a photo, one a month: a woman out for a walk with a
# hot drink, dressed for the season, everything behind her out of focus. Made on this Mac by an open model
# (Z-Image-Turbo, Apache 2.0) from the words below, so they are the project's own.
#
#   uv run --with mflux --with pillow scripts/make_months.py <a new folder for the large pictures> [06 11 cover ...]
#
# Without months all twelve and the cover are made. The part of each that the page shows (FRAMES) is written to calendars/pictures/<month>.webp;
# a large picture that is there already is only cut again.
import os
import subprocess
import sys

# MODEL=<folder>: the model already on this disk
MODEL = os.environ.get("MODEL", "filipstrand/Z-Image-Turbo-mflux-4bit")
WIDTH, HEIGHT = 1920, 1024
STEPS = 9
# the part the page shows, as high as the picture and this wide
SHOWN_WIDTH = 1420
NAMES = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"]
# month: (she walks to the left and is mirrored, how far from the left the shown part begins), read off the large pictures
FRAMES = {
	"01": (True, 460),
	"02": (True, 480),
	"03": (True, 485),
	"04": (True, 500),
	"05": (True, 450),
	"06": (True, 500),
	"07": (True, 500),
	"08": (True, 460),
	"09": (True, 500),
	"10": (True, 400),
	"11": (False, 400),
	"12": (False, 440),
	"cover": (False, 0),
}

STYLE = (
	"Fashion editorial still from a stylized animated film, painterly digital sculpture with visible brush texture, film grain, muted warm "
	"palette, strong low sun from behind that lights the edges of her hair. A chic grown woman, a sophisticated caricature: "
	"very long slender neck, small head, long thin limbs, sharp elegant profile with a small pointed nose, defined cheekbones, soft "
	"freckles, eyes closed in enjoyment, faint smile, gold hoop earring, {hair}, messy and blown back by the wind in many fine strands. "
	"Exact side view, she strides to the right, one arm bent holding a brown and white paper coffee cup with a wisp of steam. "
	"Full body from hair to shoes in view, low camera. {outfit} "
	"Behind her everything is melted into creamy blur, 135mm lens at f/1.2, big round bokeh, no sharp leaves or grass, the ground "
	"a plain blurred path: {place} No other people."
)
MONTHS = {
	"01": (11, "ash blond bob",
		"She wears a long cream wool coat, a big powder blue knitted scarf flying behind her, a white beanie, pale grey wide trousers and snow boots, with a quilted tote bag.",
		"a snowy park in soft pale blue and rose morning light, light snow falling."),
	"02": (12, "dark chestnut bob",
		"She wears a dusty rose teddy coat, a burgundy beret, a cream turtleneck, a plaid midi skirt, thick tights and ankle boots, with a small red heart-shaped bag.",
		"a frosty avenue in pink late winter light, bare trees."),
	"03": (13, "honey blond bob",
		"She wears a beige trench coat open in the wind, a lilac scarf, a striped sweater, straight blue jeans and white sneakers, with a woven basket of yellow tulips.",
		"a park in early spring, fresh pale green buds, soft lemon light."),
	"04": (14, "strawberry blond bob",
		"She wears a pale pink cardigan, a white blouse, a long pleated sage green skirt and ballet flats, with a canvas tote bag with a cherry embroidered on it.",
		"rows of cherry trees in full pink blossom, petals in the air."),
	"05": (15, "black wavy bob",
		"She wears a light denim jacket, a long floral dress in cream and lavender and white sneakers, with a straw bag full of lilac flowers.",
		"a garden of lilac and fresh green trees in clear warm light."),
	"06": (16, "golden blond bob",
		"She wears a flowing white linen midi dress, a wide straw hat with a blue ribbon, tan sandals, with a wicker basket of daisies.",
		"a green summer meadow with birch trees in long golden evening light."),
	"07": (17, "sun-bleached blond short hair",
		"She wears a navy striped short sleeve top, wide coral linen trousers, espadrilles and round sunglasses, with a large beach bag with a towel.",
		"a seaside promenade, turquoise sea and pale sand in bright sunlight."),
	"08": (18, "copper red curly bob",
		"She wears a sunflower yellow wrap midi skirt, a white short sleeve shirt, a green headscarf and leather sandals, with a crochet flower bag.",
		"a field of sunflowers in hot golden light."),
	"09": (19, "light brown bob",
		"She wears an olive green blazer, a cream knitted sweater, wide camel trousers and loafers, with a brown leather satchel and books.",
		"a city park where the leaves begin to turn, amber and green, low sun."),
	"10": (20, "golden blond bob",
		"She wears a chunky rust orange sweater, a mustard scarf in the wind, a dark plum corduroy skirt, tights and brown lace-up boots, with a suede bucket bag.",
		"maple trees in blazing red and orange, falling leaves."),
	"11": (21, "dark brown bob",
		"She wears a long chocolate brown wool coat, a brick red scarf, a grey knitted dress and tall boots, with a transparent umbrella folded under her arm.",
		"a wet street at dusk, blue mist, round glowing lights of cafes."),
	"12": (22, "platinum blond bob",
		"She wears an elegant deep red coat, a white fluffy scarf, dark green velvet trousers, warm boots and cream mittens, with a bag of wrapped presents and a small fir branch.",
		"a Christmas market at blue hour, warm golden lights, snow."),
	"cover": (27, "long honey blond hair",
		"She wears a flowing cream coat over a soft rose dress, a light scarf and ankle boots, and carries a bouquet of flowers in her other arm.",
		"one long avenue of trees that goes through the whole year from left to right: bare trees in snow, then pink cherry blossom, then full green summer trees, then golden and red autumn trees; petals, leaves and snowflakes in the air."),
}


def make(month, folder):
	from PIL import Image, ImageOps

	seed, hair, outfit, place = MONTHS[month]
	large = os.path.join(folder, f"{month}.png")
	if not os.path.exists(large):
		subprocess.run([
			"mflux-generate-z-image-turbo", "--model", MODEL, "--prompt", STYLE.format(hair=hair, outfit=outfit, place=place), "--width", str(WIDTH), "--height", str(HEIGHT),
			"--steps", str(STEPS), "--seed", str(seed), "--output", large,
		], check=True)
	picture = Image.open(large).convert("RGB")
	is_mirrored, left = FRAMES.get(month, (False, 0))
	picture = ImageOps.mirror(picture) if is_mirrored else picture
	if month != "cover":
		left = min(left, WIDTH - SHOWN_WIDTH)
		picture = picture.crop((left, 0, left + SHOWN_WIDTH, HEIGHT))
	else:
		# the whole of it, behind the whole window
		pass
	small = os.path.join("calendars", "pictures", f"{month if month == 'cover' else NAMES[int(month) - 1]}.webp")
	picture.save(small, quality=80, method=6)
	print(f"{month}: {os.path.getsize(small) // 1000} KB")


folder = sys.argv[1]
os.makedirs(folder, exist_ok=True)
os.makedirs(os.path.join("calendars", "pictures"), exist_ok=True)
for month in sys.argv[2:] or MONTHS:
	make(month, folder)
