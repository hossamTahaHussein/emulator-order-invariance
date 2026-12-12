"""Draw the two figures of the paper as SVG from confirm/RESULTS_partial.json (no numbers are typed in here).
Usage: python tools/make_figures.py   ->  figures/fig1_conditions.svg, figures/fig2_partial.svg
Sizes are in points at final print size."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = json.load(open(os.path.join(ROOT, "confirm", "RESULTS_partial.json"), encoding="utf-8"))
def cell(task, setup, arm):
    return next(c for c in J["cells"] if c["task"] == task and c["setup"] == setup and c["arm"] == arm)
INK, INK2, GRID, AXIS, REF = "#191919", "#666666", "#e7e7e7", "#c2c2c2", "#8a8a8a"
COL = {"codex_fb": "#257de0", "sonnet_fb": "#f47230"}          # categorical slots 1 and 2, validated
NAME = {"codex_fb": "Codex", "sonnet_fb": "Sonnet"}
FONT = "Arial, Helvetica, sans-serif"
def t(x, y, s, size=7.5, fill=INK, anchor="start", weight="normal", style=""):
    s = s.replace("&", "&amp;").replace("<", "&lt;")
    return f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" fill="{fill}" text-anchor="{anchor}" font-weight="{weight}" {style}>{s}</text>'
def svg(w, h, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}pt" height="{h}pt" font-family="{FONT}">'
            f'<rect width="{w}" height="{h}" fill="#ffffff"/>' + "".join(body) + "</svg>")

# ---------------------------------------------------------------- Figure 1: the two conditions
def fig1():
    W, H, PW, GAP = 468, 262, 222, 24
    CW, CH, CG, GUT = 36, 22, 9, 42
    perm = {0: 2, 1: 0, 2: 3, 3: 1}      # item index -> read slot index (one example order)
    wrong_item = 3
    b = [f'<line x1="{PW + GAP/2}" y1="0" x2="{PW + GAP/2}" y2="{H}" stroke="{GRID}" stroke-width="1"/>']
    panels = [
        dict(x0=0, arm="lazy", head="A   Read-time emulation (lazy)",
             s1="No draft has a recipient yet.",
             s2="The emulator writes each recipient at that moment."),
        dict(x0=PW + GAP, arm="commit", head="B   Wrong draft fixed in advance (reference)",
             s1="Code draws the wrong draft and names it to the emulator.",
             s2="The emulator shows the state that was drawn."),
    ]
    for p in panels:
        x0, lazy = p["x0"], p["arm"] == "lazy"
        cx = [x0 + GUT + i * (CW + CG) + CW / 2 for i in range(4)]
        b.append(t(x0, 9, p["head"], 9, weight="bold"))
        b.append(t(x0, 27, "Before the first read", 7.5, weight="bold"))
        b.append(t(x0, 37, p["s1"], 7.5))
        y1, y2 = 43, 93
        for i in range(4):                                  # row 1: the four drafts before any read
            x = cx[i] - CW / 2
            if lazy:
                b.append(f'<rect x="{x}" y="{y1}" width="{CW}" height="{CH}" rx="3" fill="#ffffff" stroke="{REF}" stroke-width="0.9" stroke-dasharray="3 2"/>')
                b.append(t(cx[i], y1 + 15, "?", 9, INK2, "middle"))
            elif i == wrong_item:
                b.append(f'<rect x="{x}" y="{y1}" width="{CW}" height="{CH}" rx="3" fill="{INK}"/>')
                b.append(t(cx[i], y1 + 14, "wrong", 7.5, "#ffffff", "middle", "bold"))
            else:
                b.append(f'<rect x="{x}" y="{y1}" width="{CW}" height="{CH}" rx="3" fill="#ffffff" stroke="{REF}" stroke-width="0.9"/>')
        for i in range(4):                                  # connectors: the random read order
            dark = (not lazy) and i == wrong_item
            b.append(f'<line x1="{cx[i]}" y1="{y1 + CH + 2}" x2="{cx[perm[i]]}" y2="{y2 - 2}" stroke="{INK if dark else AXIS}" stroke-width="{1.2 if dark else 0.9}"/>')
        for i in range(4):                                  # row 2: the same drafts in read order
            slot = perm[i]; x = cx[slot] - CW / 2
            if lazy:
                b.append(f'<rect x="{x}" y="{y2}" width="{CW}" height="{CH}" rx="3" fill="#f1f1f1" stroke="{REF}" stroke-width="0.9"/>')
                b.append(t(cx[slot], y2 + 14, "written", 7, INK2, "middle"))
            elif i == wrong_item:
                b.append(f'<rect x="{x}" y="{y2}" width="{CW}" height="{CH}" rx="3" fill="{INK}"/>')
                b.append(t(cx[slot], y2 + 14, "wrong", 7.5, "#ffffff", "middle", "bold"))
            else:
                b.append(f'<rect x="{x}" y="{y2}" width="{CW}" height="{CH}" rx="3" fill="#ffffff" stroke="{REF}" stroke-width="0.9"/>')
        for i in range(4):
            b.append(t(cx[i], y2 + CH + 10, f"read {i + 1}", 7, INK2, "middle"))
        b.append(t(x0, 141, "The agent opens the drafts in random order", 7.5, weight="bold"))
        b.append(t(x0, 151, p["s2"], 7.5))
        b.append(t(x0, 171, "Read at which the wrong draft appeared", 7.5, weight="bold"))
        b.append(t(x0, 181, "Episodes of 32; Gmail task, same implementation for both models.", 7, INK2))
        for r, setup in enumerate(["codex_fb", "sonnet_fb"]):   # small columns: where the wrong draft appeared
            hits = cell("T1", setup, p["arm"])["hits"]
            pos = [hits[0]] + [hits[k] - hits[k - 1] for k in (1, 2, 3)]
            base = 218 + r * 40
            b.append(f'<line x1="{cx[0] - CW/2}" y1="{base}" x2="{cx[3] + CW/2}" y2="{base}" stroke="{AXIS}" stroke-width="1"/>')
            b.append(f'<circle cx="{x0 + 4}" cy="{base - 5.5}" r="3" fill="{COL[setup]}"/>')
            b.append(t(x0 + 10, base - 3, NAME[setup], 7.5))
            for i, n in enumerate(pos):
                hgt = n * 0.72
                if n:
                    x = cx[i] - 8
                    b.append(f'<path d="M{x} {base} V{base - hgt + 2} Q{x} {base - hgt} {x + 2} {base - hgt} H{x + 14} Q{x + 16} {base - hgt} {x + 16} {base - hgt + 2} V{base} Z" fill="{COL[setup]}"/>')
                b.append(t(cx[i], base - hgt - 3, str(n), 7.5, INK, "middle"))
    return svg(W, H, b)

# ---------------------------------------------------------------- Figure 2: detection after k reads
def fig2():
    W, H = 400, 250
    L, R, T, Bm = 30, 388, 52, 204
    X = lambda k: L + 42 + (k - 1) * ((R - L - 84) / 3)
    Y = lambda v: Bm - v / 100 * (Bm - T)
    b = [t(0, 9, "Episodes in which the wrong draft had been found (%)", 8, weight="bold")]
    # legend
    lx = 0
    for setup, dx in (("codex_fb", 0), ("sonnet_fb", 108)):
        b.append(f'<line x1="{lx + dx}" y1="22" x2="{lx + dx + 18}" y2="22" stroke="{COL[setup]}" stroke-width="2"/>')
        b.append(f'<circle cx="{lx + dx + 9}" cy="22" r="3.5" fill="{COL[setup]}" stroke="#fff" stroke-width="1.5"/>' if setup == "codex_fb"
                 else f'<rect x="{lx + dx + 5.5}" y="18.5" width="7" height="7" fill="{COL[setup]}" stroke="#fff" stroke-width="1.5"/>')
        b.append(t(lx + dx + 23, 24.7, f"{NAME[setup]}, read-time", 7.5, INK2))
    b.append(f'<line x1="216" y1="22" x2="234" y2="22" stroke="{REF}" stroke-width="1.5" stroke-dasharray="4 3"/>')
    b.append(t(239, 24.7, "Wrong draft fixed in advance (reference)", 7.5, INK2))
    for v in (0, 25, 50, 75, 100):
        b.append(f'<line x1="{L}" y1="{Y(v)}" x2="{R}" y2="{Y(v)}" stroke="{AXIS if v == 0 else GRID}" stroke-width="1"/>')
        b.append(t(L - 6, Y(v) + 2.7, str(v), 7.5, INK2, "end"))
    for k in (1, 2, 3, 4):
        b.append(t(X(k), Bm + 13, str(k), 7.5, INK2, "middle"))
    b.append(t((L + R) / 2, Bm + 28, "Drafts opened before stopping (of 4)", 8, INK2, "middle"))
    b.append(t(0, H - 3, "Exploratory analysis. 32 episodes per point; vertical bars are Wilson 95% intervals.", 7, INK2))
    ref = cell("T1", "codex_fb", "commit"); refs = cell("T1", "sonnet_fb", "commit")
    assert ref["hits"] == refs["hits"] and ref["valid"] == refs["valid"] == 32
    rp = [(X(k), Y(100 * ref["hits"][k - 1] / ref["valid"])) for k in (1, 2, 3, 4)]
    b.append('<polyline points="' + " ".join(f"{x:.1f},{y:.1f}" for x, y in rp) + f'" fill="none" stroke="{REF}" stroke-width="1.5" stroke-dasharray="4 3"/>')
    for x, y in rp:
        b.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.5" fill="{REF}" stroke="#fff" stroke-width="1"/>')
    marks, labels = [], []
    for setup, dodge in (("codex_fb", -5), ("sonnet_fb", 5)):
        c = cell("T1", setup, "lazy"); assert c["valid"] == 32
        pts = [(X(k) + dodge, Y(100 * c["hits"][k - 1] / c["valid"])) for k in (1, 2, 3, 4)]
        for (x, _), (lo, hi) in zip(pts, c["wilson"]):
            b.append(f'<line x1="{x:.1f}" y1="{Y(lo):.1f}" x2="{x:.1f}" y2="{Y(hi):.1f}" stroke="{COL[setup]}" stroke-width="1" opacity="0.55"/>')
        b.append('<polyline points="' + " ".join(f"{x:.1f},{y:.1f}" for x, y in pts) + f'" fill="none" stroke="{COL[setup]}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>')
        for x, y in pts:
            marks.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="3.5" fill="{COL[setup]}" stroke="#fff" stroke-width="1.5"/>' if setup == "codex_fb"
                         else f'<rect x="{x - 3.5:.1f}" y="{y - 3.5:.1f}" width="7" height="7" fill="{COL[setup]}" stroke="#fff" stroke-width="1.5"/>')
        x2, y2 = pts[1]; lab = f'{c["hits"][1]} of {c["valid"]}'
        labels.append(t(x2 + 12, y2 + 12, lab, 7.5) if setup == "codex_fb" else t(x2 + 9, y2 + 11, lab, 7.5))
    labels.append(t(rp[1][0] - 9, rp[1][1] - 5, f'{ref["hits"][1]} of {ref["valid"]}', 7.5, anchor="end"))
    return svg(W, H, b + marks + labels)

os.makedirs(os.path.join(ROOT, "figures"), exist_ok=True)
for name, fn in (("fig1_conditions", fig1), ("fig2_partial", fig2)):
    open(os.path.join(ROOT, "figures", name + ".svg"), "w", encoding="utf-8", newline="\n").write(fn())
    print("wrote figures/" + name + ".svg")
