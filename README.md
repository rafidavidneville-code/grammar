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

**Flashcards** (top bar) drill any form of any root with Anki-style spaced repetition (Again / Hard / Good / Easy). Practise all verbs, one root, or your own **study decks**: named lists of roots. Add a root to a deck from its page in the verb dictionary (**Add to deck**), add every root matching the dictionary's filters at once, or manage decks (add, remove, rename, delete) under **My study decks** on the Flashcards page. The forms of Hebrew and verb forms tested come from the deck settings. A **Type my answers** switch adds an answer box whose letters are checked against the right form.

## Accounts (sign in by email)

The **Account** button in the top bar signs in with an email address: Firebase Authentication emails a one-time sign-in link (no password), and the person stays signed in on that device. Signed in, flashcard progress, study decks, deck settings and display settings are stored in Cloud Firestore at `users/<uid>/data/…`, which the security rules in `firestore.rules` let only that person read or write, so progress follows them to any device. Progress is merged card by card, keeping the most recent review; progress already in the browser is added to the account on first sign-in. Signed out, everything is saved in the browser's local storage.

The Firebase SDK (`fb.js`) is a local bundle of `firebase/app`, `firebase/auth` and `firebase/firestore/lite`, loaded only on the website. Setup:

1. Authentication → Sign-in method → **Email/Password** → enable it and also enable **Email link (passwordless sign-in)**.
2. Authentication → Settings → Authorized domains: add `rafidavidneville-code.github.io`.
3. Firestore Database → Rules: paste `firestore.rules` and publish.
4. The project's web config is in `src/d_fb.js`; run `python3 build.py` after changing it.

On the free Spark plan Firebase sends at most 5 sign-in-link emails a day for the whole project; adding a billing account (Blaze plan) raises this to 25,000.

To rebuild `fb.js`: `npm i firebase esbuild`, then bundle an entry that re-exports `initializeApp`, `getAuth`, `sendSignInLinkToEmail`, `isSignInWithEmailLink`, `signInWithEmailLink`, `signOut`, `onAuthStateChanged`, `getFirestore`, `doc`, `getDoc` and `setDoc` with `esbuild --bundle --format=esm --minify`.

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
