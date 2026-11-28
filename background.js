// Iris service worker — minimal. Install log + context-menu shortcut.
// AI lives in the popup bundle (needs DOM + user activation for Nano).
chrome.runtime.onInstalled.addListener(() => {
  console.log("[iris] installed — open the test article and click the Iris icon.");
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type === "IRIS_PING") sendResponse?.({ ok: true, v: "0.1.0" });
  return false;
});
