#!/usr/bin/env python3
"""
Generate Jack's editable layered SVG model sheet + individual recurring prop/pose SVGs
for Big Brother · Journey Begins (991_14-dec-26_journey_begins).
Zero paid credits; 100% local vector/Krita artwork matching Big Brother STYLE_SHEET.md.
"""
import os
import math

OUT_DIR = "/Volumes/Salim_EX/salim/2D_animation_test/big_brother/stories/991_14-dec-26_journey_begins/assets/characters/jack"
os.makedirs(OUT_DIR, exist_ok=True)

# Shared Big Brother studio palette
PAL = {
    "paper": "#F4ECE0",
    "ink": "#242627",
    "skin": "#B87C56",
    "skin_sh": "#945E3E",
    "skin_hi": "#CA916C",
    "hair": "#272423",
    "helmet": "#24364E",
    "helmet_sh": "#182538",
    "helmet_hi": "#395272",
    "jacket": "#A95142",
    "jacket_sh": "#7D362A",
    "jacket_hi": "#BD6656",
    "shirt_in": "#DDD3C1",
    "pants": "#30373C",
    "pants_sh": "#21262A",
    "shoe": "#41332A",
    "sole": "#252322",
    "bike": "#244A3B",
    "bike_sh": "#183328",
    "bike_hi": "#366552",
    "tire": "#2B2E30",
    "rim": "#AEB6B8",
    "saddle": "#6B462F",
    "satchel": "#CBB994",
    "satchel_sh": "#A28F6B",
    "strap": "#5D422B",
    "buckle": "#C69A4B",
    "news": "#EFEAE0",
    "news_sh": "#CFC7B8",
    "news_ink": "#565B60",
    "guide": "#A59B8C",
}


def spokes_svg(cx, cy, r, n=12, rot_deg=0):
    lines = []
    for i in range(n):
        a = math.radians(rot_deg + i * (360 / n))
        x2 = cx + math.cos(a) * (r - 4)
        y2 = cy + math.sin(a) * (r - 4)
        lines.append(
            f'<line x1="{cx:.1f}" y1="{cy:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" '
            f'stroke="#7C8588" stroke-width="1.2" opacity="0.85"/>'
        )
    return "\n".join(lines)


def draw_bicycle(x=0, y=0, scale=1.0, flip=False, include_satchel=True, kickstand=False, wheel_rot=0):
    """
    Draw Jack's dark-green step-through bicycle facing RIGHT.
    Local origin (0,0) is ground contact between the two wheels (rear wheel at x=-125, front at x=+125, wheel radius=68).
    """
    tr = f"translate({x},{y}) scale({-scale if flip else scale},{scale})"
    rw_x, rw_y = -124, -68
    fw_x, fw_y = 124, -68
    r = 66

    kick = ""
    if kickstand:
        kick = f"""
        <path d="M -26 -66 L -54 -2 L -46 0" fill="none" stroke="{PAL['ink']}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        """

    satchel = ""
    if include_satchel:
        satchel = f"""
        <g id="bike_satchel">
          <!-- Satchel body resting on rear carrier -->
          <path d="M -182 -194 L -88 -194 Q -80 -194 -80 -186 L -82 -128 Q -82 -120 -90 -120 L -180 -120 Q -188 -120 -188 -128 L -188 -186 Q -188 -194 -182 -194 Z"
                fill="{PAL['satchel']}" stroke="{PAL['ink']}" stroke-width="2.6" stroke-linejoin="round"/>
          <!-- Cel shadow on lower satchel -->
          <path d="M -186 -144 L -82 -144 L -82 -128 Q -82 -121 -90 -121 L -180 -121 Q -187 -121 -187 -128 Z"
                fill="{PAL['satchel_sh']}"/>
          <!-- Folded newspapers peeking out under flap -->
          <path d="M -176 -194 L -94 -194 L -98 -211 L -170 -211 Z"
                fill="{PAL['news']}" stroke="{PAL['ink']}" stroke-width="2.1" stroke-linejoin="round"/>
          <path d="M -166 -202 L -102 -202 M -162 -207 L -108 -207"
                stroke="{PAL['news_ink']}" stroke-width="1.3" stroke-linecap="round"/>
          <path d="M -154 -194 L -100 -194 L -103 -204 L -152 -204 Z"
                fill="{PAL['news_sh']}" opacity="0.5"/>
          <!-- Canvas flap folded over top -->
          <path d="M -186 -190 Q -134 -202 -82 -190 L -84 -160 Q -134 -150 -186 -160 Z"
                fill="{PAL['satchel']}" stroke="{PAL['ink']}" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M -185 -168 Q -134 -158 -83 -168 L -84 -160 Q -134 -150 -186 -160 Z"
                fill="{PAL['satchel_sh']}"/>
          <!-- Securing leather straps holding satchel to rear carrier -->
          <rect x="-164" y="-194" width="11" height="78" rx="2" fill="{PAL['strap']}" stroke="{PAL['ink']}" stroke-width="2"/>
          <rect x="-112" y="-194" width="11" height="78" rx="2" fill="{PAL['strap']}" stroke="{PAL['ink']}" stroke-width="2"/>
          <!-- Brass buckles -->
          <rect x="-166" y="-158" width="15" height="11" rx="2" fill="{PAL['buckle']}" stroke="{PAL['ink']}" stroke-width="1.8"/>
          <rect x="-114" y="-158" width="15" height="11" rx="2" fill="{PAL['buckle']}" stroke="{PAL['ink']}" stroke-width="1.8"/>
        </g>
        """

    return f"""
    <g transform="{tr}">
      <!-- Ground contact shadow -->
      <ellipse cx="0" cy="2" rx="188" ry="8" fill="#242627" opacity="0.12"/>
      {kick}
      <!-- Rear wheel -->
      <circle cx="{rw_x}" cy="{rw_y}" r="{r}" fill="none" stroke="{PAL['tire']}" stroke-width="9.5"/>
      <circle cx="{rw_x}" cy="{rw_y}" r="{r-5}" fill="none" stroke="{PAL['rim']}" stroke-width="3.2"/>
      {spokes_svg(rw_x, rw_y, r-5, 12, wheel_rot)}
      <circle cx="{rw_x}" cy="{rw_y}" r="7" fill="{PAL['rim']}" stroke="{PAL['ink']}" stroke-width="2"/>

      <!-- Front wheel -->
      <circle cx="{fw_x}" cy="{fw_y}" r="{r}" fill="none" stroke="{PAL['tire']}" stroke-width="9.5"/>
      <circle cx="{fw_x}" cy="{fw_y}" r="{r-5}" fill="none" stroke="{PAL['rim']}" stroke-width="3.2"/>
      {spokes_svg(fw_x, fw_y, r-5, 12, wheel_rot + 15)}
      <circle cx="{fw_x}" cy="{fw_y}" r="7" fill="{PAL['rim']}" stroke="{PAL['ink']}" stroke-width="2"/>

      <!-- Dark-green mudguards / fenders -->
      <path d="M {rw_x - 66} {rw_y - 8} A 72 72 0 0 1 {rw_x + 58} {rw_y - 42}"
            fill="none" stroke="{PAL['bike']}" stroke-width="8" stroke-linecap="round"/>
      <path d="M {rw_x - 66} {rw_y - 8} A 72 72 0 0 1 {rw_x + 58} {rw_y - 42}"
            fill="none" stroke="{PAL['ink']}" stroke-width="2" stroke-linecap="round"/>
      <path d="M {fw_x - 58} {fw_y - 42} A 72 72 0 0 1 {fw_x + 64} {fw_y - 14}"
            fill="none" stroke="{PAL['bike']}" stroke-width="8" stroke-linecap="round"/>
      <path d="M {fw_x - 58} {fw_y - 42} A 72 72 0 0 1 {fw_x + 64} {fw_y - 14}"
            fill="none" stroke="{PAL['ink']}" stroke-width="2" stroke-linecap="round"/>

      <!-- Rear carrier rack -->
      <path d="M -192 -120 L -64 -120 M -176 -120 L {rw_x} {rw_y} M -104 -120 L {rw_x} {rw_y} M -74 -120 L -50 -158"
            fill="none" stroke="{PAL['ink']}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M -192 -120 L -64 -120" stroke="#4D5458" stroke-width="2.2" stroke-linecap="round"/>

      <!-- Step-through dark-green frame -->
      <!-- Chainstays & seatstays -->
      <line x1="{rw_x}" y1="{rw_y}" x2="-16" y2="-66" stroke="{PAL['bike_sh']}" stroke-width="6.5" stroke-linecap="round"/>
      <line x1="{rw_x}" y1="{rw_y}" x2="-48" y2="-162" stroke="{PAL['bike']}" stroke-width="6.5" stroke-linecap="round"/>
      <!-- Seat tube -->
      <line x1="-16" y1="-66" x2="-52" y2="-176" stroke="{PAL['bike']}" stroke-width="9" stroke-linecap="round"/>
      <line x1="-16" y1="-66" x2="-52" y2="-176" stroke="{PAL['ink']}" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Step-through curved lower & upper downtubes -->
      <path d="M -16 -66 Q 32 -74 86 -170" fill="none" stroke="{PAL['bike']}" stroke-width="9.5" stroke-linecap="round"/>
      <path d="M -16 -66 Q 32 -74 86 -170" fill="none" stroke="{PAL['ink']}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M -30 -106 Q 22 -114 82 -184" fill="none" stroke="{PAL['bike_hi']}" stroke-width="7" stroke-linecap="round"/>
      <path d="M -30 -106 Q 22 -114 82 -184" fill="none" stroke="{PAL['ink']}" stroke-width="2" stroke-linecap="round"/>
      <!-- Head tube & front fork -->
      <line x1="78" y1="-194" x2="92" y2="-152" stroke="{PAL['bike']}" stroke-width="11" stroke-linecap="round"/>
      <line x1="92" y1="-152" x2="{fw_x}" y2="{fw_y}" stroke="{PAL['bike']}" stroke-width="7.5" stroke-linecap="round"/>
      <line x1="92" y1="-152" x2="{fw_x}" y2="{fw_y}" stroke="{PAL['ink']}" stroke-width="2.1" stroke-linecap="round"/>

      <!-- Chain guard & crank -->
      <path d="M -120 -73 L -14 -79 A 18 18 0 0 1 -14 -53 L -120 -61 Z"
            fill="{PAL['bike_sh']}" stroke="{PAL['ink']}" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="-16" cy="-66" r="11" fill="{PAL['rim']}" stroke="{PAL['ink']}" stroke-width="2.2"/>
      <line x1="-16" y1="-66" x2="-4" y2="-40" stroke="{PAL['ink']}" stroke-width="4" stroke-linecap="round"/>
      <rect x="-14" y="-42" width="20" height="6" rx="2" fill="{PAL['ink']}"/>

      <!-- Seatpost & brown leather saddle -->
      <line x1="-52" y1="-176" x2="-58" y2="-202" stroke="{PAL['rim']}" stroke-width="5" stroke-linecap="round"/>
      <path d="M -86 -202 Q -58 -214 -30 -202 Q -26 -196 -36 -194 L -78 -194 Q -90 -195 -86 -202 Z"
            fill="{PAL['saddle']}" stroke="{PAL['ink']}" stroke-width="2.4"/>

      <!-- Stem, curved swept-back handlebars & headlamp -->
      <line x1="78" y1="-194" x2="72" y2="-226" stroke="{PAL['rim']}" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M 72 -226 Q 58 -232 38 -224" fill="none" stroke="{PAL['rim']}" stroke-width="6" stroke-linecap="round"/>
      <path d="M 48 -227 L 32 -222" fill="none" stroke="{PAL['ink']}" stroke-width="8" stroke-linecap="round"/>
      <!-- Vintage round headlamp -->
      <ellipse cx="96" cy="-184" rx="9" ry="7" fill="{PAL['rim']}" stroke="{PAL['ink']}" stroke-width="2"/>
      <ellipse cx="102" cy="-184" rx="3" ry="5.5" fill="#F2E2B6" stroke="{PAL['ink']}" stroke-width="1.5"/>

      {satchel}
    </g>
    """


