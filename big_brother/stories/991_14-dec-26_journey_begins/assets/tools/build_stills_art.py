#!/usr/bin/env python3
"""
Revision Pass — On-model Big Brother (matching RAFI_CHARACTER_SHEET.png & The Second Cup),
unified bedroom linen curtain fabric + window geometry across Shot 1 & Shot 5,
and restaged ground-floor window newspaper handoff (Shot 8) with indoor floor, wet pavement,
grounded contact shadows, and separated layers for real 12 fps animation in three.js.
Zero paid generation credits; 100% local production.
"""
import math
import os
import sys

STORY = "/Volumes/Salim_EX/salim/2D_animation_test/big_brother/stories/991_14-dec-26_journey_begins"
sys.path.insert(0, os.path.join(STORY, "assets", "tools"))
from build_jack_sheet import draw_bicycle, draw_jack_head, PAL as JPAL

# Canonical Big Brother palette (from big_brother/STYLE_SHEET.md + RAFI_CHARACTER_SHEET.png)
P = {
    "ink": "#242627",
    "skin": "#B77750",
    "skin_sh": "#8E5737",
    "skin_hi": "#CC8E68",
    "hair": "#2A2522",
    "hair_hi": "#3D3631",
    "beard": "#312B27",
    "glasses": "#A45D31",
    "glasses_hi": "#C97D4D",
    "sand_tee": "#E6D1A9",
    "sand_sh": "#C4AE84",
    "sand_rib": "#D4BC90",
    "trousers": "#333A39",
    "trousers_sh": "#232827",
    "plaster": "#CCC0A6",
    "plaster_cool": "#9BA5AC",
    "plaster_warm": "#D7C3A1",
    "wood_dark": "#4B3526",
    "wood_mid": "#6A4C38",
    "wood_hi": "#89664C",
    # UNIFIED CURTAIN FABRIC (same cream-oatmeal linen across Shot 1 & Shot 5!)
    "linen": "#D6CBB7",
    "linen_sh": "#B3A58E",
    "linen_deep": "#948772",
    "linen_hi": "#EAE1D0",
    "bed_sheet": "#DDE1E3",
    "bed_sheet_sh": "#ADB7C0",
    "blanket": "#365157",
    "blanket_sh": "#25393E",
    "grille": "#2B3136",
    "news": "#EFEAE0",
    "news_sh": "#CFC7B8",
    "news_ink": "#565B60",
}


def defs_common():
    return """
  <defs>
    <filter id="softBlur" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur stdDeviation="2.2"/>
    </filter>
    <linearGradient id="coolDawnWall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#8A97A2"/>
      <stop offset="55%" stop-color="#9BA5AC"/>
      <stop offset="100%" stop-color="#707C86"/>
    </linearGradient>
    <linearGradient id="mistSky" x1="0.3" y1="0" x2="0.7" y2="1">
      <stop offset="0%" stop-color="#9EB4C4"/>
      <stop offset="48%" stop-color="#D4C9B6"/>
      <stop offset="86%" stop-color="#ECC795"/>
      <stop offset="100%" stop-color="#B5BFC6"/>
    </linearGradient>
    <linearGradient id="bedroomWallUnified" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ABA69B"/>
      <stop offset="52%" stop-color="#C9BCA4"/>
      <stop offset="100%" stop-color="#D7C39F"/>
    </linearGradient>
    <linearGradient id="streetSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#89A0B0"/>
      <stop offset="56%" stop-color="#B7C2C7"/>
      <stop offset="100%" stop-color="#D5C8B2"/>
    </linearGradient>
    <linearGradient id="wetRoad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#58646C"/>
      <stop offset="52%" stop-color="#455058"/>
      <stop offset="100%" stop-color="#323B42"/>
    </linearGradient>
    <radialGradient id="sunMistGlow" cx="50%" cy="40%" r="55%">
      <stop offset="0%" stop-color="#FFF0CE" stop-opacity="0.72"/>
      <stop offset="45%" stop-color="#F0C68B" stop-opacity="0.30"/>
      <stop offset="100%" stop-color="#E5AF75" stop-opacity="0"/>
    </radialGradient>
  </defs>
"""


