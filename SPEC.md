# CMS Tools — Campaign Tracking Code Generator (Revamp)
## Build brief / context for Cursor

Paste this file into your repo (e.g. as `SPEC.md` or `.cursor/rules`) so Cursor has full
context, then prompt it to scaffold the app section by section.

---

## 1. What we're building

A web app that replaces an internal PHP tool used by a marketing/analytics team to generate
standardized campaign tracking codes for a bank's digital properties. There are three code
types — **ICID**, **LID**, **ECID** — each assembled from controlled-vocabulary segments.

**Two non-negotiables:**
1. Access is gated behind a **login page**.
2. **Every generated code must be unique** and persisted.

---

## 2. Tech stack (recommended — swap if the team already has a standard)

- **Next.js (App Router) + TypeScript** — single full-stack repo.
- **Tailwind CSS** for styling.
- **Prisma ORM + PostgreSQL** (SQLite is fine for local dev).
- **Auth.js (NextAuth)** with a credentials provider, or a simple session-cookie auth.
- Structure auth so it can later be swapped for **SSO / LDAP** without rewriting the app.

---

## 3. Authentication — REQUIRED (build this first)

- A dedicated **`/login`** page is the entry point. Any unauthenticated request to any other
  route redirects to `/login`.
- Email/username + password. Passwords **hashed** (bcrypt or argon2) — never plaintext.
- Session persists via an **httpOnly cookie**. Logout clears the session.
- The app header shows the logged-in user's name + a **Log out** link (the current tool shows
  `Ranjith Kumar D  |  log out` — match that pattern).
- **Roles (optional, structure for it):** `admin` (manage reference/vocabulary lists) vs
  `user` (generate codes). Start with a single role; leave room to expand.
- Seed **one admin user** so first login works.

---

## 4. Core feature — the generator

One page. A **code-type selector** at the top (ICID / LID / ECID). Selecting a type renders
that type's adaptive form. Shared fields (Country, Language, Product) render **identically**
across all three types — same label, same position.

**Must-haves:**
- **Live preview panel** — assembles the code in real time as fields are filled. Show the raw
  string *and* a labeled segment breakdown. Include a **Copy** button with a confirmation toast.
- **Cascading dropdowns** where required — for ICID, the **Sub-Product** options depend on the
  selected **Product**.
- **Validation** — mark required fields, block "Generate" until valid, and format-check inputs
  (URLs are real URLs; WMR follows its pattern).
- **On Generate** — apply the uniqueness rule (§6), persist, return the final code.
- **Distinct field states** — empty / filled / focused / error / disabled must look different.
  Do **NOT** reuse the old all-green fields (that was the main usability problem).
- **Responsive** layout.

---

## 5. Code formats

### ICID — fixed width, all 2-char segments + trailing 2-digit sequence  → **position-parseable**
```
[Country][Device][SourcePage][Location][Product][Language?][SubProduct][Sequence]
example: AEWMHPHBCBCC01   ("Home page Ultima card Banner update")
```
- `Language` is optional (older codes omit it). Optional `MMYY` stamp may follow.
- **Vocabularies (full — from ICID sheet):**
  - Country: UAE `AE`
  - Device: Desktop `WM`, Mobile `M`
  - Location (17): Header `HE`, Footer `FR`, Mega Menu `MM`, Left Nav `LN`, Right Nav `RN`,
    Top Nav `TN`, Top Banner `TB`, Flyout Banner `FB`, Content Area `CA`, Hero Banner `HB`,
    Slide Banner `SB`, Left Menu `LM`, Content Area Banner `CB`, Right Menu `RM`,
    Sticky Nav Footer `SF`, Social Items `SI`, Bottom Banner `BB`
  - Product: Citi Blue `CB`, Citi Gold `CG`, Citigold Private Client `CP`
  - Language: English `EN`, Arabic `AR`
  - Sub-Product (depends on Product):
    - Citi Blue → Banking `B`, Credit Cards `CC`, Insurance `IN`, Wealth Mgmt `WM`,
      Online Services `OS`, Corporate `CP`, Life & Money `LM`
    - Citi Gold → Advisory `AY`, Insights `IN`, Wealth Solutions `WS`, Your Team `YT`,
      Privileges & Offers `PO`, Refer a Friend `RF`
    - Citigold Private Client → Your Team `YT`, Advisory & Insights `AI`,
      Wealth Solutions `WS`, Privileges & Services `PS`

### LID — variable width  → **do NOT parse by position**
```
[Country][Language][Site][Global/Local][PageProduct][Location][Type=TL][TextContent][PageURL]
example anchors: SG · EN · CB · ... · TL
```
- `Global/Local` is **1 char** (`G`/`L`). `PageProduct` is **1–3 chars**. `TextContent` is a
  generated PascalCase string. `PageURL` is a dynamic 4-char code. WMR/CCR is validation, not
  part of the string.
- **Vocabularies (from LID sheet):**
  - Country (11): SG, IPB, TH, MY, ID, VN, PH, HK, AE, UK, BH
  - Language (8): English `EN`, Chinese `CN`, Japanese `JN`, Thai `TH`, Bahasa `BH`,
    Vietnamese `VN`, Arabic `AR`, Chinese-HK `ZH`
  - Site (5): Citi Blue `CB`, Citi Gold `CG`, CPC `CP`, Citi Business `CB`, Citi Mobile `CM`
  - Global/Local: Global `G`, Local `L`
  - **Page Product (~690 rows)** — import from `LID.xlsx`. **Needs a cleanup pass first**
    (dedupe codes, fill blanks, fix typos — see §8).
  - Location (19): HE, FO, MM, MP, LN, RN, TN, TB, CA, HB, SB, LM, LP, CB, RP, RM, SF, SI, BB
  - Type: Text Link `TL` (fixed)