def draw_jack_head(view="front", expr="friendly"):
    """
    Draw Jack's head centered around (0, 0), height ~84 units.
    Includes navy bicycle helmet, short curly dark hair, weathered friendly eyes,
    narrow crescent moustache, and helmet chin strap.
    """
    if view == "front":
        return f"""
        <g id="jack_head_front">
          <!-- Neck -->
          <path d="M -15 32 L -15 56 Q 0 64 15 56 L 15 32 Z" fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.4"/>
          <path d="M -15 34 Q 0 46 15 34 L 15 44 Q 0 54 -15 44 Z" fill="{PAL['skin_sh']}"/>
          <!-- Ears -->
          <path d="M -31 -2 Q -40 -2 -39 10 Q -38 22 -30 22 Z" fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.2"/>
          <path d="M 31 -2 Q 40 -2 39 10 Q 38 22 30 22 Z" fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.2"/>
          <!-- Face shape (lean 40yo jaw) -->
          <path d="M -31 -14 L -30 14 Q -28 32 -14 40 Q 0 46 14 40 Q 28 32 30 14 L 31 -14 Z"
                fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.5" stroke-linejoin="round"/>
          <!-- Subtle cel shadow right cheek & jaw -->
          <path d="M 16 -10 L 30 -10 L 29 14 Q 27 31 13 39 Q 4 43 -2 43 Q 14 35 18 14 Z"
                fill="{PAL['skin_sh']}" opacity="0.55"/>
          <!-- Short curly dark hair peeking at sides -->
          <path d="M -35 -10 Q -40 -18 -32 -24 Q -24 -28 -26 -14 Q -32 -10 -31 -2 Z" fill="{PAL['hair']}" stroke="{PAL['ink']}" stroke-width="2"/>
          <path d="M 35 -10 Q 40 -18 32 -24 Q 24 -28 26 -14 Q 32 -10 31 -2 Z" fill="{PAL['hair']}" stroke="{PAL['ink']}" stroke-width="2"/>
          <path d="M -24 -20 Q -14 -26 -4 -20 Q 6 -27 16 -20 Q 24 -24 26 -16 Q 10 -12 -24 -16 Z" fill="{PAL['hair']}" stroke="{PAL['ink']}" stroke-width="1.8"/>
          <!-- Brows & warm almond eyes with subtle smile lines -->
          <path d="M -23 -5 Q -14 -9 -6 -6" fill="none" stroke="{PAL['ink']}" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M 6 -6 Q 14 -9 23 -5" fill="none" stroke="{PAL['ink']}" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M -20 4 Q -14 -1 -8 4 Q -14 8 -20 4 Z" fill="#FAF6F0" stroke="{PAL['ink']}" stroke-width="1.9" stroke-linejoin="round"/>
          <circle cx="-13.5" cy="3.8" r="2.5" fill="{PAL['ink']}"/>
          <circle cx="-12.5" cy="2.8" r="0.85" fill="#FFFFFF"/>
          <path d="M -22 6 Q -24 5 -25 4" fill="none" stroke="{PAL['skin_sh']}" stroke-width="1.3" stroke-linecap="round"/>
          <path d="M 8 4 Q 14 -1 20 4 Q 14 8 8 4 Z" fill="#FAF6F0" stroke="{PAL['ink']}" stroke-width="1.9" stroke-linejoin="round"/>
          <circle cx="13.5" cy="3.8" r="2.5" fill="{PAL['ink']}"/>
          <circle cx="14.5" cy="2.8" r="0.85" fill="#FFFFFF"/>
          <path d="M 22 6 Q 24 5 25 4" fill="none" stroke="{PAL['skin_sh']}" stroke-width="1.3" stroke-linecap="round"/>
          <!-- Nose -->
          <path d="M 0 0 L 2 14 Q 0 18 -4 16" fill="none" stroke="{PAL['ink']}" stroke-width="2" stroke-linecap="round"/>
          <!-- Narrow crescent-shaped moustache -->
          <path d="M -15 24 Q -7 18 0 20 Q 7 18 15 24 Q 8 22 0 23 Q -8 22 -15 24 Z"
                fill="{PAL['hair']}" stroke="{PAL['ink']}" stroke-width="1.6" stroke-linejoin="round"/>
          <!-- Friendly smile -->
          <path d="M -9 29 Q 0 34 9 29" fill="none" stroke="{PAL['ink']}" stroke-width="2.1" stroke-linecap="round"/>
          <!-- Helmet chin strap -->
          <path d="M -29 12 L -20 38 Q 0 46 20 38 L 29 12" fill="none" stroke="#363B42" stroke-width="3.2" stroke-linecap="round"/>
          <!-- Navy bicycle helmet -->
          <path d="M -39 -12 Q -40 -52 0 -54 Q 40 -52 39 -12 Q 20 -20 0 -20 Q -20 -20 -39 -12 Z"
                fill="{PAL['helmet']}" stroke="{PAL['ink']}" stroke-width="2.7" stroke-linejoin="round"/>
          <!-- Helmet highlight & shadow -->
          <path d="M -32 -24 Q -24 -46 0 -48 Q 8 -48 12 -46 Q -12 -42 -22 -22 Z" fill="{PAL['helmet_hi']}" opacity="0.7"/>
          <path d="M 14 -50 Q 37 -44 38 -13 Q 24 -18 12 -19 Q 26 -30 14 -50 Z" fill="{PAL['helmet_sh']}" opacity="0.65"/>
          <!-- Helmet vents -->
          <path d="M -19 -36 Q -13 -42 -7 -36" fill="none" stroke="{PAL['helmet_sh']}" stroke-width="4" stroke-linecap="round"/>
          <path d="M 7 -36 Q 13 -42 19 -36" fill="none" stroke="{PAL['helmet_sh']}" stroke-width="4" stroke-linecap="round"/>
          <!-- Helmet front visor rim -->
          <path d="M -37 -14 Q 0 -23 37 -14 Q 0 -11 -37 -14 Z" fill="{PAL['helmet_sh']}" stroke="{PAL['ink']}" stroke-width="2"/>
        </g>
        """

    if view == "3q":
        smile_d = "M 0 28 Q 9 33 17 27" if expr != "talking" else "M 1 27 Q 10 34 17 26 Q 9 24 1 27 Z"
        smile_fill = "none" if expr != "talking" else "#6E2E2B"
        return f"""
        <g id="jack_head_3q">
          <!-- Neck -->
          <path d="M -16 30 L -16 56 Q -2 62 12 54 L 12 32 Z" fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.4"/>
          <path d="M -16 32 Q -4 45 12 35 L 12 43 Q -4 52 -16 42 Z" fill="{PAL['skin_sh']}"/>
          <!-- Face 3/4 facing right -->
          <path d="M -28 -14 L -26 16 Q -22 36 -4 42 Q 12 44 22 34 Q 29 22 29 6 L 28 -14 Z"
                fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.5" stroke-linejoin="round"/>
          <!-- Cel shadow left cheek/jaw -->
          <path d="M -28 -12 L -14 -12 L -12 18 Q -8 34 6 41 Q -12 42 -23 28 L -27 12 Z"
                fill="{PAL['skin_sh']}" opacity="0.5"/>
          <!-- Back/side curly dark hair -->
          <path d="M -36 -8 Q -42 2 -34 10 Q -38 18 -29 24 Q -24 22 -24 12 L -26 -14 Z"
                fill="{PAL['hair']}" stroke="{PAL['ink']}" stroke-width="2.2"/>
          <path d="M -20 -18 Q -6 -24 8 -18 Q 20 -22 27 -14 Q 10 -12 -20 -14 Z"
                fill="{PAL['hair']}" stroke="{PAL['ink']}" stroke-width="1.8"/>
          <!-- Ear (left side of head) -->
          <path d="M -28 2 Q -37 2 -36 14 Q -35 24 -25 22 Z" fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.2"/>
          <!-- Brows & eyes looking right -->
          <path d="M -6 -5 Q 2 -9 9 -5" fill="none" stroke="{PAL['ink']}" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M 16 -6 Q 22 -9 27 -5" fill="none" stroke="{PAL['ink']}" stroke-width="3" stroke-linecap="round"/>
          <ellipse cx="2" cy="4" rx="5.2" ry="3.8" fill="#FAF6F0" stroke="{PAL['ink']}" stroke-width="1.8"/>
          <circle cx="3.5" cy="4" r="2.3" fill="{PAL['ink']}"/>
          <circle cx="4.3" cy="3" r="0.8" fill="#FFFFFF"/>
          <ellipse cx="21" cy="3.5" rx="4.2" ry="3.5" fill="#FAF6F0" stroke="{PAL['ink']}" stroke-width="1.8"/>
          <circle cx="22.2" cy="3.5" r="2.1" fill="{PAL['ink']}"/>
          <circle cx="22.8" cy="2.6" r="0.7" fill="#FFFFFF"/>
          <!-- Nose -->
          <path d="M 14 0 L 21 13 Q 18 18 12 16" fill="none" stroke="{PAL['ink']}" stroke-width="2.1" stroke-linecap="round"/>
          <!-- Narrow crescent moustache -->
          <path d="M -2 24 Q 7 18 14 20 Q 20 18 25 23 Q 19 22 13 23 Q 5 22 -2 24 Z"
                fill="{PAL['hair']}" stroke="{PAL['ink']}" stroke-width="1.6" stroke-linejoin="round"/>
          <!-- Mouth -->
          <path d="{smile_d}" fill="{smile_fill}" stroke="{PAL['ink']}" stroke-width="2.1" stroke-linecap="round"/>
          <!-- Helmet chin strap -->
          <path d="M -22 14 L -10 38 Q 6 43 18 35" fill="none" stroke="#363B42" stroke-width="3.2" stroke-linecap="round"/>
          <!-- Navy bicycle helmet (3/4 with visor forward-right) -->
          <path d="M -40 -10 Q -42 -52 0 -54 Q 36 -52 38 -15 L 44 -12 Q 20 -18 -2 -18 Q -24 -18 -40 -10 Z"
                fill="{PAL['helmet']}" stroke="{PAL['ink']}" stroke-width="2.7" stroke-linejoin="round"/>
          <path d="M -24 -22 Q -10 -46 16 -46 Q 26 -44 30 -36 Q 4 -40 -14 -20 Z" fill="{PAL['helmet_hi']}" opacity="0.65"/>
          <path d="M -39 -12 Q -38 -42 -12 -50 Q -24 -32 -22 -16 Z" fill="{PAL['helmet_sh']}" opacity="0.6"/>
          <path d="M -14 -34 Q -2 -41 12 -36" fill="none" stroke="{PAL['helmet_sh']}" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M 18 -32 Q 26 -35 32 -28" fill="none" stroke="{PAL['helmet_sh']}" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M 10 -18 L 45 -12 Q 28 -9 10 -14 Z" fill="{PAL['helmet_sh']}" stroke="{PAL['ink']}" stroke-width="2"/>
        </g>
        """

    if view == "profile":
        return f"""
        <g id="jack_head_profile">
          <!-- Neck -->
          <path d="M -18 28 L -18 56 L 8 54 L 8 34 Z" fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.4"/>
          <path d="M -18 32 L 8 36 L 8 44 L -18 42 Z" fill="{PAL['skin_sh']}"/>
          <!-- Profile face facing right -->
          <path d="M -24 -16 L -22 22 Q -14 38 6 41 Q 18 41 21 33 L 22 26 L 26 22 L 22 18 L 31 12 L 23 -4 L 22 -16 Z"
                fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.5" stroke-linejoin="round"/>
          <!-- Back curly hair -->
          <path d="M -36 -8 Q -44 4 -34 14 Q -38 24 -26 28 Q -18 24 -16 14 L -16 -14 Z"
                fill="{PAL['hair']}" stroke="{PAL['ink']}" stroke-width="2.2"/>
          <!-- Ear -->
          <path d="M -12 2 Q -20 2 -19 14 Q -18 22 -10 20 Z" fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.1"/>
          <!-- Eye & brow -->
          <path d="M 10 -6 Q 17 -9 22 -5" fill="none" stroke="{PAL['ink']}" stroke-width="3.1" stroke-linecap="round"/>
          <ellipse cx="16" cy="3" rx="3.8" ry="3.2" fill="#FAF6F0" stroke="{PAL['ink']}" stroke-width="1.7"/>
          <circle cx="17.8" cy="3" r="1.9" fill="{PAL['ink']}"/>
          <!-- Crescent moustache in profile -->
          <path d="M 10 22 Q 19 18 26 23 Q 19 24 10 22 Z" fill="{PAL['hair']}" stroke="{PAL['ink']}" stroke-width="1.5"/>
          <path d="M 14 29 Q 19 30 22 28" fill="none" stroke="{PAL['ink']}" stroke-width="2" stroke-linecap="round"/>
          <!-- Chin strap -->
          <path d="M -10 14 L 4 40 L 14 40" fill="none" stroke="#363B42" stroke-width="3.2" stroke-linecap="round"/>
          <!-- Navy bicycle helmet profile -->
          <path d="M -42 -8 Q -42 -52 -2 -54 Q 32 -52 36 -16 L 46 -12 Q 22 -18 -4 -18 Q -28 -18 -42 -8 Z"
                fill="{PAL['helmet']}" stroke="{PAL['ink']}" stroke-width="2.7" stroke-linejoin="round"/>
          <path d="M -18 -24 Q -4 -46 20 -44 Q 28 -40 30 -32 Q 6 -38 -10 -22 Z" fill="{PAL['helmet_hi']}" opacity="0.65"/>
          <path d="M -14 -34 Q 2 -40 16 -34" fill="none" stroke="{PAL['helmet_sh']}" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M 14 -18 L 47 -12 Q 30 -9 14 -14 Z" fill="{PAL['helmet_sh']}" stroke="{PAL['ink']}" stroke-width="2"/>
        </g>
        """

    # BACK view
    return f"""
    <g id="jack_head_back">
      <!-- Neck -->
      <path d="M -16 26 L -16 56 L 16 56 L 16 26 Z" fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.4"/>
      <path d="M -16 26 L 16 26 L 16 40 L -16 40 Z" fill="{PAL['skin_sh']}" opacity="0.65"/>
      <!-- Ears -->
      <path d="M -32 0 Q -39 0 -38 11 Q -37 21 -29 20 Z" fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.2"/>
      <path d="M 32 0 Q 39 0 38 11 Q 37 21 29 20 Z" fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.2"/>
      <!-- Short curly dark hair at nape -->
      <path d="M -33 -12 Q -36 10 -26 24 Q -14 34 0 34 Q 14 34 26 24 Q 36 10 33 -12 Z"
            fill="{PAL['hair']}" stroke="{PAL['ink']}" stroke-width="2.5"/>
      <path d="M -22 18 Q -14 26 -6 20 Q 2 28 10 20 Q 18 26 24 18" fill="none" stroke="#3A3634" stroke-width="2" stroke-linecap="round"/>
      <!-- Navy helmet back shell -->
      <path d="M -40 -10 Q -42 -52 0 -54 Q 42 -52 40 -10 Q 22 -4 0 -4 Q -22 -4 -40 -10 Z"
            fill="{PAL['helmet']}" stroke="{PAL['ink']}" stroke-width="2.7" stroke-linejoin="round"/>
      <path d="M -32 -22 Q -22 -46 0 -48 Q 8 -48 12 -46 Q -12 -42 -22 -20 Z" fill="{PAL['helmet_hi']}" opacity="0.6"/>
      <path d="M -22 -14 Q 0 -10 22 -14" fill="none" stroke="{PAL['helmet_sh']}" stroke-width="4.5" stroke-linecap="round"/>
      <!-- Rear helmet adjustment dial -->
      <circle cx="0" cy="-6" r="5" fill="#182538" stroke="{PAL['ink']}" stroke-width="1.8"/>
    </g>
    """


