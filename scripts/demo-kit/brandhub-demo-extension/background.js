/**
 * FPTU Campaign Content Kit — Background Worker (Manifest V3 · v1.6.12 · Multi-Browser)
 * Compatible with Google Chrome, Microsoft Edge, Brave, Opera, Cốc Cốc, Vivaldi, and Firefox 128+.
 */
(function () {
  "use strict";

  const KIT_VERSION = "1.6.12";
  const extApi = typeof browser !== "undefined" ? browser : chrome;

  function isBrandHubTabUrl(urlStr) {
    if (!urlStr) return false;
    try {
      const u = new URL(urlStr);
      return (
        u.hostname === "brandhub.id.vn" ||
        u.hostname.endsWith(".brandhub.id.vn") ||
        ((u.hostname === "localhost" || u.hostname === "127.0.0.1") && u.port === "3000")
      );
    } catch (_) {
      return false;
    }
  }

  function injectScriptsIntoTab(tabId) {
    if (!extApi.scripting || !extApi.scripting.executeScript) {
      return Promise.reject(new Error("Trình duyệt không hỗ trợ scripting API."));
    }
    return Promise.resolve()
      .then(function () {
        return extApi.scripting
          .executeScript({
            target: { tabId: tabId },
            world: "MAIN",
            files: ["bridge/pageFillers.js"]
          })
          .catch(function () {
            // Fallback: inTabAssistant.js will inject bridge/pageFillers.js via web_accessible_resources
            return null;
          });
      })
      .then(function () {
        return extApi.scripting.executeScript({
          target: { tabId: tabId },
          files: ["shared/demoPresets.js", "content/inTabAssistant.js"]
        });
      });
  }

  function reinjectAllOpenBrandHubTabs(reloadTabsFirst) {
    return new Promise(function (resolve) {
      try {
        extApi.tabs.query({}, async function (tabs) {
          let count = 0;
          for (const t of tabs || []) {
            if (t && t.id && isBrandHubTabUrl(t.url)) {
              try {
                if (reloadTabsFirst) {
                  extApi.tabs.reload(t.id);
                } else {
                  await injectScriptsIntoTab(t.id);
                }
                count++;
              } catch (_) {}
            }
          }
          resolve(count);
        });
      } catch (_) {
        resolve(0);
      }
    });
  }

  extApi.runtime.onInstalled.addListener(function () {
    try {
      extApi.storage.local.get(["bh_kit_settings"], function (res) {
        if (!res || !res.bh_kit_settings) {
          extApi.storage.local.set({
            bh_kit_settings: {
              showInTabPill: true,
              pillExpanded: true,
              typewriter: false,
              customIds: {}
            }
          });
        }
      });
      // Automatically hot-upgrade all open BrandHub tabs whenever extension is installed or reloaded!
      void reinjectAllOpenBrandHubTabs(false);
    } catch (_) {}
  });

  extApi.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
    if (!msg || typeof msg !== "object") return false;

    if (msg.type === "ENSURE_TAB_SCRIPTS" && msg.tabId) {
      injectScriptsIntoTab(msg.tabId)
        .then(function () {
          sendResponse({ ok: true, version: KIT_VERSION });
        })
        .catch(function (err) {
          sendResponse({ ok: false, error: String((err && err.message) || err) });
        });
      return true;
    }

    if (msg.type === "RELOAD_EXTENSION") {
      const reloadTabs = msg.reloadTabs !== false;
      reinjectAllOpenBrandHubTabs(reloadTabs)
        .then(function (count) {
          sendResponse({ ok: true, reloadedTabs: count, version: KIT_VERSION });
          if (msg.runtimeReload !== false && extApi.runtime && typeof extApi.runtime.reload === "function") {
            setTimeout(function () {
              extApi.runtime.reload();
            }, 140);
          }
        })
        .catch(function (err) {
          sendResponse({ ok: false, error: String((err && err.message) || err) });
        });
      return true;
    }

    return false;
  });
})();
