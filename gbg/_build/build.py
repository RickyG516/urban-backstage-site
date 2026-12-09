#!/usr/bin/env python3
"""
GBG Dubuque site generator.

  python build.py            -> STAGING build (noindex, canonicals on urbanbackstage.com/gbg)
  python build.py --prod     -> PRODUCTION build (indexable, canonicals on https://gbgdubuque.com)

Run from anywhere; writes into the parent (gbg/) folder. This folder starts with an
underscore so GitHub Pages/Jekyll does not publish it.
"""
import os, sys, json, random, datetime, html

PROD = '--prod' in sys.argv
BASE = 'https://gbgdubuque.com' if PROD else 'https://urbanbackstage.com/gbg'
OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
TODAY = datetime.date.today().isoformat()

PHONE_DISPLAY = '(563) 500-2494'
PHONE_TEL = '+15635002494'
EMAIL = 'info@gbgdubuque.com'
GEO = (42.5006, -90.6646)
# Real profile URLs only. Leave empty until the profile exists; links and schema sameAs appear automatically.
# e.g. 'Facebook': 'https://www.facebook.com/<page>', 'Instagram': 'https://www.instagram.com/<handle>/',
#      'Google Business Profile': 'https://g.page/<id>', 'Nextdoor': '...', 'YouTube': '...'
SOCIAL = {'Facebook': 'https://www.facebook.com/gbgdubuque', 'Instagram': 'https://www.instagram.com/gbgdubuque/'}
RADIUS_M = 48280  # 30 miles

def esc(s): return html.escape(s, quote=True)

# --------------------------------------------------------------------------
# Content
# --------------------------------------------------------------------------
TOWNS = {
    'Iowa': ['Dubuque', 'Asbury', 'Peosta', 'Epworth', 'Farley', 'Key West', 'Sherrill', 'Holy Cross', 'Dyersville', 'Cascade', 'Bellevue'],
    'Illinois': ['East Dubuque', 'Galena', 'Hanover', 'Elizabeth', 'Scales Mound', 'Stockton'],
    'Wisconsin': ['Hazel Green', 'Cuba City', 'Dickeyville', 'Potosi', 'Platteville'],
}
STATE_ABBR = {'Iowa': 'IA', 'Illinois': 'IL', 'Wisconsin': 'WI'}

SERVICES = [
  dict(slug='permanent-lights', name='Permanent Lights', short='Custom-fit architectural lighting that traces your roofline. Installed once, on every night of the year.',
       inhouse=True, art='lights',
       title='Permanent Lighting Installation in Dubuque, IA | GBG Dubuque',
       desc='Permanent roofline lighting in Dubuque, Iowa and the tri-state area. Custom-fit, phone-controlled, any color for any holiday. Get a private estimate.',
       h1a='Permanent lights,', h1b='designed around your home.',
       lead='A clean, custom-fit line of light along your eaves and gables. Warm white for everyday elegance, then any color or pattern for every holiday, controlled from your phone. No ladders, no tangled strands, nothing to take down in January. Installed on homes in Dubuque and within about 30 miles.',
       bullets=['Custom-fit to your home’s exact roofline','Blends into the trim during the day','Change colors, patterns and speed from your phone','One install replaces every seasonal light job'],
       steps=[('Consult','We walk your property and talk through the look you want.'),('Design','We map your roofline and plan the layout.'),('Install','Clean, careful installation and a walkthrough of your controls.')],
       faqs=[('Do permanent lights have to come down each season?','No. Permanent lights are installed once along your roofline and stay up all year. They are designed to blend into the trim during the day.'),
             ('Can I change the colors and patterns?','Yes. Colors, patterns and schedules are controlled from your phone, so you can switch from warm white to holiday colors in seconds. Try the light studio on this page to preview the idea.'),
             ('Are permanent lights worth it in an Iowa winter?','Permanent lighting is built to stay up through the season, and Dubuque’s long, dark winters are when a well-lit home stands out most. We will walk through durability and what to expect during your estimate.'),
             ('Do you install permanent lights outside Dubuque?','Yes. We serve Dubuque and communities within roughly 30 miles, including parts of Iowa, Illinois and Wisconsin. See our service areas page.')],
       kw='permanent lights Dubuque, permanent holiday lighting Dubuque Iowa, permanent roofline lighting, trimlight alternative Dubuque'),
  dict(slug='driveway-sealing', name='Driveway Sealing', short='Cleaned, repaired and sealed to a deep, even finish that protects your driveway and frames your home.',
       inhouse=True, art='seal',
       title='Driveway Sealing in Dubuque, IA | GBG Dubuque',
       desc='Professional driveway sealing in Dubuque, Iowa and the tri-state area. Deep clean, crack repair and an even sealed finish that protects your driveway.',
       h1a='Driveway sealing,', h1b='the finish that frames the house.',
       lead='A driveway is the first thing people see. We clean it, repair the cracks and seal it to a deep, uniform finish that protects the surface through Iowa freeze-thaw cycles and sharpens the whole property. For homes in Dubuque and within about 30 miles.',
       bullets=['Deep clean to remove dirt, oil and growth','Cracks repaired before anything is sealed','Even coat with clean edges and no missed corners','Helps protect against water, salt and freeze-thaw wear'],
       steps=[('Clean','Deep clean to remove dirt, oil and growth.'),('Repair','Cracks filled before anything is sealed.'),('Seal','Even coat, clean edges, no missed corners.')],
       faqs=[('When is the best time to seal a driveway in Iowa?','Sealing works best in warm, dry weather, typically late spring through early fall. We will recommend timing when we see your driveway.'),
             ('How long until I can drive on a sealed driveway?','It depends on the sealer and the weather. We tell you exactly when it is safe to drive on, and we block the driveway off until then.'),
             ('How often should a driveway be sealed?','It depends on the surface, traffic and exposure. During your estimate we will assess the condition and tell you whether it needs sealing now or can wait.'),
             ('Do you seal driveways outside Dubuque?','Yes. We serve Dubuque and communities within roughly 30 miles across Iowa, Illinois and Wisconsin.')],
       kw='driveway sealing Dubuque, driveway sealcoating Dubuque Iowa, asphalt driveway sealing, crack repair Dubuque'),
  dict(slug='yard-spraying', name='Yard Spraying', short='Recurring lawn treatment to keep the yard looking its best all season.',
       inhouse=True, art='yard',
       title='Recurring Yard Spraying in Dubuque, IA | GBG Dubuque',
       desc='Recurring yard spraying in Dubuque, Iowa and nearby towns. Scheduled lawn treatments that keep your yard thick, green and weed-resistant all season.',
       h1a='Yard spraying,', h1b='on a schedule you never think about.',
       lead='A great lawn is built over a season, not a weekend. Our recurring yard spraying program keeps treatments on schedule so your yard stays thick, green and clean-edged from spring through fall.',
       bullets=['Recurring visits so nothing gets missed','Consistent treatment through the growing season','One team coordinating lawn, driveway and exterior care'],
       steps=[('Assess','We look at your lawn and set a plan.'),('Treat','Scheduled applications through the season.'),('Maintain','Ongoing visits so results build over time.')],
       faqs=[('What does a recurring yard spraying program include?','We will confirm the exact treatments and schedule for your lawn during your estimate, so the plan fits your yard rather than a one-size-fits-all package.'),
             ('How often will you spray?','Recurring programs follow a set schedule through the growing season. We will share the timeline when we quote your yard.'),
             ('Can I bundle yard spraying with other services?','Yes. Many homeowners pair recurring lawn care with driveway sealing, trash can cleaning or permanent lighting so one team handles everything.')],
       kw='yard spraying Dubuque, lawn treatment Dubuque Iowa, recurring lawn care Dubuque'),
  dict(slug='trash-can-cleaning', name='Trash Can Cleaning', short='Recurring cleaning so bins stay fresh and out of sight.',
       inhouse=True, art='trash',
       title='Trash Can Cleaning in Dubuque, IA | GBG Dubuque',
       desc='Recurring trash can cleaning in Dubuque, Iowa and nearby towns. Sanitized, deodorized bins on a schedule so your curb stays clean.',
       h1a='Trash can cleaning,', h1b='fresh bins, zero effort.',
       lead='Nobody enjoys scrubbing bins. We clean and deodorize your cans on a recurring schedule so the smell, the grime and the chore all disappear.',
       bullets=['Recurring schedule that fits your pickup day','Cans cleaned and deodorized','Pairs well with yard spraying and driveway care'],
       steps=[('Schedule','Pick a cadence that fits your pickup day.'),('Clean','Bins cleaned and deodorized on site.'),('Repeat','We come back on schedule, automatically.')],
       faqs=[('How often should trash cans be cleaned?','Many households choose a recurring cadence. We will set a schedule that fits your pickup day and how often you would like fresh bins.'),
             ('Do I need to be home?','Not usually. We will confirm the details when you book so the process is easy for you.'),
             ('Do you serve towns outside Dubuque?','Yes, within roughly 30 miles of Dubuque across Iowa, Illinois and Wisconsin. Check the service areas page.')],
       kw='trash can cleaning Dubuque, bin cleaning Dubuque Iowa, recurring trash can cleaning'),
  dict(slug='junk-removal', name='Junk Removal', short='Furniture, appliances and accessible cleanouts, quoted from photos before we load.',
       inhouse=True, art='junk',
       title='Junk Removal in Dubuque, IA | GBG Dubuque',
       desc='Junk and furniture removal in Dubuque, Iowa and nearby towns. Single items, appliances and accessible cleanouts. We quote from photos before we load.',
       h1a='Junk removal,', h1b='gone in one trip.',
       lead='The couch nobody wants to carry. The appliance in the garage. The pile in the basement. We load it, haul it and leave the space clear, in Dubuque and the towns around it.',
       bullets=['Furniture, appliances, mattresses and single-item pickups','Garage, basement, shed and attic cleanouts where items are reachable','Move-out and estate loads of household goods','Priced by how much space it takes in the trailer, quoted before we load','Reusable items go to donation and metal goes to scrap where we can','Serving Dubuque and communities within about 30 miles'],
       steps=[('Send photos','Text or upload a few shots of the pile. We quote from what we can see.'),('Agree the price','You get the number before anyone shows up. No surprises on the day.'),('We load and go','We carry it out, sweep the space and haul it away.')],
       faqs=[('How much does junk removal cost?','It depends on how much of the trailer your load fills: $75 for a single item, $150 for a quarter trailer, $250 for a half, $325 for three quarters and $400 for a full trailer. Fridges, freezers and AC units add $25 each for the freon. Concrete, dirt, rock and commercial or construction debris are quoted from photos. Use the calculator on this page for your number, and we confirm it before we load anything.'),
             ('What will you not take?','Hoarder cleanouts, biohazard situations such as animal waste, rot or mold, and hazardous material like paint, solvents, chemicals, asbestos, propane and motor oil. We will tell you before booking rather than on the day.'),
             ('Do I need to move everything outside first?','No. We carry it out. We only ask that the items are reachable and that we are not working around a space that needs a specialist.'),
             ('Does any of it get donated?','Where an item is in usable shape we try to route it to donation, and metal goes to scrap. Not everything qualifies, but it keeps loads out of the landfill where we can.'),
             ('Do you serve towns outside Dubuque?','Yes, within roughly 30 miles of Dubuque across Iowa, Illinois and Wisconsin. Check the service areas page.')],
       kw='junk removal Dubuque, furniture removal Dubuque Iowa, appliance removal, garage cleanout Dubuque'),
  dict(slug='power-washing', name='Power Washing', short='Driveways, walks, patios and garage floors cleaned to an even, bright finish.',
       inhouse=True, art='wash',
       title='Power Washing in Dubuque, IA | GBG Dubuque',
       desc='Power washing for driveways, sidewalks, patios and garage floors in Dubuque, Iowa and nearby towns. Pairs with driveway sealing.',
       h1a='Power washing,', h1b='concrete that looks new again.',
       lead='Driveways, walks, patios and garage floors collect dirt, tire marks and grime. We clean them in even, overlapping passes, so the whole surface comes out clean and consistent.',
       bullets=['Driveways, sidewalks, patios and garage floors','Even, overlapping passes and edges done by hand','Oil and rust spots pretreated before washing','Pairs with driveway sealing before a fresh coat of sealer'],
       steps=[('Look','We check the surface and any stains first.'),('Wash','Even, overlapping passes, then edges by hand.'),('Rinse','Everything rinsed clean so it dries evenly.')],
       faqs=[('How often should a driveway be power washed?','It depends on shade, trees and traffic. Many homeowners do it each spring, and it is always worth doing before a driveway is sealed.'),
             ('Will power washing damage my concrete?','Too much pressure held close can etch concrete. We keep the tip moving at a safe distance and adjust for older or softer surfaces.'),
             ('Can you get oil stains out?','We pretreat oil and rust spots, which often lightens them a lot. Deep stains may not come out completely, and we will tell you before we start.'),
             ('Can you combine it with other work?','Yes. A driveway gets cleaned before sealing anyway, so many homeowners book both in the same visit.'),
             ('Do you need my water?','Yes. We connect to an outdoor spigot at your home, so please make sure one is working and turned on. Let us know if you do not have one.'),
             ('Do you serve towns outside Dubuque?','Yes, within roughly 30 miles of Dubuque across Iowa, Illinois and Wisconsin. Check the service areas page.')],
       kw='power washing Dubuque, pressure washing Dubuque Iowa, driveway cleaning Dubuque, concrete cleaning Dubuque'),
  dict(slug='epoxy-coating', name='Epoxy Coating', short='Durable, polished floors for garages and more.',
       inhouse=True, art='epoxy',
       title='Epoxy Garage Floor Coating in Dubuque, IA | GBG Dubuque',
       desc='Epoxy floor coating for garages in Dubuque, Iowa and nearby towns. A durable, polished finish that resists stains and transforms your garage.',
       h1a='Epoxy coating,', h1b='a garage floor worth parking on.',
       lead='Bare concrete stains, dusts and cracks. A quality epoxy coating turns your garage floor into a durable, polished surface that is easier to clean and a lot better to look at.',
       bullets=['Durable, polished, easy-to-clean finish','Resists stains and everyday wear','Finish options to match your home'],
       steps=[('Prep','Surface prepared so the coating bonds properly.'),('Coat','Epoxy applied evenly for a smooth, polished look.'),('Cure','Finished floor cures before it goes back into service.')],
       faqs=[('How long does an epoxy garage floor last?','Longevity depends on prep, product and use. We will explain what to expect for your garage when we quote the job.'),
             ('Can epoxy be applied to any garage floor?','Most garage slabs can be coated once properly prepared. We will inspect yours during the estimate and tell you what it needs.'),
             ('How long before I can park on it?','Cure time depends on the product and conditions. We will give you a clear timeline before we start.')],
       kw='epoxy garage floor Dubuque, epoxy coating Dubuque Iowa, garage floor coating'),
  dict(slug='painting', name='Painting', short='Exterior painting by a vetted local pro we introduce you to.',
       inhouse=False, art='paint',
       title='Exterior Painting in Dubuque, IA | GBG Dubuque',
       desc='Exterior painting in Dubuque, Iowa by a trusted local painting partner. GBG makes the introduction and walks the finished job with you.',
       h1a='Exterior painting,', h1b='by a painter we already trust.',
       lead='We do not paint in-house, and we would rather tell you that than pretend otherwise. When you need exterior painting, we introduce you to a vetted local painting partner. They quote and do the work, and we walk the finished job with you.',
       bullets=['A vetted local painting partner, not a random sub','We make the introduction so you skip the search','A walkthrough with us when the job is finished'],
       steps=[('Request','Tell us about the project.'),('Introduce','We connect you with our trusted painting partner.'),('Walkthrough','We walk the finished job with you.')],
       faqs=[('Does GBG paint in-house?','No. Painting is done by a trusted local partner. We make the introduction, they quote and do the work, and we walk the finished job with you.'),
             ('Who do I pay?','We will confirm exactly how billing works when we set up your project so there are no surprises.'),
             ('Can painting be bundled with other exterior work?','Yes. We can sequence painting alongside driveway sealing, lighting or other work so everything fits together.')],
       kw='exterior painting Dubuque, house painters Dubuque Iowa, exterior house painting'),
  dict(slug='landscaping', name='Landscaping', short='Design and installation from an established Dubuque team.',
       inhouse=False, art='land',
       title='Landscaping in Dubuque, IA | GBG Dubuque',
       desc='Landscape design and installation in Dubuque, Iowa by an established local landscaping partner. GBG makes the introduction and walks the finished job with you.',
       h1a='Landscaping,', h1b='designed to match the house.',
       lead='Great exterior work works together. For landscape design and installation we introduce you to an established local landscaping team, so your beds, plantings and hardscape fit the rest of the property.',
       bullets=['An established local landscaping partner','We make the introduction so you skip the search','A walkthrough with us when the job is finished'],
       steps=[('Vision','Share what you want the property to feel like.'),('Introduce','We connect you with our landscaping partner.'),('Walkthrough','We walk the finished job with you.')],
       faqs=[('Does GBG do landscaping in-house?','No. Landscaping is done by a trusted local partner. We make the introduction, they design, quote and install, and we walk the finished job with you.'),
             ('Can landscaping be planned around permanent lighting?','Yes, and it is a good idea. Planning them together means plantings and lighting complement each other.'),
             ('What areas do you serve?','Dubuque and communities within about 30 miles across Iowa, Illinois and Wisconsin.')],
       kw='landscaping Dubuque, landscape design Dubuque Iowa, landscapers near Dubuque'),
  dict(slug='tree-service', name='Tree Service', short='Trimming and removal by experienced local arborists.',
       inhouse=False, art='tree',
       title='Tree Service in Dubuque, IA | GBG Dubuque',
       desc='Tree trimming and removal in Dubuque, Iowa by an experienced local tree service partner. GBG makes the introduction and walks the finished job with you.',
       h1a='Tree service,', h1b='handled by experienced hands.',
       lead='Trees are not a DIY job. For trimming and removal we introduce you to an experienced local tree service, so the work is done safely and cleanly by people who do it every day.',
       bullets=['An experienced local tree service partner','We make the introduction so you skip the search','A walkthrough with us when the job is finished'],
       steps=[('Request','Tell us which trees and what you need.'),('Introduce','We connect you with our tree service partner.'),('Walkthrough','We walk the finished job with you.')],
       faqs=[('Does GBG remove trees itself?','No. Tree work is done by a trusted local partner. We make the introduction, they quote and do the work, and we walk the finished job with you.'),
             ('Can tree work be scheduled around other exterior projects?','Yes. We sequence it so trimming happens before lighting, sealing or landscaping where that makes sense.'),
             ('What areas do you serve?','Dubuque and communities within about 30 miles across Iowa, Illinois and Wisconsin.')],
       kw='tree service Dubuque, tree trimming Dubuque Iowa, tree removal Dubuque'),
]
# Featured services lead the menu, the home page and the sitemap. Junk removal joined them 2026-12-03.
FEATURED = 3
SERVICES.insert(2, SERVICES.pop([s['slug'] for s in SERVICES].index('junk-removal')))
SVC = {s['slug']: s for s in SERVICES}
# Pulled off promotion 2026-12-07: pages stay reachable but are noindex and unlinked everywhere.
RETIRED = {'yard-spraying', 'trash-can-cleaning', 'epoxy-coating'}
ALL_SERVICES = SERVICES
SERVICES = [s for s in ALL_SERVICES if s['slug'] not in RETIRED]

