/* GBG instant quote calculator.
   One calculator for the whole site. The markup comes from build.py (quote_html) so Netlify can see the form.
   Services plug in through SERVICES below; junk removal is the first one.
   Junk removal pricing locked by Ricky 2026-12-03. */
(function(){
'use strict';
var box = document.getElementById('gbgQuote');
if (!box) return;

/* ===================== JUNK REMOVAL PRICING (locked 2026-12-03) ===================== */
var JUNK = {
  // Lean high on purpose (Ricky 2026-12-03): better to come in under the quote on site than over it.
  trailerYards: 12,                 // assumed usable trailer volume; set to the real trailer once measured
  looseFactor: 1.25,                // junk never packs tight: every item counts 25% bigger
  singleMaxYards: 2.5,              // one item this size or smaller is the $75 single-item price
  tiers: [                          // max = share of one trailer
    { id: 'single',  name: 'Single item',           price: 75,  max: 0.25, batched: true },
    { id: 'quarter', name: 'Quarter trailer',       price: 150, max: 0.25, batched: true },
    { id: 'half',    name: 'Half trailer',          price: 250, max: 0.5 },
    { id: 'three',   name: 'Three-quarter trailer', price: 325, max: 0.75 },
    { id: 'full',    name: 'Full trailer',          price: 400, max: 1 }
  ],
  extraTrailer: 350,                // each additional full trailer on the same job
  priority: 250,                    // flat, any size under half a trailer
  freon: 25,                        // per fridge, freezer or AC
  nearTop: 0.8,                     // past 80% of a tier, show a range up to the next tier
  overflowRange: 0.25               // up to 25% over the last full trailer shows a range, not a full extra trailer
};
var BATCH_COPY = 'Loads under a half trailer are batched with other pickups in your area for efficient routing, so timing is not guaranteed. Want it moved to the front of the line? Priority Scheduling is $250 flat, any size, and gets you on the schedule within 2 to 3 business days, weather and safety permitting.';

// [id, name, cubic yards, freon?, note]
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
    ['boxs', 'Small box', 0.05, 0, 'Shoebox to banker box'], ['box', 'Medium box', 0.11, 0, 'Standard moving box'], ['boxl', 'Large box or tote', 0.2], ['yardbag', 'Yard waste bag', 0.15], ['carpet', 'Carpet from one room (rolled)', 0.75]
  ]]
];
var LOADS = [
  { id: 'single', name: 'Single item', sub: 'One piece', share: 0.06 },
  { id: 'quarter', name: 'Quarter trailer', sub: 'A small room', share: 0.25 },
  { id: 'half', name: 'Half trailer', sub: 'A packed 1-car garage', share: 0.5 },
  { id: 'three', name: 'Three quarters', sub: 'A big basement', share: 0.75 },
  { id: 'full', name: 'Full trailer', sub: 'Whole garage or move out', share: 1 },
  { id: 'two', name: 'Two trailers', sub: 'Whole house cleanout', share: 2 }
];
var NO_TAKE = [
  ['paint', 'Paint, solvents or chemicals'], ['propane', 'Propane tanks or motor oil'],
  ['asbestos', 'Asbestos or anything that may contain it'], ['bio', 'Biohazard', 'Animal waste, rot, mold'], ['hoarder', 'Hoarder cleanout']
];
var TOWNS = ['Dubuque', 'Asbury', 'East Dubuque', 'Sageville', 'Centralia', 'Sherrill', 'Peosta', 'Epworth', 'Durango', 'Kieler', 'Galena',
  'Cuba City', 'Hazel Green', 'Farley', 'Dyersville', 'Bellevue', 'Platteville', 'Elizabeth', 'Somewhere else'];
/* ==================================================================================== */

var $ = function(id){ return document.getElementById(id); };
var state = { mode: 'items', qty: {}, load: null, no: {} };
var last = null;
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function money(n){ return '$' + Math.round(n).toLocaleString('en-US'); }
function item(id){ for (var c = 0; c < ITEMS.length; c++) for (var i = 0; i < ITEMS[c][1].length; i++) if (ITEMS[c][1][i][0] === id) return ITEMS[c][1][i]; }
function sel(id){ var s = $(id); return s.options[s.selectedIndex].text; }
function tier(id){ return JUNK.tiers.filter(function(t){ return t.id === id; })[0]; }

