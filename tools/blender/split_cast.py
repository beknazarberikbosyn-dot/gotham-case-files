"""Split, the villain of Chapter I: one body in a black suit and seven Japanese masks.

Each mask is a separate head-bound mesh (with the matching piece of the wheel pin on
the tie), so the page can swap personalities without seven copies of the body."""

import math

from geo import (PI, TAU, Model, add, mul, norm, sub, lerp, smooth, gauss, spline, samples, tube, ellipsoid, slab)
from body import Humanoid
from cast import (rows, rope, neck_ring, shirt_v, shirt_collar, tie, lapels, belt, pockets, seam, face_tape, oval,
                  hang, finish, box, Bare, _lathe)


def split_body():
    H = Humanoid('split', h=1.83, head=(0.092, 0.120, 0.106), torso=0.52, sw=0.19, hw=0.087, arm=(0.322, 0.282),
                 stance=0.10, neck_r=0.045, hand=1.02,
                 arm_r=(0.056, 0.047, 0.037, 0.038, 0.026), leg_r=(0.079, 0.063, 0.046, 0.047, 0.035),
                 torso_rows=rows((0.145, 0.098, 0.106), (0.122, 0.092, 0.084), (0.172, 0.114, 0.108), (0.212, 0.090, 0.098), neck=0.049, e=2.7, trap=0.100),
                 face=dict(taper=0.30, chin=0.006, long=0.003))
    suit, lit, dark, skin = '#1c1e2a', '#2e3142', '#101118', '#d8bca4'
    H.torso(suit, lower=suit)
    H.legs(suit, hem=dark)
    H.shoes('#0c0c11', '#000000', 'shoe', width=0.98, toe=1.14, heel=0.012)
    H.neck(skin)
    H.arms(suit, skin, cuff='#ecebe6', cuff_r=1.12)
    H.hands(skin)
    y_top = H.sy + 0.040
    y_v = H.pel + 0.46 * H.T
    shirt_v(H, '#ecebe6', y_v, y_top, half=0.056)
    tie(H, '#15151d', y_v - 0.05, y_top - 0.008, w=0.023)
    shirt_collar(H, '#fbfaf5', y_top - 0.002, spread=0.018, drop=0.058, off=0.013)
    lapels(H, lit, y_v - 0.014, y_top, half=0.06, width=0.046, off=0.016)
    seam(H, dark, H.pel + 0.02, y_v - 0.03)
    for t in (0.40, 0.27):
        H.button(0.012, H.pel + t * H.T, '#3a3d50', r=0.011)
    pockets(H, lit, 0.10, x=0.09, w=0.056, h=0.012)
    H.front('pocketSquare', H.pel + 0.71 * H.T, H.pel + 0.75 * H.T, lambda v: 0.072 + 0.004 * v, lambda v: 0.118 - 0.016 * v, 0.008, '#ecebe6', rows=3, cols=4)
    belt(H, dark, -0.04, 0.01, off=0.002)
    H.skirt('jacketTail', H.pel + 0.22 * H.T, H.pel - 0.14, suit, hem=(0.17, 0.116, 0.126), off=0.007, gap=(0.04, 0.30), follow=0.82, rows=9)
    neck_ring(H, 'jacketCollar', suit, H.sy + 0.018, H.sy + 0.058, 0.064, 0.070, gap=1.0, dip=0.022)
    H.head(skin)
    H.ears(skin)
    hc = '#0e0e15'
    H.hair_cap(hc, lambda az: lerp(0.74, -0.5, smooth((abs(az) - 0.5) / 1.9)), thick=0.015, strands=15, depth=0.22)
    for a, e in ((-0.5, 0.74), (-0.15, 0.78), (0.2, 0.77), (0.55, 0.72)):
        H.lock(hc, (a, e, 0.012), (a * 1.8 + 3.14 * (1 if a < 0 else -1) * 0.25, 1.05, 0.012), lift=0.026, r=0.020, flat=0.45, taper=0.6)
    return finish(H, stride=1.0, lift=0.7, bounce=0.45, swing=0.5, sway=0.6)


