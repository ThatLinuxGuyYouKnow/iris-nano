/* Iris content script — runs in the page (isolated world).
 * Responsibilities:
 *  1. __irisExtract(): find readable blocks, tag them, return text for AI.
 *  2. IRIS_APPLY: enlarge/spacing, highlight key phrases, insert plain
 *     rewrites with an original/simple toggle, hydrate DOM tags for AT.
 *  3. IRIS_RESTORE: put the original page back.
 * No Firebase SDK here — AI runs in the popup bundle; this file stays
 * dependency-free so it works on any article page.
 */
(() => {
  const IRIS_ATTR = "data-iris-id";
  const SNAPSHOT_KEY = "__irisSnapshot";
  let applied = false;

  function visible(el) {
    const r = el.getBoundingClientRect?.();
    if (!r) return false;
    return r.width > 40 && r.height > 8;
  }

  function mainRoot() {
    return (
      document.querySelector("article") ||
      document.querySelector("main") ||
      document.querySelector(".post, .article, .content, #content") ||
      document.body
    );
  }

  /** Extract up to ~20 readable blocks. Called from popup via executeScript. */
  function extract() {
    const root = mainRoot();
    const candidates = [...root.querySelectorAll("p, div, li, blockquote, section")]
      .filter((el) => !el.closest("[data-iris-ui]"))
      .filter((el) => {
        // Keep leaf-ish blocks with real text; skip nav/chrome.
        if (el.closest("nav, header, footer, aside, form, button, script, style"))
          return false;
        const t = (el.innerText || "").trim();
        if (t.length < 60 || t.length > 4000) return false;
        // Skip containers that just wrap other candidates.
        const kids = [...el.children].filter((c) =>
          /^(P|DIV|LI|BLOCKQUOTE|SECTION)$/.test(c.tagName)
        );
        if (kids.length > 2) return false;
        return visible(el);
      })
      .slice(0, 20);

    const chunks = candidates.map((el, i) => {
      el.setAttribute(IRIS_ATTR, String(i));
      return { id: i, text: (el.innerText || "").trim().slice(0, 1200) };
    });

    // Second pass: short heading-like divs (subheads) that body-text
    // filters miss — exactly what screen-reader users need as <h2>.
    let nextId = chunks.length;
    [...root.querySelectorAll("div")]
      .filter((el) => !el.hasAttribute(IRIS_ATTR))
      .filter((el) => !el.closest("[data-iris-ui]"))
      .filter((el) => {
        if (el.closest("nav, header, footer, aside, form, button, script, style"))
          return false;
        const t = (el.innerText || "").trim();
        if (t.length < 8 || t.length > 140 || /[.!?]$/.test(t)) return false;
        if (/<(a|button|input)[\s>]/i.test(el.innerHTML)) return false;
        return visible(el);
      })
      .slice(0, 8)
      .forEach((el) => {
        el.setAttribute(IRIS_ATTR, String(nextId));
        chunks.push({ id: nextId, text: (el.innerText || "").trim().slice(0, 300) });
        nextId += 1;
      });

    const h1 =
      document.querySelector("h1")?.innerText?.trim() ||
      document.title ||
      "Untitled article";

    return {
      title: h1.slice(0, 200),
      url: location.href,
      fullText: chunks.map((c) => c.text).join("\n\n").slice(0, 12000),
      chunks,
    };
  }

  window.__irisExtract = extract;

  function snapshot() {
    if (window[SNAPSHOT_KEY]) return;
    window[SNAPSHOT_KEY] = document.documentElement.outerHTML;
  }

  function restore() {
    const snap = window[SNAPSHOT_KEY];
    if (!snap) return false;
    // Re-parse to drop all Iris nodes/attributes, keep original listeners lost
    // — acceptable for a PoC restore (full reload is the alternative).
    document.open();
    document.write(snap);
    document.close();
    window[SNAPSHOT_KEY] = null;
    applied = false;
    return true;
  }

  function ensureLandmarks() {
    const body = document.body;
    if (!document.getElementById("iris-skip")) {
      const skip = document.createElement("a");
      skip.id = "iris-skip";
      skip.href = "#iris-main";
      skip.textContent = "Skip to article content";
      skip.setAttribute("data-iris-ui", "1");
      skip.className = "iris-skip";
      body.prepend(skip);
    }
    let main = document.getElementById("iris-main");
    if (!main) {
      main = document.createElement("main");
      main.id = "iris-main";
      main.setAttribute("data-iris-ui", "1");
      // Move tagged blocks into the landmark for clean screen-reader nav.
      const blocks = [...document.querySelectorAll(`[${IRIS_ATTR}]`)];
      const first = blocks[0];
      if (first && first.parentElement) {
        first.parentElement.insertBefore(main, first);
        blocks.forEach((b) => main.appendChild(b));
      }
    }
    // Images without alt get a label so AT stops guessing filenames.
    document.querySelectorAll("img:not([alt])").forEach((img) => {
      img.setAttribute("alt", "Illustration for the surrounding article section.");
    });
    document.querySelectorAll("img[alt='']").forEach((img) => {
      img.setAttribute("role", "presentation");
    });
    document.documentElement.setAttribute("lang", document.documentElement.lang || "en");
  }

  function hydrateHeadings(suggested) {
    // Promote short all-caps/bold divs acting as headings; label sections.
    const blocks = [...document.querySelectorAll(`[${IRIS_ATTR}]`)];
    blocks.forEach((el, idx) => {
      const text = (el.innerText || "").trim();
      const looksHeading =
        text.length < 120 && !/[.!?]$/.test(text) && el.tagName === "DIV";
      const suggestion = suggested?.[idx];
      if (looksHeading && !el.closest("h1,h2,h3")) {
        const h = document.createElement("h2");
        h.className = "iris-heading";
        h.textContent = suggestion || text.slice(0, 100);
        h.setAttribute(IRIS_ATTR, el.getAttribute(IRIS_ATTR));
        el.replaceWith(h);
      } else {
        el.setAttribute("role", "paragraph");
        if (suggestion) el.setAttribute("aria-label", suggestion.slice(0, 140));
      }
    });
  }

  function applyReadingStyles(prefs) {
    const root = document.getElementById("iris-main") || document.body;
    // Multi-profile: each ticked profile adds its style layer, so
    // dyslexia + ADHD composes instead of forcing a single choice.
    const profiles = new Set(
      Array.isArray(prefs.profiles)
        ? prefs.profiles
        : prefs.profile
          ? [prefs.profile] // legacy single-select popup
          : []
    );
    root.classList.add("iris-on");
    root.classList.toggle("iris-dyslexia", profiles.has("dyslexia"));
    root.classList.toggle("iris-adhd", profiles.has("adhd"));
    root.classList.toggle("iris-focus", profiles.has("focus"));
    root.classList.toggle("iris-enlarge", !!prefs.enlarge);
    document.documentElement.classList.add("iris-active");
    document.documentElement.classList.toggle("iris-focus-page", profiles.has("focus"));
    return profiles;
  }

  /** Focus mode: hide page chrome/ads/overlays outside the article. */
  function stripDistractions() {
    const main = document.getElementById("iris-main");
    const keep = (el) =>
      !main ||
      (el !== main &&
        !main.contains(el) &&
        !el.contains(main) &&
        !el.closest("[data-iris-ui]"));
    const selectors =
      'nav, header, footer, aside, iframe, [role="navigation"], [role="banner"], ' +
      '[role="contentinfo"], [role="complementary"], [class*="advert" i], ' +
      '[class*="sidebar" i], [class*="popup" i], [class*="modal" i], ' +
      '[class*="newsletter" i], [class*="cookie" i], [class*="promo" i]';
    document.querySelectorAll(selectors).forEach((el) => {
      if (keep(el)) el.classList.add("iris-focus-hidden");
    });
    // Fixed/sticky bars and overlays are the worst focus killers.
    document.querySelectorAll("body *").forEach((el) => {
      if (!keep(el)) return;
      try {
        const pos = getComputedStyle(el).position;
        if (pos === "fixed" || pos === "sticky")
          el.classList.add("iris-focus-hidden");
      } catch {}
    });
  }

  /** Focus mode: spotlight the blocks that matter (rewritten/highlighted/first). */
  function spotlight(blocks, rewrites) {
    const byId = new Map(
      blocks.map((el) => [Number(el.getAttribute(IRIS_ATTR)), el])
    );
    const picked = [];
    const add = (el) => {
      if (el && el.tagName !== "H2" && !picked.includes(el)) picked.push(el);
    };
    (rewrites || []).forEach((r) => add(byId.get(r.id)));
    blocks.forEach((el) => {
      if (el.querySelector("mark")) add(el);
    });
    add(blocks.find((el) => el.tagName !== "H2"));
    picked.slice(0, 6).forEach((el) => el.classList.add("iris-important"));
    return Math.min(picked.length, 6);
  }

  function escapeReg(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function highlight(blocks, phrases) {
    if (!phrases?.length) return;
    // Longest first so overlapping phrases don't nest.
    const sorted = [...new Set(phrases)].filter(Boolean).sort((a, b) => b.length - a.length).slice(0, 8);
    for (const el of blocks) {
      // Skip already-highlighted / heading nodes.
      if (el.tagName === "H2" || el.querySelector("mark")) continue;
      let html = el.innerHTML;
      // Don't fight existing markup: only highlight in text when no child tags.
      if (/<(a|button|code|mark)[\s>]/i.test(html)) continue;
      for (const ph of sorted) {
        const needle = escapeReg(ph.trim());
        if (needle.length < 8) continue;
        const re = new RegExp(`(${needle})`, "i");
        if (re.test(el.textContent)) {
          html = html.replace(re, "<mark class=\"iris-mark\">$1</mark>");
          break; // one highlight per block keeps ADHD calm
        }
      }
      el.innerHTML = html;
    }
  }

  function simplify(blocks, rewrites) {
    if (!rewrites?.length) return;
    const byId = new Map(rewrites.map((r) => [r.id, r.simple]));
    for (const el of blocks) {
      const id = Number(el.getAttribute(IRIS_ATTR));
      const simple = byId.get(id);
      if (!simple || el.tagName === "H2") continue;
      const original = el.innerHTML;
      const box = document.createElement("div");
      box.className = "iris-rewrite";
      box.setAttribute("data-iris-ui", "1");
      const badge = document.createElement("button");
      badge.type = "button";
      badge.className = "iris-toggle";
      badge.setAttribute("aria-expanded", "true");
      badge.textContent = "Plain version · show original";
      const p = document.createElement("p");
      p.className = "iris-simple";
      p.textContent = simple;
      badge.addEventListener("click", () => {
        const showing = box.dataset.mode !== "orig";
        box.dataset.mode = showing ? "orig" : "simple";
        badge.setAttribute("aria-expanded", String(!showing));
        badge.textContent = showing ? "Original wording · show plain" : "Plain version · show original";
        p.textContent = showing ? el.textContent.trim().slice(0, 600) : simple;
        void original;
      });
      box.append(badge, p);
      el.after(box);
      el.classList.add("iris-original-collapsed");
    }
  }

  function summaryBanner(summary, source) {
    const old = document.getElementById("iris-summary");
    if (old) old.remove();
    if (!summary) return;
    const banner = document.createElement("section");
    banner.id = "iris-summary";
    banner.setAttribute("data-iris-ui", "1");
    banner.setAttribute("aria-label", "Iris plain-language summary");
    const label = source === "ON_DEVICE" ? "· rewritten on-device 🔒" : source === "IN_CLOUD" ? "· rewritten in cloud ☁️" : "· local preview";
    banner.innerHTML = `<h2>TL;DR ${label}</h2><p></p>`;
    banner.querySelector("p").textContent = summary;
    const main = document.getElementById("iris-main") || document.body;
    main.prepend(banner);
  }

  chrome.runtime?.onMessage?.addListener((msg, _sender, sendResponse) => {
    try {
      if (msg?.type === "IRIS_APPLY") {
        snapshot();
        ensureLandmarks();
        hydrateHeadings(msg.result?.headings);
        const profiles = applyReadingStyles(msg.prefs || {});
        if (profiles.has("focus")) stripDistractions();
        const blocks = [...document.querySelectorAll(`[${IRIS_ATTR}]`)];
        if (msg.prefs?.highlight !== false) highlight(blocks, msg.result?.keyPhrases);
        if (msg.prefs?.simplify !== false) simplify(blocks, msg.result?.rewrites);
        const important = profiles.has("focus")
          ? spotlight(blocks, msg.result?.rewrites)
          : 0;
        summaryBanner(msg.result?.summary, msg.inferenceSource);
        applied = true;
        sendResponse?.({ ok: true, blocks: blocks.length, important });
      } else if (msg?.type === "IRIS_RESTORE") {
        const ok = restore();
        sendResponse?.({ ok });
      }
    } catch (e) {
      sendResponse?.({ ok: false, error: String(e?.message || e) });
    }
    return false;
  });
})();
