"""Mesh builder for the low-poly cast.

Everything is authored in the game's local space, in metres:
x is the character's right hand, y is up, z is where the character looks.
build.py converts to Blender's axes when it creates the objects.

Every part is a closed solid, so its orientation can be fixed from the signed
volume and the inverted-hull ink outline works on collars, ties and hair alike.
"""

import math

PI = math.pi
TAU = math.pi * 2


# ---------------------------------------------------------------- vectors
def add(a, b):
    return (a[0] + b[0], a[1] + b[1], a[2] + b[2])


def sub(a, b):
    return (a[0] - b[0], a[1] - b[1], a[2] - b[2])


def mul(a, k):
    return (a[0] * k, a[1] * k, a[2] * k)


def dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def length(a):
    return math.sqrt(dot(a, a))


def norm(a):
    n = length(a) or 1.0
    return (a[0] / n, a[1] / n, a[2] / n)


def lerp(a, b, t):
    return a + (b - a) * t


def lerp3(a, b, t):
    return (lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t))


def clamp(v, lo=0.0, hi=1.0):
    return max(lo, min(hi, v))


def smooth(t):
    t = clamp(t)
    return t * t * (3 - 2 * t)


def gauss(x, w):
    return math.exp(-((x / w) ** 2))


def sgnpow(v, p):
    return math.copysign(abs(v) ** p, v)


def spline(keys, t):
    """Catmull-Rom through rows (t, a, b, ...) with increasing t; returns a tuple."""
    n = len(keys)
    if t <= keys[0][0]:
        return tuple(keys[0][1:])
    if t >= keys[-1][0]:
        return tuple(keys[-1][1:])
    i = 0
    while i < n - 2 and t > keys[i + 1][0]:
        i += 1
    k0, k1, k2, k3 = keys[max(i - 1, 0)], keys[i], keys[i + 1], keys[min(i + 2, n - 1)]
    h = k2[0] - k1[0]
    u = (t - k1[0]) / h
    out = []
    for c in range(1, len(k1)):
        m1 = (k2[c] - k0[c]) / ((k2[0] - k0[0]) or 1) * h
        m2 = (k3[c] - k1[c]) / ((k3[0] - k1[0]) or 1) * h
        u2, u3 = u * u, u * u * u
        v = (2 * u3 - 3 * u2 + 1) * k1[c] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * k2[c] + (u3 - u2) * m2
        # never overshoot past the two keys around t: no accidental bulges
        lo, hi = min(k1[c], k2[c]), max(k1[c], k2[c])
        pad = (hi - lo) * 0.12 + 1e-4
        out.append(clamp(v, lo - pad, hi + pad))
    return tuple(out)


def samples(a, b, n):
    return [a + (b - a) * i / (n - 1) for i in range(n)]


# ---------------------------------------------------------------- model
BONES = ['pelvis', 'spine', 'chest', 'neck', 'head',
         'uaL', 'faL', 'haL', 'fgL', 'tbL',
         'uaR', 'faR', 'haR', 'fgR', 'tbR',
         'thL', 'snL', 'ftL', 'thR', 'snR', 'ftR']
BI = {n: i for i, n in enumerate(BONES)}


