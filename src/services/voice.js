/**
 * Hlasová služba — klonování hlasu a převod textu na řeč (TTS).
 *
 * ZATÍM MOCK: žádná síťová volání, žádné API klíče.
 *
 * === Kde se napojí voice cloning ===
 * 1. Nahrávání v prohlížeči: MediaRecorder API → WAV/WebM → kontrola šumu
 *    a hlasitosti → upload na backend (NE do localStorage, je na to moc velké).
 * 2. createVoice(): backend pošle nahrávky poskytovateli voice cloningu
 *    a vrátí `voiceId`. Před tím ověří souhlas z oblasti „Hranice a soukromí“
 *    (consents.voice === true).
 * 3. speak(): backend zavolá TTS s `voiceId` a vrátí audio (URL / stream).
 * 4. Generované audio označovat jako AI (metadata / vodoznak).
 *
 * Požadavky na vstup viz DATA.md, oblast 5 (Hlas).
 */
window.AIMe = window.AIMe || {};

window.AIMe.voice = (function () {
  function isConfigured() {
    return false;
  }

  /** @param {Blob[]} recordings @returns {Promise<{ voiceId: string }>} */
  async function createVoice(recordings) {
    // TODO: POST {apiBaseUrl}/voice/clone (multipart)
    throw new Error('Voice cloning zatím není napojen.');
  }

  /** @param {string} voiceId @param {string} text @returns {Promise<{ audioUrl: string }>} */
  async function speak(voiceId, text) {
    // TODO: POST {apiBaseUrl}/voice/tts
    throw new Error('TTS zatím není napojen.');
  }

  return { isConfigured, createVoice, speak };
})();
