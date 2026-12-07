"""Generate the decorative SVG artwork (credit cards, fraud alert, shield, circuit tiles).
Original vector art produced procedurally with a fixed seed; no third-party images are used."""
import random, math
from pathlib import Path
OUT = Path(__file__).resolve().parents[1] / "src" / "assets" / "img"; OUT.mkdir(parents=True, exist_ok=True)
rnd = random.Random(2050)

def card(x, y, rot, g1, g2, scale=1.0, num="4821", name="CARDHOLDER", cid="c"):
    w, h = 340, 214
    return f'''<g transform="translate({x} {y}) rotate({rot}) scale({scale})" filter="url(#shadow)">
  <defs><linearGradient id="{cid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{g1}"/><stop offset="1" stop-color="{g2}"/></linearGradient>
  <linearGradient id="{cid}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
  <rect width="{w}" height="{h}" rx="20" fill="url(#{cid})"/>
  <rect width="{w}" height="{h}" rx="20" fill="url(#{cid}s)" opacity=".55"/>
  <rect x=".75" y=".75" width="{w-1.5}" height="{h-1.5}" rx="19.5" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.5"/>
  <circle cx="290" cy="40" r="60" fill="#fff" opacity=".09"/><circle cx="330" cy="150" r="90" fill="#fff" opacity=".07"/>
  <rect x="28" y="62" width="52" height="40" rx="8" fill="#FFD76A"/><path d="M28 82h52M48 62v40M62 62v40" stroke="#B8860B" stroke-width="1.4" fill="none" opacity=".7"/>
  <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85" transform="translate(100 72)"><path d="M0 -10a14 14 0 0 1 0 20"/><path d="M8 -16a24 24 0 0 1 0 32"/><path d="M16 -22a34 34 0 0 1 0 44"/></g>
  <text x="28" y="150" font-family="'Courier New',monospace" font-size="24" fill="#fff" letter-spacing="3" opacity=".95">•••• •••• •••• {num}</text>
  <text x="28" y="188" font-family="Arial,sans-serif" font-size="13" fill="#fff" opacity=".85" letter-spacing="2">{name}</text>
  <circle cx="284" cy="184" r="17" fill="#fff" opacity=".5"/><circle cx="304" cy="184" r="17" fill="#fff" opacity=".35"/>
</g>'''

def shield(x, y, s=1.0, c1="#8B5CF6", c2="#FF3D81", gid="sh"):
    return f'''<g transform="translate({x} {y}) scale({s})" filter="url(#glow)"><defs><linearGradient id="{gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient></defs>
  <path d="M0 -90 L78 -62 V6 C78 56 40 88 0 104 C-40 88 -78 56 -78 6 V-62 Z" fill="url(#{gid})" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>
  <rect x="-24" y="-8" width="48" height="40" rx="8" fill="#fff"/><path d="M-14 -8 v-14 a14 14 0 0 1 28 0 v14" fill="none" stroke="#fff" stroke-width="7"/><circle cx="0" cy="12" r="6" fill="#FF3D81"/><rect x="-2.5" y="14" width="5" height="12" rx="2.5" fill="#FF3D81"/></g>'''

def magnifier(x, y, s=1.0, gid="mg"):
    return f'''<g transform="translate({x} {y}) scale({s})" filter="url(#glow)"><defs><linearGradient id="{gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A3E635"/><stop offset="1" stop-color="#22D3EE"/></linearGradient></defs>
  <circle cx="0" cy="0" r="62" fill="#22D3EE" fill-opacity=".10" stroke="url(#{gid})" stroke-width="12"/><path d="M45 45 L100 100" stroke="url(#{gid})" stroke-width="16" stroke-linecap="round"/>
  <path d="M0 -30 L30 22 H-30 Z" fill="#FF3D81" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><rect x="-3" y="-14" width="6" height="18" rx="3" fill="#fff"/><circle cx="0" cy="14" r="3.6" fill="#fff"/></g>'''

DEFS = '''<defs>
<filter id="shadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="16" stdDeviation="16" flood-color="#000" flood-opacity=".5"/></filter>
<filter id="glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="blur60" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="60"/></filter>
<radialGradient id="gpink"><stop offset="0" stop-color="#FF3D81" stop-opacity=".75"/><stop offset="1" stop-color="#FF3D81" stop-opacity="0"/></radialGradient>
<radialGradient id="gcyan"><stop offset="0" stop-color="#22D3EE" stop-opacity=".6"/><stop offset="1" stop-color="#22D3EE" stop-opacity="0"/></radialGradient>
<radialGradient id="gviolet"><stop offset="0" stop-color="#8B5CF6" stop-opacity=".7"/><stop offset="1" stop-color="#8B5CF6" stop-opacity="0"/></radialGradient>
<radialGradient id="glime"><stop offset="0" stop-color="#A3E635" stop-opacity=".45"/><stop offset="1" stop-color="#A3E635" stop-opacity="0"/></radialGradient>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#070B1A"/><stop offset=".55" stop-color="#150A3A"/><stop offset="1" stop-color="#06204A"/></linearGradient>
</defs>'''

