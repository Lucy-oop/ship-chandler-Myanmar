/* ShipChandler Myanmar — page behaviour */
const ORDER_EMAIL = "shipchandlermyanmar@gmail.com";

document.addEventListener("DOMContentLoaded", () => {
  /* Language */
  applyLang(getSavedLang());
  document.querySelectorAll(".lang button").forEach(b =>
    b.addEventListener("click", () => applyLang(b.dataset.lang))
  );

  /* Mobile menu */
  const menuBtn = document.querySelector(".menu-btn");
  const links = document.querySelector(".nav-links");
  menuBtn?.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
  });
  links?.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    links.classList.remove("open");
    menuBtn?.setAttribute("aria-expanded", "false");
  }));

  /* Header shadow on scroll */
  const header = document.querySelector(".site-header");
  const onScroll = () => header.classList.toggle("scrolled", scrollY > 8);
  onScroll();
  addEventListener("scroll", onScroll, { passive: true });

  /* Highlight current section in the nav */
  const navMap = new Map([...document.querySelectorAll('.nav-links a[href^="#"]')].map(a => [a.getAttribute("href").slice(1), a]));
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        navMap.forEach(a => a.classList.remove("current"));
        navMap.get(e.target.id)?.classList.add("current");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    navMap.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });

    /* Stagger sibling reveals (port cards, journey, product categories) */
    document.querySelectorAll(".port-grid, .journey, #catalog").forEach(group => {
      [...group.children].filter(el => el.classList.contains("reveal"))
        .forEach((el, i) => el.style.setProperty("--d", `${Math.min(i, 5) * 0.1}s`));
    });
    document.querySelectorAll(".journey-item").forEach((el, i) => {
      el.classList.add("reveal", "zoom");
      el.style.setProperty("--d", `${i * 0.12}s`);
    });

    /* Gentle reveal */
    const rev = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); rev.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".reveal").forEach(el => rev.observe(el));
    /* used by js/cms.js for content it renders after load */
    window.scmReveal = els => els.forEach(el => rev.observe(el));
  } else {
    document.querySelectorAll(".reveal").forEach(el => el.classList.add("in"));
  }

  /* Product photos: show the photo if the file exists, otherwise keep the icon */
  document.querySelectorAll(".cat-visual img, .pslot img").forEach(img => {
    const miss = () => img.classList.add("missing");
    if (img.complete && img.naturalWidth === 0) miss();
    img.addEventListener("error", miss);
  });


  /* Facebook page embed: size it to its container (Facebook allows 180–500px) */
  /* The embed box stretches to match the form's height, so read its size after layout. */
  const fb = document.querySelector(".fb-embed iframe");
  if (fb) {
    let last = "";
    const sizeFb = () => {
      const box = fb.parentElement;
      const w = Math.max(180, Math.min(500, Math.floor(box.clientWidth)));
      const h = Math.max(300, Math.floor(box.clientHeight));
      const key = `${w}x${h}`;
      if (key === last) return;
      last = key;
      fb.width = w;
      fb.height = h;
      fb.src = fb.dataset.src.replace("{w}", w).replace("height=520", `height=${h}`);
    };
    requestAnimationFrame(sizeFb);
    let t;
    addEventListener("resize", () => { clearTimeout(t); t = setTimeout(sizeFb, 400); });
  }

  /* Year */
  document.querySelectorAll(".year").forEach(el => (el.textContent = new Date().getFullYear()));

  /* Request form
     - backend set in js/config.js → POST JSON to {apiBase}/supply-requests (see docs/CMS-API.md)
     - otherwise → email via FormSubmit (no backend) */
  const API = ((window.SCM_CONFIG && window.SCM_CONFIG.apiBase) || "").replace(/\/+$/, "");
  const form = document.getElementById("supply-form");
  if (form) {
    const status = document.getElementById("form-status");
    const btn = form.querySelector('button[type="submit"]');
    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      btn.disabled = true;
      btn.textContent = t("f.sending");
      status.className = "status";

      const data = new FormData(form);
      try {
        let res, json;
        if (API) {
          if (data.get("_honey")) throw new Error("spam"); // bots fill the hidden field
          res = await fetch(`${API}/supply-requests`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({
              contact_name: data.get("Contact Person Name") || "",
              ship_name: data.get("Ship Name") || "",
              ship_email: data.get("email") || "",
              port: data.get("Desired Port") || "",
              eta: data.get("ETA to Port") || "",
              details: data.get("Order Request Detail") || "",
              lang: document.documentElement.lang || "en"
            })
          });
          json = await res.json().catch(() => ({}));
          if (!res.ok || json.ok === false) throw new Error(json.message || "failed");
        } else {
          data.append("_subject", `Supply Request — ${data.get("Ship Name")} @ ${data.get("Desired Port")}`);
          res = await fetch(`https://formsubmit.co/ajax/${ORDER_EMAIL}`, {
            method: "POST", headers: { Accept: "application/json" }, body: data
          });
          json = await res.json().catch(() => ({}));
          if (!res.ok || String(json.success) === "false") throw new Error(json.message || "failed");
        }
        status.className = "status ok";
        status.textContent = t("f.ok");
        form.reset();
      } catch (err) {
        status.className = "status err";
        status.textContent = t("f.err");
      } finally {
        btn.disabled = false;
        btn.textContent = t("f.send");
      }
    });
  }
});
