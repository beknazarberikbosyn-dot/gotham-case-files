"""The cast of Hosigawa. Each character has its own proportions, silhouette,
head sculpt, outfit and manner of walking."""

import math

from geo import (PI, TAU, Model, add, sub, mul, cross, norm, lerp, lerp3, clamp, smooth, gauss,
                 spline, samples, loft, tube, bezier, ellipsoid, slab)
from body import Humanoid, FRONT, tone


# ================================================================ shared pieces
def rows(hip, waist, chest, shoulder, neck=0.052, e=2.5, trap=0.098, belly=None):
    """Torso cross-sections. Each argument is (half width, front depth, back depth)."""
    hw, hf, hb = hip
    ww, wf, wb = waist
    cw, cf, cb = chest
    sw, sf, sb = shoulder
    mid = belly or ((hw + ww) / 2, (hf + wf) / 2, (hb + wb) / 2)
    return [(-0.15, hw * 0.55, hf * 0.55, hb * 0.6, 0.0, 2.1),
            (-0.07, hw * 0.95, hf * 0.9, hb * 0.97, 0.0, 2.3),
            (0.05, hw, hf, hb, 0.0, e),
            (0.17, mid[0], mid[1], mid[2], 0.0, e),
            (0.30, ww, wf, wb, 0.0, e),
            (0.54, (ww + cw) / 2, (wf + cf) / 2 + 0.004, (wb + cb) / 2 + 0.004, 0.0, e + 0.15),
            (0.76, cw, cf, cb, 0.0, e + 0.25),
            (0.93, sw, sf, sb, -0.005, e + 0.15),
            (1.02, sw * 0.83, sf * 0.78, sb * 0.84, -0.006, 2.3),
            (1.08, trap, neck * 1.15, neck * 1.3, -0.005, 2.0),
            (1.13, neck, neck * 0.9, neck, -0.002, 2.0)]


def box(H, name, c, half, color, bone, power=7.0, ink=0.6, unlit=False):
    v, f = ellipsoid(c, half[0], half[1], half[2], 16, 10, power=power)
    H.m.add(name, v, f, H.m.mat(color, unlit=unlit), bone, ink=ink)


def rope(H, name, pts, r, color, bone=None, ink=0.35, seg=7):
    radii = r if isinstance(r, list) else [r] * len(pts)
    v, f = tube(pts, radii, seg, ref=(0.0, 0.0, 1.0))
    H.m.add(name, v, f, H.m.mat(color), bone or H.torso_w, ink=ink)


def neck_ring(H, name, color, y0, y1, r0, r1, gap=0.5, dip=0.02, th=0.005, zc=-0.004, bone=None):
    """A collar standing around the neck, open at the throat."""
    def surf(u, v, o):
        g = gap * (0.35 + 0.65 * v)
        a = FRONT + g + u * (TAU - 2 * g)
        r = lerp(r0, r1, v) + o
        front = max(0.0, math.sin(a))
        y = lerp(y0, y1, v) - dip * front ** 2 * (0.4 + v)
        return (math.cos(a) * r, y, zc + math.sin(a) * r * (1.0 if math.sin(a) > 0 else 0.95))

    v, f, _, _ = slab(surf, 3, 22, 0.0, th)
    H.m.add(name, v, f, H.m.mat(color), bone or [('chest', 0.9), ('neck', 0.1)], ink=0.8)


def shirt_v(H, color, y_bot, y_top, half=0.062, off=0.004):
    H.front('shirtV', y_bot, y_top, lambda v: -(0.006 + half * v ** 0.9), lambda v: 0.006 + half * v ** 0.9, off, color,
            rows=14, cols=8, ink=0.45)


def shirt_collar(H, color, y_top, spread=0.03, drop=0.062, off=0.012):
    H.both('collarPt', y_top - drop, y_top + 0.004,
           lambda v: lerp(0.036 + spread * 0.5, 0.012, v), lambda v: lerp(0.042 + spread * 0.5, 0.05 + spread, v ** 0.8),
           off, color, rows=6, cols=4)


def tie(H, color, y_bot, y_top, w=0.027, off=0.010, skew=0.0):
    def half(v):
        return w * min(1.0, v / 0.13) * (1 - 0.62 * clamp((v - 0.13) / 0.87))
    s = lambda v: skew * (1 - v)
    H.front('tie', y_bot, y_top - 0.018, lambda v: s(v) - half(v) - 0.001, lambda v: s(v) + half(v) + 0.001, off, color, rows=14, cols=4)
    c = (0.0, y_top - 0.018, H.front_z(0.0, y_top - 0.018) + off + 0.004)
    v, f = ellipsoid(c, 0.017, 0.015, 0.009, 12, 8, power=3.0)
    H.m.add('knot', v, f, H.m.mat(color), H.torso_w, ink=0.5)


def lapels(H, color, y_bot, y_top, half=0.062, width=0.058, off=0.014, notch=True):
    def xi(v):
        yv = lerp(y_bot - 0.012, y_top, v)
        k = clamp((yv - y_bot) / (y_top - y_bot))
        return 0.002 + half * k ** 0.9

    def wid(v):
        if v < 0.68:
            w = width * smooth(v / 0.68) ** 0.8
        elif notch and v < 0.80:
            w = width * lerp(1.0, 0.42, smooth((v - 0.68) / 0.07)) if v < 0.75 else width * lerp(0.42, 0.78, smooth((v - 0.75) / 0.05))
        else:
            w = width * lerp(0.78, 0.30, smooth((v - 0.80) / 0.20))
        return w + 0.004

    H.both('lapel', y_bot - 0.012, y_top + 0.012, xi, lambda v: xi(v) + wid(v), off, color, rows=22, cols=5, th=0.006)


def belt(H, color, t0, t1, off=0.012, buckle=None):
    y0, y1 = H.pel + t0 * H.T, H.pel + t1 * H.T
    H.band('belt', y0, y1, color, off=off, th=0.006)
    if buckle:
        y = (y0 + y1) / 2
        z = H.front_z(0.0, y) + off + 0.008
        box(H, 'buckle', (0.0, y, z), (0.028, (y1 - y0) * 0.66, 0.006), buckle, H.torso_w)
        box(H, 'buckleIn', (0.0, y, z + 0.004), (0.016, (y1 - y0) * 0.36, 0.005), tone(color, -0.2), H.torso_w, ink=0.2)


def pockets(H, color, t, x=0.085, w=0.05, h=0.016, off=0.008, slope=0.0):
    y = H.pel + t * H.T
    for side in (-1, 1):
        H.front('flap', y - h, y, lambda v, side=side: side * x - w / 2, lambda v, side=side: side * x + w / 2, off, color,
                rows=2, cols=5, surf_z=H.front_z)


def seam(H, color, y_bot, y_top, x=0.0, w=0.0035, off=0.0065, name='seam'):
    H.front(name, y_bot, y_top, lambda v: x - w, lambda v: x + w, off, color, th=0.002, rows=14, cols=1, ink=0.1)


def vest_wrap(H, color, t0, t1, gap=0.34, off=0.008, stripe=None, stripe_at=(0.22, 0.34)):
    def make(name, y0, y1, o, col, ink):
        def surf(u, v, oo):
            y = lerp(y0, y1, v)
            rx = H.prof(y)[0]
            x0 = 0.035 + 0.03 * clamp((y - H.pel - 0.6 * H.T) / (0.4 * H.T))
            g = math.acos(clamp(x0 / rx, 0, 0.98))
            g = max(0.12, (PI / 2 - g) * gap * 2.4)
            a = FRONT + g + u * (TAU - 2 * g)
            return H.torso_pt(y, a, oo)

        v, f, _, keep = slab(surf, 10 if y1 - y0 > 0.1 else 1, 26, o, 0.005, back=False)
        H.m.add(name, v, f, H.m.mat(col, soft=name != 'vest'), H.torso_w, ink=ink, keep=keep)

    make('vest', H.pel + t0 * H.T, H.pel + t1 * H.T, off, color, 0.8)
    if stripe:
        for t in stripe_at:
            y = H.pel + t * H.T
            make('stripe', y, y + 0.028, off + 0.004, stripe, 0.15)


def face_tape(H, name, fn, color, off, th=0.0015, rows_=2, cols=14, closed=False, unlit=False, ink=0.0):
    """Painted detail on a mask: fn(u, v) -> (az, el); off: fn(az, el) -> lift."""
    def surf(u, v, o):
        az, el = fn(u, v)
        return H.head_pt(az, el, off(az, el) + o)

    v, f, _, keep = slab(surf, rows_, cols, 0.0, th, closed_u=closed, back=False, rim=False)
    H.m.add(name, v, f, H.m.mat(color, unlit=unlit, soft=True), 'head', ink=ink, keep=keep)


def oval(az, el, rx, ry):
    return lambda u, v: (az + math.cos(u * TAU) * rx * max(v, 0.04), el + math.sin(u * TAU) * ry * max(v, 0.04))


def mask_plate(H, color, lift, el0=-1.02, el1=0.72, width=1.2, unlit=False):
    def surf(u, v, o):
        el = lerp(el0, el1, v)
        mid, half = (el0 + el1) / 2, (el1 - el0) / 2
        aw = width * max(0.05, 1 - abs((el - mid) / half) ** 2.6) ** 0.5
        az = (u * 2 - 1) * aw
        return H.head_pt(az, el, lift(az, el) + o)

    v, f, _, keep = slab(surf, 18, 24, 0.0, 0.005, back=False)
    H.m.add('mask', v, f, H.m.mat(color, soft=True, unlit=unlit), 'head', ink=0.75, keep=keep)


def side_hair(H, color, top=0.22, bottom=-0.38, from_az=1.25, thick=0.009):
    """Hair left around the sides and back (under hats, balding heads)."""
    def surf(u, v, o):
        az = from_az + u * (TAU - 2 * from_az)
        back = smooth((az - from_az) / 1.0) * smooth((TAU - from_az - az) / 1.0)
        el = lerp(lerp(top - 0.25, bottom, back), top, v)
        t = thick * (1 + 0.3 * math.sin(az * 17))
        return H.head_pt(az, el, 0.001 + (o / 1.0) * t)

    v, f, _, keep = slab(surf, 6, 26, 0.0, 1.0, back=False)
    H.m.add('sidehair', v, f, H.m.mat(color), 'head', ink=0.55, keep=keep)


def cap_hat(H, color, band, visor, badge=None, tall=0.55, y=0.40, flat=1.0, dome=1.1, tilt=0.06):
    y0 = H.hc[1] + H.rh * y
    H.revolve('cap', color, [(0.96, 0.0), (1.13, 0.01), (1.15, tall * 0.45), (dome * flat + 0.08, tall * 0.8), (dome * flat, tall), (0.62, tall + 0.1), (0.2, tall + 0.12)], y0, tilt=tilt)
    H.revolve('capband', band, [(1.10, 0.0), (1.175, 0.015), (1.19, 0.17), (1.12, 0.18)], y0, tilt=tilt, ink=0.4)
    H.visor(visor, y0 + 0.004, reach=0.55, drop=0.16, half=1.05)
    if badge:
        c = (0.0, y0 + H.rh * 0.3, H.hc[2] + H.rd * 1.19)
        v, f = ellipsoid(c, 0.016, 0.019, 0.006, 10, 7)
        H.m.add('badge', v, f, H.m.mat(badge), 'head', ink=0.3)


def hairline(front, side, back, temple=0.9):
    """Elevation of the hairline as a function of azimuth."""
    def f(az):
        a = abs(az)
        if a < temple:
            return front - (front - side) * 0.25 * (a / temple) ** 3
        if a < 1.9:
            k = smooth((a - temple) / (1.9 - temple))
            return lerp(front * 0.75 + side * 0.25, side, k)
        return lerp(side, back, smooth((a - 1.9) / 0.9))
    return f


def hang(H, color, from_az, el_top, y_end, flare=0.012, curl=0.012, thick=0.012, wave=0.0, name='hang', weight='head', n=26, back_extra=0.0):
    """Hair falling straight from a line around the head (bobs, long hair)."""
    top_off = 0.012

    def surf(u, v, o):
        az = from_az + u * (TAU - 2 * from_az)
        p = H.head_pt(az, el_top, top_off)
        edge = smooth(min(u, 1 - u) * 4.5)
        y = lerp(p[1], y_end + (1 - edge) ** 2 * 0.05, v)
        out = norm((p[0] - H.hc[0], 0.0, p[2] - H.hc[2]))
        k = flare * math.sin(v * PI * 0.62) - curl * smooth((v - 0.62) / 0.38) - (1 - edge) * 0.016 * v
        if wave:
            k += wave * math.sin(v * 13 + az * 3) * v
        lay = o * thick * (0.35 + 0.65 * math.sin(min(0.98, v * 0.9 + 0.06) * PI) ** 0.4)
        strand = 0.0025 * math.sin(az * 24) * v
        zb = -back_extra * v * max(0.0, -out[2])
        return (p[0] + out[0] * (k + lay + strand), y, p[2] + out[2] * (k + lay + strand) + zb)

    v, f, _, _ = slab(surf, 9, n, 0.0, 1.0)
    H.m.add(name, v, f, H.m.mat(color), weight, ink=0.75)


def epaulette(H, color, x, half=0.045, button=None):
    """A strap lying along the slope of the shoulder."""
    def surf(u, v, o):
        out = u * 2 - 1
        px = abs(x) + out * half
        y = H.sy + 0.12
        while y > H.sy - 0.1 and H.prof(y)[0] < px + 0.012:
            y -= 0.004
        z = -0.008 + (v - 0.5) * 0.05
        return (math.copysign(px, x), y + 0.004 + o, z)

    v, f, _, _ = slab(surf, 3, 8, 0.0, 0.009)
    H.m.add('epaulette', v, f, H.m.mat(color), 'chest', ink=0.6)
    if button:
        p = surf(0.2, 0.5, 0.012)
        v, f = ellipsoid(p, 0.008, 0.005, 0.008, 8, 5)
        H.m.add('epButton', v, f, H.m.mat(button), 'chest', ink=0.2)


def finish(H, **meta):
    H.meta = meta
    return H