def draw_big_brother_head_3q(with_glasses=True, mood="warm"):
    """
    Canonical Big Brother 3/4 head facing RIGHT, closely modeled on
    big_brother/characters/RAFI_CHARACTER_SHEET.png and rafi-relief.png:
      - Sculpted wavy dark hair with organic outer tufts & unmistakable loose swept forelock
      - Clean angular jawline, short trimmed dark beard + moustache + soul-patch
      - Prominent straight dark brows, expressive almond dark eyes
      - Optional clear-lensed softly squared amber-brown glasses (#A45D31) with ZERO lens glare
    Centered near (0, 0), height ~165 units.
    """
    if mood == "sleepy":
        eyes_svg = f"""
          <!-- Sleepy half-lidded morning eyes looking down-right toward glasses -->
          <path d="M -14 2 Q -1 -4 11 2 Q -1 9 -14 2 Z" fill="#F8F3EC" stroke="{P['ink']}" stroke-width="2.1"/>
          <circle cx="0.5" cy="3.5" r="3.8" fill="{P['ink']}"/>
          <circle cx="1.8" cy="2.2" r="1.1" fill="#FFFFFF"/>
          <path d="M -16 -1 Q -1 -7 13 0" fill="none" stroke="{P['ink']}" stroke-width="3.2" stroke-linecap="round"/>

          <path d="M 27 1 Q 36 -4 45 1 Q 36 8 27 1 Z" fill="#F8F3EC" stroke="{P['ink']}" stroke-width="2.1"/>
          <circle cx="37.5" cy="2.5" r="3.4" fill="{P['ink']}"/>
          <circle cx="38.6" cy="1.4" r="1.0" fill="#FFFFFF"/>
          <path d="M 25 -2 Q 36 -7 47 -1" fill="none" stroke="{P['ink']}" stroke-width="3.0" stroke-linecap="round"/>
        """
        mouth_svg = f'<path d="M 10 47 Q 22 49 32 45" fill="none" stroke="{P["ink"]}" stroke-width="2.4" stroke-linecap="round"/>'
    else:
        eyes_svg = f"""
          <!-- Expressive almond dark eyes (matching rafi-relief.png, clear sclera & crisp catchlight) -->
          <path d="M -15 2 Q -2 -7 12 2 Q -1 11 -15 2 Z" fill="#FAF6F0" stroke="{P['ink']}" stroke-width="2.2" stroke-linejoin="round"/>
          <circle cx="2" cy="2" r="4.8" fill="#2A201B"/>
          <circle cx="2.5" cy="2" r="2.2" fill="#120E0C"/>
          <circle cx="4.2" cy="0.2" r="1.5" fill="#FFFFFF"/>
          <path d="M -14 -4 Q -2 -10 11 -4" fill="none" stroke="{P['skin_sh']}" stroke-width="1.6" stroke-linecap="round"/>

          <path d="M 26 1 Q 36 -7 46 1 Q 36 9 26 1 Z" fill="#FAF6F0" stroke="{P['ink']}" stroke-width="2.2" stroke-linejoin="round"/>
          <circle cx="38.5" cy="1" r="4.3" fill="#2A201B"/>
          <circle cx="39" cy="1" r="2.0" fill="#120E0C"/>
          <circle cx="40.4" cy="-0.6" r="1.3" fill="#FFFFFF"/>
          <path d="M 27 -5 Q 36 -10 45 -5" fill="none" stroke="{P['skin_sh']}" stroke-width="1.5" stroke-linecap="round"/>
        """
        mouth_svg = f'<path d="M 8 46 Q 23 53 38 43" fill="none" stroke="{P["ink"]}" stroke-width="2.5" stroke-linecap="round"/>'

    glasses_svg = ""
    if with_glasses:
        glasses_svg = f"""
        <!-- Canonical softly squared amber-brown glasses (#A45D31) with 100% CLEAR lenses -->
        <g id="amber_glasses">
          <!-- Temple arm resting neatly over left ear -->
          <path d="M -52 -2 L -20 -4" fill="none" stroke="{P['ink']}" stroke-width="6.4" stroke-linecap="round"/>
          <path d="M -52 -2 L -20 -4" fill="none" stroke="{P['glasses']}" stroke-width="4.2" stroke-linecap="round"/>
          <!-- Left lens rim (outer ink + warm amber frame) -->
          <rect x="-20" y="-12" width="38" height="30" rx="8" fill="none" stroke="{P['ink']}" stroke-width="6.6"/>
          <rect x="-20" y="-12" width="38" height="30" rx="8" fill="none" stroke="{P['glasses']}" stroke-width="4.2"/>
          <!-- Right lens rim -->
          <rect x="24" y="-13" width="30" height="29" rx="8" fill="none" stroke="{P['ink']}" stroke-width="6.4"/>
          <rect x="24" y="-13" width="30" height="29" rx="8" fill="none" stroke="{P['glasses']}" stroke-width="4.0"/>
          <!-- Keyhole bridge -->
          <path d="M 18 -3 Q 21 -8 24 -3" fill="none" stroke="{P['ink']}" stroke-width="6" stroke-linecap="round"/>
          <path d="M 18 -3 Q 21 -8 24 -3" fill="none" stroke="{P['glasses']}" stroke-width="3.6" stroke-linecap="round"/>
        </g>
        """

    return f"""
    <g id="big_brother_head_3q">
      <!-- Back wavy hair silhouette with organic crown & nape tufts -->
      <path d="M -58 20 Q -76 6 -72 -14 Q -80 -28 -64 -42 Q -68 -64 -42 -74 Q -26 -94 8 -94 Q 38 -92 52 -72 Q 66 -68 62 -46 Q 66 -32 54 -18 L -42 36 Z"
            fill="{P['hair']}" stroke="{P['ink']}" stroke-width="3" stroke-linejoin="round"/>

      <!-- Left ear with inner cartilage detail -->
      <path d="M -48 2 Q -64 0 -62 20 Q -59 38 -42 36 Z" fill="{P['skin']}" stroke="{P['ink']}" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M -54 11 Q -56 20 -48 25" fill="none" stroke="{P['skin_sh']}" stroke-width="2.2" stroke-linecap="round"/>

      <!-- Sculpted face & angular jaw (matching rafi-relief.png proportions) -->
      <path d="M -42 -36 Q -18 -56 22 -52 Q 44 -46 48 -18 L 51 6 L 56 22 Q 52 34 46 48 Q 36 68 12 72 Q -14 72 -32 52 Q -46 34 -44 6 Z"
            fill="{P['skin']}" stroke="{P['ink']}" stroke-width="3" stroke-linejoin="round"/>
      <!-- Warm cel shadow along left cheek & under jaw -->
      <path d="M -44 -20 L -24 -20 L -22 22 Q -16 52 8 68 Q -22 68 -36 44 L -44 16 Z"
            fill="{P['skin_sh']}" opacity="0.46"/>

      <!-- Short neatly trimmed dark beard following angular jawline + moustache + soul-patch -->
      <path d="M -40 16 L -32 16 L -24 38 Q -8 56 14 56 Q 34 56 44 40 L 49 26 Q 51 44 42 56 Q 28 72 8 72 Q -18 70 -34 50 Q -44 36 -40 16 Z"
            fill="{P['beard']}" stroke="{P['ink']}" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- Trimmed moustache curving cleanly around mouth corners -->
      <path d="M 4 42 Q 16 34 32 34 Q 44 34 47 41 Q 44 44 38 41 Q 26 42 12 43 L 6 47 Z"
            fill="{P['beard']}" stroke="{P['ink']}" stroke-width="1.8" stroke-linejoin="round"/>
      <!-- Small soul-patch under lower lip -->
      <path d="M 20 53 Q 27 57 33 52 Q 27 59 20 53 Z" fill="{P['beard']}"/>
      {mouth_svg}

      <!-- Prominent straight dark eyebrows -->
      <path d="M -18 -13 Q -2 -18 14 -15 L 13 -10 Q -2 -13 -17 -8 Z" fill="{P['ink']}" stroke="{P['ink']}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M 26 -15 Q 37 -19 48 -14 L 47 -9 Q 37 -14 26 -11 Z" fill="{P['ink']}" stroke="{P['ink']}" stroke-width="1.2" stroke-linejoin="round"/>

      {eyes_svg}

      <!-- Sculpted nose bridge & tip -->
      <path d="M 20 -4 L 32 20 Q 28 28 18 24" fill="none" stroke="{P['ink']}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 21 20 Q 25 25 30 22" fill="none" stroke="{P['skin_sh']}" stroke-width="2" stroke-linecap="round"/>

      <!-- Front wavy hair crown + UNMISTAKABLE LOOSE SWEPT FORELOCK -->
      <path d="M -46 6 Q -50 -24 -40 -42 Q -22 -48 -6 -48 Q 10 -66 36 -56 Q 54 -48 52 -24 Q 58 -40 58 -56 Q 54 -76 28 -86 Q -2 -96 -34 -80 Q -62 -64 -64 -24 Q -62 -4 -46 6 Z"
            fill="{P['hair']}" stroke="{P['ink']}" stroke-width="2.8" stroke-linejoin="round"/>
      <!-- Signature loose S-curved forelock sweeping down over forehead -->
      <path d="M -8 -58 Q -20 -36 -8 -22 Q -2 -14 -10 -8 Q 6 -14 8 -28 Q 8 -42 18 -56 Q 4 -64 -8 -58 Z"
            fill="{P['hair']}" stroke="{P['ink']}" stroke-width="2.5" stroke-linejoin="round"/>
      <!-- Subtle hair wave highlight strokes -->
      <path d="M -34 -68 Q -8 -84 22 -74 M -48 -42 Q -34 -56 -16 -52" fill="none" stroke="{P['hair_hi']}" stroke-width="2.8" stroke-linecap="round"/>

      {glasses_svg}
    </g>
    """


