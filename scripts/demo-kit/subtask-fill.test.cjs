const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

function loadPlaywright() {
  const candidates = [
    process.env.BRANDHUB_PLAYWRIGHT,
    'playwright',
    path.resolve(__dirname, '../../../brandhub-web/node_modules/playwright'),
  ].filter(Boolean);
  for (const modPath of candidates) {
    try {
      return require(modPath);
    } catch (_) {}
  }
  throw new Error('Could not resolve playwright module.');
}

const { chromium } = loadPlaywright();
const EXT_DIR = path.join(__dirname, 'brandhub-demo-extension');
const PRESETS_PATH = path.join(EXT_DIR, 'shared/demoPresets.js');
const BRIDGE_PATH = path.join(EXT_DIR, 'bridge/pageFillers.js');
const INTAB_PATH = path.join(EXT_DIR, 'content/inTabAssistant.js');

// Load demoPresets.js in Node globalThis for fast unit assertions
require(PRESETS_PATH);
const PRESETS = globalThis.__BH_DEMO_PRESETS__;

test('manifest and presets agree on the demo kit version and popup reflects 3-scene Nước FPT flow', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(EXT_DIR, 'manifest.json'), 'utf8'));
  const popupJs = fs.readFileSync(path.join(EXT_DIR, 'popup/popup.js'), 'utf8');
  assert.equal(manifest.version, '1.6.11');
  assert.equal(PRESETS.VERSION, '1.6.11');
  assert.equal(manifest.version, PRESETS.VERSION);
  assert.equal(manifest.manifest_version, 3);
  assert.deepEqual(manifest.background, {service_worker:'background.js'});
  assert.ok(fs.existsSync(path.join(EXT_DIR, manifest.background.service_worker)));
  assert.ok(popupJs.includes('3 cảnh quay Nước FPT'));
  assert.ok(popupJs.includes('res.sceneCount'));
  assert.ok(popupJs.includes('screenContext?.role !== "Admin" && screenContext?.role !== "Owner"'));
  assert.equal(PRESETS.TEXTS.partner_type, 'Báo chí');
  assert.equal(PRESETS.DEFAULT_IDS.solo_task_id, '45b2b71d-9201-44f2-8dd4-9098aabf4bbb');
  assert.equal(PRESETS.DEFAULT_IDS.personal_ws_id, '0fadf9bd-5a73-4ec0-9729-efe5767f3684');
});

test('getEditorStepKey maps all 5 Video Editor steps and section/tool parameters accurately', () => {
  const { getEditorStepKey } = PRESETS;
  assert.equal(getEditorStepKey('?step=brief'), 'brief');
  assert.equal(getEditorStepKey('?step=production'), 'production');
  assert.equal(getEditorStepKey('?step=editing'), 'editing');
  assert.equal(getEditorStepKey('?step=caption'), 'caption');
  assert.equal(getEditorStepKey('?step=review'), 'review');

  assert.equal(getEditorStepKey('?section=VIDEO.SCRIPT'), 'brief');
  assert.equal(getEditorStepKey('?section=SHORT_VIDEO.SCRIPT'), 'brief');
  assert.equal(getEditorStepKey('?section=VIDEO.SHOOT'), 'production');
  assert.equal(getEditorStepKey('?section=POST.MEDIA'), 'production');
  assert.equal(getEditorStepKey('?section=VIDEO.EDIT'), 'editing');
  assert.equal(getEditorStepKey(new URLSearchParams('taskId=abc&tool=timeline')), 'editing');
  assert.equal(getEditorStepKey('?section=VIDEO.CAPTION'), 'caption');
  assert.equal(getEditorStepKey('?section=VIDEO.CHANNELS'), 'review');
});

