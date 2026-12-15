from mathutils import Matrix

import os
SVGDIR = os.path.join(bpy.app.tempdir or '/tmp', 'web1_icons'); os.makedirs(SVGDIR, exist_ok=True)
# key legends as the desktop app draws them (icons in a 24-unit box at 22 px; LIFT, DROP and CUT at 20 px with a grey SHIFT hint under them)
ICON = {
  'synth': (['M2 12c3-9 6-9 9 0s6 9 9 0'], []), 'drum': ([], [(12, 12, 7), (12, 12, 2)]),
  'tape': (['M7 16h10'], [(7, 12, 4), (17, 12, 4)]), 'mixer': (['M6 4v16M12 4v16M18 4v16M4 9h4M10 15h4M16 7h4'], []),
  'left': (['M14 6l-6 6 6 6'], []), 'right': (['M10 6l6 6-6 6'], []), 'seq': (['M3 18h4v-4h4v-4h4V6h6'], []),
  'loop': (['M15.8 8.4L4 15M15.8 15.6L4 9'], [(18, 7, 2.6), (18, 17, 2.6)]),
  'lift': (['M12 16V4M7 9l5-5 5 5M5 20h14'], []), 'drop': (['M12 3v12M7 10l5 5 5-5M5 20h14'], []),
  'tempo': (['M8 20l3-16h2l3 16zM12 16l4-6'], []), 'inp': (['M2 12h8M7 9l3 3-3 3'], [(15, 12, 5)]),
  'alb': (['M5.5 4h13a1.5 1.5 0 0 1 1.5 1.5v13a1.5 1.5 0 0 1-1.5 1.5h-13a1.5 1.5 0 0 1-1.5-1.5v-13a1.5 1.5 0 0 1 1.5-1.5z'], [(12, 12, 4), (12, 12, 0.8)]),
}
FILLED = {'play': 'M8 5l11 7-11 7z', 'stop': 'M7.5 6.5h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1z'}
COLOR = {'synth': BLUE, 'drum': GREEN, 'tape': RED, 'seq': GREEN, 'lift': RED, 'drop': RED, 'loop': RED}
ICON_PX = {'lift': 20, 'drop': 20, 'loop': 20}
HINT = {'lift': '1\u20134', 'loop': 'JOIN', 'drop': None}        # the grey SHIFT hint under LIFT, DROP (a dot) and CUT
LABEL = {'fx': 'FX', 'help': '?', 't0': 'T1', 't1': 'T2', 't2': 'T3', 't3': 'T4', 'shift': 'shift'}
# keys 1-8: the number with a small sign under it. 1-3 (green): IN, OUT and a loop; 4-6 (red): a tape, a reversed R, dots; 7-8: M1, M2
SUB_TXT = {'s0': ('IN', GREEN), 's1': ('OUT', GREEN), 's6': ('M1', INK), 's7': ('M2', INK)}
SUB_ICON = {   # (paths, stroked circles, filled circles, viewBox width, drawn height px of the 24-unit box, colour)
  's2': (['M17 3l3 3-3 3M4 11V9.5A3.5 3.5 0 0 1 7.5 6H20M7 21l-3-3 3-3M20 13v1.5a3.5 3.5 0 0 1-3.5 3.5H4'], [], [], 24, 14, GREEN),
  's3': (['M7 18.5h13M24 5.5a6 6 0 0 1 3 4.5'], [(7, 14, 4.5), (20, 14, 4.5)], [], 30, 14, RED),
  's4': (['M16 21V3h-4.5a4.25 4.25 0 0 0 0 8.5H16M12 11.5L7.5 21'], [], [], 24, 14, RED),
  's5': ([], [], [(3, 12, 2.4), (10, 12, 1.1), (15.5, 12, 1.1), (21, 12, 1.1)], 24, 14, RED),
}
cLeg = coll('Legends', 'Keycaps')
KIMP = 0.006773471832275391 / 24          # importer units per SVG px
ZDISH = CAP_TOP - RING_DEPTH              # bottom of the dish
ringm = mat('WEB1 Key ring', '#a3a5a6', 0.6)

