# 🤖 Text Generation with Markov Chains

<div align="center">

![Markov Chain Banner](https://img.shields.io/badge/Task--03-Markov%20Chain%20Text%20Generator-7c3aed?style=for-the-badge&logo=ai&logoColor=white)
![HTML](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

**Prodigy InfoTech | AI & ML Internship | Task 03**

[🚀 Live Demo](#how-to-run) • [📖 Features](#features) • [🧠 How It Works](#how-it-works) • [📸 Screenshots](#screenshots)

</div>

---

## 📌 Project Overview

A fully interactive **Text Generation tool** powered by **Markov Chain** statistical models — built with pure HTML, CSS, and JavaScript (no libraries or frameworks).

The model learns patterns from any training text and generates new, statistically coherent text sequences — word by word or character by character — based on transition probabilities learned from the input data.

> **"A Markov chain is a stochastic model describing a sequence of possible events in which the probability of each event depends only on the state attained in the previous event."**

---

## ✨ Features

| Feature | Description |
|--------|-------------|
| 🔤 **Word-Level Mode** | Learns and generates text word by word |
| 🔡 **Character-Level Mode** | Learns letter transitions, can invent new words |
| 🎛️ **Chain Order (1–4)** | Controls n-gram context window size |
| 🌱 **Seed Text** | Guide generation from any starting word/phrase |
| 🎭 **5 Preset Texts** | Shakespeare, Science, Poetry, News, Technology |
| ✏️ **Custom Training Text** | Paste any text to train your own model |
| 🕸️ **Force-Directed Graph** | Animated canvas visualization of state transitions |
| 📊 **Transition Matrix** | Heatmap of top state-to-state probabilities |
| 🔍 **State Inspector** | Click any node to explore its transition probabilities |
| 📥 **Download Output** | Save generated text as `.txt` file |
| 🔁 **Per-Variant Regen** | Regenerate individual outputs without retraining |

---

## 🧠 How It Works

### 1. Training Phase
The model scans the training text and records, for each sequence of **N tokens** (N-gram), what tokens follow it and how often.

```
P(wₙ | wₙ₋₁) = count(wₙ₋₁, wₙ) / count(wₙ₋₁)
```

### 2. Generation Phase
Starting from a seed state, the model **randomly samples** the next token proportional to the learned probabilities. This repeats until the desired length is reached.

```
next_token = weighted_random_sample(transitions[current_state])
```

### 3. Chain Order Effect

| Order | Context Used | Output Style |
|-------|-------------|--------------|
| 1st   | 1 word/char | Very random, creative |
| 2nd   | 2 words/chars | Somewhat coherent |
| 3rd   | 3 words/chars | More structured |
| 4th   | 4 words/chars | Very close to source |

### 4. Word vs Character Level

- **Word-level** → Maintains real vocabulary, better sentence structure
- **Character-level** → Can generate new words, needs more data

---

## 📁 Project Structure

```
PRODIGY_GA_03/
│
├── index.html      # Main UI — 4 interactive sections
├── style.css       # Dark purple glassmorphism theme
├── markov.js       # Core Markov Chain engine (word + char modes)
├── viz.js          # Canvas force-directed graph visualizer
└── app.js          # UI controller + preset training texts
```

---

## 🚀 How to Run

### ▶️ Option 1 — Direct (No Installation)
```bash
# Simply double-click index.html
# OR open in any browser by dragging the file
```

### ▶️ Option 2 — VS Code Live Server
1. Open the project folder in **VS Code**
2. Install **Live Server** extension
3. Right-click `index.html` → **Open with Live Server**
4. Opens at `http://127.0.0.1:5500`

### ▶️ Option 3 — Python HTTP Server
```bash
cd PRODIGY_GA_03
python -m http.server 8000
# Visit http://localhost:8000
```

> ✅ No dependencies. No npm install. No build step. Just open and use!

---

## 🎮 Usage Guide

```
1. Choose Mode      →  Word Level  OR  Character Level
2. Set Order        →  Drag slider (1 = creative, 4 = structured)
3. Pick Preset      →  Shakespeare / Science / Poetry / News / Tech
                       OR paste your own custom text
4. Click Train      →  Model learns patterns from your text
5. Set Length       →  How many words/chars to generate
6. Add Seed (opt.)  →  Starting word/phrase for generation
7. Click Generate   →  Create new text variants
8. Explore Graph    →  Click nodes in the visualization to inspect
```

---

## 🖥️ Tech Stack

- **HTML5** — Semantic structure, accessible markup
- **CSS3** — Custom properties, glassmorphism, CSS Grid, animations
- **Vanilla JavaScript** — Zero dependencies, ES6+ features
- **Canvas API** — Force-directed graph rendering
- **Web Fonts** — Inter + JetBrains Mono (Google Fonts)

---

## 📐 Algorithm Details

```javascript
// Core n-gram chain building
for (let i = 0; i <= tokens.length - order; i++) {
  const state = tokens.slice(i, i + order).join(' ');
  const next  = tokens[i + order];
  chain[state][next] = (chain[state][next] || 0) + 1;
}

// Weighted random sampling
function sample(transitions) {
  const total = sum(transitions.values());
  let r = Math.random() * total;
  for (const [token, count] of transitions) {
    r -= count;
    if (r <= 0) return token;
  }
}
```

---

## 🎯 Learning Outcomes

- ✅ Understanding of **probabilistic language models**
- ✅ Implementing **n-gram statistical analysis**
- ✅ **Weighted random sampling** from probability distributions
- ✅ Visualizing **graph data structures** with Canvas API
- ✅ Building **interactive AI tools** with vanilla JavaScript

---

## 👨‍💻 Author

**Prodigy InfoTech Internship — AI & ML Track**

- 🏢 Organization: [Prodigy InfoTech](https://prodigyinfotech.dev)
- 📌 Task: 03 / 05
- 🔗 GitHub: [@code-master11](https://github.com/code-master11)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<div align="center">

⭐ **Star this repo if you found it helpful!** ⭐

`#ProdigyInfoTech` `#MarkovChains` `#TextGeneration` `#NLP` `#AI` `#MachineLearning`

</div>