test('matchScreenContext returns non-empty actions for all 5 authenticated roles + Personal Studio Owner across all Video & Post steps', () => {
  const { matchScreenContext, DEFAULT_IDS } = PRESETS;
  const ws = DEFAULT_IDS.workspace_id;
  const ag = DEFAULT_IDS.agency_id;
  const pws = DEFAULT_IDS.personal_ws_id;
  const soloTask = DEFAULT_IDS.solo_task_id;
  const vidTask = DEFAULT_IDS.video_task_id;
  const imgTask = DEFAULT_IDS.task_id;

  // 1. All 5 canonical authenticated roles on their primary demo screens
  assert.ok(matchScreenContext(`/agency/${ag}/media-packages`, '', 'Owner').actions.length > 0);
  assert.ok(matchScreenContext(`/agency/${ag}/collaborators`, '', 'Owner').actions.length > 0);
  assert.ok(matchScreenContext(`/workspaces/${ws}/campaigns`, '', 'Manager').actions.length > 0);
  assert.ok(matchScreenContext(`/workspaces/${ws}/tasks`, '', 'Manager').actions.some((a) => a.id === 'AD_HOC_QUICK_TASK'));
  assert.ok(matchScreenContext(`/workspaces/${ws}/tasks`, '', 'Manager').actions.some((a) => a.id === 'B4_SUBTASK_NOTE'));
  assert.ok(!matchScreenContext(`/workspaces/${ws}/tasks`, '', 'Creator').actions.some((a) => a.id === 'B4_SUBTASK_NOTE'));
  assert.equal(matchScreenContext(`/workspaces/${ws}/studio`, '?media=image', 'Creator').actions[0].id, 'STUDIO_OPEN_AMBASSADOR_PRESETS');
  assert.ok(matchScreenContext(`/workspaces/${ws}/portal`, '', 'Client').actions.some((a) => a.id === 'B9_CLIENT_RETURN_MODAL'));
  assert.ok(matchScreenContext(`/workspaces/${ws}/task-approvals`, `?task=${imgTask}`, 'Client').actions.some((a) => a.id === 'B9_CLIENT_RETURN_MODAL'));
  assert.ok(matchScreenContext(`/workspaces/${ws}/task-approvals`, `?task=${imgTask}`, 'Manager').actions.some((a) => a.id === 'B7_MANAGER_UNLOCK_V2'));
  assert.ok(matchScreenContext('/admin', '?view=revenue', 'Admin').actions.length > 0);
  assert.ok(matchScreenContext('/admin', '?view=moderation', 'Admin').actions.length > 0);

  // Communication (/chat, /requests, /members) & Camera HUD presets
  assert.ok(matchScreenContext(`/workspaces/${ws}/chat`, '', 'Manager').actions.some((a) => a.id === 'CHAT_FILL_COORDINATION'));
  assert.ok(matchScreenContext(`/workspaces/${ws}/chat`, '', 'Creator').actions.some((a) => a.id === 'CHAT_FILL_COORDINATION'));
  assert.ok(!matchScreenContext(`/workspaces/${ws}/chat`, '', 'Client').actions.some((a) => a.id === 'CHAT_FILL_COORDINATION'));
  assert.ok(matchScreenContext(`/workspaces/${ws}/requests`, '', 'Client').actions.some((a) => a.id === 'CLIENT_FILL_CONTENT_REQUEST'));
  assert.ok(!matchScreenContext(`/workspaces/${ws}/requests`, '', 'Manager').actions.some((a) => a.id === 'CLIENT_FILL_CONTENT_REQUEST'));
  assert.ok(matchScreenContext(`/workspaces/${ws}/requests`, '', 'Manager').actions.some((a) => a.id === 'POST_TRACK_SYNC'));
  assert.ok(matchScreenContext(`/workspaces/${ws}/members`, '', 'Owner').actions.some((a) => a.id === 'POST_TRACK_SYNC'));
  assert.ok(
    matchScreenContext(`/workspaces/${pws}/editor`, `?taskId=${soloTask}&step=production`, 'Owner')
      .actions.some((a) => a.id === 'VIDEO_OPEN_CAMERA_HUD')
  );

  // 2. Personal Studio Owner + Agency Manager + Creator across all 5 Video /editor steps
  for (const role of ['Owner', 'Manager', 'Creator']) {
    for (const step of ['brief', 'production', 'editing', 'caption', 'review']) {
      const soloCtx = matchScreenContext(`/workspaces/${pws}/editor`, `?taskId=${soloTask}&step=${step}`, role);
      assert.ok(soloCtx.actions.length > 0, `Expected non-empty video actions for ${role} on solo step=${step}`);

      const vidCtx = matchScreenContext(`/workspaces/${ws}/editor`, `?taskId=${vidTask}&step=${step}`, role);
      assert.ok(vidCtx.actions.length > 0, `Expected non-empty video actions for ${role} on SE08 video step=${step}`);

      const domDetectedCtx = matchScreenContext(`/workspaces/${ws}/editor`, `?taskId=dynamic-uuid&step=${step}`, role, {}, { isVideoDom: true });
      assert.ok(domDetectedCtx.actions.length > 0, `Expected non-empty video actions via isVideoDom for ${role} step=${step}`);
    }

    // 3. Owner, Manager, Creator on 4-step Image Post /editor
    for (const step of ['brief', 'production', 'caption', 'review']) {
      const postCtx = matchScreenContext(`/workspaces/${ws}/editor`, `?taskId=${imgTask}&step=${step}`, role);
      assert.ok(postCtx.actions.length > 0, `Expected non-empty post actions for ${role} on post step=${step}`);
    }
  }
});

test('opens Viết content and waits for both fields before filling', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.setContent(`
      <main data-task-scroll="detail">
        <button title="Nghiên cứu / Phỏng vấn">Nghiên cứu</button>
        <button title="Viết content">Viết content</button>
        <div id="edit"></div>
      </main>
      <script>
        window.clicks = [];
        document.querySelectorAll('button').forEach(button => button.onclick = () => {
          clicks.push(button.title);
          document.querySelector('#edit').innerHTML = '<form><input value="' + button.title + '">' +
            '<div id="subtask-description-id"><div class="ProseMirror" contenteditable="true">Original</div></div></form>';
          if (button.title === 'Viết content') setTimeout(() => {
            window.beforeCriteria = document.querySelector('.ProseMirror').textContent;
            document.querySelector('form').insertAdjacentHTML('beforeend',
              '<div id="subtask-criteria-id"><div class="ProseMirror" contenteditable="true"></div></div>');
          }, 750);
        });
      </script>`);
    await page.addScriptTag({ path: BRIDGE_PATH });
    const result = await page.evaluate(async () => {
      const result = await window.__BH_CONTENT_KIT__.executePreset('B4_SUBTASK_NOTE', {
        texts: { subtask_desc: 'Mô tả mẫu', subtask_criteria: 'Tiêu chí mẫu' },
      });
      return {
        result,
        clicks: window.clicks,
        beforeCriteria: window.beforeCriteria,
        fields: [...document.querySelectorAll('.ProseMirror')].map((field) => field.textContent),
      };
    });
    assert.deepEqual(result.clicks, ['Viết content']);
    assert.equal(result.beforeCriteria, 'Original');
    assert.equal(result.result.ok, true);
    assert.deepEqual(result.fields, ['Mô tả mẫu', 'Tiêu chí mẫu']);
  } finally {
    await browser.close();
  }
});

