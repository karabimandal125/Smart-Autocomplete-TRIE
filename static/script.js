// ============================================================
// Smart AutoComplete — frontend logic
// ============================================================

const searchInput = document.getElementById("searchInput");
const suggestionsList = document.getElementById("suggestionsList");
const statusLine = document.getElementById("statusLine");
const triePath = document.getElementById("triePath");
const clearBtn = document.getElementById("clearBtn");
const micBtn = document.getElementById("micBtn");
const darkModeToggle = document.getElementById("darkModeToggle");
const recentList = document.getElementById("recentList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const topList = document.getElementById("topList");
const newWordInput = document.getElementById("newWordInput");
const addWordBtn = document.getElementById("addWordBtn");

const RECENT_KEY = "autocomplete_recent_searches";
const THEME_KEY = "autocomplete_theme";
const MAX_RECENT = 8;

let activeIndex = -1;
let debounceTimer = null;

// ---------------- Dark mode ----------------
function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  darkModeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
}
applyTheme(localStorage.getItem(THEME_KEY) || "light");

darkModeToggle.addEventListener("click", () => {
  const next = document.body.classList.contains("dark") ? "light" : "dark";
  applyTheme(next);
  localStorage.setItem(THEME_KEY, next);
});

// ---------------- Trie-path breadcrumb ----------------
function renderTriePath(query) {
  triePath.innerHTML = "";
  const rootNode = document.createElement("span");
  rootNode.className = "node";
  rootNode.textContent = "•";
  triePath.appendChild(rootNode);

  for (const ch of query) {
    const arrow = document.createElement("span");
    arrow.className = "arrow";
    arrow.textContent = "→";
    triePath.appendChild(arrow);

    const node = document.createElement("span");
    node.className = "node";
    node.textContent = ch;
    triePath.appendChild(node);
  }
}

// ---------------- Highlighting ----------------
function highlightMatch(word, query) {
  if (!query) return word;
  const lowerWord = word.toLowerCase();
  const lowerQuery = query.toLowerCase();
  const idx = lowerWord.indexOf(lowerQuery);
  if (idx === -1) return word; // fuzzy match, no clean substring to bold
  return (
    word.slice(0, idx) +
    "<mark>" + word.slice(idx, idx + query.length) + "</mark>" +
    word.slice(idx + query.length)
  );
}

// ---------------- Suggestions rendering ----------------
function renderSuggestions(results, query, mode) {
  suggestionsList.innerHTML = "";
  activeIndex = -1;

  if (results.length === 0) {
    suggestionsList.classList.add("hidden");
    statusLine.textContent = query ? `No matches for "${query}"` : "";
    statusLine.classList.remove("fuzzy");
    return;
  }

  results.forEach((word) => {
    const li = document.createElement("li");
    li.innerHTML = `<span class="word-label">${highlightMatch(word, query)}</span>`;

    const delBtn = document.createElement("button");
    delBtn.className = "del-tag";
    delBtn.title = `Remove "${word}"`;
    delBtn.textContent = "🗑";
    delBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      deleteWord(word);
    });
    li.appendChild(delBtn);

    li.addEventListener("click", () => selectSuggestion(word));
    suggestionsList.appendChild(li);
  });

  suggestionsList.classList.remove("hidden");
  statusLine.classList.toggle("fuzzy", mode === "fuzzy");
  statusLine.textContent =
    mode === "fuzzy"
      ? `No exact prefix match — showing closest words to "${query}"`
      : `${results.length} suggestion${results.length > 1 ? "s" : ""}`;
}

// ---------------- API calls ----------------
async function fetchSuggestions(query) {
  const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
  return res.json();
}

async function selectSuggestion(word) {
  searchInput.value = word;
  renderTriePath(word);
  suggestionsList.classList.add("hidden");
  addToRecent(word);

  try {
    await fetch("/api/select", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ word }),
    });
  } catch (err) {
    console.error("Failed to record selection", err);
  }
  loadTopWords();
}

async function deleteWord(word) {
  try {
    const res = await fetch(`/api/word/${encodeURIComponent(word)}`, { method: "DELETE" });
    if (res.ok) {
      runSearch(searchInput.value); // refresh suggestion list
      loadTopWords();
    }
  } catch (err) {
    console.error("Failed to delete word", err);
  }
}

async function addWord() {
  const word = newWordInput.value.trim().toLowerCase();
  if (!word) return;
  try {
    const res = await fetch("/api/word", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ word }),
    });
    if (res.ok) {
      newWordInput.value = "";
      statusLine.textContent = `Added "${word}" to the dictionary`;
      statusLine.classList.remove("fuzzy");
    } else {
      const data = await res.json();
      statusLine.textContent = data.error || "Could not add word";
    }
  } catch (err) {
    console.error("Failed to add word", err);
  }
}