function load(){
  var yards = 0, count = 0, freon = 0, list = [], maxRaw = 0;
  if (state.mode === 'items') {
    Object.keys(state.qty).forEach(function(id){
      var q = state.qty[id]; if (!q) return;
      var it = item(id); yards += it[2] * q * JUNK.looseFactor; count += q; if (it[3]) freon += q; maxRaw = Math.max(maxRaw, it[2]);
      list.push(q + ' x ' + it[1]);
    });
  } else if (state.load) {
    var L = LOADS.filter(function(l){ return l.id === state.load; })[0];
    yards = L.share * JUNK.trailerYards; count = L.id === 'single' ? 1 : 2;
    list.push(L.name + ' (' + sel('qArea') + ')');
  }
  return { yards: yards, share: yards / JUNK.trailerYards, count: count, freon: freon, list: list, maxRaw: maxRaw };
}

// Price for a load: returns {tier, low, high, label}
function price(v){
  var s = v.share, t, extra = 0;
  if (s <= 0) return null;
  if (state.mode === 'load') {
    if (state.load === 'two') { t = tier('full'); extra = 1; }
    else t = tier(state.load);
  } else if (v.count === 1 && v.maxRaw <= JUNK.singleMaxYards) t = tier('single');
  else if (s <= 0.25) t = tier('quarter');
  else if (s <= 0.5) t = tier('half');
  else if (s <= 0.75) t = tier('three');
  else if (s <= 1) t = tier('full');
  else { t = tier('full'); extra = Math.ceil(s - 1); }
  var low = t.price + extra * JUNK.extraTrailer + v.freon * JUNK.freon;
  var high = low;
  if (state.mode === 'items' && !extra && t.id !== 'single' && t.id !== 'full' && s > t.max * JUNK.nearTop) {
    var next = JUNK.tiers[JUNK.tiers.indexOf(t) + 1];
    high = next.price + v.freon * JUNK.freon;
  }
  // Only a little over the last full trailer: show a range instead of charging the whole extra trailer outright.
  if (state.mode === 'items' && extra && (s - Math.floor(s)) > 0 && (s - Math.floor(s)) <= JUNK.overflowRange) {
    low -= JUNK.extraTrailer;
  }
  var label = t.name + (extra ? ' + ' + extra + ' more trailer' + (extra > 1 ? 's' : '') : '');
  return { tier: t, extra: extra, low: low, high: high, label: label };
}

function quoteOnly(){
  var a = [];
  if ($('qCommercial').checked) a.push('commercial or construction debris');
  if ($('qHeavy').checked) a.push('concrete, dirt or rock');
  return a;
}

/* ---------- render ---------- */
function trailer(share){
  var h = Math.round(34 * Math.min(1, share));
  return '<svg viewBox="0 0 160 70" aria-hidden="true"><rect x="20" y="14" width="110" height="36" rx="3" fill="none" stroke="#9a968f" stroke-width="2.5"/>' +
    '<rect x="23" y="' + (48 - h) + '" width="104" height="' + h + '" fill="#e36b1e" opacity=".85" class="q-fill"/>' +
    '<line x1="130" y1="44" x2="152" y2="44" stroke="#9a968f" stroke-width="2.5" stroke-linecap="round"/>' +
    '<circle cx="58" cy="56" r="9" fill="#0c0c0e" stroke="#9a968f" stroke-width="2.5"/><circle cx="84" cy="56" r="9" fill="#0c0c0e" stroke="#9a968f" stroke-width="2.5"/></svg>';
}

