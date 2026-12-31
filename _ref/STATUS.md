# Reference capture status - https://www.casamomo.at/

Date: 2026-11-06. awwwards-mcp 1.18.0, launched through npx.

| Step | Status | Output |
|---|---|---|
| search_sites "Casa Momo" | done | site-details.md |
| get_site_details casa-momo | done, no palette or fonts (nominee) | site-details.md, awwwards-preview.png |
| analyze_stack | done | stack.json |
| capture_live_site desktop | done | capture-desktop.png |
| capture_live_site mobile | done | capture-mobile.png |
| analyze_page_structure desktop + mobile | done, not saved as a file (results in session) | motion-notes.md for tokens |
| analyze_scroll_map scrubProbe | done, only 2 CSS animations and no scrub curves (misses JS motion) | - |
| analyze_hover_census | done, 40 hover rules but 0 samples | - |
| record_site_motion desktop | done, generic sheet with 6 keyframes | motion-desktop.webm, motion-sheet/ |
| Custom DOM probes | done | motion-notes.md, probes/ |

## Section 1 (2026-11-06)
- Built: header over hero, Gloock title, GSAP intro, rolling labels. Gloock is scoped to the hero title.
- verify_build: 22/100 before and after (bands 0, motion 56). Whole-page metric, see final notes in session.
- Waiting for the user's "valide" before section 2.
- Open bug outside section 1: unit price in UnitCard overflows by 35px at 768px.

## Section 2 (2026-11-06)
- Built: Manifesto (components/Manifesto.tsx), new dictionary key home.manifesto, background F persienne to ground.
- verify_build: see session, whole-page metric. E (hero dimming) not built, to decide.
- Waiting for the user's "valide" before section 3.

## Section 3 (2026-11-06)
- Shutter mechanics kept as is. Title moved to Gloock 400, caption aligned on --page-margin.
- Waiting for the user's "valide" before section 4.
- Section 3 reworked on request: 3D scroll scene (rotating louvres, photo coming forward), track 300vh.
- Section 3 reworked on request: WebGL2 story gate, path, beach (lib/webgl), track 500vh, no new dependency.
- Black band at the bottom of the canvas appears only in Playwright Chromium, not in real Chrome. Tool artefact.

## Redesign (2026-11-06)
- Shutter removed. New palette on #8AD6D1, one type scale and one weight, no gradient, no orange, no beige.
- Licensed reference fonts replaced by Gloock and Hanken Grotesk.
- Rules enforced by e2e/design-system.spec.ts on 6 routes.

## Typography (2026-11-06)
- Reference: kubehotel-saint-tropez.com, measured values in direction.md section 0.
- Titles use Italiana as a stand-in until the Saphion web licence and file arrive. Swap in app/[locale]/layout.tsx with next/font/local, weight 300, variable --font-title.
- Do not copy the font file from the reference site.
- MyFonts order received: Neo Saphion Light, desktop licence only. The EULA forbids installing the font on any server, so it is NOT in the project. A web licence is needed before integration.
- MyFonts web kit received: Neo Saphion Light integrated from app/fonts, Italiana removed. Keep the licence notice in globals.css and app/fonts.
- Header logo: public/brand/logo-pieds.svg, centred. Old logo.svg and logo-reversed.svg are unused.
- Site background changed to white. #8AD6D1 is now the highlight accent.
- Hero title replaced by the subtitle sentence; brand name stays in the logo and footer.

## Section 4 (2026-11-06)
- Built: right-aligned title, offset grid (Sapotille tall on the left, Maracudja and Carambole stacked on the right), parallax in components/UnitParallax.tsx from 768px, no parallax on phones or under reduced motion.
- introText removed from the home section, still used as the meta description. Price overflow at 768px fixed.
- e2e/units.spec.ts added. 97 e2e, 21 unit, tsc OK, lint 0 errors.
- Waiting for the user's "valide" before section 5.

## Header (2026-11-06)
- Language dropdown far left, logo centred, menu on the right: La plage (external link), Nos gîtes dropdown, Contact, Réserver. components/Dropdown.tsx replaces MobileMenu.tsx.
- Réserver replaces every availability label and leads to the contact form. Photos, Tarifs, Situation and Avis moved to the footer.
- Header now uses the page margin on every page. e2e/header.spec.ts added.

## Section 5 (2026-11-06)
- Built: text and included services on the left, garden flower photo on the right, full-screen height. No portrait of Marie-Claude yet.
- e2e/host.spec.ts added. 126 e2e, 21 unit, tsc OK, lint 0 errors.
- Waiting for the user's "valide" before section 6.

## Section 6 (2026-11-06)
- Built: right-aligned title, two offset quotes in Neo Saphion at the h4 size, link to all reviews. ReviewCard gets a `large` variant; /avis keeps body text.
- typographic() now replaces every apostrophe. e2e/reviews.spec.ts added.
- Waiting for the user's "valide" before section 7.

## Section 4 rework (2026-11-06)
- On request: Sapotille and Maracudja side by side with vertical photos (4:5), Carambole below with a full-width horizontal photo (2:1).
- Maracudja crop kept from the 1200x800 file, about 15% upscaled at 1440.

## Section 4 full-screen (2026-11-06)
- On request: photos cover the viewport, no margins. Two half-screen photos then one full-screen photo at 768px and up; three full-screen photos stacked on phones. Text sits on the photos.
- Plain black veil at 53%, chosen from measurements on the real photos: 0.50 gives 4.32:1, 0.55 gives 5.16:1 on the worst card. e2e/units.spec.ts measures 4.5:1 on screenshots.

## Section 4 hover (2026-11-06)
- On hover or keyboard focus, each photo fades to another photo of the same gîte (Sapotille bedroom, Maracudja bedroom, Carambole terrace). Not downloaded on touch screens. Contrast measured on these photos too.

## Section 4 name only (2026-11-06)
- Home photos show only the gîte name. Price and details stay on the "Autres gîtes" cards of the gîte pages.
- Veil stays at 53%: Maracudja's rail behind the name gives 4.18:1 at 50% and 4.67:1 at 53% at 1440. Without that rail, 45% would nearly hold everywhere.

## No garden (2026-11-06)
- User: there is no garden; those photos only present the website. Section 7 Jardin dropped. Photo alt and constant renamed.
- Still mentioning a garden, waiting for the user: content/units.ts (Carambole floor and description), noSeaView in the dictionaries, Monique's review.

## Section 3 parallax (2026-11-06)
- On request: single beach photo with parallax, 100svh, top-down reveal kept. components/BeachParallax.tsx, e2e/beach.spec.ts.
- WebGL story removed: PhotoStory, lib/webgl, story.spec, gate and path captions. Archive in _ref/archive/section-3-webgl.zip. Five WebGL unit tests went with it.
- Photo rights unverified: file name credits Guillaume Aricique, no metadata, no licence in the project. Must be cleared before going live.

## Section 8 (2026-11-06)
- Sections 3, 4 and 6 validated by the user.
- Built: closing block on #8AD6D1, title top left, Réserver and gallery link bottom right. Not on the dark green of the plan: it would merge with the footer.
- e2e/closing.spec.ts added. Waiting for the user's "valide" before the footer.

## Section 8 dropped, hero simplified (2026-11-06)
- On request: closing section removed, the page ends on the photo strip then the footer. Hero button and link removed to cut redundancy; Réserver lives in the header.

## Section 2 reveal (2026-11-06)
- On request: manifesto words start at 12% opacity and appear one by one with the scroll, with their highlight. Fully visible without JavaScript and under reduced motion.

## Section 9 (2026-11-06)
- Built: footer on the page margins, name at the largest title size (43px at 1440, not "very large": the type scale caps it), links and contact on the right half, rolling labels. e2e/footer.spec.ts added.
- All sections of the home page are done. Waiting for the user's "valide".

## Section 2 no highlight (2026-11-06)
- On request: teal background removed from the manifesto reveal. Opacity only.