test('ensureEditorStep handles both 5-tab Video Editor and 4-tab Image Post Editor, plus Solo self-approve', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.setContent(`
      <div data-tour="postEditor.steps">
        <div role="tablist">
          <button role="tab" aria-label="Ý tưởng & Kịch bản" aria-selected="true">1</button>
          <button role="tab" aria-label="Quay & Tư liệu" aria-selected="false">2</button>
          <button role="tab" aria-label="Dựng Video" aria-selected="false">3</button>
          <button role="tab" aria-label="Caption & xem trước" aria-selected="false">4</button>
          <button role="tab" aria-label="Duyệt & Đăng" aria-selected="false">5</button>
        </div>
      </div>
      <button data-testid="editor-personal-self-approve-btn">Tự duyệt nhanh</button>
      <script>
        window.selectedTabLabel = 'Ý tưởng & Kịch bản';
        window.selfApproved = 0;
        document.querySelectorAll('[role="tab"]').forEach(tab => {
          tab.onclick = () => {
            document.querySelectorAll('[role="tab"]').forEach(t => t.setAttribute('aria-selected', 'false'));
            tab.setAttribute('aria-selected', 'true');
            window.selectedTabLabel = tab.getAttribute('aria-label');
          };
        });
        document.querySelector('[data-testid="editor-personal-self-approve-btn"]').onclick = () => {
          window.selfApproved++;
        };
      </script>
    `);
    await page.addScriptTag({ path: BRIDGE_PATH });

    const fiveTabRes = await page.evaluate(async () => {
      const kit = window.__BH_CONTENT_KIT__;
      const isVid = kit.isVideoEditorDom();
      await kit.ensureEditorStep('editing');
      const afterEditing = window.selectedTabLabel;
      await kit.ensureEditorStep('caption');
      const afterCaption = window.selectedTabLabel;
      const approveRes = await kit.executePreset('B8_INTERNAL_APPROVE', { texts: {} });
      const afterReview = window.selectedTabLabel;
      return { isVid, afterEditing, afterCaption, afterReview, approveRes, selfApproved: window.selfApproved };
    });

    assert.equal(fiveTabRes.isVid, true);
    assert.equal(fiveTabRes.afterEditing, 'Dựng Video');
    assert.equal(fiveTabRes.afterCaption, 'Caption & xem trước');
    assert.equal(fiveTabRes.afterReview, 'Duyệt & Đăng');
    assert.equal(fiveTabRes.approveRes.ok, true);
    assert.equal(fiveTabRes.selfApproved, 1);

    // Switch DOM to 4-tab Image Post Editor and verify caption->2, review->3
    await page.evaluate(() => {
      document.querySelector('[role="tablist"]').innerHTML = `
        <button role="tab" aria-label="Brief & Nghiên cứu" aria-selected="true">1</button>
        <button role="tab" aria-label="Hình ảnh & Tư liệu" aria-selected="false">2</button>
        <button role="tab" aria-label="Caption & xem trước" aria-selected="false">3</button>
        <button role="tab" aria-label="Duyệt & Đăng" aria-selected="false">4</button>
      `;
      document.querySelectorAll('[role="tab"]').forEach((tab) => {
        tab.onclick = () => {
          document.querySelectorAll('[role="tab"]').forEach((t) => t.setAttribute('aria-selected', 'false'));
          tab.setAttribute('aria-selected', 'true');
          window.selectedTabLabel = tab.getAttribute('aria-label');
        };
      });
    });

    const fourTabRes = await page.evaluate(async () => {
      const kit = window.__BH_CONTENT_KIT__;
      const isVid = kit.isVideoEditorDom();
      await kit.ensureEditorStep('caption');
      const afterCaption = window.selectedTabLabel;
      await kit.ensureEditorStep('review');
      const afterReview = window.selectedTabLabel;
      return { isVid, afterCaption, afterReview };
    });

    assert.equal(fourTabRes.isVid, false);
    assert.equal(fourTabRes.afterCaption, 'Caption & xem trước');
    assert.equal(fourTabRes.afterReview, 'Duyệt & Đăng');
  } finally {
    await browser.close();
  }
});

