# walk.py --month 06 --still <png> --empty <png> --out <folder of frames>: she walks into the empty place and ends on the still
import only_wan, gentle, argparse, os, time, numpy as np, mlx.core as mx, mlx.nn as nn
from pathlib import Path
from PIL import Image
from mlx_video.models.wan_2.config import WanModelConfig
from mlx_video.models.wan_2.convert import _quantize_predicate
from mlx_video.models.wan_2.vae22 import Wan22VAEDecoder, Wan22VAEEncoder, denormalize_latents
from mlx_video.models.wan_2.wan_2 import WanModel
CALENDAR = Path(__file__).resolve().parents[2]
given = argparse.ArgumentParser()
for name, kind, usual in [("month", str, ""), ("still", str, ""), ("empty", str, ""), ("out", str, ""), ("width", int, 576), ("height", int, 832), ("frames", int, 73), ("seed", int, 1), ("model", str, "weights/fast8.safetensors"), ("bits", int, 8), ("sigmas", str, "1,0.757,0.522"), ("guide", float, 1.0), ("steps", int, 0), ("shift", float, 5.0), ("hold", int, 8), ("pin", int, 1), ("back", float, 0.0)]:
	given.add_argument(f"--{name}", type=kind, default=usual)
given = given.parse_args()
config = WanModelConfig.wan22_ti2v_5b()
config.in_dim = 100
start = time.time()
def said(words):
	gentle.rest(0.5)
	print(f"{time.time() - start:6.0f}s {words}, {gentle.watch()}, most memory {mx.get_peak_memory() / 1e9:.1f} GB", flush=True)
	mx.reset_peak_memory()
def picture(path):
	image = Image.open(path).convert("RGB").resize((given.width, given.height), Image.LANCZOS)
	return mx.array(np.asarray(image, np.float32) / 127.5 - 1)
size = (config.vae_z_dim, (given.frames - 1) // 4 + 1, given.height // 16, given.width // 16)
from mlx_video.models.wan_2 import vae22
norm, conv = vae22.RMS_norm.__call__, vae22.CausalConv3d.__call__
vae22.RMS_norm.__call__ = lambda self, x: norm(self, x.astype(mx.float32)).astype(mx.float16)
def light(self, x, cache_x=None):
	made = conv(self, x.astype(mx.float16), cache_x)
	mx.eval(made)
	return made
vae22.CausalConv3d.__call__ = light
encoder = Wan22VAEEncoder(z_dim=48)
encoder.load_weights(list(mx.load("weights/eye.safetensors").items()), strict=False)
video = mx.zeros((1, given.frames, given.height, given.width, 3), dtype=mx.float16)
video[:, 0] = picture(given.empty).astype(mx.float16)
video[:, -given.hold:] = picture(given.still).astype(mx.float16)[None]
# a hint of how she comes in: as in the still, one whole stride back, for the four frames 5 to 8. back: how far, a share of the width
if given.back:
	NAMES = {"01": "january", "02": "february", "03": "march", "04": "april", "05": "may", "06": "june", "07": "july", "08": "august", "09": "september", "10": "october", "11": "november", "12": "december", "cover": "cover"}
	whole = Image.open(f"{CALENDAR}/calendars/pictures/{NAMES[given.month]}.webp").size
	corner = 724 if given.month == "cover" else 0
	wide, high = Image.open(given.still).size
	shape = Image.open(f"masks/{NAMES[given.month]}-1.png").convert("L").resize(whole).crop((corner, 0, corner + wide, high))
	her = Image.open(given.still).convert("RGB")
	for index in range(5, 9):
		comes = Image.open(given.empty).convert("RGB")
		away = round(wide * (-given.back + 0.0225 * (index - 8)))
		comes.paste(her, (-away if given.month == "cover" else away, 0), shape)
		video[:, index] = mx.array(np.asarray(comes.resize((given.width, given.height), Image.LANCZOS), np.float32) / 127.5 - 1).astype(mx.float16)
	comes.save(f"tries/{given.month}-comes.png")
seen = encoder.encode(video)[0].transpose(3, 0, 1, 2).astype(mx.float32)
known = np.zeros(given.frames, np.float32)
known[0] = 1
known[-given.hold:] = 1
if given.back:
	known[5:9] = 1
known = np.concatenate([np.repeat(known[:1], 4), known[1:]]).reshape(-1, 4).T
condition = mx.concatenate([mx.broadcast_to(mx.array(known)[:, :, None, None], (4, *size[1:])), seen])
mx.eval(condition, seen)
del encoder, video
mx.clear_cache()
said("pictures read")
from mlx_video.models.wan_2 import transformer
block = transformer.WanAttentionBlock.__call__
def gently(self, *given, **named):
	made = block(self, *given, **named)
	mx.eval(made)
	gentle.rest()
	return made
transformer.WanAttentionBlock.__call__ = gently
model = WanModel(config)
if given.bits < 16:
	nn.quantize(model, group_size=64, bits=given.bits, class_predicate=lambda path, part: _quantize_predicate(path, part))
model.load_weights(list(mx.load(given.model).items()), strict=False)
mx.eval(model.parameters())
isGuided = given.guide > 1
words = [mx.load(f"numbers/{name}.safetensors")["context"] for name in ([given.month, "never"] if isGuided else [given.month])]
count = len(words)
context = model.embed_text(words)
cross = model.prepare_cross_kv(context)
grid = (size[1], size[2] // 2, size[3] // 2)
rope = model.prepare_rope([grid] * count)
mx.eval(context, cross, rope)
tokens = grid[0] * grid[1] * grid[2]
first = grid[1] * grid[2]
said(f"model read, {tokens} tokens")
if given.steps > 0:
	even = np.linspace(1, 0, given.steps + 1)
	sigmas = list(given.shift * even / (1 + (given.shift - 1) * even))
else:
	sigmas = [*map(float, given.sigmas.split(",")), 0.0]
mx.random.seed(given.seed)
held = given.hold // 4 if given.pin else 0
latent = mx.random.normal(size)
def pinned(value):
	return mx.concatenate([seen[:, :1], value[:, 1:size[1] - held], seen[:, size[1] - held:]], axis=1)
latent = pinned(latent)
for now, after in zip(sigmas, sigmas[1:]):
	times = mx.concatenate([mx.zeros((count, first)), mx.full((count, tokens - first * (1 + held)), now * 1000), mx.zeros((count, first * held))], axis=1)
	flow = model([latent] * count, t=times, context=context, seq_len=tokens, cross_kv_caches=cross, y=[condition] * count, rope_cos_sin=rope)
	flow = flow[1] + given.guide * (flow[0] - flow[1]) if isGuided else flow[0]
	if given.steps > 0:
		latent = pinned(latent + (after - now) * flow)
	else:
		clean = latent - now * flow
		latent = pinned((1 - after) * clean + after * mx.random.normal(size))
	mx.eval(latent)
	said(f"noise {now:.3f} -> {after:.3f}")
del model, cross, context
mx.clear_cache()
os.makedirs(given.out, exist_ok=True)
mx.save_safetensors(f"{given.out}/latent.safetensors", {"latent": latent})
