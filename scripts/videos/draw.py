# draw.py <folder> [<latents>] [<every nth>]: its latent.safetensors as frames, 000.png on. One latent at a time: each layer keeps the last two
# frames it saw, so nothing is drawn twice, there is no seam, and little memory is needed
import only_wan, gentle, sys, time, numpy as np, mlx.core as mx
from PIL import Image
from mlx_video.models.wan_2 import vae22
folder = sys.argv[1]
start = time.time()
def conv(self, x):
	x = x.astype(mx.float16)
	batch, _, height, width, _ = x.shape
	if self.kernel_size == (1, 1, 1):
		return mx.conv_general(x[0], self.weight[:, 0])[None] + self.bias
	kept = self.__dict__.get("kept", mx.zeros((batch, 2, *x.shape[2:]), x.dtype))
	x = mx.concatenate([kept, x], axis=1)
	self.__dict__["kept"] = x[:, -2:] + 0
	mx.eval(self.__dict__["kept"])
	made = []
	for at in range(x.shape[1] - 2):
		made.append(sum(mx.conv_general(x[:, at + d], self.weight[:, d], padding=(self._pad_h, self._pad_w)) for d in range(3)) + self.bias)
		mx.eval(made[-1])
	made = mx.stack(made, axis=1)
	mx.eval(made)
	return made
vae22.CausalConv3d.__call__ = conv
usual = vae22.Resample.__call__
norm = vae22.RMS_norm.__call__
vae22.RMS_norm.__call__ = lambda self, x: norm(self, x.astype(mx.float32)).astype(mx.float16)
def larger(self, x):
	made = []
	for at in range(x.shape[0]):
		made.append(mx.conv_general(mx.repeat(mx.repeat(x[at : at + 1], 2, axis=1), 2, axis=2), self.resample_weight, padding=1) + self.resample_bias)
		mx.eval(made[-1])
	return mx.concatenate(made)
vae22.Resample._upsample2x = lambda self, x: x
vae22.Resample._conv2d = larger
def resample(self, x, first_chunk=False):
	# the very first frame is not doubled in time
	mode = self.mode
	if first_chunk:
		self.mode = "upsample2d"
	made = usual(self, x)
	self.mode = mode
	gentle.rest()
	return made
vae22.Resample.__call__ = resample
decoder = vae22.Wan22VAEDecoder(z_dim=48)
decoder.load_weights(list(mx.load("weights/eye.safetensors").items()), strict=False)
latent = mx.load(f"{folder}/latent.safetensors")["latent"].transpose(1, 2, 3, 0)[None]
z = vae22.denormalize_latents(latent).astype(mx.float16)
count = min(int(sys.argv[2]) if len(sys.argv) > 2 else 999, z.shape[1])
frame = 0
for at in range(count):
	drawn = decoder.decoder(decoder.conv2(z[:, at : at + 1]), first_chunk=at == 0)
	drawn = (mx.clip(vae22._unpatchify(drawn, patch_size=2), -1, 1).astype(mx.float32) + 1) * 127.5
	mx.eval(drawn)
	for each in np.array(drawn[0]):
		Image.fromarray(each.astype(np.uint8)).save(f"{folder}/{frame:03}.png", compress_level=1)
		frame += 1
	del drawn
	gentle.rest(0.1)
	if at % 5 == 0:
		print(at, frame, f"{time.time() - start:.0f}s", gentle.watch(), flush=True)
print(frame, "frames", round(time.time() - start), "s", f"{gentle.most / 1e9:.1f} GB")
