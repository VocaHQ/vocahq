// vocahq.com behaviour. Everything here is an enhancement: without JavaScript
// (or with reduced motion) the page shows its final frame, the hero shows the
// Mac demo with its poster, FAQ answers open natively, and nothing loops.
(() => {
  "use strict";

  const root = document.documentElement;
  root.classList.add("js");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const darkScheme = window.matchMedia("(prefers-color-scheme: dark)");
  const narrowScreen = window.matchMedia("(max-width: 680px)");
  let motionPaused = false;

  const motionAllowed = () =>
    !reduceMotion.matches && !motionPaused && document.visibilityState === "visible";

  // ---- current year -------------------------------------------------------
  for (const node of document.querySelectorAll("[data-current-year]")) {
    node.textContent = String(new Date().getFullYear());
  }

  // ---- mobile navigation --------------------------------------------------
  // A disclosure: the button controls the nav, Escape closes it and returns
  // focus to the button, a link or an outside click closes it.
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const navigation = document.querySelector("[data-navigation]");
  const menuLabel = document.querySelector("[data-menu-label]");

  function setNavigation(open, { returnFocus = false } = {}) {
    if (!menuToggle || !navigation) return;
    navigation.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    if (menuLabel) menuLabel.textContent = open ? "Close navigation" : "Open navigation";
    if (returnFocus) menuToggle.focus();
  }

  if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
      const open = menuToggle.getAttribute("aria-expanded") !== "true";
      setNavigation(open);
      if (open) navigation.querySelector("a")?.focus();
    });
    for (const link of navigation.querySelectorAll("a")) {
      link.addEventListener("click", () => setNavigation(false));
    }
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navigation.classList.contains("is-open")) {
        setNavigation(false, { returnFocus: true });
      }
    });
    document.addEventListener("click", (event) => {
      if (
        navigation.classList.contains("is-open") &&
        !navigation.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setNavigation(false);
      }
    });
    // Widening past the breakpoint closes the drawer; focus inside it goes
    // back to the button so it is never stranded on a hidden link.
    const desktop = window.matchMedia("(min-width: 1101px)");
    desktop.addEventListener?.("change", (event) => {
      if (!event.matches) return;
      const focusInside = navigation.contains(document.activeElement);
      setNavigation(false, { returnFocus: focusInside && navigation.classList.contains("is-open") });
    });
  }

  // ---- FAQ: one answer at a time (native <details> works without this) ----
  const faqItems = [...document.querySelectorAll(".faq-list details")];
  for (const item of faqItems) {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      for (const other of faqItems) if (other !== item) other.open = false;
    });
  }

  // ---- scroll reveal (decorative) -----------------------------------------
  const revealNodes = [...document.querySelectorAll(".reveal")];
  if (!reduceMotion.matches && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    for (const node of revealNodes) revealObserver.observe(node);
  }
  // Never leave content hidden: if the observer is missing or slow, show it.
  window.setTimeout(() => {
    for (const node of revealNodes) node.classList.add("is-visible");
  }, reduceMotion.matches || !("IntersectionObserver" in window) ? 0 : 1500);

  // ---- posters that match the theme and the screen ------------------------
  // The <source media> picks the right clip; the poster (the final frame)
  // follows the same rules so the still matches what would play.
  const themedVideos = [...document.querySelectorAll("video[data-poster-dark]")];
  function updatePosters() {
    for (const video of themedVideos) {
      const { posterDark, posterNarrow, posterNarrowDark } = video.dataset;
      if (!video.dataset.posterLight) video.dataset.posterLight = video.getAttribute("poster");
      const dark = darkScheme.matches;
      const narrow = narrowScreen.matches;
      const next = narrow
        ? (dark ? posterNarrowDark : posterNarrow)
        : (dark ? posterDark : video.dataset.posterLight);
      if (next && video.getAttribute("poster") !== next) {
        video.setAttribute("poster", next);
        if (video.readyState > 0) video.load();
      }
    }
  }
  updatePosters();
  darkScheme.addEventListener?.("change", updatePosters);
  narrowScreen.addEventListener?.("change", updatePosters);

  // ---- motion: loops and videos run only on screen ------------------------
  const animated = [...document.querySelectorAll("[data-animate]")];
  const loops = [...document.querySelectorAll("video[data-loop]")];
  const inView = new Map();
  const toggle = document.querySelector("[data-motion-toggle]");
  const toggleLabel = document.querySelector("[data-motion-label]");
  const visible = (node) => !node.closest("[hidden]");

  function updateMotion() {
    const allowed = motionAllowed();
    root.classList.toggle("motion-paused", motionPaused);
    for (const node of animated) {
      node.classList.toggle("is-playing", allowed && inView.get(node) === true);
    }
    for (const video of loops) {
      if (!allowed || !inView.get(video) || !visible(video)) {
        video.pause();
      } else {
        const playing = video.play();
        if (playing) playing.catch(() => {});
      }
    }
    updateTour();
    updateTypers();
  }

  // ---- "voca", typed in some of the scripts the apps speak -----------------
  // The hero wordmark and the footer wordmark erase and retype "voca" in
  // another script. In the hero the mic rings pulse while it "listens" and
  // the language row lights up the one being typed. Only while on screen and
  // motion is allowed; otherwise both rest on "voca". Both are decorative
  // (aria-hidden); the heading's accessible name stays "voca".
  const vocaWords = [
    ["voca", "en"], ["вока", "ru"], ["ヴォカ", "ja"], ["वोका", "hi"], ["보카", "ko"],
    ["βόκα", "el"], ["沃卡", "zh"], ["ভোকা", "bn"], ["โวคา", "th"],
  ];
  const graphemes = (word) =>
    "Segmenter" in Intl
      ? [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(word)].map((part) => part.segment)
      : Array.from(word);

  // Each letter is its own span so it can ease in (rise, unblur) and ease
  // out (lift, fade). Typing speed wobbles a little, like a person typing.
  const wobble = (base) => base * (0.72 + Math.random() * 0.56);

  function vocaTyper(text, { onPhase = () => {}, hold = 2400 } = {}) {
    let timer = 0;
    let index = 0;
    let running = false;
    const step = (fn, delay) => { timer = window.setTimeout(fn, delay); };
    const letter = (grapheme) => {
      const span = document.createElement("span");
      span.className = "type-letter";
      span.textContent = grapheme;
      return span;
    };
    const spell = (word) => {
      text.replaceChildren(...graphemes(word).map(letter));
    };

    function cycle() {
      const next = vocaWords[(index + 1) % vocaWords.length];
      const target = graphemes(next[0]);
      let typed = 0;
      let erased = 0;
      const erase = () => {
        const live = [...text.querySelectorAll(".type-letter:not(.is-out)")];
        const last = live.at(-1);
        if (last) {
          last.classList.add("is-out");
          window.setTimeout(() => last.remove(), 220);
          erased += 1;
          // Erasing speeds up as it goes, like a held Backspace.
          step(erase, Math.max(38, 95 - erased * 16));
        } else {
          step(type, 460);
        }
      };
      const type = () => {
        if (typed === 0) {
          text.replaceChildren();
          text.lang = next[1];
          onPhase("type", next[1]);
        }
        const span = letter(target[typed]);
        span.classList.add("is-in");
        text.append(span);
        typed += 1;
        if (typed < target.length) {
          step(type, wobble(165));
        } else {
          index = (index + 1) % vocaWords.length;
          onPhase("hold", next[1]);
          step(cycle, 0);
        }
      };
      step(() => {
        onPhase("listen", next[1]);
        step(erase, 380);
      }, hold);
    }

    return {
      update(on) {
        if (on && !running) {
          running = true;
          spell(vocaWords[index][0]);
          onPhase("hold", vocaWords[index][1]);
          cycle();
        } else if (!on && running) {
          window.clearTimeout(timer);
          running = false;
          index = 0;
          text.textContent = "voca";
          text.lang = "en";
          onPhase("rest", "en");
        }
      },
    };
  }

  // The mic's rings breathe out and in while it listens, then settle back
  // from wherever they are instead of snapping.
  function micRings(svg) {
    const rings = svg ? [...svg.querySelectorAll(".mark-ring")] : [];
    let playing = [];
    return (on) => {
      if (!rings.length || typeof rings[0].animate !== "function") return;
      if (on && !playing.length) {
        playing = rings.map((ring, side) =>
          ring.animate(
            [
              { transform: "translateX(0)", opacity: 1 },
              { transform: `translateX(${side ? 16 : -16}px)`, opacity: 0.3 },
            ],
            { duration: 640, iterations: Infinity, direction: "alternate", easing: "cubic-bezier(0.45, 0, 0.55, 1)" },
          ),
        );
      } else if (!on && playing.length) {
        for (const animation of playing) {
          const ring = animation.effect.target;
          const { transform, opacity } = getComputedStyle(ring);
          animation.cancel();
          ring.animate(
            [{ transform: transform === "none" ? "translateX(0)" : transform, opacity }, { transform: "translateX(0)", opacity: 1 }],
            { duration: 420, easing: "cubic-bezier(0.22, 0.8, 0.24, 1)" },
          );
        }
        playing = [];
      }
    };
  }

  // A highlight glides to the language being typed.
  function chipGlider(list) {
    if (!list) return () => {};
    const glide = document.createElement("li");
    glide.className = "lang-glide";
    list.prepend(glide);
    let current = null;
    const place = () => {
      if (!current) return;
      glide.style.width = `${current.offsetWidth}px`;
      glide.style.height = `${current.offsetHeight}px`;
      glide.style.transform = `translate(${current.offsetLeft}px, ${current.offsetTop}px)`;
    };
    window.addEventListener("resize", place);
    return (lang) => {
      const chip = lang ? list.querySelector(`[data-lang="${lang}"]`) : null;
      const first = !current;
      for (const node of list.querySelectorAll("li[data-lang]")) node.classList.toggle("is-current", node === chip);
      current = chip;
      list.classList.toggle("is-gliding", Boolean(chip));
      if (!chip) return;
      if (first) glide.classList.add("no-move");
      place();
      if (first) requestAnimationFrame(() => glide.classList.remove("no-move"));
    };
  }

  const typers = [];
  const heroWord = document.querySelector("[data-hero-word]");
  const heroText = heroWord?.querySelector("[data-voca-type]");
  const heroLangs = document.querySelector("[data-voca-langs]");
  if (heroWord && heroText) {
    // Measure "voca" (once the display font is in) on a hidden copy, so the
    // pin is right even if typing has already started.
    const box = heroText.parentElement;
    const pinWidth = () => {
      const probe = box.cloneNode(true);
      probe.querySelector("[data-voca-type]").textContent = "voca";
      probe.querySelector("[data-voca-type]").lang = "en";
      probe.style.cssText = "position:absolute;visibility:hidden;width:auto";
      probe.querySelector(".wordmark-caret")?.remove();
      box.after(probe);
      const em = parseFloat(getComputedStyle(box).fontSize) || 1;
      box.style.width = `${(probe.getBoundingClientRect().width / em).toFixed(3)}em`;
      probe.remove();
    };
    pinWidth();
    document.fonts?.ready.then(pinWidth);
    const rings = micRings(heroWord.querySelector(".wordmark-mark"));
    const chips = chipGlider(heroLangs);
    typers.push({
      node: heroWord,
      typer: vocaTyper(heroText, {
        onPhase(phase, lang) {
          heroWord.dataset.phase = phase;
          rings(phase === "listen");
          // While it listens the old word is still being erased: keep its chip.
          if (phase === "listen") return;
          chips(phase === "rest" ? null : lang);
        },
      }),
    });
  }
  const footerText = document.querySelector("[data-wordmark-type]");
  const footerCaret = footerText?.parentElement.querySelector(".caret");
  if (footerText && footerCaret) {
    typers.push({ node: footerCaret, typer: vocaTyper(footerText, { hold: 2200 }) });
  }

  function updateTypers() {
    for (const { node, typer } of typers) typer.update(motionAllowed() && inView.get(node) === true);
  }

  // Motion is watched from the first moment it is allowed: on load, or later
  // when the visitor turns reduced motion off, so the loops and the Pause
  // motion button come back without a reload.
  let motionObserver = null;
  function allowMotion() {
    if (!("IntersectionObserver" in window)) return;
    if (!motionObserver) {
      motionObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) inView.set(entry.target, entry.isIntersecting);
          updateMotion();
        },
        { threshold: 0.25 },
      );
      for (const node of [...animated, ...loops]) motionObserver.observe(node);
      if (stage) motionObserver.observe(stage);
    }
    if (toggle) toggle.hidden = false;
    updateMotion();
  }

  // ---- hero: the same sentence on each device -----------------------------
  // The rail is hidden in the markup and shown here, so there is never a
  // button that does nothing. A short tour moves through the devices while
  // motion is allowed and stops for good once the visitor picks one.
  const stage = document.querySelector("[data-stage]");
  const rail = document.querySelector("[data-device-rail]");
  const buttons = [...document.querySelectorAll("[data-device-button]")];
  const panels = buttons.map((button) => document.getElementById(button.getAttribute("aria-controls")));
  const sayWords = document.querySelector("[data-say-words]");
  const sayWho = document.querySelector("[data-say-who]");
  const whereLabel = document.querySelector("[data-where-label]");
  let current = 0;
  let tourTimer = 0;
  let tourStopped = false;

  // Under the clip: where to get the app for the device on show, and its
  // source. Without JavaScript every row is listed.
  const getRows = [...document.querySelectorAll("[data-get-for]")];
  function showGet(device) {
    if (!device) return;
    for (const row of getRows) {
      row.hidden = !row.dataset.getFor.split(" ").includes(device);
      for (const link of row.querySelectorAll("[data-get-only]")) link.hidden = link.dataset.getOnly !== device;
    }
  }

  function showDevice(index) {
    current = (index + buttons.length) % buttons.length;
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === current)));
    panels.forEach((panel, i) => {
      if (!panel) return;
      panel.hidden = i !== current;
      if (i !== current) panel.querySelector("video")?.pause();
    });
    const panel = panels[current];
    if (panel && sayWords && panel.dataset.say) sayWords.textContent = panel.dataset.say;
    if (panel && sayWho) sayWho.textContent = panel.dataset.who || "you say";
    if (panel && stage) stage.dataset.device = panel.dataset.device || "";
    if (panel && whereLabel && panel.dataset.where) whereLabel.textContent = panel.dataset.where;
    if (stage) stage.toggleAttribute("data-other-sentence", Boolean(panel?.hasAttribute("data-other-sentence")));
    showGet(panel?.dataset.device);
    const video = panel?.querySelector("video");
    if (video) {
      video.currentTime = 0;
      inView.set(video, inView.get(stage) === true);
    }
    updateMotion();
  }

  function updateTour() {
    window.clearTimeout(tourTimer);
    if (tourStopped || !rail || rail.hidden || !motionAllowed() || inView.get(stage) !== true) return;
    const video = panels[current]?.querySelector("video");
    // A clip plays through once before the tour moves on; a still holds.
    const wait = video && Number.isFinite(video.duration) && video.duration > 0
      ? Math.max(4000, (video.duration - video.currentTime) * 1000 + 600)
      : 6500;
    tourTimer = window.setTimeout(() => showDevice(current + 1), wait);
  }

  if (stage && rail && buttons.length && panels.every(Boolean)) {
    rail.hidden = false;
    showGet(panels[current]?.dataset.device);
    buttons.forEach((button, index) => {
      button.addEventListener("click", () => {
        tourStopped = true;
        window.clearTimeout(tourTimer);
        showDevice(index);
      });
    });
    for (const panel of panels) {
      panel.querySelector("video")?.addEventListener("loadedmetadata", updateTour);
    }
  }

  if (!reduceMotion.matches) allowMotion();

  if (toggle) {
    toggle.addEventListener("click", () => {
      motionPaused = !motionPaused;
      toggle.setAttribute("aria-pressed", String(motionPaused));
      if (toggleLabel) toggleLabel.textContent = motionPaused ? "Play motion" : "Pause motion";
      updateMotion();
    });
  }

  document.addEventListener("visibilitychange", updateMotion);
  reduceMotion.addEventListener?.("change", () => {
    if (reduceMotion.matches) {
      for (const video of loops) video.pause();
      for (const node of animated) node.classList.remove("is-playing");
      window.clearTimeout(tourTimer);
      updateTypers();
      if (toggle) toggle.hidden = true;
    } else {
      allowMotion();
    }
  });
})();
