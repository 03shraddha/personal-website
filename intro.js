/*
 * Letterhead intro: plays once on every page load, then shows the site.
 * Frame-by-frame copy of the reference GIF (62 frames, 40 ms each, first frame 120 ms).
 * Drawn on a canvas so each frame can get the scanline glitch.
 * Any click, tap, key or scroll skips it.
 */
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // ---- Colours sampled from the reference ----
  // Site colours: white page, near-black text, and the highlight colours as they look on white.
  var PAPER = '#ffffff';
  var GRAIN = ['#f8f8f8', '#f4f4f4', '#efefef'];
  var INK = '#1a1a1a';
  // The flip cycles peach, blue, lavender.
  var FLIPS = [
    { bg: '#ffd2ba', ink: INK },
    { bg: '#bad6ff', ink: INK },
    { bg: '#dec6ff', ink: INK }
  ];
  function flipAt(f) { return FLIPS[Math.min(FLIPS.length - 1, Math.floor((f - 17) * FLIPS.length / 14))]; }
  var FONT = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

  // ---- Text ----
  var NAME = 'A PERSONAL WEBSITE';
  var LEFT = 'GTM . SARVAM AI';
  var RIGHT = 'X . @SHRADDHAHA';
  var ADDR = 'ALWAYS UNDER CONSTRUCTION - BENGALURU, INDIA';
  var M1 = 'GITHUB . @03SHRADDHA';
  var M2 = 'WEB . SHRADDHA-KULKARNI.COM';
  var M3 = 'SUBSTACK . @SHRADDHAHA';
  var TAG = 'MORE THAN A RÉSUMÉ';

  // Same layout as the letterhead, but every row holds one complete sentence from the
  // "fav quotes" list in content.js, split at a natural pause across the row's pieces, so
  // anything you read left to right makes sense. The top line of a block is the author.
  // If the quotes are not there, the fixed lines above are used.
  var pools = null, slotCache = {};
  function splitLine(text, parts, maxLen) {
    var words = text.split(/\s+/), n = words.length, best = null;
    var minLen = parts === 2 ? 14 : parts === 3 ? 10 : 1;
    function len(a, b) { return words.slice(a, b).join(' ').length; }
    function score(cuts) {
      var segs = [], prev = 0, sc = 0;
      cuts.concat([n]).forEach(function (c) { segs.push([prev, c]); prev = c; });
      for (var i = 0; i < segs.length; i++) {
        var l = len(segs[i][0], segs[i][1]);
        if (!l || l > maxLen || l < minLen) return null;
        // never cut inside [brackets]
        if (i < segs.length - 1 && /\[[^\]]*$/.test(words.slice(0, segs[i][1]).join(' '))) return null;
        if (i < segs.length - 1 && /[,;:\u2014]$/.test(words[segs[i][1] - 1])) sc -= 12; // cut at a pause
      }
      var ls = segs.map(function (g) { return len(g[0], g[1]); });
      return sc + (Math.max.apply(null, ls) - Math.min.apply(null, ls));
    }
    if (parts === 1) return text.length <= maxLen ? [text] : null;
    for (var i = 1; i < n; i++) {
      if (parts === 2) { var s2 = score([i]); if (s2 !== null && (!best || s2 < best.s)) best = { s: s2, c: [i] }; continue; }
      for (var j = i + 1; j < n; j++) { var s3 = score([i, j]); if (s3 !== null && (!best || s3 < best.s)) best = { s: s3, c: [i, j] }; }
    }
    if (!best) return null;
    var out = [], prev = 0;
    best.c.concat([n]).forEach(function (c) { out.push(words.slice(prev, c).join(' ')); prev = c; });
    return out;
  }
  function getPools() {
    if (pools) return pools;
    // intro.js runs before content.js; until the quotes exist, use the letterhead and try again next frame.
    if (typeof CONTENT === 'undefined' || !(CONTENT.quotes || []).length) return null;
    var p = { two: [], three: [], one: [] };
    CONTENT.quotes.forEach(function (q) {
      var by = String(q.by || '').replace(/\s*\(.*?\)\s*/g, ' ').split(/[,|]/)[0].trim().toUpperCase();
      var text = String(q.text || '').replace(/\u2026$/, '');
      (text.match(/[^.?!]+[.?!]+["\u201d']?/g) || []).forEach(function (raw) {
        var t = raw.trim().toUpperCase();
        if (/^(WHICH|AND|OR)\b/.test(t)) return; // needs the sentence before it
        var two = splitLine(t, 2, 44), three = splitLine(t, 3, 26), one = splitLine(t, 1, 26);
        if (two) p.two.push({ by: by, parts: two });
        if (three) p.three.push({ by: by, parts: three });
        if (one) p.one.push({ by: by, parts: one });
      });
    });
    if (!p.two.length || !p.three.length) return null;
    if (!p.one.length) p.one = p.three.map(function (x) { return { by: x.by, parts: [x.by] }; });
    return (pools = p);
  }
  function slots(key) {
    var p = getPools();
    if (!p) return [NAME, LEFT, RIGHT, ADDR, ADDR, M1, M2, M3, TAG];
    if (slotCache[key]) return slotCache[key];
    var k = Math.abs(key), a = p.two[k % p.two.length], b = p.two[(k + 3) % p.two.length];
    if (b === a) b = p.two[(k + 1) % p.two.length];
    var c = p.three[(k * 2 + 1) % p.three.length], d = p.one[(k * 5 + 2) % p.one.length];
    return (slotCache[key] = [a.by || NAME, a.parts[0], a.parts[1], b.parts[0], b.parts[1], c.parts[0], c.parts[1], c.parts[2], d.parts[0]]);
  }
  var TITLE = ["shraddha's corner", 'of the internet'];

  // Same as the site's name heading: Inter 500, letter-spacing -0.01em.
  var TITLE_WEIGHT = 500;
  var TITLE_TRACK = -0.01;

  var FRAME_MS = 40;
  var FIRST_MS = 120;
  var LAST = 61;

  var root = document.documentElement;
  root.classList.add('lh-intro-playing');

  var wrap = document.createElement('div');
  wrap.className = 'lh-intro';
  wrap.setAttribute('aria-hidden', 'true');
  var canvas = document.createElement('canvas');
  wrap.appendChild(canvas);
  root.appendChild(wrap);

  var ctx = canvas.getContext('2d');
  var scene = document.createElement('canvas');
  var sctx = scene.getContext('2d');
  var W, H, dpr, u, grain, titleLayout;

  // ---- Seeded random, so every frame draws the same way each time ----
  function rng(seed) {
    var s = seed >>> 0 || 1;
    return function () {
      s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }

  function makeGrain() {
    var g = document.createElement('canvas');
    g.width = g.height = 192;
    var gx = g.getContext('2d');
    gx.fillStyle = PAPER;
    gx.fillRect(0, 0, 192, 192);
    var r = rng(7);
    for (var y = 0; y < 192; y++) {
      for (var x = 0; x < 192; x++) {
        var v = r();
        if (v < 0.27) gx.fillStyle = GRAIN[0];
        else if (v < 0.44) gx.fillStyle = GRAIN[1];
        else if (v < 0.46) gx.fillStyle = GRAIN[2];
        else continue;
        gx.fillRect(x, y, 1, 1);
      }
    }
    return g;
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = scene.width = Math.round(W * dpr);
    canvas.height = scene.height = Math.round(H * dpr);
    // One design unit = 1 px of the 1600 x 1040 reference, scaled to cover the screen.
    u = W < 700 ? W / 800 : Math.max(W / 1600, H / 1040);
    titleLayout = null;
  }

  // ---- Text helpers (all sizes in design units) ----
  function font(size, weight) {
    return (weight || 400) + ' ' + (size * u) + 'px ' + FONT;
  }
  function spaced(c, text, x, y, size, track, align) {
    // Draw text with letter spacing (track, in em). Returns the width.
    c.font = font(size);
    var gap = track * size * u;
    var w = 0, i, chars = Array.from(text);
    for (i = 0; i < chars.length; i++) w += c.measureText(chars[i]).width + (i < chars.length - 1 ? gap : 0);
    var sx = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    for (i = 0; i < chars.length; i++) {
      c.fillText(chars[i], sx, y);
      sx += c.measureText(chars[i]).width + gap;
    }
    return w;
  }

  function cx() { return W / 2; }
  function cy() { return H / 2; }

  // Width of one "wide" letterhead block in px: two address lines side by side.
  function blockWidth(c, size) {
    c.font = font(size);
    var w = 0, chars = Array.from(ADDR);
    for (var i = 0; i < chars.length; i++) w += c.measureText(chars[i]).width + 0.02 * size * u;
    return w * 2 + 3 * size * u;
  }

  // A "wide" letterhead block, as in the blue frame and the final frame.
  // visible(i) decides per line, so lines can pop in one at a time.
  function wideBlock(c, x, y, size, lh, trackTag, visible, key) {
    var a = function (i) { return !visible || visible(i); };
    var bw = blockWidth(c, size), t = slots(key || 0);
    if (a(0)) spaced(c, t[0], x, y, size, 0.3);
    if (a(1)) { spaced(c, t[1], x - bw * 0.25, y + lh, size, 0.02); spaced(c, t[2], x + bw * 0.25, y + lh, size, 0.02); }
    if (a(2)) { spaced(c, t[3], x - bw * 0.25, y + lh * 2, size, 0.02); spaced(c, t[4], x + bw * 0.25, y + lh * 2, size, 0.02); }
    if (a(3)) {
      spaced(c, t[5], x - bw * 0.36, y + lh * 3, size, 0.02);
      spaced(c, t[6], x, y + lh * 3, size, 0.02);
      spaced(c, t[7], x + bw * 0.36, y + lh * 3, size, 0.02);
    }
    if (a(4)) spaced(c, t[8], x, y + lh * 4, size, trackTag);
  }

  // ---- Scenes ----
  function paper(c) {
    c.fillStyle = c.createPattern(grain, 'repeat');
    c.save();
    c.setTransform(dpr * Math.max(1, u), 0, 0, dpr * Math.max(1, u), 0, 0);
    c.fillRect(0, 0, W * 2, H * 2);
    c.restore();
  }

  // Close-up: big letterhead column repeating down the screen.
  function closeUp(c, alpha) {
    c.globalAlpha = alpha;
    c.fillStyle = INK;
    c.textBaseline = 'alphabetic';
    var size = 40, lh = 58, gaps = [14, 40, 22, 30];
    var y = cy() - 470 * u, b = 0;
    while (y > lh * u) y -= (5 * lh + 26) * u;
    while (y < H + lh * u) {
      var x = cx(), t = slots(500 + b);
      spaced(c, t[0], x, y, size, 0.06);
      spaced(c, t[1] + '   ' + t[2], x + 60 * u, y + lh * u, size, 0.02);
      spaced(c, t[3] + '    ' + t[4], x - 40 * u, y + 2 * lh * u, size, 0.02);
      spaced(c, t[5] + '          ' + t[6] + '          ' + t[7], x, y + 3 * lh * u, size, 0.02);
      spaced(c, t[8], x, y + 4 * lh * u, size, 0.06);
      y += (5 * lh + gaps[b++ % gaps.length]) * u;
    }
    c.globalAlpha = 1;
  }

  // Blue flip: brick grid of wide blocks, white text, slow upward drift.
  function blue(c, f) {
    var flip = flipAt(f);
    c.fillStyle = flip.bg;
    c.fillRect(0, 0, W, H);
    c.fillStyle = flip.ink;
    var size = 27, lh = 43, blockH = 6.2 * lh;
    var drift = (f - 17) * 6;
    var colW = blockWidth(c, size) / u;
    for (var row = -2; row < 6; row++) {
      var y = cy() + (row * blockH - 520 - drift) * u;
      if (y > H + 50 * u) break;
      var off = row % 2 ? colW / 2 : 0;
      for (var col = -2; col <= 2; col++) {
        wideBlock(c, cx() + (col * colW + off) * u, y, size, lh * u, 1.1, null, 200 + (row + 2) * 10 + col);
      }
    }
  }

  // Wide view: small letterhead bands at the top and the bottom.
  function bands(c, f) {
    c.fillStyle = INK;
    // Phones get bigger letterhead text, so it stays readable.
    var size = W < 700 ? 25 : 19, lh = 29 * (size / 19) * u;
    var colW = blockWidth(c, size) / u;
    // Rows 140-160 units apart: above the title going up, below it going down.
    var rows = [], k, half = H / 2 / u;
    if (W < 700) {
      // Phones: stack blocks above and below the title, with clear space around it.
      var t = layoutTitle(c), pitch = 6.2 * lh / u, gap = 1.6 * lh / u;
      var top = (t.box[1] - cy()) / u - gap - 4 * lh / u, bottom = (t.box[1] + t.box[3] - cy()) / u + gap + lh / u;
      for (k = 0; top - k * pitch + 4 * lh / u > -half; k++) rows.unshift([top - k * pitch, k % 2 ? colW * 0.08 : -colW * 0.42]);
      for (k = 0; bottom + k * pitch - lh / u < half; k++) rows.push([bottom + k * pitch, k % 2 ? colW * 0.08 : -colW * 0.42]);
    } else {
      for (k = 0; -330 - k * 140 > -half - 60; k++) rows.unshift([-330 - k * 140, k % 2 ? colW * 0.08 : -colW * 0.42]);
      for (k = 0; 150 + k * 160 < half + 20; k++) rows.push([150 + k * 160, k % 2 ? colW * 0.08 : -colW * 0.42]);
    }
    var r = rng(91);
    rows.forEach(function (row, ri) {
      for (var col = -2; col <= 2; col++) {
        var key = ri * 10 + col;
        var starts = [0, 1, 2, 3, 4].map(function () { return 31 + Math.floor(r() * 5); });
        wideBlock(c, cx() + (row[1] + col * colW) * u, cy() + row[0] * u, size, lh, 1.2,
          function (i) { return f >= starts[i]; }, 300 + key);
      }
    });
  }

  function layoutTitle(c) {
    if (titleLayout) return titleLayout;
    var size = 125;
    c.font = font(size, TITLE_WEIGHT);
    var widest = Math.max.apply(null, TITLE.map(function (t) { return c.measureText(t).width; }));
    var maxW = W * (W < 700 ? 0.86 : 0.6);
    // On phones the title fills the width; on bigger screens it only shrinks to fit.
    if (widest > maxW || W < 700) size = size * maxW / widest;
    c.font = font(size, TITLE_WEIGHT);
    var track = TITLE_TRACK * size * u;
    var letters = [], word = 0;
    var lineH = size * 0.98 * u;
    var y0 = cy() - lineH * 0.15;
    TITLE.forEach(function (line, li) {
      var w = c.measureText(line).width + track * (Array.from(line).length - 1);
      var x = cx() - w / 2;
      Array.from(line).forEach(function (ch) {
        if (ch === ' ') word++;
        var w2 = c.measureText(ch).width + track;
        letters.push({ ch: ch, x: x, y: y0 + li * lineH, w: w2, word: word });
        x += w2;
      });
      word++;
    });
    var r = rng(23);
    letters.forEach(function (l) { l.start = 38 + Math.floor(r() * 10); });
    var top = y0 - size * 0.85 * u, bottom = y0 + lineH + size * 0.3 * u;
    titleLayout = { size: size, letters: letters, box: [0, top, W, bottom - top] };
    return titleLayout;
  }

  function title(c, f, alpha) {
    var t = layoutTitle(c);
    c.font = font(t.size, TITLE_WEIGHT);
    c.fillStyle = INK;
    var fade = function (l) { var age = f - l.start; return alpha * (age === 0 ? 0.3 : age === 1 ? 0.65 : 1); };
    t.letters.forEach(function (l) {
      if (l.ch === ' ' || f < l.start) return;
      c.globalAlpha = fade(l);
      c.fillText(l.ch, l.x, l.y);
    });
    c.globalAlpha = 1;
  }

  // ---- Scanline glitch: copy the scene to the screen in shifted horizontal bands ----
  function glitch(src, dst, amount, seed, box, scatter) {
    var r = rng(seed);
    var bx = 0, by = box ? Math.round(box[1] * dpr) : 0;
    var bh = box ? Math.round(box[3] * dpr) : dst.canvas.height;
    var bw = dst.canvas.width;
    if (!box) dst.drawImage(src, 0, 0);
    if (amount <= 0) { if (box) dst.drawImage(src, 0, 0); return; }
    if (box) {
      dst.drawImage(src, 0, 0);
      // clear the title area so only the shifted copy shows there
      dst.save();
      dst.beginPath();
      dst.rect(bx, by, bw, bh);
      dst.clip();
      paper(dst);
      dst.restore();
    }
    var maxShift = 46 * u * dpr * amount;
    var y = by;
    while (y < by + bh) {
      var h = Math.max(1, Math.round((1 + r() * (2 + 7 * amount)) * dpr));
      var s = (r() - 0.5) * 2 * maxShift;
      if (r() < 0.12 * amount) s *= 3;
      if (r() < 0.35) s *= 0.15;
      dst.drawImage(src, 0, y, bw, h, s, y, bw, h);
      if (amount > 0.3 && r() < 0.5 * amount) {
        // smear: a faint second copy makes the letters look dragged
        dst.globalAlpha = 0.55;
        dst.drawImage(src, 0, y, bw, h, s + (r() - 0.5) * maxShift, y, bw, h);
        dst.globalAlpha = 1;
      }
      y += h;
    }
    if (scatter) {
      var n = Math.round(90 * scatter);
      for (var i = 0; i < n; i++) {
        var w = (20 + r() * 160) * u * dpr, hh = (3 + r() * 26) * u * dpr;
        var sx = r() * (bw - w), sy = by + r() * (bh - hh);
        dst.drawImage(src, sx, sy, w, hh,
          sx + (r() - 0.5) * 140 * u * dpr, sy + (r() - 0.5) * 50 * u * dpr * scatter, w * (1 + r() * scatter), hh);
      }
    }
  }

  var CLOSEUP_ALPHA = { 1: 0.3, 2: 0.65 };
  var CLOSEUP_GLITCH = { 11: 0.12, 12: 0.28, 13: 0.45, 14: 0.6, 15: 0.75, 16: 0.9 };
  var BLUE_GLITCH = { 17: 0.95, 18: 0.65, 19: 0.38, 20: 0.15 };
  var TITLE_END = { 53: [0.12, 0, 1], 54: [0.35, 0, 1], 55: [0.6, 0.35, 1], 56: [0.85, 0.7, 1], 57: [1, 1, 1], 58: [1, 1, 0.85], 59: [1, 1, 0.55], 60: [1, 1, 0.28] };

  function drawFrame(f) {
    var sx = sctx;
    sx.setTransform(1, 0, 0, 1, 0, 0);
    sx.clearRect(0, 0, scene.width, scene.height);
    sx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    if (f === 0 || f >= LAST) {
      paper(ctx);
      return;
    }
    if (f <= 16) {
      paper(sx);
      closeUp(sx, CLOSEUP_ALPHA[f] || 1);
      sx.setTransform(1, 0, 0, 1, 0, 0);
      paper(ctx);
      glitch(scene, ctx, CLOSEUP_GLITCH[f] || 0, f * 131);
      return;
    }
    if (f <= 30) {
      blue(sx, f);
      sx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = flipAt(f).bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      glitch(scene, ctx, BLUE_GLITCH[f] || 0, f * 131);
      return;
    }
    // Wide view with the title.
    paper(sx);
    bands(sx, f);
    var end = TITLE_END[f];
    if (!end) {
      if (f >= 38) title(sx, f, 1);
      sx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(scene, 0, 0);
      return;
    }
    // Title tears apart: draw the title on its own layer, glitch only that layer.
    sx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(scene, 0, 0);
    var t = layoutTitle(sctx);
    var layer = document.createElement('canvas');
    layer.width = scene.width; layer.height = scene.height;
    var lx = layer.getContext('2d');
    lx.setTransform(dpr, 0, 0, dpr, 0, 0);
    title(lx, 99, 1);
    lx.setTransform(1, 0, 0, 1, 0, 0);
    var out = document.createElement('canvas');
    out.width = layer.width; out.height = layer.height;
    var ox = out.getContext('2d');
    glitchLayer(layer, ox, end[0], f * 977, t.box, end[1]);
    ctx.globalAlpha = end[2];
    ctx.drawImage(out, 0, 0);
    ctx.globalAlpha = 1;
  }

  // Same band shift as glitch(), for a transparent layer (no paper fill).
  function glitchLayer(src, dst, amount, seed, box, scatter) {
    var r = rng(seed);
    var by = Math.round(box[1] * dpr) - 40 * u * dpr, bh = Math.round(box[3] * dpr) + 80 * u * dpr;
    var bw = dst.canvas.width;
    var maxShift = 46 * u * dpr * amount;
    var y = by;
    while (y < by + bh) {
      var h = Math.max(1, Math.round((1 + r() * (2 + 7 * amount)) * dpr));
      var s = (r() - 0.5) * 2 * maxShift;
      if (r() < 0.12 * amount) s *= 3;
      if (r() < 0.35) s *= 0.15;
      if (!(scatter > 0.6 && r() < 0.35 * scatter)) dst.drawImage(src, 0, y, bw, h, s, y, bw, h);
      y += h;
    }
    var n = Math.round(160 * scatter);
    for (var i = 0; i < n; i++) {
      var w = (10 + r() * 120) * u * dpr, hh = (2 + r() * 18) * u * dpr;
      var sx = box[0] + r() * (bw - w), sy = by + r() * (bh - hh);
      dst.drawImage(src, sx, sy, w, hh,
        sx + (r() - 0.5) * 160 * u * dpr, sy + (r() - 0.5) * 60 * u * dpr * scatter, w * (1 + 0.6 * r() * scatter), hh * (1 + r() * scatter));
    }
  }

  // ---- Playback ----
  var done = false, raf = 0, start = 0, lastFrame = -1;

  // The full title shows from frame 50. Frame 52 is held 1 s longer before it tears apart.
  var HOLD_AT = 52, HOLD_FRAMES = 1000 / FRAME_MS;

  function frameAt(ms) {
    if (ms < FIRST_MS) return 0;
    var f = 1 + Math.floor((ms - FIRST_MS) / FRAME_MS);
    if (f <= HOLD_AT) return f;
    return f - HOLD_FRAMES <= HOLD_AT ? HOLD_AT : f - HOLD_FRAMES;
  }

  function tick(now) {
    if (done) return;
    if (!start) start = now;
    var f = frameAt(now - start);
    if (f > LAST) { finish(); return; }
    if (f !== lastFrame) { drawFrame(f); lastFrame = f; }
    raf = requestAnimationFrame(tick);
  }

  function finish() {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    root.classList.remove('lh-intro-playing');
    wrap.classList.add('is-done');
    setTimeout(function () { wrap.remove(); }, 260);
    removeListeners();
  }

  function swallowNextClick() {
    var swallow = function (e) { e.stopPropagation(); e.preventDefault(); };
    window.addEventListener('click', swallow, true);
    setTimeout(function () { window.removeEventListener('click', swallow, true); }, 600);
  }
  function onPointer() { swallowNextClick(); finish(); }
  function onKey() { finish(); }
  function onWheel() { finish(); }
  function removeListeners() {
    window.removeEventListener('pointerdown', onPointer, true);
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('wheel', onWheel, true);
    window.removeEventListener('touchmove', onWheel, true);
  }
  window.addEventListener('pointerdown', onPointer, true);
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('wheel', onWheel, { capture: true, passive: true });
  window.addEventListener('touchmove', onWheel, { capture: true, passive: true });

  window.addEventListener('resize', function () { if (!done) { resize(); lastFrame = -1; } });

  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    window.__intro = { drawFrame: function (f) { done = true; cancelAnimationFrame(raf); drawFrame(f); }, finish: finish };
  }

  grain = makeGrain();
  resize();
  drawFrame(0);

  // Wait for Inter (at most 1 s) so the text does not switch fonts mid-animation.
  var fontReady = document.fonts && document.fonts.load
    ? Promise.race([
        Promise.all([document.fonts.load('400 40px Inter'), document.fonts.load('500 150px Inter')]),
        new Promise(function (res) { setTimeout(res, 1000); })
      ])
    : Promise.resolve();
  fontReady.then(function () { if (!done) raf = requestAnimationFrame(tick); });
})();
