/* Клиенты, цены, акты, табель, выписки, требования закона, архив. Данные — в том же хранилище S.D. */
window.EliteOffice = function (A) {
"use strict";
var S = A.S, T = A.T, esc = A.esc, val = A.val, I = A.I, INV = A.INV, MIN = 6e4, H = 36e5, DAY = 864e5, iso = INV.iso, dmy = INV.dmy, eur = INV.eur, inp = INV.inp;
var DOC = window.EliteDoc({ esc: esc, T: T, tr: A.tr, load: INV.load, co: INV.co, save2: INV.save2, toast: A.toast });
var $ = function (s) { return document.querySelector(s); };
function pad(n) { return (n < 10 ? "0" : "") + n; }
function hhmm(ms) { var m = Math.round(ms / MIN), n = m < 0; m = Math.abs(m); return (n ? "−" : "") + Math.floor(m / 60) + ":" + pad(m % 60); }
function copy(x) { return JSON.parse(JSON.stringify(x)); }
function btn(act, t, c, x) { return '<button type="button" class="btn ' + (c || "") + '" data-act="' + act + '" ' + (x || "") + ">" + t + "</button>"; }
function phone8(s) { var d = String(s || "").replace(/\D/g, ""); return d.length > 8 && d.indexOf("371") === 0 ? d.slice(3) : d; }

/* ---------- прайс: цены с сайта, в евро с PVN; [код, группа, lv, ru, en, [легковой, джип/минивэн, бус], «от», виды работ, шт] ---------- */
var GD = { s: "sr", d: "dr", f: "ppf", n: "tint" }, GR = ["w", "i", "b", "c", "t", "s", "d", "f", "n"], PR0 = [
  ["w1", "w", "Virsbūves noskalošana, stiklu un sliekšņu noslaucīšana", "Ополаскивание кузова, протирка стёкол и порогов", "Body rinse, glass and sill wipe", [15, 19, 20], 0, ["wash"]],
  ["w2", "w", "Mazgāšana, vaskošana, paklāju tīrīšana", "Мойка, воск, чистка ковриков", "Wash, wax, mat cleaning", [30, 35, 39], 0, ["wash"]],
  ["w3", "w", "Mazgāšana, vaskošana, salona tīrīšana", "Мойка, воск, уборка салона", "Wash, wax, interior cleaning", [57, 66, 75], 0, ["wash", "interior"]],
  ["w4", "w", "Stiklu tīrīšana", "Чистка стёкол", "Glass cleaning", [10, 12, 15], 0, ["wash"]],
  ["w5", "w", "Dzinēja nodalījuma mazgāšana", "Мойка моторного отсека", "Engine bay wash", [20, 20, 20], 1, ["engine"]],
  ["w6", "w", "Asfalta, darvas un sāls noņemšana no virsbūves", "Удаление битума, смолы и соли с кузова", "Tar and salt removal", [40, 40, 45], 1, ["wash"]],
  ["i1", "i", "Salona putekļsūkšana", "Пылесос салона", "Interior vacuuming", [16, 19, 24], 0, ["interior"]],
  ["i2", "i", "Salona tīrīšana", "Уборка салона", "Interior cleaning", [38, 42, 45], 0, ["interior"]],
  ["i3", "i", "Ādas salona tīrīšana un kopšana ar losjonu", "Чистка кожаного салона и уход лосьоном", "Leather cleaning and lotion", [50, 60, 60], 1, ["interior"]],
  ["i4", "i", "Pilna salona ķīmiskā tīrīšana ar žāvēšanu", "Полная химчистка салона с сушкой", "Full interior deep clean with drying", [200, 250, 245], 1, ["interior"]],
  ["b0", "b", "Auto detailings", "Детейлинг авто", "Car detailing", [200, 200, 200], 1, ["wash", "interior"]],
  ["b1", "b", "Virsbūves pulēšana", "Полировка кузова", "Body polishing", [250, 250, 250], 1, ["polish"]],
  ["b2", "s", "Stiklu pulēšana", "Полировка стёкол", "Glass polishing", [130, 130, 130], 1, ["glass"]],
  ["b3", "s", "Lukturu pulēšana", "Полировка фар", "Headlight polishing", [60, 60, 60], 1, ["light"]],
  ["b4", "s", "Diska slīpēšana un krāsošana, 1 disks", "Шлифовка и покраска диска, 1 диск", "Wheel sanding and painting, 1 wheel", [40, 40, 40], 1, ["wheel"]],
  ["b5", "s", "Plastmasas apdares bojājumu labošana", "Ремонт дефектов пластика", "Plastic trim repair", [60, 60, 60], 1, ["plast"]],
  ["b6", "s", "Ādas apdares bojājumu labošana", "Ремонт дефектов кожи", "Leather trim repair", [60, 60, 60], 1, ["leath"]],
  ["b7", "s", "Lokāla virsbūves krāsošana", "Локальная покраска кузова", "Local body painting", [100, 100, 100], 1, ["paint"]],
  ["c1", "c", "Antilietus pārklājums", "Покрытие «антидождь»", "Anti-rain coating", [65, 65, 65], 0, ["care"]],
  ["c2", "c", "Ādas salona apstrāde ar kopšanas līdzekli", "Уход за кожаным салоном", "Leather care treatment", [15, 15, 18], 0, ["care"]],
  ["c3", "c", "Ādas aizsargpārklājums", "Защитное покрытие кожи", "Leather protection", [160, 160, 160], 0, ["care"]],
  ["c4", "c", "Auduma aizsargpārklājums", "Защитное покрытие ткани", "Fabric protection", [160, 160, 160], 0, ["care"]],
  ["c5", "c", "Durvju apstrāde pret aizsalšanu", "Обработка дверей от замерзания", "Door anti-freeze treatment", [5, 5, 5], 0, ["care"]],
  ["c6", "c", "Keramiskais pārklājums, 5 gadu garantija", "Керамическое покрытие, гарантия 5 лет", "Ceramic coating, 5-year guarantee", [600, 600, 600], 1, ["ceramic"]],
  ["c7", "c", "Ozonēšana", "Озонирование", "Ozone treatment", [30, 30, 30], 0, ["care"]],
  ["f1", "f", "Riska zonu aplīmēšana ar aizsargplēvi", "Оклейка зон риска защитной плёнкой", "Protective film, risk zones", [1936, 1936, 1936], 1, ["pzone"]],
  ["f2", "f", "Visa auto aplīmēšana ar aizsargplēvi", "Оклейка всего авто защитной плёнкой", "Protective film, full car", [3630, 3630, 3630], 1, ["pfull"]],
  ["d1", "d", "Iespieduma labošana bez krāsošanas, 1 gab.", "Удаление вмятины без покраски, 1 шт.", "Paintless dent repair, 1 dent", [0, 0, 0], 0, ["dent"]],
  ["d2", "d", "Krusas bojājumu labošana", "Устранение последствий града", "Hail damage repair", [0, 0, 0], 0, ["hail"]],
  ["n1", "n", "Auto stiklu tonēšana", "Тонировка стёкол авто", "Car window tinting", [0, 0, 0], 0, ["tint"]],
  ["n2", "n", "Vecās tonējuma plēves noņemšana", "Снятие старой тонировки", "Old tint removal", [0, 0, 0], 0, ["tdel"]],
  ["t1", "t", "Lidostas transfērs, stāvvieta, mazgāšana, pulēšana, keramika", "Трансфер в аэропорт, стоянка, мойка, полировка, керамика", "Airport transfer, parking, wash, polish, ceramic", [605, 605, 605], 1, ["wash", "polish", "ceramic"]],
  ["t2", "t", "Lidostas transfērs, stāvvieta, mazgāšana, pulēšana, plēve", "Трансфер в аэропорт, стоянка, мойка, полировка, плёнка", "Airport transfer, parking, wash, polish, film", [800, 800, 800], 1, ["wash", "polish", "film"]]
].map(function (x) { return { id: x[0], g: x[1], n: { lv: x[2], ru: x[3], en: x[4] }, p: x[5].map(function (e) { return e * 100; }), from: x[6], sv: x[7] }; });
function price(id) { return S.D.pr.filter(function (x) { return x.id === id; })[0]; }
function prName(id, l) { var x = price(id); return x ? x.n[l] || x.n.lv : ""; }
function itName(x, l) { return x.t || (x.k ? A.tr(l || A.lang(), x.k) : ""); }
function qx(x) { return x.q > 1 ? " × " + x.q : ""; }
function itSum(a) { return (a || []).reduce(function (s, x) { return s + Math.round((x.q || 1) * x.p); }, 0); }

/* ---------- данные ---------- */
function ensure(d) {
  d.cl = d.cl || []; d.pr = d.pr || copy(PR0); d.sh = d.sh || []; d.ab = d.ab || []; d.ts = d.ts || []; d.pv = d.pv || {}; d.set = d.set || { sum: 0 }; if (!d.set.wh) { d.set.wh = copy(A.WH0); A.liveDemo(d.jobs, Date.now()); }
  if (!d.dep2) d.pr.forEach(function (x) { var n = PR0.filter(function (y) { return y.id === x.id; })[0]; if (n && n.g === "s" && x.g === "b") { x.g = "s"; x.sv = n.sv.slice(); } });
  if (!d.dep3) { PR0.forEach(function (n) { if ("dn".indexOf(n.g) >= 0 && !d.pr.some(function (x) { return x.id === n.id; })) d.pr.push(copy([n])[0]); }); d.pr.forEach(function (x) { if ((x.id === "f1" || x.id === "f2") && x.sv.join() === "film") x.sv = [x.id === "f1" ? "pzone" : "pfull"]; }); }
  A.depInit(d);
  if (!d.ex) { d.ex = 1; if (d.jobs.some(function (j) { return j.demo; })) demo(d); }
  return d;
}
function demo(d) {
  var f = function (p) { return d.jobs.filter(function (j) { return j.demo && j.plate === p; })[0]; }, mk = function (n, ph, p, x) { var c = { id: A.uid(), type: "p", name: n, reg: "", vat: "", addr: "", phone: ph, mail: "", note: "", at: Date.now() - 20 * DAY, demo: 1 }; Object.keys(x || {}).forEach(function (k) { c[k] = x[k]; }); d.cl.push(c); [].concat(p).forEach(function (q) { var j = f(q[0]); if (!j) return; j.cl = c.id; j.cls = q[2] || 0; j.it = q[1].map(function (y) { return { k: "pr:" + y[0], t: "", q: 1, p: y[1] * 100 }; }); (d.inv || []).forEach(function (v) { if (v.job === j.id) v.clId = c.id; }); }); };
  mk("Anna Piemērs", "+371 20000001", [["HS-4040", [["b1", 260]]]]); mk("Juris Paraugs", "+371 20000002", [["JK-515", [["c6", 600]], 1]]);
  mk("SIA Piemērs", "+371 20000003", [["LP-77", [["w1", 25], ["i4", 140]], 1]], { type: "c", reg: "00000000000", addr: "Piemēra iela 1, Rīga" }); mk("Līga Parauga", "+371 20000004", [["LR-4417", [["w2", 35], ["b1", 250]], 1]]);
  var now = new Date(), t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime(), k = 0;
  d.users.forEach(function (u, ui) {
    if (u.boss || u.off) return; for (var i = 1; i < 62; i++) {
      var x = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i), t = x.getTime(); if (x < new Date(now.getFullYear(), now.getMonth() - 1, 1)) break;
      var sat = x.getDay() === 6 && ui === 1 && i < 12; if ((!(x.getDay() % 6) || holiday(t)) && !sat) continue;
      k = (i * 7 + ui * 13) % 17; var a = t + 9 * H + (k % 4 - 2) * 5 * MIN, len = sat ? 5 * H : (preHol(t) ? 8 : 9) * H + (k === 3 ? 90 : k === 11 ? 45 : 0) * MIN;
      d.sh.push({ id: A.uid(), u: u.id, from: a, to: a + len, br: sat ? [] : [{ from: t + 13 * H, to: t + 14 * H }], demo: 1 });
    }
    var m = d.jobs.filter(function (j) { return j.demo && j.st === "active" && j.who.indexOf(u.id) >= 0; }).map(function (j) { return j.startAt; });
    if (m.length) d.sh.push({ id: A.uid(), u: u.id, from: Math.max(t0, Math.min.apply(null, m) - 10 * MIN), to: 0, br: [], demo: 1 });
  });
}

