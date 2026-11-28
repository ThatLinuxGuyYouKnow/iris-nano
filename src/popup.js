// Iris popup — preference UI + hybrid AI call + apply/restore messaging.
// Bundled with esbuild into popup.bundle.js (MV3 forbids remote scripts, so
// firebase/* is bundled locally — no CDN).

import {
  getIrisModel,
  isFirebaseConfigured,
  IRIS_RESULT_SCHEMA,
} from "./firebase-init.js";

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
    profile: "dyslexia",
    enlarge: true,
    highlight: true,
    simplify: true,
  });
  return d;
}

async function savePrefs(p) {
  await chrome.storage.local.set(p);
}

function readUI() {
  const profile =
    document.querySelector('input[name="profile"]:checked')?.value ||
    "dyslexia";
  return {
    profile,
    enlarge: $("opt-enlarge").checked,
    highlight: $("opt-highlight").checked,
    simplify: $("opt-simplify").checked,
  };
}

function paintUI(p) {
  document.querySelectorAll('input[name="profile"]').forEach((r) => {
    r.checked = r.value === p.profile;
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
  return (
    `You are Iris, an accessibility engine that rewrites dense web text for ` +
    `readers with dyslexia and ADHD, and for screen-reader users. Profile: ${prefs.profile}. ` +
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
        // Attach structured-output schema when the SDK supports it; older
        // builds ignore unknown fields safely inside generationConfig.
        try {
          model.generationConfig = {
            ...(model.generationConfig || {}),
            responseMimeType: "application/json",
            responseSchema: IRIS_RESULT_SCHEMA,
          };
        } catch {}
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
  } catch (e) {
    console.warn("[iris] fix failed:", e);
    setStatus(e?.message || "Something went wrong.", "error");
  } finally {
    $("fixBtn").disabled = false;
  }
}

async function onRestore() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id) await sendToContent(tab.id, { type: "IRIS_RESTORE" });
    setStatus("Original page restored.", "");
    setBadge("READY");
    $("summaryWrap").hidden = true;
  } catch (e) {
    setStatus("Could not reach the page.", "error");
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  const prefs = await getPrefs();
  paintUI(prefs);
  setBadge("READY");
  setStatus("Pick a profile, then fix the page.", "");
  document
    .querySelectorAll('input[name="profile"], #opt-enlarge, #opt-highlight, #opt-simplify')
    .forEach((el) => el.addEventListener("change", () => savePrefs(readUI())));
  $("fixBtn").addEventListener("click", onFix);
  $("restoreBtn").addEventListener("click", onRestore);
});