def import_icon(name, svg):
    p = os.path.join(SVGDIR, name + '.svg'); open(p, 'w').write(svg)
    before = set(bpy.data.objects.keys()); bpy.ops.import_curve.svg(filepath=p)
    objs = [bpy.data.objects[n] for n in set(bpy.data.objects.keys()) - before]
    for o in objs:
        for c in list(o.users_collection):
            c.objects.unlink(o)
            if c.name.startswith(name) and not c.objects and c.name in bpy.data.collections: bpy.data.collections.remove(c)
        cLeg.objects.link(o)
    return objs

def place(o, cx, cy, z, parent, px=22, vw=24):     # px: the app's drawn size of the 24-unit icon height
    unit = px / 24 * S
    o.scale = (unit / KIMP,) * 3
    o.location = (cx - vw / 2 * unit, cy - 12 * unit, z)
    o.parent = parent; o.matrix_parent_inverse = Matrix.Translation(-parent.location)
def zd(rpx): return CAP_TOP - RING_DEPTH * (1 - min(1.0, rpx / 24) ** 2)      # height of the dish surface rpx app px from the key centre
def stroked(name, svgbody, vw, px, sw, col, cx, cy, parent, off=0):   # off: distance of the icon centre from the key centre (app px)
    for o in import_icon(name, '<svg xmlns="http://www.w3.org/2000/svg" width="%g" height="24" viewBox="0 0 %g 24"><g fill="none" stroke="#000" stroke-width="%g">%s</g></svg>' % (vw, vw, sw, svgbody)):
        o.name = name.replace('_', ' '); cu = o.data
        cu.dimensions = '3D'; cu.fill_mode = 'FULL'; cu.bevel_depth = sw / 2 * KIMP; cu.bevel_resolution = 2
        cu.materials.clear(); cu.materials.append(mat('WEB1 Ink ' + col, col, 0.5))
        place(o, cx, cy, zd(off) + 0.12, parent, px, vw)
def filled(name, svgbody, vw, px, col, cx, cy, parent, off=0):
    for o in import_icon(name, '<svg xmlns="http://www.w3.org/2000/svg" width="%g" height="24" viewBox="0 0 %g 24">%s</svg>' % (vw, vw, svgbody)):
        o.name = name.replace('_', ' '); cu = o.data
        cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = 0.05 * KIMP / (px / 24 * S)
        cu.materials.clear(); cu.materials.append(mat('WEB1 Ink ' + col, col, 0.5))
        place(o, cx, cy, zd(off) + 0.1, parent, px, vw)
def dot(name, r, cx, cy, z, col, parent):
    d = lathe(name, [(0.001, 0), (r, 0), (r, 0.08), (0.001, 0.08)], cx, cy, z, [mat('WEB1 Ink ' + col, col, 0.5)], cLeg, 16, 30)
    d.parent = parent; d.matrix_parent_inverse = Matrix.Translation(-parent.location); return d
def shell(name, r0px, r1px, lift, col, cx, cy, parent):   # a thin coloured layer that follows the dish (a ring or a disc)
    pts = [(max(0.001, (r0px + (r1px - r0px) * i / 16) * S), zd(r0px + (r1px - r0px) * i / 16) - CAP_TOP + lift) for i in range(17)]
    pts += [(r, z - 0.04) for (r, z) in reversed(pts)]
    o = lathe(name, pts, cx, cy, CAP_TOP, [mat('WEB1 Ink ' + col, col, 0.45)], cLeg, 64, 40)
    o.parent = parent; o.matrix_parent_inverse = Matrix.Translation(-parent.location); return o

def text(body, size, cx, cy, z, col, parent, name, extrude=0.06):
    bpy.ops.object.text_add(location=(cx, cy, z)); t = bpy.context.active_object
    t.name = name; t.data.body = body; t.data.size = size; t.data.align_x = 'CENTER'; t.data.align_y = 'CENTER'; t.data.extrude = extrude
    t.data.materials.append(mat('WEB1 Ink ' + col, col, 0.5)); finish(t, [], cLeg, 0)
    t.parent = parent; t.matrix_parent_inverse = Matrix.Translation(-parent.location); return t

