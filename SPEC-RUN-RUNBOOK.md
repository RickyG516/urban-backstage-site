# Spec Mockup Run: Hand-Built Runbook

FILING DESTINATION: Urban-Niche-Co / DELIVERY & OPS / SOPs
SOURCE: CLAUDE OUTPUT - Ricky Garner

Written 2026-12-10 after a hand-built run (Jesse Markus, RCI Roofing, James Concrete, Damir's Handyman,
Brown's Complete Construction). This is the bar. Every build in a run follows it, one prospect at a time,
start to finish, pushed before the next one starts.

**The one rule: the owner opens the link and wants it.** Zero mockups beats one bad one. If a prospect
does not have enough real material to make a page that good, skip it and find another.

Reference builds to open and match for quality before the first build of a run:
`demo/ia-james-concrete-waverly/`, `demo/ia-damirs-handyman-waterloo/`,
`demo/ia-browns-complete-construction-davenport/`, `demo/ia-rci-roofing-services-cedar-rapids/`,
`demo/ia-jesse-markus-construction-dubuque/`.

---

## 0. Setup (once per run)

1. Clone: `git clone --depth 1 https://github.com/UrbanNicheCo/urban-backstage-site` (push through `origin`,
   never a token in the URL). NEVER add `.nojekyll`.
2. Read `MOCKUP-BASELINE.md` top to bottom, then this file.
3. Load the `spec-mockup-engine` skill for the style packs, layouts, palettes and the baseline gate.
4. Tools: Claude in Chrome for Google Maps (load tools in one ToolSearch call), the device bridge for
   `C:\Users\Ricky\Downloads` (photo hand-off), HubSpot MCP, WebSearch. A local Chrome at
   `/usr/bin/google-chrome` plus Playwright renders screenshots for the visual check.
5. Create a task list: one item per build, plus "Check the work".

## 1. Territory: each run owns its cities

Runs go in parallel. Stay inside your assigned cities so two runs never chase the same shop.

| Run | Cities (Iowa unless noted) |
|---|---|
| A (chat session, started 02:45) | Dubuque, Waterloo, Cedar Falls, Waverly, Independence, Manchester, Dyersville, Maquoketa, Clinton, DeWitt |
| B (scheduled 04:00) | Cedar Rapids, Marion, Hiawatha, Iowa City, Coralville, North Liberty, Mount Vernon, Vinton, Anamosa, Tipton |
| C (scheduled 06:00) | Davenport, Bettendorf, Eldridge, Le Claire, Muscatine, Burlington, Mount Pleasant, Fort Madison, Washington, Wapello |

If your cities run dry, take the next ring out (Decorah, Oelwein, Marshalltown, Grinnell, Ottumwa,
Fairfield, Keokuk, Galena IL, Platteville WI) and say so in the run log.

Trade order: high ticket first (roofing, remodeling, general contractor, concrete/masonry, siding,
basement waterproofing, decks), then HVAC, plumbing, electrical, then landscaping, painting, tree service,
flooring, gutters, insulation, fencing, handyman.

## 2. Source and screen (about 10 minutes per pick)

**Find:** Google Maps in Chrome, search `<trade> <city> IA`. Read the result list text. Candidates are rows
with **no "Website" button**, rating 4.3+ and 10+ reviews (8+ if the photos are strong).

**Screen. A candidate must pass all of these. Fail one, move on:**

1. **No website, proven.** "Add website" on the listing is NOT proof. Three of five picks on 2026-12-10
   had a live site anyway. Do all three:
   - WebSearch the business name plus phone number. Any live company domain = out.
   - Look at the owner photos for a URL on signs, trucks, yard signs, cards (Shultz Roofing had
     shultz-roofing.com on his yard sign). Load any URL you find. Live = out.
   - Check the listing's About and "From the owner" posts for a domain.
   - A dead domain or a Facebook-only presence still counts as no website. Note it.
2. **No demo yet, and nobody else is on it.** Other runs push all night, so first refresh the library:
   `git fetch --depth=50 origin main && git checkout -B main origin/main`. Then grep `demo/status.json`,
   `demo/index.html` and `sales-ops/mockup-reveal/queue/latest.json` for the 10 phone digits, and for the
   business name with punctuation and suffixes stripped (LLC, Inc, Co, Services, Construction), since the
   Google name can differ from ours ("Brown's LLC" is our "Brown's Complete Construction"). **A demo
   already exists = skip.** Then search HubSpot COMPANY and CONTACT by name and phone digits:
   - Company description contains `SPEC MOCKUP IN PROGRESS`, or a contact has `mockup_url` = another run
     has it. Skip.
   - Already in the CRM with no demo and no mockup_url = **build it** (Ricky, 2026-12-10). Use the
     existing records, never create duplicates. Owner names and notes already there are good material.
3. **Identity gate.** Name, city and phone agree across the listing and anything else you find. Google
   fuzzy-matches hard; check you are on the right pin.
4. **Enough real material:** at least 4 usable owner photos of real jobs, and reviews with real specifics.

**Claim it immediately** once it passes. New to the CRM: create the HubSpot COMPANY now (name, phone,
street, city, state as a 2-letter code, zip, `trade_type`, `lifecyclestage=lead`, description starting
`SPEC MOCKUP IN PROGRESS <date> run <A|B|C>.`). Already in the CRM: add that same line to the **top** of
the existing company description and keep every word that was there. That line is the claim other runs
search for.

## 3. Collect

**Reviews:** open the Reviews tab, scroll the panel to load all, click every "More"
(`button.w8nwRe`), read them all. Note the owner's first name, specific jobs, towns, numbers (years,
days, dollar amounts), and any 1 to 3 star review. A bad review goes in the HubSpot description and the
status note as a caution, never on the page.

