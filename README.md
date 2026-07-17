# Smart AutoComplete Search Engine (Trie-based)

A real-time autocomplete search engine, like the Google search box, built on a
**Trie (prefix tree)** for fast prefix lookups, with a Flask backend and a
vanilla JS/HTML/CSS frontend.

## Features

**Basic**
- Search box with live suggestions while typing
- Prefix search powered by a custom Trie (`trie.py`)
- Fast lookup: O(n) insert/search/prefix-search, n = word length

**Intermediate**
- Recent searches (stored in `localStorage`, click to re-run)
- Top searched words panel, ranked by frequency
- Matching letters highlighted in each suggestion
- Dark mode toggle (persisted across visits)

**Advanced**
- Fuzzy search fallback: a typo like `aplpe` still finds `apple` via
  Levenshtein edit-distance when no exact prefix matches
- Ranking based on popularity (search/selection frequency)
- Voice search via the Web Speech API (mic button)
- Add / delete words from the dictionary at runtime
- Search frequency persisted back to `words.json`

## Project Structure

```
autocomplete-trie/
│
├── static/
│   ├── style.css
│   └── script.js
│
├── templates/
│   └── index.html
│
├── trie.py            # Trie data structure + fuzzy search
├── app.py             # Flask app & REST API
├── words.json         # Seed dataset {word: frequency}
├── README.md
└── requirements.txt
```

## How the Trie Works

Words `cat`, `car`, `cart`, `camera` share the prefix `ca`:

```
(root)
   |
   c
   |
   a
  / \
 t   r
     |\
     t ...
```

Searching for prefix `"ca"` walks `root → c → a`, then a DFS/BFS collects
every complete word beneath that node — `cat`, `car`, `cart`, `camera`.

| Operation      | Complexity | n = |
|----------------|-----------|-----|
| Insert         | O(n)      | length of word |
| Search         | O(n)      | length of word |
| Prefix Search  | O(n + k)  | length of prefix + k matches returned |

## Setup

```bash
cd autocomplete-trie
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Then open **http://127.0.0.1:5000** in your browser.

## API Reference

| Method | Endpoint                | Description                              |
|--------|--------------------------|-------------------------------------------|
| GET    | `/api/search?q=app`     | Ranked prefix suggestions (fuzzy fallback) |
| POST   | `/api/select`           | `{"word": "apple"}` — bumps its frequency |
| GET    | `/api/top?limit=10`     | Most-searched words                       |
| POST   | `/api/word`             | `{"word": "..."}` — add a new word        |
| DELETE | `/api/word/<word>`      | Remove a word from the dictionary         |

Example:

```
GET /api/search?q=app
```

```json
{
  "query": "app",
  "mode": "prefix",
  "results": ["app", "apply", "apple", "application"]
}
```

## Extending the Dataset

`words.json` currently ships with ~60 seed words and starting frequencies.
Drop in a larger word list (e.g. an English dictionary or your own product
catalog) as `{"word": frequency, ...}` and restart the app — everything
else (ranking, fuzzy search, persistence) works unchanged.

## Deployment

Any Python host works — Render, PythonAnywhere, Railway, Fly.io. Typical
flow:
1. Push this folder to a GitHub repo.
2. Connect the repo to your host of choice, with the start command
   `gunicorn app:app` (add `gunicorn` to `requirements.txt` for production).
3. Add the live link to your resume/portfolio.

## Resume Blurb

> **Smart Autocomplete Search Engine using Trie** — Developed a real-time
> autocomplete system using the Trie data structure with efficient prefix
> search (O(n)). Built a responsive web interface with Python (Flask),
> JavaScript, HTML, and CSS, supporting ranked suggestions, fuzzy-match
> typo tolerance, and dynamic search functionality.
