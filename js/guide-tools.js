/* Homeowner tools: fix-a-quote (home), what-to-ask message (checklist), rooms carried into the form (prices). */
(function () {
  "use strict";
  function all(q, r) { return [].slice.call((r || document).querySelectorAll(q)); }
  var pq = document.getElementById("read-a-quote");
  if (pq) {
    var bs = all("li button", pq), n = pq.querySelector(".pq-n"), m = document.getElementById("home-est-m"), line = "Please write my quote line by line: rooms, prep, products, coats, payment and warranty.";
    var set = function (b, y) { b.setAttribute("aria-pressed", String(y)); };
    var tell = function () {
      var k = bs.filter(function (b) { return b.getAttribute("aria-pressed") === "true"; }).length;
      n.textContent = k + " of 6 lines made clear";
    };
    bs.forEach(function (b) { b.addEventListener("click", function () { set(b, b.getAttribute("aria-pressed") !== "true"); tell(); }); });
    pq.querySelector('a[href="#estimate"]').addEventListener("click", function () { if (m && m.value.indexOf(line) < 0) { m.value = (m.value ? m.value + "\n" : "") + line; } });
    pq.querySelector(".pq-all").addEventListener("click", function () { bs.forEach(function (b, i) { setTimeout(function () { set(b, true); tell(); }, i * 130); }); });
  }
  var box = document.getElementById("ck-missing");
  if (box) {
    var col = 0, out = document.getElementById("ckq-t"), tabs = all("[data-c]", box), st = box.querySelector(".ckq-s");
    var nameOf = function (i) { return document.querySelector('.ck input[data-name="' + i + '"]').value.trim(); };
    var draw = function () {
      tabs.forEach(function (t, i) { t.textContent = nameOf(i) || "Painter " + (i + 1); t.setAttribute("aria-pressed", String(i === col)); });
      var miss = all('.ck input[type=checkbox][data-col="' + col + '"]').filter(function (c) { return !c.checked; }).map(function (c) { return "- " + c.closest("tr").cells[0].textContent.trim(); });
      out.value = miss.length ? "Hi" + (nameOf(col) ? " " + nameOf(col) : "") + ", before I sign, can you help me close these out?\n\n" + miss.join("\n") + "\n\nThank you." : "Every box is checked. Nothing left to ask.";
      st.textContent = miss.length ? miss.length + " still open" : "All 16 checked";
    };
    tabs.forEach(function (t) { t.addEventListener("click", function () { col = +t.getAttribute("data-c"); draw(); }); });
    all(".ck input").forEach(function (i) { i.addEventListener("input", draw); i.addEventListener("change", function () { if (i.dataset.col) { col = +i.dataset.col; } draw(); }); });
    document.getElementById("ck-clear").addEventListener("click", function () { setTimeout(draw, 0); });
    document.getElementById("ckq-copy").addEventListener("click", function () {
      var ok = function () { st.textContent = "Copied. Paste it into a text or email."; }, old = function () { out.focus(); out.select(); try { if (document.execCommand("copy")) { ok(); return; } } catch (e) { /* fall through */ } st.textContent = "Press and hold the message to copy it."; };
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(out.value).then(ok, old); } else { old(); }
    });
    setTimeout(draw, 0);
  }
  var send = document.getElementById("calc-send"), q = document.getElementById("qe-m"), was = "";
  if (send && q) {
    send.addEventListener("click", function () {
      var t = all("#rooms .rrow").map(function (r) {
        var v = function (c) { return r.querySelector(c).value; }, x = [["oc", "ceiling"], ["ot", "texture, height or detailed trim"], ["op", "heavy prep"]].filter(function (o) { return r.querySelector("." + o[0]).checked; }).map(function (o) { return o[1]; });
        return v(".rn") + ": " + v(".rl") + " x " + v(".rw") + " ft, " + v(".rh") + " ft ceiling" + (x.length ? " (" + x.join(", ") + ")" : "");
      }).join("\n");
      if (was && q.value.indexOf(was) > -1) { q.value = q.value.replace(was, t); } else { q.value = (q.value ? q.value + "\n" : "") + t; } was = t;
    });
  }
})();
