(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function (err) {
        console.warn('Offline support not available:', err);
      });
    });
  }
  var deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    var btn = document.createElement('button');
    btn.id = 'rt-install-btn';
    btn.textContent = 'Install app';
    btn.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:9999;padding:10px 14px;border:0;border-radius:999px;background:#0b5c7a;color:#fff;font:600 14px system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.25);cursor:pointer';
    btn.addEventListener('click', function () {
      btn.remove();
      deferredPrompt.prompt();
      deferredPrompt.userChoice.finally(function () { deferredPrompt = null; });
    });
    document.body.appendChild(btn);
  });
  window.addEventListener('appinstalled', function () {
    var btn = document.getElementById('rt-install-btn');
    if (btn) btn.remove();
  });
})();
