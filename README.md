# CIN & LLPIN Checker

A simple web tool to check and decode Indian **CINs** (Corporate Identity Numbers) and **LLPINs** (LLP Identification Numbers). Built for CAs, lawyers, and founders.

- **Live site:** https://sarthakrr.github.io/cin-checker/
- **Repo:** https://github.com/sarthakrr/cin-checker

## What it does

Paste a list of CINs or LLPINs (one per line) and it tells you:
- Whether each one is valid or invalid (and exactly what's wrong if it's invalid)
- Company or LLP
- Listed or unlisted
- State / UT of registration
- Year of incorporation
- Company type (Public, Private, OPC, Government, Section 8, LLP, etc.)

Everything runs in the browser. Nothing is sent to a server, and you can filter by Valid/Invalid or export the results as a CSV.

## How it works

```mermaid
flowchart TD
    A["Paste CINs / LLPINs"] --> B["app.js reads textarea"]
    B --> C["parser.js: parseBatch()"]
    C --> D{"Empty?"}
    D -- Yes --> E["Show format guide"]
    D -- No --> F["Split lines & parseIdentifier()"]
    F --> G{"Has '-' or starts\nwith 3 letters?"}
    G -- Yes --> H["parseLLPIN()"]
    G -- No --> I["parseCIN()"]
    H --> J["Render table (desktop) / cards (mobile)"]
    I --> J
```

## CIN & LLPIN format

**CIN (21 characters)** — e.g. `L17110MH1973PLC019786`
```text
L   17110   MH   1973   PLC   019786
│     │      │     │     │       └─ 6-digit ROC registration number
│     │      │     │     └───────── Company type (PLC, PTC, OPC, GOI, ...)
│     │      │     └─────────────── Year of incorporation
│     │      └───────────────────── State / UT code (MH = Maharashtra)
│     └──────────────────────────── 5-digit industry code
└────────────────────────────────── L = Listed, U = Unlisted
```

**LLPIN (8 characters)** — e.g. `AAA-1234`
```text
AAA  -  1234
 │   │    └─ 4-digit registration number
 │   └────── Hyphen
 └────────── 3 uppercase letters
```
*(LLPs are always unlisted; state and year aren't encoded in the LLPIN.)*

## Files

- `index.html` — page layout and format reference
- `styles.css` — styling and mobile card layout
- `parser.js` — CIN/LLPIN validation and decoding
- `app.js` — live updates, filtering, and CSV export
- `tests/parser.test.mjs` — unit tests
- `ai-chats/chat.md` — exported AI chat history

## Running locally

```bash
python3 -m http.server 8000
```

Run tests:
```bash
node --test tests/parser.test.mjs
```
