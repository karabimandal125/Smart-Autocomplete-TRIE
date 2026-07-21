"""
app.py
------
Flask backend for the Smart AutoComplete Search Engine.

Endpoints:
    GET  /                       -> serves the frontend
    GET  /api/search?q=<prefix>  -> ranked prefix suggestions (falls back to fuzzy search)
    POST /api/select             -> body {"word": "..."} bumps a word's search frequency
    GET  /api/top?limit=10       -> most-searched words
    POST /api/word               -> body {"word": "..."} adds a new word to the trie
    DELETE /api/word/<word>      -> removes a word from the trie
"""

import json
import os
import threading

from flask import Flask, jsonify, render_template, request

from trie import Trie, fuzzy_search

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
WORDS_FILE = os.path.join(BASE_DIR, "words.json")

app = Flask(__name__)

trie = Trie()
_lock = threading.Lock()  # guards writes to words.json / trie mutations


def load_words():
    """Load the seed dataset from words.json into the trie."""
    with open(WORDS_FILE, "r", encoding="utf-8") as f:
        data = json.load(f)
    for word, freq in data.items():
        trie.insert(word, freq)


def persist_words():
    """Write the current trie state back to words.json so frequencies survive restarts."""
    data = {word: freq for word, freq in trie.all_words()}
    with open(WORDS_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, sort_keys=True)


load_words()


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/search")
def api_search():
    q = request.args.get("q", "")
    limit = int(request.args.get("limit", 8))

    if not q.strip():
        return jsonify({"query": q, "mode": "empty", "results": []})

    results = trie.get_suggestions(q, limit=limit)
    mode = "prefix"

    if not results:
        # Advanced feature: fuzzy fallback so typos like "aplpe" still find "apple"
        results = fuzzy_search(trie, q, limit=limit, max_dist=2)
        mode = "fuzzy"

    return jsonify({"query": q, "mode": mode, "results": results})


@app.route("/api/select", methods=["POST"])
def api_select():
    payload = request.get_json(silent=True) or {}
    word = payload.get("word", "")
    if not word:
        return jsonify({"error": "word is required"}), 400

    with _lock:
        new_freq = trie.increment_freq(word)
        if new_freq is None:
            # word wasn't in the trie yet (rare) -> add it fresh
            trie.insert(word, 1)
            new_freq = 1
        persist_words()

    return jsonify({"word": word, "freq": new_freq})


@app.route("/api/top")
def api_top():
    limit = int(request.args.get("limit", 10))
    return jsonify({"results": trie.get_top_words(limit=limit)})


@app.route("/api/word", methods=["POST"])
def api_add_word():
    payload = request.get_json(silent=True) or {}
    word = payload.get("word", "").strip().lower()
    if not word or not word.isalpha():
        return jsonify({"error": "provide a valid alphabetic word"}), 400

    with _lock:
        trie.insert(word, 0)
        persist_words()

    return jsonify({"word": word, "message": "added"})


@app.route("/api/word/<word>", methods=["DELETE"])
def api_delete_word(word):
    with _lock:
        deleted = trie.delete(word)
        if deleted:
            persist_words()

    if deleted:
        return jsonify({"word": word, "message": "deleted"})
    return jsonify({"error": f"'{word}' not found"}), 404


if __name__ == "__main__":
    app.run(debug=True, port=5000)
