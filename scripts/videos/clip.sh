#!/bin/zsh
# clip.sh <month><try> [<walk.py's own>]: one month's video, she walks in and ends on the month's picture. clip.sh 06a --seed 2 --back 0.49
#
# On an Apple-silicon Mac with 24 GB: about 2 minutes and 8 GB. Run in a work folder that holds
#   envvideo/   a Python environment with mlx-video, mlx-vlm, torch, transformers, pillow
#   weights/    fast8.safetensors, eye.safetensors: Wan2.2-Fun-5B-InP (alibaba-pai) with FastWan's short cut, both Apache 2.0 (prepare.py, prepare_eye.py)
#   numbers/    the words of each month as the model reads them (words.py, encode.py)
#   masks/      her shape in each still:  swiftc -O mask.swift -o mask && ./mask june.webp masks/june
#   plates/     each place without her (plates.py, big-lama, Apache 2.0), then crops/ (crops.py)
# --back 0.49: her still is shown to the model one whole stride back as well, so she holds her cup from the start. The cover does without:
# --width 832 --height 704. Look at the frames before you keep it: good/<month>.mp4 goes to calendars/pictures, its name to VIDEOS in
# format/monthPictures.js, then scripts/make_calendars.py.
here=${0:A:h}; name=$1; month=${name[1,-2]}; shift
mkdir -p tries good
export PYTHONPATH=$here
envvideo/bin/python $here/walk.py --month $month --still crops/$month-still.png --empty crops/$month-empty.png --out clips/$name --pin 0 --frames 57 $@ &&
	envvideo/bin/python $here/draw.py clips/$name &&
	uv run --no-project --with pillow --with scipy --with numpy --with opencv-python-headless python -W ignore $here/finish.py clips/$name good/$month.mp4
