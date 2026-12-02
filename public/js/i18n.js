/**
 * Site-wide language switching.
 *
 * Every page marks its static copy with data-i18n (or data-i18n-placeholder /
 * data-i18n-aria) attributes; dynamic renderers call t() instead of hardcoding
 * English. A dictionary is a flat key -> string map, so a language pack can be
 * added without touching any page: drop a file in /i18n and list it in
 * LANGUAGES. Missing keys always fall back to English so a partial pack can
 * never blank out the page.
 *
 * The chosen language is remembered in localStorage and re-applied on every
 * page, and the document switches to dir="rtl" for right-to-left languages.
 */
import en from '../i18n/en.js';

export const LANGUAGES = [
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'es', label: 'Español', dir: 'ltr' },
  { code: 'fr', label: 'Français', dir: 'ltr' },
  { code: 'de', label: 'Deutsch', dir: 'ltr' },
  { code: 'pt', label: 'Português', dir: 'ltr' },
  { code: 'ar', label: 'العربية', dir: 'rtl' },
  { code: 'zh', label: '简体中文', dir: 'ltr' },
  { code: 'ja', label: '日本語', dir: 'ltr' },
];

const STORAGE_KEY = 'mechanic-flow.language';
const cache = new Map([['en', en]]);
const listeners = new Set();

let current = 'en';
let dict = en;
let started = false;

export function isSupported(code) {
  return LANGUAGES.some((language) => language.code === code);
}

export function languageDirection(code = current) {
  return LANGUAGES.find((language) => language.code === code)?.dir ?? 'ltr';
}

export function getLanguage() {
  return current;
}

/** Locale tag for Intl formatting (dates, money, numbers). */
export function locale() {
  return current;
}

function detectLanguage() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored && isSupported(stored)) return stored;
  } catch {
    // Private mode or blocked storage: fall through to the browser language.
  }
  const preferred = (navigator.languages?.[0] || navigator.language || 'en').toLowerCase();
  if (preferred.startsWith('zh')) return 'zh';
  const base = preferred.split('-')[0];
  return isSupported(base) ? base : 'en';
}

/** Translate a key, with optional {placeholder} interpolation. */
export function t(key, vars) {
  const template = dict[key] ?? en[key] ?? key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name) =>
    Object.hasOwn(vars, name) ? String(vars[name]) : match,
  );
}

export function applyTranslations(root = document) {
  for (const node of root.querySelectorAll('[data-i18n]')) {
    node.textContent = t(node.getAttribute('data-i18n'));
  }
  for (const node of root.querySelectorAll('[data-i18n-placeholder]')) {
    node.setAttribute('placeholder', t(node.getAttribute('data-i18n-placeholder')));
  }
  for (const node of root.querySelectorAll('[data-i18n-aria]')) {
    node.setAttribute('aria-label', t(node.getAttribute('data-i18n-aria')));
  }
  for (const node of root.querySelectorAll('[data-i18n-title]')) {
    node.setAttribute('title', t(node.getAttribute('data-i18n-title')));
  }
  document.documentElement.lang = current;
  document.documentElement.dir = languageDirection();
}

export function onLanguageChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

async function loadDictionary(code) {
  if (cache.has(code)) return cache.get(code);
  const module = await import(`../i18n/${code}.js`);
  const pack = module.default ?? {};
  cache.set(code, pack);
  return pack;
}

function refreshPickers() {
  for (const host of document.querySelectorAll('[data-lang-picker]')) {
    const label = host.querySelector('.lang-current');
    if (label) label.textContent = LANGUAGES.find((l) => l.code === current)?.label ?? 'English';
    const toggle = host.querySelector('.lang-toggle');
    if (toggle) toggle.setAttribute('aria-label', t('nav.language'));
    for (const option of host.querySelectorAll('.lang-option')) {
      const active = option.dataset.lang === current;
      option.classList.toggle('is-active', active);
      option.setAttribute('aria-selected', String(active));
    }
  }
}

async function activate(code, { persist = false } = {}) {
  dict = await loadDictionary(code);
  current = code;
  if (persist) {
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch {
      // Storage blocked: the language still applies for this page view.
    }
  }
  applyTranslations();
  refreshPickers();
  for (const listener of [...listeners]) {
    try {
      listener(code);
    } catch (error) {
      console.error('language listener failed', error);
    }
  }
  return current;
}

/** Switch language for this page and for every following page. */
export function setLanguage(code) {
  if (!isSupported(code) || code === current) {
    if (code === current) applyTranslations();
    return Promise.resolve(current);
  }
  return activate(code, { persist: true }).catch((error) => {
    console.error(`could not load the ${code} language pack`, error);
    return current;
  });
}

function buildPicker(host) {
  host.classList.add('lang-picker');
  host.dataset.langReady = 'true';

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'lang-toggle';
  toggle.setAttribute('aria-haspopup', 'listbox');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', t('nav.language'));

  const globe = document.createElement('span');
  globe.className = 'lang-globe';
  globe.setAttribute('aria-hidden', 'true');
  globe.textContent = '🌐';

  const label = document.createElement('span');
  label.className = 'lang-current';
  label.textContent = LANGUAGES.find((l) => l.code === current)?.label ?? 'English';
  toggle.append(globe, label);

  const menu = document.createElement('ul');
  menu.className = 'lang-menu';
  menu.hidden = true;
  menu.setAttribute('role', 'listbox');
  menu.setAttribute('aria-label', t('nav.language'));

  for (const language of LANGUAGES) {
    const item = document.createElement('li');
    item.setAttribute('role', 'option');
    const option = document.createElement('button');
    option.type = 'button';
    option.className = 'lang-option';
    option.dataset.lang = language.code;
    option.lang = language.code;
    option.dir = language.dir;
    option.textContent = language.label;
    option.classList.toggle('is-active', language.code === current);
    option.setAttribute('aria-selected', String(language.code === current));
    option.addEventListener('click', () => {
      setLanguage(language.code);
      closeMenu();
    });
    item.append(option);
    menu.append(item);
  }

  function closeMenu() {
    menu.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
  }

  toggle.addEventListener('click', (event) => {
    event.stopPropagation();
    const willOpen = menu.hidden;
    menu.hidden = !willOpen;
    toggle.setAttribute('aria-expanded', String(willOpen));
  });
  menu.addEventListener('click', (event) => event.stopPropagation());
  host.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
  document.addEventListener('click', () => closeMenu());

  host.append(toggle, menu);
}

/** Render the selector into every [data-lang-picker] slot on the page. */
export function mountLanguagePickers(root = document) {
  for (const host of root.querySelectorAll('[data-lang-picker]')) {
    if (host.dataset.langReady === 'true') continue;
    buildPicker(host);
  }
  refreshPickers();
}

/** Load the saved language, translate the page and draw the selectors. */
export async function initI18n() {
  if (started) return current;
  started = true;

  const code = detectLanguage();
  if (code !== 'en') {
    try {
      await activate(code);
    } catch (error) {
      console.error(`could not load the ${code} language pack`, error);
    }
  }

  mountLanguagePickers();
  applyTranslations();
  return current;
}

initI18n();
