# server/ — budoucí backend (zatím prázdné)

Sem přijde backend, přes který bude frontend volat AI služby. **API klíče patří sem,
nikdy do frontendu** (`src/`), protože kód v prohlížeči je veřejný.

## Plánované endpointy

| Endpoint | Volá ho | Účel |
|----------|---------|------|
| `POST /llm/reply` | `src/services/llm.js` | Odpověď dvojčete (persona prompt + ukázky stylu + historie) |
| `POST /voice/clone` | `src/services/voice.js` | Vytvoření hlasového klonu z nahrávek |
| `POST /voice/tts` | `src/services/voice.js` | Převod textu na řeč klonovaným hlasem |
| `POST /image/identity` | `src/services/image.js` | Vytvoření identity (podoby) z fotek |
| `POST /image/generate` | `src/services/image.js` | Generování obrázku s podobou uživatele |
| `POST /video/avatar` | `src/services/video.js` | Vytvoření mluvícího avatara z videa |
| `POST /video/animate` | `src/services/video.js` | Animace avatara podle audia (lip-sync) |
| `POST /profile/sync` | `src/services/storage.js` | Synchronizace dat profilu (místo localStorage) |

## Povinnosti backendu

- Autentizace uživatele — každý smí pracovat jen se svými daty.
- Kontrola souhlasů (oblast „Hranice a soukromí“) **před** voláním hlasu, obrazu a videa.
- Vynucení hranic i na výstupu LLM (nejen v promptu).
- Šifrované uložení biometrických dat (hlas, fotky, video), možnost úplného výmazu.
- Označení generovaného obsahu jako AI.

Proměnné prostředí: viz `.env.example` (skutečný `.env` je v `.gitignore`).