### ECID — variable width
```
[Channel=EM][Network=OW][Medium][Country][ProductName][Promotion][Language][Campaign]
example: EMOWNAEREVENCO   ("Revolver Campaign update")
```
- `Channel` (`EM`) and `Network` (`OW`) are **fixed constants**. `Medium` and `Promotion` are
  **1 char**. WMR number (`W-2026-183`, i.e. `W-YYYY-NNN`) is metadata, not part of the string.
- **Vocabularies:** Country/Language reuse the shared tables. **Medium, ProductName,
  Promotion, Campaign option lists are STILL PENDING** — stub these dropdowns and load real
  values when the sheet is provided (see §10).

---

## 6. Uniqueness — the key requirement

**Every ICID, LID, and ECID must be unique.** Enforce this at the database level so it holds
no matter what the UI does.

**Storage layer (applies to all three):** all generated codes live in one `generated_codes`
table with a **UNIQUE constraint** that guarantees no duplicates.
- **Default: composite UNIQUE on `(type, code)`** — a code is unique *within its own type*
  (an ICID and an LID that happen to look alike are not treated as a collision).
- **Alternative: UNIQUE on `code` alone** — no two codes ever match across the whole table,
  regardless of type. Flip to this if the team wants globally-unique strings.
- Either way the constraint makes a duplicate physically impossible to store, even if two
  users generate at the same instant.

**Per-type distinguishing logic:**
- **ICID** → build the base string from the segments, look up the highest existing sequence for
  that base, assign the **next sequence** (`01`, `02`, …). The user never types the sequence.
- **ECID** → uniqueness anchored on the **WMR number** (`W-YYYY-NNN`). Enforce the WMR format
  and the agreed uniqueness rule.
- **LID** → composite uniqueness from **Page URL + Text Content + WMR/CCR**.

> Confirm with the analytics owner which field guarantees distinctness for LID and ECID.

---

## 6a. History, search & download

Every generated code is saved and browsable — this view doubles as the audit trail and the
export source.

- A **history/search page** listing all generated codes: the final code, its type, the input
  segments, WMR/CCR, who created it, and when.
- **Filters:** by type (ICID/LID/ECID), date range, creator, and free-text search on the code.
- **Download / export:** a **Download** button that exports the current (filtered) result set
  to **CSV** — and optionally **Excel (.xlsx)**. Include the code, type, all segments, WMR/CCR,
  creator, and timestamp so the export is a complete record.
- Optional per-row **"reuse"** action that pre-fills the generator from a past code.

---

## 7. Data model (sketch — refine as needed)

- `users` (id, email, password_hash, name, role, created_at)
- Shared reference tables: `ref_country`, `ref_language`, `ref_product`
- Type-specific vocab tables: `icid_location`, `icid_subproduct` (with product FK),
  `lid_page_product`, `lid_location`, `lid_site`, `ecid_medium`, `ecid_product`,
  `ecid_promotion`, `ecid_campaign`
- `generated_codes` (id, **type**, **code**, **segments JSON**, wmr_number,
  created_by → users, created_at) — with a **UNIQUE index on `(type, code)`** (see §6;
  switch to UNIQUE on `code` alone for global uniqueness)

> **CRITICAL:** store the structured **segments (JSON)** alongside the final code. Because LID
> and ECID cannot be reliably re-parsed from their strings, any "search / decode existing code"
> feature must read the **stored segments**, never re-split the string.

---

## 8. Seed data

Load vocabularies from the provided spreadsheets:
- **ICID** — full, ready to import.
- **LID** — full, but the **~690-row Page Product list needs cleanup before import**:
  - Duplicate codes (e.g. "About CFSI" maps to both `JN` and `P`; Site `CB` used by two sites).
  - Blank codes (e.g. "Card Application" has none).
  - Typos (e.g. "Bank ing and Credit Card Forms").
  - Decide a collision-resolution rule.
- **ECID** — structure known; **full option lists pending** — stub and load later.

---

## 9. UX / design notes

- Keep the **CMS Knowledge Center** identity; use Xerago green as an **accent only** (buttons,
  active tab, focus ring) — not flooding every field.
- Clear required-field markers, prominent live preview, copy-to-clipboard.
- Add a **history / search** of previously generated codes (build on the tool's existing
  Search / Reports sections).
- Inline "add new value" flow for extendable dropdowns (Product / Page URL / Text Content)
  via a modal — don't send the user to a separate page mid-form.

---

## 10. Open items / assumptions

- **Format lock (assumed):** output strings must stay **byte-identical** to today's, so do
  **not** add delimiters or change widths. Confirm before building.
- **ECID vocab pending:** Medium / ProductName / Promotion / Campaign option lists.
- **Auth** may later swap to SSO/LDAP — keep it modular.

---

## Suggested build order for Cursor

1. Auth + `/login` + protected app shell (header with user + logout).
2. Data model + seed reference tables (start with ICID — cleanest).
3. **ICID** generator end-to-end: form → live preview → uniqueness/sequence → store.
4. Add **LID** and **ECID** (reuse shared fields; handle their variable-width storage).
5. **History / search + download (CSV/Excel)** of generated codes.
6. Polish (validation, field states, responsive).
