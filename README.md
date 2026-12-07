# Hebrew & Aramaic Verb Atlas

An interactive, fully vocalised (nikud) reference to the verb systems and affixes of four forms of Hebrew, each treated independently:

- **Biblical Hebrew** (Tiberian)
- **Talmudic Aramaic** (Jewish Babylonian Aramaic of the Babylonian Talmud, pointed according to the Oz Vehadar vocalised Gemara — Ashkenazi yeshiva reading)
- **Mishnaic Hebrew** (לשון חכמים)
- **Modern Hebrew**

Each language has: an overview, every verb pattern (בִּנְיָן, named only in Hebrew) conjugated for a strong root (type any regular three-letter root to conjugate it), full tables for each class of weak root, weak roots across every binyan, and tables of prefixes, suffixes, prepositions, conjunctions, determiners and other particles. A grammar dictionary, filterable by topic and by form of Hebrew, gives each term its Hebrew name (with nikud) and a one-line meaning; tapping a term opens a pop-up with the full explanation, English examples and pointed Hebrew examples (no transliteration).

Tap any form to see it split into prefix, stem and suffix, with its person, meaning and an audio button.

## Use

Open `index.html` in a browser — it is a single self-contained page. To publish it, enable GitHub Pages for this repository (Settings → Pages → deploy from the `main` branch, root folder).

## Dictionaries and flashcards

The **Dictionary** button opens two dictionaries:

- **Verbs** — every root on the site, unpointed, with coloured dots showing which forms of Hebrew use it. Filter by form and by type (regular, irregular, or a single weak class), or search by root or English meaning. A root opens its full conjugation in every pattern it uses (with command and infinitive), the irregular forms highlighted, the words built from it, and a switch between the forms of Hebrew that have it.
- **Grammar terms** — every grammar term with its Hebrew name and a one-line meaning; tap for the full explanation with English and pointed Hebrew examples.

**Flashcards** (top bar) works with decks, as in Anki:

- **One form or all.** On a root’s page, “Flashcards — add to …” has a button per form of Hebrew, so you can add just the Talmudic (or Biblical…) conjugation of a root, or all of them. In the verb list, the ＋ button and “Add all” follow the form filter.
- **Making decks.** Create decks on the Flashcards page. Throughout the dictionary an **Adding to** bar shows which deck new cards go into, and a ＋ button sits next to every root, every word built from a root, every grammar term, and (in the side panel when you tap a form) every single conjugated form. Tap ＋ to add, ✓ to remove. A verb list filtered by form and type can be added in one go. If there is no deck yet, the first ＋ makes one called “My Hebrew”.
- **Your own cards.** In a deck, **Create card** adds free front/back cards in Hebrew, Aramaic or English.
- **A deck page** lists its roots, verb forms, words, grammar terms and own cards (each removable), with “N entries · N study cards · N ready to review”, and buttons for **Study deck**, **Multiple choice**, **Create card**, **Export TSV** (front⇥back, ready for Anki), **Rename** and **Delete**.
- **Studying** uses spaced repetition (Again / Hard / Good / Easy). A root gives its whole conjugation, in the forms of Hebrew and verb forms chosen in **Study settings**; every other entry is one card, and those come first. **Type my answers** checks typed Hebrew letter by letter and typed English against the meanings.
- **Multiple choice** asks ten questions from the deck with four options each (other forms of the same verb, other words or other terms); it is practice only and does not change the schedule.

## Accounts (email and password)

The **Account** button in the top bar lets a person create an account or sign in with an email address and password (Firebase Authentication), with a "Forgot your password?" reset email. They stay signed in on that device. Signed in, flashcard progress, study decks, deck settings and display settings are stored in Cloud Firestore at `users/<uid>/data/…`, which the security rules in `firestore.rules` let only that person read or write, so progress follows them to any device. Progress is merged card by card, keeping the most recent review; progress already in the browser is added to the account on first sign-in. Signed out, everything is saved in the browser's local storage.

**Study log for the Zmanim site.** Each card you rate is noted with its two sides (English and Hebrew) and the week it was studied in. Signed in, this is saved in two more documents, `users/<uid>/data/log` (the cards seen in each of the last four weeks, with each one's last rating, and today's numbers: cards ready now, studied today, new cards a day) and `users/<uid>/data/cardtext` (the English and Hebrew of the newest 4,000 cards studied). The Zmanim site reads them for its daily checklist ("today's flashcards") and for the Shabbat sheet, which revises every card seen that week. Values are kept as strings rather than arrays, to stay well within Firestore's limits per document.

The Firebase SDK (`fb.js`) is a local bundle of `firebase/app`, `firebase/auth` and `firebase/firestore/lite`, loaded only on the website. Setup:

1. Authentication → Sign-in method → **Email/Password** → enable it (the "Email link" option can stay off).
2. Authentication → Settings → Authorized domains: add `rafidavidneville-code.github.io` (used by the password-reset link's "continue" button).
3. Firestore Database → Rules: paste `firestore.rules` and publish.
4. The project's web config is in `src/d_fb.js`; run `python3 build.py` after changing it.

To rebuild `fb.js`: `npm i firebase esbuild`, then bundle an entry that re-exports `initializeApp`, `getAuth`, `signInWithEmailAndPassword`, `createUserWithEmailAndPassword`, `sendPasswordResetEmail`, `signOut`, `onAuthStateChanged`, `getFirestore`, `doc`, `getDoc` and `setDoc` with `esbuild --bundle --format=esm --minify`.

## Home-screen icon

`icon.svg` is the master logo (a white א with an orange קָמָץ). `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `favicon-32.png` and `manifest.webmanifest` let phones add the site to the home screen as an app when it is served from GitHub Pages.

## Edit

The page is built from `src/`:

| File | Contents |
|---|---|
| `src/shell.html` | Page layout and styles |
| `src/app.js` | Conjugation engine and interface |
| `src/d_bh.js` | Biblical Hebrew data |
| `src/d_ba.js` | Talmudic Aramaic data |
| `src/d_mh.js` | Mishnaic Hebrew data |
| `src/d_mod.js` | Modern Hebrew data |
| `src/d_gloss.js` | Grammar dictionary (core terms) |
| `src/d_roots.js` | Root dictionaries for each form of Hebrew |
| `src/d_gloss2.js` | Grammar dictionary (verb patterns, root classes, extra terms) |

After editing, run `python3 build.py` to regenerate `index.html`.

### Template notation (strong-verb tables)

`1 2 3` stand for the root letters; `~` after a root letter adds dagesh lene if it is בגדכפת; `+` ends a prefix and `|` begins a suffix (used for colouring).

## Caveats

Forms are standard paradigm forms as printed in reference grammars; not every form of every binyan is attested for every root in the ancient texts. The strong-verb templates are exact only for regular roots.

## Prefixes & particles

Each form of Hebrew has a **Prefixes & particles** tab (data in `src/d_parts.js`). It opens on a map of topics grouped into prefixes, endings and small words, with a “Taking a word apart” example that peels a word into its pieces. Each topic page names its English grammar terms (linked to the grammar dictionary), explains in plain English what the piece is and how to spot it, shows a real sentence with the piece highlighted, and lists every form in separate groups, each with its English grammar label and translation (tap a form for its breakdown). In the topic text, `{key|label}` links a word to the grammar dictionary. Particles are reference material and cannot be added to flashcard decks; particle cards from older versions are dropped from decks.