EXTRA_FAQ = {
  'permanent-lights': [('What is the difference between permanent and seasonal lights?', 'Seasonal lights go up and come down every year. Permanent lights are installed once and stay on the house, so there is no yearly hanging or takedown.'),
                       ('How do I get a permanent lighting estimate?', 'Request a private estimate or call us. We schedule a visit, look at your roofline and talk through the look you want before anything is planned.')],
  'driveway-sealing': [('Does sealing fix cracks?', 'Cracks are cleaned and filled before the sealer goes on. Sealing then protects the surface, but it does not repair damage underneath.'),
                       ('How do I get a driveway sealing estimate?', 'Request a private estimate or call us. We look at the condition of your driveway and tell you whether it needs sealing now or can wait.')],
  'yard-spraying': [('How do I start a recurring yard program?', 'Request a private estimate or call us. We look at your yard, confirm the plan and set the schedule before the first visit.')],
  'trash-can-cleaning': [('What is the difference between rinsing at home and a recurring clean?', 'A hose rinses off loose debris. A recurring service cleans and deodorizes your cans on a schedule, so you do not have to remember it or do the work.'),
                         ('How do I sign up for trash can cleaning?', 'Request an estimate or call us. We confirm your pickup day and set a schedule that fits.')],
  'epoxy-coating': [('Do I need to empty my garage first?', 'We will tell you what needs to be cleared before the day, so the floor is ready for prep.'),
                    ('How do I get an epoxy estimate?', 'Request a private estimate or call us. We inspect your garage floor and talk through finish options before quoting the job.')],
  'painting': [('Why go through GBG instead of hiring a painter directly?', 'You skip the search. We only introduce partners we would hire for our own homes, and we walk the finished job with you. The partner quotes, schedules and does the work, and you deal with them directly while it happens.')],
  'landscaping': [('Why go through GBG instead of hiring a landscaper directly?', 'You skip the search. We only introduce partners we would hire for our own homes, and we walk the finished job with you. The partner quotes, schedules and does the work, and you deal with them directly while it happens.')],
  'tree-service': [('Why go through GBG instead of hiring a tree service directly?', 'You skip the search. We only introduce partners we would hire for our own homes, and we walk the finished job with you. The partner quotes, schedules and does the work, and you deal with them directly while it happens.')],
}
for _slug, _qs in EXTRA_FAQ.items():
    SVC[_slug]['faqs'] = SVC[_slug]['faqs'] + _qs

# Page-specific "good to know" copy (markdown-style links, rendered by _inline)
KNOW = {
  'permanent-lights': ('What to expect when you plan permanent lights', [
    'It starts with the roofline. We look at your eaves, gables and peaks, decide where the line of light should run, and plan where power and controls will sit. Every Dubuque home is laid out a little differently, so the design comes from your house and not from a template.',
    'If you are weighing this against hanging strands every fall, read [permanent lights vs seasonal lights](/blog/permanent-lights-vs-seasonal-dubuque/). If you want the lights on for the holidays, see [when to book holiday lighting in Iowa](/blog/when-to-book-holiday-lighting-iowa/).']),
  'driveway-sealing': ('Sealing a driveway in Dubuque: what matters', [
    'Sealing only works on a clean, repaired surface, so most of the job is prep. Dirt, oil and loose material come off first, cracks are filled, and only then does the coat go on. Skipped steps are where sealing jobs go wrong.',
    'Timing matters too, because sealer needs dry weather and moderate temperatures to cure. Our guide to [using the fall window](/blog/driveway-sealing-iowa-fall-window/) covers when to go ahead and when to wait for spring.']),
  'yard-spraying': ('How recurring yard spraying works', [
    'A lawn does best with treatments spread across the growing season instead of one big application. A recurring program puts those visits on a schedule so you do not have to remember them.',
    'Application rules and licensing apply to lawn treatments, and we explain what is planned for your yard before the first visit. Pair it with [driveway sealing](/driveway-sealing/) or [trash can cleaning](/trash-can-cleaning/) and one team covers the curb to the lawn.']),
  'trash-can-cleaning': ('Why a recurring trash can cleaning makes sense', [
    'Bins pick up odor and residue after every pickup, and a quick rinse at home rarely gets it all. A recurring clean takes the chore off your list and keeps the curb tidy.',
    'It is a small service, so it pairs well with [power washing](/power-washing/), [yard spraying](/yard-spraying/) and the rest of our exterior work. One schedule, one team.']),
  'junk-removal': ('What we do not take', [
    'We are not set up for hoarder cleanouts, biohazard situations such as animal waste, rot or mold, or hazardous material like paint, solvents, chemicals, asbestos, propane and motor oil. Commercial and construction debris is quote only: send photos and we will price it.',
    'If a job turns out to be one of these, we will say so up front and point you to someone equipped for it. Planning a bigger project? See our [service areas](/service-areas/) or ask about [power washing](/power-washing/) for the driveway.']),
  'power-washing': ('Getting the most out of a power wash', [
    'Power washing is the first step for a lot of exterior work. A clean driveway takes [driveway sealing](/driveway-sealing/) better and holds it longer.']),
  'epoxy-coating': ('What decides how an epoxy floor turns out', [
    'Prep decides the result. The slab has to be clean, sound and ready to bond before any coating goes on, which is why we inspect your garage floor first and tell you what it needs.',
    'Cure time and finish options are worth asking about before you commit, and we cover both in your estimate. If you want the garage and the driveway to match, ask about [driveway sealing](/driveway-sealing/) in the same visit.']),
  'painting': ('How exterior painting works with our partner', [
    'We do not paint in-house. We introduce you to a vetted local partner who quotes and does the work, then we walk the finished walls with you.',
    'Painting often comes before or after other exterior work, so we help sequence it with [permanent lights](/permanent-lights/), [driveway sealing](/driveway-sealing/) and anything else on your list.']),
  'landscaping': ('Planning landscaping around the rest of the exterior', [
    'Plantings, beds and hardscape look best when they are planned alongside the house, the driveway and the lighting. We introduce you to an established local landscaping partner who designs and installs it.',
    'If you are adding [permanent lights](/permanent-lights/), tell us early. Knowing where the lights will run helps the landscape plan work with them.']),
  'tree-service': ('Why tree work usually comes first', [
    'Branches near the roofline get in the way of lighting, painting and sealing, so trimming and removal usually go first. We introduce you to an experienced local tree service partner, and we plan our own work around theirs.',
    'Tree work near a house is not a DIY job. Tell us what you need and we will set up an estimate with our partner.']),
}

HOME_FAQ = [
  SVC['junk-removal']['faqs'][0],
  SVC['junk-removal']['faqs'][2],
  ('Do permanent lights have to come down each season?','No. Permanent lights are installed once along your roofline and stay up all year, designed to blend into the trim by day.'),
  ('Can I change the colors?','Yes. Colors, patterns and schedules are controlled from your phone, so you can go from warm white to holiday colors in seconds.'),
  ('When is the best time to seal a driveway in Iowa?','Warm, dry weather works best, typically late spring through early fall. We will recommend timing once we have seen your driveway.'),
  ('How long until I can drive on a sealed driveway?','It depends on the sealer and the weather. We tell you exactly when it is safe to drive on, and we block the driveway off until then.'),
  ('What areas do you serve?','Dubuque and communities within roughly 30 miles, including parts of Iowa, Illinois and Wisconsin. See our service areas page or call to confirm your address.'),
  ('What is the difference between permanent and seasonal lights?','Seasonal lights go up and come down every year. Permanent lights are installed once and stay on the house, so there is no yearly hanging or takedown.'),
  ('Do you do painting, landscaping and tree work?','Yes, through trusted local partners. We make the introduction, they quote and do the work, and we walk the finished job with you. Permanent lights, driveway sealing, junk removal and power washing are our in-house services.'),
  ('How do I get a private estimate?',f'Use the form on this page or call {PHONE_DISPLAY}. We follow up personally to schedule a visit to your home.'),
]

# --------------------------------------------------------------------------
# Shared partials
# --------------------------------------------------------------------------
LOGO = ('<svg viewBox="0 0 90 90" aria-hidden="true"><g fill="#e36b1e">'
        '<rect x="4" y="60" width="24" height="24" rx="2"/><rect x="33" y="60" width="24" height="24" rx="2"/><rect x="62" y="60" width="24" height="24" rx="2"/>'
        '<rect x="18.5" y="32" width="24" height="24" rx="2"/><rect x="47.5" y="32" width="24" height="24" rx="2"/>'
        '<rect x="33" y="4" width="24" height="24" rx="2"/></g></svg>')

def url(path=''):
    return BASE + ('/' + path if path else '/')

def svg_defs():
    return ('<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>'
            '<filter id="bloom" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>'
            '<linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0a0d"/><stop offset="1" stop-color="#040405"/></linearGradient>'
            '<linearGradient id="wallglow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--lc,#ffd9a0)" stop-opacity=".16"/>'
            '<stop offset="1" style="stop-color:var(--lc,#ffd9a0)" stop-opacity="0"/></linearGradient></defs></svg>')

