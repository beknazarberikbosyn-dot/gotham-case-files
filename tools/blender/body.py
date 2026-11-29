"""Parametric humanoid: every character gets its own skeleton dimensions, torso
cross-sections, head sculpt, hair and clothes. cast.py holds the characters."""

import math

from geo import (PI, TAU, Model, add, sub, mul, dot, cross, length, norm, lerp, lerp3,
                 clamp, smooth, gauss, sgnpow, spline, samples, loft, tube, bezier,
                 ellipsoid, slab)

FRONT = PI / 2


def tone(c, k):
    c = c.lstrip('#')
    rgb = [int(c[i:i + 2], 16) for i in (0, 2, 4)]
    t = 255 if k >= 0 else 0
    return '#' + ''.join('%02x' % round(v + (t - v) * min(1, abs(k))) for v in rgb)


class Humanoid:
    def __init__(self, name, **d):
        self.m = Model(name)
        h = self.h = d['h']
        s = self.s = h / 1.75
        self.rw, self.rh, self.rd = d.get('head', (0.095 * s, 0.121 * s, 0.108 * s))
        self.T = d.get('torso', 0.49 * s)
        self.ankle = d.get('ankle', 0.075 * s)
        self.head_off = d.get('head_off', self.rh + 0.036 * s)
        leg = h - (self.rh + self.head_off + 0.03 * s + self.T + 0.03 * s + self.ankle)
        self.sw = d.get('sw', 0.185 * s)
        self.hw = d.get('hw', 0.092 * s)
        ua, fa = d.get('arm', (0.30 * s, 0.265 * s))
        self.ua, self.fa = ua, fa
        self.hs = d.get('hand', 1.0) * s
        self.foot = d.get('foot', 0.175 * s)
        self.stance = d.get('stance', 0.105 * s)
        self.stoop = d.get('stoop', 0.0)
        self.arm_r = d.get('arm_r', (0.058, 0.050, 0.041, 0.043, 0.029))
        self.leg_r = d.get('leg_r', (0.088, 0.072, 0.052, 0.056, 0.040))
        self.neck_r = d.get('neck_r', 0.047 * s)
        self.pel = self.ankle + 0.03 * s + leg
        self.sy = self.pel + self.T
        self.rows = d['torso_rows']      # (t, half width, front, back, z centre, squareness)
        self.hc = (0.0, self.sy + 0.03 * s + self.head_off, d.get('head_z', 0.012 * s))
        self.hf = d.get('face', {})
        self.joints = {}
        self.hand_meta = {}
        j = self.joints
        j['pel'] = (0.0, self.pel, 0.0)
        j['chest'] = (0.0, self.pel + self.T * 0.6, 0.0)
        j['neck'] = (0.0, self.sy + 0.03 * s, 0.005 * s)
        j['head'] = self.hc
        a = math.radians(d.get('a_pose', 14))
        for side, L in ((-1, 'L'), (1, 'R')):
            sh = (side * self.sw, self.sy, -0.01 * s)
            dr = (side * math.sin(a), -math.cos(a), 0.0)
            el = add(sh, mul(dr, ua))
            wr = add(el, mul(dr, fa))
            j['sh' + L], j['el' + L], j['wr' + L] = sh, el, wr
            j['ha' + L] = add(wr, mul(dr, 0.055 * self.hs))
            hip = (side * self.hw, self.pel - 0.03 * s, 0.0)
            an = (side * self.stance, self.ankle, 0.0)
            kn = add(lerp3(hip, an, 0.505), (0, 0, 0.006))
            j['hip' + L], j['kn' + L], j['an' + L] = hip, kn, an
            j['toe' + L] = (side * (self.stance + 0.12 * self.foot), self.ankle - 0.045 * s, self.foot)

    # ------------------------------------------------------------ torso
    def prof(self, y):
        t = (y - self.pel) / self.T
        return spline(self.rows, t)

    def torso_pt(self, y, th, o=0.0):
        rx, zf, zb, zc, e = self.prof(y)
        c, s = math.cos(th), math.sin(th)
        return ((rx + o) * sgnpow(c, 2 / e), y, zc + ((zf if s > 0 else zb) + o) * sgnpow(s, 2 / e))

    def front_z(self, x, y):
        rx, zf, zb, zc, e = self.prof(y)
        q = min(abs(x) / max(rx, 1e-3), 0.975)
        return zc + zf * (1 - q ** e) ** (1 / e)

    def torso_w(self, p):
        t = (p[1] - self.pel) / self.T
        if t < 0.08:
            return 'pelvis'
        if t < 0.40:
            k = smooth((t - 0.08) / 0.32)
            return [('pelvis', 1 - k), ('spine', k)]
        if t < 0.76:
            k = smooth((t - 0.44) / 0.30)
            return [('spine', 1 - k), ('chest', k)]
        return 'chest'

    def torso(self, color, seg=26, rows=20, folds=0.0, lower=None, split=0.03):
        """lower: trouser colour below the waist."""
        y0 = self.pel + self.rows[0][0] * self.T
        y1 = self.pel + self.rows[-1][0] * self.T
        rings = []
        for i, y in enumerate(samples(y0, y1, rows)):
            ring = []
            for j in range(seg):
                th = j / seg * TAU
                k = 0.0
                if folds:
                    k = folds * math.sin(th * 5 + y * 31) * gauss((y - self.pel - self.T * 0.22) / (self.T * 0.2), 1)
                ring.append(self.torso_pt(y, th, k))
            rings.append(ring)
        v, f = loft(rings)
        mat = self.m.mat(color)
        if lower:
            upper, low, cut = mat, self.m.mat(lower), self.pel + split * self.T
            mat = lambda c: low if c[1] < cut else upper
        self.m.add('torso', v, f, mat, self.torso_w)

    # ------------------------------------------------------------ front-conforming cloth
    def front(self, name, y0, y1, xl, xr, off, color, th=0.004, rows=12, cols=6, ink=0.75,
              surf_z=None, weight=None, cloth=None):
        """A strip on the front of the body. xl/xr: fn(v) with v = 0 at y0 and 1 at y1."""
        zf = surf_z or self.front_z

        def surf(u, v, o):
            y = lerp(y0, y1, v)
            x = lerp(xl(v), xr(v), u)
            z = zf(x, y)
            dx = (zf(x + 0.004, y) - zf(x - 0.004, y)) / 0.008
            dy = (zf(x, y + 0.006) - zf(x, y - 0.006)) / 0.012
            n = norm((-clamp(dx, -2.5, 2.5), -clamp(dy, -1.5, 1.5), 1.0))
            return add((x, y, z), mul(n, o))

        v, f, _, keep = slab(surf, rows, cols, off, th, back=False, rim=th > 0.0025)
        self.m.add(name, v, f, self.m.mat(color), weight or self.torso_w, ink=ink, cloth=cloth, keep=keep)

    def both(self, name, y0, y1, xi, xo, off, color, **kw):
        """Mirrored pair of strips; xi/xo are inner/outer distances from the centre line."""
        self.front(name + 'R', y0, y1, xi, xo, off, color, **kw)
        self.front(name + 'L', y0, y1, lambda v: -xo(v), lambda v: -xi(v), off, color, **kw)

    def button(self, x, y, color, r=0.012, off=0.012, surf_z=None, weight=None):
        z = (surf_z or self.front_z)(x, y) + off
        v, f = ellipsoid((x, y, z), r, r, r * 0.5, 8, 5)
        self.m.add('button', v, f, self.m.mat(color), weight or self.torso_w, ink=0.45)

    def band(self, name, y0, y1, color, off=0.012, th=0.005, seg=32, rows=2, gap=0.0, ink=0.8, wave=None):
        """A ring around the torso (belt, waistband, hem)."""
        def surf(u, v, o):
            a = FRONT + gap + u * (TAU - 2 * gap)
            y = lerp(y0, y1, v) + (wave(a) if wave else 0)
            return self.torso_pt(y, a, o)

        v, f, _, keep = slab(surf, rows, seg, off, th, closed_u=gap == 0, back=False)
        self.m.add(name, v, f, self.m.mat(color), self.torso_w, ink=ink, keep=keep)

    def skirt(self, name, y_top, y_hem, color, hem=(0.2, 0.14, 0.15), off=0.006, gap=(0.0, 0.0),
              folds=0.0, nf=9, follow=0.95, seg=36, rows=14, ragged=0.0, arc=None, th=0.005, flare_pow=1.0):
        """Coat tails, skirts and aprons: a surface hanging from the waist to the hem.
        hem = (half width, front, back). gap = opening half angle at top and hem."""
        top = self.prof(y_top)

        def surf(u, v, o):
            if arc:
                a = FRONT - arc + u * 2 * arc
            else:
                g = lerp(gap[0], gap[1], v)
                a = FRONT + g + u * (TAU - 2 * g)
            y = lerp(y_top, y_hem, v)
            if ragged and v > 0.99:
                y += ragged * (math.sin(a * 11) + 0.6 * math.sin(a * 23 + 1))
            k = v ** flare_pow
            base = self.prof(y) if y > self.pel - 0.08 else None
            rx, zf, zb, zc, e = top
            rx = lerp(rx, hem[0], k)
            zf = lerp(zf, hem[1], k)
            zb = lerp(zb, hem[2], k)
            zc = lerp(zc, 0.0, k)
            if base:                       # never cut into the hips: keep a clear margin over them
                rx = max(rx, base[0] + 0.009)
                zf = max(zf, base[1] + 0.009)
                zb = max(zb, base[2] + 0.009)
            ripple = 1 + folds * v * math.sin(a * nf)
            c, s = math.cos(a), math.sin(a)
            e2 = lerp(e, 2.1, k)
            return ((rx * ripple + o) * sgnpow(c, 2 / e2), y, zc + ((zf if s > 0 else zb) * ripple + o) * sgnpow(s, 2 / e2))

        closed = not arc and gap == (0.0, 0.0)
        v, f, _, _ = slab(surf, max(5, round(rows * 0.72)), max(14, round(seg * 0.72)), off, th, closed_u=closed)
        span = y_top - y_hem

        def cl(p):
            return follow * smooth((self.pel + 0.07 * self.s - p[1]) / max(0.2, min(span, 0.42)))

        self.m.add(name, v, f, self.m.mat(color), lambda p: self.torso_w(p) if p[1] > self.pel else 'pelvis', cloth=cl)
        return surf

    # ------------------------------------------------------------ limbs
    def neck(self, color, r=None):
        r = r or self.neck_r
        y0, y1 = self.sy - 0.03 * self.s, self.hc[1] - self.rh * 0.35
        path = [(0.0, lerp(y0, y1, t), lerp(-0.004, self.hc[2] - 0.008, t)) for t in samples(0, 1, 8)]
        radii = [(r * k, r * k * 0.98) for k in (1.35, 1.12, 1.02, 0.98, 0.97, 0.98, 1.0, 1.02)]
        v, f = tube(path, radii, 16, ref=(1.0, 0.0, 0.0))
        ny = self.joints['neck'][1]

        def w(p):
            if p[1] < ny:
                return 'chest'
            k = clamp((p[1] - ny) / (y1 - ny))
            return [('neck', 1 - k * k * 0.8), ('head', k * k * 0.8)]

        self.m.add('neck', v, f, self.m.mat(color), w, ink=0.7)

    def _limb(self, a, b, c, keys, seg, n, power=2.0, depth=1.0):
        l1, l2 = length(sub(b, a)), length(sub(c, b))
        L = l1 + l2
        ts = []
        for i in range(n):
            t = i / (n - 1)
            j = l1 / L
            ts.append(clamp(t + 0.09 * math.sin((t - j) * TAU) * -0.5))   # more rings near the joint
        ts = sorted(set(round(x, 4) for x in ts))
        path, radii = [], []
        for t in ts:
            d = t * L
            p = lerp3(a, b, d / l1) if d <= l1 else lerp3(b, c, (d - l1) / l2)
            path.append(p)
            r = spline(keys, t)[0]
            radii.append((r, r * depth))
        return tube(path, radii, seg, ref=(1.0, 0.0, 0.0), power=power)

    def arms(self, color, skin, sleeve=1.0, cuff=None, radii=None, puff=0.0, rolled=None, seg=12, cuff_r=1.16):
        """sleeve: fraction of the arm covered (1 = to the wrist)."""
        r = radii or self.arm_r
        J = self.joints
        for side, L in ((-1, 'L'), (1, 'R')):
            sh, el, wr = J['sh' + L], J['el' + L], J['wr' + L]
            dr = norm(sub(el, sh))
            L1 = self.ua / (self.ua + self.fa)
            keys = [(0.0, r[0] * 0.72), (0.09, r[0] * 0.88), (0.2, r[1] * 1.05), (0.33, r[1]), (L1, r[2]), (L1 + 0.14, r[3]), (0.82, (r[3] + r[4]) / 2), (1.0, r[4])]
            end = add(wr, mul(dr, 0.006))

            def w(p, sh=sh, dr=dr, L=L):
                d = dot(sub(p, sh), dr)
                if d < 0.07 * self.s:
                    k = clamp(0.55 + d / (0.07 * self.s) * 0.45)
                    return [('chest', 1 - k), ('ua' + L, k)]
                k = smooth((d - self.ua + 0.055) / 0.11)
                return [('ua' + L, 1 - k), ('fa' + L, k)]

            start = add(sh, (-side * r[0] * 0.34, -r[0] * 0.36, 0.0))
            v, f = self._limb(start, el, end, keys, seg, 19)
            if sleeve >= 0.999:
                self.m.add('arm' + L, v, f, self.m.mat(color), w)
            else:
                cut = sleeve * (self.ua + self.fa)
                cm, sm = self.m.mat(color), self.m.mat(skin)
                self.m.add('arm' + L, v, f, lambda c, cut=cut, sh=sh, dr=dr: cm if dot(sub(c, sh), dr) < cut else sm, w)
                # sleeve edge: a short open cuff that stands proud of the skin
                rk = spline(keys, sleeve)[0]
                a = add(sh, mul(dr, cut - 0.045 * self.s))
                b = add(sh, mul(dr, cut + 0.006))
                pv, pf = tube([a, lerp3(a, b, 0.5), b], [rk * 1.12, rk * 1.19, rk * 1.15], seg, ref=(1.0, 0.0, 0.0))
                self.m.add('sleeve' + L, pv, pf, self.m.mat(rolled or color), w)
            if puff:
                c = add(sh, mul(dr, 0.075 * self.s))
                pv, pf = ellipsoid(c, r[0] * puff, r[0] * puff * 1.15, r[0] * puff, 14, 10,
                                   deform=lambda p, c=c: add(c, mul(sub(p, c), 1 + 0.06 * math.sin(math.atan2(p[2] - c[2], p[0] - c[0]) * 7))))
                self.m.add('puff' + L, pv, pf, self.m.mat(color), [('ua' + L, 0.8), ('chest', 0.2)])
            else:
                pv, pf = ellipsoid(add(sh, (-side * r[0] * 0.42, -r[0] * 0.42, 0.0)), r[0] * 0.92, r[0] * 0.80, r[0] * 0.94, seg, 8)
                self.m.add('shoulder' + L, pv, pf, self.m.mat(color), [('chest', 0.55), ('ua' + L, 0.45)], ink=0.35)
            if cuff:
                a = add(wr, mul(dr, -0.045 * self.s))
                b = add(wr, mul(dr, 0.008))
                pv, pf = tube([a, lerp3(a, b, 0.5), b], [r[4] * cuff_r, r[4] * cuff_r * 1.04, r[4] * cuff_r], seg, ref=(1.0, 0.0, 0.0))
                self.m.add('cuff' + L, pv, pf, self.m.mat(cuff), 'fa' + L)

    def hands(self, color, scale=1.0):
        J = self.joints
        hs = self.hs * scale
        mat = self.m.mat(color)
        for side, L in ((-1, 'L'), (1, 'R')):
            W, el = J['wr' + L], J['el' + L]
            d = norm(sub(W, el))
            w = (0.0, 0.0, 1.0)
            n = norm(mul(cross(d, w), side))

            def P(a, b, c, W=W, d=d, n=n):
                return add(W, add(mul(d, a * hs), add(mul(w, b * hs), mul(n, c * hs))))

            path = [P(a, 0, c) for a, c in ((-0.012, 0), (0.012, 0), (0.038, 0.001), (0.064, 0.001), (0.084, 0.002))]
            radii = [(0.025, 0.019), (0.031, 0.019), (0.042, 0.017), (0.043, 0.014), (0.036, 0.009)]
            rv = [(a * hs, b * hs) for a, b in radii]
            v, f = tube(path, rv, 12, ref=w, power=2.7)
            self.m.add('palm' + L, v, f, mat, 'ha' + L, ink=0.55)
            for off, ln, r in ((-0.028, 0.058, 0.0088), (-0.0095, 0.072, 0.0097), (0.0095, 0.078, 0.01), (0.028, 0.068, 0.0098)):
                pts = [P(0.07, off, 0.001), P(0.09, off * 1.02, 0.001), P(0.09 + ln * 0.45, off * 1.05, 0.004),
                       P(0.09 + ln * 0.8, off * 1.07, 0.012), P(0.09 + ln, off * 1.08, 0.019)]
                rr = [r * 1.12 * hs, r * 1.16 * hs, r * 1.08 * hs, r * 0.95 * hs, r * 0.45 * hs]
                v, f = tube(pts, rr, 7, ref=w)
                knuckle = dot(sub(P(0.09, 0, 0), W), d)
                self.m.add('finger' + L, v, f, mat,
                           lambda p, k=knuckle, W=W, d=d, L=L: 'ha' + L if dot(sub(p, W), d) < k - 0.004 * hs else
                           ([('ha' + L, 0.5), ('fg' + L, 0.5)] if dot(sub(p, W), d) < k + 0.006 * hs else 'fg' + L), ink=0.4)
            tb = [P(0.014, 0.022, 0.006), P(0.036, 0.042, 0.012), P(0.06, 0.054, 0.019), P(0.078, 0.059, 0.024), P(0.087, 0.06, 0.026)]
            v, f = tube(tb, [0.018 * hs, 0.015 * hs, 0.0125 * hs, 0.0105 * hs, 0.0055 * hs], 8, ref=w)
            self.m.add('thumb' + L, v, f, mat, 'tb' + L, ink=0.4)
            tdir = norm(sub(tb[-1], tb[0]))
            tgt = norm(add(mul(n, 1.0), mul(w, -0.7)))
            self.hand_meta[L] = {'kn': P(0.09, 0, 0.001), 'fax': norm(cross(d, n)), 'tb': tb[0], 'tax': norm(cross(tdir, tgt)), 'n': n}

    def legs(self, color, radii=None, seg=12, hem=None):
        r = radii or self.leg_r
        J = self.joints
        for side, L in ((-1, 'L'), (1, 'R')):
            hip, kn, an = J['hip' + L], J['kn' + L], J['an' + L]
            top = add(hip, (-side * 0.006, 0.075 * self.s, -0.004))
            keys = [(0.0, r[0] * 0.86), (0.1, r[0]), (0.28, r[1]), (0.53, r[2]), (0.66, r[3]), (0.84, (r[3] + r[4]) / 2), (1.0, r[4])]
            end = add(an, (0.0, -0.02 * self.s, 0.0))
            v, f = self._limb(top, kn, end, keys, seg, 19)

            def w(p, kn=kn, L=L):
                hipy = self.joints['hip' + L][1]
                if p[1] > hipy - 0.07 * self.s:
                    k = clamp((hipy + 0.05 - p[1]) / (0.12 * self.s))
                    return [('pelvis', 1 - k), ('th' + L, k)]
                k = smooth((kn[1] - p[1] + 0.06) / 0.12)
                return [('th' + L, 1 - k), ('sn' + L, k)]

            self.m.add('leg' + L, v, f, self.m.mat(color), w)
            if hem:
                a, b = (an[0], an[1] + 0.035, an[2]), (an[0], an[1] - 0.004, an[2])
                v, f = tube([a, lerp3(a, b, 0.5), b], [r[4] * 1.2, r[4] * 1.25, r[4] * 1.2], seg, ref=(1.0, 0.0, 0.0))
                self.m.add('hem' + L, v, f, self.m.mat(hem), 'sn' + L)

    def shoes(self, color, sole, kind='shoe', width=1.0, toe=1.0, heel=0.0, shaft=0.0, lace=None):
        J = self.joints
        s = self.s
        for side, L in ((-1, 'L'), (1, 'R')):
            an = J['an' + L]
            back, front = -0.068 * s, self.foot + 0.055 * s * toe
            low = {'shoe': 0.088, 'sneaker': 0.1, 'boot': 0.115, 'pump': 0.07, 'sandal': 0.06}[kind] * s
            keys = [(0.0, 0.030, 0.70), (0.08, 0.047, 0.97), (0.22, 0.052, 1.0), (0.45, 0.054, 0.86), (0.66, 0.057, 0.62), (0.84, 0.054, 0.50), (0.95, 0.040, 0.40), (1.0, 0.018, 0.24)]

            def ring_at(t, y_lo, y_hi, wk, side=side, an=an):
                z = lerp(back, front, t)
                hw = spline(keys, t)[0] * width * s * wk
                x0 = an[0] + side * 0.12 * z
                cy, hh = (y_lo + y_hi) / 2, (y_hi - y_lo) / 2
                ring = []
                for j in range(12):
                    a = j / 12 * TAU
                    c, sn_ = math.cos(a), math.sin(a)
                    ring.append((x0 + hw * sgnpow(c, 0.78), cy + hh * sgnpow(sn_, 0.72 if sn_ < 0 else 0.95), z))
                return ring

            ts = samples(0, 1, 11)
            sole_h = (0.03 if kind == 'sneaker' else 0.018) * s
            lift = lambda t: heel * s * clamp(1 - t * 1.7)
            up = [ring_at(t, sole_h * 0.25 + lift(t), max(sole_h + 0.014 + lift(t), low * spline(keys, t)[1] + lift(t) * 0.8), 1.0) for t in ts]
            v, f = loft(up)
            self.m.add('shoe' + L, v, f, self.m.mat(color), 'ft' + L, ink=0.8)
            so = [ring_at(t, lift(t) * (1.0 if t < 0.3 else 0.5), sole_h + lift(t), 1.05) for t in ts]
            if heel:
                so = [ring_at(t, (0.0 if t < 0.2 or t > 0.5 else lift(t) * 0.9), sole_h * 0.7 + lift(t), 1.02) for t in ts]
            v, f = loft(so)
            self.m.add('sole' + L, v, f, self.m.mat(sole), 'ft' + L, ink=0.7)
            if lace:
                for i, t in enumerate((0.47, 0.56, 0.65)):
                    z = lerp(back, front, t)
                    y = max(sole_h + 0.012, low * spline(keys, t)[1]) + 0.002
                    x0 = an[0] + side * 0.12 * z
                    v, f = tube([(x0 - 0.028 * s, y - 0.008, z), (x0, y + 0.003, z + 0.004), (x0 + 0.028 * s, y - 0.008, z)], [0.0038] * 3, 6, ref=(0, 0, 1))
                    self.m.add('lace' + L, v, f, self.m.mat(lace), 'ft' + L, ink=0.2)
            if shaft:
                r = self.leg_r[4]
                path = [(an[0], y, -0.002) for y in samples(0.04 * s, an[1] + shaft, 6)]
                rr = [r * 1.28, r * 1.18, r * 1.22, r * 1.3, r * 1.4, r * 1.48]
                v, f = tube(path, rr, 12, ref=(1.0, 0.0, 0.0))
                self.m.add('shaft' + L, v, f, self.m.mat(color),
                           lambda p, an=an, L=L: 'ft' + L if p[1] < an[1] else [('sn' + L, 0.9), ('ft' + L, 0.1)])

    # ------------------------------------------------------------ head
    def head_pt(self, az, el, o=0.0):
        F = self.hf
        ce = math.cos(el)
        dx, dy, dz = ce * math.sin(az), math.sin(el), ce * math.cos(az)
        full = F.get('full', 2.25)
        x = sgnpow(dx, 2 / full) * self.rw
        y = sgnpow(dy, 2 / 2.1) * self.rh
        z = sgnpow(dz, 2 / full) * self.rd
        low = smooth((-dy - 0.05) / 0.85)
        x *= 1 - F.get('taper', 0.30) * low
        z *= 1 - (F.get('taper', 0.30) * 0.35 * low if dz > 0 else 0.28 * low)
        a = abs(az if az <= PI else TAU - az)
        sq = F.get('jaw', 0.0) * gauss(a - 1.05, 0.42) * gauss(el + 0.62, 0.3)
        x *= 1 + sq
        chin = gauss(a, F.get('chin_w', 0.42)) * gauss(el + 0.98, 0.3)
        z += F.get('chin', 0.006) * chin
        y -= F.get('long', 0.0) * smooth((-dy) / 0.9) * (0.5 + 0.5 * max(0.0, dz))
        r = 0.0
        r += F.get('cheek', 0.003) * gauss(a - 0.68, 0.34) * gauss(el + 0.33, 0.3)
        r += F.get('jowl', 0.0) * gauss(a - 0.7, 0.5) * gauss(el + 0.72, 0.3)
        r += F.get('brow', 0.003) * gauss(a, 0.75) * gauss(el - 0.27, 0.13)
        r -= F.get('socket', 0.0035) * gauss(a - 0.36, 0.19) * gauss(el - 0.05, 0.15)
        r += F.get('zyg', 0.002) * gauss(a - 0.9, 0.3) * gauss(el + 0.08, 0.2)
        k = r + o
        return (self.hc[0] + x + dx * k, self.hc[1] + y + dy * k, self.hc[2] + z + dz * k)

    def head(self, skin, nu=32, nv=24, tint=None):
        """tint: (hex, fn(az, el) -> bool) for stubble or flush."""
        rings, params = [], []
        for i in range(1, nv):
            el = -PI / 2 + PI * i / nv
            ring = [self.head_pt(j / nu * TAU - PI, el) for j in range(nu)]
            rings.append(ring)
        v, f = loft(rings, False, False)
        for idx, el in ((0, -PI / 2), (len(rings) - 1, PI / 2)):
            ci = len(v)
            v.append(self.head_pt(0.0, el))
            a = idx * nu
            for j in range(nu):
                k = (j + 1) % nu
                f.append((a + k, a + j, ci) if idx == 0 else (a + j, a + k, ci))
        sm = self.m.mat(skin, soft=True)
        mat = sm
        if tint:
            tm = self.m.mat(tint[0], soft=True)

            def mat(c, tm=tm, sm=sm):
                d = sub(c, self.hc)
                az = math.atan2(d[0] / self.rw, d[2] / self.rd)
                el = math.asin(clamp(d[1] / (self.rh * 1.02), -1, 1))
                return tm if tint[1](az, el) else sm
        # the chin drops a little when the mouth opens
        op = []
        for p in v:
            d = sub(p, self.hc)
            az = math.atan2(d[0], d[2])
            k = gauss(az, 0.55) * smooth((-d[1] / self.rh - 0.5) / 0.35) * (1 if d[2] > 0 else 0)
            op.append((0.0, -0.009 * self.s * k, 0.0) if k > 0.02 else None)
        self.m.add('head', v, f, mat, 'head', ink=0.8, morphs={'open': op})

    def patch(self, name, fn, color, off, th=0.0015, rows=3, cols=10, closed=False, ink=0.0,
              morphs=None, unlit=False, weight='head', soft=True, rim=False):
        """A decal on the head. fn(u, v) -> (azimuth, elevation).
        morphs: {name: fn(u, v, az, el) -> (az, el)}"""
        def surf(u, v, o):
            az, el = fn(u, v)
            return self.head_pt(az, el, o)

        verts, f, par, keep = slab(surf, rows, cols, off, th, closed_u=closed, back=False, rim=rim)
        md = {}
        for mn, mf in (morphs or {}).items():
            md[mn] = []
            for (u, v, o), p in zip(par, verts):
                naz, nel = mf(u, v, *fn(u, v))
                md[mn].append(sub(self.head_pt(naz, nel, o), p))
        self.m.add(name, verts, f, self.m.mat(color, unlit=unlit, soft=soft), weight, ink=ink, morphs=md, keep=keep)

    def eyes(self, iris='#2a1f19', az=0.36, el=0.05, w=0.17, h=0.085, lid='#17121a', white='#f4efe8',
             lid_w=0.03, slant=0.0, iris_r=0.062, lash=0.0):
        for side in (-1, 1):
            c = side * az

            def top(s, h=h):
                return el + h * max(0.0, 1 - s * s) ** 0.6 + slant * s * 0.5

            def bot(s, h=h):
                return el - h * 0.7 * max(0.0, 1 - s * s) ** 0.75 + slant * s * 0.5

            closed = lambda s: el - h * 0.18 + slant * s * 0.5

            def sc(u, v, c=c, side=side, top=top, bot=bot):
                s = u * 2 - 1
                return c + side * s * w, lerp(bot(s), top(s), v)

            blink = lambda u, v, a, e, closed=closed: (a, closed(u * 2 - 1) + (e - closed(u * 2 - 1)) * 0.03)
            self.patch('sclera', sc, white, 0.0016, rows=3, cols=10, morphs={'blink': blink})

            def disk(rr, dx=0.0, dy=0.0, c=c, side=side, top=top, bot=bot):
                def fn(u, v):
                    a = u * TAU
                    r = max(v, 0.04) * rr
                    x = c + dx + math.cos(a) * r
                    s = clamp((x - c) * side / w, -0.93, 0.93)
                    y = clamp(el + dy + math.sin(a) * r * 1.05, bot(s) + 0.002, top(s) - 0.002)
                    return x, y
                return fn

            def mv(closed=closed, c=c, side=side):
                b = lambda u, v, a, e: (a, closed(clamp((a - c) * side / w, -1, 1)))
                return {'blink': b, 'gazeX': lambda u, v, a, e: (a + 0.055, e), 'gazeY': lambda u, v, a, e: (a, e + 0.025)}

            r = min(iris_r, w * 0.55)
            self.patch('iris', disk(r), iris, 0.0028, rows=1, cols=12, closed=True, morphs=mv())
            self.patch('pupil', disk(r * 0.52), '#0b0708', 0.0038, rows=1, cols=8, closed=True, morphs=mv(), unlit=True)
            self.patch('glint', disk(r * 0.22, 0.022, 0.022), '#ffffff', 0.0048, rows=1, cols=6, closed=True, morphs=mv(), unlit=True)

            def lidfn(u, v, c=c, side=side, top=top):
                s = u * 2 - 1
                thick = lid_w * (0.55 + 0.45 * (1 - s * s) + lash * max(0.0, s) * 1.6)
                return c + side * s * w * 1.07, top(s) - 0.012 + v * thick + (lash * 0.05 * max(0.0, s - 0.5) * 2)

            lidblink = lambda u, v, a, e, top=top, closed=closed: (a, e - (top(u * 2 - 1) - closed(u * 2 - 1)))
            self.patch('lid', lidfn, lid, 0.0034, rows=1, cols=10, morphs={'blink': lidblink})

    def brows(self, color, az=(0.15, 0.56), el=0.30, thick=0.042, arch=0.03, tilt=0.0, off=0.004):
        for side in (-1, 1):
            def fn(u, v, side=side):
                a = lerp(az[0], az[1], u)
                y = el + arch * math.sin(PI * u * 0.85) + tilt * (u - 0.5)
                th = thick * (1.0 - 0.6 * u ** 2)
                return side * a, y + (v - 0.5) * th

            up = lambda u, v, a, e: (a, e + 0.085)
            knit = lambda u, v, a, e, side=side: (a - side * 0.025 * (1 - u), e - 0.075 * (1 - u) + 0.03 * u)
            self.patch('brow', fn, color, off, th=0.003, rows=1, cols=8, rim=True, morphs={'browUp': up, 'knit': knit}, ink=0.0)

    def mouth(self, lip, el=-0.50, w=0.25, upper=0.032, lower=0.042, smile=0.0, inner='#3a1210'):
        def line(s):
            return el + smile * s * s - 0.008 * max(0.0, 1 - abs(s) * 3)

        def openk(s):
            return 0.15 * max(0.0, 1 - s * s) ** 0.6

        def sm(s):
            return 0.085 * s * s - 0.008 * (1 - s * s)

        def part(name, color, vfn, drop, off, wk=1.0):
            def fn(u, v):
                s = u * 2 - 1
                return s * w * wk, vfn(s, v)

            self.patch(name, fn, color, off, rows=2, cols=12, morphs={
                'open': lambda u, v, a, e: (a, e - openk(u * 2 - 1) * drop(v)),
                'smile': lambda u, v, a, e: (a, e + sm(u * 2 - 1))})

        part('mouthIn', inner, lambda s, v: line(s) + (v - 0.5) * 0.016, lambda v: 1.0 - v, 0.0022, 0.94)
        part('lipTop', lip, lambda s, v: line(s) + 0.004 + v * upper * max(0.0, 1 - s * s) ** 0.5 * (1 - 0.3 * gauss(s, 0.16)),
             lambda v: 0.0, 0.0032)
        part('lipLow', lip if lower > 0.03 else tone(lip, 0.1),
             lambda s, v: line(s) - 0.004 - (1 - v) * lower * max(0.0, 1 - s * s) ** 0.55, lambda v: 1.0, 0.0032, 0.9)

    def nose(self, skin, length_=0.021, width=0.016, top=0.12, tip=-0.22, hook=0.0, bulb=1.0):
        F = self
        length_ *= 0.82
        path = [F.head_pt(0, top, -0.004), F.head_pt(0, lerp(top, tip, 0.35), length_ * 0.22 + hook * 0.4),
                F.head_pt(0, lerp(top, tip, 0.72), length_ * 0.65 + hook), F.head_pt(0, tip, length_),
                F.head_pt(0, tip - 0.07, length_ * 0.6), F.head_pt(0, tip - 0.105, -0.004)]
        radii = [(width * 0.38, 0.004), (width * 0.42, 0.008), (width * 0.6, 0.012), (width * 0.74 * bulb, 0.0105 * bulb),
                 (width * 0.55, 0.006), (width * 0.3, 0.003)]
        v, f = tube(path, radii, 10, ref=(1.0, 0.0, 0.0))
        self.m.add('nose', v, f, self.m.mat(skin, soft=True), 'head', ink=0.28)
        for side in (-1, 1):
            c = add(F.head_pt(0, tip - 0.015, length_ * 0.55), (side * width * 0.7, -0.001, -0.003))
            v, f = ellipsoid(c, width * 0.42 * bulb, width * 0.36 * bulb, width * 0.45, 7, 5)
            self.m.add('nostril', v, f, self.m.mat(skin, soft=True), 'head', ink=0.2)

    def ears(self, skin, size=1.0, out=0.006, el=-0.03):
        for side in (-1, 1):
            c = self.head_pt(side * 1.66, el, out)
            rx, ry, rz = 0.011 * self.s * size, 0.029 * self.s * size, 0.019 * self.s * size
            v, f = ellipsoid(c, rx, ry, rz, 10, 7,
                             deform=lambda p, c=c, side=side, ry=ry: (p[0] + side * 0.35 * (p[1] - c[1]) * 0.3, p[1], p[2] - (p[1] - c[1]) * 0.25))
            self.m.add('ear', v, f, self.m.mat(skin, soft=True), 'head', ink=0.6)
            v, f = ellipsoid(add(c, (side * rx * 0.75, 0.0, 0.001)), rx * 0.45, ry * 0.55, rz * 0.5, 8, 6)
            self.m.add('earIn', v, f, self.m.mat(tone(skin, -0.2), soft=True), 'head', ink=0.0)

    def wrinkle(self, color, az, el, ln=0.14, curve=0.02, thick=0.008, slope=0.0):
        for side in (-1, 1):
            def fn(u, v, side=side):
                s = u * 2 - 1
                return side * (az + s * ln), el + curve * (1 - s * s) + slope * s + (v - 0.5) * thick * (1 - s * s * 0.8)
            self.patch('wrinkle', fn, color, 0.0018, th=0.0008, rows=1, cols=8)

    def mustache(self, color, el=-0.37, w=0.34, thick=0.012, droop=0.1):
        for side in (-1, 1):
            pts = [self.head_pt(side * w * t, el - droop * t * t + 0.012 * math.sin(PI * t), 0.007 - 0.003 * t) for t in samples(0.02, 1, 7)]
            rr = [thick * k for k in (0.8, 1.0, 1.0, 0.85, 0.65, 0.42, 0.15)]
            v, f = tube(pts, [(r, r * 0.7) for r in rr], 8, ref=(0.0, 1.0, 0.0))
            self.m.add('mustache', v, f, self.m.mat(color), 'head', ink=0.35)

    def glasses(self, frame, w=0.19, h=0.13, el=0.05, az=0.36, r=0.0028, lens=None, off=0.016, power=3.5):
        m = self.m
        for side in (-1, 1):
            pts = []
            for i in range(25):
                a = i / 24 * TAU
                pts.append(self.head_pt(side * az + w * sgnpow(math.cos(a), 2 / power), el + h * sgnpow(math.sin(a), 2 / power), off))
            v, f = tube(pts, [r] * 25, 6, ref=(0, 0, 1))
            m.add('rim', v, f, m.mat(frame), 'head', ink=0.2)
            if lens:
                def fn(u, v, side=side):
                    a = u * TAU
                    k = max(v, 0.03)
                    return side * az + w * k * sgnpow(math.cos(a), 2 / power), el + h * k * sgnpow(math.sin(a), 2 / power)
                self.patch('lens', fn, lens, off - 0.002, rows=3, cols=24, closed=True, ink=0.0, unlit=False, soft=False)
            temple = [self.head_pt(side * (az + w), el + 0.03, off), self.head_pt(side * 1.05, el + 0.04, 0.012),
                      self.head_pt(side * 1.6, el + 0.02, 0.016), self.head_pt(side * 1.8, el - 0.08, 0.008)]
            v, f = tube(temple, [r] * 4, 6, ref=(0, 1, 0))
            m.add('temple', v, f, m.mat(frame), 'head', ink=0.15)
        br = [self.head_pt(-(az - w), el + 0.03, off), self.head_pt(0, el + 0.06, off + 0.008), self.head_pt(az - w, el + 0.03, off)]
        v, f = tube(br, [r] * 3, 6, ref=(0, 1, 0))
        m.add('bridge', v, f, m.mat(frame), 'head', ink=0.15)

    # ------------------------------------------------------------ hair
    def hair_cap(self, color, line, thick=0.012, strands=9, depth=0.35, nu=36, nv=9, name='hair', ink=0.8, lift=0.0, soft=False):
        """line(az) -> elevation of the hairline; thick may be fn(az, v)."""
        def surf(u, v, o):
            az = u * TAU - PI
            lo = line(az)
            el = lerp(lo, PI / 2 - 0.015, v)
            k = o
            t = thick(az, v) if callable(thick) else thick
            t *= 1 + depth * math.sin(az * strands + v * 4.0) * (0.3 + 0.7 * (1 - v))
            t *= 0.35 + 0.65 * smooth(v * 4)
            return self.head_pt(az, el + (lift if k > 0.5 else 0.0), 0.0015 + k * max(t, 0.002))

        v, f, _, keep = slab(surf, nv, nu, 0.0, 1.0, closed_u=True, back=False)
        self.m.add(name, v, f, self.m.mat(color, soft=soft), 'head', ink=ink, keep=keep)

    def lock(self, color, a, b, lift=0.03, r=0.018, flat=0.55, seg=7, bend=(0, 0, 0), weight='head', taper=1.0):
        """A tapered clump of hair from head position a=(az, el, off) to b."""
        p0 = self.head_pt(*a)
        p3 = self.head_pt(*b)
        p1 = add(self.head_pt(lerp(a[0], b[0], 0.28), lerp(a[1], b[1], 0.28), a[2] + lift), bend)
        p2 = add(self.head_pt(lerp(a[0], b[0], 0.72), lerp(a[1], b[1], 0.72), b[2] + lift * 0.85), bend)
        pts = bezier(p0, p1, p2, p3, 8)
        rr = []
        for i in range(8):
            t = i / 7
            k = (0.55 + 1.8 * t * (1 - t)) * (1 - taper * t ** 2.2) + 0.04
            rr.append((r * k, r * k * flat))
        out = norm(sub(pts[4], self.hc))
        side = norm(cross(norm(sub(p3, p0)), out))
        v, f = tube(pts, rr, seg, ref=side)
        self.m.add('lock', v, f, self.m.mat(color), weight, ink=0.55)

    def bun(self, color, az=PI, el=0.62, r=0.05, off=0.028):
        c = self.head_pt(az, el, off)
        v, f = ellipsoid(c, r, r * 0.86, r * 0.92, 20, 13,
                         deform=lambda p: add(c, mul(sub(p, c), 1 + 0.07 * math.sin(math.atan2(p[0] - c[0], p[1] - c[1]) * 6 + (p[2] - c[2]) * 140))))
        self.m.add('bun', v, f, self.m.mat(color), 'head', ink=0.7)

    # ------------------------------------------------------------ hats
    def revolve(self, name, color, rows, y0, seg=30, deform=None, ink=0.85, tilt=0.0, cx=0.0, cz=0.0, weight='head'):
        """rows: [(radius factor, height in head heights)] around the head's vertical axis."""
        rings = []
        for k, yy in rows:
            ring = []
            for j in range(seg):
                a = j / seg * TAU
                p = (self.hc[0] + cx + math.cos(a) * self.rw * k, y0 + yy * self.rh, self.hc[2] + cz + math.sin(a) * self.rd * k)
                if deform:
                    p = deform(p, a, k, yy)
                p = (p[0], p[1] - (p[2] - self.hc[2]) * tilt, p[2])
                ring.append(p)
            rings.append(ring)
        v, f = loft(rings)
        self.m.add(name, v, f, self.m.mat(color), weight, ink=ink)

    def visor(self, color, y, reach=0.6, drop=0.18, half=1.15, th=0.006):
        def surf(u, v, o):
            a = FRONT - half + u * 2 * half
            prof = max(0.0, math.cos((u - 0.5) * PI)) ** 0.55
            k = 1.03 + v * reach * prof
            x = self.hc[0] + math.cos(a) * self.rw * (1.03 + v * reach * 0.35 * prof)
            z = self.hc[2] + math.sin(a) * self.rd * k
            return (x, y - v * drop * self.rh * prof - 0.12 * self.rh * (2 * u - 1) ** 2 * v + o, z)

        v, f, _, _ = slab(surf, 4, 12, 0.0, th)
        self.m.add('visor', v, f, self.m.mat(color), 'head', ink=0.8)
