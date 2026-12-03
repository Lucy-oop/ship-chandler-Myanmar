/* ShipChandler Myanmar — CMS content loader
   Loads content from the backend API (js/config.js → apiBase) or, while that
   is empty, from the mock files in content/*.json. Response formats:
   docs/CMS-API.md.

   Every piece is optional: if a request fails, the page keeps the content
   that is written in the HTML / js/i18n.js. */
(() => {
  const API = ((window.SCM_CONFIG && window.SCM_CONFIG.apiBase) || "").replace(/\/+$/, "");
  const ICONS = ["cup", "leaf", "candy", "soap", "box"];
  const COLORS = ["c1", "c2", "c3", "c4"];
  const data = { site: null, products: null, ports: null };

  /* ---------- helpers ---------- */
  const url = name => (API ? `${API}/${name}` : `content/${name}.json`);
  const load = name =>
    fetch(url(name), { cache: "no-cache", headers: { Accept: "application/json" } })
      .then(r => (r.ok ? r.json() : null))
      .catch(() => null);

  const lang = () => document.documentElement.lang || "en";
  /* field_en / field_my / field_ja, falling back to English */
  const pick = (obj, key) => (obj && (obj[`${key}_${lang()}`] || obj[`${key}_en`])) || "";
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  /* images: https URLs from the backend, or paths relative to the site root */
  const safeSrc = s => {
    if (typeof s !== "string" || !s.trim()) return "";
    s = s.trim();
    if (/^https?:\/\//i.test(s)) return s;
    if (/^[a-z][a-z0-9+.-]*:/i.test(s) || s.startsWith("//")) return ""; // javascript:, data:, protocol-relative…
    return s.replace(/^\/+/, "");
  };
  const safeHref = s => {
    if (typeof s !== "string") return "";
    s = s.trim();
    if (/^(https?:|mailto:)/i.test(s)) return s;
    return /^[a-z][a-z0-9+.-]*:/i.test(s) || s.startsWith("//") ? "" : s;
  };

  /* Text overrides may contain a little HTML (<b>, <a>, <br>, <span class="hl">).
     Everything else is stripped so admin-entered text can't run scripts. */
  function cleanHtml(html) {
    const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) return;
        if (n.nodeType !== 1) return n.remove();
        const tag = n.tagName.toLowerCase();
        if (["script", "style", "template", "iframe", "object", "noscript"].includes(tag)) return n.remove();
        if (!["b", "strong", "i", "em", "br", "a", "span"].includes(tag)) {
          walk(n);
          n.replaceWith(...n.childNodes);
          return;
        }
        [...n.attributes].forEach(a => {
          const keep = (tag === "a" && a.name === "href" && safeHref(a.value)) || (tag === "span" && a.name === "class" && a.value === "hl");
          if (!keep) n.removeAttribute(a.name);
        });
        walk(n);
      });
    };
    const root = doc.body.firstChild;
    walk(root);
    return root.innerHTML;
  }

  /* ---------- texts: merge overrides into the built-in translations ---------- */
  function mergeTexts(texts) {
    if (!texts || typeof I18N === "undefined") return false;
    let changed = false;
    Object.keys(I18N).forEach(l => {
      const o = texts[l];
      if (!o || typeof o !== "object") return;
      Object.entries(o).forEach(([k, v]) => {
        if (typeof v === "string" && v.trim()) { I18N[l][k] = cleanHtml(v); changed = true; }
      });
    });
    return changed;
  }

  /* ---------- site: photos + contact ---------- */
  function applySite() {
    const site = data.site;
    if (!site) return;
    const photos = site.photos || {};
    document.querySelectorAll("[data-cms-img]").forEach(img => {
      const src = safeSrc(photos[img.dataset.cmsImg]);
      if (src && img.getAttribute("src") !== src) img.src = src;
    });

    const c = site.contact || {};
    if (c.email && /^[^\s@<>"]+@[^\s@<>"]+$/.test(c.email)) {
      document.querySelectorAll("[data-cms-email]").forEach(a => {
        a.href = `mailto:${c.email}`;
        a.textContent = c.email;
      });
    }
    if (c.facebook_url && /^https:\/\/(www\.|m\.)?facebook\.com\//i.test(c.facebook_url)) {
      const label = c.facebook_url.replace(/^https:\/\/(www\.|m\.)?/i, "").replace(/\/$/, "");
      document.querySelectorAll("[data-cms-facebook]").forEach(a => {
        a.href = c.facebook_url;
        if (a.hasAttribute("data-cms-facebook-text")) a.textContent = label;
      });
      document.querySelectorAll("[data-cms-facebook-label]").forEach(el => (el.textContent = label));
      const fb = document.querySelector(".fb-embed iframe");
      if (fb) {
        const swap = s => s.replace(/href=[^&]*/, `href=${encodeURIComponent(c.facebook_url)}`);
        fb.dataset.src = swap(fb.dataset.src);
        if (fb.getAttribute("src")) fb.src = swap(fb.src);
      }
    }
    const addr = pick(c, "address");
    if (addr) document.querySelectorAll("[data-cms-address]").forEach(el => (el.textContent = addr));
  }

  /* ---------- products page ---------- */
  function renderProducts() {
    const root = document.getElementById("catalog");
    const cats = data.products && data.products.categories;
    if (!root || !Array.isArray(cats)) return;

    root.innerHTML = cats.map((cat, i) => {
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
    reveal(root.querySelectorAll(".reveal"));
  }

  /* ---------- home page: Asian ports ---------- */
  function renderPorts() {
    const grid = document.getElementById("ports-grid");
    const d = data.ports;
    if (!grid || !d) return;

    if (Array.isArray(d.ports)) {
      grid.innerHTML = d.ports.map(p => {
        const flag = safeSrc(p.flag);
        return `<article class="port reveal">
          <div class="port-top">${flag ? `<img src="${esc(flag)}" alt="">` : ""}<h3>${esc(pick(p, "country"))}</h3></div>
          <div class="where"><svg viewBox="0 0 24 24"><use href="#i-pin"/></svg><span>${esc(pick(p, "city"))}</span></div>
        </article>`;
      }).join("");
      reveal(grid.querySelectorAll(".reveal"));
    }

    const also = document.getElementById("ports-also");
    if (also && Array.isArray(d.also)) {
      also.querySelectorAll(".pill").forEach(el => el.remove());
      also.hidden = d.also.length === 0;
      also.insertAdjacentHTML("beforeend", d.also.map(p => {
        const flag = safeSrc(p.flag);
        return `<span class="pill">${flag ? `<img src="${esc(flag)}" alt="">` : ""}<span>${esc(pick(p, "name"))}</span></span>`;
      }).join(""));
    }
  }

  function reveal(els) {
    els.forEach((el, i) => el.style.setProperty("--d", `${Math.min(i, 5) * 0.08}s`));
    if (window.scmReveal) window.scmReveal(els);
    else els.forEach(el => el.classList.add("in"));
  }

  function applyAll() { applySite(); renderProducts(); renderPorts(); }

  /* re-apply after every language switch (fired by applyLang in i18n.js) */
  document.addEventListener("langchange", applyAll);

  const has = id => !!document.getElementById(id);
  const ready = new Promise(res => (document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", res) : res()));

  Promise.all([
    load("site"),
    load("texts"),
    ready.then(() => (has("catalog") ? load("products") : null)),
    ready.then(() => (has("ports-grid") ? load("ports") : null)),
  ]).then(([site, texts, products, ports]) => {
    Object.assign(data, { site, products, ports });
    /* applyLang re-renders every data-i18n text and then fires "langchange" → applyAll */
    if (mergeTexts(texts) && typeof applyLang === "function") applyLang(lang());
    else applyAll();
  });
})();
