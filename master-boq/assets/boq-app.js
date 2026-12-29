(function () {
  'use strict';
  var E = window.BOQEngine, LIB = window.BOQ_LIBRARY;
  var STORE = 'masterboq.pinksage.v1';
  var THEME_FILE = 'PINK_SAGE';

  var AREA_UI = [
    { t: 'ENT',  label: 'Main entrance', desc: 'Entrance glass doors' },
    { t: 'REC',  label: 'Reception', desc: 'Desk, drop-off console, logo signage, lights, blinds', fixed: true },
    { t: 'PAN',  label: 'Reception pantry', desc: 'Pantry unit, coffee machine, neon sign' },
    { t: 'LNG',  label: 'Lounge', desc: 'Sofa, bench, tables, rugs, cushions, mural', params: [['loungeChairs', 'Arm chairs']] },
    { t: 'PWD',  label: 'Powder room / common washroom', desc: 'Mirror, mirror light, toilet signage', params: [['washrooms', 'Common washrooms']] },
    { t: 'ROOM', label: 'Guest rooms & bathrooms', desc: 'Beds, wardrobes, chairs, mirrors, TVs, kettles, artwork – from the keys' },
    { t: 'LIFT', label: 'Lift lobby', desc: 'Seating, side table, rug and lights on each typical floor', params: [['liftSeats', 'Arm chairs per lobby']] },
    { t: 'COR',  label: 'Corridor', desc: 'Artwork, plants and no-smoking signs on each typical floor', params: [['corridorArt', 'Artworks per floor']] },
    { t: 'STAIR',label: 'Staircase', desc: 'Wall lights, calorie-burner signs' },
    { t: 'WAY',  label: 'Floor internal wayfinding', desc: 'Room door signs (one per key), floor & room-number signs, washroom signs', params: [['wfFloors', 'Floors with wayfinding']] },
    { t: 'DINE', label: 'Dine area', desc: 'Buffet, tables, booths, chairs, lights, mural, blinds', params: [['dineFloor', 'On floor', 'text'], ['t4', '4-seater tables'], ['t6', '6-seater tables'], ['t2', '2-seater tables'], ['booths', 'Booth tables'], ['barStools', 'Bar stools'], ['handwash', 'Handwash points']] },
    { t: 'KIT',  label: 'Kitchen / buffet prep', desc: 'Kitchen counter' },
    { t: 'GAME', label: 'Game zone', desc: 'Foosball table', params: [['gameFloor', 'On floor', 'text']] },
    { t: 'OPS',  label: 'Operations rooms', desc: 'Staff-only signs, roller blinds', params: [['ops', 'Ops rooms / staff doors']] },
    { t: 'GEN',  label: 'All common areas', desc: 'Wall paint, trims, recessed lights, water dispenser' },
    { t: 'EXT',  label: 'Exterior & façade', desc: 'Façade signage, mural, flags, lollipop, landscaping', params: [['lang', 'Regional language', 'text']] },
    { t: 'PARK', label: 'Parking', desc: 'Parking and wayfinding signs, acrylic spoke' },
    { t: 'TERR', label: 'Open-to-sky terrace', desc: 'Plants for open terrace' }
  ];

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function fresh() { var s = clone(E.DEFAULTS); s.ov = {}; s.custom = []; s.tab = 'CF'; return s; }
  var st;
  try { st = JSON.parse(localStorage.getItem(STORE)) || null; } catch (e) { st = null; }
  if (!st || !st.p) st = fresh();
  ['project', 'p', 'areas'].forEach(function (k) { var d = E.DEFAULTS[k]; st[k] = st[k] || {}; for (var x in d) if (st[k][x] === undefined) st[k][x] = d[x]; });
  st.ov = st.ov || {}; st.custom = st.custom || []; st.tab = st.tab || 'CF';

  function save() { try { localStorage.setItem(STORE, JSON.stringify(st)); } catch (e) { /* storage unavailable */ } }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function lib() { return { items: LIB.items, notes: LIB.notes }; }

  // ---------- step 1 & 2 ----------
  $$('[data-proj]').forEach(function (el) {
    var k = el.getAttribute('data-proj'); el.value = st.project[k] || '';
    el.addEventListener('input', function () { st.project[k] = el.value; changed(false); });
  });
  $$('[data-p]').forEach(function (el) {
    var k = el.getAttribute('data-p'); el.value = st.p[k];
    el.addEventListener('input', function () { st.p[k] = el.type === 'number' ? (el.value === '' ? 0 : Number(el.value)) : el.value; changed(true); });
  });

  // ---------- step 3 ----------
  function areaCounts() {
    var c = {}; var all = LIB.items.concat(st.custom);
    all.forEach(function (it) { var a = E.AREAS.filter(function (x) { return x.k === it.area; })[0]; if (a) c[a.toggle] = (c[a.toggle] || 0) + 1; });
    return c;
  }
  function renderAreas() {
    var counts = areaCounts();
    $('#areas').innerHTML = AREA_UI.map(function (a) {
      var on = !!st.areas[a.t];
      var ps = (a.params || []).map(function (p) {
        var t = p[2] === 'text' ? 'text' : 'number';
        return '<label class="f">' + esc(p[1]) + '<input type="' + t + '" ' + (t === 'number' ? 'min="0"' : '') + ' data-ap="' + p[0] + '" value="' + esc(st.p[p[0]]) + '"></label>';
      }).join('');
      return '<div class="area' + (on ? '' : ' off') + '" data-area="' + a.t + '">' +
        '<div class="ah"><div><b>' + esc(a.label) + '</b><small>' + esc(a.desc || '') + ' · ' + (counts[a.t] || 0) + ' items</small></div>' +
        (a.fixed ? '' : '<label class="switch"><input type="checkbox" ' + (on ? 'checked' : '') + ' aria-label="Include ' + esc(a.label) + '"><span></span></label>') +
        '</div>' + (ps ? '<div class="ap">' + ps + '</div>' : '') + '</div>';
    }).join('');
    $$('#areas .area').forEach(function (card) {
      var t = card.getAttribute('data-area');
      var cb = $('input[type=checkbox]', card);
      if (cb) cb.addEventListener('change', function () { st.areas[t] = cb.checked; card.classList.toggle('off', !cb.checked); changed(true); });
      $$('[data-ap]', card).forEach(function (inp) {
        inp.addEventListener('input', function () {
          var k = inp.getAttribute('data-ap');
          st.p[k] = inp.type === 'number' ? (inp.value === '' ? 0 : Number(inp.value)) : inp.value; changed(true);
        });
      });
    });
  }

  // ---------- step 4 ----------
  function renderTabs(res) {
    $('#tabs').innerHTML = E.SHEETS.map(function (sh) {
      var n = res.rows[sh.cat].filter(function (r) { return r.on; }).length;
      return '<button role="tab" type="button" data-tab="' + sh.cat + '" aria-selected="' + (st.tab === sh.cat) + '">' + esc(sh.name) + '<span class="ct">(' + n + ')</span></button>';
    }).join('');
    $$('#tabs button').forEach(function (b) { b.addEventListener('click', function () { st.tab = b.getAttribute('data-tab'); save(); render(); }); });
  }

  function renderTable(res) {
    var sh = E.SHEETS.filter(function (s) { return s.cat === st.tab; })[0];
    var rows = res.rows[sh.cat];
    var hasUnit = sh.cols.some(function (c) { return c[2] === 'unit'; });
    var hasExtra = sh.cols.some(function (c) { return c[2] === 'extra'; });
    var html = '<thead><tr><th style="width:34px"><span class="sr">Include</span></th><th style="width:34px">Sl</th><th style="width:76px">Image</th><th>Item</th><th>Location</th><th>Qty</th>' +
      (hasExtra ? '<th>Extra for ops</th>' : '') + (hasUnit ? '<th>Unit</th>' : '') + '</tr></thead><tbody>';
    var cur = null, sl = 0, cols = 6 + (hasUnit ? 1 : 0) + (hasExtra ? 1 : 0);
    rows.forEach(function (r) {
      if (!sh.flat && r.section !== cur) { cur = r.section; html += '<tr class="sec"><td colspan="' + cols + '">' + esc(cur) + '</td></tr>'; }
      if (r.on) sl++;
      var title = r.name || (r.desc || '').split('\n')[0];
      var img = (r.img && r.img[0]) || (r.img2 && r.img2[0]);
      var autoTxt = r.auto === null ? '' : (typeof r.auto === 'number' ? 'auto ' + r.auto : 'auto: site');
      var edited = st.ov[r.id] && st.ov[r.id].qty !== undefined && st.ov[r.id].qty !== '';
      html += '<tr data-id="' + r.id + '" class="' + (r.areaOn ? (r.on ? '' : 'off') : 'areaoff') + '">' +
        '<td><input type="checkbox" class="inc" ' + (r.enabled ? 'checked' : '') + (r.areaOn ? '' : ' disabled title="Area is turned off"') + ' aria-label="Include ' + esc(title) + '"></td>' +
        '<td>' + (r.on ? sl : '–') + '</td>' +
        '<td>' + (img ? '<img class="thumb" loading="lazy" alt="" src="assets/img/' + img + '.jpg">' : '') + '</td>' +
        '<td><div class="nm">' + (r.tag ? '<span class="tag">' + esc(r.tag) + '</span>' : '') + esc(title) + '</div>' +
        '<span class="badge-area">' + esc(r.areaLabel) + (r.areaOn ? '' : ' · area off') + (r.custom ? ' · added item' : '') + '</span>' +
        '<details' + (openDesc[r.id] ? ' open' : '') + '><summary>Description</summary><textarea class="d" aria-label="Description">' + esc(r.desc) + '</textarea></details>' +
        (r.custom ? '<button type="button" class="btn ghost sm del" style="margin-top:6px">Remove</button>' : '') + '</td>' +
        '<td><input class="l" value="' + esc(r.loc) + '" aria-label="Location"></td>' +
        '<td><input class="q" value="' + esc(r.qty === null ? '' : r.qty) + '" aria-label="Quantity"><span class="auto' + (edited ? ' chg' : '') + '">' + (edited ? 'edited · ' : '') + esc(autoTxt) + '</span></td>' +
        (hasExtra ? '<td>' + esc(r.extra == null ? '' : r.extra) + '</td>' : '') +
        (hasUnit ? '<td>' + esc(r.unit) + '</td>' : '') + '</tr>';
    });
    html += '</tbody>';
    $('#rv').innerHTML = html;
    $$('#rv tr[data-id]').forEach(function (tr) {
      var id = tr.getAttribute('data-id');
      function ov() { return (st.ov[id] = st.ov[id] || {}); }
      $('.inc', tr).addEventListener('change', function (e) { ov().on = e.target.checked; changed(true); });
      $('.q', tr).addEventListener('change', function (e) { var v = e.target.value.trim(); if (v === '') delete ov().qty; else ov().qty = /^site$/i.test(v) ? E.SITE : v; changed(true); });
      $('.l', tr).addEventListener('change', function (e) { ov().loc = e.target.value; changed(false); });
      $('.d', tr).addEventListener('change', function (e) { ov().desc = e.target.value; changed(false); });
      $('details', tr).addEventListener('toggle', function (e) { if (e.target.open) openDesc[id] = true; else delete openDesc[id]; });
      var del = $('.del', tr);
      if (del) del.addEventListener('click', function () { st.custom = st.custom.filter(function (c) { return c.id !== id; }); delete st.ov[id]; changed(true); });
    });
    // add-form areas
    $('#addArea').innerHTML = E.AREAS.map(function (a) { return '<option value="' + a.k + '">' + esc(a.label) + '</option>'; }).join('');
  }

  function renderStats(res) {
    var lines = 0;
    E.SHEETS.forEach(function (sh) { res.rows[sh.cat].forEach(function (r) { if (r.on) lines++; }); });
    $('#keysOut').textContent = res.p.keys;
    $('#stats').innerHTML =
      '<div class="stat"><span>Project</span><b>' + esc(st.project.name || '—') + '</b></div>' +
      '<div class="stat"><span>Keys</span><b>' + res.p.keys + '</b></div>' +
      '<div class="stat"><span>Typical floors</span><b>' + res.p.floors + '</b></div>' +
      '<div class="stat"><span>Line items</span><b>' + lines + '</b></div>';
  }

  var tm = null, openDesc = {};
  function changed(full) {
    save();
    if (tm) clearTimeout(tm);
    tm = setTimeout(function () { render(full); }, full ? 120 : 300);
  }
  function render(full) {
    var res = E.compute(lib(), st);
    renderStats(res);
    if (full !== false) {
      var a = document.activeElement, rid = null, cls = null;
      var tr = a && a.closest ? a.closest('#rv tr[data-id]') : null;
      if (tr && a.tagName !== 'BUTTON') { rid = tr.getAttribute('data-id'); cls = (a.className || '').split(' ')[0]; }
      renderTabs(res);
      renderTable(res);
      if (rid && cls) { var el = document.querySelector('#rv tr[data-id="' + rid + '"] .' + cls); if (el) el.focus(); }
    }
  }

  // ---------- add / reset ----------
  $('#addBtn').addEventListener('click', function () { $('#addForm').classList.add('show'); $('#addForm [name=name]').focus(); });
  $('#addCancel').addEventListener('click', function () { $('#addForm').classList.remove('show'); });
  $('#addForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, q = f.qty.value.trim();
    st.custom.push({
      id: 'cu' + Date.now(), custom: true, cat: st.tab, area: f.area.value,
      qty: /^site$/i.test(q) ? 'site' : String(Number(q) || 0), tag: f.tag.value, name: f.name.value, desc: f.desc.value,
      loc: f.loc.value, unit: f.unit.value, rate: null, link: f.link.value,
      img: [], img2: [], on: true
    });
    f.reset(); f.qty.value = '1'; $('#addForm').classList.remove('show'); changed(true);
  });
  confirmClick($('#resetSheet'), 'Click again to clear this sheet’s edits', function () {
    E.compute(lib(), st).rows[st.tab].forEach(function (r) { delete st.ov[r.id]; });
    changed(true);
  });
  confirmClick($('#resetAll'), 'Click again to clear everything', function () {
    st = fresh(); save(); location.reload();
  });

  // ---------- save / load ----------
  function fileBase() { return (st.project.name || 'PROJECT').toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '') + '_MASTER_BOQ_' + THEME_FILE; }
  // In a Claude artifact preview, files are saved through the host's downloads capability;
  // on the website a normal browser download is used.
  var dlNs = null;
  try { if (window.claude && window.claude.use) window.claude.use('downloads').then(function (n) { dlNs = n; }, function () {}); } catch (e) { /* not in a preview */ }
  async function download(blob, name) {
    if (dlNs) {
      try { await dlNs.save({ filename: name, data: blob }); return true; }
      catch (e) { if (e && e.code === 'declined') return false; if (e && e.code === 'rate_limited') throw new Error('another save is still open'); }
    }
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    return true;
  }
  // Two-click confirmation (browser pop-ups are blocked in some viewers).
  function confirmClick(btn, label, fn) {
    var orig = btn.textContent;
    btn.addEventListener('click', function () {
      if (btn.dataset.armed) { delete btn.dataset.armed; btn.textContent = orig; fn(); return; }
      btn.dataset.armed = '1'; btn.textContent = label;
      setTimeout(function () { if (btn.dataset.armed) { delete btn.dataset.armed; btn.textContent = orig; } }, 4000);
    });
  }
  $('#saveJson').addEventListener('click', function () {
    download(new Blob([JSON.stringify({ theme: THEME_FILE, saved: new Date().toISOString(), state: st }, null, 1)], { type: 'application/json' }), fileBase() + '.json').catch(function (e) { status('Could not save: ' + e.message); });
  });
  $('#loadJson').addEventListener('change', function (e) {
    var f = e.target.files[0]; if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
      try { var d = JSON.parse(rd.result); st = d.state || d; save(); location.reload(); }
      catch (err) { status('That file could not be read as a saved BOQ project.'); }
    };
    rd.readAsText(f);
  });

  // ---------- exports ----------
  var cache = {};
  function getImage(h) {
    if (cache[h]) return cache[h];
    cache[h] = fetch('assets/img/' + h + '.jpg').then(function (r) { if (!r.ok) throw new Error(); return r.blob(); })
      .then(function (b) { return new Promise(function (ok) { var rd = new FileReader(); rd.onload = function () { ok(rd.result); }; rd.readAsDataURL(b); }); })
      .then(function (dataUrl) { var d = LIB.dims[h] || [400, 400]; return { dataUrl: dataUrl, base64: dataUrl.split(',')[1], w: d[0], h: d[1] }; })
      .catch(function () { return null; });
    return cache[h];
  }
  function status(t) { $('#status').textContent = t; }
  function busy(btn, on, label) { btn.disabled = on; if (label) btn.textContent = label; }
  $('#dlXlsx').addEventListener('click', async function () {
    var b = this; busy(b, true, 'Building Excel…'); status('Building the Excel file with images…');
    try {
      var wb = await E.buildExcel(window.ExcelJS, lib(), st, getImage);
      var buf = await wb.xlsx.writeBuffer();
      var ok = await download(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), fileBase() + '.xlsx');
      status(ok ? 'Excel file downloaded.' : 'Download cancelled.');
    } catch (err) { console.error(err); status('Could not build the Excel file: ' + err.message); }
    busy(b, false, 'Download Excel (.xlsx)');
  });
  $('#dlPdf').addEventListener('click', async function () {
    var b = this; busy(b, true, 'Building PDF…'); status('Building the PDF with images…');
    try {
      var doc = await E.buildPdf(window.jspdf.jsPDF, lib(), st, getImage);
      var ok2 = await download(doc.output('blob'), fileBase() + '.pdf');
      status(ok2 ? 'PDF downloaded.' : 'Download cancelled.');
    } catch (err) { console.error(err); status('Could not build the PDF: ' + err.message); }
    busy(b, false, 'Download PDF');
  });

  $('#dlXlsx2').addEventListener('click', function () { $('#dlXlsx').click(); });
  $('#dlPdf2').addEventListener('click', function () { $('#dlPdf').click(); });
  renderAreas();
  render(true);
})();
