import sys, json, math, os, urllib.parse
import numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from detect import detect, lum_of

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
PUB = os.path.join(ROOT, "public")
OUT = os.path.join(PUB, "images", "cards-ua")


def text_color(img, box, thr):
    x0, y0, x1, y1 = [int(v) for v in box]
    sub = img[y0:y1, x0:x1].reshape(-1, 3)
    lum = sub.mean(1)
    pick = sub[lum > thr]
    if len(pick) < 20:
        return [238, 238, 232]
    top = pick[pick.mean(1) >= np.percentile(pick.mean(1), 60)]
    return [int(v) for v in np.median(top, 0)]


def clean(img, lay):
    h0, w0 = img.shape[:2]
    S = max(1, math.ceil(900 / w0))
    big = cv2.resize(img, (w0 * S, h0 * S), interpolation=cv2.INTER_LANCZOS4)
    lum = lum_of(big)
    x0, y0, x1, y1 = lay["frame"]
    w, h = x1 - x0, y1 - y0
    boxes = []
    panel = None
    if lay.get("body"):
        bx = lay["body"]
        panel = float(np.median(lum_of(img)[int(bx[1]):int(bx[3]), int(bx[0]):int(bx[2])]))
    else:
        tx = lay["title"]
        panel = float(np.median(lum_of(img)[int(tx[1]):int(tx[3]), int(tx[0]):int(tx[2])]))
    thr = min(200, panel + 45)
    for key in ("body", "footer"):
        if lay.get(key):
            boxes.append((lay[key], thr))
    if lay.get("guess") and lay.get("body"):
        boxes.append(([lay["title"][0], lay["title"][1], lay["body"][2], lay["body"][3]], thr))
    tb = lay["title"]
    split = (lay["rule"] or tb[3]) - h * 0.055
    if tb[1] < split:
        boxes.append(([tb[0], tb[1], lay.get("title_right", tb[2]), split], thr))
        boxes.append(([tb[0], split, tb[2], tb[3]], thr))
    else:
        boxes.append((tb, thr))
    if lay.get("band"):
        b0, b1 = lay["band"]
        boxes.append(([x0 + w * 0.04, b0, x0 + w * 0.155, b1 + h * 0.012], 120))
    mask = np.zeros(lum.shape, np.uint8)
    region = np.zeros(lum.shape, np.uint8)
    for box, t in boxes:
        a, b, c, d = [int(round(v * S)) for v in box]
        mask[b:d, a:c] = ((lum[b:d, a:c] > t) * 255).astype(np.uint8)
        region[b:d, a:c] = 255
    if lay.get("rule") and not lay.get("guess"):
        r = lay["rule"] * S
        mask[r - 2 * S:r + 3 * S, :] = 0
        region[r - 2 * S:r + 3 * S, :] = 0
    a0, a1 = int((x0 + w * 0.07) * S), int((x0 + w * 0.85) * S)
    y_from, y_to = int((y0 + h * 0.45) * S), int(y1 * S)
    bright = (lum[y_from:y_to, a0:a1] > max(110, thr - 20)).mean(1)
    for i in np.where(bright > 0.75)[0]:
        y = y_from + i
        mask[y - 2 * S:y + 2 * S + 1, :] = 0
        region[y - 2 * S:y + 2 * S + 1, :] = 0
    if lay.get("pill"):
        p0, p1, p2, p3 = lay["pill"]
        guard = [int(round(v * S)) for v in (p0 - 3, p1 - 3, p2 + 3, p3 + 4)]
        mask[guard[1]:guard[3], guard[0]:guard[2]] = 0
        region[guard[1]:guard[3], guard[0]:guard[2]] = 0
    k = max(3, int(S * 2.6)) | 1
    mask = cv2.dilate(mask, np.ones((k, k), np.uint8)) & region
    out = cv2.inpaint(big, mask, max(3, S * 2), cv2.INPAINT_TELEA)
    small = cv2.resize(out, (w0, h0), interpolation=cv2.INTER_AREA)
    alpha = cv2.resize(mask, (w0, h0), interpolation=cv2.INTER_AREA).astype(np.float32) / 255.0
    alpha = np.clip(alpha * 1.6, 0, 1)[..., None]
    result = (img.astype(np.float32) * (1 - alpha) + small.astype(np.float32) * alpha).round().astype(np.uint8)
    if lay.get("pill"):
        result = clean_pill(result, lay["pill"])
    return result, thr


def clean_pill(img, box):
    x0, y0, x1, y1 = [int(round(v)) for v in box]
    h = y1 - y0
    lum = lum_of(img)
    ia, ib = y0 + 3, y1 - 3
    ja, jb = x0 - 3, x1 - 1
    if ib <= ia or jb <= ja:
        return img
    inner = img[ia:ib, ja:jb]
    il = lum[ia:ib, ja:jb]
    dark = inner[il < 90]
    if len(dark) < 10:
        return img
    fill = np.median(dark, 0)
    text = (il > 90).astype(np.uint8)
    text = cv2.dilate(text, np.ones((3, 3), np.uint8))
    out = img.copy()
    region = out[ia:ib, ja:jb]
    region[text > 0] = fill
    out[ia:ib, ja:jb] = cv2.GaussianBlur(region, (3, 3), 0) * (text[..., None] > 0) + region * (text[..., None] == 0)
    return out


def main():
    cards = json.load(open(sys.argv[1]))
    only = set(sys.argv[2:])
    layout = {}
    path = os.path.join(ROOT, "src", "cardsUa", "layout.json")
    if os.path.exists(path):
        layout = json.load(open(path))
    for card in cards:
        rel = urllib.parse.unquote(card["image"])
        if only and card["heroId"] not in only:
            continue
        if card["heroId"] == "deadpool":
            continue
        img = np.array(Image.open(os.path.join(PUB, rel)).convert("RGB"))
        lay = detect(img, card["heroId"] in ("harry-houdini", "the-genie"))
        if not lay:
            layout.pop(rel, None)
            continue
        out, thr = clean(img, lay)
        target = os.path.join(OUT, os.path.relpath(rel, "images/cards"))
        os.makedirs(os.path.dirname(target), exist_ok=True)
        Image.fromarray(out).save(target, quality=96, method=6)
        src = lay["body"] or lay["title"]
        lay["color"] = text_color(img, src, thr)
        lay["size"] = [img.shape[1], img.shape[0]]
        layout[rel] = {k: (round(v, 1) if isinstance(v, float) else [round(x, 1) if isinstance(x, float) else x for x in v] if isinstance(v, list) else v) for k, v in lay.items()}
    os.makedirs(os.path.dirname(path), exist_ok=True)
    json.dump(layout, open(path, "w"), indent=0, sort_keys=True)


main()
