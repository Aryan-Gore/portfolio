/*!
 * CodeCraft Mascot — "Dot"
 * A fuzzy, interactive character that lives on the whole page.
 *
 * Usage: <script src="js/mascot.js" defer></script>   (before </body>)
 * No dependencies. Injects its own CSS. Works on every page you add it to.
 *
 * Optional config (put BEFORE the script tag):
 *   <script>window.MASCOT_OPTIONS = { skin: 'yellow', size: 90, name: 'Dot' }</script>
 *   skins: pink | yellow | cloud | red
 *
 * Things it does:
 *  - Falls in, then hops between sections, cards, buttons, chips and headings
 *  - Rides along when you scroll (it sits on top of elements and follows them)
 *  - Eyes follow your cursor; blinks; falls asleep if you go idle
 *  - Gets curious and hops over to whatever you hover; reacts to clicks
 *  - Drag & throw it; click to pet; double-click to change colour
 */
(() => {
  if (window.CodeCraftMascot) return;

  const O = Object.assign(
    {
      skin: 'pink',
      size: 84,
      name: 'Dot',
      sleepAfter: 22000,
      // elements the mascot can stand on (top edge). Edit freely.
      selectors:
        '.hero-h1, h1, h2, h3, .svc-chip, .metric, .vis, .tech-chip, .filter-chip, ' +
        '.pcard, .project-link, .btn-w, .btn-o, .cta, .footer-brand h2, article, button, .btn',
    },
    window.MASCOT_OPTIONS || {}
  );

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SIZE = innerWidth < 640 ? Math.round(O.size * 0.75) : O.size;

  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  /* ───────── CSS ───────── */
  const css = document.createElement('style');
  css.textContent = `
.ccm{position:fixed;left:0;top:0;z-index:9999;width:${SIZE}px;height:${SIZE}px;pointer-events:none;will-change:transform}
.ccm-body{position:absolute;inset:0;pointer-events:auto;cursor:grab;transform-origin:50% 100%;
  user-select:none;-webkit-user-select:none;touch-action:none}
.ccm-body:active{cursor:grabbing}
.ccm-body svg{width:100%;height:100%;overflow:visible;display:block;filter:drop-shadow(0 6px 5px rgba(0,0,0,.18))}
.ccm-bubble{position:absolute;bottom:100%;left:50%;
  transform:translate(calc(-50% + var(--bx,0px)),-4px) scale(.85);
  background:#fff;color:#111827;border:1px solid #e5e7eb;border-radius:14px;padding:6px 12px;
  font:600 12px/1.3 Montserrat,system-ui,sans-serif;white-space:nowrap;
  box-shadow:0 8px 24px rgba(0,0,0,.12);opacity:0;transition:opacity .25s,transform .25s;pointer-events:none}
.ccm-bubble.on{opacity:1;transform:translate(calc(-50% + var(--bx,0px)),-4px) scale(1)}
.ccm-heart{position:fixed;z-index:9999;pointer-events:none;color:#e11d48;font:700 16px/1 system-ui;
  animation:ccmHeart 1s ease-out forwards}
@keyframes ccmHeart{to{transform:translate(var(--dx),-70px) scale(1.4);opacity:0}}
`;
  document.head.appendChild(css);

  /* ───────── Character art (pure SVG, fuzzy edge via displacement filter) ───────── */
  const SKINS = {
    pink: {
      c: '#f0489e', fy: 2,
      shape: '<circle cx="50" cy="56" r="38"/><circle cx="30" cy="22" r="12"/><circle cx="44" cy="17" r="10"/>',
    },
    yellow: {
      c: '#ffc928', fy: 6,
      shape: '<path d="M50 6C68 6 88 58 92 80C94 92 86 96 76 96L24 96C14 96 6 92 8 80C12 58 32 6 50 6Z"/>',
    },
    cloud: {
      c: '#e9edf4', fy: 2,
      shape:
        '<circle cx="30" cy="42" r="21"/><circle cx="52" cy="28" r="23"/><circle cx="72" cy="44" r="20"/><circle cx="50" cy="64" r="30"/>',
    },
    red: { c: '#ee3b3f', fy: 2, shape: '<circle cx="50" cy="55" r="39"/>' },
  };
  const SKIN_KEYS = Object.keys(SKINS);
  const MOUTH = {
    smile: 'M43 63Q50 70 57 63',
    o: 'M45 62Q50 73 55 62Z',
    flat: 'M45 65L55 65',
  };

  function svg(key) {
    const s = SKINS[key] || SKINS.pink;
    const ink = '#2b1a26';
    return `<svg viewBox="0 0 100 100" aria-hidden="true">
<defs>
<filter id="ccm-fur" x="-15%" y="-15%" width="130%" height="130%">
  <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G"/>
</filter>
<radialGradient id="ccm-hi" gradientUnits="userSpaceOnUse" cx="36" cy="30" r="70">
  <stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
</radialGradient>
<radialGradient id="ccm-sh" gradientUnits="userSpaceOnUse" cx="50" cy="50" r="55">
  <stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/>
</radialGradient>
</defs>
<g filter="url(#ccm-fur)">
  <g fill="${s.c}">${s.shape}</g>
  <g fill="url(#ccm-sh)">${s.shape}</g>
  <g fill="url(#ccm-hi)">${s.shape}</g>
</g>
<g transform="translate(0 ${s.fy})">
  <ellipse cx="27" cy="62" rx="5" ry="3" fill="#ff6f9f" opacity=".45"/>
  <ellipse cx="73" cy="62" rx="5" ry="3" fill="#ff6f9f" opacity=".45"/>
  <g class="mg"><path class="mo" d="${MOUTH.smile}" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>
  <g class="e">
    <g class="open">
      <ellipse cx="37" cy="50" rx="6" ry="8" fill="#241621"/><ellipse cx="63" cy="50" rx="6" ry="8" fill="#241621"/>
      <circle cx="39" cy="47" r="2.2" fill="#fff"/><circle cx="65" cy="47" r="2.2" fill="#fff"/>
    </g>
    <g class="shut" style="display:none" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round">
      <path d="M31 51Q37 57 43 51"/><path d="M57 51Q63 57 69 51"/>
    </g>
  </g>
</g></svg>`;
  }

  /* ───────── DOM ───────── */
  const el = document.createElement('div');
  el.className = 'ccm';
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', `${O.name}, a friendly page mascot`);
  el.innerHTML = '<div class="ccm-bubble"></div><div class="ccm-body"></div>';
  document.body.appendChild(el);
  const body = el.querySelector('.ccm-body');
  const bubble = el.querySelector('.ccm-bubble');

  const S = {
    x: innerWidth - SIZE, y: -SIZE, vx: 0, vy: 0,
    mode: 'fall', // fall | floor | perch | jump | drag
    perch: null, ox: 0, tx: 0, jump: null,
    hy: 0, hv: 0, sq: 0, lean: 0,
    mx: innerWidth / 2, my: innerHeight / 2, lx: 0, ly: 0,
    face: 1, sleeping: false, clicks: 0,
    wait: performance.now() + 1500, active: performance.now(),
    blinkAt: performance.now() + 2500, blinkUntil: 0,
    curious: 0, react: 0, lastClick: 0, skin: O.skin,
  };

  let eyeG, mouthG, mouth, openG, shutG, cur = {};
  function render() {
    body.innerHTML = svg(S.skin);
    const q = (s) => body.querySelector(s);
    eyeG = q('.e'); mouthG = q('.mg'); mouth = q('.mo'); openG = q('.open'); shutG = q('.shut');
    cur = {};
  }
  render();

  function setFace(shut, m) {
    if (cur.shut !== shut) {
      cur.shut = shut;
      openG.style.display = shut ? 'none' : '';
      shutG.style.display = shut ? '' : 'none';
    }
    if (cur.m !== m) {
      cur.m = m;
      mouth.setAttribute('d', MOUTH[m]);
      mouth.setAttribute('fill', m === 'o' ? '#241621' : 'none');
    }
  }

  /* ───────── Speech ───────── */
  const LINES = [
    ['.pcard', ['Ooh, this one looks great!', 'Click “Live Demo”, I dare you', 'Fresh from the studio']],
    ['.project-link,.btn-w,.btn-o,button,.btn,.filter-chip', ['Press it! Press it!', 'Buttons are my favourite', 'I can almost hear the click…']],
    ['h1,h2,h3,.hero-h1', ['Big headline energy', 'I read this one twice']],
    ['.metric,.vis', ['Numbers go brrr', 'Look at those stats!']],
    ['.tech-chip,.svc-chip', ['So many technologies!', 'HTML, CSS, JS… my snacks']],
    ['.cta', ['Have an idea? Tell them!', 'Start a project, go go go']],
    ['.footer-brand h2', ['You reached the bottom!', 'See you again soon']],
  ];
  const IDLE = [`Hi, I'm ${O.name}!`, 'Drag me around!', 'Psst… pet me', 'Nice site, huh?'];
  const PET = ['Hehe!', 'Again, again!', 'You’re nice 💗', 'That tickles!'];
  const lineFor = (e) => {
    for (const [sel, ls] of LINES) if (e.matches(sel)) return pick(ls);
    return null;
  };

  let sayT;
  function say(t, ms = 2600) {
    if (!t) return;
    bubble.textContent = t;
    bubble.classList.add('on');
    clearTimeout(sayT);
    if (ms) sayT = setTimeout(() => bubble.classList.remove('on'), ms);
  }

  function hearts() {
    for (let i = 0; i < 5; i++) {
      const h = document.createElement('span');
      h.className = 'ccm-heart';
      h.textContent = '♥';
      h.style.left = S.x + rand(-22, 22) + 'px';
      h.style.top = S.y - SIZE * 0.8 + 'px';
      h.style.setProperty('--dx', rand(-26, 26) + 'px');
      h.style.animationDelay = i * 70 + 'ms';
      document.body.appendChild(h);
      setTimeout(() => h.remove(), 1200);
    }
  }

  /* ───────── Targets ───────── */
  let cands = [], candT = 0;
  function candidates() {
    const t = performance.now();
    if (t - candT < 250) return cands;
    candT = t;
    cands = [...document.querySelectorAll(O.selectors)]
      .filter((e) => !el.contains(e))
      .map((e) => ({ e, r: e.getBoundingClientRect() }))
      .filter((c) => c.r.width > 50 && c.r.width < 1000 && c.r.height > 10);
    return cands;
  }
  const okTop = (r) => r.top > SIZE * 0.7 && r.top < innerHeight - 50;

  function choose() {
    const vis = candidates().filter((c) => okTop(c.r) && c.e !== S.perch);
    if (!vis.length) return null;
    if (Math.random() < 0.3) {
      const u = document.elementFromPoint(S.mx, S.my);
      const m = u && u.closest && u.closest(O.selectors);
      const hit = m && vis.find((c) => c.e === m);
      if (hit) return hit.e;
    }
    const w = vis.map((c) => 1 / (1 + Math.hypot(c.r.left + c.r.width / 2 - S.x, c.r.top - S.y) / 500));
    let t = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < vis.length; i++) if ((t -= w[i]) <= 0) return vis[i].e;
    return vis[0].e;
  }

  /* ───────── Movement ───────── */
  function jumpTo(e) {
    const r = e.getBoundingClientRect();
    const m = Math.min(28, r.width * 0.3);
    const ox = rand(m, Math.max(m, r.width - m));
    const d = Math.hypot(r.left + ox - S.x, r.top - S.y);
    S.jump = {
      e, ox, x0: S.x, y0: S.y, t0: performance.now(),
      dur: Math.min(1100, 420 + d * 0.6), h: Math.min(190, 50 + d * 0.22), tx: r.left + ox, ty: r.top,
    };
    S.face = Math.sign(S.jump.tx - S.x) || S.face;
    S.mode = 'jump'; S.perch = null; S.sq = -0.2;
    bubble.classList.remove('on');
  }

  function drop(vx = 0, vy = 0) {
    S.mode = 'fall'; S.perch = null; S.vx = vx; S.vy = vy;
  }

  function land(e, ox) {
    S.mode = 'perch'; S.perch = e; S.ox = ox; S.tx = ox; S.vy = 0; S.sq = 0.3;
    S.wait = performance.now() + rand(3000, 6500);
    if (Math.random() < 0.65) say(lineFor(e) || pick(IDLE));
  }

  function pet() {
    S.clicks++; S.hv = 520; S.sq = 0.2; hearts();
    say(S.clicks % 6 === 0 ? 'Okay okay, that tickles! 😄' : pick(PET));
  }

  function wake() {
    if (!S.sleeping) return;
    S.sleeping = false; S.hv = 380; say('Oh! You’re back 👋');
  }
  function activity() { S.active = performance.now(); if (S.sleeping) wake(); }

  /* ───────── Main loop ───────── */
  let last = performance.now(), raf, dead = false;
  function tick(now) {
    if (dead) return;
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (!S.sleeping && now - S.active > O.sleepAfter && (S.mode === 'perch' || S.mode === 'floor')) {
      S.sleeping = true; say('💤 zzz…', 0);
    }

    const auto = !reduce && !S.sleeping;

    if (S.mode === 'jump') {
      const j = S.jump, r = j.e.getBoundingClientRect();
      if (!j.e.isConnected || r.width === 0) drop();
      else {
        const p = Math.min(1, (now - j.t0) / j.dur);
        j.tx = r.left + j.ox; j.ty = r.top;
        S.x = lerp(j.x0, j.tx, p);
        S.y = lerp(j.y0, j.ty, p) - 4 * j.h * p * (1 - p);
        S.lean = S.face * 10 * (1 - 2 * p);
        if (p >= 1) land(j.e, j.ox);
      }
    } else if (S.mode === 'perch') {
      const r = S.perch.getBoundingClientRect();
      if (!S.perch.isConnected || r.width < 20 || r.top < SIZE * 0.7 || r.top > innerHeight - 20) drop();
      else {
        const walking = Math.abs(S.tx - S.ox) > 3;
        S.ox += (S.tx - S.ox) * Math.min(1, dt * 3);
        S.lean = walking ? Math.sin(now / 70) * 6 : lerp(S.lean, 0, 0.2);
        S.x = r.left + S.ox; S.y = r.top;
        if (auto && now > S.wait) {
          if (Math.random() < 0.35 && r.width > 140) {
            const m = Math.min(28, r.width * 0.3);
            S.tx = rand(m, r.width - m); S.face = Math.sign(S.tx - S.ox) || 1;
            S.wait = now + rand(1500, 3200);
          } else {
            const t = choose();
            if (t) jumpTo(t); else S.wait = now + 2000;
          }
        }
      }
    } else if (S.mode === 'fall') {
      const py = S.y;
      S.vy += 2400 * dt; S.y += S.vy * dt;
      S.x += S.vx * dt; S.vx *= Math.pow(0.3, dt);
      if (S.x < SIZE / 2 || S.x > innerWidth - SIZE / 2) {
        S.x = clamp(S.x, SIZE / 2, innerWidth - SIZE / 2); S.vx *= -0.5;
      }
      let landed = false;
      if (S.vy > 0) {
        for (const c of candidates()) {
          const r = c.e.getBoundingClientRect();
          if (r.top < SIZE * 0.7 || r.width < 50) continue;
          if (py <= r.top + 1 && S.y >= r.top && S.x > r.left + 8 && S.x < r.right - 8) {
            land(c.e, S.x - r.left); landed = true; break;
          }
        }
      }
      if (!landed && S.y >= innerHeight - 2) {
        S.y = innerHeight - 2; S.mode = 'floor'; S.vy = 0; S.sq = 0.3;
        S.wait = now + rand(1500, 3000);
      }
      S.lean = lerp(S.lean, 0, 0.2);
    } else if (S.mode === 'floor') {
      S.y = innerHeight - 2; S.lean = lerp(S.lean, 0, 0.2);
      S.x = clamp(S.x, SIZE / 2, innerWidth - SIZE / 2);
      if (auto && now > S.wait) {
        const t = choose();
        if (t) jumpTo(t); else S.wait = now + 2000;
      }
    }

    // in-place hop (spring) + squash/stretch
    S.hv -= 1800 * dt; S.hy += S.hv * dt;
    if (S.hy < 0) { if (S.hv < -200) S.sq = Math.max(S.sq, 0.15); S.hy = 0; S.hv = 0; }
    S.sq += (0 - S.sq) * Math.min(1, dt * 10);

    // eyes follow the cursor (or the landing spot while jumping)
    const jumping = S.mode === 'jump' && S.jump;
    const lookX = jumping ? S.jump.tx : S.mx;
    const lookY = jumping ? S.jump.ty - SIZE * 0.5 : S.my;
    const dx = lookX - S.x, dy = lookY - (S.y - SIZE * 0.5);
    const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 220);
    S.lx = lerp(S.lx, S.sleeping ? 0 : (dx / d) * k * 5, 0.2);
    S.ly = lerp(S.ly, S.sleeping ? 1.5 : (dy / d) * k * 4, 0.2);
    eyeG.setAttribute('transform', `translate(${S.lx.toFixed(2)} ${S.ly.toFixed(2)})`);
    mouthG.setAttribute('transform', `translate(${(S.lx * 0.5).toFixed(2)} ${(S.ly * 0.5).toFixed(2)})`);

    // blink + mouth
    if (!S.sleeping && now > S.blinkAt) { S.blinkUntil = now + 130; S.blinkAt = now + rand(2200, 5200); }
    const air = S.mode === 'jump' || S.mode === 'fall' || S.mode === 'drag';
    setFace(S.sleeping || now < S.blinkUntil, S.sleeping ? 'flat' : air ? 'o' : 'smile');

    // keep the bubble inside the screen
    if (bubble.classList.contains('on')) {
      const half = bubble.offsetWidth / 2 + 10;
      const sh = Math.max(0, half - S.x) - Math.max(0, S.x + half - innerWidth);
      bubble.style.setProperty('--bx', sh + 'px');
    }

    el.style.transform = `translate3d(${(S.x - SIZE / 2).toFixed(1)}px,${(S.y - SIZE - S.hy).toFixed(1)}px,0)`;
    body.style.transform = `scale(${(1 + S.sq).toFixed(3)},${(1 - S.sq).toFixed(3)}) rotate(${S.lean.toFixed(1)}deg)`;
  }

  /* ───────── Input: drag, throw, pet ───────── */
  let dn = null;
  body.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    body.setPointerCapture(e.pointerId);
    activity();
    dn = {
      x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, pt: performance.now(),
      vx: 0, vy: 0, moved: false,
      prev: { mode: S.mode, perch: S.perch, ox: S.ox },
    };
    S.mode = 'drag'; S.perch = null;
  });
  body.addEventListener('pointermove', (e) => {
    if (!dn) return;
    const t = performance.now();
    if (Math.hypot(e.clientX - dn.x, e.clientY - dn.y) > 6) dn.moved = true;
    if (!dn.moved) return;
    const dt = t - dn.pt;
    if (dt > 0) {
      dn.vx = lerp(dn.vx, ((e.clientX - dn.px) / dt) * 1000, 0.5);
      dn.vy = lerp(dn.vy, ((e.clientY - dn.py) / dt) * 1000, 0.5);
    }
    dn.px = e.clientX; dn.py = e.clientY; dn.pt = t;
    S.x = clamp(e.clientX, SIZE / 2, innerWidth - SIZE / 2);
    S.y = e.clientY + SIZE * 0.45;
    S.lean = clamp(dn.vx / 80, -18, 18);
  });
  const release = () => {
    if (!dn) return;
    const v = dn; dn = null;
    if (!v.moved) {
      const p = v.prev;
      if (p.mode === 'perch' && p.perch && p.perch.isConnected) { S.mode = 'perch'; S.perch = p.perch; S.ox = p.ox; }
      else if (p.mode === 'floor') S.mode = 'floor';
      else drop();
      const t = performance.now();
      if (t - S.lastClick < 350) {
        S.skin = SKIN_KEYS[(SKIN_KEYS.indexOf(S.skin) + 1) % SKIN_KEYS.length]; render(); say('New look!');
      } else pet();
      S.lastClick = t;
    } else {
      say('Wheee!', 1600);
      drop(clamp(v.vx, -900, 900), clamp(v.vy, -600, 600));
    }
  };
  body.addEventListener('pointerup', release);
  body.addEventListener('pointercancel', release);

  /* ───────── Page awareness ───────── */
  addEventListener('pointermove', (e) => { S.mx = e.clientX; S.my = e.clientY; activity(); }, { passive: true });
  addEventListener('touchstart', (e) => { const t = e.touches[0]; if (t) { S.mx = t.clientX; S.my = t.clientY; } activity(); }, { passive: true });
  addEventListener('scroll', activity, { passive: true });
  addEventListener('keydown', activity);
  addEventListener('resize', () => { S.x = clamp(S.x, SIZE / 2, innerWidth - SIZE / 2); });

  // hover curiosity + reactions
  document.addEventListener('pointerover', (e) => {
    if (el.contains(e.target) || S.sleeping || !e.target.closest) return;
    const t = e.target.closest(O.selectors);
    if (!t) return;
    const n = performance.now();
    if (S.mode === 'perch' && (S.perch === t || S.perch.contains(t) || t.contains(S.perch))) {
      if (n - S.react > 1400) {
        S.react = n; S.hv = 360; S.sq = 0.12;
        if (Math.random() < 0.3) say(pick(['Ooh!', 'Go on!', 'I see you 👀']));
      }
      return;
    }
    if ((S.mode === 'perch' || S.mode === 'floor') && !reduce && n - S.curious > 6000 && Math.random() < 0.4) {
      const r = t.getBoundingClientRect();
      if (r.width > 50 && okTop(r) && t !== S.perch) { S.curious = n; jumpTo(t); }
    }
  });
  document.addEventListener('click', (e) => {
    if (el.contains(e.target) || S.sleeping || !e.target.closest) return;
    if (e.target.closest('a,button')) {
      S.hv = 450; S.sq = 0.15;
      if (Math.random() < 0.3) say(pick(['Nice click!', 'Good choice 😎', 'Ooh, where to?']));
    }
  });

  requestAnimationFrame(tick);
  setTimeout(() => say(`Hi, I'm ${O.name}! Drag me around 👋`, 3200), 2200);

  window.CodeCraftMascot = {
    say,
    skin(k) { if (SKINS[k]) { S.skin = k; render(); } },
    destroy() { dead = true; cancelAnimationFrame(raf); el.remove(); css.remove(); delete window.CodeCraftMascot; },
  };
})();
