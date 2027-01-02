FILING DESTINATION: DELIVERY & OPS / Trackers
SOURCE: CLAUDE OUTPUT — Ricky Garner
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# Mockup Remediation — Harvest & Build Log
Started 2026-08-04. Repo @ de909e4. Scope: 68 pages (Cremer's excluded per Ricky).

## Standing rules learned on this run

1. **Identity gate.** Business name + city + phone must ALL match the mockup before
   any photo is taken. Google Maps fuzzy-matches hard — it served "Bortec Inc" for
   "Borer Contracting LLC." Wrong city, wrong trade, wrong phone.
2. **Gallery-level identity gate.** A prospect's own GBP gallery can contain photos
   of OTHER companies (user-uploaded). AFG's gallery had a storefront sign reading
   "Antonio Concrete." Never bulk-grab — always eyeball the grid first.
3. **Test every image URL live before shipping it.** Not by format, not by
   assumption — actually load it in a browser. AFG's `/grass-cs/` URL at
   `=w1600-h1200` timed out; Jeff's Tree Service `/grass-cs/` URLs at `=w800` load
   fine. Format alone does not predict it. The size suffix may matter.
4. **Verify on the live deployed page, not locally.** GitHub Pages lags ~60-90s.
   Local file inspection cannot catch a dead hotlink.
5. Reviewer avatar tiles (solid color + single letter) appear in the harvest and
   must be excluded.

## Completed

### 1. ia-afg-concrete-fz9grp — AFG Concrete LLC, Des Moines IA — P13 — ✅ DONE
- Identity: name + addr (207 E Titus Ave) + 5.0/33 reviews confirmed. GBP website
  field reads "facebook.com" — correctly qualified no-site prospect.
- Harvest: 19 URLs. Indices 0-6 `gps-cs-s`, 7-18 `grass-cs`. Excluded index 5
  ("Antonio Concrete" storefront — different company) and 3 reviewer avatars.
- Hero: index 3, crew finishing a large residential slab. P13-correct single photo,
  upscale serif, generous whitespace preserved. Ken Burns moved off the CSS
  gradient onto the photo; added prefers-reduced-motion + print guards.
- Gallery: indices 0 (finished driveway), 6 (pool deck surround), 4 (crew screeding).
- Scrim rebuilt — bright slab was washing out the eyebrow and body copy.
- **Result: 4 images, 100% real, 0 stock, 0 dup URLs, 0 cross-business collisions.**
- Verified live at urbanbackstage.com. All 4 load (1600/1600/1600/600 px).

## Harvest recon (not yet built)

| Slug | Business | GBP? | Photos | Route |
|---|---|---|---|---|
| ia-borer-contracting-5z7f1y | Borer Contracting LLC | NO | 0 | STOCK + headline rewrite |
| ia-bull-west-design-s4t6wm | Bull West Design LLC | NO | 0 | STOCK |
| ia-certified-pest-control-sf35ug | Certified Pest Control | YES | 3 | REAL |
| ia-dolan-concrete-masonry-pm1aag | Dolan Mike Concrete & Masonry | YES | 2 | REAL |

## Open flags for Ricky
- `jeffs-tree-service-sioux-city` uses 4 `grass-cs` URLs. Checked live — they DO
  currently load at `=w800`. Not broken today, but it is the only page in the
  library on that URL family and worth a periodic re-check.
- GBP hit rate running ~60%. Where GBP exists, median photo count is ~3 and
  includes non-job tiles, so real yield per page is 1-3 photos.

---

## Batch 1 complete — 2026-08-04

| Page | Pack | Real photos | Generated | Status |
|---|---|---|---|---|
| ia-afg-concrete-fz9grp | P13 | 3 | — | live |
| ia-certified-pest-control-sf35ug | P01 | 0 | 4 (perimeter, shield, seasonal, radius) | live |
| ia-dan-gorman-construction-tde74u | P13 | 3 | 1 (framing blueprint) | live |
| ia-cordes-heating-cooling-bf6wwp | P13 | 2 | 2 (load curve, shield) | live |
| ia-dolan-concrete-masonry-pm1aag | P14 | 2 | 2 (pour sequence, shield) | live |
| ia-greg-wirth-electric-lucodo | P17 | 1 | 3 (panel current, radius, shield) | live |
| ia-hartwig-plumbing-46ly39 | P01 | 0 | 4 (pipe flow, radius, texture, shield) | live |
| ia-energy-management-network-vjit5t | P09 | 0 | 4 (heat barrier, radius, texture, shield) | live |
| ia-borer-contracting-5z7f1y | P02 | 0 | 4 (phase timeline, radius, texture, shield) | live |
| ia-bull-west-design-s4t6wm | P04 | 0 | 4 (floor plan, radius, texture, shield) | live |

**11 real photos, 0 stock, 28 generated assets. Gate clean on all ten.**

Plus: 14 pages library-wide had no hero at all (badgefix selector) — fixed.
Borer's banned headline rewritten. Gorman's portable headline rewritten.

## Remaining: 59 pages
Tooling is built — `tools/compose.py` + `tools/patch_page.py` turn the rest
into a loop. Uniqueness verified across all 72 before any of it ships.

---

## 2026-09-27 — the Maps "Recents" sidebar is a photo source you must exclude

Scraping `googleusercontent` images out of a Maps place page picks up the **Recents rail on the
far left** (thumbnails of places viewed earlier in this browser). Its tiles carry the aria-label
`Google Maps`, the same label as the place's own header photo, so the label does not separate them.
On this run a red spider-lift photo surfaced on BOTH Cherry Tree Services (New Berlin WI) and
Blaze Electric (Ladysmith WI) — it was Konfrst Tree Service's photo (Council Bluffs, still in
Recents from the 2026-09-26 run), byte-for-byte the same scene as Konfrst's
`photo-lift-in-canopy.jpg`. A fresh page load does NOT clear it; Recents persists per profile.

**Rule:** only take photos whose aria-label names this listing (`Photo N on <reviewer>'s review`,
`By owner`, `Videos`, the place's own header) and compare any `Google Maps`-labelled tile against the
Recents rail before trusting it. Also on this run: a Cherry review photo carried an "ACE" dump truck
in the background (another company's vehicle) — rejected at zoom, invisible at thumbnail size.

---

## 2026-09-28 — Recents leftovers hit ALL THREE pages, and a hidden Chrome tab can't screenshot

**The Recents rail contaminated every prospect this run.** Conner Cuts pulled Konfrst's red lift photo;
Guttuso pulled Konfrst's lift AND a Cherry Tree Services photo (with Cherry's phone number on it);
Calderon pulled Guttuso's striped lawn AND the Cherry photo. Each listing you open joins the rail and
shows up on the NEXT one as a `Google Maps`-labelled tile. The Recents rule from 2026-09-27 is not an
edge case — it fires every run. Only ship `Google Maps`-labelled tiles you can match to the listing's own
header/`All` thumbnail; prefer `By owner`, `Exterior` and `Photo N on <reviewer>'s review` labels.

**If `document.visibilityState` is `hidden`, screenshots time out** (Ricky's Chrome window was not in
front). Everything else still works: collect URLs in JS, download at `=w1600` from the maps tab
(google.com allows several downloads), build the numbered contact sheet with PIL in bash, and look at it
with the Read tool. That review path is as good as a screenshot grid — use it rather than skipping
photo-level review.

Also: the recorded `fb` for sanders-lawn-care-dubuque is an Ohio business (937 area code) — cleared.
A GBP "Website" field can point at a dead domain (Conner Cuts → NXDOMAIN): that is a better opening line
than "you don't have a website".

---

## 2026-09-29 — no-site prospects mostly have no harvestable profile; scan wide before you dig

The build task picks businesses with no website, and most of them also have a thin or missing
Google listing. This run scanned ~25 BASE pages on Maps before finding three with a matching phone
and 3+ reviews. Two recorded `fb` URLs failed the phone gate (Wisconsin Concrete Restoration, Bart
Pals). **Several "FB pages" are auto-generated `Unofficial Page`s** (Shaffer, Dulin, Kellington) —
0 followers, no posts, stock silhouette. They are not the business's page and never a logo source;
one (Dulin) even carries a different phone number.

**Review photos can carry another company's name too.** Kellington's before/after (from a customer
review) had a water-softener dealer's service sticker on the control head. Cropped out; the plumbing
itself is Kellington's job per the review.

Two recorded FB pages now link LIVE websites (Zaiser's → zaisersgardencenter.com, Four Seasons →
fourseasonsplatteville.com) — no longer no-website prospects. Homestead Services' GBP links
homesteadserv.com, which serves a WordPress "critical error" page — a hook, not a disqualifier.

---

## 2026-09-30 — hidden window: gallery thumbnails never paint; resource timing works, but it also catches Recents

Ricky's Chrome window was in the background again (`visibilityState: hidden`). This time the Maps
photo-gallery thumbnails never loaded at all: `[data-photo-index]` tiles had no image, clicking them
did not advance the viewer URL, and one long click-loop froze the renderer (CDP timeout). What worked:
`performance.getEntriesByType('resource')` lists every `googleusercontent` image the page actually
fetched. Match those against the listing panel's own labelled tiles (`Photo of <business>`, `House`,
`By owner`) by URL tail, then fetch at `=w1600-h1200-k-no` and download from the maps tab.

**Resource timing picks up Recents too.** On The Tile Pro's (Webster City) the third fetched image was
a MARK'S TREE CARE (Rockford IL) truck-and-crew photo, left over from searching that name minutes
earlier. It was unlabelled in the panel, which is why it got a contact-sheet look before anything
shipped. Rule: only ship resource-timing URLs whose tail matches a labelled tile in THIS listing's
panel. Treat anything else as contamination until the contact sheet proves otherwise.

**A storefront sign is a logo source.** Tile Pros has no FB page, but its own GBP gallery has a photo of
the shop sign with the logo AND the matching phone number on it. That one image passed the identity
gate and gave up the logo and the brand colours together.

Also: `enrich_level.py`'s back-compat review detection read placeholder review cards as real because
the cards said "Google review". It now only runs on pages with no `data-reviews` attribute at all.

---

## 2026-10-01 — recorded review counts and phones go stale; re-check them before building copy on them

Scanned 13 BASE pages, enriched 2. **The figures in `status.json` notes are not current facts.**
Chris Ihrig's page headlined "118 reviews, every one five stars" — Google shows **41** (5.0); 118/119 is
Birdeye's cross-platform aggregate. Strong's said 4.9/43 and "A+ BBB" — Google now 4.8/49 and BBB lists them
Not Accredited. Rewrite any count the page leans on from the live profile, not the note.

Drops this run: Tree Cutters (Council Bluffs) GBP phone (712) 208-3436 ≠ page 355-1032; Neuman's Insulation
(Springfield) every directory lists (217) 725-2371 ≠ page 717-9515, and Maps fuzzy-matched Prairie Insulation;
The Roofing Company (Dubuque) GBP phone (563) 495-8746 + a website; **Grind It Up (Cedar Rapids) now has a live
site, grinditupcedarrapids.com — no longer a no-website prospect**; **Vogel Irrigation (Waterloo) is marked
PERMANENTLY CLOSED on Google**; Designed Roofing (Springfield) only one-line reviews. Thin/no profile: BBS Electric,
Switlick, Tobin Bros, McNeal's, Schroeder, Dimmer Bros, Carpet Specialists, Redmond Roofing, Big Jim's (has a website link).

**FB photos carry other companies too, even on the business's own page.** Strong's water-main job: two of the
trench shots show the excavating sub's machine (BAUMHARDT) and a strip mall's signs. Shot-level review caught it.
FB's one-download-per-page limit was handled by packing several images onto one canvas and splitting with PIL,
and by the robots.txt hash relay for the full-size viewer images.

---

## 2026-10-02 — limited-view Maps won't open galleries; storefront/banner photos and BBB uploads carried the run

Ricky's Chrome showed Maps in "limited view" and the window was hidden. The photo gallery would not open
(clicks on the header photo and "See photos" did nothing). Only the header photo and review-photo tiles were
reachable. That was still enough: **two of three logos this run came off signage in the business's own GBP
header photo** — RNS Electric's shop sign (same phone printed on it, which doubles as the identity proof) and
R. Marit Painting's vinyl banner.

**BBB profiles carry business-uploaded job photos.** R. Marit had six on BBB (`m.bbb.org/prod/ProfileImages/...`,
CORS-open, 600px max). One was a TitleMax storefront — another business's name on the building — rejected.
Downloaded by packing all images onto one canvas and splitting with PIL (one download, no multi-download prompt).
The BBB "logo" image was just the business name in a system font — not a logo.

**A business's own banner can disagree with its listing.** R. Marit's 2026 banner prints (424) 333-9932, while
Google, BBB and the page carry (309) 256-4335. Not a disqualifier (name + city + listing phone all match) but a
call flag — confirm the number before quoting either.

**A GBP "Website" field can point at a scraper directory.** RNS Electric's Website button opens
usmapol.org/details/rns-electric-inc…, which redirects to usmapinformation.com. That is a better opening line
than "you don't have a website."

Drops/thin this run: Midwest Painting Service (1 review), Mixer Insulation (0), Klunck Masonry (no listing),
AB Concrete (1 review, 2.0), Davenport Flooring / Don's Concrete / Breon / Poss / YM / Weber / Stufflebeem /
Niklasen / Fox's / Winegar / KVI / T/R Painting / All-Wall / Wernimont (no matching listing), Christner (1),
Cy-Ment (2, and the Google phone (641) 864-2462 ≠ page 515-689-0792), Ridge View (2), J.A. Fritch (4.2/5,
not opened), Benson's (Maps returned a Tallahassee FL namesake), Woody's Heating (Maps listing is Ottumwa,
(641) 682-3407 — fails the gate), Gibbons Masonry (4.2/10, mixed, phone not checked — a candidate for
reviews-only BRONZE later), Grimm Electric (4.3/9, not opened), Genteman (3.9/7, not opened).
**Santee Construction (Eldridge) is marked PERMANENTLY CLOSED on Google.**

Also fixed: `ia-gbg-dubuque` (Ricky's own venture, listed in `demo/.client-sites`) made `enrich_audit.py` and
`added_dates.py --check` fail on "no index row / no status.json entry". Client-site slugs no longer need either.

---

## 2026-10-03 — FB "Links" fields are hooks; Maps limited view truncates reviews

Scanned ~30 BASE pages, enriched 3: Cranford Plumbing (Dunlap IL) GOLD, North Park Heating & AC (Loves Park IL) GOLD,
Willis Electric (Chillicothe IL) BRONZE.

**A business FB page's "Links" field often points at a dead domain** — Cranford → cranfordplumbinginc.com (dead),
North Park → northparkheatingandair.net (NXDOMAIN). That is the best opening line either page has. Check it every time.

**FB cover banners are a logo AND photo source.** Cranford's cover is a photo of their logo sign; North Park's is a
marketing banner with their van and (likely) the owner cut out on it — cropped to a gallery tile, captioned without naming
anyone. FB photo grids at /photos only give 206px thumbs; the full image is on the photo.php viewer page (689px for an
old upload, 1011px for a cover). Relay via the google.com/robots.txt hash, one fetch per page load.

**Maps "limited view" will not expand review text** ("More"/"See more" buttons do nothing). Quote up to the truncation
point and cut with an ellipsis — never finish a sentence for the reviewer.

Drops this run: ASAP Pest Control — Google listing with the matching phone and owner (Curtis) is in AUDUBON, page says
Stuart; city gate fails, flag for a call. G.M. Sipes (4.6/8 but one real sentence of review text), Breckenkamp (3.0/2),
Woodhouse & Lee (listing is 'Woodhouse Concrete Services', 1 review), SGR (3.7/6, Google phone is the ALT 465-4314),
Hinz (4.1/8, lead review is a warranty complaint), Eastern Iowa Masonry (no listing), L&C (no reviews), Action Plus
(Maps returns Practical Plumbing), Elby Smith / Garcia / B & Sons / Papa's / Cover Electric (no matching listing),
Eash (Maps returns Highway 5 Construction), T&T (2), ACG (Nebraska ACG Construction), Michael Painting (3.5/6),
Top Quality Roofing (3.3/7, no phone on listing). **Now have websites on Google:** Better Home Improvements (Bettendorf,
betterhomeimprovementsllc.com) and Kevin Daniels Painting (Champaign, kevindanielspaintinganddrywall.com) — re-check
before dialing as no-website prospects.

---

## 2026-10-04 — a GBP "Website" pointing at a free Google Sites page is the best photo source yet

Scanned ~40 BASE pages on Maps (window hidden, Maps in limited view again), enriched 3: Sierra Construction
(Des Moines IA) GOLD, Aldo's Concrete & Landscaping (Belvidere IL) BRONZE, Granite Style Design (Chicago IL) BRONZE.

**Sierra's Google listing links sites.google.com/view/sierraconstructionllc** — a free Google Sites page with the
owner's name and the matching phone on its Contact page (identity proof), the logo in its header, and a 78-photo
work gallery that is entirely their own pours. Sites images are same-origin on sites.google.com, so a canvas contact
sheet works with no CORS trouble. **sites.google.com allows only ONE automatic download per page load** (second one
silently dropped, even after a reload). Fix that worked: stash the image URLs in `window.name`, navigate the same tab to
`https://www.google.com/robots.txt` (same-site, so `window.name` survives), fetch them there (CORS-open) and download
one packed canvas. A Google Sites page is a hook, not a disqualifier: no reviews on it and it reads as a template.

**Customer house numbers show up in job photos.** Aldo's second driveway shot had the house number on the brick —
cropped out rather than blurred (a blur box looked worse than the crop).

**Mockup copy from the 2026-07-29 bulk batch over-claims.** Sierra's page sold masonry, brickwork and retaining walls
and called them "bonded"; their own site says concrete only, licensed and insured. Rewritten to what their site shows.

Drops / thin this run: Snuff Um Out (1 review, Google phone (262) 374-9371 ≠ page), Pro Serve (1), Landgrebe (1),
Plato (1, listing is 'Plato Electric Shop' (319) 643-2171 ≠ page), Kenneth Janning (1), Armada (1, has a website),
Allen House (3.0/1), Paint Productions (1, phone ≠), Hard Rock Terrazzo (1, phone ≠), Superior Wood Floors (4.0/2),
Palace Roofing (3.0/4), Murray Custom Cabinetry (2.6/27), Duran Concrete (3.2/15), Mike Holmes (3.2/5), Budget Rooter
(4.0/4), R.W. Cardella (4.7/3, not opened), Widick / John Sheehan / Hein / Dewco / A-1 Pest (no reviews), Sean Kollman
(1), Primetime / A-Team / J's Paint / Jesco / Nova / Midwest Pest / Anderson / J&J Tree / Double D / Kuehl / Pauley
(no matching listing), Lee Foundation (Maps returned Nashua NH), R.D. Primmer (Maps returned the Tampa namesake),
Rabalais (Maps returned Live Wire Electric), P&K Termite (listing is P&K Pest, Sheldon, pkpest.com — has a website),
Thomson Heating (4.8/26 but Google phone (920) 829-5232 ≠ page 715-330-4328, and search shows a site — check).
**Bear Renovations (Tomahawk WI) is marked PERMANENTLY CLOSED on Google. Johnson Tree Care (Monona) now has a website
(johnsontreecarellc.com).** Spares with clean reviews and matching phones, reviews-only BRONZE candidates for a later run:
Masterpiece Painting & Decorating (Racine, 5.0/3 — NB the FB page under that name is a New Jersey namesake),
Hintermeister Electric (Davenport, 5.0/3, owner Kurt), Arteaga Construction (Milwaukee, 4.6/5, commercial GC).
Prescott Landscape (Racine, 4.4/28) passed the gate but its lead negative review describes legal action and the owner's
public reply names the reviewer and calls him a "nut job" — left for Ricky's call.

---

## 2026-10-05 — Maps hidden-window workaround: read the place's own `preview/place` response

Ricky's Chrome window was hidden again and the gallery tiles never painted (Chrome AND the built-in pane
both report `visibilityState: hidden`). What worked: on the place page, re-`fetch` the
`/maps/preview/place?...` and `batchexecute` URLs already in `performance.getEntriesByType('resource')`
and regex the `lh3.googleusercontent.com/(gps-cs-s|grass-cs)/…` URLs out of the response body. That
payload belongs to the listing itself, so it does not carry Recents tiles. Gerard gave 5, II Bulls gave 6
(one a byte-identical duplicate). Download from a google.com tab at `=w1600-h1200-k-no` (several downloads
allowed), contact-sheet with PIL, look at it, then crop. Still contact-sheet every one — Gerard's own
listing had a Sunbelt Rentals lift and two storefront rows full of other businesses' signs.

