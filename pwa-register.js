(function () {
  var deferredPrompt = null;
  var installButton = null;

  function isInstalled() {
    return window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
  }

  function installHelpText() {
    var ua = navigator.userAgent || '';
    var ios = /iphone|ipad|ipod/i.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (ios) return 'In Safari, tap Share, then choose “Add to Home Screen”. Confirm by tapping Add.';
    if (/android/i.test(ua)) return 'Open your browser menu and choose “Install app” or “Add to Home screen”. Follow the on-screen steps.';
    return 'Use the install icon in your browser address bar, or open the browser menu and choose “Install Reef Tools”. In Microsoft Edge, look under Apps.';
  }

  function showInstallHelp() {
    var dialog = document.getElementById('rt-install-help');
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.id = 'rt-install-help';
      dialog.setAttribute('aria-labelledby', 'rt-install-help-title');
      dialog.style.cssText = 'max-width:min(420px,calc(100% - 32px));border:1px solid #c4dce3;border-radius:16px;padding:20px;background:#fff;color:#0b2540;font:16px/1.5 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.25)';
      var title = document.createElement('h2');
      title.id = 'rt-install-help-title';
      title.textContent = 'Install Reef Tools';
      title.style.cssText = 'margin:0 0 10px;font-size:20px';
      var message = document.createElement('p');
      message.id = 'rt-install-help-message';
      message.style.margin = '0 0 16px';
      var close = document.createElement('button');
      close.type = 'button';
      close.textContent = 'Close';
      close.style.cssText = 'padding:9px 16px;border:0;border-radius:999px;background:#d6226f;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer';
      close.addEventListener('click', function () { dialog.close(); });
      dialog.append(title, message, close);
      document.body.appendChild(dialog);
    }
    dialog.querySelector('#rt-install-help-message').textContent = installHelpText();
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else window.alert(installHelpText());
  }

  function createInstallButton() {
    if (installButton || isInstalled()) return;
    installButton = document.createElement('button');
    installButton.id = 'rt-install-btn';
    installButton.type = 'button';
    installButton.textContent = 'Install app';
    installButton.setAttribute('aria-label', 'Install Reef Tools on this device');
    installButton.style.cssText = 'flex:none;border:1px solid var(--ln,#c4dce3);border-radius:999px;padding:6px 14px;background:var(--sf,#fff);color:var(--tx,#0b2540);font:600 14px/1.3 Figtree,system-ui,sans-serif;cursor:pointer';
    installButton.addEventListener('click', async function () {
      if (!deferredPrompt) { showInstallHelp(); return; }
      var promptEvent = deferredPrompt;
      deferredPrompt = null;
      try {
        await promptEvent.prompt();
        await promptEvent.userChoice;
      } catch (error) {
        console.warn('App installation was not completed:', error);
      }
    });
    var nav = document.querySelector('.rnav');
    if (nav) nav.appendChild(installButton);
    else {
      installButton.style.cssText += ';position:fixed;right:12px;bottom:12px;z-index:9999;box-shadow:0 2px 8px rgba(0,0,0,.2)';
      document.body.appendChild(installButton);
    }
  }

  function init() {
    createInstallButton();
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
        .then(function (registration) {
          return registration.update().catch(function (error) {
            console.warn('Could not check for a Reef Tools update:', error);
          });
        })
        .catch(function (error) {
          console.warn('Offline support not available:', error);
        });
    }
  }

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredPrompt = event;
    if (!installButton) createInstallButton();
  });
  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    if (installButton) installButton.remove();
    installButton = null;
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else init();
})();
