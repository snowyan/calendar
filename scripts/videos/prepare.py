# prepare.py <strength of the short cut> <bits, 16 for none> <out>: the video model with FastWan's short cut laid into it, small enough for this Mac
import only_wan, sys, mlx.core as mx, mlx.nn as nn
from mlx.utils import tree_flatten
from mlx_video.models.wan_2.config import WanModelConfig
from mlx_video.models.wan_2.convert import sanitize_wan_transformer_weights, _quantize_predicate
from mlx_video.models.wan_2.wan_2 import WanModel
strength, bits, out = float(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
packed = mx.load("weights/fun/walk8.gguf")
weights = {}
for name in packed:
	base, _, kind = name.rpartition(".")
	if kind == "weight" and f"{base}.scales" in packed:
		weights[name] = mx.dequantize(packed[name], packed[f"{base}.scales"], packed[f"{base}.biases"], group_size=32, bits=8)
	elif kind in ["scales", "biases"]:
		pass
	else:
		weights[name] = packed[name]
print(sorted((name, value.shape) for name, value in weights.items() if "blocks" not in name))
short = mx.load("weights/fast/FastWan/Wan2_2_5B_FastWanFullAttn_lora_rank_128_bf16.safetensors")
prefix = "diffusion_model."
laid = 0
for name in list(weights):
	base, _, kind = name.rpartition(".")
	given = weights[name].astype(mx.float32)
	change = None
	if kind == "weight" and f"{prefix}{base}.lora_down.weight" in short:
		down, up = (short[f"{prefix}{base}.lora_{each}.weight"].astype(mx.float32) for each in ["down", "up"])
		change = up @ down
	elif kind == "weight" and f"{prefix}{base}.diff" in short:
		change = short[f"{prefix}{base}.diff"].astype(mx.float32)
	elif kind == "bias" and f"{prefix}{base}.diff_b" in short:
		change = short[f"{prefix}{base}.diff_b"].astype(mx.float32)
	if change is not None and strength > 0:
		weights[name] = (given + strength * change.reshape(given.shape)).astype(mx.bfloat16)
		laid += 1
	mx.eval(weights[name])
print("laid into", laid, "of", len(weights))
config = WanModelConfig.wan22_ti2v_5b()
config.in_dim = 100
model = WanModel(config)
model.load_weights(list(sanitize_wan_transformer_weights(weights).items()), strict=False)
if bits < 16:
	nn.quantize(model, group_size=64, bits=bits, class_predicate=lambda path, part: _quantize_predicate(path, part))
mx.eval(model.parameters())
mx.save_safetensors(out, dict(tree_flatten(model.parameters())))