## Footer logo (2026-11-06)
- On request: logo on the left at 192px, three times the header logo, replaces the name. Same on every page, since the footer is shared.

## Consistency pass (2026-11-06)
- Audit option A applied: inner pages on the page margin, shared spacing, square corners, 1px rules, one text colour. e2e/page-layout.spec.ts added.
- Still open from the audit: pricing table on phones, title hierarchy, off-scale text styles, small tap targets.

## Audit, second pass (2026-11-06)
- Pricing cards on phones, short contact title, price as information, two weights only, 24px targets. e2e/page-layout.spec.ts extended, design-system.spec.ts now allows weights 300 and 500 only.

## Footer 3D logo (2026-11-06)
- On request: 3D logo in the footer, ported from the supplied HTML to components/FooterLogo.tsx and lib/logo3d. New dependencies: three, @types/three. No CDN, no orbit controls, no toolbar.
- Lazy loaded near the footer, paused off screen, still under reduced motion, flat logo as fallback.

## Beach caption removed (2026-11-06)
- On request: no caption on the parallax photo. Footer logo: the live effect alone claims the canvas under Strict Mode.

## Hero greeting removed (2026-11-06)
- On request: "Bonjou !" removed. The hero now carries only the title; Réserver stays in the header.

## Section 2 pictures (2026-11-06)
- On request: starfish and shell enter from the sides with the scroll. Extracted from the supplied Canva SVGs to public/images/decor (WebP, 72 and 33 KB). Canva marks them as AI generated; the conversion drops that metadata.

## Footer sign-off removed (2026-11-06)
- On request: "Annou alé — on vous attend !" removed. The logo stands alone on the left.

## Section 4 title reveal (2026-11-06)
- On request: "Trois gîtes, une plage" reveals word by word with the scroll. revealWords in lib/motion.ts is shared with the manifesto; components/ScrollWords.tsx.

## No parallax, no transition (2026-11-06)
- All parallax removed on request: manifesto pictures, beach photo, gîte photos (UnitParallax). The beach is a plain photo, with no reveal.
- Rising tide, moving sea, water strips and tide outlines were built, then removed on request.
- Manifesto text and "Trois gîtes, une plage" centred on request, manifesto column capped at 48rem.
- On request: the gîtes section covers the sticky beach photo, which drifts slower. BeachParallax is back with this behaviour. .beach-stage limits the sticking to that one section.

## Hero after Hotel du Tasso (2026-11-06)
- On request, composition taken from hoteldutassosorrento.com (Awwwards nominee, slug hotel-du-tasso), own assets only: pale frame, white panel, small photo top left, tall video right, title bottom left, panel opening at the intro. Phone: full-screen video, centred title. No logo, copy, photo or font taken from it. No scroll-down button: the hero stays title-only.
- Header logo doubled to 128px on the hero only, back to 64px in the solid header and on the other pages.
- Section 3 photo replaced by chambre-balcon.webp (original 2026-10-14 53, Michel R. Photography) because the old beach photo had no licence. The old file remains in the git history.

## One day on the home page (2026-12-30)
- On request: the owner's new text and dawn photos, see plan-texte-journee.md. New sections: sunrise, lagoon, distances, night. The photo strip is gone.
- Replaces earlier decisions, agreed by the user: one hero photo without veil, ink title on the water, white header from the top, no doubled logo. "La plage" now leads to #plage.
- Confirmed by the owner (2026-12-30): all the photos belong to them, hero/plage.jpg included, and the drive times are right.
- Still to supply: sea view photo for Sapotille, sunset photo.
- e2e/journey.spec.ts added. Under heavy load, two contact page tests fail about 1 run in 4, before and after this change.

## The horizon section (2026-12-31)
- On request (a section nobody else could have): the far skyline seen from the beach, computed from elevation tiles (_ref/horizon/), with the sun at Sainte-Anne time and the section turning dark at night.
- Checked against outside references: sun position and sunrise/sunset against the astral library (lib/__tests__/sun.test.ts); the summit comes out at 1,447 m in the tiles for an official 1,467 m.
- Not proven: the overlay on the owner's photo was inconclusive (cloud on the summit, unknown lens). Someone on the beach with a compass should confirm the outline.

## The island map (2026-12-30)
- On request: a 3D relief map of Guadeloupe is the heart of "Depuis votre porte". It replaces the indented list and the horizon section (the owner did not recognise the horizon).
- Data in _ref/carte/: relief (Terrarium tiles, summit 90 m from the official Soufrière, 1,450 m for 1,467), imagery (Sentinel-2 composite of 184 passes, 20 m per pixel), places and routes (OpenStreetMap through Overture). _ref/carte/scripts/site.py writes public/map/ and content/map.ts.
- Retouched in the picture: the open sea is one flat colour, and the cloud-capped summit area of La Soufrière is filled in from its surroundings.
- Cards show only the owner's words and the road length measured on the route. The web facts gathered (_ref/carte/lieux.json, faits-verifies.json) could not be checked at their source from this session: none is displayed.
- The four Basse-Terre places show no duration: sources give about 90 min to La Soufrière against the owner's 50 min for Basse-Terre as a whole. Open: Cascade aux Écrevisses picnic area and bathing reported closed in 2026 (unverified); exact position of the house (estimated on the town beach).
- Not checked: frame rate on a real phone (tests ran on software rendering); route lengths against a route planner except Châteaux, Malendure and Soufrière (within 2%).
- Sharper ground (same day): the owner found the Sentinel picture blurred. The map now wears the IGN aerial photographs (BD ORTHO, Licence Ouverte, from data.geopf.fr): about 11 m per pixel for the archipelago in four quarters, 3.5 m in a 7 km patch around each place, loaded when the place is chosen. _ref/carte/scripts/ign.py and ign_site.py rebuild them. The open sea is still one flat colour; the Sentinel composite only supplies the water mask. The Soufrière summit is now a real photograph.
- Map first (same day): the owner found the list block heavier than the map. The map now fills the section on every screen; the places are one strip at its foot and the card of the chosen place sits over the map. Landscape redone by a 3D rendering pass: relief at 90 m (relief-1024.bin.gz, falls back to relief.bin), slope shading and occlusion baked from the elevation (terrain.jpg), sea shader driven by distance to the coast (coast.png), haze, ACES tone mapping. _ref/carte/scripts/terrain.py rebuilds the three files. The turquoise band is drawn from distance to the coast, not from real depths. Not measured: speed on a real phone or GPU.
- The dive (same day): on request, choosing a place now ends in a close view. After the flight along the road (scene.ts tells `onArrive`), lib/map3d/place.ts draws 2.4 km around the place at true scale: IGN RGE ALTI relief every 4.7 m (La Découverte reads 1,464 m; 1,467 official), IGN photograph at 0.8 m, the rest of the island around it, slow turn, drag to turn, pinch or Ctrl+wheel to come closer. content/close.ts holds the boxes and the named features (OpenStreetMap through Overture; one source for their positions). Summits show their altitude read on the relief. _ref/carte/scripts/lieu.py then lieu_fondu.py rebuild public/map/place/.
- Characteristics told on a click: six, each reported by two sites in _ref/carte/caracteristiques.json. That research could open no page (only search-result summaries), so the quotes are not checked at their source: to confirm with the owner. Not displayed: everything single-source or disputed, and access notices (Gosier bathing ban of 23 Jan 2026, Soufrière order of 22 Jul 2026 and works, Bains Jaunes refill, Écrevisses bathing ban) which the owner should check.
- Problem met: the coarse land stood above the fine relief at the edge of the square and one could see under it. Cause: single-sided coarse surface seen from below. Fix: within 600 m the coarse land comes down to the lowest fine altitude nearby, and walls close the rest.
- Card instead of the dive (same day): the owner asked for a small tourist card in place of the close view. Choosing a place still flies along the road; the card over the map shows a photograph, a short summary (content/placeCards.ts, FR/EN) and the time and road distance. The close view, its data (public/map/place) and its named features were removed. Photographs: see _ref/carte/photos.md — one from Wikimedia Commons (attribution owed, not displayed yet), eight temporary IGN aerial crops because Wikimedia refuses automated downloads without a contact address. The owner said not to worry about photo rights for now; to settle before going live. Summaries are written from the owner's text and the two-site facts of caracteristiques.json; "1 467 m" is the official altitude of La Soufrière.
- Link to the tourist board (same day): the card links to the page of the place on lesilesdeguadeloupe.com (content/placeCards.ts, `page`), opened in a new tab. Addresses come from a search engine only and were not opened: the site's robots.txt refuses Claude agents, so nothing was fetched from it and its pages are not embedded. French address found only for La Soufrière; the others point to the English page and say so. No page found for the Gosier islet and Malendure: no link there. To check by hand: that each of the seven links opens the right page.
- Phone card too tall (same day): the owner reported that the place card hid the map on a phone (photograph above the words: about half the view). Fix: under 768 px the photograph stands beside the words; the card takes 26 to 35 % of the view at 390x844 and the chosen place stays in sight.
- Phone card, second pass (same day): with the photograph beside the words the owner found it too small ("the photograph is the central element"). Now on phones the photograph is full width (2:1) with the name written on it and a cross to go back; the time line is hidden there (already in the strip). The card takes 34 to 40 % of the view at 390x844.
- Card above the map (same day): the owner asked for the card to stand above the map of the island so that the road stays visible. On phones the card and the map share one screen, card on top, map and strip below (no overlap). On wide screens the card sits in the upper left corner of the map; a road that runs west can still pass under it there.
- Photographer named on the card (2026-12-30, next session): the six Wikimedia Commons photographs carry a line in the upper left corner of the photograph ("Photo : KoS, CC BY-SA 3.0"), linked to their Commons page (content/placeCards.ts, `credit`). Author and licence are known for plage, pointe_chateaux and malendure; grande_vigie has the licence only; gosier and bains_jaunes say "Wikimedia Commons" until someone reads the author on the page. The three aerial crops stay credited under the map.
- Problem met: on phones the card slid 16 px right and down and was cut at the right edge. Cause: the card went from `position: static` to `relative` to hold the credit, which woke the `top` and `left` of the wide-screen rule. Fix: `top: 0; left: 0` in the phone rule; e2e/journey.spec.ts now checks the card spans 0 to 390.
- Problem met: `pnpm exec playwright test` fails with "Executable doesn't exist ... chromium_headless_shell-1254". Cause: the project's Playwright is newer than the browser installed in cloud sessions. Fix: `pnpm exec playwright test -c pw.local.config.ts ...` (uses /opt/pw-browsers/chromium and the software WebGL flags). Do not run `playwright install`.
- Problem met again: Wikimedia Commons answers 429 to the API and to downloads from a cloud session, even with the hosts allowed in the network settings (one try, generic client name). Cause: Wikimedia wants a contact address in the client name, which a session may not send. Fix: the owner sends the images in the conversation.
- lesilesdeguadeloupe.com: robots.txt read on 2026-12-30. It refuses ClaudeBot, anthropic-ai and Claude-Web; other clients are allowed. Nothing else was fetched; the seven links are still unopened.