def head(page, r):
    """page: dict(title, desc, path, og_type, schema[list of dicts], kw)"""
    canon = url(page['path'])
    robots = '<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">' if PROD and not page.get('noindex') else '<meta name="robots" content="noindex,nofollow">'
    nodes = list(page['schema'])
    if not any(n.get('@type') == 'WebSite' for n in nodes):
        nodes.insert(0, website_ld())
    wp = {"@context": "https://schema.org", "@type": page.get('page_type', 'WebPage'), "@id": canon + '#webpage', "url": canon,
          "name": page['title'], "description": page['desc'], "inLanguage": "en-US",
          "isPartOf": {"@id": BASE + "/#website"}, "about": {"@id": BASE + "/#business"}}
    if page.get('main'): wp["mainEntity"] = {"@id": page['main']}
    if not page.get('noindex'): nodes.insert(1, wp)
    ld = ''.join('<script type="application/ld+json">%s</script>\n' % json.dumps(n, ensure_ascii=False, separators=(',', ':')) for n in nodes)
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{esc(page['title'])}</title>
<meta name="description" content="{esc(page['desc'])}">
{robots}
<link rel="canonical" href="{canon}">
<meta name="theme-color" content="#0c0c0e">
<meta property="og:site_name" content="GBG Dubuque">
<meta property="og:title" content="{esc(page['title'])}">
<meta property="og:description" content="{esc(page['desc'])}">
<meta property="og:type" content="{page.get('og_type', 'website')}">
<meta property="og:url" content="{canon}">
<meta property="og:image" content="{BASE}/assets/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="GBG Dubuque: junk removal, driveway sealing and permanent lights in Dubuque, Iowa">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(page['title'])}">
<meta name="twitter:description" content="{esc(page['desc'])}">
<meta name="twitter:image" content="{BASE}/assets/og.png">
<meta name="twitter:image:alt" content="GBG Dubuque: junk removal, driveway sealing and permanent lights in Dubuque, Iowa">
<meta name="geo.region" content="US-IA">
<meta name="geo.placename" content="Dubuque">
<meta name="geo.position" content="{GEO[0]};{GEO[1]}">
<meta name="ICBM" content="{GEO[0]}, {GEO[1]}">
<link rel="icon" href="{r}assets/favicon.svg" type="image/svg+xml">
<link rel="icon" href="{r}assets/favicon-48.png" type="image/png" sizes="48x48">
<link rel="apple-touch-icon" href="{r}assets/apple-touch-icon.png">
<link rel="manifest" href="{r}site.webmanifest">
<meta name="application-name" content="GBG Dubuque">
{page.get('extra_head', '')}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{r}assets/site.css?v=4">
{ld}</head>
<body>
<script>document.documentElement.classList.add('js');window.GBG={{email:{json.dumps(EMAIL)}}}</script>
'''

def nav(r):
    feat = ''
    for i, s in enumerate(SERVICES[:FEATURED]):
        feat += f'<a class="big" href="{r}{s["slug"]}/" style="--i:{i}"><b>{esc(s["name"])}</b><span>{esc(s["short"])}</span></a>'
    more = ''
    for i, s in enumerate(SERVICES[FEATURED:]):
        tag = 'In-house' if s['inhouse'] else 'Trusted partner'
        more += f'<a class="sm" href="{r}{s["slug"]}/" style="--i:{i}">{esc(s["name"])}<i>{tag}</i></a>'
    return f'''<a class="skip" href="#main">Skip to content</a>
<nav class="top" id="nav" aria-label="Main">
  <div class="wrap">
    <a href="{r or './'}" class="brand" aria-label="GBG Dubuque home">{LOGO}<div><b>GBG</b><span>DUBUQUE</span></div></a>
    <div class="nav-r">
      <a class="tel" href="tel:{PHONE_TEL}">{PHONE_DISPLAY}</a>
      <a class="btn btn-primary" href="{r}quote/">Get a Price</a>
      <button class="menu-btn" id="menuBtn" type="button" aria-expanded="false" aria-controls="menu" aria-label="Open menu"><span></span><span></span><span></span></button>
    </div>
  </div>
</nav>
<div class="menu" id="menu">
  <div class="wrap menu-grid">
    <div class="menu-col"><h4 style="--i:0">Featured</h4>{feat}</div>
    <div class="menu-col"><h4 style="--i:0">More services</h4>{more}</div>
    <div class="menu-col">
      <h4 style="--i:0">Company</h4>
      <a class="sm" href="{r}service-areas/" style="--i:1">Service areas</a>
      <a class="sm" href="{r}blog/" style="--i:2">Blog</a>
      <a class="sm" href="{r}careers/" style="--i:3">Careers</a>
      <a class="sm" href="{r}#contact" style="--i:4">Request an estimate</a>
      <a class="mcall" href="tel:{PHONE_TEL}" style="--i:5">{PHONE_DISPLAY}</a>
      <p class="mnote" style="--i:6">Locally owned. Serving Dubuque and communities within about 30 miles.</p>
    </div>
  </div>
</div>
'''

def sticky(r):
    return f'<div class="sticky"><a class="btn btn-ghost" href="tel:{PHONE_TEL}">Call</a><a class="btn btn-primary" href="{r}quote/">Get a price</a></div>\n'

def social_html():
    if not SOCIAL: return ''
    icons = {
        'Facebook': '<path fill="currentColor" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>',
        'Instagram': '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.2" cy="6.8" r="1.2" fill="currentColor"/>',
    }
    box = 'display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border:1px solid rgba(255,255,255,.2);border-radius:50%;color:#f2efe9;margin-right:10px'
    links = ''
    for n, u in SOCIAL.items():
        inner = f'<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">{icons[n]}</svg>' if n in icons else esc(n)
        links += f'<a href="{esc(u)}" rel="me noopener" target="_blank" aria-label="GBG Dubuque on {esc(n)}" title="{esc(n)}" style="{box}">{inner}</a>'
    return f'<p style="margin-top:1rem;display:flex;align-items:center;flex-wrap:wrap">{links}</p>'

def footer(r):
    svc = ''.join(f'<li><a href="{r}{s["slug"]}/">{esc(s["name"])}</a></li>' for s in SERVICES)
    towns = ''.join(f'<li><a href="{r}service-areas/">{t}, {STATE_ABBR[st]}</a></li>' for t in ['Dubuque', 'Asbury', 'Peosta', 'East Dubuque', 'Galena', 'Dyersville'] for st in TOWNS if t in TOWNS[st])
    return f'''<footer>
  <div class="wrap">
    <div class="fgrid">
      <div>
        <a class="brand" href="{r or './'}">{LOGO}<div><b>GBG</b><span>DUBUQUE</span></div></a>
        <p style="margin-top:1rem;max-width:22rem">Junk removal, driveway sealing and permanent lighting for Dubuque, Iowa and communities within about 30 miles. Locally owned. Built in North Dubuque.</p>
        {social_html()}
      </div>
      <div><h4>Services</h4><ul>{svc}</ul></div>
      <div><h4>Areas</h4><ul>{towns}<li><a href="{r}service-areas/">All service areas</a></li></ul></div>
      <div><h4>Company</h4><ul><li><a href="{r}blog/">Blog</a></li><li><a href="{r}careers/">Careers</a></li><li><a href="{r}#contact">Request an estimate</a></li><li><a href="tel:{PHONE_TEL}">{PHONE_DISPLAY}</a></li></ul></div>
    </div>
    <div class="legal"><span>&copy; {datetime.date.today().year} GBG Dubuque &middot; Dubuque, Iowa &middot; <a href="{r}privacy/">Privacy and terms</a></span><span>Trusted-partner services are introduced by GBG and performed by independent local businesses.</span></div>
  </div>
</footer>
<script src="{r}assets/site.js?v=4" defer></script>
</body>
</html>
'''

def lead_form(default_service='Permanent Lights', form_name='estimate', careers=False):
    if careers:
        opts = ''.join(f'<option>{o}</option>' for o in ['Lighting installation technician', 'Sealing / exterior crew', 'Crew lead', 'Estimator / sales', 'Something else'])
        body = f'''
      <div class="row2"><label>Name<input name="name" required autocomplete="name"></label><label>Phone<input name="phone" type="tel" required autocomplete="tel"></label></div>
      <label>Email<input name="email" type="email" autocomplete="email"></label>
      <label>Role you are interested in<select name="service">{opts}</select></label>
      <label>Tell us about yourself<textarea name="message" placeholder="Experience, availability, anything we should know"></textarea></label>
      <button class="btn btn-primary" type="submit" data-label="Send my application">Send my application</button>'''
        subject = 'Careers application'
    else:
        names = [s['name'] for s in SERVICES] + ['More than one', 'Not sure yet']
        opts = ''.join(f'<option{" selected" if n == default_service else ""}>{n}</option>' for n in names)
        body = f'''
      <div class="row2"><label>Name<input name="name" required autocomplete="name"></label><label>Phone<input name="phone" type="tel" required autocomplete="tel"></label></div>
      <div class="row2"><label>Email<input name="email" type="email" autocomplete="email"></label><label>Town<input name="town" placeholder="e.g. Dubuque, Galena, Peosta" autocomplete="address-level2"></label></div>
      <label>Interested in<select name="service">{opts}</select></label>
      <label>Anything we should know?<textarea name="message"></textarea></label>
      <button class="btn btn-primary" type="submit" data-label="Request my estimate">Request my estimate</button>'''
        subject = 'Estimate request'
    ok = 'Thank you. We received your message and will follow up personally.' if not careers else 'Thank you. We received your application and will be in touch.'
    return f'''<form class="q" id="quote" name="{form_name}" method="POST" data-netlify="true" netlify-honeypot="bot-field" data-lead data-subject="{subject}">
      <input type="hidden" name="form-name" value="{form_name}">
      <p class="hp"><label>Leave this empty<input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
      <div class="ok" role="status">{ok}</div>
      <div class="fields" style="display:grid;gap:14px">{body}
      <p class="fine">We only use your details to respond to this request.</p></div>
    </form>'''

def contact_section(default_service='Permanent Lights', heading='Let’s take a look at your home.'):
    return f'''<section class="sec contact" id="contact">
  <div class="wrap cgrid">
    <div>
      <div class="eyebrow rv">Private estimate</div>
      <h2 class="rv d1">{heading}</h2>
      <p class="lead rv d2">Tell us a little about the property and what you have in mind. We will follow up personally to schedule a visit. Serving Dubuque and communities within about 30 miles.</p>
      <a class="big-phone rv d2" href="tel:{PHONE_TEL}">{PHONE_DISPLAY}</a>
      <p class="fine rv d3" style="margin-top:.6rem">Now booking the 2027 season.</p>
    </div>
    <div class="rv d1">{lead_form(default_service)}</div>
  </div>
</section>
'''

def faq_html(faqs):
    return '<div class="faq rv">' + ''.join(f'<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>' for q, a in faqs) + '</div>'

def faq_ld(faqs):
    return {"@context": "https://schema.org", "@type": "FAQPage",
            "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faqs]}

def crumbs_ld(items):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList",
            "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(items)]}

def all_cities():
    out = []
    for st, towns in TOWNS.items():
        for t in towns:
            out.append({"@type": "City", "name": f"{t}, {STATE_ABBR[st]}", "containedInPlace": {"@type": "AdministrativeArea", "name": st}})
    return out

def website_ld():
    return {"@context": "https://schema.org", "@type": "WebSite", "@id": BASE + "/#website", "url": BASE + "/", "name": "GBG Dubuque",
            "inLanguage": "en-US", "publisher": {"@id": BASE + "/#business"}}

def business_ld(full=False):
    d = {"@context": "https://schema.org", "@type": "HomeAndConstructionBusiness", "@id": BASE + "/#business",
         "name": "GBG Dubuque", "url": BASE + "/", "telephone": PHONE_TEL, "email": EMAIL,
         "image": BASE + "/assets/og.png",
         "logo": {"@type": "ImageObject", "url": BASE + "/assets/logo-512.png", "width": 512, "height": 512},
         "slogan": "Junk removal, driveway sealing and permanent lighting in Dubuque, Iowa",
         "contactPoint": {"@type": "ContactPoint", "contactType": "customer service", "telephone": PHONE_TEL, "email": EMAIL,
                          "areaServed": "US", "availableLanguage": "English"},
         "description": "Junk removal, driveway sealing and permanent lighting for Dubuque, Iowa and communities within about 30 miles. Also power washing, with trusted partners for painting, landscaping and tree service.",
         "address": {"@type": "PostalAddress", "addressLocality": "Dubuque", "addressRegion": "IA", "addressCountry": "US"},
         "geo": {"@type": "GeoCoordinates", "latitude": GEO[0], "longitude": GEO[1]},
         "areaServed": [{"@type": "GeoCircle", "geoMidpoint": {"@type": "GeoCoordinates", "latitude": GEO[0], "longitude": GEO[1]}, "geoRadius": RADIUS_M}] + all_cities(),
         "knowsAbout": ["Permanent lighting", "Driveway sealing", "Junk removal", "Power washing"]}
    if SOCIAL:
        d["sameAs"] = list(SOCIAL.values())
    if full:
        d["hasOfferCatalog"] = {"@type": "OfferCatalog", "name": "GBG Dubuque services",
            "itemListElement": [{"@type": "Offer", "itemOffered": {"@type": "Service", "name": s['name'], "url": url(s['slug'] + '/')}} for s in SERVICES]}
    return d

def service_ld(s):
    return {"@context": "https://schema.org", "@type": "Service", "@id": url(s['slug'] + '/') + '#service',
            "name": s['name'] + ' in Dubuque, Iowa', "serviceType": s['name'], "description": s['desc'],
            "url": url(s['slug'] + '/'), "provider": {"@id": BASE + "/#business"},
            "audience": {"@type": "Audience", "audienceType": "Homeowners"},
            "areaServed": [{"@type": "GeoCircle", "geoMidpoint": {"@type": "GeoCoordinates", "latitude": GEO[0], "longitude": GEO[1]}, "geoRadius": RADIUS_M}] + all_cities()}

# --------------------------------------------------------------------------
# Animated art (all SVG, no photos)
# --------------------------------------------------------------------------
def grass_blades(seed, x0, x1, y0, y1, n, color, hmin=8, hmax=22):
    rnd = random.Random(seed)
    out = []
    for _ in range(n):
        x = rnd.uniform(x0, x1); y = rnd.uniform(y0, y1); h = rnd.uniform(hmin, hmax); dx = rnd.uniform(-5, 5)
        out.append(f'<path d="M{x:.0f} {y:.0f} q{dx/2:.0f} {-h/2:.0f} {dx:.0f} {-h:.0f}"/>')
    return f'<g stroke="{color}" stroke-width="1.6" fill="none" stroke-linecap="round">' + ''.join(out) + '</g>'

def art_wrap(inner, label, cap=''):
    c = f'<div class="cap">{cap}</div>' if cap else ''
    return f'<div class="art">{c}<svg viewBox="0 0 800 450" role="img" aria-label="{esc(label)}" preserveAspectRatio="xMidYMid slice">{inner}</svg></div>'

def art_yard():
    dur = '8s'
    inner = f'''<rect width="800" height="450" fill="#0d1016"/>
<rect y="240" width="800" height="210" fill="#3d3b1f"/>
{grass_blades(1,0,800,250,440,140,'#7a7440')}
<defs><clipPath id="clY"><rect x="0" y="230" width="0" height="230"><animate attributeName="width" values="0;800;800;0" keyTimes="0;.62;.92;1" dur="{dur}" repeatCount="indefinite"/></rect></clipPath></defs>
<g clip-path="url(#clY)"><rect y="240" width="800" height="210" fill="#1c5a2a"/>{grass_blades(2,0,800,250,440,240,'#42b455')}</g>
<g><animateTransform attributeName="transform" type="translate" values="0 0;800 0;800 0;0 0" keyTimes="0;.62;.92;1" dur="{dur}" repeatCount="indefinite"/>
<rect x="-30" y="200" width="60" height="16" rx="4" fill="#e36b1e"/><rect x="-4" y="216" width="8" height="22" fill="#e36b1e"/>
{''.join(f'<circle cx="{dx}" cy="238" r="3" fill="#9fd8ff"><animate attributeName="cy" values="230;300" dur="0.9s" begin="{i*0.13:.2f}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="0.9s" begin="{i*0.13:.2f}s" repeatCount="indefinite"/></circle>' for i, dx in enumerate([-24, -14, -6, 0, 6, 14, 24]))}
</g>'''
    return art_wrap(inner, 'Animation of a lawn turning lush green as a sprayer passes', 'Recurring treatment')

def art_trash():
    dur = '7s'
    bin_path = '<path d="M330 150 h140 l-10 210 a12 12 0 0 1 -12 11 h-96 a12 12 0 0 1 -12 -11 z"/><rect x="316" y="128" width="168" height="24" rx="8"/><rect x="376" y="112" width="48" height="18" rx="6"/>'
    inner = f'''<rect width="800" height="450" fill="#0d1016"/><rect y="372" width="800" height="78" fill="#15161b"/>