function render(){
  var h = '';
  ITEMS.forEach(function(c){
    h += '<div class="q-cat"><h4>' + esc(c[0]) + '</h4>';
    c[1].forEach(function(it){
      h += '<div class="q-item" data-id="' + it[0] + '"><div>' + esc(it[1]) + (it[4] ? '<small>' + esc(it[4]) + '</small>' : '') + '</div>' +
        '<div class="q-ctr"><button type="button" data-d="-1" aria-label="Remove one ' + esc(it[1]) + '">&minus;</button><input class="q-num" type="number" min="0" max="300" inputmode="numeric" value="0" aria-label="How many: ' + esc(it[1]) + '">' +
        '<button type="button" data-d="1" aria-label="Add one ' + esc(it[1]) + '">+</button></div></div>';
    });
    h += '</div>';
  });
  $('qItems').innerHTML = h;
  $('qLoads').innerHTML = LOADS.map(function(l){
    var p = l.id === 'two' ? tier('full').price + JUNK.extraTrailer : tier(l.id).price;
    return '<button type="button" class="q-load" data-id="' + l.id + '">' + trailer(l.share) + esc(l.name) + '<b>' + money(p) + '</b></button>';
  }).join('');
  $('qMeterSvg').innerHTML = trailer(0);
  $('qNo').innerHTML = NO_TAKE.map(function(n){
    return '<label class="q-chk"><input type="checkbox" value="' + n[0] + '"><span>' + esc(n[1]) + (n[2] ? '<small>' + esc(n[2]) + '</small>' : '') + '</span></label>';
  }).join('');
  $('qTown').innerHTML = TOWNS.map(function(t){ return '<option>' + esc(t) + '</option>'; }).join('');
  $('qBatchCopy').textContent = BATCH_COPY;
}

function refresh1(){
  var v = load(), p = price(v), qo = quoteOnly();
  var hgt = Math.round(34 * Math.min(1, v.share)), f = $('qMeterSvg').querySelector('.q-fill');
  f.setAttribute('y', 48 - hgt); f.setAttribute('height', hgt);
  if (p) {
    $('qMeterT').textContent = p.label + ': ' + money(p.low) + (p.high > p.low ? ' to ' + money(p.high) : '');
    $('qMeterS').textContent = state.mode === 'items' ? v.count + ' item' + (v.count === 1 ? '' : 's') + (v.share <= 1 ? ', about ' + Math.max(5, Math.round(v.share * 100)) + '% of a trailer' : '') : 'Based on the size you picked';
  } else if (qo.length) {
    $('qMeterT').textContent = 'Quote from photos';
    $('qMeterS').textContent = 'We price ' + qo.join(' and ') + ' from photos.';
  } else {
    $('qMeterT').textContent = 'Nothing added yet';
    $('qMeterS').textContent = state.mode === 'items' ? 'Add items to see your price.' : 'Pick the size that looks closest.';
  }
  $('qTo2').disabled = !(p || qo.length);
}

function go(n){
  ['q1', 'q2', 'q3', 'q4'].forEach(function(id, i){ $(id).classList.toggle('q-hidden', i !== n - 1); });
  Array.prototype.forEach.call(box.querySelectorAll('.q-progress i'), function(el, i){ el.classList.toggle('on', i < n); });
  var top = box.getBoundingClientRect().top + window.scrollY - 90;
  if (Math.abs(window.scrollY - top) > 40) window.scrollTo({ top: top, behavior: 'smooth' });
}

function result(){
  var v = load(), p = price(v), qo = quoteOnly();
  var pri = p && p.tier.batched && !p.extra && $('qPriority').checked;
  var r = { v: v, p: p, qo: qo, priority: pri };
  if (p) {
    r.low = pri ? JUNK.priority + v.freon * JUNK.freon : p.low;
    r.high = pri ? r.low : p.high;
    r.text = money(r.low) + (r.high > r.low ? ' to ' + money(r.high) : '');
  } else r.text = 'Quote from photos';
  return r;
}