/* ---------- праздники Латвии ---------- */
var hc = {};
function easter(y) { var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return new Date(y, Math.floor(n / 31) - 1, n % 31 + 1); }
function hols(y) {
  if (hc[y]) return hc[y]; var r = {}, e = easter(y), at = function (n) { return iso(new Date(y, e.getMonth(), e.getDate() + n).getTime()); }, md = function (m, d) { return iso(new Date(y, m - 1, d).getTime()); };
  [md(1, 1), at(-2), at(0), at(1), md(5, 1), md(5, 4), at(49), md(6, 23), md(6, 24), md(11, 18), md(12, 24), md(12, 25), md(12, 26), md(12, 31)].forEach(function (x) { r[x] = 1; });
  var s = new Date(y, 4, 1); r[md(5, 1 + (7 - s.getDay()) % 7 + 7)] = 1;
  [[5, 4], [11, 18]].forEach(function (x) { var d = new Date(y, x[0] - 1, x[1]); if (d.getDay() % 6 === 0) { do { d.setDate(d.getDate() + 1); } while (d.getDay() % 6 === 0 || r[iso(d.getTime())]); r[iso(d.getTime())] = 1; } });
  return hc[y] = r;
}
function holiday(t) { return !!hols(new Date(t).getFullYear())[iso(t)]; }
function preHol(t) { var d = new Date(t); d.setDate(d.getDate() + 1); return holiday(d.getTime()); }

/* ---------- клиенты ---------- */
function client(id) { return S.D.cl.filter(function (x) { return x.id === id; })[0]; }
function clients() { return S.D.cl.filter(function (x) { return !x.gone; }).sort(function (a, b) { return (b.at || 0) - (a.at || 0); }); }
function asBuyer(c) { return { type: c.type, name: c.name, reg: c.reg, vat: c.vat, addr: c.addr, mail: c.mail || c.phone }; }
/* тот же клиент — по номеру телефона, почте или рег. номеру; по одному имени только если контактов нет */
function upsert(o) {
  if (o.contact) { if (o.contact.indexOf("@") > 0) o.mail = o.contact; else if (/\d{6}/.test(o.contact.replace(/\D/g, ""))) o.phone = o.contact; }
  var lo = function (x) { return String(x || "").trim().toLowerCase(); }, p = phone8(o.phone), c = o.id && client(o.id);
  if (c && o.name && lo(c.name) !== lo(o.name) && !(p && p === phone8(c.phone))) c = null;
  if (!c) c = clients().filter(function (x) { return (p.length > 5 && phone8(x.phone) === p) || (o.mail && lo(x.mail) === lo(o.mail)) || (o.reg && x.reg === o.reg); })[0] || (!p && !o.mail && !o.reg ? clients().filter(function (x) { return lo(x.name) === lo(o.name) && x.type === (o.type || "p"); })[0] : null);
  if (!c) { c = { id: A.uid(), type: "p", name: "", reg: "", vat: "", addr: "", phone: "", mail: "", note: "", demo: o.demo ? 1 : 0 }; S.D.cl.push(c); }
  ["type", "name", "reg", "vat", "addr", "phone", "mail"].forEach(function (k) { if (o[k]) c[k] = o[k]; }); c.at = Date.now(); return c.id;
}
function clJobs(id) { return S.D.jobs.filter(function (j) { return j.cl === id; }).sort(function (a, b) { return b.startAt - a.startAt; }); }
function clInv(id) { return INV.all().filter(function (v) { return v.clId === id; }).sort(function (a, b) { return b.at - a.at; }); }
function clSum(id) { return clInv(id).reduce(function (a, v) { return a + (v.st === "void" ? 0 : INV.calc(v).total); }, 0); }
var cq = "";
function clRows() {
  var l = clients().filter(function (c) { var s = [c.name, c.phone, phone8(c.phone), c.mail, c.reg].concat(clJobs(c.id).map(function (j) { return j.plate + " " + j.model; })).join(" ").toLowerCase(); return cq.toLowerCase().split(/\s+/).every(function (w) { return s.indexOf(w) >= 0; }); });
  return l.length ? '<div class="rows">' + l.slice(0, 100).map(function (c) { var j = clJobs(c.id), n = clSum(c.id); return '<button type="button" class="row" data-act="cl-open" data-id="' + c.id + '"><span class="c-main"><b>' + esc(c.name || c.phone || "–") + '</b><span class="c-sub">' + esc([c.phone, j[0] && A.name(j[0])].filter(Boolean).join(", ")) + '</span></span><span class="end"><b class="sum">' + (n ? eur(n) : "") + "</b><small>" + T("clN", j.length) + "</small></span></button>"; }).join("") + "</div>" : '<div class="empty">' + T("clNone") + "</div>";
}
function vClients() { return '<div class="stack"><input class="inp" id="cl-q" type="search" placeholder="' + T("clFind") + '" aria-label="' + T("clFind") + '" value="' + esc(cq) + '">' + btn("cl-edit", I.plus + T("clNew"), "pri", 'data-id=""') + '</div><div id="cl-list" style="margin-top:14px">' + clRows() + "</div>"; }
function oClient(id) {
  var c = client(id); if (!c || !A.boss()) return; A.F(null); var j = clJobs(id), v = clInv(id), cars = {};
  j.forEach(function (x) { var k = x.plate || x.vin || x.model; if (!cars[k]) cars[k] = x; });
  A.show(esc(c.name || c.phone), '<div class="box"><dl class="kv">' + [["phone", c.phone], ["mail", c.mail], ["regNo", c.reg], ["vatNo", c.vat], ["addr", c.addr], ["comment", c.note]].map(function (x) { return x[1] ? "<dt>" + T(x[0]) + "</dt><dd>" + esc(x[1]) + "</dd>" : ""; }).join("") + "<dt>" + T("clTotal") + "</dt><dd>" + eur(clSum(id)) + "</dd></dl></div>" +
    '<div class="row2">' + (c.phone ? '<a class="btn" href="tel:' + esc(c.phone.replace(/[^\d+]/g, "")) + '">' + T("clCall") + "</a>" : "<span></span>") + btn("cl-edit", T("edit"), "", 'data-id="' + id + '"') + "</div>" +
    (j.length ? '<h2 class="h2">' + T("clCars") + '</h2><div class="rows">' + Object.keys(cars).map(function (k) { var x = cars[k]; return '<div class="row"><span class="c-main"><b>' + esc(x.model || T("auto")) + "</b></span>" + A.ident(x) + "</div>"; }).join("") + '</div><h2 class="h2">' + T("clHist") + '</h2><div class="rows">' + j.map(function (x) { return '<button type="button" class="row" data-act="open" data-id="' + x.id + '"><span class="c-main"><b>' + esc(A.sv(x.sv)) + '</b><span class="c-sub">' + dmy(iso(x.startAt)) + ", " + esc(A.name(x)) + '</span></span><span class="end"><b class="sum">' + (x.it && x.it.length ? eur(itSum(x.it)) : "") + "</b></span></button>"; }).join("") + "</div>" : "") +
    (v.length ? '<h2 class="h2">' + T("inv") + '</h2><div class="rows">' + v.map(INV.row).join("") + "</div>" : "") +
    '<h2 class="h2">' + T("clData") + '</h2><p class="muted" style="margin-bottom:12px">' + T("clDataB") + '</p><div class="row2">' + btn("doc", T("clCopy"), "", 'data-k="down" data-d="client" data-id="' + id + '"') + btn("cl-del", T("clDel"), "bad", 'data-id="' + id + '"') + "</div>", { t: "cl", id: id }); INV.load();
}
function oClEdit(id) {
  var c = client(id) || { type: "p" }; A.F({ id: id, type: c.type, on: function () { $("#k-c").style.display = A.F().type === "c" ? "" : "none"; } });
  A.show(T(id ? "clEdit" : "clNew"), A.fld(T("clientL"), A.chips("type", [{ v: "p", t: T("person") }, { v: "c", t: T("company") }], c.type)) + inp("k-name", "clName", c.name, 'maxlength="80"') + '<div id="k-c"' + (c.type === "c" ? "" : ' style="display:none"') + ">" + inp("k-reg", "regNo", c.reg, 'maxlength="20"') + inp("k-vat", "vatOpt", c.vat, 'maxlength="20"') + "</div>" +
    inp("k-phone", "phone", c.phone, 'inputmode="tel" maxlength="24"') + inp("k-mail", "mail", c.mail, 'inputmode="email" maxlength="80"') + inp("k-addr", "addr", c.addr, 'maxlength="140"') + inp("k-note", "comment", c.note, 'maxlength="200"') + '<div class="hint" style="margin-bottom:12px">' + T("clNoId") + "</div>" + A.foot("cl-save", T("save")), { t: "f" });
}
function clSave() {
  var f = A.F(), n = val("#k-name"), p = val("#k-phone"); if (!A.boss()) return; if (!n) return A.err(T("eName"));
  var x = clients().filter(function (c) { return c.id !== f.id && phone8(p).length > 5 && phone8(c.phone) === phone8(p); })[0]; if (x) return A.err(T("eClDup", x.name));
  var c = client(f.id); if (!c) { c = { id: A.uid() }; S.D.cl.push(c); }
  c.type = f.type; c.name = n; c.phone = p; c.mail = val("#k-mail"); c.addr = val("#k-addr"); c.note = val("#k-note"); c.reg = f.type === "c" ? val("#k-reg") : ""; c.vat = f.type === "c" ? val("#k-vat").toUpperCase().replace(/\s/g, "") : ""; c.at = Date.now();
  A.save(); A.render(); oClient(c.id); A.toast(T("k_edit"));
}

