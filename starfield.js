/**
 * Full-Bleed Star-Line Cosmos Canvas
 * Renders a deep obsidian universe populated with:
 * - Ultra-faint deep cosmic meridian arcs & atmospheric silver/gold dust filaments
 * - Multi-plane twinkling pinpoint stars
 * - Tiny moving star-line objects (binary vector tethers, rotating constellation triads/diamonds,
 *   4-node micro-constellation clusters, 4-point diffraction sparkles, and micro-meteor streaks)
 * - Radial convergence shockwave ripples illuminating nearby star-line geometry
 */

export class StarLineUniverse {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.width = 0;
    this.height = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.pointer = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5, active: false };
    this.speedMultiplier = 1.0;
    this.energyBoost = 0;

    this.stars = [];
    this.starLines = [];
    this.streaks = [];
    this.ripples = [];

    this.resize();
    this.populate();
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  setPointer(clientX, clientY) {
    this.pointer.targetX = clientX / Math.max(1, this.width);
    this.pointer.targetY = clientY / Math.max(1, this.height);
    this.pointer.active = true;
  }

  setDynamics({ speedMultiplier = 1, energyBoost = 0 }) {
    this.speedMultiplier = speedMultiplier;
    this.energyBoost = energyBoost;
  }

  triggerRipple() {
    const cx = this.width >= 980 ? this.width * 0.72 : this.width * 0.5;
    const cy = this.width >= 980 ? this.height * 0.45 : this.height * 0.35;
    this.ripples.push({ x: cx, y: cy, radius: 40, alpha: 0.55, tone: 'gold' });
    this.ripples.push({ x: cx, y: cy, radius: 10, alpha: 0.4, tone: 'silver' });
  }

  populate() {
    const area = this.width * this.height;
    const densityFactor = Math.min(1.5, Math.max(0.55, area / (1440 * 900)));

    // 1. Multi-depth pinpoint stars
    const starCount = Math.floor(260 * densityFactor);
    this.stars = Array.from({ length: starCount }, () => {
      const isGold = Math.random() < 0.32;
      return {
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        depth: 0.18 + Math.random() * 0.88,
        radius: 0.4 + Math.random() * 1.15,
        vx: (Math.random() - 0.5) * 0.08,
        vy: -0.02 - Math.random() * 0.075,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.55 + Math.random() * 2.2,
        baseAlpha: 0.25 + Math.random() * 0.68,
        isGold,
      };
    });

    // 2. Tiny moving star-line geometric objects
    const objCount = Math.floor(72 * densityFactor);
    const types = ['tether', 'tether', 'triad', 'diamond', 'cluster', 'cross', 'cross'];

    this.starLines = Array.from({ length: objCount }, (_, idx) => {
      const type = types[idx % types.length];
      const isGold = Math.random() < 0.4;
      const size =
        type === 'cross'
          ? 3.4 + Math.random() * 4.8
          : type === 'tether'
          ? 12 + Math.random() * 22
          : type === 'cluster'
          ? 16 + Math.random() * 22
          : 13 + Math.random() * 18;

      const angle = Math.random() * Math.PI * 2;
      const speed = 0.14 + Math.random() * 0.3;
      return {
        type,
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.045,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.009,
        size,
        skew: 0.45 + Math.random() * 0.45,
        depth: 0.32 + Math.random() * 0.68,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.28 + Math.random() * 0.44,
        isGold,
      };
    });

    // 3. Micro-meteor star-line streaks
    this.streaks = Array.from({ length: 8 }, () => this.createStreak(true));
  }

  createStreak(randomStart = false) {
    const isGold = Math.random() < 0.48;
    const angle = -0.32 - Math.random() * 0.45;
    const speed = 1.7 + Math.random() * 2.4;
    return {
      x: randomStart ? Math.random() * this.width : this.width + Math.random() * 240,
      y: randomStart ? Math.random() * this.height : Math.random() * this.height * 0.88,
      vx: -Math.cos(angle) * speed,
      vy: Math.sin(-angle) * speed * 0.55,
      len: 32 + Math.random() * 54,
      alpha: 0.18 + Math.random() * 0.28,
      isGold,
    };
  }

  updateAndDraw(dt, timeSec) {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const simScale = this.speedMultiplier * (1 + this.energyBoost * 1.35);

    this.pointer.x += (this.pointer.targetX - this.pointer.x) * 0.05;
    this.pointer.y += (this.pointer.targetY - this.pointer.y) * 0.05;
    const px = (this.pointer.x - 0.5) * 28;
    const py = (this.pointer.y - 0.5) * 28;

    // Pure deep black canvas
    ctx.fillStyle = '#010103';
    ctx.fillRect(0, 0, w, h);

    // Subtle atmospheric obsidian-gold & silver volumetric nebula depth
    const coreX = w >= 980 ? w * 0.72 : w * 0.5;
    const coreY = w >= 980 ? h * 0.46 : h * 0.42;

    const halo = ctx.createRadialGradient(coreX, coreY, 12, coreX, coreY, Math.max(w, h) * 0.56);
    halo.addColorStop(0, `rgba(218, 174, 86, ${0.065 + this.energyBoost * 0.06})`);
    halo.addColorStop(0.32, `rgba(176, 194, 224, ${0.032 + this.energyBoost * 0.03})`);
    halo.addColorStop(0.68, 'rgba(18, 22, 32, 0.04)');
    halo.addColorStop(1, 'rgba(1, 1, 3, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);

    // Subtle secondary ambient diagonal starlight band
    const diag = ctx.createLinearGradient(0, h * 0.15, w, h * 0.85);
    diag.addColorStop(0, 'rgba(201, 212, 232, 0.012)');
    diag.addColorStop(0.5, 'rgba(230, 190, 104, 0.018)');
    diag.addColorStop(1, 'rgba(2, 2, 4, 0)');
    ctx.fillStyle = diag;
    ctx.fillRect(0, 0, w, h);

    // Ultra-fine curved astrometric meridian arcs sweeping subtly through deep space
    ctx.save();
    ctx.strokeStyle = 'rgba(198, 210, 232, 0.045)';
    ctx.lineWidth = 0.7;
    const arcCenter = { x: coreX - px * 0.25, y: coreY - py * 0.25 };
    [340, 520, 740].forEach((rad, i) => {
      const startA = timeSec * (i % 2 === 0 ? 0.015 : -0.012) + i * 1.1;
      ctx.beginPath();
      ctx.arc(arcCenter.x, arcCenter.y, rad, startA, startA + 1.8);
      ctx.stroke();
    });
    ctx.restore();

    // Layer 1: Pinpoint stars
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      s.x += s.vx * simScale * dt * 60;
      s.y += s.vy * simScale * dt * 60;
      if (s.x < -8) s.x = w + 8;
      if (s.x > w + 8) s.x = -8;
      if (s.y < -8) s.y = h + 8;
      if (s.y > h + 8) s.y = -8;

      const sx = s.x - px * s.depth;
      const sy = s.y - py * s.depth;
      const twinkle = 0.62 + 0.38 * Math.sin(timeSec * s.twinkleSpeed + s.phase);
      const a = Math.min(1, s.baseAlpha * twinkle + this.energyBoost * 0.15);

      ctx.fillStyle = s.isGold ? `rgba(242, 206, 124, ${a})` : `rgba(222, 232, 248, ${a})`;
      ctx.beginPath();
      ctx.arc(sx, sy, s.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Layer 2: Tiny moving star-line objects
    const mouseWorldX = this.pointer.x * w;
    const mouseWorldY = this.pointer.y * h;

    ctx.lineCap = 'round';
    for (let i = 0; i < this.starLines.length; i++) {
      const obj = this.starLines[i];
      obj.x += obj.vx * simScale * dt * 60;
      obj.y += obj.vy * simScale * dt * 60;
      obj.rot += obj.vRot * simScale * dt * 60;

      const margin = 50;
      if (obj.x < -margin) obj.x = w + margin;
      if (obj.x > w + margin) obj.x = -margin;
      if (obj.y < -margin) obj.y = h + margin;
      if (obj.y > h + margin) obj.y = -margin;

      const ox = obj.x - px * obj.depth * 1.4;
      const oy = obj.y - py * obj.depth * 1.4;

      const distCursor = Math.hypot(ox - mouseWorldX, oy - mouseWorldY);
      const cursorGlow = distCursor < 190 ? (1 - distCursor / 190) * 0.36 : 0;

      // Boost luminance if a convergence ripple passes over this object
      let rippleGlow = 0;
      for (const rp of this.ripples) {
        const dRp = Math.abs(Math.hypot(ox - rp.x, oy - rp.y) - rp.radius);
        if (dRp < 70) rippleGlow = Math.max(rippleGlow, (1 - dRp / 70) * rp.alpha * 0.85);
      }

      const pulse = 0.72 + 0.28 * Math.sin(timeSec * 1.4 + obj.phase);
      const lineAlpha = Math.min(0.92, obj.alpha * pulse + cursorGlow + rippleGlow + this.energyBoost * 0.18);
      const dotAlpha = Math.min(1.0, lineAlpha * 1.5);

      const lineColor = obj.isGold
        ? `rgba(235, 194, 106, ${lineAlpha})`
        : `rgba(202, 215, 236, ${lineAlpha})`;
      const dotColor = obj.isGold
        ? `rgba(255, 236, 178, ${dotAlpha})`
        : `rgba(246, 250, 255, ${dotAlpha})`;

      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(obj.rot);

      if (obj.type === 'tether') {
        const half = obj.size * 0.5;
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        ctx.moveTo(-half, 0);
        ctx.lineTo(half, 0);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, -1.7);
        ctx.lineTo(0, 1.7);
        ctx.stroke();

        ctx.fillStyle = dotColor;
        this.drawMicroPoint(ctx, -half, 0, 1.25);
        this.drawMicroPoint(ctx, half, 0, 0.95);
      } else if (obj.type === 'triad') {
        const r = obj.size * 0.55;
        const pts = [
          [r, 0],
          [-r * 0.55, r * obj.skew],
          [-r * 0.7, -r * 0.52],
        ];
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        ctx.lineTo(pts[1][0], pts[1][1]);
        ctx.lineTo(pts[2][0], pts[2][1]);
        ctx.closePath();
        ctx.stroke();

        ctx.fillStyle = dotColor;
        for (let p = 0; p < pts.length; p++) {
          this.drawMicroPoint(ctx, pts[p][0], pts[p][1], p === 0 ? 1.25 : 0.9);
        }
      } else if (obj.type === 'diamond') {
        const rx = obj.size * 0.58;
        const ry = obj.size * 0.34;
        const pts = [
          [0, -ry],
          [rx, 0],
          [0, ry],
          [-rx, 0],
        ];
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        ctx.lineTo(pts[1][0], pts[1][1]);
        ctx.lineTo(pts[2][0], pts[2][1]);
        ctx.lineTo(pts[3][0], pts[3][1]);
        ctx.closePath();
        ctx.stroke();

        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.moveTo(-rx * 0.5, 0);
        ctx.lineTo(rx * 0.5, 0);
        ctx.stroke();
        ctx.globalAlpha = 1;

        ctx.fillStyle = dotColor;
        for (let p = 0; p < pts.length; p++) {
          this.drawMicroPoint(ctx, pts[p][0], pts[p][1], 0.95);
        }
      } else if (obj.type === 'cluster') {
        const r = obj.size * 0.55;
        const pts = [
          [-r, -r * 0.35],
          [-r * 0.2, r * 0.45],
          [r * 0.35, -r * 0.25],
          [r, r * 0.2],
        ];
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 0.55;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let p = 1; p < pts.length; p++) {
          ctx.lineTo(pts[p][0], pts[p][1]);
        }
        ctx.stroke();

        ctx.fillStyle = dotColor;
        for (let p = 0; p < pts.length; p++) {
          this.drawMicroPoint(ctx, pts[p][0], pts[p][1], p === 2 ? 1.3 : 0.85);
        }
      } else if (obj.type === 'cross') {
        const arm = obj.size;
        const inner = arm * 0.42;
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 0.72;
        ctx.beginPath();
        ctx.moveTo(-arm, 0);
        ctx.lineTo(arm, 0);
        ctx.moveTo(0, -arm);
        ctx.lineTo(0, arm);
        ctx.stroke();

        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.moveTo(-inner, -inner);
        ctx.lineTo(inner, inner);
        ctx.moveTo(inner, -inner);
        ctx.lineTo(-inner, inner);
        ctx.stroke();
        ctx.globalAlpha = 1;

        ctx.fillStyle = dotColor;
        this.drawMicroPoint(ctx, 0, 0, 1.3);
      }

      ctx.restore();
    }

    // Layer 3: Micro-meteor star-line streaks
    for (let i = 0; i < this.streaks.length; i++) {
      const st = this.streaks[i];
      st.x += st.vx * simScale * dt * 60;
      st.y += st.vy * simScale * dt * 60;
      if (st.x < -120 || st.y > h + 120) {
        this.streaks[i] = this.createStreak(false);
        continue;
      }

      const norm = Math.hypot(st.vx, st.vy) || 1;
      const dx = (st.vx / norm) * st.len;
      const dy = (st.vy / norm) * st.len;
      const grad = ctx.createLinearGradient(st.x, st.y, st.x - dx, st.y - dy);
      const rgb = st.isGold ? '240, 200, 110' : '216, 228, 246';
      grad.addColorStop(0, `rgba(${rgb}, ${st.alpha + this.energyBoost * 0.2})`);
      grad.addColorStop(1, `rgba(${rgb}, 0)`);

      ctx.strokeStyle = grad;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(st.x - dx, st.y - dy);
      ctx.stroke();

      ctx.fillStyle = `rgba(${rgb}, ${Math.min(1, st.alpha * 1.9)})`;
      this.drawMicroPoint(ctx, st.x, st.y, 1.05);
    }

    // Layer 4: Cosmic convergence ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.radius += dt * 420;
      rp.alpha -= dt * 0.42;
      if (rp.alpha <= 0) {
        this.ripples.splice(i, 1);
        continue;
      }
      ctx.strokeStyle =
        rp.tone === 'gold'
          ? `rgba(236, 196, 108, ${rp.alpha})`
          : `rgba(208, 222, 242, ${rp.alpha})`;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  drawMicroPoint(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}
