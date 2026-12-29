/* Вид для компьютера: только руководитель, экран от 1000 px. Действия и окна — те же, что в телефоне. */
window.EliteDesk = function (A) {
"use strict";
var S = A.S, T = A.T, esc = A.esc, I = A.I, MIN = 6e4, H = 36e5, DAY = 864e5, INV = A.INV;
var OF = A.OF, TABS = ["home", "jobs", "team", "hours", "inv", "clients", "prices", "rep", "stmt", "law", "me"], q = "", flt = "act";
function on() { return A.boss() && innerWidth >= 1000; }
function pad(n) { return (n < 10 ? "0" : "") + n; }
function hrs(ms) { var m = Math.round(ms / MIN); return Math.floor(m / 60) + ":" + pad(m % 60); }

function workedOn(w, a, b, now) {
  return S.D.jobs.reduce(function (t, j) { return j.st === "cancel" || j.who.indexOf(w) < 0 ? t : t + A.segs(j, now).reduce(function (x, s) { return x + Math.max(0, Math.min(s[1], b) - Math.max(s[0], a)); }, 0); }, 0);
}
function state(j, now) { return A.kind(j, now); }
var NM = { off: "offP", ok: "working", warn: "dkSoon", bad: "overdue1", pause: "paused" };
function stPill(j, now) { if (A.pend(j)) return '<span class="pill warn">' + T("asks", A.dur(A.pend(j).min * MIN)) + "</span>"; var k = state(j, now); return '<span class="pill ' + (k === "pause" || k === "off" ? "" : k) + '">' + (k === "pause" ? T("pauseP", T(A.openPause(j).why)) : T(NM[k])) + "</span>"; }

/* ---------- каркас ---------- */
function render() {
  var tab = TABS.indexOf(S.tab) >= 0 ? S.tab : "home", u = A.unread(), d = new Date(); S.tab = tab;
  var cnt = { jobs: A.active().length, inv: INV.late().length, law: OF.bad() };
  return '<div class="dk"><aside class="dk-side">' + I.logo + '<p class="dk-sub">' + T("dkName") + '</p><nav aria-label="' + T("dkName") + '">' + TABS.map(function (x) { return '<button type="button" data-act="tab" data-v="' + x + '"' + (x === tab ? ' aria-current="page"' : "") + ">" + I[x] + "<span>" + T(x) + "</span>" + (cnt[x] ? '<i class="' + (x === "inv" || x === "law" ? "bad" : "") + '">' + cnt[x] + "</i>" : "") + "</button>"; }).join("") +
    '</nav><div class="dk-me"><b>' + esc(A.un(S.me)) + "</b><small>" + T("boss") + '</small><button type="button" class="btn wide" data-act="logout">' + T("dkOut") + '</button></div></aside><main class="dk-main"><header class="dk-top"><div><h1>' + T(tab) + "</h1><p>" + T("ld", T("WD")[d.getDay()], d.getDate(), T("MO")[d.getMonth()]) + '</p></div><button type="button" class="icon-btn" data-act="notes" aria-label="' + T("notesNew", u) + '">' + I.bell + (u ? '<span class="badge">' + u + "</span>" : "") + '</button><button type="button" class="btn" data-act="v-new">' + I.inv + T("vNew") + '</button><button type="button" class="btn pri" data-act="new">' + I.plus + T("accept") + "</button></header>" +
    ({ home: over, jobs: jobs, team: team, inv: INV.desk, rep: rep, me: function () { return '<div class="dk-set">' + A.vMe() + "</div>"; } }[tab] || function () { return '<div class="dk-ofc o-' + tab + '">' + OF.views[tab]() + "</div>"; })() + '<p class="dk-foot">' + T("dkLocal") + "</p></main></div>";
}
function kpi(k, v, c, sub, tab) { return '<button type="button" class="kpi" data-act="tab" data-v="' + tab + '"><span>' + T(k) + '</span><b class="' + (c || "") + '">' + v + "</b><em>" + (sub || "&nbsp;") + "</em></button>"; }

/* ---------- обзор ---------- */
function over() {
  var now = Date.now(), a = A.active(), t0 = A.sod(now), late = a.filter(function (j) { return state(j, now) === "bad"; }), rq = a.filter(A.pend), pz = a.filter(A.openPause).length, dn = S.D.jobs.filter(function (j) { return j.st === "done" && j.endAt >= t0; }), m = INV.sums();
  var free = A.masters().filter(function (w) { return !a.some(function (j) { return j.who.indexOf(w) >= 0; }); });
  return '<div class="kpis">' + kpi("inWork", a.length, "", T("dkPaused", pz), "jobs") + kpi("askTime", rq.length, rq.length ? "c-warn" : "", rq.length ? T("dkWaitYou") : "", "home") + kpi("overdue", late.length, late.length ? "c-bad" : "", late.map(A.name).slice(0, 2).map(esc).join(", "), "jobs") + kpi("dkDone", dn.length, "", T("dkFree", free.length), "rep") + kpi("vMonth", INV.eur(m.month), "", "", "inv") + kpi("vOpenT", INV.eur(m.open), m.open ? "c-warn" : "", m.late ? T("dkLateSum", INV.eur(m.late)) : "", "inv") + "</div>" +
    '<div class="dk-grid"><div class="dk-col">' + timeline(now) + '<section class="dk-card"><h2>' + T("inWork") + "</h2>" + table(a, now, 1) + '</section></div><div class="dk-col">' +
    '<section class="dk-card"><h2>' + T("dkReq") + "</h2>" + (rq.length ? rq.map(function (j) { return '<div class="dk-rq"><button type="button" class="dk-link" data-act="open" data-id="' + j.id + '">' + esc(A.name(j)) + "</button>" + (j.plate ? A.plate(j.plate) : "") + A.reqBox(j) + "</div>"; }).join("") : '<p class="muted">' + T("dkNoReq") + "</p>") + "</section>" +
    '<section class="dk-card"><h2>' + T("dkFeed") + "</h2>" + feed() + "</section></div></div>";
}
function feed() {
  var l = A.mineNotes().slice(0, 8);
  return l.length ? '<div class="dk-feed">' + l.map(function (n) { var x = A.noteText(n); return '<button type="button" data-act="open" data-id="' + esc(n.job) + '"><b>' + esc(x.t) + "</b><span>" + esc(x.b) + "</span><small>" + A.when(n.at) + "</small></button>"; }).join("") + "</div>" : '<p class="muted">' + T("noNotes") + "</p>";
}

/* ---------- день команды: строка на мастера, полоса на машину ---------- */
function timeline(now) {
  var t0 = A.sod(now), t1 = t0 + DAY, rows = A.masters().map(function (w) {
    return { w: w, l: S.D.jobs.filter(function (j) { return j.who.indexOf(w) >= 0 && (j.st === "active" || (j.st === "done" && j.endAt >= t0)); }).sort(function (a, b) { return a.startAt - b.startAt; }) };
  });
  var W = A.today(now), dEnd = W.length ? W[W.length - 1][1] : 0;
  /* если срок не сегодня, полоса идёт до конца рабочего дня */
  var till = function (j) { var d = A.due(j, now); return d < t1 ? Math.max(d, now) : Math.max(now, dEnd); };
  /* машина с прошлого дня начинается с первого рабочего отрезка сегодня */
  var beg = function (j) { if (j.startAt >= t0) return j.startAt; var g = A.segs(j, now).filter(function (q) { return q[1] > t0; })[0]; return g ? Math.max(g[0], t0) : W.length ? Math.min(W[0][0], now) : now; };
  var lo = 8, hi = 19;
  rows.forEach(function (r) { r.l.forEach(function (j) { lo = Math.min(lo, Math.floor((beg(j) - t0) / H)); hi = Math.max(hi, Math.ceil((Math.min(j.endAt || till(j), t1) - t0) / H)); }); });
  lo = Math.min(lo, new Date(now).getHours()); hi = Math.min(24, Math.max(hi, new Date(now).getHours() + 1));
  var a = t0 + lo * H, z = t0 + hi * H, x = function (t) { return Math.max(0, Math.min(100, (t - a) / (z - a) * 100)); }, step = hi - lo > 13 ? 2 : 1, ticks = [];
  for (var h = step === 2 ? lo + lo % 2 : lo; h <= hi; h += step) if (Math.abs(x(t0 + h * H) - x(now)) > 4) ticks.push('<i style="left:' + x(t0 + h * H) + '%"><span>' + pad(h) + "</span></i>");
  var box = function (cls, f, t, b, e) { var L = Math.max(f, b), R = Math.min(t, e); return R <= L ? "" : '<u class="' + cls + '" style="left:' + (L - b) / (e - b) * 100 + "%;width:" + (R - L) / (e - b) * 100 + '%"></u>'; };
  return '<section class="dk-card"><div class="dk-h"><h2>' + T("dkDay") + '</h2><div class="dk-leg">' + [["ok", "working"], ["warn", "dkSoon"], ["bad", "overdue1"], ["pause", "pause"], ["done", "dkFin"]].map(function (k) { return '<span><i class="g-' + k[0] + '"></i>' + T(k[1]) + "</span>"; }).join("") + '</div></div><div class="tlx"><div class="tlx-ax"><div>' + ticks.join("") + '<b class="nowl" style="left:' + x(now) + '%">' + A.hm(now) + "</b></div></div>" + rows.map(function (r) {
    var today = workedOn(r.w, t0, t1, now);
    return '<div class="tlx-r"><div class="tlx-n"><b>' + esc(A.un(r.w)) + "</b><small>" + T("dkToday", hrs(today)) + "</small>" + (A.udep(r.w) === "sr" ? '<small class="sr-t">Smart Repair</small>' : "") + '</div><div class="tlx-l" style="--n:' + (hi - lo) + '">' + (W.length > 1 ? '<s class="lun" style="left:' + x(W[0][1]) + "%;width:" + (x(W[1][0]) - x(W[0][1])) + '%"></s>' : "") + (r.l.length ? r.l.map(function (j) {
      var done = j.st === "done", k = done ? "done" : state(j, now), due = done ? 0 : A.due(j, now), e = Math.min(done ? j.endAt : till(j), z), b = Math.max(beg(j), a), left = A.left(j, now);
      var tip = A.name(j) + (j.plate ? ", " + j.plate : "") + "\n" + A.sv(j.sv) + "\n" + (done ? A.hm(j.startAt) + "–" + A.hm(j.endAt) + ", " + A.resText(A.result(j)) : T("since", A.hm(j.startAt)) + ", " + T("dueBy").toLowerCase() + " " + A.when(due) + "\n" + (left < 0 ? T("over") : T("left")) + " " + A.dur(left));
      return '<div class="lane"><button type="button" class="gb g-' + k + '" data-act="open" data-id="' + j.id + '" data-tip="' + esc(tip) + '" style="left:' + x(b) + "%;width:" + Math.max(1.5, x(e) - x(b)) + '%">' + box("gw", b, done ? e : Math.min(now, e), b, e) + j.pauses.map(function (p) { return box("gp", p.from, p.to || now, b, e); }).join("") + (left < 0 && !done ? box("go", due, now, b, e) : "") + "<span>" + esc(A.name(j)) + "</span></button></div>";
    }).join("") : '<div class="lane"><em>' + T("free") + "</em></div>") + '<b class="nowl" style="left:' + x(now) + '%"></b></div></div>';
  }).join("") + "</div></section>";
}

/* ---------- таблица машин ---------- */
function works(j) { return esc(A.sv(j.sv.slice(0, 2))) + (j.sv.length > 2 ? ' <span class="muted">+' + (j.sv.length - 2) + "</span>" : ""); }
function table(l, now, lite) {
  if (!l.length) return '<p class="muted">' + T("dkEmpty") + "</p>";
  return '<div class="dk-tw"><table class="dkt"><thead><tr><th>' + (lite ? ["dkCar", "workers", "works", "left1", "vDueJ", "dkState"] : ["dkCar", "workers", "works", "steps", "left1", "vDueJ", "dkState"]).map(T).join("</th><th>") + (lite ? "" : '</th><th><span class="sr">' + T("dkActs") + "</span>") + "</th></tr></thead><tbody>" + l.map(function (j) {
    var n = j.steps.filter(function (s) { return s.at; }).length, p = A.openPause(j), b = function (a, i, t) { return '<button type="button" class="mini" data-act="' + a + '" data-id="' + j.id + '" aria-label="' + t + '" data-tip="' + t + '">' + i + "</button>"; };
    return '<tr data-act="open" data-id="' + j.id + '" data-tj="' + j.id + '"><td><div class="dk-car">' + A.dial(j) + '<div><button type="button" class="dk-link" data-act="open" data-id="' + j.id + '">' + esc(A.name(j)) + "</button>" + A.ident(j) + "</div></div></td><td>" + esc(A.names(j.who)) + (A.jdep(j) === "sr" ? '<small class="sr-t">Smart Repair</small>' : "") + "</td><td>" + works(j) + "</td>" + (lite ? "" : '<td class="nw">' + T("of", n, j.steps.length) + "</td>") + '<td class="nw"><span class="lbl"></span><b class="big">0:00:00</b></td><td class="nw"><span class="dl"></span><b class="dv"></b></td><td>' + stPill(j, now) + "</td>" + (lite ? "" : '<td class="nw">' + (p ? b("resume", I.play, T("resume")) : A.xtra(j) ? b("xt-off", I.pause, T("otEnd")) : A.idle(j, now) ? b("xt-on", I.play, T("otGo")) : b("pause", I.pause, T("pause"))) + b("extend", I.plus, T("extAdd")) + b("finish", I.done, T("finish")) + "</td>") + "</tr>";
  }).join("") + "</tbody></table></div>";
}
function hist(l) {
  if (!l.length) return '<p class="muted">' + T("dkEmpty") + "</p>";
  return '<div class="dk-tw"><table class="dkt"><thead><tr><th>' + ["dkCar", "workers", "works", "dkEnd", "dkWorked", "norm", "dkState"].map(T).join("</th><th>") + "</th></tr></thead><tbody>" + l.slice(0, 100).map(function (j) {
    return '<tr data-act="open" data-id="' + j.id + '"><td><div class="dk-car">' + A.dial(j) + '<div><button type="button" class="dk-link" data-act="open" data-id="' + j.id + '">' + esc(A.name(j)) + "</button>" + A.ident(j) + "</div></div></td><td>" + esc(A.names(j.who)) + (A.jdep(j) === "sr" ? '<small class="sr-t">Smart Repair</small>' : "") + "</td><td>" + esc(A.sv(j.sv)) + '</td><td class="nw">' + A.when(j.endAt) + '</td><td class="nw">' + A.dur(A.worked(j)) + '</td><td class="nw">' + A.dur(A.total(j)) + "</td><td>" + A.resPill(j) + "</td></tr>";
  }).join("") + "</tbody></table></div>";
}
function hit(j) { if (!q) return true; var s = [j.model, j.plate, j.vin, A.names(j.who), A.sv(j.sv)].join(" ").toLowerCase(); return q.toLowerCase().split(/\s+/).every(function (w) { return s.indexOf(w) >= 0; }); }
function list() {
  var now = Date.now(), dp = function (j) { return !S.dep || A.jdep(j) === S.dep; }, a = A.active().filter(hit).filter(dp), f = A.finished().filter(hit).filter(dp);
  if (flt === "pause") a = a.filter(A.openPause); if (flt === "bad") a = a.filter(function (j) { return state(j, now) === "bad"; });
  return (flt !== "done" ? '<section class="dk-card"><h2>' + T("inWork") + " <small>" + a.length + "</small></h2>" + table(a, now) + "</section>" : "") + (flt === "done" || flt === "act" ? '<section class="dk-card"><h2>' + T("dkHist") + " <small>" + f.length + "</small></h2>" + hist(f) + "</section>" : "");
}
function jobs() {
  return '<div class="dk-bar"><input class="inp" id="dk-q" type="search" placeholder="' + T("dkFind") + '" aria-label="' + T("dkFind") + '" value="' + esc(q) + '"><div class="seg">' + [["act", "all"], ["pause", "dkPz"], ["bad", "overdue"], ["done", "doneT"]].map(function (x) { return '<button type="button" data-act="dk-flt" data-v="' + x[0] + '" aria-pressed="' + (flt === x[0]) + '">' + T(x[1]) + "</button>"; }).join("") + '</div><div class="seg">' + [{ v: "", t: T("allDep") }].concat(A.deps()).map(function (x) { return '<button type="button" data-act="j-dep" data-v="' + x.v + '" aria-pressed="' + ((S.dep || "") === x.v) + '">' + x.t + "</button>"; }).join("") + '</div></div><div id="dk-list" class="dk-col">' + list() + "</div>";
}

/* ---------- команда ---------- */
function team() {
  var now = Date.now(), t0 = A.sod(now), wk = t0 - 6 * DAY, a = A.active(), days = [], ws = A.masters();
  for (var i = 6; i >= 0; i--) { var d = new Date(t0); d.setDate(d.getDate() - i); days.push(d.getTime()); }
  var grid = ws.map(function (w) { return days.map(function (d) { var e = new Date(d); e.setDate(e.getDate() + 1); return workedOn(w, d, e.getTime(), now); }); }), mx = Math.max.apply(null, [1].concat([].concat.apply([], grid)));
  return '<div class="dk-team">' + ws.map(function (w, i) {
    var m = a.filter(function (j) { return j.who.indexOf(w) >= 0; }), dn = S.D.jobs.filter(function (j) { return j.st === "done" && j.who.indexOf(w) >= 0 && j.endAt >= wk; }), ok = dn.filter(function (j) { return A.result(j).k !== "late"; }).length;
    var bad = m.some(function (j) { return state(j, now) === "bad"; }), run = m.some(function (j) { return !A.openPause(j) && !A.idle(j, now); }), st = function (k, v, c) { return "<div><b class=\"" + (c || "") + '">' + v + "</b><span>" + T(k) + "</span></div>"; };
    return '<section class="dk-card person"><header><b>' + esc(A.un(w)) + (A.udep(w) === "sr" ? '<small class="sr-t">Smart Repair</small>' : "") + '</b><span class="pill ' + (bad ? "bad" : run ? "ok" : "") + '">' + (bad ? T("hasOver") : run ? T("working") : m.length ? T(m.some(A.openPause) ? "paused" : "offP") : T("free")) + "</span></header>" + (m.length ? m.map(function (j) { return '<button type="button" class="pj" data-act="open" data-id="' + j.id + '" data-tj="' + j.id + '"><span class="c-main"><b>' + esc(A.name(j)) + '</b><span class="c-sub">' + esc(A.sv(j.sv)) + '</span></span><span><span class="lbl"></span><span class="big">0:00:00</span></span></button>'; }).join("") : '<p class="muted dk-none">' + T("dkNoCar") + "</p>") +
      '<div class="dk-st">' + st("d1", hrs(grid[i][6])) + st("d7", hrs(grid[i].reduce(function (x, y) { return x + y; }, 0))) + st("dkFin7", dn.length) + st("ontime", dn.length ? Math.round(ok / dn.length * 100) + "%" : "–", dn.length && ok < dn.length ? "c-bad" : "") + "</div></section>";
  }).join("") + '</div><section class="dk-card" style="margin-top:16px"><h2>' + T("dkHours") + '</h2><div class="dk-tw"><table class="dkt hours"><thead><tr><th>' + T("thW") + "</th>" + days.map(function (d) { var x = new Date(d); return "<th>" + T("wd")[x.getDay()] + " " + x.getDate() + "</th>"; }).join("") + "<th>" + T("toPay") + "</th></tr></thead><tbody>" + ws.map(function (w, i) { return "<tr><td><b>" + esc(A.un(w)) + "</b></td>" + grid[i].map(function (v) { return '<td><span class="hc" style="--v:' + (v / mx * .5).toFixed(2) + '">' + (v >= MIN ? hrs(v) : "–") + "</span></td>"; }).join("") + "<td><b>" + hrs(grid[i].reduce(function (x, y) { return x + y; }, 0)) + "</b></td></tr>"; }).join("") + '</tbody></table></div><p class="muted" style="font-size:13px;margin-top:10px">' + T("dkHoursB") + "</p></section>";
}

/* ---------- отчёт: столбики по дням и готовые разделы ---------- */
function rep() {
  var now = Date.now(), n = S.period === "30" || S.period === "0" ? 30 : 7, l = [], mx = 1;
  for (var i = n - 1; i >= 0; i--) { var d = new Date(A.sod(now)); d.setDate(d.getDate() - i); var e = new Date(d); e.setDate(e.getDate() + 1); var c = S.D.jobs.filter(function (j) { return j.st === "done" && j.endAt >= d.getTime() && j.endAt < e.getTime(); }); l.push({ d: d, n: c.length, late: c.filter(function (j) { return A.result(j).k === "late"; }).length }); mx = Math.max(mx, c.length); }
  return '<div class="dk-rep"><section class="rs wide"><h2 class="h2">' + T("dkPerDay") + '</h2><div class="panel"><div class="bars">' + l.map(function (x, i) { var lb = T("wd")[x.d.getDay()] + " " + x.d.getDate() + ". " + T("mo")[x.d.getMonth()]; return '<div class="bc" data-tip="' + esc(lb + "\n" + T("tDone") + ": " + x.n + (x.late ? "\n" + T("tLate") + ": " + x.late : "")) + '"><b>' + (x.n && (n === 7 || x.n === mx) ? x.n : "") + '</b><i style="height:calc((100% - 44px) * ' + (x.n / mx).toFixed(3) + ')"></i><small>' + (n === 7 || i % 3 === 2 ? (n === 7 ? T("wd")[x.d.getDay()] + " " : "") + x.d.getDate() : "") + "</small></div>"; }).join("") + "</div></div></section>" + A.vRep() + "</div>";
}

/* ---------- подсказка под курсором ---------- */
var tip = document.createElement("div"); tip.className = "tipx"; document.body.appendChild(tip);
function show(e) { var t = e.target.closest && e.target.closest("[data-tip]"); if (!t || !on()) { tip.classList.remove("on"); return; } tip.textContent = t.dataset.tip; tip.classList.add("on"); var r = t.getBoundingClientRect(), x = e.type === "focusin" ? r.left : e.clientX, y = e.type === "focusin" ? r.bottom : e.clientY; tip.style.left = Math.max(8, Math.min(x + 14, innerWidth - tip.offsetWidth - 8)) + "px"; tip.style.top = (y + 18 + tip.offsetHeight > innerHeight ? y - tip.offsetHeight - 12 : y + 18) + "px"; }
document.addEventListener("mousemove", show); document.addEventListener("focusin", show); document.addEventListener("click", function () { tip.classList.remove("on"); });
document.addEventListener("input", function (e) { if (e.target.id === "dk-q") { q = e.target.value.trim(); document.getElementById("dk-list").innerHTML = list(); A.tick(); } });
var was = null; addEventListener("resize", function () { var o = on(); if (was !== null && o !== was) A.render(); was = o; });
return { on: function () { was = on(); return was; }, render: render, act: { "dk-flt": function (d) { flt = d.v; A.render(); } } };
};