<defs><clipPath id="clT"><rect x="250" y="100" width="300" height="0"><animate attributeName="height" values="0;280;280;0" keyTimes="0;.6;.9;1" dur="{dur}" repeatCount="indefinite"/></rect></clipPath></defs>
<g fill="#4a4034" stroke="#2a241c" stroke-width="2">{bin_path}</g>
<g stroke="#2a2118" stroke-width="5" opacity=".7" stroke-linecap="round"><path d="M360 190 l4 60"/><path d="M400 180 l-3 90"/><path d="M440 200 l5 50"/><path d="M380 290 l3 40"/></g>
<g clip-path="url(#clT)"><g fill="#2e3440" stroke="#5b6478" stroke-width="2">{bin_path}</g><path d="M340 165 h20" stroke="#8fa0c0" stroke-width="3" stroke-linecap="round" opacity=".6"/></g>
<g stroke="#9fd8ff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".8">
{''.join(f'<path d="M{150+i*30} {100+ (i%2)*20} q120 {-40+i*8} {230} {40+i*10}" stroke-dasharray="6 10"><animate attributeName="stroke-dashoffset" values="0;-64" dur="0.8s" repeatCount="indefinite"/></path>' for i in range(4))}
</g>
<g fill="#fff">{''.join(f'<path d="M{x} {y} l3 -9 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3z"><animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.6;.7;.85;1" dur="{dur}" begin="{i*0.15:.2f}s" repeatCount="indefinite"/></path>' for i, (x, y) in enumerate([(300, 180), (500, 250), (470, 160), (340, 330)]))}</g>'''
    return art_wrap(inner, 'Animation of a trash can being washed clean', 'Recurring cleaning')

def art_junk():
    dur = '8s'
    # Items drop onto the trailer one by one, the trailer pulls away, sparkles mark a clean spot, then it loops.
    def drop(body, start, end):
        kt = f'0;{start};{end};1'
        return (f'<g>{body}<animateTransform attributeName="transform" type="translate" values="0 -240;0 -240;0 0;0 0" '
                f'keyTimes="{kt}" dur="{dur}" repeatCount="indefinite"/>'
                f'<animate attributeName="opacity" values="0;0;1;1" keyTimes="{kt}" dur="{dur}" repeatCount="indefinite"/></g>')
    couch = ('<g fill="#4a4034" stroke="#2a241c" stroke-width="2"><rect x="318" y="236" width="150" height="30" rx="8"/>'
             '<rect x="318" y="262" width="150" height="38" rx="6"/><rect x="306" y="250" width="22" height="50" rx="7"/>'
             '<rect x="458" y="250" width="22" height="50" rx="7"/></g>')
    box = lambda x, y, w, h: (f'<g fill="#6b5236" stroke="#3a2c1d" stroke-width="2"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="3"/>'
                              f'<path d="M{x} {y + 10} h{w}" opacity=".5"/><path d="M{x + w / 2} {y} v10" opacity=".7"/></g>')
    chair = ('<g fill="#3b4250" stroke="#262b35" stroke-width="2"><rect x="560" y="214" width="16" height="48" rx="4"/>'
             '<rect x="560" y="252" width="52" height="14" rx="4"/><path d="M566 266 v34 M606 266 v34" stroke-width="5" stroke-linecap="round"/></g>')
    trailer = ('<g stroke="#9a968f" stroke-width="4" fill="none" stroke-linecap="round"><path d="M290 300 h340"/>'
               '<path d="M290 300 v-58 M630 300 v-58 M290 242 h340 M290 271 h340 M403 242 v58 M516 242 v58" opacity=".55"/>'
               '<path d="M630 300 l70 22"/></g><rect x="286" y="300" width="348" height="12" rx="3" fill="#2a2b30"/>'
               '<g fill="#0d1016" stroke="#9a968f" stroke-width="4"><circle cx="400" cy="340" r="26"/><circle cx="470" cy="340" r="26"/></g>'
               '<g fill="#9a968f"><circle cx="400" cy="340" r="6"/><circle cx="470" cy="340" r="6"/><circle cx="702" cy="322" r="6"/></g>')
    drive = (f'<animateTransform attributeName="transform" type="translate" values="0 0;0 0;560 0;560 0" '
             f'keyTimes="0;.66;.86;1" dur="{dur}" repeatCount="indefinite"/>')
    sparkles = ''.join(
        f'<path d="M{x} {y} l3 -9 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3z"><animate attributeName="opacity" '
        f'values="0;0;1;0;0" keyTimes="0;.84;.9;.97;1" dur="{dur}" begin="{i * 0.12:.2f}s" repeatCount="indefinite"/></path>'
        for i, (x, y) in enumerate([(360, 330), (450, 350), (540, 325), (610, 345)]))
    inner = (f'<rect width="800" height="450" fill="#0d1016"/><rect y="366" width="800" height="84" fill="#15161b"/>'
             f'<path d="M0 366 h800" stroke="#24252b" stroke-width="2"/>'
             f'<g>{trailer}{drop(couch, ".06", ".18")}{drop(box(492, 262, 52, 38), ".24", ".32")}'
             f'{drop(box(500, 222, 40, 40), ".34", ".42")}{drop(chair, ".46", ".56")}{drive}</g>'
             f'<g fill="#fff">{sparkles}</g>')
    return art_wrap(inner, 'Animation of a couch, boxes and a chair loaded onto a trailer and hauled away', 'Loaded and gone')

def art_wash():
    dur = '10s'
    # A stained concrete walkway cleaned with a wand and fan tip in three even passes
    # (left to right, back, then left to right again); the clean stripe follows the spray, then it loops.
    x0, w, y0, rows = 110, 580, 118, 3
    h = 78
    joints = ''.join(f'<path d="M{x0 + i * 145} {y0} v{h * rows}" stroke="#2a2925" stroke-width="3"/>' for i in range(1, 4))
    stains = ''.join(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#24231f" opacity=".55"/>'
                     for cx, cy, rx, ry in [(190, 160, 34, 14), (330, 280, 46, 18), (470, 150, 28, 11), (600, 300, 38, 16), (560, 220, 22, 9), (250, 230, 24, 10)])
    slab = f'<rect x="{x0}" y="{y0}" width="{w}" height="{h * rows}" rx="4"/>'
    # three passes share the timeline: [start, end] of each pass
    passes = [(0.00, 0.28, 1), (0.31, 0.59, -1), (0.62, 0.90, 1)]
    clip = '<clipPath id="clW">'
    for i, (a, b, d) in enumerate(passes):
        y = y0 + i * h
        kt = f'0;{a};{b};1'
        if d > 0:
            clip += (f'<rect x="{x0}" y="{y}" height="{h}" width="0"><animate attributeName="width" values="0;0;{w};{w}" keyTimes="{kt}" dur="{dur}" repeatCount="indefinite"/></rect>')
        else:
            clip += (f'<rect y="{y}" height="{h}" x="{x0 + w}" width="0"><animate attributeName="x" values="{x0 + w};{x0 + w};{x0};{x0}" keyTimes="{kt}" dur="{dur}" repeatCount="indefinite"/>'
                     f'<animate attributeName="width" values="0;0;{w};{w}" keyTimes="{kt}" dur="{dur}" repeatCount="indefinite"/></rect>')
    clip += '</clipPath>'
    # the spray point travels along each stripe; the wand comes in from the lower right
    pts, kts = [], []
    for i, (a, b, d) in enumerate(passes):
        cy = y0 + i * h + h / 2
        sx, ex = (x0, x0 + w) if d > 0 else (x0 + w, x0)
        pts += [f'{sx} {cy}', f'{ex} {cy}']
        kts += [a, b]
    pts.append(pts[-1]); kts.append(1)
    if kts[0] != 0:
        pts.insert(0, pts[0]); kts.insert(0, 0)
    move = (f'<animateTransform attributeName="transform" type="translate" values="{";".join(pts)}" '
            f'keyTimes="{";".join(f"{k:g}" for k in kts)}" dur="{dur}" repeatCount="indefinite"/>')
    fade = f'<animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.90;.93;1" dur="{dur}" repeatCount="indefinite"/>'
    wand = (f'<g>{move}{fade}'
            # fan of water hitting the slab
            '<path d="M14 -46 L-34 4 L34 4 Z" fill="#9fd8ff" opacity=".28"><animate attributeName="opacity" values=".18;.38;.18" dur="0.4s" repeatCount="indefinite"/></path>'
            '<g stroke="#cdeeff" stroke-width="2" stroke-linecap="round" opacity=".7">'
            '<path d="M14 -46 L-22 2" stroke-dasharray="5 7"><animate attributeName="stroke-dashoffset" values="0;-24" dur="0.4s" repeatCount="indefinite"/></path>'
            '<path d="M14 -46 L4 3" stroke-dasharray="5 7"><animate attributeName="stroke-dashoffset" values="0;-24" dur="0.4s" repeatCount="indefinite"/></path>'
            '<path d="M14 -46 L26 2" stroke-dasharray="5 7"><animate attributeName="stroke-dashoffset" values="0;-24" dur="0.4s" repeatCount="indefinite"/></path></g>'
            # spray tip, wand, trigger grip and hose
            '<rect x="8" y="-58" width="12" height="14" rx="2" fill="#e36b1e"/>'
            '<path d="M14 -58 L150 -170" stroke="#9a968f" stroke-width="6" stroke-linecap="round"/>'
            '<path d="M150 -170 L178 -150 L166 -128" stroke="#2a2b30" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
            '<path d="M172 -140 C 220 -100, 260 -40, 300 40" stroke="#4a4f5c" stroke-width="5" fill="none" stroke-linecap="round"/></g>')
    sparkles = ''.join(
        f'<path d="M{x} {y} l3 -9 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3z"><animate attributeName="opacity" '
        f'values="0;0;1;0;0" keyTimes="0;.90;.94;.98;1" dur="{dur}" begin="{i * 0.1:.2f}s" repeatCount="indefinite"/></path>'
        for i, (x, y) in enumerate([(200, 160), (330, 280), (470, 150), (600, 300), (420, 220)]))
    inner = (f'<rect width="800" height="450" fill="#0d1016"/><rect y="372" width="800" height="78" fill="#15161b"/>'
             f'<defs>{clip}</defs>'
             f'<g fill="#3d3b36">{slab}</g>{stains}{joints}'
             f'<g clip-path="url(#clW)"><g fill="#9b968c">{slab}</g>{joints.replace("#2a2925", "#7d786f")}</g>'
             f'{wand}<g fill="#fff">{sparkles}</g>')
    return art_wrap(inner, 'Animation of a pressure washer wand cleaning a stained concrete walkway in even passes', 'Clean and even')

def art_epoxy():
    dur = '8s'
    rnd = random.Random(5)
    flakes = ''.join(f'<circle cx="{rnd.uniform(120,680):.0f}" cy="{rnd.uniform(310,430):.0f}" r="{rnd.uniform(1.2,2.6):.1f}" fill="{rnd.choice(["#e36b1e","#f2efe9","#3a3a40","#8a8a92"])}"/>' for _ in range(160))
    floor = 'M0 450 L120 300 L680 300 L800 450 Z'
    inner = f'''<rect width="800" height="450" fill="#0d1016"/>
<rect x="120" y="60" width="560" height="240" fill="#15161b"/>
<g stroke="#23242b" stroke-width="2" fill="none"><rect x="150" y="90" width="500" height="180"/>{''.join(f'<line x1="{x}" y1="90" x2="{x}" y2="270"/>' for x in range(250,650,100))}</g>
<path d="{floor}" fill="#5c5c62"/>
<g stroke="#2b2b30" stroke-width="2" fill="none"><path d="M260 340 l30 25 l-14 30 l40 40"/><path d="M560 330 l-30 30 l10 34"/></g>
<defs><clipPath id="clE"><rect x="0" y="290" width="0" height="170"><animate attributeName="width" values="0;800;800;0" keyTimes="0;.6;.92;1" dur="{dur}" repeatCount="indefinite"/></rect></clipPath>
<linearGradient id="glE" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#26262c"/><stop offset=".5" stop-color="#3a3a42"/><stop offset="1" stop-color="#1c1c22"/></linearGradient></defs>
<g clip-path="url(#clE)"><path d="{floor}" fill="url(#glE)"/>{flakes}
<rect x="-200" y="300" width="70" height="150" fill="#fff" opacity=".13" transform="skewX(-30)"><animate attributeName="x" values="-200;900;-200" dur="4s" repeatCount="indefinite"/></rect></g>'''
    return art_wrap(inner, 'Animation of a garage floor receiving a glossy epoxy coating', 'Polished finish')

def art_paint():
    dur = '8s'
    wall = 'x="140" y="70" width="520" height="290"'
    detail = '<g stroke="#00000055" stroke-width="3" fill="none"><rect x="200" y="130" width="90" height="110"/><rect x="510" y="130" width="90" height="110"/><path d="M360 360 V220 h80 V360"/></g>'
    inner = f'''<rect width="800" height="450" fill="#0d1016"/><rect y="360" width="800" height="90" fill="#15161b"/>
