/**
 * AI me — UI vrstva (vanilla JS, bez build kroku).
 *
 * Záložky: Přehled (karty oblastí s checklistem), Základní údaje (formulář), Chat (mock).
 * Data: localStorage přes AIMe.storage. Žádná síťová volání.
 */
(function () {
  'use strict';

  const { AREAS, METHOD_LABELS, CHAT_PROMPTS, storage, llm, profile } = window.AIMe;

  const STYLE_TARGET_MESSAGES = 300;
  const STYLE_TARGET_WORDS = 10000;

  // ---------- Pomocné funkce ----------

  /** Vytvoří element; text se vkládá přes textContent (bezpečné vůči XSS). */
  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (k === 'class') node.className = v;
      else if (k === 'text') node.textContent = v;
      else node.setAttribute(k, v);
    });
    (children || []).forEach((c) => c && node.appendChild(c));
    return node;
  }

  const countWords = (text) => (text.trim().match(/\S+/g) || []).length;
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const formatTime = (iso) =>
    new Date(iso).toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });

  // ---------- Záložky ----------

  function setupTabs() {
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
          document.getElementById('tab-' + t.dataset.tab).hidden = !active;
        });
        if (tab.dataset.tab === 'prehled') renderAreas();
        if (tab.dataset.tab === 'chat') {
          scrollChatToEnd();
          document.getElementById('chat-input').focus();
        }
      });
    });
  }

  // ---------- Přehled oblastí ----------

  function getChecklist() {
    return storage.get('checklist', {});
  }

  function chatStats() {
    const msgs = storage.get('chat', []).filter((m) => m.role === 'user' && m.mode === 'collect');
    return {
      messages: msgs.length,
      words: msgs.reduce((sum, m) => sum + countWords(m.text), 0),
      topics: new Set(msgs.map((m) => m.topic).filter(Boolean)).size,
    };
  }

  function renderAreas() {
    const container = document.getElementById('areas');
    const checklist = getChecklist();
    container.replaceChildren();

    let total = 0;
    let done = 0;

    AREAS.forEach((area) => {
      const state = checklist[area.id] || [];
      const areaDone = area.tasks.filter((_, i) => state[i]).length;
      total += area.tasks.length;
      done += areaDone;

      const badges = el('div', { class: 'badges' }, [
        ...area.methods.map((m) => el('span', { class: 'badge', text: METHOD_LABELS[m] })),
        el('span', { class: 'badge time', text: area.time }),
        area.required ? el('span', { class: 'badge required', text: 'Povinné' }) : null,
      ]);

      const meta = el('dl', { class: 'meta' }, [
        el('dt', { text: 'Proč' }), el('dd', { text: area.why }),
        el('dt', { text: 'Minimum' }), el('dd', { text: area.minimum }),
        el('dt', { text: 'Formát' }), el('dd', { text: area.format }),
      ]);

      const list = el('ul', { class: 'checklist' });
      area.tasks.forEach((task, i) => {
        const input = el('input', { type: 'checkbox' });
        input.checked = !!state[i];
        input.addEventListener('change', () => toggleTask(area.id, i, input.checked));
        list.appendChild(el('li', {}, [el('label', {}, [input, el('span', { text: task })])]));
      });

      let note = null;
      if (area.id === 'styl') {
        const s = chatStats();
        note = el('p', {
          class: 'card-note',
          text: `V chatu nasbíráno: ${s.messages}/${STYLE_TARGET_MESSAGES} zpráv, ${s.words}/${STYLE_TARGET_WORDS} slov, ${s.topics} témat.`,
        });
      }

      const card = el('article', { class: 'card' + (areaDone === area.tasks.length ? ' done' : '') }, [
        el('div', { class: 'card-head' }, [
          el('h3', { text: area.title }),
          el('span', { class: 'card-count', text: `${areaDone}/${area.tasks.length}` }),
        ]),
        el('p', { text: area.what }),
        badges,
        meta,
        note,
        list,
      ]);
      container.appendChild(card);
    });

    const pct = total ? Math.round((done / total) * 100) : 0;
    document.getElementById('progress-text').textContent = pct + ' %';
    document.getElementById('progress-bar').style.width = pct + '%';
  }

  function toggleTask(areaId, index, checked) {
    const checklist = getChecklist();
    const state = checklist[areaId] || [];
    state[index] = checked;
    checklist[areaId] = state;
    storage.set('checklist', checklist);
    renderAreas();
  }

  // ---------- Základní údaje ----------

  function setupProfileForm() {
    const form = document.getElementById('profile-form');
    const status = document.getElementById('profile-status');
    const saved = storage.get('profile', {});

    Array.from(form.elements).forEach((field) => {
      if (field.name && saved[field.name] !== undefined) field.value = saved[field.name];
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = {};
      new FormData(form).forEach((value, key) => {
        data[key] = String(value).trim();
      });
      data.updatedAt = new Date().toISOString();
      status.textContent = storage.set('profile', data) ? 'Uloženo ✓' : 'Uložení selhalo';
      setTimeout(() => (status.textContent = ''), 2500);
    });

    document.getElementById('export-btn').addEventListener('click', () => {
      // Stažení souboru vzniká lokálně z Blobu — žádné síťové volání.
      const blob = new Blob([JSON.stringify(profile.buildExport(), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = el('a', { href: url, download: `ai-me-export-${new Date().toISOString().slice(0, 10)}.json` });
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });

    document.getElementById('clear-btn').addEventListener('click', () => {
      if (!confirm('Opravdu smazat všechna data AI me z tohoto prohlížeče? Nelze vrátit.')) return;
      storage.clearAll();
      form.reset();
      renderAreas();
      renderChat();
      ensurePrompt();
    });
  }

  // ---------- Chat ----------

  function currentMode() {
    return document.querySelector('input[name="mode"]:checked').value;
  }

  function getChat() {
    return storage.get('chat', []);
  }

  function addMessage(msg) {
    const chat = getChat();
    chat.push({ id: newId(), timestamp: new Date().toISOString(), ...msg });
    storage.set('chat', chat);
    renderChat();
  }

  /** Vybere otázku s nejméně pokrytým tématem (aby se sbíral styl na co nejvíc témat). */
  function pickPrompt(excludeTopic) {
    const counts = {};
    getChat()
      .filter((m) => m.role === 'user' && m.mode === 'collect')
      .forEach((m) => (counts[m.topic] = (counts[m.topic] || 0) + 1));
    const candidates = CHAT_PROMPTS.filter((p) => p.topic !== excludeTopic);
    const min = Math.min(...candidates.map((p) => counts[p.topic] || 0));
    const least = candidates.filter((p) => (counts[p.topic] || 0) === min);
    return least[Math.floor(Math.random() * least.length)];
  }

  function lastPrompt() {
    return getChat().filter((m) => m.role === 'app').pop();
  }

  function askNewPrompt() {
    const last = lastPrompt();
    const prompt = pickPrompt(last && last.topic);
    addMessage({ role: 'app', mode: 'collect', topic: prompt.topic, text: prompt.text });
  }

  /** V režimu sběru zajistí, že poslední zprávou v logu je otázka nebo odpověď na ni. */
  function ensurePrompt() {
    if (currentMode() === 'collect' && !lastPrompt()) askNewPrompt();
  }

  function renderChat() {
    const log = document.getElementById('chat-log');
    const chat = getChat();
    log.replaceChildren();

    if (!chat.length) {
      log.appendChild(el('p', { class: 'chat-empty', text: 'Zatím žádné zprávy.' }));
    }

    const authorLabel = { user: 'Ty', app: 'AI me (otázka)', twin: 'Dvojče (mock)' };
    chat.forEach((m) => {
      const meta = [authorLabel[m.role], m.topic ? '#' + m.topic : '', formatTime(m.timestamp)]
        .filter(Boolean)
        .join(' · ');
      log.appendChild(
        el('div', { class: 'msg ' + m.role }, [
          document.createTextNode(m.text),
          el('span', { class: 'msg-meta', text: meta }),
        ])
      );
    });

    const s = chatStats();
    const stats = document.getElementById('chat-stats');
    stats.replaceChildren(
      statEl('Zprávy', `${s.messages} / ${STYLE_TARGET_MESSAGES}`),
      statEl('Slova', `${s.words} / ${STYLE_TARGET_WORDS}`),
      statEl('Témata', `${s.topics} / ${CHAT_PROMPTS.length}`)
    );
    scrollChatToEnd();
  }

  function statEl(label, value) {
    return el('span', { class: 'stat' }, [document.createTextNode(label + ': '), el('strong', { text: value })]);
  }

  function scrollChatToEnd() {
    const log = document.getElementById('chat-log');
    log.scrollTop = log.scrollHeight;
  }

  function updateChatHint() {
    const hint = document.getElementById('chat-hint');
    const next = document.getElementById('next-prompt');
    if (currentMode() === 'collect') {
      hint.textContent =
        'Odpovídej na otázky tak, jak bys psal/a kamarádovi — se zkratkami, emoji i překlepy. Zprávy slouží jako ukázky tvého stylu.';
      next.hidden = false;
    } else {
      hint.textContent =
        'Testovací režim: odpovědi „dvojčete“ jsou zatím jen zástupné (AI není napojená). Tyto zprávy se nepočítají do ukázek stylu.';
      next.hidden = true;
    }
  }

  async function sendMessage(text) {
    const mode = currentMode();
    if (mode === 'collect') {
      const prompt = lastPrompt();
      addMessage({ role: 'user', mode, topic: prompt ? prompt.topic : null, text });
      return;
    }

    // Režim test: zavolá LLM službu (teď mock). Tady se později napojí skutečný model.
    const history = getChat().filter((m) => m.mode === 'test').map((m) => ({ role: m.role, text: m.text }));
    addMessage({ role: 'user', mode, text });
    try {
      const reply = await llm.generateReply({
        systemPrompt: profile.buildPersonaPrompt(),
        styleSamples: profile.getStyleSamples(50),
        history,
        message: text,
      });
      addMessage({ role: 'twin', mode, text: reply.text });
    } catch (err) {
      addMessage({ role: 'twin', mode, text: 'Chyba: ' + err.message });
    }
  }

  function setupChat() {
    const form = document.getElementById('chat-form');
    const input = document.getElementById('chat-input');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      input.value = '';
      sendMessage(text);
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        form.requestSubmit();
      }
    });

    document.getElementById('next-prompt').addEventListener('click', askNewPrompt);

    document.getElementById('clear-chat').addEventListener('click', () => {
      if (!confirm('Vymazat celý chat včetně nasbíraných ukázek stylu?')) return;
      storage.remove('chat');
      renderChat();
      ensurePrompt();
    });

    document.querySelectorAll('input[name="mode"]').forEach((radio) =>
      radio.addEventListener('change', () => {
        updateChatHint();
        ensurePrompt();
        input.focus();
      })
    );

    updateChatHint();
    renderChat();
    ensurePrompt();
  }

  // ---------- Start ----------

  document.addEventListener('DOMContentLoaded', () => {
    setupTabs();
    setupProfileForm();
    setupChat();
    renderAreas();
  });
})();