class Mask:
    """Sculpting helpers over the front of Split's head."""

    def __init__(self, H, key):
        self.H = H
        self.m = Model('mask_' + key)
        self.lift = lambda az, el: 0.012

    def p(self, az, el, e=0.0):
        return self.H.head_pt(az, el, self.lift(az, el) + e)

    def mat(self, color, unlit=False, soft=True):
        return self.m.mat(color, unlit=unlit, soft=soft)

    def add(self, name, v, f, color, ink=0.55, weight='head', unlit=False, soft=False):
        self.m.add(name, v, f, self.mat(color, unlit, soft), weight, ink=ink)

    def shell(self, color, width, lift, el0=-1.05, el1=0.72, lower=None, split=-0.5):
        """width: keys (0 chin .. 1 forehead, half azimuth)."""
        self.lift = lift

        def surf(u, v, o):
            el = lerp(el0, el1, v)
            az = (u * 2 - 1) * spline(width, v)[0]
            return self.H.head_pt(az, el, lift(az, el) + o)

        v, f, _, keep = slab(surf, 22, 28, 0.0, 0.005, back=False)
        mat = self.mat(color)
        if lower:
            hi, lo, cut = mat, self.mat(lower), self.H.head_pt(0.0, split)[1]
            mat = lambda c: lo if c[1] < cut else hi
        self.m.add('shell', v, f, mat, 'head', ink=0.8, keep=keep)

    def paint(self, color, fn, e=0.0, rows_=2, cols=16, closed=False, unlit=False):
        """A painted shape: fn(u, v) -> (azimuth, elevation)."""
        def surf(u, v, o):
            az, el = fn(u, v)
            return self.p(az, el, 0.0057 + e + o)

        v, f, _, keep = slab(surf, rows_, cols, 0.0, 0.0012, closed_u=closed, back=False, rim=False)
        self.m.add('paint', v, f, self.mat(color, unlit), 'head', ink=0.0, keep=keep)

    def spot(self, color, az, el, rx, ry, e=0.0, unlit=False):
        self.paint(color, oval(az, el, rx, ry), e, rows_=3, cols=18, closed=True, unlit=unlit)

    def lens(self, color, az0, az1, mid, half, e=0.0, bend=0.0, slope=0.0, unlit=False, power=0.6):
        """A pointed almond or mouth shape between two azimuths."""
        def fn(u, v):
            s = u * 2 - 1
            az = lerp(az0, az1, u)
            c = mid + bend * s * s + slope * s
            return az, c + (v - 0.5) * 2 * half * max(0.0, 1 - s * s) ** power

        self.paint(color, fn, e, rows_=4, cols=22, unlit=unlit)

    def ridge(self, color, keys, steps=14, seg=9, ink=0.45):
        """A raised relief. keys: (azimuth, elevation, extra lift, radius)."""
        run = [spline([(i / (len(keys) - 1), *k) for i, k in enumerate(keys)], t) for t in samples(0, 1, steps)]
        v, f = tube([self.p(a, e, o + 0.005) for a, e, o, _ in run], [max(r, 0.0006) for *_, r in run], seg, ref=(0.0, 1.0, 0.0))
        self.add('ridge', v, f, color, ink=ink, soft=True)

    def orb(self, color, az, el, e, rx, ry, rz, ink=0.45, unlit=False, power=2.0):
        v, f = ellipsoid(self.p(az, el, e + 0.005), rx, ry, rz, 14, 10, power=power)
        self.add('orb', v, f, color, ink=ink, unlit=unlit, soft=True)

    def horn(self, color, pts, radii, seg=10, ink=0.6):
        v, f = tube(pts, radii, seg, ref=(0.0, 0.0, 1.0))
        self.add('horn', v, f, color, ink=ink)

    def tooth(self, color, az, el, length_, r, down=True, e=0.004):
        a = self.p(az, el, e + 0.005)
        d = -length_ if down else length_
        self.horn(color, [a, add(a, (0.0, d * 0.55, 0.003)), add(a, (0.0, d, 0.002))], [r, r * 0.65, r * 0.08], seg=8, ink=0.35)

    def lock(self, color, a, b, r=0.012, lift=0.02, flat=0.5):
        keep = self.H.m
        self.H.m = self.m
        self.H.lock(color, a, b, lift=lift, r=r, flat=flat)
        self.H.m = keep

    def eyes(self, az, el, rx, ry, pupil=0.0055, gold='#e3ac2c', rim='#1a0d08'):
        for side in (-1, 1):
            self.orb(rim, side * az, el, -0.0035, rx * 1.22, ry * 1.22, 0.0056, ink=0.0)
            self.orb(gold, side * az, el, 0.0, rx, ry, 0.0068, ink=0.3)
            self.orb('#120804', side * az * 0.96, el - 0.004, 0.0056, pupil, pupil, 0.003, ink=0.0)
            self.orb('#ffffff', side * az * 0.96 - 0.045, el + 0.028, 0.0078, 0.0018, 0.0018, 0.0015, ink=0.0, unlit=True)

    def pin(self, color, index):
        """The unclipped piece of the dharma wheel on the tie."""
        H = self.H
        y = H.pel + 0.68 * H.T
        z = H.front_z(0.0, y) + 0.030
        v, f = ellipsoid((0.0, y, z), 0.030, 0.0032, 0.0032, 12, 6, power=3.0)
        self.add('pinBar', v, f, '#d8b457', ink=0.25, weight=H.torso_w)
        a0 = -PI / 2 + index * TAU / 7
        for k, rad, col, dz in ((0, 0.019, '#c9a24a', 0.002), (1, 0.0135, color, 0.0055)):
            rings = []
            for r in (0.35, 1.0):
                rings.append([(math.cos(a0 + TAU / 7 * (j / 6)) * rad * r * 1.15, y - math.sin(a0 + TAU / 7 * (j / 6)) * rad * r * 1.15, z + dz) for j in range(7)])
            cx = sum(p[0] for r_ in rings for p in r_) / 14
            cy = sum(p[1] for r_ in rings for p in r_) / 14
            # centre the single wedge on the bar
            pts = [(p[0] - cx, p[1] - cy + y, p[2]) for r_ in rings for p in r_]

            def surf(u, w, o, pts=pts):
                j = min(5, int(u * 6))
                t = u * 6 - j
                a = tuple(lerp(pts[j][c], pts[j + 1][c], t) for c in range(3))
                b = tuple(lerp(pts[7 + j][c], pts[7 + j + 1][c], t) for c in range(3))
                p = tuple(lerp(a[c], b[c], w) for c in range(3))
                return (p[0], p[1], p[2] + o)

            v, f, _, _ = slab(surf, 1, 6, 0.0, 0.003)
            self.add('pinPiece', v, f, col, ink=0.4, weight=H.torso_w, unlit=k == 1)


