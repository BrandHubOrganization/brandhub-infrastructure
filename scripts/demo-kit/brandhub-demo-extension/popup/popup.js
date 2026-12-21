/**
 * FPTU Campaign Content Kit — Minimalist Popup Controller (v1.6.11 · Multi-Browser)
 * Includes:
 *   1. Màn hình: Context-aware 1-click quick-fill + Copy chips
 *   2. Demo và Q&A: Tìm và mở màn hình trình chiếu
 *   3. Dữ liệu (Admin): 1-Click Safe SE08 Reset & 6-Step Production-Safe Seed (via 127.0.0.1:3998)
 */
(function () {
  "use strict";

  const extApi = typeof browser !== "undefined" ? browser : chrome;
  try {
    const initParams = new URLSearchParams(window.location.search || "");
    if (initParams.get("autoreload") === "1") {
      setTimeout(function () {
        try {
          if (extApi && extApi.runtime && typeof extApi.runtime.reload === "function") {
            extApi.runtime.reload();
          }
        } catch (_) {}
      }, 80);
      return;
    }
  } catch (_) {}
  const PRESETS = window.__BH_DEMO_PRESETS__;
  const HELPER_BASE = "http://127.0.0.1:3998";

  const viewRoot = document.getElementById("view-root");
  const envBadge = document.getElementById("env-badge");
  const stepBadge = document.getElementById("step-badge");
  const toggleInTab = document.getElementById("toggle-intab");
  const toggleTypewriter = document.getElementById("toggle-typewriter");
  const btnReloadExt = document.getElementById("btn-reload-ext");

  let activeTabName = "current";
  let currentTabObj = null;
  let isSupportedOrigin = false;
  let baseOrigin = "http://localhost:3000";
  let screenContext = null;
  let resolvedIds = Object.assign({}, PRESETS.DEFAULT_IDS);
  let settings = {
    showInTabPill: true,
    typewriter: false,
    customIds: {}
  };
  let feedback = { id: "", ok: true, text: "" };
  let qaQuery = "";
  let demoQuery = "";
  let popupRunning = false;

  // Hybrid Data Engine: Direct HTTPS Admin API (:8080 / api.brandhub.id.vn) + Local DB Helper (:3998)
  let helperState = {
    checked: false,
    apiOnline: false,
    online: false, // :3998 helper online (for 6-step seed or fallback)
    mode: "https", // "https" | "helper"
    loadingAudit: false,
    resettingHttps: false,
    target: null,
    audit: null,
    job: null,
    confirmKind: "", // "" | "reset" | "seed"
    notice: { ok: true, text: "" }
  };
  let helperPollTimer = null;
  let lastHandledJobId = 0;

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function isBrandHubUrl(urlStr) {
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

  function tabsSendMessage(tabId, msg) {
    return new Promise(function (resolve) {
      try {
        extApi.tabs.sendMessage(tabId, msg, function (res) {
          if (extApi.runtime.lastError) {
            resolve(null);
            return;
          }
          resolve(res || null);
        });
      } catch (_) {
        resolve(null);
      }
    });
  }

  async function sendTabMessageWithFallback(tabId, msg) {
    const first = await tabsSendMessage(tabId, msg);
    if (first || (msg.type === "ADMIN_API_FETCH" && msg.method === "POST")) return first;

    await new Promise(function (resolve) {
      try {
        extApi.runtime.sendMessage({ type: "ENSURE_TAB_SCRIPTS", tabId: tabId }, function () {
          void extApi.runtime.lastError;
          setTimeout(resolve, 220);
        });
      } catch (_) {
        resolve();
      }
    });

    const second = await tabsSendMessage(tabId, msg);
    return second || { ok: false, error: "Hãy tải lại tab (F5) một lần." };
  }

  function saveSettings(patch) {
    settings = Object.assign({}, settings, patch || {});
    try {
      extApi.storage.local.set({ bh_kit_settings: settings });
    } catch (_) {}
    if (currentTabObj && currentTabObj.id && isSupportedOrigin) {
      tabsSendMessage(currentTabObj.id, { type: "UPDATE_SETTINGS", settings: settings });
    }
  }

  async function reloadAllBrandHubTabs() {
    return new Promise(function (resolve) {
      try {
        extApi.tabs.query({}, async function (tabs) {
          let count = 0;
          for (const t of tabs || []) {
            if (t && t.id && isBrandHubUrl(t.url)) {
              try {
                await tabsSendMessage(t.id, { type: "CLEAR_LOCAL_DEMO_CACHE" });
                extApi.tabs.reload(t.id);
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

  async function copyText(val, feedbackId, label) {
    try {
      await navigator.clipboard.writeText(String(val || ""));
      feedback = { id: feedbackId, ok: true, text: "✓ Đã chép " + (label || "") };
      render();
      setTimeout(function () {
        if (feedback.id === feedbackId) {
          feedback = { id: "", ok: true, text: "" };
          render();
        }
      }, 1600);
    } catch (_) {}
  }

  async function runPresetOnActiveTab(presetId, extraOpts) {
    if (popupRunning || !currentTabObj?.id || !screenContext?.actions.some((action) => action.id === presetId)) return;

    popupRunning = true;
    feedback = { id: presetId, ok: true, text: "Đang điền..." };
    render();
    try {
      const res = await sendTabMessageWithFallback(currentTabObj.id, {
        type: "TRIGGER_PRESET",
        presetId: presetId,
        extraOpts: Object.assign({ ids: resolvedIds }, extraOpts || {})
      });
      if (res && res.ok) {
        feedback = { id: presetId, ok: true, text: "✓ " + (res.label || "Đã điền") };
        if (presetId === "B7_MANAGER_UNLOCK_V2") {
          setTimeout(function () {
            window.close();
          }, 180);
        }
      } else if (!res || !res.busy) {
        feedback = { id: presetId, ok: false, text: (res && res.error) || "Chưa mở đúng biểu mẫu trên trang." };
      }
    } finally {
      popupRunning = false;
    }
    render();
  }

  function openOrNavigateRoute(routeTemplate, inNewTab) {
    const fullUrl = baseOrigin + PRESETS.resolveRoute(routeTemplate, resolvedIds);
    if (inNewTab || !currentTabObj || !currentTabObj.id || !isSupportedOrigin) {
      extApi.tabs.create({ url: fullUrl });
    } else {
      extApi.tabs.update(currentTabObj.id, { url: fullUrl });
      window.close();
    }
  }

  // ===========================================================================
  // HYBRID DATA CLIENT: SECURED HTTPS ADMIN API + LOCAL HELPER (:3998)
  // ===========================================================================
  function getApiGatewayBase() {
    return baseOrigin.includes("brandhub.id.vn") ? "https://api.brandhub.id.vn" : "http://localhost:8080";
  }

  function normalizeAudit(raw) {
    if (!raw) return null;
    const realPlats = Array.isArray(raw.connectedRealPlatforms)
      ? raw.connectedRealPlatforms
      : Array.isArray(raw.connected_real_platforms)
        ? raw.connected_real_platforms
        : [];
    return {
      baseline: raw.taskStatus === "IN_PROGRESS" && raw.videoTaskStatus === "IN_PROGRESS" &&
        raw.captionStatus === "DRAFT" && raw.postStatus === "DRAFT" && raw.videoShootStatus === "DRAFT" &&
        raw.totalDraftArtifacts === 0 && raw.pendingOrders === 0,
      caption_status: raw.captionStatus || raw.caption_status || "—",
      video_shoot_status: raw.videoShootStatus || raw.video_shoot_status || "—",
      total_draft_artifacts:
        raw.totalDraftArtifacts !== undefined ? raw.totalDraftArtifacts : (raw.total_draft_artifacts || 0),
      protected_agencies:
        raw.protectedAgencies !== undefined ? raw.protectedAgencies : (raw.protected_agencies || 0),
      protected_workspaces:
        raw.protectedWorkspaces !== undefined ? raw.protectedWorkspaces : (raw.protected_workspaces || 0),
      oauth_tokens: raw.oauthTokens !== undefined ? raw.oauthTokens : (raw.oauth_tokens || 0),
      personal: Array.isArray(raw.personalTasks) ? raw.personalTasks : null,
      connected_real_platforms: realPlats,
      checked_at: raw.checkedAt || raw.checked_at || ""
    };
  }

  async function adminApiFetch(subPath, method) {
    if (screenContext?.role !== "Admin" || !currentTabObj?.id) {
      return { reachable: false, status: 403, data: null };
    }
    const result = await sendTabMessageWithFallback(currentTabObj.id, {
      type: "ADMIN_API_FETCH",
      subPath,
      method: method || "GET"
    });
    return { reachable: Boolean(result?.ok), status: result?.ok ? 200 : result?.status || 0, timedOut: result?.timedOut || result?.timeout, retryAt: result?.retryAt, data: result?.data };
  }

  async function helperFetch(path, method) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), method === "POST" && path === "/audit" ? 20000 : 2500);
    try {
      const resp = await fetch(HELPER_BASE + path, {
        method: method || "GET",
        headers: { "Content-Type": "application/json" },
        signal: ctrl.signal
      });
      clearTimeout(timer);
      const data = await resp.json().catch(() => null);
      return { reachable: true, status: resp.status, data: data };
    } catch (_) {
      clearTimeout(timer);
      return { reachable: false, status: 0, data: null };
    }
  }

  let statusFlight;
  let retryTimer;
  function refreshHelperStatus(checkAudit) {
    if (screenContext?.role !== "Admin") return;
    if (!statusFlight) statusFlight = checkHelper(checkAudit).finally(() => { statusFlight = null; });
    return statusFlight;
  }

  async function checkHelper(triggerAuditIfMissing) {
    const rHelper = await helperFetch("/health", "GET");
    helperState.checked = true;
    if (rHelper.reachable && rHelper.data && rHelper.data.ok) {
      helperState.online = true;
      helperState.target = rHelper.data.target || null;
      if (!helperState.audit && rHelper.data.audit) {
        helperState.audit = normalizeAudit(rHelper.data.audit);
      }
      helperState.job = rHelper.data.job || null;
    } else {
      helperState.online = false;
      helperState.job = null;
      stopHelperPolling();
    }

    if (helperState.job && helperState.job.running) {
      startHelperPolling();
    } else {
      stopHelperPolling();
      if (helperState.job && helperState.job.id && helperState.job.id !== lastHandledJobId && helperState.job.ok !== null) {
        lastHandledJobId = helperState.job.id;
        if (helperState.job.ok) {
          const reloaded = await reloadAllBrandHubTabs();
          const extraTxt = reloaded > 0 ? " (đã tự làm mới " + reloaded + " tab BrandHub)" : "";
          helperState.notice = { ok: true, text: "✓ " + (helperState.job.message || "Hoàn tất!") + extraTxt };
        } else {
          helperState.notice = { ok: false, text: helperState.job.error || "Thao tác gặp lỗi." };
        }
      }
    }

    if (triggerAuditIfMissing && !helperState.apiOnline && !(helperState.retryAt > Date.now()) && !helperState.loadingAudit && (!helperState.job || !helperState.job.running)) {
      return runHelperAudit();
    }
    if (activeTabName === "data") render();
  }

  function startHelperPolling() {
    if (helperPollTimer) return;
    helperPollTimer = setInterval(function () {
      refreshHelperStatus(false);
    }, 650);
  }

  function stopHelperPolling() {
    if (helperPollTimer) {
      clearInterval(helperPollTimer);
      helperPollTimer = null;
    }
  }

  async function runHelperAudit(auto = false) {
    if (screenContext?.role !== "Admin" || helperState.loadingAudit || helperState.retryAt > Date.now()) return;
    clearTimeout(retryTimer);
    helperState.retryAt = 0;
    helperState.apiError = "";
    helperState.loadingAudit = true;
    helperState.notice = { ok: true, text: "" };
    render();

    const httpsRes = await adminApiFetch("/audit", "GET");
    if (httpsRes.reachable && httpsRes.data) {
      helperState.loadingAudit = false;
      helperState.apiOnline = true;
      helperState.mode = "https";
      helperState.personalReceipt = null;
      helperState.audit = normalizeAudit(httpsRes.data);
      helperState.notice = {
        ok: true,
        text: "✓ Đã kiểm tra SE08 qua Admin API lúc " + (helperState.audit.checked_at || "")
      };
      render();
      return;
    }

    helperState.apiOnline = false;
    const limited = httpsRes.status === 429;
    helperState.apiError = limited ? "Admin API 429 · Có thể kiểm tra lại lúc " +
      new Date(httpsRes.retryAt).toLocaleTimeString("vi-VN")
      : "Admin API · " + adminFailure(httpsRes);
    if (limited) {
      helperState.retryAt = httpsRes.retryAt;
      if (auto !== true && httpsRes.retryAt - Date.now() < 2147483647) {
        retryTimer = setTimeout(() => {
          if (activeTabName === "data") runHelperAudit(true);
        }, Math.max(0, httpsRes.retryAt - Date.now()));
      }
    }
    if (limited || !helperState.online || [401,403].includes(httpsRes.status)) {
      helperState.loadingAudit = false;
      helperState.notice = {ok:false, text:helperState.apiError};
      render();
      return;
    }
    const r = await helperFetch("/audit", "POST");
    helperState.loadingAudit = false;
    if (r.reachable && r.data && r.data.ok) {
      helperState.online = true;
      helperState.mode = "helper";
      helperState.audit = normalizeAudit(r.data.audit);
      helperState.notice = { ok: true, text: "✓ Đã kiểm tra trạng thái SE08 lúc " + (helperState.audit.checked_at || "") };
    } else {
      helperState.apiOnline = false;
      if (!r.reachable) helperState.online = false;
      helperState.notice = {
        ok: false,
        text: (r.data && r.data.error) || "Chưa kết nối được API Gateway (:8080 / Prod) hoặc DB Helper (:3998)."
      };
    }
    render();
  }

  function adminFailure(result) {
    if (result.timedOut) return "Hết thời gian chờ phản hồi";
    const reason = {
      401: "Phiên đăng nhập hết hạn", 403: "Cần quyền Admin",
      409: "Trạng thái dữ liệu xung đột", 429: "Đã đạt giới hạn yêu cầu",
      500: "Lỗi máy chủ", 502: "Gateway không nhận được phản hồi hợp lệ",
      503: "Dịch vụ tạm thời không khả dụng", 504: "Gateway hết thời gian chờ"
    };
    if (result.status === 200) return "Phản hồi thiếu dữ liệu xác nhận";
    return result.status ? "HTTP " + result.status + " · " + (reason[result.status] || "Yêu cầu bị từ chối")
      : "Không nhận được phản hồi từ tab Admin";
  }

  function personalSummary(rows) {
    if (!rows?.length) return "Chưa có task quay nào được xác minh.";
    const ready = rows.filter(row => row.state === "READY").length;
    return ready + "/" + rows.length + " task sẵn sàng · Duyệt trước";
  }

  async function resetWithReceipt(personalOnly = false) {
    if (helperState.resettingHttps || helperState.loadingAudit || helperState.retryAt > Date.now()) return;
    clearTimeout(retryTimer);
    helperState.personalReceipt = null;
    helperState.resettingHttps = true;
    helperState.receipt = personalOnly ? "Đang reset Personal…" : "Đang reset SE08 và Personal…";
    helperState.audit = null;
    render();
    try {
      const result = await adminApiFetch(personalOnly ? "/reset-personal" : "/reset-all", "POST").catch(() => ({}));
      if (personalOnly && result.reachable && Array.isArray(result.data)) {
        helperState.personalReceipt = result.data;
        helperState.receipt = "Kết quả Personal · " + personalSummary(result.data);
        return;
      }
      if (!personalOnly && result.reachable && result.data?.checkedAt) {
        helperState.apiOnline = true;
        helperState.mode = "https";
        helperState.audit = normalizeAudit(result.data);
        helperState.receipt = "Admin API đã xác nhận reset SE08. " + personalSummary(result.data.personalTasks);
        await reloadAllBrandHubTabs().catch(() => {});
        return;
      }
      helperState.receipt = "Chưa xác nhận reset · " + adminFailure(result) + ". Không tự gửi lại.";
      if ([401,403].includes(result.status)) {
        helperState.apiOnline = false;
        helperState.apiError = adminFailure(result);
        return;
      }
      if (result.status === 429) {
        const wait = Math.max(0, (result.retryAt || Date.now()+60000) - Date.now());
        helperState.retryAt = Date.now()+wait;
        helperState.notice = {ok:false,text:"Chỉ đọc lại trạng thái lúc " + new Date(helperState.retryAt).toLocaleTimeString("vi-VN")};
        if (wait < 2147483647) retryTimer = setTimeout(() => {
          if (activeTabName === "data") runHelperAudit(true);
        }, wait);
        return;
      }
      await runHelperAudit();
    } finally {
      helperState.resettingHttps = false;
      render();
    }
  }

  async function startHelperDbJob(kind) {
    if (screenContext?.role !== "Admin" || helperState.resettingHttps || helperState.loadingAudit || helperState.retryAt > Date.now()) return;
    helperState.confirmKind = "";
    helperState.notice = { ok: true, text: "" };

    if (kind === "reset" || kind === "personal") return resetWithReceipt(kind === "personal");
    if (kind !== "seed") return;
    const r = await helperFetch("/seed-se08", "POST");
    if (!r.reachable) {
      helperState.online = false;
      helperState.notice = {ok:false, text:"Nạp mẫu 6 bước cần chạy demo_extension_helper.py (:3998) trên máy cục bộ."};
      render();
      return;
    }
    if (r.data && r.data.job) {
      helperState.job = r.data.job;
      startHelperPolling();
    }
    render();
  }

  // ===========================================================================
  // TAB 1: MÀN HÌNH NÀY
  // ===========================================================================
  function renderCurrentTab() {
    if (!isSupportedOrigin) {
      viewRoot.innerHTML = `
        <div class="section-card">
          <p class="card-title">Tab hiện tại chưa mở trang BrandHub</p>
          <p class="card-sub">Chọn môi trường để mở BrandHub:</p>
          <div class="env-switch-row">
            <button type="button" class="btn btn-primary" data-open-origin="http://localhost:3000">Mở Local (:3000)</button>
            <button type="button" class="btn" data-open-origin="https://brandhub.id.vn">Mở Production</button>
          </div>
        </div>
      `;
      viewRoot.querySelectorAll("[data-open-origin]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const orig = btn.getAttribute("data-open-origin");
          baseOrigin = orig;
          extApi.tabs.create({ url: orig + "/login" });
        });
      });
      return;
    }

    const ctx = screenContext || PRESETS.matchScreenContext("/", "");
    const hasActions = ctx.actions && ctx.actions.length > 0;

    let actionsBlock = "";
    if (hasActions) {
      actionsBlock = ctx.actions
        .map(function (act, idx) {
          const isDone = feedback.id === act.id && feedback.ok && feedback.text.startsWith("✓");
          const btnText = isDone ? feedback.text : act.label;
          return `
            <button type="button" class="btn ${act.primary ? "btn-primary" : ""} ${isDone ? "btn-done" : ""}" data-run="${esc(act.id)}">
              <span>${esc(btnText)}</span>
              <span class="muted-code" style="color:inherit;opacity:0.82;">Alt+${idx + 1}</span>
            </button>
          `;
        })
        .join("");
    } else {
      actionsBlock = `
        <p class="card-sub">${ctx.stepBadge === "Login" ? "Đăng nhập bằng tài khoản đã được phân cho hồ sơ này." : ctx.role ? "Không có nút điền mẫu cho vai trò trên màn hình này." : "Đang đồng bộ vai trò..."}</p>
      `;
    }

    const copyChipsHtml =
      ctx.copyChips && ctx.copyChips.length
        ? `<div class="chip-row">` +
          ctx.copyChips
            .map(function (cf) {
              const cid = "cur_cp_" + cf.valueKey;
              const copied = feedback.id === cid;
              return `<button type="button" class="copy-chip ${copied ? "done" : ""}" data-cur-copy="${esc(cf.valueKey)}" data-cid="${esc(cid)}" data-clabel="${esc(cf.label)}">
                ${esc(copied ? "✓ " + cf.label : "Copy " + cf.label)}
              </button>`;
            })
            .join("") +
          `</div>`
        : "";

    const alertHtml =
      feedback.text && !feedback.ok
        ? `<div class="notice error" role="alert">${esc(feedback.text)}</div>`
        : "";

    viewRoot.innerHTML = `
      <div class="section-card">
        <div class="card-head">
          <p class="card-title">${esc(ctx.screenTitle)}</p>
          <span class="badge">${esc(ctx.stepBadge)}</span>
        </div>
        <p class="card-sub">Vai trò: ${esc(ctx.roleHint)} · Điền sẵn dữ liệu chuẩn, bạn chủ động bấm Lưu / Nộp.</p>
        ${actionsBlock}
        ${copyChipsHtml}
        ${alertHtml}
      </div>

      <div class="notice">
        Phím tắt: <strong>Alt+Shift+F</strong> (tự điền) · <strong>Alt+Shift+H</strong> (ẩn/hiện nút nổi).
      </div>
    `;

    viewRoot.querySelectorAll("[data-run]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const id = btn.getAttribute("data-run");
        runPresetOnActiveTab(id);
      });
    });

    viewRoot.querySelectorAll("[data-cur-copy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const key = btn.getAttribute("data-cur-copy");
        copyText(PRESETS.TEXTS[key] || "", btn.getAttribute("data-cid"), btn.getAttribute("data-clabel"));
      });
    });

  }

  function updateQaListBox() {
    const listBox = document.getElementById("qa-list-box");
    if (!listBox) return;
    const qLower = qaQuery.trim().toLowerCase();
    const filtered = PRESETS.QA_LINKS.filter(function (item) {
      if (item.role !== screenContext?.role) return false;
      if (!qLower) return true;
      return item.label.toLowerCase().includes(qLower) || item.role.toLowerCase().includes(qLower);
    });
    listBox.innerHTML = filtered
      .map(function (q) {
        return `
          <button type="button" class="qa-item" data-qa-route="${esc(q.route)}">
            <span class="qa-label">${esc(q.label)}</span>
            <span class="badge">${esc(q.role)}</span>
          </button>
        `;
      })
      .join("");
    listBox.querySelectorAll("[data-qa-route]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openOrNavigateRoute(btn.getAttribute("data-qa-route"), !isSupportedOrigin);
      });
    });
  }

  function renderQaTab() {
    let searchEl = document.getElementById("qa-search");
    if (!searchEl) {
      viewRoot.innerHTML = `
        <input type="search" id="qa-search" class="search-input" placeholder="Tìm màn hình Q&A hoặc vai trò..." value="${esc(qaQuery)}" aria-label="Tìm màn hình Q&A" />
        <div class="qa-list" id="qa-list-box"></div>
      `;
      searchEl = document.getElementById("qa-search");
      if (searchEl) {
        searchEl.focus();
        searchEl.setSelectionRange(qaQuery.length, qaQuery.length);
        searchEl.addEventListener("input", function () {
          qaQuery = searchEl.value;
          updateQaListBox();
        });
      }
    }
    updateQaListBox();
  }

  function normalizeDemoSearch(value) {
    return value.toLocaleLowerCase("vi").normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d");
  }

  function renderDemoTab() {
    let search = document.getElementById("demo-search");
    if (!search) {
      viewRoot.innerHTML = `
        <input type="search" id="demo-search" class="search-input" placeholder="Tìm tính năng hoặc vai trò…" aria-label="Tìm màn hình demo" value="${esc(demoQuery)}" />
        <div class="qa-list" id="demo-list"></div>
      `;
      search = document.getElementById("demo-search");
      search.addEventListener("input", renderDemoTab);
    }
    demoQuery = search.value;
    const terms = normalizeDemoSearch(demoQuery).trim().split(/\s+/);
    const role = screenContext?.role;
    const origin = isSupportedOrigin ? baseOrigin : "https://brandhub.id.vn";
    const matching = PRESETS.DEMO_LINKS.filter(({ label, role }) => {
      const text = normalizeDemoSearch(`${label} ${role}`);
      return terms.every((term) => text.includes(term));
    });
    matching.sort((a, b) => Number(b.role === role) - Number(a.role === role));
    const list = document.getElementById("demo-list");
    list.innerHTML = matching.map(({ label, role, route }) => `
      <a class="qa-item demo-link" href="${esc(origin + PRESETS.resolveRoute(route, resolvedIds))}" target="_blank" rel="noopener">
        <span class="qa-label">${esc(label)}</span>
        <span class="badge">${esc(role)}</span>
      </a>
    `).join("") || '<p class="card-sub">Không tìm thấy màn hình demo.</p>';
  }

  // ===========================================================================
  // TAB 4: DỮ LIỆU (1-CLICK HTTPS ADMIN RESET & 6-STEP PRODUCTION-SAFE SEED)
  // ===========================================================================
  function renderDataTab() {
    const apiBase = getApiGatewayBase();
    if (screenContext?.role !== "Admin" && screenContext?.role !== "Owner") {
      renderCurrentTab();
      return;
    }

    const soloCardHtml = `
      <div class="section-card">
        <p class="card-title">Personal Studio · Brave máy B</p>
        <p class="card-sub">
          ${screenContext?.role === "Owner"
            ? "Chuẩn bị task mẫu 3 cảnh Nước FPT & kiểm tra 4 kênh kết nối + Watermark trước khi quay."
            : "Mở cửa sổ Owner (Personal Studio) trên Máy B để chạy nút nạp kịch bản 3 cảnh."}
        </p>
        <button type="button" class="btn ${screenContext?.role === "Owner" ? "btn-primary" : ""}" id="btn-prepare-solo" ${isSupportedOrigin && screenContext?.role === "Owner" ? "" : "disabled"}>Nạp mẫu Personal Studio</button>
        <p id="solo-preparation-status" role="status"></p>
      </div>
    `;

    const bindPrepareSolo = function () {
      const prepareSolo = document.getElementById("btn-prepare-solo");
      if (prepareSolo) prepareSolo.addEventListener("click", async () => {
        const status = document.getElementById("solo-preparation-status");
        prepareSolo.disabled = true;
        status.textContent = "Đang chuẩn bị task và 3 cảnh quay Nước FPT...";
        try {
          const res = await sendTabMessageWithFallback(currentTabObj.id, { type: "PREPARE_SOLO_DEMO" });
          if (!res?.ok) throw new Error(res?.error || "Chưa nhận được phản hồi từ BrandHub.");
          status.textContent = "Đã chuẩn bị " + res.sceneCount + " cảnh. Kiểm tra chế độ duyệt trước khi đăng.";
          if (res.preserved) status.textContent = "Giữ nguyên " + res.sceneCount + " cảnh hiện có. Kiểm tra trạng thái duyệt trong trình biên tập.";
          openOrNavigateRoute(res.route, true);
        } catch (error) {
          status.textContent = error.message;
        } finally {
          prepareSolo.disabled = false;
        }
      });
    };

    if (screenContext?.role === "Owner") {
      viewRoot.innerHTML = soloCardHtml;
      bindPrepareSolo();
      return;
    }

    if (!helperState.checked) {
      viewRoot.innerHTML = `
        ${soloCardHtml}
        <div class="section-card">
          <p class="card-title">Đang kết nối dữ liệu SE08...</p>
          <p class="card-sub">Kiểm tra Admin API (${esc(apiBase)}) &amp; DB Helper (:3998).</p>
        </div>
      `;
      bindPrepareSolo();
      refreshHelperStatus(true);
      return;
    }

    const receiptHtml = helperState.receipt
      ? '<p class="card-sub" role="status">' + esc(helperState.receipt) + '</p>' : "";
    if (!helperState.apiOnline && !helperState.online) {
      const cmdStr = "python brandhub-docs-portal/scripts/demo/demo_extension_helper.py";
      const copied = feedback.id === "cp_helper_cmd";
      viewRoot.innerHTML = `
        ${soloCardHtml}
        <div class="section-card">
          <div class="card-head">
            <p class="card-title">${esc(helperState.apiError || "Đang kiểm tra Admin API…")}</p>
            <span class="badge-neutral">Helper tùy chọn</span>
          </div>
          <p class="card-sub">
            Hãy đảm bảo Backend (<strong>${esc(apiBase)}</strong>) đang bật (để Reset 1 chạm qua HTTPS Admin API),
            hoặc bật <strong>DB Helper (:3998)</strong> cục bộ bằng lệnh:
          </p>
          <button type="button" class="btn btn-primary ${copied ? "btn-done" : ""}" id="btn-copy-helper-cmd">
            <span>${esc(copied ? "✓ Đã chép lệnh khởi chạy Helper" : "Copy lệnh bật DB Helper (:3998)")}</span>
          </button>
          ${receiptHtml}
          <button type="button" class="btn" id="btn-retry-helper">
            <span>Kiểm tra kết nối lại</span>
          </button>
        </div>
      `;
      bindPrepareSolo();
      const btnCp = document.getElementById("btn-copy-helper-cmd");
      if (btnCp) btnCp.addEventListener("click", () => copyText(cmdStr, "cp_helper_cmd", "lệnh Helper"));
      const btnRe = document.getElementById("btn-retry-helper");
      if (btnRe) btnRe.addEventListener("click", () => refreshHelperStatus(true));
      return;
    }

    const t = helperState.target || {};
    const a = helperState.audit;
    const job = helperState.job;
    const isRunning = Boolean((job && job.running) || helperState.resettingHttps || helperState.loadingAudit);
    const realPlatsTxt =
      a && a.connected_real_platforms && a.connected_real_platforms.length
        ? a.connected_real_platforms.join(", ")
        : a
          ? a.oauth_tokens + " kênh"
          : "...";

    const auditGridHtml = a
      ? `
        <div class="stat-grid">
          <div class="stat-cell">
            <span class="stat-label">POST (B5)</span>
            <span class="stat-val">${esc(a.caption_status)}</span>
          </div>
          <div class="stat-cell">
            <span class="stat-label">VIDEO (B0)</span>
            <span class="stat-val">${esc(a.video_shoot_status || "DRAFT")}</span>
          </div>
          <div class="stat-cell">
            <span class="stat-label">Nháp cần dọn</span>
            <span class="stat-val">${esc(a.total_draft_artifacts)} mục</span>
          </div>
        </div>
        <p class="card-sub" style="font-variant-numeric:tabular-nums;">
          Khóa bảo vệ: <strong>${esc(a.protected_agencies)}</strong> Agency khác ·
          <strong>${esc(a.protected_workspaces)}</strong> WS khác ·
          OAuth thật: <strong>${esc(realPlatsTxt)}</strong>.
        </p>
      `
      : `<p class="card-sub">${helperState.loadingAudit ? "Đang đọc trạng thái SE08 (Dry-run)..." : "Bấm Kiểm tra trạng thái để xem chi tiết SE08."}</p>`;

    let progressHtml = "";
    if (helperState.resettingHttps) {
      progressHtml = `
        <div class="progress-wrap" role="status" aria-live="polite">
          <div class="card-head">
            <span class="card-title">Đang Reset riêng SE08 qua HTTPS Admin API...</span>
            <span class="badge">HTTPS</span>
          </div>
          <div class="progress-track"><div class="progress-bar" style="width:75%"></div></div>
        </div>
      `;
    } else if (job && job.running) {
      const pct = Math.max(12, Math.min(100, Math.round(((job.stage || 1) / Math.max(1, job.total || 1)) * 100)));
      progressHtml = `
        <div class="progress-wrap" role="status" aria-live="polite">
          <div class="card-head">
            <span class="card-title">${esc(job.label || "Đang xử lý...")}</span>
            <span class="badge">${pct}%</span>
          </div>
          <div class="progress-track"><div class="progress-bar" style="width:${pct}%"></div></div>
        </div>
      `;
    }

    const personalRows = helperState.personalReceipt ?? a?.personal;
    const personalOnly = helperState.confirmKind === "personal";
    const canReset = screenContext?.role === "Admin" && !isRunning && !helperState.loadingAudit &&
      helperState.mode === "https" && Array.isArray(personalRows) && !(helperState.retryAt > Date.now());
    const reason = helperState.loadingAudit ? "Đang kiểm tra dữ liệu…"
      : isRunning ? "Đang xử lý yêu cầu…"
      : helperState.retryAt > Date.now() ? "Đang giới hạn yêu cầu. Vui lòng đợi kiểm tra lại."
      : helperState.mode !== "https" ? "Cần kết nối Admin API để reset."
      : !Array.isArray(personalRows) ? "Admin API chưa trả danh sách Personal. Bấm Kiểm tra SE08 sau khi cập nhật backend."
      : "";
    const states = {READY:"Sẵn sàng", PENDING:"Chưa reset", MISSING:"Thiếu cảnh hoặc kịch bản",
      BUSY:"Đang xử lý, bỏ qua", ERROR:"Chưa xác minh được"};
    const personalHtml = (personalRows || []).map(row => `
      <p class="card-sub" style="overflow-wrap:anywhere"><b>${esc(row.name)}</b> · ${esc(row.taskId)}<br>
      ${esc(states[row.state] || "Chưa rõ")} · ${row.state === "ERROR" ? "—" : esc(String(row.recorded)) + "/" + esc(String(row.total)) + " cảnh"}
      · ${row.mode === "REVIEW" ? "Duyệt trước" : row.mode === "AUTO_PUBLISH" ? "Tự đăng" : "—"}</p>`).join("");
    let confirmHtml = "";
    if (canReset && (personalOnly || helperState.confirmKind === "reset")) {
      confirmHtml = `
        <div class="confirm-box" role="alertdialog" aria-label="Xác nhận Reset kịch bản SE08">
          <p class="card-title">${personalOnly ? "Chỉ reset Personal của Phước?" : "Reset SE08 và Personal của Phước?"}</p>
          <p class="card-sub">
            ${personalOnly ? "" : "Dọn dữ liệu diễn tập SE08 và đưa chiến dịch về bước B1. "}
            Personal · Gỡ clip khỏi cảnh, xóa nội dung dựng và caption nháp của task quay, giữ kịch bản và tệp gốc. Mặc định Duyệt trước.
          </p>
          <div class="confirm-actions">
            <button type="button" class="mini-btn" id="btn-cancel-confirm">Huỷ</button>
            <button type="button" class="btn btn-primary" id="btn-do-reset">Xác nhận Reset dữ liệu demo</button>
          </div>
        </div>
      `;
    } else if (!isRunning && helperState.confirmKind === "seed") {
      confirmHtml = `
        <div class="confirm-box" role="alertdialog" aria-label="Xác nhận Nạp dữ liệu mẫu SE08">
          <p class="card-title">Nạp đầy đủ bộ dữ liệu mẫu SE08 (6 bước)?</p>
          <p class="card-sub">
            Khởi tạo lại 7 gói mẫu, Chiến dịch ĐH FPT 4 tuần, 20 công việc &amp; Key Visuals ở chế độ <strong>--production-safe</strong> (0 DDL, bảo toàn OAuth v2 và các Agency khác).
          </p>
          <div class="confirm-actions">
            <button type="button" class="mini-btn" id="btn-cancel-confirm">Huỷ</button>
            <button type="button" class="btn btn-primary" id="btn-do-seed">Xác nhận Nạp mẫu SE08</button>
          </div>
        </div>
      `;
    }

    const noticeHtml = helperState.notice.text
      ? `<div class="notice ${helperState.notice.ok ? "ok" : "error"}" role="${helperState.notice.ok ? "status" : "alert"}">${esc(helperState.notice.text)}</div>`
      : "";

    const connBadgeTxt = helperState.apiOnline
      ? (baseOrigin.includes("brandhub.id.vn") ? "HTTPS Prod API" : "Admin API :8080")
      : "Helper :3998";
    const connSubTxt = helperState.apiOnline
      ? ("API: " + apiBase + (helperState.online ? " · Seed :3998 sẵn sàng" : ""))
      : ((helperState.apiError || "Admin API chưa xác minh") + " · PG: " + (t.pgHost || "localhost") + " · Mongo: " + (t.mongoHost || "localhost"));

    viewRoot.innerHTML = `
      <div class="section-card">
        <div class="card-head">
          <p class="card-title">SE08 Digital Agency</p>
          <span class="badge-ok">${esc(connBadgeTxt)}</span>
        </div>
        <p class="muted-code" title="Kênh kết nối dữ liệu hiện tại">
          ${esc(connSubTxt)}
        </p>
        ${auditGridHtml}
      </div>

      ${receiptHtml}
      ${a ? '<p class="card-sub">' + (a.baseline ? "SE08 đạt các điều kiện khởi đầu đã kiểm tra." : "Chưa xác minh đủ điều kiện khởi đầu SE08.") + '</p>' : ""}
      ${progressHtml}
      ${helperState.confirmKind === "seed" ? confirmHtml : ""}
      ${noticeHtml}

      ${soloCardHtml}
      <div class="section-card">
        <p class="card-title">Task quay Personal · Phước</p>
        <p class="card-sub">${esc(personalSummary(personalRows))}</p>
        ${personalHtml}
        <button type="button" class="btn" id="btn-ask-personal" ${canReset && personalRows.length ? "" : "disabled"}>Reset riêng Personal Studio</button>
        ${personalOnly ? confirmHtml : ""}
        ${canReset && !personalRows.length ? '<p class="card-sub">Không có task quay Personal để reset.</p>' : ""}
      </div>

      <div class="section-card">
        <p class="card-title">Dữ liệu demo Agency SE08</p>
        <button type="button" class="btn" id="btn-audit-se08" ${isRunning || helperState.loadingAudit ? "disabled" : ""}>
          <span>${helperState.loadingAudit ? "Đang kiểm tra..." : "Kiểm tra SE08 và toàn bộ task Personal"}</span>
        </button>
        <button type="button" class="btn btn-primary" id="btn-ask-reset" ${canReset ? "" : "disabled"}>
          <span>Reset SE08 + Personal Studio</span>
        </button>
        ${helperState.confirmKind === "reset" ? confirmHtml : ""}
        ${reason ? '<p role="status" class="card-sub">' + esc(reason) + '</p>' : ""}
        <button type="button" class="btn" id="btn-reset-week-three" ${isRunning || screenContext?.role !== "Admin" ? "disabled" : ""}>
          Reset riêng bài Tuần 3
        </button>
        <p id="week-three-reset-status" role="status"></p>
        <button type="button" class="btn" id="btn-ask-seed" ${isRunning || !helperState.online ? "disabled" : ""} title="${helperState.online ? "Chạy Seed 6 bước qua Helper :3998" : "Chỉ bật khi chạy demo_extension_helper.py (:3998) cục bộ"}">
          <span>${helperState.online ? "3. Nạp bộ dữ liệu mẫu SE08 (Seed 6 bước)" : "3. Seed 6 bước (cần bật Helper :3998)"}</span>
        </button>
      </div>
    `;

    bindPrepareSolo();

    const bAudit = document.getElementById("btn-audit-se08");
    if (bAudit) bAudit.addEventListener("click", runHelperAudit);

    const resetWeekThree = document.getElementById("btn-reset-week-three");
    if (resetWeekThree) resetWeekThree.addEventListener("click", async () => {
      if (!window.confirm("Đưa riêng bài ảnh Tuần 3 của SE08 về bản nháp?")) return;
      const status = document.getElementById("week-three-reset-status");
      resetWeekThree.disabled = true;
      try {
        const result = await adminApiFetch("/reset-week-three", "POST");
        status.textContent = result.reachable && result.data
          ? "Đã reset bài Tuần 3. Mở lại bài và kiểm tra Media, Caption đều là Bản nháp."
          : "Chưa xác nhận reset bài Tuần 3 · " + adminFailure(result);
      } catch (_) {
        status.textContent = "Chưa nhận được xác nhận reset. Kiểm tra trạng thái bài trước khi thử lại.";
      } finally {
        resetWeekThree.disabled = false;
      }
    });

    function askReset(kind) {
      if (!canReset || (kind === "personal" && !personalRows.length)) return;
      helperState.confirmKind = kind;
      render();
      const cancel = document.getElementById("btn-cancel-confirm");
      cancel?.focus({preventScroll:true});
      cancel?.closest(".confirm-box")?.scrollIntoView({block:"center"});
    }
    document.getElementById("btn-ask-personal")?.addEventListener("click", () => {
      askReset("personal");
    });
    const bAskReset = document.getElementById("btn-ask-reset");
    if (bAskReset) {
      bAskReset.addEventListener("click", function () {
        askReset("reset");
      });
    }

    const bAskSeed = document.getElementById("btn-ask-seed");
    if (bAskSeed) {
      bAskSeed.addEventListener("click", function () {
        helperState.confirmKind = "seed";
        render();
      });
    }

    const bCancel = document.getElementById("btn-cancel-confirm");
    if (bCancel) {
      bCancel.addEventListener("click", function () {
        helperState.confirmKind = "";
        render();
      });
    }

    const bDoReset = document.getElementById("btn-do-reset");
    if (bDoReset) bDoReset.addEventListener("click", () => {
      if (!canReset || helperState.confirmKind !== (personalOnly ? "personal" : "reset")) return;
      startHelperDbJob(personalOnly ? "personal" : "reset");
      viewRoot.querySelector('[role="status"]')?.scrollIntoView({block:"center"});
    });

    const bDoSeed = document.getElementById("btn-do-seed");
    if (bDoSeed) bDoSeed.addEventListener("click", () => startHelperDbJob("seed"));
  }

  function render() {
    toggleInTab.checked = Boolean(settings.showInTabPill);
    toggleTypewriter.checked = Boolean(settings.typewriter);
    envBadge.textContent = baseOrigin.includes("brandhub.id.vn") ? "Prod" : "Local :3000";
    stepBadge.textContent = isSupportedOrigin && screenContext ? screenContext.stepBadge + " · " + screenContext.screenTitle : "Sẵn sàng";

    const canOpenDataTab = screenContext?.role === "Admin" || screenContext?.role === "Owner";
    document.getElementById("tab-btn-data").hidden = !canOpenDataTab;
    if (activeTabName === "current") renderCurrentTab();
    else if (activeTabName === "demo") renderDemoTab();
    else if (activeTabName === "qa") renderQaTab();
    else renderDataTab();
  }

  function switchTab(tabName) {
    if (tabName === "data" && screenContext?.role !== "Admin" && screenContext?.role !== "Owner") return;
    activeTabName = tabName;
    if (tabName !== "qa") {
      // Clear viewRoot so switching back to qa mounts fresh search input cleanly
      viewRoot.innerHTML = "";
    }
    document.querySelectorAll(".tab-btn").forEach(function (btn) {
      const active = btn.getAttribute("data-tab") === tabName;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    if (tabName === "data" && screenContext?.role === "Admin" && helperState.checked) refreshHelperStatus(true);
    render();
  }

  document.querySelectorAll(".tab-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      switchTab(btn.getAttribute("data-tab"));
    });
  });

  toggleInTab.addEventListener("change", function () {
    saveSettings({ showInTabPill: toggleInTab.checked });
  });

  toggleTypewriter.addEventListener("change", function () {
    saveSettings({ typewriter: toggleTypewriter.checked });
  });

  if (btnReloadExt) {
    btnReloadExt.addEventListener("click", function () {
      btnReloadExt.disabled = true;
      btnReloadExt.textContent = "Đang tải lại Extension...";
      // runtime.onInstalled reinjects the Kit without navigating open editors.
      try {
        extApi.runtime.reload();
      } catch (_) {
        btnReloadExt.disabled = false;
        btnReloadExt.textContent = "Mở trang tiện ích để tải lại Kit";
      }
    });
  }

  function sanitizeCustomIds(raw) {
    const clean = Object.assign({}, raw && typeof raw === "object" ? raw : {});
    if (clean.workspace_id && clean.workspace_id === PRESETS.DEFAULT_IDS.personal_ws_id) {
      delete clean.workspace_id;
    }
    if (clean.task_id && clean.task_id !== PRESETS.DEFAULT_IDS.task_id) {
      delete clean.task_id;
    }
    return clean;
  }

  extApi.storage.local.get(["bh_kit_settings"], function (stored) {
    if (stored && stored.bh_kit_settings) {
      settings = Object.assign({}, settings, stored.bh_kit_settings);
      settings.customIds = sanitizeCustomIds(settings.customIds);
      resolvedIds = Object.assign({}, PRESETS.DEFAULT_IDS, settings.customIds);
    }

    extApi.tabs.query({ active: true, currentWindow: true }, async function (tabs) {
      currentTabObj = (tabs && tabs[0]) || null;
      if (currentTabObj && currentTabObj.url && isBrandHubUrl(currentTabObj.url)) {
        isSupportedOrigin = true;
        const u = new URL(currentTabObj.url);
        baseOrigin = u.origin;
        screenContext = PRESETS.matchScreenContext(u.pathname, u.search);
        render();

        const tabCtx = await sendTabMessageWithFallback(currentTabObj.id, { type: "GET_TAB_CONTEXT" });
        if (tabCtx && tabCtx.ok) {
          if (tabCtx.context) screenContext = tabCtx.context;
          if (tabCtx.ids) resolvedIds = Object.assign({}, resolvedIds, sanitizeCustomIds(tabCtx.ids));
          if (tabCtx.settings) settings = Object.assign({}, settings, tabCtx.settings);
        }
      }
      render();
    });
  });
})();
