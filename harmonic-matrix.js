/**
 * Live Quantum Telemetry Visualizers:
 * 1. ConsoleOscilloscope: Real-time silver & gold multi-harmonic Fourier wave inside the Knob Console
 * 2. HarmonicRadarCanvas: Precision circular natal aspect & phase interference matrix
 */

import { ZODIAC_SIGNS } from './astronomy.js';

export class ConsoleOscilloscope {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 480;
    this.height = 42;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.freq = 4.0;
    this.power = 0.65;
    this.coherence = 93.8;
    this.resize();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(200, rect.width || 480);
    this.height = Math.max(32, rect.height || 42);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  setParams({ freq, power, coherence }) {
    this.freq = freq;
    this.power = power;
    this.coherence = coherence;
  }

  draw(timeSec) {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const midY = h * 0.5;

    ctx.clearRect(0, 0, w, h);

    // Subtle baseline grid line
    ctx.strokeStyle = 'rgba(197, 207, 223, 0.12)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(w, midY);
    ctx.stroke();

    // Vertical tick divisions
    for (let x = 0; x <= w; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, midY - 3);
      ctx.lineTo(x, midY + 3);
      ctx.stroke();
    }

    const amp = (h * 0.34) * (0.45 + this.power * 0.55);

    // Silver secondary carrier wave
    ctx.strokeStyle = 'rgba(206, 220, 242, 0.45)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 3) {
      const nx = x / w;
      const env = Math.sin(nx * Math.PI);
      const y =
        midY +
        Math.sin(nx * (this.freq * 3.2) - timeSec * 2.8) *
          Math.cos(nx * 6 + timeSec * 1.1) *
          amp *
          0.7 *
          env;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Primary 24K Gold quantum carrier wave
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, 'rgba(230, 190, 104, 0.1)');
    grad.addColorStop(0.5, 'rgba(255, 232, 165, 0.95)');
    grad.addColorStop(1, 'rgba(230, 190, 104, 0.1)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 2) {
      const nx = x / w;
      const env = Math.sin(nx * Math.PI);
      const y =
        midY +
        (Math.sin(nx * (this.freq * 4.5) + timeSec * 3.6) * 0.7 +
          Math.sin(nx * (this.freq * 9.0) - timeSec * 5.2) * 0.3) *
          amp *
          env;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

export class HarmonicRadarCanvas {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.size = 380;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.ephemeris = null;
    this.freq = 4.0;
    this.power = 0.65;
    this.selectedPlanetId = null;
    this.hitTargets = [];
    this.resize();
  }

  hitTest(localX, localY) {
    for (const t of this.hitTargets) {
      if (Math.hypot(localX - t.x, localY - t.y) <= t.r + 6) {
        return t.id;
      }
    }
    return null;
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.size = Math.max(240, Math.min(rect.width || 380, rect.height || 380));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.size * this.dpr);
    this.canvas.height = Math.floor(this.size * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  updateData({ ephemeris, freq, power, selectedPlanetId }) {
    this.ephemeris = ephemeris;
    this.freq = freq;
    this.power = power;
    this.selectedPlanetId = selectedPlanetId;
  }

  draw(timeSec) {
    const ctx = this.ctx;
    const s = this.size;
    const cx = s * 0.5;
    const cy = s * 0.5;
    const R = s * 0.43;

    ctx.clearRect(0, 0, s, s);

    // Subtle radial depth glow
    const bg = ctx.createRadialGradient(cx, cy, 4, cx, cy, R * 1.05);
    bg.addColorStop(0, 'rgba(230, 190, 104, 0.11)');
    bg.addColorStop(0.55, 'rgba(18, 22, 32, 0.14)');
    bg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.05, 0, Math.PI * 2);
    ctx.fill();

    // Concentric precision rings
    [1.0, 0.84, 0.62, 0.36].forEach((mult, idx) => {
      ctx.strokeStyle =
        idx === 0
          ? 'rgba(230, 190, 104, 0.45)'
          : idx === 1
          ? 'rgba(201, 212, 232, 0.25)'
          : 'rgba(201, 212, 232, 0.12)';
      ctx.lineWidth = idx === 0 ? 1.1 : 0.7;
      ctx.beginPath();
      ctx.arc(cx, cy, R * mult, 0, Math.PI * 2);
      ctx.stroke();
    });

    // 12 zodiac divisions & text glyphs
    for (let i = 0; i < 12; i++) {
      const a = ((i * 30 - 90) * Math.PI) / 180;
      ctx.strokeStyle = 'rgba(201, 212, 232, 0.16)';
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * R * 0.84, cy + Math.sin(a) * R * 0.84);
      ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      ctx.stroke();

      const midA = (((i * 30 + 15) - 90) * Math.PI) / 180;
      const gx = cx + Math.cos(midA) * R * 0.92;
      const gy = cy + Math.sin(midA) * R * 0.92;
      ctx.font = '11px "Apple Symbols", "Segoe UI Symbol", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = i % 2 === 0 ? 'rgba(246, 218, 148, 0.78)' : 'rgba(206, 218, 238, 0.68)';
      ctx.fillText(ZODIAC_SIGNS[i].glyph, gx, gy);
    }

    // Rotating optical radar sweep
    const sweepA = timeSec * 0.55;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(sweepA);
    const swGrad = ctx.createLinearGradient(0, 0, R * 0.84, R * 0.18);
    swGrad.addColorStop(0, 'rgba(235, 196, 108, 0.15)');
    swGrad.addColorStop(1, 'rgba(235, 196, 108, 0)');
    ctx.fillStyle = swGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, R * 0.84, -0.35, 0.02);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Quantum Standing-Wave Polar Envelope
    ctx.strokeStyle = 'rgba(240, 200, 110, 0.52)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    const steps = 120;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const mod =
        Math.sin(a * Math.round(4 + this.freq) + timeSec * 1.8) * (4 + this.power * 6);
      const rr = R * 0.62 + mod;
      const px = cx + Math.cos(a) * rr;
      const py = cy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();

    if (!this.ephemeris) return;

    // Aspect Chords inside Radar
    const nodeR = R * 0.76;
    for (const asp of this.ephemeris.aspects) {
      const a1 = ((asp.from.longitude - 90) * Math.PI) / 180;
      const a2 = ((asp.to.longitude - 90) * Math.PI) / 180;
      const x1 = cx + Math.cos(a1) * nodeR;
      const y1 = cy + Math.sin(a1) * nodeR;
      const x2 = cx + Math.cos(a2) * nodeR;
      const y2 = cy + Math.sin(a2) * nodeR;

      const isHi =
        this.selectedPlanetId &&
        (asp.from.id === this.selectedPlanetId || asp.to.id === this.selectedPlanetId);

      ctx.strokeStyle =
        asp.aspect.tone === 'gold'
          ? `rgba(242, 202, 112, ${isHi ? 0.92 : 0.25 + asp.strength * 0.35})`
          : `rgba(206, 220, 242, ${isHi ? 0.9 : 0.22 + asp.strength * 0.3})`;
      ctx.lineWidth = isHi ? 1.6 : 0.8 + asp.strength * 0.4;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx, cy, x2, y2);
      ctx.stroke();
    }

    // Planetary Nodes
    this.hitTargets = [];
    for (const body of this.ephemeris.bodies) {
      const a = ((body.longitude - 90) * Math.PI) / 180;
      const bx = cx + Math.cos(a) * nodeR;
      const by = cy + Math.sin(a) * nodeR;
      const isHi = this.selectedPlanetId === body.id;
      const hitR = isHi ? 11.5 : 9.5;
      this.hitTargets.push({ id: body.id, x: bx, y: by, r: hitR });

      ctx.fillStyle = '#07080d';
      ctx.strokeStyle = isHi ? '#fff2c6' : body.color;
      ctx.lineWidth = isHi ? 1.8 : 1.1;
      ctx.beginPath();
      ctx.arc(bx, by, hitR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = '10px "Apple Symbols", "Segoe UI Symbol", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = body.color;
      ctx.fillText(body.glyph, bx, by + 0.5);
    }

    // Center Singularity Pip
    ctx.fillStyle = '#fff2c6';
    ctx.beginPath();
    ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
}