def draw_jack_standing_turnaround(cx, foot_y, view="front", scale=1.0):
    """
    Full-body turnaround figure (~560 px tall at scale=1.0, feet aligned at foot_y).
    Head center at y = -488.
    """
    tr = f"translate({cx},{foot_y}) scale({scale})"

    if view == "front":
        body = f"""
        <!-- Legs & dark trousers -->
        <path d="M -42 -254 L -38 -22 L -10 -22 L -4 -175 L 4 -175 L 10 -22 L 38 -22 L 42 -254 Z"
              fill="{PAL['pants']}" stroke="{PAL['ink']}" stroke-width="2.7" stroke-linejoin="round"/>
        <path d="M 8 -250 L 40 -250 L 36 -22 L 22 -22 L 18 -180 Z" fill="{PAL['pants_sh']}" opacity="0.65"/>
        <line x1="-22" y1="-220" x2="-24" y2="-45" stroke="{PAL['ink']}" stroke-width="1.5" opacity="0.5"/>
        <!-- Shoes -->
        <path d="M -41 -22 L -9 -22 L -6 -6 Q -25 2 -46 -4 Q -50 -14 -41 -22 Z" fill="{PAL['shoe']}" stroke="{PAL['ink']}" stroke-width="2.5"/>
        <path d="M 9 -22 L 41 -22 Q 50 -14 46 -4 Q 25 2 6 -6 Z" fill="{PAL['shoe']}" stroke="{PAL['ink']}" stroke-width="2.5"/>
        <path d="M -46 -5 Q -25 2 -6 -5 L -6 0 Q -25 6 -46 0 Z" fill="{PAL['sole']}"/>
        <path d="M 6 -5 Q 25 2 46 -5 L 46 0 Q 25 6 6 0 Z" fill="{PAL['sole']}"/>

        <!-- Arms (relaxed with natural shoulder curve & elbow folds) -->
        <path d="M -56 -414 Q -68 -406 -72 -378 L -84 -316 Q -87 -290 -88 -248 L -65 -246 Q -60 -288 -54 -314 L -45 -392 Z"
              fill="{PAL['jacket']}" stroke="{PAL['ink']}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M -78 -324 Q -68 -318 -60 -324" fill="none" stroke="{PAL['ink']}" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M 56 -414 Q 68 -406 72 -378 L 84 -316 Q 87 -290 88 -248 L 65 -246 Q 60 -288 54 -314 L 45 -392 Z"
              fill="{PAL['jacket']}" stroke="{PAL['ink']}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M 78 -324 Q 68 -318 60 -324" fill="none" stroke="{PAL['ink']}" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M 66 -406 L 84 -316 L 88 -248 L 76 -248 L 70 -318 Z" fill="{PAL['jacket_sh']}" opacity="0.6"/>
        <!-- Hands with thumb and relaxed fingers -->
        <path d="M -86 -246 L -91 -226 Q -92 -214 -85 -212 Q -79 -212 -77 -222 L -75 -224 Q -71 -216 -67 -222 Q -65 -232 -68 -246 Z"
              fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M 86 -246 L 91 -226 Q 92 -214 85 -212 Q 79 -212 77 -222 L 75 -224 Q 71 -216 67 -222 Q 65 -232 68 -246 Z"
              fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.2" stroke-linejoin="round"/>

        <!-- Muted clay-red rain jacket torso -->
        <path d="M -58 -418 Q -28 -432 0 -430 Q 28 -432 58 -418 L 52 -246 Q 0 -238 -52 -246 Z"
              fill="{PAL['jacket']}" stroke="{PAL['ink']}" stroke-width="2.8" stroke-linejoin="round"/>
        <!-- Cel shadow right side of jacket -->
        <path d="M 16 -426 L 56 -416 L 50 -247 Q 30 -242 16 -244 Z" fill="{PAL['jacket_sh']}" opacity="0.58"/>
        <!-- Collar & inner shirt peek -->
        <path d="M -22 -432 L 0 -414 L 22 -432 L 16 -440 L -16 -440 Z" fill="{PAL['shirt_in']}" stroke="{PAL['ink']}" stroke-width="2"/>
        <path d="M -30 -430 L -14 -404 L 0 -414 L 14 -404 L 30 -430 L 22 -442 Q 0 -436 -22 -442 Z"
              fill="{PAL['jacket']}" stroke="{PAL['ink']}" stroke-width="2.4" stroke-linejoin="round"/>
        <!-- Center zipper storm flap -->
        <rect x="-5" y="-412" width="10" height="168" fill="{PAL['jacket_sh']}" opacity="0.35"/>
        <line x1="0" y1="-412" x2="0" y2="-244" stroke="{PAL['ink']}" stroke-width="2.2"/>
        <!-- Snap buttons -->
        <circle cx="-4" cy="-386" r="2.5" fill="{PAL['ink']}"/>
        <circle cx="-4" cy="-346" r="2.5" fill="{PAL['ink']}"/>
        <circle cx="-4" cy="-306" r="2.5" fill="{PAL['ink']}"/>
        <circle cx="-4" cy="-266" r="2.5" fill="{PAL['ink']}"/>
        <!-- Flap pockets -->
        <path d="M -42 -300 L -16 -300 L -16 -272 L -42 -272 Z" fill="{PAL['jacket_sh']}" opacity="0.25" stroke="{PAL['ink']}" stroke-width="1.9"/>
        <path d="M -44 -300 L -14 -300 L -16 -290 L -42 -290 Z" fill="{PAL['jacket']}" stroke="{PAL['ink']}" stroke-width="2"/>
        <path d="M 16 -300 L 42 -300 L 42 -272 L 16 -272 Z" fill="{PAL['jacket_sh']}" opacity="0.25" stroke="{PAL['ink']}" stroke-width="1.9"/>
        <path d="M 14 -300 L 44 -300 L 42 -290 L 16 -290 Z" fill="{PAL['jacket']}" stroke="{PAL['ink']}" stroke-width="2"/>
        """
        head = f'<g transform="translate(0,-486)">{draw_jack_head("front")}</g>'

    elif view == "3q":
        body = f"""
        <!-- Legs & dark trousers (3/4 facing right) -->
        <path d="M -36 -254 L -32 -22 L -6 -22 L -2 -175 L 8 -175 L 18 -22 L 44 -22 L 38 -254 Z"
              fill="{PAL['pants']}" stroke="{PAL['ink']}" stroke-width="2.7" stroke-linejoin="round"/>
        <path d="M -36 -254 L -14 -254 L -18 -22 L -32 -22 Z" fill="{PAL['pants_sh']}" opacity="0.65"/>
        <!-- Shoes -->
        <path d="M -33 -22 L -5 -22 L 8 -6 Q -14 2 -36 -4 Z" fill="{PAL['shoe']}" stroke="{PAL['ink']}" stroke-width="2.5"/>
        <path d="M 16 -22 L 44 -22 L 58 -6 Q 34 2 14 -5 Z" fill="{PAL['shoe']}" stroke="{PAL['ink']}" stroke-width="2.5"/>
        <path d="M -36 -4 Q -14 2 8 -5 L 8 0 Q -14 6 -36 0 Z" fill="{PAL['sole']}"/>
        <path d="M 14 -4 Q 34 2 58 -5 L 58 0 Q 34 6 14 0 Z" fill="{PAL['sole']}"/>

        <!-- Far (right) arm peeking -->
        <path d="M 32 -404 L 58 -314 L 62 -250 L 42 -250 L 34 -314 Z"
              fill="{PAL['jacket_sh']}" stroke="{PAL['ink']}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M 44 -250 L 60 -250 Q 64 -230 56 -216 Q 48 -216 44 -232 Z"
              fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.1"/>

        <!-- Muted clay-red rain jacket torso (3/4) -->
        <path d="M -48 -416 Q -18 -432 14 -428 Q 36 -424 44 -410 L 46 -246 Q 4 -238 -46 -248 Z"
              fill="{PAL['jacket']}" stroke="{PAL['ink']}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M -48 -414 L -12 -424 L -14 -244 L -46 -248 Z" fill="{PAL['jacket_sh']}" opacity="0.58"/>
        <!-- Hood draped at back-left collar -->
        <path d="M -44 -416 Q -56 -426 -38 -438 L -14 -438 Q -24 -422 -28 -410 Z"
              fill="{PAL['jacket_sh']}" stroke="{PAL['ink']}" stroke-width="2.3"/>
        <!-- Collar & zipper shifted slightly right -->
        <path d="M -18 -438 L 14 -434 L 22 -414 L 4 -404 L -18 -422 Z"
              fill="{PAL['jacket']}" stroke="{PAL['ink']}" stroke-width="2.4" stroke-linejoin="round"/>
        <line x1="16" y1="-412" x2="20" y2="-245" stroke="{PAL['ink']}" stroke-width="2.2"/>
        <!-- Pocket -->
        <path d="M -24 -298 L 4 -298 L 4 -270 L -24 -270 Z" fill="{PAL['jacket_sh']}" opacity="0.25" stroke="{PAL['ink']}" stroke-width="1.9"/>
        <path d="M -26 -298 L 6 -298 L 4 -288 L -24 -288 Z" fill="{PAL['jacket']}" stroke="{PAL['ink']}" stroke-width="2"/>

        <!-- Near (left) arm -->
        <path d="M -44 -410 L -60 -314 L -52 -246 L -28 -246 L -30 -314 L -24 -396 Z"
              fill="{PAL['jacket']}" stroke="{PAL['ink']}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M -48 -246 L -30 -246 Q -28 -226 -36 -212 Q -46 -212 -48 -230 Z"
              fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.2"/>
        """
        head = f'<g transform="translate(4,-486)">{draw_jack_head("3q")}</g>'

    elif view == "profile":
        body = f"""
        <!-- Legs & dark trousers (right profile) -->
        <path d="M -24 -254 L -22 -22 L 16 -22 L 24 -254 Z"
              fill="{PAL['pants']}" stroke="{PAL['ink']}" stroke-width="2.7" stroke-linejoin="round"/>
        <path d="M -24 -254 L -4 -254 L -6 -22 L -22 -22 Z" fill="{PAL['pants_sh']}" opacity="0.65"/>
        <!-- Shoe -->
        <path d="M -22 -22 L 16 -22 L 42 -6 Q 16 2 -24 -4 Z" fill="{PAL['shoe']}" stroke="{PAL['ink']}" stroke-width="2.5"/>
        <path d="M -24 -4 Q 16 2 42 -5 L 42 0 Q 16 6 -24 0 Z" fill="{PAL['sole']}"/>

        <!-- Rain jacket torso profile -->
        <path d="M -34 -416 Q -10 -432 20 -424 L 32 -248 Q 0 -240 -38 -250 Z"
              fill="{PAL['jacket']}" stroke="{PAL['ink']}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M -34 -416 L -8 -424 L -10 -246 L -38 -250 Z" fill="{PAL['jacket_sh']}" opacity="0.55"/>
        <!-- Draped hood on upper back -->
        <path d="M -34 -418 Q -54 -404 -46 -380 Q -34 -374 -26 -394 L -20 -430 Z"
              fill="{PAL['jacket_sh']}" stroke="{PAL['ink']}" stroke-width="2.4" stroke-linejoin="round"/>
        <!-- Side arm -->
        <path d="M -18 -404 L -20 -312 L -12 -246 L 12 -246 L 8 -314 L 6 -396 Z"
              fill="{PAL['jacket']}" stroke="{PAL['ink']}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M -10 -246 L 10 -246 Q 14 -224 4 -210 Q -6 -212 -10 -230 Z"
              fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.2"/>
        """
        head = f'<g transform="translate(2,-486)">{draw_jack_head("profile")}</g>'

    else:  # BACK
        body = f"""
        <!-- Legs & dark trousers -->
        <path d="M -42 -254 L -38 -22 L -10 -22 L -4 -175 L 4 -175 L 10 -22 L 38 -22 L 42 -254 Z"
              fill="{PAL['pants']}" stroke="{PAL['ink']}" stroke-width="2.7" stroke-linejoin="round"/>
        <path d="M -42 -254 L -16 -254 L -22 -22 L -38 -22 Z" fill="{PAL['pants_sh']}" opacity="0.5"/>
        <!-- Heels -->
        <path d="M -40 -22 L -10 -22 L -8 -4 Q -25 2 -42 -4 Z" fill="{PAL['shoe']}" stroke="{PAL['ink']}" stroke-width="2.5"/>
        <path d="M 10 -22 L 40 -22 L 42 -4 Q 25 2 8 -4 Z" fill="{PAL['shoe']}" stroke="{PAL['ink']}" stroke-width="2.5"/>

        <!-- Arms -->
        <path d="M -58 -416 L -84 -316 L -90 -248 L -66 -246 L -54 -312 L -46 -396 Z"
              fill="{PAL['jacket']}" stroke="{PAL['ink']}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M 58 -416 L 84 -316 L 90 -248 L 66 -246 L 54 -312 L 46 -396 Z"
              fill="{PAL['jacket']}" stroke="{PAL['ink']}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M -88 -246 Q -94 -226 -86 -212 Q -78 -208 -74 -218 L -68 -246 Z"
              fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.2"/>
        <path d="M 88 -246 Q 94 -226 86 -212 Q 78 -208 74 -218 L 68 -246 Z"
              fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.2"/>

        <!-- Back of clay-red rain jacket -->
        <path d="M -58 -418 Q 0 -434 58 -418 L 52 -246 Q 0 -238 -52 -246 Z"
              fill="{PAL['jacket']}" stroke="{PAL['ink']}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M -56 -416 L -22 -426 L -22 -244 L -52 -246 Z" fill="{PAL['jacket_sh']}" opacity="0.45"/>
        <!-- Back yoke seam -->
        <path d="M -54 -374 Q 0 -366 54 -374" fill="none" stroke="{PAL['ink']}" stroke-width="1.8"/>
        <!-- Folded rain hood on upper back -->
        <path d="M -32 -430 Q 0 -440 32 -430 L 38 -384 Q 0 -366 -38 -384 Z"
              fill="{PAL['jacket_sh']}" stroke="{PAL['ink']}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M -26 -422 Q 0 -410 26 -422" fill="none" stroke="{PAL['ink']}" stroke-width="1.6"/>
        """
        head = f'<g transform="translate(0,-486)">{draw_jack_head("back")}</g>'

    return f"""
    <g transform="{tr}">
      <ellipse cx="0" cy="1" rx="56" ry="5" fill="#242627" opacity="0.11"/>
      {body}
      {head}
    </g>
    """