# ================================================================ the cast
def spectre():
    H = Humanoid('spectre', h=1.78, head=(0.092, 0.122, 0.108), torso=0.515, sw=0.198, hw=0.09, arm=(0.318, 0.278),
                 stance=0.108, stoop=0.06, hand=1.02,
                 arm_r=(0.064, 0.054, 0.045, 0.045, 0.033), leg_r=(0.082, 0.066, 0.048, 0.05, 0.038),
                 torso_rows=rows((0.166, 0.112, 0.118), (0.148, 0.108, 0.098), (0.186, 0.130, 0.116), (0.218, 0.102, 0.102), neck=0.054, e=2.7, trap=0.112),
                 face=dict(taper=0.28, chin=0.008, long=0.004, zyg=0.004))
    coat, dark, light = '#a69878', '#8d8064', '#b5a889'
    H.torso(coat, lower='#3a3530', split=-0.06)
    H.legs('#3a3530', hem='#332f2a')
    H.shoes('#2b2620', '#17130f', 'shoe', toe=1.08)
    H.neck('#cfa985')
    H.arms(coat, '#d9b48e')
    # cuff straps with buckles
    for side, L in ((-1, 'L'), (1, 'R')):
        w, e = H.joints['wr' + L], H.joints['el' + L]
        d = norm(sub(w, e))
        a, b = add(w, mul(d, -0.07)), add(w, mul(d, -0.048))
        v, f = tube([a, b], [0.0425, 0.041], 16, ref=(1, 0, 0))
        H.m.add('strap', v, f, H.m.mat(dark), 'fa' + L, ink=0.45)
    H.hands('#e9e1cf')
    y_top = H.sy + 0.040
    y_v = H.pel + 0.50 * H.T
    seam(H, '#6f634b', H.pel + 0.0, y_v, x=0.012)
    shirt_v(H, '#e9e4da', y_v, y_top, half=0.062, off=0.004)
    tie(H, '#2a2d3f', y_v - 0.004, y_top - 0.008, w=0.025)
    shirt_collar(H, '#f4f0e7', y_top - 0.002, spread=0.016, drop=0.058, off=0.013)
    lapels(H, light, y_v - 0.02, y_top, half=0.068, width=0.07, off=0.016)
    # storm flap on the right chest, epaulettes, buttons
    H.front('flapChest', H.pel + 0.60 * H.T, H.pel + 0.90 * H.T, lambda v: 0.10 + 0.02 * v, lambda v: 0.158 - 0.006 * v, 0.009, dark, rows=8, cols=4)
    for side in (-1, 1):
        epaulette(H, dark, side * 0.14, half=0.05, button='#2b2620')
        for t in (0.40, 0.14):
            H.button(side * 0.062, H.pel + t * H.T, '#3a3128', r=0.014, off=0.016)
    belt(H, '#7c6f55', 0.20, 0.30, off=0.014, buckle='#2f2a22')
    H.front('beltTail', H.pel - 0.06, H.pel + 0.23 * H.T, lambda v: 0.052 + 0.012 * (1 - v), lambda v: 0.084 + 0.012 * (1 - v), 0.026, '#75684f', rows=8, cols=2, cloth=0.35)
    pockets(H, dark, 0.07, x=0.108, w=0.062, h=0.022, off=0.012)
    H.skirt('coatTail', H.pel + 0.22 * H.T, H.ankle + 0.31, coat, hem=(0.238, 0.165, 0.178), off=0.007, gap=(0.035, 0.24), folds=0.04, nf=10, follow=0.96, rows=18, seg=44)
    # tall turned-up collar
    neck_ring(H, 'coatCollar', coat, H.sy + 0.012, H.sy + 0.092, 0.080, 0.102, gap=0.95, dip=0.03, th=0.007)

    # ---- head: the okame mask, grey hair, fedora
    H.head('#d9b48e')
    H.ears('#d9b48e', size=1.05)
    side_hair(H, '#c9c5bd', top=0.42, bottom=-0.5, from_az=1.12, thick=0.011)

    def lift(az, el):
        a = abs(az)
        return 0.011 + 0.013 * gauss(a - 0.55, 0.3) * gauss(el + 0.34, 0.28) + 0.008 * gauss(az, 0.12) * gauss(el + 0.14, 0.16) \
            + 0.006 * gauss(az, 0.8) * gauss(el - 0.42, 0.25)

    mask_plate(H, '#f4efe6', lift, el0=-1.04, el1=0.66, width=1.18)
    up = lambda k: (lambda a, e: lift(a, e) + 0.0058 + k)
    for side in (-1, 1):
        face_tape(H, 'mbrow', oval(side * 0.30, 0.43, 0.115, 0.055), '#26201c', up(0), rows_=2, cols=16, closed=True)
        face_tape(H, 'meye', lambda u, v, side=side: (side * 0.37 + (u * 2 - 1) * 0.19, 0.10 + 0.085 * (1 - (u * 2 - 1) ** 2) + (v - 0.5) * (0.04 * (1 - abs(u * 2 - 1) * 0.7))), '#18120f', up(0.0005))
        face_tape(H, 'mblush', oval(side * 0.57, -0.28, 0.19, 0.11), '#efa49c', up(-0.0002), rows_=2, cols=18, closed=True)
        face_tape(H, 'mhair', lambda u, v, side=side: (side * (0.04 + u * 0.95), 0.64 - 0.17 * u ** 1.6 + (v - 0.5) * 0.1 * (1 - u * 0.6)), '#2c2522', up(0))
        rope(H, 'maskCord', [H.head_pt(side * 1.12, 0.02, 0.014), H.head_pt(side * 1.4, 0.1, 0.017), H.head_pt(side * 1.75, 0.2, 0.014)], 0.0032, '#b5302a', 'head', ink=0.2)
    face_tape(H, 'mnose', lambda u, v: ((u * 2 - 1) * 0.07, -0.17 - 0.025 * (1 - (u * 2 - 1) ** 2) + (v - 0.5) * 0.018), '#b9ad9b', up(0), cols=8)
    face_tape(H, 'mlipT', lambda u, v: ((u * 2 - 1) * 0.17, -0.505 + v * 0.07 * max(0, 1 - (u * 2 - 1) ** 2) ** 0.6 * (1 - 0.45 * gauss(u * 2 - 1, 0.2))), '#b8322b', up(0.0004), rows_=3)
    face_tape(H, 'mlipB', lambda u, v: ((u * 2 - 1) * 0.15, -0.515 - (1 - v) * 0.06 * max(0, 1 - (u * 2 - 1) ** 2) ** 0.5), '#9c2620', up(0.0004), rows_=3)
    # fedora: pinched crown with a centre crease, snap brim
    yb = H.hc[1] + H.rh * 0.64

    def brim(p, a, k, yy):
        x, y, z = p
        if k > 1.2:
            fr = math.sin(a)
            y += (-0.12 * max(0.0, fr) ** 2 + 0.07 * math.cos(a) ** 4 + 0.05 * max(0.0, -fr) ** 2) * H.rh * (k - 1.2) / 0.6
        return (x, y, z)

    H.revolve('brim', '#4a4640', [(1.00, -0.02), (1.50, -0.05), (1.84, -0.02), (1.86, 0.035), (1.50, 0.045), (1.06, 0.075)], yb, seg=44, deform=brim, tilt=0.04)

    def crown(p, a, k, yy):
        x, y, z = p
        top = smooth((yy - 0.45) / 0.45)
        front = max(0.0, math.sin(a))
        x = H.hc[0] + (x - H.hc[0]) * (1 - 0.22 * top * front ** 3)
        if yy > 0.8:
            y -= 0.15 * H.rh * math.exp(-((x - H.hc[0]) / (H.rw * 0.34)) ** 2)
        y += 0.05 * H.rh * math.sin(a) * top
        return (x, y, z)

    H.revolve('crown', '#4a4640', [(1.07, 0.02), (1.09, 0.2), (1.05, 0.5), (0.98, 0.75), (0.86, 0.92), (0.62, 0.97), (0.30, 0.93), (0.08, 0.92)], yb, seg=44, deform=crown, tilt=0.04)
    H.revolve('hatband', '#17150f', [(1.04, 0.06), (1.12, 0.07), (1.115, 0.27), (1.04, 0.28)], yb, seg=44, deform=crown, tilt=0.04, ink=0.35)
    return finish(H, stride=0.98, lift=0.85, bounce=0.75, swing=0.8, sway=0.8)


def san():
    H = Humanoid('san', h=1.66, head=(0.093, 0.116, 0.103), torso=0.45, sw=0.168, hw=0.082, arm=(0.285, 0.252),
                 stance=0.098, stoop=0.05, neck_r=0.039, hand=0.98,
                 arm_r=(0.060, 0.055, 0.046, 0.047, 0.027), leg_r=(0.074, 0.060, 0.045, 0.047, 0.036),
                 torso_rows=rows((0.138, 0.095, 0.100), (0.136, 0.102, 0.092), (0.162, 0.118, 0.108), (0.186, 0.098, 0.102), neck=0.046, e=2.5, trap=0.095),
                 face=dict(taper=0.28, chin=0.004, cheek=0.005, socket=0.003))
    red, redD = '#d8432f', '#a0301e'
    H.torso(red, folds=0.004, lower='#2a2c38', split=-0.02)
    H.legs('#2a2c38', hem='#3a3f55')
    H.shoes('#ecebe4', '#c4c4c0', 'sneaker', width=1.06, toe=1.0, lace='#c8302a')
    H.neck('#d29f7c')
    H.arms(red, '#e2b08c', cuff=redD, cuff_r=1.3)
    H.hands('#e2b08c')
    H.band('rib', H.pel - 0.025, H.pel + 0.06 * H.T + 0.012, redD, off=0.009, th=0.008)
    y_top = H.sy + 0.040
    seam(H, '#d8d8d8', H.pel + 0.05, y_top - 0.01, w=0.0045, off=0.007, name='zip')
    box(H, 'zipTab', (0.0, y_top - 0.03, H.front_z(0, y_top - 0.03) + 0.014), (0.006, 0.016, 0.004), '#d8d8d8', H.torso_w)
    for side in (-1, 1):
        H.front('slit', H.pel + 0.12 * H.T, H.pel + 0.36 * H.T, lambda v, side=side: side * (0.098 - 0.028 * v) - 0.005,
                lambda v, side=side: side * (0.098 - 0.028 * v) + 0.005, 0.006, redD, rows=6, cols=1)
        H.front('yoke', H.pel + 0.66 * H.T, H.pel + 0.70 * H.T, lambda v, side=side: side * 0.075 - 0.062, lambda v, side=side: side * 0.075 + 0.062, 0.006, redD, rows=2, cols=6)
    v, f = ellipsoid((0.078, H.pel + 0.80 * H.T, H.front_z(0.078, H.pel + 0.80 * H.T) + 0.012), 0.019, 0.019, 0.005, 14, 8)
    H.m.add('patchRound', v, f, H.m.mat('#f2f2f2'), H.torso_w, ink=0.5)
    box(H, 'patchMark', (0.078, H.pel + 0.80 * H.T, H.front_z(0.078, H.pel + 0.80 * H.T) + 0.018), (0.008, 0.008, 0.003), '#c8302a', H.torso_w, power=1.4, ink=0)
    neck_ring(H, 'jacketCollar', '#1f4f52', H.sy + 0.016, H.sy + 0.060, 0.062, 0.073, gap=0.55, dip=0.016, th=0.008)
    # headphones resting on the collarbones
    band = [(math.cos(a) * 0.094, H.sy + 0.058 - 0.012 * max(0, math.sin(a)), math.sin(a) * 0.082 - 0.006) for a in samples(PI * 0.86, PI * 2.14, 13)]
    rope(H, 'phoneBand', band, 0.0085, '#22252b', 'chest', ink=0.45)
    for side in (-1, 1):
        c = (side * 0.077, H.sy + 0.026, H.front_z(side * 0.077, H.sy + 0.01) + 0.026)
        v, f = ellipsoid(c, 0.029, 0.039, 0.019, 16, 10, power=2.8)
        H.m.add('cup', v, f, H.m.mat('#22252b'), 'chest', ink=0.7)
        v, f = ellipsoid(add(c, (0, 0, 0.016)), 0.019, 0.027, 0.006, 14, 8, power=2.8)
        H.m.add('cupRim', v, f, H.m.mat('#2bb3a3'), 'chest', ink=0.2)

    skin = '#e2b08c'
    H.head(skin)
    H.ears(skin)
    H.nose(skin, length_=0.019, width=0.0135, tip=-0.22)
    H.eyes(iris='#3a2418', az=0.37, el=0.035, w=0.165, h=0.075, lid_w=0.036, slant=0.012)
    H.brows('#16121a', az=(0.14, 0.55), el=0.235, thick=0.05, arch=0.012, tilt=0.04)
    H.mouth('#a5564a', el=-0.50, w=0.22, upper=0.022, lower=0.03, smile=-0.01)
    H.patch('plaster', lambda u, v: (0.66 + (u - 0.5) * 0.25 + (v - 0.5) * 0.04, -0.28 + (v - 0.5) * 0.085 + (u - 0.5) * 0.08), '#f1d7b2', 0.003, rows=2, cols=5, ink=0.25)
    hc = '#1d1b26'
    H.hair_cap(hc, hairline(0.62, 0.12, -0.55), thick=0.017, strands=11, depth=0.3)
    # tousled fringe swept to one side, a couple of stray tufts
    for a, b, r in (((-0.75, 0.80, 0.014), (-0.98, 0.22, 0.014), 0.017), ((-0.35, 0.95, 0.016), (-0.62, 0.36, 0.018), 0.022),
                    ((-0.55, 1.15, 0.015), (0.05, 0.41, 0.022), 0.025), ((-0.1, 1.2, 0.016), (0.48, 0.40, 0.020), 0.024),
                    ((0.15, 1.15, 0.015), (0.82, 0.38, 0.016), 0.021), ((0.45, 0.95, 0.014), (1.15, 0.22, 0.012), 0.018),
                    ((1.5, 0.75, 0.012), (1.28, -0.06, 0.012), 0.015), ((-1.5, 0.75, 0.012), (-1.28, -0.06, 0.012), 0.015),
                    ((2.3, 0.7, 0.014), (2.5, -0.42, 0.016), 0.022), ((-2.3, 0.7, 0.014), (-2.5, -0.42, 0.016), 0.022),
                    ((3.0, 0.8, 0.014), (3.1, -0.5, 0.020), 0.024)):
        H.lock(hc, a, b, lift=0.022, r=r, flat=0.5)
    # a single cowlick that will not lie down
    H.lock(hc, (2.5, 1.3, 0.012), (3.5, 0.98, 0.040), lift=0.024, r=0.012)
    return finish(H, stride=1.06, lift=1.1, bounce=1.25, swing=1.15, sway=1.0)