def pride(H):
    """Tengu: the long-nosed mountain goblin — 'to become a tengu' means to grow conceited."""
    M = Mask(H, 'pride')
    red, dark, white = '#cb3422', '#7c150c', '#f1ece0'
    M.shell(red, [(0, 0.34), (0.2, 0.85), (0.5, 1.2), (0.8, 1.12), (1, 0.6)],
            lambda a, e: 0.011 + 0.008 * gauss(abs(a) - 0.6, 0.3) * gauss(e + 0.3, 0.25) + 0.007 * gauss(a, 0.8) * gauss(e - 0.28, 0.16))
    base = M.p(0.0, 0.07, -0.002)
    nose = [add(base, d) for d in ((0, 0, 0), (0, -0.008, 0.030), (0, -0.019, 0.063), (0, -0.027, 0.092), (0, -0.030, 0.108), (0, -0.031, 0.116))]
    M.horn(red, nose, [0.017, 0.0148, 0.0140, 0.0158, 0.0128, 0.004], seg=16, ink=0.8)
    M.eyes(0.37, 0.075, 0.0155, 0.0115, pupil=0.0052)
    for s in (-1, 1):
        M.ridge('#141012', [(s * 0.14, 0.12, 0.004, 0.002), (s * 0.34, 0.21, 0.006, 0.0036), (s * 0.60, 0.12, 0.003, 0.0012)])
        M.ridge(white, [(s * 0.07, 0.20, 0.004, 0.004), (s * 0.30, 0.34, 0.010, 0.0115), (s * 0.62, 0.33, 0.008, 0.009), (s * 0.98, 0.17, 0.003, 0.0008)])
        M.ridge(white, [(s * 0.34, 0.31, 0.014, 0.004), (s * 0.66, 0.21, 0.012, 0.004), (s * 0.92, 0.02, 0.004, 0.0006)])
        # white moustache sweeping past the nose
        M.ridge(white, [(s * 0.12, -0.38, 0.008, 0.005), (s * 0.40, -0.43, 0.012, 0.0085), (s * 0.66, -0.60, 0.007, 0.005), (s * 0.82, -0.84, 0.002, 0.0006)])
        M.ridge(dark, [(s * 0.12, 0.45, 0.001, 0.0016), (s * 0.45, 0.50, 0.001, 0.002), (s * 0.75, 0.42, 0.001, 0.0008)])
    M.lens('#240503', -0.46, 0.46, -0.55, 0.075, bend=-0.07)
    M.ridge('#9a1f12', [(-0.32, -0.68, 0.002, 0.001), (0.0, -0.64, 0.006, 0.0055), (0.32, -0.68, 0.002, 0.001)])
    for a, ln in ((-0.34, 0.055), (-0.12, 0.092), (0.12, 0.080), (0.32, 0.050)):
        p = M.p(a, -0.82, 0.004)
        M.horn(white, [p, add(p, (a * 0.012, -ln * 0.45, 0.008)), add(p, (a * 0.02, -ln, -0.002))], [0.0095, 0.0075, 0.0006], seg=8, ink=0.45)
    # tokin: the small black cap of a mountain ascetic, tied under the ears
    c = M.p(0.0, 0.70, -0.004)
    M.horn('#16161d', [c, add(c, (0, 0.020, 0.007)), add(c, (0, 0.040, 0.008)), add(c, (0, 0.045, 0.008))], [0.030, 0.025, 0.013, 0.001], seg=6, ink=0.8)
    for s in (-1, 1):
        rope(H=M, name='cord', pts=[add(c, (s * 0.022, 0.004, 0)), H.head_pt(s * 0.95, 0.55, 0.024), H.head_pt(s * 1.4, 0.15, 0.022), H.head_pt(s * 1.25, -0.5, 0.016)], r=0.0026, color='#101016', bone='head')
    M.pin('#8a5cd6', 0)
    return M


def greed(H):
    """Daikoku: the god of wealth — lacquered wood, lucky long ears and a hungry squint."""
    M = Mask(H, 'greed')
    wood, shade, black = '#cf9a50', '#8a5a22', '#17151c'
    M.shell(wood, [(0, 0.55), (0.18, 1.15), (0.45, 1.38), (0.75, 1.24), (1, 0.9)],
            lambda a, e: 0.011 + 0.016 * gauss(abs(a) - 0.55, 0.3) * gauss(e + 0.24, 0.24) + 0.006 * gauss(a, 0.5) * gauss(e + 0.85, 0.18), el0=-1.04, el1=0.58)
    for s in (-1, 1):
        c = H.head_pt(s * 1.62, -0.16, 0.016)
        v, f = ellipsoid(c, 0.0095, 0.043, 0.021, 14, 10)
        M.add('ear', v, f, wood, ink=0.7, soft=True)
        v, f = ellipsoid(add(c, (s * 0.008, -0.004, 0.003)), 0.004, 0.024, 0.010, 10, 8)
        M.add('earIn', v, f, shade, ink=0.0, soft=True)
        # narrowed laughing eyes with a gold glint, thick brows
        M.ridge('#160b04', [(s * 0.14, 0.015, 0.0015, 0.0016), (s * 0.35, 0.13, 0.0055, 0.0052), (s * 0.62, 0.0, 0.001, 0.0012)])
        M.ridge('#ffd552', [(s * 0.22, 0.028, 0.0032, 0.001), (s * 0.35, 0.065, 0.0055, 0.0022), (s * 0.50, 0.025, 0.003, 0.0008)], ink=0.0)
        M.ridge('#24160a', [(s * 0.10, 0.23, 0.002, 0.002), (s * 0.38, 0.34, 0.007, 0.0048), (s * 0.72, 0.19, 0.002, 0.0008)])
        M.ridge(shade, [(s * 0.55, -0.12, 0.001, 0.001), (s * 0.80, -0.34, 0.004, 0.0024), (s * 0.58, -0.62, 0.001, 0.0008)])
        M.ridge('#1c1208', [(s * 0.06, -0.33, 0.006, 0.0045), (s * 0.36, -0.40, 0.007, 0.0038), (s * 0.70, -0.33, 0.003, 0.0006)])
        M.ridge(shade, [(s * 0.1, 0.41, 0.0, 0.0008), (s * 0.5, 0.44, 0.001, 0.0016), (s * 0.8, 0.34, 0.0, 0.0006)])
    M.ridge(wood, [(0.0, 0.10, 0.0, 0.004), (0.0, -0.08, 0.005, 0.0075), (0.0, -0.17, 0.008, 0.009)])
    M.orb(wood, 0.0, -0.19, 0.004, 0.0145, 0.0115, 0.011)
    for s in (-1, 1):
        M.orb(wood, s * 0.15, -0.22, 0.002, 0.0072, 0.0066, 0.0068, ink=0.25)
    M.lens('#2a0e06', -0.72, 0.72, -0.55, 0.135, bend=0.13)
    M.lens('#e9b837', -0.62, 0.62, -0.485, 0.036, e=0.0016, bend=0.10, power=0.35)
    for i in range(-3, 4):
        M.ridge('#6a4408', [(i * 0.13, -0.462 + 0.10 * (i * 0.13 / 0.62) ** 2, 0.0, 0.0006), (i * 0.13, -0.515 + 0.10 * (i * 0.13 / 0.62) ** 2, 0.0, 0.0006)], steps=4, seg=5, ink=0.0)
    M.ridge('#a8402c', [(-0.34, -0.62, 0.001, 0.001), (0.0, -0.69, 0.005, 0.0048), (0.34, -0.62, 0.001, 0.001)])
    p = M.p(0.0, -0.82, 0.004)
    M.horn('#1c1208', [p, add(p, (0, -0.022, 0.006)), add(p, (0, -0.048, -0.002))], [0.010, 0.007, 0.0006], seg=8)
    # the soft black hood of Daikoku
    keep = H.m
    H.m = M.m
    y0 = H.hc[1] + H.rh * 0.46

    def slump(p, a, k, yy):
        x, y, z = p
        return (x + 0.014 * max(0.0, math.cos(a)) * smooth(yy), y + 0.012 * math.sin(a * 3 + 1) * clamp01(yy - 0.15) + 0.01 * math.cos(a) * smooth(yy), z - 0.012 * smooth(yy))

    H.revolve('zukin', black, [(1.08, 0.0), (1.34, 0.06), (1.54, 0.27), (1.44, 0.50), (1.05, 0.66), (0.55, 0.71), (0.1, 0.70)], y0, seg=40, deform=slump, tilt=0.10)
    H.revolve('zukinBand', '#2c2838', [(1.06, -0.02), (1.22, -0.015), (1.27, 0.13), (1.10, 0.15)], y0, seg=40, tilt=0.10, ink=0.5)
    H.revolve('zukinLine', '#c9a24a', [(1.24, 0.055), (1.285, 0.06), (1.29, 0.085), (1.24, 0.09)], y0, seg=40, tilt=0.10, ink=0.0)
    H.m = keep
    M.pin('#e2b13c', 1)
    return M