test('pageFillers handles Studio dialog on /editor, POST.BRIEF chips, Survey contenteditable, Quick Task feeds, Portal return, and global getCurrentRole fallback', async () => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext();
    await context.route('**/api/v1/workspaces/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: { id: 'b47477c4-13ad-44ff-8c49-f73f1837461b', myRole: 'CREATOR', workspaceMode: 'AGENCY' } }),
      });
    });

    const page = await context.newPage();
    await page.goto('about:blank');

    // Simulate an older v1.5.3 bridge first to verify v1.5.5 hot-reinitialization
    await page.evaluate(() => {
      window.__BH_KIT_BRIDGE_READY__ = true;
      window.__BH_KIT_BRIDGE_VERSION__ = '1.5.3';
    });
    await page.addScriptTag({ path: BRIDGE_PATH });

    const upgradedVersion = await page.evaluate(() => window.__BH_CONTENT_KIT__?.VERSION);
    assert.equal(upgradedVersion, PRESETS.VERSION);

    // 1. POST.BRIEF sources chip commit
    await page.setContent(`
      <section aria-labelledby="section-POST.BRIEF">
        <fieldset>
          <div class="ProseMirror" contenteditable="true"></div>
          <details>
            <summary>Nguồn tham khảo</summary>
            <div>
              <input placeholder="Thêm nguồn tham khảo rồi nhấn Enter..." value="" />
              <button type="button" id="add-chip-btn">Thêm</button>
              <div id="chips"></div>
            </div>
          </details>
        </fieldset>
      </section>
      <script>
        const inp = document.querySelector('input');
        const commit = () => {
          if (inp.value.trim()) {
            const sp = document.createElement('span');
            sp.textContent = inp.value.trim();
            document.getElementById('chips').appendChild(sp);
            inp.value = '';
          }
        };
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') commit(); });
        document.getElementById('add-chip-btn').addEventListener('click', commit);
      </script>
    `);
    await page.evaluate(() => { window.__BH_KIT_BRIDGE_VERSION__ = ''; });
    await page.addScriptTag({ path: BRIDGE_PATH });

    const briefRes = await page.evaluate(async (texts) => {
      const r = await window.__BH_CONTENT_KIT__.executePreset('B6_BRIEF_SECTION', { texts });
      return {
        r,
        chipText: document.querySelector('#chips span')?.textContent || '',
      };
    }, PRESETS.TEXTS);
    assert.equal(briefRes.r.ok, true);
    assert.equal(briefRes.chipText, 'https://tuyensinh.fpt.edu.vn');

    // 2. Studio dialog opening from /editor + global studio-output-actions
    await page.setContent(`
      <section aria-labelledby="section-POST.MEDIA">
        <fieldset>
          <div data-tour="postEditor.aiStudio">
            <button type="button" id="open-ai-img">Tạo ảnh bằng AI</button>
          </div>
          <div data-tour="postEditor.media"></div>
          <button type="button">Nộp phần</button>
        </fieldset>
      </section>
      <div id="portal-root"></div>
      <script>
        window.attachedCount = 0;
        document.getElementById('open-ai-img').onclick = () => {
          document.getElementById('portal-root').innerHTML = \`
            <div role="dialog">
              <button type="button">Cơ bản</button>
              <button type="button" data-testid="studio-tab-ad-composer" aria-pressed="false">Ghép sản phẩm</button>
              <button type="button">4:5 Feed</button>
              <aside data-testid="studio-quick-asset-shelf">
                <button type="button" onclick="this.dataset.selected = 'yes'">Mẫu</button>
              </aside>
              <textarea data-testid="studio-qwen-prompt-input"></textarea>
              <div data-testid="studio-output-actions">
                <button type="button" id="attach-task-btn">Gắn Task</button>
              </div>
            </div>
          \`;
          document.getElementById('attach-task-btn').onclick = () => {
            window.attachedCount++;
            document.querySelector('[data-tour="postEditor.media"]').innerHTML = '<img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />';
          };
        };
      </script>
    `);
    await page.evaluate(() => { window.__BH_KIT_BRIDGE_VERSION__ = ''; });
    await page.addScriptTag({ path: BRIDGE_PATH });

    const studioRes = await page.evaluate(async (texts) => {
      const adRes = await window.__BH_CONTENT_KIT__.executePreset('STUDIO_AD_COMPOSER_FPTU', { texts });
      const presetRes = await window.__BH_CONTENT_KIT__.executePreset('STUDIO_OPEN_AMBASSADOR_PRESETS', { texts });
      const presetSelected = document.querySelector('[data-testid=studio-quick-asset-shelf] button')?.dataset.selected;
      const promptVal = document.querySelector('[data-testid="studio-qwen-prompt-input"]')?.value || '';
      const subRes = await window.__BH_CONTENT_KIT__.executePreset('EDITOR_SUBMIT_MEDIA', { texts });
      return { adRes, presetRes, presetSelected, promptVal, subRes, attachedCount: window.attachedCount };
    }, PRESETS.TEXTS);
    assert.equal(studioRes.adRes.ok, true);
    assert.equal(studioRes.presetRes.ok, true);
    assert.equal(studioRes.presetSelected, 'yes');
    assert.ok(studioRes.promptVal.includes('4:5'));
    assert.equal(studioRes.subRes.ok, true);
    assert.equal(studioRes.attachedCount, 1);

    // 3. Survey header input + SurveyFormattedInput contenteditable
    await page.setContent(`
      <header data-tour="surveyEditor.surveyHeader">
        <input value="" />
      </header>
      <main>
        <div contenteditable="true" id="ce-title">Old Title</div>
        <div contenteditable="true" id="ce-intro">Old Intro</div>
        <div contenteditable="true" id="ce-q1">Old Q1</div>
        <div contenteditable="true" id="ce-q2">Old Q2</div>
      </main>
    `);
    await page.evaluate(() => { window.__BH_KIT_BRIDGE_VERSION__ = ''; });
    await page.addScriptTag({ path: BRIDGE_PATH });

    const surveyRes = await page.evaluate(async (texts) => {
      const r = await window.__BH_CONTENT_KIT__.executePreset('AD_HOC_SURVEY', { texts });
      return {
        r,
        headerVal: document.querySelector('[data-tour="surveyEditor.surveyHeader"] input').value,
        ceTitle: document.getElementById('ce-title').textContent,
        ceIntro: document.getElementById('ce-intro').textContent,
        ceQ1: document.getElementById('ce-q1').textContent,
        ceQ2: document.getElementById('ce-q2').textContent,
      };
    }, PRESETS.TEXTS);
    assert.equal(surveyRes.r.ok, true);
    assert.equal(surveyRes.headerVal, PRESETS.TEXTS.survey_title);
    assert.equal(surveyRes.ceTitle, PRESETS.TEXTS.survey_title);
    assert.equal(surveyRes.ceIntro, PRESETS.TEXTS.survey_intro);
    assert.equal(surveyRes.ceQ1, PRESETS.TEXTS.survey_q1);
    assert.equal(surveyRes.ceQ2, PRESETS.TEXTS.survey_q2);

    // 4. Quick Task Feed buttons & <button id="quick-task-due"> guard
    await page.setContent(`
      <main>
        <div role="dialog">
          <input id="quick-task-name" value="" />
          <textarea id="quick-task-desc"></textarea>
          <button type="button" id="quick-task-due">Chọn ngày</button>
          <button type="button" aria-label="Facebook · Feed" aria-pressed="false">FB</button>
          <button type="button" aria-label="Instagram · Feed" aria-pressed="false">IG</button>
          <button type="button" aria-label="Threads · Feed" aria-pressed="false">TH</button>
        </div>
      </main>
      <script>
        window.dueInputEvents = 0;
        document.getElementById('quick-task-due').addEventListener('input', () => { window.dueInputEvents++; });
        document.querySelectorAll('button[aria-pressed]').forEach((b) => {
          b.onclick = () => b.setAttribute('aria-pressed', 'true');
        });
      </script>
    `);
    await page.evaluate(() => { window.__BH_KIT_BRIDGE_VERSION__ = ''; });
    await page.addScriptTag({ path: BRIDGE_PATH });

    const quickRes = await page.evaluate(async (texts) => {
      const r = await window.__BH_CONTENT_KIT__.executePreset('AD_HOC_QUICK_TASK', { texts });
      return {
        r,
        dueInputEvents: window.dueInputEvents,
        pressed: [...document.querySelectorAll('button[aria-pressed]')].map((b) => b.getAttribute('aria-pressed')),
      };
    }, PRESETS.TEXTS);
    assert.equal(quickRes.r.ok, true);
    assert.equal(quickRes.dueInputEvents, 0);
    assert.deepEqual(quickRes.pressed, ['true', 'true', 'true']);

    // 5. Client /portal B9_CLIENT_RETURN_MODAL + Global route getCurrentRole() fallback
    await context.route('http://localhost:3000/**', async (route) => {
      if (route.request().url().includes('/api/v1/')) return route.fallback();
      await route.fulfill({
        status: 200,
        contentType: 'text/html; charset=utf-8',
        body: `
          <section data-section-key="POST.CAPTION">
            <button type="button" id="ret-btn">Trả lại</button>
          </section>
          <div id="dlg-wrap"></div>
          <script>
            document.getElementById('ret-btn').onclick = () => {
              document.getElementById('dlg-wrap').innerHTML = '<div data-slot="dialog-content"><textarea></textarea><button>Trả lại</button></div>';
            };
          </script>
        `,
      });
    });
    await page.goto('http://localhost:3000/ai-studio/ambassadors');

    await page.evaluate(() => {
      localStorage.setItem(
        'brandhub-auth',
        JSON.stringify({
          state: { isAuthenticated: true, user: { id: 'u-creator-1' }, accessToken: 'tok-test', systemRole: 'USER' },
        })
      );
      window.__BH_KIT_BRIDGE_VERSION__ = '';
    });
    await page.addScriptTag({ path: BRIDGE_PATH });

    const globalRoleAndPortal = await page.evaluate(async (texts) => {
      const role = await window.__BH_CONTENT_KIT__.getCurrentRole();
      history.pushState({}, '', '/workspaces/b47477c4-13ad-44ff-8c49-f73f1837461b/portal');
      const retRes = await window.__BH_CONTENT_KIT__.executePreset('B9_CLIENT_RETURN_MODAL', { texts });
      const note = document.querySelector('[data-slot="dialog-content"] textarea')?.value || '';
      return { role, retRes, note };
    }, PRESETS.TEXTS);

    assert.equal(globalRoleAndPortal.role, 'Creator');
    assert.equal(globalRoleAndPortal.retRes.ok, true);
    assert.equal(globalRoleAndPortal.note, PRESETS.TEXTS.client_reject_note);

    // 6. Verify inTabAssistant displays "Đang đồng bộ vai trò..." while !ctx.role and hot-remounts on v1.5.5
    await page.evaluate(() => {
      window.chrome = {
        runtime: { id: 'test-ext', getURL: (p) => p, onMessage: { addListener: () => {} } },
        storage: { local: { get: (_, cb) => cb({}), set: () => {} }, onChanged: { addListener: () => {} } },
      };
      // Simulate stale v1.5.3 host first
      const stale = document.createElement('div');
      stale.id = 'bh-content-kit-host';
      stale.setAttribute('data-version', '1.5.3');
      document.body.appendChild(stale);
      window.__BH_INTAB_ASSISTANT_MOUNTED__ = true;
      window.__BH_INTAB_VERSION__ = '1.5.3';
    });
    await page.addScriptTag({ path: PRESETS_PATH });
    await page.addScriptTag({ path: INTAB_PATH });

    const inTabCheck = await page.evaluate(() => {
      const host = document.getElementById('bh-content-kit-host');
      return {
        version: host?.getAttribute('data-version'),
        shadowText: host?.shadowRoot?.textContent || '',
      };
    });
    assert.equal(inTabCheck.version, PRESETS.VERSION);
    assert.ok(
      inTabCheck.shadowText.includes('Đang đồng bộ vai trò...') || inTabCheck.shadowText.includes('Điền góp ý trả Caption'),
      `Unexpected shadow text: ${inTabCheck.shadowText}`
    );

    // 7. Verify Communication Presets (CHAT_FILL_COORDINATION, CLIENT_FILL_CONTENT_REQUEST) & VIDEO_OPEN_CAMERA_HUD
    await page.setContent(`
      <main>
        <div data-tour="postEditor.steps">
          <button role="tab" aria-selected="false">1. Kịch bản</button>
          <button role="tab" aria-selected="true">2. Quay</button>
          <button role="tab" aria-selected="false">3. Dựng</button>
          <button role="tab" aria-selected="false">4. Caption</button>
          <button role="tab" aria-selected="false">5. Đăng</button>
        </div>
        <section aria-labelledby="section-VIDEO.SHOOT">
          <button type="button" data-testid="open-camera-plugin-hud-btn" onclick="window.__hudOpened = true">Plugin Canon / Sony</button>
        </section>
        <div id="req-modal-slot">
          <input id="request-title" />
          <textarea id="request-description"></textarea>
          <div id="request-targetPlatforms">
            <button type="button" aria-pressed="false">Facebook</button>
            <button type="button" aria-pressed="false">Instagram</button>
            <button type="button" aria-pressed="false">Threads</button>
          </div>
        </div>
      </main>
      <footer>
        <div class="ProseMirror" contenteditable="true"></div>
        <button type="button">Gửi</button>
      </footer>
    `);
    await page.evaluate(() => {
      document.querySelectorAll('#request-targetPlatforms button').forEach((btn) => {
        btn.addEventListener('click', () => {
          btn.setAttribute('aria-pressed', btn.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
        });
      });
      window.__BH_KIT_BRIDGE_VERSION__ = '';
    });
    await page.addScriptTag({ path: BRIDGE_PATH });

    const commCheck = await page.evaluate(async (texts) => {
      const hudRes = await window.__BH_CONTENT_KIT__.executePreset('VIDEO_OPEN_CAMERA_HUD', { texts });
      const chatRes = await window.__BH_CONTENT_KIT__.executePreset('CHAT_FILL_COORDINATION', { texts });
      const reqRes = await window.__BH_CONTENT_KIT__.executePreset('CLIENT_FILL_CONTENT_REQUEST', { texts });
      return {
        hudRes,
        hudOpened: Boolean(window.__hudOpened),
        chatRes,
        chatText: document.querySelector('footer .ProseMirror')?.textContent || '',
        reqRes,
        reqTitle: document.getElementById('request-title')?.value || '',
        reqDesc: document.getElementById('request-description')?.value || '',
        selectedPlats: Array.from(document.querySelectorAll('#request-targetPlatforms button'))
          .filter((b) => b.getAttribute('aria-pressed') === 'true')
          .map((b) => b.textContent.trim()),
      };
    }, PRESETS.TEXTS);

    assert.equal(commCheck.hudRes.ok, true);
    assert.equal(commCheck.hudOpened, true);
    assert.equal(commCheck.chatRes.ok, true);
    assert.equal(commCheck.chatText.trim(), PRESETS.TEXTS.chat_creator_handoff.trim());
    assert.equal(commCheck.reqRes.ok, true);
    assert.equal(commCheck.reqTitle, PRESETS.TEXTS.client_request_title);
    assert.equal(commCheck.reqDesc, PRESETS.TEXTS.client_request_desc);
    assert.deepEqual(commCheck.selectedPlats, ['Facebook', 'Instagram', 'Threads']);

    // Verify Guest survey answers ALL 3 required groups idempotently
    await page.setContent(`
      <main>
        <label><input type="radio" name="q1_major" value="1" /> Vi mạch</label>
        <label><input type="radio" name="q2_campus" value="1" /> Hà Nội</label>
        <label><input type="radio" name="q2_campus" value="2" /> Đà Nẵng</label>
        <div><label><input type="checkbox" value="0" /> Khác</label>
        <label><input type="checkbox" value="1" /> Phòng Lab Vi mạch</label></div>
        <textarea name="q4_question"></textarea>
        <button type="button">Gửi khảo sát</button>
      </main>
    `);
    await page.evaluate(() => { window.__BH_KIT_BRIDGE_VERSION__ = ''; });
    await page.addScriptTag({ path: BRIDGE_PATH });
    const surveyResult = await page.evaluate(async (texts) => {
      await window.__BH_CONTENT_KIT__.executePreset('GUEST_FILL_SURVEY', { texts });
      await window.__BH_CONTENT_KIT__.executePreset('GUEST_FILL_SURVEY', { texts });
      return {
        q1: document.querySelector("input[name='q1_major']")?.checked,
        q2: document.querySelector("input[name='q2_campus'][value='2']")?.checked,
        q3: document.querySelector("input[type=checkbox][value='1']")?.checked,
        count: document.querySelectorAll("input[type=checkbox]:checked").length,
        q4: document.querySelector("textarea[name='q4_question']")?.value,
      };
    }, PRESETS.TEXTS);
    assert.equal(surveyResult.q1, true);
    assert.equal(surveyResult.q2, true);
    assert.equal(surveyResult.q3, true);
    assert.equal(surveyResult.count, 1);
    assert.ok(surveyResult.q4.includes('Vi mạch'));
  } finally {
    await browser.close();
  }
});

