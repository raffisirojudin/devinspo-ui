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