## Photorealistic pass on the island map (2026-12-30)
- On request (the owner described a Google Earth look: 45 degree view, fine relief, cast shadows, real coastal depths, extruded towns).
- Done: relief, light and sea floor now come from the IGN RGE ALTI (data.geopf.fr, layer ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES, fetched at 4096 x 4096, about 22 m). _ref/carte/scripts/terrain.py rebuilds relief-1024.bin.gz (La Soufrière fine cell 1,464 m; 1,467 official), terrain-4096.jpg (slopes for the light, wide screens), terrain.jpg (same at 2048, phones), shade.jpg (cast shadows for a sun at azimuth 100) and coast.png (G = depth of the sea floor). Wide screens look down at 45 degrees (39 before). overview.jpg renewed.
- Measured against estimated: the sea floor is measured (Litto3D lidar inside the RGE ALTI) only in a band around the coasts, 3.7 % of the sea of the map, down to about 40 m. Elsewhere, and in most of the Grand Cul-de-Sac Marin where squares are missing, the depth is an estimate from the distance to the coast fitted on the measured band. The cast shadows are computed for one sun direction (azimuth 100); the real 8 o'clock sun swings about 20 degrees either side over the year.
- Not done, and why: extruded buildings and photogrammetric towns. At the closest view one pixel covers about 3 m, so a house is 2 to 4 pixels. The IGN also serves a surface model with roofs and trees for Guadeloupe (layer ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES.MNS, checked on Sainte-Anne: 68 m against 33 m for the ground): it would only show in a much closer view, like the dive that was removed. No open bathymetry beyond the coastal band was found on the allowed hosts (the Terrarium sea floor is too coarse).
- Phones still use the Terrarium relief (relief.bin, 180 m) with the IGN light and coast.
- Not checked: speed on a real phone or GPU (terrain-4096.jpg is 2.2 MB and one more texture is sampled); tests ran on software rendering.

