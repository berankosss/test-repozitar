/**
 * Konfigurace aplikace.
 *
 * DŮLEŽITÉ: Sem NIKDY nepatří API klíče. Frontend běží v prohlížeči uživatele,
 * takže cokoli tady je, je veřejné. Klíče bude držet backend (viz server/README.md)
 * a frontend bude volat jen jeho endpointy na `apiBaseUrl`.
 */
window.AIMe = window.AIMe || {};

window.AIMe.config = {
  // Verze schématu dat v localStorage / exportu. Zvyšte při nekompatibilní změně.
  schemaVersion: 1,

  // URL budoucího backendu (proxy k AI službám). null = offline režim, žádná síťová volání.
  apiBaseUrl: null,

  // Který poskytovatel se použije pro jednotlivé schopnosti.
  // Zatím všude 'mock' — vrací zástupné odpovědi bez sítě.
  providers: {
    llm: 'mock',   // chatovací styl, osobnost, paměť  → src/services/llm.js
    voice: 'mock', // klonování hlasu, TTS              → src/services/voice.js
    image: 'mock', // generování podoby z fotek         → src/services/image.js
    video: 'mock', // mimika, talking head              → src/services/video.js
  },
};
