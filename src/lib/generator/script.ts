export const ANCHOR_GUARD_MARK = "data-devinspo-anchor-guard";

/**
 * Inline script that keeps in-page fragment links inside the current document.
 *
 * Inside a sandboxed `srcdoc` iframe the document base URL is inherited from the
 * parent page, so a plain `<a href="#harga">` would navigate the iframe to the
 * parent URL (e.g. the editor itself) instead of scrolling. Intercepting those
 * clicks keeps the preview on the generated page, adds smooth scrolling, and
 * closes the mobile menu when a link is tapped.
 */
export const ANCHOR_GUARD_SCRIPT = `<script ${ANCHOR_GUARD_MARK}>
(function () {
  document.addEventListener("click", function (event) {
    var el = event.target;
    var anchor = el && el.closest ? el.closest('a[href]') : null;
    if (!anchor) return;
    var href = anchor.getAttribute("href") || "";
    if (href.charAt(0) !== "#") return;
    event.preventDefault();
    var menu = anchor.closest("details");
    if (menu) menu.removeAttribute("open");
    var target = href.length > 1 ? document.getElementById(href.slice(1)) : null;
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });
})();
</script>`;

export const D3_INTERACT_MARK = "data-devinspo-3d-interact";

/**
 * Pointer-driven depth for the 3D style: cards tilt toward the cursor while the
 * floating backdrop layers shift with subtle parallax. CSS-only hover tilt keeps
 * the page alive even when JavaScript is unavailable.
 */
export const D3_INTERACT_SCRIPT = `<script ${D3_INTERACT_MARK}>
(function () {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var tilts = Array.prototype.slice.call(document.querySelectorAll(".d3-tilt"));
  var layers = Array.prototype.slice.call(document.querySelectorAll(".d3-parallax[data-depth-layer]"));
  if (!tilts.length && !layers.length) return;

  var raf = 0;
  var pointerX = 0;
  var pointerY = 0;
  var width = window.innerWidth || 1;
  var height = window.innerHeight || 1;
  function applyParallax() {
    raf = 0;
    var nx = (pointerX / width - 0.5) * -2;
    var ny = (pointerY / height - 0.5) * -2;
    for (var i = 0; i < layers.length; i++) {
      var depth = parseFloat(layers[i].getAttribute("data-depth-layer")) || 1;
      layers[i].style.setProperty("--px", (nx * depth * 10).toFixed(1) + "px");
      layers[i].style.setProperty("--py", (ny * depth * 10).toFixed(1) + "px");
    }
  }
  window.addEventListener("pointermove", function (event) {
    if (event.pointerType === "touch") return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (!raf) raf = window.requestAnimationFrame(applyParallax);
  }, { passive: true });
  window.addEventListener("resize", function () {
    width = window.innerWidth || 1;
    height = window.innerHeight || 1;
  }, { passive: true });

  tilts.forEach(function (card) {
    var frame = 0;
    var last = null;
    function reset() {
      frame = 0;
      last = null;
      card.style.transform = "";
      card.style.removeProperty("--mx");
      card.style.removeProperty("--my");
    }
    card.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch") return;
      last = event;
      if (frame) return;
      frame = window.requestAnimationFrame(function () {
        frame = 0;
        if (!last) return;
        var rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var x = (last.clientX - rect.left) / rect.width;
        var y = (last.clientY - rect.top) / rect.height;
        var rx = (0.5 - y) * 10;
        var ry = (x - 0.5) * 12;
        card.style.transform = "perspective(900px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) translateY(-4px)";
        card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      });
    });
    card.addEventListener("pointerleave", reset);
    card.addEventListener("pointercancel", reset);
  });
})();
</script>`;

/**
 * Make sure a generated HTML document contains the anchor guard. Local templates
 * already include it; AI responses are patched at preview time without touching
 * the code the user copies or downloads.
 */
export function injectPreviewGuards(html: string): string {
  if (!html || html.includes(ANCHOR_GUARD_MARK)) return html;
  const lower = html.toLowerCase();
  const bodyClose = lower.lastIndexOf("</body>");
  if (bodyClose === -1) return `${html}\n${ANCHOR_GUARD_SCRIPT}`;
  return `${html.slice(0, bodyClose)}${ANCHOR_GUARD_SCRIPT}\n${html.slice(bodyClose)}`;
}