## Roads, pins and the dusk trial (2026-12-30)
- Blue version (commit 4200547, kept so it can be brought back): blue road lines with a dropped shadow, white pins (inline SVG, components/IslandMap.tsx `Pin`) and frosted-glass name tags. The road lines already follow the real roads (OpenStreetMap through Overture, simplified to 30 m).
- Dusk trial, on request, on top of it: sun due west 10 degrees up (fixed, no longer the 8 o'clock sun of the day), shade-dusk.jpg for the cast shadows, darker sea, pale built ground glowing warm, golden road lines with a halo and short lights travelling along them, and a thin dashed arc from the house to each place. Pointing at a pin or at a name of the strip brightens its arc and writes the straight distance at its top ("42 km à vol d'oiseau", computed on the sphere). Arcs are hidden once a place is chosen: the flight looks along the arc and it crossed the screen as a vertical line.
- The town lights are guessed from the colour of the aerial photograph (pale, grey, low ground): beaches and bare rock near the sea glow too. Not real lighting data.
- Problem met: see-through lines showed a dot at every joint and added up on shared roads. Cause: each segment of a wide line is blended on its own. Fix: stencil, each pixel of a line drawn once (`once` in scene.ts; the renderer now asks for a stencil buffer).
- Problem met: with the traffic moving the map redraws all the time; under software rendering a second page starved and a capture script timed out. Fix: 30 pictures a second when only the traffic moves, nothing when the map is off screen or under reduced motion. Still to measure on a real phone: battery and heat.
- Design rules: no CSS gradient and no pill-shaped button are allowed (e2e/design-system.spec.ts), so the pin's volume is an SVG gradient inside the button and the glass tags are spans.
- Decision of the owner (2026-12-30): the dusk version is kept.

## The owner's text, checked line by line (2026-12-30)
- The owner gave the name: the residence is "Les Eaux Bleues". content/business.ts `name` changed (page titles, footer, logo alt, structured data). The logo picture still reads "Les Pieds dans l'eau" (header, footer, 3D logo): waiting for the owner's word on a new logo.
- Problem found: the owner's sentences for each place (content/distances.ts `text`) were computed but no longer shown since the place cards replaced the list; the cards showed only summaries written by a session. Fix: the owner's sentence is the first, bold line of the card (`.island-lead`), the summary follows. Some summaries now repeat it (Grande Vigie, Gosier): to tighten.
- Put back, in the owner's words: "La plage du bourg à Sainte-Anne est la plus belle plage de Guadeloupe" and the nautical base and Creole specialities (lagoon captions); "Climatisation, wifi, TV. Parking privé." (host section); "50 min" for the four Basse-Terre places in the strip (the owner confirmed the drive times; a session had hidden it because web sources give about 90 min to La Soufrière).
- Still not the owner's words: the site says "gîtes" where the text says "appartements" and "résidence"; "Chez Marie-Claude", "Tout moun byenvini", "Trois gîtes, une plage" and the three paragraphs of the Situation page are not in the text.
- "Gîtes" replaced by "appartements" in every text a visitor reads, FR and EN (2026-12-30, on request). Kept on purpose: guests' own words in two reviews, and the page addresses (/gites/...), so that shared links keep working.
- Logo "Les Eaux Bleues": three proposals by an art-director sub-agent in _ref/logo/ (planche.png, notes.md, gen.py rebuilds the SVGs). Letters are drawn outlines, no font embedded (the Neo Saphion web licence says nothing about logo use). Nothing is on the site yet: the owner chooses first. To foresee for proposal 1: it is 2.25 times wider than high (the header expects a square of 64 px), and lib/logo3d builds the 3D footer logo from the old drawing.
- Logo, round two (2026-12-30): the owner rejected round one ("pas au même niveau que celui qui est sur le site"). Cause found: the current logo is one seal (name on the arc), thin letters of the title face in a warm colour, a small human story, one device (what crosses the waterline changes colour), soft curves, one accent, and a warm area against a cool one; round one had none of these. Round two stays in that family: _ref/logo/tour-2/ (planche.png compares with the current logo; A = the feet kept, renamed, water in three blues; B = someone floating at sunrise; C = a tree frog at night). X and B are the real outlines of app/fonts/NeoSaphion-Light.woff2, like the letters of the current logo; the web licence notice is silent on logo use, to ask the vendor. Not on the site yet. Before the 3D footer logo: thick strokes (crest, ripples, B's arm, C's legs) must become closed shapes.
- Logo A chosen by the owner and put on the site (2026-12-30). Flat files renamed public/brand/logo-eaux-bleues.svg and -light.svg (copies of _ref/logo/tour-2/A.svg and A-dark.svg; gen.py there rebuilds them). Header, footer and their tests point to the new name. 3D footer logo: letters replaced in lib/logo3d/paths.ts (13 glyphs, scale 0.0445), water now turns blue then deep blue along two swaying lines in the shader (uWaterMid, uWaterDeep in shoreShader.ts, colours in palette.ts), two ripples moved to match the flat drawing. The fear that thick strokes would block the 3D version did not hold: the 3D logo already draws crest and ripples as tubes. Checked: 16 unit tests of lib/logo3d, 17 header and footer tests, pictures of header and turning footer logo (software rendering). Not checked: a real phone; the font licence for logo use (to ask the vendor). app/icon.svg (browser tab icon) is another drawing and was left as it is.


## The dive on a click (2026-12-30)
- On request: choosing a place no longer follows the road. The camera swings up above the place looking straight down (0.7 s), then falls on it (2.7 s) and pulls up at the last moment to a 45 degree view, 6 km away (8 km on upright screens). A slight shake (0.6 s) marks the stop, and the card fades in over 0.6 s. Coming back is a plain 1.4 s flight.
- Files: lib/map3d/dive.ts (all the curves, no three.js, 10 unit tests), lib/map3d/optics.ts (one full-screen pass: radial blur, red/blue fringes, dark corners, blue air, seven sheets of cloud at fixed heights, warm haze, circle of light on the ground), lib/map3d/scene.ts (flight), components/IslandMap.tsx and app/globals.css (card).
- "Sharp buildings" means the fine aerial patch. It loads from the click; when it is late the haze stays over the place, up to 1.5 s after the arrival.
- At rest the map is drawn straight on the canvas as before: pictures before and after the change are identical to the pixel (1440x900 and 390x844).
- The view turns by 60 degrees at most between the fall (north up) and the arrival, so the road may enter from the side. The other pins hide during the dive.
- Hint under the map changed because it was no longer true: "Choisissez un lieu : la carte y plonge." / "Choose a place: the map dives to it." The owner has not read it yet.
- To take pictures of a dive stopped half-way: with `next dev` only, `window.islandMap.hold(0.5)` then click a place; `hold(null)` lets go; `state()` says moving, held or resting. Pictures in _ref/carte/plongee/.
- Problem avoided: three.js leaves tone mapping and screen colours out of a render target, so the dive would have changed colours, blended the road lights differently and compiled every shader again at the click. Fix: the target carries `isXRRenderTarget`, the mark three.js uses for headsets, and `internalFormat: "RGBA8"`. This is an internal of three.js: compare the pictures again after an upgrade.
- Problem avoided: on a phone the card used to push the map down, so the dive would have been played under an empty band. Fix: the map keeps the full height, the card lies over its top, and the scene is told the height covered (`cover`) so that the place slides into the free part. The photograph is capped at 36 % of the screen height, or the card would hide the whole map on a phone held sideways.
- Problem met: on some phone sizes (360x640, 430x932, 667x375) the map disappeared once the card was shown, and the still picture showed instead. Cause: Chromium drops the canvas when a fully opaque element covers part of it (seen in the headless browser; the same scene came back when the card was hidden). Fix: the card stops at opacity 0.999. Checked at eight sizes.
- Not checked: speed on a real phone or GPU (software rendering only, a few pictures a second, so nobody has yet seen the movement run smoothly); Safari and Firefox. The arrival on La Soufrière is dark on its right side: the sun is low in the west and this slope is in the shade.
- Neighbours glide (2026-12-30, on request: "when two towns are side by side, no need to start the vertiginous fall again"). Resting on a place, choosing another one less than 10 km away (NEIGHBOUR_KM in lib/map3d/dive.ts) slides the camera low from one to the other in 1.4 s: no climb, no optics, no shake. With today's nine places that is exactly two pairs: beach and town, La Soufrière and Les Bains Jaunes (Malendure to the Écrevisses is 10.1 km, Gosier to the beach 11.4 km: they dive). A click made while a dive is still under way dives again. Checked: 11 unit tests of lib/map3d, tsc, lint, and pictures of Soufrière to Bains chauds on software rendering (no page error; a far place afterwards dives again). Not checked: the feel of the glide in real motion.

## Full-screen menu (2026-12-30)
- On request, layout and motion taken from the menu of artis.onform.studio (two phone videos, measured frame by frame), own content only: three columns edge to edge, one per gîte, alternate entrances from the top and the bottom, the hovered column widens to 2.2 shares and regains its colours. components/SiteMenu.tsx on a modal `<dialog>`. Phone layout (three stacked bands) is ours: the videos show none.
- The round button replaces the desktop links and the phone sheet. La plage and Contact moved to the foot of the menu, with Photos, Tarifs, Situation and Avis.
- The menu is the one place exempt from the design rules (navy #17203F, yellow pill, gradient veil, Figtree 500 to 800): e2e/design-system.spec.ts excludes its subtree only.
- Problem: `pnpm test:e2e` finds no browser. Cause: @playwright/test 1.65 wants a newer Chromium build than the cloud session has. Fix: a throwaway config with `executablePath: /opt/pw-browsers/chromium`, passed with `-c`; nothing changed in the repository.
- Problem: footer links stayed pale after opening. Cause: `:is()` raised the specificity and overrode the transition delays. Fix: `:where()`.
- Problem: with cacheComponents Next keeps the previous layout hidden in the DOM; a modal left open there would freeze the page. Fix: the component closes its dialog on cleanup.
- Flaky before this work, reproduced on the untouched code: design-system "has no orange or beige button" on /fr/contact, and footer "logo at three times its header size". Not fixed.
- Open: without JavaScript the menu does not open (the old `<details>` did). Not checked: Safari, Firefox, a real phone.


## Menu branch merged (2026-12-31)
- claude/sleepy-brown-100120 (full-screen menu) merged into claude/upbeat-edison-dbwr0o. From the menu branch: components/SiteMenu.tsx, its CSS and unit tests, its header e2e tests; HoverNav and the header dropdowns are gone (the language dropdown stays). From this branch: "Les Eaux Bleues" and its logo, "appartements", the white 80 px header everywhere, the new hero, "La plage" leading to `/{locale}#plage` (same tab, last of the old external link gone).
- Problem: conflicting header and hero tests described two different headers. Cause: the menu branch started from the older main, with a transparent header and a doubled logo on the hero. Fix: hero tests taken from this branch; header tests taken from the menu branch, then adapted. Removed on purpose: the tests of the old header (desktop links, sliding line, hover gallery, phone sheet, transparent hero header) and the external beach guide test. "rolls a navigation label" now tests the hero button.
- Problem: from the home page, "La plage" in the menu stopped short of the section when clicked in the first seconds after loading. Cause: components/HeroIntro.tsx calls `ScrollTrigger.refresh()` when the title intro ends, which cuts a smooth scroll in progress. Fix: `ScrollTrigger.refresh(true)`, which waits for the scroll to end. Tests for the beach link added in e2e/header.spec.ts (with and without motion).
- README.md still carried the old name: corrected.
- Checked: tsc, eslint on touched files, 9 component tests, 100 e2e tests (header, hero, design-system), pictures in _ref/menu/fusion-*.png. The other e2e files were not run. Not checked: Safari, Firefox, a real phone.

## The map joins the page (2026-12-31)
- On request: the owner found that the map and the rest of the interface were "two different worlds". The home page now darkens once: lagoon, host, reviews, map, night, footer. The texts are unchanged.
- Nightfall: components/Nightfall.tsx turns the scroll position into an "hour" (lib/nightfall.ts: white day, warm dusk, slate, the sea of the map, night) and writes `--page-ground`, `--page-ink` and `--page-line` on the body. The sections marked `.evening` and the footer read them; the header does not. Reduced motion changes nothing, since the colours follow the position only. Without JavaScript each section has a colour of its own (white, sea, night).
- The map has no edge: the canvas is see-through at its top and foot, so the page behind it always shows through with its own colour, also while night falls. At rest this is one flat sheet that multiplies the finished picture (`melt` in lib/map3d/scene.ts); during a dive the optics do it at the end of their pass (`EDGES` in lib/map3d/optics.ts). The canvas now starts 11.5rem above the view (`--rise` in globals.css), behind the title, so the fade hides nothing of the island. The camera is still set for the view alone: pins at the same place to the thousandth of a pixel as before, and the same map pixels outside pins and tags.
- The colour `--sea` (#072b4d) was measured on the canvas; #0e344a was only the colour of the sea in the aerial pictures, before light and tone mapping.
- The strip of places stands on the bare page, with the hairline of the reviews over each place. Tags, card and pins take the night blue, the pale gold and the lamp orange of the roads. The footer is night blue with gold ink on every page.
- The still picture (shown while loading and without WebGL) is now public/map/overview.webp, with see-through edges; overview.jpg is gone. If the look of the map changes, take it again on a plain #072b4d ground, without pins, and fade its four sides.
- Measured at rest at 1440 and 390 px: 0/255 of difference on each side of the top and foot of the canvas; at most 1.6/255 from one row of pixels to the next inside the fade. Lowest contrast of the ink over the map at rest: 6.1 (title), 11.2 (hint, strip, credits).
- Problem: dark ink fading into gold ink becomes unreadable half-way. Cause: both cross the brightness of the ground. Fix: the ink goes through black, then switches to white, then takes its gold; lib/__tests__/nightfall.test.ts holds 4.5:1 at every hour. The switch happens while the photograph of the shoes fills most of the screen.
- Problem: a first version showed a dark band at the foot of the new still. Cause: the picture was taken while the page was at its night colour, which showed through the canvas. Fix: a fixed ground during the capture.
- Problem: the fade over 9rem read as a band of mauve behind the title. Fix: a longer fade and more air above the title.
- Tests rewritten because the thing they described was replaced: order of the sections and colour of the night (journey), section before the host (host), colour of the footer (footer). Pictures: _ref/carte/fondu/.
- Not checked: a real phone, a real graphics card (the canvas is about a fifth taller, so a little more to draw), Safari, Firefox. On screens taller than wide (tablets) the switch of the ink can be seen, since the photograph does not fill them.

## The opening: the water, from the sky to the lagoon (2026-12-31)
- On request (a brief with seven steps): a new page, `/fr/descente` and `/en/descente`. The home page is untouched and nothing links to the new page yet: the owner decides whether it becomes the opening (then `proxy.ts` sends `/` to it).
- What it tells: sun on the sea, cloud, drop over Sainte-Anne, dawn on the beach, under the surface, the sand, the starfish. One thing stays at the centre and changes form. The owner asked that the sceneries be the site's photographs and that anything added be realistic: aerial pictures of the map (steps 0 to 2), `aube/paysage.jpg` (step 3), sand cut from `gallery/2026-12-29-2.jpg` (`public/images/descente/sable.jpg`), the shell and the starfish of `public/images/decor/`. The lagoon water, the clouds and the light are computed.
- Files: `lib/descent/timeline.ts` (the whole rhythm, no three.js, 7 unit tests), `lib/descent/shaders.ts`, `lib/descent/scene.ts`, `lib/descent/sound.ts` (seven ambiences made from filtered noise, no recording), `content/descent.ts` (texts FR and EN, colour of each apartment), `components/Descent.tsx`, `components/Arrival.tsx`, the `.descent` block at the end of `app/globals.css`, `e2e/descent.spec.ts`. New dependency: lenis. `components/Header.tsx` now exports `menuProps`, shared with the opening.
- One position p (0 to 6) drives everything. The scenery changes at the exact middle of a passage, when the cover (glare, cloud, shower, water surface, lifted sand, shaft of sun) is whole: `passageAt` in timeline.ts, held by a unit test.
- The way out: "Voir l'île" on the last step, 7 s up to the cloud, then the existing 3D map (`lib/map3d`, unchanged) with one pill per apartment. Choosing one dives on the beach while the apartment's colour fills the screen (4.6 s, 0.8 s under reduced motion), then the apartment page opens under that colour, which lifts in a second. The browser's back button returns to the island.
- Pictures of the 13 positions (each step and the middle of each passage): `_ref/descente/ordinateur.jpg` and `telephone.jpg`. To take them again: scroll, then wait until `data-p` on `.descent` has reached the position.
- Problem: after entering an apartment the header and footer of the site had disappeared. Cause: with cacheComponents Next keeps the page left behind hidden in the document, so `body:has(.descent)` stayed true. Fix: the rule asks for `.descent[data-live]`, a mark the component takes off when it is hidden.
- Problem: the apartment page arrived scrolled down. Cause: the tall page of the descent was still there under the map. Fix: the tall track exists only while the scroll drives the descent.
- Problem, cause not found: on a 390 px screen the apartment page moved down by the height of its photograph about 0.3 s after arriving. Held at its top for 0.7 s under the colour (`components/Arrival.tsx`).
- Problem: a black band across the sand. Cause: the crop went 16 px past the bottom of the photograph. Problem: every text dark. Cause: a scripted CSS edit cut a selector in two; read the diff after a scripted edit.
- Problem: the aerial picture was coarse at the top of step 2. Cause: the look reached beyond the fine patch of the beach (7.2 km). Fix: lower and steeper (3.4 km, 1.15 rad), so the whole screen stays inside the patch.
- Capture scripts under software rendering: a screenshot takes seconds, so times measured around screenshots are wrong. Durations were measured inside the page (rise 8.1 s with the map's loading, colour 4.6 s to 5.2 s).
- Checked: tsc, eslint, 16 unit tests, e2e descent, header, units and design-system (107 of 108; the one failure is the flaky /fr/contact test already noted above), 26 pictures looked at one by one, the reminder, a jump of the whole page (the position never passed 0.5 step a second), the rail, the drag, reduced motion, the still pictures without WebGL.
- Not checked: a real graphics card, a real phone, Safari, Firefox (so nobody has seen the movement run smoothly); the sound has not been heard by anyone; the feel of Lenis.
- For the owner to decide or correct: the texts (written by a session, none are the owner's words); the three apartment colours (`unitColours`, chosen by a session); whether this page replaces the home page. The shell and the starfish are the pictures already on the site, which Canva marks as AI generated.
- Weak points seen in the pictures: what passes close by (wisps, rain, bubbles) is very faint; the cloud of step 1 reads as a pale mass more than a shape; in the middle of the last two passages both forms show at once while one gives way to the other.

## The opening, second pass (2026-12-31, later)
- Owner's remarks 1 to 4 of the handoff are done. After the starfish: a "Voir l'île" button under it, and scrolling on leaves for the island (`TAIL`, `EXIT` in timeline.ts; a visitor who threw the page to its end is put back on the starfish first). Sound: removed entirely (`lib/descent/sound.ts` deleted, no choice, no pill) — the owner has not yet confirmed "no sound at all". First paint: the card shows the scene's own first frame, in the HTML (`public/images/descente/ouverture.jpg` and `-portrait.jpg`, taken from the canvas at p = 0); the gathering and its counter are gone, the card fades over the live scene. Text: one short sentence per step at 5.625rem (4.6875rem on a phone), `.descent-line`; it only shrinks on a screen too low (12.5svh, 9svh). The sentences were rewritten by the session to fit: for the owner to reread.
- Checked: tsc, eslint, 8 unit tests, 3 e2e tests of the page, pictures of the 7 steps at 1440x900 and 390x844 and of the first paint without JavaScript.
- Seen, not fixed: on a phone the sun's ring passes behind the small label of step 0 (three lines of text). The fix belongs to the scene (raise the centre on portrait screens).
- Problem: a picture added to `public/` answered 404. Cause: `next start` lists `public/` when it starts; and a second `pnpm start` had failed on the busy port, so the old server was still answering. Fix: stop the `next-server` process by its id (`pgrep -af next`), then start again.
- Problem: a scripted edit stopped half-way and left some files changed and others not. Cause: an anchor text present twice, and positions kept from before an earlier replacement. Fix: check `git status` after a scripted edit, assert each anchor is unique.
- Owner's new remark (2026-12-31), his words: "La bulle est ringarde. Cela manque de profondeur dans le message que nous essayons de transmettre." Not treated yet: the message has to be decided with him before the chain of screens is redrawn.

## The opening, third pass: a day at Sainte-Anne in the owner's words (2026-12-31)
- The owner: "La bulle est ringarde. Cela manque de profondeur dans le message." He then gave the message (his whole value proposition, "Directement sur la plus belle plage de l'île") and 20 photographs "pour intégrer dans notre plan actuel comme matériel".
- What the page is now: 11 steps. Two from the air (the islands, then the town beach of Sainte-Anne), then nine photographs of a day (morning, lagoon, beach, water sports, restaurants, market, the lane to the house, sunset on Basse-Terre, night). No sphere, no drop, no shell, no starfish, no ring, no particles: the only thing computed is the flash of sun on the first step, the clouds, and the night (the terrace photograph with its light taken away). Two photographs melt into each other from the top of the frame down while the eye keeps moving in (`SHOTS`, `ZOOM`, `PUSH` in scene.ts; `shot()` in shaders.ts). The last step gives way to the island at dusk without flying back up.
- The sentences are cut from the owner's text (`content/descent.ts`), the English ones are the session's. The card's second line ("Du ciel jusqu'à votre porte, puis une journée à Sainte-Anne.") is the session's.
- The photographs: `public/images/descente/*.jpg`, 1600 px. Six come from the owner's 20 (kept whole in `_ref/descente/materiel/`); their origin and licence are NOT known, several look like stock pictures, some show bathers. One (the "Sainte-Anne" sign) carried a Dreamstime free-trial watermark and was not kept. They are on the branch preview because the owner asked to see them in the page; do not merge to main before he says where they come from.
- Problem: from the air, step 1 showed only inland hills, no beach. Cause: the home point is under the eye, and the eye looks ahead of its feet (height / tan(pitch), 1.5 km north). Fix: `uAim` moves the ground so that the beach is where the eye looks.
- Problem: on a phone "Directement" and "Langoustes," were wider than the screen at 4.6875rem. Fix: a sentence whose widest word overflows is brought down to the size that holds it (measured in `Descent.tsx`); the others keep the full size.
- Rhythm: `MOVE` 1.3, `HOLD` 0.7, page of 22.2 screens.
- Checked: tsc, eslint, 8 unit tests, 3 e2e tests, pictures of the 11 steps and of 3 dissolves at 1440x900 and 390x844 (`_ref/descente/ordinateur.jpg`, `telephone.jpg`), three steps at 360x740.
- Not checked: a real graphics card or phone (smoothness never measured); the stills page without WebGL; reduced motion; the English page; the return from an apartment.
- Weak points seen: the dissolve shows both pictures at once for a moment (double exposure); the night is a darkened day picture; 11 full textures are loaded before the start button wakes (about 3 MB).

## The opening, fourth pass: the four paths never checked (2026-12-31, new session)
- Checked on the built site (software rendering): the stills page without WebGL at 1440 and 390 px (11 sections, 11 pictures answer 200, site header hidden); reduced motion in French (steps 0, 4, 8, 10, island, apartment in 0.9 s, back); `/en/descente` at 1440 and 390 px (card, the same steps, island, apartment, back). No page error in any run. After the browser's back button: phase `map`, apartments offered, no colour left on screen, header hidden. Pictures: `_ref/descente/verifs-telephone.jpg`.
- Problem: without WebGL on a phone, three sentences ran past the right edge ("Langoustes,", "Directement", "grenouilles."). Cause: the rule that brings down a sentence with a word wider than the screen measured only the one moving sentence, not the eleven of the stills page. Fix: the same measure on every `.descent-line` when the phase is `stills` (`components/Descent.tsx`). Checked at 390 and 360 px: none overflows.
- Seen, left as is: in English, step 0 reads "Résidence Les Eaux Bleues." (the name, not translated).
- Still not checked: a real graphics card, a real phone, Safari, Firefox.

## The opening, fifth pass: the descent comes down on the island's own map (2026-12-31)
- The owner: "tire parti de la carte qui existe déjà. enlève la bulle et le nuage au centre de l'écran pendant la descente vertigineuse, les coquillages dans l'eau. c'est ringard." What he saw as a bubble was the flash of sun on the first step, the cloud was the cover between the two aerial steps, the "shells in the water" most likely the white cloud flecks over the sea (interpretation of the session).
- What changed: the two aerial steps are no longer a shader of their own. The existing 3D map (`lib/map3d`, dusk, relief, golden roads) is built before "Commencer" and shows under the photographs; the scroll leads its dive from the whole island to the beach of Sainte-Anne (`scrub(id, share)` in `lib/map3d/scene.ts`: the path of the normal dive, without optics or ring). Then the first photograph fades in over the map (`landingAt`, p from 1.3 to 1.7) and the map sleeps (`sleep`). At the end the night gives way to the same map, already built: no wait.
- Removed: the sun flash, every cloud, the white cover, the aerial shader (`lib/descent/shaders.ts` keeps only the photographs), `distanceAt`, `pitchAt`, `passageAt`.
- `ouverture.jpg` and `ouverture-portrait.jpg` retaken from the map at rest (script: hide everything but `.descent-map`, reduced motion, 1920x1200 and 390x844 at 2x).
- Problem: on a phone the map stayed still during the whole fall. Cause: `sleep(false)` was called at every picture and reset the map's clock (`previous`) each time, so the 30-pictures-a-second throttle of a settled map never let a frame through. Fix: `sleep` does nothing unless the state changes.
- Checked: tsc, eslint, 7 unit tests, 3 e2e tests of the page, pictures at p = 0, 0.3, 0.6, 0.85, 1, 1.5, 2 at 1440x900 and 390x844 (`_ref/descente/carte-ordinateur.jpg`, `carte-telephone.jpg`), the card, the way out to the island, entering an apartment, the return, "Revoir la descente". No page error.
- Not checked: the home page map after the two additions to its scene (they are inert unless called); reduced motion and the stills page on this version; a real graphics card or phone.
- Weak points seen: the card's picture is cropped a little tighter than the live map on a 1440x900 screen, so the island steps back slightly when the card leaves; the map is at dusk and the next picture is the morning; from p = 1 to 1.3 nothing moves.

## The opening: a film of Sainte-Anne after the landing (2026-12-31)
- The owner: after the dive, a video made with Google Veo from his photographs, joined to the landing without a cut, "une transition digne d'une scène cinématique"; a screenwriter writes the prompt. Done: `_ref/descente/veo/scenario.md` (five shots of about 8 s, each starting on the last frame of the one before; prompts in English), the exact last frame of the map as Veo's start image (`depart-16x9.png`, `depart-9x16.png`) and the four end frames cropped (`fin-16x9/`, `fin-9x16/`). The session cannot run Veo: the owner generates. The page is not changed yet: the video slot is built when a first take exists.
- Problem: the first export of the start frame showed the whole archipelago from above. Cause: the capture script hid `.descent-track` with `display: none`, the page lost its height, the scroll went back to 0 and the map climbed again. Fix: hide with `visibility`, and keep the track.
- To take the start frames again (if the dive's end pose changes): scroll to 2.25 screens, wait for `data-p` = 1, hide everything but `.descent-map` and `.descent-track`, 1920x1080 and 540x960 at 2x.
- Open: `nuit.jpg` is a day picture, so the night of the film has no end frame; which Veo tool the owner has; whether the film replaces the nine photograph screens; the licence of the photographs (they would be fed to Veo).

## The opening: the photographs play by themselves, like a film (2026-12-31)
- The owner, after reading the Veo plan: "nous voulons des vraies vidéos, pas des vidéos IA. Nous voulons créer une scène en collant les photos." He chose "film monté": his photographs as they are, one after the other, with a slow move of the eye and a careful passage. The Veo plan (`_ref/descente/veo/`) is therefore ABANDONED; it is kept only as a record. No generated image anywhere.
- What changed: from the landing on (the stop of step 1), the page scrolls by itself (`filmSpeed` in timeline.ts, driven in the tick of `components/Descent.tsx` through Lenis): 2.8 s for a passage, then a stop long enough to read the sentence (3 s plus a third of a second a word). A hand on the page (wheel, touch, arrow keys, the rail) holds the film for 4 s, then it goes on from where the visitor is. A "Pause / Lecture" pill shows during the film. It stops on the night, where "Voir l'île" waits. No film under reduced motion (no Lenis there): the visitor scrolls.
- The passage between two photographs is now a plain dissolve, even over the whole frame and shorter (0.36 to 0.64 of the passage), instead of the wipe from the top that left two half pictures. While the first photograph comes over the map, the map keeps coming down (`fallAt` goes past 1, `scrub` brings the eye closer), so nothing stands still any more.
- Measured under software rendering: from the landing to the night in about 75 s on a 1440x900 screen, 64 s from step 5.5 on a phone; a real graphics card will be closer to the 6 s a photograph that the numbers give.
- Trap for capture scripts: after the film has moved the page (Lenis `scrollTo` immediate), a bare `window.scrollTo` from a script is ignored; the wheel (`page.mouse.wheel`) and the rail work, as for a real visitor.
- Checked: tsc, eslint, 8 unit tests, 3 e2e tests, the film from the landing to the night on both sizes, pause and play, the wheel going back up, the rail, pictures (`_ref/descente/film-ordinateur.jpg`).
- Not checked: reduced motion and the stills page on this version; a touch gesture on a real phone; the feel of the pace on a real graphics card.

## The opening: the map faces the visitor, and the rush of the fall is back (2026-12-31)
- The owner: "la carte doit être centrée et positionnée de face à l'utilisateur", then "remets l'effet de la chute vertigineuse".
- Facing: `createMapScene({ isFacing: true })`, asked by the opening only (the home page map keeps its 45° view). The whole island is seen from straight above, north up, centred in the whole canvas (nothing kept free at the foot; `overview.top` cancels the usual shift). `ouverture.jpg` and `ouverture-portrait.jpg` retaken.
- The rush: during the fall led by the scroll, the optics of the map's own dive come back (blur from the centre, fringe, dark edges, blue air, haze), multiplied by how fast the hand moves (`SCRUB_PACE`, share of the fall a second), so they clear as soon as the fall stops. Still no cloud and no ring of light.
- Checked: tsc, eslint, pictures of the fall at 1440x900 and 390x844 (`_ref/descente/chute-ordinateur.jpg`, `chute-telephone.jpg`). The e2e tests were not run again (what they hold did not change).
- Seen: on a phone the centred island passes behind the first sentence (the south of Basse-Terre). The blur was only seen under software rendering; its cost on a real phone is not measured.

## The opening: a hero photograph, the fall on the first scroll, then the film (2026-12-31)
- The owner: "L'hero affichera une photo. Dès que l'utilisateur scrollera vers le bas il sera immédiatement entraîné dans la descente vertigineuse et atterrira sur la location des Eaux Bleues. Ensuite la vidéo prendra le relais. Essayons cela et au fur et à mesure j'apporterai des suggestions."
- Done: the card shows the site's hero photograph (`/images/hero/plage.jpg`) with the title; its button now reads "Défilez pour continuer". The first move down (wheel, swipe up, arrow/page/space, or the button) starts the descent; a move made before the scene is ready is remembered. From there the page scrolls by itself: 0.3 s for the still start, 3.4 s of fall to the landing (`FILM_LEAD`, `FILM_FALL` in timeline.ts), then the film of photographs as before. During the fall a wheel or a finger does not hold the film; afterwards it holds it 4 s.
- Lenis is removed (dependency too). Cause: the film and Lenis both wrote the scroll position, and a jump of the page was lost. The position shown already follows the scroll gently (`follow`), so the picture stays smooth with the plain page scroll.
- Problem: a script's `window.scrollTo(0, y)` did nothing during the film. Cause: the site sets `scroll-behavior: smooth`, and every picture the film writes an instant scroll, which cancels a smooth scroll before it has moved. Fix for scripts and tests: `window.scrollTo({ top, behavior: "instant" })`, or the wheel. For visitors: the wheel, a finger and keys are instant; the rail tells the film to wait; a move of the page that the film did not make and that no input explains (the scroll bar) makes the film give way for 4 s, also during the fall.
- Measured under software rendering: hero to landing in about 4 s on a 390 px screen (text read at 7.6 s), much slower at 1440x900 because of the rendering itself.
- Checked: tsc, eslint, 8 unit tests, 3 e2e tests (the third now starts with the wheel), pictures (`_ref/descente/hero-ordinateur.jpg`, `hero-telephone.jpg`).
- Not checked on this version: a real swipe on a phone, the keyboard start, reduced motion, the stills page, pause during the fall, the return from an apartment.
- Seen: the first sentence ("Résidence Les Eaux Bleues.") no longer has a stop, the fall passes over it; the landing is on the town beach ("plage" on the map), no mark shows the residence itself.

## The opening: the fall goes on down to the sea and the film bursts in (2026-12-31)
- The owner: "la descente vertigineuse doit continuer jusqu'à la mer avec une transition emmêlée et rapide avec la vidéo, créant un effet de surprise inattendu."
- Done: the stop over the town ("La plage du bourg, à Sainte-Anne.") is gone, with its sentence: 10 steps, a page of 20.2 screens. One passage now holds the whole fall: the whole island, the beach at p = 0.56 (`OVER_BEACH`), then on down to the water in front of it (see the audit below for what this really did; streaks stronger than on the way down: `beyond` and `plunge` in the scrub of `lib/map3d/scene.ts`). From p = 0.7 to 0.86 (`LANDING`) the first photograph comes in over the falling map, itself seen from very close and in streaks towards its middle (`uBurst` in the photograph shader), and opens out to its normal frame by p = 1. The fall lasts 3 s (`FILM_FALL`).
- Measured under software rendering on a 390 px screen: 3.4 s from the first scroll to the photograph, its sentence at about 4 s.
- Checked: tsc, eslint, 8 unit tests, 3 e2e tests, pictures (`_ref/descente/mer-ordinateur.jpg`, `mer-telephone.jpg`; a screenshot takes too long under software rendering to catch the tangled instant itself more than once).
- Not checked: the tangled instant on a real graphics card (this is where the effect lives or fails); the stills page now has 10 pictures; reduced motion.

## Audit of the fall to the sea (2026-12-31)
- Route: the fall frozen at fixed positions under reduced motion (no film, no blur), `window.scrollTo({ behavior: "instant" })` to the scroll offset of p = 0.62, 0.7, 0.76, 0.8, 0.84, then a picture. This shows where the eye really is, which pictures taken during the movement could not.
- Found 1: the fall did NOT reach the sea. At the end of the map's part the eye was only 3.9 times closer than over the beach (0.08 to the power 0.536, not "12 times" as first written), aimed 0.5 km off the shore: the town still filled the top of the frame. Fix: the aim goes 1.6 km out to open water, the eye 6.5 times closer, looking down at 1.35 rad. Frozen pictures now show water only from p = 0.76 (`_ref/descente/mer-fige-ordinateur.jpg`, `mer-fige-telephone.jpg`).
- Found 2: the "Pause" pill showed under reduced motion, where no film plays. Fix: no pill there.
- Found 3: the streaks of the arriving photograph showed as stripes (10 samples at fixed places). Fix: 16 samples, each pixel starting at a different place.
- Confirmed: the first photograph and the falling map are on screen together from p = 0.72 to 0.84 (opacity 0.04, 0.31, 0.68, 0.95); under reduced motion the first move down opens the page and leaves the scroll to the visitor.
- Not checked: the same instant in movement on a real graphics card; the e2e tests after these three fixes (none touches what they hold).

## The opening: the clouds of the dive are back (2026-12-31)
- The owner, after the rush came back: "l'effet avec les nuages a disparu également." Read as: he wants the clouds crossed during the fall again. What he had called dated was the cloud "au centre de l'écran" of the old aerial shader (a white cover), not these.
- Done: in the fall led by the opening, `clouds` of the map's own dive optics is no longer forced to 0 (`lib/map3d/scene.ts`, scrub branch); like the rest of the rush it follows the pace and clears at rest. Still no ring of light.
- Checked: tsc, pictures of the fall in movement at 1440x900 and 390x844 (`_ref/descente/nuages.jpg`). Not checked: a real graphics card.

## The opening is withdrawn (2026-12-31)
- The owner, after the last trials: "au final on ne gardera que la carte topographique dans une section", and chose to remove the opening.
- Done: the page `/descente` and everything made for it are removed (route, `components/Descent.tsx`, `components/Arrival.tsx`, `lib/descent`, `content/descent.ts`, `e2e/descent.spec.ts`, the `.descent` block of `app/globals.css`, `public/images/descente/`), and the four files it had touched are back to what `main` holds (`lib/map3d/scene.ts` without `scrub`, `sleep`, `isFacing`; `components/Header.tsx`; the apartment page; `globals.css`). The code of the branch is now identical to `main`: `git diff origin/main -- . ':(exclude)_ref'` is empty. The map stays as it is in its section of the home page.
- To get the opening back: the last commit that holds it is f4d34bf on `claude/practical-archimedes-mv9ult`.
- Kept in `_ref/descente/` as a record: the pictures of each trial, the owner's 19 photographs (`materiel/`, origin and licence still unknown: do not publish them), the abandoned Veo plan.
- All the sections above named "The opening" describe code that no longer exists; the traps they record about the map's scene, Lenis and `scroll-behavior: smooth` stay true.
- Checked: tsc; the empty diff against `main`. No test run: the code is the one `main` already holds.

## Fondu des sections qui bornent la carte (31/12/2026, soir)

Demande du propriétaire : « Les sections bornant la carte topographique doivent se fondre naturellement, évitant des couleurs qui cassent la transition. »

**Mesure avant de toucher** (colonne de pixels à chaque jonction, 1440 px et 390 px) :
- Bas (carte → liste des lieux → section de la nuit) : dégradé continu, aucune marche. Rien changé.
- Haut : deux cassures. (1) Le bord net de la photo de plage, claire, posé sur le fond bleu nuit. (2) Une bande mauve entre deux bleus : fond bleu `#072b4d`, puis la brume de la carte (jusqu'à `#5a4f65`), puis la mer.

**Cause** : le fond de la page est une seule couleur qui suit le défilement (`components/Nightfall.tsx`) ; la brume de la carte est une couleur fixe dessinée par le canvas, transparent en haut. Le fond était déjà « mer » quand la photo et le titre étaient à l'écran : la brume apparaissait donc entre deux bleus, et la photo de jour sur du bleu nuit.

**Solution** :
- `app/globals.css`, `.island::before` : la brume de la carte (`#5a4f65`, mesurée) monte derrière le titre et sur le pied de la photo, et s'arrête derrière le canvas, opaque à cet endroit. Photo → brume → mer, sans fond nu entre eux. Ancrée sur `.island` et non sur `.island-view`, pour ne pas bouger quand la fiche s'ouvre au-dessus de la carte sur téléphone.
- `components/Nightfall.tsx` : le fond reste au crépuscule tant que le haut de la photo est à l'écran ; il passe à la mer sur les 30 % d'écran suivants.
- `.distance-photo` : masque de 5rem en haut, le ciel sort du fond.
- Le titre « Depuis votre porte » est en or fixe : son fond est la brume, plus le fond de la page.
- Test `melts the map into the page` : le bord haut du canvas attend maintenant la brume des deux côtés (il attendait la mer).

**Limites** : le voile couvre environ le dernier quart de la photo (les chaussures restent visibles, un peu voilées sur téléphone). Si le titre anglais passe sur deux lignes, la brume pleine commence un peu avant le pied de la photo : sans marche, non photographié. Jamais vu sur un vrai appareil.

## Les 19 photos de `_ref/descente/materiel/` (31/12/2026)

Le propriétaire a répondu : « Les 19 photos sont les miennes ». La réserve « origine et licence inconnues » est levée sur sa parole ; elles peuvent servir au site. Celle qui portait un filigrane Dreamstime n'avait pas été gardée et n'en fait pas partie.

### Second tour, même soir : « une transition parfaite » — le mauve retiré

Le propriétaire a vu l'aperçu du premier tour et redit : « les sections qui entourent la carte doivent avoir une transition parfaite avec elle ». Le premier tour avait étendu la brume mauve jusqu'à la photo : c'était encore une troisième couleur, étrangère à la photo (bleu, sable) comme à la mer de la carte.

**Cause profonde** : le lointain de la carte se fondait dans une brume rose (`HAZE`, `lib/map3d/scene.ts`). Tant que le bord de la carte a une couleur à lui, aucun voisin ne peut s'y fondre parfaitement.

**Solution** : le lointain se fond dans la mer elle-même (`FAR = "#0b2f47"`, rendu `#072b4d` mesuré, égal à `--sea`) : brouillard de distance et fond de scène. Le reflet rosé sur l'eau proche (`uHaze`, fresnel) est gardé. `.island::before` est maintenant de la couleur `--sea`. De l'eau de la plage à la mer de la carte : un seul bleu (mesuré : `#072b4d` continu sur 90 px au bord haut du canvas). Le test `melts the map into the page` attend de nouveau la mer au bord haut.

**Limite** : les îles lointaines (La Désirade) sont un peu plus sombres qu'avant. Le propriétaire n'a pas encore vu ce second tour.