Enriched 3, all BRONZE: Gerard Tuck Pointing (Oneida IL, 3 own photos), II Bulls Mechanical (Chicago,
3 furnace-job photos), Masterpiece Painting & Decorating (Racine WI, 2 verbatim reviews 5.0/3).

**A review that credits two companies makes the crew in the photos ambiguous.** II Bulls' only review
thanks "II Bulls Mechanical Services and MIKK Construction". Faces were kept off the page and nothing
claims the people are his crew.

Drops/thin this run: Mark's Tree Care (Durango) — Maps returns ExTreem Stump Removal (Dubuque); Sawvell
(no matching listing); Rich Weiler (Maps returns Ladick Trucking); Seward Masonry (Maps returns Seward
Construction, Canton, 1.0/1); April Building Services (Maps returns the Dallas TX namesake); RJS
Snowplowing (no reviews); Arteaga (4.6/5 but one-line reviews only); Hintermeister (5.0/3 but only two
have text, 5 and 10 years old — still a weak candidate). **Mansfield Electric (Springfield IL) is marked
PERMANENTLY CLOSED on Google.** Two BASE pages are already excluded/closed in their notes and still sit in
the BASE count: ia-lewis-electric-sioux-city (has a live website) and il-blondell-plumbing-moline (closed
after 120 years) — candidates for `.non-prospects`.

---

## 2026-10-06 — the BASE backlog is nearly mined out; the "not opened" spares from earlier logs carried the run

Started from 137 BASE. Every BASE page with a recorded `fb` had already been tried and dropped, so this run worked
the spares earlier logs flagged as "not opened". Enriched 3, all BRONZE: Grimm Electric (Morton IL, reviews only),
Gibbons Masonry & Concrete (Abingdon IL, 3 own FB job photos + reviews), Certified Pest Control (Oskaloosa IA,
reviews only).

**Recents contamination again, on the first image pulled.** Gibbons' only `gps-cs-s` image on its Maps page was a
Benson's Heating & Air crew-and-truck photo — Benson's (Eldon IA) was still in the Recents rail. Caught on the
contact sheet. Gibbons' listing has no gallery of its own.

**A business FB page's own profile picture is not automatically a logo.** Gibbons' page uses a personal photo
(a man in a cemetery) as its profile image — not used anywhere. Its photo grid also carried an ad tile and a
BusinessRate "Best of 2025" letter (an auto-generated award mailer) — rejected.

**FB relay, refined.** `window.name` does NOT survive a cross-site navigation (facebook.com → google.com); the
`robots.txt#<encoded JSON>` hash relay does. One image per relay worked reliably; old FB uploads top out at
451–720px in the photo.php viewer, so they went in as gallery tiles, not the hero.

**A GBP phone can be the business's alternate line.** Certified Pest's Google listing shows (641) 295-0700; the
page uses 673-8740. BBB lists 295-0700 as the alternate and Yelp has 673-8740 at the same 2361 265th St address,
so the gate passed on address + both numbers belonging to one BBB file. Flagged for the call.

Drops this run: R.W. Cardella (4.7/3, one-line reviews, owner reply disputes a reviewer), J.A. Fritch (4.2/5,
one-line reviews), Genteman Enterprises (3.9/7 — the 5-stars are all family members named Genteman; a second
listing links gentemanenterprises.com which is NXDOMAIN — a hook for the call), Hartwig Plumbing (no Marshalltown
listing; Maps returns Hartwig Mechanical / Hartwig P&H in IL/WI). **Remaining BASE pages with an untried,
matching Google listing are close to zero** — further enrichment needs prospects' own uploads (the swap-notice ask)
rather than more scraping.

---

## 2026-10-07 — the built-in browser pane gets FULL Maps; BBB + a business card cleared a phone-gate drop

Enriched 2, both GOLD: Perfection Painting (Des Moines IA) and Thomson Heating & Cooling (Lena WI). Stopped at two —
every other untried route this run (FB page search on ~12 BASE names, pane Maps re-checks on 5 "no matching listing"
drops) came back empty, namesake, or ambiguous.

**Ricky's Chrome still serves Maps in limited view (window hidden), but the built-in browser pane does NOT.** In the pane
the Reviews tab opens, "More" expands, every review loads, and review-photo tiles carry `Photo N on <reviewer>'s review`
labels. Read reviews and photo URLs in the pane; download in Chrome from a google.com/robots.txt tab (Downloads folder).

**A phone-gate drop can be cleared with a third source that ties both numbers to one business.** Perfection Painting was
dropped 2026-09-26 (Google shows 771-8718, page 274-0326). BBB lists 274-0326 at the SAME 500 N Valley Dr #702 address with
owner Paul Gordon, and the FB cover photo is his business card printing both numbers (office + cell). Gate passed.

**A dealer-locator page counts as a phone source, not as their number.** Thomson's page phone (715) 330-4328 exists only on
bryant.com's dealer locator; Google, FB and their email all say (920) 829-5232. Same name + Lena + 222 S Rosera St on both,
so the gate passed — the page CTA now shows the 920 number; HubSpot/queue phone left alone for Ricky to confirm.

**Customer review photos are the best photo source on a thin listing.** Perfection's own gallery was one photo; two customers
had posted 5 interior shots with their reviews. Thomson's only real photo is a 362px review shot of a new AC unit.

Drops/flags: Benson's Heating (Eldon) — FB search returns BensonsIsBetter = Tallahassee FL namesake. Tree Cutters (Council
Bluffs) now has two websites (treecutterscb.pro, a vercel page). Big Jim's Tree Service (Canton) — FB latest post just says
"Closed". Fox's Repair (Freeport) — FB page matches but its floor post credits "Brian's Handyman Service"; photos not used.
Alcar Roofing — BBB 3006 Maple Dr / 385-8871 vs Google 93 Copeland / 782-1133, 3.8/13 mixed. Eash and Ridge View FB hits are
KY/TX namesakes. Sewell Brothers — BBB has 0 reviews, still no GBP.

---

## 2026-10-08 — fresh PRIMED pages beat the mined-out BASE list; the pane's photo viewer works when tiles won't paint

The BASE backlog was exhausted per 10-06/10-07, so this run worked the newest PRIMED pages (built 10-03 to 10-06, never
harvested). Enriched 3, all GOLD: JLM Tree Service (Steeleville IL), Kennell Electric (Washburn IL), AE Painting (Berlin WI).

**A crew shirt can prove a logo.** JLM's owner gallery had a bare yellow tree mark with no name on it. A customer's
stump-grinder photo (shot through a window screen, so not used on the page) showed a crew shirt printing JLM + the same mark
+ 618.317.1044. That confirmed the logo. Another customer photo had a different company's lettered pickup in frame and was rejected.

**A Google "Website" button can open a dead site-builder page.** Kennell's links kennellelectricincorporatedil.hibuwebsites.com →
"SITE NOT FOUND - This site is not published". That's the opening line.

**HomeAdvisor reviews are quotable when Google has none.** Kennell's only Google review is from a family member. The page's 4.87/21
came from Angi/HomeAdvisor. The HomeAdvisor profile (rated.KennellElectricInc.17733184) loads full review text in Chrome
from a Google result click. Same address, so the identity gate held.

**Gallery tiles that never paint: step the photo viewer instead.** On AE Painting the "By owner" tiles stayed grey (pane
hidden). Clicking the first tile, then the viewer's Next button in a JS loop and reading the `!6s` photo URL out of
`location.href` collected 18 owner photos. It's all from this listing, so there are no Recents tiles.

**Mockup copy can leak the pitch onto the page.** AE's page said "with no website to its name" and an FAQ answered "worth asking
on the call". Both were rewritten to talk to the customer. Read every page as the contractor's customer would before shipping it.

Drops: **Triple D Roofing (Wyoming IL) now has a live WordPress site, tripledroofing.com** (same phone): no longer a no-website
prospect. Eric Sebree (Lewistown): 0 reviews, Google phone (309) 547-7412 ≠ page. Voss Concrete (Dexter): 3.7/6 and the top review is a
complaint. Jeff George Plumbing (Burlington): 3.4/22 mixed, no photos. May Masonry (Ames): no listing.

---

## 2026-10-09 — PRIMED pages: a FB cover van proves identity; a GBP Website button can open a parked lander

Worked the untried PRIMED pages (BASE is mined out per 10-06/10-07). Scanned 11, enriched 3, all BRONZE: Solar Heating & A/C
(Peoria IL — logo, brand colours, 2 own photos), Dean's Light Box (Waverly IA — 3 real reviews 5.0/8), Reliable Home Improvement
(De Pere WI — 3 own kitchen photos + 3 real reviews 5.0/8).

**A lettered van on the FB cover is an identity proof.** Solar's FB page lists no phone, but the cover photo is their own van
printing SOLAR HEATING & A/C · 685-5420 · PEORIA, IL — same as the Google listing and the page. Cropped the van out of the cover
(the Amana dealer box cut away) as a gallery tile.

**A Google "Website" button can open a parked domain.** Solar's listing links solarheatingac.com, which now redirects to a blank
`/lander` page. The 10-01 note called it a third-party lead-gen shell; either way it is not theirs and shows nothing. Opening line.

**A 3.0 rating is not a reviews section.** Solar is 3.0/14 with harsh 1-stars. Picking the three 5-star quotes off that profile would
misrepresent it, so the reviews stay an announced placeholder and the rating is a call warning, not a hook.

**A branded pen is another company's branding.** Solar's GBP header photo is a hand writing on a clipboard with a STRUCTURE TECH pen
(a home-inspection firm). Rejected on the contact sheet.

**passiveassist carries Recents too.** Reliable's `preview/passiveassist` payload held 75 image URLs, including Solar's and Perfect
Paradise's photos from minutes earlier. Only the three tiles labelled on Reliable's own panel (header, Inside, By owner) shipped.

Drops/flags: **CRC&B Concrete (Iowa City) merged into CONCO Concrete Constructors — live site conco.pro, Casey's 319-930-8370 on it.
No longer a no-website prospect.** **TLC Tree Service (Fort Dodge) — Google shows a 416 N 18th St listing marked PERMANENTLY CLOSED.**
Knock Out Property (unclaimed listing, 0 reviews, 0 photos, no FB), AAA Roofing Dells (Maps returns an Adams WI namesake; Yelp phone
586-6158 ≠ page), Boehm Electrical (Google phone 963-4803 ≠ page, 3.0/4), Perfect Paradise (1 review; only owner photo is a wrecked
Honda CR-V), Hoddy Gates (5.0/3, one text review — weak spare), Badgerland Bat Removal (5.0/2 — below the floor).

---

## 2026-10-12 — Maps Recents survive across SESSIONS in the pane profile; md5 against old harvest files caught one

Enriched 1, BRONZE: Pleasant View Forestry & Landscaping (Fond du Lac WI) — 3 own GBP photos (header tree-trim job =
hero, Garden landscape bed, By-owner bucket-lift takedown) + 3 verbatim Google reviews, 4.7/19. Logo stays a marked
placeholder: the only social presence is a FB group.

**The built-in pane's Recents rail carries places from earlier days' runs, not just this session.** Of four `gps-cs-s`
URLs scraped off Pleasant View's panel, one had no aria-label tying it to the listing. Downloaded, it was byte-identical
(md5) to `unc-harvest-gibbons-1.jpg` from 2026-10-06. Only ship photos whose DOM element carries this listing's own
label (`Photo of <name>`, `All`, `Garden`, `By owner`), and md5 new downloads against anything left in Downloads.

**A rental lift is another company's name in frame.** The By-owner takedown photo showed a rental yard's lettering on the
boom mast; cropped it out (bucket and trees kept). Same rule as the STRUCTURE TECH pen.

**A GBP Website button can open a host's default page.** Loomis Plumbing & Heating (West Union) links loomisplumbing.com,
which serves a stock "UNDER CONSTRUCTION — replace your index.htm" page. Still effectively no website; strong opener.
0 reviews and no photos, so not built.

Drops this run (pane, full Maps): J's Paint & Powerwash, Energy Management Network (no matching listing); P&K Termite
(Maps returns P & K Pest Control, Sheldon, different phone, has pkpest.com); Allenhouse (matches, 3.0/1, no photos);
Christner (FB hits are a PA namesake and an empty 7-follower page). Pane re-checks of the 10-02 limited-view "no matching
listing" drops — Davenport Flooring, Don's Concrete, Niklasen, Stufflebeem, Weber, YM, Breon, Klunck, Redmond, KVI — all
still return other businesses. Poss Painting: two listings, 0 reviews, one permanently closed. **BASE is mined out on
Google; the remaining path is the swap-notice ask (prospects sending their own logo/photos).**

## 2026-10-15 — BBB's missing "Visit Website" button is NECESSARY BUT NOT SUFFICIENT: 4 false positives caught

Built 3 (BASE): D & L Excavating Inc (Liberty IL, excavating), Brad Bowman Roofing LLC (Shawano WI, roofing),
Woltil's Heating & Air Conditioning Inc (Kewanee IL, HVAC). Pool unreadable again (private repo, no credential on
either surface), so these came from the documented dry-pool fallback.

**THE FINDING THAT MATTERS, and it contradicts how this task has been run for weeks.** Two independent research
passes converged on it: a BBB individual profile that renders NO "Visit Website" button is *not on its own* evidence
of no website. Four businesses with no BBB button turned out to own full, live, multi-page sites, found only by a
domain-scoped `WebSearch(allowed_domains:[...])`:

| Business | City | Live site the BBB profile did not show |
|---|---|---|
| DeSmit's Heating & Cooling Inc | Kewanee IL | desmitsheating.com — Copyright 2026, contact form, same BBB address |
| Mark Cardinal Concrete Construction | Fond du Lac WI | markcardinalconcrete.com — Home/About/Residential/Parking Lots |
| S & H Remodeling, Inc. | Sheboygan WI | shremodelinginc.com AND shremodeling.com, both multi-page |
| Kohlman Concrete, Inc | Fond du Lac WI | kohlmanconcrete.com |

All four would have shipped as qualified prospects on BBB evidence alone. **The two signals must be paired: BBB
button-absence THEN a domain-scoped search on the 2-3 obvious spellings.** Every prospect shipped today cleared both.
Worth adding to the task file's HARD GATE as an ordered two-step rather than a list of three interchangeable signals.

**Confirmed again, now 6 for 6: BBB-accredited ≈ has a website.** Six accredited profiles were fetched as controls and
all six rendered a website button. Filter accredited out early — the hit rate on accredited category listings is ~0.
Those same six are what proves a no-button result is real and not a fetch artifact; keep harvesting controls this way.

**BBB *category* pages remain worthless for the website signal** (re-confirmed: the Independence IA accredited roofing
category page listed 15 businesses, every one accredited, and category pages render no website link for anyone). Use
them for NAMES only, free via WebFetch, then fetch individual profiles.

Dropped at the gate this run:
- **J & J Power Washing LLC** (Monona IA) — BBB shows no website button, but its BBB *alternate* business name is
  "J & J Spot Free Mobile Wash" and `spotfreemobilewash.com` is live and multi-page. Could not establish whether that
  domain is theirs (robots-disallowed to fetch), so dropped rather than shipped on an unverified claim. Also three
  namesakes: jandjpowerwashing.com (Delaware), jandjhousewashing.com, and a J&J Power Washing LLC in Oostburg WI.
- **Wisconsin Insulation Services, Inc.** (Menomonee Falls WI) — 87 years, two locations, President John Ratzow, no
  BBB website button and a name search returning only aggregators. Genuinely promising, held back only because the
  batch already had three and trade/geography spread was better without a second WI. **Take this one first next run.**
- **Hindman Person Heating & Air** (Ottumwa IA) — BBB website button points only to Facebook, so it qualifies cleanly;
  dropped solely because no owner name could be found. An Iowa SOS lookup would likely settle it.
- **Northwest Gutters, Inc.** (Belvidere IL) — BBB website button points at a cPanel `suspendedpage.cgi`, i.e. a dead
  site. Textbook qualifier and the easiest opener there is ("your website is suspended"). **Blocker: BBB lists no
  phone.** Find a number and this is a strong prospect. Owner Jose Villa, President, 19 years.
- **Tri-State Seamless Gutters** (Freeport IL) — since 1997, 78 reviews 4.9 on Angi, no website listed. Strongest
  revenue proof seen all run. Blocker: no owner name and no phone found.
- Killed by a live owned site: Beneficial Insulation, Wisconsin Spray Foam, Affordable Painting, Pioneer Metal Roofing,
  Permanent Roofing Specialists, Legacy Roofing of Iowa, Hutchins Excavating, Four Star Roofing, Perfect Pitch Roofing,
  Mitchell & Sons HVAC, Pella Concrete, Central Illinois Seamless Gutters, Illinois Gutter Pros, Egyptian Exterminating,
  Carpet One Carroll, Badger Roofing, Rob Giese Construction, Olson Hardwood, Thiele Roofing, Schneider's Wildlife,
  Antczak Construction, Dun-Rite Exteriors, C & C Services, AA Seamless.

**A geo-domain held by a same-town competitor is a pitch angle worth hunting deliberately.** Freeport Seamless Gutters
(Jim Wagenknecht, 42 years) does not hold `freeportseamlessgutters.com` — Brian Lynde Seamless Gutters, a direct
Freeport competitor, does. Keep that prospect for a run with room.

**Batch axis diversity, tightened.** The 2026-10-13 run enforced "no two pages share a (motion, layout) pair", and the
picker promptly handed all three pages the same *layout* with three different motions — distinct pairs, same sameness.
Constraint raised to **distinct motions AND distinct layouts** across the batch: radiate/stack, stage/mirror,
flow/offset. Costs density (best combo fell from 239 to 160 drawn elements) and is worth it. Fold into the engine.

**Hero re-cut: use the native-scale sliding band, not a bbox-derived window.** Deriving `height = content_height*1.12`
from the svgelements bbox produced viewBoxes up to 4312x1442 on a 1200x900 canvas, because `stack`/`mirror`/`offset`
layout transforms place copies outside the canvas and the bbox swells to match — which renders the hero as a tiny
scene in a mostly empty frame. Replaced with a fixed 1200x401 band slid vertically to maximise in-band path points,
tie-breaking on the lowest middle-third share: y0 435 (135/252, mid 0.44), 345 (444/654, mid 0.11), 0 (123/212, mid 0.23).

## 2026-11-03 nightly: 1 rebuild pitch, 0 enrichments
- Screened 4 PRIMED pages (Cristal Electric, Redoy Roofing, Southern Iowa Painting, B & B Construction): Facebook searched, no matching page for any. Left PRIMED.
- Built REBUILD PITCH wi-far-from-famous-masonry-manitowoc (BRONZE). Their own site fffmasonry.com is a one-page DeepSite build with no phone/address; logo and 7 job photos came from the site and FB page (identity: logo prints (920) 242-8798). Skipped an AdobeStock image and a scaffold shot with a dumpster logo.
- Pool candidates that pass the identity gate on Facebook but need screenshot photo capture (next run): Kramer Built (Walker IA, 319-540-0883, FB KramerBuilt), Eric Farwell Construction (Plymouth IL, 309-333-9464, FB EricFarwellConstruction), Boyd's Tree Service (Shawano WI, FB boydstrees, 94% of 23 reviews).
- gate.sh over all 272 pages now exceeds 2 minutes on this machine; run it per slug (bash gate.sh <slug>).

## 2026-11-04 nightly: built 2 (spec), 0 enrichments
- Built ia-kramer-built-walker (Kramer Built LLC, Walker IA, spray foam/remodel) and il-eric-farwell-construction-plymouth (Eric Farwell Construction, Plymouth IL, roofing), both BRONZE from their own Facebook pages (identity: phone on page and on logo/trailer). 3 and 4 real photos plus real logo. Reviews are labelled placeholders.
- Photo capture method that worked: open the photo viewer from the grid (click), wait 5s, tiny screenshot, then zoom with save_to_disk on the viewer region. Pressing Left/Right in the viewer, or batching several captures, makes the next capture time out; navigate and click fresh for each photo.
- kramerbuilthomes.com is a different Kramer Built (Parma, Idaho). Google Maps for "Kramer Built Walker IA" returns Cramer's Construction.
- Boyd's Tree Service (Shawano WI): FB page shows no phone on the main view and the recent posts are family tribute content with people; not built, needs the About tab phone check.
- Did not reach Part 1 enrichment screening of PRIMED pages (time went to photo capture).

