/* ==========================================================================
   FRSEXITE® — NAKUBIMA ARBIANSYAH
   Interactive Kinetic Engine (Zero-Dependency Vanilla ES)
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     1. PROCEDURAL WEB AUDIO MICRO-SFX ENGINE (Optional, Toggleable)
     ------------------------------------------------------------------------ */
  const sfx = {
    enabled: false,
    ctx: null,
    lastHoverAt: 0,
    async init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        try {
          await this.ctx.resume();
        } catch {
          // Ignore resume errors
        }
      }
    },
    play(type = 'hover') {
      if (!this.enabled) return;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      try {
        const now = this.ctx.currentTime;

        if (type === 'hover') {
          if (now - this.lastHoverAt < 0.045) return;
          this.lastHoverAt = now;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(760, now);
          osc.frequency.exponentialRampToValueAtTime(1180, now + 0.045);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.11, now + 0.008);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.07);
        } else if (type === 'click') {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(300, now);
          osc.frequency.exponentialRampToValueAtTime(85, now + 0.085);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.2, now + 0.006);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.1);
        } else if (type === 'modal' || type === 'boot') {
          const notes = type === 'boot' ? [523.25, 783.99] : [440, 659.25];
          notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const start = now + idx * 0.065;
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.001, start);
            gain.gain.linearRampToValueAtTime(0.15, start + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(start);
            osc.stop(start + 0.24);
          });
        } else if (type === 'ripple') {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(220, now);
          osc.frequency.exponentialRampToValueAtTime(520, now + 0.14);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.16, now + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.24);
        }
      } catch {
        // Ignore audio errors
      }
    },
  };

  const sfxToggle = document.getElementById('sfx-toggle');
  if (sfxToggle) {
    sfxToggle.addEventListener('click', async () => {
      sfx.enabled = !sfx.enabled;
      if (sfx.enabled) {
        await sfx.init();
        sfx.play('boot');
      }
      sfxToggle.setAttribute('aria-pressed', String(sfx.enabled));
      const label = sfxToggle.querySelector('.sfx-text');
      if (label) label.textContent = sfx.enabled ? 'SFX: ON' : 'SFX: OFF';
      showToast(sfx.enabled ? 'Interactive Audio Enabled' : 'Interactive Audio Muted');
    });
  }

  // Global interactive SFX triggers (works on desktop & mobile)
  document.addEventListener('pointerover', (e) => {
    if (!sfx.enabled) return;
    if (e.target.closest('a, button, [data-cursor], .craft-item, .scope-chip')) {
      sfx.play('hover');
    }
  });

  document.addEventListener('pointerdown', (e) => {
    if (!sfx.enabled) return;
    if (e.target.closest('#sfx-toggle')) return;
    sfx.play('click');
  });

  /* ------------------------------------------------------------------------
     2. KINETIC PRELOADER
     ------------------------------------------------------------------------ */
  const preloader = document.getElementById('preloader');
  const preCounter = document.getElementById('preloader-counter');
  const preBar = document.getElementById('preloader-bar');
  const preStatus = document.getElementById('preloader-status');

  const statusSteps = [
    [0, 'BOOTING KINETIC ENGINE...'],
    [35, 'CALIBRATING PARTICLE FIELD...'],
    [70, 'LOADING FRSEXITE ARCHIVE...'],
    [95, 'SYSTEM READY // WELCOME'],
  ];

  function finishPreloader() {
    document.body.classList.remove('is-loading');
    if (preloader) preloader.classList.add('is-done');
  }

  if (preloader && !prefersReducedMotion) {
    let progress = 0;
    const tick = () => {
      progress += Math.random() * 14 + 6;
      if (progress >= 100) progress = 100;
      const floored = Math.floor(progress);
      if (preCounter) preCounter.textContent = String(floored).padStart(3, '0');
      if (preBar) preBar.style.width = `${floored}%`;

      if (preStatus) {
        for (let i = statusSteps.length - 1; i >= 0; i--) {
          if (floored >= statusSteps[i][0]) {
            preStatus.textContent = statusSteps[i][1];
            break;
          }
        }
      }

      if (progress < 100) {
        window.setTimeout(tick, 55);
      } else {
        window.setTimeout(finishPreloader, 260);
      }
    };
    window.setTimeout(tick, 80);
  } else {
    finishPreloader();
  }

  /* ------------------------------------------------------------------------
     3. LIVE INDONESIA WIB CLOCK (UTC+7)
     ------------------------------------------------------------------------ */
  const clockEl = document.getElementById('live-clock');
  function updateClock() {
    if (!clockEl) return;
    try {
      const now = new Date();
      const formatted = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Jakarta',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(now);
      clockEl.textContent = `WIB ${formatted}`;
    } catch {
      clockEl.textContent = 'WIB LIVE';
    }
  }
  updateClock();
  window.setInterval(updateClock, 1000);

  /* ------------------------------------------------------------------------
     4. CUSTOM DUAL-LAYER MAGNETIC CURSOR & MAGNETIC ELEMENTS
     ------------------------------------------------------------------------ */
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');
  const cursorLabel = document.getElementById('cursor-label');
  const telemetryEl = document.getElementById('pointer-telemetry');

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  if (isFinePointer && cursorDot && cursorRing) {
    document.body.classList.add('has-custom-cursor');

    window.addEventListener('pointermove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;

      if (telemetryEl) {
        const spans = telemetryEl.querySelectorAll('span');
        if (spans[0]) spans[0].textContent = `X: ${String(Math.round(mouseX)).padStart(4, '0')}`;
        if (spans[1]) spans[1].textContent = `Y: ${String(Math.round(mouseY)).padStart(4, '0')}`;
      }
    });

    window.addEventListener('pointerdown', () => {
      cursorRing.classList.add('is-pressed');
    });
    window.addEventListener('pointerup', () => {
      cursorRing.classList.remove('is-pressed');
    });

    const animateCursor = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      window.requestAnimationFrame(animateCursor);
    };
    window.requestAnimationFrame(animateCursor);

    // Contextual cursor labels via event delegation
    document.addEventListener('pointerover', (e) => {
      const target = e.target.closest('[data-cursor]');
      if (target) {
        const label = target.getAttribute('data-cursor') || '';
        if (cursorLabel) cursorLabel.textContent = label;
        cursorRing.classList.add('is-labeled');
      }
    });

    document.addEventListener('pointerout', (e) => {
      const target = e.target.closest('[data-cursor]');
      if (target && !target.contains(e.relatedTarget)) {
        cursorRing.classList.remove('is-labeled');
      }
    });

    // Magnetic Pull Physics
    document.querySelectorAll('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        const relX = e.clientX - rect.left - rect.width / 2;
        const relY = e.clientY - rect.top - rect.height / 2;
        el.style.transform = `translate3d(${relX * 0.24}px, ${relY * 0.24}px, 0)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transform = 'translate3d(0, 0, 0)';
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. INTERACTIVE HERO KINETIC CANVAS (PARTICLES + VORTEX + SHOCKWAVES)
     ------------------------------------------------------------------------ */
  const heroCanvas = document.getElementById('hero-canvas');
  const heroStage = document.getElementById('hero-stage');

  if (heroCanvas && !prefersReducedMotion) {
    const ctx = heroCanvas.getContext('2d');
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const particles = [];
    const ripples = [];
    const pointer = { x: -999, y: -999, vx: 0, vy: 0, active: false };

    function resizeHeroCanvas() {
      const rect = heroCanvas.parentElement.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      heroCanvas.width = width * dpr;
      heroCanvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.min(95, Math.max(42, Math.floor((width * height) / 14500)));
      particles.length = 0;
      for (let i = 0; i < targetCount; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.55,
          vy: (Math.random() - 0.5) * 0.55,
          r: Math.random() * 1.9 + 0.8,
          accent: Math.random() > 0.78,
        });
      }
    }

    resizeHeroCanvas();
    window.addEventListener('resize', resizeHeroCanvas);

    const heroSection = document.getElementById('hero');
    if (heroSection) {
      heroSection.addEventListener('pointermove', (e) => {
        const rect = heroSection.getBoundingClientRect();
        const nx = e.clientX - rect.left;
        const ny = e.clientY - rect.top;
        pointer.vx = nx - pointer.x;
        pointer.vy = ny - pointer.y;
        pointer.x = nx;
        pointer.y = ny;
        pointer.active = true;

        // Subtle 3D tilt on hero typography stage
        if (heroStage && isFinePointer) {
          const rx = ((ny / rect.height) - 0.5) * -6;
          const ry = ((nx / rect.width) - 0.5) * 6;
          heroStage.style.transform = `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg)`;
        }
      });

      heroSection.addEventListener('pointerleave', () => {
        pointer.active = false;
        if (heroStage) heroStage.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)';
      });

      heroSection.addEventListener('click', (e) => {
        if (e.target.closest('a, button')) return;
        sfx.play('ripple');
        const rect = heroSection.getBoundingClientRect();
        const cx = e.clientX - rect.left;
        const cy = e.clientY - rect.top;
        ripples.push({
          x: cx,
          y: cy,
          radius: 10,
          maxRadius: Math.min(width, height) * 0.42,
          alpha: 0.75,
          color: ripples.length % 2 === 0 ? '216, 255, 46' : '255, 77, 45',
        });

        // Push nearby particles outward
        particles.forEach((p) => {
          const dx = p.x - cx;
          const dy = p.y - cy;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < 240) {
            const force = (1 - dist / 240) * 7.5;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        });
      });
    }

    let time = 0;
    function drawHero() {
      time += 0.008;
      ctx.clearRect(0, 0, width, height);

      // Ambient kinetic aurora glow
      const glowX = pointer.active ? pointer.x : width * (0.55 + Math.sin(time) * 0.18);
      const glowY = pointer.active ? pointer.y : height * (0.45 + Math.cos(time * 0.8) * 0.16);
      const grad = ctx.createRadialGradient(glowX, glowY, 10, glowX, glowY, Math.max(width, height) * 0.45);
      grad.addColorStop(0, 'rgba(216, 255, 46, 0.11)');
      grad.addColorStop(0.45, 'rgba(255, 77, 45, 0.05)');
      grad.addColorStop(1, 'rgba(6, 6, 8, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Draw shockwave ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += 6.5;
        r.alpha *= 0.94;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${r.color}, ${r.alpha})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        if (r.alpha < 0.02 || r.radius > r.maxRadius) {
          ripples.splice(i, 1);
        }
      }

      // Update & draw particles + constellation links
      const linkDist = 135;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 150 && dist > 0.1) {
            const push = (1 - dist / 150) * 0.42;
            p.vx += (dx / dist) * push + pointer.vx * 0.008;
            p.vy += (dy / dist) * push + pointer.vy * 0.008;
          }
        }

        p.vx *= 0.985;
        p.vy *= 0.985;

        // Keep subtle drift alive
        if (Math.hypot(p.vx, p.vy) < 0.22) {
          p.vx += (Math.random() - 0.5) * 0.06;
          p.vy += (Math.random() - 0.5) * 0.06;
        }

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        // Connections
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < linkDist) {
            const alpha = (1 - d / linkDist) * 0.18;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = p.accent || q.accent
              ? `rgba(216, 255, 46, ${alpha * 1.4})`
              : `rgba(245, 244, 240, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.accent ? '#D8FF2E' : 'rgba(245, 244, 240, 0.72)';
        ctx.fill();
      }

      pointer.vx *= 0.8;
      pointer.vy *= 0.8;
      window.requestAnimationFrame(drawHero);
    }

    window.requestAnimationFrame(drawHero);
  }

  /* ------------------------------------------------------------------------
     6. KINETIC TEXT SCRAMBLE & ROLE ROTATOR
     ------------------------------------------------------------------------ */
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*';
  function scrambleText(el, targetText) {
    if (!el || prefersReducedMotion) {
      if (el) el.textContent = targetText;
      return;
    }
    let frame = 0;
    const totalFrames = 18;
    const interval = window.setInterval(() => {
      const progress = frame / totalFrames;
      const revealed = Math.floor(progress * targetText.length);
      let output = '';
      for (let i = 0; i < targetText.length; i++) {
        if (targetText[i] === ' ') {
          output += ' ';
        } else if (i < revealed) {
          output += targetText[i];
        } else {
          output += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }
      el.textContent = output;
      frame++;
      if (frame > totalFrames) {
        el.textContent = targetText;
        window.clearInterval(interval);
      }
    }, 28);
  }

  const heroWord = document.querySelector('[data-scramble]');
  if (heroWord) {
    heroWord.addEventListener('pointerenter', () => {
      scrambleText(heroWord, heroWord.getAttribute('data-scramble') || 'FRSEXITE');
    });
  }

  const roleRotator = document.getElementById('role-rotator');
  const roles = [
    'FULL-STACK WEB ENGINEER',
    'CREATIVE IT PROGRAMMER',
    'FASHION GRAPHIC DESIGNER',
    'PHOTOGRAPHER & VIDEOGRAPHER',
    'POST-PRODUCTION EDITOR',
  ];
  let roleIdx = 0;
  if (roleRotator) {
    window.setInterval(() => {
      roleIdx = (roleIdx + 1) % roles.length;
      scrambleText(roleRotator, roles[roleIdx]);
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     7. THE CRAFT — INTERACTIVE DISCIPLINE SWITCHER & GENERATIVE STAGE CANVAS
     ------------------------------------------------------------------------ */
  const CRAFT_DATA = {
    web: {
      code: 'SYS // 01_ENGINEERING',
      badge: 'CORE PILLAR',
      title: 'Creative Web Dev & IT Engineering',
      desc: 'Building fast, interactive web architectures and scalable digital software — from flagship creative websites like Luminous Foto and XiteLabs to utility applications like Sasave.',
      tags: ['Interactive Frontend', 'Full-Stack Web', 'UI/UX Systems', 'App Development', 'IT Architecture'],
      venture: 'XiteHub Dev & XiteLabs',
      mode: 'web',
    },
    fashion: {
      code: 'ART // 02_FASHION_DESIGN',
      badge: 'VISUAL ATELIER',
      title: 'Fashion Graphic Design & Art Direction',
      desc: 'Crafting streetwear apparel graphics, avant-garde typography, capsule lookbooks, packaging systems, and bold editorial visuals tailored for modern fashion labels.',
      tags: ['Streetwear Graphics', 'Editorial Lookbook', 'Apparel Print', 'Brand Identity', 'Swiss Typography'],
      venture: 'Nakuma Creative & FrseXite',
      mode: 'fashion',
    },
    photo: {
      code: 'OPT // 03_PHOTO_CINEMA',
      badge: 'PRODUCTION',
      title: 'Photography & Cinematography',
      desc: 'Directing studio lookbooks, brand campaigns, event documentation, and moody visual storytelling with precision lighting, composition, and lens discipline.',
      tags: ['Editorial Shoot', 'Commercial Video', 'Event Coverage', 'Lighting Direction', 'Visual Storytelling'],
      venture: 'Luminous Foto & Luminous Organizer',
      mode: 'photo',
    },
    edit: {
      code: 'SEQ // 04_POST_PRODUCTION',
      badge: 'KINETIC CUTS',
      title: 'Video Editing & Post-Production',
      desc: 'Transforming raw footage into high-retention visual narratives through rhythmic editing, cinematic color grading, sound design, and dynamic Reels / TikTok pacing.',
      tags: ['Rhythmic Editing', 'Color Grading', 'Reels & TikTok', 'Sound Design', 'Motion Graphics'],
      venture: 'FrseXite & Nakuma Digital Studio',
      mode: 'edit',
    },
  };

  let activeCraftMode = 'web';
  const craftButtons = document.querySelectorAll('.craft-item');
  const craftCode = document.getElementById('craft-code');
  const craftBadge = document.getElementById('craft-badge');
  const craftTitle = document.getElementById('craft-title');
  const craftDesc = document.getElementById('craft-desc');
  const craftTags = document.getElementById('craft-tags');
  const craftVenture = document.getElementById('craft-venture');

  craftButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-craft');
      const data = CRAFT_DATA[key];
      if (!data) return;

      craftButtons.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');

      activeCraftMode = data.mode;
      if (craftCode) craftCode.textContent = data.code;
      if (craftBadge) craftBadge.textContent = data.badge;
      if (craftTitle) scrambleText(craftTitle, data.title);
      if (craftDesc) craftDesc.textContent = data.desc;
      if (craftVenture) craftVenture.textContent = data.venture;
      if (craftTags) {
        craftTags.innerHTML = data.tags.map((t) => `<span>${t}</span>`).join('');
      }
    });
  });

  // Generative Stage Canvas inside Craft Card
  const craftCanvas = document.getElementById('craft-canvas');
  if (craftCanvas && !prefersReducedMotion) {
    const cctx = craftCanvas.getContext('2d');
    let cw = 0;
    let ch = 0;
    let ct = 0;

    function resizeCraftCanvas() {
      const rect = craftCanvas.parentElement.getBoundingClientRect();
      cw = rect.width;
      ch = rect.height;
      craftCanvas.width = cw * 2;
      craftCanvas.height = ch * 2;
      cctx.setTransform(2, 0, 0, 2, 0, 0);
    }
    resizeCraftCanvas();
    window.addEventListener('resize', resizeCraftCanvas);

    function drawCraftBg() {
      ct += 0.018;
      cctx.clearRect(0, 0, cw, ch);

      if (activeCraftMode === 'web') {
        // Wireframe perspective wave grid
        cctx.strokeStyle = 'rgba(216, 255, 46, 0.22)';
        cctx.lineWidth = 1;
        for (let y = 20; y < ch; y += 26) {
          cctx.beginPath();
          for (let x = 0; x <= cw; x += 24) {
            const wave = Math.sin(x * 0.015 + ct + y * 0.02) * 10;
            if (x === 0) cctx.moveTo(x, y + wave);
            else cctx.lineTo(x, y + wave);
          }
          cctx.stroke();
        }
      } else if (activeCraftMode === 'fashion') {
        // Avant-garde Swiss diagonal editorial framing
        cctx.strokeStyle = 'rgba(255, 77, 45, 0.28)';
        cctx.lineWidth = 1;
        for (let i = -ch; i < cw + ch; i += 34) {
          const shift = (ct * 18) % 34;
          cctx.beginPath();
          cctx.moveTo(i + shift, 0);
          cctx.lineTo(i - ch * 0.6 + shift, ch);
          cctx.stroke();
        }
      } else if (activeCraftMode === 'photo') {
        // Camera aperture concentric rings
        const cx = cw * 0.72;
        const cy = ch * 0.35;
        for (let r = 24; r < Math.max(cw, ch) * 0.7; r += 28) {
          const pulse = Math.sin(ct * 1.4 - r * 0.02) * 6;
          cctx.beginPath();
          cctx.arc(cx, cy, Math.max(4, r + pulse), 0, Math.PI * 2);
          cctx.strokeStyle = r % 56 === 24 ? 'rgba(216, 255, 46, 0.28)' : 'rgba(255, 255, 255, 0.1)';
          cctx.lineWidth = 1;
          cctx.stroke();
        }
      } else {
        // Post-production audio / timeline waveform bars
        const bars = 36;
        const gap = cw / bars;
        for (let i = 0; i < bars; i++) {
          const amp = (Math.sin(ct * 2.2 + i * 0.45) * 0.5 + 0.5) * (ch * 0.48) + 18;
          cctx.fillStyle = i % 4 === 0 ? 'rgba(216, 255, 46, 0.35)' : 'rgba(255, 77, 45, 0.22)';
          cctx.fillRect(i * gap + 4, ch * 0.5 - amp / 2, gap - 8, amp);
        }
      }

      window.requestAnimationFrame(drawCraftBg);
    }
    window.requestAnimationFrame(drawCraftBg);
  }

  /* ------------------------------------------------------------------------
     8. SELECTED DIGITAL WORKS — HOVER PREVIEW + NATIVE <dialog> MODAL
     ------------------------------------------------------------------------ */
  const WORKS_DATA = {
    luminousfoto: {
      kicker: 'DIGITAL PRODUCT // 01 — WEBSITE',
      title: 'Luminous Foto',
      domain: 'luminousfoto.web.id',
      url: 'https://luminousfoto.web.id',
      screenshot: 'assets/works/luminousfoto.png',
      tag: 'PHOTO & VIDEO STUDIO',
      sub: 'Jasa Fotografi & Videografi Kudus',
      gradient: 'radial-gradient(circle at 80% 20%, rgba(216,255,46,0.32), transparent 55%), linear-gradient(145deg, #13131b, #060609)',
      desc: 'Website resmi Luminous Foto ("Bringing light into Every story") — layanan fotografi & videografi profesional di Kudus untuk wedding, engagement, pre-wedding, wisuda, hingga acara spesial lengkap dengan portofolio IG/TikTok dan formulir booking online terintegrasi WhatsApp.',
      tags: ['Web Development', 'UI/UX Direction', 'Online Booking', 'Photography Studio'],
    },
    xitelabs: {
      kicker: 'DIGITAL PRODUCT // 02 — SAAS WEB PLATFORM',
      title: 'XiteLabs',
      domain: 'xitelabs.web.id',
      url: 'https://xitelabs.web.id',
      screenshot: 'assets/works/xitelabs.png',
      tag: 'GOOGLE DRIVE PHOTO SELECTION',
      sub: 'White-Label Client Gallery & Auto-Sort RAW/JPG',
      gradient: 'radial-gradient(circle at 25% 25%, rgba(255,77,45,0.34), transparent 55%), linear-gradient(145deg, #161116, #060609)',
      desc: 'Platform web SaaS untuk studio fotografi yang mengubah folder Google Drive menjadi galeri seleksi foto klien white-label ber-PIN tanpa perlu re-upload file — dilengkapi fitur auto-sorting file RAW/JPG otomatis via script .bat & .command.',
      tags: ['SaaS Engineering', 'Google Drive Integration', 'White-Label Gallery', 'Auto-Sort Script'],
    },
    sasave: {
      kicker: 'DIGITAL PRODUCT // 03 — MOBILE APPLICATION',
      title: 'SaSave',
      domain: 'Your Private Financial Space — by XiteHUB Developer',
      url: null,
      screenshot: 'assets/works/sasave-1.jpg',
      appScreens: [
        { img: 'assets/works/sasave-1.jpg', label: '01 / Dashboard & Cashflow' },
        { img: 'assets/works/sasave-2.jpg', label: '02 / Tambah Transaksi & Alokasi' },
        { img: 'assets/works/sasave-3.jpg', label: '03 / Profil & Kunci Biometrik' },
      ],
      tag: 'MOBILE APP',
      sub: 'Private & Shared Financial Management',
      gradient: 'radial-gradient(circle at 75% 75%, rgba(168,85,247,0.34), transparent 55%), linear-gradient(145deg, #151020, #060609)',
      desc: 'SaSave ("Your Private Financial Space") adalah aplikasi manajemen keuangan pribadi dan bersama yang dikembangkan oleh XiteHUB Developer (Nakubima Arbiansyah) — lengkap dengan pemisahan dompet pribadi & bersama, pencatatan pemasukan/pengeluaran, tabungan wajib, dana darurat, grafik cashflow, dan kunci biometrik.',
      tags: ['Mobile App', 'Personal & Shared Finance', 'Cashflow Analytics', 'Biometric Lock', 'XiteHUB Developer'],
    },
  };

  const PHOTO_DATA = {
    'photo-01': {
      kicker: 'PHOTOGRAPHY // 01 — RESEPSI',
      title: 'Grand Staircase Editorial',
      img: 'assets/photo/photo-01.webp',
      desc: 'Potret resepsi sudut tinggi (high-angle) di tangga marmer dengan balutan kebaya maroon & setelan jas abu-abu, memadukan garis arsitektur modern dan pencahayaan natural khas Luminous Foto.',
      tags: ['Resepsi', 'High-Angle Editorial', 'Natural Light', 'Luminous Foto'],
    },
    'photo-02': {
      kicker: 'PHOTOGRAPHY // 02 — RESEPSI',
      title: 'Architectural Elegance',
      img: 'assets/photo/photo-02.webp',
      desc: 'Komposisi editorial simetris di tangga kayu dan marmer dengan pencahayaan jendela dramatis yang menonjolkan detail gaun maroon dan siluet elegan pasangan.',
      tags: ['Resepsi', 'Editorial Portrait', 'Architectural Frame', 'Luminous Foto'],
    },
    'photo-03': {
      kicker: 'PHOTOGRAPHY // 03 — AKAD NIKAH',
      title: 'Sacred Akad & Joy',
      img: 'assets/photo/photo-03.webp',
      desc: 'Momen bahagia akad nikah khas Indonesia dengan kebaya putih, beskap, roncean melati, dan buku nikah dalam tone hangat yang autentik serta timeless.',
      tags: ['Akad Nikah', 'Indonesian Wedding', 'Authentic Moment', 'Luminous Foto'],
    },
    'photo-04': {
      kicker: 'PHOTOGRAPHY // 04 — CANDID',
      title: 'Playful After-Party',
      img: 'assets/photo/photo-04.webp',
      desc: 'Ekspresi candid spontan pasangan dengan framing Dutch-angle yang energik dan playful di koridor venue setelah acara resepsi.',
      tags: ['Candid Editorial', 'Dutch Angle', 'Storytelling', 'Luminous Foto'],
    },
  };

  const VIDEO_DATA = {
    'coming-soon-1': {
      kicker: 'VIDEOGRAPHY // REEL 01 — WEDDING CINEMA',
      title: 'Coming Soon 1',
      label: 'COMING SOON 01',
      subtitle: 'WEDDING CINEMA HIGHLIGHT',
      accent: '#D8FF2E',
      accentRgb: '216, 255, 46',
      duration: '01:45',
      specs: '4K 60FPS · ANAMORPHIC · STANDBY',
      desc: 'Reel sinematografi wedding sedang dalam tahap finalisasi color grading & sound design. Tekan Play/Pause untuk melihat animasi teaser preview.',
      tags: ['Wedding Cinema', '4K 60FPS', 'Color Grading', 'Coming Soon'],
    },
    'coming-soon-2': {
      kicker: 'VIDEOGRAPHY // REEL 02 — PREWEDDING FILM',
      title: 'Coming Soon 2',
      label: 'COMING SOON 02',
      subtitle: 'PREWEDDING VISUAL FILM',
      accent: '#FF4D2D',
      accentRgb: '255, 77, 45',
      duration: '01:30',
      specs: '4K 60FPS · FILM TONE · STANDBY',
      desc: 'Reel film prewedding bernuansa sinematik khas Indonesia sedang disiapkan. Tekan Play/Pause untuk melihat animasi teaser preview.',
      tags: ['Prewedding Film', '4K 60FPS', 'Film LUT', 'Coming Soon'],
    },
    'coming-soon-3': {
      kicker: 'VIDEOGRAPHY // REEL 03 — EVENT & COMMERCIAL',
      title: 'Coming Soon 3',
      label: 'COMING SOON 03',
      subtitle: 'EVENT & COMMERCIAL AFTERMOVIE',
      accent: '#38BDF8',
      accentRgb: '56, 189, 248',
      duration: '01:15',
      specs: '4K 120FPS · RHYTHMIC CUTS · STANDBY',
      desc: 'Showreel aftermovie event & commercial dengan ritme editing cepat sedang disiapkan. Tekan Play/Pause untuk melihat animasi teaser preview.',
      tags: ['Event Aftermovie', '4K 120FPS', 'Rhythmic Editing', 'Coming Soon'],
    },
  };

  const FASHION_DATA = {
    'neo-jakarta': {
      kicker: 'FASHION ARCHIVE // 01 — STREETWEAR',
      title: 'NEO-JAKARTA 01',
      img: 'assets/fashion/fashion-01.jpg',
      desc: 'Editorial streetwear graphic design poster blending Swiss brutalist typography, halftone monochrome silhouette, and acid-volt technical overlays.',
      tags: ['Streetwear Graphic', 'Swiss Grid', 'Poster Design', 'Art Direction'],
    },
    'kinetic-archive': {
      kicker: 'FASHION ARCHIVE // 02 — LOOKBOOK',
      title: 'KINETIC ARCHIVE',
      img: 'assets/fashion/fashion-02.jpg',
      desc: 'Luxury streetwear lookbook editorial combining dramatic studio rim lighting, chrome display lettering, and infrared framing accents.',
      tags: ['Editorial Lookbook', 'Art Direction', 'Typography', 'Visual System'],
    },
    'void-atelier': {
      kicker: 'FASHION ARCHIVE // 03 — APPAREL',
      title: 'VOID ATELIER',
      img: 'assets/fashion/fashion-03.jpg',
      desc: 'Capsule collection print visual exploring sculptural silver-black drapery and neo-brutalist apparel branding composition.',
      tags: ['Apparel Capsule', 'Print Design', 'Brand Identity', 'Editorial'],
    },
    'luminous-form': {
      kicker: 'FASHION ARCHIVE // 04 — CAMPAIGN',
      title: 'LUMINOUS FORM',
      img: 'assets/fashion/fashion-04.jpg',
      desc: 'Fashion campaign key visual merging volumetric photography lighting with minimalist modernist layout graphics.',
      tags: ['Campaign Visual', 'Photo + Graphic', 'Art Direction', 'Key Visual'],
    },
    'frsx-drop-05': {
      kicker: 'FASHION ARCHIVE // 05 — STREETWEAR',
      title: 'MONOLITH DROP 05',
      img: null,
      desc: 'Swiss typographic streetwear backprint & hangtag graphic concept crafted for heavyweight 320GSM apparel collections under Nakuma Creative.',
      tags: ['Typographic Apparel', 'Backprint System', 'Hangtag', 'Streetwear'],
    },
    'nakuma-edition': {
      kicker: 'FASHION ARCHIVE // 06 — APPAREL',
      title: 'NOCTURNE UNIFORM',
      img: null,
      desc: 'Capsule packaging and lookbook cover graphic concept pairing bold outline typography with infrared atmospheric accents.',
      tags: ['Capsule Packaging', 'Visual Direction', 'FrseXite Atelier', 'Lookbook'],
    },
  };

  // Floating Hover Preview Tracking
  const previewBox = document.getElementById('work-hover-preview');
  const previewUrl = document.getElementById('preview-url');
  const previewVisual = document.getElementById('preview-visual');
  const previewImg = document.getElementById('preview-img');
  const previewTag = document.getElementById('preview-tag');
  const previewTitle = document.getElementById('preview-title');
  const previewSub = document.getElementById('preview-sub');

  let prevX = 0;
  let prevY = 0;
  let targetPrevX = 0;
  let targetPrevY = 0;
  let previewActive = false;

  if (previewBox && isFinePointer) {
    const animatePreview = () => {
      if (previewActive) {
        prevX += (targetPrevX - prevX) * 0.14;
        prevY += (targetPrevY - prevY) * 0.14;
        previewBox.style.transform = `translate3d(${prevX}px, ${prevY}px, 0) scale(1) rotate(-1.5deg)`;
      }
      window.requestAnimationFrame(animatePreview);
    };
    window.requestAnimationFrame(animatePreview);

    document.querySelectorAll('.work-row').forEach((row) => {
      row.addEventListener('pointerenter', (e) => {
        const id = row.getAttribute('data-work-id');
        const work = WORKS_DATA[id];
        if (!work) return;
        if (previewUrl) previewUrl.textContent = work.domain;
        if (previewTag) previewTag.textContent = work.tag;
        if (previewTitle) previewTitle.textContent = work.title;
        if (previewSub) previewSub.textContent = work.sub;
        if (previewVisual) previewVisual.style.background = work.gradient;
        if (previewImg) {
          if (work.screenshot) {
            previewImg.src = work.screenshot;
            previewImg.alt = `Preview ${work.title}`;
            previewImg.hidden = false;
          } else {
            previewImg.hidden = true;
            previewImg.removeAttribute('src');
          }
        }

        targetPrevX = Math.min(window.innerWidth - 340, e.clientX + 28);
        targetPrevY = Math.max(90, e.clientY - 120);
        prevX = targetPrevX;
        prevY = targetPrevY;
        previewActive = true;
        previewBox.classList.add('is-visible');
      });

      row.addEventListener('pointermove', (e) => {
        targetPrevX = Math.min(window.innerWidth - 340, e.clientX + 28);
        targetPrevY = Math.max(90, Math.min(window.innerHeight - 250, e.clientY - 110));
      });

      row.addEventListener('pointerleave', () => {
        previewActive = false;
        previewBox.classList.remove('is-visible');
      });
    });
  }

  // Native <dialog> Modal (with Top-Layer Cursor Fix)
  const modal = document.getElementById('detail-modal');
  const modalKicker = document.getElementById('modal-kicker');
  const modalBody = document.getElementById('modal-body');
  const modalClose = document.getElementById('modal-close');
  let cinemaTimer = null;
  let cinemaRaf = null;

  function showModalSafe() {
    if (!modal) return;
    previewActive = false;
    if (previewBox) previewBox.classList.remove('is-visible');
    document.body.classList.add('is-modal-open');
    modal.showModal();
  }

  if (modal) {
    modal.addEventListener('close', () => {
      document.body.classList.remove('is-modal-open');
      window.clearInterval(cinemaTimer);
      cinemaTimer = null;
      if (cinemaRaf) {
        window.cancelAnimationFrame(cinemaRaf);
        cinemaRaf = null;
      }
    });
  }

  function openWorkModal(id) {
    const work = WORKS_DATA[id];
    if (!work || !modal) return;
    sfx.play('modal');
    if (modalKicker) modalKicker.textContent = work.kicker;
    if (modalBody) {
      let previewMarkup = '';
      if (work.appScreens && work.appScreens.length > 0) {
        previewMarkup = `
          <div class="app-screens-grid">
            ${work.appScreens
              .map(
                (s) => `
                  <div class="app-screen-card">
                    <img src="${s.img}" alt="${s.label}" />
                    <span>${s.label}</span>
                  </div>
                `
              )
              .join('')}
          </div>
        `;
      } else if (work.screenshot) {
        previewMarkup = `
          <div class="modal-web-preview">
            <div class="modal-web-bar">
              <span class="modal-web-url"><i></i> ${work.domain}</span>
              ${
                work.url
                  ? `<div class="modal-preview-tabs">
                      <button type="button" class="preview-mode-btn is-active" data-mode="shot">Screenshot</button>
                      <button type="button" class="preview-mode-btn" data-mode="live">Live Preview</button>
                    </div>`
                  : ''
              }
            </div>
            <div class="modal-web-viewport" id="modal-web-viewport">
              <img src="${work.screenshot}" alt="Screenshot ${work.title}" />
            </div>
          </div>
        `;
      }

      modalBody.innerHTML = `
        ${previewMarkup}
        <h3 class="modal-title" id="modal-title">${work.title}</h3>
        <p class="modal-desc">${work.desc}</p>
        <div class="modal-tags">
          ${work.tags.map((t) => `<span>${t}</span>`).join('')}
        </div>
        <div class="modal-actions">
          ${
            work.url
              ? `<a href="${work.url}" target="_blank" rel="noopener noreferrer" class="btn-primary">Visit ${work.domain} ↗</a>`
              : `<a href="#contact" class="btn-primary" id="modal-inquire-btn">Ask About ${work.title} ↗</a>`
          }
          <a href="https://wa.me/6287868968088?text=${encodeURIComponent(`Halo Nakubima (FrseXite), saya tertarik dengan project ${work.title}.`)}" target="_blank" rel="noopener noreferrer" class="btn-ghost">Discuss on WhatsApp</a>
        </div>
      `;

      const viewport = document.getElementById('modal-web-viewport');
      modalBody.querySelectorAll('.preview-mode-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          modalBody.querySelectorAll('.preview-mode-btn').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          const mode = btn.getAttribute('data-mode');
          if (!viewport) return;
          if (mode === 'live' && work.url) {
            viewport.innerHTML = `<iframe src="${work.url}" title="Live preview ${work.title}" loading="lazy" referrerpolicy="no-referrer"></iframe>`;
          } else if (work.screenshot) {
            viewport.innerHTML = `<img src="${work.screenshot}" alt="Screenshot ${work.title}" />`;
          }
        });
      });

      const inquireBtn = document.getElementById('modal-inquire-btn');
      if (inquireBtn) {
        inquireBtn.addEventListener('click', () => modal.close());
      }
    }
    showModalSafe();
  }

  function openPhotoModal(id) {
    const item = PHOTO_DATA[id];
    if (!item || !modal) return;
    sfx.play('modal');
    if (modalKicker) modalKicker.textContent = item.kicker;
    if (modalBody) {
      modalBody.innerHTML = `
        <img src="${item.img}" alt="${item.title}" class="modal-photo-img" />
        <h3 class="modal-title" id="modal-title">${item.title}</h3>
        <p class="modal-desc">${item.desc}</p>
        <div class="modal-tags">
          ${item.tags.map((t) => `<span>${t}</span>`).join('')}
        </div>
        <div class="modal-actions">
          <a href="https://wa.me/6287868968088?text=${encodeURIComponent(`Halo Nakubima (Luminous Foto), saya ingin booking sesi foto seperti konsep ${item.title}.`)}" target="_blank" rel="noopener noreferrer" class="btn-primary">Book Photo Session ↗</a>
        </div>
      `;
    }
    showModalSafe();
  }

  function openVideoModal(id) {
    const item = VIDEO_DATA[id];
    if (!item || !modal) return;
    sfx.play('modal');
    if (modalKicker) modalKicker.textContent = item.kicker;
    if (modalBody) {
      modalBody.innerHTML = `
        <div class="cinema-player is-playing" id="cinema-player">
          <div class="cinema-stage">
            <canvas id="cinema-canvas" width="960" height="540"></canvas>
            <div class="video-hud-top">
              <span class="rec-pill"><i></i> ${item.specs}</span>
              <span class="tc-pill">PLAYING TEASER</span>
            </div>
          </div>
          <div class="cinema-controls">
            <button type="button" class="cinema-play-btn" id="cinema-play-btn">PAUSE</button>
            <div class="cinema-bar-track"><div class="cinema-bar-fill" id="cinema-bar-fill"></div></div>
            <span class="cinema-tc" id="cinema-tc">00:00 / ${item.duration}</span>
          </div>
        </div>
        <h3 class="modal-title" id="modal-title">${item.title}</h3>
        <p class="modal-desc">${item.desc}</p>
        <div class="modal-tags">
          ${item.tags.map((t) => `<span>${t}</span>`).join('')}
        </div>
        <div class="modal-actions">
          <a href="https://wa.me/6287868968088?text=${encodeURIComponent(`Halo Nakubima (FrseXite), saya tertarik dengan jasa videografi (${item.subtitle}).`)}" target="_blank" rel="noopener noreferrer" class="btn-primary">Book Videography ↗</a>
        </div>
      `;

      let playing = true;
      let pct = 0;
      let animT = 0;
      const player = document.getElementById('cinema-player');
      const playBtn = document.getElementById('cinema-play-btn');
      const fill = document.getElementById('cinema-bar-fill');
      const tc = document.getElementById('cinema-tc');
      const tcPill = modalBody.querySelector('.tc-pill');
      const cCanvas = document.getElementById('cinema-canvas');

      window.clearInterval(cinemaTimer);
      cinemaTimer = window.setInterval(() => {
        if (!playing) return;
        pct = (pct + 1.2) % 100;
        if (fill) fill.style.width = `${pct}%`;
        const sec = Math.floor((pct / 100) * 90);
        const mm = String(Math.floor(sec / 60)).padStart(2, '0');
        const ss = String(sec % 60).padStart(2, '0');
        if (tc) tc.textContent = `${mm}:${ss} / ${item.duration}`;
      }, 180);

      if (cCanvas) {
        const ctx = cCanvas.getContext('2d');
        const W = cCanvas.width;
        const H = cCanvas.height;

        const renderTeaser = () => {
          if (playing) animT += 0.025;

          // Deep cinema backdrop
          ctx.fillStyle = '#060609';
          ctx.fillRect(0, 0, W, H);

          // Moving ambient aurora beam
          const gx = W * (0.5 + Math.sin(animT * 0.7) * 0.28);
          const gy = H * (0.5 + Math.cos(animT * 0.5) * 0.22);
          const grad = ctx.createRadialGradient(gx, gy, 10, gx, gy, 340);
          grad.addColorStop(0, `rgba(${item.accentRgb}, 0.28)`);
          grad.addColorStop(1, 'rgba(6, 6, 9, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, W, H);

          // Rotating cinematic aperture rings
          ctx.save();
          ctx.translate(W / 2, H / 2);
          for (let i = 0; i < 3; i++) {
            ctx.save();
            ctx.rotate(animT * (i % 2 === 0 ? 0.4 : -0.3) + i);
            ctx.beginPath();
            ctx.arc(0, 0, 115 + i * 44, 0, Math.PI * 1.45);
            ctx.strokeStyle = `rgba(${item.accentRgb}, ${0.32 - i * 0.08})`;
            ctx.lineWidth = i === 0 ? 2 : 1;
            ctx.stroke();
            ctx.restore();
          }
          ctx.restore();

          // Audio waveform bars at bottom
          const bars = 42;
          const bw = (W - 140) / bars;
          for (let i = 0; i < bars; i++) {
            const amp = (Math.sin(animT * 3.2 + i * 0.45) * 0.5 + 0.5) * 44 + 8;
            ctx.fillStyle = `rgba(${item.accentRgb}, 0.35)`;
            ctx.fillRect(70 + i * bw, H - 56 - amp, bw - 5, amp);
          }

          // Horizontal scanline
          const scanY = ((animT * 75) % (H + 40)) - 20;
          ctx.fillStyle = `rgba(${item.accentRgb}, 0.24)`;
          ctx.fillRect(0, scanY, W, 2);

          // Kinetic center typography
          ctx.textAlign = 'center';
          ctx.fillStyle = '#F5F4F0';
          ctx.font = '800 54px Syne, sans-serif';
          ctx.fillText(item.label, W / 2, H / 2 + 8);

          ctx.fillStyle = item.accent;
          ctx.font = '600 16px "JetBrains Mono", monospace';
          ctx.fillText(item.subtitle, W / 2, H / 2 + 44);

          // Cinema viewfinder corner brackets
          ctx.strokeStyle = 'rgba(255,255,255,0.28)';
          ctx.lineWidth = 2;
          const m = 28;
          const s = 22;
          ctx.beginPath();
          ctx.moveTo(m, m + s); ctx.lineTo(m, m); ctx.lineTo(m + s, m);
          ctx.moveTo(W - m - s, m); ctx.lineTo(W - m, m); ctx.lineTo(W - m, m + s);
          ctx.moveTo(m, H - m - s); ctx.lineTo(m, H - m); ctx.lineTo(m + s, H - m);
          ctx.moveTo(W - m - s, H - m); ctx.lineTo(W - m, H - m); ctx.lineTo(W - m, H - m - s);
          ctx.stroke();

          cinemaRaf = window.requestAnimationFrame(renderTeaser);
        };

        if (cinemaRaf) window.cancelAnimationFrame(cinemaRaf);
        cinemaRaf = window.requestAnimationFrame(renderTeaser);
      }

      if (playBtn && player) {
        playBtn.addEventListener('click', () => {
          playing = !playing;
          playBtn.textContent = playing ? 'PAUSE' : 'PLAY';
          if (tcPill) tcPill.textContent = playing ? 'PLAYING TEASER' : 'PAUSED';
          player.classList.toggle('is-playing', playing);
        });
      }
    }
    showModalSafe();
  }

  function openFashionModal(id) {
    const item = FASHION_DATA[id];
    if (!item || !modal) return;
    sfx.play('modal');
    if (modalKicker) modalKicker.textContent = item.kicker;
    if (modalBody) {
      modalBody.innerHTML = `
        <div class="${item.img ? 'modal-grid' : ''}">
          ${item.img ? `<img src="${item.img}" alt="${item.title}" class="modal-img" />` : ''}
          <div>
            <h3 class="modal-title" id="modal-title">${item.title}</h3>
            <p class="modal-desc">${item.desc}</p>
            <div class="modal-tags">
              ${item.tags.map((t) => `<span>${t}</span>`).join('')}
            </div>
            <div class="modal-actions">
              <a href="https://wa.me/6287868968088?text=${encodeURIComponent(`Halo Nakubima (FrseXite), saya ingin order desain grafis fashion seperti konsep ${item.title}.`)}" target="_blank" rel="noopener noreferrer" class="btn-primary">Order Similar Style ↗</a>
            </div>
          </div>
        </div>
      `;
    }
    showModalSafe();
  }

  // Bind Photography & Videography Cards + Filters
  document.querySelectorAll('.photo-card').forEach((card) => {
    const id = card.getAttribute('data-photo-id');
    card.addEventListener('click', () => openPhotoModal(id));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openPhotoModal(id);
      }
    });
  });

  document.querySelectorAll('.video-card').forEach((card) => {
    const id = card.getAttribute('data-video-id');
    card.addEventListener('click', () => openVideoModal(id));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openVideoModal(id);
      }
    });
  });

  const photoFilterBtns = document.querySelectorAll('.photo-filter-btn');
  const photoCards = document.querySelectorAll('.photo-card');
  photoFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-photo-filter');
      photoFilterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      photoCards.forEach((card) => {
        const cardCat = card.getAttribute('data-photo-cat');
        card.classList.toggle('is-hidden', !(cat === 'all' || cardCat === cat));
      });
    });
  });

  document.querySelectorAll('.work-row').forEach((row) => {
    const id = row.getAttribute('data-work-id');
    row.addEventListener('click', () => openWorkModal(id));
    row.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openWorkModal(id);
      }
    });
  });

  document.querySelectorAll('[data-work-trigger]').forEach((btn) => {
    btn.addEventListener('click', () => openWorkModal(btn.getAttribute('data-work-trigger')));
  });

  if (modalClose && modal) {
    modalClose.addEventListener('click', () => modal.close());
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.close();
    });
  }

  /* ------------------------------------------------------------------------
     9. FASHION GRAPHIC ARCHIVE — DRAGGABLE RAIL + FILTER + LIGHTBOX
     ------------------------------------------------------------------------ */
  const rail = document.getElementById('fashion-rail');
  const railPrev = document.getElementById('rail-prev');
  const railNext = document.getElementById('rail-next');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const fashionCards = document.querySelectorAll('.fashion-card');

  let isDraggingRail = false;
  let dragMoved = false;
  let dragStartX = 0;
  let railStartScroll = 0;

  if (rail) {
    rail.addEventListener('pointerdown', (e) => {
      isDraggingRail = true;
      dragMoved = false;
      dragStartX = e.pageX - rail.offsetLeft;
      railStartScroll = rail.scrollLeft;
      rail.classList.add('is-dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDraggingRail) return;
      const x = e.pageX - rail.offsetLeft;
      const delta = (x - dragStartX) * 1.4;
      if (Math.abs(delta) > 6) dragMoved = true;
      rail.scrollLeft = railStartScroll - delta;
    });

    window.addEventListener('pointerup', () => {
      isDraggingRail = false;
      rail.classList.remove('is-dragging');
    });

    if (railPrev) {
      railPrev.addEventListener('click', () => {
        rail.scrollBy({ left: -380, behavior: 'smooth' });
      });
    }
    if (railNext) {
      railNext.addEventListener('click', () => {
        rail.scrollBy({ left: 380, behavior: 'smooth' });
      });
    }
  }

  fashionCards.forEach((card) => {
    const id = card.getAttribute('data-fashion-id');
    card.addEventListener('click', () => {
      if (dragMoved) return;
      openFashionModal(id);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openFashionModal(id);
      }
    });
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-filter');
      filterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      fashionCards.forEach((card) => {
        const cardCat = card.getAttribute('data-category');
        if (cat === 'all' || cardCat === cat) {
          card.classList.remove('is-hidden');
        } else {
          card.classList.add('is-hidden');
        }
      });
      if (rail) rail.scrollTo({ left: 0, behavior: 'smooth' });
    });
  });

  /* ------------------------------------------------------------------------
     10. 3D TILT CARDS & POINTER SPOTLIGHT GLOW
     ------------------------------------------------------------------------ */
  if (isFinePointer && !prefersReducedMotion) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        if (isDraggingRail) return;
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${y * -7}deg) rotateY(${x * 7}deg)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
      });
    });

    document.querySelectorAll('.spotlight-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     11. SCROLL PROGRESS, HEADER STATE, NAV SPY & INTERSECTION REVEAL
     ------------------------------------------------------------------------ */
  const scrollBar = document.getElementById('scroll-progress');
  const siteHeader = document.getElementById('site-header');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main section[id]');

  function onScroll() {
    const scrollTop = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? (scrollTop / maxScroll) * 100 : 0;
    if (scrollBar) scrollBar.style.width = `${pct}%`;
    if (siteHeader) siteHeader.classList.toggle('is-scrolled', scrollTop > 40);

    let currentId = '';
    sections.forEach((sec) => {
      const top = sec.offsetTop - 220;
      if (scrollTop >= top) currentId = sec.id;
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute('href') || '';
      link.classList.toggle('is-active', href === `#${currentId}`);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  /* ------------------------------------------------------------------------
     12. MOBILE MENU DRAWER
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  function closeMobileMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      mobileMenu.classList.toggle('is-open', !isOpen);
      mobileMenu.setAttribute('aria-hidden', String(isOpen));
    });

    mobileMenu.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', closeMobileMenu);
    });
  }

  /* ------------------------------------------------------------------------
     13. INTERACTIVE WHATSAPP BRIEF BUILDER & CLIPBOARD COPY
     ------------------------------------------------------------------------ */
  const scopeChips = document.querySelectorAll('.scope-chip');
  scopeChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('is-selected');
    });
  });

  const waForm = document.getElementById('wa-brief-form');
  if (waForm) {
    waForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const selectedScopes = Array.from(document.querySelectorAll('.scope-chip.is-selected')).map(
        (c) => c.getAttribute('data-scope')
      );
      const name = (document.getElementById('client-name')?.value || '').trim() || 'Calon Klien';
      const timeline = (document.getElementById('client-budget')?.value || '').trim() || 'Fleksibel';
      const idea = (document.getElementById('client-idea')?.value || '').trim() || 'Ingin diskusi project baru.';

      const scopeText = selectedScopes.length > 0 ? selectedScopes.join(', ') : 'General Inquiry';
      const message = [
        'Halo Nakubima Arbiansyah (FrseXite)!',
        '',
        `Nama / Brand: ${name}`,
        `Layanan: ${scopeText}`,
        `Timeline: ${timeline}`,
        `Brief: ${idea}`,
      ].join('\n');

      const waUrl = `https://wa.me/6287868968088?text=${encodeURIComponent(message)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      showToast('Opening WhatsApp Brief...');
    });
  }

  /* ------------------------------------------------------------------------
     14. TOAST HELPER
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-show');
    }, 2400);
  }
})();