**Photos:**
1. Overview tab, open "Photos", pick the **"By owner"** filter. Reviewer photos sit in "All" and can be
   complaint photos (Brown's: a 1 star review's crack photos were in the gallery).
2. Scroll the photo panel and collect each `a[data-photo-index]` background URL from `lh3.googleusercontent.com`,
   strip the `=w...` suffix.
3. Render a numbered grid overlay in the Maps tab (fixed div, `background:url(<u>=w500-h400) center/contain`)
   and screenshot it. **Look at every photo.** Reject: other companies' names, trucks or signs, people's faces
   up close, stock shots, logos that are not this business, clip art, blurry or dark shots, non-job content.
4. Download the keepers from the Maps tab: `fetch(u+'=w1800')` for the hero and `=w1100` for the rest,
   then a blob link `download='ubs-<short>-<name>.jpg'`. They land in `C:\Users\Ricky\Downloads`.
5. Stage them with `device_stage_files`. If a file is refused as "hardlinked", wait about 20 seconds and
   stage it again. It clears.
6. Make a contact sheet with PIL and **look at it** before cropping.
7. Crop and compress with PIL into `demo/<slug>/img/`: hero about 1600px wide at q74 to q80, others
   800 to 840px at q76, progressive. Total under about 1.2 MB. Name files by what they show.
8. Real logo: use it only if the business actually has one (sign, card, truck). Crop it clean. Otherwise
   a text wordmark in the page's display font. Never invent a logo graphic.

## 4. Build the page (hand-written HTML, one file)

- Folder: `demo/ia-<business-slug>-<city>/` (state prefix `ia-`, `il-` or `wi-` only, those are the
  prefixes the public bypass covers).
- First two lines: `<!-- style-pack: PXX | layout: L-X | trade: <trade> | accent: #xxxxxx -->` and a
  second comment with scheme, brand colors source, wordmark/logo, photo count, `hand-built <date>`.
- Head: `<meta name="unc-added" content="<date>">`, `robots noindex, nofollow, noarchive`, a title with
  business, services and city, a meta description with the real rating and phone.
- **Style pack:** follow the engine's assignment and collision rules. No repeat of a pack used by the
  same trade in the last 10, the same city, or anywhere in this run. Record the pack in the comment.
- **Palette from the business** where it has colors (logo, sign, truck). Otherwise the trade table.
  Never `#e36b1e`. Vary the scheme across the run (LIGHT, SLATE, DARK); do not stack dark heroes.
- **Hero:** use `<section class="hero">`, never `<header class="hero">`. The best real photo, framed to
  show the work. The headline must be specific to this business: their name, their town, their numbers,
  or a real line from a review or their sign. Test: drop in another contractor's name. If it still works,
  rewrite it. Banned: "Built on", "Built right", "Proudly serving".