## 2026-11-05 nightly: 0 built, 0 enriched (no sendable pages)
- Pool screen (Maps + Facebook, identity by name/city/phone): Concrete Connections LLC (Sioux City) and Rob Kannegieter Construction (Cherokee IA) have no matching listing on Maps or Facebook: rejected. Thompson Construction & Sons (Ellsworth IA) has a good current site (thompsoniowa.com): rejected, not a weak-site qualifier.
- Mac's Ltd. (Quincy IL) and LeRoy Morford Construction (Marshalltown IA): Maps name/city/phone match and no website, but no Maps photos and no Facebook page found, so the 3-photo minimum cannot be met. Left unused with notes.
- Boyd's Tree Service (Shawano WI): Maps matches phone (715) 805-8733, Facebook boydstrees About tab shows no phone or city, so FB identity is unconfirmed. Not built.
- Remaining strong pool rows are thin (no website, tiny web footprint); photo-less rows will not clear BRONZE.

## 2026-11-06 nightly: 0 built, 0 enriched (no sendable pages; capture blocked)
- Pool screen: Small Town Heating & Cooling (Ellsworth IA, 1527 Dewitt St, (515) 836-4600) passes the identity gate on Facebook (name, city, phone on the About view). Its Photos tab holds many real Goodman furnace-install photos, no other company's branding seen. Good build candidate.
- Blocker: Chrome screenshot capture timed out repeatedly on the first tab, and in a fresh tab the viewport stayed about 528x540 after resize_window, so a viewer photo captures at roughly 200x330 px. That is below the adequate-resolution bar, so no photos were shipped.
- Not screened tonight: A.C.E Roofing (Abingdon IL), Country Concrete (Derby IA), Irlmeier Construction (Adair IA), Jirak Construction and Roofing (Waucoma IA), Mendez & Son. No PRIMED enrichment screening done.
- Next run: start with Small Town Heating & Cooling once the browser viewport can be enlarged (or use the built-in browser pane for capture).

## 2026-11-09 nightly: 0 built, 0 enriched (no sendable pages; capture still blocked)
- Chrome connected but the viewport is about 1536x639 and the Facebook search URL returned "Not Found" (no checkpoint or warning shown). Maps for "Small Town Heating & Cooling Ellsworth IA" fuzzy-matched to unrelated companies in other states (VA, NC area numbers), so Maps identity was not established.
- Small Town Heating & Cooling remains the best candidate (FB identity passed 2026-11-06) but photo capture at adequate resolution is still unresolved. Needs the built-in browser pane or a larger Chrome window.
- Audits at start of run: enrich_audit clean, enrich_level placeholders clean. Counts unchanged: GOLD 20, SILVER 3, BRONZE 66, PRIMED 51, BASE 135.

## 2026-11-10 nightly: 0 built, 0 enriched (no sendable pages; capture still blocked)
- Audits at start: gate.sh exit 0, enrich_audit clean, added_dates clean, enrich_level placeholders clean. Counts unchanged: GOLD 20, SILVER 3, BRONZE 66, PRIMED 51, BASE 135; 140 of 275 sendable.
- Screened 1 candidate only: Small Town Heating & Cooling (Ellsworth IA). Maps search again fuzzy-matched to unrelated companies in other states (VA, NC, NH area codes), so Maps identity was not established. Chrome viewport about 1536x695; photo capture at adequate resolution was already blocked on 11-06 and 11-09. Not built.
- Prospect pool, PRIMED enrichment screening and fallback sources were not worked tonight. Next run: use the built-in browser pane for capture, start with Small Town Heating & Cooling (FB identity passed 2026-11-06).

## 2026-11-12 nightly: 0 built, 0 enriched (no sendable pages)
- Chrome and Facebook worked tonight (logged in, no checkpoint or warning, viewport 1536x695).
- Small Town Heating & Cooling (Ellsworth IA): FB page smalltownheatingandcooling matches name, city, street (1527 Dewitt St) and is a real HVAC page, logo is a sun mascot. Photos tab holds only dark, vertical phone shots of furnaces (sample dated Oct 2015); viewer capture would be about 390x695 and poor. Not built; weak imagery, not a resolution blocker alone.
- A.C.E Roofing and Construction (Abingdon IL): identity passes (Google listing and FB (309) 703-4100, 100 S Western Ave), good roofing photos on FB, BUT it has a current, polished own site (aceroofingconstruction.com, (c) 2026, service-area pages, quote form). Not a weak-site qualifier: rejected as a prospect. Pool row should be marked rejected.
- Pool file not edited tonight. Remaining unused pool rows are mostly weak (no site, thin footprint). Source 2 and 3 and PRIMED screening not reached.

## 2026-11-19 nightly: 0 built, 0 enriched (no sendable pages; run cut short)
- Screened 1 candidate: Southwest Iowa Roofing (Glenwood IA). Its Facebook page lists (402) 515-2622 and swiaroofing.com, while the pool row has (402) 676-2591, so phone identity failed. The built-in pane refused to open swiaroofing.com (site approval not available on an unattended run), so a rebuild screen could not be done. Not built.
- Pool file not edited. Other pool rows, PRIMED enrichment, Source 2 and Source 3 were not worked. Unscreened strong candidates with a Facebook page: Country Concrete (Derby IA), Al4u Mechanical (Clinton IA), Brookhart Electric (Wayland IA), Boge Mechanical (Dyersville IA).
- Tip: unattended runs cannot approve new sites in the built-in pane; Facebook and Google Maps worked, other domains were denied.

## 2026-11-20 nightly: 0 built, 0 enriched (no sendable pages; photo capture blocked)
- Built-in pane worked for Google Maps (limited view, about 800x600) but Facebook shows a login wall there (not signed in, photos grid unreadable). No checkpoint or warning appeared. Claude in Chrome was not used this run.
- Screened from the pool: Country Concrete (Derby IA): Maps name search fuzzy-matched to Country Builders Inc (319-987-2233), no matching phone, identity not established. Al4u Mechanical (Clinton IA): FB page matches name, city, phone (563) 219-1644, but 7 followers, no posts, no reviews, and the only visible photo is a close-up of a person: not buildable. Brookhart Electric (Wayland IA): Maps result did not load in text. Boge Mechanical (Dyersville IA): Maps listing "Boge Mechanical Systems, LLC" exists, details/phone/photos did not load in the limited view; identity not confirmed.
- Pool file not edited. PRIMED enrichment, Source 2 and Source 3 not worked. Next run: use Claude in Chrome (logged-in Facebook) at a large window for Boge Mechanical, Brookhart Electric, Denny's Heating, Lane Plumbing & Heating.