/* ---------- договорённость: клиент, тип авто, цена. Один блок для приёмки и для карточки ---------- */
var CLS = ["cls0", "cls1", "cls2"];
function dealF(f, j) { f.cl = j && j.cl || ""; f.cls = String(j && j.cls || 0); f.it = j && j.it ? copy(j.it) : []; var old = f.on; f.on = function (g) { if (old) old(g); if (g === "cls") { readIt(); f.it.forEach(function (x) { var p = x.k.indexOf("pr:") === 0 && price(x.k.slice(3)); if (p && !x.m) x.p = p.p[+f.cls] || NaN; }); drawIt(); } }; return f; }
/* в приёмке видны услуги только своего отдела */
function dealOpts() {
  var d = A.F().dep; return '<option value="">' + T("dealAdd") + "</option>" + GR.filter(function (g) { return !d || (GD[g] || "det") === d; }).map(function (g) { var l = S.D.pr.filter(function (x) { return x.g === g && !x.off; }); return l.length ? '<optgroup label="' + T("g_" + g) + '">' + l.map(function (x) { return '<option value="' + x.id + '">' + esc(prName(x.id, A.lang())) + "</option>"; }).join("") + "</optgroup>" : ""; }).join("") + '<option value="*">' + T("dealOwn") + "</option>";
}
function dealSel() { $("#d-add").innerHTML = dealOpts(); drawIt(); }
function deal(j) {
  var c = j && j.cl && client(j.cl) || {}, f = A.F();
  return '<div class="fld"><label class="lb1" for="d-name">' + T("clientL") + " <small>" + T("opt") + '</small></label><div class="stack"><input class="inp" id="d-name" maxlength="80" autocomplete="off" placeholder="' + T("clName") + '" value="' + esc(c.name || "") + '"><div class="row2"><input class="inp" id="d-phone" type="tel" inputmode="tel" maxlength="24" autocomplete="off" placeholder="' + T("phone") + '" aria-label="' + T("phone") + '" value="' + esc(c.phone || "") + '"><input class="inp" id="d-mail" inputmode="email" maxlength="80" autocomplete="off" placeholder="' + T("mail") + '" aria-label="' + T("mail") + '" value="' + esc(c.mail || "") + '"></div><div id="d-sug"></div></div></div>' +
    A.fld(T("clsT"), A.chips("cls", CLS.map(function (k, i) { return { v: String(i), t: T(k) }; }), f.cls)) +
    '<div class="fld"><label class="lb1" for="d-add">' + T("dealT") + ' <small>' + T("dealS") + '</small></label>' + '<select class="inp" id="d-add">' + dealOpts() + '</select><div id="d-it">' + itHtml(f) + "</div></div>" +
    '<div class="fld"><label class="lb1" for="d-ready">' + T("readyT") + " <small>" + T("opt") + '</small></label><input class="inp" id="d-ready" type="datetime-local" value="' + (j && j.ready || "") + '"></div>';
}
function itHtml(f) {
  return f.it.map(function (x, i) { var p = x.k.indexOf("pr:") === 0 && price(x.k.slice(3)); return '<div class="dl-it" data-i="' + i + '">' + (x.k ? "<span>" + esc(itName(x)) + (p && p.from ? "<small>" + T("fromP", eur(p.p[+f.cls])) + "</small>" : "") + "</span>" : '<input class="inp n" maxlength="90" placeholder="' + T("vWhat") + '" aria-label="' + T("vWhat") + '" value="' + esc(x.t) + '">') + '<input class="inp qn" inputmode="numeric" maxlength="2" aria-label="' + T("qty") + '" value="' + (x.q || 1) + '"><i>×</i><input class="inp p" inputmode="decimal" placeholder="0,00" aria-label="' + T("price") + '" value="' + (isNaN(x.p) || x.p === null ? "" : INV.fmt(x.p).replace(/\u00a0/g, "")) + '"><button type="button" class="x" data-act="d-del" data-i="' + i + '" aria-label="' + T("vDel") + '">×</button></div>'; }).join("") +
    (f.it.length ? '<div class="dl-sum"><span>' + T("dealSum") + "</span><b>" + eur(itSum(f.it.filter(function (x) { return x.p > 0; }))) + "</b></div>" : "");
}
function drawIt() { var e = $("#d-it"); if (e) e.innerHTML = itHtml(A.F()); }
function readIt() { var f = A.F(); document.querySelectorAll("#d-it .dl-it").forEach(function (e) { var x = f.it[+e.dataset.i], n = e.querySelector(".n"), p = INV.cents(e.querySelector(".p").value); if (!x) return; if (n) x.t = n.value.trim(); var qn = Math.round(+e.querySelector(".qn").value); x.q = qn > 0 ? qn : 1; if (p !== x.p && !(isNaN(p) && (x.p === null || isNaN(x.p)))) { x.p = p; x.m = 1; } }); }
function dealAdd(id) {
  var f = A.F(), p = price(id); readIt(); if (p && f.it.some(function (x) { return x.k === "pr:" + id; })) return A.toast(T("dealDup"));
  f.it.push(p ? { k: "pr:" + id, t: "", q: 1, p: p.p[+f.cls] || NaN } : { k: "", t: "", q: 1, p: NaN, m: 1 }); drawIt();
  if (p && f.sv) p.sv.forEach(function (s) { if (f.sv.indexOf(s) < 0) f.sv.push(s); }), A.svDraw();
}
/* вернёт текст ошибки или запишет договорённость в работу */
function dealErr() { readIt(); var f = A.F(); return f.it.some(function (x) { return !itName(x) || !(x.p > 0); }) ? T("eDeal") : ""; }
function dealSave(j) {
  var f = A.F(), n = val("#d-name"), p = val("#d-phone"), m = val("#d-mail"), was = itSum(j.it);
  j.cl = n || p || m ? upsert({ id: f.cl, name: n || p || m, phone: p, mail: m }) : ""; j.cls = +f.cls; j.it = f.it.map(function (x) { return { k: x.k, t: x.t, q: x.q || 1, p: x.p, m: x.m ? 1 : 0 }; }); j.ready = val("#d-ready");
  if (j.act && j.act.in && j.act.in.sign && was !== itSum(j.it)) j.act.chg = Date.now();
}
function sug() {
  var n = val("#d-name").toLowerCase(), p = phone8(val("#d-phone")), e = $("#d-sug"); if (!e) return;
  var l = n.length > 1 || p.length > 3 ? clients().filter(function (c) { return (n.length > 1 && c.name.toLowerCase().indexOf(n) >= 0) || (p.length > 3 && phone8(c.phone).indexOf(p) >= 0); }).filter(function (c) { return !(c.name.toLowerCase() === n && phone8(c.phone) === p); }).slice(0, 4) : [];
  e.innerHTML = l.length ? '<div class="chips">' + l.map(function (c) { return '<button type="button" class="chip" data-act="d-pick" data-id="' + c.id + '">' + esc(c.name) + (c.phone ? "<small>" + esc(c.phone) + "</small>" : "") + "</button>"; }).join("") + "</div>" : "";
}
function known() {
  var p = val("#f-pl").toUpperCase().replace(/[\s-]/g, ""), f = A.F(); if (!f || !f.it || p.length < 4 || f.seen === p) return;
  var j = S.D.jobs.filter(function (x) { return x.plate.replace(/[\s-]/g, "") === p; }).sort(function (a, b) { return b.startAt - a.startAt; })[0]; if (!j) return; f.seen = p;
  if (!val("#f-mo")) $("#f-mo").value = j.model; if (!val("#f-vin")) $("#f-vin").value = j.vin || ""; var c = j.cl && client(j.cl);
  if (c && !c.gone && !val("#d-name") && !val("#d-phone")) pick(c); A.toast(T("known"));
}
function pick(c) { A.F().cl = c.id; $("#d-name").value = c.name; $("#d-phone").value = c.phone; $("#d-mail").value = c.mail; $("#d-sug").innerHTML = ""; }
function oDeal(j) { A.F(dealF({ id: j.id, dep: A.jdep(j) }, j)); A.show(T("dealH"), deal(j) + A.foot("deal-save", T("save")), { t: "f" }); }
function dealBox(j) {
  if (!A.can(j)) return ""; var c = j.cl && client(j.cl), it = j.it || [];
  return '<h2 class="h2">' + T("dealH") + '</h2><div class="box">' + (c || it.length || j.ready ? '<dl class="kv">' + (c ? "<dt>" + T("clientL") + "</dt><dd>" + (A.boss() ? '<button type="button" class="lnk" data-act="cl-open" data-id="' + c.id + '">' + esc(c.name) + "</button>" : esc(c.name)) + (c.phone ? '<br><a class="lnk" href="tel:' + esc(c.phone.replace(/[^\d+]/g, "")) + '">' + esc(c.phone) + "</a>" : "") + "</dd>" : "") + it.map(function (x) { return "<dt>" + esc(itName(x) + qx(x)) + "</dt><dd>" + eur(Math.round((x.q || 1) * x.p)) + "</dd>"; }).join("") + (it.length ? '<dt style="color:var(--ink);font-weight:700">' + T("dealSum") + '</dt><dd style="font-size:18px;font-weight:800">' + eur(itSum(it)) + "</dd>" : "") + (j.ready ? "<dt>" + T("readyT") + "</dt><dd>" + dt(j.ready) + "</dd>" : "") + "</dl>" : '<p class="muted">' + T("dealNone") + "</p>") +
    '<button type="button" class="btn wide" style="margin-top:12px" data-act="deal" data-id="' + j.id + '">' + T(c || it.length ? "edit" : "dealFill") + "</button></div>" + actBox(j);
}
function dt(s) { return s ? dmy(s.slice(0, 10)) + ", " + s.slice(11, 16) : ""; }

