# I Ching Hexagram Calculator

[Open the calculator](https://thiagovscoelho.github.io/hexagram_calculator/) · [How the dice work](#how-the-dice-work) · [Derived hexagrams](#derived-hexagrams) · [Run locally](#run-locally)

Cast a hexagram with an eight-sided die, look one up by King Wen number, or enter six lines in familiar notation. Read the Chinese text alongside James Legge’s translation and explore the relationships between figures described in Edward A. Hacker’s *The I Ching Handbook*.

## Try a reading

With **D8 Dice** and **Binary** selected, paste `24784744` into **Lower** and choose **View hexagram**. The first two rolls give Mountain below and Wind above. Of the six line rolls, only the second causes a change. You’ll see **53, Gradual Advance**, changing to **57, Wind**.

The calculator opens with this example and a blank form. Opening the page never rolls the dice.

| Starting point | Choose | How it works |
| --- | --- | --- |
| A physical die | **D8 Dice** | Choose **Binary** (default) or **Eighth Wing**. Roll twice, first for the lower trigram and then for the upper. For a reading with possible changes, roll six more times, from the bottom line to the top. |
| A traditional number | **Number** | Enter 1–64 and select any moving lines. Line 1 is at the bottom. Leave all six unselected for a static reading. |
| A recorded reading | **Notation** | Enter six line values, such as `867-877`, or use one of the [other formats](#notation). |
| A new cast without a die | **Random cast** | The browser generates eight D8 rolls using the selected trigram order and displays the reading immediately. |
| A name, pattern or theme | **All hexagrams** | Browse the King Wen sequence or search by number, English name, Chinese title, pinyin, binary pattern, trigrams or theme. |

**D8 Dice** takes faces from 1 to 8. You can paste two or eight digits into **Lower**, or six into any line box. Leave all six line boxes blank to consult the figure without changes. If you already have line values from 6 to 9, use **Notation**.

## Reading the result

Count the lines **from the bottom up**. Solid lines are yang, broken lines are yin, and red rings mark moving lines. Select a line in the diagram to read its text, inspect its role and domain, or change whether it moves.

| Tab | What you’ll find |
| --- | --- |
| **Reading** | The Judgment, moving lines, the resulting figure’s Judgment when applicable, the Great Image and a question for reflection. Expand the remaining lines to read them. The additional passages for 1 and 2 appear with the moving lines when all six change. |
| **Structure** | Notation, decimal value, positions, roles, domains, correctness, related pairs, trigrams and emblems. Select an output format to copy the reading. |
| **Derived** | The resulting figure, opposite, inverse and twelve nuclear results. |
| **Sequences** | The Cycle, Flower and Story of the primary figure. |

Choose **Bilingual**, **English** or **Chinese** for the classic passages. The interface, plain-English renderings and reflection questions are in English. **Guide** and the information buttons explain the terms and cite sources.

Select a related hexagram to read it on its own. Browser Back returns to the previous reading and tab. **Back to inputs** returns to the form without clearing your draft. **Clear inputs** clears the form while leaving the displayed reading in place.

### Saving and sharing

Use the bookmark beside the figure’s name to keep a reading in **Saved**. Bookmarks and preferences stay in the current browser. Local storage can be cleared or unavailable, especially in private browsing or when opening a local file. To keep a separate record, copy the notation, print the reading or save a card.

On the web, the link button copies a URL that reopens the reading. Bookmarks and links for dice casts preserve both the rolls and the trigram order. When you run the calculator from disk, the copy button gives you a code to paste into **Notation**. This code records the reading without the original rolls.

These three links all give hexagram 53 with line 2 moving.

| Link ending | What it records |
| --- | --- |
| `#53.2` | King Wen number and moving line |
| `#d8-24784744` | Eight rolls in Binary order |
| `#d8-wing-74784744` | Eight rolls in Eighth Wing order |

### Share a 4:3 card

Select **Share card** beside the figure. If you’ve edited the form, choose **View hexagram** first. The preview always uses the displayed reading.

| Layout | PNG size | Contents |
| --- | ---: | --- |
| **Draw details** | 2400 × 1800 | Line roles, domains, polarity, correctness, holding and corresponding pairs, trigram windows, emblems, opposite, inverse, nuclear results and sequences. |
| **Reading** | 2400 × 1800 | The Judgment, moving lines, any applicable all-nines or all-sixes passage, resulting Judgment and Great Image. |
| **Combined** | 3600 × 2700 | Calculations on the left, the reading on the right and sequences across the bottom. |

All three layouts include the diagrams, names, themes, trigrams, movement, line values, binary and decimal notation, and King Wen reference. Dice readings also include the recorded rolls and trigram order. Read the trigram windows, emblems and Flower petals from left to right, starting at the bottom of the figure.

**Reading** and **Combined** support all three language settings. The type adjusts to fit the passages. Modern reading aids appear when space permits. An unchanging Chinese reading includes all six line texts for reference.

For an example with all six lines moving, paste `55388388` into **Lower** with **Binary** selected, or use `33388388` with **Eighth Wing**. This gives **51, Thunder**, changing to **57, Wind**. Choose **Combined** and **Bilingual**, then select the preview to inspect the full-size image.

The browser creates the image locally. Choose **Download PNG**, or use **Share PNG** or **Copy PNG** where supported. Sending the full-resolution image lets the recipient zoom in on longer readings.

## How the dice work

Under **D8 Dice**, choose **Binary** or **Eighth Wing** to set how the first two rolls map to the lower and upper trigrams. The names beside the inputs show what each face means. Switching preserves the faces you entered. Select **View hexagram** to apply the new interpretation to the reading.

**Binary** is the default. Each trigram has three bits, written bottom to top. Yang is 1 and yin is 0. The bottom line is the most significant bit. Add one to the decimal value to get the die face. **Eighth Wing** numbers the trigrams in the order given in the [*Shuo Gua* (Discussion of the Trigrams)](https://ctext.org/book-of-changes/shuo-gua), chapter 7 (Hacker, pp. 37, 104).

| D8 face | Binary | Eighth Wing |
| ---: | --- | --- |
| 1 | ☷ Earth · `000` | ☰ Heaven · `111` |
| 2 | ☶ Mountain · `001` | ☷ Earth · `000` |
| 3 | ☵ Water · `010` | ☳ Thunder · `100` |
| 4 | ☴ Wind · `011` | ☴ Wind · `011` |
| 5 | ☳ Thunder · `100` | ☵ Water · `010` |
| 6 | ☲ Fire · `101` | ☲ Fire · `101` |
| 7 | ☱ Lake · `110` | ☶ Mountain · `001` |
| 8 | ☰ Heaven · `111` | ☱ Lake · `110` |

For example, a pair of ones gives Earth (2) in Binary and Heaven (1) in Eighth Wing. Both orders use the same six line rolls, binary notation, King Wen numbers and rules for derived hexagrams.

Independent uniform trigram rolls give each six-bit pattern a probability of 1/64. Each line begins as yin or yang with probability 1/2. Each additional roll tests the corresponding line. A yang line changes on 1–3, a yin line only on 8. The conditional rates of 3/8 and 1/8 reproduce the conventional yarrow-stalk distribution exactly (Hacker, pp. 130–138).

| Outcome | Line value | Line die | Overall probability | Equivalent die used for lookup |
| --- | ---: | --- | ---: | ---: |
| Moving yin | 6 | 8 | 1/16 | 8 |
| Static yang | 7 | 4–8 | 5/16 | 4 |
| Static yin | 8 | 1–7 | 7/16 | 7 |
| Moving yang | 9 | 1–3 | 3/16 | 3 |

For example, moving yin requires both a yin line and a roll of 8. Its probability is ½ × ⅛ = 1/16. These probabilities apply when you roll for all six lines.

**Random cast** uses eight independent random bytes from the browser. Taking each byte modulo eight and adding one gives exactly 32 possible byte values per die face.

After a number or notation lookup, **D8 Dice** shows one equivalent set of rolls. Switching the trigram order translates the two suggested faces to keep the same reading. The last column above gives the representative face for each line value. The reading alone cannot tell you which faces were rolled.

### Notation

The following codes all represent **3, Sprouting, with lines 1 and 2 moving**. The first symbol represents the bottom line. In starred formats, an asterisk follows each moving line. A dash can separate the trigrams. You can also use spaces and commas.

| Format | Example |
| --- | --- |
| Binary | `1*0*0-010` |
| Values (9876) | `968-878` |
| Hanzi | `阳*, 阴*, 阴, 阴, 阳, 阴` |
| Unicode | `⚊*, ⚋*, ⚋, ⚋, ⚊, ⚋` |
| Strength | `Strong*, Weak*, Weak, Weak, Strong, Weak` |
| Strength changes | `Strong→Weak, Weak→Strong, Weak, Weak, Strong, Weak` |

Use a single format for all six lines. Both traditional and simplified Chinese characters work. Strength words are case sensitive. Static output formats omit the moving marks from the copied code and leave the displayed reading unchanged.

## Structure and line relationships

Each of the six positions has a role. Lines 1–2 belong to Earth, 3–4 to Man and 5–6 to Heaven. A line is *correct* when yang occupies an odd position or yin an even one. All positions are correct in 63 and none in 64. Correctness refers to the fit between line and position, independently of the advice in the text.

- Adjacent lines of opposite polarity **hold together**.
- Lines in the same position in their respective trigrams **correspond** when their polarities differ. The pairs are 1–4, 2–5 and 3–6.
- The five adjacent pairs each form one of four two-line figures, or **emblems**.
- The four **trigram windows** span lines 1–3, 2–4, 3–5 and 4–6. The two inner windows are the nuclear trigrams.

See Hacker, pp. 12–14, 33 and 75–77.

## Derived hexagrams

The **target** changes exactly the moving lines. The **opposite** switches all six lines. The **inverse** turns the figure upside down. Only the target depends on which lines move.

A nuclear operation takes two groups of three lines from the primary figure. For instance, the primary nuclear of 25 is 53. Use lines 2, 3 and 4 for the lower trigram and lines 3, 4 and 5 for the upper (Hacker, p. 76). A double or triple operation repeats the same pattern on each successive result.

| Nuclear operation | Lower | Upper | Applications shown | Result on 26 after one application |
| --- | --- | --- | --- | ---: |
| Primary | 234 | 345 | 1, 2 | 54 |
| Second | 123 | 234 | 1, 2 | 43 |
| Third | 345 | 456 | 1, 2 | 27 |
| Fourth | 123 | 345 | 1, 2, 3 | 34 |
| Fifth | 234 | 456 | 1, 2, 3 | 41 |

Applying the primary nuclear operation twice always gives 1, 2, 63 or 64. Repeating it leaves 1 and 2 unchanged and alternates between 63 and 64. Hacker uses these four outcomes to classify the hexagrams in chapter 6.

### Sequences

| Sequence | Rule | Example |
| --- | --- | --- |
| **Cycle** | Move the top line to the bottom and shift the others up. The figure returns after 1, 2, 3 or 6 rotations. | 24 → 7 → 15 → 16 → 8 → 23 → 24 |
| **Flower** | Change each line separately. Changing yin to yang gives an antecedent (+), and changing yang to yin gives a consequent (−). | The five antecedents of 7 are 19, 46, 40, 29 and 4. Its sole consequent is 2. |
| **Story** | Change one line per step, from 1 to 6, then repeat. Step 6 reaches the opposite and step 12 returns to the starting figure. | The Story of 7 begins 7 → 19 → 24 and reaches 13 halfway through. |

See Hacker, pp. 93–98.

## Run locally

Open the repository’s local `index.html` file in a modern browser. Keep `styles.css`, `assets/` and `js/` beside it. The calculator, texts, fonts and card renderer work offline. Only links to external references need a connection.

To use a local web server, run `python3 -m http.server 8000` in the repository root and open [localhost:8000](http://localhost:8000/). The site consists of static files with relative paths and requires no build step.

## Development

| Files | Responsibility |
| --- | --- |
| [`js/iching-core.js`](js/iching-core.js) | Trigram and hexagram classes, theme and position metadata, parsing and calculations |
| [`js/readings.js`](js/readings.js) | Input validation and reading identifiers |
| [`js/zhouyi.js`](js/zhouyi.js), [`js/legge.js`](js/legge.js) | Chinese and English texts with source notes |
| [`js/images.js`](js/images.js), [`js/reflections.js`](js/reflections.js) | Plain-English renderings of the Great Images and reflection questions |
| [`js/guide.js`](js/guide.js), [`js/views.js`](js/views.js) | In-app guide and displays generated from readings |
| [`js/card.js`](js/card.js), [`js/card-passages.js`](js/card-passages.js) | Canvas layout, text fitting and PNG export |
| [`js/app.js`](js/app.js) | Controls, navigation, sharing and browser storage |
| [`styles.css`](styles.css), [`assets/`](assets/) | Responsive and print styles, fonts and the ink-wash illustration |

The following examples work in the browser console with the calculator open.

```js
const reading53 = Hexagram.fromNumber(53, [2]);
reading53.render('binary', {trigramSeparator: '-'}); // "00*1-011"
reading53.target().number;                          // 57
Hexagram.parse('968-878').movingLineNumbers;         // [1, 2]

const cast = new Hexagram(new Trigram(2), new Trigram(4), [7, 8, 4, 7, 4, 4]);
cast.number;             // 53
cast.movingLineNumbers;  // [2]

Trigram.fromRoll(7, 'wing').name;          // "Mountain"
diceKey(cast);                             // "d8-24784744"
diceKey(cast, 'wing');                     // "d8-wing-74784744"
decodeKey('d8-wing-74784744').number;      // 53
```

Line arrays start at index 0, with the bottom line first. Public line positions run from 1 to 6. A hexagram constructed without line rolls is static. The `movingLineNumbers` getter works for every figure. The boolean mask `movingLines` and the method `target()` require line rolls, which the number and notation constructors supply automatically.

### Tests

Run the dependency-free test suite from the repository root with Node.js 18 or later.

```sh
node --test tests/*.cjs
```

The tests cover all 4,096 combinations of hexagrams and moving lines in both trigram orders, notation round trips, D8 probabilities, relationships, Hacker’s worked examples and the alignment of all 384 line positions in each language.

For optional interface tests, run the following commands from the repository root.

```sh
cd tests/ui
npm install --no-save --no-package-lock jsdom@26 playwright
node check.cjs
npx playwright install chromium
node offline.cjs
node card.cjs
```

The DOM tests exercise all 64 lookups, form validation, navigation and saved readings. The Chromium tests run with networking disabled. They check phone, tablet and desktop layouts, touch and keyboard input, dialogs and the dimensions of all three card layouts. To use an existing Chromium installation, set `CHROMIUM_PATH` to its executable and skip the browser installation step.

## Texts, sources and license

- **Edward A. Hacker, *The I Ching Handbook*.** The calculator draws on Hacker for the English hexagram names, eight groups of eight themes (pp. 68–72), line roles, relationships, nuclear patterns, Flower and Story.
- **Chinese text.** The Judgments, line statements and two special passages come from the received *Zhouyi*. The Great Images come from the *Xiang* commentary. The text uses traditional characters, editorial punctuation and selected variants. Compare [Project Gutenberg](https://www.gutenberg.org/ebooks/25501) and [Chinese Wikisource](https://zh.wikisource.org/zh-hant/周易).
- **James Legge, [*The Yî King*](https://archive.org/details/sacredbooksofchi16conf).** *Sacred Books of the East*, vol. XVI, Oxford, 1882, pp. 57–210 and Appendix II. The app links to scanned pages of this public-domain translation. Legge’s spellings differ from modern pinyin. The transcription notes in [`legge.js`](js/legge.js) document typographical normalization and balanced parentheses.
- **Reading aids.** “In plain English” offers modern free renderings of the Great Images. “For reflection” presents questions written for the calculator.
- **Artwork and fonts.** The ink-wash illustration was generated for the calculator. [DM Sans](assets/fonts/dm-sans-OFL.txt), [Cormorant Garamond](assets/fonts/cormorant-garamond-OFL.txt) and [Noto](assets/fonts/Noto-OFL.txt) are distributed under the SIL Open Font License.
- **Code.** The program is dedicated to the public domain under [CC0 1.0 Universal](LICENSE).