<rect {wall} fill="#6f6252"/><g stroke="#8a7c68" stroke-width="2" opacity=".6"><path d="M170 100 l30 12"/><path d="M460 90 l40 18"/><path d="M330 300 l34 -10"/><path d="M590 300 l30 14"/></g>{detail}
<defs><clipPath id="clP"><rect x="130" y="60" width="0" height="310"><animate attributeName="width" values="0;540;540;0" keyTimes="0;.6;.92;1" dur="{dur}" repeatCount="indefinite"/></rect></clipPath></defs>
<g clip-path="url(#clP)"><rect {wall} fill="#26262d"/>{detail}<rect x="140" y="70" width="520" height="10" fill="#e36b1e" opacity=".85"/></g>
<g><animateTransform attributeName="transform" type="translate" values="130 0;670 0;670 0;130 0" keyTimes="0;.6;.92;1" dur="{dur}" repeatCount="indefinite"/>
<g><animateTransform attributeName="transform" additive="sum" type="translate" values="0 90;0 320;0 90" dur="1.6s" repeatCount="indefinite"/>
<rect x="-10" y="-14" width="52" height="28" rx="8" fill="#e36b1e"/><path d="M42 0 h16 v30" stroke="#b8b8c0" stroke-width="4" fill="none"/><rect x="52" y="30" width="12" height="40" rx="4" fill="#8a8a92"/></g></g>'''
    return art_wrap(inner, 'Animation of a wall being repainted', 'Trusted partner')

def art_land():
    rnd = random.Random(8)
    bushes = ''
    for i, (x, r) in enumerate([(130, 46), (250, 34), (560, 40), (690, 52), (430, 28)]):
        bushes += f'<g class="grow" style="--dl:{i*.5}s"><circle cx="{x}" cy="{370-r*.6:.0f}" r="{r}" fill="#1f5a2b"/><circle cx="{x-r*.5:.0f}" cy="{370-r*.3:.0f}" r="{r*.7:.0f}" fill="#2a7a3a"/><circle cx="{x+r*.5:.0f}" cy="{370-r*.3:.0f}" r="{r*.65:.0f}" fill="#34903f"/></g>'
    flowers = ''.join(f'<g class="grow" style="--dl:{1+i*.25}s"><circle cx="{x}" cy="352" r="6" fill="{c}"/><path d="M{x} 358 v14" stroke="#2a7a3a" stroke-width="2"/></g>' for i, (x, c) in enumerate([(190, '#ff8a3d'), (330, '#f2efe9'), (370, '#ffd9a0'), (500, '#ff8a3d'), (620, '#f2efe9')]))
    stones = ''.join(f'<ellipse class="grow" style="--dl:{.2+i*.2}s" cx="{400+ (i%2)*14}" cy="{445-i*13}" rx="{46-i*4}" ry="{9-i*.6:.1f}" fill="#3c3c44"/>' for i in range(5))
    inner = f'''<rect width="800" height="450" fill="#0d1016"/><rect y="372" width="800" height="78" fill="#13210f"/>
<g class="grow" style="--dl:.3s"><rect x="596" y="200" width="14" height="170" fill="#4a3a2a"/><circle cx="603" cy="180" r="62" fill="#1f5a2b"/><circle cx="570" cy="205" r="42" fill="#2a7a3a"/><circle cx="638" cy="200" r="46" fill="#34903f"/></g>
{bushes}{flowers}{stones}'''
    return art_wrap(inner, 'Animation of a garden growing in', 'Trusted partner')

def art_tree():
    canopy_over = ''.join(f'<circle cx="{x}" cy="{y}" r="{r}"/>' for x, y, r in [(400,150,90),(330,190,70),(470,190,72),(290,140,55),(510,140,58),(400,90,60),(350,230,50),(450,232,52)])
    canopy_trim = ''.join(f'<circle cx="{x}" cy="{y}" r="{r}"/>' for x, y, r in [(400,160,70),(340,195,52),(460,195,54)])
    inner = f'''<rect width="800" height="450" fill="#0d1016"/><rect y="372" width="800" height="78" fill="#13210f"/>
<g class="treeswing"><rect x="386" y="230" width="28" height="145" fill="#4a3a2a"/>
<g fill="#1f5a2b" stroke="#164420" stroke-width="2"><animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;.4;.55;.9;1" dur="8s" repeatCount="indefinite"/>{canopy_over}</g>
<g fill="#2a7a3a" stroke="#1f5a2b" stroke-width="2"><animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;.4;.55;.9;1" dur="8s" repeatCount="indefinite"/>{canopy_trim}</g></g>
{''.join(f'<g fill="#3a2c1f"><rect x="-14" y="-3" width="28" height="6" rx="3"><animateTransform attributeName="transform" type="translate" values="{x} 210;{x+dx} 380" keyTimes="0;1" dur="1.4s" begin="{i*.9+3:.1f}s;{i*.9+11:.1f}s" repeatCount="1" fill="freeze"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.8;1" dur="1.4s" begin="{i*.9+3:.1f}s;{i*.9+11:.1f}s"/></rect></g>' for i, (x, dx) in enumerate([(300, -40), (500, 50), (400, -10)]))}'''
    return art_wrap(inner, 'Animation of an overgrown tree being trimmed', 'Trusted partner')

def art_lights_placeholder():
    return ''

# --------------------------------------------------------------------------
# Light studio + seal partials
# --------------------------------------------------------------------------
def studio_html(big=False):
    return f'''<div class="stage" id="stage">
        <div class="stars" data-stars="34"></div>
        <svg class="house" id="demoHouse" role="img" aria-label="Interactive preview of permanent lights with customizable colors and patterns" preserveAspectRatio="xMidYMax meet"></svg>
        <div class="now"><span>Now showing&nbsp;<b id="studioNow"></b></span></div>
      </div>
      <div class="studio">
        <div><span class="lbl">Themes</span><div class="chips" id="themes" role="group" aria-label="Light themes"></div></div>
        <div class="ctl-row">
          <div><label class="lbl" for="pattern">Pattern</label><select id="pattern"></select></div>
          <div><label class="lbl" for="speed">Cadence <span id="speedVal">1.0x</span></label><input type="range" id="speed" min="0.3" max="3" step="0.1" value="1"></div>
        </div>
        <div><span class="lbl">Colors</span><div class="swatches"><input type="color" id="c0" aria-label="Color 1" value="#ffd9a0"><input type="color" id="c1" aria-label="Color 2" value="#ffd9a0"><input type="color" id="c2" aria-label="Color 3" value="#ffd9a0"></div></div>
        <div class="chips">
          <button class="chip" id="showBtn" type="button" aria-pressed="false">Auto-cycle themes</button>
          <button class="chip" id="dayBtn" type="button" aria-pressed="false">View by day</button>
          <a class="btn btn-primary" id="bookLook" href="#contact" style="padding:.55rem 1.1rem;font-size:.82rem" data-service="Permanent Lights">Book this look</a>
        </div>
        <p class="hint">Illustration for preview. Your installation is designed around your actual home, and colors, patterns and schedules are controlled from your phone.</p>
      </div>'''

def seal_html():
    poly = '380,120 620,120 720,520 280,520'
    cracks = 'M410 150 l18 60 l-14 40 l32 70 l-8 60 l30 70 M560 140 l-16 70 l22 50 l-12 80 l30 60 M330 330 l60 -14 l40 18 M600 400 l-70 10'
    rnd = random.Random(12)
    weeds = ''.join(f'<path d="M{x} {y} q3 -10 0 -16 M{x} {y} q-5 -8 -8 -12 M{x} {y} q6 -8 9 -13"/>' for x, y in [(428, 210), (414, 250), (546, 210), (534, 260), (390, 316), (600, 396)])
    stains = '<ellipse cx="470" cy="350" rx="60" ry="30" fill="#2a2a2e" opacity=".55"/><ellipse cx="560" cy="250" rx="40" ry="18" fill="#2a2a2e" opacity=".4"/><ellipse cx="420" cy="180" rx="30" ry="14" fill="#333338" opacity=".4"/>'
    return f'''<div class="art seal" id="seal">
        <div class="cap" id="sealStage">Before</div>
        <svg viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Animation of a driveway being cleaned, repaired and sealed">
          <defs>
            <clipPath id="cpDrive"><polygon points="{poly}"/></clipPath>
            <clipPath id="cpClean"><rect x="0" y="120" width="1000" height="0"/></clipPath>
            <clipPath id="cpRepair"><rect x="0" y="120" width="1000" height="0"/></clipPath>
            <clipPath id="cpSeal"><rect x="0" y="120" width="1000" height="0"/></clipPath>
            <linearGradient id="sheenS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".12"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient>
          </defs>
          <rect width="1000" height="560" fill="#0d1610"/>
          {grass_blades(3,0,1000,20,110,90,'#2c5a32',6,16)}
          <rect x="0" y="0" width="1000" height="120" fill="#16211a" opacity=".55"/>
          <g fill="#101014" stroke="#2b2b31" stroke-width="2"><rect x="290" y="0" width="420" height="120"/></g>
          <g stroke="#2b2b31" stroke-width="2" fill="none"><rect x="320" y="30" width="170" height="90"/><rect x="510" y="30" width="170" height="90"/>{''.join(f'<line x1="{x}" y1="30" x2="{x}" y2="120"/>' for x in (376, 433, 566, 623))}</g>
          <g clip-path="url(#cpDrive)">
            <rect x="0" y="120" width="1000" height="400" fill="#66666c"/>
            {stains}
            <g stroke="#1e1e21" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="{cracks}"/></g>
            <g stroke="#4f8a3a" stroke-width="2" fill="none" stroke-linecap="round">{weeds}</g>
            <g clip-path="url(#cpClean)"><rect x="0" y="120" width="1000" height="400" fill="#8b8b93"/><g stroke="#3a3a40" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="{cracks}"/></g></g>
            <g clip-path="url(#cpRepair)"><rect x="0" y="120" width="1000" height="400" fill="#7f7f87"/><g stroke="#9c9ca5" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".7"><path d="{cracks}"/></g></g>
            <g clip-path="url(#cpSeal)"><rect x="0" y="120" width="1000" height="400" fill="#0b0b0d"/><rect x="0" y="120" width="1000" height="400" fill="url(#sheenS)"/></g>
            <g id="barClean" opacity="0"><rect x="0" y="0" width="1000" height="8" fill="#7fd0ff" opacity=".9"/><rect x="0" y="-6" width="1000" height="20" fill="#7fd0ff" opacity=".18"/></g>
            <g id="barRepair" opacity="0"><rect x="0" y="0" width="1000" height="8" fill="#ffd9a0" opacity=".9"/><rect x="0" y="-6" width="1000" height="20" fill="#ffd9a0" opacity=".18"/></g>
            <g id="barSeal" opacity="0"><rect x="0" y="0" width="1000" height="8" fill="#e36b1e"/><rect x="0" y="-8" width="1000" height="24" fill="#e36b1e" opacity=".25"/></g>
          </g>
          <polygon points="{poly}" fill="none" stroke="#2f2f36" stroke-width="2"/>
          <rect x="0" y="520" width="1000" height="40" fill="#16161a"/><rect x="0" y="518" width="1000" height="4" fill="#3a3a42"/>
          <g stroke="#3a3a42" stroke-width="3" stroke-dasharray="26 22">
            <line x1="0" y1="540" x2="1000" y2="540"/></g>
        </svg>
      </div>
      <div class="scrub">
        <input type="range" id="sealRange" min="0" max="100" value="0" aria-label="Scrub through the sealing process">
        <div class="stepchips"><button class="chip" type="button" aria-pressed="false">1 &middot; Clean</button><button class="chip" type="button" aria-pressed="false">2 &middot; Repair</button><button class="chip" type="button" aria-pressed="false">3 &middot; Seal</button></div>
        <p class="hint">Illustration for preview. Drag to scrub through the process.</p>
      </div>'''

# --------------------------------------------------------------------------
# Pages
# --------------------------------------------------------------------------
def write(path, content):
    full = os.path.join(OUT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, 'w', encoding='utf-8', newline='\n') as f:
        f.write(content)

def more_services_grid(r, exclude=()):
    out = '<div class="grid6">'
    n = 0
    order = ['permanent-lights', 'driveway-sealing', 'junk-removal', 'power-washing', 'painting', 'landscaping', 'tree-service']
    shared = {}
    for s in sorted(SERVICES, key=lambda x: order.index(x['slug']) if x['slug'] in order else len(order)):
        if s['slug'] in exclude: continue
        tag = '<span class="pill in">In-house</span>' if s['inhouse'] else '<span class="pill pt">Trusted partner</span>'
        nm, sh = shared.get(s['slug'], (s['name'], s['short']))
        out += f'<a class="mini rv d{n%3}" href="{r}{s["slug"]}/">{tag}<h3>{esc(nm)}</h3><p>{esc(sh)}</p><span class="go">Learn more &rarr;</span></a>'
        n += 1
    return out + '</div>'

def town_chips():
    return '<div class="towns">' + ''.join(f'<span>{t}, {STATE_ABBR[st]}</span>' for st, ts in TOWNS.items() for t in ts) + '</div>'

def post_card(p, prefix, i=0):
    sp = p['service_page'].strip('/')
    pill = esc(SVC[sp]['name']) if sp in SVC else 'Exterior care'
    return (f'<a class="mini rv d{i%3}" href="{prefix}{p["slug"]}/"><span class="pill in">{pill}</span>'
            f'<h3>{esc(p["title"])}</h3><p>{esc(p["meta_description"])}</p><span class="post-meta">{fmt_date(p["date"])}</span><span class="go">Read more &rarr;</span></a>')

def blog_strip(prefix, service=None, exclude=None, limit=3, alt=False, heading='From the blog'):
    """Internal links to posts. With service set, only posts for that service are shown."""
    posts = [p for p in load_posts() if p['slug'] != exclude]
    if service not in RETIRED:  # strips on active pages skip posts about retired services
        posts = [p for p in posts if p['service_page'].strip('/') not in RETIRED]
    if service:
        posts = [p for p in posts if p['service_page'].strip('/') == service]
    posts = posts[:limit]
    if not posts: return ''
    cards = ''.join(post_card(p, prefix, i) for i, p in enumerate(posts))
    return (f'<section class="sec{" alt" if alt else ""}"><div class="wrap"><div class="eyebrow rv">Read more</div>'
            f'<h2 class="rv d1">{heading}</h2><div class="grid6 postlist">{cards}</div></div></section>')

def build_home():
    r = ''
    page = dict(title='Junk Removal, Driveway Sealing & Lights in Dubuque, IA | GBG',
        desc='Junk removal, driveway sealing and permanent roofline lights in Dubuque, Iowa and within 30 miles. See your price online in about a minute.',
        path='', extra_head=hero_head(r) + quote_head(r), schema=[business_ld(True),
            {"@context": "https://schema.org", "@type": "WebSite", "@id": BASE + "/#website", "url": BASE + "/", "name": "GBG Dubuque", "publisher": {"@id": BASE + "/#business"}},
            faq_ld(HOME_FAQ),
            {"@context": "https://schema.org", "@type": "ItemList", "name": "GBG Dubuque services",
             "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": sv['name'], "url": url(sv['slug'] + '/')} for i, sv in enumerate(SERVICES)]}])
    h = head(page, r) + svg_defs() + nav(r)
    h += f'''<main id="main">
