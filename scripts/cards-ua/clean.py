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


def thin_runs(flags):
    runs = []
    start = None
    for k, f in enumerate(list(flags) + [False]):
        if f and start is None:
            start = k
        elif not f and start is not None:
            if k - start <= 3:
                runs.append((start, k))
            start = None
    return runs


def protected_lines(lum, x0, y0, x1, y1):
    keep = np.zeros(lum.shape, bool)
    sub = lum[y0:y1, x0:x1] > 150
    if sub.size == 0:
        return keep
    for a, b in thin_runs(sub.mean(1) > 0.8):
        keep[y0 + a - 1:y0 + b + 1, x0:x1] = True
    for a, b in thin_runs(sub.mean(0) > 0.85):
        keep[y0:y1, x0 + a - 1:x0 + b + 1] = True
    return keep


def flat_fill(img, lum, box, color, extra_keep=None, corners=0, lines=True):
    h0, w0 = lum.shape
    x0, y0, x1, y1 = [int(round(v)) for v in box]
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(w0, x1), min(h0, y1)
    if x1 <= x0 or y1 <= y0:
        return
    area = np.zeros(lum.shape, np.uint8)
    if corners:
        cv2.rectangle(area, (x0 + corners, y0), (x1 - 1 - corners, y1 - 1), 255, -1)
        cv2.rectangle(area, (x0, y0), (x1 - 1, y1 - 1 - corners), 255, -1)
        cv2.circle(area, (x0 + corners, y1 - 1 - corners), corners, 255, -1)
        cv2.circle(area, (x1 - 1 - corners, y1 - 1 - corners), corners, 255, -1)
    else:
        area[y0:y1, x0:x1] = 255
    keep = protected_lines(lum, x0, y0, x1, y1) if lines else np.zeros(lum.shape, bool)
    if extra_keep is not None:
        keep |= extra_keep
    fill = (area > 0) & ~keep
    img[fill] = color


def clean_band(img, lay):
    x0, y0, x1, y1 = lay["frame"]
    h = y1 - y0
    t = int(y0 + h * 0.1)
    wins = []
    if lay.get("band"):
        wins.append((int(lay["band"][0]) - t, int(lay["band"][1]) - t))
    wins += [(int(h * f), int(h * (f + 0.08))) for f in (0.08, 0.14, 0.2, 0.28)]
    for m0, m1 in wins:
        out = clean_band_at(img, lay, m0, m1)
        if out is not None:
            return out
    return img


