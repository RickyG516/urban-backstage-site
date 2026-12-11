/* GBG instant quote calculator, multi-service (built into the site 2026-12-03).
   One calculator, a service picker, and one booking form shared by every service.
   Junk removal: locked by Ricky 2026-12-03 (same math as the live junk page).
   Permanent lights: locked by Ricky 2026-12-03 ($30/ft installed, controller included, $1,500 minimum).
   Driveway sealing: locked by Ricky 2026-12-03 ($0.80/sq ft, $500 minimum, heavy cracking quoted from photos). */
(function(){
'use strict';
var box = document.getElementById('gbgQuote');
if (!box) return;

var $ = function(id){ return document.getElementById(id); };
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function money(n){ return '$' + Math.round(n).toLocaleString('en-US'); }
function round(n, to){ return Math.round(n / to) * to; }
function sel(id){ var s = $(id); return s.options[s.selectedIndex].text; }
function chips(name, opts, on){
  return '<div class="q-loads q-chips" data-chips="' + name + '">' + opts.map(function(o){
    return '<button type="button" class="q-load' + (o[0] === on ? ' on' : '') + '" data-v="' + o[0] + '">' + esc(o[1]) + (o[2] ? '<small style="display:block;font-weight:400;color:var(--mute,#9a968f);font-size:.74rem;margin-top:3px">' + esc(o[2]) + '</small>' : '') + '</button>';
  }).join('') + '</div>';
}
function bindChips(root, cb){
  root.addEventListener('click', function(e){
    var b = e.target.closest('.q-chips .q-load'); if (!b) return;
    var group = b.closest('.q-chips');
    Array.prototype.forEach.call(group.querySelectorAll('.q-load'), function(x){ x.classList.toggle('on', x === b); });
    cb(group.getAttribute('data-chips'), b.getAttribute('data-v'));
  });
}
function trailer(share){
  var h = Math.round(34 * Math.min(1, share));
  return '<svg viewBox="0 0 160 70" aria-hidden="true"><rect x="20" y="14" width="110" height="36" rx="3" fill="none" stroke="#9a968f" stroke-width="2.5"/>' +
    '<rect x="23" y="' + (48 - h) + '" width="104" height="' + h + '" fill="#e36b1e" opacity=".85" class="q-fill"/>' +
    '<line x1="130" y1="44" x2="152" y2="44" stroke="#9a968f" stroke-width="2.5" stroke-linecap="round"/>' +
    '<circle cx="58" cy="56" r="9" fill="#0c0c0e" stroke="#9a968f" stroke-width="2.5"/><circle cx="84" cy="56" r="9" fill="#0c0c0e" stroke="#9a968f" stroke-width="2.5"/></svg>';
}

var TOWNS = ['Dubuque', 'Asbury', 'East Dubuque', 'Sageville', 'Centralia', 'Sherrill', 'Peosta', 'Epworth', 'Durango', 'Kieler', 'Galena',
  'Cuba City', 'Hazel Green', 'Farley', 'Dyersville', 'Bellevue', 'Platteville', 'Elizabeth', 'Somewhere else'];

/* =============================== JUNK REMOVAL =============================== */
var JUNK = {
  trailerYards: 12, looseFactor: 1.25, singleMaxYards: 2.5,
  tiers: [
    { id: 'single',  name: 'Single item',           price: 75,  curb: 75,  max: 0.25, batched: true },
    { id: 'quarter', name: 'Quarter trailer',       price: 150, curb: 125, max: 0.25, batched: true },
    { id: 'half',    name: 'Half trailer',          price: 250, curb: 210, max: 0.5 },
    { id: 'three',   name: 'Three-quarter trailer', price: 325, curb: 275, max: 0.75 },
    { id: 'full',    name: 'Full trailer',          price: 400, curb: 340, max: 1 }
  ],
  extraTrailer: 350, priority: 250, freon: 25, nearTop: 0.8, overflowRange: 0.25
};
var BATCH_COPY = 'Loads under a half trailer are batched with other pickups in your area for efficient routing, so timing is not guaranteed. Want it moved to the front of the line? Priority Scheduling is $250 flat, any size, and gets you on the schedule within 2 to 3 business days, weather and safety permitting.';
var ITEMS = [
  ['Furniture', [
    ['couch', 'Couch or sofa', 2.0], ['sectional', 'Sectional', 4.0, 0, 'Counts as several pieces'], ['loveseat', 'Loveseat', 1.5],
    ['chair', 'Recliner or armchair', 1.0], ['dresser', 'Dresser or chest', 1.25], ['table', 'Table', 1.0],
    ['diningchair', 'Dining or office chair', 0.25], ['desk', 'Desk', 1.0], ['shelf', 'Bookshelf or cabinet', 0.75],
    ['entertainment', 'Entertainment center', 1.5], ['bedframe', 'Bed frame', 0.75], ['mattress', 'Mattress or box spring', 1.0]
  ]],
  ['Appliances', [
    ['fridge', 'Refrigerator', 1.5, 1, '+$25 freon'], ['freezer', 'Freezer', 1.2, 1, '+$25 freon'], ['ac', 'Window AC or dehumidifier', 0.3, 1, '+$25 freon'],
    ['washer', 'Washer', 1.0], ['dryer', 'Dryer', 1.0], ['stove', 'Stove or range', 1.0], ['dishwasher', 'Dishwasher', 0.6],
    ['waterheater', 'Water heater (drained)', 0.8]
  ]],
  ['Electronics, outdoor and fitness', [
    ['tv', 'TV', 0.4], ['computer', 'Computer or monitor', 0.2], ['grill', 'Grill (no propane tank)', 0.75], ['patio', 'Patio set', 1.5],
    ['treadmill', 'Treadmill or exercise machine', 1.0], ['swingset', 'Swing set or playset', 3.0, 0, 'Usually needs taking apart'],
    ['trampoline', 'Trampoline', 2.5, 0, 'Usually needs taking apart'], ['tire', 'Tire', 0.15]
  ]],
  ['Bags and boxes', [
    ['bag', 'Trash bag (full, kitchen or lawn size)', 0.15], ['bigbag', 'Contractor bag (full)', 0.22],
    ['boxs', 'Small box', 0.05, 0, 'Shoebox to banker box'], ['box', 'Medium box', 0.11, 0, 'Standard moving box'], ['boxl', 'Large box or tote', 0.2],
    ['yardbag', 'Yard waste bag', 0.15], ['carpet', 'Carpet from one room (rolled)', 0.75]
  ]]
];
var LOADS = [
  { id: 'single', name: 'Single item', share: 0.06 }, { id: 'quarter', name: 'Quarter trailer', share: 0.25 },
  { id: 'half', name: 'Half trailer', share: 0.5 }, { id: 'three', name: 'Three quarters', share: 0.75 },
  { id: 'full', name: 'Full trailer', share: 1 }, { id: 'two', name: 'Two trailers', share: 2 }
];
var NO_TAKE = [['paint', 'Paint, solvents or chemicals'], ['propane', 'Propane tanks or motor oil'],
  ['asbestos', 'Asbestos or anything that may contain it'], ['bio', 'Biohazard', 'Animal waste, rot, mold'], ['hoarder', 'Hoarder cleanout']];

var junk = (function(){
  var st = { mode: 'load', qty: {}, load: null, no: {} };
  function tier(id){ return JUNK.tiers.filter(function(t){ return t.id === id; })[0]; }
  function item(id){ for (var c = 0; c < ITEMS.length; c++) for (var i = 0; i < ITEMS[c][1].length; i++) if (ITEMS[c][1][i][0] === id) return ITEMS[c][1][i]; }
  function vol(){
    var yards = 0, count = 0, freon = 0, list = [], maxRaw = 0;
    if (st.mode === 'items') {
      Object.keys(st.qty).forEach(function(id){
        var q = st.qty[id]; if (!q) return;
        var it = item(id); yards += it[2] * q * JUNK.looseFactor; count += q; if (it[3]) freon += q; maxRaw = Math.max(maxRaw, it[2]);
        list.push(q + ' x ' + it[1]);
      });
    } else if (st.load) {
      var L = LOADS.filter(function(l){ return l.id === st.load; })[0];
      yards = L.share * JUNK.trailerYards; count = L.id === 'single' ? 1 : 2; list.push(L.name + ' (' + sel('qjArea') + ')');
    }
    return { yards: yards, share: yards / JUNK.trailerYards, count: count, freon: freon, list: list, maxRaw: maxRaw };
  }
  function price(v){
    var s = v.share, t, extra = 0;
    if (s <= 0) return null;
    if (st.mode === 'load') { if (st.load === 'two') { t = tier('full'); extra = 1; } else t = tier(st.load); }
    else if (v.count === 1 && v.maxRaw <= JUNK.singleMaxYards) t = tier('single');
    else if (s <= 0.25) t = tier('quarter'); else if (s <= 0.5) t = tier('half'); else if (s <= 0.75) t = tier('three'); else if (s <= 1) t = tier('full');
    else { t = tier('full'); extra = Math.ceil(s - 1); }
    var low = t.price + extra * JUNK.extraTrailer + v.freon * JUNK.freon, high = low;
    if (st.mode === 'items' && !extra && t.id !== 'single' && t.id !== 'full' && s > t.max * JUNK.nearTop) high = JUNK.tiers[JUNK.tiers.indexOf(t) + 1].price + v.freon * JUNK.freon;
    if (st.mode === 'items' && extra && (s - Math.floor(s)) > 0 && (s - Math.floor(s)) <= JUNK.overflowRange) low -= JUNK.extraTrailer;
    return { tier: t, extra: extra, low: low, high: high, label: t.name + (extra ? ' + ' + extra + ' more trailer' + (extra > 1 ? 's' : '') : '') };
  }
  function quoteOnly(){ var a = []; if ($('qjCommercial') && $('qjCommercial').checked) a.push('commercial or construction debris'); if ($('qjHeavy') && $('qjHeavy').checked) a.push('concrete, dirt or rock'); return a; }
  return {
    name: 'Junk Removal', slug: 'junk-removal',
    h1: 'What is going?', s1: 'Pick how big the pile is, or count the items. Rough is fine.',
    h2: 'Where is it?', s2: 'So the crew knows what to expect.', meterSvg: true,
    body1: function(){
      var h = '<div class="q-tabs"><button type="button" class="q-tab' + (st.mode === 'load' ? ' on' : '') + '" data-mode="load">Pick a load size<small>Garage, basement or full cleanout</small></button>' +
        '<button type="button" class="q-tab' + (st.mode === 'items' ? ' on' : '') + '" data-mode="items">Pick items<small>A few pieces of furniture or appliances</small></button></div><div id="qjItems"' + (st.mode === 'items' ? '' : ' class="q-hidden"') + '>';
      ITEMS.forEach(function(c){
        h += '<div class="q-cat"><h4>' + esc(c[0]) + '</h4>';
        c[1].forEach(function(it){
          var q = st.qty[it[0]] || 0;
          h += '<div class="q-item' + (q ? ' has' : '') + '" data-id="' + it[0] + '"><div>' + esc(it[1]) + (it[4] ? '<small>' + esc(it[4]) + '</small>' : '') + '</div><div class="q-ctr">' +
            '<button type="button" data-d="-1" aria-label="Remove one">&minus;</button><input class="q-num" type="number" min="0" max="300" inputmode="numeric" value="' + q + '" aria-label="How many: ' + esc(it[1]) + '"><button type="button" data-d="1" aria-label="Add one">+</button></div></div>';
        });
        h += '</div>';
      });
      h += '</div><div id="qjLoad"' + (st.mode === 'load' ? '' : ' class="q-hidden"') + '><label class="q-label" for="qjArea">Where is it?</label><select id="qjArea"><option>Garage</option><option>Basement</option><option>Shed or barn</option><option>Attic</option><option>Rooms in the house</option><option>Yard or curb pile</option><option>Whole house or move out</option></select>' +
        '<label class="q-label">About how much?</label><div class="q-loads" id="qjLoads">' + LOADS.map(function(l){
          var p = l.id === 'two' ? tier('full').price + JUNK.extraTrailer : tier(l.id).price;
          return '<button type="button" class="q-load' + (st.load === l.id ? ' on' : '') + '" data-id="' + l.id + '">' + trailer(l.share) + esc(l.name) + '<b>' + money(p) + '</b></button>';
        }).join('') + '</div></div>' +
        '<details class="q-more"><summary>Commercial job, or concrete, dirt or rock?</summary><div class="q-checks">' +
        '<label class="q-chk"><input type="checkbox" id="qjCommercial"><span>Commercial or construction debris<small>Quote only. We price it from your photos.</small></span></label>' +
        '<label class="q-chk"><input type="checkbox" id="qjHeavy"><span>Concrete, brick, dirt or rock<small>Priced by weight, so we quote it from photos.</small></span></label></div></details>' +
        '<details class="q-more"><summary>Things we cannot take</summary><div class="q-checks" id="qjNo">' + NO_TAKE.map(function(n){
          return '<label class="q-chk"><input type="checkbox" value="' + n[0] + '"><span>' + esc(n[1]) + (n[2] ? '<small>' + esc(n[2]) + '</small>' : '') + '</span></label>';
        }).join('') + '</div></details>';
      return h;
    },
    bind1: function(root, refresh){
      function setQty(row, n){ var q = Math.max(0, Math.min(300, Math.round(+n || 0))); st.qty[row.getAttribute('data-id')] = q; row.querySelector('.q-num').value = q; row.classList.toggle('has', q > 0); refresh(); }
      root.addEventListener('click', function(e){
        var b = e.target.closest('button[data-d]'); if (b) { var row = b.closest('.q-item'); setQty(row, (st.qty[row.getAttribute('data-id')] || 0) + (+b.getAttribute('data-d'))); return; }
        var tab = e.target.closest('.q-tab'); if (tab) { st.mode = tab.getAttribute('data-mode'); Array.prototype.forEach.call(root.querySelectorAll('.q-tab'), function(x){ x.classList.toggle('on', x === tab); }); $('qjItems').classList.toggle('q-hidden', st.mode !== 'items'); $('qjLoad').classList.toggle('q-hidden', st.mode !== 'load'); refresh(); return; }
        var ld = e.target.closest('#qjLoads .q-load'); if (ld) { st.load = ld.getAttribute('data-id'); Array.prototype.forEach.call(root.querySelectorAll('#qjLoads .q-load'), function(x){ x.classList.toggle('on', x === ld); }); refresh(); }
      });
      root.addEventListener('change', function(e){
        if (e.target.classList.contains('q-num')) setQty(e.target.closest('.q-item'), e.target.value);
        else if (e.target.closest('#qjNo')) {
          st.no[e.target.value] = e.target.checked; e.target.closest('.q-chk').classList.toggle('on', e.target.checked);
          var picked = NO_TAKE.filter(function(n){ return st.no[n[0]]; }).map(function(n){ return n[1].toLowerCase(); });
          $('qNote1').innerHTML = picked.length ? '<b>We are not set up for ' + esc(picked.join(', ')) + '.</b> Leave those out and we can still take the rest.' : '';
          $('qNote1').classList.toggle('q-hidden', !picked.length);
        } else if (e.target.type === 'checkbox') { e.target.closest('.q-chk').classList.toggle('on', e.target.checked); refresh(); }
      });
      root.addEventListener('focusin', function(e){ if (e.target.classList.contains('q-num')) e.target.select(); });
    },
    meter: function(){
      var v = vol(), p = price(v), qo = quoteOnly();
      if (p) return { share: v.share, ready: true, t: p.label + ': ' + money(p.low) + (p.high > p.low ? ' to ' + money(p.high) : ''),
        s: st.mode === 'items' ? v.count + ' item' + (v.count === 1 ? '' : 's') + (v.share <= 1 ? ', about ' + Math.max(5, Math.round(v.share * 100)) + '% of a trailer' : '') : 'Based on the size you picked' };
      if (qo.length) return { share: 0, ready: true, t: 'Quote from photos', s: 'We price ' + qo.join(' and ') + ' from photos.' };
      return { share: 0, ready: false, t: 'Nothing added yet', s: st.mode === 'items' ? 'Add items to see your price.' : 'Pick the size that looks closest.' };
    },
    body2: function(){
      return '<label class="q-label" for="qjWhere">Where will we pick it up?</label><select id="qjWhere"><option>At the curb or in the driveway</option><option selected>In the garage</option><option>Inside, ground floor</option><option>Inside, upstairs</option><option>Inside, basement</option><option>A mix of places</option></select><div class="q-note info q-hidden" id="qjCurb">Curbside saves you money: a quarter trailer or more gets our lower curbside price when everything is set out at ground level where the truck can pull right up. Anything still inside when we arrive is charged at the regular price.</div>' +
        '<label class="q-label" for="qjFlights">Flights of stairs</label><select id="qjFlights"><option value="0">None</option><option value="1">1 flight</option><option value="2">2 flights</option><option value="3">3 or more</option></select>' +
        '<div class="q-checks" style="margin-top:12px"><label class="q-chk"><input type="checkbox" id="qjCarry"><span>Long carry<small>Truck cannot park within about 50 feet</small></span></label>' +
        '<label class="q-chk"><input type="checkbox" id="qjApart"><span>Something needs taking apart<small>Swing set, trampoline, bed frame</small></span></label></div>';
    },
    extra: function(r){
      var show = r.p && r.p.tier.batched && !r.p.extra;
      var one = r.p && r.p.tier.id === 'single' && !r.atCurb ? '<div class="q-note warn">Single items are picked up at the curb or in the driveway only, on our route day for your area. If it has to come out of the house, call us and we will price the carry out.</div>' : '';
      return one + (show ? '<div class="q-note warn">' + esc(BATCH_COPY) + '</div><label class="q-chk' + (st.priority ? ' on' : '') + '" style="margin-top:10px"><input type="checkbox" id="qjPriority"' + (st.priority ? ' checked' : '') + '><span>Add Priority Scheduling<small>$250 flat for any load under a half trailer</small></span></label>' : '');
    },
    bindExtra: function(rerun){ var c = $('qjPriority'); if (c) c.addEventListener('change', function(){ st.priority = c.checked; rerun(); }); },
    compute: function(){
      var v = vol(), p = price(v), qo = quoteOnly(), r = { v: v, p: p, qo: qo };
      var pri = p && p.tier.batched && !p.extra && st.priority;
      r.priority = !!pri;
      if (p) { r.low = pri ? JUNK.priority + v.freon * JUNK.freon : p.low; r.high = pri ? r.low : p.high; }
      // curbside: everything set out at ground level, so the load fee drops to the curbside price (extra trailers, freon and Priority are unchanged)
      r.atCurb = !!$('qjWhere') && $('qjWhere').selectedIndex === 0 && !+$('qjFlights').value && !$('qjCarry').checked;
      var off = p ? p.tier.price - p.tier.curb : 0, nx = p && JUNK.tiers[JUNK.tiers.indexOf(p.tier) + 1];
      r.curbOff = r.atCurb && !pri ? off : 0;
      if (r.curbOff) { r.high -= (!p.extra && p.high > p.low && nx) ? nx.price - nx.curb : off; r.low -= off; }
      r.sub = p ? (qo.length ? 'Plus a photo quote for the ' + qo.join(' and ') : (r.high > r.low ? 'Your load sits near the next size up' : 'Your price for what you told us')) : 'We price this from your photos';
      r.lines = [['What is going', v.list.join(', ') || qo.join(', ')]];
      if (p) r.lines.push(['Load size', p.label]);
      if (v.freon) r.lines.push(['Freon appliances', v.freon + ' x ' + money(JUNK.freon) + ' included']);
      r.lines.push(['Scheduling', pri ? 'Priority, within 2 to 3 business days' : p && p.tier.batched ? 'Batched with nearby pickups' : 'Standard queue']);
      if (r.curbOff) r.lines.push(['Curbside price', money(r.curbOff) + ' less, everything set out for us']);
      r.lines.push(['Pickup', sel('qjWhere') + (+$('qjFlights').value ? ', ' + sel('qjFlights').toLowerCase() + ' of stairs' : '')]);
      r.details = ['Details: ' + (v.list.join(', ') || 'see quote-only items')];
      if (p) r.details.push('Size: ' + p.label + (st.mode === 'items' ? ' (about ' + Math.round(v.share * 100) + '% of a trailer, ' + (Math.round(v.yards * 10) / 10) + ' cu yd)' : ''));
      if (v.freon) r.details.push('Freon appliances: ' + v.freon);
      if (qo.length) r.details.push('QUOTE FROM PHOTOS: ' + qo.join(', '));
      r.details.push('Scheduling: ' + (pri ? 'Priority Scheduling, $250 flat' : p && p.tier.batched ? 'Batched with nearby pickups' : 'Standard queue'));
      r.details.push('Pickup: ' + sel('qjWhere') + ', stairs: ' + sel('qjFlights') + ', long carry: ' + ($('qjCarry').checked ? 'yes' : 'no') + ', take apart: ' + ($('qjApart').checked ? 'yes' : 'no'));
      if (r.curbOff) r.details.push('CURBSIDE PRICE applied (' + money(r.curbOff) + ' off the load fee). Regular price applies if anything is still inside.');
      if (p && p.tier.id === 'single' && !r.atCurb) r.details.push('FLAG: single item is NOT at the curb. Single items are curbside only.');
      var no = NO_TAKE.filter(function(n){ return st.no[n[0]]; }).map(function(n){ return n[1]; });
      if (no.length) r.details.push('FLAGGED, we do not take: ' + no.join(', '));
      return r;
    },
    promise: 'We confirm the exact price from your photos or on site <b>before we load anything</b>. If it would come in higher, we tell you first and you decide.',
    photoLabel: 'A photo of the pile'
  };
})();

/* =============================== PERMANENT LIGHTS (locked 2026-12-03) =============================== */
var LIGHTS = {
  // Locked 2026-12-03: Govee Prism (plug-in, -22F, screw mount). GBG buys the kits on Govee.com and passes them
  // through at list price (sales become margin). Shown to the customer as one all-in price.
  installPerFoot: 20, installMinimum: 1500,
  longRunAfter: 150, longRunPerFoot: 15, // past the first 150 ft, install drops to $15/ft (Ricky 2026-12-03)
  kitFeet: 200, kitPrice: 860,         // one Prism 200 ft kit (list) per 200 ft of roofline; sets cannot be joined
  liftFee: 600, liftStyles: ['2'],     // one-day boom lift with delivery and waiver, two story homes
  pad: 1.1,                            // lean high: estimated feet run 10% long
  rangeTop: 1.15,                      // top of the range is 15% over the estimate
  width: { s: 40, m: 55, l: 70 },      // typical front width in feet
  depthRatio: 0.6,                     // side length as a share of the front width
  coverage: { front: 1, garage: 1.35, sides: 2.2, whole: 3.2 }, // roofline feet as a multiple of front width
  peakFeet: { '0': 0, '2': 30, '4': 60, '6': 90 }, // extra feet for peaks and gables
  storyPeak: { '1': 1, '15': 1.2, '2': 1.4, 'split': 1.2 }
};
var lights = (function(){
  var st = { style: '1', cov: 'front', size: 'm', peaks: '2', feet: '' };
  function feet(){
    if (st.size === 'know') return +st.feet > 0 ? Math.round(+st.feet) : 0;
    var w = LIGHTS.width[st.size];
    var f = w * LIGHTS.coverage[st.cov] + LIGHTS.peakFeet[st.peaks] * LIGHTS.storyPeak[st.style];
    return round(f * LIGHTS.pad, 5);
  }
  function lift(){ return LIGHTS.liftStyles.indexOf(st.style) >= 0 ? LIGHTS.liftFee : 0; }
  function priceFor(f){
    var kits = Math.max(1, Math.ceil(f / LIGHTS.kitFeet));
    var install = Math.max(LIGHTS.installMinimum,
      Math.min(f, LIGHTS.longRunAfter) * LIGHTS.installPerFoot + Math.max(0, f - LIGHTS.longRunAfter) * LIGHTS.longRunPerFoot);
    return { kits: kits, install: install, lights: kits * LIGHTS.kitPrice, lift: lift(), total: install + kits * LIGHTS.kitPrice + lift() };
  }
  function range(f){ var a = priceFor(f), b = priceFor(round(f * LIGHTS.rangeTop, 5)); return { a: a, lo: round(a.total, 10), hi: round(b.total, 10) }; }
  function label(k, list){ return list.filter(function(x){ return x[0] === k; })[0][1]; }
  var STYLES = [['1', 'Ranch', 'One story'], ['15', '1.5 story', 'Cape or bungalow'], ['2', 'Two story', ''], ['split', 'Split level', '']];
  var COVS = [['front', 'Front only', 'Street side roofline'], ['garage', 'Front and garage', 'Garage roofline too'], ['sides', 'Front and sides', 'Wraps the corners'], ['whole', 'Whole house', 'All the way around']];
  var SIZES = [['s', 'Smaller home', 'About 40 ft across'], ['m', 'Average home', 'About 55 ft across'], ['l', 'Larger home', 'About 70 ft across'], ['know', 'I know the feet', 'Type it in']];
  var PEAKS = [['0', 'Flat or none'], ['2', '1 or 2 peaks'], ['4', '3 or 4 peaks'], ['6', '5 or more']];
  return {
    name: 'Permanent Lights', slug: 'permanent-lights',
    h1: 'What does your roofline look like?', s1: 'Rough is fine. We measure exactly before anything is ordered.',
    h2: 'A couple more details', s2: 'Installs book for the fall. Get your number now and hold a spot.',
    body1: function(){
      return '<label class="q-label">House style</label>' + chips('style', STYLES, st.style) +
        '<label class="q-label">Which sides get lights?</label>' + chips('cov', COVS, st.cov) +
        '<label class="q-label">How big is the house?</label>' + chips('size', SIZES, st.size) +
        '<div id="qlFeetWrap"' + (st.size === 'know' ? '' : ' class="q-hidden"') + '><label class="q-label" for="qlFeet">Roofline feet to light</label><input type="text" inputmode="numeric" id="qlFeet" value="' + esc(st.feet) + '" placeholder="For example 150"></div>' +
        '<label class="q-label">Peaks and gables</label>' + chips('peaks', PEAKS, st.peaks);
    },
    bind1: function(root, refresh){
      bindChips(root, function(k, v){ st[k] = v; if (k === 'size') $('qlFeetWrap').classList.toggle('q-hidden', v !== 'know'); refresh(); });
      root.addEventListener('input', function(e){ if (e.target.id === 'qlFeet') { st.feet = e.target.value.replace(/[^\d]/g, ''); refresh(); } });
    },
    meter: function(){
      var f = feet();
      if (!f) return { ready: false, t: 'Enter your roofline feet', s: 'Or pick a house size to estimate it.' };
      var r = range(f);
      return { ready: true, t: 'About ' + f + ' ft: ' + money(r.lo) + (r.hi > r.lo ? ' to ' + money(r.hi) : ''), s: 'Lights, controller and install included' + (r.a.lift ? ', plus the lift for a two story home.' : '.') };
    },
    body2: function(){
      return '<label class="q-label" for="qlPower">Is there an outdoor outlet near the garage or eaves?</label><select id="qlPower"><option>Yes</option><option>No</option><option>Not sure</option></select>' +
        '<label class="q-label" for="qlWhen">When would you want them up?</label><select id="qlWhen"><option>This fall, before the holidays</option><option>Next spring or summer</option><option>Just getting a number</option></select>';
    },
    compute: function(){
      var f = feet(), r = {};
      var g = range(f), p = g.a;
      r.low = g.lo; r.high = g.hi;
      r.sub = 'Lights, controller and install included';
      var what = label(st.style, STYLES) + ', ' + label(st.cov, COVS).toLowerCase() + (st.size === 'know' ? '' : ', ' + label(st.size, SIZES).toLowerCase()) + ', ' + label(st.peaks, PEAKS).toLowerCase();
      r.lines = [['Home', what], ['Roofline', 'About ' + f + ' ft' + (st.size === 'know' ? ' (your measurement)' : ' (estimated)')], ['Included', 'Lights, controller and install' + (p.lift ? ', plus lift' : '')], ['Timing', sel('qlWhen')]];
      r.details = ['Details: permanent lights, ' + what, 'Size: about ' + f + ' ft of roofline' + (st.size === 'know' ? ' (customer measured)' : ' (estimated from house size)'),
        'Breakdown (low end): install ' + money(p.install) + ', lights ' + p.kits + ' Govee Prism 200 ft kit' + (p.kits > 1 ? 's' : '') + ' ' + money(p.lights) + ' at list' + (p.lift ? ', lift ' + money(p.lift) : ''),
        'Scheduling: ' + sel('qlWhen'), 'Outdoor outlet nearby: ' + sel('qlPower')];
      return r;
    },
    promise: 'We measure your roofline on site and confirm the exact price <b>before anything is ordered</b>. If it would come in higher, we tell you first and you decide.',
    photoLabel: 'A photo of the front of the house'
  };
})();

/* =============================== DRIVEWAY SEALING (locked 2026-12-03) =============================== */
var SEAL = {
  // Premium package: cleaning, edging, oil spot treatment, normal crack filling, two coats.
  // Top of what wealthy-market contractors publish; heavy cracking and crumbling drives are quoted from photos.
  perSqFt: 0.80, minimum: 500, pad: 1.1, rangeTop: 1.15,
  sizes: { one: 400, two: 720, long: 1100, big: 1600 }
};
var sealing = (function(){
  var st = { size: 'two', len: '', wid: '', surface: 'asphalt', cond: 'some', oil: false };
  var SIZES = [['one', 'One car', 'About 10 x 40 ft'], ['two', 'Standard two car', 'About 24 x 30 ft'], ['long', 'Long two car', 'About 20 x 55 ft'], ['big', 'Three car or big pad', '1,600 sq ft or more'], ['know', 'I know the size', 'Length and width']];
  var SURF = [['asphalt', 'Asphalt (blacktop)'], ['concrete', 'Concrete'], ['unsure', 'Not sure']];
  var COND = [['none', 'Like new', 'No cracks'], ['some', 'Some cracks', 'A few thin ones'], ['lots', 'Lots of cracks', 'Spider webbing, wide ones'], ['crumbling', 'Crumbling or potholes', 'Needs repair first']];
  function area(){
    if (st.size === 'know') { var a = (+st.len || 0) * (+st.wid || 0); return a > 0 ? round(a * SEAL.pad, 10) : 0; }
    return round(SEAL.sizes[st.size] * SEAL.pad, 10);
  }
  function label(k, list){ return list.filter(function(x){ return x[0] === k; })[0][1]; }
  function photoOnly(){ return st.surface !== 'asphalt' || st.cond === 'crumbling' || st.cond === 'lots'; }
  function calc(){
    var a = area(); if (!a) return null;
    var base = Math.max(SEAL.minimum, a * SEAL.perSqFt);
    return { a: a, low: round(base, 5), high: round(base * SEAL.rangeTop, 5) };
  }
  return {
    name: 'Driveway Sealing', slug: 'driveway-sealing',
    h1: 'Tell us about your driveway', s1: 'Rough is fine. We measure on site before we start.',
    h2: 'Where is it?', s2: 'Sealing needs warm, dry weather, so we book May through October.',
    body1: function(){
      return '<label class="q-label">Driveway size</label>' + chips('size', SIZES, st.size) +
        '<div id="qsKnow"' + (st.size === 'know' ? '' : ' class="q-hidden"') + '><div class="q-row"><div><label class="q-label" for="qsLen">Length (ft)</label><input type="text" inputmode="numeric" id="qsLen" value="' + esc(st.len) + '"></div><div><label class="q-label" for="qsWid">Width (ft)</label><input type="text" inputmode="numeric" id="qsWid" value="' + esc(st.wid) + '"></div></div></div>' +
        '<label class="q-label">Surface</label>' + chips('surface', SURF, st.surface) +
        '<label class="q-label">Condition</label>' + chips('cond', COND, st.cond) +
        '<div class="q-checks" style="margin-top:12px"><label class="q-chk' + (st.oil ? ' on' : '') + '"><input type="checkbox" id="qsOil"' + (st.oil ? ' checked' : '') + '><span>Oil or rust stains to treat</span></label></div>';
    },
    bind1: function(root, refresh){
      bindChips(root, function(k, v){ st[k] = v; if (k === 'size') $('qsKnow').classList.toggle('q-hidden', v !== 'know'); refresh(); });
      root.addEventListener('input', function(e){ if (e.target.id === 'qsLen') st.len = e.target.value.replace(/[^\d.]/g, ''); if (e.target.id === 'qsWid') st.wid = e.target.value.replace(/[^\d.]/g, ''); refresh(); });
      root.addEventListener('change', function(e){ if (e.target.id === 'qsOil') { st.oil = e.target.checked; e.target.closest('.q-chk').classList.toggle('on', st.oil); refresh(); } });
    },
    meter: function(){
      if (photoOnly()) return { ready: true, t: 'Quote from photos', s: st.cond === 'crumbling' ? 'Crumbling drives need repair before sealing. We look first.' : st.cond === 'lots' ? 'Heavy cracking gets priced after we see it. Send a photo.' : 'Concrete takes a different product. We quote it from photos.' };
      var c = calc();
      if (!c) return { ready: false, t: 'Enter the size', s: 'Or pick the closest driveway size.' };
      return { ready: true, t: 'About ' + c.a.toLocaleString('en-US') + ' sq ft: ' + money(c.low) + ' to ' + money(c.high), s: 'Cleaning, edging, oil spots, crack filling and two coats included.' };
    },
    body2: function(){
      return '<label class="q-label" for="qsLast">When was it last sealed?</label><select id="qsLast"><option>In the last 2 years</option><option>3 to 5 years ago</option><option>More than 5 years ago</option><option>Never or not sure</option></select>';
    },
    compute: function(){
      var r = {}, c = calc(), what = (st.size === 'know' ? (st.len + ' x ' + st.wid + ' ft') : label(st.size, SIZES)) + ', ' + label(st.surface, SURF).toLowerCase() + ', ' + label(st.cond, COND).toLowerCase() + (st.oil ? ', oil stains' : '');
      if (!photoOnly() && c) { r.low = c.low; r.high = c.high; r.sub = 'Cleaning, edging, oil spots, crack filling and two coats included'; }
      else r.sub = 'We price this from your photos';
      r.lines = [['Driveway', what]];
      if (c && !photoOnly()) r.lines.push(['Area', 'About ' + c.a.toLocaleString('en-US') + ' sq ft']);
      r.lines.push(['Last sealed', sel('qsLast')]);
      r.details = ['Details: driveway sealing, ' + what, c && !photoOnly() ? 'Size: about ' + c.a + ' sq ft' : 'QUOTE FROM PHOTOS: ' + (st.cond === 'crumbling' ? 'crumbling or potholes' : st.cond === 'lots' ? 'heavy cracking' : 'concrete or unsure surface'), 'Last sealed: ' + sel('qsLast')];
      return r;
    },
    promise: 'We measure on site and confirm the exact price <b>before we start</b>. If it would come in higher, we tell you first and you decide.',
    photoLabel: 'A photo of the driveway'
  };
})();

/* =============================== POWER WASHING (locked 2026-12-03) =============================== */
var WASH = {
  perSqFt: 0.50, minimum: 349,          // concrete: driveways, walks, patios; pretreat and rinse included
  bundleOff: 0.10,                      // 10% off when two or more of driveway, walk, patio
  garageAddOn: 199, garagePerSqFt: 0.75, // garage floor: flat add-on with other work, or per sq ft on its own
  oil: 75, rust: 125,                   // per oil stain, per rust area
  pad: 1.1, rangeTop: 1.15,
  drive: { none: 0, one: 400, two: 720, long: 1100, big: 1600 },
  walk: { none: 0, short: 100, long: 250 },
  patio: { none: 0, s: 150, m: 300, l: 500 },
  garage: { none: 0, one: 250, two: 450, three: 650 }
};
var washing = (function(){
  var st = { drive: 'two', len: '', wid: '', walk: 'short', patio: 'none', garage: 'none', oil: '0', rust: '0' };
  var DRIVE = [['none', 'No driveway', ''], ['one', 'One car', 'About 10 x 40 ft'], ['two', 'Standard two car', 'About 24 x 30 ft'], ['long', 'Long two car', 'About 20 x 55 ft'], ['big', 'Three car or big pad', '1,600 sq ft or more'], ['know', 'I know the size', 'Length and width']];
  var WALK = [['none', 'No walks'], ['short', 'Front walk', 'About 100 sq ft'], ['long', 'Walks around the house', 'About 250 sq ft']];
  var PATIO = [['none', 'No patio'], ['s', 'Small patio', 'About 150 sq ft'], ['m', 'Medium patio', 'About 300 sq ft'], ['l', 'Large patio', '500 sq ft or more']];
  var GARAGE = [['none', 'No garage floor'], ['one', 'One car garage', 'About 250 sq ft'], ['two', 'Two car garage', 'About 450 sq ft'], ['three', 'Three car garage', 'About 650 sq ft']];
  var OIL = [['0', 'None'], ['1', '1'], ['2', '2'], ['3', '3'], ['4', '4 or more']];
  var RUST = [['0', 'None'], ['1', '1'], ['2', '2'], ['3', '3 or more']];
  function label(k, list){ return list.filter(function(x){ return x[0] === k; })[0][1]; }
  function driveArea(){ if (st.drive === 'know') { var a = (+st.len || 0) * (+st.wid || 0); return a > 0 ? a : 0; } return WASH.drive[st.drive]; }
  function calc(mult){
    mult = mult || 1;
    var d = driveArea() * WASH.pad * mult, w = WASH.walk[st.walk] * WASH.pad * mult, p = WASH.patio[st.patio] * WASH.pad * mult, g = WASH.garage[st.garage] * WASH.pad * mult;
    var parts = [d, w, p].filter(function(x){ return x > 0; }).length;
    var flat = (d + w + p) * WASH.perSqFt;
    var bundle = parts >= 2 ? flat * WASH.bundleOff : 0;
    var garage = g ? (parts ? WASH.garageAddOn : g * WASH.garagePerSqFt) : 0;
    var wash = flat - bundle + garage;
    if (!wash) return null;
    var stains = (+st.oil) * WASH.oil + (+st.rust) * WASH.rust;
    return { area: Math.round(d + w + p + g), parts: parts, bundle: bundle, garage: garage, stains: stains, total: Math.max(WASH.minimum, wash) + stains };
  }
  function what(){
    var a = [];
    if (st.drive !== 'none') a.push(st.drive === 'know' ? 'driveway ' + st.len + ' x ' + st.wid + ' ft' : label(st.drive, DRIVE).toLowerCase() + ' driveway');
    if (st.walk !== 'none') a.push(label(st.walk, WALK).toLowerCase());
    if (st.patio !== 'none') a.push(label(st.patio, PATIO).toLowerCase());
    if (st.garage !== 'none') a.push(label(st.garage, GARAGE).toLowerCase() + ' floor');
    if (+st.oil) a.push(label(st.oil, OIL) + ' oil stain' + (st.oil === '1' ? '' : 's'));
    if (+st.rust) a.push(label(st.rust, RUST) + ' rust area' + (st.rust === '1' ? '' : 's'));
    return a.join(', ');
  }
  return {
    name: 'Power Washing', slug: 'power-washing',
    h1: 'What should we wash?', s1: 'Pick what applies. Rough sizes are fine; we measure on site.',
    h2: 'Where is it?', s2: 'We wash when it is above freezing, so most jobs book spring through fall.',
    body1: function(){
      return '<label class="q-label">Driveway</label>' + chips('drive', DRIVE, st.drive) +
        '<div id="qwKnow"' + (st.drive === 'know' ? '' : ' class="q-hidden"') + '><div class="q-row"><div><label class="q-label" for="qwLen">Length (ft)</label><input type="text" inputmode="numeric" id="qwLen" value="' + esc(st.len) + '"></div><div><label class="q-label" for="qwWid">Width (ft)</label><input type="text" inputmode="numeric" id="qwWid" value="' + esc(st.wid) + '"></div></div></div>' +
        '<label class="q-label">Sidewalks</label>' + chips('walk', WALK, st.walk) +
        '<label class="q-label">Patio</label>' + chips('patio', PATIO, st.patio) +
        '<label class="q-label">Garage floor</label>' + chips('garage', GARAGE, st.garage) +
        '<label class="q-label">Oil stains to treat <i>($' + WASH.oil + ' each)</i></label>' + chips('oil', OIL, st.oil) +
        '<label class="q-label">Rust spots to treat <i>($' + WASH.rust + ' per area)</i></label>' + chips('rust', RUST, st.rust);
    },
    bind1: function(root, refresh){
      bindChips(root, function(k, v){ st[k] = v; if (k === 'drive') $('qwKnow').classList.toggle('q-hidden', v !== 'know'); refresh(); });
      root.addEventListener('input', function(e){ if (e.target.id === 'qwLen') st.len = e.target.value.replace(/[^\d.]/g, ''); if (e.target.id === 'qwWid') st.wid = e.target.value.replace(/[^\d.]/g, ''); refresh(); });
    },
    meter: function(){
      var a = calc(), b = calc(WASH.rangeTop);
      if (!a) return { ready: false, t: 'Pick what to wash', s: 'Driveway, walks, patio or garage floor.' };
      var lo = round(a.total, 5), hi = round(b.total, 5);
      return { ready: true, t: 'About ' + a.area.toLocaleString('en-US') + ' sq ft: ' + money(lo) + (hi > lo ? ' to ' + money(hi) : ''),
        s: a.parts >= 2 ? 'Bundle savings of 10% included.' : 'Pretreat, wash and rinse included.' };
    },
    body2: function(){
      return '<label class="q-label" for="qwSpigot">We hook up to your outdoor water spigot. Is there one we can use?</label><select id="qwSpigot"><option>Yes</option><option>No</option><option>Not sure</option></select>';
    },
    compute: function(){
      var a = calc(), b = calc(WASH.rangeTop), r = {};
      r.low = round(a.total, 5); r.high = round(b.total, 5);
      r.sub = a.parts >= 2 ? 'Includes 10% off for doing more than one area' : 'Pretreat, wash and rinse included';
      r.lines = [['Washing', what()], ['Area', 'About ' + a.area.toLocaleString('en-US') + ' sq ft']];
      if (a.stains) r.lines.push(['Stain treatment', money(a.stains) + ' included']);
      r.details = ['Details: power washing, ' + what(), 'Size: about ' + a.area + ' sq ft',
        'Breakdown (low end): concrete ' + money(a.total - a.stains - a.garage + a.bundle) + (a.bundle ? ', bundle -' + money(a.bundle) : '') + (a.garage ? ', garage ' + money(a.garage) : '') + (a.stains ? ', stains ' + money(a.stains) : '') + ' (minimum ' + money(WASH.minimum) + ')',
        'Water spigot: ' + sel('qwSpigot')];
      return r;
    },
    promise: 'We check the surface on site and confirm the exact price <b>before we start</b>. If it would come in higher, we tell you first and you decide.',
    photoLabel: 'A photo of the area to wash'
  };
})();

/* =============================== SHELL =============================== */
var SERVICES = { 'junk-removal': junk, 'permanent-lights': lights, 'driveway-sealing': sealing, 'power-washing': washing };
var cur = SERVICES[box.getAttribute('data-service')] || junk;
var last = null;

function render1(){
  $('q1h').textContent = cur.h1; $('q1s').textContent = cur.s1;
  var body = $('q1body'); var fresh = body.cloneNode(false); body.parentNode.replaceChild(fresh, body);
  fresh.innerHTML = cur.body1(); cur.bind1(fresh, refresh1);
  $('qMeterSvg').innerHTML = cur.meterSvg ? trailer(0) : '';
  $('qMeterSvg').style.display = cur.meterSvg ? '' : 'none';
  $('qNote1').classList.add('q-hidden');
  $('qFService').value = cur.name;
  $('qPhotoLabel').firstChild.nodeValue = cur.photoLabel + ' ';
  refresh1();
}
function refresh1(){
  var m = cur.meter();
  $('qMeterT').textContent = m.t; $('qMeterS').textContent = m.s;
  if (cur.meterSvg) { var f = $('qMeterSvg').querySelector('.q-fill'), h = Math.round(34 * Math.min(1, m.share || 0)); f.setAttribute('y', 48 - h); f.setAttribute('height', h); }
  $('qTo2').disabled = !m.ready;
}
function render2(){
  $('q2h').textContent = cur.h2; $('q2s').textContent = cur.s2;
  $('q2body').innerHTML = cur.body2();
}
function go(n){
  ['q1', 'q2', 'q3', 'q4'].forEach(function(id, i){ $(id).classList.toggle('q-hidden', i !== n - 1); });
  $('qSvcRow').classList.toggle('q-hidden', n !== 1);
  Array.prototype.forEach.call(box.querySelectorAll('.q-progress i'), function(el, i){ el.classList.toggle('on', i < n); });
  var top = box.getBoundingClientRect().top + window.scrollY - 90;
  if (Math.abs(window.scrollY - top) > 40) window.scrollTo({ top: top, behavior: 'smooth' });
}
function showPrice(){
  var r = cur.compute(); last = r;
  r.text = r.low != null ? money(r.low) + (r.high > r.low ? ' to ' + money(r.high) : '') : 'Quote from photos';
  $('qPriceN').textContent = r.text; $('qPriceS').textContent = r.sub;
  r.lines.push(['Town', sel('qTown')]);
  $('qLines').innerHTML = r.lines.map(function(l){ return '<div class="q-line"><span>' + esc(l[0]) + '</span><span>' + esc(l[1]) + '</span></div>'; }).join('');
  $('qExtra').innerHTML = cur.extra ? cur.extra(r) : '';
  if (cur.bindExtra) cur.bindExtra(showPrice);
  $('qPromise').innerHTML = cur.promise;
  go(3);
}
function submit(e){
  e.preventDefault();
  var err = $('qErr'), name = $('qName').value.trim(), phone = $('qPhone').value.trim(), email = $('qEmail').value.trim();
  if (!name || phone.replace(/\D/g, '').length < 10) { err.textContent = 'Just need your name and a phone number so we can confirm and schedule.'; err.classList.remove('q-hidden'); return; }
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { err.textContent = 'That email does not look right.'; err.classList.remove('q-hidden'); return; }
  var file = $('qPhoto').files[0];
  if (file && file.size > 7.5 * 1024 * 1024) { err.textContent = 'That photo is too large. Try a smaller one, or text photos to (563) 500-2494.'; err.classList.remove('q-hidden'); return; }
  err.classList.add('q-hidden');
  var r = last || cur.compute();
  var d = [cur.name + ' quote: ' + r.text + (r.priority ? ' (PRIORITY)' : ''), '', 'Name: ' + name, 'Phone: ' + phone + ($('qText').checked ? ' (OK to text)' : ''),
    'Email: ' + (email || 'none'), 'Address: ' + ($('qAddr').value.trim() || 'not given'), 'Town: ' + sel('qTown'), ''].concat(r.details);
  if ($('qNotes').value.trim()) d.push('Notes: ' + $('qNotes').value.trim());
  $('qFPrice').value = r.text; $('qFPriority').value = r.priority ? 'yes' : 'no'; $('qFTown').value = sel('qTown'); $('qFDetails').value = d.join('\n');
  var live = /(^|\.)gbgdubuque\.com$|netlify\.app$/.test(location.hostname);
  if (!live) return done(r, name, true);
  var btn = $('qSend'); btn.disabled = true; btn.textContent = 'Sending...';
  fetch('/', { method: 'POST', body: new FormData($('qForm')) })
    .then(function(res){ if (!res.ok) throw new Error(res.status); done(r, name, false); })
    .catch(function(){ err.textContent = 'That did not send. Please call or text (563) 500-2494.'; err.classList.remove('q-hidden'); btn.disabled = false; btn.textContent = 'Send my quote'; });
}
function done(r, name, preview){
  $('qDoneName').textContent = name.split(' ')[0]; $('qDonePrice').textContent = r.text;
  $('qDonePreview').innerHTML = preview ? '<details class="q-more" open><summary>Preview only (not the live site): what GBG would receive</summary><pre style="white-space:pre-wrap;font-size:.8rem;color:#cfcac2">' + esc($('qFDetails').value) + '</pre></details>' : '';
  go(4);
}

$('qTown').innerHTML = TOWNS.map(function(t){ return '<option>' + esc(t) + '</option>'; }).join('');
document.addEventListener('change', function(e){ if (e.target.id === 'qjWhere') { var n = $('qjCurb'); if (n) n.classList.toggle('q-hidden', e.target.selectedIndex !== 0); } });
$('qTown').addEventListener('change', function(){ $('qTownNote').classList.toggle('q-hidden', $('qTown').value !== 'Somewhere else'); });
$('qSvc').value = cur.slug;
$('qSvc').addEventListener('change', function(){ cur = SERVICES[$('qSvc').value]; render1(); });
$('qTo2').addEventListener('click', function(){ render2(); go(2); });
$('qBack1').addEventListener('click', function(){ go(1); });
$('qTo3').addEventListener('click', showPrice);
$('qBack2').addEventListener('click', function(){ go(2); });
$('qForm').addEventListener('submit', submit);
$('qText').addEventListener('change', function(){ this.closest('.q-chk').classList.toggle('on', this.checked); });
$('qRestart').addEventListener('click', function(){ location.reload(); });
var want = new URLSearchParams(location.search).get('service');
if (want && SERVICES[want]) { cur = SERVICES[want]; $('qSvc').value = want; }
render1();
})();