def draw_pose_cycling(cx, foot_y, scale=1.0):
    """Jack riding his dark-green step-through bicycle facing right."""
    tr = f"translate({cx},{foot_y}) scale({scale})"
    return f"""
    <g transform="{tr}">
      <!-- Bicycle underneath -->
      {draw_bicycle(0, 0, scale=1.0, include_satchel=True, kickstand=False, wheel_rot=18)}
      <!-- Jack seated on saddle (-58, -202), leaning slightly forward toward handlebars (38, -224) -->
      <!-- Far leg pushing down -->
      <path d="M -56 -194 L -10 -142 L -16 -68 L 4 -68 L 12 -148 L -34 -202 Z"
            fill="{PAL['pants_sh']}" stroke="{PAL['ink']}" stroke-width="2.5" stroke-linejoin="round"/>
      <!-- Near leg bent on forward pedal -->
      <path d="M -62 -196 L 8 -148 L -8 -44 L 14 -44 L 30 -152 L -40 -206 Z"
            fill="{PAL['pants']}" stroke="{PAL['ink']}" stroke-width="2.7" stroke-linejoin="round"/>
      <!-- Shoe on pedal -->
      <path d="M -12 -46 L 16 -46 L 34 -34 Q 14 -28 -14 -34 Z"
            fill="{PAL['shoe']}" stroke="{PAL['ink']}" stroke-width="2.4"/>
      <!-- Leaning torso in clay-red rain jacket -->
      <path d="M -70 -202 L -36 -336 Q -10 -350 18 -334 L -12 -198 Q -42 -190 -70 -202 Z"
            fill="{PAL['jacket']}" stroke="{PAL['ink']}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M -70 -202 L -36 -336 L -14 -334 L -46 -198 Z" fill="{PAL['jacket_sh']}" opacity="0.55"/>
      <!-- Draped hood -->
      <path d="M -38 -336 Q -62 -324 -52 -302 Q -38 -296 -28 -314 Z"
            fill="{PAL['jacket_sh']}" stroke="{PAL['ink']}" stroke-width="2.2"/>
      <!-- Arm reaching forward to handlebar grip (38, -224) -->
      <path d="M -12 -324 L 14 -274 L 40 -232 L 26 -222 L -4 -268 L -32 -312 Z"
            fill="{PAL['jacket']}" stroke="{PAL['ink']}" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- Hand gripping handlebar -->
      <ellipse cx="38" cy="-225" rx="11" ry="8" fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.2"/>
      <!-- Head looking forward & slightly up (calling out) -->
      <g transform="translate(8,-382) scale(0.84)">
        {draw_jack_head("3q", expr="friendly")}
      </g>
    </g>
    """