def oda():
    H = Humanoid('oda', h=1.66, head=(0.087, 0.113, 0.100), torso=0.468, sw=0.157, hw=0.092, arm=(0.286, 0.246),
                 stance=0.092, neck_r=0.036, hand=0.92, foot=0.155,
                 arm_r=(0.047, 0.041, 0.034, 0.034, 0.023), leg_r=(0.082, 0.062, 0.043, 0.045, 0.031),
                 torso_rows=rows((0.154, 0.100, 0.112), (0.112, 0.082, 0.074), (0.140, 0.126, 0.090), (0.165, 0.078, 0.082), neck=0.040, e=2.35, trap=0.08),
                 face=dict(taper=0.31, chin=0.005, cheek=0.005, brow=0.0015, chin_w=0.4, jaw=-0.005))
    navy, navyD, navyL = '#2b3452', '#1b2138', '#39446a'
    H.torso(navy, lower=navy)
    H.legs(navy, hem=navyD)
    H.shoes('#151515', '#050505', 'pump', width=0.86, toe=1.05, heel=0.022)
    H.neck('#d8a585')
    H.arms(navy, '#e0b090', cuff=navyL, cuff_r=1.2)
    H.hands('#e0b090')
    y_top = H.sy + 0.038
    y_v = H.pel + 0.52 * H.T
    shirt_v(H, '#eef0f2', y_v, y_top, half=0.052)
    shirt_collar(H, '#ffffff', y_top - 0.002, spread=0.018, drop=0.052, off=0.012)
    lapels(H, navyL, y_v - 0.012, y_top - 0.006, half=0.058, width=0.04, off=0.015)
    H.button(0.012, H.pel + 0.44 * H.T, '#c9a24a', r=0.011)
    H.button(0.012, H.pel + 0.30 * H.T, '#c9a24a', r=0.011)
    seam(H, navyD, H.pel + 0.05, y_v - 0.02, x=0.0)
    belt(H, '#14161f', 0.03, 0.09, off=0.006)
    box(H, 'badgeCase', (-0.075, H.pel + 0.05 * H.T, H.front_z(-0.075, H.pel + 0.05 * H.T) + 0.024), (0.02, 0.026, 0.006), '#14161f', 'pelvis')
    v, f = ellipsoid((-0.075, H.pel + 0.05 * H.T, H.front_z(-0.075, H.pel + 0.05 * H.T) + 0.032), 0.012, 0.015, 0.004, 8, 6, power=1.5)
    H.m.add('badge', v, f, H.m.mat('#e0bc50'), 'pelvis', ink=0.25)
    box(H, 'idCard', (-0.078, H.pel + 0.72 * H.T, H.front_z(-0.078, H.pel + 0.72 * H.T) + 0.012), (0.019, 0.026, 0.004), '#e9e2cf', H.torso_w)
    H.skirt('jacketTail', H.pel + 0.24 * H.T, H.pel - 0.20, navy, hem=(0.178, 0.122, 0.130), off=0.006, gap=(0.06, 0.34), follow=0.9, rows=10)
    neck_ring(H, 'jacketCollar', navy, H.sy + 0.018, H.sy + 0.054, 0.057, 0.066, gap=1.0, dip=0.018)

    skin = '#e0b090'
    H.head(skin)
    H.ears(skin, size=0.9)
    H.nose(skin, length_=0.017, width=0.0115, tip=-0.21)
    H.eyes(iris='#2c1c14', az=0.37, el=0.035, w=0.165, h=0.08, lid_w=0.034, lash=0.55, iris_r=0.064)
    H.brows('#1d1b22', az=(0.17, 0.56), el=0.27, thick=0.028, arch=0.035)
    H.mouth('#b4545a', el=-0.50, w=0.23, upper=0.034, lower=0.045)
    H.glasses('#252528', w=0.215, h=0.135, el=0.035, az=0.375, r=0.0026, off=0.019)
    hc = '#1d1b22'
    H.hair_cap(hc, hairline(0.60, 0.16, -0.35, temple=0.95), thick=0.016, strands=8, depth=0.16)
    hang(H, hc, 1.06, 0.24, H.hc[1] - H.rh * 0.86, flare=0.016, curl=0.020, thick=0.017)
    for a, b, r in (((-0.5, 1.05, 0.016), (-1.02, 0.18, 0.016), 0.030), ((-0.25, 1.12, 0.016), (0.55, 0.50, 0.017), 0.030),
                    ((0.1, 1.2, 0.015), (1.0, 0.34, 0.016), 0.028)):
        H.lock(hc, a, b, lift=0.016, r=r, flat=0.36, taper=0.75)
    return finish(H, stride=0.95, lift=0.8, bounce=0.7, swing=0.75, sway=1.25, stand=0.9)


def murakami():
    H = Humanoid('murakami', h=1.72, head=(0.103, 0.119, 0.110), torso=0.50, sw=0.222, hw=0.105, arm=(0.295, 0.258),
                 stance=0.135, neck_r=0.062, hand=1.12, a_pose=19,
                 arm_r=(0.076, 0.070, 0.052, 0.058, 0.036), leg_r=(0.106, 0.090, 0.064, 0.066, 0.048),
                 torso_rows=rows((0.178, 0.122, 0.126), (0.178, 0.140, 0.110), (0.218, 0.152, 0.130), (0.248, 0.112, 0.116), neck=0.068, e=2.6, trap=0.14),
                 face=dict(taper=0.16, jaw=0.12, chin=0.009, full=2.5, brow=0.006, cheek=0.004, chin_w=0.6))
    white, skin = '#f0eee8', '#d6a47c'
    H.torso(white, folds=0.003, lower='#3a3a40', split=0.05)
    H.legs('#3a3a40')
    H.shoes('#22262a', '#0d0f10', 'boot', width=1.2, toe=1.0, shaft=0.24)
    H.neck(skin)
    H.arms(white, skin, sleeve=0.40, rolled='#dcd9d0')
    H.hands(skin)
    y_top = H.sy + 0.038
    shirt_v(H, '#d6a47c', y_top - 0.085, y_top, half=0.038, off=0.004)
    neck_ring(H, 'crew', '#d9d6cc', H.sy + 0.02, H.sy + 0.044, 0.075, 0.074, gap=0.62, dip=0.04)
    green, greenD = '#2e5143', '#213b31'
    y_bib = H.pel + 0.74 * H.T
    H.front('bib', H.pel + 0.06 * H.T, y_bib, lambda v: -lerp(0.15, 0.098, v), lambda v: lerp(0.15, 0.098, v), 0.012, green, rows=14, cols=10)
    for side in (-1, 1):
        pts = [(side * 0.092, y_bib - 0.006, H.front_z(side * 0.092, y_bib) + 0.02), (side * 0.098, H.sy - 0.02, H.front_z(side * 0.098, H.sy - 0.02) + 0.018),
               (side * 0.10, H.sy + 0.055, 0.035), (side * 0.075, H.sy + 0.072, -0.045)]
        rope(H, 'strap', pts, 0.0095, greenD, 'chest')
    H.front('bibPocket', H.pel + 0.34 * H.T, H.pel + 0.52 * H.T, lambda v: -0.072, lambda v: 0.072, 0.019, greenD, rows=4, cols=8)
    H.band('tie', H.pel + 0.02, H.pel + 0.06, '#1a2c25', off=0.014, th=0.007)
    H.skirt('apron', H.pel + 0.03, H.ankle + 0.31, green, hem=(0.235, 0.19, 0.16), off=0.016, arc=1.22, follow=0.88, rows=14, seg=22, folds=0.025, nf=9)
    H.head(skin, tint=('#c4977a', lambda az, el: el < -0.36 and abs(az) < 1.35 and not (el > -0.5 and abs(az) < 0.3)))
    H.ears(skin, size=1.08)
    H.nose(skin, length_=0.022, width=0.021, bulb=1.12, tip=-0.21)
    H.eyes(iris='#241812', az=0.36, el=0.04, w=0.14, h=0.062, lid_w=0.03)
    H.brows('#2a2420', az=(0.12, 0.58), el=0.22, thick=0.075, arch=0.025, tilt=0.03, off=0.0055)
    H.mouth('#9c5c4c', el=-0.49, w=0.29, upper=0.018, lower=0.028, smile=0.012)
    H.wrinkle('#a9765a', 0.55, -0.30, ln=0.1, curve=0.0, slope=-0.09)
    hc = '#2a2420'
    H.hair_cap(hc, hairline(0.66, 0.2, -0.3, temple=0.8), thick=0.007, strands=21, depth=0.35)
    # hachimaki: twisted towel around the forehead, knotted at the side
    pts = [H.head_pt(a, 0.50 + 0.03 * math.cos(a), 0.015) for a in samples(-PI, PI, 41)]
    rope(H, 'hachimaki', pts, [0.0125 + 0.002 * math.sin(i * 1.9) for i in range(41)], '#e9eef2', 'head', ink=0.6, seg=10)
    for i in range(3, 41, 5):
        rope(H, 'hachiStripe', pts[i - 1:i + 1], 0.0142, '#3d6fa8', 'head', ink=0.0, seg=10)
    knot = H.head_pt(1.75, 0.46, 0.026)
    v, f = ellipsoid(knot, 0.022, 0.02, 0.022, 12, 8)
    H.m.add('knot', v, f, H.m.mat('#e9eef2'), 'head', ink=0.55)
    for dy, dz in ((-0.062, -0.016), (-0.04, -0.062)):
        rope(H, 'tail', [knot, add(knot, (0.016, dy * 0.45, dz * 0.6)), add(knot, (0.016, dy, dz))], [0.011, 0.014, 0.004], '#e9eef2', 'head')
    return finish(H, stride=0.9, lift=0.85, bounce=1.0, swing=0.9, sway=1.5, stand=1.1)


def doris():
    H = Humanoid('doris', h=1.62, head=(0.088, 0.111, 0.098), torso=0.44, sw=0.148, hw=0.093, arm=(0.272, 0.236),
                 stance=0.082, neck_r=0.034, hand=0.9, foot=0.145, a_pose=22,
                 arm_r=(0.042, 0.037, 0.029, 0.031, 0.020), leg_r=(0.080, 0.060, 0.039, 0.045, 0.027),
                 torso_rows=rows((0.160, 0.104, 0.120), (0.103, 0.078, 0.070), (0.136, 0.134, 0.086), (0.155, 0.070, 0.076), neck=0.037, e=2.25, trap=0.072),
                 face=dict(taper=0.34, chin=0.006, cheek=0.007, brow=0.001, jaw=-0.02, full=2.3))
    mint, mintD, white, skin = '#8fd3c0', '#62ac9c', '#fbfbf6', '#e2b496'
    H.torso(mint)
    H.legs('#d7a98a')
    H.shoes('#c8302a', '#7a1a18', 'pump', width=0.84, toe=0.95, heel=0.045)
    H.neck(skin)
    H.arms(mint, skin, sleeve=0.24, puff=1.45, rolled=white)
    H.hands(skin)
    y_top = H.sy + 0.034
    shirt_v(H, skin, y_top - 0.072, y_top, half=0.036)
    H.both('petal', y_top - 0.085, y_top + 0.006, lambda v: lerp(0.016, 0.026, v), lambda v: lerp(0.016, 0.026, v) + 0.052 * math.sin(clamp(v * 0.86 + 0.07) * PI) ** 0.6,
           0.013, white, rows=10, cols=5)
    for t in (0.56, 0.44):
        H.button(0.0, H.pel + t * H.T, white, r=0.01)
    box(H, 'nameTag', (0.07, H.pel + 0.70 * H.T, H.front_z(0.07, H.pel + 0.70 * H.T) + 0.012), (0.026, 0.011, 0.004), '#f4d35e', H.torso_w)
    belt(H, white, 0.25, 0.33, off=0.006)
    H.skirt('skirt', H.pel + 0.27 * H.T, H.pel - 0.37, mint, hem=(0.268, 0.232, 0.236), off=0.006, folds=0.085, nf=13, follow=0.72, rows=14, seg=52, flare_pow=0.72)
    H.skirt('apron', H.pel + 0.26 * H.T, H.pel - 0.25, white, hem=(0.226, 0.232, 0.19), off=0.020, arc=0.78, follow=0.72, rows=10, seg=18, folds=0.03, nf=15, flare_pow=0.72)
    box(H, 'apronPocket', (0.062, H.pel - 0.06, H.front_z(0.062, H.pel - 0.0) + 0.052), (0.034, 0.028, 0.006), '#dcdcd4', 'pelvis', ink=0.4)
    H.head(skin)
    H.ears(skin, size=0.9)
    H.nose(skin, length_=0.015, width=0.011, tip=-0.20)
    H.eyes(iris='#4a6a3a', az=0.37, el=0.035, w=0.17, h=0.095, lid_w=0.036, lash=0.9, iris_r=0.068)
    H.brows('#7a3a22', az=(0.19, 0.56), el=0.31, thick=0.022, arch=0.055)
    H.mouth('#c5222c', el=-0.49, w=0.23, upper=0.052, lower=0.064, smile=0.03)
    H.patch('mole', oval(0.42, -0.50, 0.018, 0.018), '#4a2a1c', 0.0028, rows=1, cols=8, closed=True)
    for side in (-1, 1):
        v, f = ellipsoid(H.head_pt(side * 1.66, -0.28, 0.012), 0.008, 0.008, 0.008, 10, 7)
        H.m.add('earring', v, f, H.m.mat('#f2f2f2'), 'head', ink=0.3)
    hc = '#9b4a2c'
    H.hair_cap(hc, hairline(0.60, -0.02, -0.55, temple=0.95), thick=0.015, strands=10, depth=0.2)
    # victory rolls over the forehead and a high bun
    for side in (-1, 1):
        keys = [(0.0, 0.06, 0.74, 0.022, 0.016), (0.25, 0.34, 0.82, 0.036, 0.029), (0.5, 0.7, 0.76, 0.034, 0.030), (0.75, 1.0, 0.56, 0.024, 0.023), (1.0, 1.16, 0.34, 0.012, 0.007)]
        run = [spline(keys, t) for t in samples(0, 1, 15)]
        pts = [H.head_pt(side * a, e, o) for a, e, o, _ in run]
        v, f = tube(pts, [r for _, _, _, r in run], 14, ref=(0, 1, 0))
        H.m.add('roll', v, f, H.m.mat(hc), 'head', ink=0.65)
    H.bun(hc, az=PI, el=0.95, r=0.058, off=0.032)
    H.revolve('tiara', white, [(0.30, 0.0), (0.74, 0.03), (0.80, 0.22), (0.66, 0.27), (0.24, 0.1)], H.hc[1] + H.rh * 1.04, seg=28, cz=0.045, tilt=-0.2,
              deform=lambda p, a, k, yy: (p[0], p[1] + (0.05 * H.rh * abs(math.sin(a * 7)) if yy > 0.2 else 0), H.hc[2] + 0.045 + (p[2] - H.hc[2] - 0.045) * 0.42))
    return finish(H, stride=0.86, lift=0.9, bounce=1.1, swing=0.8, sway=1.9, stand=0.75)