<section class="film" id="film" aria-label="What GBG does, in one day at one house">
  <div class="fstage" id="top">
    <canvas id="scene" aria-hidden="true"></canvas>
    <div class="scrim" aria-hidden="true"></div>
    <div class="veil" id="veil" aria-hidden="true"></div>
    <div class="bars" aria-hidden="true"><i></i><i></i></div>
    <div class="shot s0 on" data-shot="0">
      <div class="eyebrow">Dubuque, Iowa and 30 miles around</div>
      <h1>Clear it.<br>Seal it.<br><em>Light it.</em></h1>
      <p class="sub">Junk removal, driveway sealing and permanent lights for Dubuque homes. One house, one day. Scroll and watch it happen.</p>
      <div class="cta"><a class="btn btn-primary" href="#quote">Get a price in about a minute</a><a class="btn btn-ghost" href="#film" data-tour>Watch the day</a></div>
    </div>
    <div class="shot s1" data-shot="1">
      <div class="eyebrow"><b>01</b> Junk Removal</div>
      <h2>Gone in <em>one trip.</em></h2>
      <p class="sub">Furniture, appliances, garage and basement cleanouts. You get the price before we load anything, then we carry it out and haul it away.</p>
      <div class="cta"><a class="btn btn-primary" href="junk-removal/#quote">Price my junk removal</a></div>
    </div>
    <div class="shot s2" data-shot="2">
      <div class="eyebrow"><b>02</b> Driveway Sealing</div>
      <h2>The finish that <em>frames the house.</em></h2>
      <p class="sub">Cleaned, edged, cracks filled, then two coats to a deep, even black. It protects the asphalt through an Iowa winter and makes the whole front of the house look new.</p>
      <div class="cta"><a class="btn btn-primary" href="driveway-sealing/#quote">Price my driveway</a></div>
    </div>
    <div class="shot s3" data-shot="3">
      <div class="eyebrow"><b>03</b> Permanent Lights</div>
      <h2>Any color. <em>Any night.</em></h2>
      <p class="sub">A clean line of light along the roofline that disappears by day. Run it from your phone. Try a look:</p>
      <div class="chips" id="chips" role="group" aria-label="Light colors"></div>
      <div class="cta"><a class="btn btn-primary" href="permanent-lights/#quote">Price my lights</a></div>
    </div>
    <div class="shot s4" data-shot="4">
      <div class="eyebrow">That is the whole day</div>
      <h2>Your place <em>is next.</em></h2>
      <p class="sub">Pick a service, answer a few questions and see your price range right on the page. No phone call needed to get a number.</p>
      <p class="note">Like the pond, the fire pit and the beds? Landscaping, painting and tree work are done by trusted local partners. We make the introduction and walk the finished job with you. <a href="landscaping/">See landscaping</a></p>
      <div class="cta"><a class="btn btn-primary" href="#quote">Get my price</a><a class="btn btn-ghost" href="tel:{PHONE_TEL}">Call {PHONE_DISPLAY}</a></div>
    </div>
    <ol class="rail" id="rail" aria-label="Chapters">
      <li><button data-go="0.25"><i></i><span>Clear it</span></button></li>
      <li><button data-go="0.5"><i></i><span>Seal it</span></button></li>
      <li><button data-go="0.8"><i></i><span>Light it</span></button></li>
    </ol>
    <div class="clock" aria-hidden="true"><span id="clock">9:00 AM</span></div>
    <div class="cue" id="cue" aria-hidden="true"><span>Scroll</span><i></i></div>
  </div>
</section>
<script type="module" src="assets/hero.js?v={HERO_V}"></script>
{quote_html(None, 'Your price, in about a minute.')}

<section class="sec" id="services">
  <div class="wrap">
    <div class="eyebrow rv">What we do best</div>
    <h2 class="rv d1">Three things. Done right.</h2>
    <p class="lead rv d2">Junk removal, driveway sealing and permanent lights are the work we do ourselves, start to finish.</p>
    <div class="two three">
      <a href="junk-removal/" class="card c3 rv"><div class="haul" aria-hidden="true"><i></i><i></i><i></i></div><span class="num">01</span><h3>Junk Removal</h3><p>Furniture, appliances and cleanouts. Priced before we load, carried out and gone in one trip.</p><span class="more">See junk removal &rarr;</span></a>
      <a href="driveway-sealing/" class="card c2 rv d1"><div class="seal-line" aria-hidden="true"><i></i></div><span class="num">02</span><h3>Driveway Sealing</h3><p>Cleaned, repaired and sealed to a deep, even finish that protects your driveway and frames your home.</p><span class="more">See driveway sealing &rarr;</span></a>
      <a href="permanent-lights/" class="card c1 rv d2"><div class="dots" aria-hidden="true"></div><span class="num">03</span><h3>Permanent Lights</h3><p>Custom-fit architectural lighting that traces your roofline. Installed once, on every night of the year.</p><span class="more">See permanent lights &rarr;</span></a>
    </div>
  </div>
</section>

<section class="sec alt" id="junk">
  <div class="wrap split">
    <div>
      <div class="eyebrow rv">01 &middot; Junk Removal</div>
      <h2 class="rv d1">Gone in one trip.</h2>
      <p class="lead rv d2">The couch nobody wants to carry. The old fridge in the garage. The basement you have been meaning to clear. Send a few photos, get the price, and we load it, haul it and leave the space swept.</p>
      <div class="steps rv d2">
        <div class="step"><b>Send photos</b><span>Text or upload a few shots. We quote from what we can see.</span></div>
        <div class="step"><b>Agree the price</b><span>You get the number before anyone shows up.</span></div>
        <div class="step"><b>We load and go</b><span>We carry it out, sweep up and haul it away.</span></div>
      </div>
      <div class="cta-row rv d3"><a href="junk-removal/" class="btn btn-ghost">Junk removal details</a><a href="junk-removal/#quote" class="btn btn-primary">Get a junk removal price</a></div>
    </div>
    <div class="rv d1">{art_junk()}</div>
  </div>
</section>

<section class="sec" id="driveway">
  <div class="wrap split flip">
    <div class="rv d1">{seal_html()}</div>
    <div>
      <div class="eyebrow rv">02 &middot; Driveway Sealing</div>
      <h2 class="rv d1">The finish that frames the house.</h2>
      <p class="lead rv d2">A driveway is the first thing people see. We restore it to a deep, uniform finish that protects the surface through Iowa winters and sharpens the whole property.</p>
      <div class="steps rv d2">
        <div class="step"><b>Clean</b><span>Deep clean to remove dirt, oil and growth.</span></div>
        <div class="step"><b>Repair</b><span>Cracks filled before anything is sealed.</span></div>
        <div class="step"><b>Seal</b><span>Even coat, clean edges, no missed corners.</span></div>
      </div>
      <div class="cta-row rv d3"><a href="driveway-sealing/" class="btn btn-ghost">Driveway sealing details</a><a href="driveway-sealing/#quote" class="btn btn-primary">Get a sealing price</a></div>
    </div>
  </div>
</section>

<section class="sec alt" id="lights">
  <div class="wrap split">
    <div>
      <div class="eyebrow rv">03 &middot; Permanent Lights</div>
      <h2 class="rv d1">Any color. Any pattern. Any night.</h2>
      <p class="lead rv d2">A clean line of light along your eaves and gables that disappears by day. Then it goes to work: warm white on a quiet Tuesday, holiday colors in December, your team’s colors on game day.</p>
      <ul class="ticks rv d2">
        <li>Custom-fit to your home’s exact roofline</li>
        <li>Themes, patterns, speed and colors, controlled from your phone</li>
        <li>Blends into the trim during the day</li>
        <li>One install replaces every seasonal light job</li>
      </ul>
      <p class="rv d3"><a href="permanent-lights/" class="btn btn-ghost">Permanent lighting details</a></p>
    </div>
    <div class="rv d1">{studio_html()}</div>
  </div>
</section>

<section class="sec" id="more">
  <div class="wrap">
    <div class="eyebrow rv">Beyond the big three</div>
    <h2 class="rv d1">The rest of the exterior.</h2>
    <p class="lead rv d2">Power washing is ours too. For painting, landscaping and tree work, we introduce you to trusted local partners and walk the finished job with you.</p>
    {more_services_grid(r)}
  </div>
</section>

<section class="sec alt" id="areas">
  <div class="wrap">
    <div class="eyebrow rv">Service area</div>
    <h2 class="rv d1">Dubuque and everywhere within 30 miles.</h2>
    <p class="lead rv d2">We serve the whole tri-state neighborhood: eastern Iowa, northwest Illinois and southwest Wisconsin.</p>
    <div class="rv d2">{town_chips()}</div>
    <p style="margin-top:1.6rem" class="rv d3"><a class="btn btn-ghost" href="service-areas/">See all service areas</a></p>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="eyebrow rv">The GBG standard</div>
    <h2 class="rv d1">Locally owned. Built in North Dubuque.</h2>
    <div class="trio">
      <div class="rv"><div class="k">I</div><h3>One point of contact</h3><p>On the work we do ourselves, you talk to the same people from the first call to the last day, not a call center.</p></div>
      <div class="rv d1"><div class="k">II</div><h3>Quality first</h3><p>We would rather do fewer jobs beautifully than many jobs quickly. Your home is not a volume game.</p></div>
      <div class="rv d2"><div class="k">III</div><h3>Plain quotes</h3><p>Clear scope, clear price, no pressure. If we are not the right fit, we will say so.</p></div>
    </div>
  </div>
</section>

<section class="sec alt">
  <div class="wrap"><div style="text-align:center"><div class="eyebrow rv">Questions</div><h2 class="rv d1">Good to know.</h2></div>{faq_html(HOME_FAQ)}</div>
</section>

{blog_strip('blog/', alt=False, heading='Plain advice for Dubuque homeowners.')}
{contact_section()}
</main>
''' + sticky(r) + footer(r)
    write('index.html', h)

# Services with the instant quote calculator (assets/quote.js + quote.css). Junk removal first, 2026-12-03.
QUOTE_SERVICES = ['junk-removal', 'driveway-sealing', 'power-washing', 'permanent-lights']  # sealing, lights, power washing added 2026-12-03
QUOTE_V = '6'
HERO_V = '10'   # bump after running sync_hero.py
HERO_ACT = {'junk-removal': 'junk', 'driveway-sealing': 'seal', 'permanent-lights': 'lights'}   # service pages that open on one act of the film

def hero_head(r):
    return (f'<link rel="stylesheet" href="{r}assets/hero.css?v={HERO_V}">\n'
            '<link rel="modulepreload" href="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js" crossorigin>')

def quote_head(r):
    return (f'<link rel="stylesheet" href="{r}assets/quote.css?v={QUOTE_V}">'
            f'<script src="{r}assets/quote.js?v={QUOTE_V}" defer></script>')

def quote_html(s=None, heading=None, htag='h2'):
    """Static markup for the calculator. The form lives in the HTML so Netlify Forms detects it (form name: quote).
    assets/quote.js fills in each service's questions; the picker lets a visitor switch services."""
    slug = s['slug'] if s else QUOTE_SERVICES[0]
    hstyle = ' style="font-size:clamp(2.3rem,5vw,4rem);margin:.5rem 0 1.1rem"' if htag == 'h1' else ''
    h2 = heading or ('Your ' + s['name'].lower() + ' price, in about a minute.' if s else 'Your price, in about a minute.')
    opts = ''.join(f'<option value="{q}"{" selected" if q == slug else ""}>{esc(SVC[q]["name"])}</option>' for q in QUOTE_SERVICES)
    return f"""<section class="sec q-sec" id="quote">
  <div class="wrap" style="text-align:center">
    <div class="eyebrow rv">Instant price</div>
    <{htag} class="rv d1"{hstyle}>{esc(h2)}</{htag}>
    <p class="lead rv d2" style="margin:0 auto">Answer a few quick questions. You see your price now, and we confirm it before any work starts.</p>
    <div class="q-box" id="gbgQuote" data-service="{slug}">
      <div class="q-progress" aria-hidden="true"><i class="on"></i><i></i><i></i><i></i></div>
      <div class="q-svc" id="qSvcRow">
        <label for="qSvc">What do you need priced?</label>
        <select id="qSvc" autocomplete="off">{opts}</select>
      </div>
      <div id="q1">
        <div class="q-step-tag">Step 1 of 3</div>
        <div class="q-h" id="q1h"></div>
        <p class="q-sub" id="q1s"></p>
        <div id="q1body"></div>
        <div class="q-meter"><div id="qMeterSvg" style="width:140px;flex-shrink:0"></div><span><b id="qMeterT"></b><span id="qMeterS"></span></span></div>
        <div class="q-note bad q-hidden" id="qNote1"></div>
        <div class="q-btns"><button type="button" class="q-btn" id="qTo2" disabled>Next</button></div>
      </div>
      <div id="q2" class="q-hidden">
        <div class="q-step-tag">Step 2 of 3</div>
        <div class="q-h" id="q2h"></div>
        <p class="q-sub" id="q2s"></p>
        <div id="q2body"></div>
        <label class="q-label" for="qTown">Town</label>
        <select id="qTown"></select>
        <div class="q-note warn q-hidden" id="qTownNote">That may be outside our usual area. Send it anyway and we will confirm we can make the trip.</div>
        <div class="q-btns"><button type="button" class="q-btn ghost" id="qBack1">Back</button><button type="button" class="q-btn" id="qTo3">See my price</button></div>
      </div>
      <div id="q3" class="q-hidden">
        <div class="q-step-tag">Step 3 of 3</div>
        <div class="q-price"><div class="n" id="qPriceN"></div><div class="s" id="qPriceS"></div></div>
        <div class="q-lines" id="qLines"></div>
        <div id="qExtra"></div>
        <div class="q-note info" id="qPromise"></div>
        <div class="q-h" style="margin-top:20px">Lock it in</div>
        <p class="q-sub">Send it to us and we will text or call to confirm and schedule.</p>
        <form id="qForm" name="quote" method="POST" data-netlify="true" netlify-honeypot="bot-field" enctype="multipart/form-data" novalidate>
          <input type="hidden" name="form-name" value="quote">
          <p class="q-hidden"><label>Leave this empty <input name="bot-field"></label></p>
          <input type="hidden" name="service" id="qFService" value="{esc(SVC[slug]['name'])}">
          <input type="hidden" name="quote_price" id="qFPrice">
          <input type="hidden" name="priority" id="qFPriority">
          <input type="hidden" name="town" id="qFTown">
          <input type="hidden" name="quote_details" id="qFDetails">
          <div class="q-row">
            <div><label class="q-label" for="qName">Name</label><input type="text" name="name" id="qName" autocomplete="name"></div>
            <div><label class="q-label" for="qPhone">Phone</label><input type="tel" name="phone" id="qPhone" autocomplete="tel"></div>
          </div>
          <div class="q-row">
            <div><label class="q-label" for="qEmail">Email <i>(optional)</i></label><input type="email" name="email" id="qEmail" autocomplete="email"></div>
            <div><label class="q-label" for="qAddr">Address <i>(optional)</i></label><input type="text" name="address" id="qAddr" autocomplete="street-address"></div>
          </div>
          <label class="q-label" for="qPhoto" id="qPhotoLabel">A photo <i>(optional, gets you a confirmed price fastest)</i></label>
          <input type="file" name="photo" id="qPhoto" accept="image/*">
          <label class="q-label" for="qNotes">Anything we should know? <i>(optional)</i></label>
          <textarea name="notes" id="qNotes"></textarea>
          <label class="q-chk on" style="margin-top:12px"><input type="checkbox" id="qText" name="ok_to_text" value="yes" checked><span>OK to text me about this quote</span></label>
          <div class="q-err q-hidden" id="qErr"></div>
          <div class="q-btns"><button type="button" class="q-btn ghost" id="qBack2">Back</button><button type="submit" class="q-btn" id="qSend">Send my quote</button></div>
          <div class="q-fine">No spam. Your info is only used for this job. More photos? Text them to {PHONE_DISPLAY}.</div>
        </form>
      </div>
      <div id="q4" class="q-hidden">
        <div class="q-step-tag">Sent</div>
        <div class="q-h">Got it, <span id="qDoneName"></span>.</div>
        <div class="q-price"><div class="n" id="qDonePrice"></div><div class="s">Your quoted price</div></div>
        <div class="q-note info">Next, we look at what you sent and text or call you to confirm the price and a time. Nothing is booked until you say yes.</div>
        <div id="qDonePreview"></div>
        <div class="q-btns"><button type="button" class="q-btn ghost" id="qRestart">Start a new quote</button></div>
      </div>
    </div>
  </div>
</section>"""

def build_privacy():
    """Privacy policy and terms. Plain language; to be reviewed by the lawyer before launch (task #19)."""
    r = '../'
    page = dict(title='Privacy and Terms | GBG Dubuque', desc='How GBG Dubuque handles the information you send us, and the terms for our quotes and website.',
                path='privacy/', schema=[business_ld(False)])
    sec = lambda h, ps: f'<h2>{h}</h2>' + ''.join(f'<p>{x}</p>' for x in ps)
    body = (
        sec('What we collect', [
            'When you use our price calculator, estimate form or careers form, you send us what you type in: your name, phone number, email, address or town, the details of the job, any notes, and any photo you attach.',
            'When you call our business line, our phone system may record a summary of the call so we can call you back.',
            'Our website does not use advertising trackers or sell anything about your visit. Our hosting providers keep standard technical logs, such as the pages requested and the time.']) +
        sec('How we use it', [
            'We use your information to answer your request: to confirm a price, schedule work, call or text you about the job, and follow up on a quote. If you check the box that it is OK to text you, we text you about that quote.',
            'If you give us an email, we send you a copy of your quote. We do not add you to a marketing list without asking.']) +
        sec('Who else handles it', [
            'We use a few services to run the business: our website host and form service (Netlify), our cloud and email provider (Cloudflare), and the email and document tools our team uses. They store or deliver your information for us and are not allowed to use it for anything else.',
            'If you ask about painting, landscaping or tree work, we may share your name, contact details and job details with the trusted local partner who does that work, so they can reach you.',
            'We do not sell or rent your information to anyone.']) +
        sec('How long we keep it', [
            'We keep job and contact records as long as we need them to serve you, handle warranties and keep basic business records. Ask us and we will delete your information unless we need to keep it for a job in progress or the law requires it.']) +
        sec('Your choices', [
            f'Ask us what we have, correct it, or have it deleted by calling or texting <a href="tel:{PHONE_TEL}">{PHONE_DISPLAY}</a>. Reply STOP to any text to stop texts.']) +
        sec('Quotes and pricing', [
            'Prices from our calculator and website are estimates based on what you enter. We confirm the exact price from your photos or on site before any work starts. If the job would cost more than the estimate, we tell you first and you decide. Nothing is booked until you say yes.',
            'Scheduling depends on weather and safety. Some services, like sealing and power washing, can only be done in suitable weather.']) +
        sec('Partner services', [
            'Painting, landscaping and tree work are performed by independent local businesses. GBG makes the introduction, and the partner is responsible for their own work, scheduling, pricing and guarantees.']) +
        sec('Website use', [
            'The content and designs on this site belong to GBG Dubuque. Please do not copy them for commercial use. We work to keep the site accurate, but details can change, and the price we confirm with you is the one that counts.']) +
        sec('Changes and contact', [
            f'We may update this page as the business grows. The date below shows the latest version. Questions? Call or text <a href="tel:{PHONE_TEL}">{PHONE_DISPLAY}</a>.',
            'Last updated December 2026.']))
    h = head(page, r) + svg_defs() + nav(r)
    h += f'''<main id="main">
