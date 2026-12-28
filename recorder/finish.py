"""Cut the raw screen recording at the sync marker (+1.3 s = t0), keep `end` seconds, add the voice if recorder/voice/<plan>.m4a exists.
Usage: python3 finish.py <out dir> <plan>"""
import json, os, subprocess, sys
out, plan = sys.argv[1], sys.argv[2]
raw = os.path.join(out, "raw.mp4")
rec = json.load(open(os.path.join(out, "record.json")))
p = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", raw, "-vf", "crop=20:20:8:8,scale=1:1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                   capture_output=True, check=True).stdout
idx = next(i for i in range(len(p) // 3) if p[3 * i] > 200 and p[3 * i + 1] < 90 and p[3 * i + 2] > 200)
start = idx / 30 + 1.3
print(f"sync marker at frame {idx}, t0 = {start:.3f} s, length {rec['end']:.2f} s")
voice = os.path.join(os.path.dirname(os.path.abspath(__file__)), "voice", f"{plan}.m4a")
cmd = ["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{start:.3f}", "-i", raw]
if os.path.exists(voice):
    cmd += ["-i", voice, "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "192k", "-ar", "48000"]
cmd += ["-t", f"{rec['end']:.3f}", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-r", "30", "-movflags", "+faststart",
        os.path.join(out, f"{plan}.mp4")]
subprocess.run(cmd, check=True)
print("wrote", f"{plan}.mp4", "with voice" if os.path.exists(voice) else "(no voice file: silent)")