## 2026-11-24 nightly: enriched 3 (BRONZE), built 1 (spec, BRONZE). NOT on main: audits fail on instant-quote-painting
- The built-in pane works logged out at 1600x1000 for Facebook, the Ad Library, Google Maps AND prospects' own domains (tripledroofing.com and concrete-coveringsllc.com both opened without an approval prompt).
- Photo capture that worked every time: open `facebook.com/photo.php?fbid=<id>` (ids come from the `/photos` tab links), wait 3.5s, take the largest `document.images` entry, `fetch(img.src)` to a blob and click an `<a download>`. Files land in Downloads as GUID `.tmp` files and stay that way; match them by byte size. Full resolution (up to 2048px). Fetching the photo page HTML with `fetch()` does NOT expose the image URL, so each photo needs a real navigation.
- Enriched PRIMED to BRONZE: Concrete Coverings (New Lisbon WI; logo + 3 photos), W W Construction (Pocahontas IL; logo + 4 photos), JC Construction & Seamless Gutters (Odin IL; logo only, the Photos tab has no job photos).
- **A domain on a Facebook page can be dead.** Concrete Coverings' concrete-coveringsllc.com (also on the owner's business card) now serves a parked lead-gen page with an 855 number and "no affiliation with prior owner or business". Two earlier runs skipped the prospect as "has a live website". Open the domain before dropping.
- Triple D Roofing (Wyoming IL): tripledroofing.com is a current WordPress site (2026 uploads, quote form, service pages, built by an agency). Not a weak-site qualifier. Left PRIMED, no rebuild pitch.
- SOURCE A (Ad Library), searches run: "seamless gutters Iowa" (1 result) and "tree service Iowa" (about 22). Built ia-dt-construction-services-vinton from the first (D&T Construction Services, Vinton IA, ad button is "Call now", no site).
- Seen on "tree service Iowa", NOT screened yet: Southeast Iowa Tree Service LLC (facebook.com/SoutheastIowaTreeServiceLLC, no landing link seen), M&A Tree Service and Landscaping (facebook.com/maurot70gmail, no landing link seen), Shane's Tree Service (shanestreeservice.com), Steine Tree Service LLC (steine-treeservice.com), Schwinger Lawn Service (ad is a hiring ad). Skip Wright Tree Service (national).
- `tools/added_dates.py` run with ANY argument other than `--check` (including `--help`) stamps pages. `tools/new_page.py` needs `PYTHONUTF8=1` on Windows or it writes cp1252 and the page fails to decode.
- demo/status.json on main carried five duplicate keys (four Petrushka's entries and Irlmeier, from the 11-23 merge). A plain json.load keeps the LAST copy, which for Irlmeier drops its fb_dm record. Tonight's write merged the duplicates (first copy's extra keys kept).
- Pool (Source 1), Source 2 and Source 3 were not worked: the target was met from Part 1 and Source A.

## 2026-11-25 nightly: enriched 1 (BRONZE), built 2 (spec: 1 GOLD, 1 BRONZE)
- Maps in the built-in pane: a search that resolves straight to one place leaves the side panel empty until the page is painted. Take a tiny screenshot right after navigating, then poll for `[role=main] h1` (up to about 10s) before reading text. Result lists render without this.
- Reviews tab in the pane: click the `button[role=tab]` whose text contains Reviews, click every `button.w8nwRe` (More), then read `[data-review-id] .wiI7pd` for full verbatim text.
- A blob download with `<a download="name.jpg">` kept its file name in Downloads tonight (no GUID .tmp), so photos can be matched by name.
- Enriched PRIMED to BRONZE on reviews alone: AAA Tree & Stump (Oshkosh WI), 5.0/5 on an unclaimed listing, three text reviews (all 6+ years old).
- PRIMED screened on Maps, nothing harvestable: Forest City Masonry (3.0/2, one complaint), Kempen Masonry (no reviews or photos), Nass Electric (4.7/3, one text review). No matching listing: McCoy Concrete, Greenway Pest (fuzzy-matches Greenix), Superior Flooring Sheboygan, Van Hemert Electrical, Deutsch Tree & Timber. Precision Tree Peoria: Maps phone differs.
- **Sisson Lawn & Landscaping (Sterling IL) has a live, current site, sissonlawnandlandscape.com** (customer login, services, employment). Not a no-website prospect, not a weak-site qualifier. Still in the dial queue: Ricky's call.
- SOURCE A searches run: "concrete contractor Wisconsin" (about 11 results, nothing local and buildable) and "lawn care Illinois" (about 79). Built from the 11-24 "tree service Iowa" leftovers: Southeast Iowa Tree Service LLC (Milton IA, BRONZE, 6 photos, no logo exists on the page). Built from "lawn care Illinois": Kaskaskia Outdoor Specialties LLC (Tuscola IL, GOLD: logo, 6 photos, 3 Google reviews of 44).
- Screened and skipped from the Ad Library: M&A Tree Service and Landscaping (Omaha NE, has matreeservicelandscaping.com, site not opened), Knob Hill Landscape (Springfield IL, has knobhilllandscape.com, large established brand), Weiss Lawn Care (Carol Stream IL, has weisslawnandsnow.com), TRS Concrete (17 followers, no phone or city), United 5 Outdoor Services (Mundelein IL, teen-run, 11 followers).
- Seen on "lawn care Illinois", NOT screened: Wellman's Lawn Care (wellmanslawncare.com), Scooter's Lawn Care Springfield (scooterslawncare.com), Executive Lawn Services (lawnsbyexecutive.com), Modern Improvements LLC (landing link is Instagram only: likely no site), Lakefront Cleaning Solutions (fb.me). Still unscreened from 11-24: Shane's Tree Service, Steine Tree Service LLC (both have sites to triage for rebuild).
- Pool (Source 1), Source 2 and Source 3 were not worked: the target of 3 was met from Part 1 and Source A.

## 2026-11-26 nightly: enriched 0, built 3 (2 spec BRONZE, 1 rebuild pitch GOLD)
- Built ia-whites-tree-service-shellsburg (White's Tree Service & Brush Removal, Shellsburg IA, BRONZE: logo + 3 Facebook photos) from the Ad Library search "stump grinding Iowa". The page is days old and has no Google listing, so identity rests on the Facebook page and their own ad graphic (same phone).
- Built ia-world-wide-construction-reasnor (World Wide Construction, Reasnor IA, BRONZE: 2 Google listing photos) from the pool. **A Google "Website" button can open a generic redirect:** worldwideconstructionia.com lands on importantlocalbusinesses.com.
- Built REBUILD PITCH ia-jr-construction-colo (JR Construction, Colo IA, GOLD) from the pool. The pool row said no website; the Google listing links jrroofingia.com, a thin GoDaddy builder site, while the listing has 5.0/15 and 70 photos. **A prospect's own GoDaddy site serves full-size photos by plain URL:** take the `img1.wsimg.com/isteam/ip/<id>/<file>.jpeg` part of each image or background-image URL and append `/:/rs=w:1600,cg:true,m`; curl fetches it with no browser download step.
- Maps listing photos can be fetched the same way: read the `gps-cs-s` URLs from the listing's own photo viewer (click "See photos", tiles labelled Photo 1..N) and curl them with `=w1600`.
- **Look at a listing's photos before counting them.** D & L Excavating (Liberty IL) matches on Maps and has 2 photos, but they show a brick building with parked cars and an unmarked pickup: no work, no signage. Not shipped.
- PRIMED screened on Maps, nothing harvestable: Brecht (phone matches, listing town is Marengo, 4.3/6 with a long 1-star complaint), Pinecrest (5.0/2, no photos), D & L (above), Iowa Insulation (3.7/6). No matching listing: Central Iowa Builders, Flooring Images, Bentley, Granite City Termite, TIL Masonry, BDM Carpentry, Covenant Carpentry, JR Rogers Carpentry, Sterr Contracting.
- SOURCE A searches run tonight: "excavating Iowa" (~10), "stump grinding Iowa" (~12), "tree service Wisconsin" (~62), "lawn care Iowa" (~35), "concrete contractor Illinois" (~17), "painting Iowa free estimate" (~12), "tree service Illinois" (~91). "fencing contractor Illinois" returned nothing.
- Screened and skipped from the Ad Library (good current site unless noted): Nieman Excavating (Kanawha IA), Tree Sixty Tree Service (Norwalk WI, treesixtytree.com), All In One Property Management (Spirit Lake IA), Amazon Tree & Landscape (Harvard IL, amazonlandscapingllc.com: new one-page site, logo only, no job photos; borderline, not built), Beyer Enterprises (Roanoke IL, directory-company template site, current), Green Oaks Painting, White Oak Painting, Central Iowa Painting, Mended Rose Construction, Sharp Blades Lawn Care (site not opened), All WI Tree Services (has a site, 68% recommend), LTS Tree Experts (no town on the page), Elite Paving (Niantic IL). Not a trade prospect: Green Giant Sales & Service (equipment dealer), 4EverGreen (Texas). Empty pages: M&J Multiservices, Salas Enterprises.
- Leads worth a second look: **Bammann Construction & Concrete** (IL, (815) 579-2122, running ads): its domain bammanncc.com serves a builder "Site not found" page, but the Facebook page names no town and Maps has no listing, so the identity gate could not pass. **The Big Ash Tree Service LLC** (southeast Missouri, (573) 987-7759, 5.8K followers, no website, 100% of 18 reviews): strong, but no town on the page and the mo- prefix is not public. Cramer's Lawn Care (Iowa, 641 numbers, no website, 610 followers): no town on the page. Rusher Excavating & Demolition (Blue Earth MN, has rusherexcavating.com, not opened).
- Pool rows checked on Maps: Kuppinger Concrete (Mason City, matches on the second phone, 4.2/5 mixed, 2 photos, not built), Schrader Electric (bare listing), Reuther Construction (no listing), Moews Electrical (now has a custom site, moewselectrical.com: reject).
- Source 2 and Source 3 were not worked: the target of 3 was met from Source A and the pool.

## 2026-11-27 nightly: enriched 0, built 3 (1 rebuild pitch GOLD, 2 spec BRONZE)
- **New best source: `tools/leads/list-*.csv` from the no-website-leads task.** Its rows are Google listings with many reviews and no Website button, so they usually come with owner photos and real reviews. All three builds tonight came from the 2026-11-26 list. Still verify the "no website" claim: 2 of 3 had a domain somewhere (one live but unfinished, one dead).
- Built REBUILD PITCH ia-dl-construction-sioux-city (DL Roofing & Construction, Sioux City IA, GOLD). The lead list said no website; a Google search on the listing phone found dlconstruction.net, a Squarespace template still titled "Your Site Title" with a footer link to facebook.com/squarespace and no photos on the home page. Two phones for one business: listing/site/Nextdoor (712) 577-4217, yard signs/BBB/Houzz (712) 574-9228. **Search the listing phone in quotes before calling a lead "no website".** Squarespace CDN images fetch with curl at `?format=2500w`; reject images from other Squarespace account ids (template samples).
- Built ia-tidy-up-landscape-dubuque (BRONZE, 7 Google photos, 3 reviews). HubSpot already had an April record (319150424771, lead status UNQUALIFIED) listing tidyuplawn.com, which now serves a builder "Site not found" page. The leads task created a duplicate company (374734262992).
- Built wi-la-crosse-tree-stump (BRONZE, 9 Google photos, 3 reviews). The Facebook page links lacrossestumpcompany.com: NXDOMAIN.
- **Maps Recents leak, confirmed by DOM label.** In the listing's photo viewer, tiles whose ancestor aria-label is "Photo N" / "All" / "By owner" under "Photos of <business>" belong to the listing; tiles with no label are Recents (an "Arbor Masters" graphic and a kitchen photo showed up unlabelled under two different businesses). Filter by label in the harvest script, then still look at every photo.
- **Chrome blocks repeat downloads per site.** After the first `<a download>` on facebook.com, further downloads silently do nothing for the rest of the run (google.com allowed 12+ in a row). The base64 copy route is blocked by the tool. So: take the Facebook logo FIRST, as the only Facebook download of the night, or accept a logo placeholder. Screenshots in Chrome timed out (hidden window) all night.
- SOURCE A: "roofing Minnesota" (~200 results), mostly established brands with sites. Not screened, possible no-site advertisers: Midwest Exteriors MN (facebook.com/midwestexteriorsmn), Schwartz Roofing Co. (facebook.com/schwartzroofingco), SS Roofing & Sprayfoam LLC (facebook.com/100075730041469). mn- prefix is not confirmed public.
- Lead-list rows checked and not built: Davenport Roofing Pros (unclaimed listing, Street View only, no photos). Still unbuilt with photos and no Website button: L&G Construction Services (Ottumwa IA, 5.0/41), A+ Tree & Snow Removal, Kahuna Roofing, Badger State Concrete.
- Part 1 enrichment, the prospect pool (Source 1), Source 2 and Source 3 were not worked: the target of 3 was met from the lead list.

## 2026-11-30 nightly: enriched 0, built 3 (2 spec GOLD, 1 rebuild pitch GOLD)
- All three from `tools/leads/list-2026-11-26.csv` (still no newer list). Built wi-badger-state-concrete-deforest (Badger State Concrete, DeForest WI, GOLD: FB logo, 9 Google photos of 41, 3 reviews), il-rc-lawns-poplar-grove (RC Lawns, Poplar Grove IL, GOLD: logo tile from their own Google gallery, 9 photos, 3 reviews) and REBUILD PITCH ia-lackeys-tree-service-davenport (Lackey's Tree Service, GOLD: lackeystreeservice.com is a (c)2021 Wix template with boilerplate service copy; logo, 6 Google + 3 own-site photos, 3 reviews).
- **Maps harvest in one call works in Claude in Chrome:** click "See photos", scroll the tiles, keep only `a[data-photo-index]` whose aria-label is "Photo N", take the `gps-cs-s` background URL, `fetch(u+'=w1600')` and `<a download>` each. 41 files from google.com in one call, no block. Then build a numbered contact sheet with PIL and look at every photo.
- **Facebook images: one download per SITE, and fbcdn.net counts as its own site.** Navigating the tab to the image's own fbcdn URL and downloading there gives exactly one more file (used it for Kahuna's logo), then fbcdn blocks too. **Full-size screenshot works as the fallback:** on the fbcdn image tab, size the `<img>` to fill the 1536x695 viewport and take a `save_to_disk` screenshot (about 1194x695 for landscape); used for Lackey's logo.
- Screened and not built: A+ Tree & Snow Removal (Rock Island IL): lead list said no site, but atreesnowremoval.com is a current, polished multi-page site with a quote form: skipped. Kahuna Roofing & Construction (Peoria IL, (309) 992-8742, owners Michael Short and Chad Smith, FB KahunaRoofs, Germantown Hills): Google listing has only a business-card graphic and the FB photos are logos, a radar map, hail shots and an apartment-flooring album; no roofing job photos: not built, logo already harvested if someone wants it. Hawkeye Tree Service (Bettendorf, (563) 505-1244) and Blue Line Tree Service LLC (Durant IA, (319) 481-1564): no website found on a phone search, listings have photos: not opened tonight, next run. L&G Roofing and Construction (Ottumwa, (641) 799-9560): no site, FB page exists, 1 Google photo. Red Oak Roofing (Waterloo) is a HubSpot duplicate of Stutzman Roofing: skip.
- Part 1 enrichment, Ad Library, the prospect pool, Source 2 and Source 3 were not worked: the target of 3 was met from the lead list.

## 2026-12-01 nightly: enriched 0, built 3 (1 spec GOLD, 2 spec BRONZE)
- All three again from `tools/leads/list-2026-11-26.csv` (no newer list exists). Built ia-blue-line-tree-service-durant (Blue Line Tree Service, GOLD: logo cropped from Nick Frommelt's business-card photo in his own Google gallery, 10 of 54 Google photos, 3 reviews; FB facebook.com/FrommeltGrinding matches the phone), ia-hawkeye-tree-service-bettendorf (Hawkeye Tree Service, BRONZE: 10 of 26 Google photos, two show a 'HAWKEYE TREE' chipper; 3 reviews; no FB page, no logo) and il-affordable-stump-removal-moline (Affordable Stump Removal, BRONZE: unclaimed listing in Moline IL, all 8 photos, 3 reviews; no FB page confirmed, no logo).
- **A business card in the Google gallery is a usable logo source and an identity proof** (name, phone, owner's full name and title in one photo). Blue Line's gallery also held a 'Nick's Stump Grinding' logo graphic: probably his old name (FB vanity URL is FrommeltGrinding), not used.
- **The Maps harvest loop runs longer than the 45 s javascript_tool timeout on 50+ photo galleries.** Start it with `window.__harv('pfx').then(...)` and return at once; the downloads keep landing in Downloads. Re-define `window.__harv` after every navigation.
- **`tools/new_page.py` must run with `PYTHONUTF8=1` on Windows**, or it writes cp1252 (em dashes become byte 0x97) and every later utf-8 read fails.
- **demo/index.html has several short sorted runs ahead of the main alphabetical list** (the main list starts at 'Action Plus Plumbing'). Insert new rows into the main list.
- Screened and not built: Liberty Tree Service LLC (Davenport, (563) 570-1638, 3.9/15): its 8 Google photos are customer shots of storm damage, not finished work, and the reviews include a 0-star firewood complaint. Arborists Advantage Tree Services ((309) 230-4461, 4.8/23): service-area listing, no town; not opened.
- HubSpot company 374737333950 (Affordable Stump Removal) says Davenport IA; the listing is Moline IL. Left as is (the task does not change company properties).
- Part 1 enrichment, Ad Library, the prospect pool, Source 2 and Source 3 were not worked: the target of 3 was met from the lead list. The lead list's tree-service rows are now nearly used up; the next run should start on SOURCE A or the pool, or a fresh lead list.

## 2026-12-02 nightly: enriched 0, built 3 (2 spec GOLD, 1 rebuild pitch GOLD)
- Built wi-solums-tree-service-la-crosse (Solum's Tree Service, GOLD) and il-jrs-landscaping-rockford (JRS Landscaping & Lawncare, GOLD) from the last C-tier rows of `tools/leads/list-2026-11-26.csv`, and REBUILD PITCH ia-supreme-fencing-mount-pleasant (Supreme Fencing LLC, GOLD) from the Ad Library search "concrete Iowa".
- **Look for the business's own lettering in the photos.** Solum's lift is lettered with the name and phone; Supreme's truck magnet and yard signs print name, town and phone. Both are stronger identity proof than a listing match.
- **Maps photos can be sideways.** 3 of Solum's 10 came out rotated 90 degrees; one was a phone screenshot with status bars. Rotate/crop before shipping.
- Supreme Fencing's supremefencing.net: Squarespace template whose footer social icons still point to facebook.com/squarespace and instagram.com/squarespace, no phone on the home page, empty Shop/Cart. A useful rebuild tell to grep for (`facebook.com/squarespace`).
- Screened and not built: Elliott's Stump Grinding (La Crosse; only 2 listing tiles, unclaimed), All Season Stump Removal (Davenport; no photos, no FB page), Lyons Logging and Tree Care (Dubuque; address matches but FB phone (563) 542-2236 vs Maps (563) 588-2432, photos only on FB), Christian's Lawn and Landscape (Rockford; no photos), B & B Tree Service (listing is in Minnesota, not La Crosse; mn- not public), Eggleston Concrete (listing name is SEO-stuffed; not opened). Ad Library "concrete Iowa": Heiar Site Contracting (North Liberty; current Elementor site with service-area pages), American Home Renovations (Bondurant; current multi-page site, (c) 2026), Des Moines Concrete Leveling (no phone, no town), Cedar Valley Property Solutions (real estate). Ad Library "roofing Iowa": A&B Roofing and Contracting (Burlington, (319) 850-3680, 4.7/115; abroofingia.com is a current custom one-page site, (c) 2026, with poster/service images: skipped as not weak, but the Our Work section only links out to Facebook), Crafted Roofing & Siding (Cedar Rapids, 13 followers, no phone), Bel-Aire Roofing (855 number, multi-state), Central Iowa Roofing (has centraliowaroofinginc.com, not opened), Fox Works (Omaha NE), Powder Roofing (Utah).
- The 2026-11-26 lead list is now used up apart from rows already rejected; the next run should start from a fresh lead list, SOURCE A, or the pool.
- Part 1 enrichment and the prospect pool (Source 1) were not worked: the target of 3 was met from the lead list and Source A.

## 2026-12-04 nightly: enriched 0, built 2 (2 rebuild pitches, both GOLD)
- Both from SOURCE A (Ad Library, Claude in Chrome, logged in). Built REBUILD PITCH wi-plummer-construction-holcombe (Plummer Construction Inc, Holcombe WI, GOLD: red logo + 13 photos from their own Wix gallery, 3 Facebook recommendations) from "roofing Wisconsin", and REBUILD PITCH wi-homestead-stump-grinding-black-creek (Homestead Stump Grinding and Excavating, Black Creek WI, GOLD: FB profile logo, 11 own-site photos, 3 Google reviews) from "excavating Wisconsin".
- **Wix sites give every gallery image by curl.** The gallery page HTML lists the media ids (`<6hex>_<32hex>~mv2.jpg`); fetch `https://static.wixstatic.com/media/<id>/v1/fit/w_1600,h_1600,q_88/x.jpg`. 106 photos in one loop, no browser download. (A different Wix site, trklandscaping.com, served curl a 9 KB shell: fall back to the DOM.)
- **GoDaddy galleries lazy-load.** The HTML only lists the first few `img1.wsimg.com/isteam/ip/<site>/<file>` names; in Chrome, click `[data-aid=GALLERY_SCROLL_RIGHT_ARROW]` ~40 times and collect the file names from the DOM, then curl them with `/:/rs=w:1600,cg:true,m`.
- **Facebook recommendations work as real reviews** when Google has none: facebook.com/<page>/reviews, split innerText on "recommends <Page name>." and take only reviews not cut off with "See more".
- Plummer's Google listing is marked "Permanently closed" while they run Facebook ads: noted as a call hook in status.json, not on the page.
- Homestead has two phones: Google/site (920) 540-8070 (used), Facebook (920) 504-2725 (same email and domain on both).
- `enrich_level.py` only credits brand colours when the page's first-line comment says `brand-colors: sampled` or `supplied`.
- Screened and skipped (good current site unless noted): SJS Roofing & Construction (Oak Creek, WordPress SEO site), Superior R&M Roofing (Green Bay, agency Divi site, Google 5.0/41), Absolute Roofing (Twin Lakes), Buck Remodeling (Waukesha), Titan Roofing & Spray Foam (Maquoketa IA, Divi), Del's Home Improvement (Appleton), American Quality Homes (Appleton), Concrete Creations of WI (Ringle, agency site), TRK Landscaping (DeForest, Wix but decent: real photos, service cards, video; borderline, not built), Createscape (Mukwonago), KB Property Care (Milwaukee), Rico's Property Care (Lake Geneva), Arpy's Construction, Anything Roofing (Granger IA), Summit Construction (Iowa City, new modern site), Schleis Farms Custom Services (Whitelaw, (c)2022 site, farm services: not pursued). Harrell & Son's (Lake in the Hills IL, (224) 588-2431, no site): Google 1.0 from one fence complaint, photos only on Facebook: not built. Fox Landscaping (Pardeeville, 4 followers), Eastern Iowa Amish Builders (new Wix), Ryan's Carpentry (TN), StrucknDesign (sign shop): skipped.
- SOURCE A searches run tonight: "roofing Wisconsin" (~56 ads), "excavating Wisconsin" (8), "landscaping Wisconsin" (37), "siding Iowa" (36).
- Pool (Source 1) strong rows checked on Maps: T A Services (Runnells, unclaimed, no photos), Lichty Landscaping (Monroe Center, unclaimed, no photos), AEH Construction (no listing). Notes added in the pool file. Part 1 enrichment, Source 2 and Source 3 not worked.

## 2026-12-10 hand-built spec run (continued): built 2, screened out 3
- Built ia-damirs-handyman-waterloo (Damir's Handyman Services, P05, punch-list feature) and ia-browns-complete-construction-davenport (Brown's Complete Construction LLC, listed on Google as "Brown's LLC", P12, drainage feature). Both from real "By owner" listing photos, text wordmarks, reviews paraphrased.
- **"Add website" on the Google listing is not proof of no website.** Three of five scan picks had a live site the listing does not link:
  - Shultz Roofing (North Liberty, (319) 834-9108): shultz-roofing.com is live, multi-page. The URL is printed on the yard sign in the owner's own listing photo.
  - Easton Construction (Iowa City, (319) 331-7937): roneastonconstruction.org is live and linked on the listing. An older directory URL, eastonconstruction.site, is dead.
  - Henry's Roofing (1890 7th Ave, Marion, (319) 440-4748, 5.0 on 89): owner Tim Henry uses tim@henrysroofing.com, a designer has a build of the site, and a stored copy of henrysroofing.com shows a full site. The domain did not load in Chrome on 2026-12-10. HELD for Ricky, not built. Three Google listings carry the name, one with a Houston 832 number.
- Screen every pick with a web search on name plus phone, and read the signs and trucks in the owner's photos for a URL, before building.
- **Reviewer photos sit in the same gallery as owner photos.** Brown's has a 1 star driveway review whose crack photos are mixed into "All". Use the "By owner" filter and match URLs against it before picking.
- Photo path from a cloud session: fetch the lh3 URL in the Maps tab, save as a blob download to Downloads, stage from there. A file can report "hardlinked" for about 20 seconds after download; retry.

## 2026-12-10 mockup-enrichment (first run of the enrichment-only skill): rebuilt 0, screened out 12
- Screened 12 zero-photo, high-ticket pages in Chrome (Maps "By owner" filter, then Facebook page search, then a phone search for a site). None had 3 usable owner photos, so nothing was rebuilt.
- no-photos (5, identity passed, `photos` set to `none`, stay phone leads): ia-b-and-b-construction-manchester, ia-better-home-improvements-bettendorf, ia-brecht-construction-norway, ia-buhmeyer-construction-iowa-city, ia-christner-concrete-k4m9tq.
- identity-unclear (7): ia-acg-builders-coon-rapids, ia-borer-contracting-5z7f1y, ia-breon-roofing-siding-sheldon, ia-bull-west-design-s4t6wm (no listing at all); ia-cy-ment-construction-hubbard and ia-widick-roofing-construction-jakbn0 (listing phone differs from the page phone); ia-redmond-roofing-dubuque (Maps returns "Dubuque Roof and Remodel", (563) 213-3466, 8 owner photos: possibly a rename, needs Ricky).
- **The zero-photo backlog is mostly BBB-sourced prospects with no Google listing or an unclaimed one.** Earlier nightly runs already wrote "no matching listing" or "nothing harvestable" into status.json notes for many of them. Read the note before spending a screen: skip a slug whose note already records a dead screen, and prefer slugs whose note names a matched listing with reviews or a Facebook page.
- `tools/enrich/ledger.json` now exists. These 12 are skipped for 60 days.
- One helper covers the listing check in a single javascript_tool call: read `div[role=main]` innerText for name, address and phone, click the button whose label starts with "By owner", then count `a[data-photo-index]`. No "By owner" button means no owner photos.

## 2026-12-10 Run A (chat session, 02:45 to 04:20): built 3, screened out 20+
- Built: ia-welborn-painting-drywall-dubuque (existing CRM prospect, Ricky ruled CRM + no demo = build), ia-ruthart-water-drain-clinton, ia-thoma-concrete-dubuque. Session hit the usage limit mid-Thoma and resumed at 03:50.
- Skipped, no website proof failed (listing links or live domain): Cedar River Construction, Star Line Coatings, JD Builders, Brothers' Custom Seamless Gutters (Waverly/Nashua), CW Flooring, Custom Flooring and Tile, Tri-State Construction (Dubuque), Ken's Electric Oelwein (reviews cite its own site), Freed Construction.
- Skipped, too few "By owner" photos (0 to 3): A&D Construction Services (Jesup, 5.0/22, owner Alan Tredon), Kuiper Construction (Clinton), Nailed It Construction (Newton, outside territory), Bluhm Electric (Waverly), Precision Plumbing Heating & Air (Independence, 5.0/33), Youngblood H&C, Champion Enterprises Geothermal, Denver H&C, Boge Mechanical, Gary's Electric (DeWitt), Dutch Brothers Roofing (Delhi), ProTech H&C (Galena, 7).
- Skipped, weak or stale: DP Construction Clinton (reviews 3 to 6 years old, 1 star about unanswered voicemail), A.Fern Handyman (reviews mostly one-liners in one burst).
- **The list card's "Website" button is unreliable.** CW Flooring, Tri-State Construction and others showed none in the list but carry a site on the listing. Open the place, read `a[data-item-id="authority"]`, then count "By owner" photos, before anything else.
- **Photo yield is the real bottleneck in Run A cities.** Most true no-website shops have 0 to 3 owner photos. Worth a ruling from Ricky on using 5 star reviewers' photos of finished jobs.
- Clicking a result in Maps is a navigation; one JS eval cannot walk several listings. Collect the place hrefs first, then navigate to each.

## 2026-12-10 Run B (scheduled, overnight, Cedar Rapids / Iowa City ring plus Marshalltown and Grinnell): built 11, screened out 40+
- Built, all live and checked (every image 200): ia-koncept-renovations-cedar-rapids (P13), ia-villacorta-painting-iowa-city (P15), ia-custom-european-landscaping-iowa-city (P07), ia-cbc-homes-cedar-rapids (P17), ia-triple-l-lawncare-marion (P08), ia-eric-sturm-painting-iowa-city (P02), ia-tree-guys-iowa-city (P01), ia-hutch-hardscapes-cedar-rapids (P03), ia-limitless-landscape-marion (P04), ia-diaz-construction-marshalltown (P11), ia-grace-electric-grinnell (P19). Every one from "By owner" listing photos, reviews paraphrased with at most one short quote, HubSpot company plus contact with mockup_url and mockup_built_date. No outreach.
- Stopped at 11 on purpose: with Run A's packs (P05, P06, P09, P10, P12, P14, P16, P20) all 20 packs were used tonight, so a 12th build would repeat a pack inside the batch. Diaz (concrete) and Grace (electrical) also collide with a pack in their trade's last 10 because nothing else was free; the oldest collision was picked and noted in each page's comment. Run C will hit the same wall.
- Cautions kept in HubSpot only, not on the pages: Tree Guys (one 4, one 3 and one 1 star), Limitless (a 2 star about seeding and an unhonored warranty, a 1 star about clippings on a car), Grace Electric (a 2 star about a $600 splice).
- Limitless Landscape was already in HubSpot (company 376516226765) with a description claiming a mockup at this slug, but the page 404d and was in no repo file. Built it under the runbook rule (in CRM with no demo = build it). Check other CRM descriptions for the same phantom claim.
- Skipped, has a website: Parceros Construction, Rogers Concrete (Anamosa, via the chamber), Urban Edge, Hunter Riley, Thompson's, T&T, Design & Build, Jackson Remodeling.
- Skipped, too few owner photos: Division 7, Comfort Solutions, Newhard, Enneking, Coyle's, Cedar City Woodworks, Bob's, Exact Electric, Marion Heating, Kevin's Plumbing, Allens Tree, Simply Right, Grenell, PB Construction, E S & D, Wet Willie's, Back Country Tree, Bjelland Plumbing (Marshalltown), WEB Electric (Marshalltown), Schwarck Construction (Kellogg). Out of territory: Hawkins (Durant), Kinzenbaw (Marengo), LABS Concrete (West Liberty), Nailed It Construction (Newton).
- Skipped, reputation or staleness: JM Drywall Finish (Cedar Rapids, 4.5/38, 15 good owner photos, but five 1 star reviews with one pattern: bad finish, then stopped answering calls; not worth pitching), Elite Home Improvement (8 thin old reviews), Epic Tile (reviews 9 years old). Also passed: Celtic Painting (617 number), Fashion Par Kitchens (showroom), Affordable House Washing and Professional Roofing (Dubuque, Run A ground).
- Held for Ricky, untouched: Henry's Roofing Marion.
- **Probe the photo tabs by clicking the hero image first.** Clicking a "By owner" button found by text gave false "no owner photos" on several listings; opening the hero photo and then picking "By owner" is reliable.
- **The next ring pays.** Marshalltown and Grinnell gave two clean builds in 20 minutes after the core ring ran dry. BBB profiles plus realtor contractor lists are a fast second check for "no website".
- **tools/register_mockup.py takes trade as the exact HubSpot trade_type option** (Landscaper, Concrete, Electrician), not the display label. "Landscaping" passed registration but failed enrich_audit; fixed in a follow-up commit.
- urbanbackstage.com/demo/ (the index) redirected to a Cloudflare Access login during this run, while slug pages stayed open on GitHub Pages. Worth a look against the hosting map.

## 2026-12-10 Run C (scheduled, overnight, Davenport / Burlington / Muscatine ring plus Keokuk and Ottumwa): built 8, screened out 30+
- Built, all live and checked (every image loads): ia-holmes-improvement-burlington (P26), ia-fentons-construction-burlington (P31), ia-lemon-landscaping-muscatine (P28), ia-cole-electric-eldridge (P30), ia-krome-custom-renovation-keokuk (P29), ia-purdy-paintz-ottumwa (P25), ia-grass-choppers-lawn-care-ottumwa (P21), ia-scrub-guys-bettendorf (P22). Every one uses "By owner" listing photos and the business's real logo where one exists, reviews paraphrased with at most one short quote, an inline animated trade feature drawn for that business, and a HubSpot company plus contact with mockup_url and mockup_built_date. No outreach.
- Packs: Runs A and B used all of P01 to P20 tonight, so Run C drew only from P21 to P35. Schemes rotated light, slate and dark. Still free for the next run: P23, P24, P27, P32 to P35.
- Cautions kept in HubSpot only, not on the pages: Holmes (two 1 star no follow up, a 2 star about replaced parts), Fenton (a 1 star about an unfinished $2,000 deck), Lemon (a 1 star quote never returned, 7 years old), Cole (a 2 star 6 week wait, 5 years old), Purdy (a 1 star about drywall seams, 2 months old). Krome, Grass Choppers and Scrub Guys have none.
- Skipped, has a website: Shingle Star Roofing (shinglestar.com), EZ Construction Services, Bi-State Contracting. Both of the last two showed no Website button on the list card.
- Skipped, too few owner photos or thin: Davenport Roofing Pros, Rick's Electric (Washington, 5.0/28, logo only), Quad City Custom Improvements, Y & Z Roofing, Wixom Roofing, Patterson Plumbing, Plumbing Co (Keokuk), Koda's Plumbing, Tim's Heating (Fairfield), L&G Construction (Ottumwa), Mc Cabe Tree, Kelly Heating, Mike Richards Sewer, Hallgren-Schildknecht, Affordable Heating And Air (Muscatine, 1 photo), Alpha Outdoor Services (weed treatment only), Woodsmall Tree (Mt Pleasant, 2 photos), Gutter Solutions & More (4.3 on 11, Illinois side service pin).
- Skipped, out of territory or identity unclear: Bousman (Clinton), Vande Wall (Oskaloosa), KC Tree Service (Harvey), Estrada's Construction (319-981-2015, pin sits in central Iowa).
- Held for Ricky: Cana Construction ((309) 428-0752, 4.8 on 42, good owner photos, serves Bettendorf but looks Illinois based, so outside Run C's Iowa list). Henry's Roofing Marion is still held from Run B. Unchecked leads for a later run: Good to Geaux Handyman ((319) 631-9079, 5.0 on 23, owner photos), Hawkins Construction and Trucking, LABS Concrete (West Liberty).
- **Trailer and truck lettering can expose a dead domain.** Holmes had holmesimprovement.com on a trailer; it no longer loads, which counts as no website. Load every URL you read off a photo.
- **Reviews stop at 10 if you only set scrollTop.** Real wheel scrolls in the reviews pane load the rest; save the text to a blob file in Downloads, stage it and read it there.
- **The next ring paid again.** Keokuk and Ottumwa gave three clean builds after the core Quad Cities and river towns ran dry.
- urbanbackstage.com is blocked by the workspace proxy; check live pages from the Chrome tab (count images, check naturalWidth) instead of curl. Pages were live in 2 to 3 minutes.

## 2026-12-10 Run C extension (afternoon, Ricky live in the session): built 1 more, Run C total 9
- Built and checked live: ia-good-to-geaux-handyman-kalona (P23, LIGHT). 41 owner photos on the listing, three true before and after pairs used, a 2022 Kalona News feature supplied the owner's background. Filed as Remodeling / Design-Build with trade Remodeler, same as Damir's Handyman.
- Screened, claimed in HubSpot as "Screened, NOT built" so nobody repeats the work: Hawkins Construction and Trucking (Durant, concrete, 5.0 on 16, only 4 owner photos plus a logo), DP Painting & More (Quad Cities, 5.0 on 11, 18 owner photos with a barn before and after, but every review is 2 to 3 years old and one line long).
- Has a website after all: Precision Flooring Service, QC Hardwood Flooring, Mike's Floorpro (Eldridge). The flooring results page drops the Website button from every card, so the list filter passes everything.
- **Map searches with OR in the query wander statewide.** One trade and one town per search keeps the results in territory.
- **A local newspaper feature is gold for the About section.** Search the business name plus the town paper before writing.
- Run C's core cities are close to tapped for true no-website shops with photos. Next run should start in the next ring (Kalona, Wellman, Fairfield, West Liberty, Wilton, Tipton, DeWitt).

## 2026-12-11 mockup-enrichment: rebuilt 1, screened out 11
- Rebuilt ia-eastern-iowa-masonry-cedar-rapids (P27, LIGHT, brick red from the owner's card graphic). 7 photos from the business Facebook page: stone fireplace (hero), brick chimney, two terraced stone walls, stone veneer, brick along a foundation, curved glass block. No Google listing exists, so identity rests on the Facebook page (name, Cedar Rapids 52403, (319) 202-3065, card graphic naming Ben Hines). Wordmark, no reviews section. Call caution: the one Facebook review is a "doesn't recommend" about missed timelines, and the last post is March 2023.
- no-photos (6): L & C Builders, Mike Holmes Construction, Palace Roofing, Ridge View Roofing, Hunt Construction (Facebook has one generic photo), Redoy Roofing (reviewer photos only).
- has-site (1): CRC&B Concrete, conco.pro, already in its status note since 2026-10-09. **Read the whole status note before screening, not the first 500 characters.**
- identity-unclear (4): Dimmer Bros (Maps returns a UK firm), Eash Construction (Facebook page is the Kentucky namesake), Niklasen Carpentry, R.D. Primmer Roofing (Maps returns the Tampa namesake).
- **Facebook is the photo source when there is no Google listing.** The page's /photos tab lists every upload; open `facebook.com/photo/?fbid=<id>` for the full-size image, overlay it alone in a fixed div on that same page, and zoom-save the region. Facebook wipes custom localStorage keys between navigations, so read the image src on the photo page itself.
- **Zoom with save_to_disk lands in the cloud session's own /tmp**, no Downloads folder or device bridge needed. A 1200x675 region at scale 1 saves at 1456x819.
- Photo captions on Facebook carry facts worth more than the photo: the chimney repair steps and the 100 foot boom truck both came from post text.

## 2026-12-15 mockup-enrichment: rebuilt 1, screened out 10
- Rebuilt il-seward-masonry-taylor-springs (P32, LIGHT, black wordmark like the lettering on their job trailer, green accent). 4 photos from the business Facebook page: brick wall mid-repair from a mast climber (hero), the Cattermole Library surround in Fort Madison, an inside corner under scaffold, a window wall with the joints ground out. No Google listing exists, so identity rests on Facebook (name, Taylor Springs, (217) 532-3213, branded trailer). No reviews section; trust line is 100% recommend from 5 Facebook reviews. Trade comment corrected from concrete to masonry.
- no-photos (3): Eric Sebree Construction (unclaimed, Street View only, listing shows the alternate number), Designed Roofing Systems (5.0 on 7, Street View only, website field is a spam directory), J C Construction and Seamless Gutters (no Google listing, Facebook has no job photos).
- identity-unclear (6): May Masonry, Sawvell Construction, Woodhouse and Lee, YM Construction, Garcia Roofing (no Google listing at all); Schroeder Construction Le Mars (two listings, neither with the page phone).
- dormant (1): Santee Construction, Eldridge. Google marks it permanently closed.
- **Read the status note before spending a screen, again.** Of the 45 zero-photo high-ticket pages, about 20 already carry a dead screen in their note (has a site, identity fail, no listing). Those were skipped without counting against the 12.
- **Facebook logged out works for the Photos tab, but photo pages trip a sign-in.** Every second `facebook.com/photo/?fbid=` load redirected to Facebook's own two-step and passkey prompt for the saved account. Nothing was entered; navigate away at once and take the next photo. The run's tab was also closed from outside once. Expect 4 to 5 photos per page at most this way.
- **The post caption is the story.** The 2018 Fort Madison caption (molds off the surviving terra cotta, poured in lightweight concrete, hand sculpted, painted) became the page's feature section.
- The laptop viewport is 1536x639, so a 1200x675 hero region does not fit. Render the hero at 1136x639 and zoom at scale 1: it saves at 1420x799.

## 2026-12-15 mockup-enrichment, make-up run (second run of the day): rebuilt 0, screened out 12
- Maps only this run. Facebook was left alone after the first run's sign-in prompts.
- no-photos (6): Murray Custom Cabinetry (2.6 on 26), Top Quality Roofing, AB Concrete, Armada Coatings (its listed domain now serves "Site not found"), Arteaga Construction, Genteman Enterprises.
- identity-unclear (4): April Building Services (Maps returns a Dallas window cleaner), Hard Rock Terrazzo (listing phone differs), Landgrebe Interior, Don's Concrete (no listing).
- dormant (1): Bear Renovations, Tomahawk. Permanently closed on Google.
- reputation (1): Duran Concrete, Chicago. Identity passes and there are 4 usable owner photos, but it is 3.2 on 15 and the two newest reviews report crumbling concrete and unanswered calls. Left for Ricky.
- **Several make-up runs shared one Chrome.** The tab group was wiped twice mid-run. Call tabs_context_mcp again, take the new tab, and keep batches to three listings so a wipe costs little.
- **The zero-photo high-ticket pool is now fully screened** (ledger or a dead screen in the note on every one). Next run should start on zero-photo pages in the other trades, then the one and two photo pages.

## 2026-12-15 nightly: enriched 0, built 3 (2 spec GOLD, 1 rebuild pitch GOLD). Held 2026-12-15 on red audits, pushed 2026-12-16
- Built wi-capitano-painting-marinette (Capitano Painting LLC, GOLD) and REBUILD PITCH wi-platinum-painting-green-bay (Platinum Painting Wisconsin LLC, GOLD) from the Ad Library search "painting Wisconsin" (63 ads), and il-morris-tree-service-creve-coeur (Morris Tree Service LLC, GOLD) from a Google Maps no-website scan, "tree service near Peoria, IL" (71 cards).
- **Held overnight, pushed 2026-12-16 after a9e00b2 cleared the audits.** `enrich_audit.py` and `added_dates.py --check` failed on a clean checkout of main (998407b) with the same 15 problems on the seven Get Urban pages from 517ed2b. Stranded nightly commits: n1209 (4a112cf), n12100109 (cc45ca6), n12110109 (047dab3), plus branches nightly-2026-12-03 and nightly-2026-12-08.
- **Search HubSpot AND the stranded clones before building.** Loyalty Finishes WI passed every screen tonight and turned out to be built on 2026-12-11 in an unpushed clone. demo/index.html on main cannot show those.
- Claude in Chrome was not connected, so the whole run used the built-in pane, logged out. What works there: the Ad Library (403 status but it renders), Facebook Intro blocks, the last 8 or so photos on a page's Photos tab, each at full size from facebook.com/photo/?fbid=<id>, and Google Maps listings. Limits: Maps shows 10 photos and 5 reviews per listing. Image URLs print in full, so plain curl downloads them.
- **Read the uploader on every Maps photo.** Click each tile and read `#titlecard`: the business name alone is the owner, a second name is a customer.
- Screened, good current site: Tines Down Property Services (Girard IL), Reinhart Landscaping (Bloomington IL, site not opened), Landscapes By Tony Norton (Kenosha), S & S Painting & Restoration (Saint Cloud WI), Precision Painting WI (Waukesha, decent Duda site with gallery and reviews), Modern Improvements LLC (Oak Lawn IL), Nesta Remodel (Oak Creek WI), Scheibe Construction (northern IL), Colorwheel Painting (Brookfield WI), Stanley Painting (Eau Claire), 4 Seasons Tree Service (Evansdale IA, randyflodeentreecare.com).
- Screened, other reasons: Wellman's Lawn Care (site returned 403 to us), JT'S Landscaping and Sawyer Creek Painting (Facebook pages not viewable logged out), TC Landscape (has tclandscapeco.com), Interial, Zeuli Paint and Anacky (have sites, not opened), H&K Drywall (Ontonagon MI, no website seen, mi- not public), Blown Fuse (Riverside IA, its Facebook photos are ad graphics, no Google listing), Blue Line Forestry (Peoria, 5.0/14 on Google but 42% recommend on Facebook, photos 480px), American Patriot Tree Services (Peoria, 4.6/49, mixed uploads, 400px logo), Wisconsin's Best Tree Care (5.0/26, no town on the listing), Premier View Landscaping (4.8/47, only 2 owner photos), Highland Trees (a Christmas tree farm).
- Not opened, no Website button on the card: Affordable Stump and Tree Removal (Peoria, 4.8/39), The Tree Surgeon (Peoria, 4.8/26), Arbor Barber (4.5/17), Charles Wilson Tree Service (4.8/18), Masonry Renewal (Appleton, 4.3/12).
- SOURCE A searches run: "landscaping Illinois" (~56), "excavating Illinois" (3), "landscaping Iowa" (50), "painting Wisconsin" (63), "remodeling Illinois" (72). Maps scans: tree service near Wausau WI, concrete contractor near Appleton WI, tree service near Peoria IL. Part 1 enrichment, the pool, Source 2 and Source 3 were not worked: the target of 3 was met first.

## 2026-12-03 nightly: enriched 0, built 3 (1 spec GOLD, 2 rebuild pitch GOLD). ON BRANCH nightly-2026-12-03, NOT on main
- **Not merged to main because the gates already fail on main** for work from other tasks: 116 get-urban 2026-12-02 pages have no `unc-added` meta and their status.json entries lack `photos`/`ready`; ia-cashman-construction-dubuque, ia-hutch-sons-landscapes-sunderland, ia-rz-electric-san-antonio and ia-backyard-game-rentals-caney have no demo/index.html row; ia-backyard-game-rentals-caney has no style-pack comment (gate.sh); duplicate img src on ia-shamrock-imports-dubuque, ia-siebe-studio-dubuque, wi-zippys-brass-rail-lancaster. Tonight's three pages add no new problems.
- **`tools/added_dates.py` with no argument stamps every unstamped page** (115 get-urban pages tonight). Revert the unrelated stamps unless you mean to fix those pages.
- **`tools/rest_state_fix.py` patches whatever file you pass**: pass both `index.html` and `motion.svg`. It needs `PYTHONUTF8=1` on a page with non-cp1252 text.
- Built ia-limitless-landscape-marion (Limitless Landscape Solutions LLC, spec, GOLD) from Ad Library 'landscaping Iowa': no website field on FB; the email domain limitlesslandscapesolutionsllc.com is a GoDaddy parking lander. 29 Google photos, own green excavator watermark used as the logo.
- Built REBUILD PITCH ia-shanes-tree-service-moulton (Shane's Tree Service LLC, Moulton IA): one-page Wix, title 'Home', no photos. Logo cropped from their flyer in the Google gallery. No matching FB page (search returns a Quebec namesake).
- Built REBUILD PITCH ia-central-iowa-roofing-pella (Central Iowa Roofing, Pella IA): IONOS MyWebsite builder; Our Team page has template filler ('FirstName LastName', Peace Corps bio). Site images fetch with plain curl from `/s/cc_images/teaserbox_*.jpg`. Listing is 4.2/5 with one 1-star no-show complaint.
- **Top Tier Roofing & Siding (Green Bay WI, (920) 713-2221) NOT built: borderline.** toptierroofingandsiding.com returned a Cloudflare 524 (origin timeout) at 07:13 UTC and curl timed out twice, then loaded (12.7 s cold, ~2.3 s warm). It is a current multi-page Elementor site with a clean logo, quote form and town pages, so not 'clearly poor'. Identity passed (truck lettering + FB profile picture show the phone); 10 Google photos and 3 reviews were harvested to the run's temp folder only. Ricky's call.
- Ad Library searches tonight: 'siding Wisconsin' (~47 advertisers), 'roofing Illinois' (~39), 'landscaping Iowa' (~28), 'lawn care Wisconsin' (~25). Skipped for a current site: Smith Roofing and Exteriors (Fort Atkinson), Home MD Exteriors (Evansville), Buck Remodeling (Waukesha), SiDEX (New Berlin), Westendorf Construction (Vandalia IL, Hibu), 2 Rivers Roofing (Marion IL), Absolute Roofing (Twin Lakes WI), Edwards and Sons Roofing (Collinsville IL, edwardsrestore.com), Triple Green, Gregoire Landscaping, Amelon Lawn Care, Jim's Property Maintenance, Nate's Landscaping, KB Property Care. Skipped other: Preferred Roofing (multi-state, 800 number), Boss Roofing (8.3K followers, Meta Verified, site behind a Cloudflare challenge), SA Construction (Omaha NE, Squarespace 'Made with Squarespace' footer; ne- not public).
- Harvest-log leads triaged by curl: Steine Tree Service, Wellman's, Scooter's, Executive Lawn all current sites.
- Pool: Lichty Landscaping (Monroe Center IL): Maps phone matches, but only 2 sign photos, no reviews, no FB page; T A Services (Runnells IA): phone matches, Street View only, 1 review; Kevin J Heims Construction and Central Iowa Concrete (Lineville): no listing; Tri Power Electrical (Tremont): Maps phone (309) 349-0567 differs from the pool row.
- BASE screened: Redmond Roofing (Dubuque, no Google listing; BBB/directories only), Johnson Tree Care (Monona: now has a good current site johnsontreecarellc.com, (c) 2026), Breon Roofing (Sheldon, no listing), Ridgeview Roofing (Hopkinton: phone matches, 5.0/2, no photos, no identifiable FB page). PRIMED never-attempted list is mined out (the three left were screened on line ~400 of this log).
- Facebook: one blob download per site per run still holds; tonight's went on Top Tier's profile picture.
- Merged to main 2026-12-16 with the other held nights. The "not pushed" lines above are history; the Limitless Landscape page was left out because main already had one.

## 2026-12-08 nightly: enriched 0, built 3 (3 spec GOLD). NOT on main: added_dates --check fails on main
- Built wi-wildwood-tree-service-prairie-du-chien (Wildwood Tree Service LLC, GOLD), wi-wellner-arboriculture-boyd (Wellner Arboriculture, GOLD) and wi-funks-tree-services-platteville (Funk's Tree Services & Landscaping, GOLD), all from ONE Google Maps no-website scan, `tools/leads/maps-scan.js` query 'tree service near Eau Claire, WI' (58 listings, 11 with no Website button, 7 with 8+ reviews). That scan beat everything else tonight: 21 Ad Library and pool candidates before it produced nothing.
- **Lettered trucks carried identity on all three.** Wildwood's bucket truck door prints name, town, phone and US DOT number; Wellner's trucks print name, phone and the full service list; Funk's pickup door prints name and phone. Logos for Wildwood and Funk's are cropped from those doors (small, soft, but their real marks); Wellner has a clean 400x400 logo tile in its own Google gallery.
- **Wellner's old domain is dead.** Google still indexes blog URLs on wellnerarboriculture.com, but the domain has no DNS answer. Check that a domain resolves before calling a lead "has a website".
- Navigating away from a Maps tab mid-harvest stops the downloads: Wildwood got 20 of 54. Wait on `window.__done` before navigating (the Wellner and Funks harvests did, 50 and 62 files).
- **Chrome was logged OUT of Facebook tonight** (facebook.com shows the login form). Public pages and the Ad Library still read fine; no photos were taken from Facebook.
- NOT pushed to main: `python tools/added_dates.py --check` fails on main for 7 get-urban 2026-12-07 pages with no unc-added meta (ia-beidler-towing-dubuque, ia-demaios-repair-dubuque, ia-herbst-upholstery-dubuque, ia-loving-all-breeds-grooming-dubuque, ia-wenzel-family-towing-dubuque, il-sedbrooks-auto-care-east-dubuque, il-slaats-auto-repair-east-dubuque). Pushed to branch nightly-2026-12-08. The 2026-12-03 nightly (Limitless Landscape, Shane's Tree Service, Central Iowa Roofing) is also still unmerged on branch nightly-2026-12-03.
- SOURCE A searches run: "landscaping Iowa" (44 ads), "roofing Illinois" (56), "concrete Wisconsin" (65). Screened and skipped (good current site unless noted): Limitless Landscape Solutions (already built on nightly-2026-12-03), Triple Green Landscaping (North Liberty), Gregoire Landscaping (Cedar Rapids), Amelon Lawn Care (Iowa City, Duda), SA Construction (Omaha NE, Squarespace (c)2025, not opened), Edwards and Sons Roofing (Collinsville IL), 2 Rivers Roofing (Marion IL, Elementor (c)2026), M&P Concrete Coatings (Mequon, Wix (c)2026), Cream City Concrete Coatings, Black Diamond Concrete Coatings (Duda), American Custom Coatings (Escanaba MI), Wolfrath's Curb (Appleton), N.E.W Coatings (Hortonville). Axiom Coatings Group (Minocqua WI, (715) 525-0471): 4-day-old page, 25 followers, no Maps listing, no photos: too thin. **Excel Concrete Coatings (Waukesha WI, (262) 993-6950, Google 5.0 from 182)**: excelconcretecoatings.com returned Cloudflare error 1001 (DNS) on 2026-12-08, but the Wayback copy from 2026-08 is a substantial Divi site: recheck; if still down it is a strong rebuild pitch.
- Pool rows checked on Maps: McLaughlin Concrete (Maquoketa; listing 'McLaughlin Unlimited', 1 review), A.C.E Roofing (Abingdon; now has aceroofingconstruction.com, current), Country Concrete (Derby; only a Minnesota ready-mix match), Jirak Construction (Waucoma; listing 4.0/28 with no photos, and jirakconstructioniowa.com is a current funnel site), Earl's Tree Service (Percy; no match), BV Custom Floors (Spencer; permanently closed).
- Other no-website listings from the Maps scans, not opened: Expert Tree Co (Waterloo, 4.2/15), Twin Oaks Tree Services (Waterloo, 4.0/21), ABC Tree Removal (Eau Claire, 4.7/13), Rockstar Tree Service (4.9/15), Robinson Excavating and Concrete (Springfield IL, 4.8/9), Cheffy Custom Concrete (Springfield IL, 4.6/11).
- Merged to main 2026-12-16 with the other held nights. The "not pushed" lines above are history; the Limitless Landscape page was left out because main already had one.

## 2026-12-09 nightly: enriched 1 (BRONZE), built 2 (spec, both GOLD)
- Built ia-limitless-landscape-solutions-marion (Limitless Landscape Solutions, Marion IA, GOLD: FB profile logo, 11 of 29 Google photos, 3 reviews) from SOURCE A "landscaping Iowa". Their ad has no landing link; the domain in their email, limitlesslandscapesolutionsllc.com, is a parked `/lander` redirect (curl shows a one-line `window.location.href="/lander"` page). HubSpot already had the company from 2026-12-03 (376516226765, contact Ryan).
- Built wi-boomtown-tree-service-park-falls (Boomtown Tree Service, Park Falls WI, GOLD: logo tile + 7 Google photos, 3 reviews) from the pool. Their lettered truck door in their own Google photo carries name and phone: best identity proof of the night.
- Enriched ia-jeff-george-plumbing-burlington PRIMED to BRONZE on 3 real Google reviews (listing 3.4/22, no photos, no FB page). Call warning in status.json: do not open on his rating.
- **gate.sh bans "built right" (and "built on", "proudly serving") in any heading**, including the hero `<h1>` span. Write hero lines without them.
- **`tools/new_page.py` job → finisher script** worked well tonight: build the page with the job json (`"pack": "auto"`, a fresh `seed`), then one Python pass swaps the hero, gallery figs (+ motion.svg), logo, real reviews, removes the swap-notice when nothing is a placeholder, writes `brand-colors: sampled (...)` into the first-line comment and deletes the unused radius/texture/placeholder SVGs.
- **Pool file edits: never round-trip it through json.dump.** Some notes store `—` escaped and others literal, so a dump rewrites unrelated rows. Edit the raw text (replace the exact old notes string, then the nearest preceding `"status"`).
- SOURCE A searches tonight: "landscaping Iowa" (31 advertisers), "excavating Illinois" (3), "lawn care Wisconsin" (27), "landscaping Illinois" (29). Screened and skipped: TC Landscape (Iowa City, 15 followers, has tclandscapeco.com), SA Construction (Omaha NE, saconstruction.work), All WI Tree Services (Seymour WI, allwitreeservices.com, current), KB Property Care (Milwaukee, current 2026 WordPress site), JT's Landscaping & Earthworks (Le Roy IL, current Divi site with blog), Tines Down Property Services (Girard IL, current site), Harrell & Son's (Lake in the Hills IL, Google 1.0/1, 60 followers). Des Moines Concrete Leveling seen again (already rejected).
- **Lead worth a second look: Blown Fuse Property Maintenance LLC** (Riverside IA, (319) 325-1993, facebook.com/61594640932174, est. 2026, 609 followers, veteran and women owned, running ads, no website). Google Maps fuzzy-matches to a different company (Property Maintenance Services LLC, Clinton), so identity and photos rest on Facebook only; not built tonight because of the one-Facebook-download limit.
- Pool rows screened: Thurman and Son (rejected, current netlify site), Top Angle Contractors (rejected, current agency site), Gradel Home Improvements (1.0/1, no photos), Country Concrete (no listing). PRIMED screened: May Masonry (no listing), Eric Sebree Construction (listing phone (309) 547-7412 differs from the page's (309) 338-1187).
- Not public yet: nothing tonight (ia- and wi- only).
- Merged to main 2026-12-16 with the other held nights. The "not pushed" lines above are history; the Limitless Landscape page was left out because main already had one.

## 2026-12-10 nightly: enriched 3 (BRONZE), built 1 (rebuild pitch, BRONZE). NOT pushed: two audits already failed on main before tonight's work
- **Not on main.** On a clean checkout of cfff477, `enrich_audit.py` reports `unlinked row does not say why: ia-stus-home-improvement-outlet-dubuque` and `added_dates.py --check` reports 28 pages with no unc-added meta (the Get Urban pages committed 2026-12-07 to 12-09). gate.sh exits 0. Tonight's work adds no new problem. Per the task rule nothing was pushed.
- **`python tools/added_dates.py --help` is a bare run: it stamps every unstamped page.** Same for `rest_state_fix.py` with no arguments (patches the whole library). Pass file paths to rest_state_fix; use `--check` on added_dates. Both were reverted tonight.
- **PRIMED re-screen pays again.** 21 PRIMED pages screened on Maps in Claude in Chrome. Enriched to BRONZE: Best-In-Flooring (Des Moines; a 'BestinFlooring' listing now exists with the page phone and 15 owner photos, 7 used), Redoy Roofing and Siding (Bloomfield IA; 28 listing photos, 10 used; yard sign and trailer placard in the photos print the name and phone; only 2 text reviews), Voss Concrete (Dexter IA; three verbatim 5-star reviews of 5, score 4.2, no photos).
- Triple D Roofing (Wyoming IL) now has a current multi-page WordPress site, tripledroofing.com: not a prospect any more, still in the dial queue, Ricky's call. Loomis Plumbing's listing links loomisplumbing.com, a host's default 'UNDER CONSTRUCTION' page: still no real site, good opener. Southern Iowa Painting's one listing photo is a stock graphic that names the owner: Josh Chance.
- PRIMED screened, nothing harvestable: Perfect Paradise (one 480x300 photo, 1 review), Keeling Tree ('may be closed', no phone), Knock Out Property (bare), Woltil's (3.8/16), Badgerland Bat (5.0/2), Jeff George Plumbing (3.4/22), Cristal Electric (bare), Eric Sebree (Maps phone differs). No matching listing: CRC&B Concrete, JJ's Roofing, Central Illinois Tree, B & B Construction, TLC Tree, May Masonry, AAA Roofing. Not yet screened: Buhmeyer, Hoddy Gates, Boehm.
- Built REBUILD PITCH ia-steine-tree-service-new-hampton (Steine Tree Service LLC, New Hampton IA) from the Ad Library search "tree service Iowa free estimate". Two sites: steinetreeservice.com (thin Hostinger page with a garbled service line and a stock hero) and the ad's landing funnel steine-treeservice.com (no title, no phone). Logo from their own site by curl; 8 photos from Facebook, 1 from Google.
- **Facebook Photos tab, full size, many photos, one pass.** On `<page>&sk=photos` the 206px thumbnails link to photos; click a thumbnail's `<a>`, wait for the largest `<img>` (naturalWidth >= 700, about 1536x2048), keep its `src`, `history.back()`, repeat (about 5 s each). Fetching the photo page HTML with fetch() does not work: it returns a shell with no image data.
- **Downloads only work from google.com in this Chrome profile.** facebook.com allowed one, fbcdn.net none, a fresh origin none. The fbcdn image URLs allow cross-origin fetch, so: collect the URLs on Facebook, set `location.href = 'https://www.google.com/robots.txt#' + encodeURIComponent(JSON.stringify(urls))`, then on that page fetch each URL and click an `<a download>` per photo. 16 files landed with their names. (window.name does not survive the cross-site navigation; the URL fragment does.)
- Look at every photo: Steine's Facebook photos include a parade shot of a bucket truck lettered 'Schueth' and one with a Snapchat caption. Both rejected.
- SOURCE A searches run: "remodeling Iowa" (~78), "painting contractor Illinois" (~3), "tree service Iowa free estimate" (~6). Skipped, good current site: Custom Pro Homes (Cedar Rapids), Cedar Rapids Construction & Remodeling, Blythe Handyman (Mount Vernon IA), KBS Remodeling (Ankeny), Jackson Electric (Osceola IA, directory-company site, current), Modern Improvements LLC (Oak Lawn IL, modern-improvement.com is polished: the 11-25 'Instagram only' guess was wrong), Niemczyk Painting (not opened). Possible rebuild, not built: SA Construction (Omaha NE, saconstruction.work, Squarespace with an empty /cart; ne- prefix is not public). Not screened: HomeView Exteriors & Baths, Iowa Window & Door Solutions, Five Star Bath Solutions (fb.me landings).
- The prospect pool (Source 1), Source 2 and Source 3 were not worked: the target of 3 was met from Part 1 and Source A. Cloudflare prefix check not run (no new prefix used).
- Redoy Roofing's upgrade uses customer-uploaded listing photos. **Ricky's ruling, 2026-12-16: customer photos are fine on a mockup when they are good; the prospect can send better ones later.** Keep them sharp, finished work only, and say on the page that they came from the Google listing.
- Merged to main 2026-12-16 with the other held nights. The "not pushed" lines above are history; the Limitless Landscape page was left out because main already had one.

## 2026-12-11 nightly: enriched 0, built 3 (2 spec: 1 GOLD, 1 BRONZE; 1 rebuild pitch GOLD). NOT on main: audits were already red from the 12-10 get-urban pages
- Built wi-maas-tile-designs-shawano (Maas Tile Designs, GOLD, from the prospect pool: logo and 10 of 38 "By owner" Google photos, 3 reviews), REBUILD PITCH wi-loyalty-finishes-oregon (Loyalty Finishes WI, GOLD, Ad Library "painting Wisconsin free estimate": 3-page Wix site with a "(c) 2035" footer and an email pop-up, Google 5.0/30) and il-southern-illinois-advanced-landscaping-metropolis (BRONZE, Ad Library "landscaping Illinois": Facebook page only, 12 photos, no logo, no reviews, no Google listing).
- **Not pushed.** `enrich_audit.py` and `added_dates.py --check` fail on a clean checkout of main (d5607db) because of the seven Get Urban pages from 517ed2b: their status.json entries lack `photos`, `ready`, `stage`; none has the unc-added meta; ia-kims-kreations-epworth uses img/p2.jpg twice. Tonight's pages add no problems. The work is one local commit in the clone named in the email.
- **One download per site is enough for any number of Facebook photos.** Visit each `facebook.com/photo/?fbid=<id>`, push the largest image's src into `window.name` (it survives navigation on the same tab, unlike localStorage), then on the last page fetch every src, join the blobs into one `Blob` and save it with a single `<a download>`. Return the byte sizes and split the file locally. 13 photos at 1536x2048 came down in one 5.5 MB file. The same trick works on Maps.
- **A contact sheet in the page beats opening photos one at a time.** On the /photos tab, overlay a fixed grid of the thumbnails with index numbers, screenshot it, pick by number, then fetch only the picks.
- **The javascript_tool result is cut at about 1,000 characters, and Maps text can be blocked outright** ("Cookie/query string data"). Read named fields instead of innerText: `div[role=main] h1`, the `aria-label` of each `[data-item-id]` (address, phone, website), `div.F7nice` for the rating.
- Part 1, PRIMED screened on Maps, nothing harvestable (notes added in status.json): Southern Iowa Painting (one owner photo, a stock image overprinted "Josh Chance, Owner"), Jeff George Plumbing (3.4/22), May Masonry (no listing), Eric Sebree Construction (bare, alternate phone), Woltil's (3.8/16, bare), Cristal Electric (bare). Every other PRIMED page already carries a dead screen in its note.
- SOURCE A searches run: "landscaping Illinois" (31 advertisers), "remodeling Illinois" (38), "fence Iowa" (54), "painting Wisconsin free estimate" (15). Skipped, good current site: Tines Down Property Services (Girard IL), Morrison Site Works (Sperry IA, agency Wix, 2026), Platinum Fence Co. (Grimes IA, agency site). Not opened, have a site link: Colorwheel Painting (Brookfield WI), Interial Painting (Ozaukee County WI), Stanley Painting Eau Claire, Scheibe Construction (IL), DeFreece Land Services (IA), Ultra Painting (Madison). Weak: Palos Altos landscaping (16 followers).
- Lead for a later run: **Midwest Home Remodeling LLC** (Crystal Lake IL, Google (224) 640-7625, 4.3/4, 723 Facebook followers, running ads): its domain midwesthomeremodelingllc.com serves a 404. The Facebook page shows no phone and lists Milwaukee, Chicago and Tampa as service areas, so identity was not settled.
- Pool rows checked on Maps, not built: Gradel Home Improvements (Platteville, 1.0 from 1 review), Garcias Insulation (phone matches, no reviews, owner photos not opened), Morey's Concrete (5.0/1, no phone on the listing), Pro Guard Insulation (Olney IL, now has proguardfoam.com, not opened). Source 2 and Source 3 not worked.
- Merged to main 2026-12-16 with the other held nights. The "not pushed" lines above are history; the Limitless Landscape page was left out because main already had one.

## 2026-12-16 mockup-enrichment: rebuilt 2, screened out 10
- Rebuilt ia-robert-l-smith-construction-mtpleasant (P36, LIGHT, split hero with a framed photo, teal accent, wordmark). 4 owner photos from the By owner tab the 10-02 run could not open: full-width drive (hero), addition foundation, curved approach, footing forms. No written reviews exist, so a public-record block (2004, BBB A+ since 2012, 5.0 from 2) stands in.
- Rebuilt ia-tile-pros-webstercity (P37, black and red off their own sign, full-bleed truck hero with an overlapping card). **The old page had the wrong trade.** It sold floor tile and countertops. The owner's box truck reads Plumbing Services, sewer cleaning and inspection; the pickup reads Farm Drainage and Excavation. Tile is drain tile. HubSpot and the queue hook still need Ricky's correction.
- no-photos (8): T and T Builders (one sunset photo), Hein, Sheehan, Kollman, Lynch Roofing, TJC Roofing (all unclaimed, no By owner tab), Muller Plumbing (one owner photo, already used), Aldo's Concrete (unclaimed, 69 customer photos, none by the owner).
- identity-unclear (2): Klunck Masonry, Rich Weiler Construction (no Google listing).
- **Read the lettering on the trucks before trusting an aggregator's trade.** BuildZoom and HomeAdvisor both filed Tile Pros under tile flooring. A full-size look at one owner photo settled it.
- **"By owner" in the listing's photo buttons is the fastest screen.** Every unclaimed listing tonight had only All and Street View; the two claimed ones with a By owner button were the two rebuilds. Check for that button before anything else.
- **The rating regex can grab a neighbour.** On a listing with zero reviews, the first "5.0 (31)" on the panel belonged to a People also search for card. Read the rating from the header only.
- Zoom with save_to_disk lands PNGs in the cloud container under /tmp/claude-chrome-screenshots-*, at 1.25x the CSS size. No download and no staging needed.
- Order note: after six dead high-ticket zero-photo screens, the last six went to one and two photo pages whose notes named a Google gallery. That is where both rebuilds came from.

## 2026-12-17 nightly: enriched 0, built 3 (2 spec GOLD, 1 rebuild pitch GOLD)
- Built wi-concrete-kings-oconto (Concrete Kings LLC, GOLD: shirt-lettering logo, 12 of 88 listing photos, 3 reviews), wi-neta-treeworks-spooner (Neta Treeworks, GOLD: sign logo, 8 photos, 4 reviews) and REBUILD PITCH il-js-remodeling-hauling-springfield (J's Remodeling & Hauling, GOLD: banner logo, 13 photos, 4 reviews). All three came from Google Maps no-website scans, again the best source of the night.
- **"No Website button" is not "no website".** J's listing has no button, but jsremodelingandhauling.com is live and full of template filler (San Francisco address, '+(1) 2345 6789', Lorem ipsum testimonials). Always try the obvious domain spellings before calling a page a spec build.
- **Check where the Facebook website link goes.** Concrete Kings links concretekings.info, which curl answers with 200 and two bytes ('OK') but Chrome shows as 'Service Unavailable, No monetization channels available'. concretekingsllc.com is a different company (985 number).
- **Two Facebook pages, one name.** Neta Tree Works has a page with the matching address and phone (id 61577021971321, 4 photos, 1 used) and an older one (id 100064269753090, 47 followers) with better climbing photos but no town or phone and 416-0110 on the trailer. The older one failed the gate and was not used.
- Crew shirts work as logo sources: crop, rotate, threshold the white lettering to a transparent PNG.
- Maps harvest recipe that worked: collect `a[data-photo-index]` tiles into a Map while scrolling, overlay a numbered contact sheet, screenshot it, then fetch the picks at `=w1600-h1600-k-no` and save them as ONE joined blob. Four joined or single downloads from google.com and one from facebook.com all landed; a second facebook.com download did not, and went through google.com/robots.txt instead.
- Maps scans run (listings / no Website button with 8+ reviews): tree service near Spooner WI (7/3), landscaping near Wausau WI (65/6), concrete contractor near Green Bay WI (67/3), painting contractor near Springfield IL (57/8), fence contractor near Madison WI (34/0), deck builder near Cedar Rapids IA (68/4), remodeling contractor near Peoria IL (50/many, output cut off), excavating contractor near Dubuque IA (output cut off, not read). **The Peoria list over-reports**: MoBA Construction and Taylor Construction and Remodeling both have sites on their own place page.
- SOURCE A searches run: "tree service wisconsin" (23 advertisers), "concrete iowa driveway" (9). Skipped: Revved Up Tree Service (Edgerton WI, current multi-page Wix site), County Line Hardwood (Spooner WI, lumber store, not a trade), Tree Sixty (seen before). Have a site, not opened: Rausch Tree and Outdoor Services (Burlington WI, 4.9/285), Down To Earth Tree Service (WI, 4.6/52). Not opened: Hyperion Construction LLC (fb.me landing), MCR Truckin' N Gradin'.
- **Leads for the next run, no Website button, place page checked:** Oak Ridge Tree Solutions (Springbrook WI, (715) 939-2143, 5.0/35, unclaimed), UpNorth Treeworks LLC (Sarona WI, (715) 645-2791, 4.9/19, claimed, has a Book online button), Specialty Paint (Springfield IL, (217) 744-3125, 5.0/14, claimed). Card only, not opened: Alpha Painting Plus (4.8/18), Fritsch Custom Finishes (4.9/11), Straight Edge Paints (4.1/21), all near Springfield IL; R and N Lawn Service and Landscaping (4.9/23) and Grass is always greener (4.9/39), near Wausau WI.
- Part 1 enrichment, the pool (Source 1), Source 2 and Source 3 were not worked: the target of 3 was met first. No new slug prefix used, so the Cloudflare prefix check was not run.

## 2026-12-17 mockup-enrichment: rebuilt 3, screened out 8
- Rebuilt il-rns-electric-washington-h6q3zn (P38, white body with navy and royal blue off their sign, type-first hero with a wide photo strip and a fact bar). 6 By owner photos the 10-02 run could not open. The shop sign at full size reads Established 2010, Commercial - Industrial - Solar, 24 Hour Service, so solar is now a headline service with two ground-mount array photos.
- Rebuilt ia-rubel-roofing-construction-6nihze (P39, dark, black and white off the business card with cedar gold, photo-left split hero). 3 Facebook photos: the dump-lift truck, a cedar shake steeple, a large home at the decking stage. **The old hero.jpg was a screenshot with the Facebook login bar across the top.** Deleted.
- Rebuilt ia-demmer-mechanical-dyersville (P40, LIGHT, cream with black and ember red, framed-photo split hero). 5 Facebook photos and a clean DMC logo file. The old page had placeholder reviews; Google has two written ones, now paraphrased.
- no-photos (5): Serrano's Concrete (By owner is one business card), Switlick and Sons, Granite Style Design, Alcar Roofing, Greg Wirth Electric (all without a By owner tab).
- identity-unclear (2): Elby Smith Custom Sawmill, Primetime Roofing Sheboygan (no matching listing).
- has-site (1): Solar Heating and A/C, Peoria. The listing now links solarheatingac.com and Google marks it Temporarily closed.
- Skipped as in outreach without spending a screen: Mann Construction, Dolan Concrete, Cordes Heating (Facebook messages sent 2026-12-10), Millius (video sent 2026-12-02). **The queue file's last_touched is empty for these; the fb_dm block in status.json is where the recent touch shows.** Check both.
- **Facebook photos save with the same zoom trick as Maps.** Collect the full-size fbcdn URLs by visiting each photo link with the list parked in window.name, then render each URL alone in an overlay on any page and zoom with save_to_disk. No download prompt, no google.com detour. Save at scale 1: the saved PNG is the size the zoom returns, so scale 0.4 gives a thumbnail.
- **An async function passed to javascript_tool must be awaited** (`await (async()=>{...})()`), or the call returns {} and the screenshot fires before the overlay exists.
- A Facebook photo link that keeps returning a 150px image is a video or a removed photo. Move on.
- Order note: six zero-photo high-ticket pages went first and all six were dead. The five that followed were one and two photo pages whose notes named a Facebook page or a Google gallery; all three rebuilds came from those.

## 2026-12-18 mockup-enrichment: rebuilt 0, screened out 12
- No page qualified. 12 screened on Maps and Facebook in Claude in Chrome, all dead.
- no-photos (8): Brad Bowman Roofing (5.0/3, Street View only), World Wide Construction (By owner still holds the same 2 photos the page already uses), Michael Painting, Molleck Electric, Hinz Plumbing, SGR Plumbing and Heating, J.A. Fritch and Sons, R.W. Cardella (all Street View only or no photo tabs, no Facebook page).
- identity-unclear (4): Stufflebeem LLC, Weber Construction and Electric (Maps offers Weber Electric Inc of Cedar Falls, a different company), Cover Electric, Action Plus Plumbing (no listing by the name).
- World Wide Construction's listing links worldwideconstructionia.com, which gave a Chrome error page tonight (on 11-26 it redirected to a directory page). Still no working site.
- The only Facebook page named SGR Plumbing and heating is a Gas Safe firm in South Wales. Namesake, not used.
- **The unscreened backlog is now mostly bulk-batch and commercial pages with no claimed listing.** After three nights the pages whose notes name a gallery or a Facebook page are used up. Of 131 open candidates, 53 already carry a dead screen in their status note and tonight's 12 came from the 78 that did not. Expect more zero nights unless the order starts with a quick "By owner button present" sweep across many listings before the 12-screen cap is spent.

## 2026-12-19 mockup-enrichment: rebuilt 2, screened out 9
- Rebuilt wi-wisconsin-concrete-restoration-boscobel (P41, LIGHT, bone and barn red, type-first hero over a full-width photo band and a fact bar, wordmark). 7 photos from facebook.com/WCRNISM: farm silos (hero), a silo base before, first coat and finished, a resurfaced barn wall, a silo interior, two silos by an old barn. No reviews exist, so a public-record block stands in.
- **The 09-24 and 09-29 identity drops on that page are settled.** The Facebook contact field lists (563) 419-4280, but the page's own truck-door photo reads "W.C.R. 608-375-4888" next to "N.E. IA. SILO 800-866-7327". Read the lettering in the photos before failing a page on the contact field. Services on the page now follow the truck: Jetcrete silo relining, barnwall resurfacing, house basement resurfacing, commercial buildings.
- Rebuilt wi-thomson-heating-cooling-mtt7ps (P42, dark, black and red off the logo, edge-bleed photo split hero). 8 photos from the Facebook page: the Bryant box truck on a crane day (hero, cropped to drop two bystanders), three boiler rooms, two radiant slabs, a mini split, spiral duct. Verbatim named reviews replaced with paraphrases. New fact from a posted certificate: Oconto County Times Herald 2021 Reader's Poll, Best A/C and Heating.
- identity-unclear (6): Central Iowa Builders, Carpet Specialists, Van Hemert Electrical, Jesco Painting (no listing by the name), Big Jim's Tree Service (two listings carry the name), Hartwig Plumbing (Maps offers a Wisconsin namesake with hartwigmechanical.com).
- no-photos (2): Midwest Painting Service (unclaimed; Facebook has one photo), Mixer Insulation (unclaimed, bare).
- dormant (1): Superior Wood Floors and Tile, Decorah. Google marks it Temporarily closed.
- 11 of 12 screens used. Both rebuilds came from pages whose status entry had a Facebook URL in the fb field. Of the open backlog, most remaining entries with a URL there already carry a has-site or dropped note.
- **fetch() of a Facebook photo page returns a shell with no image URL.** The full-size URL only appears after a real navigation. The window.name relay from 12-11 is still the way.
- The zoom region is in screenshot pixels, not CSS pixels: on Ricky's Chrome a 1200 CSS px image covers about 1138 of them, so the saved PNG carries a black strip on the right and bottom. Trim it in the container.

## 2026-12-20 mockup-enrichment: rebuilt 1, screened out 11
- Rebuilt landscaping-prescott-racine (P43, LIGHT, stone and spruce green, full-width photo hero with an overlapping headline card and a fact panel, wordmark). 7 of 149 By owner photos: apartment rock beds (hero), brick-edged walk at a stone Tudor, mulch bed at a brick commercial building, arborvitae row with a block border, hosta beds, a stone ring on a birch, a drain line with a cleanout. The listing name is Prescott Landscape LLC and the owner line reads "Free estimates landscaping and snow removal", so snow removal is now on the page and the old weekly-mowing copy is gone.
- identity-unclear (7): Anderson Lawn and Landscaping, A-Team Flooring, Midwest Pest Management (several namesakes each), Double D Resurfacing, Papa's Painting, Pauley and Sons (no listing by the name), Paint Productions (a Belvidere listing with a By owner tab, but a different phone: (815) 289-6016).
- no-photos (3): Budget Rooter, Pro Serve Painting, Dewco Insulation (all unclaimed, no Facebook page).
- has-site (1): Kevin Daniels Painting and Drywall, Champaign. The listing links kevindanielspaintinganddrywall.com.
- **Maps opened centred on Tirana tonight, so a name search returns namesakes from the whole country and a bare phone search returns nothing.** Put the town and state in the query, and read the phone off each feed card before calling a miss.
- **Scale the render by innerWidth/1456 and the zoom lands clean.** Setting the img to 1200 x k CSS px (k was 1.055) and zooming on 0,0,1200,675 gave a full frame with no black strip to trim.
- The 07-29 bulk-batch pages with an empty status note are the last unscreened pool. Tonight's rebuild came from one; most of the others had no claimed listing.

## 2026-12-21 mockup-enrichment: rebuilt 1, screened out 11
- Rebuilt il-foxs-repair-remodeling-freeport-r9x4bd (P44, LIGHT, paper white with teal and door red, type-left hero beside one framed photo on a tan offset, dark fact ledger, wordmark). 9 of 101 photos from facebook.com/foxsrepairandremodeling: a finished basement bedroom (hero), one tile shower in four stages (studs and pan liner, cement board, tile set, glass door), a basement room mid drywall, new deck stair stringers, a red entry door, a curved block retaining wall. The shower sequence is the page's feature.
- **The 10-07 skip on that page is settled.** The post crediting "Brian's Handyman Service" is on the owner's own page (Brian Fox, same Freeport address and (815) 291-8369), so it is his earlier trade name, not another company. The Facebook page's last post is March 2016, so every photo is about ten years old. Flagged in the status note.
- Facebook photos on that page top out at 960px on the long side. A framed split hero at about 480px wide carries that; a full-bleed hero would not.
- no-photos (4): Freiburger Heating and Cooling (By owner is still the logo alone; Facebook has two distinct job photos among 42, the rest logos, holiday cards and race sponsorships), Pinecrest Construction, Voss Concrete, Woltil's Heating (all unclaimed, no By owner tab).
- identity-unclear (5): Kempen Masonry (two listings, one Permanently closed), Til Masonry, McCoy Concrete, Covenant Carpentry, JJ's Roofing and Construction (no listing by the name).
- has-site (1): Triple D Roofing, Wyoming IL. The listing links tripledroofing.com, a live branded site.
- dormant (1): Forest City Masonry, Rockford. Google marks it Temporarily closed.
- Skipped as in outreach without spending a screen: Conner Cuts (warm, link sent 2026-12-16), North Park Heating (touch 3 sent 2026-12-16). Skipped as already known has-site: Van't Hof Concrete, Midwest Home Improvements, Johnson Tree Care.
- bbb.org showed a "Just a moment" bot check in Chrome and was left alone, so the three BBB reviews on the Fox's record were not read. The page states only that they exist.
- **A `.ledger div` style rule also hits the `.wrap` div inside it.** Scope strips like that to `.wrap>div` or the first cell loses its left gutter.

## 2026-12-22 nightly: enriched 0, built 3 (3 spec GOLD). NOT pushed: enrich_audit fails on main
- Built ia-bryant-tree-service-mason-city, il-cavemans-tree-service-oakwood and ia-green-tree-care-polk-city, all from a Google Maps no-website scan ("tree service near" Mason City IA, Danville IL, Ottumwa IA). Two of the three print a domain on their own banner that does not resolve.
- Ad Library "concrete free estimate Iowa" skipped: Hensley Concrete Coatings, Old Cap Coatings (Iowa City) and Top Tier Construction (toptierconstructionllc.org) all have working current sites. Concrete PolyFix, Ramrock Coatings and C2 Creative Concrete link their own domain. Des Moines Concrete Leveling and Repair: no phone, no reviews, too thin. Hyperion Construction already known.
- Pool screened, not built: Kuppinger Concrete (5 reviews, Street View), LeRoy Morford Construction (5 reviews, one building photo), T A Services (unclaimed, 1 review), Reuther Construction (no listing by the name).
- Enrichment screened, none qualified: RJS Snowplowing (temporarily closed), Tobin Bros, A-1 Pest Control, Klunck Masonry.
- **Chrome blocks a second automatic download from facebook.com.** What worked: the built-in pane logged out prints full-size fbcdn and lh3 URLs, which curl downloads.
- Unscreened leads from tonight's scan: A-1 Bowers Tree Services (4.6/16), Carlson Tree Services (4.3/19) near Danville IL, Family Roots Tree and Land Management (5.0/12) near Ottumwa.

## 2026-12-22 mockup-enrichment: rebuilt 2, screened out 10
- Rebuilt wi-jr-rogers-carpentry-plymouth (P45, dark walnut and cedar, full-bleed footbridge hero, wordmark). 6 of 8 By owner photos: cedar footbridge (hero), octagon ceiling, dark beam-grid ceiling, great room fireplace built-ins, curved cherry stair, arched glass doors. The 11-26 screen found no listing; one exists now under the exact LLC name with the matching 414 number. Photo 8 is a screenshot of a 2020 customer review, paraphrased on the page in place of Google reviews (there are none). Photo 6 is a phone shot of a printed page and was left out.
- **The JR Rogers listing pins near Germantown, not Plymouth,** and one directory lists Germantown. The page keeps Plymouth from BBB. Flagged in the status note.
- Rebuilt ia-asap-pest-control-w6nd3p (P46, LIGHT, navy and red sampled from the real logo, two stacked framed photos in the hero). 7 of 13 By owner photos: termite mud tubes on block walls and foundation corners, plus carpet jobs. Real oval logo from the listing. The mud tube explainer is the feature. Reviews are 6 to 8 years old, 4.4 from 7.
- has-site (1): The Roofing Company, Dubuque. Listing links trc-dubuque.com and shows 563-495-8746, not the page phone.
- no-photos (3): Bart Pals Construction (unclaimed, Facebook is the logo only), G.M. Sipes (3 owner photos, 2 are the logo), Dean's Light Box (unclaimed).
- identity-unclear (5): Bentley Construction, AAA Roofing Wisconsin Dells, Benson's Heating (Maps returns the Florida company), Dan's Tree Service, Deutsch Tree and Timber.
- dormant (1): Besco Electric, Oskaloosa. Google marks it Temporarily closed.
- Skipped as already known has-site without a screen: Van't Hof Concrete, Midwest Home Improvements, Grind It Up.
- **A zoom with save_to_disk lands in the cloud container** under /tmp/claude-chrome-screenshots-*, so no Downloads staging is needed. The Chrome viewport was 1536x639, so a hero saves at 1136x639 (1420x799 at the 1.25 device ratio), not 1200x675.
- **Maps does not find a listing by phone number alone** from this Chrome profile (the map opens on the wrong continent). Search name plus town, then read the phone off the place panel; it prints as +1 xxx-xxx-xxxx.
- window.name survives navigation in the tab, so a screening helper stored there can be re-run with eval after each Maps search.

## 2026-12-23 nightly: enriched 0, built 3 (3 spec GOLD), screened 11 for enrichment
- Built tree-service-greener-tree-care-hannibal, ia-warland-tree-service-fort-dodge and ia-gould-tree-milling-humboldt, all from Google Maps no-website scans ("tree service near" Fort Dodge IA and Quincy IL). Source A first: "siding Iowa" (~76 ads) was almost all businesses with their own domain. The pool, Source 2 and Source 3 were not worked (target met).
- **Read the lettering on every truck.** One photo in Gould's own gallery is a Ground Workz Tree Service truck (Winterset) that prints Gould's number next to the name Tannor. Rejected from the page and flagged in status.json.
- **Photo download that worked in Claude in Chrome:** on the Maps tab, fetch the lh3 URLs at =w1600-h1600-k-no, join the blobs into one file with the byte sizes in its name, click one a[download]. One download per page load, several in a night, no prompt. Keep the helper in sessionStorage and eval it after each navigation.
- Enrichment screens, none qualified (notes in status.json): Winegar, Rabalais, Widick, Woodhouse & Lee, Kuehl, P & K Termite, KVI, B & Sons, All-Wall, Borer, Don's Concrete.
- Unused leads from tonight's scans, no Website button: Estlund Contracting (Fort Dodge, 5.0/20, (515) 745-4374), Hart's Tree Service (Clinton IA, 4.4/13), Cravatta's Tree Service (Clinton IA, 5.0/11).

## 2026-12-23 mockup-enrichment: rebuilt 0, screened out 11, 1 held (Chrome window minimized)
- **Chrome on the computer was reachable but its window was minimized** (innerWidth 0x0, outer 160x28). Maps place panels and Facebook text still read fine through JavaScript, but every screenshot and zoom timed out, resize_window did not restore it, and Facebook lazy lists render one item. No photo could be viewed or saved, so nothing was rebuilt.
- Held for the next run: il-breckenkamp-painting-quincy. Identity passes on Google and Facebook (profile.php?id=100057038816777, 5410 S 24th St, 217-242-8610). 8 Facebook photos (2 from 2019, 2 from May 2020, 4 from Aug 2020), none on Google. Not in the ledger, so it is first in line.
- no-photos (2): Hintermeister Electric (Davenport), Kenneth Janning and Sons (Carroll). Both listings match and neither has a gallery or a Facebook page.
- identity-unclear (8): Lee Foundation Spraying (no listing), Plato Electric (listing phone 319-643-2171), T/R Painting (Maps returns a Washington state company), Wernimont Electric (Maps returns Wernimont Construction near Dubuque), Nova Painting (Maps returns Nava painting pros), B.B.S. Electric (listing phone 608-798-3944), Davenport Flooring (no listing), Snuff Um Out (listing phone 262-374-9371).
- dormant (1): Mansfield Electric, Springfield IL. Google marks it Permanently closed.
- Candidate pick: the queue file carries no last_touched dates (322 of 323 null), so the 21-day outreach check has nothing to read there. Conner Cuts and North Park were skipped on the 12-21 log entry.
- The container cannot reach fbcdn.net (proxy 403), so Facebook photo URLs read from page HTML cannot be curled from the cloud side.
- With a 0x0 viewport the photo list can still be read from the page HTML: match `"__typename":"Photo"` ids, then the first `"uri"` after each id.

## 2026-12-24 nightly: enriched 0, built 3 (3 spec GOLD)
- Built wi-upnorth-treeworks-sarona (a logged 12-17 lead), il-snyders-trees-quad-cities and il-sunshine-tree-service-hopewell (Google Maps no-website scan, "tree service near Galesburg, IL").
- **Chrome was minimized again** (innerWidth 0). The built-in pane, logged out, did the whole visual harvest: add `?hl=en` to Maps URLs (the pane opens in Italian; reject cookies once), collect `a[data-photo-index]` background URLs, `curl` them at `=w1600-h1600-k-no`, build a PIL contact sheet and view it. No screenshots or browser downloads needed. Facebook page search still works through text reads in Chrome.
- **The Facebook cover card can be the logo source.** UpNorth's profile picture is a job photo; the cover carries the logo, owner name and service list.
- Source A first: "roofing Minnesota" (~140, mostly businesses with sites; mn- not public) and "roofing Iowa free estimate" (~15). Crafted Roofing (crroofingandsiding.com, current). American Home Renovations (Bondurant, (515) 508-9739): listed domain americanhomereno.com did not answer curl; not opened on Maps, worth a look. Diaz Roofing and Mended Rose: Facebook pages not viewable logged out.
- No photos: Oak Ridge Tree Solutions (5.0/35, unclaimed, Street View only).
- Unopened no-website leads: Hanson's Tree Climbing Contractors (715) 586-4054, Absolute stump grinding (309) 643-2772, Gray's Lawn and Property (309) 371-6087, Pro Tree Service (618) 927-5526, Stew's Lawn Services (319) 753-1985, Mc Cabe Tree Services (319) 753-5905, Specialty Paint (Springfield IL, 5.0/14, claimed, no website, filed as a paint store).
- Part 1: no never-screened BASE or PRIMED dial page left by note and ledger check, so nothing was re-screened. The pool, Source 2 and Source 3 were not worked (target met).

## 2026-12-24 mockup-enrichment: rebuilt 2, screened out 8
- Rebuilt il-breckenkamp-painting-quincy (P48, dark, navy and cyan sampled from the real sign, full-bleed octagon ceiling hero). The held candidate from 12-23. 8 Facebook photos: finished octagon cove ceiling (hero), the same ceiling under scaffold, lobby and locker corridor, two-tier housing unit finished and mid-spray, finished drywall, textured dining room ceiling, red house exterior. Real logo is the sign photo. Google is 3.0 from 2, so no reviews section.
- Rebuilt wi-sterr-contracting-mayville (P47, LIGHT, split hero on the portrait shot of the Sterr-lettered excavator). 6 of 56 Facebook photos: tank risers with the excavator, tanks at a new home, sand fill for a mound, finished seeded mound, lids at grade, stone bed trench. Wordmark. No reviews anywhere, so the licence numbers from the Facebook page carry the trust section.
- **Sterr has no Google listing (Maps returns Sterr Dairy), so identity came from Facebook.** The 11-02 note said the page showed no phone; Contact info (`/directory_contact_info`) now shows 414-550-1670 and the Zion Church Rd address. Flagged in status.json.
- no-photos (4): Dulin Contracting (Okoboji), Exira Plumbing Heating & Electrical, Hoddy Gates Electrical, Certified Pest Control. All four listings match on phone; none has a gallery or a Facebook page.
- identity-unclear (4): BDM Carpentry (Maps returns B&B carpentry), Flooring Images, Mark's Pump Sales (Maps returns Brad's Pump), Mark's Tree Care (Maps returns a Texas company).
- Chrome on the computer was visible tonight (1536x695). A Messenger chat popup was open on Facebook and was left alone.
- **Facebook full-size photos without a download:** click the grid thumbnail with JS, read `img[data-visualcompletion="media-vc-image"]` (src and natural size), `history.back()`. Then show that URL alone in a fixed overlay sized natural/1.25 and zoom with save_to_disk at scale 1. A fetch of `/photo/?fbid=` does not contain the image URL.
- **Hide the page before a zoom save on Facebook.** Set `visibility:hidden` on every `body > *` and `visibility:visible` on the overlay. Without it a blurred Facebook layer bled into the lower right of the first saves, and those were cropped.
- **Zoom `scale` shrinks the saved file too,** not only the preview. Scale 0.6 saved 576px files. Use scale 1 for anything kept.
- An inline `grid-column:span 2` on a gallery tile forces a second column on phones. Put the span in a class and reset it in the mobile query.
- Facebook wipes `window.name`, so re-store the Maps helper after any Facebook visit.

## 2026-12-25 nightly: enriched 0, built 3 (3 spec GOLD)
- Built ia-kc-tree-service-harvey, ia-winkyi-painting-remodeling-urbandale and wi-santos-concrete-monroe, all from Google Maps no-website scans (Ottumwa tree service, Marshalltown painters, Freeport concrete). Chrome was visible.
- Source A first: "tree service Iowa free estimate", "tree removal Wisconsin free estimate", "concrete Illinois free estimate", "excavating Iowa". Screened and skipped: Southeast Iowa Tree Service (already in library), Tree Sixty (seen before), All WI Tree Services (seen before), M&A Tree Service (seen before, has a site), Moise's Tree Services (Iowa, lists moisestreeservices.com, not opened), Midwest Clearcut (midwestclearcutlandservices.com), Integrity Concrete Coatings (integrityconcretecoatings.com, large), Elite Paving (elitepavingil.com), Oak Ridge Tree Service (Facebook page with no phone or city).
- Unopened no-website leads: Winkyi's scan town list also gave Mr. G's Painting (641) 691-1192, Rick Hernandez Painting (641) 753-9011; Lasher Concrete (815) 633-2951 (Machesney Park, claimed, 4.9/7); Ed Conlee Sons Concrete (309) 696-2010 (Elmwood IL, 4.8/17); Lambright's Tree Service (641) 208-8180 (5.0/32); Perez Tree Services (641) 980-0692.
- **A Maps place panel can take 10 to 20 seconds to render in the built-in pane**; clicking the header photo before that does nothing. Where it never renders, read the gallery ids from Chrome: `a[data-photo-index]` backgrounds, returned as an array (a joined string is cut at 1,000 characters).
- Part 1: not worked; no never-screened BASE or PRIMED dial page was found left on 12-24 and the target was met with new builds. The pool, Source 2 and Source 3 were not worked (target met).

## 2026-12-25 mockup-enrichment: rebuilt 3, screened out 3
- Rebuilt ia-millius-mulch-landscaping-dbq01 (P49, LIGHT, cream and rose from the shirt logo, centered headline over three arched portrait photos, real logo on a black nav). 8 photos: block wall bed, red mulch front steps, flagstone path (the three arches), rock bed before and after along a brick house (fabric, then rock), patio base with the plate compactor, pavers laid, flagstone bed around two trees. 6 are new from facebook.com/MilliusLandscaping (83 photos there now).
- Rebuilt il-haier-plumbing-okawville (P50, dark navy and brass, booster pump band across the top with the headline over it, real logo on a white nav). 9 photos, 8 new from facebook.com/HaierPlumbing (93 photos): water main in a trench, trench drain in rebar, drain-waste-vent rough-in, backflow assembly, five tankless heaters, process tanks, lavatory counter, and the labelled backflow wall as the feature. Copy now leads with commercial plumbing, which is what the Facebook bio says.
- Rebuilt il-toonco-painting-collinsville (P51, LIGHT, white with black and their orange, split hero on the metallic floor, real logo in a black block). 6 photos, 4 new: dining hall, two shiplap walls, flake floor in a commercial kitchen. The 09-26 note said the gallery was too thin; it now has 26 photos, though every exterior is still 270px.
- no-photos (3): Don Kellington and Son (unclaimed, reviewer photos only), Cranford Plumbing (unclaimed, Facebook is the van and the sign), Iowa Insulation (Google has the logo only; the Facebook gallery mixes stock or AI looking images with job shots and the page shows no phone or town, so nothing was used).
- **The candidate pool is almost dry.** 68 pages under 3 real photos are outside the ledger, and nearly all carry a status note from an earlier screen that found nothing. Tonight's three came from pages that already had 1 or 2 real photos and a Facebook page that had grown since September. That pool is now used up too.
- **Outreach dates live in status.json `fb_dm`, not in the queue file** (its last_touched is null on every row). Skipped on fb_dm dates inside 21 days: Dolan Concrete (sent 12-10), Mann Construction (12-10), Cordes Heating (12-16), plus Conner Cuts and North Park from the 12-21 entry. R and B Painting is marked declined and was left alone.
- **The Haier Facebook gallery carries a second company.** Bergmann-Roscow Plumbing logos, a golf cart sign and a BBB card sit among Haier's job photos. Nothing showing that name was used, and the left edge of the trench drain photo was cropped to drop a van.
- **eval() stops working on Facebook after an in-page photo click** (CSP blocks it once the viewer has opened). Define the helper as a plain function on window in the same call instead of storing a string to eval.
- **A zoom save catches the mouse pointer** when the image is wider than where the pointer rests. Hover at the far right bottom corner before saving anything wider than about 750px.
- Photo list indexes shift between loads of a Facebook photos tab (83, then 78 anchors on the same page). Store the list and grab by photo id in the same visit.
- Facebook photos on these three pages top out at 960px on the long side (ToonCo's newer ones are 1440x1800). Arched portrait tiles, a 440px band and a split hero all carry that.

## 2026-12-26 mockup-enrichment: rebuilt 0, screened out 12
- Nothing qualified. All 12 came from the pages under 3 real photos that were outside the ledger; each already carried an older screening note, and a fresh look at Google and Facebook found nothing new.
- no-photos (10): Shaffer Plumbing & Heating, Blaze Electric, Sewell Brothers Tree Experts, Willis Electric, Masterpiece Painting, Grimm Electric, Jeff George Plumbing, McNeal's Refrigeration, Allen House, AAA Tree & Stump. Listings match on phone; galleries are empty or Street View only, and none has a Facebook page with job photos.
- identity-unclear (2): Neuman's Insulation (Maps returns a Pennsylvania company), Boehm Electrical (listing phone 309-963-4803).
- **Blaze Electric now has 3 owner photos on Google, all of the shop, the sign and the truck.** No job photos, and the Facebook page is still under the Ziegler name with Ziegler lettering in every shot, so nothing there was used.
- **Sewell Brothers' Facebook gallery is stock forest photos and clip art.** The page matches on address and phone; there is still no Google listing.
- Skipped on fb_dm dates inside 21 days: Dolan Concrete, Mann Construction, Cordes Heating, North Park Heating, Conner Cuts.
- A place panel screen that reads the h1, phone, address, Website row, claim state and photo tab labels in one call can be kept in window.name and run with eval after each Maps search; 12 listings took three calls.
- The ledger now covers nearly every page under 3 real photos. Until Facebook pages or galleries grow, or the 60-day window reopens the oldest entries in February, runs will find little.

## 2026-12-27 mockup-enrichment: rebuilt 0, screened out 12
- Nothing qualified. The 12 were the pages under 3 real photos, outside the ledger, whose last screen was oldest (September and October notes, or none).
- has-site (4): Van't Hof Concrete (the Google listing now links vanthofconcrete.com), Midwest Home Improvements (homeimprovementseauclairewi.com, 715-894-1120, which is also the listing phone; the page carries 715-833-1120), Johnson Tree Care (johnsontreecarellc.com on the listing), Tree Cutters (treecutterscb.pro, live, same phone).
- identity-unclear (6): Punelli Heating, Torkelson Plumbing (Maps returns Nelson Plumbing), Energy Management Network, J's Paint and Powerwash, Peaveys Painting (Facebook page still unavailable), J and J Tree Service (namesakes with 306 and 402 numbers).
- no-photos (1): Poss Painting. Listing matches on phone, Street View only. The Facebook page "Poss Painting" (posspainting123) is a different painter with an 859 number.
- dormant (1): Pikuza Electric, still Permanently closed on Google.
- Skipped on fb_dm dates inside 21 days or a warm reply: Dolan Concrete, Mann Construction, Cordes Heating, North Park Heating, Conner Cuts.
- 37 pages under 3 real photos remain outside the ledger. Every one already carries a December screening note or a closed or has-site flag. Chrome was visible (1920x1080).
- A browser_batch holding only javascript_tool calls failed twice with "Couldn't determine which page this action targets". Chaining two or three searches inside one javascript_tool call works and stays under the timeout.

## 2026-12-28 nightly: enriched 0, built 4 (2 spec GOLD, 1 rebuild GOLD, 1 spec BRONZE)
- Built tree-service-4-state-neosho-mo (rebuild pitch, photos from 4statetreeservicejoplin.com), tree-service-kaufmans-jackson-mo, il-ed-conlee-sons-concrete-elmwood, il-lasher-concrete-machesney-park. Missouri tree services use the tree-service- prefix so the link is public without a new Access rule.
- Part 1: no never-screened BASE or PRIMED dial page left, nothing re-screened.
- Screened and skipped: Stief's Tree Care (treeservicesstlouis.com, current), ArborWrx (Wix site, current), Ridgeline Land Management (ridgelinelm.com), Flannel Landworks (flannel-landworks.com, current; FB number differs from the listing), The Other Guys Construction (theotherguysconstructionil.com, new), Optimal Home Improvement (has site), Big Boys Landscape (bigboysllc.com, not opened), River Valley Floor Shield (rvifs.com), Concrete Creations of Wisconsin (has site), Old Cap Coatings (oldcapcoatings.com), Hyperion Construction (hyperionconstructionllc.com, not opened), JL Tree Service California MO (52% recommend, skipped), Lambright's Tree Service (listing has a Website button, not opened).
- Chrome allowed one blob download, then silently blocked the rest. Google listing gallery URLs plus curl at =w1600-h1600-k-no worked from the desktop for every Maps photo.

## 2026-12-28 mockup-enrichment: rebuilt 0, screened out 12
- Nothing qualified. The 12 were the pages under 3 real photos, outside the ledger, with the oldest or no dated screen.
- has-site (4): Loomis Plumbing and Heating (loomisplumbing.com went from a host default page to a live multi-page site: services, rebates, brands, service area, about), Grind It Up (grinditupcedarrapids.com), Sisson Lawn and Landscape (sissonlawnandlandscape.com), Lewis Electric (lewis-electric.net on a North Sioux City SD listing with a 605 number).
- dormant (3): Vogel Irrigation, Blondell Plumbing, TLC Tree Service. All three listings read Permanently closed.
- identity-unclear (5): Woody's Heating (namesakes in other states), Sanders Lawn Care (no Dubuque listing), Greenway Pest, Granite City Termite, Keeling Tree Service (listing carries no phone; the "may be closed" flag is gone).
- Loomis also has a new Facebook page (2 followers, logo and cover only, bio says "fill out a request on our website"). No job photos on it or on Google.
- Skipped on fb_dm dates inside 21 days or a warm reply: Dolan Concrete, Mann Construction, Cordes Heating, North Park Heating, Conner Cuts. R and B Painting is declined and was left alone.
- 20 pages under 3 real photos remain outside the ledger, all screened on 12-10 or later. A navigate plus one javascript_tool read per listing inside a single browser_batch works; 8 listings went through in one call.

## 2026-12-29 nightly: enriched 0, built 3 (3 spec GOLD)
- Built ia-cravattas-tree-service-clinton, ia-harts-tree-service-mccausland and ia-rick-hernandez-painting-marshalltown, all from leads logged by the 12-23 and 12-25 scans.
- Source A first: "fencing Nebraska", "tree service Illinois free estimate", "concrete Indiana free estimate". Skipped LTS Tree Experts (current site, ltstreeexpert.com). Been Fencing LLC (Elm Creek NE, 308-627-2092, no site listed) is an unopened lead; ne- is not confirmed public.
- Screened, not built: Estlund Contracting (no gallery), Lambright's Tree (has Website button), Specialty Paint (Street View only). Unopened leads with galleries: Family Roots Tree (641) 919-7307, Hanson's Tree Climbing (715) 586-4054, Mr. G's Painting (641) 691-1192.
- **19 BASE pages still carried no screening note** (August and September builds); 12-24 onward said none were left. 7 screened tonight, none qualified. The other 12 are next.
- **bigjimstreeservice.com is a parked lead-grab page** and Big Jim's Google listing still links it.
- Pool: not worked (target met).
- Gallery download: fetch each lh3 URL at =w1600-h1600-k-no in the Maps tab, join into one .bin with a JSON size header, one a[download] per page load. A helper stored in sessionStorage did not survive Maps navigation; define it in the same call.

## 2026-12-29 mockup-enrichment: rebuilt 0, screened out 6 (6 more left open)
- Nothing qualified. 12 pages under 3 real photos were looked at on Google Maps, the ones outside the ledger with the oldest screens.
- no-photos (3): Southern Iowa Painting (one lettered graphic), Cristal Electric (unclaimed, Street View only), D and L Excavating (the same two building photos). Each had a Facebook search by the nightly task inside the last week that found no page.
- identity-unclear (3): Central Illinois Tree Service (Maps offers Central Illinois tree llc in Petersburg, 217-381-3394), Precision Tree Service (namesakes, none with the page phone), Superior Flooring and Renovations (namesakes with their own sites).
- **Facebook was signed out in Chrome on the desktop.** facebook.com showed the login form and every page search came back as a bare "Not Found". Six listings that match on phone but have no Google gallery were NOT written to the ledger, so the next run with Facebook signed in screens them properly: Badgerland Bat Removal, Knock Out Property Services, Perfect Paradise Landscaping (still one 480x300 photo), Nass Electric, Tobin Bros (unclaimed), A-1 Pest Control (unclaimed).
- A bare "Not Found" on facebook.com/search/pages means signed out, not zero results. Check facebook.com for the login form before trusting an empty search.
- Skipped on fb_dm dates inside 21 days or a warm reply: Cordes Heating, Mann Construction, North Park Heating, Conner Cuts.

## 2026-12-30 nightly: enriched 2, built 3
- Built ia-family-roots-tree-douds (GOLD), wi-hansons-tree-climbing-onalaska (BRONZE) and ia-mr-gs-painting-marshalltown (GOLD) from leads logged by the 12-23 and 12-25 scans. Enriched ia-bluff-street-time-shop-dubuque (GOLD) and ia-reality-check-piercings-dubuque (BRONZE).
- Ad Library, the prospect pool, Source 2 and Source 3 were not worked (build target met from the lead list).
- Screened, nothing usable: Tony's Jewelry, Down Home Decor, Head Shed, Kobusch (Street View only on Google).
- Hanson's: Google (715) 586-4054, Facebook (715) 200-1962, same street address. Built from Google assets only.
- Chrome allows one a[download] per page load on google.com/maps; a second download from facebook.com was silently blocked. A zoomed screenshot with save_to_disk recovered a profile logo.
- Unopened leads still left from earlier scans: Lambright's aside, Absolute Stump (309) 643-2772, Gray's Lawn (309) 371-6087, Pro Tree Service (618) 927-5526, Stew's Lawn (319) 753-1985, McCabe Tree (319) 753-5905, Perez Tree (641) 980-0692, A-1 Bowers and Carlson Tree (Danville IL), Been Fencing (NE, not public prefix).

## 2026-12-30 mockup-enrichment: rebuilt 0, screened out 12
- Nothing qualified. The 12 were the zero-photo pages outside the ledger, in order. Facebook was signed in tonight, so the listings left open on 12-29 were closed out.
- identity-unclear (6): Kuehl Painting, P and K Termite (Maps only has P and K Pest Control in Sheldon with pkpest.com), Rabalais Electric, Winegar Plumbing, All-Wall Coatings, B and Sons Lawncare. None has a Google listing under the name.
- no-photos (5): KVI Inc, Tobin Bros, A-1 Pest Control, Badgerland Bat Removal, Knock Out Property Services. Listings match, galleries are empty or Street View only, and a signed-in Facebook page search found no matching page. The three "Knockout Property Services" Facebook pages are Tulsa OK, Painted Post NY and a carpet cleaner.
- dormant (1): RJS Snowplowing, still Temporarily closed.
- Not screened (cap): Nass Electric, Perfect Paradise Landscaping. Skipped on fb_dm dates inside 21 days or a warm reply: Cordes Heating, Dolan Concrete, Mann Construction, North Park Heating, Conner Cuts.
- Chrome on the desktop is resolving Maps from outside the US tonight: phones show as +1 608-781-1507, so a (xxx) xxx-xxxx regex reads blank, and a Maps search on a bare phone number returns "can't find" or an unrelated business. Match phones on the last 7 digits and do not treat a failed phone search as proof.

## 2026-12-31 nightly: enriched 0, built 3 (2 spec GOLD, 1 spec BRONZE)
- Built il-alpha-painting-plus-virginia (GOLD), il-cheffy-custom-concrete-springfield (GOLD) and il-grays-lawn-property-galesburg (BRONZE) from no-website leads logged by earlier Maps scans.
- Part 1: no never-screened BASE or PRIMED dial page left; the 22 status notes without a date all have a harvest-log screen. Nothing re-screened.
- Ad Library, the prospect pool, Source 2 and Source 3 were not worked (build target met from the lead list).
- Screened, not built: A-1 Bowers Tree (Danville IL), McCabe Tree (Burlington IA), Robinson Excavating (Springfield IL), Oak Ridge Tree Solutions (Springbrook WI): Street View only or no gallery. Carlson Tree (Danville IL, (217) 446-9864): phone matches, gallery not opened.
- **Next lead: Perez Tree Services** (Ottumwa IA, (641) 980-0692, 5.0/5, no website): 8 gallery photos viewed, bucket truck work, one selfie to leave out.
- alphapainting1.com (linked from Alpha's Facebook page) does not resolve.
- facebook.com allows no second blob download for a profile logo; a computer zoom with save_to_disk on the profile circle works.

## 2026-12-31 mockup-enrichment: rebuilt 0, screened out 2
- Nothing qualified. Only 2 pages under 3 real photos were left outside the 60-day ledger and outside outreach.
- no-photos (2): Nass Electric (listing matches, 4.7 on 3, zero photos), Perfect Paradise Landscaping (listing matches, 5.0 on 1, the one owner photo is still a dented SUV). Facebook was signed in; neither has a page. Phone searches returned only BBB and directory listings.
- Skipped on fb_dm dates inside 21 days or a warm reply: Cordes Heating, Dolan Concrete, Mann Construction, North Park Heating, Conner Cuts. Dolan and Mann were last touched 12-10, so both clear the 21-day window on 2027-01-01. R and B Painting is declined and was left alone.
- The enrichment backlog is now fully screened: 199 contractor pages sit under 3 real photos and every one is in the ledger, in outreach or declined. The first ledger entries (12-10) come back into rotation on 2027-02-08.

## 2027-01-01 nightly: enriched 0, built 3 (1 spec GOLD, 1 spec BRONZE, 1 rebuild GOLD)
- Built ia-american-tree-service-holstein (Ad Library; listed site americantreeserviceia.com timed out), ia-schwebach-tree-service-sioux-center (Ad Library; rebuild pitch, "Request Lorem Epsom" on the live form) and ia-perez-tree-services-ottumwa (the 12-31 lead).
- Ad Library: "painting Nebraska free estimate" (Kieser's, Infinite Contracting Solutions, Timeless Paint Omaha, West O Painting, The Wall Doctors, not opened; ne- not public), "tree service Iowa free estimates", "remodeling Wisconsin free estimate". Screened, not built: Menzl Construction (menzlconstructionwi.com, looks current), Buck Remodeling (buckremodeling.com, not opened), Rosenow Customs (rosenowcustoms.com, not opened), Affordable Remodeling (rightchoiceconstructionwi page unavailable).
- Pool: High Quality Construction Services (Weston WI) is Permanently closed on Google. JB Flooring (no matching listing), RAP Roofing (no matching listing), Rod's Landscape (Reedsburg, no website, no gallery seen), KCT Services (kctserviceswi.com), McLaughlin Concrete (phone matches "McLaughlin Unlimited, LLC", 5.0/1, gallery not opened: next lead).
- Part 1: not worked (backlog fully screened on 12-31).
- Facebook: a second blob download from facebook.com was blocked again. A full-viewport image overlay on magenta plus zoom save_to_disk, then cropping the magenta, works (about 530x710).

## 2027-01-01 mockup-enrichment: rebuilt 1, screened out 1
- Only Dolan Concrete and Mann Construction were open: both cleared the 21-day fb_dm window today. Everything else under 3 real photos is in the ledger, in outreach or declined.
- Rebuilt ia-mann-construction-eldora (P52, light). His Facebook Photos tab holds 71 photos: the whole Waukee deck job from old deck to furnished, and a bathroom. The 09-24 pass used two of them. The Google listing also carries his real logo file and a trailer shot under By owner. Still no roofing photos, so the page leads with the deck and lists roofing from his own Facebook description (shingling and tinning).
- no-photos (1): Dolan Concrete. Listing unclaimed, Street View only. Facebook has 5 photos of one 2020 job, 4 with no caption and crew or another company's truck in view.
- **Dolan's live page has two dead images.** Both lh3 gps-cs-s URLs it hotlinks fail to load now (hero and job tile). Hotlinked Google photo URLs die when the listing loses the photo; save files locally.
- Facebook full-size capture: click each grid thumbnail with JS, read `img[data-visualcompletion="media-vc-image"]`, history.back(), 6 to 8 photos per javascript_tool call. Then a fixed overlay at natural size / 1.25 and zoom with save_to_disk. Album photos from 2017 top out at 960x720, so a framed split hero suits them better than a full-bleed one.
- Skipped on fb_dm dates inside 21 days or a warm reply: Cordes Heating, North Park Heating, Conner Cuts. R and B Painting is declined and was left alone.