- **Sections (per the pack's layout):** sticky nav with anchors to every section; services written from
  what the reviews and photos actually show; one **trade feature** that is an inline, animated SVG or
  HTML piece drawn for this business (punch list, drainage cross-section, slab plan, roof layers, etc.),
  with `prefers-reduced-motion` and a visible resting state; gallery with every photo used once only;
  reviews; service area with 6 real nearby towns; FAQ with 5 or 6 questions answered from their real
  info; contact with a big tel link and a form (name, phone, service select, message).
- **Reviews:** paraphrase, never invent. At most one short direct quote (under 15 words). Add a fine-print
  line saying they are paraphrased from public Google reviews, with the rating, count and month. No
  reviewer names on the page.
- **Required furniture** (copy from a reference build): `tel:` links in nav, hero and contact (3+),
  sticky mobile call bar under 768px, Kobe chat widget with a trade greeting, the `.spec-flag`
  "Speculative preview build" tag, scroll reveal with a 2.5s fallback, `@media print` block, footer line
  "Photos from the business's public Google listing."
- **Copy voice:** plain, direct, how a tradesman talks. No em dashes, no hyphens as punctuation, no
  "synergy, leverage, utilize, innovative solutions, touch base, circle back". Every claim traceable to the
  listing, the photos, the reviews or a sign.
- Do NOT run `tools/rest_state_fix.py` for these pages (they use inline SVG). If anything else changes
  files you did not touch, revert them before committing.

## 5. Check before registering

1. `bash gate.sh <slug>` must print nothing and exit 0.
2. Render with Playwright and `/usr/bin/google-chrome` at 1366x768 and 390x844, full page, and **look**
   at both. Check: no horizontal overflow on mobile (`scrollWidth == innerWidth`), hero copy readable,
   sticky bar and chat button not covering the form, every image loaded, nothing orphaned or cramped.
   Fix and re-render until it is right.
3. Self-grade cold: would Ricky send this as is? Would the owner recognize his own work? Fix anything
   that reads generic.

## 6. HubSpot

1. Update the claimed company's description: replace the `SPEC MOCKUP IN PROGRESS` line with the final
   note (owner name if found, rating and count, no-website evidence, any bad review as a caution, mockup
   URL, "No outreach sent."). On an existing company, keep everything that was already written below it.
2. Contact: search CONTACT by phone digits and name first. Found: use it, and associate it to the company
   if it is not already. None found: create one (`firstname` = owner
   first name or `Owner`, `lastname` = business name, phone, company, city, state, `trade_type`,
   `lifecyclestage=lead`, `lead_source=Other`) **associated to the company**.
3. Set `mockup_url` and `mockup_built_date` on the contact.
4. `trade_type` must be an exact option: Roofer, HVAC, Plumber, Electrician, Landscaper, General Contractor,
   Painter, Remodeler, Concrete, Masonry, Insulation, Flooring, Pest Control, Pressure Washing,
   Tree Service, Other.

## 7. Register, commit, push (one push per mockup)

Write a spec JSON (fields documented at the top of `tools/register_mockup.py`; the status `note` should
match the detail of the reference builds' notes in `demo/status.json`), then:

```
git fetch --depth=50 origin main
git checkout -B main origin/main          # your page folder is untracked and survives
python3 tools/register_mockup.py spec.json
bash gate.sh <slug> && python3 tools/enrich_audit.py
git add demo/<slug> demo/index.html demo/status.json sales-ops/mockup-reveal/queue/latest.json
git -c user.name="Urban Niche Co Automation" -c user.email="ricky@urbannicheco.com" \
    commit -m "spec-mockup <date>: <Business> (<trade>, <City>), hand-built from N real listing photos"
git -c push.negotiate=true push origin main
```

`enrich_audit.py` exits 1 on a known old problem (the Stu's Home Improvement Outlet row). That one is
fine. Any other problem it names is yours: fix it before pushing.

**Push rejected** because another run pushed first:
```
git reset --mixed HEAD~1
git checkout -- demo/index.html demo/status.json sales-ops/mockup-reveal/queue/latest.json
```
then repeat the block above from `git fetch`. Never force push.

After the push: wait about 60 seconds, load `https://urbanbackstage.com/demo/<slug>/` in Chrome and
confirm the page and every image load. Close the tab.

## 8. Run log and stopping

- After every build, give a one-line status to Ricky with `SendUserMessage` (business, city, link).
- After the last build, append a dated section to `harvest-log.md` (built list, skipped list with the
  reason for each, lessons) and push it with the same fetch/reset loop.
- Delete nothing from Downloads (files there can't be deleted from the bridge). List the `ubs-*` files in
  the final message so Ricky can clear them.
- Close every Chrome tab you opened.
- Stop at the run's target count, or when sourcing keeps failing the screen. If the usage limit hits,
  the work already pushed is safe; the next run picks up from the library state.
- Never send outreach. Never message a prospect. Ricky holds all outreach.
