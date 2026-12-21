/**
 * Profil — skládá nasbíraná data do podoby, kterou spotřebují AI služby.
 *
 * - buildExport()        → kompletní JSON všech dat (záloha / budoucí upload na backend)
 * - buildPersonaPrompt() → text systémového promptu pro LLM (src/services/llm.js)
 * - getStyleSamples()    → ukázky psaného stylu (few-shot pro LLM)
 *
 * Až přibudou dotazníky (osobnost, vztahy, hranice…), doplňte je sem.
 */
window.AIMe = window.AIMe || {};

window.AIMe.profile = (function () {
  const store = () => window.AIMe.storage;

  function getStyleSamples(limit) {
    const msgs = store().get('chat', []).filter((m) => m.role === 'user' && m.mode !== 'test');
    return msgs.slice(-(limit || 50)).map((m) => m.text);
  }

  function buildPersonaPrompt() {
    const p = store().get('profile', {});
    const lines = [
      'Jsi digitální syntéza skutečného člověka. Mluv jeho stylem a v první osobě.',
      'Pokud se tě někdo zeptá, zda jsi AI, vždy pravdivě odpověz, že ano.',
      '',
      'Základní údaje:',
    ];
    const fields = {
      name: 'Jméno', nickname: 'Přezdívka', birthYear: 'Rok narození', city: 'Bydliště',
      occupation: 'Povolání', languages: 'Jazyky', address: 'Oslovování', about: 'O mně',
      interests: 'Zájmy',
    };
    Object.entries(fields).forEach(([key, label]) => {
      if (p[key]) lines.push('- ' + label + ': ' + p[key]);
    });
    // TODO: osobnost, vzpomínky (RAG), vztahy, rutina, znalosti.
    // TODO: hranice — zakázaná témata a citlivé údaje (vynucovat i na backendu).
    return lines.join('\n');
  }

  function buildExport() {
    return {
      app: 'ai-me',
      schemaVersion: window.AIMe.config.schemaVersion,
      exportedAt: new Date().toISOString(),
      profile: store().get('profile', {}),
      checklist: store().get('checklist', {}),
      chat: store().get('chat', []),
    };
  }

  return { getStyleSamples, buildPersonaPrompt, buildExport };
})();
