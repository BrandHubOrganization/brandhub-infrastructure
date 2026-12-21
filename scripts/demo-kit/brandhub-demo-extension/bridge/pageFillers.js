/**
 * FPTU Campaign Content Kit — MAIN World Page Bridge (v1.6.10)
 * Runs directly in the page's MAIN execution world so React 19 _valueTracker,
 * TipTap/ProseMirror (pm.editor), Radix Popovers, and <SelectMenu> work natively
 * across Chrome, Edge, Brave, Opera, Cốc Cốc, Vivaldi, and Firefox 128+.
 */
(function () {
  "use strict";

  const KIT_VERSION = "1.6.10";
  if (window.__BH_KIT_BRIDGE_VERSION__ === KIT_VERSION) return;
  window.__BH_KIT_VERSION__ = KIT_VERSION;
  window.__BH_KIT_BRIDGE_VERSION__ = KIT_VERSION;
  window.__BH_KIT_BRIDGE_READY__ = true;

  let bridgedTexts = {};
  let bridgedIds = {};
  if (typeof window.__BH_KIT_DEFAULTS_HANDLER__ === "function") {
    window.removeEventListener("__bh_kit_defaults__", window.__BH_KIT_DEFAULTS_HANDLER__);
  }
  window.__BH_KIT_DEFAULTS_HANDLER__ = function (ev) {
    const d = (ev && ev.detail) || {};
    if (d.texts && typeof d.texts === "object") bridgedTexts = d.texts;
    if (d.ids && typeof d.ids === "object") bridgedIds = d.ids;
  };
  window.addEventListener("__bh_kit_defaults__", window.__BH_KIT_DEFAULTS_HANDLER__);

  const DEFAULT_AGENCY_ID = "359a1839-18c7-48e2-8a68-f5f68c3375b6";
  const DEFAULT_WORKSPACE_ID = "b47477c4-13ad-44ff-8c49-f73f1837461b";
  const PERSONAL_STUDIO_WORKSPACE_ID = "0fadf9bd-5a73-4ec0-9729-efe5767f3684";
  const CANONICAL_TASK_1_ID = "c6453698-cf56-38c1-96d2-90ccdd985228";

  // Suppress floating cookie consent dialog on fresh presentation browser profiles so it never blocks bottom buttons
  try {
    if (!localStorage.getItem("ga_consent")) {
      localStorage.setItem("ga_consent", "denied");
    }
  } catch (_) {}

  // Instant SPA route-change event (0ms latency vs polling) — guarded against duplicate wrapping on hot-reload
  if (!window.__BH_KIT_HISTORY_HOOKED__) {
    window.__BH_KIT_HISTORY_HOOKED__ = true;
    const emitRoute = () => {
      try {
        queueMicrotask(() => window.dispatchEvent(new CustomEvent("__bh_kit_route__")));
      } catch (_) {
        setTimeout(() => window.dispatchEvent(new CustomEvent("__bh_kit_route__")), 0);
      }
    };
    for (const fnName of ["pushState", "replaceState"]) {
      const orig = history[fnName];
      if (typeof orig === "function") {
        history[fnName] = function () {
          const ret = orig.apply(this, arguments);
          emitRoute();
          return ret;
        };
      }
    }
  }

  // Dual-Machine Zero-Flicker Auto-Sync (A6): invalidates React Query caches silently on window focus
  let lastSoftRefreshAt = Date.now();
  let lastAdminRequestAt = 0;
  let presetRunningCount = 0;
  let lastPresetFinishedAt = 0;
  function triggerSoftRefresh(force) {
    const now = Date.now();
    if (!force && (presetRunningCount > 0 || now - lastPresetFinishedAt < 1800)) return false;
    if (!force && (document.hidden || now - lastSoftRefreshAt < 15000)) return false;
    if (!force) {
      const ae = document.activeElement;
      if (
        ae &&
        (ae.tagName === "INPUT" ||
          ae.tagName === "TEXTAREA" ||
          ae.isContentEditable ||
          (ae.closest && ae.closest(".ProseMirror, [contenteditable='true']")))
      ) {
        return false;
      }
      const openModal = document.querySelector("[data-slot='dialog-content']");
      if (openModal && openModal.getClientRects && openModal.getClientRects().length > 0) {
        return false;
      }
    }
    lastSoftRefreshAt = now;
    try {
      window.dispatchEvent(new CustomEvent("bh:soft-refresh"));
      // Editor and approval screens already listen to bh:soft-refresh.
      return true;
    } catch (_) {
      return false;
    }
  }

  if (typeof window.__BH_KIT_FOCUS_HANDLER__ === "function") {
    window.removeEventListener("focus", window.__BH_KIT_FOCUS_HANDLER__);
  }
  if (typeof window.__BH_KIT_VIS_HANDLER__ === "function") {
    document.removeEventListener("visibilitychange", window.__BH_KIT_VIS_HANDLER__);
  }
  window.__BH_KIT_FOCUS_HANDLER__ = function () {
    triggerSoftRefresh(false);
  };
  window.__BH_KIT_VIS_HANDLER__ = function () {
    if (!document.hidden) triggerSoftRefresh(false);
  };
  window.addEventListener("focus", window.__BH_KIT_FOCUS_HANDLER__);
  document.addEventListener("visibilitychange", window.__BH_KIT_VIS_HANDLER__);

  const CAPTION_SEC = "section[aria-labelledby='section-POST.CAPTION']";
  const VIDEO_CAPTION_SEC = "section[aria-labelledby='section-VIDEO.CAPTION']";
  const VIDEO_SCRIPT_SEC = "section[aria-labelledby='section-VIDEO.SCRIPT'], section[aria-labelledby='section-SHORT_VIDEO.SCRIPT']";
  const VIDEO_SHOOT_SEC = "section[aria-labelledby='section-VIDEO.SHOOT']";
  const VIDEO_EDIT_SEC = "section[aria-labelledby='section-VIDEO.EDIT']";
  const BRIEF_SEC = "section[aria-labelledby='section-POST.BRIEF']";
  const MEDIA_SEC = "section[aria-labelledby='section-POST.MEDIA']";

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const isVisible = (el) => !!(el && el.getClientRects && el.getClientRects().length > 0);

  function resetReactTracker(el, prevVal) {
    try {
      const tracker = el._valueTracker;
      if (tracker && typeof tracker.setValue === "function") {
        tracker.setValue(prevVal);
      }
    } catch (_) {}
  }

  function setNativeValueSync(el, val, commit = true) {
    if (!el || el.tagName === "BUTTON") return false;
    if (el.tagName !== "INPUT" && el.tagName !== "TEXTAREA") {
      const innerPm = el.classList && el.classList.contains("ProseMirror") ? el : el.querySelector && el.querySelector(".ProseMirror");
      if (innerPm) return setProseMirrorHtml(innerPm, plainToParagraphHtml(val), String(val));
      const innerCe = el.isContentEditable ? el : el.querySelector && el.querySelector("[contenteditable='true']");
      if (innerCe) {
        innerCe.focus();
        innerCe.textContent = String(val);
        innerCe.dispatchEvent(new InputEvent("input", { bubbles: true }));
        return true;
      }
      const innerInput = el.querySelector && el.querySelector("textarea, input");
      if (innerInput && innerInput.tagName !== "BUTTON") return setNativeValueSync(innerInput, val, commit);
      return false;
    }
    const prev = el.value;
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const desc = Object.getOwnPropertyDescriptor(proto, "value");
    if (desc && desc.set) {
      desc.set.call(el, String(val));
    } else {
      el.value = String(val);
    }
    resetReactTracker(el, prev);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    if (commit) el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }

  const graphemeSegmenter = typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter("vi", { granularity: "grapheme" })
    : null;

  function typingOffsets(text) {
    const segments = graphemeSegmenter
      ? Array.from(graphemeSegmenter.segment(text), ({ segment }) => segment)
      : Array.from(text);
    let offset = 0;
    return segments.map((segment) => (offset += segment.length));
  }

  async function revealTyping(total, writeFrame) {
    const chunk = Math.max(1, Math.ceil(total / 70));
    for (let shown = chunk; shown < total; shown += chunk) {
      if (!writeFrame(shown)) return false;
      await sleep(34);
    }
    return true;
  }

  async function setReactValue(el, text, typewriter) {
    if (!el) return false;
    el.scrollIntoView({ block: "nearest" });
    const target = String(text == null ? "" : text);
    if (el.tagName !== "INPUT" && el.tagName !== "TEXTAREA") {
      const pm = el.matches(".ProseMirror") ? el : el.querySelector(".ProseMirror");
      if (pm) return writeRichText(pm, plainToParagraphHtml(target), target, typewriter);
      const input = el.querySelector("textarea, input");
      if (input) return setReactValue(input, target, typewriter);
      const editable = el.isContentEditable ? el : el.querySelector("[contenteditable='true']");
      if (!editable) return false;
      el = editable;
    }
    el.focus();
    if (typewriter) {
      const offsets = typingOffsets(target);
      const completed = await revealTyping(offsets.length, (shown) =>
        el.isConnected && setNativeValueSync(el, target.slice(0, offsets[shown - 1]), false)
      );
      if (!completed || !el.isConnected) return false;
    }
    return setNativeValueSync(el, target);
  }

  async function writeRichText(pm, html, plain, typewriter, append = false) {
    if (!typewriter || !pm) {
      return append ? appendProseMirrorHtml(pm, html, plain) : setProseMirrorHtml(pm, html, plain);
    }

    const template = document.createElement("template");
    template.innerHTML = html || plainToParagraphHtml(plain);
    const walker = document.createTreeWalker(template.content, NodeFilter.SHOW_TEXT);
    const points = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      for (const offset of typingOffsets(node.data)) points.push({ node, offset });
    }
    const prefix = append ? (pm.editor?.getHTML() ?? pm.innerHTML) : "";
    const range = document.createRange();
    range.setStart(template.content, 0);
    const completed = await revealTyping(points.length, (shown) => {
      if (!pm.isConnected) return false;
      const { node, offset } = points[shown - 1];
      range.setEnd(node, offset);
      const frame = document.createElement("div");
      frame.appendChild(range.cloneContents());
      return setProseMirrorHtml(pm, prefix + frame.innerHTML, frame.textContent, false);
    });
    if (!completed || !pm.isConnected) return false;
    return setProseMirrorHtml(pm, prefix + template.innerHTML, plain);
  }

  function pulseTarget(el) {
    if (!el || !el.animate) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      el.animate(
        [
          { boxShadow: "0 0 0 2px rgba(234, 108, 59, 0.55)" },
          { boxShadow: "0 0 0 0 rgba(234, 108, 59, 0)" }
        ],
        { duration: 180, easing: "ease-out" }
      );
    } catch (_) {}
  }

  async function waitForSelector(selector, timeoutMs, rootEl) {
    const scope = rootEl || document;
    const end = Date.now() + (timeoutMs || 4000);
    while (Date.now() < end) {
      const found = scope.querySelector(selector);
      if (found && isVisible(found)) return found;
      await sleep(120);
    }
    return scope.querySelector(selector);
  }

  function findButtonByText(patterns, rootEl, exact) {
    const scope = rootEl || document;
    const list = Array.isArray(patterns) ? patterns : [patterns];
    const btns = Array.from(scope.querySelectorAll("button")).filter((b) => isVisible(b) && !b.disabled && !b.closest("[inert]"));
    for (const pat of list) {
      const needle = String(pat).trim().toLowerCase();
      const hit = btns.find((b) => {
        const txt = (b.innerText || b.textContent || "").trim().toLowerCase();
        return exact ? txt === needle : txt.includes(needle);
      });
      if (hit) return hit;
    }
    return null;
  }

  async function selectComboboxOption(comboboxEl, optionText) {
    if (!comboboxEl || !optionText) return false;
    const cur = (comboboxEl.innerText || comboboxEl.textContent || "").trim().toLowerCase();
    const needle = String(optionText).trim().toLowerCase();
    if (cur.includes(needle)) return true;

    comboboxEl.scrollIntoView({ block: "nearest", inline: "center" });
    comboboxEl.focus();
    comboboxEl.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, cancelable: true, button: 0, pointerType: "mouse" })
    );
    comboboxEl.click();
    await sleep(160);

    let opts = Array.from(document.querySelectorAll("[role='option']")).filter(isVisible);
    if (!opts.length) {
      comboboxEl.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", bubbles: true, cancelable: true }));
      await sleep(180);
      opts = Array.from(document.querySelectorAll("[role='option']")).filter(isVisible);
    }

    const exactHit = opts.find((o) => (o.innerText || "").trim().toLowerCase() === needle);
    const partialHit = opts.find((o) => (o.innerText || "").trim().toLowerCase().includes(needle));
    const target = exactHit || partialHit;
    if (!target) {
      const lb = document.querySelector("[role='listbox']");
      if (lb) lb.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: false }));
      return false;
    }
    target.scrollIntoView({ block: "nearest" });
    target.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, pointerType: "mouse" }));
    target.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, button: 0, pointerType: "mouse" }));
    target.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, cancelable: true, button: 0, pointerType: "mouse" }));
    target.click();
    await sleep(120);
    return true;
  }

  function setProseMirrorHtml(pmEl, htmlContent, plainFallback, commit = true) {
    if (!pmEl) return false;
    if (pmEl.getAttribute("contenteditable") === "false" || pmEl.getAttribute("aria-readonly") === "true" || pmEl.closest("[inert]")) {
      return false;
    }
    if (commit) pmEl.scrollIntoView({ block: "center" });
    if (pmEl.editor && pmEl.editor.commands) {
      const applied = pmEl.editor.commands.setContent(htmlContent, { emitUpdate: commit });
      if (commit && applied) pulseTarget(pmEl);
      return applied;
    }
    pmEl.focus();
    const sel = window.getSelection();
    if (sel) {
      const range = document.createRange();
      range.selectNodeContents(pmEl);
      sel.removeAllRanges();
      sel.addRange(range);
    }
    const inserted = document.execCommand("insertHTML", false, htmlContent);
    if (!inserted) {
      document.execCommand("delete", false);
      if (plainFallback && !document.execCommand("insertText", false, plainFallback)) return false;
    }
    if (commit) pulseTarget(pmEl);
    return true;
  }

  function appendProseMirrorHtml(pmEl, htmlAddition, plainAddition) {
    if (!pmEl) return false;
    pmEl.scrollIntoView({ block: "center" });
    if (pmEl.editor && pmEl.editor.commands) {
      pmEl.editor.chain().focus("end").insertContent(htmlAddition).run();
      pulseTarget(pmEl);
      return true;
    }
    pmEl.focus();
    const sel = window.getSelection();
    if (sel) {
      sel.selectAllChildren(pmEl);
      sel.collapseToEnd();
    }
    document.execCommand("insertText", false, "\n\n" + (plainAddition || ""));
    pmEl.dispatchEvent(new InputEvent("input", { bubbles: true }));
    pulseTarget(pmEl);
    return true;
  }

  function plainToParagraphHtml(text) {
    return String(text || "")
      .split(/\n{2,}/)
      .map((para) => {
        const escaped = para
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/\n/g, "<br>");
        return "<p>" + escaped + "</p>";
      })
      .join("");
  }

  function isVideoEditorDom() {
    const stepWrap = document.querySelector("[data-tour='postEditor.steps']");
    if (stepWrap) {
      const allTabs = stepWrap.querySelectorAll("[role='tab']");
      if (allTabs.length === 5) return true;
      if (allTabs.length === 4) return false;
    }
    if (
      document.querySelector(
        "section[aria-labelledby='section-VIDEO.SCRIPT'], section[aria-labelledby='section-SHORT_VIDEO.SCRIPT'], section[aria-labelledby='section-VIDEO.SHOOT'], section[aria-labelledby='section-VIDEO.EDIT'], section[aria-labelledby='section-VIDEO.CAPTION'], #solo-video-publish-title, [data-testid='task-video-unified-card']"
      )
    ) {
      return true;
    }
    return false;
  }

  async function ensureEditorStep(stepKey) {
    const idxMap4 = { brief: 0, production: 1, editing: 1, caption: 2, review: 3 };
    const idxMap5 = { brief: 0, production: 1, editing: 2, caption: 3, review: 4 };
    const labelMatchers = {
      brief: /brief|ý tưởng|kịch bản|nghiên cứu|script/i,
      production: /quay\s*&\s*tư liệu|sản xuất|hình ảnh|media|shoot|production/i,
      editing: /dựng video|editing|timeline/i,
      caption: /caption|nội dung|xem trước/i,
      review: /duyệt|đăng|review|publish|xuất bản/i
    };
    const matcher = labelMatchers[stepKey] || null;
    const end = Date.now() + 4000;
    while (Date.now() < end) {
      const stepWrap = document.querySelector("[data-tour='postEditor.steps']");
      if (!stepWrap) return true;
      const tabs = Array.from(stepWrap.querySelectorAll("[role='tab']")).filter(isVisible);
      if (tabs.length >= 4) {
        const isFiveTab = tabs.length === 5;
        const map = isFiveTab ? idxMap5 : idxMap4;
        const idx = map[stepKey] != null ? map[stepKey] : isFiveTab ? 3 : 2;
        let targetTab = tabs[idx] || null;
        if (matcher) {
          const tabTxt = (t) => ((t.getAttribute("aria-label") || "") + " " + (t.innerText || t.textContent || "")).trim();
          if (!targetTab || !matcher.test(tabTxt(targetTab))) {
            const matchedTab = tabs.find((t) => matcher.test(tabTxt(t)));
            if (matchedTab) targetTab = matchedTab;
          }
        }
        if (targetTab) {
          if (targetTab.getAttribute("aria-selected") === "true" || targetTab.getAttribute("data-state") === "active") {
            return true;
          }
          targetTab.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, button: 0, pointerType: "mouse" }));
          targetTab.click();
          await sleep(180);
          return true;
        }
      }
      const pickerBtn = Array.from(stepWrap.querySelectorAll("button[aria-haspopup='menu'], button")).find(
        (b) => isVisible(b) && b.getAttribute("role") !== "tab"
      );
      if (pickerBtn) {
        const ratio = (pickerBtn.innerText || "").trim();
        const isFivePicker = ratio.includes("/5") || isVideoEditorDom();
        const map = isFivePicker ? idxMap5 : idxMap4;
        const idx = map[stepKey] != null ? map[stepKey] : isFivePicker ? 3 : 2;
        if (ratio.startsWith(idx + 1 + "/")) return true;
        pickerBtn.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, button: 0, pointerType: "mouse" }));
        pickerBtn.click();
        await sleep(160);
        const items = Array.from(document.querySelectorAll("[role='menu'] [role='menuitem']")).filter(isVisible);
        const matchedItem =
          (matcher && items.find((it) => matcher.test((it.innerText || it.textContent || "").trim()))) || items[idx];
        if (matchedItem) {
          matchedItem.click();
          await sleep(180);
          return true;
        }
      }
      await sleep(150);
    }
    return false;
  }

  async function waitForEditorLoaded(sectionSelector) {
    const hasTaskParam = /[?&]taskId=/.test(window.location.search || "");
    const deadline = Date.now() + 16000;
    while (Date.now() < deadline) {
      const loadingBanner = Array.from(document.querySelectorAll("[role='status'], p, div")).some(
        (el) =>
          el.childElementCount === 0 &&
          isVisible(el) &&
          /Đang tải bài viết và trạng thái công việc|Loading post and task/i.test(el.innerText || "")
      );
      if (!loadingBanner) {
        if (!hasTaskParam || !sectionSelector) return true;
        const sec = document.querySelector(sectionSelector);
        if (sec && isVisible(sec)) return true;
      }
      await sleep(160);
    }
    return !sectionSelector || !!document.querySelector(sectionSelector);
  }

  async function unlockSectionIfNeeded(sectionSelector, waitBtnMs) {
    const sel = sectionSelector || CAPTION_SEC;
    let sec = document.querySelector(sel);
    if (!sec) return { unlocked: false, clickedReopen: false };

    const findReopen = () => {
      sec = document.querySelector(sel) || sec;
      const hdr = (sec && sec.querySelector("header")) || sec;
      return findButtonByText(["Mở lại", "Chỉnh sửa lại", "Sửa lại", "Mở khóa", "Edit again", "Reopen"], hdr, false);
    };
    let reopenBtn = findReopen();
    if (!reopenBtn && waitBtnMs && waitBtnMs > 0) {
      const end = Date.now() + waitBtnMs;
      while (Date.now() < end && !reopenBtn) {
        sec = document.querySelector(sel) || sec;
        const fs = sec && sec.querySelector("fieldset");
        if (fs && !fs.disabled) {
          return { unlocked: true, clickedReopen: false };
        }
        await sleep(120);
        reopenBtn = findReopen();
      }
    }

    if (reopenBtn) {
      reopenBtn.scrollIntoView({ block: "center" });
      reopenBtn.click();
      const dlgEnd = Date.now() + 2500;
      let dlg = null;
      while (Date.now() < dlgEnd) {
        const cand = Array.from(document.querySelectorAll("[data-slot='dialog-content']")).filter(isVisible).pop();
        if (cand && /Mở lại phần|Reopen section/i.test(cand.innerText || "")) {
          dlg = cand;
          break;
        }
        await sleep(80);
      }
      if (dlg) {
        const confirmBtn = Array.from(dlg.querySelectorAll("[data-slot='dialog-footer'] button, button")).find(
          (b) => isVisible(b) && !b.disabled && b.getAttribute("data-slot") !== "dialog-close" && /Mở lại|Reopen/i.test((b.innerText || "").trim())
        );
        if (confirmBtn) {
          confirmBtn.click();
          const doneEnd = Date.now() + 4000;
          while (Date.now() < doneEnd) {
            const openCheck = Array.from(document.querySelectorAll("[data-slot='dialog-content']")).filter(isVisible);
            if (!openCheck.length && !findReopen()) {
              break;
            }
            await sleep(100);
          }
          return { unlocked: true, clickedReopen: true };
        }
      }
    }

    const fsNow = sec && sec.querySelector("fieldset");
    const editableNow = Boolean(fsNow && !fsNow.disabled);
    return { unlocked: editableNow, clickedReopen: false };
  }

  async function writeEditorCaption(htmlContent, plainContent, appendMode, typewriter) {
    await ensureEditorStep("caption");
    await waitForEditorLoaded(CAPTION_SEC);
    await unlockSectionIfNeeded(CAPTION_SEC);
    const secInit = document.querySelector(CAPTION_SEC);
    const conflictReloadBtn = secInit ? secInit.querySelector("[role='alert'] button") : null;
    if (conflictReloadBtn && isVisible(conflictReloadBtn)) {
      conflictReloadBtn.click();
      await sleep(450);
    }
    await waitForSelector(CAPTION_SEC + " .ProseMirror, [data-tour='postEditor.caption'] .ProseMirror, [data-tour='postEditor.caption'] textarea", 6000);
    const editReadyEnd = Date.now() + 3500;
    while (Date.now() < editReadyEnd) {
      const candPm = (document.querySelector(CAPTION_SEC) || document).querySelector(".ProseMirror");
      if (!candPm || (candPm.getAttribute("contenteditable") !== "false" && !candPm.closest("[inert]"))) break;
      await sleep(100);
    }
    const sec = document.querySelector(CAPTION_SEC) || document;
    const pm = sec.querySelector(".ProseMirror");
    if (pm && isVisible(pm)) {
      return writeRichText(pm, htmlContent, plainContent, typewriter, appendMode);
    }
    const docsArea = sec.querySelector("[data-tour='postEditor.caption'] textarea") || sec.querySelector("textarea");
    if (docsArea && isVisible(docsArea)) {
      const nextVal = appendMode && docsArea.value.trim() ? docsArea.value.trim() + "\n\n" + plainContent : plainContent;
      return setReactValue(docsArea, nextVal, typewriter);
    }
    const ce = sec.querySelector("[data-tour='postEditor.caption'] [contenteditable='true']");
    if (ce && isVisible(ce)) {
      const nextText = appendMode && ce.textContent.trim() ? ce.textContent.trim() + "\n\n" + plainContent : plainContent;
      return setReactValue(ce, nextText, typewriter);
    }
    return false;
  }

  async function syncThreadsShortCaption(shortText) {
    if (!shortText) return;
    const capWrap = document.querySelector("[data-tour='postEditor.caption']");
    if (!capWrap) return;
    const chanBtns = Array.from(capWrap.querySelectorAll("button[aria-pressed]")).filter(isVisible);
    const threadsBtn = chanBtns.find((b) => /threads/i.test((b.innerText || "").trim()));
    const commonBtn = chanBtns[0];
    if (!threadsBtn || !commonBtn || threadsBtn === commonBtn) return;

    threadsBtn.click();
    await sleep(110);

    const createCustomBtn = Array.from(capWrap.querySelectorAll("button")).find(
      (b) =>
        isVisible(b) &&
        !b.hasAttribute("aria-pressed") &&
        /riêng|tùy chỉnh|custom/i.test((b.innerText || "").trim()) &&
        !/đặt lại|reset|xoá|xóa/i.test((b.innerText || "").trim())
    );
    if (createCustomBtn) {
      createCustomBtn.click();
      await sleep(140);
    }

    const editableEnd = Date.now() + 1200;
    while (Date.now() < editableEnd) {
      const candPm = capWrap.querySelector(".ProseMirror");
      if (candPm && candPm.getAttribute("contenteditable") !== "false" && !candPm.closest("[inert]")) break;
      await sleep(45);
    }

    const pmThreads = capWrap.querySelector(".ProseMirror");
    if (pmThreads && isVisible(pmThreads)) {
      setProseMirrorHtml(pmThreads, plainToParagraphHtml(shortText), shortText);
      await sleep(110);
    } else {
      const taThreads = capWrap.querySelector("textarea");
      if (taThreads && isVisible(taThreads)) {
        setNativeValueSync(taThreads, shortText);
        await sleep(110);
      }
    }

    commonBtn.click();
    const waitCommonEnd = Date.now() + 900;
    while (Date.now() < waitCommonEnd && commonBtn.getAttribute("aria-pressed") !== "true") {
      await sleep(50);
    }
    await sleep(120);
  }

  function getSelectedHashtagsLower() {
    const scope = document.querySelector("[data-tour='postEditor.hashtags']");
    if (!scope) return [];
    // Exclude HashtagCollectionPicker [role='region'] and AI suggestions so we ONLY read active HashtagTagList chips
    return Array.from(scope.querySelectorAll("span"))
      .filter((chip) => {
        if (!isVisible(chip) || chip.closest("[role='region']")) return false;
        const hasRemoveBtn = !!chip.querySelector("button");
        const firstSpan = chip.querySelector(":scope > span");
        return hasRemoveBtn && firstSpan && /^#[A-Za-z0-9_]+$/.test((firstSpan.innerText || "").trim());
      })
      .map((chip) => (chip.querySelector(":scope > span").innerText || "").trim().toLowerCase());
  }

  function countHashtagChips() {
    return getSelectedHashtagsLower().length;
  }

  async function fillEditorHashtags(tags) {
    const sec = document.querySelector(CAPTION_SEC) || document;
    const hashScope = document.querySelector("[data-tour='postEditor.hashtags']") || sec;

    // Fast path (0ms): if all canonical hashtags are already attached and no foreign tag exists, skip focusing input!
    const targetLower = (tags || []).map((t) => "#" + String(t).replace(/^#+/, "").trim().toLowerCase()).filter((t) => t.length > 1);
    const currentLower = getSelectedHashtagsLower();
    const hasForeignTag = currentLower.some((c) => !targetLower.includes(c));
    if (!hasForeignTag && targetLower.length > 0 && targetLower.every((t) => currentLower.includes(t))) {
      return currentLower.length;
    }
    if (hasForeignTag) {
      const clearBtn = findButtonByText(["Xoá tất cả", "Xóa tất cả", "Clear all"], hashScope, false);
      if (clearBtn) {
        clearBtn.click();
        await sleep(200);
      }
    }

    const getMainTagInput = () =>
      Array.from(hashScope.querySelectorAll("input")).find((i) => isVisible(i) && !i.closest("[role='region']"));

    let inp = getMainTagInput();
    if (!inp) return countHashtagChips();

    for (const rawTag of tags || []) {
      const cleanTag = String(rawTag).replace(/^#+/, "").trim();
      if (!cleanTag) continue;
      const needle = "#" + cleanTag.toLowerCase();
      if (getSelectedHashtagsLower().includes(needle)) {
        continue;
      }
      const beforeCount = countHashtagChips();
      inp = getMainTagInput() || inp;
      inp.scrollIntoView({ block: "nearest" });
      inp.focus();
      setNativeValueSync(inp, cleanTag);

      // Wait briefly for collection query to finish loading so existing tags apply on Enter without opening AddHashtagDialog
      const loadEnd = Date.now() + 900;
      await sleep(120);
      while (Date.now() < loadEnd) {
        const picker = hashScope.querySelector("[role='region']");
        const loading = picker && picker.querySelector("[role='status']") && /đang tải|loading/i.test(picker.innerText || "");
        if (!loading) break;
        await sleep(80);
      }

      inp.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", bubbles: true, cancelable: true }));

      const waitEnd = Date.now() + 2500;
      let saveDialogBtn = null;
      while (Date.now() < waitEnd && countHashtagChips() <= beforeCount) {
        const cand = document.querySelector("[role='dialog'] form button[type='submit']");
        if (cand && isVisible(cand)) {
          saveDialogBtn = cand;
          break;
        }
        await sleep(90);
      }
      if (saveDialogBtn) {
        saveDialogBtn.click();
        const closeEnd = Date.now() + 3000;
        while (Date.now() < closeEnd && document.querySelector("[role='dialog'] form button[type='submit']")) {
          await sleep(100);
        }
      }
    }

    document.querySelectorAll("[role='dialog'] [data-slot='dialog-close']").forEach((btn) => {
      if (isVisible(btn)) btn.click();
    });
    const colRegion = hashScope.querySelector("[role='region']");
    if (colRegion && isVisible(colRegion)) {
      const colToggle = Array.from(hashScope.querySelectorAll("button")).find(
        (b) => isVisible(b) && !b.closest("[role='region']") && /bộ sưu tập|collection/i.test(b.innerText || "")
      );
      if (colToggle) colToggle.click();
    }
    return countHashtagChips();
  }

  function captureLiveIds() {
    const out = {};
    const path = window.location.pathname || "";
    const search = new URLSearchParams(window.location.search || "");

    const agMatch = path.match(/\/agency\/([0-9a-fA-F-]{36})/);
    if (agMatch) out.agency_id = agMatch[1];

    const wsMatch = path.match(/\/workspaces\/([0-9a-fA-F-]{36})/);
    if (wsMatch && wsMatch[1] !== PERSONAL_STUDIO_WORKSPACE_ID) out.workspace_id = wsMatch[1];

    const taskMatch = path.match(/\/tasks\/([0-9a-fA-F-]{36})/);
    if (taskMatch && taskMatch[1] === CANONICAL_TASK_1_ID) out.task_id = taskMatch[1];

    const postMatch = path.match(/\/posts\/([0-9a-fA-F-]{24,36})/);
    if (postMatch) out.post_id = postMatch[1];

    const qTask = search.get("taskId") || search.get("task");
    if (qTask && qTask === CANONICAL_TASK_1_ID) out.task_id = qTask;

    try {
      const lsAg = localStorage.getItem("brandhub_current_agency_id");
      if (!out.agency_id && lsAg && /^[0-9a-fA-F-]{36}$/.test(lsAg)) {
        out.agency_id = lsAg;
      }
      const wsStore = localStorage.getItem("workspace-storage");
      if (!out.workspace_id && wsStore) {
        const parsed = JSON.parse(wsStore);
        const wid = parsed && parsed.state && (parsed.state.currentWorkspaceId || (parsed.state.currentWorkspace && parsed.state.currentWorkspace.id));
        if (wid && /^[0-9a-fA-F-]{36}$/.test(wid) && wid !== PERSONAL_STUDIO_WORKSPACE_ID) out.workspace_id = wid;
      }
    } catch (_) {}

    return out;
  }

  // ===========================================================================
  // PRESET HANDLERS
  // ===========================================================================
  async function executePreset(presetId, payload) {
    const rawCfg = payload || {};
    const texts = Object.assign({}, bridgedTexts, rawCfg.texts || {});
    const cfg = Object.assign({}, rawCfg, {
      texts: texts,
      ids: Object.assign({}, bridgedIds, captureLiveIds(), rawCfg.ids || {})
    });
    const typewriter = Boolean(cfg.typewriter);

    // 2. B1 — CREATE MEDIA PACKAGE
    if (presetId === "B1_CREATE_PACKAGE") {
      await waitForSelector("main", 6000);
      let nameInput = document.querySelector("#package-field-name");
      if (!nameInput || !isVisible(nameInput)) {
        const createBtn =
          (await waitForSelector("[data-package-create]", 4000)) ||
          findButtonByText(["Tạo gói", "Thêm gói", "Create package"], document, false);
        if (createBtn) {
          createBtn.click();
          nameInput = await waitForSelector("#package-field-name", 5500);
        }
      }
      if (!nameInput) {
        return { ok: false, error: "Không tìm thấy form Tạo gói trên trang hiện tại." };
      }
      const baseName = texts.pkg_name || "Gói Tuyển sinh Thạc sĩ FPT 2027";
      const hasDup = Array.from(document.querySelectorAll("main *")).some(
        (e) => e.childElementCount === 0 && (e.innerText || "").trim() === baseName
      );
      const now = new Date();
      const stamp = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
      const finalName = hasDup ? baseName + " (" + stamp + ")" : baseName;

      await setReactValue(nameInput, finalName, typewriter);
      await setReactValue(document.querySelector("#package-field-budgetAmount"), texts.pkg_budget || "85000000", false);
      await setReactValue(document.querySelector("#package-field-durationWeeks"), texts.pkg_weeks || "4", false);

      const scopePm = document.querySelector("#package-field-scopeDescription .ProseMirror, form .ProseMirror");
      if (scopePm) {
        const desc = texts.pkg_desc || "";
        await writeRichText(scopePm, plainToParagraphHtml(desc), desc, typewriter);
      }

      const items = texts.pkg_items || [];
      for (const item of items) {
        const boxes = Array.from(document.querySelectorAll("form input[type='checkbox']"));
        const box = boxes.find((x) => {
          const aria = (x.getAttribute("aria-label") || "").toLowerCase();
          const rowTxt = ((x.closest("label, div") && x.closest("label, div").innerText) || "").toLowerCase();
          const needle = item.label.toLowerCase();
          return aria.includes(needle) || rowTxt.includes(needle);
        });
        if (box && !box.checked) {
          box.click();
          await sleep(100);
        }
        const formInputs = Array.from(document.querySelectorAll("form input"));
        for (let i = 0; i < formInputs.length; i++) {
          const el = formInputs[i];
          if (el.type === "text" && (el.value || "").toLowerCase().includes(item.label.toLowerCase())) {
            const qtyInput = formInputs.slice(i + 1).find((n) => n.type === "number");
            if (qtyInput) {
              setNativeValueSync(qtyInput, String(item.qty));
              break;
            }
          }
        }
      }
      const saveBtn = document.querySelector("[data-tour='mediaPackageForm.save'], form button[type='submit']");
      if (saveBtn) {
        saveBtn.scrollIntoView({ block: "nearest" });
        pulseTarget(saveBtn);
      }
      return { ok: true, label: "Đã điền Gói 85M" };
    }

    // 3. B4 (Step 1) — POST.BRIEF SECTION (or advance to Production when Brief already approved)
    if (presetId === "B6_BRIEF_SECTION") {
      await waitForSelector("[data-tour='postEditor.steps'], " + BRIEF_SEC, 8000);
      await ensureEditorStep("brief");
      await waitForEditorLoaded(BRIEF_SEC);
      const sec = await waitForSelector(BRIEF_SEC, 8000);
      if (!sec) {
        return { ok: false, error: "Không tìm thấy phần Brief & Nghiên cứu (POST.BRIEF)." };
      }
      const fsBefore = sec.querySelector("fieldset");
      const isLockedAlready = Boolean(fsBefore && fsBefore.disabled);
      const reopenBtn = findButtonByText(["Mở lại", "Chỉnh sửa lại", "Sửa lại", "Edit again", "Reopen"], sec, false);
      if (isLockedAlready && !reopenBtn) {
        await ensureEditorStep("production");
        await waitForEditorLoaded(MEDIA_SEC);
        return { ok: true, label: "Brief đã duyệt → Sang Bước 2" };
      }
      await unlockSectionIfNeeded(BRIEF_SEC);
      sec.querySelectorAll("details").forEach((d) => {
        if (!d.open) d.open = true;
      });
      await sleep(60);
      await waitForSelector(BRIEF_SEC + " .ProseMirror, " + BRIEF_SEC + " textarea", 3500);
      const pm = sec.querySelector(".ProseMirror");
      const area = sec.querySelector("textarea");
      const notes = texts.brief_notes || "";
      if (pm && isVisible(pm)) {
        await writeRichText(pm, plainToParagraphHtml(notes), notes, typewriter);
      } else if (area && isVisible(area)) {
        await setReactValue(area, notes, typewriter);
      }
      const srcUrl = texts.brief_source_url || "https://tuyensinh.fpt.edu.vn";
      const alreadyHasChip = Array.from(sec.querySelectorAll("span")).some(
        (sp) => (sp.textContent || "").trim() === srcUrl
      );
      const urlInp = sec.querySelector(
        "input[placeholder*='nguồn tham khảo'], input[placeholder*='Enter'], input[type='url'], input[placeholder*='https://']"
      );
      if (!alreadyHasChip && urlInp && isVisible(urlInp) && !urlInp.disabled) {
        urlInp.scrollIntoView({ block: "nearest" });
        urlInp.focus();
        setNativeValueSync(urlInp, srcUrl, true);
        await sleep(90);
        const rowWrap = urlInp.parentElement || sec;
        const addChipBtn = findButtonByText(["Thêm", "Add"], rowWrap, false);
        if (addChipBtn && !addChipBtn.disabled) {
          addChipBtn.click();
        } else {
          urlInp.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Enter", code: "Enter", bubbles: true, cancelable: true })
          );
        }
        await sleep(90);
        if ((urlInp.value || "").trim()) {
          urlInp.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Enter", code: "Enter", bubbles: true, cancelable: true })
          );
          const retryAddBtn = findButtonByText(["Thêm", "Add"], rowWrap, false);
          if (retryAddBtn && !retryAddBtn.disabled) retryAddBtn.click();
        }
      }
      return { ok: true, label: "Đã điền Brief & Nguồn" };
    }

    // 3b. CREATOR / OWNER / MANAGER FULL-WORKFLOW STEP NAVIGATION & STUDIO IMAGE / VIDEO HELPERS
    if (presetId === "EDITOR_GO_PRODUCTION") {
      await waitForSelector("[data-tour='postEditor.steps']", 6000);
      await ensureEditorStep("production");
      await waitForEditorLoaded(isVideoEditorDom() ? VIDEO_SHOOT_SEC : MEDIA_SEC);
      return { ok: true, label: isVideoEditorDom() ? "Đã mở Bước 2 · Quay & Tư liệu" : "Đã mở Bước 2 · Sản xuất" };
    }

    if (presetId === "EDITOR_GO_EDITING") {
      await waitForSelector("[data-tour='postEditor.steps']", 6000);
      const openEditBtn = findButtonByText(["Sang bước Dựng Video", "Dựng Video (Node & CapCut)"], document, false);
      if (openEditBtn) {
        openEditBtn.scrollIntoView({ block: "nearest" });
        openEditBtn.click();
        await sleep(220);
      } else {
        await ensureEditorStep("editing");
      }
      return { ok: true, label: "Đã mở Bước 3 · Dựng Video" };
    }

    if (presetId === "EDITOR_GO_CAPTION") {
      await waitForSelector("[data-tour='postEditor.steps']", 6000);
      await ensureEditorStep("caption");
      await waitForEditorLoaded(isVideoEditorDom() ? VIDEO_CAPTION_SEC : CAPTION_SEC);
      return { ok: true, label: isVideoEditorDom() ? "Đã mở Bước 4 · Caption Video" : "Đã mở Bước 3 · Caption" };
    }

    if (presetId === "VIDEO_BRIEF_SCRIPT") {
      await waitForSelector("[data-tour='postEditor.steps'], " + VIDEO_SCRIPT_SEC, 8000);
      await ensureEditorStep("brief");
      await waitForEditorLoaded(VIDEO_SCRIPT_SEC);
      const sec = document.querySelector(VIDEO_SCRIPT_SEC);
      if (!sec) {
        await ensureEditorStep("production");
        return { ok: true, label: "Đã chuyển sang Quay & Tư liệu" };
      }
      const fs = sec.querySelector("fieldset");
      const reopenBtn = findButtonByText(["Mở lại", "Chỉnh sửa lại", "Sửa lại", "Edit again", "Reopen"], sec, false);
      if (fs && fs.disabled && !reopenBtn) {
        await ensureEditorStep("production");
        return { ok: true, label: "Kịch bản đã duyệt → Bước 2" };
      }
      const pm = sec.querySelector(".ProseMirror");
      if (pm && isVisible(pm) && pm.getAttribute("contenteditable") !== "false" && !(pm.innerText || "").trim()) {
        const idea = texts.video_script_idea || texts.video_caption_clean || "";
        await writeRichText(pm, plainToParagraphHtml(idea), idea, typewriter);
      }
      const subBtn = findButtonByText(["Nộp phần", "Nộp lại", "Lưu"], sec, false);
      if (subBtn) pulseTarget(subBtn);
      return { ok: true, label: "Đã kiểm tra Kịch bản Video" };
    }

    if (presetId === "VIDEO_SHOOT_TO_PUBLISH") {
      await waitForSelector("[data-tour='postEditor.steps']", 6000);
      await ensureEditorStep("production");
      const soloPanel = document.querySelector("section[aria-labelledby='solo-video-publish-title']");
      if (soloPanel && isVisible(soloPanel)) {
        soloPanel.scrollIntoView({ block: "center", behavior: "smooth" });
        const runAllBtn =
          findButtonByText(["Làm hết", "Run all", "Xác nhận trang", "Sang bước Dựng Video"], soloPanel, false) ||
          findButtonByText(["Sang bước Dựng Video"], document, false);
        if (runAllBtn) pulseTarget(runAllBtn);
        return { ok: true, label: "Đã mở Shoot-to-Publish" };
      }
      const openEditBtn = findButtonByText(["Sang bước Dựng Video", "Dựng Video (Node & CapCut)"], document, false);
      if (openEditBtn) {
        openEditBtn.scrollIntoView({ block: "center" });
        pulseTarget(openEditBtn);
        return { ok: true, label: "Sẵn sàng sang Dựng Video" };
      }
      return { ok: true, label: "Đã mở Quay & Tư liệu" };
    }

    if (presetId === "VIDEO_OPEN_CAMERA_HUD") {
      await waitForSelector("[data-tour='postEditor.steps'], " + VIDEO_SHOOT_SEC, 6000);
      await ensureEditorStep("production");
      await waitForEditorLoaded(VIDEO_SHOOT_SEC);
      const hudBtn =
        (await waitForSelector("[data-testid='open-camera-plugin-hud-btn']", 3000)) ||
        findButtonByText(["Plugin Canon / Sony", "Canon / Sony"], document, false);
      if (!hudBtn) {
        return { ok: false, error: "Chưa tìm thấy nút Plugin Canon / Sony trên Bước 2." };
      }
      hudBtn.scrollIntoView({ block: "center" });
      hudBtn.click();
      return { ok: true, label: "Đã mở HUD Máy ảnh Canon / Sony" };
    }

    if (presetId === "CHAT_FILL_COORDINATION") {
      await waitForSelector("main, footer", 5000);
      const currentRole = await getCurrentRole();
      const msgText =
        currentRole === "Creator"
          ? (texts.chat_creator_handoff || texts.chat_manager_coord || "")
          : (texts.chat_manager_coord || "");
      const editorTarget =
        (await waitForSelector("footer .ProseMirror, footer textarea, footer [contenteditable='true']", 1500)) ||
        (await waitForSelector("main .ProseMirror, main [contenteditable='true'], main textarea", 2000));
      if (!editorTarget) {
        return { ok: false, error: "Chưa tìm thấy khung nhập tin nhắn trong kênh Chat." };
      }
      if (editorTarget.matches(".ProseMirror") || editorTarget.querySelector(".ProseMirror")) {
        const pm = editorTarget.matches(".ProseMirror") ? editorTarget : editorTarget.querySelector(".ProseMirror");
        await writeRichText(pm, plainToParagraphHtml(msgText), msgText, typewriter);
      } else {
        await setReactValue(editorTarget, msgText, typewriter);
      }
      const sendBtn =
        findButtonByText(["Gửi tin nhắn", "Gửi", "Send"], document.querySelector("footer") || document, false) ||
        document.querySelector("footer button[aria-label*='Gửi'], footer button[aria-label*='Send']");
      if (sendBtn) pulseTarget(sendBtn);
      return { ok: true, label: "Đã điền tin nhắn phối hợp" };
    }

    if (presetId === "CLIENT_FILL_CONTENT_REQUEST") {
      await waitForSelector("main", 5000);
      let titleEl = document.querySelector("#request-title");
      if (!titleEl || !isVisible(titleEl)) {
        const openReqBtn =
          findButtonByText(["Gửi yêu cầu", "Tạo yêu cầu", "Yêu cầu mới", "New request"], document, false);
        if (openReqBtn) {
          openReqBtn.click();
          titleEl = await waitForSelector("#request-title", 4000);
        }
      }
      if (!titleEl || !isVisible(titleEl)) {
        return { ok: false, error: "Chưa mở được biểu mẫu Tạo Yêu cầu Nội dung." };
      }
      await setReactValue(titleEl, texts.client_request_title || "", typewriter);
      const descEl = document.querySelector("#request-description");
      if (descEl && isVisible(descEl)) {
        await setReactValue(descEl, texts.client_request_desc || "", typewriter);
      }
      const platWrap = document.querySelector("#request-targetPlatforms");
      if (platWrap) {
        for (const pName of ["Facebook", "Instagram", "Threads"]) {
          const pBtn = findButtonByText([pName], platWrap, false);
          if (
            pBtn &&
            isVisible(pBtn) &&
            pBtn.getAttribute("aria-pressed") !== "true" &&
            !String(pBtn.className || "").includes("brand-orange")
          ) {
            pBtn.click();
            await sleep(60);
          }
        }
      }
      const dlg = titleEl.closest("[data-slot='dialog-content'], [role='dialog'], form") || document;
      const subBtn = dlg.querySelector("button[type='submit']");
      if (subBtn) pulseTarget(subBtn);
      return { ok: true, label: "Đã điền Yêu cầu Nội dung ĐH FPT" };
    }

    if (presetId === "VIDEO_SWITCH_SUBTAB") {
      if (/\/workspaces\/[^/]+\/editor/.test(window.location.pathname || "")) {
        await ensureEditorStep("editing");
        await sleep(160);
      }
      const scope = document.querySelector("[data-testid='task-video-unified-card']") || document.querySelector("main") || document;
      const editBtn =
        Array.from(scope.querySelectorAll("button, [role='radio'], [role='tab']")).find(
          (b) => isVisible(b) && /^edit video$/i.test((b.innerText || b.textContent || "").trim())
        ) || findButtonByText(["Edit video"], scope, true);
      const createBtn =
        Array.from(scope.querySelectorAll("button, [role='radio'], [role='tab']")).find(
          (b) => isVisible(b) && /^tạo video$/i.test((b.innerText || b.textContent || "").trim())
        ) || findButtonByText(["Tạo video"], scope, true);
      const isBtnActive = (b) =>
        Boolean(
          b &&
            (b.getAttribute("aria-checked") === "true" ||
              b.getAttribute("aria-pressed") === "true" ||
              b.getAttribute("aria-selected") === "true" ||
              b.getAttribute("data-state") === "active")
        );
      if (editBtn && createBtn) {
        const nextBtn = isBtnActive(editBtn) ? createBtn : editBtn;
        const nextLabel = nextBtn === createBtn ? "Đã mở Tạo video (Node-Flow)" : "Đã mở Edit video (CapCut)";
        nextBtn.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, button: 0, pointerType: "mouse" }));
        nextBtn.click();
        await sleep(180);
        return { ok: true, label: nextLabel };
      }
      if (editBtn) {
        editBtn.click();
        return { ok: true, label: "Đã mở Edit video (CapCut)" };
      }
      return { ok: false, error: "Chưa tìm thấy thanh chuyển Edit video / Tạo video." };
    }

    if (presetId === "EDITOR_SUBMIT_CAPTION") {
      await waitForSelector("[data-tour='postEditor.steps']", 6000);
      await ensureEditorStep("caption");
      const activeCapSel = document.querySelector(VIDEO_CAPTION_SEC) ? VIDEO_CAPTION_SEC : CAPTION_SEC;
      await waitForEditorLoaded(activeCapSel);
      const sec = document.querySelector(activeCapSel);
      if (!sec) {
        return { ok: false, error: "Không tìm thấy phần Nội dung Caption." };
      }
      const saveBtn = findButtonByText(["Lưu", "Save"], sec, true);
      if (saveBtn) {
        saveBtn.click();
        await sleep(700);
      }
      const submitBtn = findButtonByText(["Nộp phần", "Nộp lại"], sec, true);
      if (submitBtn) {
        submitBtn.scrollIntoView({ block: "nearest" });
        submitBtn.click();
        await sleep(900);
        triggerSoftRefresh(true);
        await ensureEditorStep("review");
        return { ok: true, label: "Đã nộp Caption → Sang Duyệt" };
      }
      await ensureEditorStep("review");
      return { ok: true, label: "Đã chuyển sang Duyệt & Đăng" };
    }

    if (presetId === "B8_INTERNAL_APPROVE") {
      await waitForSelector("[data-tour='postEditor.steps']", 6000);
      await ensureEditorStep("review");
      await sleep(220);
      const selfApproveBtn = document.querySelector("[data-testid='editor-personal-self-approve-btn']");
      if (selfApproveBtn && isVisible(selfApproveBtn) && !selfApproveBtn.disabled) {
        selfApproveBtn.scrollIntoView({ block: "center" });
        selfApproveBtn.click();
        await sleep(750);
        triggerSoftRefresh(true);
        return { ok: true, label: "Đã tự duyệt nhanh (Solo)!" };
      }
      const approveAllBtn =
        document.querySelector("[data-testid='approve-all-pending-sections-btn']") ||
        findButtonByText(["Duyệt tất cả", "Phê duyệt nội bộ", "Duyệt phần"], document, false);
      if (approveAllBtn && isVisible(approveAllBtn) && !approveAllBtn.disabled) {
        approveAllBtn.scrollIntoView({ block: "center" });
        approveAllBtn.click();
        await sleep(650);
        triggerSoftRefresh(true);
        return { ok: true, label: "Đã phê duyệt nội bộ!" };
      }
      triggerSoftRefresh(true);
      await sleep(250);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return { ok: true, label: "Đã đồng bộ kết quả duyệt" };
    }

    if (presetId === "EDITOR_OPEN_STUDIO_IMAGE") {
      const liveIds = Object.assign({}, cfg.ids || {}, captureLiveIds());
      const wsId = liveIds.workspace_id || "b47477c4-13ad-44ff-8c49-f73f1837461b";
      const taskId = liveIds.task_id || "c6453698-cf56-38c1-96d2-90ccdd985228";
      window.location.assign(
        "/workspaces/" + encodeURIComponent(wsId) + "/studio?media=image&taskId=" + encodeURIComponent(taskId)
      );
      return { ok: true, label: "Đang mở Studio Ảnh..." };
    }

    if (["STUDIO_CREATE_AVATAR", "STUDIO_AD_COMPOSER_FPTU", "STUDIO_OPEN_AMBASSADOR_PRESETS"].includes(presetId)) {
      if (/\/workspaces\/[^/]+\/editor/.test(window.location.pathname || "")) {
        await ensureEditorStep("production");
        await waitForEditorLoaded(MEDIA_SEC);
        await unlockSectionIfNeeded(MEDIA_SEC);
      }
      let adTabCheck = document.querySelector("[data-testid='studio-tab-ad-composer']");
      if (!adTabCheck || !isVisible(adTabCheck)) {
        const aiStudioWrap = document.querySelector("[data-tour='postEditor.aiStudio']");
        const openImgStudioBtn =
          (aiStudioWrap &&
            (findButtonByText(["Tạo ảnh bằng AI", "Tạo ảnh", "AI Image", "Generate image"], aiStudioWrap, false) ||
              Array.from(aiStudioWrap.querySelectorAll("button")).find((b) => isVisible(b) && !b.disabled))) ||
          findButtonByText(["Tạo ảnh bằng AI"], document, false);
        if (openImgStudioBtn) {
          openImgStudioBtn.scrollIntoView({ block: "center" });
          openImgStudioBtn.click();
          await waitForSelector(
            "[role='dialog'] [data-testid='studio-tab-ad-composer'], [data-testid='studio-tab-ad-composer']",
            6500
          );
        }
      }
      const studioScope =
        Array.from(document.querySelectorAll("[role='dialog']")).filter(isVisible).pop() || document;
      // Ensure "Cơ bản" (simple mode) & "Ghép sản phẩm" (ad-composer)
      const simpleModeBtn = findButtonByText(["Cơ bản"], studioScope, true) || findButtonByText(["Cơ bản"], document, true);
      if (simpleModeBtn) {
        const activeCls =
          (simpleModeBtn.className || "").includes("bg-brand-orange") ||
          simpleModeBtn.getAttribute("aria-pressed") === "true" ||
          simpleModeBtn.getAttribute("aria-checked") === "true";
        if (!activeCls) {
          simpleModeBtn.click();
          await sleep(180);
        }
      }
      const adTabBtn = await waitForSelector(
        "[role='dialog'] [data-testid='studio-tab-ad-composer'], [data-testid='studio-tab-ad-composer']",
        4500
      );
      if (adTabBtn && adTabBtn.getAttribute("aria-pressed") !== "true") {
        adTabBtn.click();
        await sleep(180);
      }

      if (presetId === "STUDIO_OPEN_AMBASSADOR_PRESETS") {
        const shelfSelector = "[data-testid='studio-quick-asset-shelf']";
        let shelf = studioScope.querySelector(shelfSelector);
        if (!shelf || !isVisible(shelf)) {
          const openShelf = studioScope.querySelector("[data-testid='studio-sidebar-toggle-btn']");
          if (openShelf && isVisible(openShelf)) {
            openShelf.click();
            shelf = await waitForSelector(shelfSelector, 3000, studioScope);
          }
        }
        const presetsTab = shelf && findButtonByText(["Mẫu", "Presets"], shelf, true);
        if (!presetsTab) {
          return { ok: false, error: "Chưa tìm thấy tab Mẫu trong kho tài nguyên Studio." };
        }
        presetsTab.click();
        pulseTarget(presetsTab);
        return { ok: true, label: "Đã mở Mẫu. Chọn Ambassador FPT đã chuẩn bị." };
      }

      if (presetId === "STUDIO_CREATE_AVATAR") {
        const findModelPromptBox = () =>
          Array.from(studioScope.querySelectorAll("textarea")).find(
            (ta) =>
              isVisible(ta) &&
              /mô tả mẫu|female|nữ 24|ánh sáng studio/i.test((ta.getAttribute("aria-label") || "") + " " + (ta.getAttribute("placeholder") || ""))
          );
        let modelBox = findModelPromptBox();
        if (!modelBox) {
          const openCreatorBtn = findButtonByText(["Tạo người mẫu", "Tạo mẫu AI"], studioScope, false);
          if (openCreatorBtn) {
            openCreatorBtn.click();
            const waitEnd = Date.now() + 3000;
            while (Date.now() < waitEnd && !modelBox) {
              await sleep(120);
              modelBox = findModelPromptBox();
            }
          }
        }
        if (!modelBox) {
          return { ok: false, error: "Chưa mở được khung Tạo người mẫu trong ô Người mẫu." };
        }
        await setReactValue(modelBox, texts.avatar_k23_prompt || "", typewriter);
        const genAvatarBtn = findButtonByText(["Tạo mẫu"], studioScope, true);
        if (genAvatarBtn) {
          genAvatarBtn.scrollIntoView({ block: "nearest" });
          pulseTarget(genAvatarBtn);
        }
        return { ok: true, label: "Đã điền mô tả Avatar K23!" };
      }

      const ratioBtn = findButtonByText(["4:5 Feed", "4:5"], studioScope, false);
      if (ratioBtn) {
        ratioBtn.click();
        await sleep(100);
      }
      const promptInput = await waitForSelector("[data-testid='studio-qwen-prompt-input']", 4000, studioScope);
      if (!promptInput || !isVisible(promptInput)) {
        return { ok: false, error: "Chưa tìm thấy ô nhập mô tả của Studio Ghép sản phẩm." };
      }
      await setReactValue(promptInput, texts.studio_ad_composer_prompt || "", typewriter);
      const genBtn = studioScope.querySelector("[data-testid='studio-qwen-generate-btn']") || document.querySelector("[data-testid='studio-qwen-generate-btn']");
      if (genBtn) {
        genBtn.scrollIntoView({ block: "nearest" });
        pulseTarget(genBtn);
      }
      return { ok: true, label: "Đã chọn 4:5 & điền prompt!" };
    }

    if (presetId === "STUDIO_ATTACH_TO_TASK") {
      const actionBar = document.querySelector("[data-testid='studio-output-actions']");
      if (!actionBar || !isVisible(actionBar)) {
        return { ok: false, error: "Hãy bấm Tạo ảnh (hoặc chọn ảnh vừa tạo) trước khi gắn vào Bài Tuần 3." };
      }
      const attachBtn = findButtonByText(["Gắn Task"], actionBar, false);
      if (attachBtn) {
        attachBtn.click();
        return { ok: true, label: "Đang gắn ảnh vào Bài Tuần 3..." };
      }
      const writePostBtn = findButtonByText(["Soạn bài"], actionBar, false);
      if (!writePostBtn) {
        return { ok: false, error: "Không tìm thấy nút Gắn Task hoặc Soạn bài." };
      }
      writePostBtn.click();
      await waitForSelector("[role='dialog'] input", 3500);
      const waitListEnd = Date.now() + 4500;
      let targetTaskBtn = null;
      while (Date.now() < waitListEnd && !targetTaskBtn) {
        const dlg = Array.from(document.querySelectorAll("[role='dialog']")).filter(isVisible).pop();
        if (dlg) {
          targetTaskBtn = Array.from(dlg.querySelectorAll("button")).find(
            (b) => isVisible(b) && /\[Tuần 3 - Bài trọng điểm\]|c6453698/i.test(b.innerText || "")
          );
        }
        if (!targetTaskBtn) await sleep(150);
      }
      if (targetTaskBtn) {
        targetTaskBtn.click();
        return { ok: true, label: "Đã gắn & mở Editor Bài Tuần 3!" };
      }
      return { ok: true, label: "Hãy chọn [Tuần 3 - Bài trọng điểm]" };
    }

    if (presetId === "EDITOR_SUBMIT_MEDIA") {
      await waitForSelector("[data-tour='postEditor.steps']", 6000);
      await ensureEditorStep("production");
      await waitForEditorLoaded(MEDIA_SEC);
      const sec = document.querySelector(MEDIA_SEC);
      if (!sec) {
        return { ok: false, error: "Không tìm thấy phần Hình ảnh & Tư liệu (POST.MEDIA)." };
      }
      // If user generated an image in the Studio dialog / panel and hasn't clicked "Gắn Task" yet, attach it cleanly first
      const mediaDropzone = sec.querySelector("[data-tour='postEditor.media']");
      const attachedThumbCount = mediaDropzone ? mediaDropzone.querySelectorAll("img, video").length : 0;
      const studioOutActions = document.querySelector("[data-testid='studio-output-actions']");
      if (attachedThumbCount === 0 && studioOutActions && isVisible(studioOutActions)) {
        const attachInPanel = findButtonByText(["Gắn Task", "Đưa vào bài", "Dùng ảnh", "Áp dụng", "Apply"], studioOutActions, false);
        if (attachInPanel) {
          attachInPanel.click();
          const waitAttachEnd = Date.now() + 3500;
          while (Date.now() < waitAttachEnd) {
            const imgs = mediaDropzone ? mediaDropzone.querySelectorAll("img, video").length : 0;
            if (imgs > 0) break;
            await sleep(120);
          }
          const openStudioClose = document.querySelector("[role='dialog'] [data-slot='dialog-close']");
          if (openStudioClose && isVisible(openStudioClose)) {
            openStudioClose.click();
            await sleep(160);
          }
        }
      }
      const saveBtn = findButtonByText(["Lưu", "Save"], sec, true);
      if (saveBtn) {
        saveBtn.click();
        await sleep(750);
      }
      const submitBtn = findButtonByText(["Nộp phần", "Nộp lại"], sec, true);
      if (submitBtn) {
        submitBtn.scrollIntoView({ block: "nearest" });
        submitBtn.click();
        await sleep(900);
        triggerSoftRefresh(true);
        await ensureEditorStep("caption");
        return { ok: true, label: "Đã nộp Media → Sang Bước 3" };
      }
      const saveOnlyBtn = findButtonByText(["Lưu", "Save"], sec, true);
      if (saveOnlyBtn) pulseTarget(saveOnlyBtn);
      await ensureEditorStep("caption");
      return { ok: true, label: "Đã kiểm tra Media → Bước 3" };
    }

    if (presetId === "EDITOR_SYNC_REVIEW") {
      await waitForSelector("[data-tour='postEditor.steps']", 6000);
      await ensureEditorStep("review");
      triggerSoftRefresh(true);
      await sleep(300);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return { ok: true, label: "Đã đồng bộ trạng thái duyệt" };
    }

    if (presetId === "EDITOR_OPEN_DIFF") {
      await waitForSelector("[data-tour='postEditor.steps']", 6000);
      if (!document.querySelector(CAPTION_SEC)) {
        await ensureEditorStep("caption");
        await waitForEditorLoaded(CAPTION_SEC);
      }
      const capSec = document.querySelector(CAPTION_SEC) || document;
      const histBtn = Array.from(capSec.querySelectorAll("button")).find((b) => {
        if (!isVisible(b) || b.disabled) return false;
        const lbl = ((b.getAttribute("aria-label") || "") + " " + (b.getAttribute("title") || "") + " " + (b.innerText || "")).toLowerCase();
        return /lịch sử|phiên bản|version|history/.test(lbl);
      });
      if (!histBtn) {
        return { ok: false, error: "Chưa thấy nút Lịch sử phiên bản trên khung Nội dung." };
      }
      histBtn.scrollIntoView({ block: "center" });
      histBtn.click();
      return { ok: true, label: "Đã mở Lịch sử & Diff v1 ↔ v2" };
    }

    if (presetId === "AMBASSADOR_CREATE_MODAL") {
      const charDesc = document.querySelector("[data-testid='character-description']");
      if (charDesc && isVisible(charDesc)) {
        const charName = document.getElementById("character-name");
        if (charName) await setReactValue(charName, texts.ambassador_name_k23 || "", typewriter);
        await setReactValue(charDesc, texts.avatar_k23_prompt || "", typewriter);
        const genChar = document.querySelector("[data-testid='generate-character']");
        if (genChar) pulseTarget(genChar);
        return { ok: true, label: "Đã điền Tạo Nhân vật Ambassador" };
      }
      let ambNameInput = document.getElementById("ambassador-name");
      if (!ambNameInput || !isVisible(ambNameInput)) {
        const createBtn =
          document.querySelector("[data-tour='aiAmbassadors.create']") ||
          findButtonByText(["Tạo đại sứ"], document, false);
        if (createBtn) {
          createBtn.click();
          ambNameInput = await waitForSelector("#ambassador-name", 3500);
        }
      }
      if (!ambNameInput || !isVisible(ambNameInput)) {
        return { ok: false, error: "Chưa mở được hộp Tạo đại sứ AI." };
      }
      await setReactValue(ambNameInput, texts.ambassador_name_k23 || "", typewriter);
      const dlg = ambNameInput.closest("[data-slot='dialog-content'], [role='dialog']") || document;
      const highTierBtn = findButtonByText(["Cao", "Cực đỉnh"], dlg, true);
      if (highTierBtn) highTierBtn.click();
      const negEl = document.getElementById("ambassador-negative-prompt");
      if (negEl) await setReactValue(negEl, texts.ambassador_negative_prompt || "", false);
      const subBtn = findButtonByText(["Tạo đại sứ", "Tạo"], dlg, true);
      if (subBtn) pulseTarget(subBtn);
      return { ok: true, label: "Đã điền Đại sứ K23" };
    }

    // 4. B4 — AI CAPTION DIALOG (4 SelectMenu + Topic)
    if (presetId === "B4_AI_CAPTION_FORM") {
      const openDlgs = Array.from(document.querySelectorAll("[data-slot='dialog-content']")).filter(isVisible);
      if (!openDlgs.length) {
        try {
          localStorage.setItem("bh.postEditorRail.open", "1");
        } catch (_) {}
        await waitForSelector("[data-tour='postEditor.steps'], " + CAPTION_SEC, 8000);
        await ensureEditorStep("caption");
        await waitForEditorLoaded(CAPTION_SEC);
        await unlockSectionIfNeeded(CAPTION_SEC);

        const quickAiBtn = findButtonByText(["Soạn với AI", "Quick AI"], document, false);
        if (quickAiBtn && !findButtonByText(["AI tạo 3 phương án caption", "Generate 3 caption options"], document, false)) {
          quickAiBtn.click();
          const waitQuickEnd = Date.now() + 2200;
          while (Date.now() < waitQuickEnd) {
            if (findButtonByText(["AI tạo 3 phương án caption", "Generate 3 caption options"], document, false)) break;
            await sleep(150);
          }
        }

        let aiTrigger = null;
        const railDeadline = Date.now() + 8000;
        while (Date.now() < railDeadline) {
          aiTrigger = findButtonByText(["AI tạo 3 phương án caption", "Generate 3 caption options"], document, false);
          if (aiTrigger) break;

          const rails = Array.from(document.querySelectorAll("[data-tour='postEditor.rail']")).filter(isVisible);
          if (!rails.length) {
            const railToggle = document.querySelector("[data-tour='postEditor.railToggle']");
            const isDesktop = window.matchMedia && window.matchMedia("(min-width: 1280px)").matches;
            if (railToggle && isVisible(railToggle) && (!isDesktop || railToggle.getAttribute("aria-pressed") === "false")) {
              railToggle.click();
            }
            await sleep(250);
            continue;
          }

          const activeRail = rails[rails.length - 1];
          const radios = Array.from(activeRail.querySelectorAll("[role='radio']")).filter(isVisible);
          const targetRadio =
            radios.find((b) =>
              /Trợ lý caption|Trợ lý AI|Caption helper|Caption assistant|AI Assist/i.test(
                (b.innerText || "") + " " + (b.getAttribute("aria-label") || "") + " " + (b.getAttribute("title") || "")
              )
            ) || radios[1];
          if (targetRadio && targetRadio.getAttribute("aria-checked") !== "true") {
            targetRadio.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, button: 0, pointerType: "mouse" }));
            targetRadio.click();
          }
          await sleep(250);
        }

        if (aiTrigger) {
          aiTrigger.click();
          await waitForSelector("[data-slot='dialog-content']", 4000);
        }
      }

      const dlg = Array.from(document.querySelectorAll("[data-slot='dialog-content']")).filter(isVisible).pop();
      if (!dlg) {
        return { ok: false, error: "Chưa mở được hộp AI tạo 3 phương án caption." };
      }

      const form = dlg.querySelector("form");
      if (form && form.hidden) {
        const editReqBtn = findButtonByText(["Sửa yêu cầu", "Edit request", "Tạo lại"], dlg, false);
        if (editReqBtn) {
          editReqBtn.click();
          await sleep(180);
        }
      }

      const combos = Array.from(dlg.querySelectorAll("form [role='combobox'], form button[aria-haspopup='listbox']")).filter(isVisible);
      const specs = [
        { kws: ["nền tảng", "platform"], idx: 0, val: texts.ai_platform || "Facebook" },
        { kws: ["mục tiêu", "goal"], idx: 1, val: texts.ai_goal || "Thông báo" },
        { kws: ["giọng", "tone"], idx: 2, val: texts.ai_tone || "Chuyên nghiệp" },
        { kws: ["độ dài", "length"], idx: 3, val: texts.ai_length || "Vừa" }
      ];
      for (const sp of specs) {
        const cb =
          combos.find((c) => {
            const a = (c.getAttribute("aria-label") || "").toLowerCase();
            return sp.kws.some((k) => a.includes(k));
          }) || combos[sp.idx];
        if (cb) {
          await selectComboboxOption(cb, sp.val);
        }
      }

      const topicArea = Array.from(dlg.querySelectorAll("form textarea")).find((a) => isVisible(a) && !a.readOnly);
      if (topicArea) {
        await setReactValue(topicArea, texts.ai_topic || "", typewriter);
      }
      const genBtn = dlg.querySelector("button[type='submit']") || findButtonByText(["Tạo caption", "Generate"], dlg, false);
      if (genBtn) pulseTarget(genBtn);
      return { ok: true, label: "Đã điền AI Caption" };
    }

    // 5. B5 — COMMUNITY VIOLATION SAMPLE (FR 3.6.33)
    if (presetId === "B5_VIOLATION_TEXT") {
      const openDlgClose = document.querySelector("[data-slot='dialog-content'] [data-slot='dialog-close']");
      if (openDlgClose && isVisible(openDlgClose)) {
        openDlgClose.click();
        await sleep(180);
      }
      const sample = texts.violation_sample || "";
      const ok = await writeEditorCaption(plainToParagraphHtml(sample), sample, false, typewriter);
      if (!ok) return { ok: false, error: "Không tìm thấy ô Nội dung bài viết." };
      return { ok: true, label: "Đã chèn câu vi phạm" };
    }

    // 6. B5 — CLEAN CAPTION V1 + 6 HASHTAGS
    if (presetId === "B5_CLEAN_V1_FULL") {
      const openDlgClose = document.querySelector("[data-slot='dialog-content'] [data-slot='dialog-close']");
      if (openDlgClose && isVisible(openDlgClose)) {
        openDlgClose.click();
        await sleep(180);
      }
      await ensureEditorStep("caption");
      await waitForEditorLoaded(CAPTION_SEC);
      await unlockSectionIfNeeded(CAPTION_SEC);
      const v1Html = texts.caption_v1_html || plainToParagraphHtml(texts.caption_v1_clean || "");
      const ok = await writeEditorCaption(v1Html, texts.caption_v1_clean || "", false, typewriter);
      if (!ok) return { ok: false, error: "Không tìm thấy ô Nội dung bài viết." };
      const tagCount = await fillEditorHashtags(texts.hashtags || []);
      await syncThreadsShortCaption(texts.threads_v1_short || "");
      const sec = document.querySelector(CAPTION_SEC) || document;
      const submitBtn = findButtonByText(["Nộp phần", "Nộp lại"], sec, true);
      if (submitBtn) {
        submitBtn.scrollIntoView({ block: "nearest" });
        pulseTarget(submitBtn);
      }
      return { ok: true, label: "Đã điền v1 + " + tagCount + " Hashtags" };
    }

    // 6b. B0 — VIDEO SPACE AUTO-EDIT PROMPT (Same-origin iframe + main document + clipboard)
    if (presetId === "VIDEO_AUTO_EDIT_PROMPT") {
      const promptText = texts.video_auto_edit_prompt || "";
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(promptText);
        }
      } catch (_) {}

      const docsToSearch = [document];
      document.querySelectorAll("iframe").forEach((ifr) => {
        try {
          if (ifr.contentDocument) docsToSearch.push(ifr.contentDocument);
        } catch (_) {}
      });

      for (const docItem of docsToSearch) {
        const candidates = Array.from(docItem.querySelectorAll("textarea, input[type='text'], [contenteditable='true']")).filter(
          (el) => el.getClientRects && el.getClientRects().length > 0 && !el.readOnly && !el.disabled
        );
        const chatBox =
          candidates.find((el) => /mô tả|yêu cầu|chỉnh sửa|hiệu ứng|instruction|prompt|describe|edit/i.test((el.getAttribute("placeholder") || "") + " " + (el.getAttribute("aria-label") || ""))) ||
          (docItem !== document ? candidates[candidates.length - 1] : null);
        if (chatBox) {
          await setReactValue(chatBox, promptText, typewriter);
          chatBox.focus();
          return { ok: true, label: "Đã điền lệnh dựng video" };
        }
      }
      return { ok: true, label: "Đã sao chép lệnh dựng video" };
    }

    // 6c. B0 — SHORT VIDEO CAPTION + 6 HASHTAGS (VIDEO.CAPTION)
    if (presetId === "VIDEO_CAPTION_FULL") {
      await ensureEditorStep("caption");
      const activeCapSec = document.querySelector(VIDEO_CAPTION_SEC) ? VIDEO_CAPTION_SEC : CAPTION_SEC;
      await waitForEditorLoaded(activeCapSec);
      await unlockSectionIfNeeded(activeCapSec);
      const sec = document.querySelector(activeCapSec) || document;
      const pm = sec.querySelector(".ProseMirror");
      const htmlVal = texts.video_caption_html || plainToParagraphHtml(texts.video_caption_clean || "");
      let ok = false;
      if (pm && isVisible(pm)) {
        ok = await writeRichText(pm, htmlVal, texts.video_caption_clean || "", typewriter);
      } else {
        const area = sec.querySelector("textarea");
        if (area && isVisible(area)) ok = await setReactValue(area, texts.video_caption_clean || "", typewriter);
      }
      if (!ok) return { ok: false, error: "Chưa tìm thấy ô Nội dung Video (VIDEO.CAPTION)." };
      const tagCount = await fillEditorHashtags(texts.hashtags || []);
      await syncThreadsShortCaption(texts.threads_v2_short || "");
      const submitBtn = findButtonByText(["Nộp phần", "Nộp lại"], sec, true);
      if (submitBtn) {
        submitBtn.scrollIntoView({ block: "nearest" });
        pulseTarget(submitBtn);
      }
      return { ok: true, label: "Đã điền Video + " + tagCount + " Hashtags" };
    }

    // 7. B7 / B9 — CLIENT RETURN NOTE (Works on BOTH /portal SectionApprovalQueue AND /task-approvals ApprovalDetailModal Sheet)
    if (presetId === "B9_CLIENT_RETURN_MODAL" || presetId === "B7_CLIENT_RETURN") {
      let dlg = Array.from(document.querySelectorAll("[data-slot='dialog-content'], [role='dialog']")).filter(
        (d) => isVisible(d) && d.querySelector("textarea")
      ).pop();
      if (!dlg) {
        // Expand SectionApprovalQueue on /portal if collapsed
        const expandQueueBtn = document.querySelector("[aria-controls='section-approval-queue-body'][aria-expanded='false']");
        if (expandQueueBtn && isVisible(expandQueueBtn)) {
          expandQueueBtn.click();
          await sleep(160);
        }
        const findCaptionReturnBtn = () => {
          const capSec =
            document.querySelector("section[data-section-key='POST.CAPTION']") ||
            document.querySelector("section[data-section-key$='.CAPTION']");
          if (capSec) {
            const btn = findButtonByText(["Trả lại", "Yêu cầu sửa", "Return"], capSec, false);
            if (btn) return btn;
          }
          const anySec = Array.from(document.querySelectorAll("section[data-section-key]")).find((s) =>
            Boolean(findButtonByText(["Trả lại", "Yêu cầu sửa", "Return"], s, false))
          );
          return anySec ? findButtonByText(["Trả lại", "Yêu cầu sửa", "Return"], anySec, false) : null;
        };
        let retBtn = findCaptionReturnBtn();
        if (!retBtn) {
          // Immediately soft-refresh at 0ms so Client picks up Manager's B6 approval without waiting!
          triggerSoftRefresh(true);
          const isPortalPage = /\/portal(?:\/|$)/.test(window.location.pathname || "");
          const sheetOpen = Boolean(
            isVisible(document.querySelector("[data-slot='sheet-content']")) ||
              (window.location.search || "").includes("task=")
          );
          if (!isPortalPage && !sheetOpen) {
            const card = Array.from(document.querySelectorAll("main button, main [role='button'], main article")).find(
              (el) =>
                isVisible(el) &&
                /Xem & phê duyệt|\[Tuần 3 - Bài trọng điểm\]|Điểm nhấn Chuỗi Workshop THPT/i.test(el.innerText || "")
            );
            if (card) card.click();
          }
          const waitRetEnd = Date.now() + 8500;
          while (Date.now() < waitRetEnd && !retBtn) {
            await sleep(200);
            retBtn = findCaptionReturnBtn();
          }
        }
        if (retBtn) {
          retBtn.scrollIntoView({ block: "nearest" });
          retBtn.click();
          await waitForSelector("[data-slot='dialog-content'] textarea, [role='dialog'] textarea", 4000);
          dlg = Array.from(document.querySelectorAll("[data-slot='dialog-content'], [role='dialog']")).filter(
            (d) => isVisible(d) && d.querySelector("textarea")
          ).pop();
        }
      }
      const area = dlg ? dlg.querySelector("textarea") : null;
      if (!area) {
        return { ok: false, error: "Chưa thấy mục Nội dung chờ Client duyệt để bấm Trả lại." };
      }
      await setReactValue(area, texts.client_reject_note || "", typewriter);
      const confirmBtn = findButtonByText(["Trả lại", "Xác nhận", "Gửi"], dlg, false);
      if (confirmBtn) pulseTarget(confirmBtn);
      return { ok: true, label: "Đã điền góp ý Trả lại" };
    }

    // 7b. B7 -> B8 — 1-CLICK MANAGER REOPEN SECTION FOR CREATOR V2 (Instant API + Zero Navigation!)
    if (presetId === "B7_MANAGER_UNLOCK_V2") {
      const { workspace_id: wsId, task_id: taskId } = captureLiveIds();
      const mgrTok = readCurrentSession()?.accessToken;
      if (!wsId || !taskId || !mgrTok) {
        return { ok: false, error: "Hãy mở đúng công việc cần sửa trên trang Duyệt bài." };
      }
      try {
        const secs = await apiAuthedJson(
          "/api/v1/workspaces/" + encodeURIComponent(wsId) + "/tasks/" + encodeURIComponent(taskId) + "/sections",
          "GET",
          mgrTok
        );
        const cap = (secs || []).find((s) => s && s.key === "POST.CAPTION");
        if (cap && (cap.status === "INTERNAL_APPROVED" || cap.status === "CLIENT_APPROVED")) {
          await apiAuthedJson(
            "/api/v1/workspaces/" + encodeURIComponent(wsId) + "/tasks/" + encodeURIComponent(taskId) + "/sections/POST.CAPTION/reopen",
            "POST",
            mgrTok,
            {}
          );
          triggerSoftRefresh(true);
          return { ok: true, label: "Đã mở khóa sửa v2 cho Creator!" };
        }
        if (cap && (cap.status === "RETURNED" || cap.status === "DRAFT")) {
          triggerSoftRefresh(true);
          return { ok: true, label: "Phần Nội dung đã mở khóa sẵn!" };
        }
      } catch (_) {
        // Fallback to UI reopen if on /editor
      }
      if (/\/workspaces\/[^/]+\/editor/.test(window.location.pathname || "")) {
        await ensureEditorStep("caption");
        await waitForEditorLoaded(CAPTION_SEC);
        const res = await unlockSectionIfNeeded(CAPTION_SEC, 6000);
        if (res.clickedReopen || res.unlocked) {
          return { ok: true, label: "Đã mở khóa sửa v2!" };
        }
      }
      return {
        ok: false,
        error: "Cần bấm sau khi Client đã bấm Trả lại ở bước B7."
      };
    }

    // 8. B8 — SCHOLARSHIP & OJT V2 (Inserts right before CTA line to match brandhub_manual_demo_kit.html 100%)
    if (presetId === "B8_APPEND_V2" || presetId === "B8_REPLACE_V2_FULL") {
      await ensureEditorStep("caption");
      await waitForEditorLoaded(CAPTION_SEC);
      const isCaptionLocked = () => {
        const curFs = document.querySelector(CAPTION_SEC + " fieldset");
        const curPm = document.querySelector(CAPTION_SEC + " .ProseMirror");
        if (curFs && curFs.disabled) return true;
        if (curPm && (curPm.getAttribute("contenteditable") === "false" || curPm.closest("[inert]"))) return true;
        return false;
      };
      if (isCaptionLocked()) {
        // Self-heal across 2 machines: soft-refresh automatically if Manager just unlocked v2 on Machine A!
        triggerSoftRefresh(true);
        const unlockEnd = Date.now() + 5500;
        while (Date.now() < unlockEnd && isCaptionLocked()) {
          await sleep(150);
        }
      }
      await unlockSectionIfNeeded(CAPTION_SEC);
      await syncThreadsShortCaption(texts.threads_v2_short || "");

      const sec = document.querySelector(CAPTION_SEC) || document;
      const pm = sec.querySelector(".ProseMirror");
      const currentText = pm ? (pm.innerText || "").trim() : "";
      const ctaPlain = texts.cta_line_plain || "Đăng ký tư vấn và nộp hồ sơ trực tuyến tại: https://tuyensinh.fpt.edu.vn";

      let ok = false;
      if (
        presetId === "B8_REPLACE_V2_FULL" ||
        currentText.length < 40 ||
        currentText.includes("50%, 70% và 100%") ||
        currentText.includes("On-the-Job Training") ||
        currentText.includes("Hệ sinh thái học tập thực tiễn đang chờ đón tân sinh viên khóa K23")
      ) {
        const fullHtml = texts.caption_v2_full_html || plainToParagraphHtml(texts.caption_v2_full || "");
        ok = await writeEditorCaption(fullHtml, texts.caption_v2_full || "", false, typewriter);
      } else if (pm && pm.editor && typeof pm.editor.getHTML === "function" && pm.editor.getHTML().includes("https://tuyensinh.fpt.edu.vn")) {
        const curHtml = pm.editor.getHTML();
        const ctaIdx = curHtml.lastIndexOf("<p>Đăng ký tư vấn");
        if (ctaIdx > 0) {
          const mergedHtml = curHtml.slice(0, ctaIdx) + (texts.caption_v2_addition_html || "") + curHtml.slice(ctaIdx);
          ok = await writeRichText(pm, mergedHtml, texts.caption_v2_full || "", typewriter);
        } else {
          ok = await writeEditorCaption(texts.caption_v2_addition_html || "", texts.caption_v2_addition || "", true, typewriter);
        }
      } else {
        const addHtml = texts.caption_v2_addition_html || plainToParagraphHtml(texts.caption_v2_addition || "");
        ok = await writeEditorCaption(addHtml, texts.caption_v2_addition || "", true, typewriter);
        if (ok && ctaPlain && !currentText.includes("tuyensinh.fpt.edu.vn")) {
          await writeEditorCaption("<p>" + ctaPlain + "</p>", ctaPlain, true, false);
        }
      }

      if (!ok) {
        return { ok: false, error: "Hãy nhờ Manager bấm Mở lại bài viết sau khi Client trả lại để mở khóa ô sửa." };
      }

      if (countHashtagChips() < 6) {
        await fillEditorHashtags(texts.hashtags || []);
      }
      const submitBtn = findButtonByText(["Nộp lại", "Nộp phần"], sec, true);
      if (submitBtn) {
        submitBtn.scrollIntoView({ block: "nearest" });
        pulseTarget(submitBtn);
      }
      return { ok: true, label: "Đã hoàn thiện bản v2" };
    }

    // 9. B11 — SEPAY VIETQR CREDIT TOPUP (10 CREDITS = 2.000 VND)
    if (presetId === "B11_CREDIT_TOPUP_10") {
      let dlg = Array.from(document.querySelectorAll("[data-slot='dialog-content'], [role='dialog'][aria-modal='true']")).filter(isVisible).pop();
      if (!dlg) {
        await waitForSelector("[data-tour='credit.topUp'], main button", 6000);
        let trigger = null;
        const trigEnd = Date.now() + 5000;
        while (Date.now() < trigEnd && !trigger) {
          trigger =
            document.querySelector("[data-tour='credit.topUp']") ||
            findButtonByText(["Nạp thêm", "Top up"], document, false);
          if (!trigger) await sleep(180);
        }
        if (trigger) {
          trigger.click();
          await waitForSelector("[data-slot='dialog-content'], [role='dialog'][aria-modal='true']", 4000);
          dlg = Array.from(document.querySelectorAll("[data-slot='dialog-content'], [role='dialog'][aria-modal='true']")).filter(isVisible).pop();
        }
      }
      if (!dlg) {
        return { ok: false, error: "Không mở được hộp Nạp thêm Credit." };
      }
      const changeQtyBtn = findButtonByText(["Chọn lại số lượng"], dlg, false);
      if (changeQtyBtn) {
        changeQtyBtn.click();
        await sleep(160);
      }
      const customBtn = findButtonByText(["Tùy chọn", "Custom"], dlg, false);
      if (customBtn) {
        customBtn.click();
        await sleep(180);
      }
      const qtyInput = dlg.querySelector("form input") || dlg.querySelector("input");
      if (!qtyInput) {
        return { ok: false, error: "Không tìm thấy ô nhập số lượng Credit." };
      }
      await setReactValue(qtyInput, texts.credit_topup_qty || "10", false);
      const payBtn = dlg.querySelector("form button[type='submit']") || findButtonByText(["Thanh toán"], dlg, false);
      if (payBtn) pulseTarget(payBtn);
      return { ok: true, label: "Đã điền 10 Credits (2.000đ)" };
    }

    // 10. B2 / AD-HOC: OUT OF SCOPE TASK (2-Step Confirm + 2 ProseMirror Editors) OR CAMPAIGN PLAN
    if (presetId === "AD_HOC_OUT_OF_SCOPE") {
      const getOosDialogState = () => {
        const nameEl = document.getElementById("oos-task-name");
        if (nameEl && isVisible(nameEl)) return "form";
        const confirmDlg = Array.from(document.querySelectorAll("[data-slot='dialog-content'], [role='dialog']")).find(
          (d) => isVisible(d) && d.getAttribute("data-state") !== "closed" && /Out of Scope|ngoài phạm vi|Có, tiếp tục|Yes, continue/i.test(d.innerText || "")
        );
        if (confirmDlg) return "confirm";
        return "closed";
      };

      let state = getOosDialogState();
      const extraCampMatch = (window.location.pathname || "").match(/^(\/workspaces\/[^/]+\/campaigns)\/.+/);
      if (state === "closed" && extraCampMatch) {
        history.pushState(history.state, "", extraCampMatch[1]);
        window.dispatchEvent(new PopStateEvent("popstate", { state: history.state }));
        await sleep(250);
      }
      if (state === "closed" && /^\/workspaces\/[^/]+\/campaigns\/?$/.test(window.location.pathname || "")) {
        await waitForSelector("[data-tour='campaign.stepper'] > div > button", 5000);
        const stepBtns = Array.from(document.querySelectorAll("[data-tour='campaign.stepper'] > div > button")).filter(isVisible);
        const curStep = (document.querySelector(".ct-workspace") && document.querySelector(".ct-workspace").getAttribute("data-step")) || "";
        if (curStep !== "tasks" && stepBtns.length >= 2) {
          stepBtns[1].click();
          const swEnd = Date.now() + 4000;
          while (Date.now() < swEnd) {
            const st = (document.querySelector(".ct-workspace") && document.querySelector(".ct-workspace").getAttribute("data-step")) || "";
            if (st === "tasks") break;
            await sleep(150);
          }
        }
        let addOosBtn = null;
        const findBtnEnd = Date.now() + 6000;
        while (Date.now() < findBtnEnd && !addOosBtn) {
          document.querySelectorAll(".ct-scroll").forEach((sc) => {
            sc.scrollTop = sc.scrollHeight;
            sc.dispatchEvent(new Event("scroll", { bubbles: true }));
          });
          const tlScope = document.querySelector("[data-tour='campaign.timeline']") || document;
          addOosBtn = Array.from(tlScope.querySelectorAll("button")).find((b) => {
            if (!isVisible(b) || b.disabled) return false;
            const t = (b.innerText || "").trim();
            if (/công việc con|subtask/i.test(t)) return false;
            return /Thêm công việc lớn|việc phát sinh|ngoài gói|Add parent task|Add major task|Out-of-scope/i.test(t);
          });
          if (!addOosBtn) await sleep(220);
        }
        if (addOosBtn) {
          addOosBtn.scrollIntoView({ block: "center" });
          addOosBtn.click();
          const waitConfirmEnd = Date.now() + 3500;
          while (Date.now() < waitConfirmEnd && getOosDialogState() === "closed") {
            await sleep(120);
          }
          state = getOosDialogState();
        }
      }

      if (state === "confirm") {
        const confirmDlg = Array.from(document.querySelectorAll("[data-slot='dialog-content'], [role='dialog']"))
          .filter((d) => isVisible(d) && /Out of Scope|ngoài phạm vi|Có, tiếp tục|Yes, continue/i.test(d.innerText || ""))
          .pop();
        if (confirmDlg) {
          const yesBtn = findButtonByText(["Có, tiếp tục", "Yes, continue", "Tiếp tục", "Continue"], confirmDlg, false);
          if (yesBtn) {
            yesBtn.click();
            await waitForSelector("#oos-task-name", 4000);
            state = getOosDialogState();
          }
        }
      }

      const oosName = document.getElementById("oos-task-name");
      if (oosName && isVisible(oosName)) {
        const titleVal = texts.out_of_scope_title || texts.oos_name || "";
        await setReactValue(oosName, titleVal, typewriter);

        const today = new Date();
        const due = new Date(today.getTime() + 5 * 86400000);
        const fmt = (d) => d.toISOString().slice(0, 10);
        const startEl = document.getElementById("oos-task-start");
        const dueEl = document.getElementById("oos-task-due");
        if (startEl && (startEl.tagName === "INPUT" || startEl.tagName === "TEXTAREA") && !startEl.value) {
          setNativeValueSync(startEl, fmt(today));
        }
        if (dueEl && (dueEl.tagName === "INPUT" || dueEl.tagName === "TEXTAREA") && !dueEl.value) {
          setNativeValueSync(dueEl, fmt(due));
        }

        const dlg = oosName.closest("[data-slot='dialog-content'], [role='dialog']") || document;
        for (const feedLabel of ["Facebook · Feed", "Instagram · Feed", "Threads · Feed"]) {
          const feedBtn = dlg.querySelector("button[aria-label='" + feedLabel + "']");
          if (feedBtn && isVisible(feedBtn) && feedBtn.getAttribute("aria-pressed") === "false") {
            feedBtn.click();
            await sleep(50);
          }
        }
        const pmDeadline = Date.now() + 2500;
        while (Date.now() < pmDeadline && dlg.querySelectorAll(".ProseMirror").length < 2) {
          await sleep(120);
        }
        const pms = Array.from(dlg.querySelectorAll(".ProseMirror")).filter(isVisible);
        const descVal = texts.out_of_scope_desc || texts.oos_desc || "";
        const critVal = texts.out_of_scope_criteria || "";
        if (pms[0] && descVal) await writeRichText(pms[0], plainToParagraphHtml(descVal), descVal, typewriter);
        if (pms[1] && critVal) await writeRichText(pms[1], plainToParagraphHtml(critVal), critVal, typewriter);
        if (!pms.length) {
          const areas = Array.from(dlg.querySelectorAll("textarea")).filter(isVisible);
          if (areas[0] && descVal) await setReactValue(areas[0], descVal, typewriter);
          if (areas[1] && critVal) await setReactValue(areas[1], critVal, typewriter);
        }
        const subBtn = dlg.querySelector("button[type='submit']");
        if (subBtn) pulseTarget(subBtn);
        return { ok: true, label: "Đã điền 3 trường phát sinh" };
      }

      // Fallback: Campaign Plan Form
      const campInputs = Array.from(document.querySelectorAll("main input[type='text'], main input:not([type])")).filter(isVisible);
      if (campInputs[0]) {
        await setReactValue(campInputs[0], texts.campaign_name || "", typewriter);
        const pm = document.querySelector("main .ProseMirror");
        if (pm) await writeRichText(pm, plainToParagraphHtml(texts.campaign_strategy || ""), texts.campaign_strategy || "", typewriter);
        const area = document.querySelector("main textarea");
        if (area && isVisible(area)) await setReactValue(area, texts.campaign_strategy || "", typewriter);
        return { ok: true, label: "Đã điền Kế hoạch Chiến dịch" };
      }
      return { ok: false, error: "Hãy mở trang Chiến dịch (/campaigns) ở quyền Manager." };
    }

    // 11. AD-HOC: QUICK CREATE TASK (/tasks)
    if (presetId === "AD_HOC_QUICK_TASK") {
      await waitForSelector("main", 5000);
      let qName = document.querySelector("#quick-task-name");
      if (!qName || !isVisible(qName)) {
        const openQuickBtn =
          document.querySelector("[data-tour='taskList.create']") ||
          findButtonByText(["Tạo nhanh công việc", "Tạo công việc", "Thêm công việc", "Quick create"], document, false);
        if (openQuickBtn) {
          openQuickBtn.click();
          qName = await waitForSelector("#quick-task-name", 3500);
        }
      }
      if (!qName || !isVisible(qName)) {
        return { ok: false, error: "Không mở được hộp Tạo nhanh công việc (cần vai trò Manager)." };
      }
      await setReactValue(qName, texts.quick_task_name || "", typewriter);
      const qDesc = document.querySelector("#quick-task-desc") || (qName.closest("[role='dialog']") && qName.closest("[role='dialog']").querySelector("textarea"));
      if (qDesc) await setReactValue(qDesc, texts.quick_task_desc || "", typewriter);
      const qDue = document.querySelector("#quick-task-due");
      if (qDue && (qDue.tagName === "INPUT" || qDue.tagName === "TEXTAREA") && !qDue.value) {
        const due = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);
        setNativeValueSync(qDue, due);
      }
      const dlg = qName.closest("[role='dialog']") || document;
      for (const feedLabel of ["Facebook · Feed", "Instagram · Feed", "Threads · Feed"]) {
        const exactFeedBtn = dlg.querySelector("button[aria-label='" + feedLabel + "']");
        const platName = feedLabel.split(" · ")[0];
        const btn = exactFeedBtn || findButtonByText([platName], dlg, false);
        if (btn && isVisible(btn) && btn.getAttribute("aria-pressed") === "false") {
          btn.click();
          await sleep(60);
        }
      }
      return { ok: true, label: "Đã điền Công việc mới" };
    }

    if (presetId === "CREATOR_OPEN_FLAGSHIP_TASK") {
      const taskId = CANONICAL_TASK_1_ID;
      triggerSoftRefresh(true);
      const url = new URL(window.location.href);
      if (url.searchParams.get("task") !== taskId) {
        url.searchParams.set("task", taskId);
        url.searchParams.delete("subtask");
        history.pushState({ ...history.state }, "", url);
        window.dispatchEvent(new PopStateEvent("popstate", { state: history.state }));
      }
      const panel = await waitForSelector("[data-task-scroll='detail']", 6000);
      const subBtn = panel && (await waitForSelector("button[title='Viết content']", 4000, panel));
      if (subBtn) {
        subBtn.scrollIntoView({ block: "center" });
        subBtn.click();
      }
      return { ok: true, label: "Đã mở Subtask Viết content" };
    }

    // 12. SUBTASK DESCRIPTION & CRITERIA
    if (presetId === "B4_SUBTASK_NOTE") {
      const subtaskName = "Viết content";
      const taskId = CANONICAL_TASK_1_ID;
      const panelSelector = "[data-task-scroll='detail']";
      const url = new URL(window.location.href);
      const openTask = url.searchParams.get("task");
      if (taskId && openTask && openTask !== taskId) {
        return { ok: false, error: "Hãy mở bài Tuần 3 trước khi điền Subtask Viết content." };
      }
      if (taskId && !openTask && /\/tasks\/?$/.test(url.pathname)) {
        url.searchParams.set("task", taskId);
        url.searchParams.delete("subtask");
        history.pushState({ ...history.state }, "", url);
        window.dispatchEvent(new PopStateEvent("popstate", { state: history.state }));
      }

      const panel = await waitForSelector(panelSelector, 8000);
      if (!panel) {
        return { ok: false, error: "Chưa tìm thấy chi tiết bài Tuần 3." };
      }

      const findForm = () => Array.from(panel.querySelectorAll("form")).find(
        (form) => isVisible(form) && form.querySelector("input")?.value.trim() === subtaskName
      );
      const selector = "button[title='Viết content']";
      if (!findForm()) {
        const button = await waitForSelector(selector, 6500, panel);
        if (!button) {
          return { ok: false, error: "Chưa tìm thấy Subtask Viết content trong bài Tuần 3." };
        }
        button.scrollIntoView({ block: "center" });
        button.click();
      }

      const findEditors = () => {
        const form = findForm();
        const description = form?.querySelector("[id^='subtask-description-'] .ProseMirror");
        const criteria = form?.querySelector("[id^='subtask-criteria-'] .ProseMirror");
        return [description, criteria].every((editor) => isVisible(editor) && editor.isContentEditable)
          ? { description, criteria }
          : null;
      };
      const deadline = Date.now() + 8000;
      let editors = findEditors();
      while (!editors && Date.now() < deadline) {
        await sleep(140);
        editors = findEditors();
      }
      if (!editors) {
        return { ok: false, error: "Chưa mở đủ hai ô Mô tả và Tiêu chí trong Subtask Viết content." };
      }

      const descTxt = texts.subtask_desc || texts.subtask_note || "";
      const critTxt = texts.subtask_criteria || texts.subtask_note || "";
      const descriptionFilled = await writeRichText(editors.description, plainToParagraphHtml(descTxt), descTxt, typewriter);
      const stillOpen = findEditors();
      if (!descriptionFilled || stillOpen?.criteria !== editors.criteria) {
        return { ok: false, error: "Subtask Viết content đã thay đổi trong lúc điền. Hãy mở lại hai ô." };
      }
      const criteriaFilled = await writeRichText(editors.criteria, plainToParagraphHtml(critTxt), critTxt, typewriter);
      return criteriaFilled
        ? { ok: true, label: "Đã điền 2 ô Subtask" }
        : { ok: false, error: "Chưa điền xong Tiêu chí của Subtask Viết content." };
    }
    // 13. AD-HOC: SURVEY EDITOR (/tasks/:id/survey)
    if (presetId === "AD_HOC_SURVEY") {
      await waitForSelector(
        "[data-tour='surveyEditor.surveyHeader'] input, main [contenteditable='true'], main input, main textarea",
        6000
      );
      const fillSurveyContentEditable = (ce, text) => {
        if (!ce || !text) return false;
        ce.scrollIntoView({ block: "nearest" });
        ce.focus();
        try {
          document.execCommand("selectAll", false);
        } catch (_) {
          const sel = window.getSelection();
          if (sel) {
            const range = document.createRange();
            range.selectNodeContents(ce);
            sel.removeAllRanges();
            sel.addRange(range);
          }
        }
        let inserted = false;
        try {
          inserted = document.execCommand("insertText", false, String(text));
        } catch (_) {}
        if (!inserted || (ce.textContent || "").trim() !== String(text).trim()) {
          ce.textContent = String(text);
        }
        ce.dispatchEvent(new InputEvent("input", { bubbles: true, data: String(text), inputType: "insertText" }));
        ce.blur();
        return true;
      };

      const headerInput = document.querySelector("[data-tour='surveyEditor.surveyHeader'] input");
      if (headerInput && isVisible(headerInput) && !headerInput.readOnly) {
        await setReactValue(headerInput, texts.survey_title || "", typewriter);
      }

      const mainScope = document.querySelector("main") || document;
      const editables = Array.from(mainScope.querySelectorAll("[contenteditable='true']")).filter(
        (el) =>
          isVisible(el) &&
          !el.closest("[data-tour='surveyEditor.surveyHeader']") &&
          !el.closest("#bh-content-kit-host") &&
          !el.classList.contains("ProseMirror")
      );
      if (editables.length > 0) {
        const values = [texts.survey_title, texts.survey_intro, texts.survey_q1, texts.survey_q2];
        for (let i = 0; i < Math.min(editables.length, values.length); i++) {
          if (values[i]) {
            fillSurveyContentEditable(editables[i], values[i]);
            await sleep(50);
          }
        }
        return { ok: true, label: "Đã điền Khảo sát" };
      }

      // Fallback for plain input/textarea survey form
      const fallbackTitle = headerInput || Array.from(mainScope.querySelectorAll("input")).find(isVisible);
      if (!fallbackTitle) {
        return { ok: false, error: "Hãy mở Trình thiết kế Khảo sát (/survey) trước." };
      }
      if (fallbackTitle !== headerInput) {
        await setReactValue(fallbackTitle, texts.survey_title || "", typewriter);
      }
      const areas = Array.from(mainScope.querySelectorAll("textarea")).filter(isVisible);
      if (areas[0]) await setReactValue(areas[0], texts.survey_intro || "", typewriter);
      const textInputs = Array.from(mainScope.querySelectorAll("input[type='text'], input:not([type])")).filter(
        (el) => isVisible(el) && el !== fallbackTitle
      );
      if (textInputs[0]) await setReactValue(textInputs[0], texts.survey_q1 || "", false);
      if (textInputs[1]) await setReactValue(textInputs[1], texts.survey_q2 || "", false);
      return { ok: true, label: "Đã điền Khảo sát" };
    }

    // 14. AD-HOC: PARTNER / COLLABORATOR FORM (/agency/:id/collaborators)
    if (presetId === "AD_HOC_PARTNER") {
      let notesEl = document.querySelector("#partner-notes");
      if (!notesEl || !isVisible(notesEl)) {
        await waitForSelector("main button", 6000);
        let addBtn = null;
        const addEnd = Date.now() + 5000;
        while (Date.now() < addEnd && !addBtn) {
          addBtn = findButtonByText(["Thêm đối tác", "Tạo đối tác", "Add partner", "Add collaborator"], document, false);
          if (!addBtn) await sleep(180);
        }
        if (addBtn) {
          addBtn.click();
          notesEl = await waitForSelector("#partner-notes", 4000);
        }
      }
      const scope = (notesEl && notesEl.closest("form, [role='dialog']")) || document.querySelector("[role='dialog'] form, main form");
      if (!scope) {
        return { ok: false, error: "Không mở được form Thêm đối tác." };
      }
      const combo = scope.querySelector("[role='combobox'], button[aria-haspopup='listbox']");
      if (combo && isVisible(combo)) {
        await selectComboboxOption(combo, texts.partner_type || "Báo chí");
      }
      const inputs = Array.from(scope.querySelectorAll("input")).filter((i) => isVisible(i) && i.type !== "hidden" && i.type !== "checkbox");
      const vals = [
        texts.partner_name,
        texts.partner_contact,
        texts.partner_email,
        texts.partner_phone,
        texts.partner_website
      ];
      for (let i = 0; i < Math.min(inputs.length, vals.length); i++) {
        if (vals[i]) await setReactValue(inputs[i], vals[i], false);
      }
      if (notesEl) await setReactValue(notesEl, texts.partner_notes || "", typewriter);
      return { ok: true, label: "Đã điền Báo Tuổi Trẻ" };
    }

    // 15. ADMIN QUICK ACTIONS (/admin)
    if (presetId === "ADMIN_SYNC_DASHBOARD") {
      if (Date.now() - lastAdminRequestAt < 5000) return { ok:false, label:"Vui lòng chờ 5 giây trước khi làm mới" };
      lastAdminRequestAt = Date.now();
      const ok = triggerSoftRefresh(true);
      return { ok, label: ok ? "Đã gửi yêu cầu làm mới" : "Không gửi được yêu cầu làm mới" };
    }
    if (presetId === "ADMIN_GO_MODERATION") {
      window.location.assign("/admin?view=moderation");
      return { ok: true, label: "Đang mở Kiểm duyệt..." };
    }
    if (presetId === "ADMIN_GO_REVENUE") {
      window.location.assign("/admin?view=revenue");
      return { ok: true, label: "Đang mở Doanh thu VietQR..." };
    }
    if (presetId === "ADMIN_GO_PLANS") {
      window.location.assign("/admin?view=plans");
      return { ok: true, label: "Đang mở 6 Gói cước..." };
    }

    // 16. DUAL-MACHINE SYNC & GUEST PUBLIC FLOWS (Máy Trung ↔ Máy Lộc)
    if (presetId === "APPROVAL_QUEUE_SYNC" || presetId === "POST_TRACK_SYNC") {
      triggerSoftRefresh(true);
      const refreshBtn = findButtonByText(["Làm mới", "Đồng bộ", "Tải lại", "Refresh"], document.querySelector("main") || document, false);
      if (refreshBtn) refreshBtn.click();
      return { ok: true, label: "Đã đồng bộ dữ liệu trực tiếp" };
    }

    if (presetId === "GUEST_FILL_SURVEY") {
      const mainScope = document.querySelector("main") || document;
      // Group radio/checkbox inputs by question `name` so every required question (Q1..Q3) is answered idempotently.
      const choiceInputs = Array.from(
        mainScope.querySelectorAll("input[type='radio'], input[type='checkbox']")
      ).filter((inp) => {
        const target = inp.closest("label") || inp;
        return !inp.disabled && isVisible(target);
      });
      const groups = new Map();
      for (const inp of choiceInputs) {
        // Production renders unnamed checkbox labels as siblings per question.
        const gKey = inp.name || inp.closest("label")?.parentElement || inp;
        if (!groups.has(gKey)) groups.set(gKey, []);
        groups.get(gKey).push(inp);
      }
      for (const inputs of groups.values()) {
        if (inputs.some((el) => el.checked)) continue;
        const preferred =
          inputs.find((el) => /Đà Nẵng|Vi mạch|Phòng Lab|Studio/i.test((el.closest("label")?.textContent || el.value || ""))) ||
          inputs[0];
        if (preferred) {
          const label = preferred.closest("label");
          if (label) label.click();
          else preferred.click();
          await sleep(60);
        }
      }
      if (groups.size === 0) {
        const optionBtns = Array.from(mainScope.querySelectorAll("button[type='button'], label")).filter(
          (el) => isVisible(el) && /Vi mạch|Trí tuệ nhân tạo|TP\.HCM|Hà Nội|Đà Nẵng|Phòng Lab|Studio/i.test(el.textContent || "")
        );
        if (optionBtns[0]) optionBtns[0].click();
        await sleep(80);
        if (optionBtns[2]) optionBtns[2].click();
      }
      const textFields = Array.from(mainScope.querySelectorAll("textarea, input[type='text']")).filter(
        (el) => isVisible(el) && !el.readOnly && !el.disabled
      );
      const ans = texts.guest_survey_answer || "Mình quan tâm ngành Thiết kế Vi mạch bán dẫn & Học bổng Nguyễn Văn Đạo 2027.";
      for (const tf of textFields) {
        if (!tf.value.trim()) await setReactValue(tf, ans, false);
      }
      const submitBtn = findButtonByText(["Gửi khảo sát", "Gửi phản hồi", "Hoàn tất", "Submit"], mainScope, false);
      if (submitBtn) {
        submitBtn.scrollIntoView({ block: "nearest" });
        pulseTarget(submitBtn);
      }
      return { ok: true, label: "Đã điền phiếu học sinh 2k9" };
    }

    if (presetId === "GUEST_PACKAGE_PROPOSAL") {
      const noteText = texts.guest_package_note || "";
      const decisionBar = document.querySelector("[data-testid='guest-proposal-decision-bar'], [data-tour='guestMediaPackage.decision']");
      if (decisionBar) {
        decisionBar.scrollIntoView({ behavior: "smooth", block: "center" });
        const cta = decisionBar.querySelector("a, button");
        if (cta) pulseTarget(cta);
      }
      try {
        if (navigator.clipboard && navigator.clipboard.writeText && noteText) {
          await navigator.clipboard.writeText(noteText);
        }
      } catch (_) {}
      return { ok: true, label: "Đã cuộn tới xác nhận & chép góp ý gói" };
    }

    return { ok: false, error: "Chưa hỗ trợ mã thao tác: " + presetId };
  }

  function readCurrentSession() {
    try {
      const { state } = JSON.parse(localStorage.getItem("brandhub-auth") || "{}");
      return state?.isAuthenticated && state.user?.id && state.accessToken ? state : null;
    } catch (_) {
      return null;
    }
  }

  const CANONICAL_ROLE_MAP = {
    OWNER: "Owner",
    MANAGER: "Manager",
    CREATOR: "Creator",
    CLIENT: "Client",
    ADMIN: "Admin"
  };

  function readCachedUserRole(userId) {
    if (!userId) return null;
    try {
      const cached = JSON.parse(sessionStorage.getItem("__bh_kit_role_cache__") || "{}");
      const entry = cached && cached[userId];
      if (entry && entry.role && Date.now() - (entry.ts || 0) < 10 * 60 * 1000) {
        return entry.role;
      }
    } catch (_) {}
    try {
      const wsStore = JSON.parse(localStorage.getItem("workspace-storage") || "{}");
      const curWs = wsStore && wsStore.state && wsStore.state.currentWorkspace;
      if (curWs && curWs.myRole && CANONICAL_ROLE_MAP[curWs.myRole] && curWs.workspaceMode !== "PERSONAL") {
        return CANONICAL_ROLE_MAP[curWs.myRole];
      }
    } catch (_) {}
    return null;
  }

  function writeCachedUserRole(userId, role, isPersonal) {
    if (!userId || !role) return;
    try {
      const cached = JSON.parse(sessionStorage.getItem("__bh_kit_role_cache__") || "{}");
      if (isPersonal && cached[userId] && cached[userId].role && !cached[userId].isPersonal) {
        return;
      }
      cached[userId] = { role: role, isPersonal: Boolean(isPersonal), ts: Date.now() };
      sessionStorage.setItem("__bh_kit_role_cache__", JSON.stringify(cached));
    } catch (_) {}
  }

  let roleRetryAfter = 0;
  async function fetchScopedRole(kind, id, session) {
    if (Date.now() < roleRetryAfter) return null;
    if (!id || !session) return null;
    try {
      const base = kind === "agency" ? "agencies" : "workspaces";
      const response = await fetch(resolveApiGatewayBase() + "/api/v1/" + base + "/" + encodeURIComponent(id), {
        headers: { Authorization: "Bearer " + session.accessToken },
        signal: AbortSignal.timeout(5000)
      });
      if (response.status === 429) {
        const retry = Number(response.headers.get("Retry-After"));
        roleRetryAfter = Date.now() + 1000 * (retry > 0 ? retry : 60);
      }
      if (!response.ok) return null;
      const { data } = await response.json();
      if (readCurrentSession()?.user.id !== session.user.id) return null;
      const mapped = CANONICAL_ROLE_MAP[data?.myRole] || null;
      if (mapped) {
        writeCachedUserRole(session.user.id, mapped, data?.workspaceMode === "PERSONAL");
      }
      return mapped;
    } catch (_) {
      return null;
    }
  }

  async function getCurrentRole() {
    const path = window.location.pathname || "";
    const session = readCurrentSession();
    if (!session) return "Guest";
    if (session.systemRole === "ADMIN") return "Admin";
    // Wait for the system role on admin pages. No agency lookup during login.
    if (/^\/(admin|login|dashboard)(?:\/|$)/.test(path)) return null;

    const scope = path.match(/^\/(workspaces|agency)\/([^/]+)(?:\/|$)/);
    if (scope) {
      const [, kind, id] = scope;
      // Reserved routes have no resource ID. Never probe them as tenants.
      if (kind === "workspaces" ? /^(create|templates)$/i.test(id) : /^(create|invitations)$/i.test(id)) {
        return null;
      }
      return await fetchScopedRole(kind, id, session);
    }

    // Global routes without /workspaces/:id or /agency/:id (e.g., /ai-studio/*, /subscription/plans, /dashboard)
    const cachedRole = readCachedUserRole(session.user.id);
    if (cachedRole) return cachedRole;

    const candidateWsIds = [];
    try {
      const wsStore = JSON.parse(localStorage.getItem("workspace-storage") || "{}");
      const storedWsId =
        wsStore?.state?.currentWorkspaceId || wsStore?.state?.currentWorkspace?.id || "";
      if (storedWsId && /^[0-9a-fA-F-]{36}$/.test(storedWsId)) {
        candidateWsIds.push(storedWsId);
      }
    } catch (_) {}
    if (!candidateWsIds.includes(DEFAULT_WORKSPACE_ID)) {
      candidateWsIds.push(DEFAULT_WORKSPACE_ID);
    }

    for (const wsId of candidateWsIds) {
      const wsRole = await fetchScopedRole("workspaces", wsId, session);
      if (wsRole) return wsRole;
    }

    let candidateAgencyId = DEFAULT_AGENCY_ID;
    try {
      const lsAg = localStorage.getItem("brandhub_current_agency_id");
      if (lsAg && /^[0-9a-fA-F-]{36}$/.test(lsAg)) candidateAgencyId = lsAg;
    } catch (_) {}
    const agRole = await fetchScopedRole("agency", candidateAgencyId, session);
    if (agRole) return agRole;

    try {
      const listResp = await fetch(resolveApiGatewayBase() + "/api/v1/workspaces", {
        headers: { Authorization: "Bearer " + session.accessToken },
        signal: AbortSignal.timeout(5000)
      });
      if (listResp.ok) {
        const { data } = await listResp.json();
        const items = Array.isArray(data) ? data : Array.isArray(data?.content) ? data.content : [];
        const preferred = items.find((w) => w && w.workspaceMode !== "PERSONAL" && CANONICAL_ROLE_MAP[w.myRole]) ||
          items.find((w) => w && CANONICAL_ROLE_MAP[w.myRole]);
        if (preferred) {
          const mapped = CANONICAL_ROLE_MAP[preferred.myRole];
          writeCachedUserRole(session.user.id, mapped, preferred.workspaceMode === "PERSONAL");
          return mapped;
        }
      }
    } catch (_) {}

    return null;
  }

  function resolveApiGatewayBase() {
    const h = window.location.hostname || "";
    if (h === "localhost" || h === "127.0.0.1") return "http://localhost:8080";
    return "https://api.brandhub.id.vn";
  }

  // Keep backoff outside the 35s message channel, including across popup reloads.
  let auditFlight;
  const waitKey = "bh-kit:se08:retryUntil";
  function readAdminAudit(session) {
    const retryAt = Number(sessionStorage.getItem(waitKey));
    if (retryAt > Date.now()) throw Object.assign(new Error("HTTP 429"), {status:429, retryAt});
    if (auditFlight?.user === session.user.id) return auditFlight.promise;
    const flight = {user:session.user.id};
    auditFlight = flight;
    flight.promise = apiAuthedJson("/api/v1/admin/demo/se08/audit", "GET", session.accessToken)
      .finally(() => { if (auditFlight === flight) auditFlight = null; });
    return flight.promise;
  }

  async function apiAuthedJson(path, method, token, bodyObj) {
    const apiBase = resolveApiGatewayBase();
    const opts = {
      method: method || "GET",
      credentials: "omit",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json"
      }
    };
    if (bodyObj !== undefined) {
      opts.body = JSON.stringify(bodyObj);
    }
    const admin = path.startsWith("/api/v1/admin/demo/se08/");
    if (admin) opts.signal = AbortSignal.timeout(20000);
    let resp = await fetch(apiBase + path, opts);
    if (admin && resp.status === 429) {
      const value = resp.headers.get("Retry-After")?.trim() || "";
      const ms = /^\d+$/.test(value) ? Number(value)*1000 : Date.parse(value)-Date.now();
      const retryAt = Date.now() + Math.max(1000, Number.isFinite(ms) ? ms : 60000) + 500;
      sessionStorage.setItem(waitKey, String(retryAt));
      throw Object.assign(new Error("HTTP 429"), {status:429, retryAt});
    }
    if (resp.status === 429) {
      const retryAfter = Number(resp.headers.get("Retry-After")) || 3;
      await sleep(Math.min(Math.max(retryAfter, 1) * 1000 + 400, 62000));
      resp = await fetch(apiBase + path, opts);
    }
    const json = await resp.json().catch(() => null);
    if (!resp.ok) {
      const msg = (json && json.error && json.error.message) || ("HTTP " + resp.status);
      throw Object.assign(new Error(msg), {status:resp.status});
    }
    return json ? json.data : null;
  }

  async function prepareSoloDemo(session) {
    const title = "Personal Studio · Clip mở màn";
    const legacyDescription = "Giới thiệu bình giữ nhiệt FPTU. Video quay cận logo, thân bình và thao tác mở nắp.";
    const description =
      "Video ngắn 9:16 giới thiệu sản phẩm Nước uống tinh khiết FPT & bình nước thương hiệu Đại học FPT " +
      "(FPT University - FPTU). Nội dung khắc họa thiết kế nhận diện sắc cam - xanh đặc trưng của FPT, " +
      "logo FPT rõ nét trên thân chai/bình, nắp vặn chắc chắn, gọn nhẹ đồng hành cùng sinh viên FPTU từ " +
      "giảng đường, phòng Lab AI - Vi mạch bán dẫn đến ngày hội Open Day trải nghiệm campus. Yêu cầu AI " +
      "dựng chữ nhấn tiếng Việt ngắn gọn đúng tinh thần năng động FPT và tạo caption tự nhiên ('mình - bạn'), " +
      "có câu hỏi gợi tương tác cuối bài kèm bộ hashtag chuẩn: #FPT #NuocFPT #DaiHocFPT #FPTUniversity #SinhVienFPT.";
    const idea =
      "Ý tưởng chủ đạo: Review & giới thiệu Nước uống tinh khiết FPT / bình nước thương hiệu Đại học FPT " +
      "(FPT University - FPTU) gắn liền với nhịp sống sinh viên công nghệ.\n" +
      "• Sản phẩm & nhận diện: Chai nước tinh khiết FPT / bình nước FPTU mang logo FPT nổi bật, sắc cam " +
      "năng động kết hợp nhãn xanh thanh mát, thiết kế cầm vừa tay, nắp mở tiện lợi khi di chuyển giữa " +
      "các tòa nhà giảng đường.\n" +
      "• Thông điệp trọng tâm: Tiếp thêm sự tỉnh táo, sảng khoái cho sinh viên và học sinh THPT tham quan " +
      "campus Đại học FPT trong giờ học dự án, thực hành Lab AI - Vi mạch bán dẫn và hoạt động CLB.\n" +
      "• Yêu cầu dựng AI & chữ nhấn (Text Overlay): Giữ nhịp cắt gãy gọn theo chuyển động cầm chai/bình " +
      "nước FPT, cân sáng trong trẻo, chèn cụm chữ nhấn tiếng Việt ngắn gọn mang tinh thần FPTU " +
      "(ví dụ: 'Nước FPT mát lành', 'Chuẩn năng lượng sinh viên FPTU', 'Đồng hành tại Đại học FPT').\n" +
      "• Định hướng Caption & Hashtag: Giọng văn trẻ trung, chân thật ('mình - bạn'), bám sát hình ảnh " +
      "chai/bình nước FPT thực tế trong video kết hợp bối cảnh Đại học FPT, kết bài bằng một câu hỏi " +
      "gần gũi gợi bình luận. Hashtag ưu tiên: #FPT #NuocFPT #DaiHocFPT #FPTUniversity #SinhVienFPT.";
    const shots = [
      ["Mở màn & Nhận diện Nước FPT", "Đặt chai nước tinh khiết FPT / bình nước FPTU vào khung dọc 9:16 dưới ánh sáng tự nhiên, lia cận cụm logo FPT và sắc cam nhận diện Đại học FPT (FPT University) sắc nét."],
      ["Thao tác mở nắp & Trải nghiệm thực tế", "Xoay nhẹ thân chai gọn nhẹ rồi mở nắp bằng một tay ngay tại bàn học / phòng Lab công nghệ, thể hiện sự tiện dụng đồng hành cùng sinh viên FPTU."],
      ["Thưởng thức mát lành & Khung kết FPTU", "Thưởng thức sảng khoái tiếp năng lượng và đặt Nước FPT cạnh laptop sinh viên FPTU; dựng đơn giản, gọn gàng bằng ffmpeg (không chạy HyperFrames), chèn chữ nhấn tiếng Việt ở vùng an toàn kèm layers/plan.json."]
    ];
    const scenes = shots.map(([scene, sceneDesc], i) => ({
      sceneId: "61d95529-6c20-4baf-9ef3-478b25f9ea0" + (i + 1),
      scene, description: sceneDesc, time: (i * 7) + "–" + ((i + 1) * 7) + "s"
    }));
    const api = (path, method, body) => {
      if (readCurrentSession()?.user.id !== session.user.id) throw new Error("Phiên BrandHub đã đổi tài khoản.");
      return apiAuthedJson(path, method, session.accessToken, body);
    };
    const workspaces = "/api/v1/workspaces";
    const workspace = await api(workspaces + "/personal/bootstrap", "POST", {});
    const root = workspaces + "/" + encodeURIComponent(workspace.id);
    const current = await api(root);
    if (current.workspaceMode !== "PERSONAL" || current.myRole !== "OWNER" || current.hasClient) {
      throw new Error("Không gian Cá nhân phải có quyền Owner và không có Client.");
    }
    const tasks = root + "/tasks";
    const query = new URLSearchParams({ search: title, type: "SHORT_VIDEO", size: "50" });
    const page = await api(tasks + "?" + query);
    const candidates = page.content.filter(task =>
      task.name === title && [description, legacyDescription].includes(task.description)
    );
    let task;
    for (const candidate of candidates) {
      if (!["TODO", "IN_PROGRESS"].includes(candidate.status) || candidate.publishDate) continue;
      const taskPath = tasks + "/" + encodeURIComponent(candidate.id);
      const job = await api(taskPath + "/solo-video-publish");
      if (job) continue;
      const parts = await api(taskPath + "/sections");
      const takes = parts.find(item => item.key === "VIDEO.SHOOT")?.content?.sceneTakes ?? {};
      if (!Object.values(takes).some(items => Array.isArray(items) && items.length)) {
        task = candidate;
        break;
      }
    }
    if (!task) {
      task = await api(tasks + "/standalone", "POST", {
        title, description, type: "SHORT_VIDEO", assigneeId: session.user.id,
        requiresClientApproval: false,
        targetPlatforms: ["FACEBOOK", "INSTAGRAM", "TIKTOK", "THREADS"],
        platformPlacements: { FACEBOOK: ["REELS"], INSTAGRAM: ["REELS"], TIKTOK: ["REELS"], THREADS: ["FEED"] }
      });
    }
    const taskPath = tasks + "/" + encodeURIComponent(task.id);

    const sectionsPath = taskPath + "/sections";
    let section = (await api(sectionsPath)).find(item => ["VIDEO.SCRIPT", "SHORT_VIDEO.SCRIPT"].includes(item.key));
    if (!section) throw new Error("Task thiếu mục Ý tưởng & Kịch bản.");
    const existing = section.content?.scenes;
    const route = "/workspaces/" + workspace.id + "/editor?taskId=" + task.id + "&step=production";
    if (existing?.length && (existing.length !== scenes.length ||
        !scenes.every((scene, i) => existing[i]?.sceneId === scene.sceneId &&
          existing[i]?.scene === scene.scene && existing[i]?.description === scene.description &&
          existing[i]?.time === scene.time))) {
      // Open the team's storyboard without changing task status or submitting it.
      return { ok: true, route, sceneCount: existing.length, preserved: true };
    }
    if (task.status === "TODO") await api(taskPath + "/status", "PATCH", { status: "IN_PROGRESS" });
    if (!existing?.length) {
      section = await api(sectionsPath + "/" + encodeURIComponent(section.key), "PATCH", {
        content: { ...section.content, idea, scenes }, expectedRevision: section.revision
      });
    }
    if (!scenes.every((scene, i) => section.content?.scenes?.[i]?.sceneId === scene.sceneId) ||
        section.content.scenes.length !== scenes.length) {
      throw new Error("Task đã có phân cảnh khác. Kiểm tra lại kịch bản để tránh ghi đè.");
    }
    const script = sectionsPath + "/" + encodeURIComponent(section.key);
    if (["DRAFT", "RETURNED"].includes(section.status)) section = await api(script + "/submit", "POST");
    if (section.status === "SUBMITTED") section = await api(script + "/approve", "POST");
    if (!["INTERNAL_APPROVED", "CLIENT_APPROVED"].includes(section.status)) {
      throw new Error("Kịch bản chưa sẵn sàng ở mục Sản xuất.");
    }
    return { ok: true, route, sceneCount: section.content.scenes.length };
  }

  window.__BH_CONTENT_KIT__ = {
    VERSION: KIT_VERSION,
    executePreset: executePreset,
    ensureEditorStep: ensureEditorStep,
    isVideoEditorDom: isVideoEditorDom,
    getCurrentRole: getCurrentRole,
    captureLiveIds: captureLiveIds,
    triggerSoftRefresh: triggerSoftRefresh
  };

  if (typeof window.__BH_KIT_CMD_HANDLER__ === "function") {
    window.removeEventListener("__bh_kit_cmd__", window.__BH_KIT_CMD_HANDLER__);
  }

  window.__BH_KIT_CMD_HANDLER__ = async function (ev) {
    const detail = (ev && ev.detail) || {};
    const reqId = detail.reqId;
    const cmd = detail.cmd;
    try {
      let result;
      if (cmd === "PING") {
        result = { ok: true, ready: true, version: KIT_VERSION };
      } else if (cmd === "GET_ROLE") {
        result = { ok: true, role: await getCurrentRole() };
      } else if (cmd === "CAPTURE_IDS") {
        result = {
          ok: true,
          ids: captureLiveIds(),
          isVideoDom: isVideoEditorDom(),
          origin: window.location.origin,
          pathname: window.location.pathname,
          search: window.location.search
        };
      } else if (cmd === "SOFT_REFRESH") {
        const did = triggerSoftRefresh(true);
        result = { ok: true, refreshed: did };
      } else if (cmd === "PREPARE_SOLO_DEMO") {
        const session = readCurrentSession();
        if (!session || await getCurrentRole() !== "Owner") {
          throw new Error("Mở Personal Studio bằng tài khoản Owner để chuẩn bị kịch bản.");
        }
        result = await navigator.locks.request("bh-se08-solo-demo", () => prepareSoloDemo(session));
      } else if (cmd === "ADMIN_API_FETCH") {
        const session = readCurrentSession();
        if (session?.systemRole !== "ADMIN") throw new Error("Hãy mở BrandHub bằng tài khoản Admin.");
        if (!((detail.subPath === "/audit" && detail.method === "GET") ||
              (["/reset-all", "/reset-personal", "/reset-week-three"].includes(detail.subPath) && detail.method === "POST"))) {
          throw new Error("Thao tác dữ liệu không được hỗ trợ.");
        }
        const adminData = detail.method === "GET" ? await readAdminAudit(session) : await apiAuthedJson(
          "/api/v1/admin/demo/se08" + (detail.subPath || "/audit"),
          detail.method || "GET",
          session.accessToken,
          detail.method === "POST" ? {} : undefined
        );
        result = { ok: true, data: adminData, apiBase: resolveApiGatewayBase() };
      } else if (cmd === "RUN_PRESET") {
        presetRunningCount++;
        try {
          result = await executePreset(detail.presetId, detail.payload);
        } finally {
          presetRunningCount = Math.max(0, presetRunningCount - 1);
          lastPresetFinishedAt = Date.now();
        }
      } else {
        result = { ok: false, error: "Unknown command" };
      }
      window.dispatchEvent(new CustomEvent("__bh_kit_res__", { detail: { reqId: reqId, result: result } }));
    } catch (err) {
      window.dispatchEvent(
        new CustomEvent("__bh_kit_res__", {
          detail: { reqId: reqId, result: { ok: false, timedOut: err?.name === "TimeoutError", status: err?.status, retryAt: err?.retryAt, error: String((err && err.message) || err) } }
        })
      );
    }
  };
  window.addEventListener("__bh_kit_cmd__", window.__BH_KIT_CMD_HANDLER__);
})();