def draw_big_brother_head_rear3q():
    """
    Canonical Big Brother rear 3/4 head (looking slightly right out the window),
    with sculpted wavy dark hair tufts, clean tapered nape, right cheek/beard silhouette,
    and amber-brown glasses temple + rim edge peeking cleanly.
    """
    return f"""
    <g id="big_brother_head_rear3q">
      <!-- Right cheek & jaw profile peeking past hair -->
      <path d="M 24 -34 Q 62 -26 65 14 Q 62 50 36 62 L 6 56 L 8 -32 Z"
            fill="{P['skin']}" stroke="{P['ink']}" stroke-width="3"/>
      <!-- Short dark beard along turned right jaw -->
      <path d="M 28 32 Q 50 42 61 24 Q 59 50 34 61 L 16 54 Z" fill="{P['beard']}" stroke="{P['ink']}" stroke-width="1.8"/>
      <!-- Amber-brown glasses temple arm & clear rim profile -->
      <path d="M 18 -4 L 62 -7 Q 70 -7 70 10 Q 68 20 56 18" fill="none" stroke="{P['ink']}" stroke-width="7.2" stroke-linecap="round"/>
      <path d="M 18 -4 L 62 -7 Q 70 -7 70 10 Q 68 20 56 18" fill="none" stroke="{P['glasses']}" stroke-width="4.6" stroke-linecap="round"/>
      <!-- Left ear -->
      <path d="M -52 2 Q -68 2 -65 24 Q -62 42 -42 38 Z" fill="{P['skin']}" stroke="{P['ink']}" stroke-width="2.8"/>
      <path d="M -58 14 Q -58 24 -50 28" fill="none" stroke="{P['skin_sh']}" stroke-width="2.2" stroke-linecap="round"/>

      <!-- Sculpted wavy dark hair with organic crown tufts & tapered nape (matching RAFI_CHARACTER_SHEET BACK) -->
      <path d="M -58 -6 Q -74 -26 -64 -48 Q -66 -74 -36 -86 Q -10 -104 28 -92 Q 58 -84 66 -54 Q 72 -38 62 -24 Q 46 -18 36 0 Q 32 28 18 48 Q -6 66 -36 56 Q -56 42 -58 -6 Z"
            fill="{P['hair']}" stroke="{P['ink']}" stroke-width="3.2" stroke-linejoin="round"/>
      <!-- Organic wavy hair texture lines & clean tapered nape -->
      <path d="M -44 -54 Q -14 -78 28 -68 M -48 -24 Q -16 -38 22 -24 M -36 22 Q -10 36 12 20 M -24 42 Q -4 50 14 38"
            fill="none" stroke="{P['hair_hi']}" stroke-width="2.8" stroke-linecap="round"/>
      <!-- Subtle warm morning rim highlight crowning the wavy hair -->
      <path d="M -38 -74 Q 4 -96 48 -68 Q 56 -56 52 -48 Q 22 -80 -28 -64 Z" fill="#D9B689" opacity="0.34"/>
    </g>
    """


