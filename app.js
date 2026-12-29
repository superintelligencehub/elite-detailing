(function () {
"use strict";
/* Тестовая версия: все данные лежат только на этом телефоне (localStorage + IndexedDB). */
var MIN = 6e4, H = 36e5, DAY = 864e5, TOL = 10, KEY = "elite.v1";
/* Люди: руководитель меняет имена и PIN в настройках; в работах хранится id, поэтому новое имя видно везде */
var USERS0 = [{ id: "u3", n: "Linards", p: "3333" }, { id: "u4", n: "Vlads", p: "4444" }, { id: "u1", n: "Ritvars", p: "1111" }, { id: "u7", n: "Marks", p: "7777" }, { id: "u6", n: "Dāvis", p: "6666" }, { id: "u5", n: "Karīna", p: "5555" }, { id: "u2", n: "Maksims", p: "2222", dep: "sr" }, { id: "u8", n: "Dent meistars", p: "8888", dep: "dr" }, { id: "u9", n: "PPF meistars", p: "9999", dep: "ppf" }, { id: "u10", n: "Tonēšanas meistars", p: "1010", dep: "tint" }, { id: "u0", n: "Jānis", p: "0000", boss: 1 }];
/* два отдела: у каждого свои работы, мастера и услуги в прайсе */
var WORKS = { det: ["wash", "polish", "interior", "ceramic", "care", "engine"], sr: ["paint", "wheel", "plast", "leath", "light", "glass", "repair"], dr: ["dent", "hail"], ppf: ["pzone", "pfull", "film"], tint: ["tint", "tdel"] }, DEPS = Object.keys(WORKS), SERVICES = DEPS.reduce(function (a, d) { return a.concat(WORKS[d]); }, []);
var PRESETS = [{ id: "pre", h: 12, s: ["wash", "polish", "interior", "engine"] }, { id: "pol", h: 8, s: ["wash", "polish"] }, { id: "int", h: 6, s: ["interior"] }, { id: "cer", h: 10, s: ["wash", "ceramic"] }];
var R_EXT = ["dirt", "scratch", "client", "hidden", "mats", "other"];
var R_PAUSE = ["lunch", "shift", "part", "urgent", "other"];
var R_CANCEL = ["mistake", "refused", "dup", "other"];
var DESK = !!window.DESK, ROOT = DESK ? "../" : "";
var LANGS = [["lv", "Latviešu"], ["ru", "Русский"], ["en", "English"]], lang = "lv";
function T(k) { var v = LANG[lang][k]; if (v === undefined) return k; for (var i = 1; i < arguments.length; i++) v = v.split("{" + (i - 1) + "}").join(arguments[i]); return v; }
function tx(v) { return v && v.charAt(0) === "#" && LANG[lang][v.slice(1)] ? T(v.slice(1)) : v; }

var $ = function (s) { return document.querySelector(s); };
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch (e) { return null; } }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

/* ---------- фото: IndexedDB, запасной вариант — память ---------- */
var PH = {}, db = null;
function openDb() {
  return new Promise(function (res) {
    try {
      var r = indexedDB.open("elite-photos", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("p"); };
      r.onerror = function () { res(); };
      r.onsuccess = function () {
        db = r.result;
        var c = db.transaction("p").objectStore("p").openCursor();
        c.onsuccess = function () { var k = c.result; if (k) { PH[k.key] = k.value; k.continue(); } else res(); };
        c.onerror = function () { res(); };
      };
    } catch (e) { res(); }
  });
}
function savePhoto(data) { /* сжатая картинка или подпись */
  var id = "ph" + uid(); PH[id] = data;
  try { if (db) db.transaction("p", "readwrite").objectStore("p").put(data, id); } catch (e) {}
  return id;
}
function putPhoto(data, id) { if (!id) return savePhoto(data); PH[id] = data; try { if (db) db.transaction("p", "readwrite").objectStore("p").put(data, id); } catch (e) {} return id; }
function dropPhoto(id) { delete PH[id]; try { if (db) db.transaction("p", "readwrite").objectStore("p").delete(id); } catch (e) {} }
function shrink(file) {
  return new Promise(function (res, rej) {
    var u = URL.createObjectURL(file), i = new Image();
    i.onload = function () {
      var s = Math.min(1, 1200 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(i.naturalWidth * s)); c.height = Math.max(1, Math.round(i.naturalHeight * s));
      c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL("image/jpeg", .72));
    };
    i.onerror = function () { URL.revokeObjectURL(u); rej(new Error("photo")); };
    i.src = u;
  });
}
/* нет своего фото — спокойная плитка с камерой (в примерах) или значок вида работы (в списках) */
function pic(ref) { return PH[ref] ? '<img src="' + esc(PH[ref]) + '" alt="' + T("photo") + '">' : '<span class="noimg">' + I.cam + "</span>"; }
/* хронограф: риски — потраченное время, красная зона — последние 30 минут срока, в центре процент */
var DN = 45;
function ticks(a, b) {
  for (var i = a, d = ""; i < b; i++) { var g = (135 + 270 * i / (DN - 1)) * Math.PI / 180, c = Math.cos(g), n = Math.sin(g), m = i % 11 ? 40 : 37; d += "M" + (50 + m * c).toFixed(1) + " " + (50 + m * n).toFixed(1) + "L" + (50 + 48 * c).toFixed(1) + " " + (50 + 48 * n).toFixed(1); }
  return d;
}
function dial(j, big) {
  var t = Date.now(), done = j.st !== "active", p = worked(j, t) / total(j), n = Math.max(1, Math.min(DN, Math.round(p * DN))), z = done ? DN : Math.max(0, Math.floor(DN * (1 - 30 * MIN / total(j)))), off = j.st === "cancel", pc = off ? "–" : Math.min(999, Math.round(p * 100)) + "%";
  var k = off ? "none" : done ? ({ early: "ok", late: "bad", ok: "none" })[result(j).k] : kind(j, t);
  return '<span class="dial d-' + k + (big ? " xl" : "") + (done ? "" : " live") + '" data-n="' + n + '" data-p="' + (off ? "" : Math.round(p * 100)) + '"><svg viewBox="0 0 100 100" role="img" aria-label="' + (off ? T("cancelled") : T("dialL", pc)) + '"><path d="' + ticks(0, z) + '"/><path class="rz" d="' + ticks(z, DN) + '"/><path class="lit" d="' + (off ? "" : ticks(0, n)) + '"/>' + (done ? "" : '<path class="now" d="' + ticks(n - 1, n) + '"/>') + '<text class="pc' + (p >= .995 && !off ? " w" : "") + '" x="50" y="' + (big ? 58 : 60) + '">' + pc + "</text>" + (big ? '<text class="pl" x="50" y="89">' + T("dialT") + "</text>" : "") + "</svg></span>";
}
function setDial(d, n, p) {
  if (+d.dataset.n !== n) { d.dataset.n = n; d.querySelector(".lit").setAttribute("d", ticks(0, n)); var w = d.querySelector(".now"); if (w) w.setAttribute("d", ticks(Math.max(0, n - 1), n)); }
  d.querySelector(".pc").textContent = Math.min(999, p) + "%";
}
/* запуск приборки: шкала пробегает до конца и встаёт на своё значение */
var calm = window.matchMedia ? matchMedia("(prefers-reduced-motion:reduce)") : { matches: false };
function sweep(box) {
  if (calm.matches || !window.requestAnimationFrame) return;
  var l = [].slice.call(box.querySelectorAll(".dial[data-p]:not([data-p=''])"), 0, 14).map(function (d) { return { d: d, n: +d.dataset.n, p: +d.dataset.p, live: d.classList.contains("live") }; }), t0 = 0;
  if (!l.length) return; l.forEach(function (x) { x.d._sw = 1; });
  requestAnimationFrame(function step(t) {
    t0 = t0 || t; var q = Math.min(1, (t - t0) / 1150), e = function (x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
    l.forEach(function (x) { var v = x.live ? (q < .5 ? e(q * 2) * DN : DN + (x.n - DN) * e(q * 2 - 1)) : x.n * e(q); if (q === 1) { x.d._sw = 0; setDial(x.d, x.n, x.p); } else setDial(x.d, Math.max(1, Math.round(v)), Math.round(x.live && q < .5 ? v / DN * 100 : x.live ? 100 + (x.p - 100) * e(q * 2 - 1) : x.p * e(q))); });
    if (q < 1) requestAnimationFrame(step); else tick();
  });
}

/* ---------- звук, вибрация, сигнал на весь экран ---------- */
var AC = null, ring = 0, fxQ = [], fxT = 0;
function sndOn() { return ls("elite.snd") !== "0"; }
function audio() { if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { AC = new C(); } catch (e) { return null; } } if (AC.state === "suspended") AC.resume().catch(function () {}); return AC; }
function bells(a, vol) {
  if (!sndOn()) return; var c = audio(); if (!c) return; var out = c.createGain(); out.gain.value = vol || .5; out.connect(c.destination);
  a.forEach(function (x) { [[1, 1], [2.01, .28], [3.02, .1]].forEach(function (h) { var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + .03 + x[1]; o.frequency.value = x[0] * h[0]; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.42 * h[1], t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + (x[2] || .9)); o.connect(g); g.connect(out); o.start(t); o.stop(t + (x[2] || .9) + .05); }); });
}
function buzz(p) { if (sndOn() && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} }
function ringOnce() { bells([[659, 0, .5], [880, .13, .5], [1109, .26, .5], [1319, .39, 1.1]], .6); buzz([220, 90, 220, 90, 420]); }
function chime() { bells([[880, 0], [1319, .16, 1.2]], .4); buzz([90, 60, 90]); }
function stopRing() { clearInterval(ring); ring = 0; if (navigator.vibrate) try { navigator.vibrate(0); } catch (e) {} }
/* время вышло: звонит до 30 секунд или пока не нажмут «Понятно» */
function alarm(j, test) {
  if (fxQ.some(function (x) { return x.j.id === j.id; })) return; fxQ.push({ j: j, test: test }); if (fxQ.length === 1) showAlarm();
}
function showAlarm() {
  var x = fxQ[0], e = $("#fx"), n = 0; stopRing(); clearTimeout(fxT); if (!x) { e.className = "fx"; e.innerHTML = ""; return; }
  var j = x.j, go = !x.test && !sheet && can(j), b = function (a, c, t) { return '<button type="button" class="btn ' + c + '" data-act="' + a + '" data-id="' + j.id + '">' + t + "</button>"; };
  e.className = "fx on al"; e.innerHTML = '<div class="fx-in" role="alertdialog" aria-labelledby="fx-t"><div class="fx-d"><i></i><i></i><i></i>' + dial(j, 1).replace(/d-(ok|warn|bad|pause|none)/, "d-bad") + '</div><h2 id="fx-t">' + T("fxOver") + "</h2><p><b>" + esc(name(j)) + "</b> " + (j.plate ? plate(j.plate) : "") + '</p><p class="muted">' + (x.test ? T("fxTest") : esc(names(j.who)) + ". " + T("dueWas") + " " + when(due(j, Date.now()))) + '</p><div class="stack">' + (go ? b("fx-ext", "pri", I.plus + T(boss() ? "extAdd" : "extAsk")) + b("fx-fin", "wht", I.done + T("finT")) : "") + b("fx-ok", go ? "" : "pri", T("fxOk")) + "</div></div>";
  if (x.test) { var d = e.querySelector(".dial"); setDial(d, DN, 100); }
  sweep(e); ringOnce(); ring = setInterval(function () { if (++n > 10) return stopRing(); ringOnce(); }, 2600);
}
function endAlarm() { fxQ.shift(); showAlarm(); }
/* машина сдана: короткий итог */
function party(j, r) {
  if (fxQ.length) return; var e = $("#fx"), k = { early: "ok", late: "bad", ok: "none" }[r.k];
  e.className = "fx on pt d-" + k; e.innerHTML = '<div class="fx-in" role="status"><div class="fx-d"><i></i><i></i>' + dial(j, 1) + "</div><h2>" + T("fxDone") + "</h2><p><b>" + esc(name(j)) + "</b></p>" + resPill(j) + "</div>"; sweep(e);
  if (r.k === "late") { bells([[659, 0], [587, .18, 1]], .35); buzz(80); } else { bells([[784, 0, .5], [988, .12, .5], [1175, .24, .5], [1568, .36, 1.4]], .4); buzz([50, 50, 50, 50, 140]); }
  clearTimeout(fxT); fxT = setTimeout(function () { if (!fxQ.length) { e.className = "fx"; e.innerHTML = ""; } }, 2600);
}

/* этапы: сколько готово и какой идёт сейчас */
function stages(j) {
  var n = j.steps.filter(function (s) { return s.at; }).length, c = j.steps.filter(function (s) { return !s.at; })[0];
  return '<div class="stg"><div>' + j.steps.map(function (s) { return "<i" + (s.at ? ' class="on"' : s === c ? ' class="cur"' : "") + "></i>"; }).join("") + "</div><p><b>" + (c ? T(c.t) : T("stgAll")) + "</b><span>" + T("stepsP", n, j.steps.length) + "</span></p></div>";
}
function phBtn(r) { return PH[r] ? '<button type="button" class="th" data-act="zoom" data-ref="' + esc(r) + '" aria-label="' + T("openPhoto") + '">' + pic(r) + "</button>" : '<span class="th">' + pic(r) + "</span>"; }