<header class="phero"><div class="wrap">
  <div class="crumbs rv"><a href="../">Home</a><span>/</span>Privacy and terms</div>
  <div class="eyebrow rv">The fine print, in plain words</div>
  <h1 class="rv d1">Privacy<br><em>and terms.</em></h1>
  <p class="lead rv d2">What happens to the information you send us, and how our quotes work.</p>
</div></header>
<section class="sec"><div class="wrap"><div class="prose post-body">{body}</div></div></section>
</main>
''' + footer(r)
    write('privacy/index.html', h)

def build_quote():
    """One page with the calculator and the service picker. The site's main call to action points here."""
    r = '../'
    page = dict(title='Get an Instant Price | GBG Dubuque', desc='Instant prices for junk removal, driveway sealing and permanent lights in Dubuque, Iowa and nearby towns. See your number now, confirmed before any work starts.',
                path='quote/', schema=[business_ld(False)], noindex=True, extra_head=quote_head(r))
    others = ', '.join(esc(SVC[x]['name'].lower()) for x in [s['slug'] for s in SERVICES] if x not in QUOTE_SERVICES)
    h = head(page, r) + svg_defs() + nav(r)
    h += f'''<main id="main">
{quote_html(None, 'Pick a service. See your price.', 'h1')}
<section class="sec alt"><div class="wrap" style="text-align:center">
  <div class="eyebrow rv">Something else?</div>
  <h2 class="rv d1">Need {others}?</h2>
  <p class="lead rv d2" style="margin:0 auto">Those are priced after a quick look. Send a request and we will set up a free estimate.</p>
  <p class="rv d3" style="margin-top:1.4rem"><a class="btn btn-primary" href="#contact">Request an estimate</a> <a class="btn btn-ghost" href="tel:{PHONE_TEL}">Call {PHONE_DISPLAY}</a></p>
</div></section>
{contact_section('Not sure yet')}
</main>
''' + footer(r)
    write('quote/index.html', h)

def build_service(s):
    r = '../'
    others = [x for x in SERVICES if x['slug'] != s['slug']]
    has_quote = s['slug'] in QUOTE_SERVICES
    page = dict(title=s['title'], desc=s['desc'], path=s['slug'] + '/', main=url(s['slug'] + '/') + '#service',
        noindex=s['slug'] in RETIRED,
        extra_head=(hero_head(r) if s['slug'] in HERO_ACT else '') + (quote_head(r) if has_quote else ''),
        schema=[business_ld(False), service_ld(s), faq_ld(s['faqs']),
                crumbs_ld([('Home', url()), (s['name'], url(s['slug'] + '/'))])])
    if s['art'] == 'lights':
        art = f'<div class="rv d1">{studio_html()}</div>'
        art_block = art
    elif s['art'] == 'seal':
        art_block = f'<div class="rv d1">{seal_html()}</div>'
    else:
        art_block = '<div class="rv d1">' + globals()['art_' + s['art']]() + '</div>'
    tag = 'In-house service' if s['inhouse'] else 'Trusted partner service'
    bullets = ''.join(f'<li>{esc(b)}</li>' for b in s['bullets'])
    steps = ''.join(f'<div class="step"><b>{esc(a)}</b><span>{esc(b)}</span></div>' for a, b in s['steps'])
    related = ''.join(f'<a class="mini" href="../{o["slug"]}/"><span class="pill {"in" if o["inhouse"] else "pt"}">{"In-house" if o["inhouse"] else "Trusted partner"}</span><h3>{esc(o["name"])}</h3><p>{esc(o["short"])}</p><span class="go">Learn more &rarr;</span></a>' for o in others[:3])
    know = KNOW[s['slug']]
    area_line = ', '.join(f'{t}' for t in ['Dubuque', 'Asbury', 'Peosta', 'Epworth', 'East Dubuque', 'Galena', 'Dyersville', 'Cuba City', 'Platteville'])

    act = HERO_ACT.get(s['slug'])
    cta = ('<a class="btn btn-primary" href="#quote">Get my price</a>' if has_quote else f'<a class="btn btn-primary" href="#contact" data-service="{esc(s["name"])}">Get a free estimate</a>')
    if act:
        chips = '<div class="chips" id="chips" role="group" aria-label="Light colors"></div>' if act == 'lights' else ''
        hero_block = f'''<section class="film" id="film" data-act="{act}" aria-label="{esc(s['name'])} in Dubuque, shown at one house">
  <div class="fstage" id="top">
    <canvas id="scene" aria-hidden="true"></canvas>
    <div class="scrim" aria-hidden="true"></div>
    <div class="veil" id="veil" aria-hidden="true"></div>
    <div class="bars" aria-hidden="true"><i></i><i></i></div>
    <div class="shot s0 on" data-shot="0">
      <div class="crumbs"><a href="../">Home</a><span>/</span>{esc(s['name'])}</div>
      <div class="eyebrow">{tag} &middot; Dubuque, Iowa</div>
      <h1>{esc(s['h1a'])}<br><em>{esc(s['h1b'])}</em></h1>
      <p class="sub">{esc(s['lead'])}</p>
      {chips}
      <div class="cta">{cta}<a class="btn btn-ghost" href="#film" data-tour>Watch it happen</a></div>
    </div>
    <div class="clock" aria-hidden="true"><span id="clock"></span></div>
    <div class="cue" id="cue" aria-hidden="true"><span>Scroll</span><i></i></div>
  </div>
</section>
<script type="module" src="../assets/hero.js?v={HERO_V}"></script>'''
        if act == 'lights':
            hero_block += f'''
<section class="sec alt" id="studio">
  <div class="wrap split">
    <div>
      <div class="eyebrow rv">Design studio</div>
      <h2 class="rv d1">Try your own colors.</h2>
      <p class="lead rv d2">Pick a theme, change the pattern and speed, or build your own palette. This is the same control you get from your phone once the lights are up.</p>
    </div>
    {art_block}
  </div>
</section>'''
    else:
        hero_block = f'''<header class="phero">
  <div class="wrap grid">
    <div>
      <div class="crumbs rv"><a href="../">Home</a><span>/</span>{esc(s['name'])}</div>
      <div class="eyebrow rv">{tag} &middot; Dubuque, Iowa</div>
      <h1 class="rv d1">{esc(s['h1a'])}<br><em>{esc(s['h1b'])}</em></h1>
      <p class="lead rv d2">{esc(s['lead'])}</p>
      <div class="cta rv d3">{'<a class="btn btn-primary" href="#quote">Get my price</a>' if has_quote else f'<a class="btn btn-primary" href="#contact" data-service="{esc(s["name"])}">Get a free estimate</a>'}<a class="btn btn-ghost" href="tel:{PHONE_TEL}">Call {PHONE_DISPLAY}</a></div>
    </div>
    {art_block}
  </div>
</header>'''
    h = head(page, r) + svg_defs() + nav(r)
    h += f'''<main id="main">
{hero_block}
{quote_html(s) if has_quote else ''}

<section class="sec alt">
  <div class="wrap split">
    <div>
      <div class="eyebrow rv">What you get</div>
      <h2 class="rv d1">{esc(s['name'])} in Dubuque, done properly.</h2>
      <ul class="ticks rv d2">{bullets}</ul>
    </div>
    <div>
      <div class="eyebrow rv">How it works</div>
      <div class="steps rv d1" style="margin-top:1rem">{steps}</div>
      <p class="rv d2" style="margin-top:1.8rem;color:#b0aba2;max-width:34rem">We serve {area_line} and other communities within roughly 30 miles of Dubuque. <a href="../service-areas/" style="color:var(--accent-hi)">See all service areas</a>.</p>
    </div>
  </div>
</section>

<section class="sec">
  <div class="wrap"><div class="prose post-body"><div class="eyebrow rv">Good to know</div><h2 class="rv d1">{esc(know[0])}</h2>{''.join('<p>' + _inline(t, r) + '</p>' for t in know[1])}</div></div>
</section>

<section class="sec alt">
  <div class="wrap"><div style="text-align:center"><div class="eyebrow rv">Questions</div><h2 class="rv d1">{esc(s['name'])}, answered.</h2></div>{faq_html(s['faqs'])}</div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="eyebrow rv">Also from GBG</div>
    <h2 class="rv d1">One team for the whole exterior.</h2>
    <div class="grid6" style="grid-template-columns:repeat(3,1fr)">{related}</div>
  </div>
</section>

{blog_strip('../blog/', service=s['slug'], alt=True, heading=esc(s['name']) + ': from the blog')}
{contact_section(s['name'])}
</main>
''' + sticky(r) + footer(r)
    write(s['slug'] + '/index.html', h)

def build_areas():
    r = '../'
    title = 'Service Areas: Dubuque, IA and Nearby Towns | GBG Dubuque'
    desc = 'GBG Dubuque serves Dubuque, Iowa and communities within about 30 miles across eastern Iowa, northwest Illinois and southwest Wisconsin. Find your town.'
    page = dict(title=title, desc=desc, path='service-areas/', page_type='CollectionPage',
                schema=[business_ld(True), crumbs_ld([('Home', url()), ('Service areas', url('service-areas/'))])])
    blurbs = {
        'Iowa': 'Home base. We are in North Dubuque and reach the whole Dubuque County area, plus nearby Delaware and Jackson County communities.',
        'Illinois': 'Just across the river. East Dubuque, Galena and the Jo Daviess County communities are a short drive for our crews.',
        'Wisconsin': 'Southwest Wisconsin is well within reach, from Hazel Green and Cuba City down toward Platteville.',
    }
    cards = ''
    for st, ts in TOWNS.items():
        chips = ''.join(f'<span>{t}, {STATE_ABBR[st]}</span>' for t in ts)
        cards += f'<div class="mini rv"><h3>{st}</h3><p>{blurbs[st]}</p><div class="towns">{chips}</div></div>'
    svcs = ''.join(f'<li><a href="../{s["slug"]}/" style="color:var(--accent-hi)">{esc(s["name"])} in Dubuque</a></li>' for s in SERVICES)
    h = head(page, r) + svg_defs() + nav(r)
    h += f'''<main id="main">
<header class="phero"><div class="wrap">
  <div class="crumbs rv"><a href="../">Home</a><span>/</span>Service areas</div>
  <div class="eyebrow rv">Within about 30 miles of Dubuque</div>
  <h1 class="rv d1">Service areas,<br><em>across the tri-state.</em></h1>
  <p class="lead rv d2">GBG Dubuque serves Dubuque, Iowa and the surrounding communities in eastern Iowa, northwest Illinois and southwest Wisconsin. Do not see your town? Call us. If we can reach you, we will.</p>
  <div class="cta rv d3"><a class="btn btn-primary" href="#contact">Request an estimate</a><a class="btn btn-ghost" href="tel:{PHONE_TEL}">Call {PHONE_DISPLAY}</a></div>
</div></header>
<section class="sec alt"><div class="wrap"><div class="areas-grid">{cards}</div></div></section>
<section class="sec"><div class="wrap split">
  <div><div class="eyebrow rv">What we do in every one of these towns</div><h2 class="rv d1">The same standard, wherever you live.</h2>
  <p class="lead rv d2">Junk removal, driveway sealing and permanent lighting are the work we do ourselves, with trusted partners for the rest of the exterior.</p></div>
  <ul class="ticks rv d1">{svcs}</ul>
