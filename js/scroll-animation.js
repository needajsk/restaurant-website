/*!
 * EMBER — Scroll-Linked Image Sequence Engine
 * 80 frames: ffout001.gif → ffout080.gif
 * Auto-detects background colour from first frame corner pixel
 */
(function () {
  'use strict';

  /* ── CONFIG ── */
  const TOTAL  = 80;
  const PREFIX = 'ffout';
  const EXT    = '.gif';
  const LERP_K = 0.14;   // interpolation speed (lower = smoother/slower)

  /* ── DOM ── */
  const canvas     = document.getElementById('seqCanvas');
  const section    = document.getElementById('seqSection');
  const loader     = document.getElementById('loader');
  const loaderPct  = document.getElementById('loaderPct');
  const loaderRing = document.getElementById('loaderRing');
  const pBar       = document.getElementById('progressBar');
  const fCounter   = document.getElementById('frameCounter');
  const phase1     = document.getElementById('phase1');
  const phase2     = document.getElementById('phase2');
  const phase3     = document.getElementById('phase3');

  if (!canvas || !section) return;

  const ctx = canvas.getContext('2d');
  const CIRC = 2 * Math.PI * 34; // SVG ring circumference

  /* ── STATE ── */
  const frames = new Array(TOTAL);
  let loaded   = 0;
  let ready    = false;
  let floatIdx = 0;   // lerped float index
  let lastIdx  = -1;
  let bgColor  = '#0d0003'; // fallback until detected

  /* ── RESIZE ── */
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width  = window.innerWidth  * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width  = window.innerWidth  + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (ready) drawFrame(Math.round(floatIdx));
  }

  /* ── DRAW FRAME ── */
  function drawFrame(i) {
    const img = frames[i];
    if (!img || !img.complete || !img.naturalWidth) return;

    const W = window.innerWidth;
    const H = window.innerHeight;
    ctx.clearRect(0, 0, W, H);

    /* solid background — matches image BG exactly */
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, W, H);

    /* contain-fit: preserve aspect ratio, centre on screen */
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.min(W / iw, H / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (W - dw) / 2;
    const dy = (H - dh) / 2;

    ctx.drawImage(img, dx, dy, dw, dh);
  }

  /* ── AUTO-DETECT BG COLOUR from first frame ── */
  function sampleBackground(img) {
    try {
      const off = document.createElement('canvas');
      off.width  = img.naturalWidth;
      off.height = img.naturalHeight;
      const c = off.getContext('2d');
      c.drawImage(img, 0, 0);
      /* sample 4 corners and average */
      const pts = [
        [2, 2],
        [img.naturalWidth - 3, 2],
        [2, img.naturalHeight - 3],
        [img.naturalWidth - 3, img.naturalHeight - 3],
      ];
      let r = 0, g = 0, b = 0;
      let valid = 0;
      pts.forEach(([x, y]) => {
        try {
          const d = c.getImageData(x, y, 1, 1).data;
          r += d[0]; g += d[1]; b += d[2]; valid++;
        } catch (e) { /* tainted canvas — skip */ }
      });
      if (valid > 0) {
        r = Math.round(r / valid);
        g = Math.round(g / valid);
        b = Math.round(b / valid);
        bgColor = 'rgb(' + r + ',' + g + ',' + b + ')';
        /* Apply to page body and sticky container so there's zero seam */
        document.body.style.background = bgColor;
        const sticky = document.getElementById('seqSticky');
        if (sticky) sticky.style.background = bgColor;
      }
    } catch (e) {
      /* cross-origin / tainted — keep fallback */
    }
  }

  /* ── SCROLL → FRAME INDEX ── */
  function getTargetIndex() {
    const top  = section.getBoundingClientRect().top + window.scrollY;
    const h    = section.offsetHeight - window.innerHeight;
    const prog = Math.max(0, Math.min(1, (window.scrollY - top) / h));
    return prog * (TOTAL - 1);
  }

  /* ── PHASE VISIBILITY ── */
  function updatePhases(prog) {
    // phase1: 0 – 0.18
    setPhase(phase1, prog < 0.18);
    // phase2: 0.38 – 0.62
    setPhase(phase2, prog >= 0.38 && prog <= 0.62);
    // phase3: 0.82 – 1.0
    setPhase(phase3, prog > 0.82);
  }
  function setPhase(el, show) {
    if (!el) return;
    el.classList.toggle('visible', show);
  }

  /* ── RAF LOOP ── */
  function tick() {
    requestAnimationFrame(tick);
    if (!ready) return;

    const target = getTargetIndex();
    /* lerp toward target */
    floatIdx += (target - floatIdx) * LERP_K;

    /* snap to nearest integer frame */
    const idx = Math.min(TOTAL - 1, Math.max(0, Math.round(floatIdx)));
    if (idx !== lastIdx) {
      drawFrame(idx);
      lastIdx = idx;
      if (fCounter) fCounter.textContent = (idx + 1) + ' / ' + TOTAL;
    }

    /* progress bar */
    const prog = floatIdx / (TOTAL - 1);
    if (pBar) pBar.style.width = (prog * 100).toFixed(2) + '%';

    updatePhases(prog);
  }

  /* ── PRELOAD ── */
  function preload() {
    for (let i = 0; i < TOTAL; i++) {
      const num = String(i + 1).padStart(3, '0');
      const img = new Image();
      img.src = PREFIX + num + EXT;

      img.onload = function () {
        loaded++;
        /* detect bg from very first frame */
        if (loaded === 1) sampleBackground(this);

        /* update loader progress */
        const pct = Math.round((loaded / TOTAL) * 100);
        if (loaderPct) loaderPct.textContent = pct + '%';
        if (loaderRing) {
          loaderRing.style.strokeDashoffset = (CIRC * (1 - loaded / TOTAL)).toFixed(2);
        }

        /* draw first frame immediately so there's something on screen */
        if (loaded === 1 && frames[0]) {
          resize();
          drawFrame(0);
        }

        if (loaded >= TOTAL) onReady();
      };

      img.onerror = function () {
        loaded++;
        if (loaded >= TOTAL && !ready) onReady();
      };

      frames[i] = img;
    }
  }

  function onReady() {
    ready = true;
    if (loader) {
      loader.classList.add('done');
    }
    drawFrame(0);
    if (phase1) phase1.classList.add('visible');
  }

  /* ── INIT ── */
  resize();
  window.addEventListener('resize', resize, { passive: true });
  requestAnimationFrame(tick);
  preload();

})();
