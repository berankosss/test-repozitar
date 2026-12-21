/**
 * Video služba — mimika a gesta (mluvící avatar / talking head).
 *
 * ZATÍM MOCK: žádná síťová volání, žádné API klíče.
 *
 * === Kde se napojí video model ===
 * 1. Nahrání videa (MP4, 1080p) → upload na backend.
 * 2. createAvatar(): backend z videa + identity z image.js vytvoří avatar
 *    a vrátí `avatarId`. Vyžaduje consents.likeness === true.
 * 3. animate(): spojí avatar s audiem z voice.js (lip-sync) a vrátí video.
 *
 * Požadavky na vstup viz DATA.md, oblast 7 (Mimika a gesta).
 */
window.AIMe = window.AIMe || {};

window.AIMe.video = (function () {
  function isConfigured() {
    return false;
  }

  /** @param {File} clip @param {string} identityId @returns {Promise<{ avatarId: string }>} */
  async function createAvatar(clip, identityId) {
    // TODO: POST {apiBaseUrl}/video/avatar (multipart)
    throw new Error('Video model zatím není napojen.');
  }

  /** @param {string} avatarId @param {string} audioUrl @returns {Promise<{ videoUrl: string }>} */
  async function animate(avatarId, audioUrl) {
    // TODO: POST {apiBaseUrl}/video/animate
    throw new Error('Video model zatím není napojen.');
  }

  return { isConfigured, createAvatar, animate };
})();
