# Fonts

Four families. Jannon is WOFF; Basier Square Mono is WOFF2. Web use is allowed. `robots.txt` still disallows `/fonts/`.

Jannon Text is the reading face. The family name is "Jannon Text". Body text, the nav, the footer, the "Adam Quire." strapline, and the frontispiece intro.

- `JannonText.woff`, regular, weight 400
- `JannonText-Italic.woff`, italic, weight 400
- `JannonText-Medium.woff`, medium, weight 500
- `JannonText-MediumItalic.woff`, medium italic, weight 500
- `JannonText-Bold.woff`, bold, weight 700
- `JannonText-BoldItalic.woff`, bold italic, weight 700

Running text is 400, with old-style figures. Strong is 700. The medium files are declared and not used. `.dlig` adds discretionary and historical ligatures.

Jannon Antiqua is the display face. The family name is "Jannon Antiqua". The wordmark, every heading, and the essay and poem titles.

- `JannonAntiquaPro.woff`, regular, weight 400
- `JannonAntiquaPro-Italic.woff`, italic, weight 400

`.smallcaps` uses this face, with real small caps (`smcp` and `c2sc`).

Jannon Sans Book is the quiet face. The family name is "Jannon Sans". Kept loaded; unused after the content note was folded into the intro. Nowhere else.

- `JannonSans-Book.woff`, book, weight 400
- `JannonSans-BookItalic.woff`, book italic, weight 400

Basier Square Mono (Atipo) is the poem face. The family name is "Basier Square Mono". Poem text, poem titles, the contents list, the end mark, Evidence captions, dates and numbers.

- `basiersquaremono-regular-webfont.woff2`, regular, weight 400
- `basiersquaremono-regularitalic-webfont.woff2`, italic, weight 400

Text, Antiqua and Sans use `format("woff")` and `font-display: swap`. Basier uses `format("woff2")` and `font-display: swap`. `font-synthesis` is none, so a missing weight or style is never faked.
