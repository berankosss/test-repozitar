/**
 * Úložiště — tenký obal nad localStorage.
 *
 * Budoucí napojení: až vznikne backend, stačí tento modul nahradit verzí,
 * která synchronizuje data se serverem (se stejným rozhraním get/set/remove).
 * Velká binární data (audio, foto, video) do localStorage NEPATŘÍ — pro ně
 * bude IndexedDB nebo přímé nahrání na server.
 */
window.AIMe = window.AIMe || {};

window.AIMe.storage = (function () {
  const PREFIX = 'aime.v' + window.AIMe.config.schemaVersion + '.';

  function get(key, fallback) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (err) {
      console.warn('[storage] Nelze načíst', key, err);
      return fallback;
    }
  }

  function set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.error('[storage] Nelze uložit', key, err);
      return false;
    }
  }

  function remove(key) {
    localStorage.removeItem(PREFIX + key);
  }

  /** Smaže všechna data aplikace (právo na výmaz). */
  function clearAll() {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  }

  return { get, set, remove, clearAll };
})();
