/* Счета: список, форма, PDF. Всё хранится на этом телефоне вместе с остальными данными. */
window.EliteInvoice = function (A) {
"use strict";
var S = A.S, T = A.T, esc = A.esc, val = A.val, I = A.I, DAY = 864e5, RATE = 21;
var CO = { name: "SIA Elite Detailing", reg: "40203679384", addr: "\"Vismaņi k-1\", Mārupes pag., Mārupes nov., LV-2167", phone: "+371 26617499", mail: "info@elitedetailing.lv", vat: "", vatNo: "", bank: "", swift: "", iban: "", pre: "ED", next: 1, days: 7 };
function co() { if (!S.D.co) S.D.co = JSON.parse(JSON.stringify(CO)); if (!S.D.inv) S.D.inv = []; return S.D.co; }
function all() { co(); return S.D.inv; }
function get(id) { return all().filter(function (x) { return x.id === id; })[0]; }
function forJob(id) { return all().filter(function (x) { return x.job === id && x.st !== "void"; }); }
function isCr(v) { return v.kind === "cr"; }
function credits(v) { return all().filter(function (x) { return isCr(x) && x.ref === v.id && x.st !== "void"; }); }
/* сколько осталось по счёту после кредитных счетов */
function rem(v) { return credits(v).reduce(function (a, x) { return a + calc(x).total; }, calc(v).total); }
function billed(id) { return forJob(id).some(function (v) { return !isCr(v) && rem(v) > 0; }); }

/* ---------- деньги: считаем в центах ---------- */
function num(s) { s = String(s == null ? "" : s).replace(/[\s\u00a0€]/g, "").replace(",", "."); return /^-?\d+(\.\d+)?$/.test(s) ? parseFloat(s) : NaN; }
function cents(s) { var n = num(s); return isNaN(n) ? NaN : Math.round(n * 100 + (n < 0 ? -1e-7 : 1e-7)); }
function fmt(c, l) { var a = Math.abs(c), w = String(Math.floor(a / 100)).replace(/\B(?=(\d{3})+$)/g, l === "en" ? "," : "\u00a0"); return (c < 0 ? "-" : "") + w + (l === "en" ? "." : ",") + ("0" + a % 100).slice(-2); }
function eur(c) { return fmt(c, A.lang()) + "\u00a0€"; }
/* скидка — отдельная строка; кредитный счёт хранит положительные суммы и меняет знак в самом конце */
function vl(v) {
  var d = +v.disc || 0; if (!d) return v.lines;
  var s = v.lines.reduce(function (a, x) { return a + Math.round(x.q * x.p + 1e-7); }, 0);
  return v.lines.concat([{ k: "vDisc", t: "", q: 1, u: "", p: -Math.round(s * d / 100), d: d }]);
}
function calc(v) {
  var L = vl(v).map(function (x) { return { q: x.q, a: Math.round(x.q * x.p + 1e-7) }; }), sum = L.reduce(function (a, x) { return a + x.a; }, 0), r = { net: sum, vat: 0, total: sum, rows: L };
  if (v.vat && v.mode === "incl") {
    r.net = Math.round(sum * 100 / (100 + RATE)); r.vat = sum - r.net;
    var got = 0, big = 0; L.forEach(function (x, i) { x.a = Math.round(x.a * 100 / (100 + RATE)); got += x.a; if (Math.abs(x.a) > Math.abs(L[big].a)) big = i; });
    if (L.length) L[big].a += r.net - got;
  } else if (v.vat) { r.vat = Math.round(sum * RATE / 100); r.total = sum + r.vat; }
  L.forEach(function (x) { x.u = Math.round(x.a / x.q); });
  if (v.kind === "cr") { r.net = -r.net; r.vat = -r.vat; r.total = -r.total; L.forEach(function (x) { x.a = -x.a; x.u = -x.u; }); }
  return r;
}
function words(c) {
  var U = "nulle,viens,divi,trīs,četri,pieci,seši,septiņi,astoņi,deviņi,desmit,vienpadsmit,divpadsmit,trīspadsmit,četrpadsmit,piecpadsmit,sešpadsmit,septiņpadsmit,astoņpadsmit,deviņpadsmit".split(","), D = ",,divdesmit,trīsdesmit,četrdesmit,piecdesmit,sešdesmit,septiņdesmit,astoņdesmit,deviņdesmit".split(",");
  var one = function (n) { return n % 10 === 1 && n % 100 !== 11; };
  function low(n) { var o = []; if (n >= 100) { var h = Math.floor(n / 100); o.push(U[h], h === 1 ? "simts" : "simti"); n %= 100; } if (n >= 20) { o.push(D[Math.floor(n / 10)]); n %= 10; } if (n) o.push(U[n]); return o.join(" "); }
  var e = Math.floor(c / 100), k = Math.floor(e / 1000), s = [];
  if (e >= 1e6) return "";
  if (k) s.push(low(k), one(k) ? "tūkstotis" : "tūkstoši"); if (e % 1000) s.push(low(e % 1000)); if (!e) s.push("nulle");
  s = s.join(" "); return s.charAt(0).toUpperCase() + s.slice(1) + " eiro un " + ("0" + c % 100).slice(-2) + (one(c % 100) ? " cents" : " centi");
}
function iso(t) { var d = new Date(t); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
function dmy(s) { return s ? s.split("-").reverse().join(".") : ""; }
function ibanOk(s) { if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s) || (s.slice(0, 2) === "LV" && s.length !== 21)) return false; var r = 0; (s.slice(4) + s.slice(0, 4)).split("").forEach(function (c) { var d = parseInt(c, 36); r = (r * (d > 9 ? 100 : 10) + d) % 97; }); return r === 1; }
function iban4(s) { return s.replace(/(.{4})(?=.)/g, "$1 "); }
function nextNo() {
  var c = co(), Y = new Date().getFullYear(), b = c.pre + "-" + Y + "-", m = 0;
  all().forEach(function (x) { if (x.no.indexOf(b) === 0) m = Math.max(m, parseInt(x.no.slice(b.length), 10) || 0); });
  var n = String(Math.max(m + 1, !c.ny || c.ny === Y ? c.next || 1 : 1)); while (n.length < 3) n = "0" + n; return b + n;
}
function late(v) { return v.st === "ok" && !isCr(v) && !v.paid && v.due < iso(Date.now()) && rem(v) > 0; }
function pill(v) { var k = v.st === "void" ? ["", "vVoid"] : isCr(v) ? ["", "wCr"] : credits(v).length && rem(v) <= 0 ? ["", "vCrd"] : v.paid ? ["ok", "vPaid"] : late(v) ? ["bad", "vLate"] : ["warn", "vOpen"]; return '<span class="pill ' + k[0] + '">' + T(k[1]) + "</span>"; }

