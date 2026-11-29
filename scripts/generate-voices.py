"""Generate static, original mission narration. No external speech API or secrets."""
import json, os, pathlib, subprocess, tempfile, wave
import numpy as np
from kokoro_onnx import Kokoro

root=pathlib.Path(__file__).resolve().parents[1]
out=root/"public"/"voice"
out.mkdir(parents=True,exist_ok=True)
rows=json.loads(subprocess.check_output(["node","scripts/export-voice-lines.mjs"],cwd=root,text=True))
model=Kokoro(os.environ["KOKORO_MODEL"],os.environ["KOKORO_VOICES"])
manifest={"version":1,"provider":"Kokoro-82M","scenarios":{}}
for row in rows:
    dest=out/row["file"]
    dest.parent.mkdir(parents=True,exist_ok=True)
    samples,sr=model.create(row["text"],voice=row["voice"],speed=1.0,lang="en-gb")
    if not len(samples) or not np.isfinite(samples).all():
        raise RuntimeError("Invalid audio: "+row["file"])
    pcm=(np.clip(samples,-1,1)*32767).astype("<i2")
    with tempfile.TemporaryDirectory() as tmp:
        wav=pathlib.Path(tmp)/"speech.wav"
        with wave.open(str(wav),"wb") as w:
            w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes(pcm.tobytes())
        subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-i",str(wav),"-af","loudnorm=I=-19:TP=-2:LRA=7","-ar","24000","-ac","1","-b:a","48k",str(dest)],check=True)
    if dest.stat().st_size<1000: raise RuntimeError("Empty recording: "+str(dest))
    manifest["scenarios"].setdefault(row["scenario"],{})[row["text"]]=row["file"]
    print(row["file"],flush=True)
(out/"manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print("Generated",len(rows),"recordings")
