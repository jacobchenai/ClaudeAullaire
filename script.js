/* AULLAIRE — motion layer
   Lenis smooth scroll + GSAP ScrollTrigger.
   Everything degrades gracefully: no JS (or reduced motion) = static page. */

document.documentElement.classList.add("js");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;

let lenis = null;

/* ---------- Preloader: spin the crest, then always reveal the hero ---------- */
(() => {
  const loader = document.getElementById("loader");
  if (!loader) return;
  document.documentElement.classList.add("loading");
  const start = Date.now();
  const MIN_MS = 900; // let the crest complete most of a turn before it lifts

  const reveal = () => {
    const wait = Math.max(0, MIN_MS - (Date.now() - start));
    setTimeout(() => {
      /* Open on the hero regardless of where the last visit left off */
      window.scrollTo(0, 0);
      if (lenis) {
        lenis.scrollTo(0, { immediate: true });
        lenis.start();
      }
      document.documentElement.classList.remove("loading");
      loader.classList.add("loader--done");
      loader.addEventListener(
        "transitionend",
        () => {
          loader.style.display = "none";
        },
        { once: true }
      );
    }, wait);
  };

  if (document.readyState === "complete") reveal();
  else window.addEventListener("load", reveal);
})();

/* ---------- Cover title: split "Aullaire" into characters ---------- */
const coverLetters = document.querySelector(".cover__letters");
const WORDMARK = "Aullaire";
if (coverLetters) {
  coverLetters.innerHTML = WORDMARK.split("")
    .map((c) => `<span class="char">${c}</span>`)
    .join("");
}

/* ---------- Menu overlay ---------- */
(() => {
  const toggle = document.getElementById("menu-toggle");
  const menu = document.getElementById("menu");
  if (!toggle || !menu) return;

  const setOpen = (open) => {
    document.documentElement.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", open);
    menu.setAttribute("aria-hidden", !open);
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open) {
      const first = menu.querySelector("a");
      if (first) first.focus({ preventScroll: true });
    } else {
      toggle.focus({ preventScroll: true });
    }
  };

  toggle.addEventListener("click", () => {
    setOpen(!document.documentElement.classList.contains("menu-open"));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.documentElement.classList.contains("menu-open")) {
      setOpen(false);
    }
  });

  menu.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => setOpen(false));
  });
})();

/* ---------- Crest and menu toggle: visible on the cover only ---------- */
const crestLink = document.querySelector(".nav__crest-link");
const menuToggle = document.getElementById("menu-toggle");
const setChromeHidden = (hidden) => {
  if (crestLink) crestLink.classList.toggle("nav__crest-link--hidden", hidden);
  if (menuToggle) menuToggle.classList.toggle("nav__toggle--hidden", hidden);
};

/* ---------- About Q&A: click a question to reveal its answer ---------- */
document.querySelectorAll(".faq__item").forEach((item) => {
  const btn = item.querySelector(".faq__q");
  btn.addEventListener("click", () => {
    const open = item.classList.toggle("open");
    btn.setAttribute("aria-expanded", open);
  });
});