def draw_pose_standing_bicycle(cx, foot_y, scale=1.0):
    """Jack standing beside his parked dark-green bicycle (kickstand down), hand on handlebar."""
    tr = f"translate({cx},{foot_y}) scale({scale})"
    return f"""
    <g transform="{tr}">
      <!-- Parked bicycle behind/beside Jack -->
      {draw_bicycle(0, 0, scale=1.0, include_satchel=True, kickstand=True, wheel_rot=0)}
      <!-- Jack standing slightly in front-right of the bike frame, hand on handlebar -->
      <g transform="translate(8, 4) scale(0.76)">
        <!-- Legs -->
        <path d="M -32 -250 L -28 -20 L -4 -20 L 2 -170 L 12 -170 L 22 -20 L 46 -20 L 40 -250 Z"
              fill="{PAL['pants']}" stroke="{PAL['ink']}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M -32 -250 L -12 -250 L -14 -20 L -28 -20 Z" fill="{PAL['pants_sh']}" opacity="0.6"/>
        <path d="M -30 -20 L -2 -20 L 10 -5 Q -12 2 -32 -4 Z" fill="{PAL['shoe']}" stroke="{PAL['ink']}" stroke-width="2.5"/>
        <path d="M 20 -20 L 48 -20 L 62 -5 Q 38 2 18 -5 Z" fill="{PAL['shoe']}" stroke="{PAL['ink']}" stroke-width="2.5"/>
        <!-- Torso -->
        <path d="M -46 -414 Q -14 -430 18 -426 Q 38 -422 46 -406 L 44 -244 Q 4 -236 -44 -246 Z"
              fill="{PAL['jacket']}" stroke="{PAL['ink']}" stroke-width="2.9" stroke-linejoin="round"/>
        <path d="M -46 -412 L -12 -422 L -14 -244 L -44 -246 Z" fill="{PAL['jacket_sh']}" opacity="0.55"/>
        <line x1="16" y1="-410" x2="20" y2="-244" stroke="{PAL['ink']}" stroke-width="2.2"/>
        <!-- Near arm resting cleanly on handlebar grip -->
        <path d="M 24 -398 L 46 -336 L 52 -298 L 32 -294 L 22 -330 L 6 -384 Z"
              fill="{PAL['jacket']}" stroke="{PAL['ink']}" stroke-width="2.7" stroke-linejoin="round"/>
        <ellipse cx="44" cy="-298" rx="13" ry="10" fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.3"/>
        <!-- Back arm relaxed -->
        <path d="M -40 -404 L -56 -312 L -46 -244 L -24 -244 L -26 -312 L -20 -392 Z"
              fill="{PAL['jacket']}" stroke="{PAL['ink']}" stroke-width="2.7" stroke-linejoin="round"/>
        <path d="M -44 -244 L -26 -244 Q -24 -224 -34 -212 Q -42 -214 -44 -230 Z"
              fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.3"/>
        <!-- Head -->
        <g transform="translate(6,-484)">{draw_jack_head("3q", expr="friendly")}</g>
      </g>
    </g>
    """


