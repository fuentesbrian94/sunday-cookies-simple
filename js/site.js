(function () {
  "use strict";
  var cfg = window.SUNDAY_COOKIES_CONFIG || {};
  var STD = Number(cfg.priceStandard) || 2.75;
  var BULK = Number(cfg.priceBulk) || 2.5;
  var BULK_MIN = Number(cfg.bulkMinimum) || 13;
  var MAX = Number(cfg.maxQuantity) || 240;

  function isPlaceholder(v) { return !v || /^\s*\[.*\]\s*$/.test(v); }
  function money(n) { return "$" + n.toFixed(2); }
  function unitPrice(q) { return q >= BULK_MIN ? BULK : STD; }
  function clamp(q) { q = parseInt(q, 10); if (isNaN(q) || q < 1) q = 1; if (q > MAX) q = MAX; return q; }
  function $(id) { return document.getElementById(id); }

  /* Sunday choices */
  var sunday = $("sunday");
  function fmt(d) { return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }); }
  if (sunday) {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var next = new Date(today);
    next.setDate(today.getDate() + ((7 - today.getDay()) % 7));
    for (var i = 0; i < 8; i++) {
      var d = new Date(next); d.setDate(next.getDate() + i * 7);
      var o = document.createElement("option");
      var m = String(d.getMonth() + 1).padStart(2, "0"), day = String(d.getDate()).padStart(2, "0");
      o.value = d.getFullYear() + "-" + m + "-" + day;
      o.textContent = fmt(d) + (i === 0 && today.getDay() === 0 ? " (today)" : "");
      sunday.appendChild(o);
    }
  }
  function sundayLabel() {
    if (!sunday || !sunday.value) return "a Sunday";
    var p = sunday.value.split("-");
    return fmt(new Date(+p[0], +p[1] - 1, +p[2]));
  }

  /* Quantity + live total */
  var qtyInput = $("qty"), minus = $("qty-minus"), plus = $("qty-plus");
  var qty = 12;
  function render() {
    var unit = unitPrice(qty);
    qtyInput.value = qty;
    minus.disabled = qty <= 1;
    plus.disabled = qty >= MAX;
    $("unit").textContent = qty + (qty === 1 ? " cookie" : " cookies") + " · " + money(unit) + " each";
    $("total").textContent = money(Math.round(unit * qty * 100) / 100);
    var note = $("tier-note");
    if (qty >= BULK_MIN) {
      note.textContent = "Dozen-plus price applied: " + money(BULK) + " per cookie.";
      note.classList.add("deal");
    } else {
      note.textContent = qty === 12
        ? "Order 13 and pay " + money(BULK) + " each: " + money(BULK_MIN * BULK) + ", less than a dozen."
        : "Order " + BULK_MIN + " or more and pay " + money(BULK) + " each.";
      note.classList.remove("deal");
    }
  }
  minus.addEventListener("click", function () { qty = clamp(qty - 1); render(); });
  plus.addEventListener("click", function () { qty = clamp(qty + 1); render(); });
  qtyInput.addEventListener("input", function () {
    var v = parseInt(qtyInput.value, 10);
    if (!isNaN(v) && v >= 1) { qty = Math.min(v, MAX); var keep = qtyInput.value; render(); qtyInput.value = keep; }
  });
  qtyInput.addEventListener("change", function () { qty = clamp(qtyInput.value); render(); });
  qtyInput.addEventListener("blur", function () { qty = clamp(qtyInput.value); render(); });
  render();

  /* Order request */
  var status = $("status"), preview = $("preview"), previewText = $("preview-text");
  function setStatus(msg, kind) { status.hidden = false; status.textContent = msg; status.className = "status " + kind; }
  function showPreview(text) { preview.hidden = false; previewText.value = text; }
  function message() {
    var lines = [
      "Hi " + (cfg.businessName || "Sunday Cookies") + ",",
      "",
      "I'd like to order chocolate chip cookies for Sunday pickup.",
      "",
      "Name: " + $("name").value.trim(),
      "Quantity: " + qty + (qty === 1 ? " cookie" : " cookies"),
      "Price: " + money(unitPrice(qty)) + " each",
      "Estimated total: " + money(unitPrice(qty) * qty),
      "Pickup: " + sundayLabel() + " (Sunday pickup only)",
      "",
      "Thank you!"
    ];
    return lines.join("\n");
  }
  function valid() {
    qty = clamp(qtyInput.value); render();
    if (!$("name").value.trim()) { setStatus("Please add your name so we know who the order is for.", "err"); $("name").focus(); return false; }
    return true;
  }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (res, rej) { try { showPreview(text); previewText.select(); document.execCommand("copy") ? res() : rej(); } catch (e) { rej(e); } });
  }
  $("order-form").addEventListener("submit", function (e) { e.preventDefault(); });

  $("order-sms").addEventListener("click", function () {
    if (!valid()) return;
    var msg = message();
    if (isPlaceholder(cfg.orderPhone)) { showPreview(msg); setStatus("Text ordering isn't set up yet. Your order request is below. Copy it and send it to us.", "err"); return; }
    var phone = String(cfg.orderPhone).replace(/[^\d+]/g, "");
    var isiOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    window.location.href = "sms:" + phone + (isiOS ? "&" : "?") + "body=" + encodeURIComponent(msg);
    showPreview(msg); setStatus("Opening your messages app. Review your order and press send.", "ok");
  });
  $("order-email").addEventListener("click", function () {
    if (!valid()) return;
    var msg = message();
    if (isPlaceholder(cfg.orderEmail)) { showPreview(msg); setStatus("Email ordering isn't set up yet. Your order request is below. Copy it and send it to us.", "err"); return; }
    var subject = "Sunday Cookies order: " + qty + " chocolate chip cookies for " + sundayLabel();
    window.location.href = "mailto:" + cfg.orderEmail + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(msg);
    showPreview(msg); setStatus("Opening your email app. Review your order and press send.", "ok");
  });
  $("order-copy").addEventListener("click", function () {
    if (!valid()) return;
    var msg = message(); showPreview(msg);
    copy(msg).then(function () { setStatus("Order request copied. Paste it into a text or email to us.", "ok"); },
                   function () { setStatus("Your order request is below. Select it and copy it.", "ok"); });
  });
})();
