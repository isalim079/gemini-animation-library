// Big Brother (@bigBrother079) — DAD'S NUMBER (1:1 2048x2048, 30 FPS native, deterministic window.render(t))
// Complete 14-scene cinematic Dhaka film + post-S05 hand-written brush-stroke Title Sequence ("DAD'S NUMBER").
const TL = await (await fetch('./timeline.json')).json();
const FPS = TL.fps || 30;
const DUR = TL.dur;
const EV = TL.events;
const SHOTS = Object.fromEntries(TL.shots.map((s) => [s.id, s]));
const CAPS = TL.captions;
const CLEAN_MODE = new URLSearchParams(window.location.search).get('clean') === '1';

window.DUR = DUR;
window.FPS = FPS;
await document.fonts.load('800 72px Nunito');
await document.fonts.load('900 72px Nunito');

const canvas = document.getElementById('sceneCanvas');
const ctx = canvas.getContext('2d');
const capEl = document.getElementById('captions');
const veilEl = document.getElementById('blackVeil');
const R = window.DadsNumberRigs;

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / Math.max(1e-5, b - a));
const smooth = (u) => { const x = clamp(u); return x * x * (3 - 2 * x); };
const step15 = (t) => Math.floor(t * 15 + 1e-6) / 15;

function rmsAt(arr, t) {
  const f = clamp(Math.floor(t * FPS), 0, arr.length - 1);
  return arr[f] || 0;
}

const easeOutQuart = (u) => 1 - Math.pow(1 - clamp(u), 4);

// Big Brother Kinetic Word-by-Word Typography (exact 989 animation synced 1-to-1 to Whisper word onsets!)
let lastCapId = null;

function updateCaptions(t) {
  if (CLEAN_MODE) {
    capEl.style.opacity = '0';
    return;
  }
  let active = null;
  for (const c of CAPS) {
    if (t >= c.t0 - 0.04 && t <= c.t1) { active = c; break; }
  }
  if (!active) {
    capEl.style.opacity = '0';
    lastCapId = null;
    return;
  }
  if (lastCapId !== active.id) {
    const sp = active.speaker;
    capEl.className = sp === 'narrator' ? 'narr' : (sp === 'father' || sp === 'mother' ? 'phone' : '');
    const wds = active.words || [];
    const mid = wds.length > 4 ? Math.ceil(wds.length / 2) : wds.length;
    const html = wds.map((w, i) => {
      const br = (wds.length > 4 && i === mid) ? '<br>' : (i > 0 ? ' ' : '');
      return `${br}<span class="word${w.emp ? ' emp' : ''}" data-i="${i}">${w.w}</span>`;
    }).join('');
    capEl.innerHTML = html;
    lastCapId = active.id;
  }
  const exitU = seg(t, active.t1 - 0.16, active.t1);
  capEl.style.opacity = String((1 - exitU).toFixed(3));
  capEl.style.transform = `translateY(${(-exitU * 20).toFixed(1)}px)`;

  const spans = capEl.querySelectorAll('.word');
  (active.words || []).forEach((w, i) => {
    const el = spans[i];
    if (!el) return;
    const u = seg(t, w.t0 - 0.02, w.t0 + 0.20);
    const e = easeOutQuart(u);
    const ty = lerp(42, 0, e);
    const blur = lerp(6.0, 0, e);
    const sc = w.emp ? lerp(0.92, 1.14, e) : lerp(0.90, 1.0, e);
    el.style.opacity = e.toFixed(3);
    el.style.transform = `translateY(${ty.toFixed(1)}px) scale(${sc.toFixed(3)})`;
    el.style.filter = blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : 'none';
  });
}

