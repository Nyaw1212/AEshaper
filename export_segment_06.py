from pathlib import Path
import argparse, base64, math, shutil, subprocess, sys, tempfile, time
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
DEFAULT = Path.home() / "Desktop" / "nccw AVP" / "AI VOICE" / "SEG 6" / "Segment 6"
p = argparse.ArgumentParser()
p.add_argument("--assets", type=Path, default=DEFAULT)
p.add_argument("--fps", type=int, default=24)
p.add_argument("--scene", type=int, choices=range(13))
p.add_argument("--cpu", action="store_true")
args = p.parse_args()
assets = args.assets.resolve()
if not assets.is_dir(): sys.exit(f"Asset folder not found: {assets}")
ffmpeg = shutil.which("ffmpeg")
if not ffmpeg: sys.exit("Install FFmpeg and add it to PATH.")
gpu = not args.cpu and subprocess.run([ffmpeg,"-hide_banner","-loglevel","error","-f","lavfi","-i","color=size=1920x1080:rate=24","-frames:v","1","-c:v","h264_nvenc","-f","null","-"],capture_output=True).returncode == 0
codec = ["-c:v","h264_nvenc","-preset","p5","-tune","hq","-rc","vbr","-cq","18","-b:v","0"] if gpu else ["-c:v","libx264","-preset","fast","-crf","18"]
print("Encoder:", "NVIDIA NVENC" if gpu else "CPU libx264", flush=True)
files = sorted(f for f in assets.rglob("*") if f.is_file() and f.parent.name.isdigit() and 0 <= int(f.parent.name) <= 12 and f.suffix.lower() in {".mp3",".wav",".m4a",".ogg",".jpg",".jpeg",".png",".webp",".mp4",".mov",".m4v",".webm"})
narr = []
for i in range(13):
    matches = [f for f in files if int(f.parent.name)==i and f.stem.lower()==f"{i}n" and f.suffix.lower() in {".mp3",".wav",".m4a",".ogg"}]
    if len(matches)!=1: sys.exit(f"Expected exactly one narration in scene {i}, found {len(matches)}")
    narr.append(matches[0])
out = assets / ("Segment_06_Final.mp4" if args.scene is None else f"Segment_06_Scene_{args.scene:02d}.mp4")
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    browser = pw.chromium.launch(channel="msedge", headless=True, args=["--allow-file-access-from-files"])
    page = browser.new_page(viewport={"width":1920,"height":1080}, device_scale_factor=1)
    page.on("pageerror", lambda e: print("Browser error:",e))
    page.goto((ROOT/"previews"/"segment_06_full.html").as_uri())
    page.locator("#folder").set_input_files(str(assets))
    page.wait_for_function("document.querySelector('#status').textContent.includes('cached') || document.querySelector('#status').textContent.includes('cache failed')", timeout=60000)
    info = page.evaluate("() => ({starts:[...starts], total, ready:audio.filter(a=>a&&a.readyState>0).length, media:media.flat().filter(m=>m.ready).length, expected:media.flat().length})")
    if info["ready"]!=13 or info["media"]!=info["expected"]: sys.exit(f"Assets failed to load: {info}")
    print(info, flush=True)
    page.evaluate("async () => {stop(); await document.fonts.ready; syncVideo=()=>{};}")
    video = Path(tmp)/"video.mp4"
    cmd=[ffmpeg,"-y","-loglevel","error","-f","rawvideo","-pixel_format","rgba","-video_size","1920x1080","-framerate",str(args.fps),"-i","-","-an",*codec,"-pix_fmt","yuv420p",str(video)]
    enc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
    first=0 if args.scene is None else math.ceil(info["starts"][args.scene]*args.fps)
    end=math.ceil((info["total"] if args.scene is None or args.scene==12 else info["starts"][args.scene+1])*args.fps)
    count=end-first
    started=time.monotonic()
    try:
        for n in range(count):
            data=page.evaluate("""async time => {
              let i=indexAt(time), u=clamp((time-starts[i])/dur[i]), chosen=mediaAt(i,u);
              if(chosen?.m.video){let v=chosen.m.el,target=Math.min(Math.max(0,v.duration-.05),chosen.local);
                if(Math.abs(v.currentTime-target)>.001){await new Promise((ok,no)=>{let timer=setTimeout(()=>no(Error('Video seek timeout')),10000);v.addEventListener('seeked',()=>{clearTimeout(timer);ok()},{once:true});v.currentTime=target})}}
              draw(time);g.save();g.fillStyle='#101010'; /* canvas only; no browser controls */ g.restore();
              const pixels=g.getImageData(0,0,c.width,c.height).data;
              let chunks=[]; for(let j=0;j<pixels.length;j+=32768) chunks.push(String.fromCharCode(...pixels.subarray(j,j+32768)));
              return btoa(chunks.join(''));
            }""",(first+n)/args.fps)
            enc.stdin.write(base64.b64decode(data))
            if n%args.fps==0 or n==count-1:
                rate=(n+1)/max(.001,time.monotonic()-started)
                print(f"Rendering {(n+1)/count:.1%} | {rate:.1f} FPS | ETA {(count-n-1)/rate:.0f}s",flush=True)
    finally:
        enc.stdin.close()
        status=enc.wait()
    if status: sys.exit("Video encoding failed.")
    browser.close()
    cmd=[ffmpeg,"-y","-loglevel","error","-i",str(video)]
    if args.scene is not None:
        cmd += ["-i",str(narr[args.scene]),"-map","0:v","-map","1:a","-af","apad","-c:v","copy","-c:a","aac","-b:a","320k","-t",str(count/args.fps),"-movflags","+faststart",str(out)]
        subprocess.run(cmd,check=True)
        print(f"Export complete: {out}")
        sys.exit(0)
    for f in narr: cmd += ["-i",str(f)]
    filters=[]
    for i,start in enumerate(info["starts"]):
        delay=round(start*1000)
        filters.append(f"[{i+1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={delay}:all=1[a{i}]")
    filters.append("".join(f"[a{i}]" for i in range(13))+"amix=inputs=13:normalize=0:dropout_transition=0,apad[a]")
    cmd += ["-filter_complex",";".join(filters),"-map","0:v","-map","[a]","-c:v","copy","-c:a","aac","-b:a","320k","-t",str(count/args.fps),"-movflags","+faststart",str(out)]
    subprocess.run(cmd,check=True)
print(f"Export complete: {out}")