def build_still1_bedroom_6am():
    """
    STILL 1 (Shot 1 · 00:00–00:03 · 26° bedside insert):
    Clock (6:00 a.m.) and folded amber-brown glasses in sharp foreground,
    on-model Big Brother waking softly on bed in short-sleeved sand sleep tee (WITHOUT glasses),
    and UNIFIED cream-oatmeal linen curtains drawn over the matching window (cooled by dawn light).
    """
    out_dir = os.path.join(STORY, "assets", "scenes", "bedroom")
    os.makedirs(out_dir, exist_ok=True)

    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
{defs_common()}

  <!-- LAYER 1: Bedroom back wall & UNIFIED linen curtains drawn closed (cool 6:00 a.m. dawn light) -->
  <g id="01_bg_bedroom" data-layer="01_bg_bedroom">
    <rect width="1080" height="1920" fill="url(#coolDawnWall)"/>
    <rect x="0" y="0" width="128" height="1920" fill="#5A6670" opacity="0.30"/>
    <line x1="128" y1="0" x2="128" y2="1920" stroke="{P['ink']}" stroke-width="2" opacity="0.25"/>

    <!-- Framed print on left wall -->
    <g transform="translate(155, 205)">
      <rect x="0" y="0" width="165" height="210" rx="3" fill="{P['wood_dark']}" stroke="{P['ink']}" stroke-width="3"/>
      <rect x="14" y="14" width="137" height="182" fill="#D5D1C7" stroke="{P['ink']}" stroke-width="1.5"/>
      <rect x="28" y="28" width="109" height="154" fill="#9CB0B8"/>
      <path d="M 28 130 Q 70 112 137 124 L 137 182 L 28 182 Z" fill="#546A67"/>
      <circle cx="96" cy="70" r="16" fill="#E3CEAA" opacity="0.82"/>
    </g>

    <!-- UNIFIED cream-oatmeal linen curtains drawn closed over matching window & wooden rod -->
    <g id="drawn_curtains_unified">
      <!-- Cool dawn sky glowing behind narrow center seam -->
      <rect x="445" y="135" width="540" height="945" fill="#C4DAE8"/>
      <!-- Matching dark-wood curtain rod & finials -->
      <rect x="392" y="114" width="640" height="15" rx="6" fill="{P['wood_dark']}" stroke="{P['ink']}" stroke-width="2.8"/>
      <circle cx="392" cy="121" r="14" fill="{P['wood_mid']}" stroke="{P['ink']}" stroke-width="2.5"/>
      <circle cx="1032" cy="121" r="14" fill="{P['wood_mid']}" stroke="{P['ink']}" stroke-width="2.5"/>

      <!-- Left linen panel (same fabric as Shot 5, cooled slightly by 6:00 a.m. shade) -->
      <path d="M 416 128 L 708 128 L 704 1096 L 406 1096 Z" fill="{P['linen']}" stroke="{P['ink']}" stroke-width="3"/>
      <path d="M 458 128 Q 470 590 448 1096 L 496 1096 Q 512 590 498 128 Z" fill="{P['linen_sh']}" opacity="0.62"/>
      <path d="M 552 128 Q 564 590 546 1096 L 590 1096 Q 604 590 592 128 Z" fill="{P['linen_sh']}" opacity="0.58"/>
      <path d="M 640 128 Q 652 590 642 1096 L 676 1096 Q 686 590 676 128 Z" fill="{P['linen_sh']}" opacity="0.48"/>
      <!-- Cool dawn light rim along inner hem -->
      <path d="M 692 128 L 708 128 L 704 1096 L 688 1096 Z" fill="#DDEAF2" opacity="0.65"/>

      <!-- Right linen panel -->
      <path d="M 718 128 L 1016 128 L 1026 1096 L 714 1096 Z" fill="{P['linen']}" stroke="{P['ink']}" stroke-width="3"/>
      <path d="M 762 128 Q 752 590 765 1096 L 804 1096 Q 795 590 806 128 Z" fill="{P['linen_sh']}" opacity="0.52"/>
      <path d="M 854 128 Q 842 590 858 1096 L 898 1096 Q 888 590 902 128 Z" fill="{P['linen_sh']}" opacity="0.58"/>
      <path d="M 946 128 Q 936 590 954 1096 L 992 1096 Q 982 590 990 128 Z" fill="{P['linen_sh']}" opacity="0.62"/>
      <path d="M 718 128 L 734 128 L 730 1096 L 714 1096 Z" fill="#DDEAF2" opacity="0.65"/>

      <!-- Cool blue-gray dawn ambient tint over closed curtains -->
      <rect x="406" y="128" width="620" height="968" fill="#5D778F" opacity="0.34"/>
      <!-- Narrow cool morning light slit -->
      <rect x="706" y="128" width="11" height="968" fill="#DAEAF5" opacity="0.90"/>
      <!-- Matching curtain rings -->
      {"".join(f'<ellipse cx="{rx}" cy="126" rx="7" ry="12" fill="none" stroke="{P["ink"]}" stroke-width="3.2"/>' for rx in [436, 492, 548, 604, 660, 696, 732, 788, 844, 900, 956, 1002])}
    </g>

    <rect width="1080" height="1920" fill="#445E73" opacity="0.14"/>
  </g>

  <!-- LAYER 2: Bed & ON-MODEL Big Brother waking (soft focus, short-sleeved sand sleep tee, WITHOUT glasses) -->
  <g id="02_mid_bed_big_brother" data-layer="02_mid_bed_big_brother" filter="url(#softBlur)">
    <!-- Wooden headboard -->
    <path d="M 30 610 L 585 610 Q 600 610 600 626 L 600 980 L 30 980 Z" fill="{P['wood_dark']}" stroke="{P['ink']}" stroke-width="3.2"/>
    <rect x="55" y="640" width="515" height="210" rx="6" fill="{P['wood_mid']}" stroke="{P['ink']}" stroke-width="2.2"/>

    <!-- Mattress & pillow -->
    <path d="M 0 855 L 725 840 L 820 1260 L 0 1290 Z" fill="{P['bed_sheet']}" stroke="{P['ink']}" stroke-width="3"/>
    <path d="M 75 760 Q 245 715 430 755 Q 470 790 450 865 Q 250 895 75 860 Z" fill="#E6E9EB" stroke="{P['ink']}" stroke-width="2.8"/>
    <path d="M 98 825 Q 258 855 445 832 L 450 865 Q 250 895 75 860 Z" fill="{P['bed_sheet_sh']}"/>

    <!-- ON-MODEL Big Brother waking up (SHORT-SLEEVED sand sleep tee, NO glasses) -->
    <g transform="translate(360, 818) scale(1.16)">
      <!-- Charcoal lounge trousers & folded petrol blanket -->
      <path d="M -92 125 L 116 110 L 146 250 L -112 260 Z" fill="{P['trousers']}" stroke="{P['ink']}" stroke-width="3"/>
      <path d="M -135 165 Q 20 135 186 168 L 220 340 L -150 350 Z" fill="{P['blanket']}" stroke="{P['ink']}" stroke-width="3.2"/>
      <path d="M -110 205 Q 35 185 190 212 L 210 310 L -130 320 Z" fill="{P['blanket_sh']}" opacity="0.55"/>

      <!-- Short-sleeved sand sleep tee torso (consistent across bed -> curtains -> window!) -->
      <path d="M -86 -52 Q -18 -80 56 -66 Q 92 -56 102 -18 L 100 144 Q 0 160 -90 138 Z"
            fill="{P['sand_tee']}" stroke="{P['ink']}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M -86 -52 Q -46 -68 -14 -64 L -20 146 Q -60 148 -90 138 Z" fill="{P['sand_sh']}" opacity="0.72"/>
      <!-- Ribbed crewneck band -->
      <path d="M -30 -68 Q 10 -34 46 -64 Q 36 -50 10 -46 Q -18 -48 -30 -68 Z" fill="{P['sand_rib']}" stroke="{P['ink']}" stroke-width="2.6"/>

      <!-- Left SHORT sleeve + bare warm-brown forearm resting on mattress -->
      <path d="M -82 -44 Q -108 -22 -114 26 L -74 36 L -60 -18 Z" fill="{P['sand_tee']}" stroke="{P['ink']}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M -110 28 L -102 128 L -68 126 L -76 34 Z" fill="{P['skin']}" stroke="{P['ink']}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M -100 126 L -68 126 L -64 164 Q -84 174 -100 160 Z" fill="{P['skin']}" stroke="{P['ink']}" stroke-width="2.6"/>

      <!-- Right SHORT sleeve + bare warm-brown forearm resting near blanket -->
      <path d="M 86 -44 Q 116 -20 126 24 L 88 36 L 70 -16 Z" fill="{P['sand_tee']}" stroke="{P['ink']}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M 122 26 L 128 124 L 94 122 L 90 34 Z" fill="{P['skin']}" stroke="{P['ink']}" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M 126 124 Q 140 144 132 162 Q 116 170 102 158 L 96 124 Z" fill="{P['skin']}" stroke="{P['ink']}" stroke-width="2.6"/>

      <!-- Neck -->
      <path d="M -20 -98 L -20 -62 Q 10 -46 34 -62 L 34 -96 Z" fill="{P['skin']}" stroke="{P['ink']}" stroke-width="2.8"/>
      <path d="M -20 -94 Q 10 -72 34 -94 L 34 -78 Q 10 -60 -20 -78 Z" fill="{P['skin_sh']}" opacity="0.62"/>

      <!-- Canonical Big Brother Head (NO glasses, sleepy morning gaze toward bedside table) -->
      <g transform="translate(8, -152)">
        {draw_big_brother_head_3q(with_glasses=False, mood="sleepy")}
      </g>
    </g>
  </g>

  <!-- LAYER 3: Foreground Bedside Table (SHARP focus) — 6:00 a.m. Alarm Clock + Folded Amber-Brown Glasses -->
  <g id="03_fg_bedside_table" data-layer="03_fg_bedside_table">
    <path d="M 155 1175 L 1080 1125 L 1080 1920 L 95 1920 L 125 1235 Z"
          fill="{P['wood_mid']}" stroke="{P['ink']}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M 155 1175 L 1080 1125 L 1080 1445 L 125 1525 Z"
          fill="{P['wood_hi']}" stroke="{P['ink']}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M 210 1230 L 1060 1182 M 180 1315 L 1060 1260 M 165 1410 L 1060 1348"
          stroke="{P['wood_dark']}" stroke-width="2.2" opacity="0.4"/>
    <path d="M 125 1525 L 1080 1445 L 1080 1500 L 125 1585 Z" fill="{P['wood_dark']}" stroke="{P['ink']}" stroke-width="3"/>
    <path d="M 185 1615 L 1020 1545 L 1020 1835 L 185 1910 Z" fill="{P['wood_dark']}" stroke="{P['ink']}" stroke-width="3" opacity="0.85"/>
    <circle cx="600" cy="1720" r="18" fill="#B6905A" stroke="{P['ink']}" stroke-width="3"/>

    <ellipse cx="425" cy="1282" rx="145" ry="30" fill="#242627" opacity="0.34"/>
    <ellipse cx="770" cy="1332" rx="165" ry="34" fill="#242627" opacity="0.28"/>

    <!-- HERO PROP 1: Analog Bedside Alarm Clock reading EXACTLY 6:00 a.m. -->
    <g id="alarm_clock_6am" transform="translate(425, 1140)">
      <path d="M -82 115 L -102 142 L -74 142 L -60 118 Z" fill="#B89458" stroke="{P['ink']}" stroke-width="3"/>
      <path d="M 82 115 L 102 142 L 74 142 L 60 118 Z" fill="#B89458" stroke="{P['ink']}" stroke-width="3"/>
      <path d="M -92 -98 Q -74 -152 -24 -128 L -42 -96 Z" fill="#B89458" stroke="{P['ink']}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M 92 -98 Q 74 -152 24 -128 L 42 -96 Z" fill="#B89458" stroke="{P['ink']}" stroke-width="3.2" stroke-linejoin="round"/>
      <line x1="0" y1="-112" x2="0" y2="-136" stroke="{P['ink']}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="0" cy="-140" r="9" fill="#B89458" stroke="{P['ink']}" stroke-width="2.8"/>

      <circle cx="0" cy="0" r="134" fill="#324B4F" stroke="{P['ink']}" stroke-width="4"/>
      <path d="M 48 -124 A 134 134 0 0 1 48 124 A 118 118 0 0 0 48 -124 Z" fill="#23363A" opacity="0.65"/>
      <circle cx="0" cy="0" r="115" fill="#C49F62" stroke="{P['ink']}" stroke-width="3"/>
      <circle cx="0" cy="0" r="106" fill="#F4EDE0" stroke="{P['ink']}" stroke-width="2.4"/>

      {"".join(
          f'<line x1="{round(84*math.sin(math.radians(i*30)),1)}" '
          f'y1="{round(-84*math.cos(math.radians(i*30)),1)}" '
          f'x2="{round(96*math.sin(math.radians(i*30)),1)}" '
          f'y2="{round(-96*math.cos(math.radians(i*30)),1)}" '
          f'stroke="{P["ink"]}" stroke-width="{4.5 if i%3==0 else 2.4}" stroke-linecap="round"/>'
          for i in range(12)
      )}
      <text x="0" y="-56" text-anchor="middle" font-family="Nunito, sans-serif" font-size="28" font-weight="900" fill="{P['ink']}">12</text>
      <text x="66" y="10" text-anchor="middle" font-family="Nunito, sans-serif" font-size="28" font-weight="900" fill="{P['ink']}">3</text>
      <text x="0" y="76" text-anchor="middle" font-family="Nunito, sans-serif" font-size="28" font-weight="900" fill="{P['ink']}">6</text>
      <text x="-66" y="10" text-anchor="middle" font-family="Nunito, sans-serif" font-size="28" font-weight="900" fill="{P['ink']}">9</text>
      <text x="36" y="34" text-anchor="middle" font-family="Nunito, sans-serif" font-size="13" font-weight="800" fill="#6F675C">AM</text>

      <!-- Clock hands clearly reading 6:00 -->
      <line x1="0" y1="6" x2="0" y2="-48" stroke="{P['ink']}" stroke-width="6" stroke-linecap="round"/>
      <line x1="0" y1="-6" x2="0" y2="46" stroke="{P['ink']}" stroke-width="8.5" stroke-linecap="round"/>
      <line x1="0" y1="0" x2="46" y2="-30" stroke="#A95142" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="0" cy="0" r="8" fill="#B89458" stroke="{P['ink']}" stroke-width="2.6"/>
    </g>

    <!-- HERO PROP 2: Big Brother's Folded Amber-Brown Glasses (#A45D31) resting within reach -->
    <g id="folded_glasses" transform="translate(768, 1298) rotate(-8)">
      <path d="M -134 -22 L 104 -32 Q 124 -32 132 -16 L 128 -6 L -126 -6 Z"
            fill="#7D4320" stroke="{P['ink']}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M -118 -8 L 122 -18 Q 138 -18 144 -2 L 136 8 L -112 8 Z"
            fill="#8D4E27" stroke="{P['ink']}" stroke-width="3.2" stroke-linejoin="round"/>

      <path d="M -146 -12 Q -148 -38 -116 -40 L -36 -40 Q -10 -38 -12 -10 L -16 24 Q -20 46 -50 48 L -112 48 Q -142 46 -144 22 Z"
            fill="rgba(225,240,248,0.18)" stroke="{P['glasses']}" stroke-width="11" stroke-linejoin="round"/>
      <path d="M -146 -12 Q -148 -38 -116 -40 L -36 -40 Q -10 -38 -12 -10 L -16 24 Q -20 46 -50 48 L -112 48 Q -142 46 -144 22 Z"
            fill="none" stroke="{P['ink']}" stroke-width="2.6" stroke-linejoin="round"/>

      <path d="M 12 -10 Q 10 -38 36 -40 L 116 -40 Q 148 -38 146 -12 L 144 22 Q 142 46 112 48 L 50 48 Q 20 46 16 24 Z"
            fill="rgba(225,240,248,0.18)" stroke="{P['glasses']}" stroke-width="11" stroke-linejoin="round"/>
      <path d="M 12 -10 Q 10 -38 36 -40 L 116 -40 Q 148 -38 146 -12 L 144 22 Q 142 46 112 48 L 50 48 Q 20 46 16 24 Z"
            fill="none" stroke="{P['ink']}" stroke-width="2.6" stroke-linejoin="round"/>

      <path d="M -14 -14 Q 0 -24 14 -14" fill="none" stroke="{P['glasses']}" stroke-width="10" stroke-linecap="round"/>
      <path d="M -14 -14 Q 0 -24 14 -14" fill="none" stroke="{P['ink']}" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="-138" cy="-16" r="3.5" fill="#D9B77B" stroke="{P['ink']}" stroke-width="1.4"/>
      <circle cx="138" cy="-16" r="3.5" fill="#D9B77B" stroke="{P['ink']}" stroke-width="1.4"/>
      <line x1="-114" y1="-20" x2="-92" y2="24" stroke="#FFFFFF" stroke-width="3.2" opacity="0.28" stroke-linecap="round"/>
      <line x1="44" y1="-20" x2="66" y2="24" stroke="#FFFFFF" stroke-width="3.2" opacity="0.28" stroke-linecap="round"/>
    </g>
  </g>
