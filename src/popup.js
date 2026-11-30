// Iris popup — preference UI + hybrid AI call + apply/restore messaging.
// Bundled with esbuild into popup.bundle.js (MV3 forbids remote scripts, so
// firebase/* is bundled locally — no CDN).

import { getIrisModel, isFirebaseConfigured } from "./firebase-init.js";
import { speakText, stopSpeaking } from "./tts.js";

// Every profile the reader ticks adds its clause to the prompt and its
// style layer on the page — dyslexia + ADHD (or any combo) composes.
const PROFILE_CLAUSES = {
  dyslexia:
    "dyslexia-friendly wording: short common words, grade 6 level, generous plain-language rewrites",
  adhd: "ADHD-friendly structure: TL;DR summary first, punchy key phrases that pop, one highlight per block",
  "screen-reader":
    "screen-reader navigation: clear accessible headings and descriptive labels in logical order",
  focus:
    "focus mode: rank only the most important ideas, keep key phrases tight and scannable, short headings so the reader can lock onto one block at a time",
};
const PROFILE_NAMES = {
  dyslexia: "dyslexia",
  adhd: "ADHD",
  "screen-reader": "screen-reader users",
  focus: "focus (distraction-free reading)",
};
const validProfiles = (list) =>
  [...new Set(list)].filter((p) => PROFILE_CLAUSES[p]);

// Exported for automated testing (Node harness imports this module with
// chrome/document shims). Harmless in the esbuild IIFE bundle.
export { buildPrompt, getPrefs, validProfiles, PROFILE_CLAUSES };

let lastSummary = "";
let readingAudio = null;

const $ = (id) => document.getElementById(id);
const statusEl = () => $("status");
const badgeEl = () => $("inferenceBadge");

function setStatus(msg, kind = "") {
  const el = statusEl();
  el.textContent = msg;
  el.dataset.kind = kind;
}

function setBadge(source) {
  const el = badgeEl();
  const map = {
    ON_DEVICE: ["ON-DEVICE · Gemini Nano", "on"],
    IN_CLOUD: ["CLOUD · Gemini", "cloud"],
    LOCAL_FALLBACK: ["LOCAL FALLBACK · no AI keys", "fallback"],
  };
  const [label, cls] = map[source] || ["READY", "fallback"];
  el.textContent = label;
  el.className = "badge " + cls;
}

async function getPrefs() {
  const d = await chrome.storage.local.get({
    profiles: null,
    profile: null, // legacy single-select — migrated once, then removed
    enlarge: true,
    highlight: true,
    simplify: true,
  });
  let profiles = Array.isArray(d.profiles) ? validProfiles(d.profiles) : [];
  if (!profiles.length && typeof d.profile === "string")
    profiles = validProfiles([d.profile]);
  if (!profiles.length) profiles = ["dyslexia"];
  if (d.profile) chrome.storage.local.remove("profile").catch?.(() => {});
  return {
    profiles,
    enlarge: d.enlarge !== false,
    highlight: d.highlight !== false,
    simplify: d.simplify !== false,
  };
}

async function savePrefs(p) {
  await chrome.storage.local.set(p);
}

function readUI() {
  const profiles = validProfiles(
    [...document.querySelectorAll('input[name="profile"]:checked')].map(
      (el) => el.value
    )
  );
  return {
    profiles: profiles.length ? profiles : ["dyslexia"],
    enlarge: $("opt-enlarge").checked,
    highlight: $("opt-highlight").checked,
    simplify: $("opt-simplify").checked,
  };
}

function paintUI(p) {
  const profiles = Array.isArray(p.profiles)
    ? p.profiles
    : typeof p.profile === "string"
      ? [p.profile]
      : ["dyslexia"];
  document.querySelectorAll('input[name="profile"]').forEach((r) => {
    r.checked = profiles.includes(r.value);
  });
  $("opt-enlarge").checked = !!p.enlarge;
  $("opt-highlight").checked = !!p.highlight;
  $("opt-simplify").checked = !!p.simplify;
  $("firebaseState").textContent = isFirebaseConfigured()
    ? "Firebase AI Logic: configured ✓"
    : "Firebase AI Logic: not configured — local fallback will demo the UX";
  $("firebaseState").dataset.ok = isFirebaseConfigured() ? "1" : "0";
}

async function getArticleFromPage() {
  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });
  if (!tab?.id) throw new Error("No active tab.");
  const res = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () =>
      typeof window.__irisExtract === "function"
        ? window.__irisExtract()
        : { error: "IRIS_CONTENT_MISSING" },
  });
  const payload = res?.[0]?.result;
  if (!payload || payload.error) {
    throw new Error(
      "Could not read this page. Open the test article or any article page, then try again."
    );
  }
  return { tabId: tab.id, article: payload };
}

