# I Ching Hexagram Calculator

A self-contained I Ching reader and calculator for physical eight-sided dice, King Wen numbers and six-line notation. The calculator opens on **D8 Dice** with eight empty fields. The worked example is **53, Gradual Advance, with line 2 moving to give 57, Wind**. Opening the page never rolls dice. A direct link to a specific reading restores the corresponding D8 or number entry.

## Getting started

Extract the ZIP into a folder and open **index.html** in a modern browser. Keep **assets**, **js** and **styles.css** beside it. There is no build step, package installation or external font request. To serve it locally, run `python3 -m http.server 8000` from that folder.

The app works offline after extraction. Only links to outside references require a connection. Readings and preferences stay in the browser. Bookmarks use local storage, which can be cleared or unavailable, especially for local files or private browsing. If a reading matters to you, keep its notation or print it.

| Starting point | What to enter |
| --- | --- |
| D8 Dice | Enter the lower trigram first, then the upper. Add zero or six line rolls. Valid faces are 1 to 8. Type across the boxes, paste two or eight digits into Lower, or paste six into any line box. |
| Number | A King Wen number from 1 to 64. Select moving lines, counting from the bottom. Typing a new number clears inherited moving lines. |
| Random cast | Generates eight independent D8 rolls and shows the result and die faces immediately. |
| Notation | A code for six lines in one format. Examples appear below. |
| All hexagrams | Browse the King Wen sequence or search by number, name, pinyin, title, binary pattern, trigrams or theme. Selecting a figure opens it with no moving lines. |

The input panel holds a draft until you select **View hexagram**. **Clear inputs** clears that draft. At the end of a long reading, **Back to inputs** returns to the form and keeps your draft. The diagram always represents the committed reading. Select any bar to see its text, role, domain and an option to change its movement. Red rings distinguish moving lines. Save a reading with the bookmark. The link icon copies a URL when hosted, or a portable notation code when opened from disk.

## Publishing the ZIP on GitHub Pages

1. Extract the ZIP. Copy the **contents** of the extracted folder to your repository. On GitHub, you should see `index.html`, `styles.css`, `assets/` and `js/` on the repository's first page. Include the supplied `.nojekyll` file if it is visible in your file manager.
2. Commit the files to the branch you want to publish, typically `main`.
3. In the repository, open **Settings → Pages**. Under **Build and deployment** choose **Deploy from a branch**, select that branch and **/(root)**, then save.
4. When GitHub finishes deploying, open the site link on the Pages settings screen. Check that the D8 form opens. The example card and fonts should also work at a project URL such as `https://username.github.io/repository/`.

