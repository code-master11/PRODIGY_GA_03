/**
 * viz.js – Markov Chain visualization using Canvas
 * Force-directed graph with animated nodes and edges
 */

class MarkovViz {
  constructor(canvasId) {
    this.canvas  = document.getElementById(canvasId);
    this.ctx     = this.canvas.getContext('2d');
    this.nodes   = [];
    this.edges   = [];
    this.hoveredNode = null;
    this.animFrame   = null;
    this.dragging    = null;
    this.zoom        = 1;
    this.panX        = 0;
    this.panY        = 0;
    this._onNodeClick = null;
    this._setupEvents();
  }

  onNodeClick(fn) { this._onNodeClick = fn; }

  /** Build graph from MarkovChain model */
  build(model, topN = 14) {
    const topStates = model.getTopStates(topN);

    // Create nodes
    this.nodes = topStates.map((s, i) => {
      const angle = (2 * Math.PI * i) / topStates.length;
      const r = 150 + Math.random() * 60;
      return {
        id:     s.state,
        label:  s.state.length > 14 ? s.state.slice(0, 12) + '…' : s.state,
        x:      this.canvas.width / 2 + Math.cos(angle) * r,
        y:      this.canvas.height / 2 + Math.sin(angle) * r,
        vx: 0, vy: 0,
        radius: 8 + Math.min(s.total / 4, 18),
        weight: s.total,
        color:  this._nodeColor(i, topStates.length),
      };
    });

    // Create edges
    this.edges = [];
    for (const node of this.nodes) {
      const transitions = model.getTransitions(node.id);
      for (const t of transitions) {
        const target = this.nodes.find(n => n.id === t.token ||
          n.id.startsWith(t.token) || n.id === t.token);
        // For word-mode, try to find a node whose state starts with this token
        const targetNode = this.nodes.find(n => {
          const parts = n.id.split(' ');
          return parts[0] === t.token || n.id === t.token;
        });
        if (targetNode && targetNode !== node && t.prob > 0.05) {
          this.edges.push({
            from: node, to: targetNode,
            prob: t.prob, count: t.count,
          });
        }
      }
    }

    this._fit();
    this._animate();
  }

  _nodeColor(i, total) {
    const hue = (260 + (i / total) * 160) % 360;
    return `hsl(${hue}, 75%, 62%)`;
  }

  _fit() {
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width  = rect.width  || this.canvas.offsetWidth  || 700;
    this.canvas.height = rect.height || this.canvas.offsetHeight || 460;
  }

  _setupEvents() {
    window.addEventListener('resize', () => {
      this._fit();
    });

    this.canvas.addEventListener('mousemove', e => {
      const pos = this._canvasPos(e);
      const prev = this.hoveredNode;
      this.hoveredNode = this.nodes.find(n =>
        Math.hypot(n.x - pos.x, n.y - pos.y) < n.radius + 6
      ) || null;
      if (this.hoveredNode !== prev) {
        this.canvas.style.cursor = this.hoveredNode ? 'pointer' : 'default';
      }
      if (this.dragging) {
        this.dragging.x = pos.x;
        this.dragging.y = pos.y;
        this.dragging.vx = 0; this.dragging.vy = 0;
      }
    });

    this.canvas.addEventListener('mousedown', e => {
      const pos = this._canvasPos(e);
      this.dragging = this.nodes.find(n =>
        Math.hypot(n.x - pos.x, n.y - pos.y) < n.radius + 6
      ) || null;
    });

    this.canvas.addEventListener('mouseup', e => {
      const pos = this._canvasPos(e);
      const clicked = this.nodes.find(n =>
        Math.hypot(n.x - pos.x, n.y - pos.y) < n.radius + 6
      );
      if (clicked && this._onNodeClick) this._onNodeClick(clicked);
      this.dragging = null;
    });

    this.canvas.addEventListener('mouseleave', () => {
      this.dragging = null;
      this.hoveredNode = null;
    });
  }