/* ---------- экран «Счета» ---------- */
function row(v) { return '<button type="button" class="row" data-act="v-open" data-id="' + v.id + '"><span class="c-main"><b>' + esc(v.cl.name) + '</b><span class="c-sub">' + esc(v.no) + '</span><span class="c-sub">' + dmy(v.date) + (v.car.model ? ", " + esc(v.car.model) : "") + '</span></span><span class="end"><b class="sum' + (v.st === "void" ? " off" : "") + '">' + eur(calc(v).total) + "</b>" + pill(v) + "</span></button>"; }
function view() {
  var l = all().slice().sort(function (a, b) { return b.at - a.at; }), mon = iso(Date.now()).slice(0, 7), m = 0, o = 0, d = 0;
  l.forEach(function (v) { if (v.st === "void") return; var t = calc(v).total; if (v.date.slice(0, 7) === mon) m += t; if (!isCr(v) && !v.paid) { t = rem(v); o += t; if (late(v)) d += t; } });
  var free = S.D.jobs.filter(function (j) { return j.st === "done" && !billed(j.id); }).sort(function (a, b) { return b.endAt - a.endAt; }).slice(0, 5);
  var tile = function (k, c, n) { return '<div class="tile' + (k === "vMonth" ? " w2" : "") + '"><span>' + T(k) + '</span><b class="' + (n ? c : "") + '">' + eur(n) + "</b></div>"; };
  return '<h1 class="title">' + T("inv") + '</h1><div class="tiles" style="margin:14px 0">' + tile("vMonth", "", m) + tile("vOpenT", "c-warn", o) + tile("vLateT", "c-bad", d) + "</div>" +
    '<button type="button" class="btn pri xl" data-act="v-new">' + I.plus + T("vNew") + "</button>" +
    (free.length ? '<h2 class="h2">' + T("vFree") + '</h2><div class="rows">' + free.map(function (j) { return '<button type="button" class="row" data-act="v-new" data-id="' + j.id + '"><span class="c-main"><b>' + esc(A.name(j)) + '</b><span class="c-sub">' + esc(j.sv.map(function (k) { return T(k); }).join(", ")) + '</span></span><span class="c-acc" style="font-weight:700">' + T("vDo") + "</span></button>"; }).join("") + "</div>" : "") +
    '<h2 class="h2">' + T("vAll") + "</h2>" + (l.length ? '<div class="rows">' + l.map(row).join("") + "</div>" : '<div class="empty">' + T("vNone") + "</div>");
}
function inJob(j) {
  if (!A.boss() || j.st !== "done") return "";
  var l = forJob(j.id);
  return '<h2 class="h2">' + T("vOne") + "</h2>" + (l.length ? '<div class="rows">' + l.map(row).join("") + "</div>" : "") + (billed(j.id) ? "" : '<button type="button" class="btn pri wide" data-act="v-new" data-id="' + j.id + '">' + I.inv + T("vWrite") + "</button>");
}