def ken():
    H = Humanoid('ken', h=1.72, head=(0.108, 0.119, 0.112), torso=0.485, sw=0.205, hw=0.108, arm=(0.29, 0.25),
                 stance=0.125, neck_r=0.064, hand=1.05, a_pose=24, head_off=0.145,
                 arm_r=(0.070, 0.063, 0.048, 0.050, 0.031), leg_r=(0.102, 0.082, 0.056, 0.058, 0.040),
                 torso_rows=rows((0.192, 0.150, 0.136), (0.214, 0.214, 0.124), (0.206, 0.160, 0.126), (0.222, 0.108, 0.112), neck=0.070, e=2.25, trap=0.135, belly=(0.214, 0.206, 0.132)),
                 face=dict(taper=0.10, jowl=0.014, cheek=0.011, chin=0.003, full=2.45, socket=0.002, chin_w=0.6))
    white, skin = '#f4f4f0', '#e0b48c'
    H.torso(white, folds=0.003, lower='#3a3a42', split=0.05)
    H.legs('#3a3a42', hem='#2a2a30')
    H.shoes('#1a1a1a', '#050505', 'shoe', width=1.18)
    H.neck(skin)
    H.arms(white, skin, sleeve=0.74, rolled='#e2e2da')
    H.hands(skin)
    # double-breasted jacket: overlap edge and two rows of buttons
    H.front('placket', H.pel + 0.10 * H.T, H.sy - 0.01, lambda v: lerp(0.088, 0.10, v) - 0.005, lambda v: lerp(0.088, 0.10, v) + 0.005, 0.006, '#cfcfc6', rows=16, cols=1)
    for t in (0.74, 0.58, 0.42, 0.26):
        for side in (-1, 1):
            H.button(side * 0.062, H.pel + t * H.T, '#2a2a2a', r=0.0125, off=0.012)
    neck_ring(H, 'chefCollar', white, H.sy + 0.016, H.sy + 0.050, 0.083, 0.086, gap=0.45, dip=0.01)
    # red neckerchief
    neck_ring(H, 'scarf', '#c8432f', H.sy + 0.034, H.sy + 0.054, 0.083, 0.078, gap=0.1, dip=0.034, th=0.008)
    H.front('scarfTip', H.sy - 0.055, H.sy + 0.012, lambda v: -0.036 * v - 0.003, lambda v: 0.036 * v + 0.003, 0.018, '#b2382a', rows=6, cols=5)
    H.band('waist', H.pel + 0.05, H.pel + 0.095, '#e0e0d8', off=0.012, th=0.007)
    H.skirt('apron', H.pel + 0.07, H.ankle + 0.27, '#fbfbf8', hem=(0.255, 0.215, 0.17), off=0.017, arc=1.15, follow=0.88, rows=14, seg=22, folds=0.03, nf=8)
    H.front('apronStain', H.pel - 0.16, H.pel - 0.09, lambda v: 0.05 - 0.016 * math.sin(v * PI), lambda v: 0.062 + 0.02 * math.sin(v * PI), 0.036, '#cdb48c', th=0.002, rows=5, cols=4, ink=0.0, cloth=0.5)
    H.head(skin, tint=('#e4a88c', lambda az, el: -0.42 < el < -0.1 and 0.38 < abs(az) < 0.95))
    H.ears(skin, size=1.05, out=0.009)
    H.nose(skin, length_=0.018, width=0.018, bulb=1.1)
    H.eyes(iris='#241812', az=0.35, el=0.05, w=0.125, h=0.082, lid_w=0.026, iris_r=0.05)
    H.brows('#26231f', az=(0.15, 0.52), el=0.30, thick=0.034, arch=0.02, tilt=-0.12)
    H.mouth('#b0685a', el=-0.50, w=0.19, upper=0.026, lower=0.042, smile=-0.012)
    H.mustache('#26231f', el=-0.39, w=0.22, thick=0.005, droop=0.05)
    hc = '#26231f'
    side_hair(H, hc, top=0.5, bottom=-0.4, from_az=1.1, thick=0.008)
    for a, e in ((0.62, 0.50), (-0.5, 0.52)):
        v, f = ellipsoid(H.head_pt(a, e, 0.006), 0.006, 0.01, 0.004, 8, 6, deform=None)
        H.m.add('sweat', v, f, H.m.mat('#bfe4ff', unlit=True), 'head', ink=0.25)
    y0 = H.hc[1] + H.rh * 0.50
    H.revolve('toqueBand', white, [(0.96, 0.0), (1.09, 0.01), (1.10, 0.42), (1.02, 0.44)], y0, seg=40, tilt=0.05)
    puff = lambda p, a, k, yy: (H.hc[0] + (p[0] - H.hc[0]) * (1 + 0.075 * math.sin(a * 11) * clamp((yy - 0.5))),
                                p[1] + 0.05 * H.rh * math.sin(a * 5) * clamp(yy - 1.2), H.hc[2] + (p[2] - H.hc[2]) * (1 + 0.075 * math.sin(a * 11) * clamp((yy - 0.5))))
    H.revolve('toque', '#fdfdfa', [(1.0, 0.4), (1.03, 0.8), (1.2, 1.15), (1.38, 1.5), (1.30, 1.82), (0.95, 2.02), (0.45, 2.07), (0.08, 2.06)], y0, seg=44, deform=puff, tilt=0.05)
    return finish(H, stride=0.82, lift=0.75, bounce=1.15, swing=0.75, sway=1.7, stand=1.15)


def terada():
    H = Humanoid('terada', h=1.68, head=(0.099, 0.117, 0.107), torso=0.475, sw=0.19, hw=0.096, arm=(0.285, 0.248),
                 stance=0.118, stoop=0.07, neck_r=0.052,
                 arm_r=(0.062, 0.054, 0.044, 0.045, 0.030), leg_r=(0.088, 0.070, 0.052, 0.054, 0.040),
                 torso_rows=rows((0.166, 0.122, 0.116), (0.170, 0.152, 0.100), (0.182, 0.128, 0.112), (0.206, 0.096, 0.104), neck=0.056, trap=0.11),
                 face=dict(taper=0.22, jowl=0.008, chin=0.004, zyg=0.003, full=2.35))
    navy, skin = '#2b3a56', '#dcae86'
    H.torso(navy, lower='#26324a')
    H.legs('#26324a', hem='#1b2438')
    H.shoes('#141414', '#050505', 'boot', width=1.08, shaft=0.07)
    H.neck(skin)
    H.arms(navy, skin, cuff='#1b2438')
    H.hands(skin)
    y_top = H.sy + 0.038
    shirt_v(H, '#b9c6da', y_top - 0.12, y_top, half=0.046)
    tie(H, '#16181e', y_top - 0.13, y_top - 0.012, w=0.019)
    shirt_collar(H, '#cdd8ea', y_top, spread=0.016, drop=0.05)
    vest_wrap(H, '#d7ef3c', 0.10, 0.93, gap=0.5, off=0.009, stripe='#e6e9ee', stripe_at=(0.20, 0.38))
    belt(H, '#111216', 0.01, 0.075, off=0.006, buckle='#9a9a9a')
    box(H, 'radio', (-0.115, H.pel + 0.70 * H.T, H.front_z(-0.115, H.pel + 0.7 * H.T) + 0.03), (0.022, 0.042, 0.016), '#15161a', 'chest')
    rope(H, 'antenna', [(-0.125, H.pel + 0.76 * H.T, H.front_z(-0.115, H.pel + 0.7 * H.T) + 0.03), (-0.128, H.pel + 0.9 * H.T, H.front_z(-0.115, H.pel + 0.7 * H.T) + 0.03)], 0.004, '#15161a', 'chest')
    H.head(skin)
    H.ears(skin, size=1.15, out=0.008)
    H.nose(skin, length_=0.022, width=0.019, bulb=1.15)
    H.eyes(iris='#2a2420', az=0.35, el=0.04, w=0.13, h=0.058, lid_w=0.026, iris_r=0.045)
    H.brows('#8c8c8c', az=(0.14, 0.55), el=0.24, thick=0.05, arch=0.03, tilt=-0.08, off=0.0055)
    H.mouth('#9c6254', el=-0.54, w=0.21, upper=0.016, lower=0.03)
    H.mustache('#a8a8a6', el=-0.37, w=0.42, thick=0.0135, droop=0.2)
    H.wrinkle('#b0805e', 0.38, -0.12, ln=0.13, curve=-0.035)
    side_hair(H, '#8a8a8a', top=0.45, bottom=-0.45, from_az=1.15, thick=0.009)
    cap_hat(H, '#1f2a40', '#10141f', '#0d0f14', badge='#d9b44a', tall=0.48, y=0.42, dome=1.1)
    return finish(H, stride=0.85, lift=0.7, bounce=0.9, swing=0.7, sway=1.3, stand=1.05)


def kumagai():
    H = Humanoid('kumagai', h=1.95, head=(0.103, 0.126, 0.114), torso=0.585, sw=0.285, hw=0.11, arm=(0.345, 0.30),
                 stance=0.165, neck_r=0.083, hand=1.18, a_pose=21, head_off=0.155,
                 arm_r=(0.098, 0.088, 0.064, 0.068, 0.040), leg_r=(0.118, 0.098, 0.070, 0.076, 0.052),
                 torso_rows=rows((0.178, 0.122, 0.130), (0.188, 0.134, 0.115), (0.275, 0.180, 0.152), (0.318, 0.128, 0.134), neck=0.090, e=2.7, trap=0.20),
                 face=dict(taper=0.08, jaw=0.2, chin=0.013, full=2.6, brow=0.008, cheek=0.0, zyg=0.004, chin_w=0.65, socket=0.006))
    suit, suitL, skin = '#4a4e58', '#5b606c', '#b98a62'
    H.torso(suit, lower='#2f323a', split=-0.02)
    H.legs('#2f323a', hem='#24262d')
    H.shoes('#121214', '#050505', 'shoe', width=1.28, toe=1.12)
    H.neck(skin)
    H.arms(suit, skin, cuff='#16161a', cuff_r=1.14)
    H.hands(skin)
    y_top = H.sy + 0.048
    y_v = H.pel + 0.38 * H.T
    shirt_v(H, '#16161a', y_v, y_top, half=0.085)
    shirt_collar(H, '#23232a', y_top - 0.004, spread=0.026, drop=0.07, off=0.012)
    lapels(H, suitL, y_v - 0.02, y_top, half=0.092, width=0.062, off=0.016)
    H.button(0.014, H.pel + 0.32 * H.T, '#101014', r=0.016, off=0.012)
    pockets(H, '#3b3f48', 0.14, x=0.115, w=0.075, h=0.018)
    H.front('pocketSquare', H.pel + 0.70 * H.T, H.pel + 0.745 * H.T, lambda v: -0.17, lambda v: -0.12 - 0.014 * v, 0.008, '#c9ccd2', rows=3, cols=4)
    H.skirt('jacketTail', H.pel + 0.22 * H.T, H.pel - 0.13, suit, hem=(0.2, 0.134, 0.14), off=0.007, gap=(0.05, 0.4), follow=0.8, rows=8)
    neck_ring(H, 'jacketCollar', suit, H.sy + 0.03, H.sy + 0.07, 0.108, 0.108, gap=1.0, dip=0.03)
    H.head(skin, tint=('#ae845e', lambda az, el: el < -0.4 and abs(az) < 1.4))
    H.ears(skin, size=0.95, out=0.003)
    H.nose(skin, length_=0.023, width=0.022, bulb=1.0, hook=0.004)
    H.eyes(iris='#181210', az=0.35, el=0.05, w=0.13, h=0.05, lid_w=0.03)
    H.brows('#2a1c14', az=(0.10, 0.56), el=0.25, thick=0.06, arch=0.0, tilt=0.09, off=0.006)
    H.mouth('#7e4c3c', el=-0.51, w=0.27, upper=0.017, lower=0.027, smile=-0.025)
    H.glasses('#0c0c10', w=0.235, h=0.115, el=0.065, az=0.36, r=0.004, lens='#0c0d12', off=0.022, power=3.2)
    for side in (-1, 1):
        H.patch('shine', lambda u, v, side=side: (side * 0.36 - 0.12 + u * 0.09 + v * 0.05, 0.05 + v * 0.07), '#59627a', 0.0245, rows=1, cols=3, unlit=True)
    # earpiece with a coiled cord
    v, f = ellipsoid(H.head_pt(1.66, -0.05, 0.022), 0.009, 0.011, 0.009, 10, 7)
    H.m.add('earpiece', v, f, H.m.mat('#e8e8e8'), 'head', ink=0.3)
    cord = [add(H.head_pt(1.75, -0.1 - 0.9 * t, 0.012 + 0.003 * math.sin(t * 40)), (0.004 * math.cos(t * 40), 0, -0.004 * math.sin(t * 40))) for t in samples(0, 1, 28)]
    rope(H, 'cord', cord, 0.0022, '#dcdcdc', 'head', ink=0.15, seg=5)
    return finish(H, stride=0.92, lift=0.75, bounce=0.85, swing=0.65, sway=1.7, stand=1.15, roll=1.4)


def hattori():
    H = Humanoid('hattori', h=1.62, head=(0.093, 0.115, 0.104), torso=0.445, sw=0.166, hw=0.083, arm=(0.286, 0.252),
                 stance=0.105, stoop=0.0, neck_r=0.038, head_z=0.03,
                 arm_r=(0.052, 0.046, 0.039, 0.041, 0.027), leg_r=(0.072, 0.062, 0.052, 0.055, 0.046),
                 torso_rows=rows((0.136, 0.096, 0.104), (0.128, 0.100, 0.094), (0.148, 0.106, 0.122), (0.180, 0.084, 0.112), neck=0.044, trap=0.086),
                 face=dict(taper=0.36, chin=0.012, long=0.006, zyg=0.006, cheek=-0.003, socket=0.006, brow=0.005, chin_w=0.36))
    blue, blueD, skin = '#6a7a98', '#4e5c78', '#d0a07a'
    H.torso(blue, folds=0.005, lower='#4a4e56', split=0.0)
    H.legs('#4a4e56', hem='#3b3f47')
    H.shoes('#2a2420', '#14100c', 'shoe', width=1.05)
    H.neck(skin)
    H.arms(blue, skin, cuff=blueD, cuff_r=1.25)
    # railway armband
    J = H.joints
    d = norm(sub(J['elL'], J['shL']))
    a, b = add(J['shL'], mul(d, 0.13)), add(J['shL'], mul(d, 0.19))
    v, f = tube([a, lerp3(a, b, 0.5), b], [0.052, 0.053, 0.050], 18, ref=(1, 0, 0))
    H.m.add('armband', v, f, H.m.mat('#e8c53a'), 'uaL', ink=0.5)
    H.hands('#f2f0ea', scale=1.06)
    y_top = H.sy + 0.034
    shirt_v(H, '#aebbd6', y_top - 0.12, y_top, half=0.04)
    tie(H, '#2a3250', y_top - 0.125, y_top - 0.012, w=0.017)
    shirt_collar(H, '#c4cfe6', y_top, spread=0.012, drop=0.046)
    lapels(H, blueD, y_top - 0.15, y_top - 0.006, half=0.044, width=0.032, off=0.013, notch=False)
    seam(H, blueD, H.pel + 0.02, y_top - 0.15)
    for t in (0.56, 0.40, 0.24, 0.08):
        H.button(0.012, H.pel + t * H.T, '#d9b44a', r=0.0105)
    pockets(H, blueD, 0.68, x=0.078, w=0.052, h=0.018)
    belt(H, '#2a2420', -0.02, 0.035, off=0.007, buckle='#b09040')
    # whistle on a cord
    cord = [(0.07, H.sy + 0.05, 0.04), (0.075, H.pel + 0.8 * H.T, H.front_z(0.075, H.pel + 0.8 * H.T) + 0.018), (0.082, H.pel + 0.62 * H.T, H.front_z(0.082, H.pel + 0.62 * H.T) + 0.022)]
    rope(H, 'cord', cord, 0.0032, '#c8302a', 'chest')
    v, f = ellipsoid((0.082, H.pel + 0.59 * H.T, H.front_z(0.082, H.pel + 0.59 * H.T) + 0.024), 0.016, 0.012, 0.012, 10, 7)
    H.m.add('whistle', v, f, H.m.mat('#cfd4da'), 'chest', ink=0.4)
    H.head(skin, tint=('#dccfc2', lambda az, el: el < -0.40 and abs(az) < 1.45 and not (el > -0.55 and abs(az) < 0.26)))
    H.ears(skin, size=1.38, out=0.012)
    H.nose(skin, length_=0.032, width=0.019, bulb=1.22, hook=0.006, tip=-0.24)
    H.eyes(iris='#3a2c24', az=0.35, el=0.04, w=0.12, h=0.05, lid_w=0.024, iris_r=0.042, slant=-0.02)
    H.brows('#eceae4', az=(0.12, 0.56), el=0.24, thick=0.068, arch=0.05, tilt=-0.1, off=0.006)
    H.mouth('#9a6454', el=-0.52, w=0.20, upper=0.012, lower=0.024)
    for el_, ln in ((0.50, 0.2), (0.60, 0.16)):
        H.wrinkle('#a9785a', 0.18, el_, ln=ln, curve=0.012)
    H.wrinkle('#a9785a', 0.52, -0.31, ln=0.1, slope=-0.13)
    H.wrinkle('#a9785a', 0.62, 0.02, ln=0.07, slope=-0.06)
    side_hair(H, '#e0ded8', top=0.38, bottom=-0.5, from_az=1.2, thick=0.012)
    cap_hat(H, '#2e3e66', '#c9a24a', '#10141f', badge='#e8d27a', tall=0.74, y=0.40, dome=1.17, tilt=-0.02)
    return finish(H, stride=0.7, lift=0.5, bounce=0.55, swing=0.5, sway=1.2, bend=0.0)