/* ---------- Static fallback ---------- */
if (prefersReducedMotion || typeof gsap === "undefined") {
  document.querySelectorAll("[data-reveal]").forEach((el) => (el.style.opacity = 1));
  const cover = document.querySelector(".cover");
  if (cover) {
    const update = () => setChromeHidden(window.scrollY > cover.offsetHeight - 120);
    window.addEventListener("scroll", update, { passive: true });
    update();
  }
} else {
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Lenis smooth scroll, driven by GSAP's ticker ---------- */
  if (typeof Lenis !== "undefined") {
    lenis = new Lenis({ lerp: 0.12 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    /* Hold scrolling until the preloader lifts */
    if (document.documentElement.classList.contains("loading")) lenis.stop();

    /* Layout position via the offset chain: unlike bounding rects, it is
       immune to the transforms that pinning leaves on sections */
    const flowTop = (el) => {
      let y = 0;
      while (el) {
        y += el.offsetTop;
        el = el.offsetParent;
      }
      return y;
    };

    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const href = a.getAttribute("href");
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        lenis.start();
        const settle = () => ScrollTrigger.update();
        let y;
        if (href === "#top") {
          /* The cover is sticky, so element-based scrolling is a no-op */
          y = 0;
        } else if (href === "#focus") {
          /* Focus can be pinned or left displaced by the closing slide-over,
             so anchor to the bottom of About, which is always in normal flow.
             This lands on the Areas of Focus heading, never the artwork. */
          const about = document.getElementById("about");
          y = flowTop(about) + about.offsetHeight;
        } else {
          y = flowTop(target);
        }
        lenis.scrollTo(Math.max(0, y), { onComplete: settle });
      });
    });
  }

  /* Crest and toggle visibility: checked on every update (level-triggered),
     so a missed frame during a fast jump self-corrects on the next one */
  const coverEl = document.querySelector(".cover");
  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: (self) => {
      if (coverEl) setChromeHidden(self.scroll() > coverEl.offsetHeight - 140);
    },
  });

  /* Recompute every trigger once all images are in, so positions never drift */
  window.addEventListener("load", () => ScrollTrigger.refresh());

  /* When scrolling settles, force one more update so scrubbed states always
     land exactly on their final values, even after long programmatic jumps */
  window.addEventListener("scrollend", () => ScrollTrigger.update());

  /* ---------- Cover entrance ---------- */
  gsap.from(".cover__letters .char", {
    yPercent: 55,
    opacity: 0,
    duration: 0.9,
    ease: "power3.out",
    stagger: 0.05,
    delay: 0.2,
  });

  gsap.from(".cover__underline", {
    scaleX: 0,
    opacity: 0,
    duration: 1.1,
    ease: "power3.out",
    delay: 0.75,
  });

  gsap.from(".cover__scrollcue", {
    opacity: 0,
    y: 18,
    duration: 0.9,
    ease: "power2.out",
    delay: 0.9,
  });

  /* ---------- Cover exit: the page curtains over it while it fades ---------- */
  gsap.to(".cover__content", {
    yPercent: -16,
    autoAlpha: 0,
    ease: "none",
    scrollTrigger: {
      trigger: ".page",
      start: "top bottom",
      end: "top 30%",
      scrub: true,
    },
  });

  gsap.to(".cover__bg img", {
    scale: 1.1,
    ease: "none",
    scrollTrigger: {
      trigger: ".page",
      start: "top bottom",
      end: "top top",
      scrub: true,
    },
  });

  gsap.to(".cover__scrollcue", {
    autoAlpha: 0,
    ease: "none",
    scrollTrigger: {
      trigger: ".page",
      start: "top bottom",
      end: "top 92%",
      scrub: true,
    },
  });

  /* ---------- Approach: pinned stage, rules fade through in sequence ---------- */
  (() => {
    const section = document.querySelector(".approach");
    const items = gsap.utils.toArray(".approach .principle");
    if (!section || items.length < 2) return;

    section.classList.add("approach--pinned");

    const ticks = gsap.utils.toArray(".approach__tick");
    gsap.set(items, { autoAlpha: 0, y: 44 });
    gsap.set(items[0], { autoAlpha: 1, y: 0 });
    if (ticks.length) gsap.set(ticks[0], { opacity: 1, color: "#a07e3f" });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: "+=" + (items.length - 1) * 80 + "%",
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
      },
    });

    /* Every tween is fromTo so scrubbing backwards restores each state
       exactly, all the way from IV back to I */
    items.forEach((item, i) => {
      if (i === 0) return;
      const at = (i - 1) * 2;
      tl.fromTo(
        items[i - 1],
        { autoAlpha: 1, y: 0 },
        { autoAlpha: 0, y: -44, duration: 0.9, ease: "power1.in", immediateRender: false },
        at
      )
        .fromTo(
          item,
          { autoAlpha: 0, y: 44 },
          { autoAlpha: 1, y: 0, duration: 0.9, ease: "power1.out", immediateRender: false },
          at + 0.45
        )
        .fromTo(
          item.querySelector(".principle__ghost"),
          { scale: 1.08 },
          { scale: 1, duration: 1.3, ease: "power1.out", immediateRender: false },
          at + 0.45
        );
      if (ticks.length) {
        tl.fromTo(
          ticks[i - 1],
          { opacity: 1, color: "#a07e3f" },
          { opacity: 0.35, color: "#16130e", duration: 0.25, immediateRender: false },
          at + 0.45
        ).fromTo(
          ticks[i],
          { opacity: 0.35, color: "#16130e" },
          { opacity: 1, color: "#a07e3f", duration: 0.25, immediateRender: false },
          at + 0.45
        );
      }
    });

    tl.to(".approach__progress", { scaleY: 1, ease: "none", duration: tl.duration() }, 0);
  })();

  /* ---------- Scroll reveals ----------
     `once: true` retires each trigger after it plays, so revisiting a
     section while scrolling back up can never leave blank spots. */
  document.querySelectorAll("[data-reveal]").forEach((el) => {
    gsap.fromTo(
      el,
      { y: 40, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.85,
        ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 82%", once: true },
      }
    );
  });

  document
    .querySelectorAll(".intro__tagline, .intro__title, .intro__lede, .approach__title, .about__intro")
    .forEach((el, i) => {
      gsap.from(el, {
        y: 32,
        opacity: 0,
        duration: 0.9,
        ease: "power2.out",
        delay: (i % 3) * 0.08,
        scrollTrigger: { trigger: el, start: "top 86%", once: true },
      });
    });

  document.querySelectorAll(".section-head").forEach((el) => {
    gsap.from(el, {
      y: 36,
      opacity: 0,
      duration: 0.9,
      ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 85%", once: true },
    });
  });

  /* Section labels breathe in: tracking settles as they appear */
  document.querySelectorAll(".section-head__label").forEach((el) => {
    gsap.from(el, {
      letterSpacing: "0.5em",
      opacity: 0,
      duration: 1.1,
      ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
  });

  /* FAQ items cascade in as the About section arrives */
  gsap.from(".about__faq .faq__item", {
    y: 28,
    opacity: 0,
    duration: 0.7,
    ease: "power2.out",
    stagger: 0.09,
    scrollTrigger: { trigger: ".about__faq", start: "top 80%", once: true },
  });

  /* ---------- Painting parallax ---------- */
  document.querySelectorAll("[data-parallax] img").forEach((img) => {
    gsap.fromTo(
      img,
      { yPercent: -6, scale: 1.12 },
      {
        yPercent: 6,
        scale: 1.12,
        ease: "none",
        scrollTrigger: {
          trigger: img.closest("[data-parallax]"),
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      }
    );
  });

  /* ---------- Closing hero: slides up over Focus, mirroring the cover ----------
     Focus freezes when its bottom meets the viewport bottom, and the closing
     hero climbs over it, exactly like the page curtaining over the cover. */
  (() => {
    const cta = document.querySelector(".cta");
    const focus = document.querySelector(".focus");
    if (!cta || !focus) return;

    ScrollTrigger.create({
      trigger: focus,
      start: "bottom bottom",
      end: () => "+=" + cta.offsetHeight,
      pin: true,
      pinSpacing: false,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    });

    /* A veil darkens the frozen Focus as the curtain covers it. It is a
       separate layer so it can never conflict with the content reveals. */
    gsap.fromTo(
      ".focus__veil",
      { opacity: 0 },
      {
        opacity: 0.45,
        ease: "none",
        immediateRender: false,
        scrollTrigger: {
          trigger: cta,
          start: "top bottom",
          end: "top top",
          scrub: true,
        },
      }
    );
  })();

  const ctaImg = document.querySelector("[data-parallax-slow] img");
  if (ctaImg) {
    gsap.fromTo(
      ctaImg,
      { yPercent: -8 },
      {
        yPercent: 8,
        ease: "none",
        scrollTrigger: {
          trigger: ".cta",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      }
    );
  }

  /* ---------- Magnetic buttons (desktop pointers only) ---------- */
  if (finePointer) {
    document.querySelectorAll(".btn, .cta__button").forEach((el) => {
      const strength = el.classList.contains("cta__button") ? 10 : 8;
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
        const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
        gsap.to(el, { x: x * strength, y: y * strength * 0.6, duration: 0.4, ease: "power3.out" });
      });
      el.addEventListener("mouseleave", () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.45)" });
      });
    });
  }
}