</svg>
"""
    svg_path = os.path.join(out_dir, "bedroom_6am.svg")
    with open(svg_path, "w", encoding="utf-8") as f:
        f.write(svg)
    print("Wrote", svg_path)


def build_still2_curtain_open():
    """
    STILL 2 & MOTION PREVIEW 1 (Shot 5 · 00:15–00:19 · 28° rear three-quarter medium):
    Separated layers for true three.js curtain-pull animation:
      - 01_bg_rainy_exterior: misty morning sky, wet trees, rooftops, overhang
      - 02_mid_window_wall: matching bedroom plaster wall, wooden window frame, iron grille, ajar glass casements, matching wooden curtain rod
      - 03_actor_body_only: Big Brother rear 3/4 torso/legs/head (arms & gripping hands animated dynamically at 12 fps in film.js locked to the sliding linen curtain hems!)
    """
    out_dir = os.path.join(STORY, "assets", "scenes", "bedroom")
    os.makedirs(out_dir, exist_ok=True)

    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
{defs_common()}

  <!-- LAYER 1: Rainy exterior beyond the ground-floor bedroom window -->
  <g id="01_bg_rainy_exterior" data-layer="01_bg_rainy_exterior">
    <rect width="1080" height="1920" fill="url(#mistSky)"/>
    <circle cx="560" cy="520" r="245" fill="url(#sunMistGlow)"/>
    <path d="M 0 740 L 160 720 L 160 660 L 340 660 L 340 740 L 660 740 L 660 640 L 890 640 L 890 710 L 1080 710 L 1080 1200 L 0 1200 Z"
          fill="#7D909B" opacity="0.62"/>
    <path d="M 60 780 Q 120 620 260 640 Q 340 580 430 670 Q 490 740 420 830 L 60 830 Z" fill="#506861" opacity="0.72"/>
    <path d="M 670 810 Q 750 610 920 630 Q 1040 660 1080 790 L 1080 860 L 670 860 Z" fill="#476058" opacity="0.74"/>
    <rect x="0" y="990" width="1080" height="320" fill="#586670" opacity="0.82"/>
    <rect x="0" y="1020" width="1080" height="22" fill="#D5C8AE" opacity="0.28"/>
    <!-- Concrete sheltered rain overhang above window -->
    <path d="M 140 245 L 940 245 L 965 308 L 115 308 Z" fill="#505B63" stroke="{P['ink']}" stroke-width="3"/>
    <line x1="115" y1="308" x2="965" y2="308" stroke="#A6B7C2" stroke-width="3" opacity="0.6"/>
  </g>

  <!-- LAYER 2: Matching bedroom wall, window frame, Bangladeshi iron rain grille & ajar casements -->
  <g id="02_mid_window_wall" data-layer="02_mid_window_wall">
    <path d="M 0 0 L 1080 0 L 1080 1920 L 0 1920 Z M 175 255 L 175 1235 L 905 1235 L 905 255 Z"
          fill="url(#bedroomWallUnified)" fill-rule="evenodd"/>

    <!-- Window recess & deep wooden frame -->
    <rect x="175" y="255" width="730" height="980" fill="none" stroke="{P['wood_dark']}" stroke-width="18"/>
    <rect x="175" y="255" width="730" height="980" fill="none" stroke="{P['ink']}" stroke-width="3.2"/>
    <!-- Wooden window sill -->
    <path d="M 145 1232 L 935 1232 L 948 1272 L 132 1272 Z" fill="{P['wood_hi']}" stroke="{P['ink']}" stroke-width="3.4"/>
    <path d="M 132 1272 L 948 1272 L 948 1300 L 132 1300 Z" fill="{P['wood_dark']}" stroke="{P['ink']}" stroke-width="3"/>

    <!-- Bangladeshi rain grille -->
    <g stroke="{P['grille']}" stroke-width="5.5" opacity="0.88">
      <line x1="184" y1="450" x2="896" y2="450"/>
      <line x1="184" y1="680" x2="896" y2="680"/>
      <line x1="184" y1="910" x2="896" y2="910"/>
      <line x1="184" y1="1120" x2="896" y2="1120"/>
      <line x1="355" y1="264" x2="355" y2="1226"/>
      <line x1="540" y1="264" x2="540" y2="1226"/>
      <line x1="725" y1="264" x2="725" y2="1226"/>
    </g>

    <!-- Ajar wooden casement sashes with rain beads -->
    <path d="M 184 264 L 278 288 L 278 1205 L 184 1226 Z" fill="rgba(182,212,230,0.26)" stroke="{P['wood_mid']}" stroke-width="10"/>
    <path d="M 184 264 L 278 288 L 278 1205 L 184 1226 Z" fill="none" stroke="{P['ink']}" stroke-width="2.6"/>
    <path d="M 896 264 L 800 288 L 800 1205 L 896 1226 Z" fill="rgba(182,212,230,0.26)" stroke="{P['wood_mid']}" stroke-width="10"/>
    <path d="M 896 264 L 800 288 L 800 1205 L 896 1226 Z" fill="none" stroke="{P['ink']}" stroke-width="2.6"/>
    <g fill="#E9F4FA" opacity="0.65">
      <circle cx="222" cy="420" r="3.5"/><circle cx="248" cy="510" r="2.8"/><circle cx="218" cy="640" r="4"/>
      <circle cx="254" cy="790" r="3.2"/><circle cx="230" cy="960" r="3.8"/>
      <circle cx="842" cy="410" r="3.5"/><circle cx="868" cy="530" r="3"/><circle cx="834" cy="710" r="4.2"/>
      <circle cx="860" cy="880" r="3.2"/><circle cx="846" cy="1030" r="3.6"/>
    </g>

    <!-- Matching dark-wood curtain rod (identical to Shot 1!) -->
    <rect x="82" y="184" width="916" height="16" rx="7" fill="{P['wood_dark']}" stroke="{P['ink']}" stroke-width="3"/>
    <circle cx="82" cy="192" r="15" fill="{P['wood_mid']}" stroke="{P['ink']}" stroke-width="2.6"/>
    <circle cx="998" cy="192" r="15" fill="{P['wood_mid']}" stroke="{P['ink']}" stroke-width="2.6"/>
  </g>

  <!-- LAYER 3: Big Brother rear 3/4 body & head ONLY (arms & curtain-gripping hands animate in film.js!) -->
  <g id="03_actor_big_brother_body" data-layer="03_actor_big_brother_body">
    <g transform="translate(540, 1190)">
      <!-- Charcoal lounge trousers -->
      <path d="M -134 220 L -146 760 L -16 760 L 0 430 L 18 430 L 34 760 L 160 760 L 140 220 Z"
            fill="{P['trousers']}" stroke="{P['ink']}" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M -134 220 L -42 220 L -54 760 L -146 760 Z" fill="{P['trousers_sh']}" opacity="0.60"/>

      <!-- Short-sleeved sand sleep tee back torso -->
      <path d="M -130 -302 Q 0 -334 136 -302 L 142 232 Q 0 254 -136 228 Z"
            fill="{P['sand_tee']}" stroke="{P['ink']}" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M -130 -278 Q -42 -260 -12 -120 L -20 234 L -136 228 Z" fill="{P['sand_sh']}" opacity="0.65"/>
      <!-- Ribbed back neckline -->
      <path d="M -42 -316 Q 4 -296 48 -316" fill="none" stroke="{P['ink']}" stroke-width="3"/>
      <path d="M -70 -180 Q -48 -40 -60 175 M 64 -170 Q 48 -20 70 180" fill="none" stroke="{P['sand_sh']}" stroke-width="3" opacity="0.65"/>

      <!-- Neck seated cleanly into shoulders -->
      <path d="M -34 -378 L -36 -306 Q 4 -290 42 -308 L 38 -378 Z" fill="{P['skin']}" stroke="{P['ink']}" stroke-width="3.2"/>
      <path d="M -34 -376 L 38 -376 L 38 -340 Q 4 -328 -34 -342 Z" fill="{P['skin_sh']}" opacity="0.55"/>

      <!-- Canonical Big Brother Rear 3/4 Head -->
      <g transform="translate(8, -422)">
        {draw_big_brother_head_rear3q()}
      </g>
    </g>
  </g>
</svg>
"""
    svg_path = os.path.join(out_dir, "bedroom_curtain_open.svg")
    with open(svg_path, "w", encoding="utf-8") as f:
        f.write(svg)
    print("Wrote", svg_path)