/* ---------- для компьютера ---------- */
function sums() { var r = { month: 0, open: 0, late: 0 }, mon = iso(Date.now()).slice(0, 7); all().forEach(function (v) { if (v.st === "void") return; var t = calc(v).total; if (v.date.slice(0, 7) === mon) r.month += t; if (!isCr(v) && !v.paid) { t = rem(v); r.open += t; if (late(v)) r.late += t; } }); return r; }
function desk() {
  var l = all().slice().sort(function (a, b) { return b.date < a.date ? -1 : b.date > a.date ? 1 : b.at - a.at; }), s = sums();
  var free = S.D.jobs.filter(function (j) { return j.st === "done" && !billed(j.id); }).sort(function (a, b) { return b.endAt - a.endAt; }).slice(0, 8), tile = function (k, c, n) { return '<div class="tile"><span>' + T(k) + '</span><b class="' + (n ? c : "") + '">' + eur(n) + "</b></div>"; };
  return '<div class="tiles dk-3">' + tile("vMonth", "", s.month) + tile("vOpenT", "c-warn", s.open) + tile("vLateT", "c-bad", s.late) + '</div><div class="dk-grid"><section class="dk-card"><div class="dk-h"><h2>' + T("vAll") + " <small>" + l.length + "</small></h2>" + (l.length ? '<button type="button" class="btn" data-act="v-csv">' + I.down + T("vCsv") + "</button>" : "") + "</div>" + (l.length ? '<div class="dk-tw"><table class="dkt"><thead><tr><th>' + ["vNo", "clientL", "vCar", "vDate", "vDue"].map(T).join("</th><th>") + '</th><th class="r">' + T("toPay") + "</th><th>" + T("dkState") + '</th><th><span class="sr">' + T("dkActs") + "</span></th></tr></thead><tbody>" + l.map(function (v) {
    return '<tr data-act="v-open" data-id="' + v.id + '"><td class="nw"><button type="button" class="dk-link" data-act="v-open" data-id="' + v.id + '">' + esc(v.no) + "</button></td><td>" + esc(v.cl.name) + "</td><td>" + esc(v.car.model || "–") + '</td><td class="nw">' + dmy(v.date) + '</td><td class="nw">' + dmy(v.due) + '</td><td class="nw r"><b class="' + (v.st === "void" ? "sum off" : "") + '">' + eur(calc(v).total) + "</b></td><td>" + pill(v) + '</td><td class="nw">' + (v.st === "ok" ? '<button type="button" class="mini" data-act="v-print" data-id="' + v.id + '" aria-label="' + T("vPrint") + '" data-tip="' + T("vPrint") + '">' + I.print + "</button>" : "") + "</td></tr>";
  }).join("") + "</tbody></table></div>" : '<p class="muted">' + T("vNone") + "</p>") + '</section><section class="dk-card"><h2>' + T("vFree") + "</h2>" + (free.length ? '<div class="dk-feed">' + free.map(function (j) { return '<button type="button" data-act="v-new" data-id="' + j.id + '"><b>' + esc(A.name(j)) + "</b><span>" + esc(j.sv.map(function (k) { return T(k); }).join(", ")) + '</span><small class="c-acc">' + T("vDo") + "</small></button>"; }).join("") + "</div>" : '<p class="muted">' + T("vNoFree") + "</p>") + "</section></div>";
}
function csv() {
  var c = function (x) { x = String(x == null ? "" : x); if (/^[=+\-@\t]/.test(x) && !/^-?[\d,]+$/.test(x)) x = "'" + x; return '"' + x.replace(/"/g, '""') + '"'; }, n = function (x) { return fmt(x).replace(/\u00a0/g, ""); };
  var rows = [["vNo", "vDate", "vServ", "vDue", "clientL", "regNo", "vCar", "plate", "net", "PVN", "toPay", "dkState", "vRefNo", "vChk"].map(T)].concat(all().map(function (v) { var r = calc(v); return [v.no, dmy(v.date), dmy(v.serv), dmy(v.due), v.cl.name, v.cl.reg, v.car.model, v.car.plate, n(r.net), n(r.vat), n(r.total), T(v.st === "void" ? "vVoid" : isCr(v) ? "wCr" : v.paid ? "vPaid" : late(v) ? "vLate" : "vOpen"), v.refNo || "", v.chk || ""]; }));
  save2(new Blob(["\ufeff" + rows.map(function (r) { return r.map(c).join(";"); }).join("\r\n")], { type: "text/csv" }), "Rekini_" + iso(Date.now()) + ".csv");
}
function samples(jobs) {
  var n = Date.now(), f = function (p) { return jobs.filter(function (j) { return j.plate === p; })[0]; }, mk = function (no, p, cl, due, paid, sum) { var j = f(p); return { id: A.uid(), no: no, job: j.id, demo: 1, lang: "lv", mode: "incl", vat: true, pay: "bank", paid: paid ? iso(n - paid * DAY) : "", date: iso(j.endAt), serv: iso(j.endAt), due: iso(n + due * DAY), note: "", st: "ok", at: j.endAt, by: "u0", sent: 1, cl: { type: cl[1] ? "c" : "p", name: cl[0], reg: cl[1] || "", vat: "", addr: cl[2] || "", mail: "" }, car: { model: j.model, plate: j.plate, vin: j.vin || "" }, lines: j.sv.map(function (k, i) { return { k: k, t: "", q: 1, p: sum[i] }; }) }; };
  return [mk("P-001", "HS-4040", ["Anna Piemērs"], 2, 3, [26000]), mk("P-002", "JK-515", ["Juris Paraugs"], -1, 0, [60000]), mk("P-003", "LP-77", ["SIA Piemērs", "00000000000", "Piemēra iela 1, Rīga"], 6, 0, [2500, 14000])];
}

/* ---------- реквизиты фирмы ---------- */
function inp(id, k, v, x) { return '<div class="fld"><label class="lb1" for="' + id + '">' + T(k) + "</label><input class=\"inp\" id=\"" + id + '" autocomplete="off" value="' + esc(v || "") + '" ' + (x || "") + "></div>"; }
function oCo(then) {
  var c = co(); A.F({ then: then || null, vat: c.vat, on: function (g) { if (g === "vat") vatRow(); } });
  A.show(T("coT"), (then ? '<div class="hint" style="margin-bottom:16px">' + T("coFirst") + "</div>" : "") + inp("c-name", "coName", c.name) + inp("c-reg", "regNo", c.reg, 'inputmode="numeric"') + inp("c-addr", "addr", c.addr) +
    A.fld(T("coVat"), A.chips("vat", [{ v: "yes", t: T("yes") }, { v: "no", t: T("no") }], c.vat)) + '<div id="c-vr">' + inp("c-vat", "vatNo", c.vatNo) + "</div>" +
    inp("c-bank", "bank", c.bank) + inp("c-iban", "iban", c.iban ? iban4(c.iban) : "", 'placeholder="LV00 BANK 0000 0000 0000 0" autocapitalize="characters"') + inp("c-swift", "swift", c.swift, 'autocapitalize="characters"') +
    '<div class="row2">' + inp("c-phone", "phone", c.phone, 'inputmode="tel"') + inp("c-days", "days", c.days, 'inputmode="numeric"') + "</div>" + inp("c-mail", "mail", c.mail, 'inputmode="email"') +
    '<div class="row2">' + inp("c-pre", "noPre", c.pre, 'maxlength="10"') + inp("c-next", "noNext", c.next, 'inputmode="numeric"') + "</div>" + '<div class="hint" style="margin-bottom:12px">' + T("noHint") + "</div>" + A.foot("v-co", T("save")), { t: "f" });
  vatRow();
}
function vatRow() { var f = A.F(), r = document.getElementById("c-vr"); if (!r) return; r.style.display = f.vat === "yes" ? "" : "none"; if (f.vat === "yes" && !val("#c-vat") && /^\d{11}$/.test(val("#c-reg"))) document.getElementById("c-vat").value = "LV" + val("#c-reg"); }
function saveCo() {
  if (!A.boss()) return;
  var f = A.F(), ib = val("#c-iban").toUpperCase().replace(/\s/g, ""), days = parseInt(val("#c-days"), 10), nx = parseInt(val("#c-next"), 10);
  if (!val("#c-name") || !val("#c-reg") || !val("#c-addr")) return A.err(T("eCo"));
  if (!f.vat) return A.err(T("eVat")); if (f.vat === "yes" && !val("#c-vat")) return A.err(T("eVatNo"));
  if (ib && !ibanOk(ib)) return A.err(T("eIban")); if (!(days >= 0 && days <= 365)) return A.err(T("eDays")); if (!(nx > 0)) return A.err(T("eNext"));
  S.D.co = { name: val("#c-name"), reg: val("#c-reg"), addr: val("#c-addr"), phone: val("#c-phone"), mail: val("#c-mail"), vat: f.vat, vatNo: f.vat === "yes" ? val("#c-vat").toUpperCase().replace(/\s/g, "") : "", bank: val("#c-bank"), swift: val("#c-swift").toUpperCase(), iban: ib, pre: val("#c-pre").toUpperCase().replace(/[^A-Z0-9]/g, "") || "ED", next: nx, ny: new Date().getFullYear(), days: days };
  var th = f.then; A.save(); A.render(); A.toast(T("k_edit")); if (th) oForm(th.job, th.from); else A.close();
}

/* ---------- форма счёта ---------- */
function oForm(jid, from, edit) {
  if (!A.boss()) return;
  var c = co(); if (!c.vat) return oCo({ job: jid, from: from });
  var j = jid && A.job(jid), o = from || {}, now = Date.now();
  A.F({ edit: edit ? o.id : "", job: j ? j.id : o.job || "", demo: j ? !!j.demo : !!o.demo, type: (o.cl && o.cl.type) || "p", lang: o.lang || "lv", mode: o.mode || "incl", pay: o.pay || "bank", vat: c.vat === "yes",
    car: o.car || (j ? { model: j.model, plate: j.plate, vin: j.vin || "" } : { model: "", plate: "", vin: "" }),
    clId: o.clId || (j && j.cl) || "", lines: (o.lines || (j ? (j.it && j.it.length ? j.it.map(function (x) { return { k: x.k, t: x.t, q: x.q || 1, p: x.p }; }) : j.sv.map(function (k) { return { k: k, t: "", q: 1, p: NaN }; })) : [{ k: "", t: "", q: 1, p: NaN }])).map(function (x) { return { k: x.k, t: x.k.indexOf("pr:") === 0 && x.t === A.tr(o.lang || "lv", x.k) ? "" : x.t, q: x.q, p: x.p, u: x.u || "u_pc" }; }),
    on: function (g) { if (g === "type") cType(); if (g === "lang") { sync(); lines(); } if (g === "mode") total(); if (g === "pay") payRow(); } });
  var f = A.F(), jc = j && j.cl && A.client(j.cl), cl = o.cl || (jc ? A.asBuyer(jc) : {}), old = A.clients().slice(0, 6);
  if (!o.cl && jc) f.type = jc.type;
  A.show(T(edit ? "vEdit" : "vNew"), (f.demo ? '<div class="hint" style="margin-bottom:16px">' + T("vDemo") + "</div>" : "") +
    A.fld(T("clientL"), A.chips("type", [{ v: "p", t: T("person") }, { v: "c", t: T("company") }], f.type)) +
    (old.length && !o.cl && !jc ? '<div class="fld"><span class="lb1">' + T("before2") + '</span><div class="chips">' + old.map(function (v) { return '<button type="button" class="chip" data-act="v-cl" data-id="' + v.id + '">' + esc(v.name) + "</button>"; }).join("") + "</div></div>" : "") +
    '<div class="fld"><label class="lb1" for="v-name" id="v-nl"></label><input class="inp" id="v-name" maxlength="80" autocomplete="off" value="' + esc(cl.name || "") + '"></div><div id="v-comp">' + inp("v-reg", "regNo", cl.reg, 'inputmode="numeric" maxlength="20"') + inp("v-vat", "vatOpt", cl.vat, 'maxlength="20" autocapitalize="characters"') + '<div class="hint" style="margin:-4px 0 14px">' + T("vGov") + "</div></div>" +
    '<div class="fld"><label class="lb1" for="v-addr">' + T("addr") + ' <small id="v-ao"></small></label><input class="inp" id="v-addr" maxlength="140" autocomplete="off" value="' + esc(cl.addr || "") + '"></div>' + inp("v-mail", "contact", cl.mail, 'maxlength="80"') +
    '<div class="fld"><span class="lb1">' + T("vCar") + '</span><div class="stack"><input class="inp" id="v-model" maxlength="40" placeholder="' + T("model") + '" aria-label="' + T("model") + '" value="' + esc(f.car.model) + '"><div class="row2"><input class="inp" id="v-plate" maxlength="12" placeholder="' + T("plate") + '" aria-label="' + T("plate") + '" value="' + esc(f.car.plate) + '"><input class="inp" id="v-vin" maxlength="24" placeholder="VIN" aria-label="VIN" value="' + esc(f.car.vin) + '"></div></div></div>' +
    '<div class="fld"><span class="lb1">' + T("vLines") + '</span><div id="v-lines"></div><button type="button" class="btn wide" data-act="v-add">' + I.plus + T("vAdd") + "</button></div>" + inp("v-disc", "vDiscP", o.disc ? String(o.disc).replace(".", ",") : "", 'inputmode="decimal" maxlength="5" placeholder="0"') +
    (f.vat ? A.fld(T("vMode"), A.chips("mode", [{ v: "incl", t: T("incl") }, { v: "excl", t: T("excl") }], f.mode)) : "") + '<div class="box" id="v-tot"></div>' +
    A.fld(T("payHow"), A.chips("pay", ["bank", "cash", "card"].map(function (k) { return { v: k, t: T("pay_" + k) }; }), f.pay)) + '<div class="hint" id="v-noib" style="margin:-6px 0 16px;display:none">' + T("noIban") + '</div><div id="v-chkr" style="display:none"><div class="hint" style="margin:-6px 0 12px">' + T("vChkB") + "</div>" + inp("v-chk", "vChk", o.chk, 'maxlength="30"') + "</div>" +
    '<div class="row2">' + inp("v-date", "vDate", edit ? o.date : iso(now), 'type="date"') + inp("v-serv", "vServ", edit ? o.serv : iso(j && j.endAt || now), 'type="date"') + "</div>" +
    '<div class="row2">' + inp("v-due", "vDue", edit ? o.due : iso(now + c.days * DAY), 'type="date"') + inp("v-no", "vNo", edit ? o.no : nextNo(), 'maxlength="24"') + "</div>" +
    A.fld(T("vLang"), A.chips("lang", A.langs.map(function (x) { return { v: x[0], t: x[1] }; }), f.lang)) + A.fld(T("comment"), '<textarea class="inp" id="v-note" maxlength="300">' + esc(o.note || "") + "</textarea>", T("opt")) + A.foot("v-save", T(edit ? "save" : "vMake")), { t: "f" });
  cType(); lines(); payRow();
}
function cType() { var f = A.F(), c = f.type === "c"; document.getElementById("v-comp").style.display = c ? "" : "none"; document.getElementById("v-nl").textContent = T(c ? "coName" : "pName"); document.getElementById("v-ao").textContent = c ? "" : T(f.vat ? "vAddrLaw" : "opt"); }
function payRow() { document.getElementById("v-noib").style.display = A.F().pay === "bank" && !co().iban ? "" : "none"; document.getElementById("v-chkr").style.display = A.F().pay === "bank" ? "none" : ""; }
function lname(x, l) { return (x.t || (x.k ? A.tr(l, x.k) : "")) + (x.d ? " " + String(x.d).replace(".", l === "en" ? "." : ",") + "%" : ""); }
var UN = ["u_pc", "u_set", "u_h", "u_km"];
function qty(x, l) { return String(x.q).replace(".", l === "en" ? "." : ",") + (x.d ? "" : " " + A.tr(l, x.u || "u_pc")); }
function lines() {
  var f = A.F(); document.getElementById("v-lines").innerHTML = f.lines.map(function (x, i) {
    return '<div class="vl" data-i="' + i + '"><div class="vl1"><input class="inp n" maxlength="90" placeholder="' + T("vWhat") + '" aria-label="' + T("vWhat") + '" data-shown="' + esc(lname(x, f.lang)) + '" value="' + esc(lname(x, f.lang)) + '">' + (f.lines.length > 1 ? '<button type="button" class="x" data-act="v-del" data-i="' + i + '" aria-label="' + T("vDel") + '">×</button>' : "") + '</div><div class="vl2"><label>' + T("qty") + '<input class="inp q" inputmode="decimal" value="' + String(x.q).replace(".", ",") + '"></label><label>' + T("vUnit") + '<select class="inp u">' + UN.map(function (u) { return '<option value="' + u + '"' + ((x.u || "u_pc") === u ? " selected" : "") + ">" + T(u) + "</option>"; }).join("") + "</select></label><label>" + T("price") + '<input class="inp p" inputmode="decimal" placeholder="0,00" value="' + (isNaN(x.p) ? "" : fmt(x.p).replace(/\u00a0/g, "")) + '"></label></div></div>';
  }).join(""); total();
}
function sync() {
  var f = A.F(); document.querySelectorAll("#v-lines .vl").forEach(function (e) {
    var x = f.lines[+e.dataset.i], el = e.querySelector(".n"), n = el.value.trim(); if (!x) return;
    if (n !== el.dataset.shown) { x.t = n; el.dataset.shown = n; if (!n) x.k = ""; }
    x.u = e.querySelector(".u").value; x.q = num(e.querySelector(".q").value); x.p = cents(e.querySelector(".p").value);
  });
}
function disc() { var s = val("#v-disc"); return s ? num(s) : 0; }
function total() {
  var f = A.F(), b = document.getElementById("v-tot"); if (!b) return; sync();
  var ok = f.lines.filter(function (x) { return x.q > 0 && !isNaN(x.p); }), ds = disc(), r = calc({ lines: ok, vat: f.vat, mode: f.mode, disc: ds > 0 && ds < 100 ? ds : 0 });
  b.innerHTML = '<dl class="kv">' + (ds > 0 && ds < 100 ? "<dt>" + T("vDisc") + " " + String(ds).replace(".", ",") + "%</dt><dd>−" + eur(Math.abs(r.rows.length ? vl({ lines: ok, disc: ds }).slice(-1)[0].p : 0)) + "</dd>" : "") + (f.vat ? "<dt>" + T("net") + "</dt><dd>" + eur(r.net) + "</dd><dt>PVN " + RATE + "%</dt><dd>" + eur(r.vat) + "</dd>" : "") + '<dt style="color:var(--ink);font-weight:700">' + T("toPay") + '</dt><dd style="font-size:20px;font-weight:800">' + eur(r.total) + "</dd></dl>";
}
function saveInv() {
  if (!A.boss()) return; sync();
  var f = A.F(), c = co(), no = val("#v-no"), vin = val("#v-vin").toUpperCase().replace(/[\s-]/g, "");
  if (!val("#v-name")) return A.err(T("eName")); if (f.type === "c" && (!val("#v-reg") || !val("#v-addr"))) return A.err(T("eComp"));
  if (!A.vinOk(vin)) return A.err(T("e_vin"));
  var ds = disc(); if (isNaN(ds) || ds < 0 || ds >= 100) return A.err(T("eDisc"));
  var L = f.lines.filter(function (x) { return lname(x, f.lang) || !isNaN(x.p); });
  if (!L.length || L.some(function (x) { return !lname(x, f.lang) || isNaN(x.p) || !(x.q > 0); })) return A.err(T("eLine"));
  if (!no || all().some(function (v) { return v.no.toLowerCase() === no.toLowerCase() && v.id !== f.edit; })) return A.err(T("eNo"));
  if (!val("#v-date") || !val("#v-serv") || !val("#v-due") || val("#v-due") < val("#v-date")) return A.err(T("eDate"));
  if (f.pay === "bank" && !c.iban) return A.err(T("noIban"));
  var v = { id: f.edit || A.uid(), no: no, job: f.job, demo: f.demo ? 1 : 0, lang: f.lang, mode: f.mode, vat: f.vat, pay: f.pay, paid: f.pay === "bank" ? "" : val("#v-date"), date: val("#v-date"), serv: val("#v-serv"), due: val("#v-due"), note: val("#v-note"), st: "ok", at: Date.now(), by: S.me,
    cl: { type: f.type, name: val("#v-name"), reg: f.type === "c" ? val("#v-reg") : "", vat: f.type === "c" ? val("#v-vat").toUpperCase().replace(/\s/g, "") : "", addr: val("#v-addr"), mail: val("#v-mail") }, car: { model: val("#v-model"), plate: val("#v-plate").toUpperCase(), vin: vin },
    disc: ds, chk: f.pay === "bank" ? "" : val("#v-chk"), lines: L.map(function (x) { var pr = x.k.indexOf("pr:") === 0; return { k: x.t && !pr ? "" : x.k, t: x.t || (pr ? A.tr(f.lang, x.k) : ""), q: x.q, p: x.p, u: x.u }; }), co: JSON.parse(JSON.stringify(c)) };
  if (calc(v).total <= 0) return A.err(T("eSum"));
  v.clId = A.upsert({ id: f.clId, type: v.cl.type, name: v.cl.name, reg: v.cl.reg, vat: v.cl.vat, addr: v.cl.addr, contact: v.cl.mail, demo: v.demo });
  if (f.edit) { var i = all().indexOf(get(f.edit)); v.at = all()[i].at; S.D.inv[i] = v; } else all().push(v);
  A.save(); A.render(); oInv(v.id); A.toast(T(f.edit ? "k_edit" : "vMade"));
}

/* ---------- готовый счёт ---------- */
var ready = null;
function oInv(id) {
  var v = get(id); if (!v || !A.boss()) return; var r = calc(v), L = v.lang, t = function (k) { return A.tr(L, k); }; A.F(null);
  var pair = function (k, x) { return x ? "<div><small>" + t(k) + "</small>" + esc(x) + "</div>" : ""; };
  A.show(esc(v.no), '<div style="margin-bottom:12px">' + pill(v) + '</div><div class="paper' + (v.st === "void" ? " off" : "") + '">' + (v.demo ? '<i class="wm">' + t("wSample") + "</i>" : "") + '<svg class="plogo" viewBox="0 0 712 204" aria-hidden="true"><use href="#logo"/></svg><h4>' + t(isCr(v) ? "wCr" : "wInv") + " " + esc(v.no) + '</h4><div class="pg">' +
    pair(isCr(v) ? "aDate" : "wDate", dmy(v.date)) + (isCr(v) ? pair("wToInv", v.refNo + ", " + dmy(v.refDate)) : pair(v.pay === "bank" ? "wDue" : "wPay", v.pay === "bank" ? dmy(v.due) : t("pay_" + v.pay))) + pair("wClient", v.cl.name + (v.cl.reg ? ", " + v.cl.reg : "")) + pair("wCar", [v.car.model, v.car.plate || v.car.vin].filter(Boolean).join(", ")) + '</div><table>' +
    vl(v).map(function (x, i) { return "<tr><td>" + esc(lname(x, L)) + (x.q !== 1 ? " × " + qty(x, L) : "") + "</td><td>" + fmt(r.rows[i].a, L) + "</td></tr>"; }).join("") + (v.vat ? '<tr class="s"><td>' + t("wNet") + "</td><td>" + fmt(r.net, L) + '</td></tr><tr class="s"><td>' + t("wVat") + " " + RATE + "%</td><td>" + fmt(r.vat, L) + "</td></tr>" : "") + '<tr class="t"><td>' + t(isCr(v) ? "wCrT" : "wTotal") + "</td><td>" + fmt(r.total, L) + " EUR</td></tr></table></div>" + (credits(v).length ? '<div class="hint" style="margin-top:12px">' + T("vCrdB", credits(v).map(function (x) { return x.no; }).map(esc).join(", "), eur(rem(v))) + "</div>" : "") +
    (v.st === "void" ? '<p class="muted" style="margin:12px 0">' + T("vVoidB") + "</p>" : '<div class="row2" style="margin-top:14px"><button type="button" class="btn pri" data-act="v-send" data-id="' + id + '" disabled>' + I.send + T("vSend") + '</button><button type="button" class="btn wht" data-act="v-pdf" data-id="' + id + '" disabled>' + I.down + 'PDF</button></div><button type="button" class="btn wide" style="margin-top:8px" data-act="v-print" data-id="' + id + '">' + I.print + T("vPrint") + "</button>") +
    '<div class="stack" style="margin-top:8px">' + (v.st === "ok" && v.pay !== "bank" && !isCr(v) && !v.chk ? '<div class="hint">' + T("vChkB") + '</div><button type="button" class="btn" data-act="v-chk" data-id="' + id + '">' + T("vChkAdd") + "</button>" : "") + (v.st === "ok" && !isCr(v) && v.sent && rem(v) > 0 ? '<button type="button" class="btn" data-act="v-cr" data-id="' + id + '">' + T("vCrDo") + "</button>" : "") + (v.st === "ok" && !isCr(v) ? '<button type="button" class="btn" data-act="v-paid" data-id="' + id + '">' + T(v.paid ? "vUnpay" : "vPay") + "</button>" : "") +
    '<div class="' + (v.st === "ok" && !isCr(v) && !credits(v).length ? "row2" : "stack") + '">' + (v.st !== "ok" || credits(v).length ? "" : v.sent || isCr(v) ? '<button type="button" class="btn bad" data-act="v-void" data-id="' + id + '">' + T("vCancel") + "</button>" : '<button type="button" class="btn" data-act="v-edit" data-id="' + id + '">' + T("edit") + "</button>") + (isCr(v) ? "" : '<button type="button" class="btn' + (v.st === "ok" && !credits(v).length ? "" : " wide") + '" data-act="v-copy" data-id="' + id + '">' + T("vCopy") + "</button>") + "</div></div>" +
    '<p class="muted" style="font-size:13px;margin-top:12px">' + (isCr(v) ? "" : T(v.sent ? "vSentB" : "vFreshB")) + "</p>", { t: "v", id: id });
  ready = null;
  if (v.st === "ok") pdf(v).then(function (b) { ready = { id: id, blob: b }; document.querySelectorAll('[data-act="v-send"],[data-act="v-pdf"]').forEach(function (x) { if (x.dataset.id === id) x.disabled = false; }); }).catch(function (e) { console.error(e); A.toast(T("ePdf")); });
}
function fname(v) { return (A.tr(v.lang, isCr(v) ? "wCrFile" : "wFile") + "_" + v.no).replace(/[^A-Za-z0-9_-]+/g, "_") + ".pdf"; }
function sent(v) { if (!v.sent) { v.sent = Date.now(); A.save(); oInvKeep(v.id); } }
function oInvKeep(id) { setTimeout(function () { if (A.sheet() && A.sheet().id === id) { A.render(); oInv(id); } }, 700); }
function save2(b, n) { var u = URL.createObjectURL(b), a = document.createElement("a"); a.href = u; a.download = n; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); }
function down(v) { save2(ready.blob, fname(v)); A.toast(T("vSaved")); sent(v); }
function send(v) {
  var file; try { file = new File([ready.blob], fname(v), { type: "application/pdf" }); } catch (e) {}
  if (!file || !navigator.canShare || !navigator.canShare({ files: [file] })) return down(v);
  navigator.share({ files: [file], title: v.no }).then(function () { sent(v); }).catch(function (e) { if (e && e.name !== "AbortError") down(v); });
}

/* ---------- печать: лист A4 собирается в самой странице ---------- */
function print(v) {
  var L = v.lang, t = function (k) { return esc(A.tr(L, k)); }, c = v.co || co(), r = calc(v), p = document.getElementById("print"), old = document.title;
  if (!p) { p = document.createElement("div"); p.id = "print"; document.body.appendChild(p); }
  var pt = function (h, n, l) { return "<div><small>" + t(h) + "</small><b>" + esc(n) + "</b>" + l.filter(Boolean).map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("") + "</div>"; }, tr = function (k) { return A.tr(L, k) + " "; };
  p.innerHTML = (v.demo ? '<i class="wm">' + t("wSample") + "</i>" : "") + '<header><svg viewBox="0 0 712 204"><use href="#logo"/></svg><div><h1>' + t(isCr(v) ? "wCr" : "wInv") + "</h1><b>" + esc(v.no) + '</b></div></header><div class="p4">' + cols4(v).map(function (x) { return "<div><small>" + t(x[0]) + "</small><b>" + esc(x[1]) + "</b></div>"; }).join("") + '</div><div class="p2">' + pt("wSeller", c.name, [tr("wReg") + c.reg, c.vatNo && v.vat ? tr("wVatNo") + c.vatNo : "", c.addr, [c.phone, c.mail].filter(Boolean).join(", ")]) + pt("wClient", v.cl.name, [v.cl.reg ? tr("wReg") + v.cl.reg : "", v.cl.vat ? tr("wVatNo") + v.cl.vat : "", v.cl.addr, v.cl.mail]) + "</div>" +
    (v.car.model || v.car.plate || v.car.vin ? '<p class="pc"><small>' + t("wCar") + "</small><b>" + [v.car.model, v.car.plate, v.car.vin ? "VIN " + v.car.vin : ""].filter(Boolean).map(esc).join(" · ") + "</b></p>" : "") + (isCr(v) ? '<p class="g">' + t("wReason") + ": " + esc(v.note) + "</p>" : "") +
    "<table><thead><tr><th>Nr.</th><th>" + t("wWhat") + "</th><th>" + t("wQty") + "</th><th>" + t(v.vat ? "wUnitN" : "wUnit") + "</th><th>" + t(v.vat ? "wSumN" : "wSum") + "</th></tr></thead><tbody>" + vl(v).map(function (x, i) { return "<tr><td>" + (i + 1) + "</td><td>" + esc(lname(x, L)) + "</td><td>" + esc(qty(x, L)) + "</td><td>" + fmt(r.rows[i].u, L) + "</td><td>" + fmt(r.rows[i].a, L) + "</td></tr>"; }).join("") + '</tbody></table><div class="pt">' + (v.vat ? "<p><span>" + t("wNet") + "</span><span>" + fmt(r.net, L) + "</span></p><p><span>" + t("wVat") + " " + RATE + "%</span><span>" + fmt(r.vat, L) + "</span></p>" : "") + '<p class="big"><span>' + t(isCr(v) ? "wCrT" : v.pay === "bank" && !v.paid ? "wTotal" : "wPaidSum") + "</span><span>" + fmt(r.total, L) + " EUR</span></p></div>" +
    (L === "lv" && wd(r.total) ? "<p class=\"g\">" + t("wWords") + " " + wd(r.total) + "</p>" : "") + (v.vat ? "" : '<p class="g">' + t("wNoVat") + "</p>") + (v.pay === "bank" && !isCr(v) ? '<div class="pb"><b>' + t("wBankT") + "</b>" + [["wTo", c.name], ["wBank", [c.bank, c.swift].filter(Boolean).join(", ")], ["wIban", iban4(c.iban)], ["wRef", tr("wInv") + v.no]].filter(function (x) { return x[1]; }).map(function (x) { return "<p><small>" + t(x[0]) + "</small><span>" + esc(x[1]) + "</span></p>"; }).join("") + "</div>" : "") + (v.chk ? '<p class="g">' + t("wChk") + " " + esc(v.chk) + "</p>" : "") + (v.note && !isCr(v) ? "<p>" + esc(v.note) + "</p>" : "") + '<footer>' + t("wFoot") + "</footer>";
  document.title = fname(v).replace(".pdf", "");
  var end = function () { removeEventListener("afterprint", end); document.title = old; sent(v); }; addEventListener("afterprint", end);
  setTimeout(function () { window.print(); }, 60);
}

function wd(c) { var w = words(Math.abs(c)); return w && c < 0 ? "Mīnus " + w.charAt(0).toLowerCase() + w.slice(1) : w; }
function cols4(v) { return isCr(v) ? [["aDate", dmy(v.date)], ["wToInv", v.refNo], ["wToDate", dmy(v.refDate)], ["wServ", dmy(v.serv)]] : [["wDate", dmy(v.date)], ["wServ", dmy(v.serv)], v.pay === "bank" ? ["wDue", dmy(v.due)] : ["wPaidOn", dmy(v.paid || v.date)], ["wPay", A.tr(v.lang, "pay_" + v.pay)]]; }

/* ---------- кредитный счёт: ссылается на номер и дату исходного ---------- */
function oCr(v) {
  A.F({ cr: v.id, how: "all", on: function (g) { if (g === "how") document.getElementById("cr-s").style.display = A.F().how === "part" ? "" : "none"; } });
  A.show(T("vCrDo"), '<p style="margin-bottom:14px">' + T("vCrB", esc(v.no), eur(rem(v))) + "</p>" + (credits(v).length ? (A.F().how = "part", "") : "") + A.fld(T("vCrHow"), A.chips("how", credits(v).length ? [{ v: "part", t: T("vCrPart") }] : [{ v: "all", t: T("vCrAll") }, { v: "part", t: T("vCrPart") }], A.F().how)) +
    '<div id="cr-s"' + (A.F().how === "part" ? "" : ' style="display:none"') + ">" + inp("cr-sum", "vCrSum", "", 'inputmode="decimal" placeholder="0,00"') + "</div>" + inp("cr-why", "vCrWhy", "", 'maxlength="160" placeholder="' + T("vCrWhyP") + '"') + A.foot("v-cr2", T("vCrMake")), { t: "f" });
}
function saveCr() {
  var f = A.F(), v = get(f.cr), why = val("#cr-why"), s = cents(val("#cr-sum")); if (!v || !A.boss()) return;
  if (f.how === "part" && !(s > 0 && s <= rem(v))) return A.err(T("eCrSum", eur(rem(v)))); if (!why) return A.err(T("eCrWhy"));
  var c = JSON.parse(JSON.stringify(v)), t = iso(Date.now()); c.id = A.uid(); c.kind = "cr"; c.no = nextNo(); c.ref = v.id; c.refNo = v.no; c.refDate = v.date; c.date = t; c.due = t; c.paid = ""; c.chk = ""; c.note = why; c.at = Date.now(); c.by = S.me; delete c.sent;
  if (f.how === "part") { c.lines = [{ k: "vCrLine", t: "", q: 1, p: s, u: "u_pc" }]; c.mode = "incl"; c.disc = 0; }
  all().push(c); A.save(); A.render(); oInv(c.id); A.toast(T("vCrOk"));
}
function oChk(v) { A.F({ chk: v.id }); A.show(T("vChk"), '<div class="hint" style="margin-bottom:14px">' + T("vChkB") + "</div>" + inp("v-chk", "vChk", v.chk, 'maxlength="30"') + A.foot("v-chk2", T("save")), { t: "f" }); }

/* ---------- PDF ---------- */
var kit = null;
function b64(buf) { var b = new Uint8Array(buf), s = ""; for (var i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(s); }
function load() {
  if (kit) return kit;
  var g = function (u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r; }); };
  kit = Promise.all([new Promise(function (ok, no) { if (window.jspdf) return ok(); var s = document.createElement("script"); s.src = A.root + "pdf/jspdf.min.js"; s.onload = ok; s.onerror = no; document.head.appendChild(s); }), g(A.root + "pdf/r.ttf").then(function (r) { return r.arrayBuffer(); }), g(A.root + "pdf/b.ttf").then(function (r) { return r.arrayBuffer(); }), g(A.root + "pdf/logo.json").then(function (r) { return r.json(); })])
    .then(function (x) { return { r: b64(x[1]), b: b64(x[2]), logo: x[3] }; });
  kit.catch(function () { kit = null; }); return kit;
}
function pdf(v) {
  return load().then(function (k) {
    var L = v.lang, t = function (x) { return A.tr(L, x); }, c = v.co || co(), r = calc(v), d = new window.jspdf.jsPDF({ unit: "mm", format: "a4", compress: true }), M = 18, R = 192, y;
    d.addFileToVFS("r.ttf", k.r); d.addFont("r.ttf", "M", "normal"); d.addFileToVFS("b.ttf", k.b); d.addFont("b.ttf", "M", "bold");
    d.setProperties({ title: t(isCr(v) ? "wCr" : "wInv") + " " + v.no, author: c.name, creator: "Elite Detailing Time Manager" });
    var tx = function (s, x, yy, o) { o = o || {}; d.setFont("M", o.b ? "bold" : "normal"); d.setFontSize(o.s || 9.5); d.setTextColor(o.c || "#16181B"); d.text(String(s), x, yy, { align: o.a || "left" }); };
    var cut = function (s, w, o) { d.setFont("M", o && o.b ? "bold" : "normal"); d.setFontSize(o && o.s || 9.5); return d.splitTextToSize(String(s), w); };
    var G = "#6B727A", line = function (yy, col, w) { d.setDrawColor(col || "#DADDE0"); d.setLineWidth(w || .2); d.line(M, yy, R, yy); };
    var art = function (ops, x, yy, w, col) { var s = w / k.logo.w; d.setFillColor(col); d.path(ops.map(function (o) { var p = o.slice(1).map(function (n, i) { return n * s + (i % 2 ? yy : x); }); return { op: o[0], c: p }; })); d.fillEvenOdd(); };
    var top = function () { art(k.logo.ed, M - .4, 13, 66, "#E3E5E7"); art(k.logo.word, M - .4, 13, 66, "#16181B"); };
    top(); tx(t(isCr(v) ? "wCr" : "wInv"), R, 21.5, { a: "right", b: 1, s: 22 }); tx(v.no, R, 28.5, { a: "right", b: 1, s: 11, c: "#E8520F" }); d.setFillColor("#FF6A2B"); d.rect(M, 37, R - M, .7, "F");
    var cols = cols4(v);
    cols.forEach(function (x, i) { var X = M + i * 44; tx(t(x[0]), X, 45, { s: 8, c: G }); tx(x[1], X, 50.5, { b: 1, s: 10 }); });
    var party = function (X, h, n, rows) { var yy = 62; tx(t(h), X, yy, { s: 8, c: G }); yy += 5.8; cut(n, 82, { b: 1, s: 11 }).forEach(function (s) { tx(s, X, yy, { b: 1, s: 11 }); yy += 5; }); rows.filter(Boolean).forEach(function (q) { cut(q, 82, { s: 9 }).forEach(function (s) { tx(s, X, yy, { s: 9 }); yy += 4.6; }); }); return yy; };
    var y1 = party(M, "wSeller", c.name, [t("wReg") + " " + c.reg, c.vatNo && v.vat ? t("wVatNo") + " " + c.vatNo : "", c.addr, [c.phone, c.mail].filter(Boolean).join(", ")]);
    var y2 = party(M + 92, "wClient", v.cl.name, [v.cl.reg ? t("wReg") + " " + v.cl.reg : "", v.cl.vat ? t("wVatNo") + " " + v.cl.vat : "", v.cl.addr, v.cl.mail]); y = Math.max(y1, y2) + 3;
    var car = [v.car.model, v.car.plate, v.car.vin ? "VIN " + v.car.vin : ""].filter(Boolean).join("   ·   ");
    if (car) { d.setFillColor("#F3F4F5"); d.roundedRect(M, y, R - M, 10, 1.5, 1.5, "F"); tx(t("wCar"), M + 4, y + 6.3, { s: 8, c: G }); tx(car, M + 22, y + 6.4, { b: 1, s: 9.5 }); y += 16; } else y += 3;
    if (isCr(v)) { cut(t("wReason") + ": " + v.note, R - M, { s: 9 }).forEach(function (s) { tx(s, M, y, { s: 9 }); y += 4.6; }); y += 4; }
    var X = [M, M + 9, 128, 160, R], hd = function () { tx("Nr.", X[0], y, { s: 8, c: G }); tx(t("wWhat"), X[1], y, { s: 8, c: G }); tx(t("wQty"), X[2], y, { s: 8, c: G, a: "right" }); tx(t(v.vat ? "wUnitN" : "wUnit"), X[3], y, { s: 8, c: G, a: "right" }); tx(t(v.vat ? "wSumN" : "wSum"), X[4], y, { s: 8, c: G, a: "right" }); y += 2.6; line(y, "#16181B", .3); y += 6; };
    var need = function (h) { if (y + h > 272) { d.addPage(); y = 22; return true; } return false; };
    hd();
    vl(v).forEach(function (x, i) { var n = cut(lname(x, L), 82, { s: 9.5 }); if (need(n.length * 4.6 + 6)) hd(); var q = r.rows[i]; tx(i + 1, X[0], y, { c: G }); n.forEach(function (s, z) { tx(s, X[1], y + z * 4.6); }); tx(qty(x, L), X[2], y, { a: "right" }); tx(fmt(q.u, L), X[3], y, { a: "right" }); tx(fmt(q.a, L), X[4], y, { a: "right" }); y += (n.length - 1) * 4.6 + 3; line(y); y += 5.8; });
    need(46); y += 1;
    if (v.vat) { tx(t("wNet"), 160, y, { a: "right", c: G }); tx(fmt(r.net, L), R, y, { a: "right" }); y += 5.8; tx(t("wVat") + " " + RATE + "%", 160, y, { a: "right", c: G }); tx(fmt(r.vat, L), R, y, { a: "right" }); y += 4.4; }
    d.setFillColor("#16181B"); d.roundedRect(104, y, R - 104, 12, 1.5, 1.5, "F"); tx(t(isCr(v) ? "wCrT" : v.pay === "bank" && !v.paid ? "wTotal" : "wPaidSum"), 109, y + 7.7, { b: 1, s: 10.5, c: "#FFFFFF" }); tx(fmt(r.total, L) + " EUR", R - 4, y + 7.9, { a: "right", b: 1, s: 13, c: "#FFFFFF" }); y += 19;
    if (L === "lv" && wd(r.total)) { cut(t("wWords") + " " + wd(r.total), R - M, { s: 9 }).forEach(function (s) { tx(s, M, y, { s: 9, c: G }); y += 4.6; }); y += 3; }
    if (!v.vat) { tx(t("wNoVat"), M, y, { s: 9, c: G }); y += 7; }
    if (v.pay === "bank" && !isCr(v)) { need(34); tx(t("wBankT"), M, y, { b: 1, s: 10 }); y += 6; [["wTo", c.name], ["wBank", [c.bank, c.swift].filter(Boolean).join(", ")], ["wIban", iban4(c.iban)], ["wRef", t("wInv") + " " + v.no]].forEach(function (x) { if (!x[1]) return; tx(t(x[0]), M, y, { s: 9, c: G }); tx(x[1], M + 40, y, { s: 9, b: x[0] === "wIban" }); y += 5; }); y += 3; }
    if (v.chk) { tx(t("wChk") + " " + v.chk, M, y, { s: 9, c: G }); y += 6; }
    if (v.note && !isCr(v)) { var nn = cut(v.note, R - M, { s: 9 }); need(nn.length * 4.6 + 8); nn.forEach(function (s) { tx(s, M, y, { s: 9 }); y += 4.6; }); }
    var P = d.getNumberOfPages();
    for (var p = 1; p <= P; p++) { d.setPage(p); line(281); tx(t("wFoot"), M, 286.5, { s: 8, c: G }); if (P > 1) tx(p + " / " + P, R, 286.5, { s: 8, c: G, a: "right" });
      if (v.demo) { d.saveGraphicsState(); d.setGState(new d.GState({ opacity: .13 })); d.setFont("M", "bold"); d.setFontSize(84); d.setTextColor("#FF6A2B"); d.text(t("wSample"), 105, 190, { align: "center", angle: 35 }); d.restoreGraphicsState(); } }
    return d.output("blob");
  });
}

