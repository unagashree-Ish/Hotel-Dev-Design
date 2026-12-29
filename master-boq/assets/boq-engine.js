/* Master BOQ engine: quantities, Excel (ExcelJS) and PDF (jsPDF + autoTable).
   Works in the browser (window.BOQEngine) and in Node (module.exports). */
(function (root) {
  'use strict';

  // ---------- areas, in the order sections appear in each sheet ----------
  var AREAS = [
    { k: 'ENT',  label: 'Main entrance',                 grp: 'RECEPTION LOUNGE', toggle: 'ENT' },
    { k: 'REC',  label: 'Reception',                     grp: 'RECEPTION LOUNGE', toggle: 'REC' },
    { k: 'PAN',  label: 'Reception pantry',              grp: 'RECEPTION LOUNGE', toggle: 'PAN' },
    { k: 'LNG',  label: 'Lounge',                        grp: 'RECEPTION LOUNGE', toggle: 'LNG' },
    { k: 'PWD',  label: 'Powder room / common washroom', grp: 'RECEPTION LOUNGE', toggle: 'PWD' },
    { k: 'ROOM', label: 'Guest rooms (all keys)',        grp: 'TYPICAL ROOMS', toggle: 'ROOM' },
    { k: 'STD',  label: 'Standard rooms',                grp: 'TYPICAL ROOMS', toggle: 'ROOM' },
    { k: 'STE',  label: 'Suite rooms',                   grp: 'TYPICAL ROOMS', toggle: 'ROOM' },
    { k: 'BATH', label: 'Guest bathrooms',               grp: 'TYPICAL ROOMS', toggle: 'ROOM' },
    { k: 'LIFT', label: 'Lift lobby',                    grp: 'TYPICAL FLOOR - LIFT LOBBY', toggle: 'LIFT' },
    { k: 'COR',  label: 'Corridor',                      grp: 'TYPICAL FLOOR CORRIDOR', toggle: 'COR' },
    { k: 'STAIR',label: 'Staircase',                     grp: 'STAIRCASE', toggle: 'STAIR' },
    { k: 'WAY',  label: 'Floor internal wayfinding',     grp: 'FLOOR INTERNAL WAYFINDING', toggle: 'WAY' },
    { k: 'DINE', label: 'Dine area',                     grp: '{DINE} : DINING AREA', toggle: 'DINE' },
    { k: 'KIT',  label: 'Kitchen / live buffet',         grp: '{DINE} : DINING AREA', toggle: 'KIT' },
    { k: 'GAME', label: 'Game zone',                     grp: '{GAME} : GAME ZONE', toggle: 'GAME' },
    { k: 'OPS',  label: 'Operations rooms',              grp: 'OPERATIONS', toggle: 'OPS' },
    { k: 'GEN',  label: 'All common areas',              grp: 'ALL COMMON AREAS', toggle: 'GEN' },
    { k: 'EXT',  label: 'Exterior & façade',             grp: 'EXTERIOR', toggle: 'EXT' },
    { k: 'PARK', label: 'Parking',                       grp: 'EXTERIOR', toggle: 'PARK' },
    { k: 'TERR', label: 'Open-to-sky terrace',           grp: '{DINE} : OPEN-TO-SKY AREA', toggle: 'TERR' }
  ];
  var GRP_BY_CAT = { ART: { EXTERIOR: 'EXTERIOR SIGNAGE' }, PL: { EXTERIOR: 'EXTERNAL LANDSCAPING' } };

  // ---------- sheets, in the order of the sample BOQs ----------
  var SHEETS = [
    { cat: 'MISC',  name: 'MISCELLANEOUS',        suffix: 'MISCELLANEOUS', groupBy: 'sub',
      cols: [['SL NO',6.7,'sl'],['TAG',6.1,'tag'],['ITEM NAME',22,'name'],['DESCRIPTION',99,'desc'],['IMAGE',34.7,'img'],['LOCATION',18,'loc'],['QUANITY',13.9,'qty'],['UNITS',9.7,'unit'],['UNIT COST (CURRENCY)',15.7,'rate'],['TOTAL COST (CURRENCY)',16.3,'total']] },
    { cat: 'CF',    name: 'CUSTOM FURNITURE',     suffix: 'CUSTOM FURNITURE', titleSize: 16,
      cols: [['SL NO',8.3,'sl'],['TAG',11.7,'tag'],['ITEM NAME',20.7,'name'],['DESCRIPTION',133.6,'desc'],['IMAGE',47.6,'img'],['LOCATION',16.6,'loc'],['QUANITY (NO.)',20.7,'qty'],['UNIT COST (CURRENCY)',20.7,'rate'],['TOTAL COST (CURRENCY)',20.7,'total']] },
    { cat: 'BOF',   name: 'BOUGHT-OUT FURNITURE', suffix: 'BOUGHT OUT FURNITURE',
      cols: [['SL NO',8.3,'sl'],['TAG',8.1,'tag'],['ITEM NAME',17.7,'name'],['DESCRIPTION',37.4,'desc'],['IMAGE',43.3,'img'],['LINK',27.7,'link'],['LOCATION',13.7,'loc'],['QUANITY',11,'qty'],['UNIT COST (CURRENCY)',16.1,'rate'],['TOTAL COST (CURRENCY)',15.1,'total']] },
    { cat: 'APP',   name: 'APPLIANCE',            suffix: 'APPLIANCES BOQ', style: 'app', flat: true,
      cols: [['S.No',9.7,'sl'],['Item',18,'name'],['Description',22.9,'desc'],['Link',9.7,'link'],['Location',30.7,'loc'],['Quantity',9.6,'qty'],['Rate',12,'rate'],['Amount',13,'total'],['Remarks',14.3,'remarks']] },
    { cat: 'ACC',   name: 'ACCESSORIES',          suffix: 'ACCESSORIES LIST',
      cols: [['SL NO',9.1,'sl'],['TAG',9.1,'tag'],['ITEM NAME',23.4,'name'],['DESCRIPTION',26.7,'desc'],['IMAGE',26.3,'img'],['LINK',27.3,'link'],['LOCATION',20.7,'loc'],['QUANITY',12.3,'qty'],['QN. EXTRA FOR OPS',10.6,'extra'],['UNIT COST (CURRENCY)',17.7,'rate'],['TOTAL COST (CURRENCY)',16,'total']] },
    { cat: 'LIGHT', name: 'LIGHTING',             suffix: 'DECORATIVE LIGHTING BOQ',
      cols: [['SL NO',7.3,'sl'],['TAG',7.3,'tag'],['ITEM NAME',22.3,'name'],['DESCRIPTION',37,'desc'],['IMAGE',26.7,'img'],['LINK',29,'link'],['LOCATION',16.3,'loc'],['QUANITY',13.6,'qty'],['UNIT COST (CURRENCY)',13,'rate'],['TOTAL COST (CURRENCY)',14.9,'total']] },
    { cat: 'ART',   name: 'ARTWORK + SIGNAGE',    suffix: 'ARTWORK & SIGNAGE BOQ', bodySize: 10, noteTop: true,
      cols: [['SL NO',9.1,'sl'],['DESCRIPTION',35.4,'desc'],['IMAGE',35.6,'img'],['LOCATION',19.3,'loc'],['QUANITY',12.3,'qty'],['UNIT COST (CURRENCY)',13.1,'rate'],['TOTAL COST (CURRENCY)',14.7,'total']] },
    { cat: 'CB',    name: 'CURTAIN + BLINDS',     suffix: 'CURTAINS / BLINDS BOQ',
      cols: [['SL NO',9.1,'sl'],['ITEM NAME',18.6,'name'],['DESCRIPTION',47.1,'desc'],['IMAGE',27.4,'img'],['LOCATION',17.4,'loc'],['QUANITY (RM)',17.4,'qty'],['UNIT',8.1,'unit'],['UNIT COST (CURRENCY)',18,'rate'],['TOTAL COST (CURRENCY)',18.3,'total']] },
    { cat: 'PL',    name: 'PLANTS AND PLANTERS',  suffix: 'PLANTS AND PLANTERS BOQ',
      cols: [['S.No',9.1,'sl'],['Plant Specs',25.7,'name'],['Image',22.3,'img'],['Planter Specs',27.6,'desc'],['Image',23.1,'img2'],['Quantity ',18,'qty'],['Rate',17.4,'rate']] }
  ];

  // Prices are not shown: drop unit cost / total / rate / amount columns from every sheet.
  var PRICE_KEYS = { rate: 1, total: 1 };
  SHEETS.forEach(function (sh) { sh.cols = sh.cols.filter(function (c) { return !PRICE_KEYS[c[2]]; }); });

  var C = { title: 'FFD9F2D0', head: 'FFDCEAF7', section: 'FFD9D9D9', appTitle: 'FFC6E0B4', appHead: 'FFFFE699', black: 'FF000000', red: 'FFFF0000' };
  var FONT = 'Gopher';
  var SITE = 'To be verified at site';

  var DEFAULTS = {
    project: { name: '', landlord: '', location: '', building: '',
      type: 'BTS', existing: 'NO', oliveType: 'OLIVE HOTEL', operational: 'NO' },
    p: { std: 20, ste: 12, floors: 4, wfFloors: 5, washrooms: 1, ops: 3, loungeChairs: 4, liftSeats: 2,
      corridorArt: 2, t4: 3, t6: 0, t2: 0, booths: 2, barStools: 0, handwash: 2,
      dineFloor: 'TERRACE', gameFloor: 'TERRACE', lang: 'KANNADA' },
    areas: { ENT: true, REC: true, PAN: true, LNG: true, PWD: true, ROOM: true, LIFT: true, COR: true, STAIR: true,
      WAY: true, DINE: true, KIT: true, GAME: true, OPS: true, GEN: true, EXT: true, PARK: true, TERR: false }
  };

  function areaInfo(k) { for (var i = 0; i < AREAS.length; i++) if (AREAS[i].k === k) return AREAS[i]; return AREAS[0]; }
  function up(s) { return String(s == null ? '' : s).toUpperCase(); }
  function fill(s, st) {
    return String(s == null ? '' : s).replace(/\{DINE\}/g, up(st.p.dineFloor || 'TERRACE'))
      .replace(/\{GAME\}/g, up(st.p.gameFloor || 'TERRACE')).replace(/\{LANG\}/g, titleCase(st.p.lang || 'Kannada'));
  }
  function titleCase(s) { s = String(s); return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }

  function params(st) {
    var p = {}; for (var k in st.p) p[k] = st.p[k];
    ['std','ste','floors','wfFloors','washrooms','ops','loungeChairs','liftSeats','corridorArt','t4','t6','t2','booths','barStools','handwash']
      .forEach(function (k) { p[k] = Math.max(0, Math.round(num(st.p[k]))); });
    p.keys = p.std + p.ste;
    p.chairs = 4 * p.t4 + 6 * p.t6 + 2 * p.t2;
    p.hasDine = !!st.areas.DINE;
    return p;
  }
  function evalRule(rule, p, q) {
    if (rule == null || rule === '') return null;
    if (rule === 'site') return SITE;
    var names = Object.keys(p);
    var fn = new Function(names.concat(['q', 'Math']).join(','), 'return (' + rule + ');');
    var v = fn.apply(null, names.map(function (n) { return p[n]; }).concat([q, Math]));
    return Math.max(0, Math.round(num(v)));
  }

  // Build the list of rows for every sheet from the library + state (overrides + custom items).
  function compute(lib, st) {
    var p = params(st);
    var out = {};
    SHEETS.forEach(function (sh) { out[sh.cat] = []; });
    var all = lib.items.concat(st.custom || []);
    all.forEach(function (it) {
      var a = areaInfo(it.area);
      var ov = (st.ov && st.ov[it.id]) || {};
      var areaOn = !!st.areas[a.toggle];
      var auto = evalRule(it.qty, p, 0);
      var qty = ov.qty !== undefined && ov.qty !== '' ? (isNaN(Number(ov.qty)) ? ov.qty : Number(ov.qty)) : auto;
      var on = ov.on !== undefined ? ov.on : it.on !== false;
      if (ov.on === undefined && typeof auto === 'number' && auto === 0 && !it.custom) on = false;
      var extra = it.extra != null ? (ov.extra !== undefined && ov.extra !== '' ? Number(ov.extra) : evalRule(it.extra, p, typeof qty === 'number' ? qty : 0)) : null;
      var rate = null;
      var grp = fill(a.grp, st);
      var gmap = GRP_BY_CAT[it.cat]; if (gmap && gmap[grp]) grp = gmap[grp];
      var row = {
        id: it.id, cat: it.cat, area: it.area, areaLabel: a.label, areaOn: areaOn, on: on && areaOn,
        enabled: on, section: grp, sub: it.sub || null, tag: it.tag || '', name: fill(ov.name !== undefined ? ov.name : it.name, st),
        desc: fill(ov.desc !== undefined ? ov.desc : it.desc, st), loc: fill(ov.loc !== undefined ? ov.loc : it.loc, st),
        unit: it.unit || '', link: it.link || '', remarks: it.remarks || '', img: it.img || [], img2: it.img2 || [],
        qty: qty, auto: auto, extra: extra, rate: (rate === null || isNaN(rate)) ? null : rate, custom: !!it.custom, src: it.src
      };
      if (it.cat === 'APP') { if (row.rate === null) row.rate = null; }
      out[it.cat].push(row);
    });
    // order rows: by section order (areas list or MISC sub order), then library order
    SHEETS.forEach(function (sh) {
      var rows = out[sh.cat];
      var order = {};
      if (sh.groupBy === 'sub') {
        ['PAINT WORKS', 'WALL PANELLING WORKS', 'DOORS'].forEach(function (s, i) { order[s] = i; });
        rows.forEach(function (r) { r.section = r.sub || 'OTHER WORKS'; });
      } else {
        AREAS.forEach(function (a, i) { var g = fill(a.grp, st); if (order[g] === undefined) order[g] = i; });
        var gm = GRP_BY_CAT[sh.cat]; if (gm) for (var k in gm) order[gm[k]] = order[k];
      }
      rows.forEach(function (r, i) { r._o = (order[r.section] !== undefined ? order[r.section] : 99) * 1000 + i; });
      rows.sort(function (x, y) { return x._o - y._o; });
    });
    return { rows: out, p: p };
  }

  function lineTotal(r, cat) {
    if (typeof r.qty !== 'number' || r.rate == null) return null;
    var q = r.qty + (cat === 'ACC' && typeof r.extra === 'number' ? r.extra : 0);
    return q * r.rate;
  }

  function summaryRows(st, p) {
    var types = [];
    if (p.std) types.push('STANDARD (' + p.std + ')');
    if (p.ste) types.push('SUITE (' + p.ste + ')');
    var pr = st.project;
    return [
      ['PROPERTY NAME', up(pr.name)], ['PROPERTY LANDLORD', up(pr.landlord)], ['LOCATION', up(pr.location)],
      ['NUMBER OF KEYS', p.keys, true], ['TYPES OF ROOMS - ' + types.length + ' TYPE' + (types.length === 1 ? '' : 'S'), types],
      ['BUILDING TYPE', pr.building], ['TYPE', up(pr.type)], ['EXISTING FURNITURE', up(pr.existing)],
      ['OLIVE TYPE', up(pr.oliveType)], ['OPERATIONAL BEFORE', up(pr.operational)]
    ];
  }

  // ---------------- Excel ----------------
  function colLetter(n) { var s = ''; while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
  var thin = { style: 'thin', color: { argb: 'FF000000' } };
  var BORDER = { top: thin, left: thin, bottom: thin, right: thin };
  var INR = '"₹"\\ #,##0.00;[Red]"₹"\\ \\-#,##0.00';

  function estLines(text, width) {
    if (!text) return 1;
    var per = Math.max(6, width * 1.05);
    return String(text).split('\n').reduce(function (n, l) { return n + Math.max(1, Math.ceil(l.length / per)); }, 0);
  }

  async function buildExcel(ExcelJS, lib, st, getImage) {
    var res = compute(lib, st), p = res.p;
    var wb = new ExcelJS.Workbook();
    wb.creator = 'Master BOQ generator'; wb.created = new Date();
    var proj = up(st.project.name || 'PROJECT');
    var imgCache = {};
    async function imgId(h) {
      if (imgCache[h] !== undefined) return imgCache[h];
      var im = await getImage(h);
      imgCache[h] = im ? { id: wb.addImage({ base64: im.base64, extension: 'jpeg' }), w: im.w, h: im.h } : null;
      return imgCache[h];
    }

    // SUMMARY
    var ws = wb.addWorksheet('SUMMARY', { views: [{ zoomScale: 115 }] });
    ws.columns = [{ width: 9.1 }, { width: 23 }, { width: 44 }];
    ws.mergeCells('A1:C1');
    var c = ws.getCell('A1'); c.value = 'PROPERTY SUMMARY';
    c.font = { name: FONT, size: 16, bold: true }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: C.title } };
    c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; ws.getRow(1).height = 30;
    ws.getCell('A2').value = 'S.NO'; ws.mergeCells('B2:C2'); ws.getCell('B2').value = 'DESCRIPTION';
    ['A2', 'B2', 'C2'].forEach(function (a) { var x = ws.getCell(a); x.font = { name: FONT, size: 12, bold: true }; x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: C.title } }; x.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; x.border = BORDER; });
    ws.getCell('A1').border = BORDER;
    var r = 3;
    summaryRows(st, p).forEach(function (s, i) {
      var vals = Array.isArray(s[1]) ? (s[1].length ? s[1] : ['-']) : [s[1]];
      var start = r;
      vals.forEach(function (v, j) {
        var row = ws.getRow(r); row.height = 19.9;
        if (j === 0) { row.getCell(1).value = i + 1; row.getCell(2).value = s[0]; }
        row.getCell(3).value = v;
        [1, 2, 3].forEach(function (cc) {
          var x = row.getCell(cc); x.border = BORDER;
          x.font = { name: FONT, size: 10, bold: cc === 3 && !!s[2], color: { argb: cc === 3 && s[2] ? C.red : C.black } };
          x.alignment = { horizontal: cc === 3 ? 'left' : 'center', vertical: 'middle', wrapText: true };
        });
        r++;
      });
      if (vals.length > 1) { ws.mergeCells('A' + start + ':A' + (r - 1)); ws.mergeCells('B' + start + ':B' + (r - 1)); }
    });

    for (var si = 0; si < SHEETS.length; si++) {
      var sh = SHEETS[si];
      var rows = res.rows[sh.cat].filter(function (x) { return x.on; });
      var app = sh.style === 'app';
      var w = wb.addWorksheet(sh.name, { views: [{ state: 'frozen', ySplit: 2, zoomScale: app ? 115 : 70 }] });
      w.columns = sh.cols.map(function (cc) { return { width: cc[1] }; });
      var n = sh.cols.length, last = colLetter(n);
      w.mergeCells('A1:' + last + '1');
      var t = w.getCell('A1');
      t.value = proj + ' - ' + sh.suffix;
      t.font = { name: FONT, size: sh.titleSize || (app ? 12 : 14), bold: true, color: { argb: C.black } };
      t.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: app ? C.appTitle : C.title } };
      t.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; t.border = BORDER;
      w.getRow(1).height = 24;
      var hr = w.getRow(2); hr.height = app ? 49.9 : 27;
      sh.cols.forEach(function (cc, i) {
        var x = hr.getCell(i + 1); x.value = cc[0];
        x.font = { name: FONT, size: app ? 11 : 10, bold: true, color: { argb: 'FF0D0D0D' } };
        x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: app ? C.appHead : C.head } };
        x.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; x.border = BORDER;
      });
      var rr = 3;
      if (sh.noteTop && lib.notes && lib.notes[sh.cat]) {
        w.mergeCells('A3:' + last + '3');
        var nc = w.getCell('A3'); nc.value = lib.notes[sh.cat];
        nc.font = { name: FONT, size: 10 }; nc.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true }; nc.border = BORDER;
        w.getRow(3).height = 62.45; rr = 4;
      }
      var sl = 0, curSec = null;
      var qtyCol = 0, rateCol = 0, extraCol = 0;
      sh.cols.forEach(function (cc, i) { if (cc[2] === 'qty') qtyCol = i + 1; if (cc[2] === 'rate') rateCol = i + 1; if (cc[2] === 'extra') extraCol = i + 1; });
      for (var ri = 0; ri < rows.length; ri++) {
        var it = rows[ri];
        if (!sh.flat && it.section !== curSec) {
          curSec = it.section;
          w.mergeCells('A' + rr + ':' + last + rr);
          var sc = w.getCell('A' + rr); sc.value = curSec;
          sc.font = { name: FONT, size: 12, bold: true, color: { argb: C.black } };
          sc.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: C.section } };
          sc.alignment = { horizontal: 'left', vertical: 'middle' }; sc.border = BORDER;
          w.getRow(rr).height = 22; rr++;
        }
        sl++;
        var row = w.getRow(rr);
        var hasImg = (it.img && it.img.length) || (it.img2 && it.img2.length);
        var lines = 1;
        sh.cols.forEach(function (cc) {
          var v = cc[2] === 'desc' || cc[2] === 'name' || cc[2] === 'loc' ? it[cc[2]] : '';
          lines = Math.max(lines, estLines(v, cc[1]));
        });
        var hPt = Math.min(409, Math.max(hasImg ? 120 : (app ? 50 : 30), lines * 14 + 10));
        row.height = hPt;
        for (var ci = 0; ci < n; ci++) {
          var key = sh.cols[ci][2], cell = row.getCell(ci + 1), v = null;
          var bodySize = sh.bodySize || 11;
          var align = { horizontal: 'center', vertical: 'middle', wrapText: true };
          if (key === 'sl') v = sl;
          else if (key === 'tag') v = it.tag || null;
          else if (key === 'name') v = it.name || null;
          else if (key === 'desc') { v = it.desc || null; align.horizontal = 'left'; }
          else if (key === 'loc') v = it.loc || null;
          else if (key === 'unit') v = it.unit || null;
          else if (key === 'remarks') v = it.remarks || (app ? '-' : null);
          else if (key === 'link') {
            if (/^https?:\/\//i.test(it.link)) v = { text: it.link, hyperlink: it.link };
            else v = it.link || (app ? '-' : null);
          }
          else if (key === 'qty') v = it.qty === null ? null : it.qty;
          else if (key === 'extra') v = it.extra;
          else if (key === 'rate') { v = it.rate != null ? it.rate : (app ? '-' : null); }
          else if (key === 'total') {
            if (app) v = it.rate != null && typeof it.qty === 'number' ? { formula: colLetter(rateCol) + rr + '*' + colLetter(qtyCol) + rr } : '-';
            else if (typeof it.qty === 'number') {
              var R = colLetter(rateCol) + rr, Q = colLetter(qtyCol) + rr;
              var qExpr = extraCol ? '(' + Q + '+' + colLetter(extraCol) + rr + ')' : Q;
              v = { formula: 'IF(' + R + '="","",' + R + '*' + qExpr + ')' };
            }
          }
          cell.value = v;
          cell.font = { name: FONT, size: bodySize, bold: key === 'tag', color: { argb: C.black } };
          cell.alignment = align; cell.border = BORDER;
          if (key === 'rate' || key === 'total') cell.numFmt = INR;
          if (key === 'link' && v && v.hyperlink) cell.font = { name: FONT, size: bodySize, color: { argb: 'FF0563C1' }, underline: true };
          if ((key === 'img' || key === 'img2')) {
            var list = key === 'img' ? it.img : it.img2;
            if (list && list.length) {
              var colPx = sh.cols[ci][1] * 7 + 5, rowPx = hPt * 96 / 72;
              var k = Math.min(list.length, 2), slot = colPx / k;
              for (var ii = 0; ii < k; ii++) {
                var im = await imgId(list[ii]);
                if (!im) continue;
                var maxW = slot - 12, maxH = Math.min(rowPx - 12, 240);
                var sc2 = Math.min(maxW / im.w, maxH / im.h);
                var iw = im.w * sc2, ih = im.h * sc2;
                var offX = ii * slot + (slot - iw) / 2, offY = (rowPx - ih) / 2;
                w.addImage(im.id, { tl: { col: ci + offX / colPx, row: rr - 1 + offY / rowPx }, ext: { width: iw, height: ih }, editAs: 'oneCell' });
              }
            }
          }
        }
        rr++;
      }
      if (app && lib.notes && lib.notes.APP) {
        w.mergeCells('A' + rr + ':' + last + rr);
        var an = w.getCell('A' + rr); an.value = lib.notes.APP;
        an.font = { name: FONT, size: 11, color: { argb: C.red } }; an.alignment = { horizontal: 'left', wrapText: true }; an.border = BORDER;
        w.getRow(rr).height = 33;
      }
      w.pageSetup = { orientation: 'landscape', paperSize: 8, fitToPage: true, fitToWidth: 1, fitToHeight: 0 };
    }
    return wb;
  }

  // ---------------- PDF ----------------
  function money(v) { return v == null ? '' : 'Rs. ' + Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

  async function buildPdf(jsPDFCtor, lib, st, getImage) {
    var res = compute(lib, st), p = res.p;
    var doc = new jsPDFCtor({ orientation: 'landscape', unit: 'mm', format: 'a3' });
    var W = doc.internal.pageSize.getWidth(), M = 10;
    var proj = up(st.project.name || 'PROJECT');
    var imgs = {};
    async function img(h) { if (imgs[h] === undefined) imgs[h] = await getImage(h); return imgs[h]; }
    var green = [217, 242, 208], head = [220, 234, 247], grey = [217, 217, 217];
    var tableStyles = { font: 'helvetica', fontSize: 7.5, textColor: 20, lineColor: 0, lineWidth: 0.15, valign: 'middle', cellPadding: 1.6, overflow: 'linebreak' };

    function titleBar(text, color) {
      doc.setFillColor.apply(doc, color); doc.setDrawColor(0); doc.setLineWidth(0.2);
      doc.rect(M, M, W - 2 * M, 10, 'FD');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(0);
      doc.text(text, W / 2, M + 6.8, { align: 'center' });
    }

    // Summary page
    titleBar('PROPERTY SUMMARY', green);
    var sb = [];
    summaryRows(st, p).forEach(function (s, i) {
      var v = Array.isArray(s[1]) ? (s[1].length ? s[1].join('\n') : '-') : (s[1] === '' || s[1] == null ? '-' : String(s[1]));
      sb.push([String(i + 1), s[0], v]);
    });
    doc.autoTable({
      startY: M + 12, margin: { left: M + 60, right: M + 60 }, theme: 'grid',
      head: [['S.NO', 'DESCRIPTION', '']], body: sb,
      styles: Object.assign({}, tableStyles, { fontSize: 10, cellPadding: 2.5 }),
      headStyles: { fillColor: green, textColor: 0, fontStyle: 'bold', halign: 'center' },
      columnStyles: { 0: { halign: 'center', cellWidth: 20 }, 1: { halign: 'center', cellWidth: 80 } },
      didParseCell: function (d) { if (d.section === 'body' && d.row.index === 3 && d.column.index === 2) { d.cell.styles.textColor = [255, 0, 0]; d.cell.styles.fontStyle = 'bold'; } }
    });
    // Sheet abstract (line items per sheet)
    var abs = [], all = 0;
    SHEETS.forEach(function (sh) {
      var n = res.rows[sh.cat].filter(function (x) { return x.on; }).length; all += n;
      abs.push([sh.name, String(n)]);
    });
    abs.push([{ content: 'TOTAL LINE ITEMS', styles: { fontStyle: 'bold', halign: 'right' } }, { content: String(all), styles: { fontStyle: 'bold' } }]);
    doc.autoTable({
      startY: doc.lastAutoTable.finalY + 10, margin: { left: M + 60, right: M + 60 }, theme: 'grid',
      head: [['BOQ SHEET', 'LINE ITEMS']], body: abs,
      styles: Object.assign({}, tableStyles, { fontSize: 10, cellPadding: 2.5 }),
      headStyles: { fillColor: head, textColor: 0, fontStyle: 'bold', halign: 'center' },
      columnStyles: { 1: { halign: 'center' } }
    });

    for (var si = 0; si < SHEETS.length; si++) {
      var sh = SHEETS[si];
      var rows = res.rows[sh.cat].filter(function (x) { return x.on; });
      var app = sh.style === 'app';
      doc.addPage();
      titleBar(proj + ' - ' + sh.suffix, app ? [198, 224, 180] : green);
      var totalW = W - 2 * M;
      var sumW = sh.cols.reduce(function (a, cc) { return a + Math.min(cc[1], 70); }, 0);
      var colStyles = {};
      sh.cols.forEach(function (cc, i) {
        var cw = Math.min(cc[1], 70) / sumW * totalW;
        colStyles[i] = { cellWidth: cw, halign: cc[2] === 'desc' ? 'left' : 'center' };
        if (cc[2] === 'rate' || cc[2] === 'total') colStyles[i].halign = 'right';
      });
      var body = [], meta = [], sl = 0, cur = null;
      if (sh.noteTop && lib.notes && lib.notes[sh.cat]) {
        body.push([{ content: lib.notes[sh.cat], colSpan: sh.cols.length, styles: { halign: 'left', fontSize: 8 } }]); meta.push(null);
      }
      for (var ri = 0; ri < rows.length; ri++) {
        var it = rows[ri];
        if (!sh.flat && it.section !== cur) {
          cur = it.section;
          body.push([{ content: cur, colSpan: sh.cols.length, styles: { fillColor: grey, fontStyle: 'bold', halign: 'left', fontSize: 9 } }]); meta.push(null);
        }
        sl++;
        var hasImg = (it.img && it.img.length) || (it.img2 && it.img2.length);
        var line = sh.cols.map(function (cc) {
          var k = cc[2];
          if (k === 'sl') return String(sl);
          if (k === 'img' || k === 'img2') return '';
          if (k === 'qty') return it.qty == null ? '' : String(it.qty);
          if (k === 'extra') return it.extra == null ? '' : String(it.extra);
          if (k === 'rate') return it.rate != null ? money(it.rate) : (app ? '-' : '');
          if (k === 'total') { var t = lineTotal(it, sh.cat); return t != null ? money(t) : (app ? '-' : ''); }
          if (k === 'link') return it.link || (app ? '-' : '');
          if (k === 'remarks') return it.remarks || (app ? '-' : '');
          return it[k] == null ? '' : String(it[k]);
        });
        body.push(line); meta.push({ it: it, hasImg: hasImg });
      }
      if (app && lib.notes && lib.notes.APP) { body.push([{ content: lib.notes.APP, colSpan: sh.cols.length, styles: { textColor: [255, 0, 0], halign: 'left' } }]); meta.push(null); }
      // preload images for this sheet
      for (var mi = 0; mi < meta.length; mi++) {
        if (meta[mi] && meta[mi].hasImg) {
          var l = meta[mi].it.img.concat(meta[mi].it.img2);
          for (var q = 0; q < l.length; q++) await img(l[q]);
        }
      }
      doc.autoTable({
        startY: M + 10, margin: { left: M, right: M, top: M, bottom: 12 }, theme: 'grid',
        head: [sh.cols.map(function (cc) { return cc[0]; })], body: body,
        styles: tableStyles, columnStyles: colStyles, rowPageBreak: 'avoid',
        headStyles: { fillColor: app ? [255, 230, 153] : head, textColor: 13, fontStyle: 'bold', halign: 'center', fontSize: 8 },
        didParseCell: function (d) {
          if (d.section !== 'body') return;
          var m = meta[d.row.index];
          if (m && m.hasImg) d.cell.styles.minCellHeight = 34;
          var k = sh.cols[d.column.index] && sh.cols[d.column.index][2];
          if (k === 'tag') d.cell.styles.fontStyle = 'bold';
          if (k === 'desc' && d.cell.raw && String(d.cell.raw).length > 900) d.cell.styles.fontSize = 6.5;
        },
        didDrawCell: function (d) {
          if (d.section !== 'body') return;
          var m = meta[d.row.index]; if (!m) return;
          var k = sh.cols[d.column.index] && sh.cols[d.column.index][2];
          if (k !== 'img' && k !== 'img2') return;
          var list = k === 'img' ? m.it.img : m.it.img2;
          if (!list || !list.length) return;
          var cnt = Math.min(2, list.length), slot = d.cell.width / cnt;
          for (var i = 0; i < cnt; i++) {
            var im = imgs[list[i]]; if (!im) continue;
            var mw = slot - 3, mh = Math.min(d.cell.height - 3, 40);
            var s = Math.min(mw / im.w, mh / im.h), iw = im.w * s, ih = im.h * s;
            doc.addImage(im.dataUrl, 'JPEG', d.cell.x + i * slot + (slot - iw) / 2, d.cell.y + (d.cell.height - ih) / 2, iw, ih);
          }
        }
      });
    }
    var pages = doc.getNumberOfPages();
    for (var pg = 1; pg <= pages; pg++) {
      doc.setPage(pg); doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(110);
      doc.text(proj + '  |  Master BOQ  |  Page ' + pg + ' of ' + pages, W / 2, doc.internal.pageSize.getHeight() - 5, { align: 'center' });
    }
    return doc;
  }

  var api = { AREAS: AREAS, SHEETS: SHEETS, DEFAULTS: DEFAULTS, SITE: SITE, compute: compute, params: params,
    lineTotal: lineTotal, buildExcel: buildExcel, buildPdf: buildPdf, money: money };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BOQEngine = api;
})(typeof window !== 'undefined' ? window : this);