test('production navigation and permissions for all six roles', () => {
  const { matchScreenContext: screen, getEditorStepKey: step, DEFAULT_IDS: ids } = PRESETS;
  const ws = '/workspaces/' + ids.workspace_id;
  const checks = [
    ['Guest', '/public/surveys/example', '', 'GUEST_FILL_SURVEY'],
    ['Owner', '/subscription/plans', '', 'POST_TRACK_SYNC'],
    ['Manager', ws + '/task-approvals', '', 'B7_MANAGER_UNLOCK_V2'],
    ['Client', ws + '/library', '', 'POST_TRACK_SYNC'],
    ['Creator', ws + '/tasks', '', 'CREATOR_OPEN_FLAGSHIP_TASK'],
    ['Admin', '/admin', '?view=plans', 'ADMIN_GO_REVENUE'],
  ];
  for (const [role, path, query, action] of checks) {
    assert.ok(screen(path, query, role, ids).actions.some(a => a.id === action), role);
  }
  for (const role of ['Guest', 'Creator', 'Client']) {
    assert.ok(!screen(ws + '/task-approvals', '', role, ids).actions.some(a => a.id === 'B7_MANAGER_UNLOCK_V2'));
  }
  assert.equal(step('?tool=timeline&step=review'), 'review');
  assert.equal(step('?section=VIDEO.CAPTION&tool=timeline'), 'caption');
  for (const {route} of PRESETS.DEMO_LINKS) {
    assert.doesNotMatch(PRESETS.resolveRoute(route), /[{}]|\/\/|=[&$]/);
  }
});

