/**
 * Installable-app glue.
 *
 * Registers the service worker and wires an "Install app" button when the
 * browser offers one (Chrome, Edge and Android). iOS Safari has no install
 * prompt, so the same button shows the Share -> Add to Home Screen steps.
 * Everything here is optional: if the browser supports none of it, the pages
 * keep working exactly as before.
 */
const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
const isStandalone =
  window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

let installPrompt = null;

function installButton() {
  return document.querySelector('#install-app');
}

function setHint(text) {
  const hint = document.querySelector('#install-hint');
  if (!hint) return;
  hint.textContent = text;
  hint.hidden = !text;
}

function showButton() {
  const button = installButton();
  if (button) button.hidden = false;
}

export async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return null;
  try {
    return await navigator.serviceWorker.register('/sw.js', { scope: '/' });
  } catch {
    return null;
  }
}

function wireInstallButton() {
  const button = installButton();
  if (!button || isStandalone) return;

  if (isIos) {
    showButton();
    button.addEventListener('click', () => {
      setHint('Tap Share, then “Add to Home Screen” to install Mechanic-Flow.');
    });
    return;
  }

  showButton();
  button.addEventListener('click', async () => {
    if (installPrompt) {
      installPrompt.prompt();
      const choice = await installPrompt.userChoice.catch(() => ({ outcome: 'dismissed' }));
      if (choice.outcome === 'accepted') setHint('');
      installPrompt = null;
      return;
    }
    setHint('Open your browser menu and choose “Install app”.');
  });
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  installPrompt = event;
  showButton();
});

window.addEventListener('appinstalled', () => {
  installPrompt = null;
  const button = installButton();
  if (button) button.hidden = true;
  setHint('Mechanic-Flow is installed on your device.');
});

registerServiceWorker();
wireInstallButton();

export { isStandalone };
