"""Build the cast in Blender and bake it into js/models.js.

    blender --background --factory-startup --python tools/blender/build.py -- \
        [--out js/models.js] [--split js/split-models.js] [--preview DIR] [--blend FILE] [--only spectre,san]

Inside a running Blender the same file can be executed from the Text Editor:
it then builds the objects into a new scene called "Hosigawa cast".
"""

import base64
import json
import math
import os
import struct
import sys

import bpy
from mathutils import Vector

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
for name in ('geo', 'body', 'cast', 'split_cast'):
    sys.modules.pop(name, None)

import geo        # noqa: E402
import cast       # noqa: E402
import split_cast  # noqa: E402

UNIT = 10000.0    # positions are stored in tenths of a millimetre


def to_blender(p):
    return (-p[0], -p[2], p[1])


def to_game(v):
    return (-v[0], v[2], -v[1])


def linear(c):
    return ((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92


def material(hexcolor, flags):
    key = 'hsg_%s_%d' % (hexcolor.lstrip('#'), flags)
    m = bpy.data.materials.get(key)
    if m is None:
        m = bpy.data.materials.new(key)
        rgb = [linear(int(hexcolor[i:i + 2], 16) / 255) for i in (1, 3, 5)]
        m.diffuse_color = (*rgb, 0.45 if flags & 4 else 1.0)
        m.roughness = 0.8
    return m


def make_object(model, collection):
    me = bpy.data.meshes.new(model.name)
    # the axis swap mirrors the mesh, so the winding is reversed with it
    me.from_pydata([to_blender(p) for p in model.verts], [], [tuple(reversed(f)) for f, _ in model.faces])
    me.update()
    for color, flags in model.mats:
        me.materials.append(material(color, flags))
    for poly, (_, m) in zip(me.polygons, model.faces):
        poly.material_index = m
        poly.use_smooth = True
    me.set_sharp_from_angle(angle=math.radians(62))
    ob = bpy.data.objects.new(model.name, me)
    collection.objects.link(ob)
    groups = {}
    for i, ws in enumerate(model.weights):
        for b, w in ws:
            g = groups.get(b) or groups.setdefault(b, ob.vertex_groups.new(name=geo.BONES[b]))
            g.add([i], w, 'REPLACE')
    for key, data in (('cloth', model.cloth), ('ink', model.ink)):
        attr = me.attributes.new(key, 'FLOAT', 'POINT')
        attr.data.foreach_set('value', data)
    if model.morphs:
        ob.shape_key_add(name='Basis', from_mix=False)
        for name, deltas in model.morphs.items():
            kb = ob.shape_key_add(name=name, from_mix=False)
            kb.value = 0.0
            for i, d in deltas.items():
                kb.data[i].co = me.vertices[i].co + Vector(to_blender(d))
    return ob


PARENTS = {'pelvis': None, 'spine': 'pelvis', 'chest': 'spine', 'neck': 'chest', 'head': 'neck'}
for _s in 'LR':
    PARENTS.update({'ua' + _s: 'chest', 'fa' + _s: 'ua' + _s, 'ha' + _s: 'fa' + _s, 'fg' + _s: 'ha' + _s, 'tb' + _s: 'ha' + _s,
                    'th' + _s: 'pelvis', 'sn' + _s: 'th' + _s, 'ft' + _s: 'sn' + _s})


def make_armature(H, ob, collection):
    J = H.joints
    top = (0.0, H.hc[1] + H.rh, H.hc[2])
    seg = {'pelvis': (J['pel'], (0, H.pel + 0.12 * H.T, 0)), 'spine': ((0, H.pel + 0.12 * H.T, 0), J['chest']),
           'chest': (J['chest'], J['neck']), 'neck': (J['neck'], (0, H.hc[1] - H.rh * 0.6, H.hc[2])), 'head': ((0, H.hc[1] - H.rh * 0.6, H.hc[2]), top)}
    for s in 'LR':
        hm = H.hand_meta[s]
        seg.update({'ua' + s: (J['sh' + s], J['el' + s]), 'fa' + s: (J['el' + s], J['wr' + s]), 'ha' + s: (J['wr' + s], hm['kn']),
                    'fg' + s: (hm['kn'], geo.add(hm['kn'], geo.mul(geo.norm(geo.sub(J['wr' + s], J['el' + s])), 0.07))),
                    'tb' + s: (hm['tb'], geo.add(hm['tb'], (0, -0.04, 0.02))),
                    'th' + s: (J['hip' + s], J['kn' + s]), 'sn' + s: (J['kn' + s], J['an' + s]), 'ft' + s: (J['an' + s], J['toe' + s])})
    arm = bpy.data.armatures.new(H.m.name + '_rig')
    rig = bpy.data.objects.new(H.m.name + '_rig', arm)
    collection.objects.link(rig)
    view = bpy.context.view_layer
    view.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT')
    bones = {}
    for name in geo.BONES:
        head, tail = seg[name]
        b = arm.edit_bones.new(name)
        b.head, b.tail = to_blender(head), to_blender(tail)
        bones[name] = b
    for name, parent in PARENTS.items():
        if parent:
            bones[name].parent = bones[parent]
    bpy.ops.object.mode_set(mode='OBJECT')
    ob.parent = rig
    mod = ob.modifiers.new('rig', 'ARMATURE')
    mod.object = rig
    rig.hide_set(True)
    return rig


def b64(fmt, values):
    return base64.b64encode(struct.pack('<%d%s' % (len(values), fmt), *values)).decode('ascii')


def bake(ob, model):
    """Read the finished mesh back from Blender: split vertices at sharp edges and materials."""
    me = ob.data
    me.calc_loop_triangles()
    normals = me.corner_normals
    remap, order, tris = {}, [], []
    triangles = sorted(me.loop_triangles, key=lambda t: (model.mats[t.material_index][1] & 4, t.polygon_index))
    glass = 0
    for t in triangles:
        mi = t.material_index
        idx = []
        for li in t.loops:
            vi = me.loops[li].vertex_index
            n = to_game(normals[li].vector)
            nq = tuple(max(-127, min(127, round(c * 127))) for c in n)
            key = (vi, mi, tuple(c >> 3 for c in nq))
            k = remap.get(key)
            if k is None:
                k = remap[key] = len(order)
                order.append((vi, mi, nq))
            idx.append(k)
        # back to the game's winding
        tris.extend((idx[0], idx[2], idx[1]))
        if model.mats[mi][1] & 4:
            glass += 1
    if len(order) > 65535:
        raise RuntimeError('%s: %d vertices do not fit 16-bit indices' % (model.name, len(order)))
    pos, nrm, mat, skin, extra = [], [], [], [], []
    for vi, mi, nq in order:
        p = to_game(me.vertices[vi].co)
        pos.extend(round(c * UNIT) for c in p)
        nrm.extend(nq)
        mat.append(mi)
        w = model.weights[vi]
        b0, w0 = w[0]
        b1 = w[1][0] if len(w) > 1 else b0
        skin.extend((b0, b1, round(w0 * 255)))
        extra.extend((round(model.cloth[vi] * 255), round(geo.clamp(model.ink[vi]) * 255)))
    morphs = {}
    keys = me.shape_keys
    if keys:
        basis = keys.key_blocks[0]
        for kb in keys.key_blocks[1:]:
            ids, ds = [], []
            for k, (vi, _, _) in enumerate(order):
                d = to_game(kb.data[vi].co - basis.data[vi].co)
                q = [round(c * UNIT) for c in d]
                if any(q):
                    ids.append(k)
                    ds.extend(q)
            if ids:
                morphs[kb.name] = {'i': b64('H', ids), 'd': b64('h', ds)}
    return {'mats': [[c, f] for c, f in model.mats], 'n': len(order), 'tris': len(tris) // 3, 'glass': glass,
            'p': b64('h', pos), 'nm': b64('b', nrm), 'm': b64('B', mat), 'w': b64('B', skin), 'x': b64('B', extra),
            'i': b64('H', tris), 'morphs': morphs}


def rounded(v):
    if isinstance(v, (list, tuple)):
        return [rounded(x) for x in v]
    if isinstance(v, dict):
        return {k: rounded(x) for k, x in v.items()}
    return round(v, 4) if isinstance(v, float) else v


def profile(H):
    """Torso cross-sections for the runtime: keeps hands out of the body."""
    out = []
    for t in (-0.05, 0.1, 0.3, 0.5, 0.7, 0.9, 1.05):
        y = H.pel + t * H.T
        rx, zf, zb, zc, e = H.prof(y)
        out.append([y, rx, zf, zb])
    return out


def character(H, collection):
    """Mesh, rig and the baked record the game needs for one humanoid."""
    ob = make_object(H.m, collection)
    data = bake(ob, H.m)
    rig = make_armature(H, ob, collection)
    data['h'] = H.h
    data['joints'] = rounded(H.joints)
    data['hands'] = rounded(H.hand_meta)
    data['dims'] = rounded({'pel': H.pel, 'T': H.T, 'sw': H.sw, 'ankle': H.ankle, 'stance': H.stance, 'stoop': H.stoop,
                            'headR': H.rh, 'ua': H.ua, 'fa': H.fa, 'armR': H.arm_r[0], 'hand': H.hs})
    data['prof'] = rounded(profile(H))
    data['gait'] = H.meta
    return ob, rig, data


def build_split(scene, y=0.0):
    """Split and his seven masks: one rig and body, shown seven times in Blender."""
    out = {'chars': {}, 'props': {}}
    H = split_cast.split_body()
    col = bpy.data.collections.new('split')
    scene.collection.children.link(col)
    body_ob, rig, out['chars']['split'] = character(H, col)
    stats = [('split', out['chars']['split']['tris'], out['chars']['split']['n'])]
    for i, (key, make) in enumerate(split_cast.MASKS.items()):
        model = make(H).m
        mcol = bpy.data.collections.new(model.name)
        scene.collection.children.link(mcol)
        ob = make_object(model, mcol)
        out['props'][model.name] = bake(ob, model)
        stats.append((model.name, out['props'][model.name]['tris'], out['props'][model.name]['n']))
        r, b = rig, body_ob
        if i:
            r, b = rig.copy(), body_ob.copy()          # linked mesh data
            mcol.objects.link(r)
            mcol.objects.link(b)
            b.parent = r
            b.modifiers['rig'].object = r
            r.hide_set(True)
        ob.parent = r
        mod = ob.modifiers.new('rig', 'ARMATURE')
        mod.object = r
        r.location = ((3 - i) * 0.72, y, 0.0)
    for name, P in split_cast.props().items():
        col = bpy.data.collections.new('prop_' + name)
        scene.collection.children.link(col)
        ob = make_object(P.m, col)
        ob.name = 'prop_' + name
        out['props'][name] = bake(ob, P.m)
        ob.location = (-2.9, y, 1.0)
        ob.hide_set(True)
        ob.hide_render = True
        stats.append(('prop_' + name, out['props'][name]['tris'], out['props'][name]['n']))
    return out, stats


def build_all(scene, only=None):
    out = {'bones': geo.BONES, 'chars': {}, 'props': {}}
    stats = []
    x = 0.0
    for fn in cast.CAST:
        if only and fn.__name__ not in only:
            continue
        H = fn()
        col = bpy.data.collections.new(H.m.name)
        scene.collection.children.link(col)
        ob, rig, data = character(H, col)
        rig.location.x = x
        x -= 0.78
        out['chars'][H.m.name] = data
        stats.append((H.m.name, data['tris'], data['n']))
    for name, P in cast.props().items():
        col = bpy.data.collections.new('prop_' + name)
        scene.collection.children.link(col)
        ob = make_object(P.m, col)
        ob.name = 'prop_' + name
        out['props'][name] = bake(ob, P.m)
        ob.location = (x, 0, 1.0)
        x -= 0.5
        stats.append(('prop_' + name, out['props'][name]['tris'], out['props'][name]['n']))
    return out, stats


def preview(scene, folder, names):
    """Workbench contact sheets: front and three-quarter views, full body and heads."""
    os.makedirs(folder, exist_ok=True)
    scene.render.engine = 'BLENDER_WORKBENCH'
    sh = scene.display.shading
    sh.light = 'STUDIO'
    sh.color_type = 'MATERIAL'
    sh.show_object_outline = True
    sh.object_outline_color = (0.02, 0.02, 0.03)
    sh.background_type = 'VIEWPORT'
    sh.background_color = (0.18, 0.2, 0.26)
    scene.view_settings.view_transform = 'Standard'
    cam = bpy.data.cameras.new('preview')
    cam.type = 'ORTHO'
    co = bpy.data.objects.new('preview', cam)
    scene.collection.objects.link(co)
    scene.camera = co
    rigs = [bpy.data.objects[n + '_rig'] for n in names]
    home = [r.location.x for r in rigs]
    for o in bpy.data.objects:
        if o.name.startswith('prop_'):
            o.hide_render = True
    for page in range(0, len(rigs), 4):
        group = rigs[page:page + 4]
        for view, ang, zc, scale, res in (('front', 0, 1.0, 3.5, (1600, 1000)), ('side', 40, 1.0, 3.5, (1600, 1000)), ('head', 18, None, 1.9, (1600, 520))):
            for r in rigs:
                for ch in r.children:
                    ch.hide_render = r not in group
            for i, r in enumerate(group):
                r.location.x = (len(group) - 1) * 0.39 * 1.0 - i * 0.78 if view != 'head' else (len(group) - 1) * 0.235 - i * 0.47
                r.rotation_euler.z = math.radians(ang)
            if zc is None:
                # heads: line the characters up at eye level
                for i, r in enumerate(group):
                    h = r.children[0].bound_box
                    top = max(v[2] for v in h)
                    r.location.z = 1.62 - top
                z = 1.45
            else:
                z = zc
            cam.ortho_scale = scale
            co.location = (0, -6, z)
            co.rotation_euler = (math.radians(90), 0, 0)
            scene.render.resolution_x, scene.render.resolution_y = res
            scene.render.filepath = os.path.join(folder, '%s_%d.png' % (view, page // 4))
            bpy.ops.render.render(write_still=True, scene=scene.name)
            for r in group:
                r.location.z = 0
                r.rotation_euler.z = 0
    for r, x in zip(rigs, home):
        r.location.x = x
        for ch in r.children:
            ch.hide_render = False


def main():
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    opt = dict(zip(argv[::2], argv[1::2]))
    only = opt.get('--only').split(',') if opt.get('--only') else None
    if bpy.app.background:
        scene = bpy.context.scene
        for o in list(bpy.data.objects):
            bpy.data.objects.remove(o, do_unlink=True)
    else:
        # an open Blender keeps whatever the user had: the cast goes into its own scene
        scene = bpy.data.scenes.new('Hosigawa cast')
        bpy.context.window.scene = scene
    # in the background only what was asked for is built; an open Blender shows everyone
    cast_wanted = not bpy.app.background or '--split' not in opt or any(k in opt for k in ('--out', '--preview', '--blend'))
    data, stats = build_all(scene, only) if cast_wanted else ({'chars': {}}, [])
    if '--split' in opt or not bpy.app.background:
        extra, more = build_split(scene, y=-1.8 if cast_wanted else 0.0)
        stats += more
        if '--split' in opt:
            with open(opt['--split'], 'w', encoding='utf-8') as f:
                f.write('/* Generated by tools/blender/build.py — do not edit by hand. */\n')
                f.write('window.MODELS = window.MODELS || %s;\n' % json.dumps({'bones': geo.BONES, 'chars': {}, 'props': {}}, separators=(',', ':')))
                for key in ('chars', 'props'):
                    f.write('Object.assign(MODELS.%s, %s);\n' % (key, json.dumps(extra[key], separators=(',', ':'))))
    if '--out' in opt:
        with open(opt['--out'], 'w', encoding='utf-8') as f:
            f.write('/* Generated by tools/blender/build.py — do not edit by hand. */\n')
            f.write('window.MODELS = ' + json.dumps(data, separators=(',', ':')) + ';\n')
    if '--preview' in opt:
        preview(scene, opt['--preview'], list(data['chars']))
    if '--blend' in opt:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(opt['--blend']))
    for name, tris, verts in stats:
        print('MODEL %-16s tris %6d  verts %6d' % (name, tris, verts))
    return stats


if __name__ == '__main__':
    main()