test('Creator can sync review but internal approval stays with Owner and Manager', () => {
  const path = '/workspaces/' + PRESETS.DEFAULT_IDS.workspace_id + '/editor';
  for (const task of ['task_id', 'video_task_id']) {
    const query = '?taskId=' + PRESETS.DEFAULT_IDS[task] + '&step=review';
    for (const role of ['Owner', 'Manager', 'Creator', 'Client', 'Admin', 'Guest']) {
      const actions = PRESETS.matchScreenContext(path, query, role).actions.map(a => a.id);
      assert.equal(actions.includes('B8_INTERNAL_APPROVE'), ['Manager', 'Owner'].includes(role));
      if (role === 'Creator') assert.ok(actions.includes('EDITOR_SYNC_REVIEW'));
    }
  }
});

test('launchers retain the tab order with a cooldown between heavy editor loads', () => {
  for (const machine of ['A', 'B']) {
    const script = fs.readFileSync(path.join(__dirname, 'open_dual_machine_' + machine + '_roles.bat'), 'utf8');
    const launches = script.split(/\r?\n/).filter(line => line.startsWith('start "" '));
    assert.equal(launches.length, machine === 'A' ? 12 : 11);
    assert.equal(launches.filter(x => x.includes('--new-window')).length, machine === 'A' ? 4 : 3);
    assert.equal((script.match(/timeout \/t /g) || []).length, launches.length - 1);
    if (machine === 'A') assert.equal((script.match(/timeout \/t 65 /g) || []).length, 4);
    if (machine === 'B') {
      assert.equal((script.match(/timeout \/t 65 /g) || []).length, 6);
      assert.deepEqual(launches.slice(-7).map(x => x.match(/step=(\w+)/)?.[1] || (x.includes('/studio?') ? 'studio' : 'calendar')),
        ['production','brief','studio','production','caption','review','calendar']);
    }
  }
});

