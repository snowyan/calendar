# plates.py <pictures> <masks> <out>: each picture without the woman (big-lama, Apache 2.0), her shadow and the steam gone too
import sys, glob, os, subprocess, cv2, numpy as np, torch
pictures, masks, out = sys.argv[1:4]
if len(sys.argv) == 4:
	for path in sorted(glob.glob(f'{pictures}/*.webp')):
		if not os.path.exists(f'{out}/{os.path.basename(path)[:-5]}.png'):
			subprocess.run([sys.executable, *sys.argv, path], check=True)
	sys.exit()
torch.jit.set_fusion_strategy([])
model = torch.jit.load("weights/lama/big-lama.pt", map_location="cpu").eval()
for path in sys.argv[4:]:
	name = os.path.basename(path)[:-5]
	image = cv2.cvtColor(cv2.imread(path), cv2.COLOR_BGR2RGB)
	mask = cv2.imread(f"{masks}/{name}-1.png", 0)
	height, width = mask.shape
	hole = cv2.dilate((mask > 20).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41)))
	ys, xs = np.where(mask > 20)
	left, right, foot = xs.min(), xs.max(), ys.max()
	# her shadow lies along the ground under her feet
	hole[max(0, foot - 45):min(height, foot + 60), max(0, left - 60):min(width, right + 60)] = 1
	# the cup is the outermost thing on the side she walks to between her head and her hips; its steam rises over it
	faces_left = name == "cover"
	top = ys.min()
	tall = foot - top
	rows = slice(top + int(0.15 * tall), top + int(0.45 * tall))
	columns = np.where(mask[rows] > 20)[1]
	cup = columns.min() if faces_left else columns.max()
	hole[max(0, top - 20):rows.stop, max(0, cup - 110):min(width, cup + 110)] = 1
	# the loose hairs behind her head
	behind = slice(cup, min(width, right + 70)) if faces_left else slice(max(0, left - 60), cup)
	hole[max(0, top - 30):top + int(0.24 * tall), behind] = 1
	pad_h, pad_w = -height % 8, -width % 8
	given = np.pad(image, ((0, pad_h), (0, pad_w), (0, 0)), mode="symmetric")
	holes = np.pad(hole, ((0, pad_h), (0, pad_w)), mode="symmetric")
	with torch.inference_mode():
		answer = model(torch.from_numpy(given).permute(2, 0, 1)[None].float() / 255, torch.from_numpy(holes)[None, None].float())
	drawn = (answer[0].permute(1, 2, 0).numpy().clip(0, 1) * 255).astype(np.uint8)[:height, :width]
	soft = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 6)[..., None]
	soft = np.maximum(soft, hole[..., None])
	plate = (image * (1 - soft) + drawn * soft).astype(np.uint8)
	cv2.imwrite(f"{out}/{name}.png", cv2.cvtColor(plate, cv2.COLOR_RGB2BGR))
	print(name, flush=True)