def draw_pose_handoff(cx, foot_y, scale=1.0):
    """Jack in 3/4 view extending a folded newspaper in his right hand."""
    tr = f"translate({cx},{foot_y}) scale({scale})"
    return f"""
    <g transform="{tr}">
      <ellipse cx="10" cy="2" rx="68" ry="6" fill="#242627" opacity="0.11"/>
      <!-- Stepped-forward stance -->
      <path d="M -44 -250 L -54 -20 L -26 -20 L -8 -168 L 4 -168 L 28 -20 L 56 -20 L 38 -250 Z"
            fill="{PAL['pants']}" stroke="{PAL['ink']}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M -44 -250 L -20 -250 L -34 -20 L -54 -20 Z" fill="{PAL['pants_sh']}" opacity="0.6"/>
      <path d="M -56 -20 L -24 -20 L -10 -4 Q -32 2 -58 -4 Z" fill="{PAL['shoe']}" stroke="{PAL['ink']}" stroke-width="2.5"/>
      <path d="M 26 -20 L 58 -20 L 74 -4 Q 50 2 24 -4 Z" fill="{PAL['shoe']}" stroke="{PAL['ink']}" stroke-width="2.5"/>

      <!-- Left arm slightly back for balance -->
      <path d="M -38 -404 L -68 -314 L -58 -250 L -36 -250 L -40 -312 L -20 -392 Z"
            fill="{PAL['jacket_sh']}" stroke="{PAL['ink']}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M -56 -250 L -38 -250 Q -36 -230 -44 -218 Q -54 -218 -56 -234 Z"
            fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.2"/>

      <!-- Torso leaning slightly forward -->
      <path d="M -42 -412 Q -10 -430 24 -424 Q 44 -418 52 -400 L 42 -244 Q 2 -236 -44 -248 Z"
            fill="{PAL['jacket']}" stroke="{PAL['ink']}" stroke-width="2.9" stroke-linejoin="round"/>
      <path d="M -42 -410 L -10 -422 L -14 -246 L -44 -248 Z" fill="{PAL['jacket_sh']}" opacity="0.55"/>
      <path d="M -38 -412 Q -54 -420 -36 -436 L -12 -436 Q -22 -420 -26 -406 Z"
            fill="{PAL['jacket_sh']}" stroke="{PAL['ink']}" stroke-width="2.3"/>
      <line x1="22" y1="-408" x2="18" y2="-244" stroke="{PAL['ink']}" stroke-width="2.2"/>

      <!-- Extended right arm handing newspaper -->
      <path d="M 22 -398 L 86 -364 L 154 -366 L 156 -340 L 82 -334 L 10 -372 Z"
            fill="{PAL['jacket']}" stroke="{PAL['ink']}" stroke-width="2.7" stroke-linejoin="round"/>
      <path d="M 82 -334 L 156 -340 L 154 -348 L 84 -344 Z" fill="{PAL['jacket_sh']}" opacity="0.6"/>

      <!-- Folded newspaper held firmly in one hand -->
      <g transform="translate(178,-356) rotate(-10)">
        <path d="M -22 -24 L 68 -28 L 76 18 L -16 22 Z"
              fill="{PAL['news']}" stroke="{PAL['ink']}" stroke-width="2.4" stroke-linejoin="round"/>
        <!-- Folded page layers -->
        <path d="M -18 14 L 74 10" stroke="{PAL['news_sh']}" stroke-width="3.5"/>
        <path d="M -16 22 L 76 18" stroke="{PAL['ink']}" stroke-width="2"/>
        <!-- Printed masthead & columns -->
        <rect x="-8" y="-17" width="66" height="7" rx="1" fill="{PAL['news_ink']}" opacity="0.8"/>
        <line x1="-8" y1="-4" x2="22" y2="-5" stroke="{PAL['news_ink']}" stroke-width="2"/>
        <line x1="-8" y1="2" x2="22" y2="1" stroke="{PAL['news_ink']}" stroke-width="1.6"/>
        <line x1="-8" y1="8" x2="18" y2="7" stroke="{PAL['news_ink']}" stroke-width="1.6"/>
        <rect x="30" y="-6" width="28" height="14" rx="1" fill="{PAL['news_sh']}" stroke="{PAL['news_ink']}" stroke-width="1.2"/>
      </g>

      <!-- Hand gripping the left edge of the newspaper (thumb on top, fingers underneath) -->
      <path d="M 150 -366 Q 166 -372 178 -364 Q 182 -356 172 -354 L 154 -354 Z"
            fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.2"/>
      <path d="M 152 -354 L 178 -354 Q 186 -348 180 -340 Q 170 -334 152 -338 Z"
            fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="2.2"/>
      <!-- Finger creases -->
      <line x1="168" y1="-348" x2="178" y2="-348" stroke="{PAL['ink']}" stroke-width="1.5"/>
      <line x1="166" y1="-343" x2="176" y2="-343" stroke="{PAL['ink']}" stroke-width="1.5"/>

      <!-- Head smiling warmly toward recipient -->
      <g transform="translate(16,-482)">{draw_jack_head("3q", expr="friendly")}</g>
    </g>
    """


