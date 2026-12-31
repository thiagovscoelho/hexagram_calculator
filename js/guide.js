// Content shared between the full guide and the small help buttons.
const GUIDE = {
  reading: ['Reading a hexagram', `
    <p>Hold a question in mind. For example, “What am I overlooking as I decide whether to move?” Cast with dice, or look up a reading you already have.</p>
    <p>Read the <strong>Judgment</strong> for the figure as a whole. Read each moving line from the bottom up, then compare the resulting hexagram with the first. With no moving lines the figure stays as it is.</p>
    <p>The <strong>Great Image</strong> draws a lesson from the two trigrams. The reflection questions are modern prompts for your own notes. Different traditions weigh the lines differently. This reader keeps all six available.</p>
    <p>Select any bar in the diagram to inspect its text, role and domain. Choose <strong>Structure</strong> for line relations and notation, <strong>Derived</strong> for transformations, or <strong>Sequences</strong> for the Cycle, Flower and Story.</p>
    <p>The calculator opens with a blank D8 form and an example of 53 with line 2 moving. <strong>Random cast</strong> makes a fresh set of eight D8 rolls. A bookmark saves a reading in this browser.</p>`],
  card: ['Sharing a PNG card', `
    <p>Choose <strong>Share card</strong> beside the displayed figure. If you edited the inputs, first select <strong>View hexagram</strong> to use the new values.</p>
    <p><strong>Draw details</strong> records the figures, line positions, relationships, nuclear results and sequences. Read the trigram windows and emblems from the bottom up, left to right. Arrows point to the resulting pattern. The Flower lists lines 1–6 in order, with + for an antecedent and − for a consequent.</p>
    <p><strong>Reading</strong> pairs the Judgment and Great Image with any moving lines and the resulting Judgment. Choose English, Chinese or both in the preview.</p>
    <p><strong>Combined</strong> puts the calculations and the reading side by side. It uses a larger 3600 × 2700 image so you can zoom in on longer passages. Draw details and Reading each use 2400 × 1800.</p>
    <p>All three layouts show the rolls and trigram order for a D8 cast. A number or notation alone cannot recover those rolls. Your device creates the PNG locally. Select the preview to see the full-size image. Download it or use the sharing or copy option when available.</p>`],
  number: ['King Wen numbers', `
    <p>The traditional King Wen sequence numbers the 64 hexagrams from Heaven (1) to Not Yet Across the River (64). Enter a number, select any moving lines, and choose <strong>View hexagram</strong>.</p>
    <p>Binary values instead range from 0 to 63. For instance, Heaven is number 1, but its six solid lines give binary 111-111, or 63 in decimal. Use <strong>All hexagrams</strong> to search by name or pattern.</p>`],
  movement: ['Moving lines', `
    <p>Count from <strong>1 at the bottom</strong> to <strong>6 at the top</strong>. Mark only the positions that change. Leave them all clear for a static reading.</p>
    <p>A solid line is yang (⚊), and a broken line is yin (⚋). Each moving line switches to the other kind. The diagram marks these lines in red with a ring. Changing them together gives the <strong>target</strong> hexagram.</p>
    <p>Example: in 53, Gradual Advance, the third line is solid. Breaking that line alone gives 20, Observing.</p>`],
  dice: ['Casting with a D8', `
    <p>Roll a fair eight-sided die twice. The first roll gives the lower trigram, the second the upper. To include changes, roll six more times, once for each line from bottom to top. You can type all eight digits in order or paste two or eight rolls into Lower.</p>
    <p>Choose how to read the first two rolls. <strong>Binary</strong> is the default. It numbers the trigrams from 000 to 111, adding one to each decimal value. <strong>Eighth Wing</strong> follows the order in the <cite>Shuo Gua</cite> (Discussion of the Trigrams). Both orders use the same rules for the six line rolls.</p>
    <p>For example, Mountain below Wind is 2 then 4 in Binary, or 7 then 4 in Eighth Wing. The names beside Lower and Upper let you check your rolls before you select <strong>View hexagram</strong>. <strong>Random cast</strong> also uses the selected order.</p>
    <table><thead><tr><th>Roll</th><th>Binary</th><th>Eighth Wing</th></tr></thead><tbody>
    ${Array.from({length: 8}, (_, i) => {
      const cell = t => `<td>${t.glyph} ${t.name} <small>${t.binaryRepresentation} · Dec ${t.decimalBinaryValue}</small></td>`;
      return `<tr><th scope="row">${i + 1}</th>${cell(Trigram.fromRoll(i + 1))}${cell(Trigram.fromRoll(i + 1, 'wing'))}</tr>`;
    }).join('')}</tbody></table>
    <p>A yang line moves on 1, 2 or 3. A yin line moves only on 8. With independent rolls, the two trigram dice make each line equally likely to start as yin or yang. This gives the traditional yarrow distribution.</p>
    <table><thead><tr><th>Line</th><th>Value</th><th>Roll</th><th>Chance</th></tr></thead>
    <tbody><tr><td>Moving yin</td><td>6</td><td>8</td><td>1/16</td></tr>
    <tr><td>Still yang</td><td>7</td><td>4–8</td><td>5/16</td></tr>
    <tr><td>Still yin</td><td>8</td><td>1–7</td><td>7/16</td></tr>
    <tr><td>Moving yang</td><td>9</td><td>1–3</td><td>3/16</td></tr></tbody></table>
    <p>Line values 6–9 describe the outcome. The D8 input boxes take raw rolls from 1 to 8. If you already have outcomes, use <strong>Notation</strong>.</p>`],
  notation: ['Reading and writing codes', `
    <p>Write the lower trigram first. Start with line 1. The dash divides the trigrams. An asterisk after a symbol marks a change.</p>
    <p>The following codes all give 3, Sprouting, with lines 1 and 2 moving.</p>
    <ul class="codes"><li><strong>Binary</strong> <code>1*0*0-010</code></li>
    <li><strong>Values</strong> <code>968-878</code></li>
    <li><strong>Hanzi</strong> <code>阳*, 阴*, 阴, 阴, 阳, 阴</code></li>
    <li><strong>Unicode</strong> <code>⚊*, ⚋*, ⚋, ⚋, ⚊, ⚋</code></li>
    <li><strong>Strength</strong> <code>Strong*, Weak*, Weak, Weak, Strong, Weak</code></li>
    <li><strong>Changes</strong> <code>Strong→Weak, Weak→Strong, Weak, Weak, Strong, Weak</code></li></ul>
    <p>Yang is 1, 陽 or Strong. Yin is 0, 陰 or Weak. Use 7 for still yang, 9 for moving yang, 8 for still yin and 6 for moving yin. Simplified and traditional characters both work.</p>
    <p>Formats marked “static” omit changes when you copy a code. The original reading stays intact.</p>`],
  structure: ['Positions and relationships', `
    <p>Hacker associates the six positions with social roles. Each pair also belongs to a domain. Lines 1–2 are Earth, 3–4 Man and 5–6 Heaven.</p>
    <p>“Correct” describes the match between a line and its position. Yang fits odd positions and yin fits even ones. This is a structural term, independent of the advice in the text.</p>
    <p>Adjacent lines of opposite kinds <strong>hold together</strong>. Lines in the same place in their respective trigrams <strong>correspond</strong> when they differ. Two neighboring lines also form a two-line figure, or <strong>emblem</strong>.</p>
    <p>The trigrams use three consecutive lines. The two overlapping groups inside the hexagram are called nuclear trigrams.</p>`],
  theme: ['Theme groups', `
    <p>Edward Hacker groups the 64 hexagrams into eight families of eight by subject. These are a way to compare the questions different figures raise. The shared theme does not change the casting.</p>
    <p>Search for the theme in <strong>All hexagrams</strong> to find the other members of a family.</p>`],
  derived: ['Derived hexagrams', `
    <p>The target changes exactly the moving lines. The opposite switches all six, and the inverse turns the figure upside down. The other calculations use the original six lines regardless of movement.</p>
    <p>A nuclear operation builds a new hexagram from two sets of three lines. For the primary operation, take 2–4 below and 3–5 above. For example, 25 becomes 53. The other four patterns use different windows.</p>
    <p>“Double” and “triple” repeat the same operation. Two applications of the primary operation always reach 1, 2, 63 or 64. The first two remain fixed and the last two alternate.</p>`],
  sources: ['Sources and credits', `
    <p>The names, trigram numbering, theme groups, line roles and structural analysis follow Edward A. Hacker’s <cite>The I Ching Handbook</cite>, especially pp. 12–14, 33, 37, 68–72, 75–98, 104 and 130–138. English names may differ from Legge’s.</p>
    <p>The Chinese judgments and line texts come from the <cite>Zhouyi</cite>. The Great Images belong to the later <cite>Xiang</cite> commentary. The reading text uses traditional characters, editorial punctuation and selected variant readings. Compare <a href="https://www.gutenberg.org/ebooks/25501" target="_blank" rel="noopener">Project Gutenberg</a> and <a href="https://zh.wikisource.org/zh-hant/周易" target="_blank" rel="noopener">Wikisource</a>.</p>
    <p>English translations are from James Legge’s <a href="https://archive.org/details/sacredbooksofchi16conf" target="_blank" rel="noopener"><cite>The Yî King</cite> (1882)</a>. His spellings differ from modern pinyin. The passages marked “In plain English” and the reflection questions were written for this app.</p>
    <p>The code is dedicated to the public domain under CC0. Cormorant Garamond, DM Sans and Noto are provided under the SIL Open Font License.</p>`]
};