class Model:
    def __init__(self, name):
        self.name = name
        self.verts = []
        self.faces = []          # (indices, material)
        self.weights = []        # per vertex: [(bone index, weight), ...]
        self.cloth = []          # 0 rigid .. 1 follows the legs (coat tails, skirts, aprons)
        self.ink = []            # outline width factor
        self.mats = []           # (hex, flags)  flags: 1 unlit, 2 soft shading, 4 translucent
        self.morphs = {}         # name -> {vertex: (dx, dy, dz)}
        self.parts = []          # (name, first face, face count)

    def mat(self, color, unlit=False, soft=False, glass=False):
        key = (color.lower(), (1 if unlit else 0) | (2 if soft else 0) | (4 if glass else 0))
        if key not in self.mats:
            self.mats.append(key)
        return self.mats.index(key)

    def add(self, name, verts, faces, mat, weight, ink=1.0, cloth=None, morphs=None, keep=None):
        """mat: index or fn(face centre) -> index; weight: bone name, list or fn(p);
        morphs: {name: [delta per vertex]}
        keep: faces to retain once the solid has been oriented (hidden backs are dropped)"""
        if not faces:
            return
        # signed volume decides whether the solid is inside out
        vol = 0.0
        o = mul((sum(p[0] for p in verts), sum(p[1] for p in verts), sum(p[2] for p in verts)), 1.0 / len(verts))
        for f in faces:
            p0 = sub(verts[f[0]], o)
            for i in range(1, len(f) - 1):
                vol += dot(p0, cross(sub(verts[f[i]], o), sub(verts[f[i + 1]], o)))
        if vol < 0:
            faces = [tuple(reversed(f)) for f in faces]
        if keep is not None:
            faces = [f for f, k in zip(faces, keep) if k]
            used = sorted({i for f in faces for i in f})
            new = {old: i for i, old in enumerate(used)}
            verts = [verts[i] for i in used]
            faces = [tuple(new[i] for i in f) for f in faces]
            morphs = {n: [d[i] for i in used] for n, d in (morphs or {}).items()}
        base = len(self.verts)
        for i, p in enumerate(verts):
            self.verts.append(p)
            w = weight(p) if callable(weight) else weight
            if isinstance(w, str):
                w = [(w, 1.0)]
            w = sorted(((BI[b], v) for b, v in w if v > 1e-3), key=lambda q: -q[1])[:2]
            s = sum(v for _, v in w) or 1
            self.weights.append([(b, v / s) for b, v in w])
            self.cloth.append(clamp(cloth(p)) if callable(cloth) else (cloth or 0.0))
            self.ink.append(ink(p) if callable(ink) else ink)
        first = len(self.faces)
        for f in faces:
            if callable(mat):
                c = (0.0, 0.0, 0.0)
                for i in f:
                    c = add(c, verts[i])
                m = mat(mul(c, 1.0 / len(f)))
            else:
                m = mat
            self.faces.append((tuple(base + i for i in f), m))
        for mn, deltas in (morphs or {}).items():
            tgt = self.morphs.setdefault(mn, {})
            for i, d in enumerate(deltas):
                if d and length(d) > 2e-5:
                    tgt[base + i] = d
        self.parts.append((name, first, len(faces)))

    def tri_count(self):
        return sum(len(f) - 2 for f, _ in self.faces)


# ---------------------------------------------------------------- primitives
def loft(rings, cap0=True, cap1=True):
    """rings: equal-length closed loops. Returns (verts, faces) of a capped tube."""
    n = len(rings[0])
    verts = [p for r in rings for p in r]
    faces = []
    for i in range(len(rings) - 1):
        a, b = i * n, (i + 1) * n
        for j in range(n):
            k = (j + 1) % n
            faces.append((a + j, a + k, b + k, b + j))
    for idx, on, flip in ((0, cap0, True), (len(rings) - 1, cap1, False)):
        if not on:
            continue
        r = rings[idx]
        c = (0.0, 0.0, 0.0)
        for p in r:
            c = add(c, p)
        ci = len(verts)
        verts.append(mul(c, 1.0 / n))
        a = idx * n
        for j in range(n):
            k = (j + 1) % n
            faces.append((a + k, a + j, ci) if flip else (a + j, a + k, ci))
    return verts, faces


def frames(path, ref=(0.0, 0.0, 1.0)):
    """Parallel-transported (u, v) pairs perpendicular to the path."""
    out = []
    u = None
    for i, p in enumerate(path):
        d = norm(sub(path[min(i + 1, len(path) - 1)], path[max(i - 1, 0)]))
        base = ref if u is None else u
        u = sub(base, mul(d, dot(base, d)))
        if length(u) < 1e-5:
            u = sub((1.0, 0.0, 0.0), mul(d, d[0]))
        u = norm(u)
        out.append((u, norm(cross(d, u))))
    return out