def clamp01(v):
    return max(0.0, min(1.0, v))


def wrath(H):
    """Shikami: the furious demon of the Noh stage — knotted brows, gilded eyes, a square snarl."""
    M = Mask(H, 'wrath')
    lac, deep, gold = '#80261a', '#511009', '#e8bc48'
    M.shell(lac, [(0, 0.72), (0.2, 1.02), (0.48, 1.22), (0.76, 1.2), (1, 0.62)],
            lambda a, e: 0.011 + 0.010 * gauss(a, 0.9) * gauss(e - 0.27, 0.16) + 0.008 * gauss(abs(a) - 0.7, 0.28) * gauss(e + 0.22, 0.2))
    M.eyes(0.36, 0.045, 0.0138, 0.0098, pupil=0.0048)
    for s in (-1, 1):
        M.ridge(deep, [(s * 0.04, 0.12, 0.005, 0.006), (s * 0.22, 0.33, 0.012, 0.0145), (s * 0.55, 0.35, 0.010, 0.011), (s * 0.98, 0.17, 0.001, 0.001)])
        M.ridge('#0e0807', [(s * 0.08, 0.14, 0.012, 0.002), (s * 0.30, 0.27, 0.022, 0.0058), (s * 0.62, 0.30, 0.017, 0.0042), (s * 0.95, 0.22, 0.004, 0.0006)])
        M.ridge('#0e0807', [(s * 0.13, 0.07, 0.007, 0.002), (s * 0.36, 0.135, 0.010, 0.0038), (s * 0.62, 0.12, 0.004, 0.001)])
        M.orb(lac, s * 0.24, 0.52, 0.001, 0.014, 0.010, 0.008, ink=0.35)
        M.ridge(deep, [(s * 0.55, -0.08, 0.001, 0.0012), (s * 0.86, -0.22, 0.006, 0.0042), (s * 0.72, -0.42, 0.001, 0.001)])
        M.ridge(deep, [(s * 0.15, -0.18, 0.002, 0.0016), (s * 0.55, -0.30, 0.006, 0.0036), (s * 0.82, -0.60, 0.001, 0.0008)])
    M.ridge(deep, [(0.0, 0.62, 0.0, 0.0006), (0.02, 0.46, 0.003, 0.0026), (0.0, 0.30, 0.0, 0.0006)])
    M.ridge(lac, [(0.0, 0.14, 0.002, 0.005), (0.0, -0.08, 0.008, 0.0095), (0.0, -0.17, 0.010, 0.012)])
    M.orb(lac, 0.0, -0.20, 0.006, 0.017, 0.012, 0.012)
    for s in (-1, 1):
        M.orb(lac, s * 0.18, -0.21, 0.004, 0.0105, 0.0088, 0.0092)
        M.spot('#160302', s * 0.17, -0.255, 0.052, 0.026, e=0.006)
    M.lens('#190302', -0.74, 0.74, -0.58, 0.175, bend=0.04, power=0.28)
    M.lens('#8c1a12', -0.40, 0.40, -0.66, 0.05, e=0.0015, power=0.5)
    for i, a in enumerate((-0.27, -0.09, 0.09, 0.27)):
        M.orb(gold, a, -0.445, 0.0, 0.0073, 0.0078, 0.0045, ink=0.3, power=3.4)
        M.orb(gold, a * 0.86, -0.715, 0.0, 0.0068, 0.0058, 0.0042, ink=0.3, power=3.4)
    for s in (-1, 1):
        M.tooth('#f2d47a', s * 0.46, -0.43, 0.030, 0.0072, down=True)
        M.tooth('#f2d47a', s * 0.56, -0.725, 0.025, 0.0064, down=False)
        # wild black hair spilling from the temples
        for a, b, r in (((1.05, 0.55, 0.012), (1.35, -0.75, 0.040), 0.019), ((1.3, 0.35, 0.012), (1.2, -1.05, 0.028), 0.015), ((1.6, 0.5, 0.012), (1.85, -0.85, 0.040), 0.022)):
            M.lock('#100b0c', (s * a[0], a[1], a[2]), (s * b[0], b[1], b[2]), r=r, lift=0.028)
    M.pin('#d23a2c', 2)
    return M


