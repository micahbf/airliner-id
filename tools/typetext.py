# Find aircraft type / maker titles painted on photos ("BOEING 737-900ER", "Airbus A320neo", "Dreamliner", ...).
# Slides an overlapping window across the aircraft (Vision saliency box), enlarges each tile ~5x and OCRs it with
# macOS Vision (ocr.swift -> ocr-bin, sal.swift -> sal-bin). Hits whose text matches a type/maker pattern are written,
# as normalised boxes, to tools/typetext.json. usage: typetext.py [photo-id ...]   (default: all of site/img)
import glob, json, os, re, subprocess, sys, tempfile
from PIL import Image
base = os.path.dirname(os.path.abspath(__file__)); img = os.path.join(base, '..', 'site', 'img')
PAT = re.compile(r"(?i)(\b7[0-9]7\b|7[0-9]7-|\bA ?3[0-9]{2}|\bA ?220|neo\b|AIRBUS|BOEING|EMBRAER|BOMBARDIER|CSERIES|DREAM|LINER\b|\bATR\b|\bQ ?400|\bMAX\b|\bE ?1[79][05]\b|\bE2\b|\bMD-?[89]0|SUPER ?80|V2500|XWB|\bERJ|\bCRJ|SUPERJET|FOKKER|\bAVRO|\bC ?919|\bARJ|-[0-9]00\b|[0-9]00 ?ER\b)")
ids = sys.argv[1:] or sorted(os.path.basename(f)[:-4] for f in glob.glob(os.path.join(img, '*.jpg')))
out_fn = os.path.join(base, 'typetext.json')
hits = json.load(open(out_fn)) if os.path.exists(out_fn) and sys.argv[1:] else {}
tmp = tempfile.mkdtemp()
def src(pid):
    k, i = pid.rsplit('-', 1); return f'{base}/cache/{k}/{i}.jpg'
for n0 in range(0, len(ids), 10):
    chunk = ids[n0:n0 + 10]
    sal = subprocess.run([f'{base}/sal-bin'] + [src(p) for p in chunk], capture_output=True, text=True).stdout
    box = {os.path.basename(os.path.dirname(l.split('\t')[0])) + '-' + os.path.basename(l.split('\t')[0])[:-4]: list(map(float, l.split('\t')[1].split())) for l in sal.splitlines()}
    jobs = {}
    for pid in chunk:
        im = Image.open(src(pid)).convert('RGB'); W, H = im.size
        x0, y0, x1, y1 = box.get(pid, [0, 0, 1, 1])
        if x1 <= x0 or y1 <= y0: x0, y0, x1, y1 = 0, 0, 1, 1
        x0, y0, x1, y1 = max(0, x0 - .03), max(0, y0 - .05), min(1, x1 + .03), min(1, y1 + .05)
        tw = (x1 - x0) / 5; th = min(y1 - y0, tw * W / H * .45)
        nx = 9; ny = max(1, int((y1 - y0 - th) / (th * .5) + .999) + 1)
        for a in range(nx):
            for b in range(ny):
                tx = x0 + (x1 - x0 - tw) * a / (nx - 1); ty = y0 + ((y1 - y0 - th) * b / (ny - 1) if ny > 1 else 0)
                c = im.crop((int(tx * W), int(ty * H), int((tx + tw) * W), int((ty + th) * H)))
                if c.width < 8 or c.height < 8: continue
                s = 1600 / c.width; c = c.resize((1600, max(8, int(c.height * s))), Image.LANCZOS)
                fn = f'{tmp}/{pid}__{a}_{b}.png'; c.save(fn); jobs[fn] = (pid, tx, ty, tw, th)
    res = subprocess.run([f'{base}/ocr-bin'] + list(jobs), capture_output=True, text=True).stdout
    for pid in chunk: hits.pop(pid, None)
    for line in res.splitlines():
        try: p, t, b = line.split('\t')
        except ValueError: continue
        if p not in jobs or not PAT.search(t): continue
        pid, tx, ty, tw, th = jobs[p]; bx, by, bw, bh = map(float, b.split())
        hits.setdefault(pid, []).append([t, round(tx + bx * tw, 4), round(ty + by * th, 4), round(tx + (bx + bw) * tw, 4), round(ty + (by + bh) * th, 4)])
    for f in jobs: os.remove(f)
    print(n0 + len(chunk), len(ids), flush=True)
    json.dump(hits, open(out_fn, 'w'), indent=0)
print('photos with type text:', len(hits))
