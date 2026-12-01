# Mirna's Learning App (تطبيق ميرنا التعليمي)

An interactive, child-friendly web learning suite built with vanilla HTML, CSS, and JavaScript covering Arabic literacy & grammar, Mathematics & Geometry, Logic & Puzzles, Science, French, English, Quran & Islamic Studies, and Arab World Geography.

## Running Locally

Serve the repository root with any static HTTP server:

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8080/index.html` in a modern browser.

## Running Automated Tests

Requires Node.js >= 18:

```bash
npm test
```

## Optional Audio Generation Scripts

To regenerate science lesson audio assets, provide your OpenAI API key via environment variable (never commit keys into source files):

```bash
OPENAI_API_KEY="sk-..." node scripts/generate_science_audio.js
```