async function loadTopWords() {
  try {
    const res = await fetch("/api/top?limit=6");
    const data = await res.json();
    renderTopWords(data.results || []);
  } catch (err) {
    console.error("Failed to load top words", err);
  }
}

function renderTopWords(items) {
  topList.innerHTML = "";
  if (items.length === 0) {
    topList.innerHTML = `<li class="empty-state">No searches recorded yet</li>`;
    return;
  }
  const maxFreq = Math.max(...items.map((i) => i.freq));
  items.forEach((item, i) => {
    const li = document.createElement("li");
    const pct = Math.max(8, Math.round((item.freq / maxFreq) * 100));
    li.innerHTML = `
      <span class="rank">${i + 1}</span>
      <span class="word">${item.word}</span>
      <span class="bar-track"><span class="bar-fill" style="width:${pct}%"></span></span>
    `;
    topList.appendChild(li);
  });
}

// ---------------- Recent searches (localStorage) ----------------
function getRecent() {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY)) || [];
  } catch {
    return [];
  }
}

function addToRecent(word) {
  let recent = getRecent().filter((w) => w !== word);
  recent.unshift(word);
  recent = recent.slice(0, MAX_RECENT);
  localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
  renderRecent();
}

function renderRecent() {
  const recent = getRecent();
  recentList.innerHTML = "";
  if (recent.length === 0) {
    recentList.classList.add("empty-state");
    recentList.textContent = "No recent searches yet";
    return;
  }
  recentList.classList.remove("empty-state");
  recent.forEach((word) => {
    const li = document.createElement("li");
    li.textContent = word;
    li.addEventListener("click", () => {
      searchInput.value = word;
      renderTriePath(word);
      runSearch(word);
      searchInput.focus();
    });
    recentList.appendChild(li);
  });
}

clearHistoryBtn.addEventListener("click", () => {
  localStorage.removeItem(RECENT_KEY);
  renderRecent();
});

// ---------------- Search flow ----------------
async function runSearch(query) {
  if (!query.trim()) {
    suggestionsList.classList.add("hidden");
    statusLine.textContent = "";
    return;
  }
  const data = await fetchSuggestions(query);
  renderSuggestions(data.results, query, data.mode);
}

searchInput.addEventListener("input", (e) => {
  const value = e.target.value;
  renderTriePath(value);
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => runSearch(value), 150);
});

// Keyboard navigation (up/down/enter/escape)
searchInput.addEventListener("keydown", (e) => {
  const items = Array.from(suggestionsList.querySelectorAll("li"));
  if (items.length === 0 || suggestionsList.classList.contains("hidden")) return;

  if (e.key === "ArrowDown") {
    e.preventDefault();
    activeIndex = (activeIndex + 1) % items.length;
    updateActive(items);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    activeIndex = (activeIndex - 1 + items.length) % items.length;
    updateActive(items);
  } else if (e.key === "Enter") {
    if (activeIndex >= 0) {
      items[activeIndex].querySelector(".word-label").click?.();
      const word = items[activeIndex].querySelector(".word-label").textContent;
      selectSuggestion(word);
    }
  } else if (e.key === "Escape") {
    suggestionsList.classList.add("hidden");
  }
});

function updateActive(items) {
  items.forEach((li, i) => li.classList.toggle("active", i === activeIndex));
  items[activeIndex]?.scrollIntoView({ block: "nearest" });
}

clearBtn.addEventListener("click", () => {
  searchInput.value = "";
  renderTriePath("");
  suggestionsList.classList.add("hidden");
  statusLine.textContent = "";
  searchInput.focus();
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".search-box") && !e.target.closest(".suggestions")) {
    suggestionsList.classList.add("hidden");
  }
});

addWordBtn.addEventListener("click", addWord);
newWordInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addWord();
});

// ---------------- Voice search (Advanced feature) ----------------
micBtn.addEventListener("click", () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    statusLine.textContent = "Voice search isn't supported in this browser";
    return;
  }
  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.interimResults = false;

  micBtn.textContent = "🔴";
  recognition.start();

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    searchInput.value = transcript;
    renderTriePath(transcript);
    runSearch(transcript);
  };
  recognition.onend = () => { micBtn.textContent = "🎙️"; };
  recognition.onerror = () => { micBtn.textContent = "🎙️"; };
});

// ---------------- Init ----------------
renderRecent();
loadTopWords();
