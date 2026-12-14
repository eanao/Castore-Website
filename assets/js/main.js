/* Castore Consulting — site behaviour. No dependencies. */
(() => {
  window.castoreReady = true; // tells the inline <head> fallback that this script loaded
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header: hairline once the page scrolls ---------- */
  const header = document.querySelector("[data-header]");
  const onScroll = () => header && header.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const toggle = document.querySelector("[data-nav-toggle]");
  const nav = document.getElementById("site-nav");
  const setMenu = (open) => {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    header.classList.toggle("menu-open", open);
    document.body.classList.toggle("nav-open", open);
  };
  toggle?.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  window.matchMedia("(min-width: 1101px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });

  /* ---------- Dropdown panels in the top bar (after sanalabs.com) ----------
     Desktop: open on hover (short delay) or click; close on leave, outside click or Escape.
     Phone (inside the Menu): each trigger expands its group. */
  const navItems = [...document.querySelectorAll(".site-nav .has-panel")];
  const wide = window.matchMedia("(min-width: 1101px)");
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)");
  const setPanel = (item, open) => {
    item.querySelector("[data-nav-trigger]").setAttribute("aria-expanded", String(open));
    item.querySelector("[data-nav-panel]").classList.toggle("is-open", open);
  };
  const closePanels = (except) => navItems.forEach((item) => { if (item !== except) setPanel(item, false); });
  navItems.forEach((item) => {
    const trigger = item.querySelector("[data-nav-trigger]");
    let timer;
    trigger.addEventListener("click", () => {
      const open = trigger.getAttribute("aria-expanded") !== "true";
      if (wide.matches) closePanels(item);
      setPanel(item, open);
    });
    item.addEventListener("mouseenter", () => {
      if (!wide.matches || !canHover.matches) return;
      clearTimeout(timer);
      timer = setTimeout(() => { closePanels(item); setPanel(item, true); }, 80);
    });
    item.addEventListener("mouseleave", () => {
      if (!wide.matches || !canHover.matches) return;
      clearTimeout(timer);
      timer = setTimeout(() => setPanel(item, false), 220);
    });
    item.addEventListener("focusout", (e) => {
      if (wide.matches && !item.contains(e.relatedTarget)) setPanel(item, false);
    });
    item.querySelectorAll("[data-nav-panel] a").forEach((a) => a.addEventListener("click", () => { closePanels(); setMenu(false); }));
  });
  document.addEventListener("click", (e) => { if (wide.matches && !e.target.closest(".site-nav")) closePanels(); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const open = navItems.find((item) => item.querySelector('[aria-expanded="true"]'));
    closePanels();
    if (open && wide.matches) open.querySelector("[data-nav-trigger]").focus();
  });
  wide.addEventListener("change", () => closePanels());

  /* ---------- Statements that light up word by word as you scroll (data-scroll-words). This only wraps each word in a
     span with its index; CSS (scroll-driven animation) does the lighting, and browsers without it show the text in full. */
  document.querySelectorAll("[data-scroll-words]").forEach((p) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.ELEMENT_NODE) { walk(child); return; }
        if (child.nodeType !== Node.TEXT_NODE) return;
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(part); return; }
          const w = document.createElement("span");
          w.className = "sw";
          w.style.setProperty("--i", i++);
          w.textContent = part;
          frag.append(w);
        });
        child.replaceWith(frag);
      });
    };
    walk(p);
    p.style.setProperty("--n", Math.max(1, i - 1));
    p.classList.add("is-split");
  });

  /* ---------- Reveal on scroll ---------- */
  const revealables = document.querySelectorAll("[data-reveal], .team, .demo");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealables.forEach((el) => io.observe(el));
  } else {
    revealables.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Collage: gentle parallax, each photo at its own speed ---------- */
  const collage = document.querySelector("[data-collage]");
  if (collage && !reduceMotion) {
    const figures = [...collage.querySelectorAll("figure")];
    let ticking = false;
    const update = () => {
      ticking = false;
      const rect = collage.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      // Zero at the top of the page, so every photo starts in its laid-out position
      const progress = window.scrollY;
      figures.forEach((f) => {
        const speed = parseFloat(f.dataset.speed || "0");
        f.style.translate = `0 ${(-progress * speed).toFixed(1)}px`;
      });
    };
    window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* ---------- Collage: keep a face's name tag on screen. Tags sit centred under the face, so faces at the edges
     (e.g. Lucas, Angela) would push half the tag out of view; nudge it back in, 12px from the edge. ---------- */
  document.querySelectorAll(".collage figure").forEach((fig) => {
    const cap = fig.querySelector("figcaption");
    const wrap = fig.closest(".collage-wrap");
    const box = fig.closest(".collage");
    if (!cap || !wrap || !box) return;
    const fit = () => {
      cap.style.translate = "";
      const edge = wrap.getBoundingClientRect();
      const r = cap.getBoundingClientRect();
      const scale = box.getBoundingClientRect().width / box.offsetWidth || 1;   // phones scale the collage up
      let dx = 0;
      if (r.left < edge.left + 12) dx = edge.left + 12 - r.left;
      else if (r.right > edge.right - 12) dx = edge.right - 12 - r.right;
      if (dx) cap.style.translate = `${(dx / scale).toFixed(1)}px 0`;
    };
    fig.addEventListener("mouseenter", fit);
    fig.addEventListener("focusin", fit);
  });

  /* ---------- Count-up numbers ---------- */
  const counters = document.querySelectorAll("[data-count]");
  const runCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const start = performance.now();
    const duration = 1400;
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      el.firstChild.textContent = Math.round(target * (1 - Math.pow(1 - t, 4))).toLocaleString("en-GB");
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (counters.length && "IntersectionObserver" in window && !reduceMotion) {
    const co = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        runCount(entry.target);
        co.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => {
      // Keep a text node first so digits update without touching the <sup>
      if (el.firstChild?.nodeType !== Node.TEXT_NODE) el.prepend(document.createTextNode(""));
      el.firstChild.textContent = "0";
      co.observe(el);
    });
  }

  /* ---------- Swipe strips: drag, "1 / 7" counters, endless loop, autoplay ----------
     data-strip     drag/swipe strip with prev/next buttons, a counter and goto buttons
     data-loop      repeats the slides once so the end is never empty; a copy that reaches
                    the left edge is quietly swapped for its original
     data-autoplay  advances every N ms while on screen (the case studies on Capabilities).
                    Stops once the visitor swipes, drags or uses the arrow keys; the
                    data-autoplay-toggle button pauses and resumes. Never starts for
                    visitors who prefer reduced motion. */
  document.querySelectorAll("[data-strip]").forEach((strip) => {
    const originals = [...strip.querySelectorAll(":scope > *")];
    const n = originals.length;
    const loop = strip.hasAttribute("data-loop") && n > 1;
    if (loop) {
      originals.forEach((el) => {
        const copy = el.cloneNode(true);
        copy.setAttribute("aria-hidden", "true"); // screen readers and the Tab key skip copies
        copy.querySelectorAll("a, button, [tabindex]").forEach((x) => x.setAttribute("tabindex", "-1"));
        strip.appendChild(copy);
      });
    }
    const all = [...strip.querySelectorAll(":scope > *")];
    const period = () => all[n].offsetLeft - all[0].offsetLeft; // width of one full set (loop only)

    let down = false, startX = 0, startLeft = 0, moved = false;
    strip.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return;
      down = true; moved = false; startX = e.clientX; startLeft = strip.scrollLeft;
    });
    window.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) { moved = true; strip.classList.add("is-dragging"); }
      strip.scrollLeft = startLeft - dx;
    });
    window.addEventListener("pointerup", () => {
      if (!down) return;
      down = false;
      setTimeout(() => strip.classList.remove("is-dragging"), 0);
    });
    strip.addEventListener("click", (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);

    const counter = document.querySelector(`[data-strip-count="${strip.id}"]`);
    const prev = document.querySelector(`[data-strip-prev="${strip.id}"]`);
    const next = document.querySelector(`[data-strip-next="${strip.id}"]`);
    const gotos = [...document.querySelectorAll(`[data-strip-goto="${strip.id}"]`)];
    const padLeft = () => parseFloat(getComputedStyle(strip).paddingLeft);
    const behavior = reduceMotion ? "auto" : "smooth";
    const raw = () => { // index of the slide (or copy) nearest the left edge
      const left = strip.getBoundingClientRect().left + padLeft();
      let idx = 0, best = Infinity;
      all.forEach((it, i) => {
        const d = Math.abs(it.getBoundingClientRect().left - left);
        if (d < best) { best = d; idx = i; }
      });
      return idx;
    };
    const current = () => raw() % n;
    const updateCount = () => {
      const c = current();
      if (counter) counter.textContent = `${c + 1} / ${n}`;
      // highlight thumbnails / chapter buttons that cover the visible item
      gotos.forEach((b) => {
        const from = +b.dataset.index, to = +(b.dataset.until || b.dataset.index);
        b.classList.toggle(b.dataset.until ? "is-active" : "is-current", c >= from && c <= to);
      });
    };
    let settle = null;
    strip.addEventListener("scroll", () => {
      requestAnimationFrame(updateCount);
      clearTimeout(settle);
      settle = setTimeout(() => {
        if (loop && !down && raw() >= n) strip.scrollLeft -= period(); // copy -> original, invisibly
        strip.dispatchEvent(new CustomEvent("strip:settle"));
      }, 160);
    }, { passive: true });
    updateCount();
    const scrollToItem = (el) => strip.scrollTo({ left: el.offsetLeft - padLeft(), behavior });
    const go = (dir) => {
      let r = raw();
      if (loop && dir < 0 && r === 0) { strip.scrollLeft += period(); r = n; } // step back past the first slide
      scrollToItem(all[Math.max(0, Math.min(all.length - 1, r + dir))]);
    };
    const goTo = (i) => scrollToItem(originals[i]);
    prev?.addEventListener("click", () => go(-1));
    next?.addEventListener("click", () => go(1));
    document.querySelectorAll(`[data-strip-prev-alt="${strip.id}"]`).forEach((b) => b.addEventListener("click", () => go(-1)));
    document.querySelectorAll(`[data-strip-next-alt="${strip.id}"]`).forEach((b) => b.addEventListener("click", () => go(1)));
    gotos.forEach((b) => b.addEventListener("click", () => {
      goTo(+b.dataset.index);
      if (b.dataset.scroll) strip.closest("[data-viewer]")?.scrollIntoView({ behavior, block: "center" });
    }));
    strip.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    });

    if (!strip.hasAttribute("data-autoplay")) return;
    const toggle = document.querySelector(`[data-autoplay-toggle="${strip.id}"]`);
    const delay = parseFloat(strip.dataset.autoplay) || 6000;
    strip.parentElement.style.setProperty("--delay", `${delay}ms`);
    let playing = !reduceMotion, onScreen = false, timer = null, last = -1;
    const atEnd = () => strip.scrollLeft >= strip.scrollWidth - strip.clientWidth - 4;
    const run = () => {
      clearTimeout(timer);
      gotos.forEach((d) => d.classList.remove("is-run"));
      if (!playing || !onScreen || document.hidden) return;
      const dot = gotos[current()];
      if (dot) { void dot.offsetWidth; dot.classList.add("is-run"); } // restart the fill animation
      timer = setTimeout(advance, delay);
    };
    const advance = () => {
      if (!loop && (current() >= n - 1 || atEnd())) goTo(0); else go(1);
      timer = setTimeout(run, 1200); // keep going even if the scroll didn't change the slide
    };
    const setPlaying = (on) => {
      playing = on;
      if (toggle) {
        toggle.dataset.paused = String(!on);
        toggle.setAttribute("aria-label", on ? "Pause case studies" : "Play case studies");
      }
      run();
    };
    strip.addEventListener("strip:settle", () => { const i = current(); if (i !== last) { last = i; run(); } });
    toggle?.addEventListener("click", () => setPlaying(!playing));
    strip.addEventListener("pointerdown", () => setPlaying(false));
    strip.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") setPlaying(false); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; run(); }, { threshold: 0.35 }).observe(strip);
    } else {
      onScreen = true;
    }
    document.addEventListener("visibilitychange", run);
    setPlaying(playing);
  });

  /* ---------- How to apply: Sana-style tabs. While the row is on screen, the current tab's line fills over
     data-tabs ms and then the next step takes over (hovering holds it). A click or arrow key picks a step and stops
     the rotation. Phones hide the tabs and show every step stacked, so nothing runs there. ---------- */
  document.querySelectorAll("[data-tabs]").forEach((box) => {
    const tabs = [...box.querySelectorAll('[role="tab"]')];
    const panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls")));
    if (!tabs.length || panels.includes(null)) return;
    box.style.setProperty("--delay", `${parseFloat(box.dataset.tabs) || 5000}ms`);
    let cur = 0, playing = !reduceMotion, onScreen = !("IntersectionObserver" in window);
    const run = () => {
      tabs.forEach((t) => t.classList.remove("is-run"));
      if (!playing || !onScreen) return;
      void tabs[cur].offsetWidth; // restart the fill
      tabs[cur].classList.add("is-run");
    };
    const show = (n, focus) => {
      cur = n;
      tabs.forEach((t, i) => {
        t.setAttribute("aria-selected", String(i === n));
        t.tabIndex = i === n ? 0 : -1;
        t.classList.toggle("is-done", i < n);
        panels[i].classList.toggle("is-current", i === n);
      });
      if (focus) tabs[n].focus();
      run();
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => { playing = false; show(i); });
      t.addEventListener("animationend", () => { if (playing && t.classList.contains("is-run")) show((cur + 1) % tabs.length); });
    });
    box.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step || !e.target.matches('[role="tab"]')) return;
      e.preventDefault();
      playing = false;
      show((cur + step + tabs.length) % tabs.length, true);
    });
    if (!onScreen) new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; run(); }, { threshold: 0.35 }).observe(box);
    run();
  });

  /* ---------- Full-screen button (hidden where the browser can't do it, e.g. iPhone) ---------- */
  document.querySelectorAll("[data-fullscreen]").forEach((btn) => {
    const target = document.getElementById(btn.dataset.fullscreen);
    if (!target || !target.requestFullscreen) { btn.hidden = true; return; }
    btn.addEventListener("click", () => {
      if (document.fullscreenElement) document.exitFullscreen(); else target.requestFullscreen();
    });
    // In full screen the slides fill the screen, so let the browser pick the sharpest image
    document.addEventListener("fullscreenchange", () => {
      const full = document.fullscreenElement === target;
      target.querySelectorAll("img[sizes]").forEach((img) => {
        if (!img.dataset.sizes) img.dataset.sizes = img.sizes;
        img.sizes = full ? "100vw" : img.dataset.sizes;
      });
    });
  });

  /* ---------- Home hero: the floating cards drift a little away from the pointer, each by its depth (--z) ---------- */
  const floatLayer = document.querySelector("[data-float]");
  if (floatLayer && !reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const stage = floatLayer.parentElement;
    const floaters = [...floatLayer.querySelectorAll(".fl")].map((el) => [el, parseFloat(el.style.getPropertyValue("--z")) || 1]);
    let fx = 0, fy = 0, fraf = 0;
    const drift = () => {
      fraf = 0;
      floaters.forEach(([el, z]) => { el.style.translate = `${(-fx * 18 * z).toFixed(1)}px ${(-fy * 14 * z).toFixed(1)}px`; });
    };
    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      fx = (e.clientX - r.left) / r.width - 0.5;
      fy = (e.clientY - r.top) / r.height - 0.5;
      if (!fraf) fraf = requestAnimationFrame(drift);
    });
    stage.addEventListener("pointerleave", () => { fx = fy = 0; if (!fraf) fraf = requestAnimationFrame(drift); });
  }

  /* ---------- Home hero: rotate the sector word and the matching live project ---------- */
  const rot = document.querySelector("[data-rot]");
  const rotItems = [...document.querySelectorAll("[data-rot-items] li")];
  if (rot && rotItems.length > 1 && !reduceMotion) {
    const word = rot.querySelector("[data-rot-word]");
    const link = document.querySelector("[data-rot-link]");
    const project = document.querySelector("[data-rot-project]");
    const label = document.querySelector("[data-rot-label]");
    const pad = () => { const cs = getComputedStyle(rot); return parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight); };
    const widthOf = (text) => {
      const probe = word.cloneNode(true);
      probe.textContent = text;
      probe.style.cssText = "position:absolute;visibility:hidden";
      rot.appendChild(probe);
      const w = probe.getBoundingClientRect().width;
      probe.remove();
      return w + pad();
    };
    let i = 0;
    const fit = () => { rot.style.width = widthOf(word.textContent) + "px"; };
    document.fonts && document.fonts.ready.then(fit);
    fit();
    window.addEventListener("resize", fit);
    const show = () => {
      if (link.matches(":hover, :focus-visible")) return;   // hold still while someone is reading it (or its preview)
      if (rot.closest(".is-paused")) return;                // the hero's pause button (editorial.js)
      i = (i + 1) % rotItems.length;
      const it = rotItems[i];
      link.classList.add("is-swapping");
      rot.classList.add("is-out");
      setTimeout(() => {
        word.textContent = it.dataset.word;
        rot.style.width = widthOf(it.dataset.word) + "px";
        rot.classList.remove("is-out");
        rot.classList.add("is-in");
        requestAnimationFrame(() => requestAnimationFrame(() => rot.classList.remove("is-in")));
        project.textContent = it.textContent;
        if (label && it.dataset.label) label.textContent = it.dataset.label;
        link.href = it.dataset.href;
        link.classList.remove("is-swapping");
      }, 320);
    };
    let timer = setInterval(show, 2600);
    document.addEventListener("visibilitychange", () => {
      clearInterval(timer);
      if (!document.hidden) timer = setInterval(show, 2600);
    });
  }

  /* ---------- Home hero: hover (or tab to) the "Now advising" pill to see who leads that project: their photo, name and
     where they were before, taken from the project list further down the home page (or the older project cards).
     Past projects have no entry, so no preview. ---------- */
  const livePill = document.querySelector("[data-rot-link]");
  if (livePill) {
    const cards = new Map([...document.querySelectorAll(".proj[href], .ed-plist a[href]")].map((c) => [c.getAttribute("href"), c]));
    const peek = document.createElement("span");
    peek.className = "pm-peek";
    peek.setAttribute("aria-hidden", "true");
    livePill.appendChild(peek);
    const fill = () => {
      const card = cards.get(livePill.getAttribute("href"));
      livePill.classList.toggle("has-peek", !!card);
      peek.replaceChildren();
      if (!card) return;
      const img = document.createElement("img");
      img.src = card.querySelector(".ph img, .who img")?.getAttribute("src") || "";
      img.alt = "";
      const text = document.createElement("span");
      const label = Object.assign(document.createElement("span"), { className: "pm-peek-label", textContent: "Led by" });
      const whoText = card.querySelector(".who > span");   // the project list: "Led by Name<span>Previously at…</span>"
      const name = Object.assign(document.createElement("strong"), { textContent: card.querySelector(".by strong")?.textContent || (whoText?.firstChild?.textContent || "").replace(/^Led by\s*/, "") });
      text.append(label, name);
      const prev = card.querySelector(".by .prev") || whoText?.querySelector("span:not(.promo)");
      if (prev) text.append(Object.assign(document.createElement("span"), { className: "pm-peek-prev", textContent: prev.textContent }));
      const promo = card.querySelector(".by .promo, .who .promo");
      if (promo) text.append(Object.assign(document.createElement("span"), { className: "promo pm-peek-promo", textContent: promo.textContent }));
      peek.append(img, text);
    };
    fill();
    new MutationObserver(fill).observe(livePill, { attributes: true, attributeFilter: ["href"] });
  }

  /* ---------- People: a collage face briefly highlights its card ---------- */
  const flash = (id) => {
    const card = id && document.getElementById(id);
    if (!card || !card.classList.contains("leader")) return;
    card.classList.add("is-flash");
    clearTimeout(card._flash);
    card._flash = setTimeout(() => card.classList.remove("is-flash"), 2200);
  };
  document.querySelectorAll('.collage a[href^="#lead-"]').forEach((a) => {
    a.addEventListener("click", () => flash(a.getAttribute("href").slice(1)));
  });
  if (location.hash.startsWith("#lead-")) flash(location.hash.slice(1));

  /* ---------- Home hero: alumni logo row, one logo swaps every 2s (as on sanalabs.com) ---------- */
  const wall = document.querySelector("[data-logo-wall]");
  if (wall && !reduceMotion) {
    const slots = [...wall.querySelectorAll(".logo-wall-slots li")];
    const pool = [...wall.querySelectorAll("[data-logo-pool] li")].map((li) => li.querySelector("img"));
    const visible = () => (window.matchMedia("(max-width: 860px)").matches ? 3 : 7);
    let last = -1;
    const swap = () => {
      if (!pool.length || wall.closest(".is-paused")) return;   // the hero's pause button (editorial.js)
      let i;
      do { i = Math.floor(Math.random() * visible()); } while (i === last && visible() > 1);
      last = i;
      const slot = slots[i];
      slot.classList.add("is-hidden");
      setTimeout(() => {
        const current = slot.querySelector("img");
        const next = pool.shift();
        slot.replaceChild(next, current);
        pool.push(current);
        slot.classList.remove("is-hidden");
      }, 1000);
    };
    let wallTimer = setInterval(swap, 2000);
    document.addEventListener("visibilitychange", () => {
      clearInterval(wallTimer);
      if (!document.hidden) wallTimer = setInterval(swap, 2000);
    });
  }

  /* ---------- Alumni logo rows: hovering a navy logo shows the original in colour. The colour file (same name, in
     assets/img/logos/ rather than logos/navy/) is fetched the first time that logo is hovered, then fades in. ---------- */
  if (window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".logo-rows").forEach((rows) => {
      rows.addEventListener("pointerover", (e) => {
        const li = e.target.closest(".logo");
        const navy = li?.querySelector("img");
        if (!navy || li.querySelector(".logo-colour")) return;
        const colour = new Image();
        colour.className = "logo-colour";
        colour.alt = "";
        colour.decoding = "async";
        colour.style.cssText = navy.style.cssText;
        colour.addEventListener("load", () => li.classList.add("has-colour"), { once: true });
        colour.src = navy.getAttribute("src").replace("/logos/navy/", "/logos/");
        li.append(colour);
      });
    });
  }

  /* ---------- Paw-print trail: the beaver cursor leaves fading footprints ----------
     Mouse/trackpad only, off when the visitor prefers reduced motion. One fixed canvas over the page that
     ignores clicks; prints are stored in page coordinates so they scroll with the page, and the loop only
     runs while prints are visible. Prints are a faint see-through grey (white over dark backgrounds); each holds
     steady for most of its life, then fades quickly. */
  if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const FOOT_X = -13, FOOT_Y = 21;   // the beaver's feet, relative to the cursor's click point (its nose)
    const STEP = 26, SIDE = 6, LIFE = 800;   // px between prints, px left/right of the path, ms each print lasts
    const ON_LIGHT = "#7a8190", ON_DARK = "#ffffff", OPACITY = 0.15;   // cool grey on light backgrounds, white on dark ones; mostly see-through
    const canvas = document.createElement("canvas");
    canvas.className = "paw-trail";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    const pctx = canvas.getContext("2d");
    const fit = () => {
      const d = window.devicePixelRatio || 1;
      canvas.width = Math.round(innerWidth * d);
      canvas.height = Math.round(innerHeight * d);
      pctx.setTransform(d, 0, 0, d, 0, 0);
    };
    fit();
    window.addEventListener("resize", fit);

    const darkCache = new WeakMap();
    const onDark = (el) => {
      if (darkCache.has(el)) return darkCache.get(el);
      let dark = false;
      for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
        const c = (getComputedStyle(n).backgroundColor.match(/[\d.]+/g) || []).map(Number);
        if (c.length >= 3 && (c.length < 4 || c[3] > 0.5)) { dark = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] < 140; break; }
      }
      darkCache.set(el, dark);
      return dark;
    };

    const paws = [];
    let px = null, py = null, lx = 0, ly = 0, travelled = 0, side = 1, raf = 0;
    const draw = (now) => {
      pctx.clearRect(0, 0, innerWidth, innerHeight);
      while (paws.length && now - paws[0].t > LIFE) paws.shift();
      for (const p of paws) {
        const q = (now - p.t) / LIFE;
        pctx.save();
        pctx.translate(p.x - window.scrollX, p.y - window.scrollY);
        pctx.rotate(p.a);
        pctx.globalAlpha = OPACITY * (q < 0.75 ? 1 : (1 - q) / 0.25);   // steady for the first 75%, then a quick fade
        pctx.fillStyle = p.dark ? ON_DARK : ON_LIGHT;
        pctx.beginPath();                                   // one shape, filled once, so overlaps don't darken
        pctx.ellipse(0, 0, 4.8, 3.9, 0, 0, Math.PI * 2);    // pad
        for (const [tx, ty] of [[5.5, -4.2], [7.4, -1.4], [7.4, 1.4], [5.5, 4.2]]) {   // toes, pointing the way it walks
          pctx.moveTo(tx + 1.8, ty); pctx.arc(tx, ty, 1.8, 0, Math.PI * 2);
        }
        pctx.fill();
        pctx.restore();
      }
      raf = paws.length ? requestAnimationFrame(draw) : 0;
    };
    document.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const x = e.clientX + FOOT_X, y = e.clientY + FOOT_Y;
      if (px === null) { px = lx = x; py = ly = y; return; }
      const len = Math.hypot(x - px, y - py);
      px = x; py = y;
      if (len > 200) { lx = x; ly = y; travelled = 0; return; }   // a jump, e.g. the pointer re-entering the window
      travelled += len;
      if (travelled < STEP) return;
      travelled = 0;
      const a = Math.atan2(y - ly, x - lx);
      lx = x; ly = y;
      if (e.target.closest && e.target.closest("input, textarea, select")) return;   // no prints while in a form field
      side = -side;
      const hx = x - Math.sin(a) * SIDE * side, hy = y + Math.cos(a) * SIDE * side;
      const under = document.elementFromPoint(hx, hy);
      paws.push({ x: hx + window.scrollX, y: hy + window.scrollY, a, t: performance.now(), dark: under ? onDark(under) : false });
      if (!raf) raf = requestAnimationFrame(draw);
    }, { passive: true });
    document.addEventListener("mouseout", (e) => { if (!e.relatedTarget) px = null; });
  }

  /* ---------- Back to top: a reading ring in the bottom-right corner. The blue ring fills as you read down the page and,
     at the end, the arrow turns into the beaver. It bounces in once you're a screen down and springs as you scroll
     (as on sanalabs.com); click to glide back up. ---------- */
  (() => {
    const brandImg = document.querySelector(".brand img");
    if (!brandImg) return;
    const ring = document.createElement("a");
    ring.className = "to-top";
    ring.href = "#top";
    ring.tabIndex = -1;
    ring.setAttribute("aria-label", "Back to top");
    ring.innerHTML =
      '<svg class="to-top-ring" viewBox="0 0 48 48" aria-hidden="true"><circle class="to-top-track" cx="24" cy="24" r="21"/><circle class="to-top-fill" cx="24" cy="24" r="21"/></svg>' +
      '<svg class="to-top-arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<img class="to-top-beaver" src="' + brandImg.getAttribute("src") + '" alt="" aria-hidden="true">' +
      '<span class="to-top-label" aria-hidden="true">Back to top</span>';
    document.body.appendChild(ring);
    const fill = ring.querySelector(".to-top-fill");
    const LEN = 2 * Math.PI * 21;
    let raf = 0, shown = false, lastY = window.scrollY, settle = null;
    const place = () => {
      raf = 0;
      // springy lag, as on sanalabs.com: trail a few px behind the scroll, then spring back when it stops
      if (!reduceMotion && shown) {
        const kick = Math.max(-12, Math.min(12, (lastY - window.scrollY) * 0.35));
        ring.style.setProperty("--kick", `${kick.toFixed(1)}px`);
        clearTimeout(settle);
        settle = setTimeout(() => ring.style.setProperty("--kick", "0px"), 90);
      }
      lastY = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      fill.style.strokeDashoffset = (LEN * (1 - progress)).toFixed(2);
      ring.classList.toggle("is-done", progress > 0.985);                 // the end of the page: the beaver says hi
      const show = window.scrollY > window.innerHeight * 0.9;
      if (show !== shown) {
        shown = show;
        ring.classList.toggle("is-shown", show);
        ring.tabIndex = show ? 0 : -1;
      }
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(place); };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    ring.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      document.querySelector(".brand")?.focus({ preventScroll: true });
    });
    place();
  })();

  /* ---------- A note for anyone who opens the browser's developer tools ---------- */
  try {
    console.log("%c🦫", "font-size: 44px; line-height: 1.3;");
    console.log(
      "%cLike poking around under the hood?%c\nThe beavers built this site by hand. If you like building things too, come and join us:\n" + location.origin + "/careers.html",
      "font: 700 15px Georgia, serif; color: #1a2f54;",
      "font: 13px Inter, system-ui, sans-serif; color: #121a2e; line-height: 1.6;"
    );
  } catch (e) { /* no console, no note */ }

  /* ---------- Applications countdown, in months (the exact day isn't fixed yet): a "Winter cycle" pill with
     data-opens="YYYY-MM" reads "Applications open in 2 months", then "next month". From the opening month on it shows
     its own written text again, so update the HTML when applications open, and set next cycle's month. ---------- */
  document.querySelectorAll("[data-opens]").forEach((pill) => {
    const out = pill.querySelector("[data-countdown]");
    const [y, m] = (pill.dataset.opens || "").split("-").map(Number);
    if (!out || !y || !m) return;
    const now = new Date();
    const months = (y * 12 + m) - (now.getFullYear() * 12 + now.getMonth() + 1);
    if (months < 1) return;
    const noun = pill.dataset.countdownNoun || "Applications open";
    out.innerHTML = months === 1 ? `${noun} <strong>next month</strong>` : `${noun} in <strong>${months} months</strong>`;
    pill.title = `${noun} in ${new Date(y, m - 1, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}`;
  });

  /* ---------- Small delights (see README, "Small delights") ---------- */
  const PAW_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="16" rx="5.2" ry="4.3" fill="currentColor"/><circle cx="5.2" cy="10" r="2.1" fill="currentColor"/><circle cx="9.4" cy="6.2" r="2.1" fill="currentColor"/><circle cx="14.6" cy="6.2" r="2.1" fill="currentColor"/><circle cx="18.8" cy="10" r="2.1" fill="currentColor"/></svg>';

  // A little burst of paw prints and twigs from a point on screen (the contact form and high-five button use it)
  const burst = (x, y, count = 10) => {
    if (reduceMotion) return;
    for (let i = 0; i < count; i++) {
      const bit = document.createElement("span");
      const paw = i % 3 !== 2;
      bit.className = paw ? "delight-bit delight-bit--paw" : "delight-bit delight-bit--twig";
      if (paw) bit.innerHTML = PAW_SVG;
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.6;
      const dist = 46 + Math.random() * 46;
      bit.style.cssText = `left:${x}px;top:${y}px;--dx:${(Math.cos(angle) * dist).toFixed(0)}px;--dy:${(Math.sin(angle) * dist - 18).toFixed(0)}px;--r:${(Math.random() * 120 - 60).toFixed(0)}deg`;
      document.body.appendChild(bit);
      bit.addEventListener("animationend", () => bit.remove());
    }
  };
  const centre = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  // High-five the team: a paw button at the end of each case study. Counts are kept on this device only.
  document.querySelectorAll(".case .case-body").forEach((body) => {
    const id = body.closest(".case")?.id;
    if (!id) return;
    const key = `castore-high-five:${id}`;
    let count = 0;
    try { count = +localStorage.getItem(key) || 0; } catch (e) { /* storage off */ }
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "high-five";
    btn.innerHTML = '<span class="high-five-paw">' + PAW_SVG + '</span><span class="high-five-label"></span>';
    const label = btn.querySelector(".high-five-label");
    const paint = () => { label.textContent = count ? `High-fived ×${count}` : "High-five the team"; btn.classList.toggle("is-done", count > 0); };
    paint();
    btn.addEventListener("click", () => {
      count += 1;
      try { localStorage.setItem(key, String(count)); } catch (e) { /* storage off */ }
      paint();
      btn.classList.remove("is-pop");
      void btn.offsetWidth;
      btn.classList.add("is-pop");
      const [x, y] = centre(btn.querySelector(".high-five-paw"));
      burst(x, y, 9);
      if (!reduceMotion) {
        const plus = document.createElement("span");
        plus.className = "high-five-plus";
        plus.textContent = "+1";
        plus.style.cssText = `left:${x}px;top:${y - 12}px`;
        document.body.appendChild(plus);
        plus.addEventListener("animationend", () => plus.remove());
      }
    });
    body.appendChild(btn);
  });

  // Switch tabs and the page title calls you back
  const pageTitle = document.title;
  document.addEventListener("visibilitychange", () => { document.title = document.hidden ? "Come back, the beavers miss you 🦫" : pageTitle; });

  // Click an email address: it's copied too, with a small "Copied" note (the mail app still opens if there is one)
  document.querySelectorAll('a[href^="mailto:"]').forEach((a) => {
    a.addEventListener("click", async (e) => {
      const address = a.getAttribute("href").replace(/^mailto:/, "").split("?")[0];
      try { await navigator.clipboard.writeText(address); } catch (err) { return; }
      const note = document.createElement("span");
      note.className = "copied-note";
      note.innerHTML = PAW_SVG + "<span>Email copied</span>";
      note.style.cssText = `left:${e.clientX}px;top:${e.clientY - 14}px`;
      document.body.appendChild(note);
      setTimeout(() => note.remove(), 1700);
    });
  });

  // Footer: London time and what the beavers are probably up to, or a note for the moment in the LSE year.
  // MOMENTS are month-day windows, every year; LSE's 2026/27 term dates weren't published yet, so they're broad. Edit freely.
  const MOMENTS = [
    { from: "12-12", to: "01-04", say: "Happy holidays from the beavers!" },
    { from: "01-17", to: "01-24", say: "Welcome back for Winter term!" },
    { from: "05-10", to: "06-12", say: "It's exam season. Good luck from the beavers!" },
    { from: "09-26", to: "10-04", say: "Welcome (back) to LSE!" },
  ];
  const footerMeta = document.querySelector(".site-footer .meta");
  if (footerMeta) {
    const line = document.createElement("span");
    line.className = "beaver-clock";
    footerMeta.append(document.createElement("br"), line);   // inside the copyright block, under "Back to top"
    const tell = () => {
      const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit", month: "2-digit", day: "2-digit", weekday: "short", hourCycle: "h23" })
        .formatToParts(new Date()).map((p) => [p.type, p.value]));
      const hour = +parts.hour, md = `${parts.month}-${parts.day}`, weekend = parts.weekday === "Sat" || parts.weekday === "Sun";
      const moment = MOMENTS.find((m) => (m.from <= m.to ? md >= m.from && md <= m.to : md >= m.from || md <= m.to));
      let doing;
      if (weekend) doing = hour < 9 ? "are asleep" : hour < 18 ? "are out enjoying London" : "are probably in the library anyway";
      else doing = hour < 6 ? "are asleep (mostly)" : hour < 9 ? "are grabbing coffee" : hour < 13 ? "are in lectures" : hour < 14 ? "are at lunch"
        : hour < 18 ? "are in the library" : hour < 21 ? "are in team meetings" : "are still in the library";
      line.textContent = `It's ${parts.hour}:${parts.minute} in London. ${moment ? moment.say : `The beavers ${doing}.`}`;
    };
    tell();
    setInterval(tell, 60000);
  }

  // The logo beaver dresses for the season: a Santa hat in December, a mortarboard in July (graduation), a scarf in autumn
  const brandImg = document.querySelector(".brand img");
  const month = new Date().getMonth() + 1;
  const outfit = month === 12 ? "santa" : month === 7 ? "grad" : month === 10 || month === 11 ? "scarf" : "";
  if (brandImg && outfit) {
    const OUTFITS = {
      santa: '<svg viewBox="0 0 24 20"><path d="M3.5 15.5C5 8.5 11 3 17.5 3c2.8 0 4.2 2.6 3.4 5.6L19 8.2c-2.3-.4-4 1.6-4.6 7.3z" fill="#1f47eb"/><circle cx="20.6" cy="9.6" r="2.6" fill="#eef2fb" stroke="#1a2f54" stroke-width=".7"/><rect x="2" y="13.4" width="14.6" height="4.8" rx="2.4" fill="#eef2fb" stroke="#1a2f54" stroke-width=".7"/></svg>',
      grad: '<svg viewBox="0 0 24 20"><path d="M2 8 12 3.5 22 8 12 12.5z" fill="#1a2f54"/><path d="M6.5 10.2v4.3c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5v-4.3L12 12.6z" fill="#1a2f54"/><path d="M19.5 9.2v6" stroke="#1f47eb" stroke-width="1.2" stroke-linecap="round"/><circle cx="19.5" cy="16" r="1.4" fill="#1f47eb"/></svg>',
      scarf: '<svg viewBox="0 0 24 20"><path d="M3 6c4 2.4 13 2.4 18 0v4.6c-5 2.4-14 2.4-18 0z" fill="#1f47eb"/><path d="M15.5 9.8l1.6 8.2 3.4-.8-1.9-8z" fill="#1f47eb"/><path d="M8 7.4v4M12 7.9v4" stroke="#8fa6ff" stroke-width="1.1"/></svg>',
    };
    const mark = document.createElement("span");
    mark.className = "brand-mark";
    brandImg.replaceWith(mark);
    mark.append(brandImg);
    const hat = document.createElement("span");
    hat.className = `brand-outfit brand-outfit--${outfit}`;
    hat.setAttribute("aria-hidden", "true");
    hat.innerHTML = OUTFITS[outfit];
    mark.append(hat);
  }

  // Hover the LSE mark and the beaver tips its hat (CSS: .brand-group.is-tipping). The bow always plays in full, even if
  // the pointer moves away straight after, and plays again on the next hover once it has finished.
  const lseLink = document.querySelector(".brand-lse");
  const brandGroup = lseLink && lseLink.closest(".brand-group");
  if (brandGroup && !reduceMotion && window.matchMedia("(hover: hover)").matches) {
    lseLink.addEventListener("mouseenter", () => {
      if (brandGroup.classList.contains("is-tipping")) return;
      brandGroup.classList.add("is-tipping");
      setTimeout(() => brandGroup.classList.remove("is-tipping"), 1150);
    });
  }

  // Stats bounce: hover a number and it counts up again; the five-star stat fills its stars one by one
  document.querySelectorAll("[data-stars]").forEach((stat) => {
    const stars = document.createElement("span");
    stars.className = "stat-stars";
    stars.setAttribute("aria-hidden", "true");
    stars.innerHTML = [0, 1, 2, 3, 4].map((i) => `<i style="--i:${i}">★</i>`).join("");
    stat.append(stars);
    const light = () => { stars.classList.remove("is-lit"); void stars.offsetWidth; stars.classList.add("is-lit"); };
    if ("IntersectionObserver" in window) {
      const so = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { light(); so.disconnect(); } }, { threshold: 0.6 });
      so.observe(stat);
    } else light();
    stat.addEventListener("mouseenter", light);
  });
  if (!reduceMotion) {
    document.querySelectorAll(".stat").forEach((stat) => {
      const n = stat.querySelector("[data-count]");
      if (!n) return;
      let busy = false;
      stat.addEventListener("mouseenter", () => {
        if (busy) return;
        busy = true;
        n.classList.remove("is-bounce"); void n.offsetWidth; n.classList.add("is-bounce");
        runCount(n);
        setTimeout(() => { busy = false; }, 1400);
      });
    });
  }

  // "Which role fits you?": three questions on Careers that point to Analyst, Consultant or Project Manager.
  // Laid out like Sana's feature rows: progress lines on top, a big question, answers as tiles (bold title, one line).
  const quiz = document.querySelector("[data-role-quiz]");
  if (quiz) {
    const ROLES = {
      ana: { name: "Analyst", href: "venture-capital-analyst.html", hours: "4–6 hours a week", line: "Empowering decisions through detail: the research, data and analysis behind every recommendation." },
      con: { name: "Consultant", href: "associate.html", hours: "6–8 hours a week", line: "Turning insight into action: you run a workstream and shape what the client hears." },
      pm: { name: "Project Manager", href: "project-manager.html", hours: "8–10 hours a week", line: "Direct from complexity to impact: you lead a team of up to ten and own the client relationship." },
    };
    const QUESTIONS = [
      { step: "Time", q: "How much time can you give each week?", a: [["4–6 hours", "Alongside a full timetable", "ana"], ["6–8 hours", "A steady weekly commitment", "con"], ["8–10 hours", "Ready to lead from the front", "pm"]] },
      { step: "Work", q: "Which part of a project sounds most like you?", a: [["Research and data", "Digging into the numbers", "ana"], ["Recommendations", "Turning analysis into advice", "con"], ["Leading", "Running the team and the client", "pm"]] },
      { step: "Experience", q: "Have you done consulting or project work before?", a: [["Not yet", "But I love a hard problem", "ana"], ["Some", "An internship, a club or a project", "con"], ["Yes", "And I've led a team or a project", "pm"]] },
    ];
    let answers = [];
    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
    const render = (focus) => {
      quiz.replaceChildren();
      const top = el("div", "rq-top");
      const titles = el("div");
      titles.append(el("p", "kicker", "Not sure which role?"), el("h3", "rq-title", "Find your fit in three questions"));
      top.append(titles);
      quiz.append(top);
      const steps = el("ol", "rq-steps");
      steps.setAttribute("aria-hidden", "true");
      QUESTIONS.forEach((q, i) => {
        const li = el("li", i < answers.length ? "is-done" : i === answers.length ? "is-current" : "", q.step);
        steps.append(li);
      });
      quiz.append(steps);
      const stage = el("div", "rq-stage");
      stage.setAttribute("aria-live", "polite");
      quiz.append(stage);
      if (answers.length < QUESTIONS.length) {
        const step = QUESTIONS[answers.length];
        stage.append(el("p", "rq-q", step.q));
        const options = el("div", "rq-options");
        step.a.forEach(([title, sub, role]) => {
          const b = el("button", "rq-option");
          b.type = "button";
          b.append(el("span", "rq-option-title", title), el("span", "rq-option-sub", sub), el("span", "rq-option-arrow", "→"));
          b.querySelector(".rq-option-arrow").setAttribute("aria-hidden", "true");
          b.addEventListener("click", () => { answers.push(role); render(true); });
          options.append(b);
        });
        stage.append(options);
      } else {
        const tally = { ana: 0, con: 0, pm: 0 };
        answers.forEach((r) => { tally[r] += 1; });
        const best = Math.max(...Object.values(tally));
        const leaders = Object.keys(tally).filter((r) => tally[r] === best);
        const role = ROLES[leaders.length === 1 ? leaders[0] : answers[1]];   // a tie goes to what sounded most like you
        const result = el("div", "rq-result");
        const text = el("div", "rq-result-text");
        text.append(el("p", "rq-label", "Your fit"), el("p", "rq-role", role.name), el("p", "rq-line", role.line));
        const chips = el("div", "rq-chips");
        chips.append(el("span", "rq-chip", role.hours), el("span", "rq-chip", "8-week projects"));
        text.append(chips);
        const actions = el("div", "rq-actions");
        const go = el("a", "btn", `See the ${role.name} role →`);
        go.href = role.href;
        const again = el("button", "rq-again", "Start again");
        again.type = "button";
        again.addEventListener("click", () => { answers = []; render(true); });
        actions.append(go, again);
        result.append(text, actions);
        stage.append(result);
        requestAnimationFrame(() => { const [x, y] = centre(result.querySelector(".rq-role")); burst(x, y, 10); });
      }
      if (focus) quiz.querySelector(".rq-option, .rq-result a")?.focus({ preventScroll: true });
    };
    quiz.hidden = false;
    render(false);
  }

  // Exposed for the contact form below
  window.castoreBurst = (el) => { const [x, y] = centre(el); burst(x, y, 12); };

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* ---------- Contact form ----------
     If the form has data-endpoint (e.g. a Formspree URL) it posts there.
     Otherwise it opens the visitor's email app with the message pre-filled. */
  const form = document.querySelector("[data-contact-form]");
  if (form) {
    const status = form.querySelector("[data-form-status]");
    const show = (type, msg) => {
      status.className = `form-status is-visible is-${type}`;
      status.textContent = msg;
    };

    const type = new URLSearchParams(location.search).get("type");
    if (type) {
      const radio = form.querySelector(`input[name="inquiry"][value="${CSS.escape(type)}"]`);
      if (radio) radio.checked = true;
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      if (data.get("_gotcha")) return; // honeypot

      const endpoint = form.dataset.endpoint;
      if (!endpoint) {
        const to = form.dataset.mailto;
        const inquiry = form.querySelector('input[name="inquiry"]:checked')?.dataset.label || data.get("inquiry");
        const subject = `[${inquiry}] ${data.get("subject")}`;
        const lines = [data.get("message"), "", "—", `Name: ${data.get("name")}`, `Email: ${data.get("email")}`];
        if (data.get("organisation")) lines.push(`Company / school: ${data.get("organisation")}`);
        const body = lines.join("\n");
        window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        show("info", `Your email app should open with the message ready to send. If it doesn't, write to ${to}.`);
        return;
      }

      // Formspree uses _subject as the notification email's subject line
      const kind = form.querySelector('input[name="inquiry"]:checked')?.dataset.label || data.get("inquiry");
      data.set("_subject", `[${kind}] ${data.get("subject")}`);

      const button = form.querySelector("button[type=submit]");
      button.disabled = true;
      try {
        const res = await fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        show("success", "Thank you, the beavers are on it. A member of our team will get back to you soon.");
        window.castoreBurst?.(button);   // a little celebration of paw prints and twigs from the send button
      } catch (_) {
        show("error", `Something went wrong sending your message. Please email us at ${form.dataset.mailto}.`);
      } finally {
        button.disabled = false;
      }
    });
  }
})();