def clean_band_at(img, lay, m0, m1):
    x0, y0, x1, y1 = lay["frame"]
    w, h = x1 - x0, y1 - y0
    a, c = max(0, int(x0 - w * 0.03)), int(x0 + w * 0.26)
    t, d = int(y0 + h * 0.1), int(y0 + h * 0.78)
    m0, m1 = max(0, m0), min(d - t, max(m1, m0 + 8))
    part = img[t:d, a:c].astype(np.int16)
    lum = part.mean(2)
    sat = part.max(2) - part.min(2)
    dark = lum[m0:m1] < np.percentile(lum[m0:m1], 35)
    base_lum = float(np.median(lum[m0:m1][dark])) if dark.any() else 30.0
    if base_lum > 90:
        return None
    bright = ((part.min(2) > max(140, base_lum + 80)) & (sat < 60)).astype(np.uint8)
    n, lab, stats, _ = cv2.connectedComponentsWithStats(bright, connectivity=8)
    outline = np.zeros(bright.shape, bool)
    for i in range(1, n):
        if stats[i][3] > (d - t) * 0.3:
            outline |= lab == i
    cols = outline[m0:m1].mean(0)
    edges = np.where(cols > 0.6)[0]
    mid = (c - a) / 2
    left, right = edges[edges < mid], edges[edges >= mid]
    if not len(left) or not len(right):
        return None
    lo, hi = int(left.max()) + 1, int(right.min())
    hi = min(hi, int(x0 + w * 0.165) - a)
    if hi - lo < w * 0.06 or hi - lo > w * 0.2:
        return None
    sub = bright[m0:m1, lo + 1:hi - 1].astype(bool)
    pick = part[m0:m1, lo + 1:hi - 1][~sub]
    if len(pick) < 10:
        return None
    base = np.median(pick.reshape(-1, 3), 0)
    if base.max() > 120 or base.max() - base.min() > 70:
        return None
    ym = (m0 + m1) // 2
    top = 0
    for y in range(ym, -1, -1):
        row = part[y, lo + 1:hi - 1]
        keep = ~bright[y, lo + 1:hi - 1].astype(bool)
        near = (np.abs(row - base).max(1) < 40) | ~keep
        if near.mean() < 0.4:
            top = y + 1
            break
    near_all = np.abs(part - base).max(2) < 42
    ylimit = d - t
    for y in range(max(top, m0), d - t):
        if outline[y, lo + 1:hi - 1].any():
            ylimit = y
            break
    counts = [int((bright[y, lo + 1:hi - 1].astype(bool) & ~outline[y, lo + 1:hi - 1]).sum()) for y in range(top, ylimit)]
    clusters = []
    cur = None
    gap = 0
    for i, n in enumerate(counts):
        y = top + i
        if n:
            if cur and gap <= h * 0.03:
                cur[1] = y
                cur[2] += n
            else:
                cur = [y, y, n]
                clusters.append(cur)
            gap = 0
        else:
            gap += 1
    if clusters:
        best = max(clusters, key=lambda c: c[2])
        if best[2] > 15:
            m0, m1 = best[0], max(best[1], best[0] + 4)
    grey = sat < 40
    grey[: max(0, int(m0 - h * 0.015))] = False
    grey[m1 + 3:] = False
    passable = (~outline & (near_all | grey)).astype(np.uint8)
    passable[:top] = 0
    passable[:, :lo] = 0
    passable[:, hi:] = 0
    n2, lab2 = cv2.connectedComponents(passable, connectivity=4)
    seeds = [lab2[y, x] for y in range(m0, m1) for x in range(lo + 1, hi - 1) if lab2[y, x] and not bright[y, x]]
    if not seeds:
        return None
    region = np.zeros(lab2.shape, bool)
    for seed in set(seeds):
        if seeds.count(seed) < 6:
            continue
        part_region = lab2 == seed
        rows = np.where(part_region.any(1))[0]
        if rows.max() >= d - t - 2:
            continue
        region |= part_region
    region[int(m1 + h * 0.08):] = False
    region[: max(0, int(m0 - h * 0.03))] = False
    if not region.any():
        return None
    out = img.copy()
    view = out[t:d, a:c]
    view[region] = base.astype(np.uint8)
    k = h / 325
    text = [t + m0, t + m1 + 1]
    old = lay.get("band")
    inside = 0
    if old:
        inside = max(0, min(old[1], text[1]) - max(old[0], text[0])) / max(1, text[1] - text[0])
    if inside < 0.6:
        lay["band"] = [int(text[0] - 12 * k), int(text[1] + 8 * k)]
    return out


def panel_top(img, lay):
    x0, y0, x1, y1 = lay["frame"]
    w, h = x1 - x0, y1 - y0
    lum = lum_of(img)
    start = int(lay["title"][1])
    a, c = int(x0 + w * 0.3), int(x0 + w * 0.7)
    for y in range(start, max(0, int(start - h * 0.09)), -1):
        if (lum[y, a:c] > 150).mean() > 0.65:
            return y + 2
    ta, tc = int(lay["title"][0]), int(lay.get("title_right", lay["title"][2]))
    top = start
    gap = 0
    for y in range(start - 1, max(0, int(start - h * 0.09)), -1):
        row = lum[y, ta:tc]
        if (row > 150).mean() > 0.5:
            break
        if (row > 180).sum() >= 2:
            top = y
            gap = 0
        else:
            gap += 1
            if gap > h * 0.02:
                break
    return min(start, top - 2) if top < start else start


def find_ongoing(img, lay):
    if not lay.get("rule") or lay.get("split") or lay.get("combo"):
        return None
    x0, y0, x1, y1 = lay["frame"]
    w, h = x1 - x0, y1 - y0
    a, c = int(x0 + w * 0.1), int(x1 - w * 0.1)
    part = img.astype(np.int16)
    rows = []
    for y in range(int(lay["rule"] + h * 0.03), int(y1 - h * 0.06)):
        row = part[y, a:c]
        sat = row.max(1) - row.min(1)
        if ((sat > 60) & (row.mean(1) > 110)).mean() > 0.6:
            rows.append(y)
    if not rows:
        return None
    group = [rows[0]]
    for y in rows[1:]:
        if y == group[-1] + 1:
            group.append(y)
        else:
            break
    color = np.median(part[group[0]:group[-1] + 1, a:c].reshape(-1, 3), 0)
    return {"y": round((group[0] + group[-1]) / 2, 1), "t": len(group), "color": [int(v) for v in color]}


