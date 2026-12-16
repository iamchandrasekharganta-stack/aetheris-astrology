import { computeEphemeris, synthesizeChartProfile } from './astronomy.js';
import { StarLineUniverse } from './starfield.js';
import { QuantumCoreEngine } from './quantum-engine.js';
import { ConsoleOscilloscope, HarmonicRadarCanvas } from './harmonic-matrix.js';

/**
 * Subtle Web Audio tactile synthesizer (muted until user enables)
 */
class MechanicalAudio {
  constructor() {
    this.enabled = false;
    this.ctx = null;
    this.lastTickAt = 0;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled && !this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.enabled && this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (this.enabled) this.playChime(528, 0.08);
    return this.enabled;
  }

  playDetent() {
    if (!this.enabled || !this.ctx) return;
    const now = performance.now();
    if (now - this.lastTickAt < 38) return;
    this.lastTickAt = now;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1450, t);
    osc.frequency.exponentialRampToValueAtTime(320, t + 0.022);
    gain.gain.setValueAtTime(0.035, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.024);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.026);
  }

  playChime(baseFreq = 432, duration = 0.45) {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    [1, 1.5, 2].forEach((mult, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(baseFreq * mult, t);
      gain.gain.setValueAtTime(0.025 / (idx + 1), t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + duration + 0.02);
    });
  }
}

class AetherisApp {
  constructor() {
    this.starCanvas = document.getElementById('starline-canvas');
    this.coreCanvas = document.getElementById('quantum-core-canvas');
    this.oscCanvas = document.getElementById('oscilloscope-canvas');
    this.radarCanvas = document.getElementById('radar-canvas');
    this.machineStage = document.getElementById('machine-stage');

    this.starfield = new StarLineUniverse(this.starCanvas);
    this.quantumCore = new QuantumCoreEngine(this.coreCanvas);
    this.oscilloscope = this.oscCanvas ? new ConsoleOscilloscope(this.oscCanvas) : null;
    this.radar = this.radarCanvas ? new HarmonicRadarCanvas(this.radarCanvas) : null;
    this.audio = new MechanicalAudio();

    this.modes = ['tropical', 'sidereal', 'draconic'];
    this.qubitTiers = [128, 256, 512, 1024, 2048, 4096];

    this.state = {
      baseDate: new Date(),
      epochOffsetDays: 0,
      harmonicFreq: 4.0,
      modeIdx: 0,
      coherenceNorm: 0.65,
      lat: 40.7128,
      lon: -74.006,
      overclock: false,
      selectedPlanetId: null,
      convergenceSpin: 0,
    };

    this.ephemeris = null;
    this.lastFrame = performance.now();
    this.startTime = this.lastFrame;

    this.bindStageOrbit();
    this.bindCameraPresets();
    this.bindRadarClicks();
    this.bindInputs();
    this.bindKnobs();
    this.syncDateInputsFromDate(this.state.baseDate);
    this.recomputeAstrology();
    this.updateKnobVisuals();

    window.addEventListener('resize', () => {
      this.starfield.resize();
      this.starfield.populate();
      this.quantumCore.resize();
      if (this.oscilloscope) this.oscilloscope.resize();
      if (this.radar) this.radar.resize();
    });

    window.addEventListener('pointermove', (e) => {
      this.starfield.setPointer(e.clientX, e.clientY);
    });

    requestAnimationFrame((now) => this.loop(now));
  }

