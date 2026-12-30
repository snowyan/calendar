# crops.py: the piece of each picture she walks through: months its left half, the cover its right side. crops/<month>-still.png and -empty.png
import json
from pathlib import Path
from PIL import Image
CALENDAR = Path(__file__).resolve().parents[2]
NAMES = {"01": "january", "02": "february", "03": "march", "04": "april", "05": "may", "06": "june", "07": "july", "08": "august", "09": "september", "10": "october", "11": "november", "12": "december", "cover": "cover"}
Path("crops").mkdir(exist_ok=True)
for number, name in NAMES.items():
	still = Image.open(f"{CALENDAR}/calendars/pictures/{name}.webp").convert("RGB")
	empty = Image.open(f"plates/{name}.png").convert("RGB").resize(still.size, Image.LANCZOS)
	mask = Image.open(f"masks/{name}-1.png").convert("L").resize(still.size)
	print(name, still.size, "she", mask.point(lambda v: 255 * (v > 100)).getbbox())
	box = (0, 0, 709, 1024) if name != "cover" else (724, 0, 1920, 1024)
	still.crop(box).save(f"crops/{number}-still.png"); empty.crop(box).save(f"crops/{number}-empty.png")
