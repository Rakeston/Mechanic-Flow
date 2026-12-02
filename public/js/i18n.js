/**
 * Site-wide language switching.
 *
 * Every page marks its static copy with data-i18n (or data-i18n-placeholder /
 * data-i18n-aria / data-i18n-content / data-i18n-vars) attributes; dynamic
 * renderers call t() instead of hardcoding English. A dictionary is a flat
 * key -> string map, so a language pack can be added without touching any page:
 * drop a file in /i18n and list it in LANGUAGES. Missing keys always fall back
 * to English, so a partially translated language never shows a blank label.
 *
 * The chosen language is remembered in localStorage and also drives <html lang>
 * and <html dir>, so right-to-left languages lay the whole page out mirrored.
 */
import en from '../i18n/en.js';

export const LANGUAGES = [
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'es', label: 'Español', dir: 'ltr' },
  { code: 'fr', label: 'Français', dir: 'ltr' },
  { code: 'de', label: 'Deutsch', dir: 'ltr' },
  { code: 'pt', label: 'Português', dir: 'ltr' },
  { code: 'ar', label: 'العربية', dir: 'rtl' },
  { code: 'zh', label: '中文', dir: 'ltr' },
  { code: 'ja', label: '日本語', dir: 'ltr' },
];

const STORAGE_KEY = 'mechanic-flow.language';
const DEFAULT_LANGUAGE = 'en';

/** BCP-47 tags used for dates, times and numbers in each language. */
const INTL_LOCALES = {
  en: 'en-US',
  es: 'es-US',
  fr: 'fr-FR',
  de: 'de-DE',
  pt: 'pt-BR',
  ar: 'ar-EG',
  zh: 'zh-CN',
  ja: 'ja-JP',
};

const dictionaries = { en };
const listeners = new Set();
let current = DEFAULT_LANGUAGE;

function isKnown(code) {
  return LANGUAGES.some((language) => language.code === code);
}

export function locale() {
  return INTL_LOCALES[current] || current;
}

export function language() {
  return current;
}

export function direction(code = current) {
  const match = LANGUAGES.find((entry) => entry.code === code);
  return match ? match.dir : 'ltr';
}

export function isRtl() {
  return direction() === 'rtl';
}

function lookup(dictionary, key) {
  return Object.prototype.hasOwnProperty.call(dictionary, key) ? dictionary[key] : undefined;
}

/**
 * Translate a key, interpolating {placeholders}. Falls back to English and then
 * to the key itself, so a missing translation degrades to readable English
 * instead of an empty element.
 */
export function t(key, vars) {
  const dictionary = dictionaries[current] || en;
  let text = lookup(dictionary, key);
  if (text === undefined) text = lookup(en, key);
  if (text === undefined) return key;
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.split(`{${name}}`).join(String(value));
    }
  }
  return text;
}

/** True when the active language pack (or English) defines this key. */
export function hasKey(key) {
  const dictionary = dictionaries[current] || en;
  return lookup(dictionary, key) !== undefined || lookup(en, key) !== undefined;
}

function parseVars(node) {
  const raw = node.dataset.i18nVars;
  if (!raw) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

/** Apply every translation attribute under `root` (defaults to the document). */
export function applyTranslations(root) {
  if (typeof document === 'undefined') return;
  const scope = root || document;

  for (const node of scope.querySelectorAll('[data-i18n]')) {
    node.textContent = t(node.dataset.i18n, parseVars(node));
  }
  for (const node of scope.querySelectorAll('[data-i18n-placeholder]')) {
    node.setAttribute('placeholder', t(node.dataset.i18nPlaceholder));
  }
  for (const node of scope.querySelectorAll('[data-i18n-aria]')) {
    node.setAttribute('aria-label', t(node.dataset.i18nAria));
  }
  for (const node of scope.querySelectorAll('[data-i18n-content]')) {
    node.setAttribute('content', t(node.dataset.i18nContent));
  }
  for (const node of scope.querySelectorAll('[data-i18n-title]')) {
    node.setAttribute('title', t(node.dataset.i18nTitle));
  }

  const html = document.documentElement;
  if (html) {
    html.lang = current;
    html.dir = direction();
  }
}

/** Build (or refresh) the language <select> inside each [data-lang-picker]. */
export function mountLanguagePickers(root) {
  if (typeof document === 'undefined') return;
  const scope = root || document;

  for (const holder of scope.querySelectorAll('[data-lang-picker]')) {
    let select = holder.querySelector('select');
    if (!select) {
      const label = document.createElement('label');
      label.className = 'lang-label';
      label.textContent = t('nav.language');

      select = document.createElement('select');
      select.className = 'lang-select';
      select.setAttribute('data-lang-select', '');
      select.setAttribute('aria-label', t('nav.language'));

      for (const entry of LANGUAGES) {
        const option = document.createElement('option');
        option.value = entry.code;
        option.textContent = entry.label;
        option.lang = entry.code;
        select.append(option);
      }

      select.addEventListener('change', () => {
        setLanguage(select.value).catch((error) => {
          console.warn('Could not switch language', error);
        });
      });

      holder.replaceChildren(label, select);
    } else {
      const label = holder.querySelector('.lang-label');
      if (label) label.textContent = t('nav.language');
      select.setAttribute('aria-label', t('nav.language'));
    }

    select.value = current;
  }
}

async function loadDictionary(code) {
  if (dictionaries[code]) return dictionaries[code];
  const module = await import(`../i18n/${code}.js`);
  dictionaries[code] = module.default || {};
  return dictionaries[code];
}

/**
 * Switch the whole site to `code`. Loads the pack if needed, re-applies every
 * translation attribute, updates the pickers, persists the choice and notifies
 * dynamic renderers so they rebuild their text too.
 */
export async function setLanguage(code, options = {}) {
  const next = isKnown(code) ? code : DEFAULT_LANGUAGE;
  try {
    await loadDictionary(next);
  } catch (error) {
    console.warn(`Language pack "${next}" is unavailable; staying on English.`, error);
    return current;
  }

  current = next;

  if (options.persist !== false) {
    try {
      localStorage.setItem(STORAGE_KEY, current);
    } catch {
      // Private mode or blocked storage: the choice simply is not remembered.
    }
  }

  applyTranslations();
  mountLanguagePickers();

  for (const listener of listeners) {
    try {
      listener(current);
    } catch (error) {
      console.warn('Language listener failed', error);
    }
  }

  if (typeof document !== 'undefined') {
    document.dispatchEvent(new CustomEvent('languagechange', { detail: { language: current } }));
  }

  return current;
}

/** Subscribe to language changes; returns an unsubscribe function. */
export function onLanguageChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function detectLanguage() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && isKnown(stored)) return stored;
  } catch {
    // Storage unavailable — fall through to the browser preference.
  }

  const preferred = typeof navigator !== 'undefined' ? navigator.languages || [navigator.language] : [];
  for (const tag of preferred) {
    if (!tag) continue;
    const base = String(tag).toLowerCase().split('-')[0];
    if (isKnown(base)) return base;
  }

  return DEFAULT_LANGUAGE;
}

export async function initI18n() {
  if (typeof document === 'undefined') return current;
  const code = detectLanguage();
  if (code !== DEFAULT_LANGUAGE) {
    await setLanguage(code, { persist: false });
  } else {
    current = DEFAULT_LANGUAGE;
    applyTranslations();
    mountLanguagePickers();
  }
  return current;
}

if (typeof document !== 'undefined') {
  initI18n().catch((error) => console.warn('Language setup failed', error));
}
