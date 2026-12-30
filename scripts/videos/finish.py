# finish.py <clip> <out.mp4>: her alone out of the drawn frames, in the still's own colours, over the still's own empty place, which stands
# still. Her last step ends in the still itself: the still, bent into her pose while she still walks, takes the drawn frames' place, and both
# come to rest together, so she never stands in one pose and then turns into another
import subprocess, sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
CALENDAR = Path(__file__).resolve().parents[2]
clip, out = sys.argv[1], sys.argv[2]
number = clip.split("/")[-1][:-1]
NAMES = {"01": "january", "02": "february", "03": "march", "04": "april", "05": "may", "06": "june", "07": "july", "08": "august", "09": "september", "10": "october", "11": "november", "12": "december", "cover": "cover"}
name = NAMES[number]
whole = Image.open(f"{CALENDAR}/calendars/pictures/{name}.webp").convert("RGB")
corner = (724, 0) if number == "cover" else (0, 0)
crop = Image.open(f"crops/{number}-still.png").convert("RGB")
size = crop.size
frames = sorted(Path(clip).glob("[0-9]*.png"))
# the first frames after the empty one are still hazy
frames = frames[:1] + frames[3:]
masks = Path(clip) / "masks"
masks.mkdir(exist_ok=True)
for frame in frames:
	if not (masks / f"{frame.stem}-1.png").exists():
		subprocess.run(["./mask", str(frame), str(masks / frame.stem)], capture_output=True)
def picture(path): return np.asarray(Image.open(path).convert("RGB").resize(size, Image.LANCZOS), np.float32) / 255
def mask_of(stem):
	shapes = [np.asarray(Image.open(each).convert("L").resize(size, Image.LANCZOS), np.float32) / 255 for each in sorted(masks.glob(f"{stem}-*.png"))]
	return np.max(shapes, axis=0) if shapes else np.zeros(size[::-1], np.float32)
def terms(rgb):
	r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
	return np.stack([np.ones_like(r), r, g, b, r * r, g * g, b * b, r * g, g * b, r * b], -1)
still = np.asarray(crop, np.float32) / 255
empty = picture(f"crops/{number}-empty.png")
# the filled place is a little woven: smooth where she was
her = np.asarray(Image.open(f"masks/{name}-1.png").convert("L").resize(whole.size).crop((*corner, corner[0] + size[0], corner[1] + size[1])), np.float32) / 255
soft = ndimage.gaussian_filter(empty, (5, 5, 0))
where = ndimage.gaussian_filter((ndimage.maximum_filter(her, 41) > 0.1).astype(np.float32), 8)[..., None]
empty = soft * where + empty * (1 - where)
last = picture(frames[-1])
last_mask = mask_of(frames[-1].stem)
inside = (ndimage.minimum_filter(last_mask, 7) > 0.95) & (ndimage.minimum_filter(her, 7) > 0.95)
def fitted(source, target, ridge=1e-2):
	x = terms(source); eye = np.eye(10) * ridge * len(x) / 100
	return np.linalg.solve(x.T @ x + eye, x.T @ target)
colour = fitted(ndimage.gaussian_filter(last, (3, 3, 0))[inside], ndimage.gaussian_filter(still, (3, 3, 0))[inside])
print(name, "colour differs before", np.abs(last - still)[inside].mean().round(3), "after", np.abs(terms(last[inside]) @ colour - still[inside]).mean().round(3))
brightest = np.quantile(last[inside], 0.97, axis=0).astype(np.float32)
# the still comes in over so many frames before she stands, and she comes to rest in it so many frames after
COMES, RESTS = 11, 7
encoder = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{whole.width}x{whole.height}", "-r", "24", "-i", "-", "-an", "-c:v", "libx264", "-preset", "veryslow", "-crf", "23", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-vf", "scale=out_color_matrix=bt709", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
Path(f"{clip}/done").mkdir(exist_ok=True)
base = np.asarray(whole, np.uint8).copy()
floor = np.zeros(size[::-1], np.float32); floor[int(size[1] * 0.88):] = 1; floor = ndimage.gaussian_filter(floor, 8)
# the place as the model drew it: each point as it is in the frames where she is not
picked = frames[2:-10:2]
drawn_all = np.stack([(picture(each) * 255).astype(np.uint8) for each in picked])
there = np.stack([ndimage.maximum_filter(mask_of(each.stem), 61) > 0.1 for each in picked])
# before the mask knows her she is a foot or a cup at the edge she comes from
none = there.reshape(len(picked), -1).sum(1) == 0
side = slice(-int(size[0] * 0.3), None) if number == "cover" else slice(0, int(size[0] * 0.3))
there[none, :, side] = True
place = np.zeros((*size[::-1], 3), np.float32)
for row in range(0, size[1], 64):
	rows = drawn_all[:, row:row + 64].astype(np.float32)
	rows[there[:, row:row + 64]] = np.nan
	with np.errstate(all="ignore"):
		place[row:row + 64] = np.nanmedian(rows, axis=0) / 255
