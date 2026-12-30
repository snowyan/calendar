# only_wan.py: mlx_video without its sound and language parts, which want packages of their own
import importlib.util, os, sys, types
root = os.path.dirname(importlib.util.find_spec("mlx").submodule_search_locations[0]) + "/mlx_video"
for name in ["mlx_video", "mlx_video.models", "mlx_video.models.ltx_2", "mlx_video.models.wan_2"]:
	module = types.ModuleType(name)
	module.__path__ = [root + name.removeprefix("mlx_video").replace(".", "/")]
	sys.modules[name] = module
