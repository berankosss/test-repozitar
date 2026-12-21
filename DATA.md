# DATA.md — Jaká data potřebujeme pro syntézu člověka

Tento dokument popisuje **všechna data**, která o uživateli potřebujeme, aby z nich AI mohla
sestavit jeho digitální syntézu („AI me“): jak píše, co si myslí, co prožil, jak zní,
jak vypadá a co nikdy nesmí říct ani udělat.

> Seznam oblastí je ve webové aplikaci zrcadlený v souboru `src/data/areas.js`.
> Když měníte tento dokument, upravte i ten soubor (a naopak).

## Souhrnná tabulka

| # | Oblast | Co přesně | Proč to potřebujeme | Jak to získáme | Minimální množství | Formát |
|---|--------|-----------|---------------------|----------------|--------------------|--------|
| 1 | **Psaný styl a slovní zásoba** | Vlastní zprávy na běžná témata (práce, jídlo, plány, stížnosti, vtipy), délka vět, interpunkce, emoji, oslovení, oblíbená slova a fráze, překlepy, spisovná vs. hovorová čeština | Jádro „jak zním v textu“ — LLM podle ukázek napodobí styl (few-shot / doladění modelu) | **Chat** (řízený rozhovor v aplikaci) + volitelně **nahrání** exportu vlastních konverzací | 300 vlastních zpráv nebo ~10 000 slov; ideálně z ≥ 15 různých témat | JSON: `{ id, role, text, topic, timestamp }` |
| 2 | **Osobnost a názory** | Osobnostní profil (Big Five), hodnoty, postoje k ~30 tématům, humor, jak reaguje na konflikt, kritiku, pochvalu | Aby AI reagovala konzistentně s tím, *co si člověk myslí*, nejen *jak to píše* | **Dotazník** (škály 1–5) + **chat** (otevřené otázky na názory) | 50 položek osobnostního dotazníku + 30 názorových otázek | JSON: skóre škál + volné textové odpovědi |
| 3 | **Životní příběh a vzpomínky** | Časová osa (místa, školy, práce, zlomové události), 20–30 konkrétních vzpomínek s detaily a emocemi | Paměť syntézy — aby uměla odpovědět „pamatuješ, jak…?“ a nevymýšlela si | **Chat** (řízený rozhovor po kapitolách života) nebo **nahrávka** (vyprávění → přepis) | Časová osa s ≥ 10 milníky + 20 vzpomínek | JSON časové osy + Markdown/text vzpomínek (přepis z audia) |
| 4 | **Vztahy a lidé** | 10–30 klíčových lidí: přezdívka, vztah, jak o nich mluví, společné historky, co o nich *nesdílet* | Aby AI věděla, kdo je kdo, a mluvila o lidech jako uživatel (a chránila jejich soukromí) | **Dotazník** (karta na osobu) + **chat** (doplňující otázky) | 10 osob, u každé ≥ 3 věty | JSON: `{ alias, relation, tone, stories[], doNotShare[] }` |
| 5 | **Hlas** | Čistá řeč: čtený text, spontánní vyprávění, různé emoce (radost, klid, rozčilení), smích, typické citoslovce | Klonování hlasu (TTS), aby syntéza mluvila hlasem uživatele | **Nahrávka** (v aplikaci, s předlohou textu) | 3 min čisté řeči pro základní klon; 30–60 min pro kvalitní klon | WAV, 44,1/48 kHz, 16 bit, mono, bez hudby a šumu |
| 6 | **Vzhled** | Fotky obličeje z různých úhlů (zepředu, ¾, profil), různé osvětlení a výrazy; celá postava; typické oblečení | Generování obrazu/avatara podobného uživateli (image model, LoRA / reference) | **Nahrání** fotek (s průvodcem, jaké záběry chybí) | 20 fotek obličeje + 5 fotek postavy | JPEG/PNG, min. 1024 px na kratší straně, jen jedna osoba, bez filtrů |
| 7 | **Mimika a gesta** | Video mluvení do kamery: výrazy, pohyb hlavy, mrkání, gesta rukou, typické grimasy | Animace avatara (talking head / video model), aby se hýbal jako uživatel | **Nahrávka** videa (v aplikaci, se scénářem) | 3–5 min souvislého videa + 6 krátkých klipů emocí (5–10 s) | MP4 (H.264), 1080p, 25–30 fps, obličej v záběru, stálé světlo |
| 8 | **Denní rutina a zvyky** | Typický pracovní den a víkend, spánek, jídlo, sport, koníčky, oblíbená místa, zvyky a rituály | Realistické odpovědi typu „co dneska děláš?“ a kontext pro plánování | **Dotazník** + krátký **deník** po dobu 7 dní | Popis 1 všedního dne + 1 víkendu + 7 deníkových záznamů | JSON: časové bloky `{ from, to, activity }` + text |
| 9 | **Znalosti a dovednosti** | Profese, obory s úrovní 1–5, jazyky, oblíbená témata, *co neví* (a přizná to), ukázky odborného textu | Aby AI odpovídala na úrovni uživatele — ani chytřeji, ani hloupěji | **Dotazník** (seznam oblastí + úroveň) + **nahrání** ukázek (e-maily, texty, poznámky) | 10 oblastí s úrovní + 3 ukázky odborného textu | JSON `{ domain, level, notes }` + TXT/MD/PDF |
| 10 | **Hranice a soukromí** | Zakázaná témata, informace, které se nikdy nesdílí (adresa, zdraví, finance, hesla), lidé, o kterých se nemluví, kdo smí se syntézou mluvit, souhlasy s použitím hlasu a podoby | Bezpečnost: AI nesmí uživatele poškodit, vydávat se za něj bez vědomí druhé strany ani prozradit citlivé údaje | **Dotazník** (povinný, před aktivací syntézy) | Vyplněný celý dotazník + výslovné souhlasy | JSON politika: `{ forbiddenTopics[], neverShare[], allowedAudiences[], consents{} }` |