def draw_satchel_closeup(cx, cy, scale=1.0):
    """Isolated recurring prop study of the canvas newspaper satchel with strap & folded papers."""
    tr = f"translate({cx},{cy}) scale({scale})"
    return f"""
    <g transform="{tr}">
      <!-- Shadow -->
      <ellipse cx="0" cy="64" rx="88" ry="8" fill="#242627" opacity="0.12"/>
      <!-- Satchel body -->
      <path d="M -82 -42 L 82 -42 Q 92 -42 92 -30 L 88 46 Q 88 58 76 58 L -76 58 Q -88 58 -88 46 L -92 -30 Q -92 -42 -82 -42 Z"
            fill="{PAL['satchel']}" stroke="{PAL['ink']}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M -89 24 L 89 24 L 88 46 Q 88 57 76 57 L -76 57 Q -87 57 -88 46 Z"
            fill="{PAL['satchel_sh']}"/>
      <!-- Folded newspapers tucked under flap -->
      <path d="M -72 -42 L 72 -42 L 66 -70 L -64 -70 Z"
            fill="{PAL['news']}" stroke="{PAL['ink']}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M -56 -56 L 56 -56 M -52 -63 L 48 -63" stroke="{PAL['news_ink']}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M -42 -42 L 62 -42 L 58 -54 L -38 -54 Z" fill="{PAL['news_sh']}" opacity="0.5"/>
      <!-- Top flap -->
      <path d="M -90 -36 Q 0 -52 90 -36 L 86 8 Q 0 22 -86 8 Z"
            fill="{PAL['satchel']}" stroke="{PAL['ink']}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M -87 -2 Q 0 10 87 -2 L 86 8 Q 0 22 -86 8 Z" fill="{PAL['satchel_sh']}"/>
      <!-- Carrier straps & brass buckles -->
      <rect x="-56" y="-42" width="16" height="104" rx="3" fill="{PAL['strap']}" stroke="{PAL['ink']}" stroke-width="2.2"/>
      <rect x="40" y="-42" width="16" height="104" rx="3" fill="{PAL['strap']}" stroke="{PAL['ink']}" stroke-width="2.2"/>
      <rect x="-59" y="8" width="22" height="15" rx="2.5" fill="{PAL['buckle']}" stroke="{PAL['ink']}" stroke-width="2"/>
      <rect x="37" y="8" width="22" height="15" rx="2.5" fill="{PAL['buckle']}" stroke="{PAL['ink']}" stroke-width="2"/>
    </g>
    """


