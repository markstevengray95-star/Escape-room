"""Generate static, original mission narration. No external speech API or secrets."""
import json, os, pathlib, subprocess, tempfile, wave
import numpy as np
from kokoro_onnx import Kokoro

root=pathlib.Path(__file__).resolve().parents[1]
out=root/"public"/"voice"
out.mkdir(parents=True,exist_ok=True)
rows=json.loads(subprocess.check_output(["node","scripts/export-voice-lines.mjs"],cwd=root,text=True))
model=Kokoro(os.environ["KOKORO_MODEL"],os.environ["KOKORO_VOICES"])
# Some Kokoro/ONNX releases disagree about the speed input dtype. Match
# the downloaded model's declared tensor metadata, never change token values.
class TypedSession:
    def __init__(self, session):
        self.session=session
        self.dtypes={"tensor(float)":np.float32,"tensor(double)":np.float64,
                     "tensor(int32)":np.int32,"tensor(int64)":np.int64}
    def __getattr__(self,name):
        return getattr(self.session,name)
    def run(self, outputs, inputs, *args, **kwargs):
        types={item.name:self.dtypes.get(item.type) for item in self.session.get_inputs()}
        typed={name:np.asarray(value,dtype=types[name]) if types.get(name) else value
               for name,value in inputs.items()}
        return self.session.run(outputs,typed,*args,**kwargs)
model.sess=TypedSession(model.sess)

manifest={"version":1,"provider":"Kokoro-82M","scenarios":{},"envelopes":{}}
for row in rows:
    dest=out/row["file"]
    dest.parent.mkdir(parents=True,exist_ok=True)
    samples,sr=model.create(row["text"],voice=row["voice"],speed=1.0,lang="en-gb")
    if not len(samples) or not np.isfinite(samples).all():
        raise RuntimeError("Invalid audio: "+row["file"])
    pcm=(np.clip(samples,-1,1)*32767).astype("<i2")
    # 40ms RMS envelope, relative to speech peak; silence stays closed.
    hop=max(1,round(sr/25))
    rms=np.array([np.sqrt(np.mean(np.square(samples[i:i+hop],dtype=np.float64))) for i in range(0,len(samples),hop)])
    ceiling=max(float(np.percentile(rms,95)),0.015)
    envelope=np.round(np.clip((rms-0.008)/ceiling,0,1)*100).astype(int).tolist()
    manifest["envelopes"][row["file"]]=envelope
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