/* ---------- действия ---------- */
var act = {
  "v-new": function (d) { oForm(d.id || ""); }, "v-open": function (d) { oInv(d.id); }, "v-co": saveCo, "v-save": saveInv, co: function () { if (A.boss()) oCo(); },
  "v-add": function () { sync(); A.F().lines.push({ k: "", t: "", q: 1, p: NaN }); lines(); var n = document.querySelectorAll("#v-lines .n"); n[n.length - 1].focus(); },
  "v-del": function (d) { sync(); A.F().lines.splice(+d.i, 1); lines(); },
  "v-cl": function (d) { var c = A.client(d.id); if (!c) return; var v = { cl: A.asBuyer(c) }, b = document.querySelector('#sheet [data-g="type"][data-v="' + v.cl.type + '"]'); if (b) b.click(); A.F().clId = c.id; [["name", v.cl.name], ["reg", v.cl.reg], ["vat", v.cl.vat], ["addr", v.cl.addr], ["mail", v.cl.mail]].forEach(function (x) { document.getElementById("v-" + x[0]).value = x[1] || ""; }); },
  "v-edit": function (d) { var v = get(d.id); if (v && !v.sent && v.st === "ok") oForm(v.job, v, true); },
  "v-copy": function (d) { var v = get(d.id); if (v) oForm("", v); },
  "v-cr": function (d) { var v = get(d.id); if (v && A.boss() && !isCr(v) && v.st === "ok") oCr(v); }, "v-cr2": saveCr, "v-chk": function (d) { var v = get(d.id); if (v && A.boss()) oChk(v); }, "v-chk2": function () { var v = get(A.F().chk), n = val("#v-chk"); if (!v) return; if (!n) return A.err(T("eChk")); v.chk = n; A.save(); A.render(); oInv(v.id); },
  "v-paid": function (d) { var v = get(d.id); if (!v || !A.boss()) return; v.paid = v.paid ? "" : iso(Date.now()); A.save(); A.render(); oInv(v.id); },
  "v-void": function (d) { var v = get(d.id); if (!v || !A.boss()) return; A.F(null); A.show(T("vCancel"), '<p style="margin-bottom:16px">' + T("vCancelB") + '</p><div class="row2"><button type="button" class="btn" data-act="v-open" data-id="' + v.id + '">' + T("keepIt") + '</button><button type="button" class="btn bad" data-act="v-void2" data-id="' + v.id + '">' + T("vCancel") + "</button></div>"); },
  "v-void2": function (d) { var v = get(d.id); if (!v || !A.boss()) return; v.st = "void"; A.save(); A.render(); oInv(v.id); },
  "v-print": function (d) { var v = get(d.id); if (v && A.boss() && v.st === "ok") print(v); }, "v-csv": function () { if (A.boss()) csv(); },
  "v-pdf": function (d) { var v = get(d.id); if (v && ready && ready.id === v.id) down(v); }, "v-send": function (d) { var v = get(d.id); if (v && ready && ready.id === v.id) send(v); }
};
document.addEventListener("input", function (e) { if (e.target.closest && (e.target.closest("#v-lines") || e.target.id === "v-disc")) total(); });
return { all: all, get: get, lname: lname, isCr: isCr, rem: rem, credits: credits, billed: billed, late1: late, co: co, load: load, save2: save2, fmt: fmt, cents: cents, num: num, iso: iso, dmy: dmy, inp: inp, row: row, desk: desk, sums: sums, eur: eur, samples: samples, late: function () { return all().filter(late); }, act: act, view: view, inJob: inJob, words: words, calc: calc, ibanOk: ibanOk };
};
