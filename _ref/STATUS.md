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

## The walk from the lagoon to the house (2027-01-01)
- Place today (owner's word, 2027-01-01): third section of the home page, after the manifesto; the hero keeps the leaning palm alone. Step 0 is hero/plage.jpg (the town beach) with the owner's text; step 7 (couchant.jpg, "Le couchant") carries their second text. Both word for word, in Inter because capitals do not read over several lines (`LONGEST_TITLE` in components/Journey.tsx). The lines below that speak of the hero as step 0 tell the earlier version.
- It loads (three.js, photographs) only within half a screen, and is the curtain that lifts off the balcony photograph, as the manifesto was before. Photographs are 43 % darker under the words: the small text of step 0 needs it.
- First screen as a mosaic (owner's request, 2027-01-01): nine photographs of the beach on a wide screen, six on an upright one (`mosaic` in content/journey.ts, areas in globals.css). The middle one carries the text and is the only one darkened. lib/journey/mosaic.ts paints the layout on one canvas, which the 3D scene takes for a single photograph; done again when the screen changes size. In the scene the mosaic stays flat: on the usual passage its straight joints bent. Files: public/images/sainte-anne/mosaique, from the owner's pictures 6, 13, 14, 17, 18, 19, plus rivage, baignade and hero/plage.
- On request (2027-01-01): the section "Au bord du lagon" is removed from the home page (two photographs and their captions). The owner's sentence on the nautical base and the Creole specialities (langoustes, accras, colombo, bokits, sorbet coco) is no longer on the page. The menu link "La plage" (#plage) now leads to the walk.
- Open, not caused by the removal: e2e/host.spec.ts "uncovers the photo once it is scrolled to" fails about two runs in three on this machine, with and without the lagoon section. Measured: the 0.8 s wipe takes 2.7 to 2.8 s after an instant jump to the section because the page draws about 7 frames a second there, and the test allows 3 s. Not fixed.
- On request (2027-01-01): the full-width photograph of the shoes at the water's edge, above the map, is removed from the home page. The file public/images/aube/chaussures.jpg is kept, unused.
- On request (2027-01-01, "first paint is too abrupt"): the hero photograph fades in over the night ground (1.4 s) and settles from a 4 % zoom, once it is loaded and decoded. Cause of the abruptness: on a phone and on every later visit the photograph popped in when it arrived; on the first desktop visit it opened through a clip. The clip is gone. lib/hero-intro.ts `HERO_PHOTO_FADE` runs inline after the picture (no wait for hydration) and again from HeroIntro for a visit from another page; a CSS animation shows the picture after 4 s if the script fails; nothing moves under reduced motion. Cost measured: Lighthouse mobile speed index 1.5 s to about 2.2 s; score still swings 88 to 100 as before.
- Problem (owner, 2027-01-01): the top of the hero palm was cut by the top of the screen. Cause: the photograph has only 40 px of sky above the palm (3 % of its height) and the crop was anchored to the bottom, so any screen wider than the photo cut the fronds, and on the others they sat under the header. Fix: 200 px of sky added above the photograph, continued from its own first rows (colour per column, its vertical slope, its grain): public/images/hero/cocotier-ciel.jpg; the original cocotier.jpg is kept. Crop now `27% 30%`, `27% 0%` on screens wider than 2:1. The title then sat on brighter fronds: shade 0.75 to 0.7. Refused by e2e/hero.spec.ts "keeps the whole top of the palm under the header" at six sizes. On a phone held upright the fronds are still wider than the screen and are cut on the sides.
- Problem (owner, same day: "we must see the ground"): the fix above cut the sand on wide screens. Cause: from the sky above the palm to the sand the photograph is 1.5 times wider than high, and a desktop screen is 1.6 to 1.78. Fix: crop `27% 78%`; on screens wider than 3:2 the picture keeps the 1.5 share and is pressed vertically into the screen (CSS `scale`, 6 % at 16:10, 12 % at most, at 16:9). This distorts the photograph slightly. A phone held sideways keeps the palm and loses the sand. Refused by e2e/hero.spec.ts "shows the palm from its top to the sand" at eight sizes.
- On request (2027-01-01, later): the owner asked that the top of the palm stay "just below the top edge of the screen, surgically", then sent another photograph for the hero: the lone palm on the breakwater (public/images/hero/cocotier-seul.jpg, 2000x1331, their picture 19). The hero picture is now laid out by hand in app/globals.css: the top frond (51.3 % of the width, 149 px down) stays 12 px under the 80 px header at every size, palm under the logo; every scale turns around that point. Only a phone held sideways is pressed in height (12 % at most). The sky-extended cocotier-ciel.jpg is deleted; cocotier.jpg (leaning palm) is kept, unused. Refused by e2e/hero.spec.ts "keeps the top of the palm 92px under the top of the screen", read on a screenshot at eleven sizes. Decision taken alone: under the header and not at the very edge, because the palm is in the middle and would stand behind the logo.
- On request (2027-01-01): the header logo is 1.5 times larger (64 to 96 px at the top of a page, 40 to 60 px in the white bar). The header grows with it, 80 to 112 px and 56 to 76 px; its height is now one variable, `--header` in app/globals.css (the white bar is also `LOW_BAR` in components/HeaderScroll.tsx). The footer logo keeps its 192 px. Problem: on phones a dark band showed above the hero photograph. Cause: it has 149 px of sky above the palm, too little for 124 px of header and gap, and the vertical press pulled it down further. Fix: 141 px of its own sky mirrored on top (public/images/hero/cocotier-seul-ciel.jpg, original kept), and the press never goes past the top of the screen. Refused by e2e/hero.spec.ts (`skyTop`).
- On request (2027-01-01): the section right after the hero (the manifesto sentence, with the star and the shell) is removed: components/Manifesto.tsx, its styles, its text and e2e/manifesto.spec.ts. The hero now leads straight to the beach section. `--manifesto-height` is renamed `--curtain-height`. The two pictures stay in public/, unused.
- On request (2027-01-01): hero title, in the owner's words: "Baignez-vous à toute heure sur la plus belle plage de la Guadeloupe" (they kept "de la Guadeloupe"). The beach section keeps the former title under its own key, `home.beachTitle`, so the two no longer repeat. English written by the session.
- On request (2027-01-01): the paragraph of the last section ("Après une journée de farniente… l'archipel des Saintes.") is removed; the section keeps its title alone, without its first word ("Puis"), which followed on from the paragraph. The same sentence still stands in the text of the beach section.
- On request (2027-01-01): the small line above the hero title names the residence and its town ("Résidence Les Eaux Bleues, Sainte-Anne") instead of "Sainte-Anne, Guadeloupe".
- Problem: the canvas cut the wrong part of each tile after a resize. Cause: `naturalWidth` of a srcset picture is not the width of the file drawn, so cutting by source coordinates was off. Fix: the picture is drawn whole at its cover size and cut by a clip (lib/journey/mosaic.ts); refused by e2e/walk.spec.ts "lays the mosaic out again when the screen turns".
- Open: Lighthouse mobile swings between 87 and 100 from one run to the next on the same build, with or without the mosaic (six runs each, 2027-01-01). In the slow runs the hero title is painted one frame after the first paint (the title font arrives), and Lighthouse then counts the largest paint at 3.7 to 4 s instead of 1.1 s. `fetchPriority="high"` on the hero picture was tried and changed nothing: put back. Not fixed.
- Eighth photograph (2027-01-01): sainte-anne/nautique.jpg, sent by the owner with the words "activité nautique", as step 2, after the swim. The walk now counts eight steps (0 to 7). On phones the frame keeps the white sail and the kayaks: what the sentence speaks of. Rights and exact beach to confirm with the owner.
- Last photograph (owner's choice, 2027-01-01): sainte-anne/couchant.jpg, their own sunset with mountains on the horizon, in place of aube.jpg, which was filed as a sunrise and did not prove the text. aube.jpg stays, unused. Its words stand lower (`isLow`) so that the sun is never covered, and the photograph is darkened less (`shade: 0.36`, the least that keeps 4.5:1 over the golden reflection).
- On request: the hero no longer leaves the screen. Seven steps (0 to 6), one screen of scroll each, every one a photograph and the sentence it proves. Order: lagoon from afar (hero), swimmers, shore, beach, market, house, dawn. The visitor comes closer each time; the last step is the conclusion (40 m away, hence the swim at sunrise).
- Files: lib/journey/steps.ts (screens scrolled to step number, landings, speed limit), lib/journey/sight.ts (sight test before drawing), lib/journey/scene.ts (three.js), components/Journey.tsx (stage, loading, fallback), components/SmoothScroll.tsx (Lenis, wheel only, home page only), content/journey.ts (photographs, sentences, framing).
- How it moves: each photograph is projected on a passage that runs away from the camera, so it is the plain photograph at its step and gets a real parallax when the camera walks in. The next one opens where the camera is heading.
- Rules held by tests (lib/journey/__tests__, e2e/walk.spec.ts): never more than 0.5 step a second, even on a jump to the end; the scene settles on a step when the scroll stops in between; one whole sentence at a time; at most two photographs drawn.
- lvh and svh: the stage and the count of screens use lvh, which does not change when the bars of a phone fold; the words and the button keep to svh, so the bars never cover them.
- Without JavaScript or under reduced motion the photographs follow one another above their sentences. Without WebGL they fade.
- Nothing of the scene is fetched before the visitor scrolls, points or types: three.js and the photographs do not weigh on the first load.
- Problem: a black scene, "glTexSubImage2D: offset overflows texture dimensions". Cause: three.js takes the size of an <img> on the page for the size of the picture. Fix: createImageBitmap, flipped, instead of the <img>.
- Problem: Lighthouse mobile at 82 before this work (LCP 4.6 s). Cause: the intro hid photograph and title until the script was ready. Fix: on phones the photograph shows from the first paint and only the title moves; AVIF, and quality 60 for the hero (171 KB in WebP, now 62 KB).
- Gallery sharpness (2027-01-01): 24 of the 38 photographs of the house were stored at 1000 to 1600 px and heavily compressed, so they looked soft on a large screen. Fix: exported again at 2000 px from the photographer's originals (WeTransfer, 4500 to 7600 px, link open until 2027-11-02), same names and framing, camera data removed. That transfer holds no market photograph. Trap: the image optimizer kept serving the old version because the address had not changed; locally, empty .next/cache/images; online, it expires after 4 hours.
- Softer transition (2027-01-01, owner's request). Causes of the hardness: a torn hole opened in the picture, the camera flew through the whole depth and bent trees and walls, and it braked late. Now: a veil 1.3 half-diagonals wide without noise, 40 % of the depth walked, a gentler start and stop (same limit of half a step per second), and the sentence is gone before the pictures mix. Trap: with the shorter stride the picture left behind stayed in the camera's sight, fully transparent, so three were drawn; it is dropped as soon as the veil has passed.
- First picture (2027-01-01): the owner chose the leaning palm (hero/cocotier.jpg). hero/plage.jpg now serves the map only.
- White words (2027-01-01): on request, the title and the sentences are white, centred on the photograph, at most 30rem wide, without the white plate. Problem: thin white letters were lost on the cloths of the market. Fix: a soft dark shade around the letters (text-shadow) and the photograph 40 % darker while its words show; it is bright again between two steps (`--words`). Contrast measured on the seven photographs by e2e/walk.spec.ts and e2e/hero.spec.ts.
- The intro now opens the photo first, then the title: white letters cannot stand on the white page.
- The wheel test passed by luck: it scrolled 8,000 px and caught a section that ends at 7,020 in passing. It now stops on it.
- The owner's 20 photographs (2027-01-01, all theirs): step 1 is now lagon.jpg, step 2 restaurants.jpg, and bourg-place.jpg replaces the last temporary aerial view of the map (_ref/carte/photos.md). baignade.jpg and rivage.jpg stay in public/images/sainte-anne, unused.
- Photographs: baignade, rivage, transats, aube are the owner's own phone pictures. marche.jpg is the owner's too (confirmed 2027-01-01); the soft 800 px file was replaced by the 2000 px one they supplied. One picture of that batch ("Sainte-Anne" letters) carries a Dreamstime watermark and was not used.
- The "sunrise" section further down repeated step 6: removed on the owner's word (2027-01-01). The menu entry "La plage" (#plage) now leads to "Au bord du lagon". Its two photographs stay in public/images/aube (paysage, portrait), unused.
- Not checked: a real phone, a real graphics card, Safari, Firefox.
- Flaky, seen again under load and not touched: page-layout "opens the contact page on a short title".

## Pictures take over the map (2027-01-01)
- On request: several pictures of each place, full-bleed, with its words inside the page margins. Layout chosen by the owner among three. Replaces the small card: the road is hidden while the pictures show, and comes back with "Revenir à l'île entière".
- After the dive the first picture opens in a growing circle from the place itself (clip-path, 0.9 s; none under reduced motion). Pictures turn by swipe (native scroll snap), arrows, or the left and right keys. Only the next picture is loaded ahead. The 3D map stops drawing while it is hidden (`cover` in lib/map3d/scene.ts).
- Lenis was not added: it smooths the scroll of the page, which this task does not touch, and a swipe is better left to the phone.
- Problem: axe found that the picture strip could not be reached from the keyboard. Cause: a scrolling list without anything to focus. Fix: `tabIndex` when there is more than one picture.
- Problem: a test saw only 61 % of the picture. Cause: a click on the strip never scrolls the page, and the test had not brought the map on screen. Fix: `scrollToView` in the test.
- Lighthouse on /fr (local, simulated phone): performance 83-84 before and after this work, desktop 99; accessibility 96, best practices 100, SEO 100. Cause of the missing points on phones, older than this work: LCP 4.3 s is the hero title, kept hidden until the intro script runs (components/HeroIntro.tsx). Accessibility: manifesto words at 12 % opacity before their reveal. Not changed: both are design decisions of the owner.
- Not checked: a real phone, Safari, Firefox; response time of the click on a real graphics card.

## Hero title at once on phones (2027-01-01)
- Decision of the owner. Under 768 px the title is there from the first paint and only the photo opens, without the 1.4 s wait; wide screens keep the letter-by-letter intro.
- Lighthouse on /fr, simulated phone, three local runs: performance 94 to 99 (83-84 before), LCP 0.9 to 2.9 s (4.3 s before). Accessibility stays at 96 (manifesto words at 12 % before their reveal).
- e2e/hero.spec.ts checks that the title shows on a phone even when no script loads.

## Full-bleed everywhere, and the way back (2027-01-01)
- On request: the picture now runs under the words (phones) and under the strip of places (every screen). Contrast over a pure white picture: 5.2 at least on the strip (veil at 80 %), 6.9 on the panels (88 %).
- On request: the way back is written out, "Revenir à la carte", in the upper corner on every screen (it was a bare cross on phones, a link among the words on wide screens). Escape does the same. The keyboard focus returns to the place in the strip.
- A tall phone shows about a third of the width of a landscape picture: `focus` in content/placeCards.ts says which third. Check it on a phone size for every new picture.

## Audit of the pictures on the map (2027-01-01)
- Problem: "Revenir à la carte" opened hidden behind the header once the page had scrolled 60 px past the top of the map. Cause: it was fixed to the top of the picture, and every test had lined the page up first. Fix: `position: sticky` under the header; tested at 60 and 300 px past.
- Problem: labels overlapped on short phones (320 x 568, and phones held sideways). Cause: sideways phones took the upright layout. Fix: side panel in landscape, tighter spacing on short screens. Swept: 9 places, every picture, FR and EN, ten screen sizes. Left: at 568 x 320 (a 2016 iPhone SE sideways) the two longest photographer lines touch the words.
- Two tests fail when the machine is loaded and pass alone, before and after this work: navigation "keeps what the guest typed", units "white text readable at 1440px".

## The map on an upright screen (2027-01-01)
- Problem: on a screen held upright the map appeared flattened, cut and too low, then jumped. Cause: the still shown until WebGL draws existed only in landscape (camera at 45 degrees), while the 3D map looks down at 56 degrees on upright screens. Fix: a second still, public/map/overview-portrait.webp, chosen by `<picture>` when the screen is upright, in the same box and with the same fades as the canvas.
- Problem: "Votre appartement" ran off the side of phones, under the pin of La Pointe des Châteaux. Cause: the name always stood to the right of its pin. Fix: below the pin on upright phones.
- If the look or the framing of the map changes, take both stills again. The upright one: 390 x 844 at 2.5 pixels per point, `--rise` at 300px, `melt` hidden, pins hidden. `--middle` in globals.css is where the island is centred in it; check it on a phone and on a tablet (the tablet also frames the small islands).
- Checked by pictures, still against 3D map: 360x640, 390x660, 390x844, 768x1024, 820x1180. Not checked: a real phone, Safari, Firefox.

## Loader instead of the still (2027-01-01)
- On request: no picture before the 3D map. components/MapLoader.tsx shows the logo in a turning ring, its sea moving, then the map fades in. A first version showed a beating Guadeloupe: replaced on request.
- The two stills are not even downloaded any more, except without JavaScript or when WebGL fails, where the loader would turn for ever.
- The loader now shows the 3D footer logo (lib/logo3d, with its wave running up the sand and back), on request, in place of a flat logo with sliding waves (which itself replaced a beating Guadeloupe). No flat logo shows first: the ring waits alone. The logo is destroyed once the map shows.
- Known cost: the 3D logo is drawn by the main thread, so it can stall for a moment while the map builds its relief; the ring (a CSS transform) keeps turning. Under reduced motion the logo is still.

## Clear header over the hero (2027-01-01)
- On request, replaces "white header from the top": at the top of a page the bar is clear and 80 px high; once the page has scrolled more than 8 px it turns white with its hairline and drops to 56 px (logo 64 to 40 px, round button 56 to 44 px). components/HeaderScroll.tsx sets `data-scrolled` on the header; the sizes are `--bar` and `--disc` on `.site-header` in globals.css, which the cross of the open menu inherits.
- The `<header>` itself keeps 80 px of the page and lets clicks through, so nothing moves when the bar changes and the inner pages start where they did. On the home page `.journey` has `margin-top: -5rem`: hero and stage now fill the whole screen (100svh / 100lvh, sticky at 0), and components/Journey.tsx no longer subtracts a header. `.journey-anchor` has `margin-top: 5rem` to undo `scroll-padding-top` for the links of the path.
- Problem: the round button kept its transition under reduced motion. Cause: the reduced-motion rule stood before `.menu-disc`, which set the transition again. Fix: the rule now follows `.menu-disc`. Refused by e2e/hero.spec.ts "shows a clear header over the hero…".
- Problem: after a rebuild, 21 header tests failed with the page shifted by 8 px (no base styles). Cause: `pkill -f "next start"` leaves the `next-server` process alive, which went on serving the pages of the old build with the style files of the new one. Fix: `pkill -f next-server`, then build and start again.
- Problem, red before this work: e2e/walk.spec.ts "follows the wheel…" failed every time. Cause: 20 wheel steps of 400 px end at 8000 px, past the manifesto (6300 to 7020 px at 900 px high), so it was in view only if the check fell during the glide. Fix: 17 steps (6800 px).
- Checked: 265 e2e tests of hero, header, walk, footer, journey, manifesto, page-layout and beach; pictures at 1440 and 390 px, top and scrolled. Not checked: Safari, Firefox, a real phone; the other e2e files. To judge by eye: on a phone the logo stands over the palm leaves while the bar is clear.
- Audit of the clear header. Problem: without JavaScript the bar stayed clear over the whole page, logo and language floating on the text. Cause: only the script marks the header as scrolled. Fix: `@media (scripting: none)` keeps the bar white (80 px high). Checked with motion allowed at 1440 px: clear at the top, white and 56 px after one wheel step, clear again back at the top, white on arrival at `/fr#plage`, clear after a click on the logo from a scrolled inner page. No e2e test refuses the no-JavaScript case yet.
- On request (same day): the bar stays clear as long as the hero is on screen, not only at the very top. components/HeaderScroll.tsx: with the journey live, clear while `.journey[data-step="0"]` (it watches that attribute), white from the step where the next photograph takes over; under reduced motion, clear until the foot of `.hero` passes under the 56 px bar; on pages without a hero, white after 8 px as before. Measured at 1440 and 390 px, with and without motion, and refused by two tests in e2e/hero.spec.ts.
- Merge with main (hero alone, walk parked, white title): `.hero` itself now has `margin-top: -5rem` and the white words stand at `50svh`. With no journey on the page, the bar is clear until the foot of the hero passes under it. The test of the clear bar during the walk was removed with the walk. New: over the hero the language is written in white (`data-hero` on the header), since ink does not show on the darkened photograph. Known effect of the request: while the hero scrolls away, its title passes under the clear bar and behind the logo.
## Lighter map (2027-01-01)
- Request: "lazy-load the map". It already loaded nothing before coming on screen; the waste was what it loaded next: 7.2 MB on computers, 3.2 MB on phones, even for a visitor who never chose a place.
- Now 1.9 MB and 2.2 MB. terrain-4096.jpg (2.2 MB) held back the first picture of the map on computers: terrain.jpg serves every screen. The sharp quarters (satellite-4096, 1 MB) come with the first dive; satellite-8192 (3.7 MB) is no longer used. Under reduced motion there is no dive, so neither the quarters nor the fine picture of the place load.
- Checked before removing anything: the island at 2 pixels per point and three frozen moments of a dive (`islandMap.hold`) look the same with and without the heavy files. The pictures cover the map at the end of the dive, which is where the finest ones used to show.
- Time until the map shows, at 10 Mbit/s with software rendering, one run each: computer 8.9 s to 6.2 s, phone 5.5 s to 4.9 s.
- satellite-8192-*.jpg and terrain-4096.jpg stay in public/map, unused, not downloaded.
- Trap: the canvas starts about 300 px above the section, so the map counts as on screen before .island-view does.

## The map within 3 s on computers, 2 s on phones (2027-01-01)
- Owner's target: the map shows within 3 s on a computer and 2 s on a phone. Then: "leverage devices gpu".
- Cause of the wait, measured: about 1.7 s of download at 10 Mbit/s, then 2.2 to 2.7 s to build and draw. That second part is almost all "program" time in the profile, the browser drawing without a graphics card on the test machine; the site's own code is about 0.3 s.
- Fix 1: the map starts two screens before it comes into view (`rootMargin: "200% 0px"` in components/IslandMap.tsx). A visitor who scrolls to it waits 0 ms (measured: four screens in 4 s, 10 Mbit/s). Nothing loads four screens away (tested).
- Fix 2: lighter files with the same pixels. coast.webp (lossless, 330 KB for 503) and relief.bin.gz on phones (69 KB for 524). To make them again: `gzip -9 -n -k public/map/relief.bin`, and save coast.png as lossless WebP. coast.png stays, unused; relief.bin serves browsers that cannot unpack. Map files before any choice: 1.76 MB on computers, 1.58 MB on phones.
- Fix 3: pictures are decoded off the main thread and handed to the graphics card as ImageBitmap, after a real two-pixel check that the browser turns them correctly (else the old loader). Pixel-identical map before and after. No gain measurable here without a graphics card.
- Tried and dropped: `renderer.compileAsync` before the first picture. Same pixels, but 1.2 s slower on computers without a graphics card (it compiles every road and arc up front).
- Not reached here: jumping straight to the map (menu link, reload) still takes about 4 s on computers and 3.4 s on phones on the test machine (no graphics card, 10 Mbit/s). Only a real phone and computer can say what it is with a graphics card.

## The airport on the map (2027-01-01)
- Owner's request: place the airport on the map for tourists, with its name, its picture and its route.
- Name: "Aéroport Guadeloupe Maryse Condé", read in Overture Maps 2026-12-16.0 (places, confidence 0.97); "Pôle Caraïbes" is still attached to the same spot there. Point kept in front of the terminal, north of the runway (16.2701, -61.5268), checked on the IGN aerial view.
- Route: _ref/carte/scripts/route.py on the Overture road network, as for the other places (the same run gives back Gosier 14.6 km and Pointe des Châteaux 25.6 km exactly). 26.0 km, 27 min without traffic: Route de Durivage, Boulevard de la Criée, Rocade de Pointe-à-Pitre, N 1, Route de l'Alliance.
- "30 min en voiture": the model rounded (27 min without traffic), confirmed by the owner on 2027-01-01.
- Picture: IGN aerial view (public/map/photos/aeroport-vue-aerienne.jpg), and the fine patch of the dive (public/map/detail-aeroport.jpg). The Sentinel water mask is not in the repository, so the patch was cut with coast.png as the mask. No picture from the ground: Wikimedia is closed to cloud sessions; to ask the owner.
- How it was made without rewriting the map pictures: the entry was added to _ref/carte/lieux.json, and only the end of site.py (from `def km`) was run to write content/map.ts. Running the whole of site.py overwrites relief.bin and the satellite pictures with older ones.
- Problem: with ten places the strip ran 45 px past the screen at 1440 px. Fix: a smaller gap from 1400 px.
- The network of this environment now allows data.geopf.fr (owner's approval in the session).
- Later the same day the owner sent two pictures: the terminal from its car park (first picture of the airport, 250 px of sky cut so that the building stands above the words on a phone) and the steaming chasm of La Soufrière (second of three there). The owner confirmed both are cleared for the site; number plates can be read on the airport picture.

## The island seen from straight above (2027-01-01)
- Owner: "the map must not be shown at a 45 degree angle"; asked which angle, they chose the view from straight above, north at the top, as on a paper map. Before: 45 degrees on wide screens, 56 on upright ones.
- lib/map3d/scene.ts, frameOverview: the camera stands over the islands (pitch 90 degrees, azimuth 0). Trap: the probe camera needs `up` set to the north, or looking straight down has no top. The dives to the places are unchanged (they still arrive at 45 degrees).
- Both stills taken again (they only show without JavaScript or WebGL): canvas alone, pins, panel and loader hidden, the edge fade switched off for the shot (a line changed by hand and put back). Portrait: 390 x 844 at 2.5, `--rise` 300px. Landscape: 1680 x 880, with the soft edges of the old picture. `--middle` for tablets is now 165.6vw: the smaller islands pull the frame 0.0475 degree south, about 7.4 % of the width.
- Checked by pictures, 3D against still: 390x844, 768x1024, 820x1180, 1440x900; the 3D map also at 844x390.

## Reservation (2027-01-01)
- Built: the button of the hero grows into a calendar with the number of guests (components/HeroBooking.tsx, StayPicker.tsx), then /[locale]/reservation: bar of the stay, apartments with their price, summary, request by e-mail (components/Reservation.tsx). Prices: lib/stay.ts, from content/pricing.ts.
- The model page (book-secure.com) was not seen: it answers robots with a 403 and a captcha, even once its host is allowed. Ask the owner for a screenshot instead of trying again.
- There is no calendar of occupied nights: the page sends a request and never says that the dates are free.
- To confirm with the owner: a night costs a seventh of the week of its season; the 15 € of a short stay are counted once per apartment, the cleaning once per apartment; 90 nights at most.
- Problem: on "Continuer" the title of the next step ended behind the header. Cause: a smooth scroll aimed at a page whose height was changing. Fix: flushSync, then an instant scroll. Test: e2e/reservation.spec.ts.
- Problem: "opens the contact page on a short title" failed about once in twelve runs. Cause: the form of the Suspense fallback is replaced by the real one while the test reads its place. Fix: the test reads again until the form stands.
- Problem: the server logged "blocking-prerender-current-time" on /[locale]/reservation. Cause: the day was read while Next prepared the page ahead. Fix: `await connection()` before reading it.
- Problem: pages without their script after a new build. Cause: stopping `npx next start` leaves its `next-server` child alive on port 3000, which serves the old build. Fix: stop `next-server` itself before building again.

## Fine relief and true shapes in the dives (2027-01-01)
- Request: the relief and the shapes of the map are raw; bring them as close to the real ground as possible, and check every conclusion.
- Measured first, against the IGN RGE ALTI read at 7 m around each place: the ground drawn in a dive was off by 3 to 9 m on average and up to 100 m on computers (one point every 90 m), 6 to 32 m and up to 166 m on phones (every 360 m, Terrain Tiles). The shore came from a 45 m mask. Heights were doubled.
- Now: each place has a square of fine relief, 513 x 513 points (14 m), loaded with its fine picture when the place is chosen: public/map/relief-<id>.bin.gz (65 to 364 KB, 1.8 MB for the eight). Computers draw every point, phones one in two; the light and the shore are read at 14 m on both. Same check afterwards: 0.6 to 2.7 m on average on computers, 0.9 to 3.4 m on phones.
- Inside a square the shore is where the measured ground meets the sea level, and the sea floor is the measured one (Litto3D) where it exists. Deeper than 1.5 to 5 m the sea keeps the picture of the whole map.
- Heights are now true to scale (EXAGGERATION = 1 in lib/map3d/scene.ts; 2 brings the old look back). The doubling dated from the view at an angle; from straight above it moves the mountains, the roads and the pins by 1 to 2 pixels at 1440 px (measured, see the audit below), and in a dive it stretched every slope. The light is unchanged: the pictures of slopes and shadows (terrain.py) are still computed on doubled heights, as a shaded map does.
- Two pairs of places share one square, cut to what both fine pictures cover: plage with bourg, soufriere with bains_jaunes. content/mapRelief.ts lists the squares.
- Roads and pins stand 30 m above the ground (120 m before), so that they lie on the road of the picture.
- To rebuild: from a scratch folder, `python3 _ref/carte/scripts/relief_lieux.py` (writes the eight files and content/mapRelief.ts; about 5 minutes, the IGN server times out now and then and the script tries again). A new place needs a run.
- How a square joins the ground around it (lib/map3d/scene.ts, RIM): over the outer 4 % of its side it has exactly the shape of the coarse ground (its triangles, `drawn`) and fades in; over the next 4 % its shape, light, shore and depth turn fine. The coarse ground is not drawn further in (uHoles). A square is drawn only while one of its places is chosen and until the flight away is over.
- Problem: dark squares in the sea around Pointe des Châteaux and Malendure. Two causes. (1) The fine pictures hold squares of photographed sea next to squares without: fixed by keeping the picture of the whole map for the open sea. (2) The measured sea floor (30 m) stopped dead against the estimated one; the first blend I wrote took the deeper of the two and so blended nothing: fixed, the measure gives way to the estimate over 500 m.
- Problem: a test of mine used `Math.min(...array)` on 263,169 values: "Maximum call stack size exceeded". Use `reduce`.
- Checked: placement of every square against the 90 m relief (best fit at 0 m, one at 25 m) and against Terrain Tiles, another source (within its own cell); Écrevisses against its 7 m download to 3.5 m; the top of La Soufrière at 1,465 m (1,467 official) within 250 m of the highest point of Terrain Tiles (lib/map3d/__tests__/relief.test.ts, 4 tests); six e2e tests of the map on a production build (journey.spec.ts: the two "melts", "lists every place", "drives the map", "loads the map only", "opens the pictures"), the loading one now also refusing a relief fetched before a dive. By pictures: the eight squares on a computer, three on a phone, a glide between two places of one square, the way back, and a place whose relief file is refused (it falls back to the old flat picture). Before and after: _ref/carte/relief-fin/.
- Not checked: speed on a real phone or graphics card. Building a square took 60 to 140 ms here (development build, no graphics card); it is done in three goes so a dive keeps its pace. Safari and Firefox.
- Not done: the whole-island relief on phones is still Terrain Tiles at 360 m (it only shows from straight above, where it cannot be seen); outside the 7 km square of a place the ground stays at 90 m, so the far ridges of a dive are still coarse; the light (slopes, cast shadows) outside the squares is at 45 m; roads follow the coarse relief; buildings and trees have no volume.


- Audit of this work, same day, by routes not used before:
  - The ground the browser really draws was read back (three squares, at 1440 and 390 px) and compared with the 7 m download: its points lie 0.06 to 1.2 m from it on average; the outer ring lies on the coarse sheet to 2 mm (no crack); a square is hidden and its hole closed once back over the island.
  - The shore against the fine photographs (water read from the colours, five places, within 150 m of the photographed shore): the old mask disagrees on 0.8 to 4.8 % of the band, the new relief on 0.5 to 4.4 %. Better everywhere, by a modest amount: the old mask came from the same survey. At the airport the disagreement is the Rivière Salée, which the colour test takes for land: the relief is right there.
  - Wrong in my first account: "from straight above true scale changes nothing". Two pictures of the same code are identical pixel for pixel; doubled against true heights differ on about 2,200 pixels of 917,000 away from roads and pins (mountains of Basse-Terre, by perspective). The still pictures (overview.webp) were taken at doubled heights and were not retaken.
  - Found and corrected: two altitudes written in the shader (ground counted as land above 30 to 90 m, town lights fading out between 350 and 700 m) were in doubled kilometres, so true scale had silently moved them. They are now multiplied by DOUBLED (2 / EXAGGERATION).
  - Found and corrected: hard-edged pale patches in shallow water at Le Gosier came from the fine picture; it is now used for the water only down to 1.5 to 5 m. The pale patches that remain are in the picture of the whole map and were there before.
  - Not verified: that the gold roads lie on the photographed roads (they follow the coarse relief; not measured); a real phone or graphics card; Safari, Firefox.

## The whole island, finer on sharp screens (2027-01-01)
- Owner, after the audit: refine the view of the whole island too.
- Measured first: at 1440 px the island is drawn at 117 m per screen pixel on an ordinary screen, 58 m on a 2x screen, 71 m on a 2560 px screen; on a phone, 95 m at best. Its pictures (photograph, slopes, shore) hold 45 m per point. So nothing could be gained on ordinary screens and phones; on sharp screens the island was soft. Tried before building: with the 22 m pictures the ridges, towns and coves come out (_ref/carte/relief-fin/ile-ecran-2x-avant-apres.jpg).
- This contradicts the note of "Lighter map" above ("the island at 2 pixels per point looks the same with and without the heavy files"): that was judged at the old 45 degree view, where the island was smaller on screen. From straight above it does not look the same.
- Now (lib/map3d/scene.ts, `polish`, SHARP_SCREEN = 80 m per pixel): a screen that shows the island finer than 80 m per pixel loads, once the map is on screen and after its first picture, the four sharp quarters of the photograph (1.0 MB, the ones of the first dive), the slopes at 22 m (terrain-4096.webp, 974 KB) and the shore at 22 m (shore-4096.webp, 92 KB). About 2.1 MB more on those screens only; none on a connection that asks to save data or reports 2g/3g. Ordinary screens and phones load and draw exactly what they did (two pictures compared: only the travelling lights differ).
- _ref/carte/scripts/terrain.py writes the two new files (step 5). `OUT=/a/folder/ python3 terrain.py` tries it without touching the site. Run that way, it wrote the six existing files again byte for byte: same relief as on 2026-12-30.
- Shore checked against the 7 m relief of six places, within 100 m of the shore: the 45 m picture is on the wrong side on 1.2 % of that band, the 22 m one on 0.7 %. The shore was already placed to a few metres on average; what the finer picture brings is the shape of coves and points, not a move of the coast.
- Checked: e2e "gives a sharp screen the finer pictures…" (new) and "loads the map only…", on a production build.
- Not done: the cast shadows stay at 45 m (shade-dusk.jpg); the two still pictures were not retaken; terrain-4096.jpg (2.2 MB) is still in public/map, unused. Not checked: a real sharp screen and its graphics card (4096 pictures in memory), Safari, Firefox.

## Merge with main: the map tests have their own file (2027-01-01)
- Problem: main had deleted e2e/journey.spec.ts with the scrolling walk (commit 3c87628); that file also held every test of the map, which is still on the page. Main therefore had no e2e test of the map.
- Fix: the tests live in e2e/map.spec.ts. Only "follows one day, from the room to the night" was dropped: it listed sections that no longer exist. The 40 others pass on the merged tree (production build), the two new ones of the relief included.
- _ref/HANDOFF.md still names e2e/journey.spec.ts in its test command: read e2e/map.spec.ts.

## The pictures of a place cover the whole screen (2027-01-01)
- Owner: "the current images of each sport should be a full bleed and cover entire screen". The site has no sports section (searched on main and every branch; the only sport picture, nautique.jpg, was in the walk removed the same day). Asked: they meant the pictures of each place of the map.
- Before: the pictures filled the map, which is the screen less the 80 px of the header, and sat in the page, so a page not lined up with the map showed the title above or the credits below.
- Now (app/globals.css, `.island-card[data-shown]`; components/IslandMap.tsx): once the dive has ended the pictures are fixed to the screen, edge to edge and over the header; the strip of places is fixed at its foot; "Revenir à la carte" stands 16 px from the top. Meanwhile the page behind does not scroll (`overflow: hidden` on the root) and everything outside the map is `inert`, so the keyboard cannot reach what is covered. Both are undone on the way back.
- Problem: at 667 x 375 the words of the longest card rose 5 px above the screen. Cause: the map was never shorter than 416 px (`min-height: 26rem`), the screen can be. Fix: on a phone held sideways the words come down to 8 px above the strip and scroll inside themselves if they still cannot fit. Refused by "keeps the labels over the pictures clear of each other at 667x375".
- Checked: measured at 1440x900, 390x844, 844x390 and 1920x1080 with the map left a third of a screen off line (picture = the screen, the page does not move under the wheel, header inert, all undone after the way back); 17 e2e tests of the pictures on a production build, "fills the map…" rewritten as "covers the whole screen…". Picture: _ref/carte/relief-fin/photos-plein-ecran.jpg.
- Not checked: a real phone (the address bar of Safari and Chrome that comes and goes), Safari, Firefox. Known effect: the header, with the menu and the language, is hidden while the pictures show.


## The walk from the gate to the sea (2027-01-01)
- On request: the second section opens on the owner's text, alone on a white page; at the first movement of the scroll the pinned stage takes over and each screen of the walk shows in turn: gate, terrace, bedroom, balcony, path, beach, evening. Replaces the two sliding photographs (components/PhotoStrip.tsx removed).
- Files: content/walk.ts (photographs, openings, shades, sentences FR/EN), lib/walk/passage.ts (geometry, no DOM), components/Walk.tsx, `.walk*` in app/globals.css. The height `800svh` there is one screen for each step, the white page included (now 300svh, see below): change it with the number of photographs.
- How it moves: the scroll only chooses the step, the passage plays by itself (1.3 s), so nothing rests between two photographs. The next photograph comes in through the opening of the current one (gate, door, end of the path); the white page parts down its middle. Photograph first, then shade and words.
- PROVISIONAL: the seven photographs are those already on the site; the owner will send new ones. For each: put the file in public/images, set src, width, height, focus, then measure `opening` (shares of the photograph) and `shade` again.
- The seven sentences are written by the session, not by the owner: to approve. Facts used: free first breakfast, linen, air conditioning (content/pricing.ts, units.ts).
- Under reduced motion, without JavaScript or on a screen lower than 600 px, the screens follow one another without pinning.
- Trap: on a cloud session the project's Playwright asks for a browser that is not installed. Fix: run the tests with a config outside the repository that sets launchOptions.executablePath to /opt/pw-browsers/chromium.
- Not checked: Safari, a real phone.
- On request (2027-01-01, later), photographs sent by the owner one by one: after the white page, 1 the view from the balcony, 2 the path to the sea. Both are the very files already in public/images/residence. Order now: balcony, path, beach, evening (four screens); beach and evening are still provisional. Gate, terrace and bedroom are out, since nothing can stand between the balcony and the path; their entries are in commit 213983a.
- On request (2027-01-01, later still): only the balcony and the path for now, no provisional photograph left; the owner chooses what follows. The entries of beach and evening are in commit b125cf3.
- On request (2027-01-01, later still): the white page now reads, in the owner's words, "Directement sur la plus belle plage de l'île" and "Votre appartement se situe sur la plage de Sainte-Anne, ce qui vous permet de :". The sentence is left open: each screen finishes it, so its words start with an infinitive ("Voir la mer entre les palmes", written by the session; "Vous baigner à toute heure", the owner's). The owner's former two paragraphs (sunsets, frogs, water sports, Creole specialities) are in commit f54d008.

## The story by the wheel, no more pinned stage (2027-01-01)
- On request ("au lieu du palier, applique un récit au défilement"): the pinned stage and its passages through openings are gone (commit 26fb5ec has them). The white page and each photograph are whole screens in the flow; one notch of the wheel slides the page to the next one in 1.2 s, quick at first and slowing down on arrival, always with the screen exactly at the top of the window.
- Stops: top of the page, white page, each photograph, then the bedroom photograph the story uncovers. After that the page scrolls freely. Rules and trackpad tail in lib/walk/stops.ts; glide in components/SmoothScroll.tsx. Adding a photograph = one entry in content/walk.ts, nothing else to change (no height in CSS any more).
- Phones: no wheel; CSS scroll snapping (proximity) rests on the same places with the phone's own momentum. Nothing of this under reduced motion or on a screen lower than 600 px.
- Trap: Lenis returns before `preventDefault` when its `virtualScroll` option answers false, so the browser would scroll as well: the story prevents the event itself.
- Not checked: a real trackpad, Safari, a real phone.
- Seen once: e2e/units.spec.ts "keeps the white text readable on each photo at 1440px" read 4.42 instead of 4.5 while three suites ran together; 12 passes out of 12 when run alone. Cause not found.
- On request (2027-01-01, later): no white page any more. The opening text stands in white over the view from the balcony (`walkOpening` in content/walk.ts), and the separate balcony screen with its sentence is gone, since the same photograph cannot show twice in a row. The path finishes the sentence.
- Principle of the story (owner, 2027-01-01): each image is a premise, a fact the eye checks, which makes the next one obvious; the conclusion is the bedroom, then the apartments. Never displayed.
- On request (same day): the swimmers' legs (sainte-anne/baignade.jpg) carry "Vous baigner à toute heure", after the path. The path now says "Descendre à la mer pieds nus", written by the session: to approve.
- On request (same day): then sainte-anne/nautique.jpg, "Profiter des activités de la base nautique" (owner's words). Rights and exact beach of this photograph are still to confirm with the owner.
- On request (same day): then sainte-anne/restaurants.jpg, with the owner's whole sentence on the Creole specialities. The sentences of the owner's former text on the beach are all back in the story, sunsets and frogs excepted.
- On request (same day, "the scroll starts from the hero, to be fluid"). Measured: it did start there at 60 frames a second, but the curve covered 55 % of the way in the first quarter of a second, with no run-up. Fix: a curve that gathers speed then slows down, 1.4 s. The balcony photograph was lazy and could still be missing at the first notch: it now loads with the page, at low priority, over a dark ground. On phones the hero is a resting place too.
- On request (same day): "the hero is the first screen of the story". It already was its first stop; now it also looks like it. The header stays clear over every picture of the story and turns white only once the restaurants have left (components/HeaderScroll.tsx), where it used to turn white right after the hero and cut each photograph. The hero's words fade as it leaves, like the others, instead of sliding under the logo.
- On request (same day): the booking button is at hand at any moment of the scroll. The hero's own button is now fixed at the same point of the screen down to the foot of the home page (`.hero-booking`, `--cta-foot` in app/globals.css); it opens the same calendar anywhere. The sentences of the story stand above it, the footer ends above it, and a hairline keeps it visible on the night blue. It can pass over the strip of places of the map: a little more scroll frees it.
- On request (same day): the booking button belongs to the story only, not to the whole page. It stays from the hero to the restaurants and fades as the last picture leaves (`data-away`, components/HeroBooking.tsx). The extra room under the footer is gone.
- On request (same day): "on mobile the page must always slide to the same place". Cause: under a finger the story relied on CSS scroll-snap `proximity`, which only acts when the page is let go near a screen; a short swipe or a thrown one stopped anywhere. Fix: in the story a swipe of 24 px or more slides the page to the next whole screen, as a notch of the wheel does (`turnPagesByFinger`, components/SmoothScroll.tsx); the CSS snap is gone. Past the story the phone scrolls as usual, and a page that comes back to rest between two screens slides to the nearest. First version also moved the page after a scroll made without a finger (anchor, script), which broke beach and header tests: the settling now only follows a finger. Not tried on a real phone nor in Safari.
- On request (same day): one step number drives the story. The screens gone by are counted (`stepAt`, lib/walk/step.ts) into `data-story-step` and `--story-step` on <html>; the current screen and its words, the booking button and the new path follow from it (a point a screen at the right edge, a marker that goes from point to point). The IntersectionObservers of Walk and HeroBooking are gone. Screens are 100lvh tall, so that nothing of the next one shows on a phone whose bars have gone; what they hold is placed with svh, in the part that always shows. lvh equals svh in the test browser: the difference is only seen on a real phone.
- On request (same day): back to a stage, with a free wheel. `.walk-pin` stays on the screen for one screen of scroll a picture; the pictures come over one another. The wheel and the finger choose where the page stops (the page-by-page glide of SmoothScroll and lib/walk/stops.ts are gone); the decor follows at half a step a second at most and slows down on arrival (`chase`, lib/walk/step.ts, `PACE` in components/Walk.tsx). Without the script or under reduced motion the pictures follow each other down the page as before.
- On request (same day): the decor rests on each step. Between two steps it makes its whole way over the first two thirds of the scroll, then stands still on the last third, where the sentence shows whole (`decorAt`, lib/walk/step.ts); the sentence only shows on a decor at rest (`AT_REST`). The half-step-a-second limit still applies on top.
- On request (same day): the pinned stage is measured on the screen that is left when the bar of the phone is out (100svh), not on the whole screen: its height, the length of the track, the hero and the place of the words are in svh again. Only the photographs and their veil reach down to 100lvh, clipped by the track, so that no empty band shows once the bar is gone. Cause of the change: with a 100lvh stage, its foot (words, button zone) was under the bar whenever the bar was out.
- On request (same day): "forget my rules, use those of a professional". Rules kept: the scroll is the visitor's and the decor answers at once (the half-step-a-second limit is gone: it put up to eight seconds between the hand and the picture); a picture stands still for 0.2 screen on each side of its step, the same up and down (`decorAt`); a page left between two pictures never stays there, the decor goes on to the nearest while the page does not move (`IDLE`, `SETTLE` in components/Walk.tsx); the next picture rises like a curtain (clip-path, --in/--out) with a little depth, in place of the cross-fade that blurred two photographs; the words come up into place; a picture at rest comes closer very slowly.
- On request (same day): "the curtain is too slow". Measured notch by notch: the curtain followed the page pixel by pixel, so at the fourth notch it started to rise, fell back, and took 1.6 s to settle (it waited for the end of the smooth scroll). Fix: the curtain is no longer tied to each pixel. A picture holds until the page is a little past half-way to the next step (`HOLD` 0.55, `pictureAt` in lib/walk/step.ts); then the next one rises in one go, in about half a second (`RISE`). Coming back needs the page a little before half-way, so the decor never wavers nor turns back half-way. First try with a quarter of a screen never moved: the two thresholds overlapped, caught by the unit test.

## Design review, one style, booking path (2027-01-02)
- Owner: "you are a senior designer, evaluate the interface, find what makes no sense, then propose fixes". Review done from real screenshots of the eight pages at 1440 and 390 px. Two causes: each piece was designed alone; the same "Réserver" led to two places. The owner then approved the fixes one by one. Branch claude/admiring-dirac-mtvrow, commits fac434c to 789c3ac. What is left of the review: _ref/HANDOFF.md.
- One style: the menu uses the two families of the site, the night ground and gold ink of the footer, a square white button (Figtree and the pill are gone). lib/unitFacts.ts sums an apartment up the same way in the menu and on the cards; lib/siteLinks.ts gives the menu and the footer the same six pages. The home reviews are in body text (ReviewCard has no `large` any more) and their section no longer has a minimum height.
- Booking: every "Réserver" opens /[locale]/reservation; from an apartment, `?unit=<slug>` keeps it chosen (prop `preferred`). components/BookCta.tsx ends Tarifs, Photos, Situation and Avis; components/HeaderBook.tsx puts the button in the header of inner pages from 768 px.
- Owner's decision (2027-01-02): weekly rentals only, arrival on any day. A stay is 1 to 12 whole weeks (`isWholeWeeks`, lib/stay.ts); the 15 € short-stay surcharge and the 3-night minimum are removed. This answers "to confirm with the owner" of the Reservation section above: 84 nights at most, no short stay.
- Problem: the pricing page said "Location à la semaine uniquement" and "Séjour minimum : 3 nuits", and the calendar took any length. Cause: the subtitle came from the old site, the quote from a later build. Fix: one rule in lib/stay.ts, used by the calendar, by parseStay and by the texts. Refused by e2e/navigation.spec.ts "lets by the week only…" and "refuses an address that asks for a stay of three nights", and by lib/__tests__/stay.test.ts "lets by whole weeks only".
- Problem: "Réserver" in the menu and on an apartment page opened the contact form, without calendar or price. Cause: those links were written before the reservation page existed, and tests had fixed them. Fix: one destination; tests rewritten (e2e/header.spec.ts, hero.spec.ts, navigation.spec.ts).
- Problem: the header button stayed visible on a phone. Cause: `.header-book { display: none }` stood before `.btn { display: inline-flex }` in app/globals.css, same weight, so the later rule won. Fix: `.btn.header-book`. Refused by e2e/navigation.spec.ts "offers the booking in the header of the inner pages…".
- Problem: a page without styles and "Cannot read properties of undefined (reading 'map')" in the server log after a new build. Cause: again the `next-server` child of an earlier `npx next start`, alive on the same port with the old build (EADDRINUSE in the log of the new one). Fix: `pkill -f next-server` before each start. Same trap as in the Reservation section.
- Wrong in my review: "on a phone the summary is at the very bottom" (a fixed bar shows once an apartment is chosen); "unavailable days look like the others" (there is no availability data at all). Also: holes in a full-page screenshot were lazy images, not missing ones.
- Earlier choices reversed with the owner's word, each with its test rewritten: the menu's own face, the large reviews on the home page, "Réserver" kept out of the header bar (now only on the home page), stays by the night.
- Checked: tsc clean; 106 unit tests; on a production build with Chromium, the e2e suites navigation, reservation, hero, header, design-system, page-layout, footer, reviews, units and map pass. Not run since the changes: beach, host, walk. Not checked: Safari, Firefox, a real phone, the English pages by eye.
- Lint: 3 errors in _ref/logo/tour-2/planche.js (require), older than this work, left as they are.
- Later the same day: beach, host and walk run on a production build, 56 tests, 55 pass. The one that fails, e2e/host.spec.ts "uncovers the photo once it is scrolled to", passes when run alone (twice seen: fails beside walk, passes alone).
- Problem: that test finds the photo still half covered (clip-path inset 33 %) after its 3 s. Cause: the 0.8 s wipe of components/ScrollReveal.tsx is run by gsap, which moves an animation forward by 33 ms a frame at most when frames are late; the walk suite draws WebGL in software on the other worker and starves the frames, so the wipe lasts longer than 3 s. The site is not at fault and nothing of this session touched it. Fix: run host.spec.ts on its own, or with `--workers=1`; do not look for a bug in the reveal.

## The gallery in order, with previous and next (2027-01-02)
- Owner chose point 4 of the review ("Ordre de la galerie"). Problem: 41 photographs in file-name order, the kitchen first, the toilet in the same row as the beach; a viewer without previous or next. Cause: lib/gallery.ts read the folder and sorted the names, so the order was the date of the shoot.
- Fix: content/gallery.ts holds the order in five groups: the beach (6), the residence and the garden (14), then Sapotille, Maracudja, Carambole, each in the order of its own page (`unit.photos`, living room first, bathroom last) with a link to the apartment. lib/gallery.ts is removed. A new photograph must be added to a group: lib/__tests__/gallery.test.ts fails if a file of public/images/gallery is missing or shown twice.
- Confirmed by the owner the same day ("Oui"), first placed by resemblance: photographs 2026-10-14-47 (washbasin) and 2026-10-14-46 (toilet) were in no apartment; placed at the end of Carambole because of the same tiles and orange wall as 2026-10-14-45 (`MORE_OF_UNIT`).
- Viewer (components/Gallery.tsx): still `:target`, no JavaScript needed; each photograph links to `#photo-(n-1)` and `#photo-(n+1)` and shows "8 / 41"; numbers run across the groups (`offset`, `total`). components/GalleryKeys.tsx adds the arrow keys and Escape, with location.replace so that "back" leaves the viewer in one step (the links themselves still add one history entry each). Same viewer on the apartment pages.
- Tests: e2e/gallery.spec.ts (4), and e2e/page-layout.spec.ts now reads the gap on `#gallery .grid`. Run with page-layout and design-system: 113 pass. Not done: swipe on a phone, the black second in development mode, the viewer on a real phone.

## The card of Carambole without its air conditioner (2027-01-02)
- Owner chose point 2 of the review (photographs of the home cards). Problem: the card of Carambole showed a wall and the air conditioner above the bed. Cause: the card fills the screen and shows almost the whole height of the photograph (2026-10-14-43), so no `object-position` could put the top out of the frame.
- Fix: public/images/cards/carambole.jpg is the same photograph cut at 255 px from the top (2000 x 1078; `im.crop((0, 255, 2000, 1333))`, quality 90). `UNIT_CARD_PHOTOS.carambole.photo` gives it to the card through the new `photo` prop of components/UnitCard.tsx; focus moved from 72 % to 44 % so that a phone shows the bed, the window and the lamp. The apartment page and the gallery keep the whole photograph.
- Maracudja left as it is, on purpose: what the review called "a railing" is the view of the sea from the terrace, the argument of that apartment; a tighter cut (about 700 px wide out of 2000) would be blurred on a full-screen card. Sapotille untouched.
- Checked: e2e/units.spec.ts, 42 pass on the new build (sharpness and contrast of the white text on each card included); screenshots at 1440 and 390 px looked at. Not checked: a real phone.

## The map on the Situation page (2027-01-02)
- Owner chose point 3 of the review. Problem: the page that says where the residence is had no map, while the 3D map stood at the foot of the home page. Cause: the map was built for the story of the home page and never given to the page whose question it answers.
- Fix: app/[locale]/situation/page.tsx shows the same `IslandMap` in the same `.distances evening` section (sea ground, gold ink, title "Depuis votre porte"), edge to edge, between the address and the photograph. The page is now two `.page` blocks around that section. Nothing of the map itself changed; it draws and opens a place there as on the home page.
- Test changed: e2e/page-layout.spec.ts "keeps a readable line length" now leaves out the one-line notes of the map (`main p:not(.island p)`), which span the screen on purpose. New: e2e/map.spec.ts "shows the same map on the Situation page, before the text".
- Checked: the tests of map, page-layout, design-system and navigation that name the Situation page (17), on a production build; screenshots at 1440 and 390 px. Not checked: a real phone, Safari, Firefox; the weight of the map (three.js, relief) now also loads on this page when it comes near the screen.

## The places under the map in two rows (2027-01-02)
- Owner chose point 7 of the review. Problem: on a desktop the ten places stood in one row, 4 px apart, of unequal widths; a name touched the next. Cause: ten names that do not wrap need about 1340 px, the whole width of a 1440 screen, so the gap had been closed to 0.25rem to make them fit.
- Fix (app/globals.css, `.island-list`): from 1280 px wide and 700 px high, a grid of five equal columns, 12 px apart, in two rows; `--strip` goes from 4.25rem to 8.5rem on `.island-stage` there, so the words of a chosen place and the notes still clear the list. Below that size (tablets, phones, a phone on its side) the one strip that slides is kept as it was.
- Trap met: `--strip` is set on `.island-stage`, not on `.island`; an override on `.island` is silently lost.
- Test: e2e/map.spec.ts "sets the ten places in N rows…" at 1440x900, 1280x720 (two rows, equal columns, 12 px, no name wider than its column), 1024x768 and 844x390 (one row). Checked with the tests of the list, of the photographs over the screen and of the Situation page: 24 pass. Seen on screenshots at 1440 px, list alone and with a place open. Not checked: a real screen between 1280 and 1440 by eye, Safari, Firefox.
- Replaced the same day by the owner's word: "occupy the left area to align cities vertically to enhance objects positioning". The two rows are gone. From 1280 x 700 px the ten places stand one under the other in the empty sea on the left of the island (`.island-panel` 16rem wide on the page margin, hint above, `--strip: 0rem`), names all starting on one line; the foot of the map is free. From 700 to 859 px high, name and time share one line in a 20rem column, or the ten rows would pass the top of the map. With a place open, the column becomes a veiled side of the screen and the words and the photographer's name stand beside it (`--column`). Smaller screens keep the strip that slides.
- Problem met: the rows kept their old padding and direction. Cause: the plain rule `.island-list button` stands later in app/globals.css than the media block, same weight. Fix: `.island-list li button` in the media blocks. Same family of trap as `.btn.header-book`.
- Tests rewritten in e2e/map.spec.ts: "sets the ten places one under the other on the left of the island" at 1920x1080, 1440x900, 1280x720 (one column, inside the map, in its left third, no name cut); "keeps the places in one strip that slides" at 1024x768 and 844x390; "covers the whole screen with the pictures…" now asks, on wide screens, that the words stand beside the column. All pass on a production build. Seen on screenshots: home at 1440x900 and 1280x720, a place open at 1440, Situation at 1440. Not checked: Safari, Firefox, a real screen.
- Then, on the owner's word ("Durée à droite partout"): on every wide screen the name stands on the left of its row and the time on the right, in a 20rem column, so that names and times both line up; the special case for low screens (700 to 859 px high) is gone, one rule serves all. Checked: the three "ten places" tests and the photographs over the screen at 1920 and 1440 pass on a new build; screenshots at 1440x900, map and a place open.
- Then, on the owner's word ("on the picture menu should appear at the bottom"): the column on the left is for the map only. Once the photographs of a place are shown (`.island-stage:has(.island-card[data-shown])`), on wide screens the places go back to the foot of the picture in two rows of five equal columns, margin to margin (`--strip: 8.5rem` there), and the words return to the left margin above them. Do not bring the veiled side column back. Test: "covers the whole screen with the pictures of the chosen place…" asks again that the list end at the foot of the screen with the words above it, and on wide screens that it have two rows and the full width. 8 tests pass (five sizes of the picture, three of the column). Seen at 1440x900.

## The foot of the page and the reviews page, without their holes (2027-01-02)
- Owner chose point 6 of the review. Problem 1: on a desktop the foot of the page was 540 px high for about 250 px of content, half of it empty. Cause: `min-h-[60svh]` with `justify-between` in components/Footer.tsx, fixed by a test ("taller than half the screen"); no reason for it is written anywhere. Fix: the foot takes the height of what it holds (about 310 px at 1440). Test rewritten: e2e/footer.spec.ts "runs edge to edge on the night sea, no taller than what it holds".
- Problem 2: the reviews page set three reviews in two columns, the third alone under a hole. Fix: three columns from 1024 px (`lg:grid-cols-3` in app/[locale]/avis/page.tsx). New test in e2e/reviews.spec.ts "sets the three reviews of the reviews page in one row on a desktop".
- Not a hole but a choice, left as it is: the reviews carry no date on purpose (commit abded02 "drop the date under each review", tests "without a date"). The dates exist in content/reviews.ts (October 2018 to January 2019). Where the reviews come from is written nowhere: only the owner can say. Asked on 2027-01-02; the owner's answer: keep these three reviews as they are. Do not ask again, and add neither date nor source.
- Checked: footer, reviews and page-layout suites, 55 pass on a production build; screenshots of the reviews page at 1440 and 390 px.

## A way from the hero straight to the apartments (2027-01-02)
- Owner chose point 1 of the review (home page too long). Measured at 1440x900: hero 900 px, the walk 4500, the beach photograph that uncovers 2000, then the apartments at 6750 px, seven and a half screens down (12 454 px in all; 13 501 on a phone). Cause: the story was built to be read whole, and nothing let a visitor who came for the apartments pass it.
- Four ways were offered (a direct link; the link and no beach photograph; apartments before the story; a story of three steps). The owner chose the direct link only: nothing of the story is removed. Do not shorten or reorder the story without asking again.
- Fix: under the title of the hero, a plain underlined line "Voir les appartements" (`.hero-skip`, `dict.hero.seeUnits`, `href="#gites"`) in app/[locale]/page.tsx. Lenis (`anchors: true`) carries the page to the cards; the walk by the wheel does not hold it back. It fades with the other words of the hero when the story starts.
- Problem met: on a phone held sideways (844x390) the extra line made the words 37 px taller; centred on the screen, they rose over the top of the palm, under the header, and the test "keeps the top of the palm 124px under the top of the screen… at 844x390" read the text as the palm (12 px off). Fix: the line is not shown under 500 px of height (`@media (max-height: 500px)`); such a screen keeps the menu to reach the apartments.
- Tests: e2e/hero.spec.ts "goes from the hero straight to the apartments, past the story" at 1440 and 390 px; `.hero-skip` added to the contrast test of the hero (4.5 at least). Checked: the whole hero and design-system suites once (88 of 89), then the one that failed and the link after the fix. Seen at 1440x900 and 390x844. Not checked: a real phone, Safari, Firefox.
- Redone the same day on the owner's word: the underlined line was too discreet; the choice between the story and the rest of the site must be explicit and intuitive, "some users may not like this design and would rather simply read". The line `.hero-skip` is gone. Cause of the weakness: one small link under a large title says neither that a story follows nor that it can be left.
- New design, two pieces. (1) On the first screen, under the title, `.hero-choice`: one white frame, two equal cells, each naming what it does: "Suivre le récit ↓ / Du portail à la mer, en images" (`#plage`) and "Voir les appartements → / Sans passer par le récit" (`#gites`); side by side, one under the other below 640 px; not shown under 500 px of height (same reason as before). (2) All along the story, `.story-skip` "Passer le récit →", fixed in the lower right corner on the line of the booking button, shown from the first picture to the last (`html[data-story-step]` neither "0" nor "end"), never on the hero nor after the story. Texts in `dict.hero` (choice, story, storyNote, seeUnits, seeUnitsNote, skipStory), French and English.
- Nothing of the story is removed or reordered. The visitor who prefers to read leaves it in one click, before or during.
- Tests, e2e/hero.spec.ts: "offers two equal ways on the first screen…" and "starts the story from the first screen, and lets the visitor leave it at any picture" at 1440 and 390 px; the two lines of a cell are in the contrast test of the hero. Checked: hero, walk and design-system suites, 108 pass on a production build, one worker. Seen at 1440x900 and 390x844, hero and a picture of the story. Not checked: a real phone, Safari, Firefox; the right arrow is drawn thinner than the down arrow (glyphs of the font).
- The owner saw the two cells and the way out on screenshots and kept them as they are ("Garder ce choix", 2027-01-02).

## Ready to merge into main (2027-01-02)
- origin/main has no commit that the branch lacks: the merge is a fast-forward of claude/admiring-dirac-mtvrow. Not pushed to main: the owner's word is needed each time.
- Checked on the branch as it stands: tsc clean; 108 unit tests pass; lint shows only the 3 old errors of _ref/logo/tour-2/planche.js; the whole e2e suite run at once for the first time, one worker, production build, Chromium: 417 tests, 416 pass.
- Problem: the one that failed is again e2e/host.spec.ts "uncovers the photo once it is scrolled to", this time with one worker and alone too (1 run out of 3, the photo 0.09 % from uncovered when the 3 s ran out). Cause: the note of this morning was only half right. Load makes it worse, but even alone the 0.8 s wipe takes about 3 s here, because Chromium draws without a graphics card and gsap moves an animation forward by 33 ms a frame at most when frames are late; 3 s was the edge, not a margin. Fix: the test waits 8 s. Checked under the load that broke it: host and walk suites side by side, twice each, 58 pass. The site is untouched; on a real screen the wipe lasts 0.8 s. Running host.spec.ts alone is no longer needed.
- Not checked before the merge: Safari, Firefox, a real phone, the site in production.
- Merged: on the owner's word ("Pousser sur main", 2027-01-02) main was fast-forwarded from 9126bea to 238e1e7, one push. The site in production has not been looked at since. This note and the line of the handoff were written after that push: they are on the branch, one commit ahead of main.
- After the merge the owner looked at the site on line on his phone: "Tout s'affiche bien" (2027-01-02). Which phone and which browser was not said; Safari and Firefox on a desktop remain unchecked.

## Loading speed: first measure, nothing changed yet (2027-01-02)
- Owner: "we must make sure the site loads ultra fast", and asked for a handoff. Nothing of the site was changed. _ref/perf/measure.mjs reads what each main page downloads on its first load (production build, Chromium, phone and desktop); figures, what they show and the proposed method are at the head of _ref/HANDOFF.md.
- Heaviest facts: Situation downloads 1.5 to 1.7 MB of map at once (the map stands near the top there since today); the home page 1.1 MB of pictures, those of the story at 1920 px even on a phone; every inner page 191 kB of two apartment photographs nobody sees (cause not found, the closed menu is a guess); 220 kB of JavaScript on every page.
- Not measured: times on a real network, the site on line, Lighthouse. Times read on localhost mean nothing.

## Search engines: what may harm the site, nothing changed yet (2027-01-02)
- Read on the production build: same title and description on most pages, no robots.txt, no sitemap, no canonical nor hreflang, temporary redirect of `/`, no Open Graph, thin structured data, generic alt texts in the gallery. List, files and questions for the owner: _ref/HANDOFF.md, "Référencement (SEO)". The owner continues in a new session.

## Loading speed: the first corrections (2027-01-02)
- Owner's rule: "gain speed without losing quality". No photograph was made smaller or more compressed; the map was compared before and after.
- Measured on a production build, Chromium as a Pixel 7, 1.6 Mbit/s, 150 ms, processor four times slower (`NET=4g node _ref/perf/measure.mjs`; 3 runs of the home page, 2 of the map, within 1 %):
  | | Before | After |
  |---|---|---|
  | Home page loaded | 7.7 s | 3.3 s |
  | Situation loaded (one run, map not counted) | 5.3 s | 2.0 s |
  | Situation, last file of the map | 12.9 s | 10.3 s |
  | Gallery loaded (one run) | 5.9 s | 4.8 s |
  | Prices loaded (one run) | 2.7 s | 1.7 s |
  | First text, every page | 0.8 s | 0.8 s |
  | Photograph of the hero | 2.1 s | 2.1 s |
- Problem: every page loaded 191 kB of photographs nobody sees. Cause: the photos of the closed menu were `loading="eager"`. Fix (components/SiteMenu.tsx): they come after the `load` event, ahead of the click; opening the menu sooner loads them too. The total weight is the same, its moment is not.
- Problem: the whole story (0.9 MB) loaded with the hero. Cause: its pictures lie one over the other on the stage, so `loading="lazy"` takes them all for visible. Fix: `html[data-loading]`, set by the inline script of lib/hero-intro.ts, hides all but the first until `load` or the first scroll (app/globals.css). Without JavaScript nothing is held back.
- Problem: gsap (about 50 kB) on pages with nothing to animate. Cause: components/RollingLabel.tsx, in the footer. Fix: the same movement in CSS; the gsap curve was exactly cubic-bezier(0.52, 0, 0, 1). gsap still shows in the network list of those pages: it is Next fetching the home page ahead of a click on the logo. Kept on purpose.
- Problem: the map weighs 1.5 to 1.7 MB. Fix: AVIF copies of terrain, shade-dusk and satellite-2048 (1,149 kB to 596), JPEG kept for browsers without AVIF (`light` in lib/map3d/scene.ts). Made by _ref/carte/scripts/alleger.py: run it again after changing one of those JPEG files. Map rendered before and after: mean difference 0.5 to 0.7 level out of 255, 31 at most, nothing seen by eye. WebP was tried and dropped: it halves the colours, which are measures in terrain.jpg.
- Cache: pages were already static and cached a year by the server, scripts a year by the browser. Map and logo were asked for again at each visit (max-age=0), photographs every 4 hours; now a month (next.config.ts). **Consequence: to change a picture, give the new file a new name**, or returning visitors keep the old one for up to a month.
- The phone gallery was no fault: thumbnails within reach of the screen; the viewer loads nothing while closed.
- Hero: `fetchPriority="high"` added, no gain measurable here. Cause: the local server (HTTP/1.1) shares the line equally between files and ignores priorities. Only the site on line can tell.
- Problem: e2e/units.spec.ts "keeps the white text readable on each photo at 1440px" failed one time in four (4.42 for 4.5). Cause: the shot was taken when the photo was downloaded, not always drawn. Fix: the test waits for it to be drawn; 12 out of 12 since. Threshold untouched.
- Tests: e2e/speed.spec.ts (order of the photographs, menu, weight of the scripts, cache). Suites of everything touched pass: walk, hero, header, footer, gallery, design-system, units, host, beach, navigation, map, reservation, page-layout.
- Not done: three.js (about 180 kB) still loads at once on Situation, as the map is near the top; 70 kB of React and 46 kB of Next on every page are the price of the framework. Not checked: the site on line, Lighthouse, a real phone, Safari, Firefox.

## The pictures lighter, without loss (2027-01-02)
- Owner's request: reduce the size of every photograph without losing quality. Done on the 117 pictures of public/: 110 are lighter, 52.6 MB to 50.8 MB (-3.5 %), same names, same dimensions, every pixel the same.
- Method: JPEG rewritten with `mozjpeg_lossless_optimization.optimize(raw, copy=COPY_MARKERS.ALL)`, PNG with oxipng, lossless WebP encoded again with `exact=True`. The 7 others could not be made lighter without loss.
- Why not more: the photographs were already compressed once. At an equal look (SSIMULACRA2 90 or more) a new JPEG is heavier than the file (gallery/2026-10-31-2: 921 to 1098 KB); a lighter one is visibly worse by that measure (hero/allee -20 %, score 87). AVIF at quality 75 on map/detail-plage: -8 %, score 83. Do not compress these files again with loss; start from the originals.
- Trap: without `copy=ALL`, that tool drops the colour profile, and the tints may change.
- Trap: map/terrain*, coast*, shore*, shade* are data (altitude, coast line) read by lib/map3d: never compress them with loss.
- What visitors load is mostly set elsewhere: next/image makes AVIF/WebP at the size of the screen. Only the textures of the map are sent as they are.
- Checked: pixels and colour profile of the 117 files (Pillow), the 110 changed ones again in Chromium, 108 unit tests. Not run: the e2e suite, since no pixel, name or line of code changed.
- Then, on the owner's word ("Supprimer les 27 images"): the 27 pictures of public/ that the site never loads are removed (14.3 MB): map/satellite-8192-*, map/terrain-4096.jpg, map/coast.png, map/shade.jpg, hero/allee, hero/cocotier, hero/cocotier-seul (the source of cocotier-seul-ciel), six of sainte-anne, mosaique/, three of aube/, decor/. To take one back: `git checkout 238e1e7 -- public/<path>`.
- Trap: _ref/carte/scripts/relief_lieux.py read public/map/coast.png. It now reads coast.webp, the same pixels. terrain.py and ign_site.py still write coast.png, terrain-4096.jpg, shade.jpg and satellite-8192-*: after running them, do not commit those files.
- Checked: none of the 27 names in the built site; the 22 pages and the 93 pictures and relief files they name all answer; 108 unit tests.
- Also checked: the map, beach and hero suites, 130 pass on a production build, two workers. Trap: in a cloud session run `playwright test -c pw.local.config.ts`; the default file looks for a browser that is not installed, and every test fails with "Executable doesn't exist".

## The two speed works put together (2027-01-02)
- main had gained three commits of another session (lossless pictures, 27 unused files removed) while this branch was being corrected; merged here, both kept.
- The two notes disagree on one point: "never compress terrain and shade with loss", yet terrain.avif and shade-dusk.avif are made with loss from those JPEG files. Kept because the whole island was rendered with both and compared (see above); a dive stopped half-way was not compared. To go back: in lib/map3d/scene.ts, load the .jpg directly instead of through `light`.

## The wait for the map, told to the visitor (2027-01-02)
- Owner: "we need a robust loading mechanism that tells the user that the map is loading". The logo in its ring stays; what it says is new.
- Problems found in the former one: its sentence was only for screen readers; the ring turned the same whether the files came or not; on a silent network it turned for ever; on a cut network the map was given up, with the still picture meant for browsers without WebGL and no way to start again.
- Now (components/MapLoader.tsx, components/IslandMap.tsx, lib/map3d/download.ts): the ring turns until the first byte, then fills with the bytes really received, each file counted for its weight, never going back; the figure and a sentence under it. After 5 s, "Connexion lente…, vous pouvez déjà choisir un lieu" (true: the photographs open without the map). At 100 %, "La carte se dessine".
- A file that fails, or sends nothing for 12 s, is asked for again, three tries in all; the script of the map has 30 s. Then the message, a "Réessayer" button, and a new start by itself when the browser says the network is back. The still picture is kept for browsers without WebGL only.
- The weights of the files are written in lib/map3d/scene.ts (`progressOf`): change them if a file changes a lot, or the figure will move unevenly.
- Trap: in the sections of the evening `--persienne` turns to sand; "Réessayer" was pale on white. Its colour is written in full, and tested.
- Trap: the test that holds back a file of the map must name the .avif, no longer the .jpg.
- Tests: lib/__tests__/download.test.ts; e2e/map.spec.ts "waits for the 3D map…", "says when the pictures / the script of the map cannot come…". Pass: map, design-system, page-layout, speed suites, 113 unit tests. Seen at 1440x900, 390x844, 360x640, slow and failed.
- Not checked: a real phone, Safari, Firefox; the automatic new start when the network comes back; a silent server in the browser (unit test only). The loading itself is no faster: a map in two steps (light, then sharp) was offered, not decided then; see the last line.
- Merged into main on the owner's word and seen on line, https://pde-rho.vercel.app (2027-01-02): on a simulated slow 4G phone the figure climbs one by one and the map shows at 11.9 s; 4.7 s on a fast line, drawn without a graphics card. A cut network was not tried on line.
- The map in two steps (light, then sharp; about 5 to 6 s by calculation, not measured): the owner answered "Pas maintenant" (2027-01-02). Do not start it without their word. Moving to Cloudflare was discussed: no gain, the wait is the visitor's own line.

## Two pictures of the owner: the beach market and the boulevard (2027-01-02)
- Owner sent the boulevard of Sainte-Anne ("we must use it full-bleed", "strong added value"), then the market ("the market of the beach"). Where to put them was left open.
- Both are now steps of the story on the home page (content/walk.ts), after the restaurants: "Le marché de la plage / Choisir vos épices au marché de la plage", "Le boulevard / Flâner sur le boulevard, face au lagon". Those words are Claude's, not the owner's. The story goes from four to six steps after the opening: two screens longer; "Passer le récit" stays on each.
- Also on the map: the market is the 4th photograph of "La plage", the boulevard the 2nd of "Le bourg" (content/placeCards.ts). Files: public/images/sainte-anne/marche-plage.jpg, public/map/photos/bourg-boulevard.jpg, as sent.
- Veil: 0.52 and 0.50, close to the least that keeps 4.5:1 (measured step by step at 1440 and 390 px: 0.51 and 0.49).
- Tests changed with it: STEPS = 6 in e2e/walk.spec.ts; the market and the boulevard in e2e/speed.spec.ts; in e2e/map.spec.ts the place with one photograph is now the waterfall, the town has two. Pass: walk, hero (story and apartments), beach, speed, the map tests on places and photographs.
- To ask the owner: the rights on these two photographs.
- The market and the boulevard are on line since the owner's word (2027-01-02). Right after the release /_next/image answered 400 once for the market, then 200 in eight sizes and formats; most likely the release still spreading, not proven.
- Then the sunset sent by the owner ("coucher de soleil"): last step of the story, "Le soir / Finir la journée devant le coucher du soleil" (words by Claude), public/images/sainte-anne/coucher-soleil.jpg. STEPS = 7. Veil 0.52: the picture is dark, but the glare of the sun on the water lies right under the words (4.29 at 0.50 for the label). The flat veil dims the sun itself; a veil at the foot only would keep it, but gradients are refused outside the menu (e2e/design-system.spec.ts): ask the owner first. Not added to the map.
- The sunset is on line too, on the owner's word (2027-01-02), main = 00a35b9. Next steps and open questions: head of _ref/HANDOFF.md.

## Search engines: the corrections (2027-01-02)
- The address of the site is one line, `SITE_URL` in content/business.ts, today https://pde-rho.vercel.app. Canonical links, hreflang, sitemap, shared links and structured data all read it. The owner has not chosen the final address: when they do, change that line, then redirect the former address to the new one.
- Problem: same title and description on most pages. Cause: they came from the layout. Fix: one title and one description per page and language, `seo` in content/dictionaries, put together by lib/seo.ts. A new page needs its entry in `pagePaths` (which also feeds the sitemap), its texts, and its `generateMetadata`. The words are Claude's.
- Trap: Next replaces `openGraph` and `alternates` whole, it does not merge them; and a canonical written in the layout would be inherited by every page that has none. So the layout writes only the name of the site (seen on unknown addresses).
- canonical and hreflang (fr, en, x-default = fr) on every page; /reservation?unit=… counts as /reservation. The three Vercel projects, if public, now all name pde-rho.vercel.app as the original.
- app/robots.ts and app/sitemap.ts: 22 addresses. `/` to `/fr` is now permanent (308).
- Shared links: title, text and a 1200 x 630 picture (public/images/share, cut from the photographs of the site, made lighter for messaging apps). To change one, give it a new name.
- Structured data: address on the web, four pictures, price range computed from content/pricing.ts. No rating (owner's decision on the three reviews). **No coordinates on purpose**: the position of the house is marked "ESTIMATION à confirmer par le propriétaire" in _ref/carte/lieux.json.
- Gallery: each of the 41 photographs has its own description in both languages, content/photoAlts.ts, written after looking at each one. A photograph without a line there stops the build and the unit tests.
- Tests: lib/__tests__/seo.test.ts, e2e/seo.spec.ts. Pass: 117 unit tests, and the seo, gallery, navigation, units and speed suites.
- Not checked: the site on line, Google's own test of structured data, a link really shared in WhatsApp or Facebook. Nothing here makes Google visit the site: that takes Search Console, with the owner's account, once the address is chosen.
- Found on the way, not changed: the legal notice shows visitors "aucun numéro SIRET n'a été trouvé sur le site actuel. À compléter avant publication", and names OVH as the host while the site is served by Vercel.

## The apartments have their own page (2027-01-02)
- Owner: the photograph right after the last screen of the story must lead to the apartments through a presentation, instead of the three cards right under it; the three cards become a page of the site.
- New page app/[locale]/gites/page.tsx (/fr/gites, /en/gites): "Nos appartements", the same three full-screen cards, the booking at the foot. In the menu and the footer as "Appartements" (`nav.unitsShort`; the longer name broke on two lines in the menu of a phone).
- Home page: the photograph of the balcony shows alone, then its veil (0.50, at least 4.5:1, measured by e2e/beach.spec.ts) and the presentation come, 20 % of a screen further down (components/BeachParallax.tsx). "Chez Marie-Claude" now rises over it. The words are existing ones: `home.unitsTitle`, `home.introText`, `hero.seeUnits`.
- Ways in: "Voir les appartements" of the hero goes straight to the page; "Passer le récit" lands on the presentation (`#gites`, kept so that old shared links still work); "Retour aux appartements" of an apartment goes to the page.
- Problem found: under reduced motion the story never ended, so "Réserver" stayed on the screen down the whole home page, over the new button. Cause: components/Walk.tsx measured one screen on `.walk-pin`, which without motion is as tall as all the pictures. Fix: the window is measured then. Test: e2e/beach.spec.ts "presents the apartments and leads to their page".
- Problem: in a cloud session every Playwright test fails at once, "Executable doesn't exist". Cause: the repository's Playwright expects another browser build than the one installed. Solution: a config outside the repository with `launchOptions.executablePath: "/opt/pw-browsers/chromium"`; do not install a browser. Dependencies: pnpm, not npm.
- Pass: beach, host, navigation, units, footer; the parts of hero, walk, header, speed, page-layout and design-system that touch the change; unit tests. Seen at 1440x900 and 390x844. Not checked: a real phone, Safari.
- Merged with the search engine work of the other session: the page has its entry in lib/seo.ts and its texts in `seo.units` (words by Claude); the sitemap now holds 24 addresses.
- Title on the photograph: the owner asked for an indicative title instead of "Trois appartements, une plage", and refused slogans ("Ouvrez la porte, la plage est là" and others). Now "Nos appartements" / "Our apartments", the name of the page it leads to (2027-01-02).

## The page of the apartments, made to compare (2027-01-02)
- Owner: "the layout of the photos clashes with the design and with the intuition of the user". Cause: the page had kept the full-screen cards of the home page. Two photos touched and read as one; Carambole, the smallest and cheapest, had the largest place; a black veil (0.53) dulled bright rooms; portrait crops cut the photos; names and prices stood low, never seen together.
- Now: three equal cards, whole photos, text below, the three seen at once at 1440x900. components/UnitCard.tsx has two variants, `choice` (this page) and `other` (foot of an apartment's page, unchanged); the portrait and landscape layouts, the veil and the crop points are gone.
- Trap: with the price at the end of the line, a gap of 12 px made it touch the name of the next apartment. It stands under its own apartment.
- The photos are the same as before. They do not show the same thing (a living room, a view, a bedroom), so the rooms cannot be compared from them: choosing three of one kind is the owner's call.

## The phone and the address leave the menu (2027-01-02)
- On request: taken out of the menu, left to the contact page, which already held both ("Coordonnées directes"). On a phone that block stands under the form, so the address is also given at the top, under the number, with the link to the map; the form stays within reach (below 600 px, e2e/page-layout.spec.ts).
- The foot of the page still gives both on every page: not asked, not changed.
