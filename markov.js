/**
 * markov.js – Core Markov Chain implementation
 * Supports: word-level & character-level, configurable order (n-gram)
 */

class MarkovChain {
  constructor(order = 2, mode = 'word') {
    this.order = order;        // n-gram order (context length)
    this.mode  = mode;         // 'word' | 'char'
    this.chain = new Map();    // state -> Map(next -> count)
    this.starts = [];          // valid start states
    this.totalTokens = 0;
    this.trained = false;
  }

  /** Tokenize input text based on mode */
  tokenize(text) {
    if (this.mode === 'char') {
      return text.split('');
    } else {
      // Word mode: split on whitespace, keep punctuation with words
      return text
        .replace(/\s+/g, ' ')
        .trim()
        .split(' ')
        .filter(w => w.length > 0);
    }
  }

  /** Build the Markov chain from input text */
  train(text) {
    this.chain  = new Map();
    this.starts = [];

    const tokens = this.tokenize(text);
    this.totalTokens = tokens.length;

    if (tokens.length < this.order + 1) {
      throw new Error(`Text too short for order-${this.order} chain. Need at least ${this.order + 1} tokens.`);
    }

    // Collect all starting states (beginnings of sentences for word mode)
    for (let i = 0; i <= tokens.length - this.order; i++) {
      const state = this._makeKey(tokens.slice(i, i + this.order));

      if (i === 0 || (this.mode === 'word' && this._isSentenceStart(tokens[i - 1]))) {
        this.starts.push(state);
      }

      if (i + this.order < tokens.length) {
        const next = tokens[i + this.order];
        this._addTransition(state, next);
      }
    }

    // Fallback: if no starts detected, use all states
    if (this.starts.length === 0) {
      this.starts = [this._makeKey(tokens.slice(0, this.order))];
    }

    this.trained = true;
    return this._buildStats();
  }

  _isSentenceStart(token) {
    return /[.!?]$/.test(token);
  }

  _makeKey(tokens) {
    return tokens.join(this.mode === 'char' ? '' : ' ');
  }

  _addTransition(state, next) {
    if (!this.chain.has(state)) {
      this.chain.set(state, new Map());
    }
    const nexts = this.chain.get(state);
    nexts.set(next, (nexts.get(next) || 0) + 1);
  }

  /** Weighted random pick from a Map of (token -> count) */
  _sample(nexts) {
    const total = Array.from(nexts.values()).reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (const [token, count] of nexts) {
      r -= count;
      if (r <= 0) return token;
    }
    // Fallback
    return nexts.keys().next().value;
  }

  /** Generate text of approximately `length` tokens */
  generate(length = 80, seed = null) {
    if (!this.trained) throw new Error('Model not trained yet.');

    // Determine starting state
    let stateTokens;
    if (seed && seed.trim()) {
      stateTokens = this.tokenize(seed.trim()).slice(-this.order);
      // Pad if too short
      while (stateTokens.length < this.order) stateTokens.unshift('');
    } else {
      const startState = this.starts[Math.floor(Math.random() * this.starts.length)];
      stateTokens = this.mode === 'char'
        ? startState.split('')
        : startState.split(' ');
    }

    const result = [...stateTokens];

    for (let i = 0; i < length; i++) {
      const key = this._makeKey(stateTokens);
      const nexts = this.chain.get(key);

      if (!nexts || nexts.size === 0) {
        // Dead end: restart from a random start state
        const fallbackState = this.starts[Math.floor(Math.random() * this.starts.length)];
        stateTokens = this.mode === 'char'
          ? fallbackState.split('')
          : fallbackState.split(' ');
        result.push(this.mode === 'char' ? ' ' : '.');
        continue;
      }

      const next = this._sample(nexts);
      result.push(next);
      stateTokens = [...stateTokens.slice(1), next];
    }

    return this.mode === 'char'
      ? result.join('')
      : result.join(' ');
  }

  /** Build statistics about the model */
  _buildStats() {
    let totalTransitions = 0;
    for (const nexts of this.chain.values()) {
      for (const count of nexts.values()) totalTransitions += count;
    }
    return {
      states:      this.chain.size,
      transitions: totalTransitions,
      tokens:      this.totalTokens,
      starts:      this.starts.length,
    };
  }

  /** Get transition probabilities for a given state */
  getTransitions(state) {
    const nexts = this.chain.get(state);
    if (!nexts) return [];
    const total = Array.from(nexts.values()).reduce((a, b) => a + b, 0);
    return Array.from(nexts.entries())
      .map(([token, count]) => ({ token, count, prob: count / total }))
      .sort((a, b) => b.prob - a.prob);
  }

  /** Return top N states by out-degree */
  getTopStates(n = 10) {
    return Array.from(this.chain.entries())
      .map(([state, nexts]) => ({
        state,
        degree: nexts.size,
        total: Array.from(nexts.values()).reduce((a, b) => a + b, 0),
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, n);
  }

  /** Export transition matrix for top states */
  getTransitionMatrix(topN = 12) {
    const topStates = this.getTopStates(topN).map(s => s.state);
    const matrix = [];
    for (const from of topStates) {
      const row = { state: from, transitions: {} };
      const nexts = this.chain.get(from);
      const total = nexts ? Array.from(nexts.values()).reduce((a,b)=>a+b,0) : 1;
      for (const to of topStates) {
        row.transitions[to] = nexts ? ((nexts.get(to) || 0) / total) : 0;
      }
      matrix.push(row);
    }
    return { states: topStates, matrix };
  }
}

// Export globally
window.MarkovChain = MarkovChain;