</div></section>
{contact_section('Not sure yet', 'Tell us where you are.')}
</main>
''' + sticky(r) + footer(r)
    write('service-areas/index.html', h)

def build_careers():
    r = '../'
    title = 'Careers at GBG Dubuque | Join the Crew'
    desc = 'Join the GBG Dubuque crew. We are building our 2027 team in Dubuque, Iowa for permanent lighting, driveway sealing and exterior services.'
    page = dict(title=title, desc=desc, path='careers/',
                schema=[business_ld(False), crumbs_ld([('Home', url()), ('Careers', url('careers/'))])])
    h = head(page, r) + svg_defs() + nav(r)
    h += f'''<main id="main">
<header class="phero"><div class="wrap">
  <div class="crumbs rv"><a href="../">Home</a><span>/</span>Careers</div>
  <div class="eyebrow rv">Now building the 2027 crew</div>
  <h1 class="rv d1">Careers,<br><em>build something local.</em></h1>
  <p class="lead rv d2">GBG is a locally owned company built in North Dubuque by people who care about doing the work right. As we grow into the 2027 season, we want people who take pride in the finish.</p>
</div></header>
<section class="sec alt"><div class="wrap">
  <div class="eyebrow rv">Why GBG</div><h2 class="rv d1">Work you can point at.</h2>
  <div class="trio">
    <div class="rv"><div class="k">I</div><h3>Craft over volume</h3><p>Permanent lighting and driveway sealing reward care. We build our reputation one clean finish at a time.</p></div>
    <div class="rv d1"><div class="k">II</div><h3>The same crew, start to finish</h3><p>One crew takes your job from the estimate to the last day, with no handoffs between strangers.</p></div>
    <div class="rv d2"><div class="k">III</div><h3>Room to grow</h3><p>We are early. People who show up and do great work grow with the company as it expands.</p></div>
  </div>
</div></section>
<section class="sec contact" id="contact"><div class="wrap cgrid">
  <div><div class="eyebrow rv">Apply</div><h2 class="rv d1">Tell us about yourself.</h2>
  <p class="lead rv d2">We are collecting interest for lighting installation, sealing and exterior crew roles, crew leads and estimating. Send a note and we will be in touch as positions open.</p>
  <a class="big-phone rv d2" href="tel:{PHONE_TEL}">{PHONE_DISPLAY}</a></div>
  <div class="rv d1">{lead_form(form_name='careers', careers=True)}</div>
</div></section>
</main>
''' + sticky(r) + footer(r)
    write('careers/index.html', h)

# --------------------------------------------------------------------------
# Blog (drafts live in gbg/_build/blog/drafts/*.md, shared by both site copies)
# --------------------------------------------------------------------------
import re as _re, glob as _glob

BLOG_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', 'gbg', '_build', 'blog', 'drafts')) \
    if os.path.isdir(os.path.join(os.path.dirname(__file__), '..', '..', '..', 'gbg', '_build', 'blog', 'drafts')) \
    else os.path.join(os.path.dirname(__file__), 'blog', 'drafts')

def _inline(t, r):
    t = esc(t)
    def link(m):
        href = m.group(2)
        if href.startswith('/'): href = r + href.lstrip('/')
        return f'<a href="{href}">{m.group(1)}</a>'
    t = _re.sub(r'\[([^\]]+)\]\(([^)\s]+)\)', link, t)
    t = _re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', t)
    return t

def load_posts():
    posts = []
    for path in sorted(_glob.glob(os.path.join(BLOG_DIR, '*.md')), reverse=True):
        raw = open(path, encoding='utf-8').read()
        m = _re.match(r'---\n(.*?)\n---\n(.*)', raw, _re.S)
        if not m: continue
        meta = {}
        for line in m.group(1).splitlines():
            if ':' in line:
                k, v = line.split(':', 1); meta[k.strip()] = v.strip()
        body = m.group(2).strip()
        date = os.path.basename(path)[:10]
        main, faq = body, []
        parts = _re.split(r'\n## FAQ\s*\n', body, maxsplit=1)
        if len(parts) == 2:
            main = parts[0].strip()
            for blk in _re.split(r'\n\s*\n', parts[1].strip()):
                lines = blk.strip().splitlines()
                q = lines[0].strip().strip('*').strip()
                a = ' '.join(l.strip() for l in lines[1:])
                if q and a: faq.append((q, a))
        meta.update(date=date, main=main, faq=faq, retired=meta.get('service_page', '').strip('/') in RETIRED)
        posts.append(meta)
    return posts

def live_posts():
    return [p for p in load_posts() if not p['retired']]

def md_html(md, r):
    out, para, items = [], [], []
    def flush():
        nonlocal para, items
        if para: out.append('<p>' + _inline(' '.join(para), r) + '</p>'); para = []
        if items: out.append('<ul class="ticks">' + ''.join(f'<li>{_inline(i, r)}</li>' for i in items) + '</ul>'); items = []
    for line in md.splitlines():
        s = line.strip()
        if not s: flush()
        elif s.startswith('## '): flush(); out.append('<h2>' + _inline(s[3:], r) + '</h2>')
        elif s.startswith('- '):
            if para: flush()
            items.append(s[2:])
        else:
            if items: flush()
            para.append(s)
    flush()
    return '\n'.join(out)

def fmt_date(d):
    dt = datetime.date.fromisoformat(d)
    return f'{dt.strftime("%B")} {dt.day}, {dt.year}'

def related_posts(p, prefix):
    """Up to 2 other posts, same service first."""
    others = [o for o in live_posts() if o['slug'] != p['slug']]
    others.sort(key=lambda o: o['service_page'] != p['service_page'])
    others = others[:2]
    if not others: return ''
    cards = ''.join(post_card(o, prefix, i) for i, o in enumerate(others))
    return (f'<section class="sec"><div class="wrap"><div class="eyebrow rv">Keep reading</div>'
            f'<h2 class="rv d1">More from the blog.</h2><div class="grid6 postlist">{cards}</div></div></section>')

RSS_LINK = f'<link rel="alternate" type="application/rss+xml" title="GBG Dubuque blog" href="{BASE}/blog/feed.xml">'

def blog_ld(posts):
    return {"@context": "https://schema.org", "@type": "Blog", "@id": url('blog/') + '#blog', "name": "GBG Dubuque blog",
            "url": url('blog/'), "inLanguage": "en-US", "publisher": {"@id": BASE + "/#business"},
            "blogPost": [{"@type": "BlogPosting", "@id": url('blog/%s/' % q['slug']) + '#post', "headline": q['title'], "url": url('blog/%s/' % q['slug'])} for q in posts]}

def build_feed(posts):
    from email.utils import format_datetime
    def rfc(d):
        dt = datetime.datetime.fromisoformat(d + 'T12:00:00').replace(tzinfo=datetime.timezone.utc)
        return format_datetime(dt)
    items = ''.join(
        f'<item><title>{esc(q["title"])}</title><link>{url("blog/%s/" % q["slug"])}</link><guid isPermaLink="true">{url("blog/%s/" % q["slug"])}</guid>'
        f'<pubDate>{rfc(q["date"])}</pubDate><description>{esc(q["meta_description"])}</description></item>' for q in posts)
    write('blog/feed.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>GBG Dubuque blog</title>'
          f'<link>{url("blog/")}</link><description>Plain advice on junk removal, driveway sealing and permanent lights for Dubuque homeowners.</description>'
          f'<language>en-us</language>{items}</channel></rss>\n')

def build_blog():
    all_posts = load_posts()
    posts = live_posts()
    if not posts: return
    # index
    r = '../'
    page = dict(title='Blog: Home Exterior Tips for Dubuque Homeowners | GBG',
                desc='Plain advice on junk removal, driveway sealing and permanent lights for homeowners in Dubuque, Iowa and the tri-state area.',
                path='blog/', page_type='CollectionPage', extra_head=RSS_LINK,
                schema=[business_ld(False), blog_ld(posts), crumbs_ld([('Home', url()), ('Blog', url('blog/'))])])
    cards = ''.join(post_card(p, '', i) for i, p in enumerate(posts))
    h = head(page, r) + svg_defs() + nav(r)
    h += f"""<main id="main">
<header class="phero"><div class="wrap">
  <div class="crumbs rv"><a href="../">Home</a><span>/</span>Blog</div>
  <div class="eyebrow rv">From the crew &middot; Dubuque, Iowa</div>
  <h1 class="rv d1">The blog,<br><em>plain advice for your home.</em></h1>
  <p class="lead rv d2">Straight answers on cleanouts, driveways and lighting, written for Dubuque homeowners.</p>
</div></header>
<section class="sec alt"><div class="wrap"><div class="grid6 postlist">{cards}</div></div></section>
{contact_section('Not sure yet', 'Questions about your home?')}
</main>
""" + sticky(r) + footer(r)
    write('blog/index.html', h)
    build_feed(posts)
    # posts
    r = '../../'
    for p in all_posts:
        sp = p['service_page'].strip('/')
        svc_name = SVC[sp]['name'] if sp in SVC else 'Not sure yet'
        ld_post = {"@context": "https://schema.org", "@type": "BlogPosting", "@id": url('blog/%s/' % p['slug']) + '#post', "headline": p['title'],
                   "keywords": p.get('target_keyword', ''), "articleSection": svc_name if sp in SVC else 'Exterior care',
                   "wordCount": len(p['main'].split()), "isPartOf": {"@type": "Blog", "@id": url('blog/') + '#blog', "name": "GBG Dubuque blog", "url": url('blog/')},
                   "description": p['meta_description'], "datePublished": p['date'], "dateModified": p['date'],
                   "mainEntityOfPage": url('blog/%s/' % p['slug']), "url": url('blog/%s/' % p['slug']),
                   "image": BASE + "/assets/og.png", "inLanguage": "en-US",
                   "author": {"@type": "Organization", "name": "GBG Dubuque"},
                   "publisher": {"@type": "Organization", "name": "GBG Dubuque"}}
        schema = [business_ld(False), ld_post, crumbs_ld([('Home', url()), ('Blog', url('blog/')), (p['title'], url('blog/%s/' % p['slug']))])]
        if p['faq']: schema.append(faq_ld(p['faq']))
        extra = RSS_LINK + (f'\n<meta property="article:published_time" content="{p["date"]}">\n<meta property="article:section" content="{esc(svc_name if sp in SVC else "Exterior care")}">')
        page = dict(title=p['title'] + (' | GBG Dubuque' if len(p['title']) <= 46 else ' | GBG'), desc=p['meta_description'], path='blog/%s/' % p['slug'], schema=schema, og_type='article', extra_head=extra, noindex=p['retired'])
        faq = ''
        if p['faq']:
            faq = f'<section class="sec alt"><div class="wrap"><div style="text-align:center"><div class="eyebrow rv">Questions</div><h2 class="rv d1">Quick answers.</h2></div>{faq_html(p["faq"])}</div></section>'
        h = head(page, r) + svg_defs() + nav(r)
        h += f"""<main id="main">
<header class="phero"><div class="wrap">
  <div class="crumbs rv"><a href="../../">Home</a><span>/</span><a href="../">Blog</a><span>/</span>{esc(p['title'])}</div>
  <div class="eyebrow rv">{fmt_date(p['date'])} &middot; Dubuque, Iowa</div>
  <h1 class="rv d1" style="font-size:clamp(2.2rem,5vw,3.8rem)">{esc(p['title'])}</h1>
</div></header>
<section class="sec"><div class="wrap"><article class="prose post-body">
{md_html(p['main'], r)}
</article></div></section>
{faq}
{related_posts(p, '../')}
{contact_section(svc_name)}
</main>
""" + sticky(r) + footer(r)
        write('blog/%s/index.html' % p['slug'], h)

def build_404():
    r = BASE + '/'
    page = dict(title='Page not found | GBG Dubuque', desc='That page is not here. Head back to GBG Dubuque.', path='404.html', schema=[business_ld(False)], noindex=True)
    h = head(page, r) + svg_defs() + nav(r)
    h += f'''<main id="main">
<header class="phero"><div class="wrap">
  <div class="eyebrow">Page not found</div>
  <h1>That page<br><em>is not here.</em></h1>
  <p class="lead">The link may be old or mistyped. Start from the home page, or call us and we will point you in the right direction.</p>
  <div class="cta"><a class="btn btn-primary" href="{r}">Back to home</a><a class="btn btn-ghost" href="tel:{PHONE_TEL}">Call {PHONE_DISPLAY}</a></div>
</div></header>
</main>
''' + footer(r)
    write('404.html', h)

def build_files():  # sitemap lists live posts only
    write('assets/favicon.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 90"><rect width="90" height="90" rx="16" fill="#1a1a1a"/><g fill="#e36b1e"><rect x="8" y="58" width="22" height="22" rx="2"/><rect x="34" y="58" width="22" height="22" rx="2"/><rect x="60" y="58" width="22" height="22" rx="2"/><rect x="21" y="33" width="22" height="22" rx="2"/><rect x="47" y="33" width="22" height="22" rx="2"/><rect x="34" y="8" width="22" height="22" rx="2"/></g></svg>')
    posts = live_posts()
    pages = [('', '1.0', None)] + [(s['slug'] + '/', '0.9' if i < FEATURED else '0.7', None) for i, s in enumerate(SERVICES)] + [('service-areas/', '0.8', None), ('privacy/', '0.2', None), ('blog/', '0.6', posts[0]['date'] if posts else None)] + [('blog/%s/' % p['slug'], '0.6', p['date']) for p in posts] + [('careers/', '0.4', None)]
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    for p, pr, lm in pages:
        stamp = f'<lastmod>{lm}</lastmod>' if lm else ''
        sm += f'  <url><loc>{url(p.rstrip("/")) if p else BASE + "/"}{"/" if p else ""}</loc>{stamp}<priority>{pr}</priority></url>\n'
    sm += '</urlset>\n'
    write('sitemap.xml', sm)
    write('site.webmanifest', json.dumps({"name": "GBG Dubuque", "short_name": "GBG", "start_url": "./", "display": "browser",
          "background_color": "#0c0c0e", "theme_color": "#0c0c0e",
          "icons": [{"src": "assets/icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "assets/logo-512.png", "sizes": "512x512", "type": "image/png"}]}, indent=2) + "\n")
    if PROD:
        write('robots.txt', f'User-agent: *\nAllow: /\n\nSitemap: {BASE}/sitemap.xml\n')
    else:
        write('robots.txt', '# STAGING build. The parent domain is noindexed; production build flips this.\nUser-agent: *\nDisallow: /\n')

if __name__ == '__main__':
    build_home()
    for s in ALL_SERVICES: build_service(s)
    build_areas()
    build_careers()
    build_blog()
    build_404()
    build_quote()
    build_privacy()
    build_files()
    print('built', 'PRODUCTION' if PROD else 'STAGING', '->', OUT)
