# MedLeaf Delivery: homepage enhancement preview

An **enhance-only** rebuild of the MedLeaf Delivery homepage (https://medleafdelivery.com/). Every word, heading,
image, logo, link, title, meta tag, canonical and JSON-LD block is kept exactly as the live page has it, and so is
the section order. This layer only adds interaction, motion and responsiveness, plus a few small UI labels
("Prev", "Next", "Read more", "Copied ✓", day tabs, "Close", the city search and the deal countdown).

- **Preview:** the website link of this repository (top right of the repository page). The preview is `noindex`.
- **Captured from:** the live homepage on Monday 7 December 2026 (Pacific time): the December deals
  ("DEC 1 – 31") and their images. The build clock is 2026-12-07 18:56 PT.
- **Stack:** static HTML, CSS and vanilla JavaScript. No framework, no library, nothing fetched on click.

## How the page is put together

| File | What it is |
|---|---|
| `index.html` | The live homepage's own markup, with every section the live site streams in placed where it renders. Platform scripts removed (see below). |
| `styles/medleaf.css` | The live site's stylesheet, unchanged (tokens untouched). |
| `styles/overrides.css` | **Every new style.** Scoped under `html.ml-fx`, so if the enhancement script does not run, nothing in it applies. Uses only the site's own colours: navy/black, lime `#a8fc18`, pink, lavender, blue, white. |
| `scripts/site.js` | Vanilla stand-ins for what the live Next.js app does in the browser: age gate, mobile menu, Cities popover, waitlist modal, floating SMS button, hero button "magnet", today's deal by Pacific weekday, the "orders today" number, the hero's background video. |
| `scripts/enhance.js` | The enhancement layer, section by section (below). Add `?fx=off` to the URL to see the page without it. |
| `scripts/a11y-widget.js` | The live site's accessibility widget, kept. |

Rules the build follows: animate only `transform` and `opacity` (one exception: "Read more", see the reviews row);
`prefers-reduced-motion` turns off autoplay (the hero video included), marquees, tilt and the magnet and leaves plain fades; every
interaction works from the keyboard with a visible focus ring; touch targets are at least 44 × 44 px where that
does not cover a neighbour; with JavaScript off, every section shows its full content.

## Changelog by section

The reference column names the closest pattern on the five sites the brief listed (React Bits, Arc UI,
HorizonX, uberdesigner, Bencho), checked on 2026-12-08. **Only the interaction idea was borrowed: no code,
asset or branding was copied**, and each effect was rebuilt in vanilla JS/CSS in MedLeaf's palette. The
licences require exactly that: React Bits (MIT + Commons Clause) forbids redistributing its components or a
ported version, and HorizonX, uberdesigner and the Pro tiers of Arc UI and Bencho forbid passing on their source.

| # | Section | What changed | Reference (pattern only) |
|---|---|---|---|
| 1 | Header | The header now actually stays at the top. On the live site it scrolls away, because `body { overflow-x: hidden }` breaks `position: sticky`; the fix uses `overflow-x: clip`. After the hero it gains depth: a light backdrop blur, a soft shadow and the brand's pink-to-blue hairline (the live header is already solid black). "Order Now": lime glow on hover, press-down scale and a ripple. Mobile menu: slides in from the right with large targets; focus stays inside; Esc, the overlay or any link closes it; focus returns to the button. | Arc UI [Site header](https://uiarc.dev/components/blocks/site-header) (turns solid on scroll); HorizonX [Animated Button Press](https://horizonx.so/explore/animated-button-press); HorizonX [Animated Sheet](https://horizonx.so/explore/animated-sheet) |
| 2 | Hero | **The card is now a bento grid** ("Live Bento", the layout picked from three hero concepts). The heading and its paragraph fill one tile; the 4.9 rating and the orders count become two tiles beside it, each with a large figure; the deal and the "Shop Everyday Deals" button share a full-width tile below, which adds a countdown chip ("Ends in …") reading the same end date as the Everyday deal card. On phones the heading tile runs full width, the two figures sit side by side, and the button runs full width under the deal. Every word, link and heading is the live one, in the live order: the build only adds two wrappers, a class and the chip's empty placeholder, and stops if anything else would change. The live colours stay (yellow stars, the pink-to-blue "Best Weed", lime "San Diego" and button). The tiles are dark glass, opaque enough that their text keeps at least 4.5:1 over any frame of the photo or the video. The grid is in place from the first paint, so nothing moves when the scripts run; with JavaScript off or `?fx=off` the live card shows unchanged. Tiles lift 4 px with a soft glow on hover and on keyboard focus, the stars shimmer when the rating tile is hovered, and the orders tile's live dot pulses. None of this runs with reduced motion, and the button then no longer grows or sweeps either. The whole rating tile is the link to the Google reviews, a 44 px target (the live pill is 34 to 38 px tall); it is keyboard-reachable, smooth-scrolls to the reviews and moves focus there. The live background video is kept (the same file, no sound) and follows the live rules: it never plays while the age gate is open or with reduced motion (here the widget's "Stop Animations" counts too), it fades in over the photo once it can play, and if it cannot play the photo stays. It starts once the page has finished loading and the hero is in view, so it never competes with the hero photo, the largest thing on the first screen. New: a pause button, 44 px, at the top right of the hero, after the hero's content in the tab order; the live site has none, and video that moves for more than 5 seconds needs one (WCAG 2.2.2). The bottom corners were left to the fixed accessibility and text-us buttons, and below 1024 px the card keeps clear of the pause button. The video used to be copied out of its template in a way that WebKit (Safari's engine) never loads; it now loads there too: on the published preview, WebKit loads the whole video with no error (playback in a real Safari was not tested). "X orders today" counts up from 0 on load, as the live page does. The HTML now carries the last known number, so the page never shows "0" (the live server HTML does). | Live Bento: one of three hero concepts made for this preview (no outside reference); React Bits [Count Up](https://reactbits.dev/text-animations/count-up); rating tile: no match found; video pause button: (accessibility fix, no reference) |
| 3 | Trust ticker | The CSS marquee becomes a scripted one at the live speed (one set every 30 s). It pauses on hover, focus or tap, and can be dragged or swiped with momentum. The duplicated loop items are `aria-hidden="true"`. With reduced motion it becomes a static wrapping row. | React Bits [Logo Loop](https://reactbits.dev/animations/logo-loop) (hover pause); Arc UI [Footer marquee](https://uiarc.dev/components/blocks/footer-marquee) (drag and throw) |
| 4 | Google reviews | An accessible carousel over the live scroller (a labelled region with `aria-roledescription="carousel"`, each review a labelled slide, a polite live counter): snap swiping on touch, Prev/Next on larger screens, a "3 / 22" counter, arrow, Home and End keys, and mouse drag. "Read more" opens a cut-off review in place with a smooth height animation (the brief asked for that; it is the one animation that is not transform or opacity), and the full text is already in the HTML. Fix: the live row sets `touch-action: pan-x`, so on phones a vertical swipe that starts on a review does not scroll the page; it now does. | Arc UI [Carousel](https://uiarc.dev/components/carousel); Arc UI [Expandable text](https://uiarc.dev/components/expandable-text) |
| 5 | Today's Deal and Everyday Deals | Both cards stay exactly as they are. Each gets a live countdown chip in Pacific time ("Ends in 14h 0m", "Ends in 23d 14h"); after the end it reads "Deal ended" and the card stays. Today's Deal follows the visitor's Pacific weekday and switches at midnight, as on the live site. "View All Weekly Deals" opens a slide-down panel with Mon–Sun tabs, today's tab selected, using the accessible tabs pattern. All seven deals are already in the HTML, so the page does not navigate away; with JavaScript off, the link still goes to the live deals page. On hover, the banner scales to 1.03 and a light runs round its gradient border. | Arc UI [Announcement bar](https://uiarc.dev/components/announcement-bar) (sale countdown "Ends in"); Bencho [Sweep button](https://bencho.dev/blocks/sweep-button) (Pro; light travels round the edge); uberdesigner [ai glow button](https://uberdesigner.ai/t/ai-glow-button); Arc UI [Tabs](https://uiarc.dev/components/tabs) |
| 6 | Shop by Category | On hover or keyboard focus, the photo zooms slightly, a lime "Shop {Category} →" label slides up on a dark pill that keeps it readable over the photo (using each tile's own category name), a soft spotlight follows the pointer and the live tilt is kept. On tap or click: a ripple plus a brief loading shimmer while the shop opens. | React Bits [Spotlight Card](https://reactbits.dev/components/spotlight-card); React Bits [Magic Bento](https://reactbits.dev/components/magic-bento) (click wave); HorizonX [Animated Skeleton](https://horizonx.so/explore/animated-skeleton) (shimmer); Bencho [Progressive blur](https://bencho.dev/blocks/progressive-blur) (Pro; caption rises on hover) |
| 7 | Shop by Strain | Flip cards: hover flips them on desktop (as live), tap flips them on touch, Enter or Space flips them from the keyboard, and focusing the back's "Order Now" turns the card. The back shows the card's THC range, description and "Order Now", all already in the HTML. They flip on hover and focus without JavaScript too. On phones the four cards become a horizontal swipe row with snap scrolling. | React Bits [Flip Card](https://reactbits.dev/micro/flip-card); swipe row: no match found |
| 8 | Premium Brands | Of the brief's two options: logos rest in greyscale on hover-capable screens and come to full colour with a slight lift on hover or keyboard focus. On touch screens they keep their colour. Every logo and link is untouched. | React Bits [Chroma Grid](https://reactbits.dev/components/chroma-grid) |
| 9 | How It Works | The live animated timeline is kept and fills with scroll. Each step is focusable and clickable, and lights up with its part of the line. Fix: step 3's text and icon could stay at opacity 0 on the live site; the reveal never starts from 0 now, and the last step lights when the line reaches it. | HorizonX [Animated Stepper](https://horizonx.so/explore/animated-stepper) |
| 10 | App section | Tapping, clicking or pressing Enter on the APPFIRST20 code box copies it, with an animated "Copied ✓". Phones and tablets show only the badge for the visitor's platform (App Store on iOS, Google Play on Android); desktops show both. Both links stay in the HTML. | Arc UI [Copy button](https://uiarc.dev/components/copy-button); uberdesigner [copy hex](https://uberdesigner.ai/t/copy-hex) |
| 11 | Delivering Across San Diego County | A city search above the cards filters and highlights them live, and says "✓ We deliver here" or offers "Coming soon, join the waitlist". That button opens the waitlist on the page with the city preselected, instead of leaving it. Hidden cards are only hidden: every card stays in the HTML. The card phone numbers were already `tel:` links on the live site. | HorizonX [Animated Combobox](https://horizonx.so/explore/animated-combobox) (highlights matches); HorizonX [Animated Filter Shuffle](https://horizonx.so/explore/animated-filter-shuffle); uberdesigner [hot slice](https://uberdesigner.ai/t/hot-slice) |
| 12 | Stay in the Loop | The call, text and email rows were already `tel:`, `sms:` and `mailto:` links on the live site; they now have hover and press states. No email field was added (see client notes). | (no reference needed) |
| 13 | Site-wide scroll reveal | Fixes the blank-section problem. The live entrances start fully invisible, so sections can render blank or late while scrolling. Now only content below the fold at load is held back, and never hidden: it starts at opacity 0.4 and 16 px, triggers when about 15% is visible, finishes in 380 ms, and siblings are 50 ms apart. If the observer never fires, a scroll check and `beforeprint` release everything. The hero is never held back. | HorizonX [Animated Scroll Reveal](https://horizonx.so/explore/animated-scroll-reveal); React Bits [Animated Content](https://reactbits.dev/animations/animated-content) |
| 14 | Floating SMS button | The live behaviour is kept: it springs in after 50 px of scroll, bobs near the top and grows on hover. It now rises above any button or link it would cover (e.g. the "Order Now" at the end of How It Works) and clears the footer. If clearing something would put it in the top part of the screen, it steps aside instead, so it never covers the mobile header or menu. | No match found (nearest: Arc UI [Support widget](https://uiarc.dev/components/blocks/support-widget), Pro, a launcher only) |
| 15 | Accessibility widget | Its "Stop Animations" now also stops this layer's motion. Its own utility classes are styled: the live markup names them, but the live stylesheet never compiled them. Its transform reset no longer un-centres the dialogs. | (fix, no reference) |

Site-wide also: visible two-tone focus rings, press feedback, and invisible 44 px touch areas for small links and
buttons wherever the larger area does not reach a neighbouring control.

## Removed from the preview only

Platform runtime, not content. None of it is visible on the page:

- Next.js runtime scripts (30): the preview renders the same markup statically.
- Google Tag Manager (3) and the Cloudflare Insights beacon (1): analytics.
- The Cloudflare email-protection decoder (1): the two protected email links were decoded at build time, so they
  read as on the live page.
- The WebMCP tools script (1): it answers AI agents by calling the site's `/api/…` endpoints, which a static
  preview does not have.
- Cloudflare Turnstile on the waitlist: it only works on the live domain (see client notes).

## QA verification

Run on 2026-12-08 against this build at 360, 390 and 1440 px. The live site was compared with the same fixed
clock, and its trackers were blocked.

| Check | Brief requirement | Result |
|---|---|---|
| seoguard | The SEO freeze list matches 100% | **PASS.** 534/534 frozen items match in the built HTML, in the preview's HTML and on the rendered page: the title, 20 meta tags, the canonical, 3 hreflang links, 8 head links, the JSON-LD, 70 headings (levels and order), 307 text occurrences, 27 images with their alt text and 96 links. 0 missing, 0 violations. Declared differences: the robots tag (noindex on the preview); two Next.js runtime tags removed; the font and stylesheet served from the preview's own folders; the age-gate text kept in its template until the gate opens. |
| chromediff | Text, images and links match the baseline with zero missing; only motion and interaction differ | **PASS** at 360, 390 and 1440. Missing text 0, images 27/27, links 97/97, nothing changed since capture. Extras are only the allowed UI labels and the declared weekly panel (7 day cards). Three declared layout changes: Shop by Strain is a swipe row on phones (1,230 px shorter at 390), the city search adds 100 px, and at 360 the hero is 56 px taller (the bento, and the room kept clear of the video's pause button; at 390 and 1440 it is the live height). |
| formparity | The waitlist and contact forms keep their fields and endpoints | **PASS.** 56/56 field rows, endpoint `POST https://medleafdelivery.com/api/join-waitlist` unchanged, contact rows 4/4. The preview sends nothing (0 `/api/` requests). |
| contrast | Every new hover, focus and active state passes WCAG AA | **PASS.** 0 new failures: 167 text elements measured at 390 and 190 at 1440, plus 6 hover states at 1440. The 9 failures that remain are on the live page too (listed in client notes). New labels over photos or gradients cannot be measured by script; see the note under this table. |
| linkcheck | Zero broken links; every CTA routes to its original destination | **Shop CTAs 17/17 route to their live destinations.** 58 of 61 unique link targets pass. **3 are broken on the live site as well** and are kept, because destinations are frozen: the App Store app link (twice) and "Read all 112 App Store reviews" (HTTP 404), and the shop's "Vapes" category `/menu/categories/disposable-vape/` (HTTP 404). |
| geosweep | The delivery-area search covers every active and coming-soon city | **PASS.** All 13 active and 16 coming-soon cities (the live waitlist's own 16 options) at 360, 390 and 1440, 240/240 checks. Each city is found by its full name and by a partial upper-case name; every coming-soon city's button opens the waitlist with that city preselected; a city outside the area ("Los Angeles") says "No match"; no card is ever removed. The sweep's self-test catches 2 of 2 planted faults. |
| Keyboard-only and reduced motion | A keyboard-only test and a test with reduced motion on | **PASS.** 317/317 scripted checks over 1440, 390 and 360, with no console errors in any run. They cover: the enhancement layer section by section (223, the hero bento included: tiles lift 4 px on hover and on keyboard focus and settle back, a one-digit orders count starts at its tile's edge, 4.9 and the count share a line on phones, a tap anywhere on "Shop Everyday Deals" reaches it, and the hero's countdown matches the Everyday card's); a keyboard-only tour (126 tab stops at 360 and 390 px and 134 at 1440, the hero video's pause button included; every stop shows a visible focus indicator and is scrolled into view, focus never lands in hidden content, every new control is in the tab order); reduced motion (static ticker, plain fades from 0.4, the orders number shown at once, no pulsing dot, no tile lift, the hero button neither grows nor sweeps, strain cards cross-fade instead of turning, the SMS button does not bob); JavaScript off (all 11 sections fully visible, the ticker still runs in CSS, the weekly link goes to the deals page, orders never 0); `?fx=off`; the accessibility widget; the age gate; and the app badge on iOS and on Android. |
| Accessibility widget | (the live site's own widget, kept) | **PASS.** 97/97 checks, including its "Stop Animations" over this layer's motion. |
| Hero background video | Kept from the live site; reduced motion, keyboard, 44 px targets, LCP | **PASS.** 64/64 checks in Google Chrome. The video starts after the page has loaded, with the live attributes (muted, looping, inline, no preload, the photo as poster), plays, and fades in over the photo while the card stays on top. The pause button works by mouse, Enter and Space, and its label switches between "Pause background video" and "Play background video". Reduced motion and the widget's "Stop Animations" remove the video and bring the photo back, whether on from the start or switched on while it plays; switching them off brings it back. Behind the age gate nothing loads until "I'm 21 or Older". Scrolled out of view it pauses, and it plays again on the way back unless the visitor paused it. With JavaScript off only the photo shows; `?fx=off` keeps the live behaviour without the button. The button was placed and checked at 14 screen sizes from 320 × 568 to 1920 × 1080: always inside the hero, clear of the card's words and controls, never under the fixed accessibility or text-us buttons at any scroll position, and tappable. When it sits under the sticky header, tabbing to it scrolls it fully into view. With the bento, the card also keeps clear of the button itself at 360, 390 and 1440. The largest paint stays the hero photo: on a throttled phone (CPU 4x, 1.6 Mbps), 2,144 ms with the video and 2,140 ms with it blocked. The browser behind the other rows plays the video too, so those checks ran with it on. |
| Lighthouse | Mobile and desktop; LCP < 2.5 s on mobile, CLS < 0.1, INP < 200 ms | **On the published preview (this version, with the hero bento), first visit (the age gate opens, as on the live site), mobile: performance 99, accessibility 100, best practices 100; LCP 2.0 s, CLS 0, total blocking time 10 ms** (first paint 1.2 s). **Desktop: performance 100, accessibility 100, best practices 100; LCP 0.5 s, CLS 0, total blocking time 0 ms. Returning visit (age already confirmed, so the hero video plays), mobile: performance 99, accessibility 95, best practices 100; LCP 1.9 s, CLS 0, total blocking time 10 ms. Desktop: performance 100, accessibility 95, best practices 100; LCP 0.5 s, CLS 0, total blocking time 0 ms.** On both visits the largest paint is the hero photo; the video loads after it. The live homepage scores accessibility 94 on the same returning visit, and the two audits that fail are the live page's own, both frozen by the brief: 7 small grey labels in the app section ("$75 minimum order for this app offer" and the app reviews' dates and names, 3.9 to 4.2:1), and the review titles (h3) that follow the h1 with no h2 between. Lighthouse lists 74 more items under contrast: blocks below the first screen that wait for their scroll-in effect at 40% opacity (the effect never starts from invisible). Lighthouse does not scroll, so it measures them at 40%. Once they have come in, none fails: axe then finds only the same 7 as on the live site. The hero video changes none of this: with it blocked, Lighthouse lists the same 81 items. Nor does the hero bento: the same 81 items on mobile (78 on desktop), none of them in the hero. SEO scores 63 to 66 for one reason only: the preview's own `noindex` (the single failing SEO audit is "page is blocked from indexing"). Every SEO tag of the live page is kept (see seoguard). The host must compress text files, as GitHub Pages does: on a local test server that sends them uncompressed, a returning-visit mobile run scores 73 to 74 (LCP 5.2 s). For comparison, the live homepage on a first-visit mobile run (trackers blocked) scores performance 74, accessibility 95, best practices 96; LCP 5.5 s, total blocking time 230 ms. Lighthouse 12.8.2, simulated: mobile at 412 px on slow 4G with the CPU slowed 4x, desktop at 1350 px. |
| Tap response (INP) | INP < 200 ms | **PASS.** Lighthouse cannot measure INP during a page load, so a lab test drove the page with real taps and key presses on a 390 px touch screen with the CPU slowed 4x. The browser's own Event Timing recorded 25 interactions and each one's input-to-next-paint time. The slowest was 128 ms (opening the mobile menu, the first tap after the page loads). Covered: the mobile menu, the rating pill, the review carousel and "Read more", the weekly-deals panel and its day tabs, pausing the ticker, flipping a strain card, copying the app code, typing in the city search, and opening and closing the waitlist. The hero video starts just after the page loads, so on the build before the bento the test was repeated in Google Chrome 8 times with the video and 8 times without it: the slowest interaction per run was 120 to 184 ms with the video and 120 to 176 ms without, under 200 ms in all 16 runs. Two changes keep it there: the video starts at an idle moment, and it pauses while the hero is out of view. Before them, 2 of 5 runs with the video reached 200 ms or more (312 ms typing in the city search, 200 ms opening the menu). |
| Release gate | Our own definition of done for a preview (6 checks) | **Published with a recorded override.** Passed: no invented content (24 claims, all traced to the live page or declared facts) and no trace of the source platform (12 files). Three checks fail on measuring limits; each was verified, and the override approved, before publishing. The em-dash rule fires only on the three verbatim live sign-offs (client note 8). The responsive sweep's 3 age-gate findings are identical on the live site, where React-generated ids keep the sweep from pairing them (client note 14). Its other findings are the new "Read more" buttons, measured by their 67 × 20 text box, although their tap area is 87 × 44: a tap 10 px outside the text lands on the button, 18 of 18 at 360 and 390. A CSS scan reads screen-size breakpoints such as `@media (min-width: 640px)` as fixed widths; the page is exactly as wide as the screen at 360, 390 and 1440. One check is recorded as a gap: it wants a browser capture of the mobile menu button that it does not find. The button sits on the right, and the keyboard and tap tests above cover it. |

New labels that sit over a photo or a gradient (the "Shop {Category} →" labels and the countdown chips, the hero's
included) cannot be measured from computed colours, so they were measured from pixels instead. For each of 27
label states at 360, 390 and 1440, the text colour was compared with the worst background pixel directly behind
the letters. **All pass AA:** the lowest is 6.07:1 and the highest 19.6:1. The category label got a dark backing for this:
without it, "Shop Flower →" measured 4.41:1 over its photo at 390.

## Client notes

Things we noticed but did not change, because the brief freezes them or they are a decision for you.

1. **Email sign-up.** "Stay in the Loop" promises deals by email, but the section has no email field. As
   instructed, none was added. Adding one needs a list provider (and its endpoint) from you.
2. **Waitlist on the preview.** The form keeps the live fields and endpoint, but the live endpoint requires a
   Cloudflare Turnstile token that is only issued on medleafdelivery.com. So the preview never sends, and says
   "Preview only: not sent". On the live domain, keep Turnstile when this layer is merged.
3. **Broken links on the live site** (kept as they are): the App Store links for "MedLeaf Dispensary"
   (`apps.apple.com/us/app/medleaf-dispensary/id6754936154`, twice, plus its "see all reviews" link) answered
   HTTP 404 on 2026-12-08, and so did the shop's "Vapes" category (`/menu/categories/disposable-vape/`).
4. **Brand logos with the wrong alt text** on the live page (kept word for word): the City Roots logo says
   "Raw Garden", Lights Out says "Stiiizy", Quiet Kings says "Kiva", Direct says "Jetty Extracts" and UP! says
   "Wyld". This affects screen readers and image search.
5. **The 4.9 rating pill** sits next to the Weedmaps icon ("4.9 · 2,397 verified reviews"), and, as the brief
   asked, it now scrolls to the Google reviews section. If the rating is Weedmaps', you may prefer it to link
   to your Weedmaps page.
6. **"Orders today."** The live server HTML says "0", and the live page's script then calculates the number from
   the time of day (0 before 8:00 PT, rising to 500 at 21:30); it is not read from orders. The preview keeps that
   behaviour as found, and writes the number into the HTML so it never shows 0. Please confirm you are
   comfortable showing it.
7. **Contrast on the live page** (9 measured failures, kept because colours are brand-frozen): the review
   sign-offs and dates ("— Linz2772", "Dec 2025", …) at 3.94:1, "We're here to help" at 3.8:1, "$75 minimum
   order for this app offer" at 4.16:1, and "We partner with the most trusted names in cannabis" at 4.28:1.
   AA needs 4.5:1.
8. **Em dashes.** The only em dashes on the page are three of the live review sign-offs ("— Linz2772",
   "— E-2112", "— Farfie7"). They are kept verbatim.
9. **Holiday hours.** The live site's code still carries last season's "Adjusted Holiday Hours" notice
   (31 December 2025 and 1 January 2026). It is not on the homepage as captured and is not in this preview. If
   you want one for this season, the dates need updating.
10. **Defects on the live homepage that this preview fixes:** the header scrolls away instead of sticking;
    sections can render blank or late while scrolling; How It Works step 3 can stay blank; a vertical swipe that
    starts on the reviews row does not scroll the page on phones; the accessibility widget's own styles never
    compiled; several touch targets are under 44 px.
11. **Still under 44 px:** five city links in the footer's dense list at 360 px (for example "Del Mar" at 51 × 23 px
    and "Vista" at 44 × 23 px). A bigger touch area would cover their neighbours, so they keep the live size.
12. **Layout on phones.** Shop by Strain is a horizontal swipe row (as the brief asked), so the page is shorter;
    the city search adds about 100 px above the city cards.
13. **Preview only:** a `noindex, nofollow` robots tag, no analytics, no Turnstile and no WebMCP. The app
    manifest's icon and start addresses are written relative to the manifest, so they also work from the preview's
    subfolder (at a site root they name the same files). When this layer goes onto the live site, all of these
    stay as they are there.
14. **Age gate on small phones.** At 360 px the age-gate box's text lines end 2 px past the right edge of the
    screen, on the live site and in the preview alike (the preview keeps the live markup and styles). Nothing
    scrolls sideways.
15. **Hero scroll effects not reproduced.** On the live site, the hero's background (the photo, and the video
    inside it) drifts down as the hero scrolls away, up to 30% of its height, and the hero's content (the card)
    fades out over the first half of that scroll. This preview has neither: the first build did not capture
    them. They can be added on request (off with reduced motion, like every other effect here).
16. **Hero video poster.** The video's poster is the desktop photo (87 KB), so phones download it on top of
    their own 34 KB photo, for an image that shows at most for a moment before the video's first frame. The
    live site does the same, and the preview keeps the live markup. Dropping the `poster` attribute would save
    that download.
17. **The hero on small phones.** The bento is taller than the live card. On every portrait size checked from
    360 × 640 up (360 × 640, 360 × 740, 375 × 667, 390 × 844, 412 × 915), "Shop Everyday Deals" is on the first
    screen. On a 320 × 568 screen (the first iPhone SE) and on phones held sideways it needs a short scroll, where
    the live card keeps it in view. Below 1024 px the card also keeps clear of the video's pause button, which
    places it a little lower on short phones. On some short phones the fixed accessibility button (bottom left, as
    on the live site) covers the left end of the hero button until the page scrolls; the button's text and most of
    its area stay tappable. If the 320 px case matters to you, the live card can be shown on screens that short.
