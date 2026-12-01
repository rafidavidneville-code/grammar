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

## Root dictionary and flashcards

Each form of Hebrew has a **Roots** tab: unpointed roots that open their full conjugation in every pattern they use, with the irregular forms highlighted, plus related words. **Flashcards** (top bar) drill any form of any root with Anki-style spaced repetition (Again / Hard / Good / Easy); decks can mix all four forms of Hebrew or focus on one root. Progress is saved in the browser.

Roots live in `src/d_roots.js`. To add one, append an entry to the right list:

```js
{r:'כתב', m:{qal:'write', nifal:'be written'}, w:[['מִכְתָּב','letter']]}            // regular root
{r:'למד', v:'a', m:{qal:'learn', piel:'teach'}}                                  // פַּתָּח in the future
{r:'ירד', like:'ישב', m:{qal:'go down', hifil:'bring down'}, pp:{hifil:'הוֹ+רִיד יוֹ+רִיד מוֹ+רִיד'}}  // irregular
```

`like` names the irregular-class model root whose simple-pattern table the root follows; `pp` gives the main forms for patterns where the root changes shape; `rp` gives the root with a שׂ / שׁ dot when needed. Run `python3 build.py` afterwards and check the new tables.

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