def find_bar(img, lay):
    x0, y0, x1, y1 = lay["frame"]
    w, h = x1 - x0, y1 - y0
    part = img[:, int(x0 + w * 0.12):int(x1 - w * 0.12)].astype(np.int16)
    top = None
    y = int(y1) - 2
    colors = []
    while y > y1 - h * 0.16:
        med = np.median(part[y], 0)
        sat = med.max() - med.min()
        if sat > 35 and med.mean() > 60:
            colors.append(med)
            top = y
            y -= 1
            continue
        if top is not None and (part[y].mean(1) > 120).mean() > 0.15 and y > top - 4:
            y -= 1
            continue
        break
    if top is None or (y1 - top) < h * 0.04:
        return None
    color = np.median(np.array(colors), 0)
    return {"top": int(top), "color": [int(v) for v in color]}


def restore_bar(out, img, lay):
    bar = lay.get("bar")
    if not bar:
        return out
    x0, y0, x1, y1 = [int(v) for v in lay["frame"]]
    t = bar["top"]
    out[t:y1 + 1, x0:x1 + 1] = img[t:y1 + 1, x0:x1 + 1]
    color = np.array(bar["color"], np.int16)
    zone = img[t + 1:y1, x0 + 1:x1].astype(np.int16)
    cream = ((zone.min(2) > 195) & ((zone.max(2) - zone.min(2)) < 45)).astype(np.uint8)
    n, lab = cv2.connectedComponents(cream, connectivity=4)
    edge = set(np.unique(np.concatenate([lab[:, 0], lab[:, -1], lab[-1, :]]))) - {0}
    outside = np.isin(lab, list(edge)) if edge else np.zeros(cream.shape, bool)
    view = out[t + 1:y1, x0 + 1:x1]
    view[~outside] = color.astype(np.uint8)
    return out


