# prepare_eye.py <out>: the part that turns pictures into the model's numbers and back
import only_wan, sys, torch, mlx.core as mx
from mlx_video.models.wan_2.vae22 import sanitize_wan22_vae_weights
from safetensors.torch import load_file
state = load_file("weights/fun/eye.safetensors")
weights = sanitize_wan22_vae_weights({name: mx.array(value.float().numpy()) for name, value in state.items()}, include_encoder=True)
mx.save_safetensors(sys.argv[1], {name: value.astype(mx.float16) for name, value in weights.items()})
print(len(weights))