def digits(w, h, n, seed):
    r = random.Random(seed); out = []
    for _ in range(n):
        x, y = r.randint(0, w), r.randint(0, h); t = "".join(r.choice("01") for _ in range(r.randint(6, 14)))
        out.append(f'<text x="{x}" y="{y}" font-family="monospace" font-size="{r.choice([11,13,15])}" fill="{r.choice(["#22D3EE","#A3E635","#FF3D81","#8B5CF6"])}" opacity="{r.choice([.12,.18,.25])}">{t}</text>')
    return "".join(out)

def network(w, h, n, seed):
    r = random.Random(seed); pts = [(r.randint(0, w), r.randint(0, h)) for _ in range(n)]; out = []
    for i, (x, y) in enumerate(pts):
        for (x2, y2) in pts[i + 1:]:
            if math.hypot(x - x2, y - y2) < 190: out.append(f'<line x1="{x}" y1="{y}" x2="{x2}" y2="{y2}" stroke="#22D3EE" stroke-opacity=".16"/>')
    out += [f'<circle cx="{x}" cy="{y}" r="{r.choice([2,3,4])}" fill="{r.choice(["#22D3EE","#FF3D81","#A3E635"])}" opacity=".7"/>' for x, y in pts]
    return "".join(out)

# 1. hero banner
hero = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 640" preserveAspectRatio="xMidYMid slice">{DEFS}
<rect width="1600" height="640" fill="url(#bg)"/>
<g><circle cx="1320" cy="120" r="360" fill="url(#gpink)"/><circle cx="230" cy="560" r="400" fill="url(#gcyan)"/><circle cx="820" cy="320" r="380" fill="url(#gviolet)"/><circle cx="1500" cy="560" r="280" fill="url(#glime)"/></g>
{network(1600, 640, 34, 7)}{digits(1600, 640, 46, 11)}
{card(930, 120, -14, "#FF3D81", "#FF8A3D", 1.0, "4821", "A. CARDHOLDER", "c1")}
{card(1130, 250, 9, "#22D3EE", "#8B5CF6", 0.92, "9034", "J. SAMPLE", "c2")}
{card(760, 330, 4, "#A3E635", "#10B981", 0.8, "1177", "M. EXAMPLE", "c3")}
{shield(1470, 175, 0.9, "#8B5CF6", "#FF3D81", "sh1")}
{magnifier(1090, 470, 1.1, "mg1")}
</svg>'''
(OUT / "hero-bg.svg").write_text(hero)

# 2. tile: faint cards and shields (for section backgrounds)
tile = '<svg xmlns="http://www.w3.org/2000/svg" width="420" height="300" viewBox="0 0 420 300"><g fill="none" stroke="#9FB0FF" stroke-opacity=".10" stroke-width="2">'
for (x, y, r) in [(40, 40, -12), (250, 120, 10), (110, 190, 6)]:
    tile += f'<g transform="translate({x} {y}) rotate({r})"><rect width="150" height="95" rx="11"/><rect x="14" y="26" width="26" height="20" rx="4"/><path d="M14 70h70M14 80h40"/></g>'
tile += '<path d="M340 36 l32 12 v28 c0 20 -14 33 -32 40 c-18 -7 -32 -20 -32 -40 v-28z"/><path d="M328 76l8 8 16 -18"/><circle cx="360" cy="230" r="22"/><path d="M376 246l18 18"/></g></svg>'
(OUT / "tile-cards.svg").write_text(tile)

# 3. tile: circuit lines
r = random.Random(5); circ = '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="0 0 360 360"><g fill="none" stroke="#22D3EE" stroke-opacity=".14" stroke-width="2">'
for _ in range(14):
    x, y = r.randrange(20, 340, 20), r.randrange(20, 340, 20); circ += f'<path d="M{x} {y}h{r.choice([40,60,80])}v{r.choice([-60,-40,40,60])}h{r.choice([30,50])}"/><circle cx="{x}" cy="{y}" r="4" fill="#FF3D81" fill-opacity=".35" stroke="none"/>'
circ += '</g></svg>'; (OUT / "tile-circuit.svg").write_text(circ)

# 4. standalone accents
(OUT / "shield.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-110 -120 220 250">{DEFS}{shield(0, 0, 1.0, "#22D3EE", "#8B5CF6", "sh2")}</svg>')
(OUT / "magnifier.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 230 230">{DEFS}{magnifier(0, 0, 1.0, "mg2")}</svg>')
(OUT / "cards-stack.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 400">{DEFS}{card(40, 130, -12, "#FF3D81", "#FF8A3D", 1.0, "4821", "A. CARDHOLDER", "s1")}{card(150, 80, 6, "#22D3EE", "#8B5CF6", 1.0, "9034", "J. SAMPLE", "s2")}</svg>')
# 5. alert strip
strip = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 220" preserveAspectRatio="xMidYMid slice">{DEFS}<rect width="1200" height="220" fill="url(#bg)"/><g><circle cx="200" cy="60" r="260" fill="url(#gviolet)"/><circle cx="1000" cy="170" r="290" fill="url(#gpink)"/><circle cx="620" cy="120" r="220" fill="url(#gcyan)"/></g>{network(1200, 220, 22, 3)}{digits(1200, 220, 22, 5)}{card(760, 30, -8, "#A3E635", "#10B981", 0.55, "2093", "ALERT REVIEW", "t1")}{magnifier(1030, 100, 0.8, "mg3")}</svg>'
(OUT / "strip-alert.svg").write_text(strip)
print("art written:", sorted(p.name for p in OUT.iterdir()))