function showPrice(){
  var r = result(); last = r;
  $('qPriceN').textContent = r.text;
  $('qPriceS').textContent = r.p ? (r.qo.length ? 'Plus a photo quote for the ' + r.qo.join(' and ') : (r.high > r.low ? 'Your load sits near the next size up' : 'Your price for what you told us')) : 'We price this from your photos';
  var lines = [['What is going', r.v.list.join(', ') || r.qo.join(', ')]];
  if (r.p) lines.push(['Load size', r.p.label]);
  if (r.v.freon) lines.push(['Freon appliances', r.v.freon + ' x ' + money(JUNK.freon) + ' included']);
  if (r.priority) lines.push(['Scheduling', 'Priority, within 2 to 3 business days']);
  else if (r.p) lines.push(['Scheduling', r.p.tier.batched ? 'Batched with nearby pickups' : 'Standard queue']);
  lines.push(['Pickup', sel('qWhere') + (+$('qFlights').value ? ', ' + sel('qFlights').toLowerCase() + ' of stairs' : '')]);
  lines.push(['Town', sel('qTown')]);
  $('qLines').innerHTML = lines.map(function(l){ return '<div class="q-line"><span>' + esc(l[0]) + '</span><span>' + esc(l[1]) + '</span></div>'; }).join('');
  $('qBatch').classList.toggle('q-hidden', !(r.p && r.p.tier.batched && !r.p.extra));
  go(3);
}

function details(r, d){
  var t = ['Junk removal quote: ' + r.text + (r.priority ? ' (PRIORITY)' : ''), '',
    'Name: ' + d.name, 'Phone: ' + d.phone + (d.text ? ' (OK to text)' : ''), 'Email: ' + (d.email || 'none'),
    'Address: ' + (d.address || 'not given'), 'Town: ' + sel('qTown'), '',
    'What is going: ' + (r.v.list.join(', ') || 'see quote-only items')];
  if (r.p) t.push('Load size: ' + r.p.label + (state.mode === 'items' ? ' (about ' + Math.round(r.v.share * 100) + '% of a trailer, ' + (Math.round(r.v.yards * 10) / 10) + ' cu yd)' : ''));
  if (r.v.freon) t.push('Freon appliances: ' + r.v.freon);
  if (r.qo.length) t.push('QUOTE FROM PHOTOS: ' + r.qo.join(', '));
  t.push('Scheduling: ' + (r.priority ? 'Priority Scheduling, $250 flat' : r.p && r.p.tier.batched ? 'Batched with nearby pickups' : 'Standard queue'));
  t.push('Pickup: ' + sel('qWhere') + ', stairs: ' + sel('qFlights') + ', long carry: ' + ($('qCarry').checked ? 'yes' : 'no') + ', take apart: ' + ($('qApart').checked ? 'yes' : 'no'));
  var no = NO_TAKE.filter(function(n){ return state.no[n[0]]; }).map(function(n){ return n[1]; });
  if (no.length) t.push('FLAGGED, we do not take: ' + no.join(', '));
  if (d.notes) t.push('Notes: ' + d.notes);
  return t.join('\n');
}

function submit(e){
  e.preventDefault();
  var err = $('qErr'), name = $('qName').value.trim(), phone = $('qPhone').value.trim(), email = $('qEmail').value.trim();
  if (!name || phone.replace(/\D/g, '').length < 10) { err.textContent = 'Just need your name and a phone number so we can confirm and schedule.'; err.classList.remove('q-hidden'); return; }
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { err.textContent = 'That email does not look right.'; err.classList.remove('q-hidden'); return; }
  var file = $('qPhoto').files[0];
  if (file && file.size > 7.5 * 1024 * 1024) { err.textContent = 'That photo is too large. Try a smaller one, or text photos to (563) 500-2494.'; err.classList.remove('q-hidden'); return; }
  err.classList.add('q-hidden');
  var r = last || result();
  var d = { name: name, phone: phone, email: email, address: $('qAddr').value.trim(), notes: $('qNotes').value.trim(), text: $('qText').checked };
  $('qFPrice').value = r.text;
  $('qFPriority').value = r.priority ? 'yes' : 'no';
  $('qFTown').value = sel('qTown');
  $('qFDetails').value = details(r, d);
  var live = /(^|\.)gbgdubuque\.com$|netlify\.app$/.test(location.hostname);
  if (!live) { done(r, d, true); return; }
  var btn = $('qSend'); btn.disabled = true; btn.textContent = 'Sending...';
  fetch('/', { method: 'POST', body: new FormData($('qForm')) })
    .then(function(res){ if (!res.ok) throw new Error(res.status); done(r, d, false); })
    .catch(function(){ err.textContent = 'That did not send. Please call or text (563) 500-2494.'; err.classList.remove('q-hidden'); btn.disabled = false; btn.textContent = 'Send my quote'; });
}