def chiyo():
    H = Humanoid('chiyo', h=1.52, head=(0.099, 0.110, 0.102), torso=0.405, sw=0.160, hw=0.097, arm=(0.255, 0.22),
                 stance=0.092, neck_r=0.043, hand=0.9, foot=0.14, a_pose=24, head_off=0.138,
                 arm_r=(0.056, 0.056, 0.046, 0.040, 0.024), leg_r=(0.098, 0.082, 0.060, 0.052, 0.036),
                 torso_rows=rows((0.176, 0.130, 0.134), (0.170, 0.140, 0.108), (0.166, 0.138, 0.116), (0.182, 0.092, 0.112), neck=0.048, e=2.2, trap=0.095),
                 face=dict(taper=0.2, jowl=0.007, cheek=0.010, chin=0.004, full=2.35, socket=0.002))
    brown, brownD, indigo, skin = '#8a6a4a', '#5e462e', '#2b3c66', '#e0b494'
    H.torso(brown, lower='#3a3028')
    H.legs('#3a3028', hem='#2a2018')
    H.shoes('#ece6d8', '#6a4a2a', 'sandal', width=1.12, toe=0.9)
    H.neck(skin)
    H.arms(brown, skin, sleeve=0.68, rolled=brownD)
    H.hands(skin)
    y_top = H.sy + 0.036
    shirt_v(H, '#eee6d6', H.pel + 0.55 * H.T, y_top, half=0.05)
    # kimono collar crossing left over right
    y_c = H.pel + 0.34 * H.T
    H.front('eriUnder', y_c, y_top, lambda v: lerp(0.075, -0.054, v) - 0.017, lambda v: lerp(0.075, -0.054, v) + 0.017, 0.010, brownD, rows=18, cols=3)
    H.front('eriOver', y_c, y_top, lambda v: lerp(-0.085, 0.054, v) - 0.021, lambda v: lerp(-0.085, 0.054, v) + 0.021, 0.015, brownD, rows=18, cols=3)
    neck_ring(H, 'eri', brownD, H.sy + 0.018, H.sy + 0.048, 0.062, 0.062, gap=0.8, dip=0.014)
    # tasuki cords holding the sleeves
    for side in (-1, 1):
        pts = [(side * 0.11, H.sy + 0.045, -0.02), (side * 0.125, H.sy + 0.0, H.front_z(side * 0.125, H.sy) + 0.016),
               (side * 0.135, H.sy - 0.09, H.front_z(side * 0.135, H.sy - 0.09) + 0.016)]
        rope(H, 'tasuki', pts, 0.007, '#c8432f', 'chest')
    H.band('obi', H.pel + 0.20 * H.T, H.pel + 0.36 * H.T, '#c9a869', off=0.012, th=0.008)
    H.band('obiCord', H.pel + 0.27 * H.T, H.pel + 0.295 * H.T, '#8a3a2a', off=0.021, th=0.004)
    H.skirt('apron', H.pel + 0.22 * H.T, H.ankle + 0.22, indigo, hem=(0.226, 0.19, 0.16), off=0.022, arc=1.2, follow=0.86, rows=13, seg=22, folds=0.025, nf=8)
    H.front('apronMark', H.pel - 0.14, H.pel - 0.06, lambda v: -0.03 * math.sin(clamp(v, 0.05, 0.95) * PI), lambda v: 0.03 * math.sin(clamp(v, 0.05, 0.95) * PI), 0.052, '#e9e2cf', th=0.002, rows=8, cols=6, ink=0.0, cloth=0.5)
    H.head(skin, tint=('#e6a794', lambda az, el: -0.40 < el < -0.14 and 0.45 < abs(az) < 0.92))
    H.ears(skin)
    H.nose(skin, length_=0.015, width=0.015, bulb=1.1)
    H.eyes(iris='#241812', az=0.35, el=0.03, w=0.15, h=0.04, lid_w=0.03, iris_r=0.036, slant=-0.012)
    H.brows('#a8a49c', az=(0.18, 0.55), el=0.25, thick=0.026, arch=0.045, tilt=-0.05)
    H.mouth('#a8604e', el=-0.49, w=0.22, upper=0.016, lower=0.026, smile=0.05)
    H.wrinkle('#b4825f', 0.57, 0.0, ln=0.09, slope=-0.07)
    H.wrinkle('#b4825f', 0.57, 0.08, ln=0.07, slope=0.03)
    H.wrinkle('#b4825f', 0.47, -0.37, ln=0.11, slope=-0.14, curve=0.02)
    H.wrinkle('#b4825f', 0.2, 0.46, ln=0.17, curve=0.015)
    hc = '#c9c6c0'
    H.hair_cap(hc, hairline(0.56, 0.02, -0.45), thick=0.011, strands=14, depth=0.25)
    H.bun(hc, az=PI, el=-0.12, r=0.056, off=0.038)
    # dotted headscarf
    scarf = hairline(0.66, 0.34, 0.12, temple=1.0)
    H.hair_cap('#f2f0ea', scarf, thick=0.026, strands=5, depth=0.1, name='kerchief')
    for i in range(34):
        a = (i * 2.39996) % TAU - PI
        e = scarf(a) + 0.12 + ((i * 0.618) % 1) * (1.3 - scarf(a) - 0.12)
        face_tape(H, 'dot', oval(a, e, 0.036 / max(0.35, math.cos(e)), 0.034), '#3d6fa8', lambda az, el: 0.031, rows_=1, cols=7, closed=True)
    for dz, dx in ((-0.05, 0.035), (-0.05, -0.035)):
        p = H.head_pt(PI, 0.26, 0.026)
        rope(H, 'kTail', [p, add(p, (dx, -0.02, dz * 0.6)), add(p, (dx * 1.6, -0.07, dz))], [0.014, 0.017, 0.003], '#f2f0ea', 'head', ink=0.5)
    return finish(H, stride=0.72, lift=0.6, bounce=0.9, swing=0.65, sway=2.0, stand=0.9)


def lantern():
    H = Humanoid('lantern', h=1.80, head=(0.090, 0.120, 0.105), torso=0.535, sw=0.212, hw=0.086, arm=(0.322, 0.285),
                 stance=0.10, neck_r=0.042,
                 arm_r=(0.062, 0.052, 0.042, 0.048, 0.034), leg_r=(0.074, 0.062, 0.046, 0.048, 0.036),
                 torso_rows=rows((0.158, 0.108, 0.114), (0.132, 0.096, 0.092), (0.186, 0.122, 0.112), (0.234, 0.094, 0.098), neck=0.050, e=3.1, trap=0.108),
                 face=dict(taper=0.34, chin=0.006, long=0.004))
    navy, navyD, brass = '#26365a', '#131c34', '#c9a24a'
    H.torso(navy, lower='#16203a', split=-0.05)
    H.legs('#16203a')
    H.shoes('#0b0d14', '#000000', 'boot', width=1.04, shaft=0.27)
    H.neck('#16203a')
    H.arms(navy, '#16203a', cuff=navyD, cuff_r=1.35)
    H.hands('#f2f0ea')
    y_top = H.sy + 0.042
    shirt_v(H, '#e8781e', H.pel + 0.68 * H.T, y_top, half=0.05)
    H.front('reflect', H.sy - 0.07, H.sy - 0.044, lambda v: -0.026, lambda v: 0.026, 0.008, '#d8dde4', rows=2, cols=5)
    lapels(H, '#33477a', H.pel + 0.66 * H.T, y_top - 0.006, half=0.056, width=0.07, off=0.015)
    seam(H, navyD, H.pel + 0.02, H.pel + 0.66 * H.T, x=0.01)
    for t in (0.60, 0.47, 0.34, 0.10):
        for side in (-1, 1):
            H.button(side * 0.055, H.pel + t * H.T, brass, r=0.0135, off=0.014)
    belt(H, '#0c1020', 0.17, 0.27, off=0.012, buckle=brass)
    H.skirt('greatcoat', H.pel + 0.19 * H.T, H.ankle + 0.17, navy, hem=(0.268, 0.188, 0.196), off=0.008, gap=(0.0, 0.1), folds=0.062, nf=9, follow=0.95, rows=20, seg=52, ragged=0.028)
    neck_ring(H, 'highCollar', navy, H.sy + 0.018, H.sy + 0.115, 0.074, 0.096, gap=0.8, dip=0.028, th=0.008)
    for side in (-1, 1):
        epaulette(H, brass, side * 0.155, half=0.048, button=navyD)
    # heavy chain draped across the chest
    pts = []
    for t in samples(0, 1, 21):
        x = lerp(-0.175, 0.175, t)
        y = H.sy - 0.005 - math.sin(t * PI) * 0.105
        pts.append((x, y, H.front_z(x, y) + 0.028))
    for i in range(20):
        a, b = pts[i], pts[i + 1]
        c = lerp3(a, b, 0.5)
        d = norm(sub(b, a))
        side_v = norm(cross(d, (0.0, 0.0, 1.0))) if i % 2 == 0 else (0.0, 0.0, 1.0)
        loop = [add(c, add(mul(d, math.cos(q) * 0.0145), mul(side_v, math.sin(q) * 0.0085))) for q in samples(0, TAU, 11)]
        rope(H, 'link', loop, 0.0032, brass, H.torso_w, ink=0.25, seg=5)
    H.head('#16203a')
    side_hair(H, '#0e1428', top=0.45, bottom=-0.55, from_az=1.2, thick=0.012)
    lift = lambda az, el: 0.012 + 0.006 * gauss(az, 0.11) * gauss(el + 0.1, 0.2) + 0.005 * gauss(az, 0.9) * gauss(el - 0.34, 0.14)
    mask_plate(H, '#dff2ea', lift, el0=-1.06, el1=0.6, width=1.14)
    up = lambda k: (lambda a, e: lift(a, e) + 0.0056 + k)
    for side in (-1, 1):
        face_tape(H, 'hollow', lambda u, v, side=side: (side * 0.37 + math.cos(u * TAU) * 0.17 * max(v, 0.04), 0.09 + math.sin(u * TAU) * 0.12 * max(v, 0.04) + 0.05 * side * math.cos(u * TAU) * side * v), '#05070c', up(0), rows_=3, cols=18, closed=True, unlit=True)
        face_tape(H, 'ember', oval(side * 0.36, 0.08, 0.028, 0.028), '#8affc4', up(0.0016), rows_=1, cols=9, closed=True, unlit=True)
        face_tape(H, 'tear', lambda u, v, side=side: (side * (0.42 + 0.1 * u) + (v - 0.5) * 0.035 * (1 - u), -0.06 - 0.55 * u), '#5fd8a4', up(0.0004), cols=10, unlit=True)
    face_tape(H, 'mouth', lambda u, v: ((u * 2 - 1) * 0.3, -0.52 + 0.04 * (u * 2 - 1) ** 2 + 0.012 * math.sin(u * 22) + (v - 0.5) * 0.026), '#1d2c28', up(0.0004), cols=20, unlit=True)
    cap_hat(H, '#26365a', '#0b0f1c', '#06080f', badge=brass, tall=0.58, y=0.44, dome=1.12, tilt=0.09)
    return finish(H, stride=1.0, lift=0.7, bounce=0.35, swing=0.35, sway=0.6)


def salary():
    H = Humanoid('salary', h=1.74, head=(0.092, 0.118, 0.104), torso=0.50, sw=0.176, hw=0.086, arm=(0.30, 0.264),
                 stance=0.10, stoop=0.13, neck_r=0.043, head_z=0.022,
                 arm_r=(0.052, 0.046, 0.038, 0.038, 0.028), leg_r=(0.076, 0.062, 0.047, 0.048, 0.037),
                 torso_rows=rows((0.146, 0.100, 0.106), (0.136, 0.104, 0.090), (0.162, 0.110, 0.110), (0.192, 0.088, 0.104), neck=0.048, e=2.5, trap=0.098),
                 face=dict(taper=0.30, chin=0.005, long=0.003, socket=0.006, zyg=0.004, cheek=-0.001))
    suit, suitD, skin = '#555a68', '#3b3f4a', '#dcae86'
    H.torso(suit, folds=0.005, lower='#454a56', split=0.0)
    H.legs('#454a56', hem='#363a45')
    H.shoes('#151515', '#050505', 'shoe', width=0.98, toe=1.1)
    H.neck(skin)
    H.arms(suit, skin, cuff='#eef0f2', cuff_r=1.1)
    H.hands(skin)
    y_top = H.sy + 0.036
    y_v = H.pel + 0.42 * H.T
    shirt_v(H, '#eef0f2', y_v, y_top, half=0.054)
    tie(H, '#8a2e2e', y_v - 0.07, y_top - 0.032, w=0.022, skew=0.022, off=0.011)
    shirt_collar(H, '#ffffff', y_top - 0.004, spread=0.024, drop=0.052)
    lapels(H, suitD, y_v - 0.012, y_top - 0.004, half=0.058, width=0.038, off=0.015)
    H.button(0.01, H.pel + 0.34 * H.T, '#23252c', r=0.011)
    pockets(H, suitD, 0.14, x=0.092, w=0.056, h=0.014)
    H.skirt('jacketTail', H.pel + 0.22 * H.T, H.pel - 0.15, suit, hem=(0.168, 0.116, 0.124), off=0.006, gap=(0.05, 0.36), follow=0.85, rows=8, folds=0.02, nf=7)
    belt(H, '#17181d', -0.03, 0.02, off=0.002)
    neck_ring(H, 'jacketCollar', suit, H.sy + 0.016, H.sy + 0.054, 0.064, 0.068, gap=1.05, dip=0.02)
    H.head(skin, tint=('#d0a583', lambda az, el: el < -0.46 and abs(az) < 1.2))
    H.ears(skin, size=1.08, out=0.009)
    H.nose(skin, length_=0.022, width=0.0135)
    H.eyes(iris='#241812', az=0.35, el=0.04, w=0.14, h=0.058, lid_w=0.03, slant=-0.016)
    H.brows('#1a1a1e', az=(0.16, 0.54), el=0.26, thick=0.032, arch=0.02, tilt=-0.09)
    H.mouth('#a0604e', el=-0.51, w=0.19, upper=0.018, lower=0.028, smile=-0.025)
    H.wrinkle('#a8785c', 0.36, -0.13, ln=0.12, curve=-0.032, thick=0.012)
    hc = '#1c1c22'
    H.hair_cap(hc, hairline(0.68, 0.14, -0.4, temple=0.72), thick=0.011, strands=16, depth=0.16)
    for a, b, r in (((0.55, 0.92, 0.012), (-0.95, 0.60, 0.014), 0.027), ((0.5, 1.15, 0.012), (-1.15, 0.78, 0.012), 0.026),
                    ((0.62, 0.9, 0.011), (1.12, 0.42, 0.010), 0.017)):
        H.lock(hc, a, b, lift=0.016, r=r, flat=0.34, taper=0.8)
    H.lock(hc, (-0.1, 0.9, 0.014), (-0.32, 0.42, 0.034), lift=0.028, r=0.006, flat=0.7)
    return finish(H, stride=0.92, lift=0.65, bounce=0.8, swing=0.8, sway=0.9)


