// MAINワールドで実行（ページ側のExt/gettextに直接アクセスするため）
(function () {
  'use strict';

  // Proxmoxの画面以外では何もしない（ExtJSとProxmoxオブジェクトの存在で判定）
  function isPve() {
    return typeof window.Ext !== 'undefined' &&
           typeof window.Proxmox !== 'undefined' &&
           window.Ext.Msg && typeof window.Ext.Msg.show === 'function';
  }

  function install() {
    if (window.Ext.Msg.__nagPatched) return;
    const orig = window.Ext.Msg.show;

    // gettextで翻訳された実行時タイトルと、英語原文の両方で判定
    const isNag = (cfg) => {
      if (!cfg || typeof cfg.title !== 'string') return false;
      let localized = 'No valid subscription';
      try { localized = window.gettext('No valid subscription'); } catch (e) {}
      return cfg.title === localized || cfg.title.startsWith('No valid sub');
    };

    window.Ext.Msg.show = function (cfg) {
      if (isNag(cfg)) {
        // 元コードは OK 押下時に callback 内で本来の処理(orig_cmd)を実行するため、
        // ダイアログを出さずに 'ok' を渡して後続処理だけ走らせる
        if (typeof cfg.callback === 'function') {
          try { cfg.callback.call(cfg.scope || window, 'ok'); } catch (e) { console.error(e); }
        }
        return this;
      }
      return orig.apply(this, arguments);
    };
    window.Ext.Msg.__nagPatched = true;
    console.info('[pve-nag-remover] installed');
  }

  // Extはheadで同期ロードされるため通常は即時成功。念のため最大10秒だけ再試行。
  if (isPve()) return install();
  let tries = 0;
  const t = setInterval(() => {
    if (isPve()) { clearInterval(t); install(); }
    else if (++tries >= 20) clearInterval(t);
  }, 500);
})();
