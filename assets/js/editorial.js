/* Editorial redesign: motion and interaction for pages on the new design (Home first). Plain JavaScript, no libraries.
   Works alongside main.js, which still runs the header, menus, page transitions, beaver cursor trail, logo colours on
   hover, the recruiting countdown and the rest. Everything here is skipped or simplified for visitors who prefer
   reduced motion, and hover-only touches run only with a mouse or trackpad. See README, "The editorial redesign". */
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Headlines rise in word by word as they come into view ---------- */
  if (!reduce) {
    document.documentElement.classList.add("ed-motion");
    const heads = [...document.querySelectorAll(".ed-xl, .ed-l, .ed-m")];
    heads.forEach((el) => {
      let i = 0;
      const wrap = (node) => {
        const w = document.createElement("span"); w.className = "w";
        const wi = document.createElement("span"); wi.className = "wi"; wi.style.setProperty("--i", i++);
        w.append(wi); wi.append(node); return w;
      };
      const walk = (parent) => {
        [...parent.childNodes].forEach((n) => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach((part) => {
              if (part) frag.append(/^\s+$/.test(part) ? part : wrap(document.createTextNode(part)));
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1 && n.classList.contains("sr-only")) {
            return;   // screen-reader text stays as it is
          } else if (n.nodeType === 1 && (n.classList.contains("brush") || n.classList.contains("badge"))) {
            const spot = document.createComment(""); n.replaceWith(spot); spot.replaceWith(wrap(n));   // keep these whole
          } else if (n.nodeType === 1 && n.tagName !== "BR") {
            walk(n);
          }
        });
      };
      walk(el);
      el.classList.add("ed-split");
    });
    const show = (h) => h.classList.add("is-in");
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    heads.forEach((h) => io.observe(h));
    // Safety net for browsers that never report: reveal whatever is on or above the screen
    const check = () => heads.forEach((h) => { if (!h.classList.contains("is-in") && h.getBoundingClientRect().top < innerHeight * 0.94) show(h); });
    setTimeout(check, 1400);
    addEventListener("scroll", check, { passive: true });
  }

  /* ---------- Hero pause button: stops the rotating sector and the logo swap (main.js checks for .is-paused) ---------- */
  const pauseHero = document.querySelector("[data-ed-pause-hero]");
  if (pauseHero) {
    if (reduce) pauseHero.hidden = true;   // nothing moves then
    pauseHero.addEventListener("click", () => {
      const on = pauseHero.getAttribute("aria-pressed") !== "true";
      pauseHero.setAttribute("aria-pressed", String(on));
      pauseHero.setAttribute("aria-label", on ? "Play the rotating sectors and logos" : "Pause the rotating sectors and logos");
      pauseHero.closest("section")?.classList.toggle("is-paused", on);
    });
  }

  /* ---------- Alumni logos: a pause button for the drifting rows ---------- */
  document.querySelectorAll("[data-ed-pause-logos]").forEach((b) => b.addEventListener("click", () => {
    const rows = document.querySelector(".logo-rows");
    const on = rows.classList.toggle("is-paused");
    b.setAttribute("aria-pressed", String(on));
    b.setAttribute("aria-label", on ? "Play the alumni logos" : "Pause the alumni logos");
  }));

  /* ---------- A "Read the case" tag follows the beaver cursor over case photos ---------- */
  if (fine && !reduce) {
    const tag = document.createElement("span");
    tag.className = "ed-cursor-tag"; tag.setAttribute("aria-hidden", "true");
    document.body.append(tag);
    let x = 0, y = 0, raf = 0;
    const place = () => { raf = 0; tag.style.setProperty("--x", x + 26 + "px"); tag.style.setProperty("--y", y + 30 + "px"); };
    document.querySelectorAll("[data-ed-tag]").forEach((el) => {
      el.addEventListener("pointerenter", (e) => { tag.textContent = el.dataset.edTag; x = e.clientX; y = e.clientY; place(); tag.classList.add("is-on"); });
      el.addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(place); });
      el.addEventListener("pointerleave", () => tag.classList.remove("is-on"));
    });
  }

  /* ---------- The main calls to action lean a few pixels towards the cursor ---------- */
  if (fine && !reduce) {
    document.querySelectorAll("[data-ed-magnetic]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2), dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        el.style.translate = (dx * 6).toFixed(1) + "px " + (dy * 5).toFixed(1) + "px";
      });
      el.addEventListener("pointerleave", () => { el.style.translate = "0 0"; });
    });
  }

  /* ---------- Floating call to action: shows once the hero is passed, hides when the footer's own call is on screen ---------- */
  const float = document.querySelector(".ed-float"), hero = document.querySelector(".hero, .ed-hero"), foot = document.querySelector(".site-footer");
  if (float && hero && foot) {
    let pastHero = false, atFoot = false;
    const update = () => float.classList.toggle("is-on", pastHero && !atFoot);
    new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting && e.boundingClientRect.top < 0; update(); }).observe(hero);
    new IntersectionObserver(([e]) => { atFoot = e.isIntersecting; update(); }).observe(foot);
  }
  /* ---------- Numbers: hover one and it bounces and counts up again (main.js counts them up the first time) ---------- */
  if (!reduce) {
    document.querySelectorAll(".ed-numbers .ed-count").forEach((el) => {
      const n = el.querySelector("[data-count]");
      if (!n) return;
      let busy = false;
      el.addEventListener("mouseenter", () => {
        if (busy) return;
        busy = true;
        el.classList.remove("is-bounce"); void el.offsetWidth; el.classList.add("is-bounce");
        const target = parseFloat(n.dataset.count), start = performance.now();
        const step = (t) => {
          const k = Math.min(1, (t - start) / 1400);
          n.firstChild.textContent = Math.round(target * (1 - Math.pow(1 - k, 4))).toLocaleString("en-GB");
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        setTimeout(() => { busy = false; }, 1400);
      });
    });
  }
})();