test('admin bootstrap and rate-limited tabs do not repeatedly probe workspace roles', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route('**/*', route => route.fulfill({contentType:'text/html',body:'<main></main>'}));
    await page.goto('http://localhost:3000/admin');
    await page.addScriptTag({path: BRIDGE_PATH});
    const calls = await page.evaluate(async () => {
      localStorage.setItem('brandhub-auth', JSON.stringify({state:{user:{id:'demo'},accessToken:'fixture',isAuthenticated:true}}));
      let n = 0;
      window.fetch = async () => { n++; return new Response('', {status:429, headers:{'Retry-After':'60'}}); };
      const kit = window.__BH_CONTENT_KIT__;
      await kit.getCurrentRole();
      for (const path of ['/workspaces/create', '/workspaces/templates', '/agency/create', '/agency/invitations']) {
        history.pushState({}, '', path);
        await kit.getCurrentRole();
      }
      const before = n;
      history.pushState({}, '', '/workspaces/test/tasks');
      await kit.getCurrentRole();
      await kit.getCurrentRole();
      return [before,n];
    });
    assert.deepEqual(calls,[0,1]);
  } finally { await browser.close(); }
});

test('Admin audit shares one request, respects cooldown, recovers, never replays POST', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route('**/*', r => r.fulfill({contentType:'text/html',body:'<main></main>'}));
    await page.goto('http://localhost:3000/admin');
    await page.addScriptTag({path: BRIDGE_PATH});
    const values = await page.evaluate(async () => {
      const session = {user:{id:'demo'},systemRole:'ADMIN',accessToken:'fixture',isAuthenticated:true};
      localStorage.setItem('brandhub-auth', JSON.stringify({state:session}));
      let calls = 0, id = 0;
      const now = Date.now();
      Date.now = () => now;
      window.fetch = async (_, opts) => {
        const n = ++calls;
        await new Promise(resolve => setTimeout(resolve,10));
        if (n === 1 || opts.method === 'POST') return new Response('',{status:429,headers:{'Retry-After':'60'}});
        return Response.json({data:{captionStatus:'DRAFT'}});
      };
      function send(method='GET') {
        const reqId = String(++id);
        return new Promise(resolve => {
          function listen(e) {
            if (e.detail.reqId !== reqId) return;
            window.removeEventListener('__bh_kit_res__', listen);
            resolve(e.detail.result);
          }
          window.addEventListener('__bh_kit_res__', listen);
          window.dispatchEvent(new CustomEvent('__bh_kit_cmd__',{detail:{reqId,cmd:'ADMIN_API_FETCH',method,subPath:method==='GET'?'/audit':'/reset-all'}}));
        });
      }
      const [a,b] = await Promise.all([send(),send()]);
      const c = await send();
      const before = calls;
      Date.now = () => now + 61000;
      const d = await send();
      const e = await send('POST');
      return [before,a.status,b.status,c.status,a.retryAt-now,d.data?.captionStatus,e.status,calls];
    });
    assert.deepEqual(values,[1,429,429,429,60500,'DRAFT',429,3]);
  } finally { await browser.close(); }
});

test('popup skips non-Admin roles, coalesces checks and retries a limited read only once', async () => {
  const src = fs.readFileSync(path.join(__dirname,'brandhub-demo-extension/popup/popup.js'),'utf8');
  const code = src.slice(src.indexOf('  let statusFlight'),src.indexOf('  async function startHelperDbJob'));
  const ctx = {
    screenContext:{role:'Creator'}, helperPollTimer:null, helperState:{}, activeTabName:'data', render(){},
    normalizeAudit:x=>x, clearTimeout(){}, setTimeout(fn){ timers.push(fn); },
    helperFetch:async route=>{ assert.equal(route,'/health'); health++; return {reachable:false}; },
    adminApiFetch:async route=>{ assert.equal(route,'/audit'); api++; return {status:429,retryAt:Date.now()+60000}; }
  };
  let health=0, api=0;
  const timers=[];
  require('node:vm').runInNewContext(code,ctx);
  for (const role of ['Creator','Client','Guest','Owner']) {
    ctx.screenContext.role=role;
    await ctx.refreshHelperStatus(true);
    await ctx.runHelperAudit();
  }
  assert.deepEqual([health,api],[0,0]);
  ctx.screenContext.role='Admin';
  await Promise.all([ctx.refreshHelperStatus(true),ctx.refreshHelperStatus(true)]);
  await ctx.runHelperAudit();
  assert.deepEqual([health,api,timers.length],[1,1,1]);
  ctx.helperState.retryAt=0;
  timers[0]();
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual([api,timers.length],[2,1]);
});