def tube(path, radii, seg=12, ref=(0.0, 0.0, 1.0), power=2.0, cap0=True, cap1=True):
    """radii: list matching path of r or (ru, rv); ref is the first u axis."""
    fr = frames(path, ref)
    rings = []
    for (p, r, (u, v)) in zip(path, radii, fr):
        ru, rv = r if isinstance(r, tuple) else (r, r)
        ring = []
        for j in range(seg):
            a = j / seg * TAU
            cu, sv = sgnpow(math.cos(a), 2 / power), sgnpow(math.sin(a), 2 / power)
            ring.append(add(p, add(mul(u, cu * ru), mul(v, sv * rv))))
        rings.append(ring)
    return loft(rings, cap0, cap1)


def bezier(p0, p1, p2, p3, n):
    out = []
    for i in range(n):
        t = i / (n - 1)
        a = (1 - t) ** 3
        b = 3 * t * (1 - t) ** 2
        c = 3 * t * t * (1 - t)
        d = t ** 3
        out.append(tuple(a * p0[k] + b * p1[k] + c * p2[k] + d * p3[k] for k in range(3)))
    return out


def ellipsoid(c, rx, ry, rz, nu=12, nv=8, power=2.0, deform=None):
    rings = []
    for i in range(1, nv):
        el = -PI / 2 + PI * i / nv
        ce, se = sgnpow(math.cos(el), 2 / power), sgnpow(math.sin(el), 2 / power)
        ring = []
        for j in range(nu):
            a = j / nu * TAU
            p = (c[0] + rx * ce * sgnpow(math.cos(a), 2 / power), c[1] + ry * se, c[2] + rz * ce * sgnpow(math.sin(a), 2 / power))
            ring.append(deform(p) if deform else p)
        rings.append(ring)
    verts, faces = loft(rings, False, False)
    for idx, y, flip in ((0, -ry, True), (len(rings) - 1, ry, False)):
        ci = len(verts)
        p = (c[0], c[1] + y, c[2])
        verts.append(deform(p) if deform else p)
        a = idx * nu
        for j in range(nu):
            k = (j + 1) % nu
            faces.append((a + k, a + j, ci) if flip else (a + j, a + k, ci))
    return verts, faces


def slab(surf, rows, cols, off, thick, closed_u=False, back=True, rim=True):
    """A thin solid laid over a surface.

    surf(u, v, o) -> point at parameters u, v in 0..1 lifted o metres off the surface.
    Returns verts, faces, the (u, v, o) of every vertex so morphs can re-evaluate it,
    and the keep mask for Model.add (back=False / rim=False hide the unseen sides).
    """
    verts, par = [], []
    nc = cols if closed_u else cols + 1
    for layer, o in enumerate((off + thick, off)):
        for i in range(rows + 1):
            for j in range(nc):
                u, v = j / cols, i / rows
                verts.append(surf(u, v, o))
                par.append((u, v, o))
    n = (rows + 1) * nc
    faces = []
    top = rows * cols
    for layer in (0, 1):
        base = layer * n
        for i in range(rows):
            for j in range(cols):
                k = (j + 1) % nc
                q = (base + i * nc + j, base + i * nc + k, base + (i + 1) * nc + k, base + (i + 1) * nc + j)
                faces.append(q if layer == 0 else tuple(reversed(q)))
    # rim walls join the two layers; each walks its shared edge against the outer layer
    for i, back_wards in ((0, True), (rows, False)):
        for j in range(cols):
            k = (j + 1) % nc
            a, b = i * nc + j, i * nc + k
            q = (a, b, b + n, a + n)
            faces.append(tuple(reversed(q)) if back_wards else q)
    if not closed_u:
        for j, back_wards in ((0, False), (cols, True)):
            for i in range(rows):
                a, b = i * nc + j, (i + 1) * nc + j
                q = (a, b, b + n, a + n)
                faces.append(tuple(reversed(q)) if back_wards else q)
    keep = [True] * top + [back] * top + [rim] * (len(faces) - 2 * top)
    return verts, faces, par, None if back and rim else keep
