/**
 * Obrazová služba — vzhled uživatele z fotek (avatar, generované obrázky).
 *
 * ZATÍM MOCK: žádná síťová volání, žádné API klíče.
 *
 * === Kde se napojí image model ===
 * 1. Nahrání fotek: <input type="file" accept="image/*" multiple> → kontrola
 *    rozlišení (≥ 1024 px), detekce právě jednoho obličeje → upload na backend.
 * 2. trainIdentity(): backend z fotek vytvoří identitu (např. LoRA nebo
 *    referenční embedding obličeje) a vrátí `identityId`. Před tím ověří
 *    souhlas consents.likeness === true.
 * 3. generate(): backend vygeneruje obrázek s `identityId` podle promptu.
 * 4. Ochrana: povolit jen vlastní podobu uživatele, výstupy označovat jako AI.
 *
 * Požadavky na vstup viz DATA.md, oblast 6 (Vzhled).
 */
window.AIMe = window.AIMe || {};

window.AIMe.image = (function () {
  function isConfigured() {
    return false;
  }

  /** @param {File[]} photos @returns {Promise<{ identityId: string }>} */
  async function trainIdentity(photos) {
    // TODO: POST {apiBaseUrl}/image/identity (multipart)
    throw new Error('Image model zatím není napojen.');
  }

  /** @param {string} identityId @param {string} prompt @returns {Promise<{ imageUrl: string }>} */
  async function generate(identityId, prompt) {
    // TODO: POST {apiBaseUrl}/image/generate
    throw new Error('Image model zatím není napojen.');
  }

  return { isConfigured, trainIdentity, generate };
})();