/* ---------- время ---------- */
function pad(n) { return (n < 10 ? "0" : "") + n; }
function hm(t) { var d = new Date(t); return pad(d.getHours()) + ":" + pad(d.getMinutes()); }
function sod(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
function when(t) {
  var k = Math.round((sod(t) - sod(Date.now())) / DAY), d = new Date(t);
  return (k === 0 ? T("today") : k === 1 ? T("tomorrow") : k === -1 ? T("yesterday") : T("sd", T("wd")[d.getDay()], d.getDate(), T("mo")[d.getMonth()])) + ", " + hm(t);
}
function dur(ms) { var m = Math.round(Math.abs(ms) / MIN), h = Math.floor(m / 60); m %= 60; return h ? h + " " + T("h") + (m ? " " + m + " " + T("min") : "") : m + " " + T("min"); }
function clock(ms) { var s = Math.floor(Math.abs(ms) / 1000); return Math.floor(s / 3600) + ":" + pad(Math.floor(s / 60) % 60) + ":" + pad(s % 60); }

/* ---------- расчёт по машине ---------- */
function pausedMs(j, t) { return j.pauses.reduce(function (a, p) { return a + Math.max(0, (p.to || t) - p.from); }, 0); }
function openPause(j) { var p = j.pauses[j.pauses.length - 1]; return p && !p.to ? p : null; }
function extMin(j) { return j.ext.reduce(function (a, e) { return a + (e.st === "ok" ? e.min : 0); }, 0); }
function pend(j) { return j.ext.filter(function (e) { return e.st === "wait"; })[0] || null; }
function total(j) { return (j.plan + extMin(j)) * MIN; }
/* рабочий график фирмы: минуты от полуночи, дни недели 0–6. У сданных машин хранится свой снимок графика (j.wh) */
var WH0 = { on: 1, a: 540, b: 1080, l: 780, m: 840, days: [1, 2, 3, 4, 5] };
function whNow() { var w = S.D && S.D.set && S.D.set.wh || WH0; return w.on ? w : null; }
function wh(j) { return j.st === "active" ? whNow() : j.wh || null; }
function wins(w, t) {
  var d = new Date(t), at = function (m) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, m).getTime(); };
  if (w.days.indexOf(d.getDay()) < 0 || OF.holiday(sod(t))) return [];
  return w.m > w.l && w.l > w.a && w.m < w.b ? [[at(w.a), at(w.l)], [at(w.m), at(w.b)]] : [[at(w.a), at(w.b)]];
}
function dayAfter(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 1); return d.getTime(); }
/* t, если сейчас рабочее время, иначе начало следующего рабочего отрезка */
function nextWork(w, t) { for (var d = sod(t), i = 0; i < 60; i++, d = dayAfter(d)) { var l = wins(w, d); for (var k = 0; k < l.length; k++) if (l[k][1] > t) return Math.max(t, l[k][0]); } return t; }
/* отрезки, когда над машиной работали: график + работа вне графика (j.xt) − паузы */
function segs(j, t) {
  t = j.endAt || t; var w = wh(j), a = [], o = [];
  if (!w) a.push([j.startAt, t]); else {
    for (var d = sod(j.startAt), i = 0; d < t && i < 500; i++, d = dayAfter(d)) wins(w, d).forEach(function (x) { a.push(x); });
    (j.xt || []).forEach(function (x) { a.push([x.from, x.to || nextWork(w, x.from)]); });
  }
  a.map(function (x) { return [Math.max(x[0], j.startAt), Math.min(x[1], t)]; }).filter(function (x) { return x[1] > x[0]; }).sort(function (x, y) { return x[0] - y[0]; }).forEach(function (x) { var p = o[o.length - 1]; if (p && x[0] <= p[1]) p[1] = Math.max(p[1], x[1]); else o.push(x); });
  j.pauses.forEach(function (p) { var f = p.from, e = p.to || t, n = []; o.forEach(function (x) { if (e <= x[0] || f >= x[1]) return n.push(x); if (f > x[0]) n.push([x[0], f]); if (e < x[1]) n.push([e, x[1]]); }); o = n; });
  return o;
}
function worked(j, t) { return segs(j, t).reduce(function (a, x) { return a + x[1] - x[0]; }, 0); }
function offNow(t) { var w = whNow(); return !!w && nextWork(w, t) > t; }
function xtra(j) { var x = j.xt && j.xt[j.xt.length - 1]; return x && !x.to ? x : null; }
function idle(j, t) { return j.st === "active" && !openPause(j) && !xtra(j) && offNow(t); }
/* начало работы, чтобы к моменту t набралось min рабочих минут (для примеров) */
function backWork(t, min) { var w = whNow(), L = min * MIN; if (!w) return t - L; for (var d = sod(t), i = 0; i < 60; i++) { var l = wins(w, d); for (var k = l.length - 1; k >= 0; k--) { var e = Math.min(t, l[k][1]), n = e - l[k][0]; if (n <= 0) continue; if (n >= L) return e - L; L -= n; } var y = new Date(d); y.setDate(y.getDate() - 1); d = y.getTime(); } return t - L; }
function left(j, t) { return total(j) - worked(j, t); }
/* срок по графику. Если машину делают вне графика, считаем, что сегодня закончат не позже 22:00 */
function due(j, t) {
  var L = left(j, t), w = wh(j), lo, hi, c = t; 
  if (L < 0) { for (lo = j.startAt, hi = t; hi - lo > 500;) { var q = (lo + hi) / 2; if (worked(j, q) >= total(j)) hi = q; else lo = q; } return hi; }
  if (!w) return t + L;
  if (xtra(j) && nextWork(w, t) > t) { var e = Math.min(nextWork(w, t), Math.max(sod(t) + 22 * H, t + 2 * H)); if (L <= e - t) return t + L; L -= e - t; c = e; }
  for (var d = sod(c), i = 0; i < 500; i++, d = dayAfter(d)) for (var k = 0, l = wins(w, d); k < l.length; k++) { var f = Math.max(c, l[k][0]), n = l[k][1] - f; if (n <= 0) continue; if (L <= n) return f + L; L -= n; }
  return t + L;
}
function seal(j) { var w = whNow(), x = xtra(j); if (x) x.to = j.endAt; j.wh = w ? JSON.parse(JSON.stringify(w)) : null; }
function kind(j, t) { if (openPause(j)) return "pause"; var l = left(j, t); return l < 0 ? "bad" : idle(j, t) ? "off" : l <= 30 * MIN ? "warn" : "ok"; }
function result(j) { var d = worked(j) - total(j); return { d: d, k: d < -TOL * MIN ? "early" : d > TOL * MIN ? "late" : "ok" }; }
function resText(r) { return r.k === "early" ? T("early", dur(r.d)) : r.k === "late" ? T("late", dur(r.d)) : T("ontime"); }
function resPill(j) { if (j.st === "cancel") return '<span class="pill">' + T("cancelled") + "</span>"; var r = result(j); return '<span class="pill ' + ({ early: "ok", late: "bad", ok: "" })[r.k] + '">' + resText(r) + "</span>"; }
function name(j) { return j.model || j.plate || j.vin || T("auto"); }
function user(id) { return S.D.users.filter(function (u) { return u.id === id; })[0]; }
function un(id) { var u = user(id); return u ? u.n : "–"; }
function names(a) { return a.map(un).join(", "); }
function sv(a) { return a.map(function (k) { return T(k); }).join(", "); }
function staff() { return S.D.users.filter(function (u) { return !u.off; }); }
function udep(id) { var u = user(id); return u && WORKS[u.dep] ? u.dep : "det"; }
function jdep(j) { return WORKS[j.dep] ? j.dep : DEPS.filter(function (d) { return WORKS[d].indexOf(j.sv[0]) >= 0; })[0] || "det"; }
function depTag(d, el) { return d === "det" ? "" : "<" + el + ' class="sr-t">' + T("dep_" + d) + "</" + el + ">"; }
/* мастера по порядку отделов */
function masters(d) { var l = staff().filter(function (u) { return !u.boss; }).map(function (u) { return u.id; }), f = function (x) { return l.filter(function (id) { return udep(id) === x; }); }; return d ? f(d) : DEPS.reduce(function (a, x) { return a.concat(f(x)); }, []); }
function deps(k) { return DEPS.map(function (d) { return { v: d, t: T("dep_" + d) }; }).concat(k || []); }
function depSeg() { return seg("j-dep", [["", T("allDep")]].concat(deps().map(function (x) { return [x.v, x.t]; })), S.dep || "").replace('class="seg"', 'class="seg g3"'); }
function bossId() { return S.D.users.filter(function (u) { return u.boss; })[0].id; }
function people(a) { return a.map(function (id) { return { v: id, t: un(id) }; }); }