test('SE08 reset receipt stays independent of readiness, never replays a write', async () => {
  const src = fs.readFileSync(path.join(EXT_DIR,'popup/popup.js'),'utf8');
  const code = src.slice(src.indexOf('  function normalizeAudit'),src.indexOf('  async function adminApiFetch'))
    + src.slice(src.indexOf('  let statusFlight'),src.indexOf('  async function startHelperDbJob'));
  {
    const calls = [];
    const rows = [{taskId:"extra",state:"READY",mode:"REVIEW"},{taskId:"active",state:"BUSY"}];
    const ctx = {helperState:{},screenContext:{role:"Admin"},render(){},clearTimeout(){},
      adminApiFetch:async (path,method)=>{calls.push(method+" "+path); return {reachable:true,status:200,data:rows};}};
    require("node:vm").runInNewContext(code,ctx);
    await Promise.all([ctx.resetWithReceipt(true),ctx.resetWithReceipt(true)]);
    assert.deepEqual(calls,["POST /reset-personal"]);
    assert.equal(ctx.helperState.personalReceipt,rows);
    assert.match(ctx.helperState.receipt,/1\/2 task/);
    assert.equal(ctx.helperState.resettingHttps,false);
  }
  const data = {taskStatus:'IN_PROGRESS',videoTaskStatus:'IN_PROGRESS',captionStatus:'DRAFT',
    postStatus:'DRAFT',videoShootStatus:'DRAFT',pendingOrders:0,totalDraftArtifacts:0,checkedAt:'12:00'};
  for (const status of [0,200,401,403,409,429,503,504]) {
    const calls=[], timers=[];
    const ctx = {helperState:{}, screenContext:{role:'Admin'},activeTabName:'data',
      render(){}, clearTimeout(){}, setTimeout(fn,ms){ timers.push({fn,ms}); },
      reloadAllBrandHubTabs: async()=>0,
      adminApiFetch:async (path,method)=>{
        calls.push(method+' '+path);
        if (method==='GET' || status===200) return {reachable:true,status:200,data};
        return {status,timedOut:!status,retryAt:Date.now()+60000};
      }};
    require('node:vm').runInNewContext(code,ctx);
    assert.equal(ctx.normalizeAudit({}).baseline,false);
    assert.equal(ctx.normalizeAudit({...data,pendingOrders:1}).baseline,false);
    await Promise.all([ctx.resetWithReceipt(),ctx.resetWithReceipt()]);
    if (status===429) {
      assert.deepEqual(calls,['POST /reset-all']);
      assert.ok(timers[0].ms>59000);
      ctx.helperState.retryAt=0;
      timers[0].fn();
      await new Promise(resolve=>setImmediate(resolve));
    }
    const read = ![200,401,403].includes(status);
    assert.deepEqual(calls,read?['POST /reset-all','GET /audit']:['POST /reset-all']);
    assert.equal(ctx.helperState.resettingHttps,false);
    assert.equal(ctx.helperState.receipt.includes('Admin API đã xác nhận'),status===200);
    if (read) assert.equal(ctx.helperState.audit.baseline,true);
    if (status && status!==200) assert.ok(ctx.helperState.receipt.includes(String(status)));
  }
});
test('Admin Alt+1 follows the active view without leaking revenue actions to other roles', () => {
  const views = ['overview','users','agency','abTesting','growthHub','supportInbox','invoices','email','mailTemplates','mailBatches','mailSuppressions','crawl','trendPipeline','trends','trendGraph','trendReplay','academy','blog','moderation','plans','revenue','unknown','constructor'];
  const routes = views.map(v=>['/admin','?view='+v]).concat(['system-health','workspace-templates','guide','credit-prices','invoices'].map(p=>['/admin/'+p,'?view=revenue']));
  for (const [path, query] of routes) {
    const {actions} = PRESETS.matchScreenContext(path,query,'Admin');
    assert.equal(actions[0].id,'ADMIN_SYNC_DASHBOARD');
    assert.equal(actions[0].label.includes('Doanh thu'),path==='/admin' && query==='?view=revenue',path+query);
    for(const role of ['Guest','Owner','Manager','Creator','Client']) assert.equal(PRESETS.matchScreenContext(path,query,role).actions.length,0);
  }
});
test('Admin refresh sends one event and never clicks a similar page button', async () => {
 const browser = await chromium.launch();
 try {
   const page=await browser.newPage();
   await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<main><button>Làm mới</button></main>'}));
   await page.goto('http://localhost:3000/admin?view=abTesting');
   await page.addScriptTag({path:BRIDGE_PATH});
   const result=await page.evaluate(async()=>{
     let refresh=0,clicks=0;
     window.addEventListener('bh:soft-refresh',()=>refresh++);
     document.querySelector('button').onclick=()=>clicks++;
     const run=()=>window.__BH_CONTENT_KIT__.executePreset('ADMIN_SYNC_DASHBOARD',{texts:{}});
     const first=await run(),second=await run();
     return [first.ok,second.ok,refresh,clicks];
   });
   assert.deepEqual(result,[true,false,1,0]);
 }finally{await browser.close()}
});

test("Admin reset opens visible confirmation on cancel and never writes on first click", () => {
  const src = fs.readFileSync(path.join(__dirname, "brandhub-demo-extension/popup/popup.js"),"utf8");
  const code = src.slice(src.indexOf("    function askReset("), src.indexOf('    document.getElementById("btn-ask-personal")'));
  for (const kind of ["reset","personal"]) {
    const calls = [];
    const ctx = {canReset:false,personalRows:[{}],helperState:{},render(){calls.push("render");},
      document:{getElementById(id){assert.equal(id,"btn-cancel-confirm");return {
        focus(){calls.push("cancel");},closest(){return {scrollIntoView(opts){calls.push(opts.block);}};}
      };}}};
    require("node:vm").runInNewContext(code,ctx);
    ctx.askReset(kind);
    assert.deepEqual(calls,[]);
    ctx.canReset=true;
    ctx.askReset(kind);
    assert.equal(ctx.helperState.confirmKind,kind);
    assert.deepEqual(calls,["render","cancel","center"]);
  }
});