## Způsob sběru a odhad času uživatele

### 1. Psaný styl a slovní zásoba — ~2,5 h (rozloženo)
- **Sběr:** V aplikaci běží „řízený chat“: aplikace pokládá otázky na běžná témata
  („Co jsi měl/a dneska k obědu?“, „Na co ses naposledy naštval/a?“) a uživatel odpovídá
  tak, jak by psal kamarádovi. Doporučeno 15 sezení po 10 minutách, každé s jiným tématem.
- **Zrychlení:** Import exportu vlastních konverzací (např. z chatovací aplikace) — do
  modelu jdou **jen zprávy uživatele**, zprávy ostatních se při importu zahodí. Cca 10 min.
- **Tip:** Uživatele vybízet, ať nepíše „hezky“ — chceme jeho skutečný styl včetně zkratek.

### 2. Osobnost a názory — ~45 min
- **Sběr:** Volně dostupný osobnostní dotazník (např. IPIP Big Five, 50 položek, ~10 min)
  + 30 názorových otázek v chatu (práce, peníze, rodina, technologie, humor…), ~35 min.
- Odpovědi „nevím / nechci odpovídat“ jsou platné a AI je musí respektovat.

### 3. Životní příběh a vzpomínky — ~2–3 h (4–6 sezení)
- **Sběr:** Rozhovor po kapitolách: dětství → škola → dospívání → práce → vztahy →
  současnost. U každé kapitoly 3–5 vzpomínek (kdo, kde, kdy, co se stalo, jak to uživatel prožíval).
- Pro mnoho lidí je přirozenější vyprávět nahlas → nahrávka + automatický přepis,
  který pak uživatel zkontroluje.

### 4. Vztahy a lidé — ~45 min
- **Sběr:** Karta pro každou osobu (přezdívka místo celého jména, vztah, jak ji oslovuje,
  2–3 historky, co o ní nikdy neříkat).
