# Visual review for revision — 19 Nov 2026

Reviewed all five reference contact sheets, reference1 packaging/timeline reports, original review and2fps sheets, full-resolution original frames at5,13,28.5s, holder artwork, and nested-ending artwork.

## Caption direction

Reference1/3/4 use short phrase construction, hierarchy through scale/weight, one highlighted word, negative space and entrances led by spoken words. Adopt those principles without advertiser logos, arbitrary badges, UI counters, emoji or unrelated objects. Reference5 uses an expressive frame reveal: character motion carries personality more effectively than additional overlays.

Use one heavy sans, natural case, cream words with one warm amber active keyword. Base76–88px in1080x1920, max width820px, right edge<=900px, x≈500. Keep groups2–4words, max2lines. Precompute group layout so arriving words never recenter previously visible words. Normal words reveal with3frame opacity/12px drift; accent words have one5frame overshoot to~107%, return to100%. No continuous wobble. Hold complete phrase briefly then clear it. Treat 'BILLIONS?!' as the only full stamp emphasis; quieter close-up delivery should stay small and steady.

Safe upper baseline y≈500–590 works in A/B, and y450–560 in D. At28.5s hero's head begins around730px and facial action spans950–1370px. A y1360 caption would overlap mouth/chest lettering; upper negative space is clearer. Raised hands at32.5s approach700px, so upper captions stay above them. For holder ending, put caption above phone around y360–420; use two short lines for 'needed more / friends.'

## Editing and continuity

- The original opens with0.167s of black and~1.25s monitor push. Start on already visible monitor image, remove unnecessary black if preserving timing allows; narrator reaction should have a moving visual within0.2s.
- Landing2.25 and phone impact10.75 should get short camera impulses only on actual contacts;4–6frames decay and no persistent shake. These actions are already readable; avoid hiding them with captions.
- Portal around21s is nearly full white for~0.5s in old sheet. Keep peak brief if grading can reduce it without losing the transition.
- Voice 'You see that?'17.85 and 'That's not a crowd'19.05 lead the actual crowd reveal around21s. Shift those later if the phrase timings can fit before25.25.
- Preserve quiet stare/smirk25.25–31s: it is the acting payoff. No number badges or extra callouts during facial transformation.
- Old nested move shows a large front-facing rectangular film insert against a tilted processor. Solve by using the same projective camera for both world artwork and processor footage. Begin processor quad full-frame, withdraw along its plane, then insert the whole motherboard shot into the person's phone screen.
- Ending can resolve the warm 'friends' punchline with the phone-holder smile. Keep moving film inside screen; final LED beep follows a clean cut to black.

## Art coordinates

Native nested-ending art768×1365. Existing processor quad is visually good:
TL(370,560),TR(551,639),BR(429,823),BL(230,732); normalized[.482,.410],[.718,.468],[.558,.603],[.299,.536].

Holder art768×1365. Approximate inner screen plane:
TL(230,374),TR(536,374),BR(536,1027),BL(230,1027); normalized[.2995,.2740],[.6979,.2740],[.6979,.7524],[.2995,.7524]. Apply rounded mask radius~28native px to preserve bezel.
