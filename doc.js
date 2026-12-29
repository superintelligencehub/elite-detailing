/* Документы: одна модель — PDF и лист для печати.
   m = {file,title,no,demo,land,lang,meta:[[подпись,значение]],parties:[{h,n,rows}],body:[...],foot}
   body: {h} заголовок, {p,s} текст, {kv:[[..]]}, {t:{head,rows,w,a,sum}} таблица, {big:[..]} итог, {sig:[{h,n,img,d}]} подписи, {imgs:[..]} фото */
window.EliteDoc = function (A) {
"use strict";
var esc = A.esc;
function pdf(m) {
  return A.load().then(function (k) {
    var W = m.land ? 297 : 210, H = m.land ? 210 : 297, M = 16, R = W - M, B = H - 22, y, G = "#6B727A", K = "#16181B";
    var d = new window.jspdf.jsPDF({ unit: "mm", format: "a4", orientation: m.land ? "l" : "p", compress: true });
    d.addFileToVFS("r.ttf", k.r); d.addFont("r.ttf", "M", "normal"); d.addFileToVFS("b.ttf", k.b); d.addFont("b.ttf", "M", "bold");
    d.setProperties({ title: m.title + (m.no ? " " + m.no : ""), author: A.co().name, creator: "Elite Detailing Time Manager" });
    var tx = function (s, x, yy, o) { o = o || {}; d.setFont("M", o.b ? "bold" : "normal"); d.setFontSize(o.s || 9); d.setTextColor(o.c || K); d.text(String(s), x, yy, { align: o.a || "left" }); };
    var cut = function (s, w, z, b) { d.setFont("M", b ? "bold" : "normal"); d.setFontSize(z || 9); return d.splitTextToSize(String(s == null ? "" : s), w); };
    var line = function (yy, c, w) { d.setDrawColor(c || "#DADDE0"); d.setLineWidth(w || .2); d.line(M, yy, R, yy); };
    var art = function (ops, x, yy, w, col) { var s = w / k.logo.w; d.setFillColor(col); d.path(ops.map(function (o) { return { op: o[0], c: o.slice(1).map(function (n, i) { return n * s + (i % 2 ? yy : x); }) }; })); d.fillEvenOdd(); };
    var need = function (h) { if (y + h > B) { d.addPage(); y = 20; return true; } return false; };
    art(k.logo.ed, M - .4, 11, 54, "#E3E5E7"); art(k.logo.word, M - .4, 11, 54, K);
    var tt = cut(m.title, R - M - 62, 17, 1); tt.forEach(function (s, i) { tx(s, R, 18.5 + i * 7, { a: "right", b: 1, s: 17 }); });
    y = 18.5 + (tt.length - 1) * 7; if (m.no) { y += 6.5; tx(m.no, R, y, { a: "right", b: 1, s: 10.5, c: "#C2410C" }); }
    y = Math.max(31, y + 5); d.setFillColor("#FF6A2B"); d.rect(M, y, R - M, .7, "F"); y += 8;
    if (m.meta && m.meta.length) { var n = Math.min(m.meta.length, m.land ? 6 : 4), cw = (R - M) / n; for (var i0 = 0; i0 < m.meta.length; i0 += n) { var mh = 0; m.meta.slice(i0, i0 + n).forEach(function (x, i) { tx(x[0], M + i * cw, y, { s: 7.5, c: G }); var c = cut(x[1], cw - 4, 9.5, 1); mh = Math.max(mh, c.length); c.forEach(function (s, z) { tx(s, M + i * cw, y + 5 + z * 4.4, { b: 1, s: 9.5 }); }); }); y += 7 + mh * 4.4; } y += 1; }
    if (m.parties) { var pw = (R - M) / m.parties.length, y2 = y; m.parties.forEach(function (p, i) { var yy = y, X = M + i * pw; tx(p.h, X, yy, { s: 7.5, c: G }); yy += 5; cut(p.n, pw - 8, 10.5, 1).forEach(function (s) { tx(s, X, yy, { b: 1, s: 10.5 }); yy += 4.8; }); p.rows.filter(Boolean).forEach(function (q) { cut(q, pw - 8, 8.8).forEach(function (s) { tx(s, X, yy, { s: 8.8 }); yy += 4.3; }); }); y2 = Math.max(y2, yy); }); y = y2 + 3; }
    m.body.filter(Boolean).forEach(function (b) {
      if (b.h) { need(18); y += 2.5; tx(b.h, M, y, { b: 1, s: 10.5 }); y += 5.6; }
      else if (b.p) { var z = b.s ? 8.2 : 9, lh = b.s ? 4 : 4.4; cut(b.p, R - M, z).forEach(function (s) { need(lh); tx(s, M, y, { s: z, c: b.s ? G : K }); y += lh; }); y += 1.8; }
      else if (b.kv) { b.kv.forEach(function (x) { if (x[1] === "" || x[1] == null) return; var c = cut(x[1], R - M - 52, 9); need(c.length * 4.4 + 1.4); tx(x[0], M, y, { c: G }); c.forEach(function (s, i) { tx(s, M + 52, y + i * 4.4); }); y += c.length * 4.4 + 1.4; }); y += 1.6; }
      else if (b.big) { need(16); d.setFillColor(K); d.roundedRect(R - 92, y - 1, 92, 11, 1.5, 1.5, "F"); tx(b.big[0], R - 87.5, y + 6, { b: 1, s: 9.5, c: "#FFFFFF" }); tx(b.big[1], R - 4, y + 6.2, { a: "right", b: 1, s: 12, c: "#FFFFFF" }); y += 16; }
      else if (b.t) {
        var t = b.t, z2 = t.z || 8.6, sum = t.w.reduce(function (a, x) { return a + x; }, 0), X = [M], wd = t.w.map(function (w) { return w / sum * (R - M); }); wd.forEach(function (w, i) { X.push(X[i] + w); });
        var cell = function (s, i, yy, o) { var r = t.a && t.a.charAt(i) === "r"; o = o || {}; o.s = o.s || z2; if (r) o.a = "right"; tx(s, r ? X[i + 1] - (i === t.w.length - 1 ? 0 : 3) : X[i], yy, o); };
        var hd = function () { var hh = t.head.map(function (h, i) { return cut(h, wd[i] - 2, 7.4); }), mm = Math.max.apply(null, hh.map(function (x) { return x.length; })); hh.forEach(function (c, i) { c.forEach(function (s, q) { cell(s, i, y + (mm - c.length + q) * 3.3, { s: 7.4, c: G }); }); }); y += (mm - 1) * 3.3 + 2.2; line(y, K, .3); y += z2 * .5; };
        need(20); hd();
        t.rows.concat(t.sum ? [t.sum] : []).forEach(function (r, ri) { var S = t.sum && ri === t.rows.length, c = r.map(function (v, i) { return cut(v, wd[i] - 2, z2, S); }), n = Math.max.apply(null, c.map(function (x) { return x.length; })), h = n * z2 * .45; if (y + h + 2 > B) { d.addPage(); y = 20; hd(); } c.forEach(function (q, i) { q.forEach(function (s, z) { cell(s, i, y + z * z2 * .45, { b: S }); }); }); y += h - z2 * .45 + 1.7; line(y, S ? K : "", S ? .3 : .2); y += z2 * .47; }); y += 2.5;
      }
      else if (b.imgs && b.imgs.length) { var iw = (R - M - 9) / 4, ih = iw * .75; b.imgs.forEach(function (src, i) { if (i % 4 === 0) { if (i) y += ih + 3; need(ih + 3); } try { var p = d.getImageProperties(src), s = Math.min(iw / p.width, ih / p.height), w = p.width * s, h = p.height * s; d.setFillColor("#F3F4F5"); d.rect(M + (i % 4) * (iw + 3), y - 3, iw, ih, "F"); d.addImage(src, "JPEG", M + (i % 4) * (iw + 3) + (iw - w) / 2, y - 3 + (ih - h) / 2, w, h); } catch (e) {} }); y += ih + 4; }
      else if (b.sig) { need(34); y += 3; var sw = (R - M) / b.sig.length; b.sig.forEach(function (s, i) { var X0 = M + i * sw; tx(s.h, X0, y, { s: 7.5, c: G }); if (s.img) { try { var p = d.getImageProperties(s.img), q = Math.min((sw - 12) / p.width, 16 / p.height); d.addImage(s.img, "PNG", X0, y + 1.5, p.width * q, p.height * q); } catch (e) {} } d.setDrawColor(K); d.setLineWidth(.25); d.line(X0, y + 18.5, X0 + sw - 12, y + 18.5); tx(s.n || "", X0, y + 23, { b: 1, s: 9 }); if (s.d) tx(s.d, X0 + sw - 12, y + 23, { a: "right", s: 8.2, c: G }); }); y += 31; }
    });
    var P = d.getNumberOfPages();
    for (var p = 1; p <= P; p++) { d.setPage(p); line(H - 15); tx(m.foot || A.co().name, M, H - 10.2, { s: 7.6, c: G }); if (P > 1) tx(p + " / " + P, R, H - 10.2, { s: 7.6, c: G, a: "right" });
      if (m.demo) { d.saveGraphicsState(); d.setGState(new d.GState({ opacity: .12 })); d.setFont("M", "bold"); d.setFontSize(80); d.setTextColor("#FF6A2B"); d.text(A.tr(m.lang || "lv", "wSample"), W / 2, H / 2 + 26, { align: "center", angle: 33 }); d.restoreGraphicsState(); } }
    return d.output("blob");
  });
}
function html(m) {
  var row = function (a, t, x) { return "<tr>" + a.map(function (v, i) { return "<" + t + (x && x.a && x.a.charAt(i) === "r" ? ' class="r"' : "") + ">" + esc(v) + "</" + t + ">"; }).join("") + "</tr>"; };
  return (m.demo ? '<i class="wm">' + esc(A.tr(m.lang || "lv", "wSample")) + "</i>" : "") + '<header><svg viewBox="0 0 712 204"><use href="#logo"/></svg><div><h1>' + esc(m.title) + "</h1>" + (m.no ? "<b>" + esc(m.no) + "</b>" : "") + "</div></header>" +
    (m.meta && m.meta.length ? '<div class="p4">' + m.meta.map(function (x) { return "<div><small>" + esc(x[0]) + "</small><b>" + esc(x[1]) + "</b></div>"; }).join("") + "</div>" : "") + (m.parties ? '<div class="p2">' + m.parties.map(function (p) { return "<div><small>" + esc(p.h) + "</small><b>" + esc(p.n) + "</b>" + p.rows.filter(Boolean).map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("") + "</div>"; }).join("") + "</div>" : "") +
    m.body.filter(Boolean).map(function (b) {
      if (b.h) return "<h2>" + esc(b.h) + "</h2>"; if (b.p) return '<p class="' + (b.s ? "g" : "tx") + '">' + esc(b.p) + "</p>";
      if (b.kv) return '<div class="dl">' + b.kv.filter(function (x) { return x[1] !== "" && x[1] != null; }).map(function (x) { return "<p><small>" + esc(x[0]) + "</small><span>" + esc(x[1]) + "</span></p>"; }).join("") + "</div>";
      if (b.big) return '<div class="pt"><p class="big"><span>' + esc(b.big[0]) + "</span><span>" + esc(b.big[1]) + "</span></p></div>";
      if (b.t) { var s = b.t.w.reduce(function (a, x) { return a + x; }, 0); return '<table class="dt" style="font-size:' + (b.t.z || 8.6) + 'pt"><colgroup>' + b.t.w.map(function (w) { return '<col style="width:' + w / s * 100 + '%">'; }).join("") + "</colgroup><thead>" + row(b.t.head, "th", b.t) + "</thead><tbody>" + b.t.rows.map(function (r) { return row(r, "td", b.t); }).join("") + (b.t.sum ? row(b.t.sum, "td", b.t).replace("<tr>", '<tr class="sum">') : "") + "</tbody></table>"; }
      if (b.imgs) return '<div class="pi">' + b.imgs.map(function (x) { return '<img src="' + esc(x) + '" alt="">'; }).join("") + "</div>";
      if (b.sig) return '<div class="sg">' + b.sig.map(function (x) { return "<div><small>" + esc(x.h) + "</small><i>" + (x.img ? '<img src="' + esc(x.img) + '" alt="">' : "") + "</i><p><b>" + esc(x.n || "") + "</b><span>" + esc(x.d || "") + "</span></p></div>"; }).join("") + "</div>";
      return "";
    }).join("") + "<footer>" + esc(m.foot || A.co().name) + "</footer>";
}
function print(m) {
  var p = document.getElementById("print"), old = document.title, st = null;
  if (!p) { p = document.createElement("div"); p.id = "print"; document.body.appendChild(p); }
  p.innerHTML = html(m); if (m.land) { st = document.createElement("style"); st.textContent = "@page{size:A4 landscape;margin:12mm 14mm}"; document.head.appendChild(st); }
  document.title = m.file;
  var end = function () { removeEventListener("afterprint", end); document.title = old; if (st) st.remove(); }; addEventListener("afterprint", end);
  setTimeout(function () { window.print(); }, 80);
}
function down(m) { return pdf(m).then(function (b) { A.save2(b, m.file + ".pdf"); A.toast(A.T("vSaved")); }).catch(function (e) { console.error(e); A.toast(A.T("ePdf")); }); }
function send(m) {
  return pdf(m).then(function (b) {
    var f; try { f = new File([b], m.file + ".pdf", { type: "application/pdf" }); } catch (e) {}
    if (!f || !navigator.canShare || !navigator.canShare({ files: [f] })) { A.save2(b, m.file + ".pdf"); return A.toast(A.T("vSaved")); }
    return navigator.share({ files: [f], title: m.title }).catch(function (e) { if (e && e.name !== "AbortError") { A.save2(b, m.file + ".pdf"); A.toast(A.T("vSaved")); } });
  }).catch(function (e) { console.error(e); A.toast(A.T("ePdf")); });
}
return { pdf: pdf, print: print, down: down, send: send };
};
