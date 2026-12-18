importScripts('patterns.js');
const ID = 'pve-nag-remover';

async function sync() {
  const { patterns = [] } = await chrome.storage.local.get('patterns');
  try { await chrome.scripting.unregisterContentScripts({ ids: [ID] }); } catch (e) {}
  // 許可済みのオリジンだけを登録対象にする
  const granted = [];
  for (const p of patterns) {
    if (await chrome.permissions.contains({ origins: [p] })) granted.push(p);
  }
  if (!granted.length) return;
  await chrome.scripting.registerContentScripts([{
    id: ID,
    matches: granted,
    js: ['content.js'],
    runAt: 'document_idle',
    world: 'MAIN',
    persistAcrossSessions: true
  }]);
}

chrome.runtime.onInstalled.addListener(sync);
chrome.runtime.onStartup.addListener(sync);
chrome.storage.onChanged.addListener((c) => { if (c.patterns) sync(); });