/* ---------- данные ---------- */
var S = { me: null, tab: "jobs", mine: true, period: "7", D: null }, sheet = null, F = null, pick = null, installEvt = null;
function steps(sv) { return sv.concat(["final"]).map(function (t) { return { t: t, by: "", at: 0 }; }); }
function mk(o) {
  var j = { id: uid(), plate: "", vin: "", model: "", sv: [], who: [], plan: 480, startAt: Date.now(), pauses: [], ext: [], in: [], out: [], note: "", endNote: "", st: "active", by: "", log: [], steps: [] };
  Object.keys(o).forEach(function (k) { j[k] = o[k]; });
  if (!j.steps.length) j.steps = steps(j.sv);
  if (!j.by) j.by = j.who[0];
  return j;
}
function workday(t, k) { var d = new Date(sod(t)); while (k > 0) { d.setDate(d.getDate() - 1); if (d.getDay() % 6) k--; } return d.getTime(); }
/* раньше приложение не знало отделов: Максим — Smart Repair, его пример меняем на ремонтный */
function depInit(d) { dep2(d); dep3(d); }
/* Dent Repair, PPF и тонировка: по одному мастеру, имена впишет Янис */
function dep3(d) {
  if (d.dep3) return; d.dep3 = 1; var n = Date.now(), bi = d.users.map(function (u) { return !!u.boss; }).indexOf(true);
  USERS0.filter(function (u) { return ["dr", "ppf", "tint"].indexOf(u.dep) >= 0; }).forEach(function (u) { if (!d.users.some(function (x) { return x.id === u.id; })) d.users.splice(bi++, 0, { id: u.id, n: u.n, p: u.p, dep: u.dep }); });
  d.jobs.forEach(function (j) { if (j.demo && j.plate === "JS-7710" && j.st === "active") { j.who = ["u9"]; j.by = "u9"; j.steps.forEach(function (s) { if (s.by) s.by = "u9"; }); } });
  if (d.jobs.some(function (j) { return j.demo && j.st === "active"; }) && !d.jobs.some(function (j) { return j.plate === "DR-150"; })) { var l = newDemo(n); liveDemo(l, n); d.jobs = d.jobs.concat(l); }
}
function newDemo(n) {
  return [mk({ plate: "DR-150", model: "Toyota Yaris", sv: ["dent"], who: ["u8"], plan: 180, startAt: backWork(n, 70), in: ["art:#3F5F9E"], demo: 1 }), mk({ plate: "TN-530", model: "BMW 530", sv: ["tdel", "tint"], who: ["u10"], plan: 240, startAt: backWork(n, 150), in: ["art:#39424B"], demo: 1 })];
}
function dep2(d) {
  if (d.dep2) return; d.dep2 = 1; d.users.forEach(function (u) { if (!u.boss && !u.dep) u.dep = u.id === "u2" && u.n === "Maksims" ? "sr" : "det"; });
  d.jobs.forEach(function (j) { if (j.demo && j.plate === "HT-208" && j.st === "active" && j.sv.indexOf("engine") >= 0) { j.sv = ["paint", "wheel"]; j.steps = steps(j.sv); } if (j.demo && j.plate === "JS-7710" && j.st === "active" && j.sv[0] === "repair") { j.sv = ["film"]; j.steps = steps(j.sv); } if (j.show) { j.show = 0; d.jobs = d.jobs.filter(function (x) { return x !== j; }); d.ex2 = 0; } });
}
/* вечером и в выходные примеры «работают вне графика», чтобы было что смотреть */
function liveDemo(l, n) { if (offNow(n)) l.forEach(function (j) { if (j.demo && j.st === "active" && !openPause(j) && !xtra(j) && j.plate !== "JS-7710") j.xt = [{ from: n, to: 0, by: j.who[0] }]; }); }
function seed() {
  var n = Date.now(), m = function (x) { return n - x * MIN; }, jobs = [];
  var B0 = "u0", bw = function (x) { return backWork(n, x); }, mid = function (j, x) { return j.startAt + (n - j.startAt) * x; };
  var A = mk({ plate: "LR-4417", vin: "YV1TEST0000004417", model: "Volvo XC60", sv: ["wash", "polish"], who: ["u1"], plan: 480, startAt: bw(342), in: ["art:#8FA3B5"], demo: 1 });
  A.steps[0].by = "u1"; A.steps[0].at = mid(A, .15);
  var B = mk({ plate: "KN-902", model: "BMW X5", sv: ["interior"], who: ["u5"], plan: 360, startAt: bw(341), in: ["art:#3F5F9E"], demo: 1,
    ext: [{ id: uid(), min: 60, why: "dirt", note: "#seedNote", by: "u5", at: m(12), ph: ["art:#3F5F9E"], st: "wait" }] });
  var C = mk({ plate: "", vin: "JTMTEST0000001120", model: "Toyota RAV4", sv: PRESETS[0].s.slice(), who: ["u6"], plan: 720, startAt: backWork(m(25), 130), pauses: [{ from: m(25), to: 0, why: "part", by: "u6" }], in: ["art:#A8453F"], demo: 1 });
  C.steps[0].by = "u6"; C.steps[0].at = mid(C, .4);
  var E = mk({ plate: "HT-208", model: "Škoda Octavia", sv: ["paint", "wheel"], who: ["u2"], plan: 120, startAt: bw(134), in: ["art:#C9CED3"], demo: 1 });
  var F1 = mk({ plate: "JS-7710", model: "VW Golf", sv: ["film"], who: ["u9"], plan: 300, startAt: bw(95), in: ["art:1"], demo: 1 });
  var G = mk({ plate: "MU-36", model: "Audi A4", sv: ["polish", "ceramic"], who: ["u7", "u4"], plan: 600, startAt: bw(175), in: ["art:1"], demo: 1 });
  var K = mk({ plate: "EV-2310", model: "Peugeot 308", sv: ["wash"], who: ["u4"], plan: 120, startAt: m(330), endAt: m(225), endBy: "u4", st: "done", in: ["art:1"], out: ["art:1"], demo: 1 });
  K.steps.forEach(function (s) { s.by = "u4"; s.at = K.endAt; });
  jobs.push(A, B, C, E, F1, G, K); jobs = jobs.concat(newDemo(n)); liveDemo(jobs, n);
  [["GG-1903", "Audi Q5", ["polish"], "u3", 480, [1, 17], 505, "#2F6B57", [30, "scratch"]],
   ["LP-77", "Kia Sportage", ["wash", "interior"], "u5", 360, [1, 14.5], 318, "#B88A3A"],
   ["NB-3301", "Ford Focus", ["wash"], "u4", 120, [2, 11], 118, "#54616D"],
   ["JK-515", "Mazda CX-5", ["ceramic"], "u3", 480, [3, 17.5], 568, "#7E2F38", [60, "mats"]],
   ["HS-4040", "VW Passat", ["polish"], "u1", 480, [4, 16], 441, "#39424B"],
   ["KR-118", "Hyundai Tucson", ["wash", "polish"], "u7", 480, [1, 16.5], 462, "1"], ["LN-2405", "Opel Astra", ["interior"], "u6", 360, [1, 15], 352, "1"], ["ME-90", "Volvo V60", ["ceramic"], "u1", 600, [1, 18], 585, "1"], ["HR-671", "Toyota Corolla", ["wash", "engine"], "u4", 120, [1, 12], 112, "1"],
   ["KV-3322", "Škoda Kodiaq", ["polish"], "u6", 480, [2, 17], 471, "1"], ["GE-14", "BMW 320", ["interior"], "u5", 360, [2, 16], 341, "1"], ["LU-808", "Nissan Qashqai", ["leath", "plast"], "u2", 240, [2, 13], 236, "1"],
   ["FS-5120", "Renault Megane", ["wash", "interior"], "u7", 420, [3, 16], 425, "1"], ["JZ-77", "Mercedes C 220", ["polish"], "u6", 540, [3, 18], 528, "1"],
   ["HB-942", "Honda CR-V", ["interior"], "u5", 360, [4, 15], 349, "1"], ["GO-365", "Kia Ceed", ["wash"], "u4", 120, [4, 11], 121, "1"], ["LM-2001", "Audi A3", ["polish"], "u3", 480, [4, 17], 474, "1"]].forEach(function (x) {
    var end = workday(n, x[5][0]) + x[5][1] * H, st = end - x[6] * MIN;
    var j = mk({ plate: x[0], model: x[1], sv: x[2], who: [x[3]], plan: x[4], startAt: st, endAt: end, endBy: x[3], st: "done", in: ["art:" + x[7]], out: ["art:" + x[7] + ":1"], demo: 1,
      ext: x[8] ? [{ id: uid(), min: x[8][0], why: x[8][1], note: "", by: x[3], at: end - 90 * MIN, ph: [], st: "ok", dBy: B0, dAt: end - 80 * MIN }] : [] });
    j.steps.forEach(function (s) { s.by = x[3]; s.at = end; }); jobs.push(j);
  });
  return { v: 2, ex2: 1, set: { sum: 0, wh: JSON.parse(JSON.stringify(WH0)) }, users: JSON.parse(JSON.stringify(USERS0)), jobs: jobs, inv: INV.samples(jobs), notes: [{ id: uid(), to: [B0], k: "n_ask", a: { ext: 60, who: "u5", why: "dirt" }, job: B.id, at: m(12), read: [] }] };
}
function save() { if (!ls(KEY, JSON.stringify(S.D))) toast(T("full")); }
/* на телефонах, где приложение уже открывали: новый список команды, свои правки не трогаем */
function upgrade(d) {
  if (d.v >= 2) return d;
  var old = { u3: "Lenards", u6: "Dāvids" }, by = {}, has = function (n) { return d.users.some(function (u) { return !u.off && u.n.toLowerCase() === n.toLowerCase(); }); };
  d.users.forEach(function (u) { by[u.id] = u; });
  var out = [];
  USERS0.forEach(function (u) { var x = by[u.id]; if (x) { if (old[u.id] === x.n && !has(u.n)) x.n = u.n; out.push(x); } else if (!has(u.n)) out.push({ id: u.id, n: u.n, p: u.p, dep: u.dep }); });
  d.users.forEach(function (u) { if (out.indexOf(u) < 0) out.splice(out.length - 1, 0, u); });
  d.users = out; d.v = 2; return d;
}
function load() { try { var d = JSON.parse(ls(KEY) || "null"); if (d && d.jobs && d.notes && d.users) return upgrade(d); } catch (e) {} return null; }
function job(id) { return S.D.jobs.filter(function (j) { return j.id === id; })[0]; }
function boss() { var u = S.D && user(S.me); return !!(u && u.boss); }
function can(j) { return boss() || j.who.indexOf(S.me) >= 0; }

/* ---------- уведомления ---------- */
/* хранится событие, а не текст: уведомление видно на том языке, который выбран сейчас */
function notify(to, k, a, id) {
  to = to.filter(function (x, i) { return to.indexOf(x) === i && x !== S.me || (x === S.me && (k === "n_over" || k === "n_30") && to.indexOf(x) === i); });
  if (!to.length) return;
  var n = { id: uid(), to: to, k: k, a: a || {}, job: id, at: Date.now(), read: [] };
  S.D.notes.unshift(n); S.D.notes = S.D.notes.slice(0, 80);
  if (S.me && to.indexOf(S.me) >= 0) { var x = noteText(n); system(x.t, x.b, id); }
}
function noteText(n) {
  var j = job(n.job), a = n.a, nm = j ? name(j) : "–", d = a.ext ? dur(a.ext * MIN) : "", b = "";
  if (n.k === "n_over") b = T("n_overB", when(a.due), names(a.who)); else if (n.k === "n_30") { b = T("n_30B"); d = dur(a.left); }
  else if (n.k === "n_ok") b = a.due ? T("n_okB", when(a.due)) : T("n_okP"); else if (n.k === "n_new") b = names(a.whos) + ", " + dur(a.plan * MIN);
  else if (n.k === "n_ask") b = un(a.who) + ": " + T(a.why); else if (n.k === "n_add" || n.k === "n_canc") b = T(a.why); else if (n.k === "n_no") b = a.note || T("n_noB");
  else if (n.k === "n_done") b = resText(a.res); else if (n.k === "n_back") b = T("n_backB"); else if (n.k === "n_edit" || n.k === "n_ot") b = un(a.who);
  return { t: T(n.k, nm, d), b: b };
}
function system(t, b, id) {
  if (!("Notification" in window) || Notification.permission !== "granted" || !navigator.serviceWorker) return;
  navigator.serviceWorker.ready.then(function (r) { return r.showNotification(t, { body: b, icon: ROOT + "icon-192.png", vibrate: sndOn() ? [220, 90, 220, 90, 420] : [],  tag: "elite-" + (id || "test"), renotify: true, data: { job: id || "" } }); }).catch(function () {});
}
function watch() {
  if (!S.D) return;
  var t = Date.now(), ch = false, al = [], w = whNow(), of = offNow(t);
  if (watch.of !== undefined && watch.of !== of) ch = true; watch.of = of;
  S.D.jobs.forEach(function (j) { var x = j.st === "active" && xtra(j); if (x && !of) { x.to = w ? Math.min(t, nextWork(w, x.from)) : t; ch = true; } });
  S.D.jobs.forEach(function (j) {
    if (j.st !== "active" || openPause(j)) return;
    var l = left(j, t), T = total(j);
    if (l < 0 && j.fOver !== T) { j.fOver = T; ch = true; notify(j.who.concat([bossId()]), "n_over", { due: due(j, t), who: j.who }, j.id); if (S.me && l > -90000 && (boss() || isMine(j))) al.push(j); }
    else if (l >= 0 && l <= 30 * MIN && T > 30 * MIN && j.f30 !== T) { j.f30 = T; ch = true; notify(j.who, "n_30", { left: l }, j.id); if (S.me && l > 28 * MIN && isMine(j)) { chime(); toast(T("n_30", name(j), dur(l))); } }
  });
  if (ch) { save(); if (S.me) render(); }
  al.forEach(function (j) { alarm(j); });
}
/* пример с минутой до срока: видно, как жёлтый становится красным и звонит */
function demoJob() {
  var n = Date.now(), m = function (x) { return n - x * MIN; }, D = S.D, w = boss() ? (user("u2") && !user("u2").off ? "u2" : masters()[0]) : S.me; if (!w) return;
  D.jobs = D.jobs.filter(function (j) { return !j.show || (D.inv || []).some(function (v) { return v.job === j.id; }); });
  var dw = udep(w), sr = dw === "sr", j = mk({ plate: "PC-2026", vin: "WP1TEST0000002026", model: "Porsche Cayenne", sv: { det: ["wash", "polish", "ceramic"], sr: ["paint", "wheel", "light"] }[dw] || WORKS[dw].slice(), who: [w], plan: 480, startAt: backWork(n, 479), demo: 1, show: 1, cls: 1 });
  j.steps.slice(0, -2).forEach(function (s, i) { s.by = w; s.at = j.startAt + (n - j.startAt) * [.2, .7][i]; }); liveDemo([j], n);
  j.cl = OF.upsert({ type: "p", name: "Kristaps Paraugs", phone: "+371 20000005", demo: 1 }); j.it = ({ sr: [["b7", 10000, 1], ["b4", 4000, 4], ["b3", 6000, 1]], det: [["w2", 3500, 1], ["b1", 25000, 1], ["c6", 60000, 1]] }[dw] || []).map(function (x) { return { k: "pr:" + x[0], t: "", q: x[2], p: x[1] }; });
  D.jobs.push(j); D.ex2 = 1; save(); return j;
}
function showDemo() {
  var j = demoJob(); if (!j) return; S.tab = "jobs"; S.mine = true; render(); toast(T("dmIn"));
  setTimeout(function () { var e = document.querySelector('[data-tj="' + j.id + '"]'); if (e) e.scrollIntoView({ block: "center", behavior: calm.matches ? "auto" : "smooth" }); }, 120);
}
function mineNotes() { return S.D.notes.filter(function (n) { return n.to.indexOf(S.me) >= 0; }); }
function unread() { return mineNotes().filter(function (n) { return n.read.indexOf(S.me) < 0; }).length; }