def build_still3_window_handoff():
    """
    STILL 3 & MOTION PREVIEW 2 (Shot 8 · 00:26–00:30 · 28° side two-shot across clearly open ground-floor window):
    Restaged with:
      - Clearly open ground-floor window with wooden sill, open casement shutter, overhead rain overhang
      - Real indoor bedroom terrazzo floor & baseboard (left) + wet exterior concrete pavement & asphalt street (right)
      - Grounded contact shadows under Jack's feet AND under Jack's dark-green step-through bicycle + strapped satchel
      - Separated actor bodies so film.js animates BOTH arms, hands, and ONE folded newspaper transferring
        from Jack's grip to Big Brother's (Big Brother takes its weight BEFORE Jack releases!)
    """
    out_dir = os.path.join(STORY, "assets", "scenes", "window_street")
    os.makedirs(out_dir, exist_ok=True)

    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
{defs_common()}

  <!-- LAYER 1: Rainy street + wet concrete pavement (right) & bedroom interior + terrazzo floor (left) -->
  <g id="01_bg_street_and_room" data-layer="01_bg_street_and_room">
    <!-- Exterior sky -->
    <rect width="1080" height="1920" fill="url(#streetSky)"/>
    <!-- Across-the-street neighborhood buildings & wet neem trees -->
    <path d="M 460 190 L 795 190 L 795 1040 L 460 1040 Z" fill="#92A0A8" stroke="{P['ink']}" stroke-width="2.4" opacity="0.82"/>
    <path d="M 795 280 L 1080 280 L 1080 1040 L 795 1040 Z" fill="#829098" stroke="{P['ink']}" stroke-width="2.4" opacity="0.86"/>
    <!-- Wet green neem canopy across street -->
    <path d="M 470 660 Q 590 480 760 540 Q 860 490 980 610 L 1080 670 L 1080 1030 L 460 1030 Z" fill="#4C665B" opacity="0.74"/>

    <!-- Wet asphalt street -->
    <rect x="440" y="1030" width="640" height="890" fill="url(#wetRoad)"/>
    <!-- Concrete pavement / sidewalk where Jack stands & bicycle parks -->
    <path d="M 455 1290 L 1080 1250 L 1080 1630 L 455 1675 Z" fill="#8E979C" stroke="{P['ink']}" stroke-width="2.8"/>
    <!-- Pavement curb lip & expansion joint lines -->
    <path d="M 455 1675 L 1080 1630 L 1080 1658 L 455 1705 Z" fill="#687278" stroke="{P['ink']}" stroke-width="2.4"/>
    <line x1="720" y1="1272" x2="720" y2="1655" stroke="#6E787E" stroke-width="2" opacity="0.65"/>
    <line x1="945" y1="1258" x2="945" y2="1640" stroke="#6E787E" stroke-width="2" opacity="0.65"/>
    <!-- Wet sky puddles & soft reflection on asphalt -->
    <path d="M 520 1720 L 1040 1680 L 1060 1785 L 500 1830 Z" fill="#B5C9D4" opacity="0.22"/>

    <!-- INTERIOR BEDROOM (Left half: plaster wall, pulled-back linen curtain, wooden baseboard, terrazzo floor!) -->
    <rect x="0" y="0" width="465" height="1620" fill="#BFAEA0"/>
    <rect x="0" y="0" width="465" height="1620" fill="#5A626B" opacity="0.16"/>
    <!-- Pulled-back matching cream-oatmeal linen curtain inside bedroom -->
    <path d="M 0 180 L 138 180 Q 126 780 112 1380 L 0 1380 Z" fill="{P['linen']}" stroke="{P['ink']}" stroke-width="2.8"/>
    <path d="M 42 180 Q 52 780 34 1380 L 82 1380 Q 96 780 86 180 Z" fill="{P['linen_sh']}" opacity="0.62"/>
    <!-- Wooden baseboard & indoor terrazzo floor -->
    <rect x="0" y="1585" width="465" height="32" fill="{P['wood_dark']}" stroke="{P['ink']}" stroke-width="2.8"/>
    <path d="M 0 1617 L 465 1617 L 465 1920 L 0 1920 Z" fill="#8C867C" stroke="{P['ink']}" stroke-width="2.6"/>
    <!-- Subtle terrazzo tile grout lines on indoor floor -->
    <line x1="0" y1="1730" x2="465" y2="1730" stroke="#6B665D" stroke-width="2" opacity="0.55"/>
    <line x1="210" y1="1617" x2="155" y2="1920" stroke="#6B665D" stroke-width="2" opacity="0.55"/>
  </g>

  <!-- LAYER 2: Jack's Parked Dark-Green Step-Through Bicycle with GROUNDED CONTACT SHADOW on pavement -->
  <g id="02_mid_jack_bicycle" data-layer="02_mid_jack_bicycle">
    <!-- Crisp grounded contact shadow directly under tires & kickstand on wet pavement -->
    <ellipse cx="838" cy="1536" rx="198" ry="18" fill="#1E2428" opacity="0.44"/>
    <ellipse cx="838" cy="1536" rx="165" ry="9" fill="#14181B" opacity="0.34"/>
    {draw_bicycle(836, 1532, scale=1.02, flip=True, include_satchel=True, kickstand=True, wheel_rot=14)}
  </g>

  <!-- LAYER 3: Exterior Apartment Wall Cutaway, CLEARLY OPEN Ground-Floor Window, Sill & Open Casement Shutter -->
  <g id="03_mid_window_architecture" data-layer="03_mid_window_architecture">
    <!-- Upper exterior wall & sheltered rain overhang -->
    <path d="M 420 0 L 508 0 L 508 556 L 420 556 Z" fill="#C7B9A2" stroke="{P['ink']}" stroke-width="3.6"/>
    <!-- Concrete rain overhang projecting right -->
    <path d="M 508 446 L 785 492 L 785 538 L 508 548 Z" fill="#6A737A" stroke="{P['ink']}" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M 508 532 L 785 524 L 785 538 L 508 548 Z" fill="#444C52"/>
    <!-- Wooden upper window lintel -->
    <rect x="412" y="544" width="106" height="28" fill="{P['wood_dark']}" stroke="{P['ink']}" stroke-width="3"/>

    <!-- Open wooden casement window shutter swung cleanly outward to the right (reads unmistakably OPEN!) -->
    <path d="M 506 572 L 586 604 L 586 1134 L 506 1152 Z" fill="rgba(182,214,230,0.32)" stroke="{P['wood_mid']}" stroke-width="12" stroke-linejoin="round"/>
    <path d="M 506 572 L 586 604 L 586 1134 L 506 1152 Z" fill="none" stroke="{P['ink']}" stroke-width="2.8" stroke-linejoin="round"/>
    <line x1="506" y1="862" x2="586" y2="870" stroke="{P['wood_mid']}" stroke-width="8"/>

    <!-- Lower exterior apartment wall & plinth meeting indoor floor (left) and concrete pavement (right) -->
    <path d="M 420 1168 L 508 1168 L 508 1920 L 420 1920 Z" fill="#BEB099" stroke="{P['ink']}" stroke-width="3.6"/>
    <rect x="476" y="1168" width="32" height="752" fill="#7D868B" opacity="0.45"/>
    <!-- Grounded plinth shadow where apartment wall meets pavement -->
    <path d="M 508 1640 L 555 1635 L 555 1672 L 508 1676 Z" fill="#24292E" opacity="0.28"/>

    <!-- Solid Wooden Window Sill (clearly open ground-floor sill at waist/chest height) -->
    <path d="M 388 1144 L 542 1144 L 548 1178 L 382 1178 Z" fill="{P['wood_hi']}" stroke="{P['ink']}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M 386 1178 L 544 1178 L 544 1204 L 386 1204 Z" fill="{P['wood_dark']}" stroke="{P['ink']}" stroke-width="3"/>
  </g>

  <!-- LAYER 4: Actors (Bodies & Heads ONLY — reaching arms, hands & ONE folded newspaper animate at 12 fps in film.js!) -->
  <g id="04_actors_bodies" data-layer="04_actors_bodies">
    <!-- Grounded indoor floor contact shadow under Big Brother -->
    <ellipse cx="222" cy="1768" rx="135" ry="20" fill="#24221E" opacity="0.32"/>

    <!-- ON-MODEL BIG BROTHER (Left, standing on indoor terrazzo floor, leaning slightly toward open window) -->
    <g id="big_brother_window_body" transform="translate(222, 1152)">
      <!-- Charcoal lounge trousers & barefoot/indoor stance grounded on terrazzo floor -->
      <path d="M -94 140 L -102 586 L -22 586 L -8 320 L 12 320 L 28 586 L 106 586 L 86 140 Z"
            fill="{P['trousers']}" stroke="{P['ink']}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M -94 140 L -32 140 L -42 586 L -102 586 Z" fill="{P['trousers_sh']}" opacity="0.55"/>
      <!-- Bare feet grounded on indoor terrazzo floor -->
      <path d="M -100 584 L -24 584 L -4 612 Q -56 620 -106 610 Z" fill="{P['skin']}" stroke="{P['ink']}" stroke-width="2.8"/>
      <path d="M 28 584 L 104 584 L 124 612 Q 72 620 22 610 Z" fill="{P['skin']}" stroke="{P['ink']}" stroke-width="2.8"/>

      <!-- Short-sleeved sand sleep tee torso (EXACT same tee as bed & curtains!) -->
      <path d="M -98 -222 Q -18 -254 58 -232 Q 92 -216 96 -164 L 86 150 Q -14 166 -102 146 Z"
            fill="{P['sand_tee']}" stroke="{P['ink']}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M -98 -222 L -22 -242 L -30 150 L -102 146 Z" fill="{P['sand_sh']}" opacity="0.62"/>
      <!-- Ribbed crewneck collar -->
      <path d="M -16 -242 Q 20 -212 54 -230 Q 44 -216 18 -210 Q -8 -216 -16 -242 Z" fill="{P['sand_rib']}" stroke="{P['ink']}" stroke-width="2.6"/>

      <!-- Far-side (left) shoulder hint tucked cleanly behind torso -->
      <path d="M 54 -194 Q 82 -180 88 -144 L 62 -136 L 44 -168 Z" fill="{P['sand_sh']}" stroke="{P['ink']}" stroke-width="3"/>

      <!-- Neck -->
      <path d="M -18 -298 L -18 -236 Q 16 -220 44 -236 L 44 -294 Z" fill="{P['skin']}" stroke="{P['ink']}" stroke-width="3"/>
      <path d="M -18 -294 Q 16 -270 44 -290 L 44 -272 Q 16 -254 -18 -274 Z" fill="{P['skin_sh']}" opacity="0.58"/>

      <!-- ON-MODEL BIG BROTHER HEAD (loose swept forelock, sculpted beard, CLEAR amber-brown glasses!) -->
      <g transform="translate(20, -356) scale(1.12)">
        {draw_big_brother_head_3q(with_glasses=True, mood="warm")}
      </g>
    </g>

    <!-- Grounded wet-pavement contact shadows directly under Jack's shoes! -->
    <ellipse cx="640" cy="1592" rx="56" ry="12" fill="#1A2024" opacity="0.48"/>
    <ellipse cx="766" cy="1592" rx="56" ry="12" fill="#1A2024" opacity="0.48"/>

    <!-- JACK (Right, standing on wet concrete pavement facing left toward open window) -->
    <g id="jack_window_body" transform="translate(716, 1188)">
      <!-- Dark trousers -->
      <path d="M -68 110 L -94 388 L -30 388 L -6 205 L 14 205 L 36 388 L 98 388 L 76 110 Z"
            fill="{JPAL['pants']}" stroke="{P['ink']}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M 14 110 L 76 110 L 98 388 L 56 388 Z" fill="{JPAL['pants_sh']}" opacity="0.6"/>
      <!-- Shoes grounded cleanly on wet pavement -->
      <path d="M -98 386 L -26 386 L -22 408 Q -68 418 -118 406 Z" fill="{JPAL['shoe']}" stroke="{P['ink']}" stroke-width="3"/>
      <path d="M 34 386 L 100 386 L 106 408 Q 62 418 16 406 Z" fill="{JPAL['shoe']}" stroke="{P['ink']}" stroke-width="3"/>

      <!-- Muted clay-red rain jacket torso -->
      <path d="M -86 -216 Q -22 -248 64 -232 Q 100 -218 108 -174 L 84 120 Q -4 134 -88 114 Z"
            fill="{JPAL['jacket']}" stroke="{P['ink']}" stroke-width="3.8" stroke-linejoin="round"/>
      <path d="M 16 -236 L 98 -202 L 84 120 L 12 126 Z" fill="{JPAL['jacket_sh']}" opacity="0.58"/>
      <!-- Draped rain hood at back-right -->
      <path d="M 68 -232 Q 112 -224 102 -184 Q 82 -174 62 -198 Z"
            fill="{JPAL['jacket_sh']}" stroke="{P['ink']}" stroke-width="3"/>
      <!-- Jacket collar seated cleanly to neck -->
      <path d="M -52 -232 L -20 -254 L 32 -252 L 54 -226 L 24 -206 L -38 -210 Z"
            fill="{JPAL['jacket']}" stroke="{P['ink']}" stroke-width="3.2" stroke-linejoin="round"/>
      <line x1="-42" y1="-220" x2="-46" y2="118" stroke="{P['ink']}" stroke-width="2.6"/>

      <!-- Approved Jack Head (navy helmet, short curly hair, narrow crescent moustache) -->
      <g transform="translate(-10, -304) scale(-1.44, 1.44)">
        {draw_jack_head("3q", expr="friendly")}
      </g>
    </g>
  </g>
</svg>
"""
    svg_path = os.path.join(out_dir, "window_handoff.svg")
    with open(svg_path, "w", encoding="utf-8") as f:
        f.write(svg)
    print("Wrote", svg_path)


if __name__ == "__main__":
    build_still1_bedroom_6am()
    build_still2_curtain_open()
    build_still3_window_handoff()
