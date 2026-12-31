import numpy as np
import cv2


def lum_of(img):
    return cv2.cvtColor(img, cv2.COLOR_RGB2GRAY).astype(np.int16)


def card_frame(lum):
    h, w = lum.shape
    rows = lum[h // 2]
    cols = lum[:, w // 2]
    edge = int(np.median(np.concatenate([lum[2, :], lum[-3, :], lum[:, 2], lum[:, -3]])))

    def first(arr, rev=False):
        idx = range(len(arr) - 1, -1, -1) if rev else range(len(arr))
        for i in idx:
            seg = arr[i:i + 4] if not rev else arr[max(0, i - 3):i + 1]
            if np.all(np.abs(seg - edge) > 25):
                return i
        return len(arr) - 1 if rev else 0

    lefts, rights = [], []
    for fy in (0.72, 0.8, 0.86):
        row = lum[int(h * fy)]
        lefts.append(first(row))
        rights.append(first(row, True))
    left, right = int(np.median(lefts)), int(np.median(rights))
    tops, bottoms = [], []
    for fx in (0.3, 0.5, 0.8, 0.9):
        col = lum[:, int(w * fx)]
        tops.append(first(col))
        bottoms.append(first(col, True))
    top = int(np.median(tops))
    bottom = int(min(bottoms))
    if bottom > h * 0.9 and top > h - 1 - bottom + 6:
        top = h - 1 - bottom
    if bottom < h - 1 - top - 4:
        gap = lum[bottom + 2:h - 1 - top - 1, int(w * 0.3):int(w * 0.7)]
        if gap.size and np.median(gap) < edge - 40:
            bottom = h - 1 - top
    return left, top, right, bottom


def rule_row(lum, frame):
    x0, y0, x1, y1 = frame
    w, h = x1 - x0, y1 - y0
    a, b = x0 + int(w * 0.12), x0 + int(w * 0.85)
    side = x0 + int(w * 0.025)
    right = slice(x0 + int(w * 0.72), x0 + int(w * 0.9))
    rows = [
        y
        for y in range(y0 + int(h * 0.5), y0 + int(h * 0.9))
        if np.mean(lum[y, a:b] > 110) >= 0.8
    ]
    groups = []
    for y in rows:
        if groups and y - groups[-1][-1] <= 1:
            groups[-1].append(y)
        else:
            groups.append([y])
    good = []
    for group in groups:
        if len(group) > 4:
            continue
        if any(lum[y, side] > 120 for y in group):
            continue
        if max(np.mean(lum[y, x0 + int(w * 0.07):x0 + int(w * 0.2)] > 110) for y in group) < 0.8:
            continue
        top = group[0]
        if np.mean(lum[top - 3, a:b] > 140) > 0.5:
            continue
        if np.median(lum[top - int(h * 0.03):top - 2, right]) > 90:
            continue
        good.append(group)
    if not good:
        return None
    first = good[0]
    if len(first) >= 3 and len(good) > 1:
        nxt = good[1]
        if len(nxt) <= 2 and h * 0.06 < nxt[0] - first[-1] < h * 0.13:
            return nxt[len(nxt) // 2]
    return first[len(first) // 2]


def panel_edge(lum, frame):
    x0, y0, x1, y1 = frame
    w, h = x1 - x0, y1 - y0
    a, b = x0 + int(w * 0.12), x0 + int(w * 0.6)
    for y in range(y0 + int(h * 0.5), y0 + int(h * 0.85)):
        row = np.maximum(lum[y, a:b], lum[y + 1, a:b])
        below = lum[y + 4:y + int(h * 0.03), a:b]
        if np.mean(row > 110) > 0.9 and np.median(below) < 80:
            return y + 1
    a2, b2 = x0 + int(w * 0.05), x1 - int(w * 0.05)
    for y in range(y0 + int(h * 0.5), y0 + int(h * 0.85)):
        row = np.maximum(lum[y, a2:b2], lum[y + 1, a2:b2])
        below = lum[y + 4:y + int(h * 0.03), a:b]
        if np.mean(row > 110) > 0.6 and np.median(below) < 60:
            return y + 1
    return None


def longest_run(flags):
    best = cur = 0
    for f in flags:
        cur = cur + 1 if f else 0
        best = max(best, cur)
    return best


def title_top(lum, frame, rule):
    x0, y0, x1, y1 = frame
    w, h = x1 - x0, y1 - y0
    a, b = x0 + int(w * 0.05), x0 + int(w * 0.6)
    top = rule - int(h * 0.078)
    panel = np.median(lum[rule + 3:rule + int(h * 0.04), a:b])
    for y in range(top, rule - int(h * 0.2), -1):
        row = lum[y, a:b]
        if np.mean(row > 140) > 0.85:
            break
        if np.mean((np.abs(row - panel) > 22) & (row < 140)) > 0.45:
            break
        if longest_run(lum[y, a:x1 - int(w * 0.15)] > 140) > w * 0.18:
            break
        top = y
    return top


def panel_top(lum, frame, rule):
    x0, y0, x1, y1 = frame
    w, h = x1 - x0, y1 - y0
    a, b = x0 + int(w * 0.08), x0 + int(w * 0.55)
    base = np.median(lum[rule + 4:rule + int(h * 0.05), a:b])
    y = rule - 2
    limit = rule - int(h * 0.16)
    run_top = rule
    while y > limit:
        row = lum[y, a:b]
        dark = np.mean(np.abs(row - base) < 30) > 0.55 or np.mean(row > 150) > 0.05
        if not dark:
            break
        run_top = y
        y -= 1
    return run_top


def band_range(lum, frame):
    x0, y0, x1, y1 = frame
    w, h = x1 - x0, y1 - y0
    sx = slice(x0 + int(w * 0.02), x0 + int(w * 0.045))
    tx = slice(x0 + int(w * 0.05), x0 + int(w * 0.15))
    start = None
    for y in range(y0 + int(h * 0.12), y0 + int(h * 0.4)):
        strip = lum[y, sx]
        if np.median(strip) < 70 and np.ptp(strip) < 25:
            text = lum[y, tx]
            if np.median(text) < 70:
                start = y
                break
    if start is None:
        return None
    color = np.median(lum[start:start + 4, sx])
    end = start
    misses = 0
    for y in range(start, y0 + int(h * 0.8)):
        strip = lum[y, sx]
        if np.all(strip < max(75, color + 30)):
            end = y
            misses = 0
        else:
            misses += 1
            if misses > 2:
                break
    return [start, end]


def boost_circle(lum, frame, rule):
    x0, y0, x1, y1 = frame
    w, h = x1 - x0, y1 - y0
    best = None
    for y in range(rule - int(h * 0.2), rule):
        row = lum[y, x0 + int(w * 0.75):x1 - 2]
        bright = np.where(row > 170)[0]
        if len(bright) and best is None:
            best = y
    return best


def detect(img, has_pill=False):
    lum = lum_of(img)
    frame = card_frame(lum)
    x0, y0, x1, y1 = frame
    w, h = x1 - x0, y1 - y0
    rule = rule_row(lum, frame)
    guess = False
    if rule is None:
        edge = panel_edge(lum, frame)
        if edge is None:
            return None
        rule = int(edge + h * 0.098)
        guess = True
    top = panel_top(lum, frame, rule)
    band = band_range(lum, frame)
    lay = {
        "frame": [x0, y0, x1, y1],
        "rule": rule,
        "panel": top,
        "band": band,
    }
    if guess:
        lay["guess"] = True
    title_h = rule - top
    lay["title"] = [x0 + w * 0.055, title_top(lum, frame, rule), x1 - w * 0.03, rule - 2]
    lay["title_right"] = x1 - w * 0.2
    lay["body"] = [x0 + w * 0.055, rule + 3, x1 - w * 0.03, y1 - h * 0.045]
    lay["footer"] = [x0 + w * 0.55, y1 - h * 0.05, x1 - w * 0.02, y1 - h * 0.012]
    pill = find_pill(lum, frame, rule - int(h * 0.09)) if has_pill else None
    if pill and pill[3] - pill[1] > h * 0.03 and pill[2] - pill[0] > w * 0.2:
        lay["pill"] = pill
    return lay


def find_pill(lum, frame, top):
    x0, y0, x1, y1 = frame
    w, h = x1 - x0, y1 - y0
    cx = x0 + int(w * 0.62)
    span = slice(cx - int(w * 0.04), cx + int(w * 0.08))
    rows = [
        y
        for y in range(top - int(h * 0.14), top + int(h * 0.06))
        if np.mean(lum[y, span] > 150) > 0.9
    ]
    groups = []
    for y in rows:
        if groups and y - groups[-1][-1] <= 1:
            groups[-1].append(y)
        else:
            groups.append([y])
    for g1, g2 in zip(groups, groups[1:]):
        upper, lower = g1[-1] + 1, g2[0] - 1
        gap = lower - upper
        if not (h * 0.035 <= gap <= h * 0.1) or len(g1) > 3:
            continue
        inside = lum[upper + 1:lower, cx - int(w * 0.04):cx + int(w * 0.08)]
        if np.mean(inside < 110) < 0.3:
            continue
        row = lum[g1[0]]
        left = cx
        while left > x0 + 2 and row[left - 1] > 140:
            left -= 1
        if left < x0 + w * 0.15:
            continue
        right = x1 - int(w * 0.165)
        if right - left < w * 0.2:
            continue
        return [left + int(w * 0.012), upper + 1, right - 1, lower]
    return None