def band_whiteout(out, lay):
    band = lay.get("band")
    if not band:
        return out
    x0, y0, x1, y1 = lay["frame"]
    w = x1 - x0
    b0, b1 = int(band[0]), int(band[1]) + 3
    lum = lum_of(out).astype(np.int16)
    cols = []
    for x in range(int(x0) + 1, int(x0 + w * 0.22)):
        if np.median(lum[b0:b1, x]) < 45:
            cols.append(x)
        elif cols:
            break
    if len(cols) < 10:
        return out
    c0, c1 = cols[0] + 2, cols[-1] - 1
    zone = out[b0:b1, c0:c1].astype(np.int16)
    text = (zone.min(2) > 120) & ((zone.max(2) - zone.min(2)) < 70)
    text = cv2.dilate(text.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    base = np.median(zone[lum[b0:b1, c0:c1] < 45].reshape(-1, 3), 0)
    zone[text] = base
    out = out.copy()
    out[b0:b1, c0:c1] = zone.astype(np.uint8)
    return out


def blue_rule(img, lay):
    if not lay.get("rule"):
        return
    x0, y0, x1, y1 = lay["frame"]
    w, h = x1 - x0, y1 - y0
    a, c = int(x0 + w * 0.12), int(x0 + w * 0.85)
    part = img.astype(np.int16)
    found = None
    for y in range(int(lay["rule"]), int(lay["rule"] + h * 0.13)):
        row = part[y, a:c]
        light = (row.mean(1) > 95) & (row[:, 2] - row[:, 0] > 25)
        white = row.mean(1) > 140
        if (light | white).mean() > 0.85 and abs(y - lay["rule"]) > 3:
            found = y
    if found is None:
        return
    shift = found - lay["rule"]
    t = lay["title"]
    lay["title"] = [t[0], t[1] + shift, t[2], t[3] + shift]
    b = lay["body"]
    lay["body"] = [b[0], b[1] + shift, b[2], b[3]]
    lay["rule"] = found


KEY_ONGOING = ("ciri", "geralt-of-rivia", "yennefer-triss", "philippa", "eredin")


def find_ongoing_key(img, lay):
    if not lay.get("rule") or lay.get("split") or lay.get("combo"):
        return None
    x0, y0, x1, y1 = lay["frame"]
    w, h = x1 - x0, y1 - y0
    a, c = int(x0 + w * 0.03), int(x1 - w * 0.03)
    part = img.astype(np.int16)
    lines = []
    for y in range(int(lay["rule"] + h * 0.02), int(y1 - h * 0.06)):
        row = part[y, a:c]
        if (row.mean(1) > 110).mean() > 0.85:
            if lines and y - lines[-1][-1] <= 1:
                lines[-1].append(y)
            else:
                lines.append([y])
    lines = [g for g in lines if len(g) <= 3]
    if not lines:
        return None
    g = lines[0]
    line = np.median(part[g[-1], a:c].reshape(-1, 3), 0)
    t0, t1 = g[-1] + 2, int(g[-1] + h * 0.06)
    zone = part[t0:t1, a:int(x0 + w * 0.4)].reshape(-1, 3)
    warm = zone[(zone.mean(1) > 120) & (zone[:, 0] - zone[:, 2] > 40)]
    if len(warm) < 15:
        return None
    return {"style": "key", "color": [240, 176, 72], "line": [int(v) for v in line]}


def erase_ongoing(out, lay):
    on = lay.get("ongoing")
    if not on or on.get("style") == "key":
        return out
    x0, y0, x1, y1 = lay["frame"]
    w = x1 - x0
    a, c = int(x0 + w * 0.02), int(x1 - w * 0.02)
    t0 = int(on["y"] - on["t"] / 2 - 2)
    t1 = int(on["y"] + on["t"] / 2 + 3)
    above = out[max(0, t0 - 4):t0, a:c].reshape(-1, 3)
    below = out[t1:t1 + 4, a:c].reshape(-1, 3)
    pool = np.concatenate([above, below])
    lum = pool.mean(1)
    fill = np.median(pool[lum <= np.percentile(lum, 60)], 0).astype(np.uint8)
    out[t0:t1, a:c] = fill
    return out


def circle_bottom(img, lay):
    x0, y0, x1, y1 = lay["frame"]
    w, h = x1 - x0, y1 - y0
    lum = lum_of(img)
    a = int(lay.get("title_right", x1 - w * 0.2)) + 2
    c = int(x1 - 2)
    top = int(lay.get("ptop") or lay["title"][1])
    last = None
    for y in range(max(0, top - int(h * 0.04)), int(top + h * 0.12)):
        if (lum[y, a:c] > 190).sum() >= 2:
            last = y
        elif last is not None and y - last > 3:
            break
    return last


def find_split(img, lay, need_tab=True):
    x0, y0, x1, y1 = lay["frame"]
    w, h = x1 - x0, y1 - y0
    if not lay.get("rule"):
        return None
    lum = lum_of(img)
    a, c = int(x0 + w * 0.12), int(x1 - w * 0.06)
    start, end = int(lay["rule"] + h * 0.06), int(y1 - h * 0.08)
    flags = [(lum[y, a:c] > 150).mean() > 0.85 for y in range(start, end)]
    runs = []
    begin = None
    for k, f in enumerate(flags + [False]):
        if f and begin is None:
            begin = k
        elif not f and begin is not None:
            if k - begin >= 2:
                runs.append((start + begin, start + k))
            begin = None
    if not runs:
        return None
    tab = lum[int(lay["rule"] + 3):int(lay["rule"] + h * 0.1), int(x0 + w * 0.02):int(x0 + w * 0.085)]
    if need_tab and (tab.size == 0 or (tab > 150).mean() < 0.12):
        return None
    return [runs[0][0], runs[0][1]]


def find_combo(img, lay, split):
    x0, y0, x1, y1 = lay["frame"]
    w, h = x1 - x0, y1 - y0
    g0, g1 = split
    part = img.astype(np.int16)
    t, d = int(g1 + 2), int(min(y1, g1 + h * 0.12))
    a, c = int(x0), int(x0 + w * 0.45)
    sub = part[t:d, a:c]
    red = (sub[..., 0] > 150) & (sub[..., 1] < 110) & (sub[..., 0] - sub[..., 2] > 60)
    if red.sum() < 20:
        return None
    ys, xs = np.where(red)
    color = np.median(sub[red], 0)
    return {
        "split": split,
        "badge": [a + int(xs.min()), t + int(ys.min()), a + int(xs.max()) + 1, t + int(ys.max()) + 1],
        "color": [int(v) for v in color],
    }


def clean_combo(img, lay, color, extra):
    out = img.copy()
    lum = lum_of(img)
    x0, y0, x1, y1 = lay["frame"]
    w, h = x1 - x0, y1 - y0
    g0, g1 = lay["combo"]["split"]
    bx0, by0, bx1, by1 = lay["combo"]["badge"]
    rule = lay["rule"]
    top = min(int(lay["title"][1]), panel_top(img, lay))
    mid = int(rule - h * 0.055)
    flat_fill(out, lum, [x0 + w * 0.03, top, lay.get("title_right", x1 - w * 0.2), mid], color, extra)
    flat_fill(out, lum, [x0 + w * 0.03, mid, x1 - w * 0.03, g0 - 1], color, extra)
    sub = img[int(g1 + 2):int(by1), int(bx1 + w * 0.05):int(x1 - w * 0.03)].reshape(-1, 3)
    if len(sub):
        dark = sub[sub.mean(1) < np.percentile(sub.mean(1), 40) + 1]
        lower = np.median(dark, 0).astype(np.uint8)
    else:
        lower = color
    flat_fill(out, lum, [bx1 + w * 0.02, g1 + 2, x1 - w * 0.03, by1 + 1], lower, extra)
    flat_fill(out, lum, [x0 + w * 0.03, by1 + 1, x1 - w * 0.03, y1 - 1], lower, extra, corners=int(w * 0.05))
    lay["combo"]["lower"] = [int(v) for v in lower]
    out = clean_band(out, lay)
    return out


def clean_split(img, lay, color, extra):
    out = img.copy()
    lum = lum_of(img)
    x0, y0, x1, y1 = lay["frame"]
    w, h = x1 - x0, y1 - y0
    g0, g1 = lay["split"]
    rule = lay["rule"]
    tb = lay["title"]
    flat_fill(out, lum, [x0 + w * 0.03, tb[1], x1 - w * 0.03, rule + 3], color, extra)
    flat_fill(out, lum, [x0 + w * 0.095, rule + 3, x1 - w * 0.03, g0 - 1], color, extra)
    flat_fill(out, lum, [x0 + w * 0.095, g1 + 1, x1 - w * 0.03, y1 - 1], color, extra, corners=int(w * 0.05))
    tabs = []
    for top, bottom in ((rule + 2, g0), (g1, y1 - 2)):
        a, c = int(x0 + w * 0.012), int(x0 + w * 0.095)
        t, d = int(top), int(bottom)
        sub = (lum[t:d, a:c] > 140).astype(np.uint8)
        n, lab, stats, _ = cv2.connectedComponentsWithStats(sub, connectivity=8)
        text = np.zeros(sub.shape, bool)
        frame = np.zeros(sub.shape, bool)
        for i in range(1, n):
            x, y, bw, bh, area = stats[i]
            if bh > h * 0.05 or bw > w * 0.05:
                frame |= lab == i
            else:
                text |= lab == i
        if not text.any():
            continue
        ys, xs = np.where(text)
        tabs.append([a + int(xs.min()), t + int(ys.min()), a + int(xs.max()) + 1, t + int(ys.max()) + 1])
        grown = cv2.dilate(text.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
        grown &= ~(cv2.dilate(frame.astype(np.uint8), np.ones((2, 2), np.uint8)) > 0)
        view = out[t:d, a:c]
        view[grown] = color
    lay["tabs"] = tabs
    out = clean_band(out, lay)
    if lay.get("pill"):
        out = clean_pill(out, lay["pill"])
    return out


def clean(img, lay):
    split = lay.get("split") or (lay.get("combo") or {}).get("split")
    bx = lay.get("body") or lay["title"]
    sub = lum_of(img)[int(bx[1]):int(bx[3]), int(bx[0]):int(bx[2])]
    low = sub[sub < np.percentile(sub, 60)]
    if lay.get("fire"):
        return clean_inpaint(img, lay)
    if not split and (np.median(sub) > 70 or (len(low) and low.std() > 9.5)):
        return clean_inpaint(img, lay)
    out = img.copy()
    lum = lum_of(img)
    x0, y0, x1, y1 = lay["frame"]
    w, h = x1 - x0, y1 - y0
    bx = lay.get("body") or lay["title"]
    region = img[int(bx[1]):int(bx[3]), int(bx[0]):int(bx[2])].reshape(-1, 3)
    rlum = region.mean(1)
    dark = region[rlum < np.percentile(rlum, 40) + 1]
    color = np.median(dark, 0).astype(np.uint8) if len(dark) else np.array([20, 26, 38], np.uint8)
    panel = float(np.median(rlum))
    thr = min(200, panel + 45)
    extra = np.zeros(lum.shape, bool)
    if lay.get("pill"):
        p0, p1, p2, p3 = lay["pill"]
        extra[int(p1 - 4):int(p3 + 3), int(p0 - w * 0.06):int(x1)] = True
    if lay.get("rule"):
        r = int(round(lay["rule"]))
        bright = lum > panel + 45
        for y in range(r - 3, r + 4):
            row = bright[y, int(x0 + w * 0.1):int(x1 - w * 0.25)]
            if row.size and row.mean() > 0.35:
                extra[y, int(x0):int(x1)] |= bright[y, int(x0):int(x1)]
    if lay.get("combo"):
        return clean_combo(img, lay, color, extra), thr
    if lay.get("split"):
        return clean_split(img, lay, color, extra), thr
    tb = lay["title"]
    top = min(int(tb[1]), panel_top(img, lay))
    split = int((lay["rule"] or tb[3]) - h * 0.055)
    cb = None if lay.get("pill") else circle_bottom(img, lay)
    if cb and cb + 2 > split and cb < (lay["rule"] or tb[3]) - 2:
        split = cb + 2
    right_upper = lay.get("title_right", x1 - w * 0.2)
    left = x0 + w * 0.03
    right = x1 - w * 0.03
    if top < split:
        flat_fill(out, lum, [left, top, right_upper, split], color, extra)
    flat_fill(out, lum, [left, max(top, split), right, y1 - 1], color, extra, corners=int(w * 0.05))
    out = clean_band(out, lay)
    if lay.get("pill"):
        out = clean_pill(out, lay["pill"])
    return out, thr


def clean_inpaint(img, lay):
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
    ptop = min(lay["title"][1], panel_top(img, lay))
    boxes.append(([x0 + w * 0.03, ptop, lay.get("title_right", x1 - w * 0.2), lay["title"][1]], thr))
    boxes.append(([x0 + w * 0.03, lay["title"][1], x1 - w * 0.03, y1 - 2], thr))
    if lay.get("guess") and lay.get("body"):
        boxes.append(([lay["title"][0], lay["title"][1], lay["body"][2], lay["body"][3]], thr))
    tb = lay["title"]
    split = (lay["rule"] or tb[3]) - h * 0.055
    if tb[1] < split:
        boxes.append(([tb[0], tb[1], lay.get("title_right", tb[2]), split], thr))
        boxes.append(([tb[0], split, tb[2], tb[3]], thr))
    else:
        boxes.append((tb, thr))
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
    pa, pb = int((x0 + w * 0.03) * S), int((x1 - w * 0.03) * S)
    pt, pd = int(lay["title"][1] * S), int((y1 - 2) * S)
    part = big[pt:pd, pa:pb].astype(np.int16)
    whites = (part.min(2) > 175) & ((part.max(2) - part.min(2)) < 55)
    extra = np.zeros(lum.shape, np.uint8)
    extra[pt:pd, pa:pb] = whites.astype(np.uint8) * 255
    if lay.get("rule"):
        r = int(lay["rule"] * S)
        extra[r - 2 * S:r + 3 * S, :] = 0
    if lay.get("pill"):
        p0, p1, p2, p3 = lay["pill"]
        extra[int((p1 - 4) * S):int((p3 + 3) * S), int((p0 - w * 0.06) * S):] = 0
    cx0 = int(min(lay.get("title_right", x1 - w * 0.18), x1 - w * 0.12) * S)
    cy1 = int((lay["title"][1] + h * 0.05) * S)
    cb = None if lay.get("pill") else circle_bottom(img, lay)
    if cb:
        cy1 = max(cy1, int((cb + 2) * S))
    extra[:cy1, cx0:] = 0
    mask[:cy1, cx0:] = 0
    if lay.get("fire"):
        keep = np.zeros_like(mask)
        tb = lay["title"]
        keep[int(tb[1] * S):int(tb[3] * S), :] = 255
        if lay.get("footer"):
            fx = lay["footer"]
            keep[int((fx[1] - 2) * S):int((fx[3] + 2) * S), int(fx[0] * S):int(fx[2] * S)] = 255
        mask = (mask & keep) | extra
        fa, fb = int((x0 + w * 0.03) * S), int((x0 + w * 0.13) * S)
        mask[int(tb[1] * S):int(tb[3] * S), fa:fb] = 255
        region[int(tb[1] * S):int(tb[3] * S), fa:fb] = 255
    mask = mask | extra
    region = region | extra
    k = max(3, int(S * 4.2)) | 1
    mask = cv2.dilate(mask, np.ones((k, k), np.uint8)) & region
    out = cv2.inpaint(big, mask, max(3, S * 2), cv2.INPAINT_TELEA)
    small = cv2.resize(out, (w0, h0), interpolation=cv2.INTER_AREA)
    alpha = cv2.resize(mask, (w0, h0), interpolation=cv2.INTER_AREA).astype(np.float32) / 255.0
    alpha = np.clip(alpha * 1.6, 0, 1)[..., None]
    result = (img.astype(np.float32) * (1 - alpha) + small.astype(np.float32) * alpha).round().astype(np.uint8)
    result = fire_band(result, lay) if lay.get("fire") else clean_band(result, lay)
    if lay.get("pill"):
        result = clean_pill(result, lay["pill"])
    return result, thr


def fire_band(img, lay):
    x0, y0, x1, y1 = lay["frame"]
    w, h = x1 - x0, y1 - y0
    b0, b1 = lay.get("band") or (y0 + h * 0.2, y0 + h * 0.42)
    a, c = int(x0 + w * 0.025), int(x0 + w * 0.155)
    t, d = int(b0 - h * 0.02), int(min(b1 + h * 0.08, y0 + h * 0.52))
    S = 4
    part = cv2.resize(img[t:d, a:c], ((c - a) * S, (d - t) * S), interpolation=cv2.INTER_LANCZOS4)
    q = part.astype(np.int16)
    mask = ((q.min(2) > 150) & ((q.max(2) - q.min(2)) < 80)).astype(np.uint8) * 255
    mask = cv2.dilate(mask, np.ones((15, 15), np.uint8))
    fixed = cv2.inpaint(part, mask, 10, cv2.INPAINT_TELEA)
    out = img.copy()
    out[t:d, a:c] = cv2.resize(fixed, (c - a, d - t), interpolation=cv2.INTER_AREA)
    lay["band"] = [int(b0), int(d)]
    return out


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


KEEP_ORIGINAL = {
    "images/cards/Angel/angelus_scourge_of_europe.webp",
    "images/cards/Raptors/eviscerate.webp",
    "images/cards/Raptors/eaten_alive.webp",
    "images/cards/Raptors/working_things_out.webp",
}
FIRE_CARDS = {
    f"images/cards/LizSherman/{name}.webp"
    for name in ("burning_barrier", "fireball", "flame_lash", "incinerate", "pyrotechnics", "searing_clarity")
}
KEEP_PILL = {"images/cards/Harry Houdini/and_the_beautiful_bess.webp"}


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
        img = np.array(Image.open(os.path.join(PUB, rel)).convert("RGB"))
        if card["heroId"] == "deadpool":
            if rel.endswith("/cover.webp"):
                continue
            H, W = img.shape[:2]
            x0, y0, x1, y1 = round(W * 0.044), round(H * 0.032), round(W * 0.952), round(H * 0.966)
            w, h = x1 - x0, y1 - y0
            rule = round(y0 + h * 0.7)
            layout[rel] = {
                "manual": True,
                "frame": [x0, y0, x1, y1],
                "title": [round(x0 + w * 0.058, 1), round(y0 + h * 0.62), round(x1 - w * 0.05, 1), rule - 2],
                "rule": rule,
                "body": [round(x0 + w * 0.058, 1), rule + 3, round(x1 - w * 0.045, 1), round(y1 - h * 0.05, 1)],
                "color": [246, 246, 246],
                "size": [img.shape[1], img.shape[0]],
            }
            target = os.path.join(OUT, os.path.relpath(rel, "images/cards"))
            os.makedirs(os.path.dirname(target), exist_ok=True)
            Image.fromarray(img).save(target, quality=96, method=6)
            continue
        if rel in KEEP_ORIGINAL:
            if rel in layout:
                target = os.path.join(OUT, os.path.relpath(rel, "images/cards"))
                Image.fromarray(img).save(target, quality=96, method=6)
            continue
        lay = detect(img, card["heroId"] in ("harry-houdini", "the-genie"))
        if not lay:
            layout.pop(rel, None)
            continue
        lay.pop("combo", None)
        if card["heroId"] == "shakespeare":
            blue_rule(img, lay)
        if rel in FIRE_CARDS:
            lay["fire"] = True
        if rel.endswith(("Achilles/test_for_weakness.webp", "BloodyMary/bloody_requiem.webp", "Sun Wukong/ruyi_jingu_bang.webp")):
            sp = find_split(img, lay, False)
            combo = find_combo(img, lay, sp) if sp else None
            if combo:
                lay["combo"] = combo
        if "/Loki/trick_" in rel:
            split = find_split(img, lay)
            if split:
                lay["split"] = split
        if lay.get("rule"):
            fx0, fy0, fx1, fy1 = lay["frame"]
            fw = fx1 - fx0
            lm = lum_of(img)
            r0 = int(lay["rule"])
            best, bestv = r0, 0.0
            for yy in range(r0 - 8, r0 + 9):
                v = (lm[yy, int(fx0 + fw * 0.1):int(fx1 - fw * 0.25)] > 150).mean()
                if v > bestv:
                    best, bestv = yy, v
            if bestv > 0.5 and abs(best - r0) > 2:
                lay["rule"] = best
        if lay.get("title"):
            lay["ptop"] = int(panel_top(img, lay))
        lay.pop("ongoing", None)
        lay.pop("bar", None)
        bar = find_bar(img, lay) if lay.get("rule") else None
        if bar:
            lay["bar"] = bar
            fh = lay["frame"][3] - lay["frame"][1]
            if lay.get("footer"):
                f = lay["footer"]
                lay["footer"] = [f[0], round(bar["top"] - fh * 0.052, 1), f[2], round(bar["top"] - fh * 0.012, 1)]
        on = find_ongoing(img, lay)
        if on and not (bar and on["y"] >= bar["top"] - 3):
            lay["ongoing"] = on
        elif card["heroId"] in KEY_ONGOING:
            on = find_ongoing_key(img, lay)
            if on:
                lay["ongoing"] = on
        out, thr = clean(img, lay)
        if card["heroId"] == "shakespeare":
            out = band_whiteout(out, lay)
        if rel in KEEP_PILL and lay.get("pill"):
            p0, p1, p2, p3 = [int(round(v)) for v in lay["pill"]]
            out[p1 - 4:p3 + 4, p0 - 8:p2 + 8] = img[p1 - 4:p3 + 4, p0 - 8:p2 + 8]
        out = erase_ongoing(out, lay)
        out = restore_bar(out, img, lay)
        fx0, fy0, fx1, fy1 = [int(v) for v in lay["frame"]]
        low = img.shape[0] - 1 - fy0
        if fy1 < low - 6:
            end = img.shape[0] - max(3, fy0 // 3)
            zone = out[fy1 + 3:end, fx0 + 4:fx1 - 4]
            if zone.size:
                cream = np.median(zone.reshape(-1, 3), 0).astype(np.uint8)
                out[fy1 + 3:end, fx0 + 4:fx1 - 4] = cream
        target = os.path.join(OUT, os.path.relpath(rel, "images/cards"))
        os.makedirs(os.path.dirname(target), exist_ok=True)
        Image.fromarray(out).save(target, quality=96, method=6)
        lay["color"] = text_color(img, lay["title"], thr)
        lay["size"] = [img.shape[1], img.shape[0]]
        layout[rel] = {k: (round(v, 1) if isinstance(v, float) else [round(x, 1) if isinstance(x, float) else x for x in v] if isinstance(v, list) else v) for k, v in lay.items()}
    os.makedirs(os.path.dirname(path), exist_ok=True)
    json.dump(layout, open(path, "w"), indent=0, sort_keys=True)
    if not only or "winter-soldier" in only:
        subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "star.py")], check=True)


main()
