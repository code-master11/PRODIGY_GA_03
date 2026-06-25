/**
 * app.js – Application logic & UI controller
 * Markov Chain Text Generator — Task-03
 */

/* ============================================================
   Preset Training Texts
   ============================================================ */
const PRESETS = {
  shakespeare: `To be or not to be that is the question whether tis nobler in the mind to suffer the slings and arrows of outrageous fortune or to take arms against a sea of troubles and by opposing end them to die to sleep no more and by a sleep to say we end the heartache and the thousand natural shocks that flesh is heir to tis a consummation devoutly to be wished to die to sleep to sleep perchance to dream ay there is the rub for in that sleep of death what dreams may come when we have shuffled off this mortal coil must give us pause there is the respect that makes calamity of so long life for who would bear the whips and scorns of time the oppressors wrong the proud mans contumely the pangs of despised love the laws delay the insolence of office and the spurns that patient merit of the unworthy takes when he himself might his quietus make with a bare bodkin who would fardels bear to grunt and sweat under a weary life but that the dread of something after death the undiscovered country from whose bourn no traveller returns puzzles the will and makes us rather bear those ills we have than fly to others that we know not of thus conscience does make cowards of us all and thus the native hue of resolution is sicklied over with the pale cast of thought and enterprises of great pith and moment with this regard their currents turn awry and lose the name of action soft you now the fair Ophelia Nymph in thy orisons be all my sins remembered`,

  science: `The universe began approximately 13.8 billion years ago in an event known as the Big Bang. At that moment all matter energy space and time came into existence from an incredibly hot and dense singularity. The laws of physics as we understand them govern the behavior of matter and energy at all scales from the subatomic realm of quantum mechanics to the cosmic scale of general relativity. Atoms are composed of protons neutrons and electrons held together by fundamental forces. Protons and neutrons are themselves made of quarks bound by the strong nuclear force. Electrons orbit the nucleus and participate in chemical reactions that form molecules. DNA is the molecule of life carrying genetic information in a sequence of four nucleotide bases that encode all the instructions needed to build and operate a living organism. Evolution by natural selection explains how species change over generations through the differential reproduction of organisms with heritable traits. The theory of evolution unifies all of biology just as the theory of gravity unifies the motion of objects from falling apples to orbiting planets. The scientific method involves forming hypotheses testing them through experiments and revising our understanding based on empirical evidence. Science is a self-correcting process that has produced our modern understanding of the cosmos from the smallest particles to the largest structures in the universe.`,

  news: `Global leaders gathered in Geneva this week for an emergency summit on climate change and economic stability. The conference brought together representatives from more than 190 nations to discuss coordinated responses to rising sea levels increasing temperatures and the transition to renewable energy sources. Scientists presenting at the summit warned that without immediate action average global temperatures could rise by two degrees Celsius before the end of the century. The economic implications are significant with analysts estimating that climate-related damages could cost the global economy trillions of dollars annually by mid century. Meanwhile central banks around the world are grappling with inflation concerns while trying to maintain economic growth. Technology companies reported strong earnings this quarter driven by increased demand for artificial intelligence products and cloud computing services. The transportation sector is undergoing rapid transformation as electric vehicles gain market share and governments invest in charging infrastructure. International trade negotiations continue as countries seek to balance domestic manufacturing goals with the benefits of global supply chains. Healthcare systems in many countries are still recovering from the strain of recent years and governments are investing in medical research and public health infrastructure.`,

  poem: `The fog comes on little cat feet it sits looking over harbor and city on silent haunches and then moves on. I have measured out my life with coffee spoons and I have known the evenings mornings afternoons. Two roads diverged in a yellow wood and sorry I could not travel both and be one traveler long I stood and looked down one as far as I could to where it bent in the undergrowth. Shall I compare thee to a summers day thou art more lovely and more temperate rough winds do shake the darling buds of May and summers lease hath all too short a date. The sea is calm tonight the tide is full the moon lies fair upon the straits. Something there is that doesnt love a wall that sends the frozen ground swell under it. I wandered lonely as a cloud that floats on high o er vales and hills when all at once I saw a crowd a host of golden daffodils. Because I could not stop for death he kindly stopped for me the carriage held but just ourselves and immortality. Do not go gentle into that good night old age should burn and rave at close of day rage rage against the dying of the light.`,

  tech: `Artificial intelligence and machine learning are transforming every industry from healthcare to finance to transportation. Deep neural networks learn to recognize patterns in vast amounts of data enabling applications that were impossible just a decade ago. Large language models are trained on billions of text tokens and learn to predict the next word in a sequence building an understanding of language that generalizes to many tasks. The transformer architecture revolutionized natural language processing with its attention mechanism that allows the model to consider all parts of the input simultaneously. Cloud computing provides the infrastructure needed to train and deploy these massive models at scale. Distributed computing frameworks allow engineers to parallelize training across thousands of GPUs working in coordination. Software engineering practices have evolved with version control continuous integration and containerization enabling teams to build and deploy complex systems reliably. Open source software has democratized access to cutting edge tools from operating systems to machine learning frameworks. Cybersecurity is an increasingly important field as more critical infrastructure and sensitive data moves online. Quantum computing promises to solve certain problems exponentially faster than classical computers though practical large scale quantum computers remain a future goal. The internet of things connects billions of devices creating new opportunities for automation and data collection.`,

  custom: '',
};

