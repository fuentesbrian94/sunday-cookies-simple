/* =====================================================================
   SUNDAY COOKIES — SITE SETTINGS
   This is the ONE place to edit contact details.
   Replace the values in [BRACKETS] with the real ones, then save.
   If a value is left as a [PLACEHOLDER] or empty, that button shows the order request so the customer can copy it.
   ===================================================================== */
window.SUNDAY_COOKIES_CONFIG = {
  businessName: "Sunday Cookies",

  // Where order requests should go:
  orderEmail: "[YOUR EMAIL]",      // e.g. "orders@example.com"
  orderPhone: "[YOUR PHONE]",      // e.g. "+12145550123" (used for text-message orders)

  // Pickup details (shown in the order message / confirmed with each customer):
  pickupArea: "Dallas, Texas",
  pickupAddress: "[PICKUP ADDRESS]",
  pickupWindow: "[SUNDAY PICKUP HOURS]",

  // Pricing (per cookie, in dollars)
  priceStandard: 2.75,   // 1 to 12 cookies
  priceBulk: 2.50,       // 13 or more cookies ("more than a dozen")
  bulkMinimum: 13,

  maxQuantity: 240
};
