#!/usr/bin/env python3
"""Gera os 14 emblemas SVG autorais da galeria de avatares católicos do Veritas."""
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / "public" / "avatars"
OUT.mkdir(parents=True, exist_ok=True)

AVATARS = [
    ("cristo-chi-rho", "Cristo Pantocrator", "#502D39", "#E5C98B", "XP", "IC · XC", "cross"),
    ("nossa-senhora", "Nossa Senhora", "#223656", "#E8DEC8", "M", "AVE MARIA", "stars"),
    ("sao-bento", "São Bento", "#2C241E", "#C9AA6E", "PAX", "C·S·P·B", "cross"),
    ("sao-miguel", "São Miguel Arcanjo", "#5B2229", "#E5C98B", "QVD", "QUIS UT DEUS", "shield"),
    ("sao-jose", "São José", "#3D3124", "#E8DEC8", "SJ", "ITE AD JOSEPH", "lily"),
    ("santo-agostinho", "Santo Agostinho", "#4E2532", "#E5C98B", "SA", "TOLLE LEGE", "flame"),
    ("sao-tomas", "São Tomás de Aquino", "#1F3B3E", "#E5C98B", "VER", "AD MAIOREM", "sun"),
    ("sao-francisco", "São Francisco de Assis", "#4A3525", "#E8DEC8", "T", "PAX ET BONUM", "tau"),
    ("santa-teresinha", "Santa Teresinha", "#61303E", "#F2EBDD", "ST", "AMOR", "rose"),
    ("santa-teresa", "Santa Teresa de Ávila", "#3F2733", "#E5C98B", "TA", "SOLO DIOS", "castle"),
    ("padre-pio", "São Padre Pio", "#352822", "#C9AA6E", "PP", "ORA ET CONFIDE", "cross"),
    ("eucaristia", "Santíssima Eucaristia", "#543F1D", "#F5EBD6", "IHS", "PANIS VITAE", "sun"),
    ("arte-sacra", "Arte Sacra — Vitral", "#2A243A", "#C9AA6E", "LUX", "PULCHRITUDO", "rose"),
    ("chaves-pedro", "Chaves de São Pedro", "#3E242C", "#E5C98B", "SP", "TU ES PETRUS", "shield"),
]

DECOR = {
    "cross": '<line x1="80" y1="26" x2="80" y2="48" stroke="{fg}" stroke-width="1.6" stroke-opacity="0.75"/><line x1="72" y1="34" x2="88" y2="34" stroke="{fg}" stroke-width="1.6" stroke-opacity="0.75"/>',
    "stars": '<circle cx="62" cy="36" r="2" fill="{fg}"/><circle cx="80" cy="30" r="2.5" fill="{fg}"/><circle cx="98" cy="36" r="2" fill="{fg}"/>',
    "shield": '<path d="M80 26 L92 31 V40 C92 46 86 50 80 52 C74 50 68 46 68 40 V31 Z" fill="none" stroke="{fg}" stroke-width="1.4" stroke-opacity="0.75"/>',
    "lily": '<path d="M80 26 C84 34 84 42 80 48 C76 42 76 34 80 26 Z M80 44 C73 41 69 36 68 32 C74 33 78 37 80 44 Z M80 44 C87 41 91 36 92 32 C86 33 82 37 80 44 Z" fill="none" stroke="{fg}" stroke-width="1.3" stroke-opacity="0.78"/>',
    "flame": '<path d="M80 26 C86 34 88 42 80 49 C72 42 74 34 80 26 Z" fill="none" stroke="{fg}" stroke-width="1.4" stroke-opacity="0.8"/>',
    "sun": '<circle cx="80" cy="38" r="7" fill="none" stroke="{fg}" stroke-width="1.4" stroke-opacity="0.8"/><line x1="80" y1="25" x2="80" y2="29" stroke="{fg}" stroke-width="1.2"/><line x1="80" y1="47" x2="80" y2="51" stroke="{fg}" stroke-width="1.2"/><line x1="67" y1="38" x2="71" y2="38" stroke="{fg}" stroke-width="1.2"/><line x1="89" y1="38" x2="93" y2="38" stroke="{fg}" stroke-width="1.2"/>',
    "tau": '<path d="M68 30 H92 M80 30 V49" fill="none" stroke="{fg}" stroke-width="2" stroke-opacity="0.8"/>',
    "rose": '<circle cx="80" cy="38" r="8" fill="none" stroke="{fg}" stroke-width="1.2" stroke-opacity="0.75"/><circle cx="80" cy="38" r="3.5" fill="none" stroke="{fg}" stroke-width="1.2" stroke-opacity="0.75"/>',
    "castle": '<path d="M68 48 V34 H72 V38 H77 V34 H83 V38 H88 V34 H92 V48 Z" fill="none" stroke="{fg}" stroke-width="1.3" stroke-opacity="0.78"/>',
}

for slug, label, bg, fg, monogram, motto, motif in AVATARS:
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" role="img" aria-label="{label}">
  <defs>
    <radialGradient id="bg-{slug}" cx="50%" cy="35%" r="70%">
      <stop offset="0%" stop-color="{bg}"/>
      <stop offset="100%" stop-color="#17141B"/>
    </radialGradient>
  </defs>
  <rect width="160" height="160" rx="80" fill="url(#bg-{slug})"/>
  <circle cx="80" cy="80" r="73" fill="none" stroke="{fg}" stroke-width="2" stroke-opacity="0.72"/>
  <circle cx="80" cy="80" r="66" fill="none" stroke="{fg}" stroke-width="0.9" stroke-opacity="0.35"/>
  {DECOR[motif].format(fg=fg)}
  <text x="80" y="96" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="38" font-weight="600" letter-spacing="2" fill="{fg}">{monogram}</text>
  <line x1="48" y1="108" x2="112" y2="108" stroke="{fg}" stroke-width="0.8" stroke-opacity="0.4"/>
  <text x="80" y="126" text-anchor="middle" font-family="Georgia, serif" font-size="10.5" letter-spacing="2.2" fill="{fg}" fill-opacity="0.86">{motto}</text>
</svg>
'''
    (OUT / f"{slug}.svg").write_text(svg, encoding="utf-8")

print(f"Generated {len(AVATARS)} avatars in {OUT}")