/* ============================================================
   Particle Background
   ============================================================ */
function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  const ctx    = canvas.getContext('2d');
  let W, H, particles;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles = Array.from({ length: 55 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.8 + 0.4,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      alpha: Math.random() * 0.5 + 0.1,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const p of particles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(139,92,246,${p.alpha})`;
      ctx.fill();
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;
    }
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', () => { resize(); createParticles(); });
  resize(); createParticles(); draw();
}

/* ============================================================
   Application State
   ============================================================ */
const state = {
  model:      null,
  viz:        null,
  mode:       'word',
  order:      2,
  preset:     'shakespeare',
  genLength:  80,
  genCount:   1,
  generated:  [],
};

/* ============================================================
   DOM References
   ============================================================ */
const $ = id => document.getElementById(id);

const els = {
  btnWord:        $('btn-word'),
  btnChar:        $('btn-char'),
  orderSlider:    $('order-slider'),
  orderValue:     $('order-value'),
  orderHint:      $('order-hint'),
  presetGrid:     $('preset-grid'),
  trainingText:   $('training-text'),
  charCount:      $('char-count'),
  btnClearText:   $('btn-clear-text'),
  btnTrain:       $('btn-train'),
  btnTrainLabel:  $('btn-train-label'),
  progressWrapper:$('progress-wrapper'),
  progressBar:    $('progress-bar'),
  progressLabel:  $('progress-label'),
  statStates:     $('stat-states'),
  statTransitions:$('stat-transitions'),

  genLength:      $('gen-length'),
  genLengthValue: $('gen-length-value'),
  genUnit:        $('gen-unit'),
  seedInput:      $('seed-input'),
  btnGenerate:    $('btn-generate'),
  btnDownload:    $('btn-download'),
  outputPlaceholder: $('output-placeholder'),
  outputCards:    $('output-cards'),

  vizSearch:      $('viz-search'),
  btnShowTop:     $('btn-show-top'),
  btnShowAll:     $('btn-show-all'),
  vizContainer:   $('viz-container'),
  vizPlaceholder: $('viz-placeholder'),
  vizCanvas:      $('viz-canvas'),
  matrixContainer:$('matrix-container'),
  matrixTable:    $('matrix-table'),
  nodeDetail:     $('node-detail'),
  nodeDetailContent: $('node-detail-content'),
};

/* ============================================================
   Mode Toggle
   ============================================================ */
function initModeToggle() {
  [els.btnWord, els.btnChar].forEach(btn => {
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.mode;
      els.btnWord.classList.toggle('active', state.mode === 'word');
      els.btnChar.classList.toggle('active', state.mode === 'char');
      updateOrderHint();
      updateGenUnit();
    });
  });
}

function updateOrderHint() {
  const o = state.order;
  const unit = state.mode === 'char' ? 'chars' : 'words';
  els.orderHint.textContent = `(${o}-gram: uses ${o} ${unit} as context)`;
}

function updateGenUnit() {
  els.genUnit.textContent = state.mode === 'char' ? 'chars' : 'words';
}

/* ============================================================
   Order Slider
   ============================================================ */
function initOrderSlider() {
  els.orderSlider.addEventListener('input', () => {
    state.order = parseInt(els.orderSlider.value);
    els.orderValue.textContent = state.order;
    updateOrderHint();
  });
}

/* ============================================================
   Presets
   ============================================================ */
function initPresets() {
  els.presetGrid.addEventListener('click', e => {
    const btn = e.target.closest('.preset-btn');
    if (!btn) return;
    const preset = btn.dataset.preset;
    state.preset = preset;
    document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    if (preset !== 'custom') {
      els.trainingText.value = PRESETS[preset];
      updateCharCount();
    } else {
      els.trainingText.value = '';
      els.trainingText.focus();
    }
  });

  // Default load
  els.trainingText.value = PRESETS.shakespeare;
  updateCharCount();
}

/* ============================================================
   Training Text
   ============================================================ */
function updateCharCount() {
  const text  = els.trainingText.value;
  const chars = text.length;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  els.charCount.textContent = `${chars.toLocaleString()} characters · ${words.toLocaleString()} words`;
}

function initTextArea() {
  els.trainingText.addEventListener('input', updateCharCount);
  els.btnClearText.addEventListener('click', () => {
    els.trainingText.value = '';
    updateCharCount();
    document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
    $('preset-custom').classList.add('active');
    state.preset = 'custom';
  });
}

/* ============================================================
   Training
   ============================================================ */
function animateProgress(targetPct, label, duration = 600) {
  return new Promise(resolve => {
    els.progressWrapper.hidden = false;
    els.progressLabel.textContent = label;
    const start = parseFloat(els.progressBar.style.width) || 0;
    const diff  = targetPct - start;
    const t0 = performance.now();
    function step(t) {
      const prog = Math.min((t - t0) / duration, 1);
      els.progressBar.style.width = (start + diff * prog) + '%';
      if (prog < 1) requestAnimationFrame(step);
      else resolve();
    }
    requestAnimationFrame(step);
  });
}

async function trainModel() {
  const text = els.trainingText.value.trim();
  if (!text) {
    showToast('⚠️ Please enter training text first.', 'warn');
    return;
  }

  els.btnTrain.disabled = true;
  els.btnTrainLabel.textContent = 'Training…';
  els.progressBar.style.width = '0%';

  try {
    await animateProgress(30, 'Tokenizing…', 400);
    await sleep(200);

    const model = new MarkovChain(state.order, state.mode);
    await animateProgress(65, 'Building chain…', 500);
    await sleep(100);

    const stats = model.train(text);
    state.model = model;

    await animateProgress(90, 'Analyzing states…', 300);
    await sleep(150);
    await animateProgress(100, 'Done!', 200);
    await sleep(300);

    els.progressWrapper.hidden = true;
    els.progressBar.style.width = '0%';

    // Update stats
    els.statStates.textContent      = `${stats.states.toLocaleString()} States`;
    els.statTransitions.textContent = `${stats.transitions.toLocaleString()} Transitions`;

    // Enable generate
    els.btnGenerate.disabled = false;
    showToast(`✅ Model trained! ${stats.states} states · ${stats.transitions} transitions`, 'success');

    // Build visualization
    buildVisualization();

  } catch (err) {
    els.progressWrapper.hidden = true;
    showToast(`❌ ${err.message}`, 'error');
  } finally {
    els.btnTrain.disabled = false;
    els.btnTrainLabel.textContent = 'Train Model';
  }
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

/* ============================================================
   Generation
   ============================================================ */
function initGenerateControls() {
  els.genLength.addEventListener('input', () => {
    state.genLength = parseInt(els.genLength.value);
    els.genLengthValue.textContent = state.genLength;
  });

  document.querySelectorAll('.variant-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.genCount = parseInt(btn.dataset.count);
      document.querySelectorAll('.variant-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  els.btnGenerate.addEventListener('click', generateText);
  els.btnDownload.addEventListener('click', downloadText);
}

function generateText() {
  if (!state.model) return;
  const seed = els.seedInput.value.trim() || null;

  els.outputPlaceholder.hidden = true;
  els.outputCards.hidden       = false;
  els.outputCards.innerHTML    = '';
  state.generated              = [];

  for (let i = 0; i < state.genCount; i++) {
    try {
      const text = state.model.generate(state.genLength, seed);
      state.generated.push(text);
      const card = createOutputCard(i + 1, text);
      els.outputCards.appendChild(card);
    } catch (err) {
      showToast(`❌ Generation error: ${err.message}`, 'error');
      break;
    }
  }

  els.btnDownload.disabled = state.generated.length === 0;

  // Scroll to output
  els.outputCards.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function createOutputCard(num, text) {
  const card = document.createElement('div');
  card.className = 'output-card';
  card.innerHTML = `
    <div class="output-card-header">
      <span class="output-card-label">Variant ${num}</span>
      <div class="output-card-actions">
        <button class="btn-regen" title="Regenerate this variant">↺ Regen</button>
        <button class="btn-copy" title="Copy text">Copy</button>
      </div>
    </div>
    <p class="output-text">${highlightSeed(text, els.seedInput.value)}</p>
  `;

  card.querySelector('.btn-copy').addEventListener('click', function() {
    navigator.clipboard.writeText(text).then(() => {
      this.textContent = '✓ Copied!';
      this.classList.add('copied');
      setTimeout(() => { this.textContent = 'Copy'; this.classList.remove('copied'); }, 2000);
    });
  });

  card.querySelector('.btn-regen').addEventListener('click', () => {
    const seed = els.seedInput.value.trim() || null;
    try {
      const newText = state.model.generate(state.genLength, seed);
      const textEl  = card.querySelector('.output-text');
      textEl.style.opacity = '0';
      setTimeout(() => {
        textEl.innerHTML = highlightSeed(newText, els.seedInput.value);
        textEl.style.opacity = '1';
        textEl.style.transition = 'opacity 0.3s';
      }, 150);
    } catch(err) { showToast(`❌ ${err.message}`, 'error'); }
  });

  return card;
}

function highlightSeed(text, seed) {
  if (!seed || !seed.trim()) return escapeHtml(text);
  const s = escapeHtml(seed.trim());
  const t = escapeHtml(text);
  return t.replace(new RegExp(`(${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'),
    '<span class="highlight-word">$1</span>');
}

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function downloadText() {
  if (!state.generated.length) return;
  const content = state.generated.map((t, i) => `=== Variant ${i+1} ===\n${t}`).join('\n\n');
  const blob  = new Blob([content], { type: 'text/plain' });
  const url   = URL.createObjectURL(blob);
  const a     = document.createElement('a');
  a.href = url; a.download = 'markov-generated.txt';
  document.body.appendChild(a); a.click();
  document.body.removeChild(a); URL.revokeObjectURL(url);
}

/* ============================================================
   Visualization
   ============================================================ */
function buildVisualization() {
  if (!state.model) return;

  // Show canvas, hide placeholder
  els.vizPlaceholder.hidden = true;
  els.vizCanvas.hidden      = false;

  if (!state.viz) {
    state.viz = new MarkovViz('viz-canvas');
  }
  state.viz.build(state.model, 14);

  state.viz.onNodeClick(node => {
    showNodeDetail(node.id);
  });
}

function initVizControls() {
  els.btnShowTop.addEventListener('click', () => {
    els.matrixContainer.hidden = true;
    if (state.viz) state.viz._animate();
  });

  els.btnShowAll.addEventListener('click', () => {
    if (!state.model) return;
    els.matrixContainer.hidden = false;
    buildMatrix();
  });

  els.vizSearch.addEventListener('input', () => {
    const q = els.vizSearch.value.trim().toLowerCase();
    if (!state.model || !q) return;
    // Find best matching state
    for (const [key] of state.model.chain) {
      if (key.toLowerCase().includes(q)) {
        showNodeDetail(key);
        if (state.viz) state.viz.highlightNode(key);
        break;
      }
    }
  });
}

function showNodeDetail(stateKey) {
  if (!state.model) return;
  const transitions = state.model.getTransitions(stateKey);
  if (!transitions.length) return;

  els.nodeDetail.hidden = false;
  els.nodeDetailContent.innerHTML = `
    <p style="font-size:13px;color:#9ca3af;margin-bottom:12px;">
      State: <code style="color:#c4b5fd;background:rgba(139,92,246,0.1);padding:2px 8px;border-radius:4px;">${escapeHtml(stateKey)}</code>
      &nbsp;→&nbsp; ${transitions.length} possible next tokens
    </p>
    <div class="node-transitions">
      ${transitions.slice(0, 20).map(t => `
        <span class="trans-chip">
          <span class="trans-word">${escapeHtml(t.token)}</span>
          <span class="trans-prob">${(t.prob * 100).toFixed(1)}%</span>
        </span>
      `).join('')}
    </div>
  `;
}

function buildMatrix() {
  if (!state.model) return;
  const { states, matrix } = state.model.getTransitionMatrix(12);

  const maxProb = Math.max(...matrix.flatMap(r => Object.values(r.transitions)));

  let html = '<thead><tr><th>From \\ To</th>' +
    states.map(s => `<th title="${escapeHtml(s)}">${escapeHtml(s.slice(0, 10))}</th>`).join('') +
    '</tr></thead><tbody>';

  for (const row of matrix) {
    html += `<tr><th>${escapeHtml(row.state.slice(0, 10))}</th>`;
    for (const s of states) {
      const p = row.transitions[s];
      const pct = (p * 100).toFixed(0);
      let cls = '';
      if (p > maxProb * 0.6) cls = 'matrix-cell-hot';
      else if (p > maxProb * 0.25) cls = 'matrix-cell-warm';
      html += `<td class="${cls}" title="${pct}%">${p > 0 ? pct + '%' : '–'}</td>`;
    }
    html += '</tr>';
  }
  html += '</tbody>';
  els.matrixTable.innerHTML = html;
}

/* ============================================================
   Toast Notifications
   ============================================================ */
let toastEl = null;
function showToast(msg, type = 'info') {
  if (toastEl) toastEl.remove();
  toastEl = document.createElement('div');
  toastEl.style.cssText = `
    position: fixed; bottom: 32px; right: 32px; z-index: 9999;
    padding: 14px 20px; border-radius: 12px;
    font-family: Inter, sans-serif; font-size: 14px; font-weight: 600;
    max-width: 380px; box-shadow: 0 8px 32px rgba(0,0,0,0.5);
    animation: fadeInUp 0.3s ease;
    backdrop-filter: blur(12px);
    border: 1px solid ${type === 'success' ? 'rgba(16,185,129,0.4)' : type === 'error' ? 'rgba(239,68,68,0.4)' : 'rgba(251,191,36,0.4)'};
    background: ${type === 'success' ? 'rgba(16,185,129,0.15)' : type === 'error' ? 'rgba(239,68,68,0.15)' : 'rgba(251,191,36,0.12)'};
    color: ${type === 'success' ? '#6ee7b7' : type === 'error' ? '#fca5a5' : '#fde68a'};
  `;
  toastEl.textContent = msg;
  document.body.appendChild(toastEl);
  setTimeout(() => { if (toastEl) { toastEl.style.opacity = '0'; toastEl.style.transition = 'opacity 0.3s'; setTimeout(() => toastEl?.remove(), 300); } }, 3500);
}

/* ============================================================
   Train Button
   ============================================================ */
function initTrainButton() {
  els.btnTrain.addEventListener('click', trainModel);
}

/* ============================================================
   Init
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initModeToggle();
  initOrderSlider();
  initPresets();
  initTextArea();
  initTrainButton();
  initGenerateControls();
  initVizControls();
  updateCharCount();
  updateOrderHint();
  updateGenUnit();
});
