# CIN & LLPIN Checker

A clean, browser-based tool to validate and decode Indian **Corporate Identity Numbers (CIN)** and **LLP Identification Numbers (LLPIN)**, built for CAs, lawyers, and founders.

**Live Demo:** https://sarthakrr.github.io/cin-checker/

## What it does
Paste one or more CINs or LLPINs (one per line) and get an instant breakdown for each:
- **Valid or Invalid** — with exact, human-readable error messages (wrong length, invalid state/UT code, out-of-range year, unrecognized company type, or missing hyphen in LLPIN)
- **Entity** — Company or LLP
- **Listing Status** — Listed or Unlisted
- **State / UT** — Decoded from the 2-letter ROC state code
- **Year of Incorporation** — 4-digit year
- **Company Type** — Public Limited, Private Limited, One Person Company (OPC), Government Company, Section 8, LLP, etc.

## Features
- Live parsing as you type or paste (runs 100% in the browser, no data uploaded)
- **All / Valid / Invalid** filter tabs
- **Export CSV** for bulk lists
- Responsive layout: table view on desktop/laptop, card view on mobile
- Handles empty states (shows format reference) and very long lists (500+ entries)

## Project Structure
- `index.html` — Page structure and format reference
- `styles.css` — Editorial, warm-paper UI styling and responsive layout
- `parser.js` — CIN (21-char) and LLPIN (`AAA-1234`) validation and decoding logic
- `app.js` — UI state, filtering, and CSV export
- `tests/parser.test.mjs` — Unit tests using Node's built-in test runner

## Running Tests
```bash
node --test tests/parser.test.mjs
```