def envy(H):
    """Hannya: a woman turned demon by jealousy — gilded horns, grieving brow, a grin to the ears."""
    M = Mask(H, 'envy')
    ivory, low, shade, gold = '#e5d2ac', '#cf9678', '#a37f55', '#eac25a'
    M.shell(ivory, [(0, 0.16), (0.2, 0.74), (0.45, 1.22), (0.75, 1.16), (1, 0.66)],
            lambda a, e: 0.011 + 0.008 * gauss(a, 0.85) * gauss(e - 0.22, 0.14) + 0.011 * gauss(abs(a) - 0.62, 0.24) * gauss(e + 0.2, 0.17)
            + 0.010 * gauss(a, 0.24) * gauss(e + 0.92, 0.14), el0=-1.12, lower=low, split=-0.66)
    for s in (-1, 1):
        p = M.p(s * 0.50, 0.56, -0.006)
        a = [p, add(p, (s * 0.016, 0.030, 0.010)), add(p, (s * 0.033, 0.057, 0.011))]
        b = [a[2], add(p, (s * 0.050, 0.087, 0.004)), add(p, (s * 0.060, 0.115, -0.008)), add(p, (s * 0.062, 0.136, -0.020))]
        M.horn('#e8dab2', a, [0.0148, 0.0122, 0.0100], seg=12)
        M.horn(gold, b, [0.0100, 0.0072, 0.0040, 0.0006], seg=12)
        for q, r in ((a[1], 0.0132), (a[2], 0.0108)):
            M.horn('#8a6a30', [add(q, mul(norm(sub(a[2], a[1])), -0.002)), add(q, mul(norm(sub(a[2], a[1])), 0.002))], [r, r], seg=12, ink=0.0)
    M.eyes(0.35, 0.035, 0.0132, 0.0090, pupil=0.0040, gold=gold)
    for s in (-1, 1):
        M.ridge(shade, [(s * 0.04, 0.12, 0.006, 0.004), (s * 0.26, 0.27, 0.009, 0.008), (s * 0.62, 0.24, 0.005, 0.005), (s * 0.95, 0.06, 0.0, 0.001)])
        M.ridge('#26120a', [(s * 0.11, 0.07, 0.006, 0.0018), (s * 0.33, 0.145, 0.011, 0.0040), (s * 0.60, 0.10, 0.004, 0.0010)])
        M.spot('#4a3a36', s * 0.24, 0.46, 0.12, 0.055)
        M.ridge(shade, [(s * 0.52, -0.10, 0.001, 0.001), (s * 0.82, -0.24, 0.005, 0.0034), (s * 0.70, -0.46, 0.001, 0.0008)])
        # loose strands of hair painted from the parting
        for keys in ([(0.02, 0.70), (0.22, 0.52), (0.55, 0.47), (0.86, 0.26), (0.98, -0.08)], [(0.04, 0.66), (0.14, 0.44), (0.40, 0.40)], [(0.02, 0.71), (0.45, 0.64), (0.82, 0.44), (1.02, 0.14)]):
            M.ridge('#171010', [(s * a, e, -0.0028, 0.0016 if 0 < i < len(keys) - 1 else 0.0005) for i, (a, e) in enumerate(keys)], steps=18, seg=6, ink=0.0)
    M.ridge(ivory, [(0.0, 0.10, 0.0, 0.0035), (0.0, -0.10, 0.007, 0.0068), (0.0, -0.19, 0.009, 0.0078)])
    for s in (-1, 1):
        M.orb(ivory, s * 0.13, -0.215, 0.002, 0.0064, 0.0054, 0.0062, ink=0.25)
    M.lens('#4a0c0a', -0.88, 0.88, -0.56, 0.155, bend=0.19, power=0.42)
    M.lens('#a82a1e', -0.34, 0.34, -0.64, 0.045, e=0.0016, power=0.55)
    for i in range(-3, 4):
        a = i * 0.135
        M.orb(gold, a, -0.455 + 0.19 * (a / 0.88) ** 2, -0.001, 0.0054, 0.0058, 0.0036, ink=0.28, power=3.4)
    for i in range(-2, 3):
        M.orb(gold, i * 0.14, -0.70 + 0.06 * (i * 0.14 / 0.4) ** 2, -0.001, 0.0054, 0.0044, 0.0034, ink=0.28, power=3.4)
    for s in (-1, 1):
        M.tooth('#f6dc8a', s * 0.52, -0.40, 0.034, 0.0066, down=True)
        M.tooth('#f6dc8a', s * 0.52, -0.66, 0.028, 0.0058, down=False)
    M.ridge(shade, [(-0.2, -0.92, 0.0, 0.0008), (0.0, -0.88, 0.004, 0.003), (0.2, -0.92, 0.0, 0.0008)])
    M.pin('#3fae5a', 3)
    return M


