# 🚀 SmartSearch AI – Trie-Based Autocomplete Search Engine

A fast and intelligent **Autocomplete Search Engine** built using the **Trie (Prefix Tree)** data structure. The application provides real-time search suggestions, efficient prefix searching, search analytics, and a modern responsive interface.

---

## 📌 Overview

SmartSearch AI demonstrates how the **Trie** data structure can be used to build scalable autocomplete systems similar to those used in search engines, IDEs, dictionaries, and contact search applications.

The project focuses on efficient searching with **O(k)** time complexity, where **k** is the length of the search prefix.

---

## ✨ Features

* 🔍 Real-time autocomplete suggestions
* 🌳 Trie-based prefix search
* ⚡ Fast search with O(k) complexity
* 📚 Search history
* ⭐ Popular search ranking
* 🌙 Dark/Light mode support
* 📱 Responsive UI
* 📊 Search analytics dashboard
* ➕ Add and manage words
* 🗑️ Delete words
* 💾 JSON-based dictionary storage

### Planned Enhancements

* 🎤 Voice Search
* 🤖 AI-powered search suggestions
* 🔠 Typo correction (Levenshtein Distance)
* 🌍 Multi-language support
* 📂 Category-based filtering
* ⭐ Bookmark favorite searches
* 👤 User authentication
* ☁️ Cloud deployment

---

## 🛠️ Tech Stack

### Frontend

* HTML
* CSS
* JavaScript

### Backend

* Python
* Flask

### Data Structure

* Trie (Prefix Tree)

### Storage

* JSON

### Tools

* Git
* GitHub
* VS Code

---

## 📂 Project Structure

```text
autocomplete-trie/
│
├── static/
│   ├── style.css
│   └── script.js
│
├── templates/
│   └── index.html
│
├── trie.py
├── app.py
├── words.json
├── requirements.txt
└── README.md
```

---

## ⚙️ Installation

### Clone the repository

```bash
git clone https://github.com/karabimandal125/Smart-Autocomplete-TRIE.git
```

```bash
cd Smart-Autocomplete-TRIE
```

---

### Create a virtual environment

#### Windows

```bash
python -m venv venv
```

#### macOS/Linux

```bash
python3 -m venv venv
```

---

### Activate the environment

#### Windows

```bash
venv\Scripts\activate
```

#### macOS/Linux

```bash
source venv/bin/activate
```

---

### Install dependencies

```bash
pip install -r requirements.txt
```

---

### Run the application

```bash
python app.py
```

Open your browser and visit:

```text
http://127.0.0.1:5000
```

---

## 🧠 How It Works

1. Load words into a Trie.
2. User enters a search prefix.
3. The Trie traverses character by character.
4. Matching words are collected.
5. Suggestions are displayed instantly.

---

## 📈 Time Complexity

| Operation     | Complexity |
| ------------- | ---------- |
| Insert Word   | O(k)       |
| Search Word   | O(k)       |
| Prefix Search | O(k)       |
| Autocomplete  | O(k + m)   |

**k** = Length of the input word

**m** = Number of matching suggestions returned

---

## 💡 Applications

* Search Engines
* Contact Search
* Dictionary Applications
* IDE Code Completion
* E-commerce Product Search
* File Search Systems
* Command Line Autocomplete

---

## 🎯 Learning Outcomes

Through this project, I learned:

* Trie Data Structure
* Prefix Search Algorithms
* Recursive Tree Traversal
* Flask REST APIs
* Frontend & Backend Integration
* JSON Data Handling
* Git & GitHub Workflow
* Algorithm Time Complexity Analysis



## 🚀 Future Scope

* AI-powered ranking
* Voice search
* Fuzzy search
* Search recommendation engine
* User profiles
* Database integration (MongoDB/PostgreSQL)
* Docker deployment
* AWS hosting

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository.
2. Create a new branch.
3. Commit your changes.
4. Submit a Pull Request.



## 👩‍💻 Author

**Karabi Mandal**

B.Tech – Computer Science & Engineering

Passionate about Data Structures, Algorithms, Web Development, and Building Real-World Software Projects.

GitHub: https://github.com/karabimandal125

LinkedIn: https://www.linkedin.com/in/karabi-mandal-891070303/