// Camera transform helper (2.5D virtual lens zoom & pan inside 2048x2048 square)
function withCam(zoom, ox, oy, fn) {
  ctx.save();
  ctx.translate(1024 + ox, 1024 + oy);
  ctx.scale(zoom, zoom);
  ctx.translate(-1024, -1024);
  fn();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Main Deterministic Frame Renderer: window.render(t)
// ---------------------------------------------------------------------------
window.render = function render(tRaw) {
  const t = clamp(tRaw, 0, DUR);
  const t15 = step15(t);
  const breath = Math.sin(t * 1.4);
  const blink = Math.abs((t15 % 4.3) - 3.6) < 0.12 ? 1.0 : 0.0;
  const fanAngle = t * 2.2;
  const curtainSway = Math.sin(t * 0.9);
  const arifRms = rmsAt(TL.rms_arif, t15);
  const dadRms = rmsAt(TL.rms_father, t);

  ctx.clearRect(0, 0, 2048, 2048);

  let sid = 'S14';
  for (const s of TL.shots) {
    if (t >= s.t0 && t < s.t1) { sid = s.id; break; }
  }
  const S = SHOTS[sid];
  const u = seg(t, S.t0, S.t1);

  // S01: STORAGE FULL (Wide room -> Storage Full -> Arif + Opening Narration -> Contact Dad)
  if (sid === 'S01') {
    if (t < EV.s01_storage_full) {
      R.drawArifRoom(ctx, { mode: 'night', fanAngle, curtainSway });
      R.drawArif(ctx, { x: 740, y: 1020, scale: 1.0, pose: 'seated_bed', lightDir: 1, wardrobe: 'charcoal_tee', blink, lookY: 6, breath, holdingPhone: true });
    } else if (t < EV.s01_storage_full + 3.2) {
      R.drawArifRoom(ctx, { mode: 'night', fanAngle, curtainSway });
      withCam(lerp(1.0, 1.04, seg(t, EV.s01_storage_full, EV.s01_storage_full + 3.2)), 0, 0, () => {
        R.drawPhoneClose(ctx, { screen: 'storage_full', scale: 1.05, t });
      });
    } else if (t < EV.s01_dad_contact) {
      const k = smooth(seg(t, EV.s01_storage_full + 3.2, EV.s01_dad_contact));
      withCam(lerp(1.0, 1.04, k), 0, 0, () => {
        R.drawArifRoom(ctx, { mode: 'night', fanAngle, curtainSway });
        R.drawArif(ctx, { x: 1024, y: 1040, scale: 2.15, pose: 'closeup', lightDir: 1, wardrobe: 'charcoal_tee', blink, lookY: 6, browKnit: 0.35, mouthOpen: arifRms, breath });
      });
    } else {
      R.drawArifRoom(ctx, { mode: 'night', fanAngle, curtainSway });
      R.drawPhoneClose(ctx, { screen: 'almost_call', scale: 1.06, t });
    }
  }

  // S02: DELETING EVERYTHING EXCEPT DAD
  else if (sid === 'S02') {
    R.drawArifRoom(ctx, { mode: 'night', fanAngle, curtainSway });
    let sc = 'del_game';
    if (t >= EV.s02_chats) sc = 'del_chats';
    else if (t >= EV.s02_videos) sc = 'del_videos';
    else if (t >= EV.s02_screens) sc = 'del_screens';
    const tap = Math.max(0, Math.sin(t * 7));
    R.drawPhoneClose(ctx, { screen: sc, scale: 1.06, thumbX: 195, thumbY: lerp(-240, -180, tap), thumbPress: tap * 0.8, t });
  }

  // S03: HIS FATHER'S PHOTOGRAPHS
  else if (sid === 'S03') {
    R.drawArifRoom(ctx, { mode: 'night', fanAngle, curtainSway });
    if (t < EV.s03_window_breath - 1.2) {
      withCam(lerp(1.0, 1.04, u), 0, 0, () => {
        R.drawPhoneClose(ctx, { screen: 'father_photos', scale: 1.08, thumbX: 110, thumbY: 120, thumbPress: 0.35, t });
      });
    } else {
      const lookWin = smooth(seg(t, EV.s03_window_breath, S.t1));
      R.drawArif(ctx, {
        x: 1024, y: 1040, scale: 2.25, wardrobe: 'charcoal_tee',
        blink, lookX: lookWin * 7, lookY: lerp(6, 0, lookWin),
        smile: (1 - lookWin) * 0.45, mouthOpen: arifRms, breath,
      });
    }
  }

  // S04: THE CONTACT CALLED DAD
  else if (sid === 'S04') {
    R.drawArifRoom(ctx, { mode: 'night', fanAngle, curtainSway });
    withCam(lerp(1.0, 1.05, smooth(u)), 0, 0, () => {
      const hover = Math.sin(t * 5) * 16;
      R.drawPhoneClose(ctx, {
        screen: 'contact_dad', scale: 1.12,
        thumbX: 120 + hover * 0.4, thumbY: 140 + hover, thumbPress: 0.25, t,
      });
    });
  }

  // S05: HIS FATHER'S VOICE (Emotional center — NO MUSIC — tear -> "I can't." -> Cancel -> Fade to black)
  else if (sid === 'S05') {
    R.drawArifRoom(ctx, { mode: 'night', fanAngle, curtainSway });
    if (t < EV.s05_voicemail_end) {
      // Voicemail playing + Arif's stunned reaction
      R.drawArif(ctx, {
        x: 1024, y: 1060, scale: 2.45, wardrobe: 'charcoal_tee',
        lookY: 5, browRaise: 0.45, browKnit: 0.35, wetGloss: 0.65,
        mouthOpen: 0.16, breath: breath * 0.3,
      });
    } else if (t < EV.s05_tear_drop + 0.6) {
      // Tear forming & rolling down right cheek
      const tearProg = smooth(seg(t, EV.s05_voicemail_end + 0.3, EV.s05_tear_drop));
      R.drawArif(ctx, {
        x: 1024, y: 1060, scale: 2.52, wardrobe: 'charcoal_tee',
        lookY: 6, browKnit: 0.72, wetGloss: 0.95, tearR: tearProg, breath: breath * 0.4,
      });
    } else if (t < EV.s05_phone_chest) {
      // Macro tear drop on Delete -> thumb curves to Cancel ("I can't.")
      const cancelK = smooth(seg(t, EV.s05_cancel_tap - 0.35, EV.s05_cancel_tap));
      R.drawPhoneClose(ctx, {
        screen: 'voicemail', scale: 1.18, waveAmp: 0,
        tearDrop: 1.0, cancelPress: t >= EV.s05_cancel_tap ? 1.0 : 0,
        thumbX: lerp(90, 40, cancelK), thumbY: lerp(150, 260, cancelK), thumbPress: t >= EV.s05_cancel_tap ? 0.9 : 0.3, t,
      });
    } else {
      // Pull-back: Arif holds phone close, eyes closed, shoulders dropped
      const pb = smooth(seg(t, EV.s05_phone_chest, S.t1));
      withCam(lerp(1.12, 0.98, pb), 0, 0, () => {
        R.drawArifRoom(ctx, { mode: 'night', fanAngle, curtainSway });
        R.drawArif(ctx, {
          x: 780, y: 1140, scale: 1.35, wardrobe: 'charcoal_tee',
          eyesClosed: 1.0, shoulderDrop: 0.9, browKnit: 0.55, holdingPhone: true, breath,
        });
      });
    }
  }

  // ANIMATED TITLE SEQUENCE (Post-S05: Hand-written brush-stroke "DAD'S NUMBER / A BIG BROTHER FILM")
  else if (sid === 'TITLE') {
    R.drawAnimatedTitle(ctx, t - S.t0, S.t1 - S.t0, t);
  }

  // S06: THE NEXT MORNING (Arif seated on bed -> stands -> walks on tiles with full legs & feet!)
  else if (sid === 'S06') {
    const track = smooth(u);
    withCam(lerp(1.04, 1.0, track), lerp(-30, 20, track), 0, () => {
      R.drawArifRoom(ctx, { mode: 'morning', fanAngle, curtainSway });
      R.drawArif(ctx, {
        x: lerp(720, 960, track), y: lerp(1020, 980, track), scale: 1.0,
        pose: track < 0.45 ? 'seated_bed' : 'walking', walkPhase: t * 6.0, lightDir: 1,
        wardrobe: 'charcoal_tee', nightMode: false, blink, smile: 0.25, breath,
      });
    });
  }

  // S07: DHAKA IS AWAKE
  else if (sid === 'S07') {
    R.drawDhakaStreet(ctx, t);
    const walkBob = Math.abs(Math.sin(t * 7.5)) * 12;
    R.drawArif(ctx, {
      x: lerp(640, 1180, u), y: 1020 - walkBob, scale: 1.0,
      pose: 'walking', walkPhase: t * 7.5, lightDir: 1,
      wardrobe: 'blue_shirt', nightMode: false, backpack: true, blink, lookX: 4, lookY: 0, breath,
    });
  }

  // S08: THE BUS RIDE
  else if (sid === 'S08') {
    R.drawBusInterior(ctx, t);
    R.drawArif(ctx, {
      x: 680, y: 1140 + Math.sin(t * 24) * 3.5, scale: 1.45,
      pose: 'seated_desk', lightDir: 1,
      wardrobe: 'blue_shirt', nightMode: false, backpack: true, holdingPhone: true,
      blink, lookX: 4, lookY: 2, breath,
    });
  }

  // S09: ARIF'S WORKPLACE (Seated BEHIND foreground wooden desk with arms, hands, monitor & shadows!)
  else if (sid === 'S09') {
    R.drawOfficeBack(ctx, false);
    if (t < EV.s09_almost_call) {
      R.drawArif(ctx, {
        x: 740, y: 1090, scale: 1.38, pose: 'seated_desk', lightDir: 1,
        wardrobe: 'blue_shirt', nightMode: false,
        smile: 0.65, lookX: 5, lookY: -1, mouthOpen: arifRms, blink, breath,
      });
      R.drawColleague(ctx, { x: 1380, y: 1060, scale: 1.36, pose: 'standing_side', lightDir: -1, shirt: '#5E6E82', shirtShade: '#3D4B5C', smile: 0.6, mouthOpen: t < EV.s09_almost_call - 1.2 ? 0.35 : 0 });
      R.drawOfficeDeskFront(ctx, false);
    } else {
      R.drawOfficeDeskFront(ctx, false);
      const k = smooth(seg(t, EV.s09_almost_call, S.t1));
      R.drawPhoneClose(ctx, {
        screen: 'almost_call', scale: 1.05,
        thumbX: lerp(140, 185, k), thumbY: lerp(210, 290, k), thumbPress: 0.25 * (1 - k), t,
      });
    }
  }

  // S10: ANOTHER DAY, ANOTHER HOPE (Interview — both seated BEHIND foreground desk!)
  else if (sid === 'S10') {
    R.drawOfficeBack(ctx, true);
    R.drawArif(ctx, {
      x: 740, y: 1090, scale: 1.38, pose: 'seated_desk', lightDir: 1,
      wardrobe: 'office_shirt', nightMode: false,
      lookX: 5, lookY: 0, mouthOpen: arifRms, smile: 0.2, blink, breath,
    });
    R.drawColleague(ctx, { x: 1380, y: 1080, scale: 1.36, pose: 'seated_desk', lightDir: -1, shirt: '#4B525C', shirtShade: '#30363E', glasses: true, smile: 0.25 });
    R.drawOfficeDeskFront(ctx, true);
  }

  // S11: THE REJECTION
  else if (sid === 'S11') {
    R.drawArifRoom(ctx, { mode: 'evening', fanAngle, curtainSway });
    if (t < EV.s11_almost_call) {
      R.drawPhoneClose(ctx, { screen: 'rejection', scale: 1.06, t });
    } else {
      R.drawArif(ctx, {
        x: 1024, y: 1040, scale: 2.10, pose: 'closeup', lightDir: 1,
        wardrobe: 'office_shirt', nightMode: true,
        lookY: 5, browKnit: 0.55, wetGloss: 0.6, shoulderDrop: 0.75, mouthOpen: arifRms, breath,
      });
    }
  }

  // S12: EID MORNING (Arif full seated body on bed in cream Panjabi + golden sunbeams!)
  else if (sid === 'S12') {
    const dolly = smooth(seg(t, EV.s12_open_dad, S.t1));
    withCam(lerp(1.0, 1.12, dolly), 0, lerp(0, -30, dolly), () => {
      R.drawArifRoom(ctx, { mode: 'eid', fanAngle, curtainSway });
      if (t < EV.s12_answer) {
        R.drawPhoneClose(ctx, { screen: 'incoming_ma', scale: 1.02, t });
      } else {
        const warmSmile = smooth(seg(t, EV.s12_warm_note, S.t1));
        R.drawArif(ctx, {
          x: 780, y: 1020, scale: 1.05, pose: 'seated_bed', lightDir: 1,
          wardrobe: 'cream_panjabi', nightMode: false,
          phoneAtEar: true, eyesClosed: warmSmile * 0.45,
          smile: lerp(0.25, 0.72, warmSmile), wetGloss: 0.45,
          mouthOpen: arifRms, blink, breath,
        });
      }
    });
  }

  // S13: CHANGING THE NAME ("Dad" -> "Dad — Home" + minimal house icon)
  else if (sid === 'S13') {
    R.drawArifRoom(ctx, { mode: 'night', fanAngle, curtainSway, peaceful: true });
    if (t < EV.s13_edit_start) {
      R.drawArif(ctx, { x: 740, y: 1020, scale: 1.0, pose: 'seated_bed', lightDir: 1, wardrobe: 'charcoal_tee', blink, smile: 0.35, holdingPhone: true, warmth: 0.6, breath });
    } else {
      const tp = seg(t, EV.s13_type_home, EV.s13_house_icon);
      const typedChars = Math.min(4, Math.floor(tp * 4.99));
      const house = smooth(seg(t, EV.s13_house_icon, EV.s13_house_icon + 0.5));
      const warmth = smooth(seg(t, EV.s13_type_home, EV.s13_save_chime));
      R.drawPhoneClose(ctx, {
        screen: t >= EV.s13_save_chime ? 'pillow_home' : 'rename_home',
        scale: 1.08, typedChars, houseIcon: house, warmth,
        thumbX: t >= EV.s13_save_chime ? null : 120, thumbY: 320, thumbPress: 0.45, t,
      });
    }
  }

  // S14: FINAL SHOT
  else {
    R.drawArifRoom(ctx, { mode: 'night', fanAngle, curtainSway, peaceful: true });
    if (t < EV.s14_rack_focus) {
      R.drawArif(ctx, {
        x: 680, y: 1180, scale: 1.32, pose: 'lying', lightDir: 1, wardrobe: 'charcoal_tee',
        eyesClosed: 0.9, smile: 0.45, warmth: 1.0, breath,
      });
      R.drawPhoneClose(ctx, { cx: 1380, cy: 1220, scale: 0.56, screen: 'pillow_home', typedChars: 4, houseIcon: 1.0, warmth: 1.0, t });
    } else {
      ctx.save(); ctx.filter = 'blur(10px)';
      R.drawArif(ctx, {
        x: 540, y: 1020, scale: 1.22, pose: 'lying', lightDir: 1, wardrobe: 'charcoal_tee',
        eyesClosed: 1.0, smile: 0.4, warmth: 1.0, breath,
      });
      ctx.restore();
      R.drawPhoneClose(ctx, { cx: 1024, cy: 1040, scale: 1.08, screen: 'pillow_home', typedChars: 4, houseIcon: 1.0, warmth: 1.0, t });
    }
  }

  // Clean fade-to-black transitions (S05 -> TITLE, TITLE -> S06, and final S14 fade to black)
  let veil = 0;
  if (sid === 'S05' && t > S.t1 - 0.85) veil = Math.max(veil, smooth(seg(t, S.t1 - 0.85, S.t1)));
  if (sid === 'S06' && t < S.t0 + 0.65) veil = Math.max(veil, 1 - smooth(seg(t, S.t0, S.t0 + 0.65)));
  if (sid === 'S14' && t >= EV.s14_fade_out) veil = Math.max(veil, smooth(seg(t, EV.s14_fade_out, DUR)));
  veilEl.style.opacity = veil.toFixed(3);

  updateCaptions(t);
};

// Cover Renderer (1:1 2048x2048 — Dad — Home warm pillow glow + signature brush title)
window.renderCover = function renderCover() {
  window.render(EV.s14_rack_focus + 0.5);
  capEl.style.opacity = '0';
  veilEl.style.opacity = '0';
  // Clean Big Brother title stamp at top of square cover
  ctx.save();
  ctx.fillStyle = '#FFF5E4';
  ctx.strokeStyle = '#1C120F';
  ctx.lineWidth = 18;
  ctx.font = '900 132px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.strokeText("DAD'S NUMBER", 1024, 240);
  ctx.fillText("DAD'S NUMBER", 1024, 240);
  ctx.restore();
};

window.READY = true;