function done(r, d, preview){
  $('qDoneName').textContent = d.name.split(' ')[0];
  $('qDonePrice').textContent = r.text;
  $('qDonePreview').innerHTML = preview ? '<details class="q-more" open><summary>Preview only (not the live site): what GBG would receive</summary><pre style="white-space:pre-wrap;font-size:.8rem;color:#cfcac2">' + esc($('qFDetails').value) + '</pre></details>' : '';
  go(4);
}

/* ---------- wire up ---------- */
render();
$('qItems').addEventListener('click', function(e){
  var b = e.target.closest('button[data-d]'); if (!b) return;
  var row = b.closest('.q-item'), id = row.getAttribute('data-id');
  setQty(row, (state.qty[id] || 0) + (+b.getAttribute('data-d')));
});
function setQty(row, n){
  var q = Math.max(0, Math.min(300, Math.round(+n || 0)));
  state.qty[row.getAttribute('data-id')] = q; row.querySelector('.q-num').value = q; row.classList.toggle('has', q > 0); refresh1();
}
$('qItems').addEventListener('change', function(e){ if (e.target.classList.contains('q-num')) setQty(e.target.closest('.q-item'), e.target.value); });
$('qItems').addEventListener('focusin', function(e){ if (e.target.classList.contains('q-num')) e.target.select(); });
$('qLoads').addEventListener('click', function(e){
  var b = e.target.closest('.q-load'); if (!b) return;
  state.load = b.getAttribute('data-id');
  Array.prototype.forEach.call(box.querySelectorAll('.q-load'), function(x){ x.classList.toggle('on', x === b); });
  refresh1();
});
Array.prototype.forEach.call(box.querySelectorAll('.q-tab'), function(t){
  t.addEventListener('click', function(){
    state.mode = t.getAttribute('data-mode');
    Array.prototype.forEach.call(box.querySelectorAll('.q-tab'), function(x){ x.classList.toggle('on', x === t); x.setAttribute('aria-selected', x === t); });
    $('qItems').classList.toggle('q-hidden', state.mode !== 'items');
    $('qLoadMode').classList.toggle('q-hidden', state.mode !== 'load');
    refresh1();
  });
});
$('qNo').addEventListener('change', function(e){
  var cb = e.target; if (cb.type !== 'checkbox') return;
  state.no[cb.value] = cb.checked; cb.closest('.q-chk').classList.toggle('on', cb.checked);
  var picked = NO_TAKE.filter(function(n){ return state.no[n[0]]; }).map(function(n){ return n[1].toLowerCase(); });
  $('qNoNote').innerHTML = picked.length ? '<b>We are not set up for ' + esc(picked.join(', ')) + '.</b> Leave those out and we can still take the rest.' : '';
  $('qNoNote').classList.toggle('q-hidden', !picked.length);
});
['qCommercial', 'qHeavy'].forEach(function(id){ $(id).addEventListener('change', function(){ this.closest('.q-chk').classList.toggle('on', this.checked); refresh1(); }); });
['qCarry', 'qApart', 'qPriority', 'qText'].forEach(function(id){ $(id).addEventListener('change', function(){ this.closest('.q-chk').classList.toggle('on', this.checked); if (id === 'qPriority' && !$('q3').classList.contains('q-hidden')) showPrice(); }); });
$('qTown').addEventListener('change', function(){ $('qTownNote').classList.toggle('q-hidden', $('qTown').value !== 'Somewhere else'); });
$('qTo2').addEventListener('click', function(){ go(2); });
$('qBack1').addEventListener('click', function(){ go(1); });
$('qTo3').addEventListener('click', showPrice);
$('qBack2').addEventListener('click', function(){ go(2); });
$('qForm').addEventListener('submit', submit);
$('qRestart').addEventListener('click', function(){ location.hash = 'quote'; location.reload(); });
refresh1();
})();