/* ---------- иконки ---------- */
function ic(p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>"; }
var I = {
  logo: '<svg class="logo" viewBox="0 0 712 204" role="img" aria-label="Elite Detailing"><use href="#logo"/></svg>',
  bell: ic('<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.300 21a1.900 1.900 0 0 0 3.400 0"/>'),
  jobs: ic('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.500 2M9 2h6"/>'),
  done: ic('<path d="M20 7 10 17l-5-5"/>'),
  team: ic('<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20a6.500 6.500 0 0 1 13 0M16 4.500a3.500 3.500 0 0 1 0 7M18 14.500a6.500 6.500 0 0 1 3.500 5.500"/>'),
  rep: ic('<path d="M5 20V11M11 20V4M17 20v-7M21 20H3"/>'),
  me: ic('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>'),
  cam: ic('<path d="M4 8h3l2-3h6l2 3h3v11H4Z"/><circle cx="12" cy="13" r="3.500"/>'),
  gal: ic('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m3 16 5-5 4 4 3-3 6 6"/>'),
  clients: ic('<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500a7.500 7.500 0 0 1 15 0"/>'),
  prices: ic('<path d="M3.500 12.500V4.500a1 1 0 0 1 1-1h8l8 8a1.400 1.400 0 0 1 0 2l-7 7a1.400 1.400 0 0 1-2 0z"/><circle cx="8" cy="8" r="1.300"/>'),
  hours: ic('<rect x="3.500" y="5" width="17" height="15.500" rx="2"/><path d="M3.500 9.500h17M8 3v4M16 3v4M12 12.500v3l2 1"/>'),
  stmt: ic('<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 17v-2M12.500 17v-5M16 17v-3.500"/>'),
  law: ic('<path d="M12 4v16M7 20h10M5 7h14M12 4a1.500 1.500 0 1 0 0-.01"/><path d="M5 7l-2.500 6a2.700 2.700 0 0 0 5 0zM19 7l-2.500 6a2.700 2.700 0 0 0 5 0z"/>'),
  home: ic('<rect x="3.500" y="3.500" width="7" height="8" rx="1.500"/><rect x="13.500" y="3.500" width="7" height="5" rx="1.500"/><rect x="13.500" y="11.500" width="7" height="9" rx="1.500"/><rect x="3.500" y="14.500" width="7" height="6" rx="1.500"/>'),
  print: ic('<path d="M7 8V3.500h10V8M7 17H4.500a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1h15a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H17"/><path d="M7 14h10v6.500H7z"/>'),
  inv: ic('<path d="M6 3h9l4 4v14l-2.500-1.500L14 21l-2-1.500L10 21l-2.500-1.500L5 21V4a1 1 0 0 1 1-1z"/><path d="M9 9h4M9 13h6"/>'),
  send: ic('<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>'),
  down: ic('<path d="M12 4v11M7.500 11 12 15.500 16.500 11M5 20h14"/>'),
  copy: ic('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>'),
  pause: ic('<path d="M9 5v14M15 5v14"/>'), play: ic('<path d="M7 5v14l12-7z"/>'), plus: ic('<path d="M12 5v14M5 12h14"/>')
};

/* ---------- части экрана ---------- */
var EU = '<i class="eu" aria-hidden="true"><svg viewBox="0 0 20 32"><path fill="#FFD617" transform="translate(0 -1.500)" d="M10.0 2.6l.5 1.2 1.3.1-1 .8.3 1.3-1.100-.7-1.100.7.300-1.300-1-.8 1.300-.1zM13.2 3.5l.5 1.2 1.3.1-1 .8.3 1.3-1.100-.7-1.100.7.300-1.300-1-.8 1.300-.1zM15.5 5.8l.5 1.2 1.3.1-1 .8.3 1.3-1.100-.7-1.100.7.300-1.300-1-.8 1.300-.1zM16.4 9.0l.5 1.2 1.3.1-1 .8.3 1.3-1.100-.7-1.100.7.300-1.300-1-.8 1.300-.1zM15.5 12.2l.5 1.2 1.3.1-1 .8.3 1.3-1.100-.7-1.100.7.300-1.300-1-.8 1.300-.1zM13.2 14.5l.5 1.2 1.3.1-1 .8.3 1.3-1.100-.7-1.100.7.300-1.300-1-.8 1.300-.1zM10.0 15.4l.5 1.2 1.3.1-1 .8.3 1.3-1.100-.7-1.100.7.300-1.300-1-.8 1.300-.1zM6.8 14.5l.5 1.2 1.3.1-1 .8.3 1.3-1.100-.7-1.100.7.300-1.300-1-.8 1.300-.1zM4.5 12.2l.5 1.2 1.3.1-1 .8.3 1.3-1.100-.7-1.100.7.300-1.300-1-.8 1.300-.1zM3.6 9.0l.5 1.2 1.3.1-1 .8.3 1.3-1.100-.7-1.100.7.300-1.300-1-.8 1.300-.1zM4.5 5.8l.5 1.2 1.3.1-1 .8.3 1.3-1.100-.7-1.100.7.300-1.300-1-.8 1.300-.1zM6.8 3.5l.5 1.2 1.3.1-1 .8.3 1.3-1.100-.7-1.100.7.300-1.300-1-.8 1.300-.1z"/><text x="10" y="28" text-anchor="middle" fill="#fff" font-size="10.500" font-weight="800" font-family="Manrope,Arial,sans-serif">LV</text></svg></i>';
function vinIn() { return val("#f-vin").toUpperCase().replace(/[\s-]/g, ""); }
function vinOk(v) { return !v || /^[A-HJ-NPR-Z0-9]{17}$/.test(v); }
function ident(j) { return j.plate || !j.vin ? plate(j.plate) : '<span class="plate no vin">' + esc(j.vin) + "</span>"; }
function plate(p) { return p ? '<span class="plate">' + EU + "<b>" + esc(p) + "</b></span>" : '<span class="plate no">' + T("noPlate") + "</span>"; }
function timer(j) {
  return '<div class="tm">' + dial(j, 1) + '<div><span class="lbl"></span><span class="big">0:00:00</span><p class="due"><span class="dl"></span> <b class="dv"></b></p></div></div>';
}
function actions(j) {
  var p = openPause(j), a = function (n, c, i, t) { return '<button type="button" class="btn ' + c + '" data-act="' + n + '" data-id="' + j.id + '">' + i + t + "</button>"; };
  if (!p && xtra(j)) return '<div class="acts row2">' + a("xt-off", "", I.pause, T("otEnd")) + a("finish", "wht", I.done, T("finish")) + "</div>";
  if (idle(j, Date.now())) return '<div class="acts row2">' + a("xt-on", "", I.play, T("otGo")) + a("finish", "wht", I.done, T("finish")) + "</div>";
  return '<div class="acts ' + (p ? "row2" : "row3") + '">' + (p ? a("resume", "pri", I.play, T("resume")) : a("pause", "", I.pause, T("pause")) + a("extend", "", I.plus, T("time"))) + a("finish", "wht", I.done, T("finish")) + "</div>";
}
function reqBox(j) {
  var e = pend(j); if (!e) return "";
  return '<div class="req"><b class="t">' + T("asks", dur(e.min * MIN)) + "</b><p>" + esc(un(e.by)) + ": " + T(e.why) + (e.note ? ". " + esc(tx(e.note)) : "") + "</p>" + (e.ph.length ? photos(e.ph) : "") +
    (boss() ? '<div class="row2"><button type="button" class="btn" data-act="deny" data-id="' + j.id + '">' + T("deny") + '</button><button type="button" class="btn pri" data-act="approve" data-id="' + j.id + '">' + T("approve") + "</button></div>"
      : '<p class="muted">' + T("waits") + "</p>") + "</div>";
}
function photos(a) { a = a.filter(function (r) { return PH[r]; }); return a.length ? '<div class="photos">' + a.map(phBtn).join("") + "</div>" : ""; }
function card(j) {
  var p = openPause(j), x = extMin(j), o = !p && xtra(j);
  return '<article class="card' + (pend(j) ? " k-req" : "") + '" data-tj="' + j.id + '"><button type="button" class="c-head' + (PH[j.in[0]] ? " wp" : "") + '" data-act="open" data-id="' + j.id + '">' + (PH[j.in[0]] ? '<span class="ph">' + pic(j.in[0]) + "</span>" : "") + '<span class="c-main"><b>' + esc(j.model || T("auto")) + '</b><span class="c-sub">' + esc(names(j.who)) + (jdep(j) === "det" ? "" : ", " + depTag(jdep(j), "span")) + "</span></span>" + ident(j) + "</button>" + timer(j) + stages(j) +
    (p || x || o ? '<div class="tags">' + (o ? '<span class="pill warn">' + T("otP", hm(o.from)) + "</span>" : "") + (p ? '<span class="pill">' + T("pauseP", T(p.why)) + "</span>" : "") + (x ? '<span class="pill">' + T("approvedP", dur(x * MIN)) + "</span>" : "") + "</div>" : "") +
    reqBox(j) + (can(j) ? actions(j) : '<p class="ro">' + T("ro") + "</p>") + "</article>";
}
function rowDone(j) {
  return '<button type="button" class="row" data-act="open" data-id="' + j.id + '">' + dial(j) + '<span class="c-main"><b>' + esc(name(j)) + '</b><span class="c-sub">' + esc(names(j.who)) + '</span><span class="c-sub">' + when(j.endAt) + '</span></span><span class="end">' + resPill(j) + "<small>" + T("of", dur(worked(j)), dur(total(j))) + "</small></span></button>";
}
function head() {
  var u = unread();
  return '<header class="top">' + I.logo + '<span class="usr">' + esc(un(S.me)) + '</span><button type="button" class="icon-btn" data-act="notes" aria-label="' + T("notesNew", u) + '">' + I.bell + (u ? '<span class="badge">' + u + "</span>" : "") + "</button></header>";
}
function seg(act, items, cur) { return '<div class="seg" role="group">' + items.map(function (x) { return '<button type="button" data-act="' + act + '" data-v="' + x[0] + '" aria-pressed="' + (x[0] === cur) + '">' + x[1] + "</button>"; }).join("") + "</div>"; }
/* экраны второй ступени: на телефоне это переключатель внутри раздела */
var PAR = { clients: "inv", prices: "inv", hours: "team", stmt: "rep", law: "me" }, SUB = { inv: [["inv", "inv"], ["clients", "clients"], ["prices", "prices"]], team: [["team", "tNow"], ["hours", "hours"]], rep: [["rep", "tWorks"], ["stmt", "stmt"]] };
function subs() { var p = PAR[S.tab] || S.tab; return boss() && SUB[p] ? seg("tab", SUB[p].map(function (x) { return [x[0], T(x[1])]; }), S.tab) : ""; }
function nav() {
  var it = boss() ? ["jobs", "team", "inv", "rep", "me"] : ["jobs", "done", "hours", "me"], cur = PAR[S.tab] && boss() ? PAR[S.tab] : S.tab;
  return '<nav class="nav" ><div>' + it.map(function (x) { return '<button type="button" data-act="tab" data-v="' + x + '"' + (cur === x ? ' aria-current="page"' : "") + ">" + I[x] + T(x === "hours" ? "hoursS" : x) + "</button>"; }).join("") + "</div></nav>";
}
function active() { var t = Date.now(); return S.D.jobs.filter(function (j) { return j.st === "active"; }).sort(function (a, b) { return (!!openPause(a) - !!openPause(b)) || left(a, t) - left(b, t); }); }
function finished() { return S.D.jobs.filter(function (j) { return j.st !== "active"; }).sort(function (a, b) { return b.endAt - a.endAt; }); }
function isMine(j) { return j.who.indexOf(S.me) >= 0; }

/* ---------- экраны ---------- */
function vLogin(err) {
  if (DESK) pick = bossId();
  if (!DESK) document.title = "Elite Detailing · Time Manager";
  $("#app").innerHTML = '<form class="login" id="login"><div class="hero">' + I.logo + "<span>" + (DESK ? T("dkName") : "Time Manager") + "</span></div>" + installCard() +
    '<div><span class="lb1">' + T("who") + '</span><div class="chips">' + staff().filter(function (u) { return !DESK || u.boss; }).map(function (u) { return '<button type="button" class="chip" data-act="who" data-v="' + u.id + '" aria-pressed="' + (pick === u.id) + '">' + esc(u.n) + "<small>" + (u.boss ? T("boss") + ", " : "") + "PIN " + u.p + "</small></button>"; }).join("") + "</div></div>" +
    '<div><label class="lb1" for="pin">PIN</label><input class="inp pin" id="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off"><div class="err" id="lerr">' + esc(err || "") + '</div><button class="btn pri xl" type="submit">' + T("enter") + '</button></div>' +
    '<div class="hint"><b>' + T("testT") + "</b> " + T("testB") + "</div></form>";
}
/* кнопка установки: видна, пока приложение не установили или не нажали «не сейчас» */
function standalone() { return matchMedia("(display-mode: standalone)").matches || navigator.standalone; }
function phone() { return /android|iphone|ipad|mobile/i.test(navigator.userAgent); }
function installCard() {
  if (standalone() || ls("elite.inst" + (DESK ? "d" : "")) || (!phone() && !installEvt)) return "";
  return '<div class="inst"><img src="' + ROOT + 'icon-192.png" alt="" width="54" height="54"><div><b>' + T(phone() ? "inT" : "inTd") + "</b><p>" + T("inB") + '</p></div><button type="button" class="x" data-act="in-no" aria-label="' + T("inNo") + '">×</button><button type="button" class="btn pri" data-act="install">' + I.down + T("inGo") + "</button></div>";
}
function installHelp() {
  var ios = /iphone|ipad/i.test(navigator.userAgent), li = T(ios ? "inIos" : "inAnd").split("|");
  show(T("inT"), '<ol class="ins">' + li.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol>" + '<button type="button" class="btn wide" data-act="close">' + T("close") + "</button>", { t: "inst" });
}
function install() {
  if (matchMedia("(display-mode: standalone)").matches || navigator.standalone) return "";
  if (installEvt) return '<button type="button" class="btn wide" data-act="install">' + I.plus + T("install") + "</button>";
  return /iphone|ipad/i.test(navigator.userAgent) ? '<div class="hint"><b>' + T("iosT") + "</b> " + T("iosB") + "</div>"
    : '<div class="hint"><b>' + T("andT") + "</b> " + T("andB") + "</div>";
}
function vJobs() {
  var a = active(), t = Date.now(), over = a.filter(function (j) { return kind(j, t) === "bad"; }).length, rq = a.filter(pend).length, pz = a.filter(openPause).length;
  var list = !boss() && S.mine ? a.filter(isMine) : a;
  var d = new Date();
  var h = installCard() + OF.pvCard() + OF.shCard() + '<p class="date">' + T("ld", T("WD")[d.getDay()], d.getDate(), T("MO")[d.getMonth()]) + '</p><h1 class="title">' + T("inWork") + "</h1>";
  h += '<div class="stats"><div class="stat"><b>' + a.length + "</b><span>" + (pz ? T("totalPause", pz) : T("total")) + '</span></div><div class="stat"><b class="' + (rq ? "c-warn" : "") + '">' + rq + '</b><span>' + T("askTime") + '</span></div><div class="stat"><b class="' + (over ? "c-bad" : "") + '">' + over + "</b><span>" + T("overdue") + "</span></div></div>";
  h += '<button type="button" class="btn pri xl" data-act="new">' + I.cam + T("accept") + "</button>";
  if (!boss()) h += seg("mine", [["1", T("mine")], ["0", T("all")]], S.mine ? "1" : "0");
  if (boss()) { h += depSeg(); if (S.dep) list = list.filter(function (j) { return jdep(j) === S.dep; }); }
  if (boss()) list = list.slice().sort(function (x, y) { return !!pend(y) - !!pend(x); });
  return h + (list.length ? '<div class="cards">' + list.map(card).join("") + "</div>" : '<div class="empty"><b>' + T("emptyJobs") + "</b>" + T("emptyJobsB") + "</div>");
}
function vDone() {
  var l = finished().filter(isMine);
  return '<h1 class="title">' + T("doneT") + "</h1>" + (l.length ? '<div class="rows" style="margin-top:14px">' + l.map(rowDone).join("") + "</div>" : '<div class="empty"><b>' + T("emptyDone") + "</b>" + T("emptyDoneB") + "</div>");
}
function vTeam() {
  var a = active(), t = Date.now(), f = finished();
  return '<h1 class="title">' + T("team") + '</h1>' + DEPS.map(function (dp) { var ms = masters(dp); return ms.length ? '<h2 class="h2 dep-h">' + T("dep_" + dp) + '</h2><div class="cards">' + ms.map(function (w) {
    var m = a.filter(function (j) { return j.who.indexOf(w) >= 0; }), dn = f.filter(function (j) { return j.st === "done" && j.who.indexOf(w) >= 0 && j.endAt >= sod(t); }).length;
    var bad = m.some(function (j) { return kind(j, t) === "bad"; }), run = m.some(function (j) { return !openPause(j) && !idle(j, t); });
    return '<section class="person"><header><b>' + esc(un(w)) + '</b><span class="pill ' + (bad ? "bad" : run ? "ok" : "") + '">' + (bad ? T("hasOver") : run ? T("working") : m.length ? T(m.some(openPause) ? "paused" : "offP") : T("free")) + "</span></header>" +
      m.map(function (j) { return '<button type="button" class="pj" data-act="open" data-id="' + j.id + '" data-tj="' + j.id + '"><span class="c-main"><b>' + esc(name(j)) + '</b><span class="c-sub">' + esc(sv(j.sv)) + '</span></span><span><span class="lbl"></span><span class="big">0:00:00</span></span></button>'; }).join("") +
      "<footer>" + T("doneToday", dn) + "</footer></section>";
  }).join("") + "</div>" : ""; }).join("");
}
function vRep() {
  var t = Date.now(), from = S.period === "1" ? sod(t) : S.period === "0" ? 0 : sod(t) - (+S.period - 1) * DAY;
  var l = finished().filter(function (j) { return j.endAt >= from && (!S.dep || jdep(j) === S.dep); }), d = l.filter(function (j) { return j.st === "done"; }), n = d.length;
  var c = { early: 0, ok: 0, late: 0 }, by = {}, why = {}, xm = 0, xn = 0, den = 0;
  d.forEach(function (j) { var r = result(j); c[r.k]++; j.who.forEach(function (w) { var o = by[w] = by[w] || { n: 0, l: 0, x: 0, d: 0 }; o.n++; o.d += r.d; if (r.k === "late") o.l++; o.x += extMin(j); }); });
  S.D.jobs.forEach(function (j) { if (j.st !== "cancel" && (!S.dep || jdep(j) === S.dep)) j.ext.forEach(function (e) { if (e.at < from) return; if (e.st === "no") den++; if (e.st !== "ok") return; xn++; xm += e.min; var o = why[e.why] = why[e.why] || { n: 0, m: 0 }; o.n++; o.m += e.min; }); });
  var h = '<h1 class="title">' + T("rep") + "</h1>" + seg("period", [["1", T("d1")], ["7", T("d7")], ["30", T("d30")], ["0", T("d0")]], S.period) + depSeg();
  if (l.some(function (j) { return j.demo; })) h += '<div class="hint" style="margin-bottom:12px">' + T("sample") + "</div>";
  var tile = function (a, b, c, e) { return '<div class="tile"><span>' + T(a) + '</span><b class="' + c + '">' + b + "</b><em>" + e + "</em></div>"; };
  h += '<div class="tiles">' + tile("tDone", n, "", T("tCanc", l.length - n)) + tile("tOk", n ? Math.round((c.early + c.ok) / n * 100) + "%" : "–", "c-ok", T("of", c.early + c.ok, n)) + tile("tLate", c.late, c.late ? "c-bad" : "", T("tLateB")) + tile("tExt", dur(xm * MIN), xm ? "c-warn" : "", T("tExtB", xn, den)) + "</div>";
  var w = Object.keys(by).sort(function (a, b) { return by[b].n - by[a].n; });
  if (w.length) h += '<section class="rs"><h2 class="h2">' + T("byWorker") + '</h2><div class="tbl"><table><thead><tr>' + ["thW", "thN", "thL", "thX", "thD"].map(function (k) { return "<th>" + T(k) + "</th>"; }).join("") + "</tr></thead><tbody>" + w.map(function (k) { var o = by[k], v = o.d / o.n; return "<tr><td>" + esc(un(k)) + "</td><td>" + o.n + "</td><td" + (o.l ? ' class="c-bad"' : "") + ">" + o.l + "</td><td>" + dur(o.x * MIN) + '</td><td class="' + (v > TOL * MIN ? "c-bad" : v < -TOL * MIN ? "c-ok" : "") + '">' + (Math.abs(v) < MIN ? "0" : (v > 0 ? "+" : "−") + dur(v)) + "</td></tr>"; }).join("") + '</tbody></table></div><p class="muted" style="font-size:13px;margin-top:8px">' + T("repNote") + "</p></section>";
  var r = Object.keys(why).sort(function (a, b) { return why[b].m - why[a].m; });
  if (r.length) h += '<section class="rs"><h2 class="h2">' + T("whyExt") + '</h2><div class="panel">' + r.map(function (k) { return '<div class="hb"><div><span>' + T(k) + '</span><span class="muted">' + dur(why[k].m * MIN) + '</span></div><div class="bar"><i style="background:var(--warn);width:' + why[k].m / why[r[0]].m * 100 + '%"></i></div></div>'; }).join("") + "</div></section>";
  return h + '<section class="rs wide"><h2 class="h2">' + T("journal") + "</h2>" + (l.length ? '<div class="rows">' + l.map(rowDone).join("") + "</div>" : '<div class="empty">' + T("emptyRep") + "</div>") + "</section>";
}
function mm(x) { return Math.floor(x / 60) + ":" + pad(x % 60); }
function whText() { var w = whNow(); if (!w) return T("whOff"); var d = w.days.map(function (x) { return x || 7; }).sort(), run = d.length > 2 && d[d.length - 1] - d[0] === d.length - 1, n = function (x) { return T("wd")[x % 7]; }; return (run ? n(d[0]) + "–" + n(d[d.length - 1]) : d.map(n).join(", ")) + " " + mm(w.a) + "–" + mm(w.b) + (w.m > w.l ? ", " + T("whLun", mm(w.l), mm(w.m)) : ""); }
function oHrs() {
  var w = S.D.set.wh, i = function (id, l, v) { return '<div class="fld"><label class="lb1" for="' + id + '">' + T(l) + '</label><input class="inp" type="time" id="' + id + '" value="' + (v ? pad(Math.floor(v / 60)) + ":" + pad(v % 60) : "") + '"></div>'; };
  F = { how: w.on ? "1" : "0", days: w.days.map(String) };
  show(T("whT"), fld(T("whHow"), chips("how", [{ v: "1", t: T("whOn1") }, { v: "0", t: T("whOn0") }], F.how)) + fld(T("whDays"), chips("days", [1, 2, 3, 4, 5, 6, 0].map(function (x) { return { v: String(x), t: T("wd")[x] }; }), F.days, true)) + '<div class="row2">' + i("w-a", "whA", w.a) + i("w-b", "whB", w.b) + '</div><div class="row2">' + i("w-l", "whL", w.m > w.l ? w.l : 0) + i("w-m", "whM", w.m > w.l ? w.m : 0) + "</div>" + hint("whHint") + foot("s-hrs", T("save")), { t: "f" });
}
function sHrs() {
  var v = function (s) { var x = val(s).split(":"); return x.length > 1 ? +x[0] * 60 + +x[1] : 0; }, a = v("#w-a"), b = v("#w-b"), l = v("#w-l"), m = v("#w-m"); if (!boss()) return;
  if (!F.days.length || b - a < 60 || (!!l !== !!m) || (l && !(l > a && m > l && m < b))) return err(T("e_wh"));
  S.D.set.wh = { on: +F.how, a: a, b: b, l: l, m: m, days: F.days.map(Number) }; delete watch.of; fin(T("k_edit"));
}
function vMe() {
  var p = "Notification" in window ? Notification.permission : "none";
  return '<h1 class="title">' + T("me") + '</h1><div class="stack" style="margin-top:14px"><div class="panel"><b style="font-size:18px">' + esc(un(S.me)) + '</b><p class="muted">' + T(boss() ? "roleBoss" : "roleWorker") + "</p></div>" +
    '<div class="panel"><b>' + T("lang") + "</b>" + '<div class="seg" role="group" style="margin:10px 0 0;background:var(--bg)">' + LANGS.map(function (x) { return '<button type="button" lang="' + x[0] + '" data-act="lang" data-v="' + x[0] + '" aria-pressed="' + (x[0] === lang) + '">' + x[1] + "</button>"; }).join("") + "</div></div>" +
    (boss() ? '<div class="panel"><b>' + T("staff") + '</b><p class="muted" style="margin:4px 0 12px">' + T("staffB") + '</p><button type="button" class="btn wide" data-act="staff">' + T("staffBtn") + '</button></div><div class="panel"><b>' + T("coT") + '</b><p class="muted" style="margin:4px 0 12px">' + T("coB") + '</p><button type="button" class="btn wide" data-act="co">' + T("coBtn") + "</button></div>" + '<div class="panel"><b>' + T("whT") + '</b><p class="muted" style="margin:4px 0 12px">' + whText() + '</p><button type="button" class="btn wide" data-act="hrs">' + T("whBtn") + "</button></div>" + (DK.on() ? "" : '<div class="panel"><b>' + T("law") + (OF.bad() ? ' <span class="pill bad">' + T("lawBad", OF.bad()) + "</span>" : "") + '</b><p class="muted" style="margin:4px 0 12px">' + T("lawPan") + '</p><button type="button" class="btn wide" data-act="tab" data-v="law">' + T("lawBtn") + "</button></div>") : '<div class="panel"><b>' + T("pvT") + '</b><button type="button" class="btn wide" style="margin-top:12px" data-act="pv-w">' + T("pvRead") + "</button></div>") +
    '<div class="panel"><b>' + T("sndT") + '</b><p class="muted" style="margin-top:4px">' + T("sndB") + "</p>" + seg("snd", [["1", T("sndOn")], ["0", T("sndOff")]], sndOn() ? "1" : "0") + '<button type="button" class="btn wide" data-act="snd-t">' + T("sndTest") + '</button><button type="button" class="btn wide" style="margin-top:8px" data-act="demo-job">' + T("dmGo") + '</button></div>' +
    '<div class="panel"><b>' + T("push") + '</b><p class="muted" style="margin:4px 0 ' + (p === "granted" || p === "default" ? 12 : 0) + 'px">' + T({ granted: "pushOn", denied: "pushNo", none: "pushNone" }[p] || "pushAsk") + "</p>" +
    (p === "granted" ? '<button type="button" class="btn wide" data-act="n-test">' + T("pushTest") + "</button>" : p === "default" ? '<button type="button" class="btn pri wide" data-act="n-on">' + T("pushBtn") + "</button>" : "") + "</div>" + install() +
    '<button type="button" class="btn wide" data-act="logout">' + T("logout") + "</button>" + (boss() ? '<button type="button" class="btn bad wide" data-act="reset">' + T("clear") + "</button>" : "") +
    '<p class="muted" style="font-size:13px;text-align:center">' + T("ver") + "</p></div>";
}
function body() {
  var t = S.tab, w = !boss(); if (w && ["jobs", "done", "hours", "me"].indexOf(t) < 0) t = "jobs";
  if (OF.views[t]) return (t === "law" ? '<button type="button" class="lnk bk" data-act="tab" data-v="me">‹ ' + T("me") + "</button>" : "") + '<h1 class="title" style="margin-bottom:14px">' + T(t) + "</h1>" + OF.views[t]();
  return ({ jobs: vJobs, done: vDone, team: vTeam, rep: vRep, me: vMe, inv: INV.view }[t] || vJobs)();
}
function render() {
  document.documentElement.lang = lang;
  if (S.me && S.D && !S.D.ex2) { S.D.ex2 = 1; if (S.D.jobs.some(function (j) { return j.demo; })) return showDemo(); }
  if (!S.me) { document.body.classList.remove("desk"); return vLogin(); }
  var y = scrollY;
  var dk = DK.on(); document.body.classList.toggle("desk", dk);
  var sw = S.sw !== S.me + S.tab; S.sw = S.me + S.tab;
  if (dk) { $("#app").innerHTML = DK.render(); scrollTo(0, y); tick(); if (sw) sweep($("#app")); return; }
  $("#app").innerHTML = '<div class="wrap">' + head() + "<main>" + subs() + body() + "</main></div>" + nav();
  scrollTo(0, y); tick(); if (sw) sweep($("#app"));
}
function tick() {
  var t = Date.now(); OF.tick();
  document.querySelectorAll("[data-tj]").forEach(function (el) {
    var j = job(el.getAttribute("data-tj")); if (!j || j.st !== "active") return;
    var k = kind(j, t), l = left(j, t), q = function (s) { return el.querySelector(s); };
    ["ok", "warn", "bad", "pause", "off"].forEach(function (x) { el.classList.toggle("k-" + x, x === k); });
    q(".lbl").textContent = l < 0 ? T("over") : T("left"); q(".big").textContent = clock(l);
    if (q(".dv")) { q(".dl").textContent = k === "pause" ? T("stopped") : k === "off" ? T("offL") : l < 0 ? T("dueWas") : T("dueBy"); q(".dv").textContent = k === "pause" ? T("since", hm(openPause(j).from)) : when(k === "off" ? nextWork(whNow(), t) : due(j, t)); }
    var d = q(".dial"); if (d) { var p = worked(j, t) / total(j); d.dataset.p = Math.round(p * 100); if (!d._sw) setDial(d, Math.max(1, Math.min(DN, Math.round(p * DN))), Math.round(p * 100)); ["ok", "warn", "bad", "pause", "off"].forEach(function (x) { d.classList.toggle("d-" + x, x === k); }); }
  });
}

/* ---------- окна ---------- */
var hist = false, skipPop = false;
function show(title, html, meta) {
  sheet = meta || { t: "x" };
  var s = $("#sheet"); s.innerHTML = '<div class="sh"><h3>' + title + '</h3><button type="button" class="x" data-act="close" aria-label="' + T("close") + '">×</button></div>' + html;
  s.scrollTop = 0; s.classList.add("on"); $("#scrim").classList.add("on"); document.body.style.overflow = "hidden";
  if (!hist) { hist = true; history.pushState({ s: 1 }, ""); }
  tick(); if (sheet.t === "d" && !(s._id === sheet.id)) sweep(s); s._id = sheet.t === "d" ? sheet.id : "";
}
function hide() {
  $("#sheet")._id = "";
  if (F && F.ph) F.ph.forEach(dropPhoto);
  sheet = null; F = null; $("#sheet").classList.remove("on"); $("#scrim").classList.remove("on"); document.body.style.overflow = "";
}
function close() { if (!sheet) return; hide(); if (hist) { hist = false; skipPop = true; history.back(); } }
addEventListener("popstate", function () {
  if (skipPop) { skipPop = false; return; }
  if ($("#lb").classList.contains("on")) { $("#lb").classList.remove("on"); history.pushState({ s: 1 }, ""); return; }
  if (sheet) { hist = false; hide(); }
});
function chips(g, a, sel, multi) { return '<div class="chips">' + a.map(function (x) { var v = x.v || x, on = multi ? sel.indexOf(v) >= 0 : sel === v; return '<button type="button" class="chip" data-act="chip" data-g="' + g + '" data-m="' + (multi ? 1 : "") + '" data-v="' + esc(v) + '" aria-pressed="' + on + '">' + esc(x.t || T(x)) + "</button>"; }).join("") + "</div>"; }
function fld(l, h, s) { return '<div class="fld"><span class="lb1">' + l + (s ? " <small>" + s + "</small>" : "") + "</span>" + h + "</div>"; }
function picker() {
  return '<div class="photos" id="pp">' + F.ph.map(function (r, i) { return '<div class="th">' + pic(r) + '<button type="button" class="rm" data-act="ph-rm" data-i="' + i + '" aria-label="' + T("rmPhoto") + '">×</button></div>'; }).join("") +
    '<label class="add-ph">' + I.cam + T("cam") + '<input type="file" accept="image/*" capture="environment" data-ph></label><label class="add-ph">' + I.gal + T("gal") + '<input type="file" accept="image/*" multiple data-ph></label></div>';
}
function foot(act, t, c) { return '<div class="err" id="err" role="alert"></div><div class="foot"><button type="button" class="btn xl ' + (c || "pri") + '" data-act="' + act + '">' + t + "</button></div>"; }
var HRS = [2, 4, 6, 8, 10, 12]; function hrs() { return HRS.map(function (h) { return { v: String(h * 60), t: h + " " + T("h") }; }); }
function sub(j) { return '<p style="margin-bottom:16px">' + ident(j) + " <b>" + esc(j.model) + "</b></p>"; }
function area(ph) { return '<textarea class="inp" id="f-note" maxlength="500" placeholder="' + ph + '"></textarea>'; }

var OWN = function () { return '<input class="inp" id="f-min" style="margin-top:8px" inputmode="decimal" placeholder="' + T("planOwn") + '" aria-label="' + T("planOwn") + '">'; };
function idFields(j) { return '<div class="row2"><div class="fld"><label class="lb1" for="f-pl">' + T("plate") + '</label><div class="pl-in">' + EU + '<input class="inp pl" id="f-pl" maxlength="12" autocomplete="off" placeholder="AB-1234" value="' + esc(j ? j.plate : "") + '"></div></div><div class="fld"><label class="lb1" for="f-mo">' + T("model") + '</label><input class="inp" id="f-mo" maxlength="40" autocomplete="off" placeholder="Volvo XC60" value="' + esc(j ? j.model : "") + '"></div></div><div class="fld"><label class="lb1" for="f-vin">VIN <small>' + T("vinHint") + '</small></label><div class="vin-in"><input class="inp" id="f-vin" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="WVWZZZ…" value="' + esc(j && j.vin || "") + '"><span id="vin-n" class="mono"></span></div></div>'; }
function hint(k) { return '<div class="hint" style="margin-bottom:12px">' + T(k) + "</div>"; }
function oNew() {
  var d = boss() ? "det" : udep(S.me);
  F = OF.dealF({ ph: [], sv: [], dep: d, who: boss() ? [] : [S.me], plan: d === "det" ? "480" : "", on: function (g) { if (g === "dep") depNew(); } });
  show(T("newT"), fld(T("depT"), chips("dep", deps(), d)) + '<div id="n-pre">' + preHtml() + "</div>" +
    idFields() + fld(T("phIn"), picker(), T("min1")) + OF.deal() + '<div id="n-sv">' + svHtml() + '</div><div class="fld"><span class="lb1">' + T("plan") + '</span><div id="n-hr">' + hrHtml() + "</div>" + OWN() + "</div>" + fld(T("comment"), area(T("commentPh")), T("opt")) + foot("s-new", T("start")), { t: "f" });
}
function preHtml() { return F.dep !== "det" ? "" : fld(T("preset"), '<div class="pre">' + PRESETS.map(function (p) { return '<button type="button" class="chip" data-act="preset" data-v="' + p.id + '" aria-pressed="false">' + T("p_" + p.id) + "<small>" + p.h + " " + T("h") + "</small></button>"; }).join("") + "</div>"); }
function svHtml() { return fld(T("what"), chips("sv", WORKS[F.dep].concat(F.sv.filter(function (x) { return WORKS[F.dep].indexOf(x) < 0; })), F.sv, true)) + fld(T("whoW"), chips("who", people(F.allw ? masters() : masters(F.dep).concat(F.who.filter(function (w) { return udep(w) !== F.dep; }))), F.who, true) + (F.allw ? "" : '<button type="button" class="lnk" style="margin-top:12px" data-act="allw">' + T("allW") + "</button>")); }
function hrHtml() { return chips("plan", (F.dep === "det" ? HRS : F.dep === "ppf" ? [2, 4, 8, 16, 24, 32] : [1, 2, 3, 4, 6, 8]).map(function (h) { return { v: String(h * 60), t: h + " " + T("h") }; }), F.plan); }
function depNew() { F.sv = []; F.it = []; F.plan = F.dep === "det" ? "480" : ""; F.who = boss() ? [] : [S.me]; $("#n-pre").innerHTML = preHtml(); $("#n-sv").innerHTML = svHtml(); $("#n-hr").innerHTML = hrHtml(); $("#f-min").value = ""; OF.dealSel(); }
function oEdit(j) {
  F = { id: j.id, dep: jdep(j), sv: j.sv.slice(), who: j.who.slice(), plan: String(j.plan) };
  show(T("editT"), idFields(j) + '<div id="n-sv">' + svHtml() + "</div>" +
    (boss() ? fld(T("plan"), chips("plan", hrs(), F.plan) + OWN()) : hint("planBoss")) + foot("s-edit", T("save")), { t: "f" });
}
function oPause(j) { F = { id: j.id, why: "" }; show(T("pauseT"), sub(j) + fld(T("reason"), chips("why", R_PAUSE, "")) + hint("pauseB") + foot("s-pause", T("pauseBtn")), { t: "f" }); }
function oExt(j) {
  if (pend(j)) return toast(T("extDup"));
  F = { id: j.id, ph: [], min: "60", why: "" };
  show(T(boss() ? "extAdd" : "extAsk"), sub(j) + fld(T("extMuch"), chips("min", [30, 60, 120, 180].map(function (m) { return { v: String(m), t: "+" + dur(m * MIN) }; }), "60")) + fld(T("reason"), chips("why", R_EXT, "")) + fld(T("extPh"), picker(), T(boss() ? "opt" : "must")) + fld(T("explain"), area(T("explainPh")), T("opt")) + foot("s-ext", T(boss() ? "extAdd" : "extSend")), { t: "f" });
}
function oFin(j) {
  F = { id: j.id, ph: [] };
  var l = left(j, Date.now()), un0 = j.steps.filter(function (s) { return !s.at; }).map(function (s) { return T(s.t); });
  show(T("finT"), sub(j) + '<div class="box"><span class="muted">' + T("ifNow") + '</span><b style="display:block;font-size:20px" class="' + (l < -TOL * MIN ? "c-bad" : "c-ok") + '">' + resText(result(j)) + "</b></div>" +
    (un0.length ? '<div class="req" style="margin:0 0 16px"><b class="t">' + T("undone") + "</b><p>" + un0.join(", ") + "</p></div>" : "") + (pend(j) ? hint("finPend") : "") +
    fld(T("phOut"), picker(), T("min1")) + fld(T("comment"), area(T("finPh")), T("opt")) + foot("s-fin", T("finBtn")), { t: "f" });
}
function oCancel(j) { F = { id: j.id, why: "" }; show(T("canT"), sub(j) + fld(T("reason"), chips("why", R_CANCEL, "")) + hint("canB") + foot("s-cancel", T("canT"), "bad"), { t: "f" }); }
function oDeny(j) { var e = pend(j); if (!e) return; F = { id: j.id }; show(T("denyT"), sub(j) + '<p style="margin-bottom:14px">' + T("denyB", esc(un(e.by)), dur(e.min * MIN)) + "</p>" + fld(T("denyMsg"), area(T("denyPh")), T("opt")) + foot("s-deny", T("deny"), "bad"), { t: "f" }); }
function oNotes() {
  var l = mineNotes();
  show(T("notes"), l.length ? l.map(function (n) { var x = noteText(n); return '<button type="button" class="note' + (n.read.indexOf(S.me) < 0 ? " new" : "") + '" data-act="open" data-id="' + esc(n.job) + '"><b>' + esc(x.t) + "</b><span>" + esc(x.b) + "</span><small>" + when(n.at) + "</small></button>"; }).join("") : '<div class="empty" style="margin-bottom:16px">' + T("noNotes") + "</div>", { t: "n" });
  l.forEach(function (n) { if (n.read.indexOf(S.me) < 0) n.read.push(S.me); }); save(); render();
}
function oStaff() {
  F = null;
  show(T("stT"), '<div class="rows">' + staff().map(function (u) { return '<button type="button" class="row" data-act="st-edit" data-v="' + u.id + '"><span class="c-main"><b>' + esc(u.n) + '</b><span class="c-sub">' + (u.boss ? T("boss") : T("dep_" + udep(u.id))) + ", PIN " + u.p + '</span></span><span class="c-acc" style="font-weight:700">' + T("edit") + "</span></button>"; }).join("") + '</div><button type="button" class="btn pri xl" style="margin-top:14px" data-act="st-edit" data-v="">' + I.plus + T("stAdd") + "</button>", { t: "s" });
}
function oStaffEdit(id) {
  var u = id ? user(id) : null; F = { uid: id, dep: u ? udep(u.id) : "det" };
  show(T(u ? "stEdit" : "stNew"), '<div class="fld"><label class="lb1" for="f-nm">' + T("stName") + '</label><input class="inp" id="f-nm" maxlength="24" autocomplete="off" value="' + esc(u ? u.n : "") + '"></div><div class="fld"><label class="lb1" for="f-pin">' + T("stPin") + '</label><input class="inp" id="f-pin" inputmode="numeric" maxlength="4" autocomplete="off" value="' + esc(u ? u.p : "") + '"></div>' +
    (u && u.boss ? "" : fld(T("depT"), chips("dep", deps(), F.dep))) + foot("s-staff", T("save")) + (u && !u.boss ? '<button type="button" class="btn bad wide" style="margin-top:14px" data-act="st-del">' + T("stDel") + "</button>" : ""), { t: "f" });
}
function timeline(j) {
  var a = [{ at: j.startAt, k: "ok", t: T("hStart"), b: T("hNorm", un(j.by), dur(j.plan * MIN)), n: j.note }];
  j.pauses.forEach(function (p) { a.push({ at: p.from, k: "", t: T("pauseP", T(p.why)), b: p.to ? T("hPaused", un(p.by), dur(p.to - p.from)) : T("hPauseNow", un(p.by)) }); });
  j.ext.forEach(function (e) { a.push({ at: e.at, k: "warn", t: T("hExt", dur(e.min * MIN), T(e.why)), b: un(e.by), n: tx(e.note), ph: e.ph }); if (e.dAt) a.push({ at: e.dAt, k: e.st === "ok" ? "ok" : "bad", t: T({ ok: "hOk", no: "hNo" }[e.st] || "hOff"), b: un(e.dBy), n: e.dNote }); });
  (j.xt || []).forEach(function (x) { a.push({ at: x.from, k: "warn", t: T("otT"), b: un(x.by) + (x.to ? ", " + dur(x.to - x.from) : "") }); });
  j.log.forEach(function (l) { a.push({ at: l.at, k: "", t: T(l.t), b: un(l.b) }); });
  if (j.st === "done") a.push({ at: j.endAt, k: "ok", t: T("hDone"), b: un(j.endBy), n: j.endNote });
  if (j.st === "cancel") a.push({ at: j.endAt, k: "bad", t: T("hCanc", T(j.endNote)), b: un(j.endBy) });
  return '<ol class="tl">' + a.sort(function (x, y) { return x.at - y.at; }).map(function (e) { return '<li class="' + e.k + '"><b>' + esc(e.t) + "</b><small>" + when(e.at) + ", " + esc(e.b) + "</small>" + (e.n ? "<p>" + esc(e.n) + "</p>" : "") + (e.ph && e.ph.length ? photos(e.ph) : "") + "</li>"; }).join("") + "</ol>";
}
function oDet(id, keep) {
  var j = job(id); if (!j) return toast(T("k_404"));
  var a = j.st === "active", y = keep ? $("#sheet").scrollTop : 0, side = function (l, t, no) { return "<figure><figcaption>" + t + "</figcaption>" + ((l = l.filter(function (r) { return PH[r]; })).length ? l.map(phBtn).join("") : '<div class="none">' + no + "</div>") + "</figure>"; };
  var h = '<p style="margin:0 0 12px">' + ident(j) + "</p>";
  h += a ? '<div class="box" data-tj="' + j.id + '">' + timer(j) + reqBox(j) + (can(j) ? actions(j) : '<p class="ro">' + T("ro") + "</p>") + "</div>"
    : '<div class="box">' + resPill(j) + '<p style="margin-top:8px">' + T("workedP", dur(worked(j)), dur(total(j))) + "</p></div>";
  h += OF.dealBox(j);
  h += '<h2 class="h2">' + T("steps") + '</h2><div class="box pad0">' + j.steps.map(function (s, i) { return '<button type="button" class="chk' + (s.at ? " on" : "") + '" data-act="step" data-id="' + j.id + '" data-i="' + i + '" role="checkbox" aria-checked="' + !!s.at + '"' + (a && can(j) ? "" : " disabled") + "><i>" + ic('<path d="M20 7 10 17l-5-5"/>') + "</i><span>" + T(s.t) + "</span>" + (s.at ? "<small>" + esc(un(s.by)) + ", " + hm(s.at) + "</small>" : "") + "</button>"; }).join("") + "</div>";
  h += '<h2 class="h2">' + T("ba") + '</h2><div class="ba">' + side(j.in, T("before"), T("noPh")) + side(j.out, T("after"), T(a ? "phLater" : "noPh")) + "</div>";
  h += '<h2 class="h2">' + T("about") + '</h2><div class="box"><dl class="kv">' + (j.vin ? '<dt>VIN</dt><dd><button type="button" class="vin-c" data-act="copy" data-v="' + esc(j.vin) + '" aria-label="' + T("copy") + ': ' + esc(j.vin) + '">' + esc(j.vin) + I.copy + "</button></dd>" : "") + [["works", sv(j.sv)], ["workers", names(j.who)], ["norm", dur(j.plan * MIN)], ["extra", extMin(j) ? "+" + dur(extMin(j) * MIN) : T("none")], ["pauses", j.pauses.length ? dur(pausedMs(j, j.endAt || Date.now())) : T("none")]].map(function (x) { return "<dt>" + T(x[0]) + "</dt><dd>" + esc(x[1]) + "</dd>"; }).join("") + "</dl></div>";
  h += '<h2 class="h2">' + T("history") + "</h2>" + timeline(j);
  if (a && can(j)) h += '<div class="row2" style="margin-top:14px"><button type="button" class="btn" data-act="edit" data-id="' + j.id + '">' + T("edit") + '</button><button type="button" class="btn bad" data-act="cancel" data-id="' + j.id + '">' + T("cancel") + "</button></div>";
  h += INV.inJob(j);
  if (!a && boss()) h += '<button type="button" class="btn wide" style="margin-top:14px" data-act="reopen" data-id="' + j.id + '">' + T("reopen") + "</button>";
  show(esc(j.model || T("auto")), h, { t: "d", id: id });
  if (keep) $("#sheet").scrollTop = y;
}

/* ---------- действия ---------- */
function toast(t) { var e = $("#toast"); e.textContent = t; e.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(function () { e.classList.remove("on"); }, 3200); }
function err(t) { var e = $("#err"); if (e) { e.textContent = t; if (t) e.scrollIntoView({ block: "center" }); } }
function val(s) { var e = $(s); return e ? e.value.trim() : ""; }
function fin(msg) { save(); close(); render(); toast(msg); }
function hoursIn() { var c = val("#f-min").replace(",", "."); if (!c) return +F.plan; var v = parseFloat(c); return v >= .25 && v <= 200 && /^\d+(\.\d+)?$/.test(c) ? Math.round(v * 60) : 0; }
function others(j) { return j.who.concat([bossId()]); }
function dropReq(j) { var e = pend(j); if (e) { e.st = "off"; e.dBy = S.me; e.dAt = Date.now(); } }
function endPause(j) { var p = openPause(j); if (p) p.to = Date.now(); }

var DO = {
  close: close, "new": oNew, notes: oNotes,
  who: function (d) { pick = d.v; document.querySelectorAll('[data-act="who"]').forEach(function (c) { c.setAttribute("aria-pressed", c.dataset.v === pick); }); $("#pin").focus(); },
  tab: function (d) { S.tab = d.v; scrollTo(0, 0); render(); },
  mine: function (d) { S.mine = d.v === "1"; render(); },
  period: function (d) { S.period = d.v; render(); },
  open: function (d) { oDet(d.id); },
  pause: function (d, j) { oPause(j); }, extend: function (d, j) { oExt(j); }, finish: function (d, j) { oFin(j); }, edit: function (d, j) { oEdit(j); }, cancel: function (d, j) { oCancel(j); }, deny: function (d, j) { oDeny(j); },
  resume: function (d, j) { endPause(j); save(); render(); if (sheet && sheet.t === "d") oDet(j.id, true); toast(T("k_run", when(due(j, Date.now())))); },
  approve: function (d, j) { var e = pend(j); if (!e) return; e.st = "ok"; e.dBy = S.me; e.dAt = Date.now(); notify(j.who, "n_ok", { ext: e.min, due: openPause(j) ? 0 : due(j, Date.now()) }, j.id); save(); render(); if (sheet && sheet.t === "d") oDet(j.id, true); toast(T("k_ok")); },
  step: function (d, j) { var s = j.steps[+d.i]; if (s.at) { s.at = 0; s.by = ""; } else { s.at = Date.now(); s.by = S.me; } save(); render(); oDet(j.id, true); },
  reopen: function (d, j) { j.pauses.push({ from: j.endAt, to: Date.now(), why: j.st === "cancel" ? "wasCancel" : "wasDone", by: j.endBy }); j.st = "active"; j.log.push({ at: Date.now(), k: "", t: "hBack", b: S.me }); delete j.endAt; j.endNote = ""; notify(j.who, "n_back", {}, j.id); fin(T("k_back")); },
  chip: function (d, j, el) { var v = d.v; if (d.m) { var a = F[d.g], i = a.indexOf(v); if (i < 0) a.push(v); else a.splice(i, 1); el.setAttribute("aria-pressed", i < 0); } else { F[d.g] = v; el.parentNode.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", c === el); }); if (d.g === "plan" && $("#f-min")) $("#f-min").value = ""; } err(""); if (F.on) F.on(d.g); },
  preset: function (d) {
    var p = PRESETS.filter(function (x) { return x.id === d.v; })[0]; F.sv = p.s.slice(); F.plan = String(p.h * 60); $("#f-min").value = "";
    document.querySelectorAll('[data-act="preset"]').forEach(function (c) { c.setAttribute("aria-pressed", c.dataset.v === d.v); });
    document.querySelectorAll('#sheet [data-g="sv"]').forEach(function (c) { c.setAttribute("aria-pressed", F.sv.indexOf(c.dataset.v) >= 0); });
    document.querySelectorAll('#sheet [data-g="plan"]').forEach(function (c) { c.setAttribute("aria-pressed", c.dataset.v === F.plan); });
  },
  allw: function () { F.allw = 1; $("#n-sv").innerHTML = svHtml(); }, "j-dep": function (d) { S.dep = d.v; render(); },
  "ph-rm": function (d) { dropPhoto(F.ph.splice(+d.i, 1)[0]); $("#pp").outerHTML = picker(); },
  zoom: function (d) { var l = $("#lb"); l.innerHTML = pic(d.ref); l.classList.add("on"); if (!hist) { hist = true; history.pushState({ s: 1 }, ""); } },
  "lb-close": function () { $("#lb").classList.remove("on"); if (!sheet && hist) { hist = false; skipPop = true; history.back(); } },
  "s-new": function () {
    var pl = val("#f-pl").toUpperCase(), mo = val("#f-mo"), vn = vinIn(), m = hoursIn();
    if (!pl && !mo && !vn) return err(T("e_id"));
    if (!vinOk(vn)) return err(T("e_vin"));
    if (F.busy) return err(T("e_wait"));
    if (!F.ph.length) return err(T("e_in"));
    if (!F.sv.length) return err(T("e_sv"));
    if (!F.who.length) return err(T("e_who"));
    if (!m) return err(T("e_min")); var de = OF.dealErr(); if (de) return err(de);
    var j = mk({ dep: F.dep, plate: pl, vin: vn, model: mo, sv: SERVICES.filter(function (s) { return F.sv.indexOf(s) >= 0; }), who: F.who.slice(), plan: m, in: F.ph, note: val("#f-note"), by: S.me });
    F.ph = []; OF.dealSave(j); S.D.jobs.push(j); notify(others(j), "n_new", { whos: j.who, plan: m }, j.id); S.tab = "jobs"; fin(idle(j, Date.now()) ? T("k_off", when(nextWork(whNow(), Date.now()))) : T("k_run", when(due(j, Date.now()))));
  },
  "s-edit": function () {
    var j = job(F.id), pl = val("#f-pl").toUpperCase(), mo = val("#f-mo"), vn = vinIn(), m = boss() ? hoursIn() : j.plan;
    if (!pl && !mo && !vn) return err(T("e_id"));
    if (!vinOk(vn)) return err(T("e_vin"));
    if (!F.sv.length) return err(T("e_sv"));
    if (!F.who.length) return err(T("e_who"));
    if (!m) return err(T("e_min"));
    var same = function (a, b) { return a.slice().sort().join() === b.slice().sort().join(); };
    if (pl === j.plate && mo === j.model && vn === (j.vin || "") && m === j.plan && same(F.who, j.who) && same(F.sv, j.sv)) return close();
    if (!same(F.sv, j.sv)) { var old = j.steps; j.sv = SERVICES.filter(function (s) { return F.sv.indexOf(s) >= 0; }); j.steps = steps(j.sv).map(function (s) { return old.filter(function (o) { return o.t === s.t; })[0] || s; }); }
    var was = j.who; j.plate = pl; j.vin = vn; j.model = mo; j.who = F.who.slice(); j.plan = m; j.log.push({ at: Date.now(), t: "hEdit", b: S.me });
    notify(was.concat(j.who, [bossId()]), "n_edit", { who: S.me }, j.id); fin(T("k_edit"));
  },
  "xt-on": function (d, j) { (j.xt = j.xt || []).push({ from: Date.now(), to: 0, by: S.me }); notify(others(j), "n_ot", { who: S.me }, j.id); save(); render(); if (sheet && sheet.t === "d") oDet(j.id, true); toast(T("k_ot", when(due(j, Date.now())))); },
  "xt-off": function (d, j) { var x = xtra(j); if (x) x.to = Date.now(); save(); render(); if (sheet && sheet.t === "d") oDet(j.id, true); toast(T("k_off", when(nextWork(whNow() || WH0, Date.now())))); },
  hrs: function () { if (boss()) oHrs(); }, "s-hrs": sHrs,
  "s-pause": function () { if (!F.why) return err(T("e_why")); var j = job(F.id); if (!openPause(j)) j.pauses.push({ from: Date.now(), to: 0, why: F.why, by: S.me }); fin(T("k_pause")); },
  "s-ext": function () {
    var j = job(F.id), nt = val("#f-note"), b = boss();
    if (!F.why) return err(T("e_why"));
    if (F.busy) return err(T("e_wait"));
    if (!b && !F.ph.length) return err(T("e_ext"));
    if (F.why === "other" && !nt) return err(T("e_note"));
    var e = { id: uid(), min: +F.min, why: F.why, note: nt, by: S.me, at: Date.now(), ph: F.ph, st: b ? "ok" : "wait" }; F.ph = []; j.ext.push(e);
    notify(b ? j.who : [bossId()], b ? "n_add" : "n_ask", { ext: e.min, who: S.me, why: e.why }, j.id);
    fin(T(b ? "k_add" : "k_sent"));
  },
  "s-deny": function () { var j = job(F.id), e = pend(j); if (e) { e.st = "no"; e.dBy = S.me; e.dAt = Date.now(); e.dNote = val("#f-note"); notify(j.who, "n_no", { note: e.dNote }, j.id); } fin(T("k_no")); },
  "s-fin": function () {
    var j = job(F.id); if (F.busy) return err(T("e_wait")); if (!F.ph.length) return err(T("e_out"));
    endPause(j); dropReq(j); j.out = j.out.concat(F.ph); F.ph = []; j.endAt = Date.now(); seal(j); j.endBy = S.me; j.endNote = val("#f-note"); j.st = "done";
    var r = result(j); notify(others(j), "n_done", { res: r }, j.id); fin(T("k_done", resText(r))); $("#toast").classList.remove("on"); party(j, r);
  },
  "s-cancel": function () { if (!F.why) return err(T("e_why")); var j = job(F.id); endPause(j); dropReq(j); j.endAt = Date.now(); seal(j); j.endBy = S.me; j.endNote = F.why; j.st = "cancel"; notify(others(j), "n_canc", { why: F.why }, j.id); fin(T("k_canc")); },
  "demo-job": showDemo, "fx-ok": endAlarm, "fx-ext": function (d, j) { endAlarm(); oExt(j); }, "fx-fin": function (d, j) { endAlarm(); oFin(j); },
  snd: function (d) { ls("elite.snd", d.v); if (d.v === "1") chime(); render(); }, "snd-t": function () { var j = active().filter(function (x) { return boss() || isMine(x); })[0] || active()[0] || S.D.jobs[0]; if (j) alarm(j, 1); else ringOnce(); },
  logout: function () { fxQ = []; showAlarm();  S.me = null; pick = null; ls("elite.me", null); render(); scrollTo(0, 0); },
  lang: function (d) { lang = d.v; ls("elite.lang", lang); render(); },
  copy: function (d) { var no = function () { toast(d.v); }; try { navigator.clipboard.writeText(d.v).then(function () { toast(T("k_copy")); }, no); } catch (e) { no(); } },
  staff: oStaff, "st-edit": function (d) { if (boss()) oStaffEdit(d.v); },
  "s-staff": function () {
    var n = val("#f-nm"), p = val("#f-pin"); if (!boss()) return;
    if (!n) return err(T("e_name")); if (!/^\d{4}$/.test(p)) return err(T("e_pin"));
    if (staff().some(function (u) { return u.id !== F.uid && u.n.toLowerCase() === n.toLowerCase(); })) return err(T("e_same"));
    var u = F.uid && user(F.uid); if (u) { u.n = n; u.p = p; if (!u.boss) u.dep = F.dep; } else S.D.users.splice(S.D.users.length - 1, 0, { id: "u" + uid(), n: n, p: p, dep: F.dep });
    save(); render(); oStaff(); toast(T("k_edit"));
  },
  "st-del": function () { var u = boss() && user(F.uid); if (!u || u.boss) return; if (active().some(function (j) { return j.who.indexOf(u.id) >= 0; })) return err(T("e_busy")); u.off = 1; save(); render(); oStaff(); toast(T("k_edit")); },
  reset: function () { if (boss()) show(T("clrT"), '<p style="margin-bottom:16px">' + T("clrB") + '</p><div class="stack"><button type="button" class="btn" data-act="s-reset" data-v="demo">' + T("clrDemo") + '</button><button type="button" class="btn bad" data-act="s-reset" data-v="0">' + T("clrAll") + '</button><button type="button" class="btn bad" data-act="s-reset" data-v="1">' + T("clrSeed") + '</button><button type="button" class="btn" data-act="close">' + T("keep") + "</button></div>"); },
  "s-reset": function (d) {
    if (!boss()) return; var o = S.D, own = function (x) { return !x.demo; }, n;
    if (d.v === "demo") {
      o.jobs.filter(function (j) { return j.demo; }).forEach(function (j) { j.in.concat(j.out).forEach(dropPhoto); if (j.act) ["in", "out"].forEach(function (k) { if (j.act[k] && j.act[k].sign) dropPhoto(j.act[k].sign); }); });
      o.jobs = o.jobs.filter(own); o.inv = (o.inv || []).filter(own); o.sh = o.sh.filter(own); o.cl = o.cl.filter(own); o.notes = o.notes.filter(function (x) { return job(x.job); }); fin(T("clearedOk")); return;
    }
    if (o.jobs.some(own) || (o.inv || []).some(own) || o.sh.some(own)) OF.backup();
    Object.keys(PH).forEach(dropPhoto); n = seed(); if (d.v === "0") { n.jobs = []; n.notes = []; n.inv = []; }
    USERS0.forEach(function (u) { var x = o.users.filter(function (y) { return y.id === u.id; })[0]; if (x && x.off && d.v === "1") x.off = 0; });
    n.users = o.users; n.co = o.co; n.pr = o.pr; n.pv = o.pv; n.set = o.set; n.bk = o.bk; S.D = OF.ensure(n); fin(T("clearedOk")); watch();
  },
  "n-on": function () { Notification.requestPermission().then(function (p) { render(); if (p === "granted") system(T("pushHi"), "Elite Detailing · Time Manager"); }); },
  "n-test": function () { system(T("n_30", "Volvo XC60", "30 " + T("min")), T("pushTry")); },
  "in-no": function () { ls("elite.inst" + (DESK ? "d" : ""), "1"); render(); },
  install: function () {
    if (!installEvt) return installHelp();
    var e = installEvt; e.prompt(); e.userChoice.then(function (c) { installEvt = null; if (c && c.outcome === "accepted") ls("elite.inst" + (DESK ? "d" : ""), "1"); render(); });
  }
};
var INV = window.EliteInvoice({ S: S, T: T, esc: esc, val: val, I: I, fld: fld, chips: chips, foot: foot, show: show, close: close, save: save, toast: toast, err: err, uid: uid, root: ROOT, name: name, job: job, boss: boss, vinOk: vinOk, langs: LANGS,
  render: function () { render(); }, lang: function () { return lang; }, sheet: function () { return sheet; }, tr: tr, F: function (x) { if (x !== undefined) F = x; return F; },
  client: function (id) { return OF.client(id); }, clients: function () { return OF.clients(); }, asBuyer: function (c) { return OF.asBuyer(c); }, upsert: function (o) { return OF.upsert(o); } });
function tr(l, k) { return k.indexOf("pr:") === 0 ? OF.prName(k.slice(3), l) : LANG[l][k] || k; }
var OF = window.EliteOffice({ S: S, T: T, esc: esc, val: val, I: I, INV: INV, fld: fld, chips: chips, foot: foot, show: show, close: close, save: save, toast: toast, err: err, uid: uid, name: name, job: job, boss: boss, bossId: bossId, langs: LANGS, services: SERVICES, user: user, un: un, names: names, sv: sv, masters: masters, can: can, active: active, openPause: openPause, idle: idle, WH0: WH0, liveDemo: liveDemo, depInit: depInit, jdep: jdep, udep: udep, svDraw: function () { var e = $("#n-sv"); if (e) e.innerHTML = svHtml(); }, DEPS: DEPS, ident: ident, hm: hm, PH: PH, savePhoto: putPhoto, dropPhoto: dropPhoto, det: function (id) { oDet(id); },
  render: function () { render(); }, lang: function () { return lang; }, tr: tr, F: function (x) { if (x !== undefined) F = x; return F; } });
var DK = window.EliteDesk({ OF: OF, S: S, T: T, esc: esc, I: I, INV: INV, boss: boss, un: un, names: names, sv: sv, name: name, masters: masters, active: active, finished: finished, kind: kind, pend: pend, openPause: openPause, idle: idle, jdep: jdep, udep: udep, deps: deps, depTag: depTag, xtra: xtra, segs: segs, today: function (t) { var w = whNow(); return w ? wins(w, t) : []; }, left: left, due: due, total: total, worked: worked, result: result, resText: resText, resPill: resPill, dur: dur, when: when, hm: hm, sod: sod, plate: plate, ident: ident, dial: dial, reqBox: reqBox, unread: unread, mineNotes: mineNotes, noteText: noteText, vMe: vMe, vRep: vRep, tick: tick, render: function () { render(); } });
Object.keys(INV.act).forEach(function (k) { DO[k] = INV.act[k]; }); Object.keys(OF.act).forEach(function (k) { DO[k] = OF.act[k]; }); Object.keys(DK.act).forEach(function (k) { DO[k] = DK.act[k]; });
var NEED = { "xt-on": 1, "xt-off": 1, "fx-ext": 1, "fx-fin": 1, pause: 1, extend: 1, finish: 1, edit: 1, cancel: 1, resume: 1, step: 1, "approve": 2, deny: 2, reopen: 2 };
document.addEventListener("click", function (ev) {
  var el = ev.target.closest("[data-act]"); if (!el || el.disabled) return;
  var d = el.dataset, f = DO[d.act]; if (!f) return;
  var j = d.id && S.D ? job(d.id) : null, n = NEED[d.act];
  if (n && (!j || (n === 2 ? !boss() : !can(j) || j.st !== "active"))) return;
  f(d, j, el);
});
document.addEventListener("change", function (ev) {
  var el = ev.target; if (!el.hasAttribute || !el.hasAttribute("data-ph") || !el.files.length || !F) return;
  var form = F, files = Array.prototype.slice.call(el.files, 0, 8); form.busy = (form.busy || 0) + files.length; toast(T("photoWait"));
  files.reduce(function (p, f) { return p.then(function () { return shrink(f); }).then(function (b) { if (F === form) form.ph.push(savePhoto(b)); }).catch(function () { toast(T("photoBad")); }).then(function () { form.busy--; }); }, Promise.resolve())
    .then(function () { if (F === form && $("#pp")) { $("#pp").outerHTML = picker(); err(""); } });
});
document.addEventListener("submit", function (ev) { ev.preventDefault(); login(); });
document.addEventListener("input", function (ev) { if (ev.target.id === "f-vin") { var v = vinIn(), n = $("#vin-n"); n.textContent = v ? v.length + "/17" : ""; n.className = "mono " + (!v ? "" : vinOk(v) ? "c-ok" : v.length > 17 || /[^A-HJ-NPR-Z0-9]/.test(v) ? "c-bad" : "muted"); } if (ev.target.id === "pin" && ev.target.value.length === 4 && pick) login(); });
document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") { if ($("#lb").classList.contains("on")) DO["lb-close"](); else close(); } });
function login() {
  if (!pick) { $("#lerr").textContent = T("pickWho"); return; }
  var u = user(pick);
  if (!u || val("#pin") !== u.p) { $("#lerr").textContent = T("badPin"); $("#pin").value = ""; return; }
  S.me = pick; S.tab = DK.on() ? "home" : "jobs"; ls("elite.me", S.me); if (document.activeElement) document.activeElement.blur(); render(); scrollTo(0, 0);
}

/* ---------- запуск ---------- */
addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); if (!S.D) { installEvt = e; return; } installEvt = e; if (sheet && sheet.t === "inst") { close(); } if (!S.me) { var pv = val("#pin"); vLogin(); $("#pin").value = pv; } else if (!sheet && (S.tab === "me" || S.tab === "jobs")) render(); });
addEventListener("appinstalled", function () { installEvt = null; ls("elite.inst" + (DESK ? "d" : ""), "1"); if (!sheet) render(); });
addEventListener("storage", function (e) { if (e.key === KEY && !sheet) { S.D = load() || S.D; OF.ensure(S.D); render(); } });
document.addEventListener("visibilitychange", function () { if (!document.hidden && S.D) { watch(); tick(); } });
setInterval(function () { if (S.D && S.me) { tick(); watch(); } }, 1000);
document.addEventListener("pointerdown", function () { if (sndOn()) audio(); }, true);
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register(ROOT + "sw.js").catch(function () {});
  navigator.serviceWorker.addEventListener("message", function (e) { if (e.data && e.data.job && S.me) oDet(e.data.job); });
}
var sl = ls("elite.lang"); if (LANG[sl]) lang = sl;
openDb().then(function () {
  S.D = load(); if (!S.D) S.D = seed(); OF.ensure(S.D); save();
  var me = ls("elite.me"); if (me && user(me) && !user(me).off && (!DESK || user(me).boss)) S.me = me;
  if (DK.on()) S.tab = "home";
  if (new URLSearchParams(location.search).get("demo")) { S.D.ex2 = 0; history.replaceState(null, "", "./"); }
  render(); watch();
  var q = new URLSearchParams(location.search).get("job"); if (q) { history.replaceState(null, "", "./"); if (S.me && job(q)) oDet(q); }
});
})();
