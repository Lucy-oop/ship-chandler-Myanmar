/* ShipChandler Myanmar — CMS content loader
   Reads content/*.json (edited in /admin) and fills the page.
   If the files can't be loaded (e.g. the page was opened straight from disk),
   the HTML's built-in content stays as it is. */
(() => {
  const ICONS = ["cup", "leaf", "candy", "soap", "box"];
  const COLORS = ["c1", "c2", "c3", "c4"];
  let site = null;
  let catalog = null;

  const lang = () => document.documentElement.lang || "en";
  /* field_en / field_my / field_ja, falling back to English */
  const pick = (obj, key) => (obj && (obj[`${key}_${lang()}`] || obj[`${key}_en`])) || "";
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  /* only allow site-relative paths or http(s) URLs as image sources */
  const safeSrc = s => (typeof s === "string" && /^(https?:\/\/|[\w./-])/.test(s) && !/^\s*javascript:/i.test(s) ? s.replace(/^\//, "") : "");

  const load = path => fetch(path, { cache: "no-cache" }).then(r => (r.ok ? r.json() : null)).catch(() => null);

  /* ---------- Site settings: photos + contact ---------- */
  function applySite() {
    if (!site) return;
    const photos = site.photos || {};
    document.querySelectorAll("[data-cms-img]").forEach(img => {
      const src = safeSrc(photos[img.dataset.cmsImg]);
      if (src && img.getAttribute("src") !== src) img.src = src;
    });

    const c = site.contact || {};
    if (c.email) {
      document.querySelectorAll("[data-cms-email]").forEach(a => {
        a.href = `mailto:${c.email}`;
        a.textContent = c.email;
      });
    }
    if (c.facebook_url && /^https:\/\/(www\.)?facebook\.com\//.test(c.facebook_url)) {
      const label = c.facebook_url.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "");
      document.querySelectorAll("[data-cms-facebook]").forEach(a => {
        a.href = c.facebook_url;
        if (a.hasAttribute("data-cms-facebook-text")) a.textContent = label;
      });
      document.querySelectorAll("[data-cms-facebook-label]").forEach(el => (el.textContent = label));
      const fb = document.querySelector(".fb-embed iframe");
      if (fb) {
        const enc = encodeURIComponent(c.facebook_url);
        const swap = s => s.replace(/href=[^&]*/, `href=${enc}`);
        fb.dataset.src = swap(fb.dataset.src);
        if (fb.src && !fb.src.includes(enc)) fb.src = swap(fb.src);
      }
    }
    const addr = pick(c, "address");
    if (addr) document.querySelectorAll("[data-cms-address]").forEach(el => (el.textContent = addr));
  }

  /* ---------- Products page ---------- */
  function renderCatalog() {
    const root = document.getElementById("catalog");
    if (!root || !catalog || !Array.isArray(catalog.categories)) return;

    root.innerHTML = catalog.categories.map((cat, i) => {
      const icon = ICONS.includes(cat.icon) ? cat.icon : "box";
      const color = COLORS.includes(cat.color) ? cat.color : COLORS[i % 4];
      const summary = pick(cat, "summary");
      const items = (cat.products || []).map(p => {
        const src = safeSrc(p.image);
        const name = pick(p, "name");
        const note = pick(p, "note");
        return `<figure class="pitem">
          <div class="pimg"><svg><use href="#i-${icon}"/></svg>${src ? `<img src="${esc(src)}" alt="${esc(name)}" loading="lazy" onerror="this.remove()">` : ""}</div>
          <figcaption><strong>${esc(name)}</strong>${note ? `<span>${esc(note)}</span>` : ""}</figcaption>
        </figure>`;
      }).join("");
      return `<article class="pcat ${color} reveal">
        <div class="pcat-head">
          <span class="pcat-ico"><svg><use href="#i-${icon}"/></svg></span>
          <div><span class="pcat-num">${String(i + 1).padStart(2, "0")}</span><h2>${esc(pick(cat, "title"))}</h2>${summary ? `<p class="pcat-items">${esc(summary)}</p>` : ""}</div>
        </div>
        ${items ? `<div class="pgrid">${items}</div>` : ""}
      </article>`;
    }).join("");

    root.querySelectorAll(".reveal").forEach((el, i) => el.style.setProperty("--d", `${Math.min(i, 4) * 0.08}s`));
    if (window.scmReveal) window.scmReveal(root.querySelectorAll(".reveal"));
    else root.querySelectorAll(".reveal").forEach(el => el.classList.add("in"));
  }

  function applyAll() { applySite(); renderCatalog(); }

  /* re-apply after every language switch (i18n.js fires this) */
  document.addEventListener("langchange", applyAll);

  const wantsCatalog = () => !!document.getElementById("catalog");
  Promise.all([
    load("content/site.json"),
    wantsCatalog() ? load("content/products.json") : Promise.resolve(null),
  ]).then(([s, p]) => {
    site = s;
    catalog = p;
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", applyAll);
    else applyAll();
  });
})();
