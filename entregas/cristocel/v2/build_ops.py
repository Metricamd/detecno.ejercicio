"""Genera operaciones edit-design (JSON) por página para aplicar el rediseño v2 en Canva."""
import re, json, sys
EL = '/tmp/claude-0/s/589129729273/scratchpad/elements.txt'
MEDIA = dict(l.split(' ',1) for l in open('/tmp/claude-0/s/589129729273/scratchpad/media.txt').read().split('\n') if l.strip())
MEDIA = {int(k): json.loads(v)['mediaId'] for k, v in MEDIA.items()}
pages = {}; cur = None
for line in open(EL):
    m = re.match(r'=== P(\d+) (\S+)', line)
    if m: cur = int(m.group(1)); pages[cur] = {'id': m.group(2), 'els': []}; continue
    m = re.match(r'(\s*)(\w+) (\S+) \[(-?[\d.]+),(-?[\d.]+),([\d.]+)x([\d.]+)\] ?(.*)', line.rstrip('\n'))
    if m:
        ind, typ, eid = len(m.group(1)), m.group(2), m.group(3)
        t, l, w, h = map(float, m.group(4, 5, 6, 7))
        pages[cur]['els'].append(dict(nested=ind > 2, type=typ, id=eid, top=t, left=l, w=w, h=h, txt=m.group(8)))

DIVIDERS = {3, 6, 11, 17, 20, 23, 27}
APPS = set(range(28, 37))
THREE = {7, 10, 12, 13, 26}

def ops_for(n):
    P = pages[n]; pid = P['id']; L = lambda e: f"{pid}-{e['parent']}-{e['id']}" if e.get('parent') else f"{pid}-{e['id']}"
    ops = [{"type": "update_fill", "locator_id": pid, "asset_type": "image", "asset_id": MEDIA[n],
            "alt_text": f"Fondo página {n} Cristocel"}]
    dark = n in DIVIDERS or n in APPS or n == 37
    els = P['els']
    # agrupar
    groups = []; gi = None
    for e in els:
        if not e['nested']:
            e['children'] = []; gi = e
        else:
            gi['children'].append(e); e['parent'] = gi['id']
    top = [e for e in els if not e['nested']]
    fronts = []; fmt = []
    def color(e, c, extra=None):
        f = {"color": c}
        if extra: f.update(extra)
        fmt.append({"type": "format_text", "locator_id": L(e), "formatting": f})
    for e in top:
        if e['type'] == 'group':
            kids = e['children']
            if any('CRISTOCEL' in k['txt'] for k in kids):
                rest = [k for k in kids if k['type'] == 'text' and 'CRISTOCEL' not in k['txt']]
                if not rest:
                    ops.append({"type": "delete_element", "locator_id": L(e)}); continue
                for k in kids:
                    if k not in rest: ops.append({"type": "delete_element", "locator_id": L(k)})
                for k in rest: color(k, "#0A1630")
                continue
            for k in kids:
                if k['type'] != 'text':
                    ops.append({"type": "delete_element", "locator_id": L(k)})
            fronts.append(e)
            texts = [k for k in kids if k['type'] == 'text']
            for i, k in enumerate(texts):
                if n in APPS: color(k, "#8FB4FF" if i == 0 else "#D5DEEF")
                elif n == 15 and i == 0: color(k, "#E5484D")
                else: color(k, "#0A1630" if i == 0 else "#4B5565")
        elif e['type'] == 'text':
            if n == 9 and e['txt'].strip() == 'X':
                ops.append({"type": "delete_element", "locator_id": L(e)}); continue
            fronts.append(e)
            t = e['top']
            if t >= 1000: color(e, "#7F8DB0" if dark else "#8A94A6")
            elif n in DIVIDERS:
                if t < 300: color(e, "#6F9BFF")
                elif t < 600: color(e, "#FFFFFF")
                else: color(e, "#B9C6E4")
            elif n == 37:
                color(e, "#FFFFFF" if t < 500 else ("#B9C6E4" if t < 650 else "#8FA3C4"))
            elif n in APPS:
                color(e, "#8FB4FF" if t < 100 else "#FFFFFF")
            elif n == 2:
                color(e, "#2F6BFF" if e['left'] > 1500 else "#0A1630")
            elif t < 100: color(e, "#2F6BFF")
            elif t < 200: color(e, "#0A1630")
            elif n == 18 and e['left'] < 1000 and t < 700: color(e, "#FFFFFF")
            else: color(e, "#3A4456")
        else:
            ops.append({"type": "delete_element", "locator_id": L(e)})
    ops += fmt
    # reposicionamientos
    alltexts = [k for e in top for k in ([e] if e['type'] == 'text' else e.get('children', [])) if k['type'] == 'text']
    for k in alltexts:
        if k['top'] >= 1000 or k['top'] < 200: continue
        nl = None; nw = None
        if n in THREE:
            if 600 <= k['left'] < 1100: nl = k['left'] + 21
            elif k['left'] >= 1100: nl = k['left'] + 42
        if n == 5:
            nw = 560
            if k['left'] >= 900: nl = 1050
        if n == 15:
            nl = {154: 282, 709: 858, 1264: 1434}.get(int(k['left'])); nw = 340 if nl else None
        if nw: ops.append({"type": "resize_element", "locator_id": L(k), "width": nw})
        if nl: ops.append({"type": "position_element", "locator_id": L(k), "top": k['top'], "left": nl})
    if n == 19:
        new = [("AZUL MEDIANOCHE","#0A1630\n30% · profundidad"),("AZUL ELÉCTRICO","#2F6BFF\n10% · energía digital"),
               ("TURQUESA HOGAR","#2BA39B\n5% · calidez"),("ÁMBAR","#F4B63F\n5% · esperanza"),("CREMA","#F7F3EC\n50% · respiro")]
        names = sorted([k for k in alltexts if 690 < k['top'] < 720], key=lambda k: k['left'])
        specs = sorted([k for k in alltexts if 740 < k['top'] < 760], key=lambda k: k['left'])
        for (a, b), k1, k2 in zip(new, names, specs):
            ops.append({"type": "replace_text", "locator_id": L(k1), "text": a})
            ops.append({"type": "replace_text", "locator_id": L(k2), "text": b})
    return ops

if __name__ == '__main__':
    for n in map(int, sys.argv[1:]):
        json.dump(ops_for(n), open(f'/tmp/claude-0/s/589129729273/scratchpad/ops{n:02d}.json', 'w'), ensure_ascii=False)
        print(n, len(ops_for(n)))