If the repository already publishes from **/docs**, put the same files directly in `docs/` so the entry file is `docs/index.html`. The ZIP works with either publishing folder. Only publish files you intend visitors to access. See [GitHub's Pages setup guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Following a reading

- **Reading** pairs the Judgment with the moving lines, the resulting figure's Judgment, the Great Image, and a question for reflection. Other lines are available in a disclosure. For 1 and 2 the additional passage appears with the active lines when all six move. Choose Bilingual, English or Chinese for the classic passages. The interface and reflection prompts are in English.
- **Structure** shows the code, decimal value, roles, domains, correctness, related pairs, trigrams and emblems. Select the output format before copying. D8 order and traditional trigram sequence are labeled separately.
- **Derived** lists the target when there are changes, opposite, inverse, and twelve nuclear results.
- **Sequences** lists the Cycle, Flower and Story. Select any derived figure to open a static reading. Browser Back returns to the earlier figure and detail panel.

**Guide** and the information buttons explain terminology and cite sources. The layout adapts to screen width. Roles are always available in Structure and on individual lines. The old `?roles=off` and `?roles=big` settings are no longer needed and are ignored.

### Share a 4:3 card

Select **Share card** beside the displayed figure. If you edited the form, first press **View hexagram**. The image uses the last reading you opened or calculated. You can also export the worked example.

All three PNG layouts have a 4:3 aspect ratio. The header includes the primary figure, any resulting figure, names, themes, trigrams, moving lines, 6–9 values, binary and decimal notation, and a compact King Wen reference. For example, 53.2 means 53 with line 2 moving. A D8 cast retains the actual two or eight rolls. A number or notation lookup never invents a roll history.

| Layout | Included below the diagrams |
| --- | --- |
| Draw details | Line roles, domains, polarity, correctness, holding and corresponding pairs, trigram windows, emblems, opposite, inverse, twelve nuclear results, Cycle, Flower and Story. Read windows, emblems and Flower petals from the bottom up, left to right. |
| Reading | Judgment, moving lines, any applicable all-nines or all-sixes passage, resulting Judgment and Great Image. Select bilingual, English or Chinese. Modern reading aids appear when space permits. An unchanging Chinese reading includes all six line texts for reference. |
| Combined | Draw details on the left, the reading on the right, and sequences across the bottom. Select bilingual, English or Chinese. Longer readings use smaller type to fit every relevant passage. |

**Combined** exports at 3600 × 2700 pixels to preserve detail when enlarged. **Draw details** and **Reading** each export at 2400 × 1800. When sharing a dense bilingual reading, send the original PNG so the recipient can zoom in.

Select the preview to inspect the full-size image in a new tab. Choose **Download PNG**, **Share PNG** on devices that support file sharing, or **Copy PNG** in browsers with image clipboard support. The app renders the card locally without sending a reading to a server. A recipient can view the PNG independently of the calculator. Opening the preview never sends a card.

### Reproducible readings

The URL fragment contains only a number and optional line positions, or the actual D8 digits. Examples include `#53`, `#53.2`, `#3.12`, `#d8-24` and `#d8-24784744`. A hosted link does not change who has access to the host. Bookmarks keep the D8 rolls for a dice reading, including rolls that yield no movement. Reconstructing D8 rolls from a number or notation cannot identify the physical rolls. The D8 panel therefore shows one equivalent set and labels it accordingly.

## Method

### Binary order and D8

Each trigram has three bits, written **bottom to top**, with yang (solid) = 1 and yin (broken) = 0. The bottom line is the most significant bit. The lower trigram comes first. Add one to the binary value of a trigram to find its D8 face. This is the original calculator's design choice. The Eighth Wing uses a different order (Hacker, pp. 37, 104).

| D8 | Bits | Trigram | Eighth Wing |
| ---: | :---: | --- | ---: |
| 1 | 000 | ☷ Earth | 2 |
| 2 | 001 | ☶ Mountain | 7 |
| 3 | 010 | ☵ Water | 5 |
| 4 | 011 | ☴ Wind | 4 |
| 5 | 100 | ☳ Thunder | 3 |
| 6 | 101 | ☲ Fire | 6 |
| 7 | 110 | ☱ Lake | 8 |
| 8 | 111 | ☰ Heaven | 1 |

Independent uniform trigram rolls give each six-bit pattern a probability of 1/64. Each line begins as yin or yang with probability 1/2. Each additional roll tests the corresponding line. A yang line changes on 1–3, a yin line only on 8. The conditional rates of 3/8 and 1/8 reproduce the conventional yarrow-stalk distribution exactly (Hacker, pp. 130–138).

| Outcome | Line value | Line die | Overall probability | Equivalent die used for lookup |
| --- | ---: | --- | ---: | ---: |
| Moving yin | 6 | 8 | 1/16 | 8 |
| Static yang | 7 | 4–8 | 5/16 | 4 |
| Static yin | 8 | 1–7 | 7/16 | 7 |
| Moving yang | 9 | 1–3 | 3/16 | 3 |

Random cast uses eight browser-generated random bytes. Each byte has exactly 32 values per die face under reduction modulo eight.

### Notation

These all represent 3, Sprouting, with lines 1 and 2 moving. Spaces, commas and optional trigram separators aid readability. In starred formats the star follows the moving token. Traditional and simplified Chinese characters work. Strength words are case sensitive.

| Format | Example |
| --- | --- |
| Binary | `1*0*0-010` |
| Values (9876) | `968-878` |
| Hanzi | `阳*, 阴*, 阴, 阴, 阳, 阴` |
| Unicode | `⚊*, ⚋*, ⚋, ⚋, ⚊, ⚋` |
| Strength | `Strong*, Weak*, Weak, Weak, Strong, Weak` |
| Strength changes | `Strong→Weak, Weak→Strong, Weak, Weak, Strong, Weak` |

The static output choices for binary, Hanzi and Unicode intentionally omit moving information. The reading itself is unchanged. Parsing rejects extra characters, misplaced stars, mixtures of formats and incomplete codes.

### Structure and derivations

The six positions have roles, and each pair of positions has a domain (Earth, Man, Heaven). Yang fits odd positions, yin fits even ones. Thus all positions are correct in 63 and none in 64. Opposite adjacent lines hold together. Opposite lines at 1–4, 2–5 and 3–6 correspond. The five adjacent pairs each make one of four emblems. Four three-line windows span 1–3, 2–4, 3–5 and 4–6. The two inner windows are nuclear trigrams. See Hacker, pp. 12–14, 33 and 75–77.

A target changes just the moving positions. An opposite switches all six lines. An inverse reverses their order. For nuclear results, copy the source positions from left to right. Repeat the same pattern on its own output for double and triple variants.

| Nuclear operation | Lower | Upper | Applications shown | Result on 26 after one application |
| --- | --- | --- | --- | ---: |
| Primary | 234 | 345 | 1, 2 | 54 |
| Second | 123 | 234 | 1, 2 | 43 |
| Third | 345 | 456 | 1, 2 | 27 |
| Fourth | 123 | 345 | 1, 2, 3 | 34 |
| Fifth | 234 | 456 | 1, 2, 3 | 41 |

Double primary nuclear results fall into 1, 2, 63 or 64. The first two are fixed points and the latter pair alternate. The other nuclear patterns have different limiting sets. Hacker, ch. 6, discusses the patterns and the classification by double primary nuclear.

- **Cycle** moves line 6 to the bottom and shifts all others up. Stop before the first repeated figure. The period is 1, 2, 3 or 6.
- **Flower** changes each line separately. Changing yin to yang gives an antecedent, changing yang to yin gives a consequent.
- **Story** changes line 1, then 2, through 6, then repeats that order. The twelve changes reach the opposite halfway through and return to the original. See Hacker, pp. 93–98.

### Calculation changes from the supplied version

The old source already stored the bottom line at index zero. Two helpers reversed this convention a second time. This edition follows the documented order and the book's examples.

| Check | Supplied code | This edition | Handbook |
| --- | --- | --- | --- |
| Primary nuclear of 25 | 54 | 53 | p. 76 |
| Sole consequent of 7 | 29 | 2 | pp. 94–96 |
| First change in the Story of 7 | 4 | 19 | p. 97 |

Removing the extra reversal affects all five nuclear families, including some repeated operations. Flower has the same six neighbors but the line-to-petal classification has been corrected. Story now begins at the bottom. These are independent of the D8 distribution and the moving-line target calculation.

## Code and checks

The downloadable ZIP has the app at its root. The development checkout keeps it under `dist/` and packages it with `python3 tools/package.py ../I-Ching-Calculator.zip`. The browser scripts load in order with `defer`. There are no runtime packages.

| App file | Responsibility |
| --- | --- |
| index.html, styles.css, assets/ | Controls, responsive layout, local typefaces, illustration and print styles |
| js/iching-core.js | Pure Trigram and Hexagram classes, theme and position metadata, parsing and calculations |
| js/readings.js | Number and roll validation, reversible reading identifiers |
| js/zhouyi.js, js/legge.js | Chinese and English source texts with provenance |
| js/images.js, js/reflections.js | New plain-English Great Images and modern questions |
| js/guide.js, js/views.js | Help text and markup generated from validated readings |
| js/card.js, js/card-passages.js | Canvas layout, PNG encoding and fitting complete passages in one or two columns |
| assets/mountains.css | The shared, inline WebP keeps the canvas exportable from a local file |
| js/app.js | Input handling, tab and dialog behavior, navigation and browser storage |

```js
const h = Hexagram.fromNumber(53, [2]);
h.render('binary', {trigramSeparator: '-'}); // "00*1-011"
h.target().number;                         // 57
Hexagram.parse('968-878').movingLineNumbers; // [1, 2]
new Hexagram(new Trigram(2), new Trigram(4), [7,8,4,7,4,4]).number; // 53
```

Line arrays are zero-based, bottom first. Public position arguments are one-based. A raw construction without draws is static. Use `movingLineNumbers` for any figure. The original `movingLines` boolean mask and `target()` require draws. The number and notation constructors provide equivalent draws. All structural operations return fresh figures except for the original at the beginning or end of sequences.

Run the dependency-free tests with Node 18 or newer from this directory.

```sh
node --test tests/*.cjs
# Optional comparison with a trusted, unmodified copy of the original project
node tests/core.cjs ../hexagram_calculator/js/iching-core.js
```

Tests cover all 64 figures × 64 masks of moving lines, all input and output formats, D8 frequencies, relationships, Hacker's examples, every rendered result category, and alignment of 384 line positions in each language. The optional comparison runs the original code and explicitly accounts for the documented corrections.

## Texts, attribution and license

- Based on the [original calculator](https://thiagovscoelho.github.io/hexagram_calculator/). The public-domain dedication for the program is in LICENSE (CC0 1.0).
- Edward A. Hacker, *The I Ching Handbook*. The English names, eight groups of eight (pp. 68–72), roles, line relationships, nuclear patterns, Flower, Story and other terminology follow the original calculator's use of Hacker. The book itself is not included.
- The received *Zhouyi* judgments, line statements and special passages, with the Great Images from the *Xiang* commentary. The Chinese reading text uses traditional script, normalized punctuation and selected variants. Compare [Project Gutenberg](https://www.gutenberg.org/ebooks/25501) and [Chinese Wikisource](https://zh.wikisource.org/zh-hant/周易). See the notes in zhouyi.js.
- James Legge, [*The Yî King*](https://archive.org/details/sacredbooksofchi16conf), *Sacred Books of the East*, XVI, Oxford, 1882, pp. 57–210 and Appendix II. The public-domain translation is transcribed with typographical normalization and a few balanced parentheses, documented in legge.js. Readings link to the scanned pages. Legge's romanization differs from the modern pinyin titles.
- “In plain English” is a new free rendering of the Great Image. “For reflection” contains modern questions. Neither is part of Legge's translation.
- The ink-wash banner was generated for this edition. DM Sans, Cormorant Garamond and Noto font files, including subsets, carry their respective SIL Open Font License notices under assets/fonts.


### Optional interaction checks

The downloadable package includes an extra DOM smoke test. It exercises the form, invalid entries, all 64 lookups, movement, navigation, D8 and notation, browser-local bookmarks, the directory, guide and display settings. Run it separately if you would like to test changes to the controls. Only this optional test uses jsdom. The calculator and the main suite remain dependency-free.

```sh
cd tests/ui
npm install --no-save --no-package-lock --ignore-scripts jsdom@26
node check.cjs
```

For browser checks, run these commands from the same **tests/ui** directory. The setup downloads Chromium. If you already have a Chromium executable, skip the browser download and set the environment variable `CHROMIUM_PATH` to its full path.

```sh
npm install --no-save --no-package-lock jsdom@26 playwright
npx playwright install chromium
node offline.cjs
node card.cjs
```

The browser tests open the local **index.html** file in Chromium with network access disabled. They check emulated viewports from 320 to 1920 CSS pixels wide, enlarged tab labels, all four reading panels, touch and keyboard input, validation, browser history, bookmarks and dialogs. The card test downloads all three layouts and reads the PNG headers to verify their dimensions. For visual changes, also inspect the banner, diagrams, long titles, exported cards and print preview.