missing = np.isnan(place[..., 0])
if missing.any():
	near = ndimage.distance_transform_edt(missing, return_distances=False, return_indices=True)
	place = place[tuple(near)]
del drawn_all
sure = ndimage.gaussian_filter((~missing).astype(np.float32), 3)
known = [mask_of(each.stem).max() > 0.5 for each in frames]
first_seen = next(index for index in range(1, len(frames)) if all(known[index:index + 6]))
print("she is known from frame", first_seen, "points never seen without her", round(float(missing.mean()), 3))
# her by how far the frame is from the place alone
# the path in another shade, by a shadow or the haze, is still the path
path = (np.arange(size[1]) > size[1] * 0.84)[:, None]
# on the path, and where she always is, the place is the empty picture in the colours the model draws it in
known = ndimage.minimum_filter(~missing, 25) & (np.arange(size[1]) > size[1] * 0.6)[:, None]
theirs = np.clip(terms(ndimage.gaussian_filter(empty, (2, 2, 0))) @ fitted(ndimage.gaussian_filter(empty, (2, 2, 0))[known], place[known]), 0, 1)
place = np.where((path | missing)[..., None], theirs, place).astype(np.float32)
sure[:] = 1
# her shoes end above the picture's edge
above = (np.arange(size[1]) < size[1] * 0.965)[:, None]
# leaves that hang into the picture lie wholly over her head
def without_leaves(alpha):
	pieces, count = ndimage.label(alpha > 0.1)
	low = np.zeros(count + 1, bool)
	low[np.unique(pieces[int(size[1] * 0.2):])] = True
	low[0] = True
	return alpha * low[pieces]
def differing(drawn):
	far = np.abs(ndimage.gaussian_filter(drawn, (1.5, 1.5, 0)) - ndimage.gaussian_filter(place, (1.5, 1.5, 0))).max(-1)
	seen, bare = (ndimage.gaussian_filter(each, (1.5, 1.5, 0)) for each in (drawn, place))
	shade = (seen * bare).sum(-1) / (bare * bare).sum(-1).clip(1e-3)
	isPath = path & (shade > 0.5) & (shade < 1.22) & (np.abs(seen - shade[..., None] * bare).max(-1) < 0.075)
	shape = ndimage.binary_fill_holes(ndimage.binary_opening((far > 0.16) & ~isPath & above, iterations=2))
	pieces, count = ndimage.label(shape)
	sizes = ndimage.sum(shape, pieces, range(count + 1))
	# she hangs together with the edge she comes from; a leaf in the wind does not
	touching = np.zeros(count + 1, bool)
	touching[np.unique(pieces[:, -6:] if number == "cover" else pieces[:, :6])] = True
	return ((sizes > 0.0012 * shape.size) & touching)[pieces].astype(np.float32)
def moved(values, away, usual):
	out = np.full_like(values, usual)
	if away < 0:
		out[:, :away] = values[:, -away:]
	else:
		out[:, away:] = values[:, :-away]
	return out
edge = np.ones(size[0], np.float32)
if number == "cover":
	edge[:24] = np.linspace(0, 1, 24)
else:
	edge[-24:] = np.linspace(1, 0, 24)
walk = []
def keep(painted, alpha, dark):
	made = empty * dark[..., None] * (1 - alpha[..., None]) + painted * alpha[..., None]
	walk.append((made * 255 + 0.5).astype(np.uint8))
def smooth(share):
	share = np.clip(share, 0, 1)
	return share * share * (3 - 2 * share)
