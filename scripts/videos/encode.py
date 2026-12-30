# encode.py <out folder>: the words of each clip as the numbers the video model reads, made once; then the text model may go
import only_wan, gc, sys, torch, numpy as np, mlx.core as mx
from mlx_video.models.wan_2.config import WanModelConfig
from mlx_video.models.wan_2.text_encoder import T5Encoder
from mlx_video.models.wan_2.utils import encode_text
from mlx_video.models.wan_2.convert import sanitize_wan_t5_weights
from transformers import AutoTokenizer
from words import WORDS
out = sys.argv[1]
config = WanModelConfig.wan22_ti2v_5b()
state = torch.load("weights/fun/models_t5_umt5-xxl-enc-bf16.pth", map_location="cpu", weights_only=True, mmap=True)
encoder = T5Encoder(vocab_size=config.t5_vocab_size, dim=config.t5_dim, dim_attn=config.t5_dim_attn, dim_ffn=config.t5_dim_ffn, num_heads=config.t5_num_heads, num_layers=config.t5_num_layers, num_buckets=config.t5_num_buckets, shared_pos=False)
weights = {}
for name in list(state):
	value = state.pop(name)
	weights[name] = mx.array(value.contiguous().view(torch.uint16).numpy()).view(mx.bfloat16)
	mx.eval(weights[name])
	del value
encoder.load_weights(list(sanitize_wan_t5_weights(weights).items()))
del weights, state
gc.collect()
tokenizer = AutoTokenizer.from_pretrained("weights/fun/google/umt5-xxl")
for name, words in WORDS.items():
	numbers = encode_text(encoder, tokenizer, words, config.text_len).astype(mx.float32)
	mx.eval(numbers)
	mx.save_safetensors(f"{out}/{name}.safetensors", {"context": numbers})
	print(name, numbers.shape, float(mx.abs(numbers).mean()), flush=True)