  _canvasPos(e) {
    const rect = this.canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  /** Force-directed layout */
  _applyForces() {
    const W = this.canvas.width, H = this.canvas.height;
    const repulsion = 4000;
    const attraction = 0.012;
    const damping    = 0.88;

    for (const a of this.nodes) {
      if (a === this.dragging) continue;
      let fx = 0, fy = 0;

      // Repulsion from other nodes
      for (const b of this.nodes) {
        if (a === b) continue;
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.max(Math.hypot(dx, dy), 0.1);
        const force = repulsion / (dist * dist);
        fx += (dx / dist) * force;
        fy += (dy / dist) * force;
      }

      // Attraction along edges
      for (const edge of this.edges) {
        let other = null;
        if (edge.from === a) other = edge.to;
        else if (edge.to === a) other = edge.from;
        if (!other) continue;
        const dx = other.x - a.x, dy = other.y - a.y;
        const dist = Math.hypot(dx, dy);
        fx += dx * attraction * dist * 0.5;
        fy += dy * attraction * dist * 0.5;
      }

      // Gravity towards center
      fx += (W / 2 - a.x) * 0.003;
      fy += (H / 2 - a.y) * 0.003;

      a.vx = (a.vx + fx * 0.1) * damping;
      a.vy = (a.vy + fy * 0.1) * damping;
      a.x  = Math.max(a.radius + 10, Math.min(W - a.radius - 10, a.x + a.vx));
      a.y  = Math.max(a.radius + 10, Math.min(H - a.radius - 10, a.y + a.vy));
    }
  }

  _animate() {
    if (this.animFrame) cancelAnimationFrame(this.animFrame);
    const frame = () => {
      this._applyForces();
      this._draw();
      this.animFrame = requestAnimationFrame(frame);
    };
    this.animFrame = requestAnimationFrame(frame);
  }

  _draw() {
    const ctx = this.ctx;
    const W = this.canvas.width, H = this.canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Background
    ctx.fillStyle = 'rgba(10,6,18,0.0)';
    ctx.fillRect(0, 0, W, H);

    // Draw edges
    for (const edge of this.edges) {
      const { from, to, prob } = edge;
      const isHovered = this.hoveredNode === from || this.hoveredNode === to;
      const alpha = isHovered ? 0.8 : Math.max(0.1, prob * 0.7);
      const lineW = isHovered ? 2.5 : Math.max(0.5, prob * 3);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.lineWidth = lineW;

      // Gradient edge
      const grad = ctx.createLinearGradient(from.x, from.y, to.x, to.y);
      grad.addColorStop(0, from.color);
      grad.addColorStop(1, to.color);
      ctx.strokeStyle = grad;

      ctx.beginPath();
      ctx.moveTo(from.x, from.y);

      // Curved edge
      const mx = (from.x + to.x) / 2 - (to.y - from.y) * 0.2;
      const my = (from.y + to.y) / 2 + (to.x - from.x) * 0.2;
      ctx.quadraticCurveTo(mx, my, to.x, to.y);
      ctx.stroke();

      // Arrowhead
      this._drawArrow(ctx, mx, my, to.x, to.y, to.radius, grad);
      ctx.restore();
    }

    // Draw nodes
    for (const node of this.nodes) {
      const isHovered = node === this.hoveredNode;
      const isActive  = this.activeNode && node.id === this.activeNode;

      ctx.save();

      // Glow
      if (isHovered || isActive) {
        ctx.shadowColor = node.color;
        ctx.shadowBlur  = 24;
      }

      // Node circle
      const grad = ctx.createRadialGradient(
        node.x - node.radius * 0.3, node.y - node.radius * 0.3, 0,
        node.x, node.y, node.radius * 1.5
      );
      grad.addColorStop(0, node.color);
      grad.addColorStop(1, this._darken(node.color));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(node.x, node.y, isHovered ? node.radius + 3 : node.radius, 0, Math.PI * 2);
      ctx.fill();

      // Ring for active
      if (isActive) {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      // Label
      const fontSize = Math.max(10, Math.min(13, node.radius + 2));
      ctx.font = `600 ${fontSize}px Inter, sans-serif`;
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowBlur = 0;
      ctx.shadowColor = 'transparent';

      // Text background for readability
      const textW = ctx.measureText(node.label).width;
      ctx.fillStyle = 'rgba(10,6,18,0.7)';
      const yOff = node.radius + 14;
      ctx.fillRect(node.x - textW/2 - 4, node.y + yOff - fontSize/2 - 2, textW + 8, fontSize + 4);

      ctx.fillStyle = isHovered ? '#e9d5ff' : '#d1c4fe';
      ctx.fillText(node.label, node.x, node.y + yOff);

      ctx.restore();
    }
  }

  _drawArrow(ctx, cpx, cpy, tx, ty, targetRadius, style) {
    const angle = Math.atan2(ty - cpy, tx - cpx);
    const ax = tx - Math.cos(angle) * (targetRadius + 2);
    const ay = ty - Math.sin(angle) * (targetRadius + 2);
    const headLen = 8;
    ctx.fillStyle = typeof style === 'string' ? style : '#a78bfa';
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(
      ax - headLen * Math.cos(angle - Math.PI/6),
      ay - headLen * Math.sin(angle - Math.PI/6)
    );
    ctx.lineTo(
      ax - headLen * Math.cos(angle + Math.PI/6),
      ay - headLen * Math.sin(angle + Math.PI/6)
    );
    ctx.closePath();
    ctx.fill();
  }

  _darken(hslStr) {
    return hslStr.replace(/(\d+)%\)/, (_, l) => `${Math.max(0, parseInt(l) - 20)}%)`);
  }

  highlightNode(id) {
    this.activeNode = id;
  }

  stop() {
    if (this.animFrame) cancelAnimationFrame(this.animFrame);
  }
}

window.MarkovViz = MarkovViz;