def woman():
    H = Humanoid('woman', h=1.64, head=(0.086, 0.112, 0.098), torso=0.455, sw=0.152, hw=0.09, arm=(0.28, 0.244),
                 stance=0.075, neck_r=0.034, hand=0.9, foot=0.148,
                 arm_r=(0.048, 0.042, 0.035, 0.036, 0.025), leg_r=(0.078, 0.058, 0.038, 0.042, 0.028),
                 torso_rows=rows((0.152, 0.100, 0.114), (0.106, 0.080, 0.072), (0.138, 0.126, 0.090), (0.168, 0.078, 0.082), neck=0.039, e=2.35, trap=0.078),
                 face=dict(taper=0.31, chin=0.005, cheek=0.005, brow=0.0012, jaw=-0.008, chin_w=0.4))
    camel, camelD, skin = '#cdb78c', '#a8926a', '#e8bc9a'
    H.torso(camel)
    H.legs('#2a2a30')
    H.shoes('#3a2a22', '#1a100c', 'boot', width=0.88, toe=1.05, heel=0.035, shaft=0.30)
    H.neck(skin)
    H.arms(camel, skin, cuff=camelD, cuff_r=1.3)
    H.hands('#5a2f28')
    y_top = H.sy + 0.036
    y_v = H.pel + 0.60 * H.T
    shirt_v(H, '#2f6f6a', y_v, y_top, half=0.046)
    lapels(H, '#dcc89e', y_v - 0.018, y_top - 0.004, half=0.052, width=0.052, off=0.015)
    neck_ring(H, 'scarf', '#2f6f6a', H.sy + 0.024, H.sy + 0.078, 0.052, 0.047, gap=0.12, dip=0.016, th=0.008)
    for t in (0.50, 0.14):
        for side in (-1, 1):
            H.button(side * 0.045, H.pel + t * H.T, '#4a3424', r=0.011, off=0.011)
    belt(H, camelD, 0.24, 0.33, off=0.008, buckle='#4a3424')
    H.front('beltEnd', H.pel - 0.08, H.pel + 0.27 * H.T, lambda v: -0.07 - 0.02 * (1 - v), lambda v: -0.042 - 0.02 * (1 - v), 0.03, camelD, rows=8, cols=2, cloth=0.5)
    H.skirt('coatTail', H.pel + 0.26 * H.T, H.ankle + 0.38, camel, hem=(0.21, 0.162, 0.168), off=0.007, gap=(0.015, 0.12), folds=0.05, nf=11, follow=0.92, rows=16, seg=44, flare_pow=0.85)
    neck_ring(H, 'coatCollar', camel, H.sy + 0.014, H.sy + 0.058, 0.066, 0.084, gap=1.15, dip=0.03)
    H.head(skin)
    H.ears(skin, size=0.85)
    H.nose(skin, length_=0.016, width=0.0105, tip=-0.21)
    H.eyes(iris='#3a2418', az=0.37, el=0.035, w=0.17, h=0.088, lid='#241014', lid_w=0.038, lash=1.0, slant=0.02)
    H.brows('#3a2418', az=(0.18, 0.57), el=0.29, thick=0.022, arch=0.05)
    H.mouth('#b8322b', el=-0.50, w=0.22, upper=0.044, lower=0.056, smile=0.01)
    hc = '#4a2c1a'
    H.hair_cap(hc, hairline(0.62, 0.2, -0.3), thick=0.017, strands=9, depth=0.2)
    hang(H, hc, 1.2, 0.34, H.sy - 0.08, flare=0.022, curl=0.0, thick=0.022, wave=0.016, back_extra=0.052,
         weight=lambda p: 'head' if p[1] > H.hc[1] - 0.05 else ([('head', 0.55), ('chest', 0.45)] if p[1] > H.sy + 0.03 else 'chest'))
    for a, b, r in (((-0.2, 1.15, 0.018), (-1.25, 0.05, 0.022), 0.034), ((0.0, 1.2, 0.018), (0.78, 0.50, 0.022), 0.032),
                    ((0.35, 1.1, 0.018), (1.3, -0.12, 0.024), 0.030)):
        H.lock(hc, a, b, lift=0.026, r=r, flat=0.42, taper=0.7)
    return finish(H, stride=0.95, lift=0.8, bounce=0.65, swing=0.65, sway=1.6, stand=0.7)


def student():
    H = Humanoid('student', h=1.71, head=(0.089, 0.114, 0.101), torso=0.462, sw=0.162, hw=0.080, arm=(0.30, 0.268),
                 stance=0.108, stoop=0.09, neck_r=0.037, head_z=0.018,
                 arm_r=(0.049, 0.043, 0.036, 0.037, 0.026), leg_r=(0.070, 0.056, 0.043, 0.045, 0.036),
                 torso_rows=rows((0.132, 0.090, 0.095), (0.120, 0.090, 0.080), (0.146, 0.100, 0.096), (0.178, 0.080, 0.092), neck=0.043, e=2.7, trap=0.082),
                 face=dict(taper=0.30, chin=0.005, long=0.003, zyg=0.003))
    black, blackL, brass, skin = '#262632', '#383848', '#c9a24a', '#d4a682'
    H.torso(black, lower='#22222c', split=-0.02)
    H.legs('#22222c', hem='#15151c')
    H.shoes('#101012', '#3a3a3a', 'shoe', width=1.0)
    H.neck(skin)
    H.arms(black, skin, cuff=blackL, cuff_r=1.15)
    H.hands(skin)
    y_top = H.sy + 0.038
    seam(H, blackL, H.pel + 0.0, y_top - 0.004, x=0.012, w=0.004)
    for t in (0.92, 0.75, 0.58, 0.41, 0.24):
        H.button(-0.004, H.pel + t * H.T, brass, r=0.0115)
    pockets(H, blackL, 0.16, x=0.078, w=0.052, h=0.012)
    neck_ring(H, 'standCollar', black, H.sy + 0.022, H.sy + 0.073, 0.054, 0.050, gap=0.14, dip=0.004, th=0.006)
    H.button(0.043, H.sy + 0.01, brass, r=0.006)
    H.skirt('hemJacket', H.pel + 0.16 * H.T, H.pel - 0.08, black, hem=(0.148, 0.103, 0.108), off=0.005, gap=(0.03, 0.1), follow=0.75, rows=6)
    # satchel on a diagonal strap
    pts = []
    for t in samples(0, 1, 14):
        x, y = lerp(0.12, -0.135, t), lerp(H.sy + 0.04, H.pel + 0.02, t)
        pts.append((x, y, H.front_z(x, y) + 0.02))
    rope(H, 'strapF', pts, 0.0095, '#6a4a2e', H.torso_w, ink=0.45)
    box(H, 'satchel', (-0.19, H.pel - 0.07, 0.012), (0.045, 0.098, 0.115), '#7a5636', 'pelvis', power=5, ink=0.9)
    box(H, 'flapS', (-0.232, H.pel - 0.032, 0.012), (0.008, 0.058, 0.105), '#654528', 'pelvis', power=5, ink=0.4)
    box(H, 'claspS', (-0.241, H.pel - 0.085, 0.012), (0.005, 0.014, 0.018), brass, 'pelvis', ink=0.2)
    H.head(skin)
    H.ears(skin)
    H.nose(skin, length_=0.019, width=0.012)
    H.eyes(iris='#20160f', az=0.36, el=0.03, w=0.15, h=0.07, lid_w=0.03)
    H.brows('#121216', az=(0.18, 0.54), el=0.23, thick=0.034, arch=0.02, tilt=0.02)
    H.mouth('#9c5a4a', el=-0.51, w=0.18, upper=0.02, lower=0.032)
    H.glasses('#6a6a72', w=0.17, h=0.135, el=0.025, az=0.37, r=0.0024, off=0.019, power=2.0)
    hc = '#2a2018'
    H.hair_cap(hc, hairline(0.62, -0.02, -0.55), thick=0.024, strands=7, depth=0.42)
    # a heavy mop falling over the forehead
    for i, a in enumerate((-1.0, -0.68, -0.38, -0.08, 0.22, 0.52, 0.84, 1.1)):
        H.lock(hc, (a * 0.45, 1.12, 0.022), (a + 0.07 * (-1) ** i, 0.27 + 0.05 * (i % 3), 0.017), lift=0.022, r=0.022, flat=0.55)
    for i, a in enumerate((1.35, 1.9, 2.45, 3.0, -2.75, -2.2, -1.65, -1.3)):
        H.lock(hc, (a * 0.95, 0.85, 0.022), (a + 0.1 * (-1) ** i, -0.22 - 0.1 * (i % 2) if abs(a) > 1.5 else 0.1, 0.014), lift=0.012, r=0.021 if abs(a) > 1.5 else 0.014, flat=0.4)
    return finish(H, stride=1.1, lift=0.95, bounce=1.1, swing=0.9, sway=0.8, stand=1.15)


def worker():
    H = Humanoid('worker', h=1.76, head=(0.098, 0.119, 0.108), torso=0.505, sw=0.222, hw=0.096, arm=(0.30, 0.265),
                 stance=0.135, neck_r=0.060, hand=1.1, a_pose=19,
                 arm_r=(0.074, 0.070, 0.050, 0.056, 0.034), leg_r=(0.102, 0.086, 0.064, 0.066, 0.050),
                 torso_rows=rows((0.158, 0.108, 0.114), (0.158, 0.112, 0.100), (0.208, 0.140, 0.122), (0.248, 0.104, 0.110), neck=0.066, trap=0.138),
                 face=dict(taper=0.18, jaw=0.1, chin=0.009, full=2.45, brow=0.005, chin_w=0.55))
    shirt, orange, skin = '#59616c', '#e8781e', '#c98e62'
    H.torso(shirt, lower='#3f444f', split=0.02)
    H.legs('#3f444f', hem='#2e323b')
    H.shoes('#9a6a34', '#2a1c10', 'boot', width=1.22, toe=1.05, shaft=0.11, lace='#2a1c10')
    H.neck(skin)
    H.arms(shirt, skin, sleeve=0.46, rolled='#434a54')
    H.hands('#c9a45a', scale=1.05)
    y_top = H.sy + 0.038
    shirt_v(H, '#e8e4d8', y_top - 0.09, y_top, half=0.044)
    shirt_collar(H, '#666f7b', y_top, spread=0.022, drop=0.055)
    vest_wrap(H, orange, 0.08, 0.93, gap=0.46, off=0.009, stripe='#f2f4ea', stripe_at=(0.19, 0.36))
    belt(H, '#5a3a1e', -0.03, 0.055, off=0.012, buckle='#b8b8b8')
    for x, c in ((0.16, '#6a4524'), (-0.155, '#7a5230')):
        box(H, 'pouch', (x, H.pel - 0.055, 0.085), (0.048, 0.062, 0.032), c, 'pelvis', power=4, ink=0.7)
    rope(H, 'hammerH', [(0.19, H.pel - 0.0, 0.0), (0.2, H.pel - 0.24, 0.005)], 0.012, '#8a6a42', 'pelvis')
    box(H, 'hammerT', (0.2, H.pel + 0.012, 0.0), (0.018, 0.022, 0.048), '#5a5e66', 'pelvis', power=4)
    H.head(skin, tint=('#b58059', lambda az, el: el < -0.36 and abs(az) < 1.35 and not (el > -0.52 and abs(az) < 0.28)))
    H.ears(skin)
    H.nose(skin, length_=0.022, width=0.018)
    H.eyes(iris='#201610', az=0.36, el=0.04, w=0.14, h=0.065, lid_w=0.03)
    H.brows('#1a1410', az=(0.13, 0.56), el=0.24, thick=0.056, arch=0.025)
    H.mouth('#8e5240', el=-0.50, w=0.26, upper=0.019, lower=0.032, smile=0.025)
    side_hair(H, '#1a1a1a', top=0.42, bottom=-0.4, from_az=1.12, thick=0.008)
    y0 = H.hc[1] + H.rh * 0.46
    ridge = lambda p, a, k, yy: (p[0], p[1] + (0.07 * H.rh * math.exp(-((p[0] - H.hc[0]) / (H.rw * 0.22)) ** 2) if yy > 0.35 else 0), p[2])
    H.revolve('helmet', '#f2c522', [(0.98, 0.0), (1.22, 0.01), (1.22, 0.24), (1.12, 0.55), (0.88, 0.78), (0.5, 0.92), (0.1, 0.95)], y0, seg=44, deform=ridge, tilt=0.05)
    H.revolve('helmetRim', '#d9ab14', [(1.1, -0.02), (1.38, -0.025), (1.39, 0.045), (1.12, 0.06)], y0, seg=44, tilt=0.05,
              deform=lambda p, a, k, yy: (p[0], p[1], p[2] + (0.018 * max(0.0, math.sin(a)) ** 2 if k > 1.2 else 0)))
    box(H, 'lamp', (0.0, y0 + H.rh * 0.3, H.hc[2] + H.rd * 1.24), (0.022, 0.019, 0.012), '#fff4c8', 'head', power=3, unlit=True)
    return finish(H, stride=1.05, lift=0.95, bounce=1.1, swing=1.15, sway=1.3, stand=1.1)