for (a, x, y, w, h) in FKEYS:
    t = tile(x, y, w, h)
    cap = bpy.data.objects['Key %s (%s)' % (a, 'P14' if h > 65 else 'P13')]
    # the ring around the dish
    rg = prism('Key %s ring' % a, [circ(t['x'], t['y'], RING_R + 0.22, 64), circ(t['x'], t['y'], RING_R - 0.22, 64)], CAP_TOP - 0.02, 0.05, 0, [ringm], cLeg, 0)
    rg.parent = cap; rg.matrix_parent_inverse = Matrix.Translation(-cap.location)
    col = COLOR.get(a, INK)
    if a == 'rec':       # REC: the ring is a solid red disc, with a dot in the key's own colour in the middle
        shell('Key rec disc', 0, 24 - 1.5 - 4, 0.05, RED, t['x'], t['y'], cap)
        shell('Key rec dot', 0, 7.2 * 22 / 24, 0.09, '#eeefee', t['x'], t['y'], cap)
    elif a in ICON:
        paths, circles = ICON[a]; px = ICON_PX.get(a, 22)
        body = ''.join('<path d="%s"/>' % d for d in paths) + ''.join('<circle cx="%g" cy="%g" r="%g"/>' % c for c in circles)
        stroked('Key_%s_icon' % a, body, 24, px, 1.8, col, t['x'], t['y'] + (6 * S if a in HINT else 0), cap, 6 if a in HINT else 0)
        if a in HINT:    # grey SHIFT hint, 11 px under the centre
            if HINT[a]: text(HINT[a], 11.5 * S, t['x'], t['y'] - 11 * S, zd(14) + 0.02, '#5b6068', cap, 'Key %s shift hint' % a)
            else: dot('Key %s shift hint' % a, 2 * S, t['x'], t['y'] - 11 * S, zd(11) - 0.02, '#5b6068', cap)
    elif a in FILLED:
        filled('Key_%s_icon' % a, '<path d="%s" fill="#000"/>' % FILLED[a], 24, 22, col, t['x'], t['y'], cap)
    elif a in LABEL:
        if a == 'fx':
            text('FX', 10 * S, t['x'], t['y'] + 3 * S, zd(10) + 0.02, INK, cap, 'Key fx label')
            for i in range(4):
                d = lathe('Key fx dot %d' % i, [(0.001, 0), (2 * S, 0), (2 * S, 0.08), (0.001, 0.08)], t['x'] + (-10.5 + 7 * i) * S, t['y'] - 7 * S, zd(14) - 0.02, [mat('WEB1 FX dot', '#c3c5c6', 0.6)], cLeg, 16, 30)
                d.parent = cap; d.matrix_parent_inverse = Matrix.Translation(-cap.location)
        elif a == 'help':
            text('?', 13 * S, t['x'], t['y'], zd(6) + 0.02, INK, cap, 'Key help label')
        else:
            text(LABEL[a], 10 * S, t['x'], t['y'], zd(10) + 0.02, INK, cap, 'Key %s label' % a)
    elif a.startswith('s'):
        n = str(int(a[1:]) + 1)
        text(n, 14 * S, t['x'], t['y'] + 6.5 * S, zd(12) + 0.02, INK, cap, 'Key %s number' % a)
        if a in SUB_TXT:
            body, c_ = SUB_TXT[a]; text(body, 8.5 * S, t['x'], t['y'] - 8 * S, zd(14) + 0.02, c_, cap, 'Key %s sub-label' % a)
        elif a in SUB_ICON:
            paths, circles, dots, vw, px, c_ = SUB_ICON[a]
            if paths or circles:
                body = ''.join('<path d="%s"/>' % d for d in paths) + ''.join('<circle cx="%g" cy="%g" r="%g"/>' % c for c in circles)
                stroked('Key_%s_sign' % a, body, vw, px, 2.2, c_, t['x'], t['y'] - 8 * S, cap, 8)
            if dots:
                filled('Key_%s_sign' % a, ''.join('<circle cx="%g" cy="%g" r="%g" fill="#000"/>' % c for c in dots), vw, px, c_, t['x'], t['y'] - 8 * S, cap, 8)
