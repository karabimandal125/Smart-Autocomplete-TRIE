"""
trie.py
-------
A Trie (prefix tree) implementation for a Smart AutoComplete Search Engine.

Time complexity (n = length of word/prefix):
    insert          -> O(n)
    search          -> O(n)
    starts_with     -> O(n)
    get_suggestions -> O(n + k)  where k = number of matching words collected
"""

from collections import deque


class TrieNode:
    __slots__ = ("children", "is_end", "freq")

    def __init__(self):
        self.children = {}   # char -> TrieNode
        self.is_end = False  # marks end of a valid word
        self.freq = 0        # how many times this word has been searched/selected


class Trie:
    def __init__(self):
        self.root = TrieNode()
        self._size = 0  # number of distinct words stored

    # ---------- Core operations ----------

    def insert(self, word, freq=0):
        """Insert a word into the trie. O(n)."""
        word = word.lower().strip()
        if not word:
            return
        node = self.root
        for ch in word:
            node = node.children.setdefault(ch, TrieNode())
        if not node.is_end:
            self._size += 1
        node.is_end = True
        node.freq = max(node.freq, freq)

    def search(self, word):
        """Exact word lookup. O(n)."""
        node = self._find_node(word.lower().strip())
        return node is not None and node.is_end

    def starts_with(self, prefix):
        """Check whether any word in the trie starts with this prefix. O(n)."""
        return self._find_node(prefix.lower().strip()) is not None

    def _find_node(self, prefix):
        node = self.root
        for ch in prefix:
            node = node.children.get(ch)
            if node is None:
                return None
        return node

    # ---------- Suggestions ----------

    def _collect(self, node, prefix, results):
        """Iterative BFS/DFS collection of all words under a node (avoids recursion limits)."""
        stack = [(node, prefix)]
        while stack:
            cur, pfx = stack.pop()
            if cur.is_end:
                results.append((pfx, cur.freq))
            for ch, child in cur.children.items():
                stack.append((child, pfx + ch))

    def get_suggestions(self, prefix, limit=10):
        """
        Return up to `limit` words starting with `prefix`, ranked by:
        1. search frequency (descending)
        2. shorter word length (closer matches first)
        3. alphabetical order
        """
        prefix = prefix.lower().strip()
        node = self._find_node(prefix)
        if node is None:
            return []
        results = []
        self._collect(node, prefix, results)
        results.sort(key=lambda item: (-item[1], len(item[0]), item[0]))
        return [word for word, _freq in results[:limit]]

    def get_top_words(self, limit=10):
        """Return the most frequently searched words across the whole trie."""
        results = []
        self._collect(self.root, "", results)
        results.sort(key=lambda item: (-item[1], item[0]))
        return [{"word": w, "freq": f} for w, f in results[:limit] if f > 0][:limit]

    def all_words(self):
        results = []
        self._collect(self.root, "", results)
        results.sort(key=lambda item: item[0])
        return results

    # ---------- Mutation helpers ----------

    def increment_freq(self, word):
        """Bump the frequency counter for a word (e.g. when a user selects it)."""
        node = self._find_node(word.lower().strip())
        if node and node.is_end:
            node.freq += 1
            return node.freq
        return None

    def delete(self, word):
        """Delete a word from the trie, pruning now-unused branches. O(n)."""
        word = word.lower().strip()

        def _delete(node, depth):
            if depth == len(word):
                if not node.is_end:
                    return False
                node.is_end = False
                self._size -= 1
                return len(node.children) == 0
            ch = word[depth]
            child = node.children.get(ch)
            if not child:
                return False
            should_prune_child = _delete(child, depth + 1)
            if should_prune_child:
                del node.children[ch]
                return len(node.children) == 0 and not node.is_end
            return False

        if self.search(word):
            _delete(self.root, 0)
            return True
        return False

    def __len__(self):
        return self._size


# ---------- Fuzzy search (Advanced feature) ----------

def levenshtein(a, b, max_dist=None):
    """
    Classic edit-distance (insert/delete/substitute) between two strings.
    Used to power fuzzy search, e.g. 'aplpe' -> 'apple'.
    """
    if a == b:
        return 0
    la, lb = len(a), len(b)
    if max_dist is not None and abs(la - lb) > max_dist:
        return max_dist + 1  # short-circuit, definitely too far

    prev = list(range(lb + 1))
    for i in range(1, la + 1):
        curr = [i] + [0] * lb
        for j in range(1, lb + 1):
            cost = 0 if a[i - 1] == b[j - 1] else 1
            curr[j] = min(
                prev[j] + 1,       # deletion
                curr[j - 1] + 1,   # insertion
                prev[j - 1] + cost # substitution
            )
        prev = curr
    return prev[lb]


def fuzzy_search(trie: Trie, query, limit=10, max_dist=2):
    """
    Return words in the trie that are within `max_dist` edit-distance of `query`.
    Sorted by (edit distance, -freq, word) so closer & more popular matches float up.
    """
    query = query.lower().strip()
    if not query:
        return []
    candidates = []
    for word, freq in trie.all_words():
        dist = levenshtein(query, word, max_dist=max_dist)
        if dist <= max_dist:
            candidates.append((dist, -freq, word))
    candidates.sort()
    return [word for _d, _f, word in candidates[:limit]]