def granny():
    H = Humanoid('granny', h=1.50, head=(0.094, 0.108, 0.100), torso=0.40, sw=0.145, hw=0.088, arm=(0.255, 0.22),
                 stance=0.082, stoop=0.05, neck_r=0.034, hand=0.86, foot=0.132, head_z=0.03, head_off=0.128,
                 arm_r=(0.047, 0.047, 0.041, 0.038, 0.020), leg_r=(0.070, 0.054, 0.038, 0.038, 0.027),
                 torso_rows=rows((0.152, 0.112, 0.116), (0.140, 0.110, 0.104), (0.146, 0.104, 0.136), (0.164, 0.076, 0.124), neck=0.039, e=2.2, trap=0.082),
                 face=dict(taper=0.32, chin=0.009, jowl=0.004, cheek=0.005, socket=0.005, zyg=0.004))
    plum, plumL, skirt_c, skin = '#7a5a8a', '#a584b4', '#40354a', '#e8c4a8'
    H.torso(plum, folds=0.003)
    H.legs('#d8c8b8')
    H.shoes('#ece6d8', '#3a2a20', 'sandal', width=1.0, toe=0.9)
    H.neck(skin)
    H.arms(plum, skin, cuff=plumL, cuff_r=1.65)
    H.hands(skin)
    y_top = H.sy + 0.032
    shirt_v(H, '#e8ddc8', H.pel + 0.40 * H.T, y_top, half=0.04)
    H.both('haoriEdge', H.pel + 0.02, y_top + 0.004, lambda v: 0.012 + 0.032 * v, lambda v: 0.042 + 0.036 * v, 0.013, plumL, rows=18, cols=3)
    rope(H, 'himo', [(-0.03, H.pel + 0.42 * H.T, H.front_z(-0.03, H.pel + 0.42 * H.T) + 0.022), (0.0, H.pel + 0.37 * H.T, H.front_z(0, H.pel + 0.37 * H.T) + 0.03),
                     (0.03, H.pel + 0.42 * H.T, H.front_z(0.03, H.pel + 0.42 * H.T) + 0.022)], 0.007, '#e8c53a', H.torso_w)
    H.skirt('longSkirt', H.pel + 0.10 * H.T, H.ankle + 0.15, skirt_c, hem=(0.185, 0.150, 0.155), off=0.004, folds=0.07, nf=12, follow=0.9, rows=16, seg=48)
    H.skirt('haoriTail', H.pel + 0.22 * H.T, H.pel - 0.22, plum, hem=(0.19, 0.145, 0.152), off=0.014, gap=(0.22, 0.38), follow=0.85, rows=9, folds=0.025, nf=8)
    neck_ring(H, 'haoriCollar', plumL, H.sy + 0.012, H.sy + 0.044, 0.056, 0.060, gap=0.85, dip=0.016)
    H.head(skin, tint=('#e8a898', lambda az, el: -0.40 < el < -0.16 and 0.45 < abs(az) < 0.9))
    H.ears(skin, size=1.12)
    H.nose(skin, length_=0.019, width=0.014, bulb=1.08, hook=0.003)
    H.eyes(iris='#3a2c24', az=0.35, el=0.03, w=0.125, h=0.052, lid_w=0.022, iris_r=0.042)
    H.brows('#cfcac2', az=(0.18, 0.54), el=0.26, thick=0.022, arch=0.04, tilt=-0.06)
    H.mouth('#b06a5a', el=-0.50, w=0.18, upper=0.012, lower=0.022, smile=0.025)
    H.glasses('#8a6a3a', w=0.185, h=0.16, el=0.025, az=0.37, r=0.0024, off=0.019, power=2.0)
    for el_, ln in ((0.46, 0.19), (0.56, 0.15)):
        H.wrinkle('#bd9078', 0.2, el_, ln=ln, curve=0.014)
    H.wrinkle('#bd9078', 0.60, -0.02, ln=0.08, slope=-0.08)
    H.wrinkle('#bd9078', 0.46, -0.38, ln=0.1, slope=-0.14)
    hc = '#dcd8d0'
    H.hair_cap(hc, hairline(0.6, 0.06, -0.4), thick=0.019, strands=13, depth=0.3)
    H.bun(hc, az=PI, el=0.72, r=0.052, off=0.034)
    rope(H, 'kanzashi', [H.head_pt(2.5, 0.75, 0.05), H.head_pt(-2.5, 0.75, 0.05)], 0.0042, '#c8302a', 'head')
    for side in (2.5, -2.5):
        v, f = ellipsoid(H.head_pt(side, 0.75, 0.056), 0.011, 0.011, 0.011, 10, 7)
        H.m.add('kzTip', v, f, H.m.mat('#e8c53a'), 'head', ink=0.35)
    return finish(H, stride=0.62, lift=0.35, bounce=0.5, swing=0.35, sway=2.1, stand=0.75, bend=0.0)


# ================================================================ case 3: the clan war
def miwako():
    H = Humanoid('miwako', h=1.63, head=(0.087, 0.112, 0.098), torso=0.45, sw=0.148, hw=0.09, arm=(0.272, 0.238),
                 stance=0.072, neck_r=0.034, hand=0.9, foot=0.14, a_pose=22,
                 arm_r=(0.052, 0.052, 0.047, 0.054, 0.030), leg_r=(0.080, 0.062, 0.044, 0.046, 0.032),
                 torso_rows=rows((0.152, 0.104, 0.112), (0.122, 0.096, 0.084), (0.142, 0.120, 0.094), (0.162, 0.078, 0.086), neck=0.038, e=2.25, trap=0.076),
                 face=dict(taper=0.31, chin=0.005, cheek=0.005, brow=0.0012, chin_w=0.4, jaw=-0.006))
    wine, wineD, cream, skin = '#6a1f30', '#4a121f', '#e9dfc9', '#eabda2'
    H.torso(wine, lower=wine)
    H.legs('#e9e4da')
    H.shoes('#ece6d8', '#2a1c14', 'sandal', width=0.92, toe=0.86)
    H.neck(skin)
    H.arms(wine, skin, cuff=wineD, cuff_r=2.1)
    H.hands(skin)
    y_top = H.sy + 0.034
    shirt_v(H, cream, H.pel + 0.62 * H.T, y_top, half=0.046)
    y_c = H.pel + 0.44 * H.T
    H.front('eriUnder', y_c, y_top, lambda v: lerp(0.060, -0.048, v) - 0.014, lambda v: lerp(0.060, -0.048, v) + 0.014, 0.010, wineD, rows=16, cols=3)
    H.front('eriOver', y_c, y_top, lambda v: lerp(-0.070, 0.048, v) - 0.017, lambda v: lerp(-0.070, 0.048, v) + 0.017, 0.015, wineD, rows=16, cols=3)
    neck_ring(H, 'eri', wineD, H.sy + 0.016, H.sy + 0.044, 0.050, 0.052, gap=0.85, dip=0.016)
    H.band('obi', H.pel + 0.16 * H.T, H.pel + 0.45 * H.T, '#d9c48a', off=0.012, th=0.008, rows=3)
    H.band('obiCord', H.pel + 0.285 * H.T, H.pel + 0.315 * H.T, '#8a2432', off=0.022, th=0.004)
    box(H, 'obiKnot', (0.0, H.pel + 0.34 * H.T, -0.135), (0.075, 0.06, 0.035), '#c9b076', H.torso_w, power=5)
    H.skirt('kimono', H.pel + 0.18 * H.T, H.ankle + 0.045, wine, hem=(0.158, 0.118, 0.128), off=0.008, follow=0.92, rows=18, seg=44, folds=0.022, nf=7, flare_pow=0.85)
    seam(H, wineD, H.pel + 0.0, H.pel + 0.14 * H.T, x=0.03)
    for i, (x, y) in enumerate(((0.095, 0.72), (-0.11, 0.60), (0.12, 0.05))):
        py = H.pel + y * H.T
        for k in range(5):
            a = k * TAU / 5 + i
            v, f = ellipsoid((x + math.cos(a) * 0.016, py + math.sin(a) * 0.016, H.front_z(x, py) + 0.016), 0.009, 0.009, 0.0025, 8, 5)
            H.m.add('petal', v, f, H.m.mat('#c9788a'), H.torso_w, ink=0.0)
    H.head(skin)
    H.ears(skin, size=0.88)
    for side in (-1, 1):
        v, f = ellipsoid(H.head_pt(side * 1.66, -0.30, 0.012), 0.007, 0.011, 0.007, 10, 7)
        H.m.add('earring', v, f, H.m.mat('#c9a24a'), 'head', ink=0.3)
    H.nose(skin, length_=0.016, width=0.0105, tip=-0.21)
    H.eyes(iris='#3a2418', az=0.37, el=0.03, w=0.17, h=0.058, lid='#1a1012', lid_w=0.040, lash=0.8, slant=0.022)
    H.brows('#2a1a1c', az=(0.18, 0.57), el=0.30, thick=0.020, arch=0.05)
    H.mouth('#a8242e', el=-0.50, w=0.21, upper=0.038, lower=0.050, smile=-0.006)
    H.wrinkle('#c08c74', 0.36, -0.13, ln=0.11, curve=-0.028, thick=0.007)
    H.patch('mole', oval(0.46, -0.48, 0.017, 0.017), '#4a2a1c', 0.0028, rows=1, cols=8, closed=True)
    hc = '#1c1418'
    H.hair_cap(hc, hairline(0.62, 0.06, -0.42), thick=0.022, strands=9, depth=0.14)
    H.bun(hc, az=PI, el=0.92, r=0.068, off=0.042)
    for side in (-1, 1):
        H.lock(hc, (side * 0.15, 0.95, 0.024), (side * 1.45, 0.12, 0.016), lift=0.030, r=0.030, flat=0.45, taper=0.65)
    rope(H, 'kanzashi', [H.head_pt(2.35, 0.98, 0.085), H.head_pt(-2.35, 0.98, 0.085)], 0.0038, '#c9a24a', 'head')
    v, f = ellipsoid(H.head_pt(-2.35, 0.98, 0.095), 0.013, 0.013, 0.013, 10, 7)
    H.m.add('kzBall', v, f, H.m.mat('#c8302a'), 'head', ink=0.35)
    return finish(H, stride=0.62, lift=0.35, bounce=0.5, swing=0.45, sway=1.4, stand=0.7)


def yui():
    H = Humanoid('yui', h=1.58, head=(0.089, 0.111, 0.099), torso=0.43, sw=0.150, hw=0.082, arm=(0.262, 0.228),
                 stance=0.082, stoop=0.06, neck_r=0.032, hand=0.88, foot=0.14,
                 arm_r=(0.054, 0.052, 0.046, 0.046, 0.026), leg_r=(0.074, 0.056, 0.040, 0.042, 0.030),
                 torso_rows=rows((0.158, 0.114, 0.118), (0.148, 0.112, 0.100), (0.158, 0.128, 0.108), (0.168, 0.090, 0.096), neck=0.042, e=2.2, trap=0.09),
                 face=dict(taper=0.28, chin=0.004, cheek=0.007, socket=0.003, full=2.3))
    blue, blueD, skin = '#4a6e92', '#35516e', '#efc0a0'
    H.torso(blue, folds=0.006, lower='#2c3444', split=-0.06)
    H.legs('#2c3444', hem='#222838')
    H.shoes('#d9d6cc', '#8a8a82', 'sneaker', width=0.95, lace='#4a6e92')
    H.neck(skin)
    H.arms(blue, skin, cuff=blueD, cuff_r=1.45)
    H.hands(skin)
    H.band('hem', H.pel - 0.055, H.pel + 0.015, blueD, off=0.012, th=0.008)
    for t in (0.34, 0.50, 0.66):
        H.band('rib', H.pel + t * H.T, H.pel + t * H.T + 0.008, blueD, off=0.004, th=0.003, ink=0.2)
    neck_ring(H, 'turtle', blueD, H.sy + 0.018, H.sy + 0.058, 0.060, 0.055, gap=0.05, dip=0.006, th=0.009)
    H.head(skin, tint=('#e69c8c', lambda az, el: -0.12 < el < 0.0 and 0.2 < abs(az) < 0.55))
    H.ears(skin, size=0.9)
    H.nose(skin, length_=0.015, width=0.0105, tip=-0.20)
    H.eyes(iris='#2a1a12', az=0.37, el=0.03, w=0.165, h=0.09, lid_w=0.030, lash=0.35, iris_r=0.066)
    H.brows('#3a2216', az=(0.17, 0.54), el=0.30, thick=0.028, arch=0.02, tilt=-0.1)
    H.mouth('#b0605a', el=-0.50, w=0.19, upper=0.028, lower=0.040, smile=-0.018)
    hc = '#4a2e20'
    H.hair_cap(hc, hairline(0.52, 0.08, -0.45), thick=0.018, strands=10, depth=0.2)
    hang(H, hc, 1.08, 0.26, H.hc[1] - H.rh * 0.78, flare=0.012, curl=0.018, thick=0.017)
    for i, a in enumerate((-0.72, -0.40, -0.10, 0.22, 0.54, 0.84)):
        H.lock(hc, (a * 0.5, 1.12, 0.018), (a + 0.04, 0.36 + 0.03 * (i % 2), 0.014), lift=0.018, r=0.020, flat=0.38, taper=0.75)
    return finish(H, stride=0.8, lift=0.65, bounce=0.7, swing=0.6, sway=0.9, stand=0.8)


def kadzama():
    H = Humanoid('kadzama', h=1.75, head=(0.090, 0.115, 0.101), torso=0.49, sw=0.176, hw=0.083, arm=(0.305, 0.27),
                 stance=0.115, stoop=0.08, neck_r=0.040, head_z=0.018,
                 arm_r=(0.056, 0.048, 0.039, 0.040, 0.027), leg_r=(0.076, 0.060, 0.045, 0.046, 0.036),
                 torso_rows=rows((0.140, 0.094, 0.102), (0.128, 0.096, 0.086), (0.160, 0.108, 0.104), (0.200, 0.086, 0.098), neck=0.045, e=2.6, trap=0.092),
                 face=dict(taper=0.33, chin=0.006, long=0.003, zyg=0.004))
    suit, lit, skin = '#1b1c24', '#2c2e3a', '#dcae88'
    H.torso(suit, folds=0.006, lower='#1b1c24')
    H.legs('#1b1c24', hem='#111218')
    H.shoes('#eceae4', '#c2c0b8', 'sneaker', width=1.05, lace='#c8302a')
    H.neck(skin)
    H.arms(suit, skin, cuff='#ecebe6', cuff_r=1.15)
    H.hands(skin)
    y_top = H.sy + 0.036
    y_v = H.pel + 0.40 * H.T
    shirt_v(H, '#ecebe6', y_v, y_top, half=0.060)
    tie(H, '#101116', y_v - 0.09, y_top - 0.05, w=0.021, skew=0.034, off=0.011)
    shirt_collar(H, '#ffffff', y_top - 0.006, spread=0.030, drop=0.056)
    lapels(H, lit, y_v - 0.012, y_top - 0.004, half=0.064, width=0.040, off=0.016)
    H.front('shirtTail', H.pel - 0.09, H.pel + 0.02, lambda v: 0.02 - 0.014 * (1 - v), lambda v: 0.075 - 0.04 * (1 - v), 0.020, '#ecebe6', rows=5, cols=4, cloth=0.5)
    H.skirt('jacketTail', H.pel + 0.22 * H.T, H.pel - 0.13, suit, hem=(0.168, 0.114, 0.122), off=0.007, gap=(0.06, 0.38), follow=0.85, rows=8, folds=0.025, nf=7)
    neck_ring(H, 'jacketCollar', suit, H.sy + 0.014, H.sy + 0.056, 0.062, 0.070, gap=1.0, dip=0.022)
    H.head(skin)
    H.ears(skin, size=1.05, out=0.008)
    v, f = ellipsoid(H.head_pt(-1.68, -0.28, 0.014), 0.006, 0.006, 0.006, 8, 6)
    H.m.add('stud', v, f, H.m.mat('#d8dde4'), 'head', ink=0.2)
    H.nose(skin, length_=0.020, width=0.013)
    H.eyes(iris='#24180f', az=0.36, el=0.05, w=0.16, h=0.096, lid_w=0.028, iris_r=0.048)
    H.brows('#4a3018', az=(0.16, 0.54), el=0.31, thick=0.036, arch=0.02, tilt=-0.14)
    H.mouth('#9c5a4a', el=-0.51, w=0.21, upper=0.020, lower=0.032, smile=-0.02)
    H.patch('plaster', lambda u, v: (0.62 + (u - 0.5) * 0.28 + (v - 0.5) * 0.05, -0.30 + (v - 0.5) * 0.09 - (u - 0.5) * 0.09), '#f1d7b2', 0.003, rows=2, cols=5, ink=0.25)
    for a, e in ((0.55, 0.44), (-0.66, 0.30), (-0.52, 0.48)):
        v, f = ellipsoid(H.head_pt(a, e, 0.007), 0.0048, 0.0085, 0.0036, 8, 6)
        H.m.add('sweat', v, f, H.m.mat('#bfe4ff', unlit=True), 'head', ink=0.25)
    hc, root = '#d9a852', '#7a5226'
    H.hair_cap(root, hairline(0.62, 0.14, -0.45, temple=0.8), thick=0.012, strands=17, depth=0.3)
    for i, (a, b) in enumerate((((-0.5, 0.95), (-0.9, 0.50)), ((-0.2, 1.05), (-0.45, 0.62)), ((0.1, 1.05), (0.02, 0.62)), ((0.4, 1.0), (0.55, 0.58)), ((0.7, 0.9), (1.05, 0.50)))):
        H.lock(hc, (a[0], a[1], 0.014), (b[0], b[1], 0.034), lift=0.032, r=0.022, flat=0.5)
    for a, b in (((0.3, 1.3), (1.2, 1.05)), ((-0.4, 1.3), (-1.35, 1.0)), ((2.6, 1.2), (3.14, 0.75)), ((-2.2, 1.1), (-2.6, 0.6)), ((1.9, 1.1), (2.2, 0.55))):
        H.lock(hc, (a[0], a[1], 0.014), (b[0], b[1], 0.036), lift=0.034, r=0.024, flat=0.5)
    return finish(H, stride=0.98, lift=1.0, bounce=1.2, swing=1.0, sway=1.1, stand=1.2)