def lust(H):
    """Kitsune: the fox that takes a beautiful shape to lead people astray."""
    M = Mask(H, 'lust')
    white, red, gold = '#f2ede2', '#c3282c', '#e3ac2c'
    M.shell(white, [(0, 0.24), (0.18, 0.62), (0.5, 1.24), (0.75, 1.2), (1, 0.8)], lambda a, e: 0.012 + 0.006 * gauss(abs(a) - 0.6, 0.35) * gauss(e + 0.05, 0.3), el0=-1.02, el1=0.66)
    root = M.p(0.0, -0.10, -0.008)
    v, f = tube([add(root, d) for d in ((0, 0.004, 0), (0, -0.009, 0.024), (0, -0.021, 0.047), (0, -0.030, 0.064), (0, -0.033, 0.071))],
                [(0.044, 0.034), (0.031, 0.026), (0.021, 0.018), (0.0135, 0.0125), (0.006, 0.006)], 18, ref=(1.0, 0.0, 0.0))
    M.add('snout', v, f, white, ink=0.75, soft=True)
    v, f = ellipsoid(add(root, (0, -0.0245, 0.072)), 0.0105, 0.0078, 0.0075, 14, 9)
    M.add('nose', v, f, '#17101a', ink=0.3, soft=True)
    for s in (-1, 1):
        rope(H=M, name='lip', pts=[add(root, (0, -0.046, 0.066)), add(root, (s * 0.012, -0.045, 0.052)), add(root, (s * 0.024, -0.040, 0.030)), add(root, (s * 0.038, -0.026, 0.008))], r=[0.0018, 0.0028, 0.0024, 0.0008], color=red, bone='head')
        for dy, dz, lx, ly in ((-0.026, 0.050, 0.075, -0.004), (-0.034, 0.048, 0.076, -0.022), (-0.040, 0.042, 0.062, -0.036)):
            rope(H=M, name='whisker', pts=[add(root, (s * 0.017, dy, dz)), add(root, (s * (0.017 + lx * 0.55), dy + ly * 0.35 + 0.004, dz - 0.006)), add(root, (s * (0.017 + lx), dy + ly, dz - 0.022))], r=[0.0009, 0.0008, 0.0002], color='#3a2c30', bone='head')
        # tall ears, red inside
        p = M.p(s * 0.66, 0.54, -0.012)
        ear = [p, add(p, (s * 0.012, 0.032, 0.002)), add(p, (s * 0.027, 0.065, 0.0)), add(p, (s * 0.036, 0.092, -0.006))]
        v, f = tube(ear, [(0.034, 0.013), (0.025, 0.010), (0.013, 0.007), (0.001, 0.001)], 14, ref=(1.0, 0.0, 0.0))
        M.add('ear', v, f, white, ink=0.75, soft=True)
        inner = [add(q, (0, 0, dz)) for q, dz in ((ear[0], 0.011), (ear[1], 0.0095), (ear[2], 0.0068), (ear[3], 0.001))]
        v, f = tube([add(inner[0], (s * 0.003, 0.010, 0))] + inner[1:], [(0.019, 0.004), (0.015, 0.0036), (0.0075, 0.0028), (0.0006, 0.0006)], 12, ref=(1.0, 0.0, 0.0))
        M.add('earIn', v, f, red, ink=0.25)
        # slanted eyes in vermilion, gold with a slit pupil
        M.lens(red, s * 0.10, s * 0.78, 0.095, 0.095, slope=0.075 * s * s, bend=0.0)
        M.lens(gold, s * 0.17, s * 0.62, 0.075, 0.052, e=0.0012, slope=0.055 * s * s)
        M.spot('#10080a', s * 0.37, 0.073, 0.034, 0.048, e=0.0024)
        M.ridge('#17101a', [(s * 0.11, 0.035, 0.001, 0.0008), (s * 0.40, 0.145, 0.002, 0.0024), (s * 0.82, 0.215, 0.0, 0.0004)], ink=0.0)
        M.lens(red, s * 0.08, s * 0.70, 0.335, 0.045, e=0.0004, bend=-0.04, slope=0.02 * s * s)
        for el, a1, w in ((-0.13, 0.95, 0.030), (-0.27, 0.86, 0.034), (-0.41, 0.70, 0.026)):
            M.lens(red, s * (a1 - 0.38), s * a1, el, w, e=0.0004, slope=0.05 * s * s)
    M.lens(red, -0.13, 0.13, 0.46, 0.19, e=0.0008, power=0.8)
    M.spot(gold, 0.0, 0.45, 0.04, 0.062, e=0.002)
    # a crimson cord with a gold bell
    p = H.head_pt(1.12, 0.16, 0.024)
    rope(H=M, name='cord', pts=[p, add(p, (0.020, -0.028, 0.004)), add(p, (0.020, -0.062, 0.006))], r=0.0028, color=red, bone='head')
    v, f = ellipsoid(add(p, (0.020, -0.070, 0.006)), 0.0095, 0.0095, 0.0095, 12, 8)
    M.add('bell', v, f, gold, ink=0.4)
    for dx in (-0.008, 0.0, 0.008):
        rope(H=M, name='tassel', pts=[add(p, (0.020, -0.078, 0.006)), add(p, (0.020 + dx, -0.115, 0.006))], r=[0.0036, 0.0012], color=red, bone='head')
    M.pin('#d9508e', 4)
    return M


