const $ = (id) => document.getElementById(id);
function show(cls, text) { const m = $('msg'); m.className = cls; m.textContent = text; }
chrome.storage.local.get('patterns').then(({ patterns = [] }) => { $('t').value = patterns.join('\n'); });

$('save').addEventListener('click', async () => {
  const patterns = textToPatterns($('t').value);
  try {
    // 旧パターンのうち不要になった権限を返却
    const { patterns: old = [] } = await chrome.storage.local.get('patterns');
    const removed = old.filter((p) => !patterns.includes(p));
    if (removed.length) await chrome.permissions.remove({ origins: removed });

    if (patterns.length) {
      const ok = await chrome.permissions.request({ origins: patterns }); // ユーザー操作内で呼ぶ
      if (!ok) { show('ng', '権限が許可されなかったため保存しませんでした。'); return; }
    }
    await chrome.storage.local.set({ patterns });
    $('t').value = patterns.join('\n');
    show('done', '✔ 保存しました。次に、PVEのタブをリロード（F5）してください。\nリロードするまでダイアログは消えません。\n\n対象:\n' + patterns.join('\n'));
  } catch (e) {
    show('ng', 'エラー: ' + e.message + '\n（URLの形式を確認してください）');
  }
});
