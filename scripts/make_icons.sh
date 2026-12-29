#!/bin/zsh
# scripts/make_icons.sh: icon/icon.svg → icon/icon.icns (the Mac), icon/icon.ico (Windows), icon/icon.png (the site), icon/windows/
# (the Windows package). They are kept in the repository, so only a changed drawing needs this. Needs: brew install librsvg
cd ${0:A:h:h}
set=build/icon.iconset
rm -rf $set && mkdir -p $set
for size in 16 32 128 256 512; do
	rsvg-convert -w $size -h $size icon/icon.svg -o $set/icon_${size}x${size}.png
	rsvg-convert -w $((size * 2)) -h $((size * 2)) icon/icon.svg -o $set/icon_${size}x${size}@2x.png
done
iconutil -c icns $set -o icon/icon.icns
cp $set/icon_256x256.png icon/icon.png
mkdir -p icon/windows
for name size in Square44x44Logo 44 Square150x150Logo 150 StoreLogo 50; do
	rsvg-convert -w $size -h $size icon/icon.svg -o icon/windows/$name.png
done
python3 - $set <<'PYTHON'
import struct, sys
from pathlib import Path
folder = Path(sys.argv[1])
names = {16: "icon_16x16", 32: "icon_32x32", 64: "icon_32x32@2x", 256: "icon_256x256"}
pictures = [(size, (folder / f"{name}.png").read_bytes()) for size, name in names.items()]
head, body, place = struct.pack("<HHH", 0, 1, len(pictures)), b"", 6 + 16 * len(pictures)
for size, data in pictures:
	head += struct.pack("<BBBBHHII", size % 256, size % 256, 0, 0, 1, 32, len(data), place + len(body))
	body += data
Path("icon/icon.ico").write_bytes(head + body)
PYTHON
print "✓ icon/icon.icns, icon/icon.ico, icon/icon.png, icon/windows"