/* ---------- редактор прайса ---------- */
function vPrices() {
  return '<p class="muted" style="margin-bottom:14px">' + T("prB") + "</p>" + btn("pr-edit", I.plus + T("prNew"), "pri wide", 'data-id=""') + GR.map(function (g) {
    var l = S.D.pr.filter(function (x) { return x.g === g && !x.off; }); if (!l.length) return "";
    return '<h2 class="h2">' + T("g_" + g) + '</h2><div class="tbl"><table class="prt"><thead><tr><th>' + T("wWhat") + "</th>" + CLS.map(function (k) { return "<th>" + T(k + "s") + "</th>"; }).join("") + "</tr></thead><tbody>" + l.map(function (x) { return '<tr data-act="pr-edit" data-id="' + x.id + '"><td><button type="button" class="lnk">' + esc(prName(x.id, A.lang())) + "</button></td>" + x.p.map(function (p) { return !p ? '<td class="muted">–</td>' : "<td>" + (x.from ? "<small>" + T("fromS") + "</small> " : "") + INV.fmt(p, A.lang()).replace(/[.,]00$/, "") + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
  }).join("");
}
function oPrice(id) {
  var x = price(id) || { n: {}, p: ["", "", ""], g: "w", sv: ["wash"], from: 0 }; if (!A.boss()) return; A.F({ id: id, g: x.g, sv: x.sv.slice(), from: x.from ? "1" : "0" });
  A.show(T(id ? "prEdit" : "prNew"), [["lv", "Latviešu"], ["ru", "Русский"], ["en", "English"]].map(function (l) { return '<div class="fld"><label class="lb1" for="p-' + l[0] + '">' + T("coName") + " <small>" + l[1] + '</small></label><input class="inp" id="p-' + l[0] + '" maxlength="90" value="' + esc(x.n[l[0]] || "") + '"></div>'; }).join("") + '<div class="row3">' + CLS.map(function (k, i) { return '<div class="fld"><label class="lb1" for="p-p' + i + '">' + T(k + "s") + '</label><input class="inp" id="p-p' + i + '" inputmode="decimal" value="' + (!x.p[i] ? "" : INV.fmt(x.p[i]).replace(/\u00a0/g, "").replace(",00", "")) + '"></div>'; }).join("") + "</div>" +
    A.fld(T("prFrom"), A.chips("from", [{ v: "0", t: T("prFix") }, { v: "1", t: T("prMin") }], x.from ? "1" : "0")) + A.fld(T("prGroup"), A.chips("g", GR.map(function (g) { return { v: g, t: T("g_" + g) }; }), x.g)) + A.fld(T("prSv"), A.chips("sv", A.services, x.sv, true)) + A.foot("pr-save", T("save")) + (id ? btn("pr-del", T("prDel"), "bad wide", 'style="margin-top:14px"') : ""), { t: "f" });
}
function prSave() {
  var f = A.F(), n = { lv: val("#p-lv"), ru: val("#p-ru"), en: val("#p-en") }, p = [0, 1, 2].map(function (i) { return INV.cents(val("#p-p" + i)); }); if (!A.boss()) return;
  if (!n.lv) return A.err(T("ePrName")); n.ru = n.ru || n.lv; n.en = n.en || n.lv; if (isNaN(p[1]) && val("#p-p1") === "") p[1] = p[0]; if (isNaN(p[2]) && val("#p-p2") === "") p[2] = p[1];
  if (p.some(function (x) { return !(x > 0); })) return A.err(T("ePrice")); if (!f.sv.length) return A.err(T("e_sv"));
  var x = price(f.id); if (!x) { x = { id: "p" + A.uid() }; S.D.pr.push(x); } x.n = n; x.p = p; x.g = f.g; x.sv = f.sv; x.from = f.from === "1" ? 1 : 0; A.save(); A.close(); A.render(); A.toast(T("k_edit"));
}

/* ---------- акт приёмки и выдачи ---------- */
var FUEL = ["f0", "f1", "f2", "f3", "f4"], DT = ["d_scr", "d_dent", "d_chip", "d_crack", "d_paint", "d_rust", "d_stain", "d_miss"];
var Z = [["fb", 10, 62, 20, 76], ["hd", 33, 62, 56, 76], ["ws", 92, 62, 24, 76], ["rf", 119, 62, 78, 76], ["rg", 200, 62, 22, 76], ["tr", 225, 62, 46, 76], ["rb", 274, 62, 20, 76], ["rfw", 33, 20, 56, 38], ["rfd", 92, 20, 52, 38], ["rrd", 147, 20, 52, 38], ["rrw", 202, 20, 69, 38], ["lfw", 33, 142, 56, 38], ["lfd", 92, 142, 52, 38], ["lrd", 147, 142, 52, 38], ["lrw", 202, 142, 69, 38], ["wfr", 38, -10, 46, 26], ["wrr", 203, -10, 46, 26], ["wfl", 38, 184, 46, 26], ["wrl", 203, 184, 46, 26]];
var ZX = ["sal"];
function scheme() {
  var f = A.F(), has = function (z) { return f.dmg.some(function (d) { return d.z === z; }); };
  return '<svg class="car-z" viewBox="0 -14 304 228" role="group" aria-label="' + T("dmgT") + '">' + Z.map(function (z) { return '<g data-act="dz" data-v="' + z[0] + '" role="button" aria-label="' + T("z_" + z[0]) + '" class="' + (has(z[0]) ? "on " : "") + (f.z === z[0] ? "cur" : "") + '"><rect x="' + z[1] + '" y="' + z[2] + '" width="' + z[3] + '" height="' + z[4] + '" rx="7"/></g>'; }).join("") + '' + [["hd", 61], ["rf", 158], ["tr", 248]].map(function (x) { return '<text class="lt" x="' + x[1] + '" y="103" text-anchor="middle">' + T("z_" + x[0]) + "</text>"; }).join("") + '<text x="4" y="206">' + T("zFront") + '</text><text x="300" y="206" text-anchor="end">' + T("zRear") + '</text><text x="149" y="8" text-anchor="middle">' + T("zR") + '</text><text x="149" y="202" text-anchor="middle">' + T("zL") + "</text></svg>";
}
function dmgHtml() {
  var f = A.F(), g = {}; f.dmg.forEach(function (d) { (g[d.z] = g[d.z] || []).push(d.k); });
  return scheme() + '<div class="chips" style="margin-top:8px">' + ZX.map(function (z) { return '<button type="button" class="chip' + (g[z] ? " hasd" : "") + '" data-act="dz" data-v="' + z + '" aria-pressed="' + (f.z === z) + '">' + T("z_" + z) + "</button>"; }).join("") + "</div>" +
    (f.z ? '<div class="box" style="margin-top:12px"><b>' + T("z_" + f.z) + '</b><div class="chips" style="margin-top:10px">' + DT.map(function (k) { return '<button type="button" class="chip" data-act="dt" data-v="' + k + '" aria-pressed="' + ((g[f.z] || []).indexOf(k) >= 0) + '">' + T(k) + "</button>"; }).join("") + "</div></div>" : '<p class="muted" style="margin-top:8px">' + T("dmgHow") + "</p>") +
    (f.dmg.length ? '<ul class="dmg">' + Object.keys(g).map(function (z) { return "<li><b>" + T("z_" + z) + "</b>: " + g[z].map(function (k) { return T(k).toLowerCase(); }).join(", ") + "</li>"; }).join("") + "</ul>" : "");
}
function dmgText(a, l) { var g = {}, o = []; (a || []).forEach(function (d) { if (!g[d.z]) { g[d.z] = []; o.push(d.z); } g[d.z].push(A.tr(l, d.k).toLowerCase()); }); return o.map(function (z) { return A.tr(l, "z_" + z) + ": " + g[z].join(", "); }); }
function actNo() { var y = new Date().getFullYear(), b = "A-" + y + "-", m = 0; S.D.jobs.forEach(function (j) { if (j.act && j.act.no && j.act.no.indexOf(b) === 0) m = Math.max(m, +j.act.no.slice(b.length) || 0); }); return b + ("00" + (m + 1)).slice(m + 1 > 999 ? -4 : -3); }
function actBox(j) {
  var a = j.act || {}, st = function (x) { return x ? '<span class="pill ' + (x.sign ? "ok" : "warn") + '">' + T(x.sign ? "aSigned" : "aUnsigned") + "</span>" : '<span class="pill">' + T("aNone") + "</span>"; };
  var line = function (k, x, on) { return '<div class="aline"><div><b>' + T(k === "in" ? "aIn" : "aOut") + "</b>" + st(x) + "</div>" + (on ? btn("act-" + k, T(x ? "edit" : "aFill"), "", 'data-id="' + j.id + '"') : "") + (x ? docs("act" + k, j.id) : "") + "</div>"; };
  return '<h2 class="h2">' + T("aT") + '</h2><div class="box">' + (a.chg ? '<div class="hint" style="margin-bottom:12px">' + T("aChg") + "</div>" : "") + (j.st === "cancel" && !a.in ? '<p class="muted">' + T("aNone") + "</p>" : line("in", a.in, j.st !== "cancel") + (j.st === "done" ? line("out", a.out, true) : "")) + "</div>";
}
function docs(k, id, x) { return '<div class="row3 docs">' + [["send", I.send, "vSend"], ["down", I.down, ""], ["print", I.print, "vPrint"]].map(function (b) { return '<button type="button" class="btn" data-act="doc" data-k="' + b[0] + '" data-d="' + k + '" data-id="' + (id || "") + '" ' + (x || "") + ">" + b[1] + (b[2] ? T(b[2]) : "PDF") + "</button>"; }).join("") + "</div>"; }
function langRow(l) { return A.fld(T("aLang"), A.chips("lang", A.langs.map(function (x) { return { v: x[0], t: x[1] }; }), l)); }
function sigPad(who) { return '<div class="fld"><span class="lb1">' + T("sigT") + " <small>" + T("sigS") + '</small></span><div class="sigp"><canvas id="sig" width="900" height="300" aria-label="' + T("sigT") + '"></canvas><button type="button" class="btn" data-act="sig-x">' + T("sigX") + "</button></div></div>" + inp("a-who", "sigWho", who, 'maxlength="60"'); }
function keepSig(x) { return x && x.sign ? '<div class="hint" style="margin-bottom:14px">' + T("sigRe") + "</div>" : ""; }
function oActIn(j) {
  var a = j.act && j.act.in || {}, c = j.cl && client(j.cl); A.F({ id: j.id, dmg: copy(a.dmg || []), z: "", fuel: a.fuel || "", lang: a.lang || "lv", pv: a.pv ? "1" : "", km: 0 });
  A.show(T("aIn"), keepSig(a) + '<p style="margin-bottom:14px">' + A.ident(j) + " <b>" + esc(j.model) + "</b></p>" + (!c || !(j.it && j.it.length) ? '<div class="hint" style="margin-bottom:14px">' + T("aNoDeal") + '</div><button type="button" class="btn wide" style="margin-bottom:16px" data-act="deal" data-id="' + j.id + '">' + T("dealFill") + "</button>" : '<div class="box"><b>' + esc(c.name) + '</b><span class="muted" style="display:block">' + esc(j.it.map(function (x) { return itName(x); }).join(", ")) + '</span><b style="display:block;font-size:19px;margin-top:4px">' + eur(itSum(j.it)) + "</b></div>") +
    '<div class="row2">' + inp("a-km", "aKm", a.km, 'inputmode="numeric" maxlength="7"') + inp("a-keys", "aKeys", a.keys, 'inputmode="numeric" maxlength="2"') + "</div>" + A.fld(T("aFuel"), A.chips("fuel", FUEL.map(function (k) { return { v: k, t: T(k) }; }), a.fuel)) +
    '<div class="fld"><span class="lb1">' + T("dmgT") + '</span><div id="a-dmg">' + dmgHtml() + "</div></div>" + inp("a-items", "aItems", a.items, 'maxlength="200" placeholder="' + T("aItemsP") + '"') + inp("a-note", "comment", a.note, 'maxlength="300"') + langRow(a.lang || "lv") +
    A.fld(T("pvT"), A.chips("pv", [{ v: "1", t: T("pvTold") }], a.pv ? "1" : "") + '<button type="button" class="lnk" style="margin-top:10px" data-act="doc" data-k="down" data-d="pvc">' + T("pvPdf") + "</button>") + sigPad(a.name || (c ? c.name : "")) + A.foot("act-in2", T("save")), { t: "f" }); sigInit(); INV.load();
}
function oActOut(j) {
  var a = j.act && j.act.out || {}, c = j.cl && client(j.cl); A.F({ id: j.id, lang: a.lang || j.act && j.act.in && j.act.in.lang || "lv", ok: a.ok === 0 ? "0" : "1", on: function (g) { if (g === "ok") $("#a-cl").style.display = A.F().ok === "0" ? "" : "none"; } });
  A.show(T("aOut"), keepSig(a) + '<p style="margin-bottom:14px">' + A.ident(j) + " <b>" + esc(j.model) + "</b></p>" + A.fld(T("aOkT"), A.chips("ok", [{ v: "1", t: T("aOk1") }, { v: "0", t: T("aOk0") }], A.F().ok)) + '<div id="a-cl"' + (a.ok === 0 ? "" : ' style="display:none"') + ">" + inp("a-claim", "aClaim", a.claim, 'maxlength="300"') + "</div>" + '<div class="row2">' + inp("a-km", "aKm", a.km, 'inputmode="numeric" maxlength="7"') + inp("a-keys", "aKeys", a.keys || (j.act && j.act.in && j.act.in.keys), 'inputmode="numeric" maxlength="2"') + "</div>" + inp("a-note", "aAdvice", a.note, 'maxlength="300" placeholder="' + T("aAdviceP") + '"') + langRow(A.F().lang) + sigPad(a.name || (c ? c.name : "")) + A.foot("act-out2", T("save")), { t: "f" }); sigInit(); INV.load();
}
function actSave(k) {
  var f = A.F(), j = A.job(f.id), km = val("#a-km"), ks = val("#a-keys"); if (!j || !A.can(j)) return;
  if (km && !/^\d+$/.test(km)) return A.err(T("eKm")); if (ks && !/^\d+$/.test(ks)) return A.err(T("eKeys")); if (f.ink && !val("#a-who")) return A.err(T("eSig")); if (k === "out" && f.ok === "0" && !val("#a-claim")) return A.err(T("eClaim"));
  j.act = j.act || { no: actNo() }; var old = j.act[k]; if (old && old.sign) A.dropPhoto(old.sign);
  var n = { at: Date.now(), by: S.me, km: km, keys: ks, note: val("#a-note"), lang: f.lang, name: val("#a-who"), sign: f.ink ? A.savePhoto($("#sig").toDataURL("image/png")) : "" };
  if (k === "in") { n.dmg = f.dmg; n.fuel = f.fuel; n.items = val("#a-items"); n.pv = f.pv ? Date.now() : 0; delete j.act.chg; } else { n.ok = +f.ok; n.claim = f.ok === "0" ? val("#a-claim") : ""; }
  var bc = j.cl && client(j.cl) || {}; n.snap = { it: copy(j.it || []).map(function (x) { return { t: itName(x, f.lang), q: x.q, p: x.p }; }), sv: j.sv.slice(), ready: j.ready || "", car: [j.model, j.plate, j.vin || ""], cl: { name: bc.name || "", reg: bc.reg || "", addr: bc.addr || "", phone: bc.phone || "", mail: bc.mail || "" }, co: copy(INV.co()) };
  j.act[k] = n; j.log.push({ at: Date.now(), t: k === "in" ? "aIn" : "aOut", b: S.me }); A.save(); A.render(); A.det(j.id); A.toast(T(n.sign ? "aSaved" : "aSavedNo"));
}
function sigInit() {
  var c = $("#sig"), x = c.getContext("2d"), on = false, f = A.F(); x.lineWidth = 6; x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = "#10203C";
  var pt = function (e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) * 900 / r.width, (e.clientY - r.top) * 300 / r.height]; };
  c.addEventListener("pointerdown", function (e) { on = true; f.moved = 0; try { c.setPointerCapture(e.pointerId); } catch (z) {} var p = pt(e); x.beginPath(); x.moveTo(p[0], p[1]); e.preventDefault(); });
  c.addEventListener("pointermove", function (e) { if (!on) return; var p = pt(e); x.lineTo(p[0], p[1]); x.stroke(); if (++f.moved > 3) f.ink = 1; });
  ["pointerup", "pointercancel"].forEach(function (k) { c.addEventListener(k, function () { on = false; }); });
}
function buyer(c, l) { var t = function (k) { return A.tr(l, k); }; return { h: t("wClient"), n: c.name || "–", rows: [c.reg ? t("wReg") + " " + c.reg : "", c.addr, [c.phone, c.mail].filter(Boolean).join(", ")] }; }
function seller(l, c0) { var c = c0 || INV.co(), t = function (k) { return A.tr(l, k); }; return { h: t("wSeller"), n: c.name, rows: [t("wReg") + " " + c.reg, c.addr, [c.phone, c.mail].filter(Boolean).join(", ")] }; }
function stamp(t) { return dmy(iso(t)) + ", " + A.hm(t); }
function actDoc(j, k) {
  var a = j.act[k], l = a.lang, t = function (x) { return A.tr(l, x); }, sn = a.snap, it = sn.it, ph = (k === "in" ? j.in : j.out).map(function (r) { return A.PH[r]; }).filter(Boolean).slice(0, 8), D = k === "in" ? dmgText(a.dmg, l) : [];
  return { lang: l, demo: j.demo, file: (k === "in" ? "Pienemsanas_akts_" : "Nodosanas_akts_") + j.act.no, title: t(k === "in" ? "aIn" : "aOut"), no: j.act.no, foot: sn.co.name + ", " + sn.co.phone, meta: [[t("aDate"), stamp(a.at)], [t("wCar"), sn.car.slice(0, 2).filter(Boolean).join(", ") || "–"], ["VIN", sn.car[2] || "–"], [t("aKm"), a.km ? a.km + " km" : "–"]], parties: [seller(l, sn.co), buyer(sn.cl, l)],
    body: [k === "in" ? { h: t("aState") } : { h: t("aDone") }, k === "in" ? { kv: [[t("aFuel"), a.fuel ? t(a.fuel) : ""], [t("aKeys"), a.keys], [t("aItems"), a.items], [t("dmgT"), D.length ? D.join("; ") : t("dmgNo")], [t("comment"), a.note]] } : { kv: [[t("aKeys"), a.keys], [t("aOkT"), t(a.ok ? "aOk1" : "aOk0")], [t("aClaim"), a.claim], [t("aAdvice"), a.note]] },
      { h: t("aWorks") }, it.length ? { t: { head: [t("wWhat"), t("wSum") + ", EUR"], w: [4, 1], a: "lr", rows: it.map(function (x) { return [itName(x, l) + qx(x), INV.fmt(Math.round((x.q || 1) * x.p), l)]; }), sum: [t("dealSum"), INV.fmt(itSum(it), l)] } } : { p: sn.sv.map(function (s) { return t(s); }).join(", ") }, sn.ready && k === "in" ? { kv: [[t("readyT"), dt(sn.ready)]] } : null,
      ph.length ? { h: t(k === "in" ? "before" : "after") } : null, ph.length ? { imgs: ph } : null, { p: t(k === "in" ? "aTextIn" : "aTextOut"), s: 1 }, k === "in" && a.pv ? { p: t("aTextPv"), s: 1 } : null, { sig: [{ h: t(k === "in" ? "aTook" : "aGave"), n: A.un(a.by), d: dmy(iso(a.at)) }, { h: t("wClient"), n: a.name, img: a.sign ? A.PH[a.sign] : "", d: a.sign ? dmy(iso(a.at)) : "" }] }] };
}

/* ---------- смена и табель ---------- */
var ym = iso(Date.now()).slice(0, 7), AB = ["ab_vac", "ab_sick", "ab_unp", "ab_off"];
function openSh(u) { return S.D.sh.filter(function (s) { return s.u === u && !s.to; })[0]; }
function onBr(s) { var b = s && s.br[s.br.length - 1]; return b && !b.to ? b : null; }
function segs(s, now) { var e = s.to || now, o = [], c = s.from; s.br.slice().sort(function (a, b) { return a.from - b.from; }).forEach(function (p) { if (p.from > c) o.push([c, Math.min(p.from, e)]); c = Math.max(c, p.to || e); }); if (c < e) o.push([c, e]); return o; }
function net(s, now) { return segs(s, now).reduce(function (a, x) { return a + x[1] - x[0]; }, 0); }
function ov(a, b, c, d) { return Math.max(0, Math.min(b, d) - Math.max(a, c)); }
function month(u, m) {
  var y = +m.slice(0, 4), mm = +m.slice(5) - 1, n = new Date(y, mm + 1, 0).getDate(), now = Date.now(), L = S.D.sh.filter(function (s) { return s.u === u; }).sort(function (a, b) { return a.from - b.from; }), r = { days: [], work: 0, norm: 0, ot: 0, night: 0, rest: 0, hol: 0, idle: 0, n: 0, warn: [], ab: {} };
  for (var i = 1; i <= n; i++) (function () {
    var at = function (h, x) { return new Date(y, mm, i + (x || 0), h).getTime(); }, a = at(0), b = at(0, 1), wd = new Date(a).getDay(), D = { d: i, iso: iso(a), wd: wd, hol: holiday(a), off: !(wd % 6), work: 0, night: 0, br: 0, from: 0, to: 0, open: 0, log: 0, ab: "", idle: 0 };
    L.forEach(function (s) {
      if (s.from >= b || (s.to || now) <= a) return; segs(s, now).forEach(function (x) { var f = Math.max(x[0], a), t = Math.min(x[1], b); if (t <= f) return; D.work += t - f; D.night += ov(f, t, a, at(6)) + ov(f, t, at(22), b); });
      if (s.from >= a) { if (!D.from) D.from = s.from; D.to = s.to; if (!s.to) D.open = 1; D.br += (s.to || now) - s.from - net(s, now); if (s.log) D.log = 1; }
    });
    ["work", "night", "br"].forEach(function (k) { D[k] = Math.round(D[k] / MIN) * MIN; });
    S.D.ab.forEach(function (x) { if (x.u === u && x.d === D.iso) { D.ab = x.k || ""; D.idle = (x.idle || 0) * MIN; } });
    D.norm = D.hol || D.off || D.ab ? 0 : (preHol(a) ? 7 : 8) * H;
    if (D.hol) D.holh = D.work; else if (D.off) D.resth = D.work; else D.ot = Math.max(0, D.work - D.norm);
    r.work += D.work; r.norm += D.norm; r.night += D.night; r.hol += D.holh || 0; r.rest += D.resth || 0; r.ot += D.ot || 0; r.idle += D.idle; if (D.work) r.n++; if (D.ab) r.ab[D.ab] = (r.ab[D.ab] || 0) + 1; r.days.push(D);
  })();
  if (S.D.set.sum) r.ot = Math.max(0, r.work - r.hol - r.norm);
  var A0 = new Date(y, mm, 1).getTime(), B0 = new Date(y, mm + 1, 1).getTime();
  L.forEach(function (s, i) {
    if (s.from < A0 || s.from >= B0) return; var d = dmy(iso(s.from)).slice(0, 5), e = s.to || now;
    if (!s.to && now - s.from > 16 * H) r.warn.push(T("wOpen", d)); else if (s.to && net(s, now) > 6 * H && e - s.from - net(s, now) < 30 * MIN) r.warn.push(T("wBreak", d));
    var p = L[i - 1]; if (p && p.to && iso(p.to) !== iso(s.from) && s.from - p.to < 12 * H) r.warn.push(T("wRest", d));
  });
  if (r.ot > (n / 7) * 8 * H) r.warn.push(T("wOt"));
  return r;
}
function okMonth(u, m, r) { var x = S.D.ts.filter(function (t) { return t.u === u && t.m === m; })[0]; return x && x.sum === Math.round((r || month(u, m)).work / MIN) ? x : null; }
function mName(m) { return T("MO")[+m.slice(5) - 1] + " " + m.slice(0, 4); }
function shiftM(m, d) { return iso(new Date(+m.slice(0, 4), +m.slice(5) - 1 + d, 1).getTime()).slice(0, 7); }
function navM(act, t, last) { return '<div class="mnav"><button type="button" class="icon-btn" data-act="' + act + '" data-v="-1" aria-label="' + T("prevP") + '">‹</button><b>' + t + '</b><button type="button" class="icon-btn" data-act="' + act + '" data-v="1" aria-label="' + T("nextP") + '"' + (last ? " disabled" : "") + ">›</button></div>"; }
function shCard() {
  if (A.boss()) return ""; var s = openSh(S.me), b = onBr(s), h = '<div class="shc' + (s ? b ? " br" : " on" : "") + '">';
  if (s && Date.now() - s.from > 16 * H) return h + "<div><b>" + T("shOld", dmy(iso(s.from)).slice(0, 5)) + "</b><small>" + T("shOldB") + "</small></div>" + btn("sh-fix", T("shOldGo"), "pri") + "</div>";
  if (!s) return h + "<div><b>" + T("shNone") + "</b><small>" + T("shNoneB") + "</small></div>" + btn("sh-on", I.play + T("shOn"), "pri") + "</div>";
  return h + "<div><b>" + (b ? T("shBr", A.hm(b.from)) : T("shSince", A.hm(s.from))) + '</b><small data-shc>' + T("shDone", hhmm(net(s, Date.now()))) + '</small></div><div class="row2">' + (b ? btn("sh-back", I.play + T("resume"), "pri") : btn("sh-br", I.pause + T("shPause"))) + btn("sh-off", T("shOff"), "wht") + "</div></div>";
}
function tick() { var e = document.querySelectorAll("[data-shc]"), s = e.length && openSh(S.me); if (s) e.forEach(function (x) { x.textContent = T("shDone", hhmm(net(s, Date.now()))); }); }
/* таймеры машин: предложить остановить или продолжить вместе со сменой */
function askJobs(run, why) {
  var l = A.active().filter(function (j) { var p = A.openPause(j); return j.who.indexOf(S.me) >= 0 && (run ? p && p.by === S.me && (p.why === "lunch" || p.why === "shift") : !p && !A.idle(j, Date.now())); }); if (!l.length) return;
  A.F({ jobs: l.map(function (j) { return j.id; }), run: run, why: why });
  A.show(T(run ? "shRunT" : "shStopT"), '<div class="rows" style="margin-bottom:16px">' + l.map(function (j) { return '<div class="row"><span class="c-main"><b>' + esc(A.name(j)) + '</b><span class="c-sub">' + esc(A.names(j.who)) + "</span></span></div>"; }).join("") + '</div><div class="row2">' + btn("close", T("no")) + btn("sh-jobs", T(run ? "shRunY" : "shStopY"), "pri") + "</div>", { t: "x" });
}
function dayRow(D, u) {
  var tag = D.ab ? T(D.ab) : D.hol ? T("dHol") : D.off ? T("dOff") : "", x = [D.ot ? T("dOt", hhmm(D.ot)) : "", D.night ? T("dNight", hhmm(D.night)) : "", D.idle ? T("dIdle", hhmm(D.idle)) : "", D.log ? T("dFix") : ""].filter(Boolean).join(", ");
  var h = '<td class="nw"><b>' + D.d + "</b> " + T("wd")[D.wd] + "</td><td>" + (D.from ? A.hm(D.from) + "–" + (D.open ? "…" : A.hm(D.to)) + (D.br ? "<small>" + T("dBr", hhmm(D.br)) + "</small>" : "") : D.work ? "<small>" + T("dPrev") + "</small>" : '<span class="muted">' + (tag || "–") + "</span>") + (tag && D.from ? "<small>" + tag + "</small>" : "") + (x ? "<small>" + x + "</small>" : "") + '</td><td class="r"><b>' + (D.work ? hhmm(D.work) : "") + "</b></td>";
  return "<tr" + (D.off || D.hol ? ' class="dim"' : "") + (A.boss() ? ' data-act="ts-day" data-u="' + u + '" data-v="' + D.iso + '"' : "") + ">" + h + "</tr>";
}
function sheetHtml(u, r) {
  var li = [["tsWork", r.work], ["tsNorm", r.norm], ["tsOt", r.ot], ["tsNight", r.night], ["tsRest", r.rest], ["tsHol", r.hol], ["tsIdle", r.idle]];
  return '<div class="tsum">' + li.map(function (x, i) { return "<div" + (i > 1 && !x[1] ? ' class="z"' : "") + "><span>" + T(x[0]) + "</span><b>" + hhmm(x[1]) + "</b></div>"; }).join("") + "</div>" + (r.warn.length ? '<div class="req" style="margin:12px 0"><b class="t">' + T("tsLook") + "</b><p>" + r.warn.slice(0, 6).map(esc).join("<br>") + (r.warn.length > 6 ? "<br>" + T("more", r.warn.length - 6) : "") + "</p></div>" : "") +
    '<div class="tbl"><table class="tst"><tbody>' + r.days.filter(function (D) { return D.iso <= iso(Date.now()) || D.ab; }).reverse().map(function (D) { return dayRow(D, u); }).join("") + "</tbody></table></div>";
}
function vHours() {
  var cur = iso(Date.now()).slice(0, 7), last = ym >= cur;
  if (!A.boss()) { var r = month(S.me, ym), ok = okMonth(S.me, ym, r); return shCard() + navM("ts-m", mName(ym), last) + sheetHtml(S.me, r) + '<div class="stack" style="margin-top:14px">' + (ok ? '<div class="hint okh">' + T("tsOkAt", stamp(ok.at)) + "</div>" : r.work && ym <= cur ? btn("ts-ok", T("tsOk"), "pri") : "") + docs("ts1", S.me) + '<p class="muted" style="font-size:13px">' + T("tsRight") + "</p></div>"; }
  var l = A.masters().map(function (u) { var r = month(u, ym); return { u: u, r: r, ok: okMonth(u, ym, r) }; });
  return navM("ts-m", mName(ym), last) + '<div class="rows">' + l.map(function (x) { var r = x.r, s = [r.ot ? T("dOt", hhmm(r.ot)) : "", r.night ? T("dNight", hhmm(r.night)) : "", r.rest ? T("dRest", hhmm(r.rest)) : "", r.hol ? T("dHolh", hhmm(r.hol)) : ""].filter(Boolean).join(", "), o = openSh(x.u); return '<button type="button" class="row" data-act="ts-open" data-u="' + x.u + '"><span class="c-main"><b>' + esc(A.un(x.u)) + '</b><span class="c-sub">' + T("tsOf", hhmm(r.norm), r.n) + "</span>" + (s ? '<span class="c-sub">' + s + "</span>" : "") + '</span><span class="end"><b class="sum">' + hhmm(r.work) + "</b>" + (r.warn.length ? '<span class="pill warn">' + T("tsWarn", r.warn.length) + "</span>" : x.ok ? '<span class="pill ok">' + T("tsOkP") + "</span>" : o ? '<span class="pill ok">' + T(onBr(o) ? "shOnBr" : "shAt") + "</span>" : "") + "</span></button>"; }).join("") + "</div>" +
    '<div class="stack" style="margin-top:14px">' + docs("tsa") + btn("ts-csv", I.down + T("vCsv")) + '</div><h2 class="h2">' + T("tsMode") + '</h2><div class="seg">' + [["0", "tsM0"], ["1", "tsM1"]].map(function (x) { return '<button type="button" data-act="ts-mode" data-v="' + x[0] + '" aria-pressed="' + (String(S.D.set.sum || 0) === x[0]) + '">' + T(x[1]) + "</button>"; }).join("") + '</div><p class="muted" style="font-size:13px">' + T(S.D.set.sum ? "tsM1B" : "tsM0B") + "</p>";
}
function oMonth(u) { var r = month(u, ym), ok = okMonth(u, ym, r); A.F(null); A.show(esc(A.un(u)) + ", " + mName(ym), sheetHtml(u, r) + '<div class="stack" style="margin-top:14px">' + (ok ? '<div class="hint okh">' + T("tsOkAt", stamp(ok.at)) + "</div>" : '<p class="muted">' + T("tsNotOk") + "</p>") + docs("ts1", u) + "</div>", { t: "ts", id: u }); INV.load(); }
function oDay(u, d) {
  var r = month(u, d.slice(0, 7)).days[+d.slice(8) - 1]; A.F({ u: u, d: d, ab: r.ab || "none" }); if (!A.boss()) return;
  var tm = function (t) { return t ? A.hm(t) : ""; };
  A.show(esc(A.un(u)) + ", " + dmy(d), '<div class="row2">' + inp("t-a", "tFrom", tm(r.from), 'type="time"') + inp("t-b", "tTo", tm(r.to), 'type="time"') + '</div><div class="row2">' + inp("t-br", "tBr", r.from ? Math.round(r.br / MIN) : "", 'inputmode="numeric" maxlength="3"') + inp("t-idle", "tIdle", r.idle ? Math.round(r.idle / MIN) : "", 'inputmode="numeric" maxlength="3"') + "</div>" +
    A.fld(T("tAb"), A.chips("ab", ["none"].concat(AB).map(function (k) { return { v: k, t: T(k) }; }), r.ab || "none")) + inp("t-why", "tWhy", "", 'maxlength="120"') + '<div class="hint" style="margin-bottom:12px">' + T("tHint") + "</div>" + dayLog(u, d) + A.foot("ts-save", T("save")), { t: "f" });
}
function dayLog(u, d) { var l = []; S.D.ab.forEach(function (x) { if (x.u === u && x.d === d && x.log) l = x.log; }); return l.length ? '<ol class="tl">' + l.map(function (e) { return "<li><b>" + esc(e.was) + "</b><small>" + stamp(e.at) + ", " + esc(A.un(e.by)) + "</small>" + (e.why ? "<p>" + esc(e.why) + "</p>" : "") + "</li>"; }).join("") + "</ol>" : ""; }
function daySave(u, d, a, b, br, idle, ab, why) {
  var t = function (h, n) { var p = h.split(":"), x = d.split("-"); return new Date(+x[0], +x[1] - 1, +x[2] + (n || 0), +p[0], +p[1]).getTime(); }, r = month(u, d.slice(0, 7)).days[+d.slice(8) - 1], on = function (s) { return s.u === u && iso(s.from) === d; };
  if (a) { var f = t(a), e = b ? t(b) : 0; if (e && e <= f) e = t(b, 1); if (e && (e - f > 24 * H || br * MIN >= e - f)) return T("eDay"); if (f > Date.now() || e > Date.now() + 5 * MIN) return T("eFut"); if (!e && d !== iso(Date.now())) return T("eTo");
    if (S.D.sh.some(function (s) { return s.u === u && !on(s) && s.from < (e || Date.now()) && (s.to || Date.now()) > f; })) return T("eOver"); if (!e && openSh(u) && !on(openSh(u))) return T("eOver"); }
  var was = r.from ? A.hm(r.from) + "–" + (r.to ? A.hm(r.to) : "…") + ", " + T("dBr", hhmm(r.br)) : r.ab ? T(r.ab) : T("tEmpty"), chg = (r.from ? A.hm(r.from) : "") !== a || (r.to ? A.hm(r.to) : "") !== b || (a && Math.round(r.br / MIN) !== br);
  if (chg) { S.D.sh = S.D.sh.filter(function (s) { return !on(s); }); if (a) { var end = e || Date.now(), mid = Math.min(f + 4 * H, Math.max(f, end - br * MIN)); S.D.sh.push({ id: A.uid(), u: u, from: f, to: e, br: br ? [{ from: mid, to: mid + br * MIN }] : [], log: 1 }); } }
  var x = S.D.ab.filter(function (y) { return y.u === u && y.d === d; })[0]; if (!x) { x = { u: u, d: d, log: [] }; S.D.ab.push(x); }
  if (chg || (x.k || "") !== ab || (x.idle || 0) !== idle) x.log.push({ at: Date.now(), by: S.me, was: T("tWas", was), why: why }); x.k = ab; x.idle = idle; return "";
}
var HD = ["tsWork", "tsNorm", "tsOt", "tsNight", "tsRest", "tsHol", "tsIdle"];
function tsDoc(u) {
  var L = "lv", t = function (k) { return A.tr(L, k); }, one = u ? [u] : A.masters(), co = INV.co(), isd = S.D.sh.some(function (s) { return s.demo && iso(s.from).slice(0, 7) === ym; }), MN = window.LANG.lv.MO[+ym.slice(5) - 1] + " " + ym.slice(0, 4), body = [], v = function (x) { return x ? hhmm(x) : ""; };
  if (!u) body.push({ t: { head: [t("thW"), t("tsDays")].concat(HD.map(t), [t("tsAbs")]), w: [2.3, .8, 1.1, 1.1, 1.2, 1, 1.2, 1.2, 1.1, 2], a: "lrrrrrrrrl", rows: one.map(function (w) { var r = month(w, ym); return [A.un(w), r.n, hhmm(r.work), hhmm(r.norm), v(r.ot), v(r.night), v(r.rest), v(r.hol), v(r.idle), Object.keys(r.ab).map(function (k) { return t(k) + " " + r.ab[k] + " d."; }).join(", ")]; }) } }, { p: t(S.D.set.sum ? "tsM1B" : "tsM0B"), s: 1 }, { sig: [{ h: t("tsBy"), n: A.un(A.bossId()), d: "" }] });
  else { var r = month(u, ym), ok = okMonth(u, ym, r); body.push({ t: { z: 8, head: [t("aDate"), t("tFrom"), t("tTo"), t("shPause")].concat(["tsWork", "tsOt", "tsNight", "tsRest", "tsHol"].map(t), [t("comment")]), w: [1.5, 1, 1, 1.1, 1.1, 1.2, 1, 1.2, 1.2, 1.9], a: "lllrrrrrrl", rows: r.days.map(function (D) { return [pad(D.d) + "." + ym.slice(5) + ". " + window.LANG.lv.wd[D.wd], D.from ? A.hm(D.from) : "", D.from ? D.open ? "…" : A.hm(D.to) : "", D.br ? hhmm(D.br) : "", v(D.work), S.D.set.sum ? "" : v(D.ot), v(D.night), v(D.resth), v(D.holh), [D.ab ? t(D.ab) : D.hol ? t("dHol") : D.off ? t("dOff") : "", D.idle ? A.tr(L, "dIdle").replace("{0}", hhmm(D.idle)) : "", D.log ? t("dFix") : ""].filter(Boolean).join(", ")]; }), sum: [t("wTotal2"), "", "", "", hhmm(r.work), v(r.ot), v(r.night), v(r.rest), v(r.hol), t("tsNorm") + " " + hhmm(r.norm)] } }, { sig: [{ h: t("worker"), n: A.un(u), d: ok ? t("tsOkIn") + " " + dmy(iso(ok.at)) : "" }, { h: t("tsBy"), n: A.un(A.bossId()), d: "" }] }); }
  return { lang: L, land: !u, demo: isd, file: "Darba_laiks_" + ym + (u ? "_" + ascii(A.un(u)) : ""), title: t("tsT"), no: MN, meta: [[t("coName"), co.name], [t("wReg"), co.reg]].concat(u ? [[t("worker"), A.un(u)]] : [], [[t("tsMode"), t(S.D.set.sum ? "tsM1" : "tsM0")]]), body: body };
}
function ascii(s) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, ""); }
function csv(rows, name) { var c = function (x) { x = String(x == null ? "" : x); if (/^[=+\-@\t]/.test(x) && !/^-?[\d,:]+$/.test(x)) x = "'" + x; return '"' + x.replace(/"/g, '""') + '"'; }; INV.save2(new Blob(["\ufeff" + rows.map(function (r) { return r.map(c).join(";"); }).join("\r\n")], { type: "text/csv" }), name + ".csv"); A.toast(T("vSaved")); }
function tsCsv() { var o = [[T("thW"), T("aDate"), T("tFrom"), T("tTo"), T("tBr")].concat(["tsWork", "tsOt", "tsNight", "tsRest", "tsHol", "tsIdle"].map(T), [T("comment")])]; A.masters().forEach(function (u) { month(u, ym).days.forEach(function (D) { if (!D.work && !D.ab && !D.idle) return; o.push([A.un(u), dmy(D.iso), D.from ? A.hm(D.from) : "", D.to ? A.hm(D.to) : "", hhmm(D.br), hhmm(D.work), hhmm(D.ot || 0), hhmm(D.night), hhmm(D.resth || 0), hhmm(D.holh || 0), hhmm(D.idle), D.ab ? T(D.ab) : D.hol ? T("dHol") : ""]); }); }); csv(o, "Darba_laiks_" + ym); }

/* ---------- выписка за месяц, квартал, год ---------- */
var P = { k: "m", y: new Date().getFullYear(), i: new Date().getMonth() };
function range() { var n = { m: 1, q: 3, y: 12 }[P.k], a = new Date(P.y, P.k === "y" ? 0 : P.i * n, 1), b = new Date(P.y, (P.k === "y" ? 0 : P.i * n) + n, 0); return { a: iso(a.getTime()), b: iso(b.getTime()), t0: a.getTime(), t1: new Date(b.getFullYear(), b.getMonth(), b.getDate() + 1).getTime() }; }
function pName(l) { l = l || A.lang(); var L = window.LANG[l]; return P.k === "m" ? L.MO[P.i] + " " + P.y : P.k === "q" ? L.stQ.replace("{0}", P.i + 1).replace("{1}", P.y) : L.stY.replace("{0}", P.y); }
function stat() {
  var R = range(), l = INV.all().filter(function (v) { return v.date >= R.a && v.date <= R.b; }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.at - b.at; }), s = { l: l, n: 0, cr: 0, vd: 0, net: 0, vat: 0, total: 0, open: 0, late: 0, crs: 0, pay: { bank: 0, cash: 0, card: 0 }, demo: false };
  l.forEach(function (v) { if (v.demo) s.demo = true; if (v.st === "void") { s.vd++; return; } var c = INV.calc(v); if (INV.isCr(v)) { s.cr++; s.crs += c.total; } else { s.n++; s.pay[v.pay] += c.total; if (!v.paid) { s.open += Math.max(0, INV.rem(v)); if (INV.late1(v)) s.late += INV.rem(v); } } s.net += c.net; s.vat += c.vat; s.total += c.total; });
  s.jobs = S.D.jobs.filter(function (j) { return j.st === "done" && j.endAt >= R.t0 && j.endAt < R.t1; }); if (s.jobs.some(function (j) { return j.demo; })) s.demo = true;
  s.nob = s.jobs.filter(function (j) { return !INV.billed(j.id); }).length;
  var ms = []; for (var d = new Date(R.t0); d.getTime() < R.t1; d.setMonth(d.getMonth() + 1)) ms.push(iso(d.getTime()).slice(0, 7));
  s.w = A.masters().map(function (u) { var h = { work: 0, ot: 0, night: 0, rest: 0, hol: 0 }; ms.forEach(function (m) { var r = month(u, m); Object.keys(h).forEach(function (k) { h[k] += r[k]; }); }); h.u = u; h.n = s.jobs.filter(function (j) { return j.who.indexOf(u) >= 0; }).length; return h; });
  var g = {}; l.forEach(function (v) { if (v.st === "void") return; var c = INV.calc(v); v.lines.forEach(function (x, i) { var n = INV.lname(x, A.lang()); g[n] = (g[n] || 0) + c.rows[i].a; }); }); s.sv = Object.keys(g).map(function (k) { return [k, g[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
  s.dp = { no: 0 }; A.DEPS.forEach(function (d) { s.dp[d] = 0; }); l.forEach(function (v) { if (v.st === "void") return; var j = v.job && A.job(v.job); s.dp[j ? A.jdep(j) : "no"] += INV.calc(v).net; });
  s.R = R; return s;
}
function dl() { var R = range(), e = new Date(R.t1); return dmy(iso(new Date(e.getFullYear(), e.getMonth(), 20).getTime())); }
function vStmt() {
  var s = stat(), now = new Date(), last = P.y > now.getFullYear() || (P.y === now.getFullYear() && (P.k === "y" || P.i >= (P.k === "m" ? now.getMonth() : Math.floor(now.getMonth() / 3)))), tile = function (k, v, c, e) { return '<div class="tile"><span>' + T(k) + '</span><b class="' + (c || "") + '">' + v + "</b><em>" + (e || "&nbsp;") + "</em></div>"; };
  return '<div class="seg">' + [["m", "stM1"], ["q", "stQ1"], ["y", "stY1"]].map(function (x) { return '<button type="button" data-act="st-k" data-v="' + x[0] + '" aria-pressed="' + (P.k === x[0]) + '">' + T(x[1]) + "</button>"; }).join("") + "</div>" + navM("st-m", pName(), last) + (s.demo ? '<div class="hint" style="margin-bottom:12px">' + T("sample") + "</div>" : "") +
    '<div class="tiles">' + tile("stTotal", eur(s.total), "", T("stN", s.n)) + tile("stNet", eur(s.net), "", s.cr ? T("stCr", s.cr, eur(s.crs)) : "") + tile("stVat", eur(s.vat), "", T("stVatB")) + tile("vOpenT", eur(s.open), s.open ? "c-warn" : "", s.late ? T("dkLateSum", eur(s.late)) : "") + "</div>" +
    '<div class="stack" style="margin-top:14px">' + docs("st") + btn("st-csv", I.down + T("vCsv")) + "</div>" + '<h2 class="h2">' + T("stPay") + '</h2><div class="box"><dl class="kv">' + ["bank", "cash", "card"].map(function (k) { return "<dt>" + T("pay_" + k) + "</dt><dd>" + eur(s.pay[k]) + "</dd>"; }).join("") + (s.vd ? "<dt>" + T("stVd") + "</dt><dd>" + s.vd + "</dd>" : "") + "<dt>" + T("tDone") + "</dt><dd>" + s.jobs.length + "</dd><dt>" + T("stNob") + "</dt><dd>" + s.nob + "</dd></dl></div>" +
    '<h2 class="h2">' + T("stDep") + '</h2><div class="box"><dl class="kv">' + A.DEPS.concat(s.dp.no ? ["no"] : []).map(function (k) { return "<dt>" + T("dep_" + k) + "</dt><dd>" + eur(s.dp[k]) + "</dd>"; }).join("") + "</dl></div>" +
    (s.sv.length ? '<h2 class="h2">' + T("stSv") + '</h2><div class="panel">' + s.sv.slice(0, 8).map(function (x) { return '<div class="hb"><div><span>' + esc(x[0]) + '</span><span class="muted">' + eur(x[1]) + '</span></div><div class="bar"><i style="background:var(--acc);width:' + Math.max(0, x[1] / Math.max(1, s.sv[0][1]) * 100) + '%"></i></div></div>'; }).join("") + "</div>" : "") +
    '<h2 class="h2">' + T("stW") + '</h2><div class="tbl"><table><thead><tr>' + ["thW", "thN", "tsWork", "tsOt"].map(function (k) { return "<th>" + T(k) + "</th>"; }).join("") + "</tr></thead><tbody>" + s.w.map(function (w) { return "<tr><td>" + esc(A.un(w.u)) + "</td><td>" + w.n + "</td><td>" + hhmm(w.work) + "</td><td>" + hhmm(w.ot) + "</td></tr>"; }).join("") + "</tbody></table></div>" +
    '<h2 class="h2">' + T("stList") + "</h2>" + (s.l.length ? '<div class="rows">' + s.l.slice().reverse().slice(0, 60).map(INV.row).join("") + "</div>" : '<div class="empty">' + T("vNone") + "</div>") + '<p class="muted" style="font-size:13px;margin-top:14px">' + T("stDl", dl()) + "</p>";
}
function stDoc() {
  var s = stat(), L = "lv", t = function (k) { return A.tr(L, k); }, f = function (x) { return INV.fmt(x, L); }, co = INV.co();
  return { lang: L, demo: s.demo, file: "Izraksts_" + (P.k === "m" ? s.R.a.slice(0, 7) : P.k === "q" ? P.y + "_" + (P.i + 1) + "_cet" : P.y), title: t("psT"), no: pName(L), meta: [[t("coName"), co.name], [t("wReg"), co.reg], [t("stFrom"), dmy(s.R.a) + " – " + dmy(s.R.b)], [t("stMade"), stamp(Date.now())]],
    body: [{ h: t("stSum") }, { t: { head: [t("stWhat"), t("wNet") + ", EUR", "PVN, EUR", t("wTotal2") + ", EUR"], w: [3, 1.4, 1.4, 1.4], a: "lrrr", rows: [[t("stInv") + " (" + s.n + ")", f(s.net - (s.crs ? crSum(s, "net") : 0)), f(s.vat - crSum(s, "vat")), f(s.total - s.crs)], [t("stCrs") + " (" + s.cr + ")", f(crSum(s, "net")), f(crSum(s, "vat")), f(s.crs)]], sum: [t("wTotal2"), f(s.net), f(s.vat), f(s.total)] } },
      { kv: [[t("vOpenT"), f(s.open) + " EUR"], [t("vLateT"), f(s.late) + " EUR"], [t("pay_bank"), f(s.pay.bank) + " EUR"], [t("pay_cash"), f(s.pay.cash) + " EUR"], [t("pay_card"), f(s.pay.card) + " EUR"], [t("stVd"), s.vd ? String(s.vd) : ""], [t("tDone"), String(s.jobs.length)]] },
      { h: t("stDep") }, { kv: A.DEPS.map(function (d) { return [t("dep_" + d), f(s.dp[d]) + " EUR"]; }).concat([[t("dep_no"), s.dp.no ? f(s.dp.no) + " EUR" : ""]]) },
      { h: t("stList") }, s.l.length ? { t: { z: 8, head: [t("vNo"), t("vDate"), t("clientL"), t("regNo"), t("wNet"), "PVN", t("wTotal2"), t("dkState")], w: [2, 1.35, 2.7, 1.55, 1.25, 1.1, 1.25, 1.6], a: "llllrrrl", rows: s.l.map(function (v) { var c = INV.calc(v), z = v.st === "void"; return [v.no, dmy(v.date), v.cl.name, v.cl.reg || "", z ? "–" : f(c.net), z ? "–" : f(c.vat), z ? "–" : f(c.total), t(z ? "vVoid" : INV.isCr(v) ? "wCr" : v.paid ? "vPaid" : INV.late1(v) ? "vLate" : "vOpen")]; }) } } : { p: t("vNone") },
      { h: t("stW") }, { t: { head: [t("thW"), t("thN"), t("tsWork"), t("tsOt"), t("tsNight"), t("tsRest"), t("tsHol")], w: [2.4, 1, 1.2, 1.2, 1.2, 1.2, 1.2], a: "lrrrrrr", rows: s.w.map(function (w) { return [A.un(w.u), w.n].concat(["work", "ot", "night", "rest", "hol"].map(function (k) { return hhmm(w[k]); })); }) } }, { p: t("stNote"), s: 1 }] };
}
function crSum(s, k) { return s.l.reduce(function (a, v) { return a + (v.st !== "void" && INV.isCr(v) ? INV.calc(v)[k] : 0); }, 0); }
function stCsv() {
  var s = stat(), n = function (x) { return INV.fmt(x).replace(/\u00a0/g, ""); }, o = [[T("vNo"), T("vDate"), T("vServ"), T("vDue"), T("clientL"), T("regNo"), T("vatNo"), T("addr"), T("net"), "PVN", T("toPay"), T("payHow"), T("dkState"), T("vRefNo"), T("vChk")]];
  s.l.forEach(function (v) { var c = INV.calc(v), z = v.st === "void"; o.push([v.no, dmy(v.date), dmy(v.serv), dmy(v.due), v.cl.name, v.cl.reg, v.cl.vat, v.cl.addr, z ? 0 : n(c.net), z ? 0 : n(c.vat), z ? 0 : n(c.total), T("pay_" + v.pay), T(z ? "vVoid" : INV.isCr(v) ? "wCr" : v.paid ? "vPaid" : INV.late1(v) ? "vLate" : "vOpen"), v.refNo, v.chk]); }); csv(o, "Rekinu_registrs_" + s.R.a.slice(0, 7) + "_" + s.R.b.slice(0, 7));
}

/* ---------- данные людей: уведомление по ст. 13 GDPR ---------- */
function pvBody(k, l) { var c = INV.co(), a = window.LANG[l][k === "c" ? "pvC" : "pvW"]; return a.map(function (x) { return [x[0], x[1].replace("{co}", c.name + ", " + window.LANG[l].wReg.toLowerCase() + " " + c.reg + ", " + c.addr).replace("{ct}", [c.mail, c.phone].filter(Boolean).join(", "))]; }); }
function pvDoc(k, l) { var b = [], t = function (x) { return A.tr(l, x); }; pvBody(k, l).forEach(function (x) { b.push({ h: x[0] }, { p: x[1] }); }); return { lang: l, file: k === "c" ? "Privatuma_pazinojums_klientiem" : "Privatuma_pazinojums_darbiniekiem", title: t("pvT"), no: t(k === "c" ? "pvForC" : "pvForW"), meta: [], body: b }; }
function oPv(k) { var l = A.lang(); A.F(null); A.show(T("pvT"), '<div class="pvt">' + pvBody(k, l).map(function (x) { return "<h4>" + esc(x[0]) + "</h4><p>" + esc(x[1]) + "</p>"; }).join("") + "</div>" + docs("pv" + k) + (k === "w" && !A.boss() && !S.D.pv[S.me] ? A.foot("pv-ok", T("pvOk")) : ""), { t: "pv" }); INV.load(); }
function pvCard() { return A.boss() || S.D.pv[S.me] ? "" : '<div class="shc"><div><b>' + T("pvCardT") + "</b><small>" + T("pvCardB") + "</small></div>" + btn("pv-w", T("pvRead")) + "</div>"; }
function clDoc(id) {
  var c = client(id), L = c.lang || "lv", t = function (k) { return A.tr(L, k); }, j = clJobs(id);
  return { lang: L, demo: c.demo, file: "Klienta_dati_" + ascii(c.name), title: t("clCopyT"), meta: [[t("stMade"), stamp(Date.now())]], parties: [seller(L), { h: t("wClient"), n: c.name, rows: [c.reg, c.addr, c.phone, c.mail, c.note] }], body: [{ h: t("clHist") }, { t: { head: [t("aDate"), t("wCar"), "VIN", t("aWorks"), "EUR"], w: [1.3, 2, 2.2, 3.4, 1], a: "llllr", rows: j.map(function (x) { return [dmy(iso(x.startAt)), [x.model, x.plate].filter(Boolean).join(", "), x.vin || "", x.it && x.it.length ? x.it.map(function (y) { return itName(y, L); }).join(", ") : x.sv.map(function (s) { return t(s); }).join(", "), x.it && x.it.length ? INV.fmt(itSum(x.it), L) : ""]; }) } }, { h: t("inv") }, { t: { head: [t("vNo"), t("vDate"), "EUR"], w: [2, 2, 1], a: "llr", rows: clInv(id).map(function (v) { return [v.no, dmy(v.date), INV.fmt(INV.calc(v).total, L)]; }) } }, { p: t("clPhotos").replace("{0}", j.reduce(function (a, x) { return a + x.in.length + x.out.length; }, 0)) }].concat(pvBody("c", L).slice(0, 6).reduce(function (a, x) { return a.concat([{ h: x[0] }, { p: x[1], s: 1 }]); }, [])) };
}

/* ---------- что требует закон: список с состоянием ---------- */
function oldPh() { var t = new Date(); t.setFullYear(t.getFullYear() - 2); return S.D.jobs.filter(function (j) { return j.st !== "active" && j.endAt < t.getTime() && j.in.concat(j.out).some(function (r) { return A.PH[r]; }); }); }
function checks() {
  var c = INV.co(), ms = A.masters(), now = Date.now(), pvn = ms.filter(function (u) { return S.D.pv[u]; }).length, old = S.D.sh.filter(function (s) { return !s.to && now - s.from > 16 * H; }).length, inv = INV.all().filter(function (v) { return v.st === "ok" && !v.demo; });
  var late = S.D.jobs.filter(function (j) { return j.st === "done" && !j.demo && now - j.endAt > 12 * DAY && !INV.billed(j.id); }).length, chk = inv.filter(function (v) { return !INV.isCr(v) && v.pay !== "bank" && !v.chk; }).length, noad = inv.filter(function (v) { return v.vat && !v.cl.addr; }).length;
  var pm = shiftM(iso(now).slice(0, 7), -1), nok = ms.filter(function (u) { var r = month(u, pm); return r.work && !okMonth(u, pm, r); }).length, noact = S.D.jobs.filter(function (j) { return !j.demo && j.st === "active" && !(j.act && j.act.in && j.act.in.sign); }).length, bk = S.D.bk ? Math.floor((now - S.D.bk) / DAY) : -1, op = oldPh().length;
  return [["lCo", !!(c.vat && c.iban), c.vat ? c.iban ? T("lCoOk") : T("lCoIban") : T("lCoVat"), "co"], ["lTs", !old && !nok, old ? T("lTsOld", old) : nok ? T("lTsNok", nok, mName(pm)) : T("lTsOk"), "tab:hours"], ["lPv", pvn === ms.length, T("lPvN", pvn, ms.length), "pv-w"], ["lAct", !noact, noact ? T("lActN", noact) : T("lActOk"), "tab:jobs"], ["lInv", !late && !noad, late ? T("lInvN", late) : noad ? T("lInvA", noad) : T("lInvOk"), "tab:inv"], ["lChk", !chk, chk ? T("lChkN", chk) : T("lChkOk"), "tab:inv"], ["lBk", bk >= 0 && bk <= 7, bk < 0 ? T("lBkNo") : T("lBkN", bk), "bk"]].concat(op ? [["lPh", false, T("lPhN", op), "ph-old"]] : []);
}
function vLaw() {
  var l = checks(), bad = l.filter(function (x) { return !x[1]; }).length;
  return '<p class="muted" style="margin-bottom:14px">' + T("lawB") + '</p><div class="box"><b style="font-size:18px">' + (bad ? T("lawBad", bad) : T("lawAll")) + '</b></div><div class="rows">' + l.map(function (x) { var t = x[3].split(":"); return '<button type="button" class="row lw" data-act="' + t[0] + '" data-v="' + (t[1] || "") + '"><i class="' + (x[1] ? "ok" : "bad") + '">' + (x[1] ? I.done : "!") + '</i><span class="c-main"><b>' + T(x[0]) + '</b><span class="c-sub ' + (x[1] ? "" : "c-warn") + '">' + esc(x[2]) + '</span><span class="c-sub">' + T(x[0] + "L") + "</span></span></button>"; }).join("") + "</div>" +
    '<h2 class="h2">' + T("lawDocs") + '</h2><div class="row2">' + btn("pv-c", T("pvForC")) + btn("pv-w", T("pvForW")) + '</div><h2 class="h2">' + T("bkT") + '</h2><p class="muted" style="margin-bottom:12px">' + T("bkB") + '</p><div class="row2">' + btn("bk", I.down + T("bkGo"), "pri") + '<label class="btn">' + T("bkIn") + '<input type="file" accept=".json,application/json" id="bk-in" hidden></label></div><h2 class="h2">' + T("lawKeep") + '</h2><div class="box"><dl class="kv">' + [1, 2, 3, 4].map(function (i) { return "<dt>" + T("lk" + i) + "</dt><dd>" + T("lk" + i + "v") + "</dd>"; }).join("") + '</dl></div><p class="muted" style="font-size:13px">' + T("lawNote") + "</p>";
}
function backup() { var d = copy(S.D); d.bk = Date.now(); INV.save2(new Blob([JSON.stringify({ app: "elite", v: 1, at: d.bk, D: d, PH: A.PH })], { type: "application/json" }), "Elite_arhivs_" + iso(Date.now()) + ".json"); S.D.bk = d.bk; A.save(); A.render(); A.toast(T("bkOk")); }
var bkIn = null;
function restoreAsk(file) {
  file.text().then(function (s) { var x = JSON.parse(s); if (x.app !== "elite" || !x.D || !Array.isArray(x.D.jobs) || !Array.isArray(x.D.users) || !Array.isArray(x.D.notes) || !x.D.users.some(function (u) { return u.boss; })) throw 0; bkIn = x; A.F(null); A.show(T("bkInT"), '<p style="margin-bottom:16px">' + T("bkInB", stamp(x.at), x.D.jobs.length, (x.D.inv || []).length) + '</p><div class="stack">' + btn("bk-yes", T("bkInY"), "bad") + btn("close", T("keep")) + "</div>", { t: "x" }); }).catch(function () { A.toast(T("bkBad")); });
}
function restore() { if (!bkIn || !A.boss()) return; Object.keys(A.PH).forEach(A.dropPhoto); Object.keys(bkIn.PH || {}).forEach(function (k) { if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(bkIn.PH[k])) A.savePhoto(bkIn.PH[k], k); }); S.D = ensure(bkIn.D); bkIn = null; if (!A.user(S.me)) S.me = A.bossId(); A.save(); A.close(); A.render(); A.toast(T("bkInOk")); }

/* ---------- действия ---------- */
var MAKE = { actin: function (id) { return actDoc(A.job(id), "in"); }, actout: function (id) { return actDoc(A.job(id), "out"); }, ts1: tsDoc, tsa: function () { return tsDoc(""); }, st: stDoc, pvc: function () { return pvDoc("c", A.F() && A.F().lang || A.lang()); }, pvw: function () { return pvDoc("w", A.lang()); }, client: clDoc };
var act = {
  doc: function (d) {
    var j = d.d.indexOf("act") === 0 && A.job(d.id); if (j ? !A.can(j) : (d.d === "tsa" || d.d === "st" || d.d === "client") && !A.boss()) return; if (d.d === "ts1" && !A.boss() && d.id !== S.me) return;
    var m = MAKE[d.d](d.id); DOC[d.k](m);
  },
  "cl-open": function (d) { oClient(d.id); }, "cl-edit": function (d) { if (A.boss()) oClEdit(d.id); }, "cl-save": clSave,
  "cl-del": function (d) { if (!A.boss()) return; A.F({ id: d.id }); A.show(T("clDel"), '<p style="margin-bottom:16px">' + T("clDelB") + '</p><div class="row2">' + btn("cl-open", T("keep"), "", 'data-id="' + d.id + '"') + btn("cl-del2", T("clDel"), "bad", 'data-id="' + d.id + '"') + "</div>", { t: "x" }); },
  "cl-del2": function (d) { var c = client(d.id); if (!c || !A.boss()) return; ["name", "phone", "mail", "addr", "note", "reg", "vat"].forEach(function (k) { c[k] = ""; }); c.gone = Date.now(); clJobs(c.id).forEach(function (j) { if (j.st !== "active") j.in.concat(j.out).forEach(A.dropPhoto); }); A.save(); A.close(); A.render(); A.toast(T("clGone")); },
  "d-del": function (d) { readIt(); A.F().it.splice(+d.i, 1); drawIt(); }, "d-pick": function (d) { var c = client(d.id); if (c) pick(c); },
  deal: function (d) { var j = A.job(d.id); if (j && A.can(j)) oDeal(j); }, "deal-save": function () { var j = A.job(A.F().id), e = dealErr(); if (e) return A.err(e); dealSave(j); A.save(); A.render(); A.det(j.id); A.toast(T("k_edit")); },
  "pr-edit": function (d) { oPrice(d.id); }, "pr-save": prSave, "pr-del": function () { var x = price(A.F().id); if (x && A.boss()) { x.off = 1; A.save(); A.close(); A.render(); A.toast(T("k_edit")); } },
  "act-in": function (d) { var j = A.job(d.id); if (j && A.can(j)) oActIn(j); }, "act-out": function (d) { var j = A.job(d.id); if (j && A.can(j)) oActOut(j); }, "act-in2": function () { actSave("in"); }, "act-out2": function () { actSave("out"); },
  dz: function (d) { var f = A.F(); f.z = f.z === d.v ? "" : d.v; $("#a-dmg").innerHTML = dmgHtml(); },
  dt: function (d) { var f = A.F(), i = -1; f.dmg.forEach(function (x, n) { if (x.z === f.z && x.k === d.v) i = n; }); if (i < 0) f.dmg.push({ z: f.z, k: d.v }); else f.dmg.splice(i, 1); $("#a-dmg").innerHTML = dmgHtml(); },
  "sig-x": function () { var c = $("#sig"); c.getContext("2d").clearRect(0, 0, 900, 300); A.F().ink = 0; },
  "sh-on": function () { if (openSh(S.me)) return; S.D.sh.push({ id: A.uid(), u: S.me, from: Date.now(), to: 0, br: [] }); A.save(); A.render(); A.toast(T("shOnOk", A.hm(Date.now()))); askJobs(1); },
  "sh-br": function () { var s = openSh(S.me); if (!s || onBr(s)) return; s.br.push({ from: Date.now(), to: 0 }); A.save(); A.render(); askJobs(0, "lunch"); },
  "sh-back": function () { var b = onBr(openSh(S.me)); if (!b) return; b.to = Date.now(); A.save(); A.render(); askJobs(1); },
  "sh-off": function () { var s = openSh(S.me), b = onBr(s); if (!s) return; if (b) b.to = Date.now(); s.to = Date.now(); A.save(); A.render(); A.toast(T("shOffOk", hhmm(net(s)))); askJobs(0, "shift"); },
  "sh-jobs": function () { var f = A.F(); if (!f || !f.jobs) return; f.jobs.forEach(function (id) { var j = A.job(id), p = A.openPause(j); if (f.run) { if (p) p.to = Date.now(); } else if (!p) j.pauses.push({ from: Date.now(), to: 0, why: f.why, by: S.me }); }); A.save(); A.close(); A.render(); },
  "sh-fix": function () { var s = openSh(S.me); if (!s) return; A.F({ s: s.id }); A.show(T("shOld", dmy(iso(s.from)).slice(0, 5)), '<p style="margin-bottom:14px">' + T("shFixB", A.hm(s.from)) + '</p><div class="row2">' + inp("t-b", "tTo", "18:00", 'type="time"') + inp("t-br", "tBr", "60", 'inputmode="numeric" maxlength="3"') + "</div>" + A.foot("sh-fix2", T("save")), { t: "f" }); },
  "sh-fix2": function () { var s = openSh(S.me), b = val("#t-b"), br = +val("#t-br") || 0; if (!s) return A.close(); if (!b) return A.err(T("eDay")); var e = daySave(S.me, iso(s.from), A.hm(s.from), b, br, 0, "", T("shOldB")); if (e) return A.err(e); A.save(); A.close(); A.render(); A.toast(T("k_edit")); },
  "ts-m": function (d) { ym = shiftM(ym, +d.v); A.render(); }, "ts-open": function (d) { if (A.boss()) oMonth(d.u); }, "ts-day": function (d) { if (A.boss()) oDay(d.u, d.v); }, "ts-csv": function () { if (A.boss()) tsCsv(); }, "ts-mode": function (d) { if (A.boss()) { S.D.set.sum = +d.v; A.save(); A.render(); } },
  "ts-ok": function () { var r = month(S.me, ym); S.D.ts = S.D.ts.filter(function (x) { return !(x.u === S.me && x.m === ym); }); S.D.ts.push({ u: S.me, m: ym, at: Date.now(), sum: Math.round(r.work / MIN) }); A.save(); A.render(); A.toast(T("tsOkT")); },
  "ts-save": function () { var f = A.F(), n = function (s) { var v = val(s); return v === "" ? 0 : /^\d+$/.test(v) ? +v : NaN; }, br = n("#t-br"), id = n("#t-idle"), a = val("#t-a"), b = val("#t-b"); if (!A.boss()) return; if (isNaN(br) || isNaN(id) || (!a && b)) return A.err(T("eDay")); if (!val("#t-why")) return A.err(T("eWhy")); var e = daySave(f.u, f.d, a, b, a ? br : 0, id, f.ab === "none" ? "" : f.ab, val("#t-why")); if (e) return A.err(e); A.save(); A.render(); oMonth(f.u); A.toast(T("k_edit")); },
  "st-k": function (d) { var m = P.k === "m" ? P.i : P.k === "q" ? P.i * 3 + 2 : 11, n = new Date(); if (P.y === n.getFullYear()) m = Math.min(m, n.getMonth()); P.k = d.v; P.i = d.v === "m" ? m : d.v === "q" ? Math.floor(m / 3) : 0; A.render(); },
  "st-m": function (d) { var n = { m: 12, q: 4, y: 1 }[P.k]; P.i += +d.v; if (P.i < 0) { P.i = n - 1; P.y--; } else if (P.i >= n) { P.i = 0; P.y++; } A.render(); }, "st-csv": function () { if (A.boss()) stCsv(); },
  "pv-w": function () { oPv("w"); }, "pv-c": function () { oPv("c"); }, "pv-ok": function () { S.D.pv[S.me] = Date.now(); A.save(); A.close(); A.render(); A.toast(T("pvOkT")); },
  bk: function () { if (A.boss()) backup(); }, "bk-yes": restore,
  "ph-old": function () { if (!A.boss()) return; A.F(null); A.show(T("lPh"), '<p style="margin-bottom:16px">' + T("phOldB", oldPh().length) + '</p><div class="row2">' + btn("close", T("keep")) + btn("ph-old2", T("phOldY"), "bad") + "</div>", { t: "x" }); }, "ph-old2": function () { if (!A.boss()) return; oldPh().forEach(function (j) { j.in.concat(j.out).forEach(A.dropPhoto); }); A.save(); A.close(); A.render(); }
};
document.addEventListener("input", function (e) { var t = e.target, i = t.id; if (i === "cl-q") { cq = t.value.trim(); $("#cl-list").innerHTML = clRows(); } if (i === "d-name" || i === "d-phone") sug(); if (i === "f-pl") known(); if (t.closest && t.closest("#d-it")) { readIt(); var s = $(".dl-sum b"); if (s) s.textContent = eur(itSum(A.F().it.filter(function (x) { return x.p > 0; }))); } });
document.addEventListener("change", function (e) { var t = e.target; if (t.id === "d-add" && t.value) { dealAdd(t.value === "*" ? "" : t.value); t.value = ""; } if (t.id === "bk-in" && t.files[0]) { restoreAsk(t.files[0]); t.value = ""; } });
return { ensure: ensure, client: client, clients: clients, asBuyer: asBuyer, upsert: upsert, prName: prName, dealF: dealF, dealSel: dealSel, deal: deal, dealErr: dealErr, dealSave: dealSave, dealBox: dealBox, shCard: shCard, pvCard: pvCard, tick: tick, bad: function () { return checks().filter(function (x) { return !x[1]; }).length; }, backup: backup, month: month, holiday: holiday, views: { clients: vClients, prices: vPrices, hours: vHours, stmt: vStmt, law: vLaw }, act: act };
};