function buildPrompt(article, prefs) {
  const chunks = article.chunks
    .slice(0, 14)
    .map((c) => `[${c.id}] ${c.text.slice(0, 700)}`)
    .join("\n\n");
  const who = prefs.profiles.map((p) => PROFILE_NAMES[p]).join(" + ");
  const how = prefs.profiles.map((p) => PROFILE_CLAUSES[p]).join("; ");
  return (
    `You are Iris, an accessibility engine that rewrites dense web text. ` +
    `Readers: ${who}. Adapt everything for — ${how}. ` +
    `Return JSON ONLY matching the provided schema. Rules: ` +
    `summary = 2 plain sentences, grade 6 level. ` +
    `keyPhrases = up to 8 exact substrings from the text (3-6 words each). ` +
    `rewrites = for chunks with sentences over ~20 words, a shorter simpler version ` +
    `keeping names, numbers, and meaning; skip easy chunks. ` +
    `headings = one short accessible heading per chunk in order.\n\nARTICLE:\n${chunks}`
  );
}

/** Local heuristic fallback — full UX works with zero Firebase setup. */
function localFallback(article, prefs) {
  const STOP = new Set(
    "the,a,an,and,or,of,to,in,on,for,with,as,by,at,from,is,are,was,were,it,its,that,this,these,those,be,been,have,has,had,will,would,can,could,should,i,you,we,they,he,she".split(
      ","
    )
  );
  const freq = new Map();
  const words = article.fullText.toLowerCase().match(/[a-z][a-z\-]{2,}/g) || [];
  for (const w of words) {
    if (!STOP.has(w)) freq.set(w, (freq.get(w) || 0) + 1);
  }
  const top = [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([w]) => w);
  const sentences = article.fullText.match(/[^.!?]+[.!?]/g) || [];
  const keyPhrases = [];
  for (const s of sentences) {
    const hit = top.filter((t) => s.toLowerCase().includes(t)).slice(0, 2);
    if (hit.length && keyPhrases.length < 8) {
      const five = s.trim().split(/\s+/).slice(0, 6).join(" ");
      if (five.length > 12) keyPhrases.push(five.replace(/[“”"']/g, ""));
    }
    if (keyPhrases.length >= 8) break;
  }
  const rewrites = [];
  for (const c of article.chunks.slice(0, 14)) {
    const long = c.text.match(/[^.!?]{120,}[.!?]/g) || [];
    if (long.length) {
      let simple = long[0].trim();
      simple = simple
        .replace(/, which|; however,| — | – /g, ". ")
        .replace(/\s+/g, " ")
        .slice(0, 220);
      rewrites.push({ id: c.id, simple });
      if (rewrites.length >= 8) break;
    }
  }
  const summary =
    (sentences[0]?.trim() || "This page explains a technical idea.") +
    " " +
    (sentences[1]?.trim() || "Iris made it shorter and easier to scan.");
  return {
    summary: summary.slice(0, 400),
    keyPhrases: [...new Set(keyPhrases)].slice(0, 8),
    rewrites,
    headings: article.chunks
      .slice(0, 14)
      .map((c, i) => `Section ${i + 1}: ${c.text.split(/\s+/).slice(0, 5).join(" ")}`),
    _fallback: true,
  };
}

function coerceResult(raw, article) {
  // Accept {summary,keyPhrases,rewrites} or {response:{...}} or raw JSON string.
  let o = raw;
  if (typeof o === "string") {
    const m = o.match(/\{[\s\S]*\}/);
    o = JSON.parse(m ? m[0] : o);
  }
  if (o && typeof o === "object" && o.response && typeof o.response === "object") o = o.response;
  const out = {
    summary: String(o?.summary || "").slice(0, 600),
    keyPhrases: Array.isArray(o?.keyPhrases)
      ? o.keyPhrases.map(String).slice(0, 8)
      : [],
    rewrites: Array.isArray(o?.rewrites)
      ? o.rewrites
          .filter((r) => r && Number.isInteger(r.id) && typeof r.simple === "string")
          .slice(0, 12)
      : [],
    headings: Array.isArray(o?.headings) ? o.headings.map(String).slice(0, 14) : [],
  };
  if (!out.summary) {
    return localFallback(article, readUI());
  }
  return out;
}

async function sendToContent(tabId, msg) {
  await chrome.tabs.sendMessage(tabId, msg);
}

async function onFix() {
  const prefs = readUI();
  await savePrefs(prefs);
  setStatus("Reading page…", "busy");
  $("fixBtn").disabled = true;
  try {
    const { tabId, article } = await getArticleFromPage();
    if (!article.chunks?.length) {
      setStatus("No readable paragraphs found on this page.", "error");
      return;
    }

    let result = null;
    let source = "LOCAL_FALLBACK";

    if (isFirebaseConfigured()) {
      setStatus("Warming on-device model (Gemini Nano)…", "busy");
      try {
        const { model } = await getIrisModel((p) => {
          if (typeof p === "number")
            setStatus(`Downloading on-device model… ${Math.round(p * 100)}%`, "busy");
        });
        setStatus(
          `Rewriting ${Math.min(article.chunks.length, 14)} sections… (on-device first, cloud fallback)`,
          "busy"
        );
        // Structured output (responseMimeType + responseSchema) is baked
        // into the model at creation inside inCloudParams (firebase-init.js).
        // Top-level overrides are ignored by the SDK in hybrid mode, so
        // nothing to attach here — prompt already demands JSON-only.
        const prompt = buildPrompt(article, prefs);
        const aiResult = await model.generateContent(prompt);
        const responseText =
          aiResult?.response?.text?.() ??
          aiResult?.response?.text ??
          JSON.stringify(aiResult);
        source =
          aiResult?.response?.inferenceSource ||
          (typeof responseText === "string" && responseText.length ? "IN_CLOUD" : "IN_CLOUD");
        result = coerceResult(responseText, article);
      } catch (e) {
        console.warn("[iris] AI call failed, using local fallback:", e);
        result = localFallback(article, prefs);
        source = "LOCAL_FALLBACK";
      }
    } else {
      setStatus("No Firebase keys — using built-in local rewrite.", "busy");
      await new Promise((r) => setTimeout(r, 350));
      result = localFallback(article, prefs);
    }

    setBadge(source);
    setStatus(
      source === "ON_DEVICE"
        ? "Rewrote on your device — private, no data left your machine."
        : source === "IN_CLOUD"
          ? "Rewrote via cloud fallback (Nano unavailable here)."
          : "Rewrote with local fallback. Add Firebase keys for Nano + cloud AI.",
      "ok"
    );

    await sendToContent(tabId, {
      type: "IRIS_APPLY",
      prefs,
      result,
      inferenceSource: source,
    });
    $("summaryPreview").textContent = result.summary || "";
    $("summaryWrap").hidden = !result.summary;
    // TTS is cloud-only, so the button appears only when Firebase is set up.
    lastSummary = result.summary || "";
    readingAudio = null;
    $("readBtn").textContent = "🔊 Read summary aloud";
    $("readBtn").hidden = !(lastSummary && isFirebaseConfigured());
  } catch (e) {
    console.warn("[iris] fix failed:", e);
    setStatus(e?.message || "Something went wrong.", "error");
  } finally {
    $("fixBtn").disabled = false;
  }
}

async function onRestore() {
  try {
    stopSpeaking();
    readingAudio = null;
    lastSummary = "";
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id) await sendToContent(tab.id, { type: "IRIS_RESTORE" });
    setStatus("Original page restored.", "");
    setBadge("READY");
    $("summaryWrap").hidden = true;
    $("readBtn").hidden = true;
    $("readBtn").textContent = "🔊 Read summary aloud";
  } catch (e) {
    setStatus("Could not reach the page.", "error");
  }
}

async function onReadAloud() {
  const btn = $("readBtn");
  if (readingAudio) {
    stopSpeaking();
    readingAudio = null;
    btn.textContent = "🔊 Read summary aloud";
    setStatus("Stopped.", "");
    return;
  }
  if (!lastSummary) {
    setStatus("Fix the page first — then I can read the summary.", "error");
    return;
  }
  btn.disabled = true;
  setStatus("Voicing summary… (cloud TTS)", "busy");
  try {
    const { app } = await getIrisModel();
    readingAudio = await speakText(app, lastSummary, {
      onEnded: (err) => {
        readingAudio = null;
        btn.textContent = "🔊 Read summary aloud";
        if (err) setStatus("Could not play the audio.", "error");
        else setStatus("Finished reading.", "ok");
      },
    });
    btn.textContent = "⏹ Stop reading";
    setStatus("Reading the summary aloud…", "ok");
  } catch (e) {
    console.warn("[iris] TTS failed:", e);
    setStatus(
      e?.code === "FIREBASE_NOT_CONFIGURED"
        ? "Read-aloud needs Firebase keys (cloud TTS)."
        : `Could not voice the summary: ${e?.message || e}`,
      "error"
    );
  } finally {
    btn.disabled = false;
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  const prefs = await getPrefs();
  paintUI(prefs);
  setBadge("READY");
  setStatus("Pick profiles, then fix the page.", "");
  document
    .querySelectorAll('input[name="profile"], #opt-enlarge, #opt-highlight, #opt-simplify')
    .forEach((el) => el.addEventListener("change", () => savePrefs(readUI())));
  $("fixBtn").addEventListener("click", onFix);
  $("restoreBtn").addEventListener("click", onRestore);
  $("readBtn").addEventListener("click", onReadAloud);
});
