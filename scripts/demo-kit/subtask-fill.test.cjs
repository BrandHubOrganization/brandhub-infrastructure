const assert = require('node:assert/strict');
const path = require('node:path');
const { test } = require('node:test');
const { chromium } = require(process.env.BRANDHUB_PLAYWRIGHT || 'playwright');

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
    await page.addScriptTag({ path: path.join(__dirname, 'brandhub-demo-extension/bridge/pageFillers.js') });
    const result = await page.evaluate(async () => {
      const result = await window.__BH_CONTENT_KIT__.executePreset('B4_SUBTASK_NOTE', {
        texts: { subtask_desc: 'Mô tả mẫu', subtask_criteria: 'Tiêu chí mẫu' },
      });
      return { result, clicks: window.clicks, beforeCriteria: window.beforeCriteria,
        fields: [...document.querySelectorAll('.ProseMirror')].map(field => field.textContent) };
    });
    assert.deepEqual(result.clicks, ['Viết content']);
    assert.equal(result.beforeCriteria, 'Original');
    assert.equal(result.result.ok, true);
    assert.deepEqual(result.fields, ['Mô tả mẫu', 'Tiêu chí mẫu']);
  } finally {
    await browser.close();
  }
});