  /**
   * Lets user drag directly on the 3D Quantum Chandelier to tilt/orbit perspective
   */
  bindStageOrbit() {
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    this.machineStage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.cam-preset-bar')) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      this.machineStage.setPointerCapture(e.pointerId);
    });

    this.machineStage.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      this.quantumCore.setCameraDrag(dx * 0.0085, dy * 0.0045);
    });

    this.machineStage.addEventListener('pointerup', (e) => {
      dragging = false;
      if (this.machineStage.hasPointerCapture(e.pointerId)) {
        this.machineStage.releasePointerCapture(e.pointerId);
      }
    });

    this.machineStage.addEventListener('dblclick', (e) => {
      if (e.target.closest('.cam-preset-bar')) return;
      this.quantumCore.resetCameraView();
      document.querySelectorAll('.cam-btn').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.cam === 'full');
      });
    });
  }

  bindCameraPresets() {
    document.querySelectorAll('.cam-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.cam-btn').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        this.quantumCore.setCameraPreset(btn.dataset.cam);
        this.audio.playDetent();
      });
    });
  }

  bindRadarClicks() {
    if (!this.radarCanvas || !this.radar) return;
    this.radarCanvas.style.cursor = 'pointer';
    this.radarCanvas.addEventListener('click', (e) => {
      const rect = this.radarCanvas.getBoundingClientRect();
      const hitId = this.radar.hitTest(e.clientX - rect.left, e.clientY - rect.top);
      this.state.selectedPlanetId =
        hitId && this.state.selectedPlanetId !== hitId ? hitId : null;
      this.quantumCore.updateState({ highlightPlanetId: this.state.selectedPlanetId });
      this.audio.playDetent();
      this.updateTelemetryUI();
    });
  }

  bindInputs() {
    const form = document.getElementById('calibrate');
    const dateInput = document.getElementById('birth-date');
    const timeInput = document.getElementById('birth-time');
    const citySelect = document.getElementById('birth-city');
    const surgeBtn = document.getElementById('surge-btn');
    const audioToggle = document.getElementById('audio-toggle');
    const drawerClose = document.getElementById('drawer-close');

    const syncFromInputs = () => {
      if (!dateInput.value) return;
      const tVal = timeInput.value || '12:00';
      const parsed = new Date(`${dateInput.value}T${tVal}:00Z`);
      if (!Number.isNaN(parsed.getTime())) {
        this.state.baseDate = parsed;
        this.state.epochOffsetDays = 0;
        this.recomputeAstrology();
        this.updateKnobVisuals();
      }
    };

    dateInput.addEventListener('change', syncFromInputs);
    timeInput.addEventListener('change', syncFromInputs);
    citySelect.addEventListener('change', () => {
      const [lat, lon] = citySelect.value.split(',').map(Number);
      this.state.lat = lat;
      this.state.lon = lon;
      this.recomputeAstrology();
    });

    document.querySelectorAll('.preset-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.preset-chip').forEach((c) => c.classList.remove('is-active'));
        chip.classList.add('is-active');
        const preset = chip.dataset.preset;
        if (preset === 'now') {
          this.state.baseDate = new Date();
        } else if (preset === 'solstice') {
          this.state.baseDate = new Date('2026-12-21T20:50:00Z');
        } else if (preset === 'eclipse') {
          this.state.baseDate = new Date('2026-08-12T17:46:00Z');
        }
        this.state.epochOffsetDays = 0;
        this.syncDateInputsFromDate(this.state.baseDate);
        this.triggerConvergence(false);
        this.recomputeAstrology();
        this.updateKnobVisuals();
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      syncFromInputs();
      this.triggerConvergence(true);
    });

    surgeBtn.addEventListener('click', () => {
      this.state.overclock = !this.state.overclock;
      surgeBtn.textContent = this.state.overclock ? 'STABILIZE CORE' : 'OVERCLOCK CORE';
      surgeBtn.style.borderColor = this.state.overclock ? '#e6be68' : '';
      this.quantumCore.triggerConvergence();
      this.starfield.triggerRipple();
      this.audio.playChime(this.state.overclock ? 587 : 432, 0.35);
    });

    audioToggle.addEventListener('click', () => {
      const isOn = this.audio.toggle();
      audioToggle.classList.toggle('is-on', isOn);
      audioToggle.setAttribute('aria-pressed', String(isOn));
      document.getElementById('audio-label').textContent = isOn ? 'SOUND ON' : 'SOUND OFF';
    });

    drawerClose.addEventListener('click', () => {
      const drawer = document.getElementById('blueprint-drawer');
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
    });
  }

  /**
   * Interactive Machined Rotary Knobs (Drag, Wheel, Keyboard Arrows)
   */
  bindKnobs() {
    const configs = {
      epoch: {
        getNorm: () => (this.state.epochOffsetDays + 1825) / 3650,
        applyDelta: (deltaNorm) => {
          const next = Math.min(1, Math.max(0, configs.epoch.getNorm() + deltaNorm));
          this.state.epochOffsetDays = Math.round((next - 0.5) * 3650);
          this.recomputeAstrology();
        },
      },
      harmonic: {
        getNorm: () => (this.state.harmonicFreq - 1) / 11,
        applyDelta: (deltaNorm) => {
          const next = Math.min(1, Math.max(0, configs.harmonic.getNorm() + deltaNorm));
          this.state.harmonicFreq = Number((1 + next * 11).toFixed(1));
          this.recomputeAstrology();
        },
      },
      mode: {
        getNorm: () => this.state.modeIdx / 2,
        applyDelta: (deltaNorm, isDiscreteClick = false) => {
          if (isDiscreteClick) {
            this.state.modeIdx = (this.state.modeIdx + 1) % 3;
          } else {
            const cur = configs.mode._accum ?? this.state.modeIdx;
            const next = Math.min(2, Math.max(0, cur + deltaNorm * 2.6));
            configs.mode._accum = next;
            this.state.modeIdx = Math.round(next);
          }
          this.quantumCore.triggerConvergence();
          this.starfield.triggerRipple();
          this.recomputeAstrology();
        },
      },
      coherence: {
        getNorm: () => this.state.coherenceNorm,
        applyDelta: (deltaNorm) => {
          this.state.coherenceNorm = Math.min(1, Math.max(0, this.state.coherenceNorm + deltaNorm));
          this.quantumCore.updateState({ coherencePower: this.state.coherenceNorm });
          this.updateTelemetryUI();
        },
      },
    };

    document.querySelectorAll('.knob-unit').forEach((unit) => {
      const type = unit.dataset.knob;
      const housing = unit.querySelector('.knob-housing');
      const cfg = configs[type];
      if (!cfg || !housing) return;

      let dragging = false;
      let startY = 0;
      let startX = 0;
      let moved = false;

      housing.addEventListener('pointerdown', (e) => {
        dragging = true;
        moved = false;
        startY = e.clientY;
        startX = e.clientX;
        housing.setPointerCapture(e.pointerId);
      });

      housing.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dy = startY - e.clientY;
        const dx = e.clientX - startX;
        const deltaPx = dy + dx * 0.4;
        if (Math.abs(deltaPx) > 2) moved = true;
        startY = e.clientY;
        startX = e.clientX;

        if (deltaPx !== 0) {
          cfg.applyDelta(deltaPx / 180);
          this.audio.playDetent();
          this.updateKnobVisuals();
        }
      });

      housing.addEventListener('pointerup', (e) => {
        if (dragging && !moved && type === 'mode') {
          cfg.applyDelta(0, true);
          this.audio.playDetent();
          this.updateKnobVisuals();
        }
        dragging = false;
        if (housing.hasPointerCapture(e.pointerId)) {
          housing.releasePointerCapture(e.pointerId);
        }
      });

      housing.addEventListener(
        'wheel',
        (e) => {
          e.preventDefault();
          const step = -Math.sign(e.deltaY) * (type === 'mode' ? 0.42 : 0.04);
          cfg.applyDelta(step);
          this.audio.playDetent();
          this.updateKnobVisuals();
        },
        { passive: false }
      );

      housing.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
          e.preventDefault();
          cfg.applyDelta(type === 'mode' ? 0.5 : 0.05);
          this.audio.playDetent();
          this.updateKnobVisuals();
        } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
          e.preventDefault();
          cfg.applyDelta(type === 'mode' ? -0.5 : -0.05);
          this.audio.playDetent();
          this.updateKnobVisuals();
        }
      });
    });
  }

  updateKnobVisuals() {
    const arcMax = 207;

    const setDial = (id, norm, valueText) => {
      const dial = document.getElementById(`dial-${id}`);
      const arc = document.getElementById(`arc-${id}`);
      const val = document.getElementById(`val-${id}`);
      const clamped = Math.min(1, Math.max(0, norm));
      const deg = -135 + clamped * 270;
      if (dial) dial.style.transform = `rotate(${deg.toFixed(1)}deg)`;
      if (arc) arc.style.strokeDashoffset = String((arcMax * (1 - clamped)).toFixed(1));
      if (val) val.textContent = valueText;
    };

    const years = this.state.epochOffsetDays / 365.25;
    const epochStr =
      Math.abs(this.state.epochOffsetDays) < 1
        ? 'LIVE +0.0Y'
        : `${years >= 0 ? '+' : ''}${years.toFixed(2)} YRS`;
    setDial('epoch', (this.state.epochOffsetDays + 1825) / 3650, epochStr);

    setDial('harmonic', (this.state.harmonicFreq - 1) / 11, `${this.state.harmonicFreq.toFixed(1)} Hz`);

    const modeName = this.modes[this.state.modeIdx].toUpperCase();
    setDial('mode', this.state.modeIdx / 2, modeName);

    const tierIdx = Math.min(
      this.qubitTiers.length - 1,
      Math.floor(this.state.coherenceNorm * this.qubitTiers.length)
    );
    const qubits = this.qubitTiers[tierIdx];
    setDial('coherence', this.state.coherenceNorm, `${qubits} Q`);

    const qCallout = document.getElementById('callout-qubits');
    if (qCallout) {
      qCallout.textContent = `${qubits} QUBITS · ${(18 - this.state.coherenceNorm * 6).toFixed(1)}mK`;
    }

    if (this.oscilloscope) {
      this.oscilloscope.setParams({
        freq: this.state.harmonicFreq,
        power: this.state.coherenceNorm,
        coherence: this.ephemeris ? this.ephemeris.coherence : 93.8,
      });
    }
  }

  syncDateInputsFromDate(date) {
    const iso = date.toISOString();
    document.getElementById('birth-date').value = iso.slice(0, 10);
    document.getElementById('birth-time').value = iso.slice(11, 16);
  }

  getActiveDate() {
    return new Date(this.state.baseDate.getTime() + this.state.epochOffsetDays * 86400000);
  }

  recomputeAstrology() {
    const activeDate = this.getActiveDate();
    const mode = this.modes[this.state.modeIdx];
    const orbScale = 0.6 + (this.state.harmonicFreq / 12) * 0.85;

    this.ephemeris = computeEphemeris(activeDate, {
      mode,
      lat: this.state.lat,
      lon: this.state.lon,
      orbScale,
    });

    this.quantumCore.updateState({
      harmonicFreq: this.state.harmonicFreq,
      coherencePower: this.state.coherenceNorm,
      zodiacOffsetDeg: this.ephemeris.modeOffset,
      bodies: this.ephemeris.bodies,
      aspects: this.ephemeris.aspects,
    });

    this.updateTelemetryUI();
  }

  updateTelemetryUI() {
    if (!this.ephemeris) return;

    const profile = synthesizeChartProfile(this.ephemeris);
    const { sun, moon, asc, topAspect } = profile;
    const modeLabel = this.ephemeris.mode.toUpperCase();

    document.getElementById('sig-sun').textContent = sun.formatted;
    document.getElementById('sig-moon').textContent = moon.formatted;
    document.getElementById('sig-asc').textContent = asc.formatted;
    document.getElementById('sig-coherence').textContent = `${this.ephemeris.coherence}%`;

    document.getElementById('nav-coherence').textContent = `${this.ephemeris.coherence}%`;
    document.getElementById('nav-mode').textContent = modeLabel;
    document.getElementById('nav-epoch').textContent =
      this.state.epochOffsetDays === 0
        ? 'CALIBRATED'
        : `${this.state.epochOffsetDays > 0 ? '+' : ''}${this.state.epochOffsetDays}D`;

    document.getElementById('callout-gmst').textContent = `${this.ephemeris.gmstDeg.toFixed(2)}°`;

    document.getElementById('callout-aspect').textContent = topAspect
      ? `${topAspect.from.glyph} ${topAspect.aspect.symbol} ${topAspect.to.glyph} · ${topAspect.orb}°`
      : 'FREE ORBITAL';

    if (this.state.selectedPlanetId) {
      const sel = this.ephemeris.bodies.find((b) => b.id === this.state.selectedPlanetId);
      document.getElementById('callout-body').textContent = sel
        ? `${sel.glyph} ${sel.name.toUpperCase()} ${sel.shortFormatted}`
        : 'ALL HARMONICS';
    } else {
      document.getElementById('callout-body').textContent = 'ALL HARMONICS';
    }

    document.getElementById('ephemeris-timestamp').textContent =
      `UTC ${this.ephemeris.date.toISOString().replace('T', ' ').slice(0, 16)} · ${modeLabel}`;

    const grid = document.getElementById('planet-telemetry-grid');
    grid.innerHTML = '';
    for (const body of this.ephemeris.bodies) {
      const degPct = Math.round(((body.deg + body.min / 60) / 30) * 100);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `planet-card${this.state.selectedPlanetId === body.id ? ' is-selected' : ''}`;
      card.innerHTML = `
        <div class="planet-card-top">
          <span class="planet-glyph">${body.glyph}</span>
          <span class="planet-name">${body.name.toUpperCase()}</span>
        </div>
        <div class="planet-pos">${body.formatted}</div>
        <div class="planet-sign-name">${body.sign.name} · ${body.sign.element}</div>
        <div class="planet-deg-bar"><div class="planet-deg-fill" style="width:${degPct}%"></div></div>
      `;
      card.addEventListener('click', () => {
        this.state.selectedPlanetId =
          this.state.selectedPlanetId === body.id ? null : body.id;
        this.quantumCore.updateState({ highlightPlanetId: this.state.selectedPlanetId });
        this.audio.playDetent();
        this.updateTelemetryUI();
      });
      grid.appendChild(card);
    }

    const aspectBox = document.getElementById('aspect-pills');
    aspectBox.innerHTML = '';
    const slice = this.ephemeris.aspects.slice(0, 6);
    if (slice.length === 0) {
      aspectBox.innerHTML = `<span class="aspect-pill is-silver">Increase Harmonics Dial to widen aspect orb</span>`;
    } else {
      for (const item of slice) {
        const pill = document.createElement('span');
        pill.className = `aspect-pill${item.aspect.tone === 'silver' ? ' is-silver' : ''}`;
        pill.textContent = `${item.from.glyph} ${item.aspect.name} ${item.to.glyph} (${item.orb}°)`;
        aspectBox.appendChild(pill);
      }
    }

    // Update Quantum Resonance Matrix & Synthesis section
    if (this.radar) {
      this.radar.updateData({
        ephemeris: this.ephemeris,
        freq: this.state.harmonicFreq,
        power: this.state.coherenceNorm,
        selectedPlanetId: this.state.selectedPlanetId,
      });
    }

    const synthTitle = document.getElementById('synth-title');
    if (synthTitle) {
      synthTitle.textContent = profile.archetypeTitle;
      document.getElementById('synth-brief').textContent = profile.archetypeBrief;
      document.getElementById('synth-narrative').textContent = profile.narrative;
      document.getElementById('synth-coherence-badge').textContent = `${this.ephemeris.coherence}% LOCKED`;
      document.getElementById('triad-sun').textContent = sun.formatted;
      document.getElementById('triad-moon').textContent = moon.formatted;
      document.getElementById('triad-asc').textContent = asc.formatted;

      const metersEl = document.getElementById('element-meters');
      metersEl.innerHTML = profile.elements
        .map(
          (el) => `
        <div class="element-row">
          <div class="element-head">
            <span>${el.name.toUpperCase()}</span>
            <span>${el.pct}%</span>
          </div>
          <div class="element-track">
            <div class="element-fill" style="width:${el.pct}%"></div>
          </div>
        </div>
      `
        )
        .join('');
    }
  }

  triggerConvergence(openDrawer = true) {
    this.state.convergenceSpin = 1.0;
    this.machineStage.classList.add('is-converging');
    this.quantumCore.triggerConvergence();
    this.starfield.triggerRipple();
    this.audio.playChime(528, 0.55);

    setTimeout(() => {
      this.machineStage.classList.remove('is-converging');
    }, 900);

    if (openDrawer && this.ephemeris) {
      this.openBlueprintDrawer();
    }
  }

  openBlueprintDrawer() {
    const profile = synthesizeChartProfile(this.ephemeris);
    const { sun, moon, asc } = profile;

    document.getElementById('drawer-title').textContent =
      `${sun.sign.name} Sun · ${moon.sign.name} Moon`;
    document.getElementById('drawer-summary').textContent = profile.narrative;

    document.getElementById('drawer-metrics').innerHTML = `
      <div class="drawer-metric-box"><span>SUN VECTOR</span><strong>${sun.formatted}</strong></div>
      <div class="drawer-metric-box"><span>MOON VECTOR</span><strong>${moon.formatted}</strong></div>
      <div class="drawer-metric-box"><span>ASCENDANT</span><strong>${asc.formatted}</strong></div>
      <div class="drawer-metric-box"><span>COHERENCE</span><strong>${this.ephemeris.coherence}%</strong></div>
    `;

    const drawer = document.getElementById('blueprint-drawer');
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
  }

  loop(now) {
    const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    const timeSec = (now - this.startTime) / 1000;

    if (this.state.convergenceSpin > 0) {
      this.state.convergenceSpin = Math.max(0, this.state.convergenceSpin - dt * 0.9);
    }

    const boost = this.state.convergenceSpin + (this.state.overclock ? 0.75 : 0);
    const speedMultiplier =
      0.7 + this.state.coherenceNorm * 0.9 + (this.state.harmonicFreq / 12) * 0.45 + boost * 1.4;

    this.starfield.setDynamics({
      speedMultiplier,
      energyBoost: Math.min(1, boost * 0.7),
    });
    this.starfield.updateAndDraw(dt, timeSec);

    this.quantumCore.updateState({ speedMultiplier });
    this.quantumCore.draw(dt, timeSec);

    if (this.oscilloscope) {
      this.oscilloscope.draw(timeSec);
    }
    if (this.radar) {
      this.radar.draw(timeSec);
    }

    requestAnimationFrame((t) => this.loop(t));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new AetherisApp();
});
