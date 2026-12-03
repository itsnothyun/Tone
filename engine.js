(function (global) {
  'use strict';

  class Spring {
    constructor(value, stiffness, damping) {
      this.value = value;
      this.target = value;
      this.velocity = 0;
      this.stiffness = stiffness;
      this.damping = damping;
    }

    to(target) {
      this.target = target;
    }

    step(dt) {
      const substeps = 4;
      const h = dt / substeps;
      for (let i = 0; i < substeps; i++) {
        const accel = -this.stiffness * (this.value - this.target) - this.damping * this.velocity;
        this.velocity += accel * h;
        this.value += this.velocity * h;
      }
    }
  }

  class IconAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.master = null;
      this.panner = null;
    }

    ready() {
      if (!this.ctx) {
        const AudioCtor = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtor) return false;
        this.ctx = new AudioCtor();
        this.panner = this.ctx.createStereoPanner();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.5;
        this.panner.connect(this.master);
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return true;
    }

    setMuted(muted) {
      this.muted = muted;
      if (this.master) this.master.gain.value = muted ? 0 : 0.5;
    }

    setPan(pan) {
      if (this.panner) this.panner.pan.value = Math.max(-1, Math.min(1, pan));
    }

    ting(strength) {
      if (this.muted || !this.ready()) return;
      const ctx = this.ctx;
      const t = ctx.currentTime;

      [[784, 0.5], [1176, 0.26], [1568, 0.13]].forEach(([freq, amp]) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.985, t + 0.5);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(amp * strength, t + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
        osc.connect(gain);
        gain.connect(this.panner);
        osc.start(t);
        osc.stop(t + 0.65);
      });

      const length = Math.floor(ctx.sampleRate * 0.03);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      const noise = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      noise.buffer = buffer;
      filter.type = 'bandpass';
      filter.frequency.value = 2400;
      gain.gain.value = 0.12 * strength;
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.panner);
      noise.start(t);
    }
  }

  class AnimatedIcon {
    constructor(root, audio) {
      this.root = root;
      this.audio = audio;
      this.parts = {
        bell: new Spring(0, 260, 16),
        clapper: new Spring(0, 150, 9),
        shine: new Spring(0, 300, 22)
      };
      this.nodes = {};
      root.querySelectorAll('[data-part]').forEach((node) => {
        const key = node.getAttribute('data-part');
        if (!this.nodes[key]) this.nodes[key] = [];
        this.nodes[key].push(node);
      });
      this.timeline = [];
      this.timelineIndex = 0;
      this.last = performance.now();
      this.running = true;
      requestAnimationFrame((t) => this.frame(t));
    }

    destroy() {
      this.running = false;
    }

    ring(strength) {
      const s = global.OriginalIcons.reducedMotion ? 0 : strength;
      this.timeline = [
        [0, { bell: 12 * s, clapper: -16 * s, shine: 1 }],
        [80, { bell: -9 * s, clapper: 11 * s, shine: 0.2 }],
        [190, { bell: 6 * s, clapper: -7 * s, shine: 0.8 }],
        [310, { bell: -3 * s, clapper: 3 * s, shine: 0.3 }],
        [460, { bell: 0, clapper: 0, shine: 0 }]
      ];
      this.timelineIndex = 0;
      this.timelineStart = performance.now();
      this.audio.ting(strength);
    }

    apply() {
      const bell = this.parts.bell.value.toFixed(3);
      (this.nodes.bell || []).forEach((node) => node.setAttribute('transform', 'rotate(' + bell + ' 12 4.2)'));
      const clapper = this.parts.clapper.value.toFixed(3);
      (this.nodes.clapper || []).forEach((node) => node.setAttribute('transform', 'rotate(' + clapper + ' 12 17.8)'));
      const shine = Math.max(0, Math.min(1, this.parts.shine.value));
      (this.nodes.shine || []).forEach((node) => node.setAttribute('opacity', (0.35 + shine * 0.65).toFixed(3)));
      this.audio.setPan(this.parts.bell.value / 12);
    }

    frame(now) {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;

      if (this.timeline.length) {
        const t = now - this.timelineStart;
        while (this.timelineIndex < this.timeline.length && t >= this.timeline[this.timelineIndex][0]) {
          const targets = this.timeline[this.timelineIndex][1];
          Object.keys(targets).forEach((key) => {
            if (this.parts[key]) this.parts[key].to(targets[key]);
          });
          this.timelineIndex++;
        }
        if (this.timelineIndex >= this.timeline.length) this.timeline = [];
      }

      Object.keys(this.parts).forEach((key) => this.parts[key].step(dt));
      this.apply();
      requestAnimationFrame((next) => this.frame(next));
    }
  }

  global.OriginalIcons = {
    Spring,
    IconAudio,
    AnimatedIcon,
    reducedMotion: global.matchMedia('(prefers-reduced-motion: reduce)').matches
  };
})(window);
