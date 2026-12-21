/**
 * LLM služba — textová syntéza (chatovací styl, osobnost, paměť).
 *
 * ZATÍM MOCK: žádná síťová volání, žádné API klíče.
 *
 * === Kde se napojí skutečný LLM ===
 * 1. Backend (server/) vystaví endpoint např. POST {apiBaseUrl}/llm/reply
 *    a teprve on zavolá poskytovatele LLM se svým API klíčem.
 * 2. Tady v `generateReply` se místo mocku zavolá:
 *      fetch(config.apiBaseUrl + '/llm/reply', { method: 'POST', body: JSON.stringify(payload) })
 * 3. Vstup pro model sestaví src/pipeline/profile.js:
 *      - systemPrompt  = buildPersonaPrompt()  (základní údaje, osobnost, hranice)
 *      - styleSamples  = ukázky zpráv uživatele (few-shot)
 *      - history       = dosavadní konverzace
 * 4. Hranice (oblast „Hranice a soukromí“) se musí vynucovat i na backendu,
 *    nejen v promptu — např. kontrolou výstupu před vrácením.
 *
 * Později: retrieval nad vzpomínkami (RAG) a případně doladění modelu na stylu.
 */
window.AIMe = window.AIMe || {};

window.AIMe.llm = (function () {
  const cfg = () => window.AIMe.config;

  function isConfigured() {
    return cfg().providers.llm !== 'mock' && !!cfg().apiBaseUrl;
  }

  /**
   * Vygeneruje odpověď „digitálního dvojčete“.
   * @param {{ systemPrompt: string, styleSamples: string[], history: Array<{role:string,text:string}>, message: string }} payload
   * @returns {Promise<{ text: string, provider: string }>}
   */
  async function generateReply(payload) {
    if (!isConfigured()) {
      return {
        provider: 'mock',
        text:
          '[MOCK] AI zatím není napojená. Až bude, odpovím tvým stylem. ' +
          'Mám k dispozici ' + payload.styleSamples.length + ' ukázek tvých zpráv.',
      };
    }
    // TODO: volání backendu — viz komentář nahoře.
    throw new Error('LLM provider není implementován.');
  }

  return { isConfigured, generateReply };
})();