def build_sheet_svg():
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2400 1800" width="2400" height="1800">
  <defs>
    <filter id="paperGrain" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" seed="14" result="noise"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0.25  0 0 0 0 0.20  0 0 0 0 0.14  0 0 0 0.045 0" in="noise" result="tinted"/>
      <feComposite in="tinted" in2="SourceGraphic" operator="over"/>
    </filter>
  </defs>

  <!-- Layer 1: Warm eggshell paper background -->
  <g id="Paper_Background" data-layer="01_paper_background">
    <rect width="2400" height="1800" fill="{PAL['paper']}"/>
    <rect width="2400" height="1800" fill="{PAL['paper']}" filter="url(#paperGrain)"/>
  </g>

  <!-- Layer 2: Guides, baselines, header & typography -->
  <g id="Guides_And_Labels" data-layer="02_guides_and_labels">
    <text x="84" y="106" font-family="Nunito, sans-serif" font-size="60" font-weight="900" fill="{PAL['ink']}" letter-spacing="1.5">BIG BROTHER</text>
    <text x="86" y="156" font-family="Nunito, sans-serif" font-size="36" font-weight="700" fill="#4B4843" letter-spacing="1.2">JACK · NEWSPAPER DELIVERY RIDER</text>
    <text x="2316" y="106" text-anchor="end" font-family="Nunito, sans-serif" font-size="24" font-weight="700" fill="#746B5F" letter-spacing="0.8">MODEL SHEET · LOCAL EDITABLE LAYERED SOURCE</text>

    <!-- Subtle height proportion lines for turnaround row -->
    <line x1="160" y1="218" x2="2240" y2="218" stroke="{PAL['guide']}" stroke-width="1.2" stroke-dasharray="6 8" opacity="0.5"/>
    <line x1="160" y1="900" x2="2240" y2="900" stroke="{PAL['guide']}" stroke-width="2" opacity="0.85"/>

    <!-- Turnaround labels -->
    <text x="480" y="952" text-anchor="middle" font-family="Nunito, sans-serif" font-size="30" font-weight="800" fill="{PAL['ink']}" letter-spacing="1.5">FRONT</text>
    <text x="960" y="952" text-anchor="middle" font-family="Nunito, sans-serif" font-size="30" font-weight="800" fill="{PAL['ink']}" letter-spacing="1.5">3/4</text>
    <text x="1440" y="952" text-anchor="middle" font-family="Nunito, sans-serif" font-size="30" font-weight="800" fill="{PAL['ink']}" letter-spacing="1.5">PROFILE</text>
    <text x="1920" y="952" text-anchor="middle" font-family="Nunito, sans-serif" font-size="30" font-weight="800" fill="{PAL['ink']}" letter-spacing="1.5">BACK</text>

    <!-- Divider between turnaround and action poses -->
    <line x1="84" y1="1010" x2="2316" y2="1010" stroke="{PAL['guide']}" stroke-width="1.5" opacity="0.6"/>
    <line x1="120" y1="1668" x2="2280" y2="1668" stroke="{PAL['guide']}" stroke-width="2" opacity="0.8"/>

    <!-- Bottom row pose & prop labels -->
    <text x="380" y="1724" text-anchor="middle" font-family="Nunito, sans-serif" font-size="28" font-weight="800" fill="{PAL['ink']}" letter-spacing="1.2">CYCLING</text>
    <text x="970" y="1724" text-anchor="middle" font-family="Nunito, sans-serif" font-size="28" font-weight="800" fill="{PAL['ink']}" letter-spacing="1.2">STANDING BESIDE BICYCLE</text>
    <text x="1505" y="1724" text-anchor="middle" font-family="Nunito, sans-serif" font-size="28" font-weight="800" fill="{PAL['ink']}" letter-spacing="1.2">NEWSPAPER HANDOFF</text>
    <text x="2045" y="1724" text-anchor="middle" font-family="Nunito, sans-serif" font-size="28" font-weight="800" fill="{PAL['ink']}" letter-spacing="1.2">RECURRING PROPS</text>

    <!-- Palette swatches (compact, clean) -->
    <g transform="translate(1780, 130)">
      <rect x="0" y="0" width="32" height="22" rx="4" fill="{PAL['helmet']}" stroke="{PAL['ink']}" stroke-width="1.5"/>
      <rect x="42" y="0" width="32" height="22" rx="4" fill="{PAL['jacket']}" stroke="{PAL['ink']}" stroke-width="1.5"/>
      <rect x="84" y="0" width="32" height="22" rx="4" fill="{PAL['skin']}" stroke="{PAL['ink']}" stroke-width="1.5"/>
      <rect x="126" y="0" width="32" height="22" rx="4" fill="{PAL['pants']}" stroke="{PAL['ink']}" stroke-width="1.5"/>
      <rect x="168" y="0" width="32" height="22" rx="4" fill="{PAL['bike']}" stroke="{PAL['ink']}" stroke-width="1.5"/>
      <rect x="210" y="0" width="32" height="22" rx="4" fill="{PAL['satchel']}" stroke="{PAL['ink']}" stroke-width="1.5"/>
      <text x="256" y="17" font-family="Nunito, sans-serif" font-size="18" font-weight="700" fill="#686055">JACK PALETTE</text>
    </g>
  </g>

  <!-- Layer 3: Full-body turnaround views (Front, 3/4, Profile, Back) -->
  <g id="Turnarounds" data-layer="03_turnarounds">
    {draw_jack_standing_turnaround(480, 900, "front", 1.24)}
    {draw_jack_standing_turnaround(960, 900, "3q", 1.24)}
    {draw_jack_standing_turnaround(1440, 900, "profile", 1.24)}
    {draw_jack_standing_turnaround(1920, 900, "back", 1.24)}
  </g>

  <!-- Layer 4: Action poses (Cycling, Standing beside bicycle, One-handed newspaper handoff) -->
  <g id="Action_Poses" data-layer="04_action_poses">
    {draw_pose_cycling(380, 1666, 1.32)}
    {draw_pose_standing_bicycle(970, 1666, 1.32)}
    {draw_pose_handoff(1470, 1666, 1.12)}
  </g>

  <!-- Layer 5: Recurring Props (Isolated Bicycle & Canvas Satchel) -->
  <g id="Recurring_Props" data-layer="05_recurring_props">
    {draw_bicycle(2045, 1656, scale=1.08, include_satchel=True, kickstand=True, wheel_rot=0)}
    {draw_satchel_closeup(2045, 1215, scale=1.18)}
    <text x="2045" y="1312" text-anchor="middle" font-family="Nunito, sans-serif" font-size="20" font-weight="700" fill="#686055">CANVAS SATCHEL + STRAPS</text>
  </g>
</svg>
"""
    path = os.path.join(OUT_DIR, "jack_model_sheet.svg")
    with open(path, "w", encoding="utf-8") as f:
        f.write(svg)
    print("Wrote", path)


def build_isolated_assets():
    # 1. Isolated Bicycle (with satchel on rear carrier)
    bike_svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420" width="640" height="420">
      <g data-layer="bicycle">{draw_bicycle(320, 390, scale=1.45, include_satchel=True, kickstand=True)}</g>
    </svg>"""
    with open(os.path.join(OUT_DIR, "jack_bicycle.svg"), "w", encoding="utf-8") as f:
        f.write(bike_svg)

    # 2. Isolated Satchel
    satchel_svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 320" width="420" height="320">
      <g data-layer="satchel">{draw_satchel_closeup(210, 175, scale=1.7)}</g>
    </svg>"""
    with open(os.path.join(OUT_DIR, "jack_satchel.svg"), "w", encoding="utf-8") as f:
        f.write(satchel_svg)

    # 3. Isolated Cycling pose
    cyc_svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 760" width="720" height="760">
      <g data-layer="jack_cycling">{draw_pose_cycling(360, 725, scale=1.55)}</g>
    </svg>"""
    with open(os.path.join(OUT_DIR, "jack_cycling.svg"), "w", encoding="utf-8") as f:
        f.write(cyc_svg)

    # 4. Isolated Newspaper Handoff pose
    hand_svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 760" width="560" height="760">
      <g data-layer="jack_handoff">{draw_pose_handoff(200, 730, scale=1.22)}</g>
    </svg>"""
    with open(os.path.join(OUT_DIR, "jack_handoff.svg"), "w", encoding="utf-8") as f:
        f.write(hand_svg)
    print("Wrote isolated Jack SVGs in", OUT_DIR)


if __name__ == "__main__":
    build_sheet_svg()
    build_isolated_assets()