def glut(H):
    """Shojo: the sea spirit who can never drink enough — a rosy smile and a long scarlet mane."""
    M = Mask(H, 'glut')
    rose, hair, black = '#e4735a', '#b81a10', '#17100e'
    M.shell(rose, [(0, 0.42), (0.18, 0.92), (0.45, 1.2), (0.75, 1.1), (1, 0.66)],
            lambda a, e: 0.011 + 0.011 * gauss(abs(a) - 0.56, 0.28) * gauss(e + 0.26, 0.2) + 0.005 * gauss(a, 0.4) * gauss(e + 0.85, 0.18), el0=-1.02, el1=0.7)
    for s in (-1, 1):
        M.spot('#d2543e', s * 0.58, -0.25, 0.20, 0.115)
        M.lens('#fff4e8', s * 0.15, s * 0.58, 0.045, 0.043, bend=-0.05)
        M.spot('#17100e', s * 0.35, 0.05, 0.075, 0.040, e=0.0014)
        M.ridge(black, [(s * 0.12, 0.045, 0.0015, 0.0014), (s * 0.35, 0.115, 0.0042, 0.0030), (s * 0.63, 0.035, 0.001, 0.0008)])
        M.ridge('#9a3524', [(s * 0.18, -0.015, 0.0, 0.0006), (s * 0.36, -0.05, 0.001, 0.0014), (s * 0.55, -0.01, 0.0, 0.0006)])
        M.spot('#5a3028', s * 0.34, 0.36, 0.14, 0.050)
        M.ridge('#9a3524', [(s * 0.56, -0.42, 0.0, 0.0006), (s * 0.66, -0.52, 0.002, 0.0018), (s * 0.58, -0.62, 0.0, 0.0006)])
        # black strands over the brow, parted in the middle
        for keys, r in (([(0.0, 0.69), (0.36, 0.60), (0.72, 0.42), (0.88, 0.14), (0.94, -0.20)], 0.0050), ([(0.02, 0.66), (0.26, 0.50), (0.52, 0.46), (0.70, 0.30)], 0.0026), ([(0.05, 0.66), (0.14, 0.52), (0.26, 0.47)], 0.0018)):
            M.ridge(black, [(s * a, e, -0.002, r if 0 < i < len(keys) - 1 else 0.0008) for i, (a, e) in enumerate(keys)], steps=18, seg=7, ink=0.0)
    M.ridge(rose, [(0.0, 0.08, 0.0, 0.003), (0.0, -0.11, 0.006, 0.0064), (0.0, -0.18, 0.008, 0.0074)])
    M.orb(rose, 0.0, -0.20, 0.002, 0.0115, 0.0090, 0.0090, ink=0.35)
    M.lens('#5a0e10', -0.50, 0.50, -0.52, 0.120, bend=0.105, power=0.48)
    M.lens('#fbf4e4', -0.38, 0.38, -0.475, 0.040, e=0.0016, bend=0.08, power=0.35)
    M.ridge('#c23a30', [(-0.52, -0.40, 0.001, 0.0008), (-0.22, -0.455, 0.004, 0.0030), (0.0, -0.43, 0.004, 0.0028), (0.22, -0.455, 0.004, 0.0030), (0.52, -0.40, 0.001, 0.0008)])
    M.ridge('#d8483c', [(-0.30, -0.63, 0.001, 0.001), (0.0, -0.69, 0.005, 0.0050), (0.30, -0.63, 0.001, 0.001)])
    keep = H.m
    H.m = M.m
    # thick enough to swallow the man's own slicked hair
    H.hair_cap(hair, lambda az: lerp(0.78, -0.45, smooth((abs(az) - 0.55) / 1.5)), thick=0.050, strands=13, depth=0.12, name='wig')
    hang(H, hair, 1.08, 0.50, H.sy - 0.13, flare=0.042, curl=-0.006, thick=0.030, wave=0.013, back_extra=0.055, n=30,
         weight=lambda p: 'head' if p[1] > H.hc[1] - 0.05 else ([('head', 0.55), ('chest', 0.45)] if p[1] > H.sy + 0.03 else 'chest'))
    for s in (-1, 1):
        for a, b, r in (((0.1, 1.15, 0.026), (1.22, -0.50, 0.052), 0.026), ((0.5, 1.2, 0.026), (1.62, -0.85, 0.056), 0.030)):
            H.lock('#d0301c', (s * a[0], a[1], a[2]), (s * b[0], b[1], b[2]), lift=0.038, r=r, flat=0.45)
    # the low golden headband
    band = [H.head_pt(a, 0.66 - 0.10 * (a / 1.3) ** 2, 0.055) for a in samples(-1.35, 1.35, 21)]
    rope(H=H, name='band', pts=band, r=0.0058, color='#d8ab3c', bone='head', ink=0.45)
    for s in (-1, 1):
        p = band[0] if s < 0 else band[-1]
        v, f = ellipsoid(p, 0.0095, 0.0095, 0.0095, 12, 8)
        H.m.add('bead', v, f, H.m.mat('#e8bc48'), 'head', ink=0.4)
        for dz in (0.004, -0.006):
            rope(H=H, name='tassel', pts=[p, add(p, (s * 0.012, -0.035, dz)), add(p, (s * 0.016, -0.068, dz * 2))], r=[0.0030, 0.0042, 0.0012], color='#d8ab3c', bone='head')
    H.m = keep
    M.pin('#e8782e', 5)
    return M