- **Pozor:** Jde o data třetích osob — sbírat jen nezbytné minimum, nepoužívat jejich fotky ani hlas.

### 5. Hlas — ~1 h
- **Sběr:** Nahrávání v aplikaci: 1) čtení předložených vět pokrývajících všechny hlásky
  češtiny (~15 min), 2) volné vyprávění na zadaná témata (~20 min), 3) krátké emoční
  věty a smích (~10 min). Kontrola hlasitosti a šumu před uložením.
- Doporučení: tichá místnost, kvalitní mikrofon / sluchátka s mikrofonem, 20–30 cm od úst.

### 6. Vzhled — ~30 min
- **Sběr:** Průvodce focením se seznamem záběrů (zepředu, ¾ vlevo/vpravo, profil,
  úsměv, vážný výraz, s brýlemi/bez, venku/uvnitř, celá postava). Aplikace ukazuje,
  které záběry ještě chybí. Lze nahrát i existující fotky.

### 7. Mimika a gesta — ~30 min
- **Sběr:** Nahrání videa se scénářem: 3–5 min mluvení do kamery na volné téma
  + 6 krátkých klipů (radost, překvapení, smutek, zamyšlení, smích, nesouhlas).
  Telefon na stativu, obličej uprostřed záběru, světlo zepředu.

### 8. Denní rutina a zvyky — ~1 h (z toho 35 min během týdne)
- **Sběr:** Dotazník „můj typický den“ (~25 min) + 7denní mini-deník (večer 5 min:
  co jsem dnes dělal/a, s kým, co mě potěšilo/naštvalo). Deník zároveň dodává další
  ukázky psaného stylu.

### 9. Znalosti a dovednosti — ~40 min
- **Sběr:** Výběr oblastí ze seznamu + vlastní, úroveň 1–5, poznámka. Nahrání 3 ukázek
  vlastního odborného textu (pracovní e-mail, poznámky, článek). Otázka „Na co se tě
  lidé často ptají?“ a „Čemu vůbec nerozumíš?“.

### 10. Hranice a soukromí — ~30 min (povinné)
- **Sběr:** Povinný dotazník před aktivací jakékoli generativní funkce:
  - zakázaná témata a citlivé informace (adresa, zdraví, finance, politika…),
  - lidé, o kterých se nemluví,
  - kdo smí se syntézou mluvit (jen já / rodina / veřejnost),
  - zda smí syntéza mluvit hlasem a ukazovat podobu uživatele (zvlášť pro každé),
  - **pevné pravidlo:** syntéza se vždy na požádání přizná, že je AI, a nikdy nepodepisuje,
    neplatí ani nic neslibuje jménem uživatele.
- Uživatel může kdykoli vše smazat (právo na výmaz).

## Celkový odhad času

| Fáze | Oblasti | Čas uživatele |
|------|---------|---------------|
| **MVP — textové dvojče** | 1, 2, 10 | ~3,5–4 h |
| **Rozšíření — paměť a kontext** | 3, 4, 8, 9 | ~4,5–5,5 h |
| **Hlas a vzhled** | 5, 6, 7 | ~2 h |
| **Celkem** | | **~10–11 h**, ideálně rozložených do 2–3 týdnů |

## Právní a etické poznámky

- Fotky obličeje, hlas a video jsou **biometrické údaje** — podle GDPR (čl. 9) zvláštní
  kategorie osobních údajů. Potřebujeme výslovný souhlas, šifrované uložení a možnost výmazu.
- Syntézu lze vytvořit **jen ze sebe sama** — aplikace nesmí umožnit nahrát cizí podobu nebo hlas.
- Vygenerovaný obsah (hlas, obraz, video) by měl být označen jako AI (vodoznak / metadata).
- V aktuálním základu se vše ukládá jen lokálně v prohlížeči (`localStorage`), nic se neodesílá.