finder = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
finder.setFinestScale(0)
down, across = np.mgrid[0:size[1], 0:size[0]].astype(np.float32)
def way(one, other, near):
	"""how far each point of one picture lies from its place in the other; near: the same for the frame after, to begin from"""
	grey = [cv2.GaussianBlur(cv2.cvtColor(each, cv2.COLOR_RGB2GRAY), (0, 0), 1.5) for each in (one, other)]
	return cv2.GaussianBlur(finder.calc(*grey, near), (0, 0), 4)
def bent(image, far):
	return cv2.remap(image, across + far[..., 0], down + far[..., 1], cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
# the drawn frame and the still, each bent towards the other: near 0 the frame's pose, 1 the still's; share: how much of it is the still
def between(drawn, ways, near, share):
	made = bent(drawn, ways[1] * near) * (1 - share) + bent(np.asarray(crop), ways[0] * (1 - near)) * share
	return made.clip(0, 255).astype(np.uint8)
written = 0
def write(piece):
	global written
	picture_whole = base.copy()
	x, y = corner
	under = picture_whole[y:y + size[1], x:x + size[0]].astype(np.float32)
	picture_whole[y:y + size[1], x:x + size[0]] = (piece * edge[None, :, None] + under * (1 - edge[None, :, None]) + 0.5).astype(np.uint8)
	Image.fromarray(picture_whole).save(f"{clip}/done/{written:03}.jpg", quality=92)
	encoder.stdin.write(picture_whole.tobytes())
	written += 1
for index, frame in enumerate(frames):
	drawn = picture(frame)
	alpha = mask_of(frame.stem) if index > 0 else np.zeros(size[::-1], np.float32)
	if 0 < index < first_seen + 12:
		alpha = without_leaves(np.maximum(alpha, differing(drawn)))
	alpha = np.clip((ndimage.gaussian_filter(alpha, 0.7) - 0.15) / 0.75, 0, 1)
	# no light on her brighter than the brightest in the last frame: beyond it the colours were never fitted
	painted = np.clip(terms(np.minimum(drawn, brightest)) @ colour, 0, 1)
	# her shadow: where the ground is darker than it is without her
	dark = np.ones(size[::-1], np.float32)
	if index > 0:
		share = ndimage.gaussian_filter(drawn.mean(-1), 4) / (ndimage.gaussian_filter(place.mean(-1), 4) + 0.02)
		dark = 1 - (1 - np.clip(share, 0.55, 1)) * sure
	dark = 1 - (1 - dark) * floor
	if index == 1:
		# from beyond the edge: the first frame that shows her, moved out by a walk's pace for each frame before it
		pace = 0.0225 * 709
		columns = np.where(alpha.max(0) > 0.3)[0]
		inside = 0 if len(columns) == 0 else size[0] - columns.min() if number == "cover" else columns.max() + 1
		for before in range(int(inside / pace), 0, -1):
			away = round(before * pace) * (1 if number == "cover" else -1)
			keep(*(moved(each, away, usual) for each, usual in [(painted, 0), (alpha, 0), (dark, 1)]))
	keep(painted, alpha, dark)
# she stands from the frame on that changes little; the drawn frames after it are left out
changes = ndimage.gaussian_filter1d([np.abs(one.astype(np.int16) - other).mean() for one, other in zip(walk, walk[1:])], 1.5)
stands = int(changes.argmax()) + int(np.argmax(np.append(changes[int(changes.argmax()):] < 0.25 * changes.max(), True)))
end = min(len(walk) - 1, stands + RESTS)
print("she stands from frame", stands, "of", len(walk), "and the film ends at", end)
begin = stands - COMES
# from the last frame, whose pose is nearly the still's, back into her step
ways, found = {}, (None, None)
for index in range(end, begin, -1):
	found = way(walk[index], np.asarray(crop), found[0]), way(np.asarray(crop), walk[index], found[1])
	ways[index] = found
for index, made in enumerate(walk[:end + 1]):
	write(between(made, ways[index], float(smooth((index - begin) / (end - begin))), float(smooth((index - begin) / COMES))) if index in ways else made)
encoder.stdin.close(); encoder.wait()
print(out, round(Path(out).stat().st_size / 1e6, 2), "MB")