def kuro():
    """A soldier of the Heron clan: identical black suits, as the new boss likes it."""
    H = Humanoid('kuro', h=1.81, head=(0.097, 0.119, 0.108), torso=0.52, sw=0.222, hw=0.095, arm=(0.318, 0.278),
                 stance=0.135, neck_r=0.058, hand=1.08, a_pose=18,
                 arm_r=(0.072, 0.064, 0.048, 0.050, 0.033), leg_r=(0.094, 0.076, 0.056, 0.060, 0.044),
                 torso_rows=rows((0.158, 0.108, 0.114), (0.150, 0.108, 0.100), (0.206, 0.138, 0.122), (0.250, 0.102, 0.110), neck=0.064, e=2.7, trap=0.136),
                 face=dict(taper=0.2, jaw=0.1, chin=0.008, full=2.45, brow=0.005, chin_w=0.55))
    suit, lit, skin = '#14151c', '#262833', '#cfa07c'
    H.torso(suit, lower=suit)
    H.legs(suit, hem='#0c0d12')
    H.shoes('#0b0b0f', '#000000', 'shoe', width=1.18, toe=1.08)
    H.neck(skin)
    H.arms(suit, skin, cuff='#ecebe6', cuff_r=1.12)
    H.hands(skin)
    y_top = H.sy + 0.042
    y_v = H.pel + 0.42 * H.T
    shirt_v(H, '#ecebe6', y_v, y_top, half=0.068)
    tie(H, '#0a0a0e', y_v - 0.05, y_top - 0.008, w=0.024)
    shirt_collar(H, '#ffffff', y_top - 0.002, spread=0.02, drop=0.06)
    lapels(H, lit, y_v - 0.016, y_top, half=0.074, width=0.052, off=0.016)
    H.button(0.012, H.pel + 0.34 * H.T, '#303240', r=0.013)
    v, f = ellipsoid((0.105, H.pel + 0.70 * H.T, H.front_z(0.105, H.pel + 0.70 * H.T) + 0.016), 0.014, 0.014, 0.004, 12, 7)
    H.m.add('crest', v, f, H.m.mat('#e9e6dd'), H.torso_w, ink=0.3)
    pockets(H, lit, 0.12, x=0.10, w=0.062, h=0.014)
    H.skirt('jacketTail', H.pel + 0.22 * H.T, H.pel - 0.13, suit, hem=(0.184, 0.122, 0.13), off=0.007, gap=(0.04, 0.32), follow=0.8, rows=8)
    neck_ring(H, 'jacketCollar', suit, H.sy + 0.022, H.sy + 0.062, 0.078, 0.082, gap=1.0, dip=0.026)
    H.head(skin, tint=('#b88a68', lambda az, el: el < -0.42 and abs(az) < 1.3))
    H.ears(skin)
    H.nose(skin, length_=0.022, width=0.017)
    H.eyes(iris='#140e0a', az=0.36, el=0.04, w=0.14, h=0.05, lid_w=0.03)
    H.brows('#0e0c0e', az=(0.12, 0.55), el=0.23, thick=0.05, arch=0.01, tilt=0.05, off=0.0055)
    H.mouth('#86503e', el=-0.51, w=0.23, upper=0.016, lower=0.028, smile=-0.016)
    hc = '#0c0c12'
    H.hair_cap(hc, hairline(0.70, 0.16, -0.40, temple=0.75), thick=0.012, strands=19, depth=0.14)
    return finish(H, stride=0.95, lift=0.75, bounce=0.7, swing=0.7, sway=1.2, stand=1.2)


# ================================================================ props (grip at the origin)
class Bare:
    def __init__(self, name):
        self.m = Model(name)


def _tube(P, name, pts, radii, color, seg=10, unlit=False, ink=0.6, glass=False, ref=(0, 0, 1)):
    radii = radii if isinstance(radii, list) else [radii] * len(pts)
    v, f = tube(pts, radii, seg, ref=ref)
    P.m.add(name, v, f, P.m.mat(color, unlit=unlit, glass=glass), 'pelvis', ink=ink)


def _lathe(P, name, rows_, color, seg=24, c=(0, 0, 0), unlit=False, ink=0.8, glass=False, rib=0.0, ribs=12):
    rings = []
    for r, y in rows_:
        rings.append([(c[0] + math.cos(j / seg * TAU) * r * (1 + rib * abs(math.sin(j / seg * PI * ribs))), c[1] + y,
                       c[2] + math.sin(j / seg * TAU) * r * (1 + rib * abs(math.sin(j / seg * PI * ribs)))) for j in range(seg)])
    v, f = loft(rings)
    P.m.add(name, v, f, P.m.mat(color, unlit=unlit, glass=glass), 'pelvis', ink=ink)


def props():
    out = {}
    P = out['lantern'] = Bare('lantern')
    _tube(P, 'handle', [(-0.05, -0.06, 0), (-0.04, -0.012, 0), (0, 0.006, 0), (0.04, -0.012, 0), (0.05, -0.06, 0)], 0.0055, '#8a6a2a')
    _lathe(P, 'capT', [(0.03, -0.05), (0.062, -0.058), (0.066, -0.078), (0.05, -0.086)], '#c9a24a')
    _lathe(P, 'paper', [(0.05, -0.082), (0.078, -0.105), (0.095, -0.15), (0.098, -0.185), (0.09, -0.23), (0.07, -0.265), (0.05, -0.278)], '#ff4a2c', seg=32, unlit=True, rib=0.05, ribs=16)
    _lathe(P, 'glow', [(0.025, -0.13), (0.099, -0.15), (0.103, -0.19), (0.03, -0.215)], '#ff8a4a', seg=32, unlit=True, ink=0.0)
    for y in (-0.125, -0.18, -0.236):
        _lathe(P, 'rib', [(0.092, y), (0.1025 if y == -0.18 else 0.095, y - 0.003), (0.092, y - 0.006)], '#8a1c12', ink=0.0)
    _lathe(P, 'capB', [(0.05, -0.272), (0.064, -0.28), (0.06, -0.298), (0.028, -0.303)], '#c9a24a')
    _tube(P, 'tassel', [(0, -0.30, 0), (0.004, -0.34, 0), (0.0, -0.385, 0)], [0.007, 0.013, 0.004], '#c9a24a')

    P = out['notebook'] = Bare('notebook')
    box(P, 'cover', (0.0, 0.052, -0.008), (0.056, 0.074, 0.006), '#5a2a2a', 'pelvis', power=9, ink=0.7)
    box(P, 'paper', (0.0, 0.050, -0.001), (0.050, 0.067, 0.004), '#f2efe6', 'pelvis', power=9, ink=0.35)
    for i in range(5):
        box(P, 'line', (-0.004, 0.092 - i * 0.021, 0.0035), (0.034 - 0.006 * (i % 2), 0.0016, 0.0008), '#7a7a82', 'pelvis', ink=0.0)
    _tube(P, 'pen', [(0.062, 0.004, 0.012), (0.036, 0.098, 0.012)], [0.0042, 0.0042], '#22252b', ink=0.35)

    P = out['pot'] = Bare('pot')
    _lathe(P, 'coffee', [(0.03, -0.185), (0.066, -0.178), (0.074, -0.15), (0.070, -0.118)], '#4a2a16', c=(0, 0, 0.045))
    _lathe(P, 'glass', [(0.070, -0.118), (0.062, -0.085), (0.048, -0.055), (0.05, -0.042)], '#cfe0e6', c=(0, 0, 0.045))
    _lathe(P, 'lid', [(0.054, -0.044), (0.056, -0.028), (0.036, -0.018), (0.012, -0.012)], '#e8681e', c=(0, 0, 0.045))
    _tube(P, 'handle', [(0, -0.035, 0.0), (0, 0.004, -0.012), (0, -0.045, -0.028), (0, -0.12, -0.016), (0, -0.15, -0.024)], 0.0095, '#1a1a1e')
    _tube(P, 'spout', [(0, -0.07, 0.095), (0, -0.045, 0.13)], [0.018, 0.008], '#cfe0e6')

    P = out['rag'] = Bare('rag')

    def surf(u, v, o):
        x = (u - 0.5) * (0.09 + 0.07 * v)
        return (x, 0.012 - v * 0.15 + 0.014 * math.sin(u * 7) * v, o + 0.018 * math.sin(u * 9 + v * 3) * v + 0.016 * math.sin(v * PI))

    v, f, _, _ = slab(surf, 8, 12, 0.0, 0.005)
    P.m.add('cloth', v, f, P.m.mat('#e8e1cf'), 'pelvis', ink=0.7)

    P = out['knife'] = Bare('knife')
    _tube(P, 'grip', [(0, 0.04, 0), (0, -0.04, 0)], [0.013, 0.012], '#3a2414')
    box(P, 'blade', (0.0, -0.13, 0.008), (0.0035, 0.095, 0.024), '#d8dde2', 'pelvis', power=2.6, ink=0.45)

    P = out['briefcase'] = Bare('briefcase')
    box(P, 'body', (0, -0.165, 0), (0.048, 0.108, 0.165), '#4a2c18', 'pelvis', power=7, ink=0.9)
    box(P, 'seam', (0, -0.105, 0), (0.0505, 0.004, 0.158), '#2a180c', 'pelvis', ink=0.1)
    _tube(P, 'handle', [(0, -0.06, -0.05), (0, -0.006, -0.032), (0, 0.004, 0.0), (0, -0.006, 0.032), (0, -0.06, 0.05)], 0.0085, '#2a180c')
    for z in (-0.075, 0.075):
        box(P, 'clasp', (0.052, -0.11, z), (0.006, 0.016, 0.014), '#c9a24a', 'pelvis', ink=0.2)

    P = out['flashlight'] = Bare('flashlight')
    _tube(P, 'body', [(0, 0.05, 0), (0, -0.07, 0)], [0.017, 0.017], '#3a3d45', seg=14)
    _tube(P, 'head', [(0, -0.07, 0), (0, -0.095, 0), (0, -0.125, 0)], [0.019, 0.031, 0.033], '#555a64', seg=16)
    _tube(P, 'lens', [(0, -0.124, 0), (0, -0.131, 0)], [0.027, 0.024], '#fff6c8', seg=16, unlit=True, ink=0.0)

    P = out['umbrella'] = Bare('umbrella')
    _tube(P, 'shaft', [(0, -0.07, 0), (0, 0.4, 0), (0, 0.9, 0)], 0.0065, '#c9cdd2')
    _tube(P, 'crook', [(0, -0.06, 0), (0, -0.10, 0.004), (0, -0.112, 0.03), (0, -0.09, 0.044)], 0.011, '#4a3424')

    def canopy(u, v, o):
        a = u * TAU
        scallop = 1 - 0.055 * abs(math.sin(a * 4)) * (1 - v) * 0 + 0.0
        r = 0.52 * math.sin((1 - v) * PI * 0.43 + 0.0) / math.sin(PI * 0.43) * scallop + 0.006
        panel = 1 - 0.045 * math.sin(a * 4) ** 2 * (1 - v)
        y = 0.70 + 0.185 * math.sin(v * PI / 2) + 0.028 * math.sin(a * 4) ** 2 * (1 - v) ** 3 + o
        return (math.cos(a) * r * panel, y, math.sin(a) * r * panel)

    v, f, _, keep = slab(canopy, 7, 48, 0.0, 0.004, closed_u=True, back=False, rim=True)
    P.m.add('canopy', v, f, P.m.mat('#dfe8f0', glass=True), 'pelvis', ink=0.65, keep=keep)
    for i in range(8):
        a = i / 8 * TAU
        pts = [canopy(i / 8, vv, -0.004) for vv in (0.0, 0.3, 0.6, 0.97)]
        _tube(P, 'rib', pts, 0.0034, '#8aa0b8', seg=5, ink=0.0)
    _tube(P, 'tip', [(0, 0.88, 0), (0, 0.935, 0)], [0.009, 0.002], '#8aa0b8')

    # an armchair standing on the floor under a seated person: origin between the feet of the chair
    P = out['chair'] = Bare('chair')
    wood, dark, red = '#4a2418', '#2a130d', '#7a1c24'
    box(P, 'seat', (0.0, 0.425, 0.0), (0.27, 0.036, 0.245), wood, 'pelvis', power=9, ink=0.9)
    box(P, 'cushion', (0.0, 0.468, 0.012), (0.225, 0.024, 0.205), red, 'pelvis', power=4.5, ink=0.5)
    for s in (-1, 1):
        for z in (-0.205, 0.205):
            _tube(P, 'leg', [(s * 0.235, 0.0, z * 1.08), (s * 0.225, 0.41, z)], [0.021, 0.028], dark, seg=8)
        _tube(P, 'post', [(s * 0.225, 0.42, -0.215), (s * 0.215, 1.04, -0.275)], [0.027, 0.022], dark, seg=8)
        _tube(P, 'armPost', [(s * 0.262, 0.43, 0.17), (s * 0.266, 0.635, 0.17)], [0.020, 0.018], dark, seg=8)
        _tube(P, 'arm', [(s * 0.236, 0.665, -0.235), (s * 0.266, 0.652, -0.04), (s * 0.266, 0.650, 0.215)], [0.022, 0.027, 0.029], wood, seg=10)
    box(P, 'back', (0.0, 0.79, -0.262), (0.185, 0.185, 0.026), red, 'pelvis', power=5, ink=0.7)
    box(P, 'rail', (0.0, 1.03, -0.275), (0.265, 0.042, 0.032), wood, 'pelvis', power=5, ink=0.8)
    box(P, 'lowRail', (0.0, 0.575, -0.238), (0.215, 0.022, 0.022), dark, 'pelvis', power=7, ink=0.5)
    for s in (-1, 1):
        box(P, 'knob', (s * 0.255, 1.075, -0.278), (0.028, 0.028, 0.028), '#c9a24a', 'pelvis', power=2.0, ink=0.5)
    return out


CAST = [spectre, san, oda, murakami, doris, ken, terada, kumagai, hattori, chiyo, lantern, salary, woman, student, worker, granny,
        miwako, yui, kadzama, kuro]