def sloth(H):
    """Yase-otoko: the wasted ghost of the Noh stage — hollow cheeks and eyes that have given up."""
    M = Mask(H, 'sloth')
    pale, hollow, bone, black = '#a9ae9c', '#6a7062', '#d9d2b4', '#1b1c1b'
    M.shell(pale, [(0, 0.30), (0.2, 0.72), (0.38, 0.86), (0.6, 1.14), (0.8, 1.08), (1, 0.64)],
            lambda a, e: 0.0135 - 0.0085 * gauss(abs(a) - 0.52, 0.20) * gauss(e + 0.38, 0.17) - 0.0060 * gauss(abs(a) - 0.37, 0.20) * gauss(e - 0.05, 0.13)
            + 0.0105 * gauss(abs(a) - 0.74, 0.20) * gauss(e + 0.12, 0.11) + 0.0065 * gauss(a, 0.75) * gauss(e - 0.27, 0.12), el0=-1.08, el1=0.72)
    for s in (-1, 1):
        M.spot(hollow, s * 0.37, 0.055, 0.25, 0.145)
        M.spot(hollow, s * 0.50, -0.38, 0.16, 0.17)
        M.lens('#10130e', s * 0.15, s * 0.57, 0.025, 0.052, e=0.0012, slope=-0.025 * s * s, bend=0.01)
        M.lens('#b3a268', s * 0.23, s * 0.49, 0.012, 0.022, e=0.0022, slope=-0.018 * s * s)
        M.spot('#0c0e0a', s * 0.35, 0.010, 0.032, 0.022, e=0.0032)
        M.ridge(pale, [(s * 0.11, 0.050, 0.001, 0.0016), (s * 0.34, 0.098, 0.0042, 0.0050), (s * 0.62, 0.005, 0.001, 0.0010)])
        M.ridge('#565c4c', [(s * 0.15, -0.030, 0.0, 0.0006), (s * 0.35, -0.075, 0.002, 0.0020), (s * 0.55, -0.045, 0.0, 0.0006)])
        M.ridge('#2c2f28', [(s * 0.08, 0.32, 0.002, 0.0010), (s * 0.36, 0.25, 0.004, 0.0024), (s * 0.66, 0.13, 0.001, 0.0006)])
        M.ridge('#9ca290', [(s * 0.94, -0.05, 0.0, 0.0012), (s * 0.70, -0.13, 0.004, 0.0042), (s * 0.40, -0.26, 0.001, 0.0008)])
        M.ridge('#565c4c', [(s * 0.17, -0.22, 0.001, 0.0010), (s * 0.34, -0.44, 0.003, 0.0022), (s * 0.40, -0.66, 0.0, 0.0006)])
        # thin whiskers and strands across the forehead
        M.ridge('#34362e', [(s * 0.06, -0.34, 0.003, 0.0009), (s * 0.30, -0.44, 0.005, 0.0012), (s * 0.52, -0.80, 0.001, 0.0003)], ink=0.0)
        for keys in ([(0.02, 0.70), (0.30, 0.55), (0.58, 0.52), (0.74, 0.28), (0.96, -0.02), (0.88, -0.40)], [(0.05, 0.70), (0.55, 0.64), (0.86, 0.36), (0.92, 0.12)]):
            M.ridge(black, [(s * a, e, -0.002, 0.0012 if 0 < i < len(keys) - 1 else 0.0004) for i, (a, e) in enumerate(keys)], steps=20, seg=5, ink=0.0)
        for a, b, r in (((0.95, 0.60, 0.012), (1.18, -0.95, 0.030), 0.012), ((1.25, 0.50, 0.012), (1.42, -1.20, 0.036), 0.010), ((1.55, 0.35, 0.012), (1.62, -1.05, 0.030), 0.008)):
            M.lock(black, (s * a[0], a[1], a[2]), (s * b[0], b[1], b[2]), r=r, lift=0.020)
    for el, w, bend in ((0.44, 0.50, 0.030), (0.55, 0.38, 0.022)):
        M.ridge('#5a6050', [(-w, el - bend, 0.0, 0.0005), (-w * 0.4, el + bend, 0.001, 0.0014), (0.0, el - bend * 0.4, 0.001, 0.0012), (w * 0.4, el + bend, 0.001, 0.0014), (w, el - bend, 0.0, 0.0005)], steps=18, ink=0.0)
    M.ridge(pale, [(0.0, 0.14, 0.0, 0.0026), (0.0, -0.10, 0.007, 0.0052), (0.0, -0.20, 0.009, 0.0064)])
    for s in (-1, 1):
        M.orb(pale, s * 0.11, -0.22, 0.001, 0.0052, 0.0044, 0.0052, ink=0.25)
    M.lens('#191512', -0.42, 0.42, -0.57, 0.100, bend=-0.075, power=0.5)
    M.lens(bone, -0.27, 0.27, -0.525, 0.032, e=0.0016, bend=-0.03, power=0.3)
    for i in (-2, -1, 0, 1, 2):
        M.ridge('#6a6244', [(i * 0.09, -0.50, 0.0, 0.0005), (i * 0.09, -0.545, 0.0, 0.0005)], steps=4, seg=5, ink=0.0)
    M.ridge('#7a705c', [(-0.34, -0.68, 0.0, 0.0010), (0.0, -0.665, 0.005, 0.0038), (0.34, -0.68, 0.0, 0.0010)])
    for a, ln in ((-0.10, 0.045), (0.02, 0.060), (0.13, 0.038)):
        p = M.p(a, -0.86, 0.004)
        M.horn('#34362e', [p, add(p, (a * 0.01, -ln * 0.5, 0.006)), add(p, (a * 0.03, -ln, -0.002))], [0.0022, 0.0014, 0.0002], seg=6, ink=0.2)
    M.pin('#6aa6d8', 6)
    return M


MASKS = {'pride': pride, 'greed': greed, 'wrath': wrath, 'envy': envy, 'lust': lust, 'glut': glut, 'sloth': sloth}


def props():
    """Things Split's personalities hold (grip at the origin)."""
    out = {}
    P = out['coins'] = Bare('coins')
    # a heap of gold koban between two cupped hands; the grip is the right hand
    spots = [(-0.062, 0.022, 0.000, 0.1), (-0.030, 0.025, 0.016, -0.5), (-0.096, 0.024, 0.012, 0.6), (-0.055, 0.032, -0.018, -0.9), (-0.084, 0.034, -0.008, 0.3),
             (-0.040, 0.040, -0.004, 0.8), (-0.066, 0.046, 0.012, -0.2), (-0.016, 0.018, -0.006, 0.4), (-0.115, 0.016, -0.004, -0.4), (-0.062, 0.056, -0.004, 0.5)]
    for i, (x, y, z, a) in enumerate(spots):
        v, f = ellipsoid((x, y, z), 0.029, 0.0042, 0.018, 18, 6, power=2.4)
        ca, sa = math.cos(a), math.sin(a)
        v = [(x + (p[0] - x) * ca - (p[2] - z) * sa, p[1] + (p[0] - x) * 0.22 * math.sin(i * 2.1), z + (p[0] - x) * sa + (p[2] - z) * ca) for p in v]
        P.m.add('koban', v, f, P.m.mat('#e9b837' if i % 3 else '#f6d36a'), 'pelvis', ink=0.5)
    P = out['sakazuki'] = Bare('sakazuki')
    c = (-0.006, 0.0, 0.020)
    _lathe(P, 'foot', [(0.020, 0.004), (0.026, 0.006), (0.022, 0.020)], '#7a0e08', c=c, seg=28)
    _lathe(P, 'bowl', [(0.018, 0.018), (0.052, 0.027), (0.072, 0.045), (0.076, 0.050), (0.071, 0.052)], '#b81a12', c=c, seg=36)
    _lathe(P, 'gilt', [(0.071, 0.049), (0.066, 0.0535), (0.048, 0.0525), (0.040, 0.0515)], '#e3ac2c', c=c, seg=36, ink=0.0)
    _lathe(P, 'sake', [(0.050, 0.0525), (0.030, 0.0545), (0.004, 0.055)], '#fdf4d2', c=c, seg=28, ink=0.0)
    P = out['tokkuri'] = Bare('tokkuri')
    _lathe(P, 'flask', [(0.016, 0.006), (0.019, -0.004), (0.012, -0.020), (0.016, -0.044), (0.039, -0.072), (0.043, -0.102), (0.037, -0.128), (0.024, -0.136)], '#e9e4d6', seg=30)
    _lathe(P, 'stripe', [(0.041, -0.082), (0.0442, -0.088), (0.0442, -0.100), (0.041, -0.108)], '#2c4a8a', seg=30, ink=0.0)
    return out
