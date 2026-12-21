# AI me

**AI me** je aplikace, ve které si člověk vytvoří digitální syntézu sebe sama — „AI dvojče“,
které píše jeho stylem, zná jeho názory a vzpomínky, mluví jeho hlasem a vypadá jako on.

Tento repozitář je zatím **jen základ**: sběr a evidence dat, ze kterých se syntéza
později vytvoří. **Neobsahuje žádné skutečné AI generování, žádné API klíče a nedělá
žádná síťová volání.** Vše se ukládá jen lokálně v prohlížeči (`localStorage`).

## Co aplikace umí teď

- **Přehled** — 10 datových oblastí (podle [`DATA.md`](DATA.md)) jako karty s checklistem
  a celkovým průběhem.
- **Základní údaje** — formulář (jméno, přezdívka, bydliště, povolání, zájmy…),
  export všech dat do JSON a smazání všech dat.
- **Chat** — dva režimy:
  - *Sběr stylu*: aplikace pokládá otázky na běžná témata (z pevného seznamu, bez AI)
    a uživatel odpovídá tak, jak běžně píše. Zprávy jsou ukázky psaného stylu.
    Počítá se počet zpráv, slov a pokrytých témat.
  - *Test dvojčete (mock)*: zpráva projde budoucí cestou k LLM (`src/services/llm.js`),
    která zatím vrací jen zástupnou odpověď.

## Jak spustit

Není potřeba nic instalovat ani buildovat.

**Varianta A — otevřít soubor:** dvakrát klikněte na `index.html`.

**Varianta B — lokální server** (doporučeno, chová se jako budoucí nasazení):

```bash
python3 -m http.server 8000
# pak otevřete http://localhost:8000
```

Data jsou vázaná na prohlížeč a adresu (soubor vs. `localhost` mají oddělený `localStorage`).

## Architektura

```
ai-me/
├── index.html              # Struktura stránky, 3 záložky
├── styles.css              # Vzhled (světlý/tmavý režim podle systému)
├── app.js                  # UI logika: záložky, karty, formulář, chat
├── DATA.md                 # Jaká data o člověku potřebujeme a jak je získáme
├── src/
│   ├── config.js           # Konfigurace: providery (zatím 'mock'), apiBaseUrl = null
│   ├── data/
│   │   └── areas.js        # Oblasti dat (zrcadlí DATA.md) + otázky pro chat
│   ├── services/
│   │   ├── storage.js      # Obal nad localStorage (později sync se serverem)
│   │   ├── llm.js          # ⟶ LLM: chatovací styl, osobnost, paměť      [MOCK]
│   │   ├── voice.js        # ⟶ Voice cloning + TTS                        [STUB]
│   │   ├── image.js        # ⟶ Image model: podoba z fotek               [STUB]
│   │   └── video.js        # ⟶ Video model: mimika, talking head         [STUB]
│   └── pipeline/
│       └── profile.js      # Skládá data do vstupu pro AI (persona prompt, ukázky, export)
└── server/
    ├── README.md           # Plán backendu a endpointů (zatím bez kódu)
    └── .env.example        # Šablona proměnných pro API klíče (prázdná)
```

### Vrstvy a tok dat

```
 UI (app.js)
    │  ukládá / čte
    ▼
 storage.js ──► localStorage (teď)  ──►  server /profile/sync (později)
    │
    ▼
 pipeline/profile.js  ── persona prompt, ukázky stylu, export
    │
    ▼
 services/{llm,voice,image,video}.js ── teď mock/stub
    │                                    později fetch(config.apiBaseUrl + ...)
    ▼
 server/ (backend, drží API klíče) ──► poskytovatelé AI
```

- **Bez build kroku a bez modulů ES** — skripty se načítají klasickými `<script>` tagy
  a sdílí jmenný prostor `window.AIMe`, takže stránka funguje i z `file://`.
  Pořadí načítání je v `index.html` (config → data → služby → pipeline → app).
- **Žádné API klíče ve frontendu.** Až se AI napojí, frontend bude volat jen vlastní
  backend v `server/`, který klíče drží a vynucuje souhlasy a hranice.

### Jak napojit AI později

1. Vytvořit backend v `server/` s endpointy z `server/README.md`.
2. V `src/config.js` nastavit `apiBaseUrl` a provider (např. `llm: 'remote'`).
3. V příslušném souboru v `src/services/` nahradit `TODO` voláním `fetch` na backend
   (každý soubor má v hlavičce popsáno, kde a jak).
4. Rozšířit `src/pipeline/profile.js` o další oblasti (osobnost, vzpomínky, hranice…).
5. Velká data (audio, fotky, video) neukládat do `localStorage` — nahrávat přímo na server
   (nebo dočasně do IndexedDB).

## Soukromí

Aplikace pracuje s velmi citlivými a biometrickými údaji. Zásady (souhlasy, výmaz,
syntéza jen ze sebe sama, označování AI obsahu) jsou popsané na konci [`DATA.md`](DATA.md).
