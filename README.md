# SleepTrack

Backend webové aplikace pro vedení deníku spánku. Umožňuje zaznamenat každý den,
kdy a jak dlouho jste spali, a ohodnotit kvalitu spánku pomocí předdefinovaných kategorií.

> Domácí úkol BCAA — Architektura cloudových aplikací (Unicorn University).

## Technologie

- **Node.js** + **Express.js** — HTTP server
- **AJV** + **ajv-formats** — validace vstupů (JSON Schema)
- **CORS** — povolení volání z React frontendu
- **nodemon** — auto-reload při vývoji
- **Úložiště**: souborový systém (každý záznam spánku = 1 JSON soubor)

## Spuštění

```bash
cd server
npm install
npm run dev    # auto-reload (nodemon)
# nebo
npm start      # bez auto-reloadu
```

Server poběží na `http://localhost:8888`.

## Architektura

Aplikace je rozdělena do tří vrstev:

```
HTTP request
    ↓
[Controller]   server/controller/*.js      ← Express routy, mapují URL → ABL
    ↓
[ABL]          server/abl/<entita>/*.js    ← validace + use-case logika
    ↓
[DAO]          server/dao/*.js             ← přístup k datům
    ↓
[Storage]      server/dao/storage/         ← {id}.json soubory
```

### Adresářová struktura

```
server/
├── app.js
├── package.json
├── controller/
│   ├── category.js          Routy GET /category/*
│   └── sleepRecord.js       Routy /sleepRecord/*
├── abl/
│   ├── category/
│   │   ├── getAbl.js
│   │   └── listAbl.js
│   └── sleepRecord/
│       ├── createAbl.js
│       ├── getAbl.js
│       ├── listAbl.js
│       ├── updateAbl.js
│       └── deleteAbl.js
└── dao/
    ├── categories.js          Statický číselník kategorií
    ├── sleepRecord-dao.js     Čtení/zápis JSON souborů
    └── storage/
        └── sleepRecordList/   {id}.json soubory se záznamy
```

## Datové entity

### Kategorie (`category`)

Kategorie jsou předdefinovaný číselník kvality spánku. Nelze je vytvářet ani mazat.

| id (zkráceno) | name |
|---|---|
| `224786…` | Výborný |
| `22882c…` | Dobrý |
| `721687…` | Průměrný |
| `264036…` | Špatný |

### Záznam spánku (`sleepRecord`)

Reprezentuje jeden záznam spánku za konkrétní den.

| Atribut | Typ | Povinné | Popis |
|---|---|---|---|
| `id` | string | auto | Unikátní identifikátor (32 hex znaků) |
| `date` | string (YYYY-MM-DD) | ano | Datum spánku |
| `sleepStartTime` | string (ISO datetime) | ano | Čas usnutí |
| `sleepEndTime` | string (ISO datetime) | ano | Čas probuzení |
| `duration` | number (minuty) | auto | Automaticky dopočítáno |
| `categoryId` | string | ano | Reference na kategorii |
| `note` | string | ne | Volitelná poznámka |

### Vztah mezi entitami

```
Category 1 ─── N SleepRecord
```

Jedna kategorie může být přiřazena k mnoha záznamům. Referenční integrita je hlídána:
záznam spánku nelze vytvořit s `categoryId`, které neodpovídá žádné kategorii.

## API endpointy

Backend používá RPC styl (každý endpoint má vlastní URL).

### Kategorie — jen pro čtení

| Metoda | URL | Popis |
|---|---|---|
| `GET` | `/category/get?id=...` | Získat jednu kategorii |
| `GET` | `/category/list` | Seznam všech kategorií |

### Záznamy spánku — plný CRUD

| Metoda | URL | Popis |
|---|---|---|
| `POST` | `/sleepRecord/create` | Vytvořit záznam spánku |
| `GET` | `/sleepRecord/get?id=...` | Získat jeden záznam |
| `GET` | `/sleepRecord/list` | Seznam záznamů (volitelně `?categoryId=...`) |
| `POST` | `/sleepRecord/update` | Upravit záznam |
| `POST` | `/sleepRecord/delete` | Smazat záznam |

### Příklad — vytvoření záznamu

```bash
curl -X POST http://localhost:8888/sleepRecord/create \
  -H "Content-Type: application/json" \
  -d '{
    "date": "2026-05-02",
    "sleepStartTime": "2026-05-02T22:30:00.000Z",
    "sleepEndTime": "2026-05-03T06:30:00.000Z",
    "categoryId": "224786751f18d0a50c4b4ea56bc0153e",
    "note": "Klidná noc"
  }'
```

Odpověď (`duration` automaticky dopočítáno):

```json
{
  "date": "2026-05-02",
  "sleepStartTime": "2026-05-02T22:30:00.000Z",
  "sleepEndTime": "2026-05-03T06:30:00.000Z",
  "categoryId": "224786751f18d0a50c4b4ea56bc0153e",
  "note": "Klidná noc",
  "duration": 480,
  "id": "abdf4a3c1486acf0193e3e9f233f36eb"
}
```

## Chyby

Jednotný formát všech chybových odpovědí:

```json
{
  "code": "errorCode",
  "message": "Lidsky čitelný popis"
}
```

### Přehled chybových kódů

| HTTP | `code` | Kdy nastane |
|---|---|---|
| 400 | `dtoInIsNotValid` | Vstup neprošel JSON Schema validací |
| 400 | `categoryNotFound` | `categoryId` neodpovídá žádné kategorii |
| 400 | `invalidTimeRange` | `sleepEndTime` není po `sleepStartTime` |
| 404 | `sleepRecordNotFound` | Záznam s daným ID neexistuje |
| 404 | `endpointNotFound` | Volaný endpoint neexistuje |
| 500 | `unexpectedError` | Neočekávaná chyba serveru |

## DAO metody

### `categories.js` — statický číselník

| Metoda | Popis |
|---|---|
| `get(id)` | Vrátí kategorii nebo `null` |
| `list()` | Vrátí všechny 4 kategorie |

### `sleepRecord-dao.js`

| Metoda | Popis |
|---|---|
| `get(id)` | Vrátí záznam nebo `null` |
| `create(sleepRecord)` | Vytvoří záznam, vygeneruje `id` |
| `update(sleepRecord)` | Aktualizuje záznam, vrátí `null` pokud neexistuje |
| `remove(id)` | Smaže záznam |
| `list(filter)` | Vrátí záznamy od nejnovějšího, volitelně filtruje podle `categoryId` |
| `listByCategoryId(id)` | Záznamy patřící dané kategorii |
