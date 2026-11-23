// Captures first-screen screenshots for every content_entries row.
// Usage: npm run shots [-- --limit N] [-- --ids 1,2,3] [-- --concurrency 4]
import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const execFileP = promisify(execFile);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = path.join(ROOT, 'read', 'shots');
const OVERRIDE = path.join(OUT, 'override');
const MANIFEST = path.join(OUT, 'manifest.json');
const RETRY_MS = 7 * 24 * 3600 * 1000;
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const args = process.argv.slice(2);
const argVal = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : null; };
const LIMIT = argVal('limit') ? parseInt(argVal('limit'), 10) : Infinity;
const IDS = argVal('ids') ? argVal('ids').split(',').map((s) => s.trim()).filter(Boolean) : null;
const FROM = argVal('from') || 'full';
const CONC = parseInt(argVal('concurrency') || '4', 10);

async function supabaseConfig() {
  let url = process.env.SUPABASE_URL, key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) {
    const src = await fs.readFile(path.join(ROOT, 'script.js'), 'utf8');
    url ||= src.match(/SUPABASE_URL\s*=\s*['"]([^'"]+)['"]/)?.[1];
    key ||= src.match(/SUPABASE_ANON_KEY\s*=\s*['"]([^'"]+)['"]/)?.[1];
  }
  if (!url || !key) throw new Error('Supabase URL/key not found');
  return { url, key };
}

async function fetchEntries() {
  const { url, key } = await supabaseConfig();
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const r = await fetch(`${url}/rest/v1/content_entries?select=id,date,title,url,category&order=date.desc`, {
      headers: { apikey: key, Authorization: `Bearer ${key}`, Range: `${from}-${from + 999}` },
    });
    if (!r.ok) throw new Error(`Supabase ${r.status}`);
    const page = await r.json();
    rows.push(...page);
    if (page.length < 1000) break;
  }
  return rows;
}

const exists = (p) => fs.access(p).then(() => true, () => false);
// Only http(s) links are opened. A file: or chrome: link in the table would let
// the browser read files on the runner.
const safeHttp = (u) => { try { const x = new URL(String(u || '').trim()); return /^https?:$/.test(x.protocol) ? x.href : null; } catch { return null; } };
const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };

function youtubeId(u) {
  try {
    const x = new URL(u);
    const h = x.hostname.replace(/^www\.|^m\./, '');
    if (h === 'youtu.be') return x.pathname.slice(1).split('/')[0] || null;
    if (h === 'youtube.com' || h === 'music.youtube.com') {
      if (x.pathname === '/watch') return x.searchParams.get('v');
      const m = x.pathname.match(/^\/(shorts|embed|live)\/([^/?]+)/);
      if (m) return m[2];
    }
  } catch {}
  return null;
}

async function findOverride(id) {
  for (const ext of ['webp', 'png', 'jpg', 'jpeg']) {
    const p = path.join(OVERRIDE, `${id}.${ext}`);
    if (await exists(p)) return p;
  }
  return null;
}

const toWebp = (buf, w, h, q) =>
  sharp(buf).resize(w, h, { fit: 'cover', position: 'top' }).webp({ quality: q }).toBuffer();

async function isBlank(buf) {
  const st = await sharp(buf).resize(160, 100, { fit: 'fill' }).greyscale().stats();
  return st.channels[0].stdev < 6;
}

async function youtubeShot(id) {
  for (const name of ['maxresdefault', 'hqdefault']) {
    const r = await fetch(`https://img.youtube.com/vi/${id}/${name}.jpg`);
    if (!r.ok) continue;
    const buf = Buffer.from(await r.arrayBuffer());
    // YouTube serves a 120x90 grey placeholder for missing maxres.
    const meta = await sharp(buf).metadata();
    if (meta.width < 400) continue;
    return toWebp(buf, 1280, 720, 78);
  }
  return null;
}

const BAD_TEXT = [
  /verify (that )?you are (a )?human/i, /verifying you are human/i, /are you a robot/i,
  /access denied/i, /attention required/i, /just a moment/i, /checking your browser/i,
  /enable javascript and cookies to continue/i, /unusual traffic/i, /captcha/i,
  /press (&|and) hold/i, /request blocked/i, /403 forbidden/i, /pardon our interruption/i,
  /px-captcha/i, /error 1020/i, /video unavailable/i, /private video/i, /scan to get the app/i,
  /try unlimited access/i, /subscribe to unlock this article/i, /explore more offers/i, /unlock this story/i,
  /to read this story, sign in/i, /create a free account to continue/i, /subscribe to continue reading/i, /404 (page )?not found/i, /page not found/i,
];

const CLICK_TEXTS = [
  'accept all', 'accept all cookies', 'accept cookies', 'accept', 'i accept', 'agree', 'i agree',
  'agree and continue', 'agree & proceed', 'allow all', 'allow all cookies', 'got it', 'ok', 'okay',
  'continue', 'yes, i agree', 'yes, i accept', 'reject all', 'no thanks', 'no, thanks', 'not now',
  'maybe later', 'close', 'dismiss', 'skip', 'stay logged out', 'continue without signing in',
];
const SELECTORS = [
  '#onetrust-accept-btn-handler', '#onetrust-reject-all-handler', 'button#accept', '.fc-cta-consent',
  '#truste-consent-button', '[data-testid="GDPR-accept"]', '[data-testid="close-button"]',
  'button[aria-label="Close"]', 'button[aria-label="close"]', 'button[aria-label="Dismiss"]',
  '[id*="cookie" i] button', '[class*="cookie" i] button', '[class*="consent" i] button',
  '[id*="consent" i] button', '.cc-allow', '.cc-dismiss', '#CybotCookiebotDialogBodyLevelButtonLevelOptinAllowAll',
  '#didomi-notice-agree-button', '.qc-cmp2-summary-buttons button[mode="primary"]',
  'button[data-cookiebanner="accept_button"]', '[data-cy="accept-all"]',
];

async function clickIn(frame) {
  for (const sel of SELECTORS) {
    try {
      const el = frame.locator(sel).first();
      if (await el.isVisible({ timeout: 100 })) { await el.click({ timeout: 800 }); return true; }
    } catch {}
  }
  try {
    const clicked = await frame.evaluate((texts) => {
      const els = [...document.querySelectorAll('button, [role="button"], a[role="button"], input[type="button"], input[type="submit"]')];
      for (const t of texts) {
        for (const e of els) {
          const label = (e.innerText || e.value || e.getAttribute('aria-label') || '').trim().toLowerCase();
          if (label !== t) continue;
          const r = e.getBoundingClientRect();
          if (r.width < 4 || r.height < 4) continue;
          const cs = getComputedStyle(e);
          if (cs.visibility === 'hidden' || cs.display === 'none') continue;
          e.click();
          return true;
        }
      }
      return false;
    }, CLICK_TEXTS);
    return clicked;
  } catch { return false; }
}

const HIDE_CSS = `
  html, body { overflow: auto !important; position: static !important; height: auto !important; }
  iframe[src*="consent" i], iframe[id*="sp_message" i], iframe[src*="privacy" i],
  [id*="cookie" i][class*="banner" i], [class*="cookie-banner" i], [class*="cookie-consent" i],
  [id*="onetrust" i], [class*="onetrust" i], [id*="cookiebot" i], [id*="didomi" i],
  [class*="newsletter-popup" i], [class*="modal-backdrop" i], [class*="paywall-overlay" i],
  [id*="usercentrics" i], [id*="truste" i], [class*="qc-cmp" i], [id*="sp_message" i],
  [class*="fc-consent" i], [class*="gdpr" i] { display: none !important; }
`;

async function dismissOverlays(page) {
  for (let round = 0; round < 3; round++) {
    let any = false;
    for (const f of page.frames()) { if (await clickIn(f)) any = true; }
    if (!any) break;
    await page.waitForTimeout(500);
  }
  await page.addStyleTag({ content: HIDE_CSS }).catch(() => {});
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('body *')) {
      const cs = getComputedStyle(el);
      if (cs.position !== 'fixed' && cs.position !== 'sticky') continue;
      const r = el.getBoundingClientRect();
      const big = r.width >= innerWidth * 0.6 && r.height >= innerHeight * 0.5;
      const bottomBar = cs.position === 'fixed' && r.width >= innerWidth * 0.9 && r.top > innerHeight * 0.5 && r.height > 40;
      const z = parseInt(cs.zIndex, 10) || 0;
      if ((big && z > 0) || big || bottomBar) el.style.setProperty('display', 'none', 'important');
    }
    document.documentElement.style.setProperty('overflow', 'auto', 'important');
    document.body && document.body.style.setProperty('overflow', 'auto', 'important');
    window.scrollTo(0, 0);
  }).catch(() => {});
  await page.waitForTimeout(400);
}

// mode: 'full' (load + settle), 'early' (domcontentloaded + 800ms, before paywall scripts),
// 'nojs' (JavaScript disabled). `browser` may be bundled chromium or real Chrome.
const withDeadline = (p, ms, label) => Promise.race([p, new Promise((res) => setTimeout(() => res({ fail: `${label} hard timeout` }), ms))]);
const webShot = (browser, url, mode = 'full', tz = false) => withDeadline(webShotInner(browser, url, mode, tz), 45000, mode);

async function webShotInner(browser, url, mode = 'full', tz = false) {
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, userAgent: UA,
    locale: 'en-US', ignoreHTTPSErrors: true, acceptDownloads: false,
    javaScriptEnabled: mode !== 'nojs',
    ...(tz ? { timezoneId: 'Asia/Kolkata' } : {}),
  });
  if (mode !== 'nojs') {
    await ctx.addInitScript(() => {
      const mute = () => document.querySelectorAll('audio,video').forEach((m) => { m.muted = true; m.pause(); m.autoplay = false; });
      HTMLMediaElement.prototype.play = function () { this.muted = true; return Promise.resolve(); };
      document.addEventListener('DOMContentLoaded', mute);
      setInterval(mute, 500);
    });
  }
  await ctx.route('**/*', (route) => {
    if (route.request().resourceType() === 'media') return route.abort();
    return route.continue();
  });
  const page = await ctx.newPage();
  try {
    let resp;
    const waitUntil = mode === 'full' ? 'load' : 'domcontentloaded';
    try {
      resp = await page.goto(url, { waitUntil, timeout: 25000 });
    } catch (e) {
      if (!/Timeout/i.test(e.message)) return { fail: `navigation: ${e.message.split('\n')[0].slice(0, 120)}` };
      const ok = await page.evaluate(() => document.readyState !== 'loading' && document.body && document.body.innerText.length > 200).catch(() => false);
      if (!ok) return { fail: 'timeout' };
    }
    if (resp && resp.status() >= 400) return { fail: `http ${resp.status()}` };
    await page.waitForTimeout(mode === 'full' ? 2000 : mode === 'early' ? 800 : 1500);
    if (mode === 'nojs') {
      await page.addStyleTag({ content: HIDE_CSS }).catch(() => {});
      await page.waitForTimeout(300);
    } else {
      await dismissOverlays(page);
    }
    const text = await page.evaluate(() => (document.body?.innerText || '').slice(0, 1500)).catch(() => '');
    const title = await page.title().catch(() => '');
    const probe = `${title}\n${text.slice(0, 1500)}`;
    const bad = BAD_TEXT.find((re) => re.test(probe) && (text.length < 900 || !/captcha|403|404|page not found/i.test(re.source)));
    // Overlays can sit anywhere in the first screen text; search all of it for these.
    if (bad) return { fail: `blocked page (${bad.source})` };
    const png = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: 1280, height: 800 } });
    if (await isBlank(png)) return { fail: 'blank image' };
    return { buf: await toWebp(png, 1280, 800, 70) };
  } catch (e) {
    return { fail: `error: ${e.message.split('\n')[0].slice(0, 120)}` };
  } finally {
    await ctx.close().catch(() => {});
  }
}

// ---- Cover-image fallback -------------------------------------------------
const esc = (s) => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"');

const BOT_UAS = [UA, 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)', 'Twitterbot/1.0', 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'];
async function getText(u, ms = 15000) {
  let err;
  for (const ua of BOT_UAS) {
    try {
      const r = await fetch(u, { headers: { 'User-Agent': ua, 'Accept-Language': 'en-US,en;q=0.9' }, redirect: 'follow', signal: AbortSignal.timeout(ms) });
      if (!r.ok) throw new Error(`http ${r.status}`);
      const text = await r.text();
      if (metaImage(text, r.url)) return { text, url: r.url };
      err = new Error('no og:image');
    } catch (e) { err = e; }
  }
  throw err;
}

async function waybackSnapshot(url) {
  try {
    const w = await (await fetch(`http://archive.org/wayback/available?url=${encodeURIComponent(url)}`, { signal: AbortSignal.timeout(15000) })).json();
    const snap = w?.archived_snapshots?.closest?.url;
    return snap ? snap.replace(/^http:/, 'https:') : null;
  } catch { return null; }
}

// Third-party link preview (public article URLs only). Returns an image URL or null.
async function microlinkImage(url) {
  try {
    const j = await (await fetch(`https://api.microlink.io/?url=${encodeURIComponent(url)}`, { signal: AbortSignal.timeout(40000) })).json();
    return j.status === 'success' ? j.data?.image?.url || null : null;
  } catch { return null; }
}

function metaImage(html, base) {
  for (const re of [
    /<meta[^>]+(?:property|name)=["'](?:og:image(?::secure_url)?|twitter:image(?::src)?)["'][^>]*content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["'](?:og:image|twitter:image)["']/i,
  ]) {
    const m = html.match(re);
    if (m) { try { return new URL(decode(m[1]), base).href; } catch {} }
  }
  return null;
}
const metaTitle = (html) => {
  const m = html.match(/<meta[^>]+property=["']og:title["'][^>]*content=["']([^"']+)["']/i);
  return m ? decode(m[1]) : null;
};

async function coverImage(url) {
  const candidates = [url];
  try {
    const w = await (await fetch(`http://archive.org/wayback/available?url=${encodeURIComponent(url)}`, { signal: AbortSignal.timeout(15000) })).json();
    const snap = w?.archived_snapshots?.closest?.url;
    if (snap) candidates.push(snap.replace(/^http:/, 'https:'));
  } catch {}
  for (const c of candidates) {
    try {
      const { text, url: finalUrl } = await getText(c);
      const img = metaImage(text, finalUrl);
      if (!img) continue;
      const tries = [img];
      const raw = img.match(/web\.archive\.org\/web\/\d+[a-z_]*\/(https?:.*)$/);
      if (raw) tries.push(raw[1]);
      for (const t of tries) {
        try {
          const r = await fetch(t, { headers: { 'User-Agent': UA, Referer: url }, signal: AbortSignal.timeout(20000) });
          if (!r.ok) continue;
          const buf = Buffer.from(await r.arrayBuffer());
          const meta = await sharp(buf).metadata();
          if (!meta.width || meta.width < 200 || meta.height < 100) continue;
          return { buf, ogTitle: metaTitle(text) };
        } catch {}
      }
    } catch {}
  }
  // Reader proxy fetches from its own IPs; gets past many bot walls. Public article URLs only.
  try {
    const r = await fetch(`https://r.jina.ai/${url}`, { headers: { 'X-Return-Format': 'html', 'User-Agent': UA }, signal: AbortSignal.timeout(45000) });
    if (r.ok) {
      const html = await r.text();
      const img = metaImage(html, url);
      if (img) {
        const ir = await fetch(img, { headers: { 'User-Agent': UA, Referer: url }, signal: AbortSignal.timeout(20000) });
        if (ir.ok) {
          const buf = Buffer.from(await ir.arrayBuffer());
          const meta = await sharp(buf).metadata();
          if (meta.width >= 200 && meta.height >= 100) return { buf, ogTitle: metaTitle(html) };
        }
      }
    }
  } catch {}
  // Reader markdown mode: lead image is the first picture after the H1.
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await fetch(`https://r.jina.ai/${url}`, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(60000) });
      if (!r.ok) continue;
      const md = await r.text();
      const h1 = md.search(/^# .+$/m);
      if (h1 < 0) continue;
      const m = md.slice(h1).match(/!\[[^\]]*\]\((https?:[^)\s]+?\.(?:jpe?g|png|webp)[^)\s]*)\)/i);
      if (!m) continue;
      const ir = await fetch(m[1], { headers: { 'User-Agent': UA, Referer: url }, signal: AbortSignal.timeout(20000) });
      if (!ir.ok) continue;
      const buf = Buffer.from(await ir.arrayBuffer());
      const meta = await sharp(buf).metadata();
      if (meta.width >= 200 && meta.height >= 100) return { buf, ogTitle: null };
    } catch {}
  }
  const ml = await microlinkImage(url);
  if (ml) {
    try {
      const r = await fetch(ml, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) });
      if (r.ok) {
        const buf = Buffer.from(await r.arrayBuffer());
        const meta = await sharp(buf).metadata();
        if (meta.width >= 200 && meta.height >= 100) return { buf, ogTitle: null };
      }
    } catch {}
  }
  return null;
}

function wrap(text, maxChars, maxLines) {
  const words = text.split(/\s+/); const lines = []; let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > maxChars) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = lines[maxLines - 1].replace(/.{0,2}$/, '') + '…'; }
  return lines;
}

async function composeCover(imgBuf, title, host) {
  const imgH = 520;
  const top = await sharp(imgBuf).resize(1280, imgH, { fit: 'cover', position: 'attention' }).toBuffer();
  const lines = wrap(title, 52, 3);
  const tspans = lines.map((l, i) => `<tspan x="64" dy="${i ? 52 : 0}">${esc(l)}</tspan>`).join('');
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="${800 - imgH}">
    <rect width="1280" height="${800 - imgH}" fill="#ffffff"/>
    <text x="64" y="52" font-family="Inter, Helvetica, Arial, sans-serif" font-size="22" font-weight="500" fill="#8a8a8a" letter-spacing="1">${esc(host.toUpperCase())}</text>
    <text x="64" y="112" font-family="Inter, Helvetica, Arial, sans-serif" font-size="42" font-weight="700" fill="#111111">${tspans}</text>
  </svg>`);
  return sharp({ create: { width: 1280, height: 800, channels: 3, background: '#ffffff' } })
    .composite([{ input: top, top: 0, left: 0 }, { input: svg, top: imgH, left: 0 }])
    .webp({ quality: 74 }).toBuffer();
}

// Text-only card for items with no picture at all: site, title, first lines.
function textCard(title, sub, host) {
  const tl = wrap(title, 36, 4);
  const sl = sub ? wrap(sub, 70, 4) : [];
  const t = tl.map((l, i) => `<tspan x="96" dy="${i ? 66 : 0}">${esc(l)}</tspan>`).join('');
  const st = sl.map((l, i) => `<tspan x="96" dy="${i ? 40 : 0}">${esc(l)}</tspan>`).join('');
  const subY = 250 + tl.length * 66 + 30;
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800">
    <rect width="1280" height="800" fill="#ffffff"/>
    <text x="96" y="150" font-family="Inter, Helvetica, Arial, sans-serif" font-size="24" font-weight="500" fill="#8a8a8a" letter-spacing="1">${esc(host.toUpperCase())}</text>
    <text x="96" y="250" font-family="Inter, Helvetica, Arial, sans-serif" font-size="56" font-weight="700" fill="#111111">${t}</text>
    <text x="96" y="${subY}" font-family="Inter, Helvetica, Arial, sans-serif" font-size="28" fill="#555555">${st}</text>
  </svg>`);
  return sharp(svg).webp({ quality: 74 }).toBuffer();
}

// ---- X / Twitter: render the public embed of the post ---------------------
function tweetId(u) {
  try {
    const x = new URL(u);
    if (!/^(www\.|mobile\.)?(x|twitter)\.com$/.test(x.hostname)) return null;
    return x.pathname.match(/\/status(?:es)?\/(\d+)/)?.[1] || null;
  } catch { return null; }
}
// X Articles: the embed shows only a bare link, so use the article cover and title.
// fxtwitter is a public read-only mirror of the X API.
async function xArticleShot(id) {
  try {
    const r = await fetch(`https://api.fxtwitter.com/status/${id}`, { headers: { 'User-Agent': 'reading-shots' }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) return null;
    const t = (await r.json())?.tweet;
    const a = t?.article;
    const img = safeHttp(a?.cover_media?.media_info?.original_img_url);
    if (!a?.title) return null;
    const who = t.author?.screen_name ? `x.com/${t.author.screen_name}` : 'x.com';
    if (!img) return textCard(String(a.title), String(a.preview_text || ''), who);
    const ir = await fetch(img, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) });
    if (!ir.ok) return null;
    const buf = Buffer.from(await ir.arrayBuffer());
    const meta = await sharp(buf).metadata();
    if (!meta.width || meta.width < 200 || meta.height < 100) return null;
    return composeCover(buf, String(a.title), who);
  } catch { return null; }
}

async function xEmbedShot(browser, id) {
  const ctx = await browser.newContext({ viewport: { width: 700, height: 1400 }, deviceScaleFactor: 2, userAgent: UA, locale: 'en-US' });
  await ctx.route('**/*', (route) => (route.request().resourceType() === 'media' ? route.abort() : route.continue()));
  const page = await ctx.newPage();
  try {
    await page.goto(`https://platform.twitter.com/embed/Tweet.html?id=${id}&theme=light&dnt=true&lang=en`, { waitUntil: 'load', timeout: 25000 });
    const art = page.locator('article').first();
    await art.waitFor({ timeout: 15000 });
    await page.waitForTimeout(1500);
    const text = await art.innerText().catch(() => '');
    if (/this post is unavailable|this tweet is unavailable|doesn.t exist|account suspended/i.test(text) || text.length < 10) return { fail: 'x embed unavailable' };
    const shot = await art.screenshot({ type: 'png' });
    const meta = await sharp(shot).metadata();
    // Fit into 1280x800 on a light canvas, up to 1.3x so short posts do not look tiny.
    const scale = Math.min(740 / meta.height, 1100 / meta.width);
    const w = Math.round(meta.width * scale), h = Math.round(meta.height * scale);
    const card = await sharp(shot).resize(w, h).png().toBuffer();
    const buf = await sharp({ create: { width: 1280, height: 800, channels: 3, background: '#eff3f4' } })
      .composite([{ input: card, left: Math.round((1280 - w) / 2), top: Math.max(20, Math.round((800 - h) / 2)) }]).webp({ quality: 78 }).toBuffer();
    return { buf };
  } catch (e) {
    return { fail: `x embed: ${e.message.split('\n')[0].slice(0, 100)}` };
  } finally { await ctx.close().catch(() => {}); }
}

// ---- PDFs: render page 1 with pdftoppm (poppler) ----------------------------
async function pdfShot(url) {
  try {
    const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(60000) });
    if (!r.ok || !/pdf/i.test(r.headers.get('content-type') || '') && !/\.pdf(\?|#|$)/i.test(url)) return { fail: `pdf http ${r.status}` };
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'shots-pdf-'));
    const f = path.join(dir, 'in.pdf');
    await fs.writeFile(f, Buffer.from(await r.arrayBuffer()));
    await execFileP('pdftoppm', ['-png', '-r', '110', '-f', '1', '-l', '1', '-singlefile', f, path.join(dir, 'p')]);
    const png = await fs.readFile(path.join(dir, 'p.png'));
    await fs.rm(dir, { recursive: true, force: true });
    const meta = await sharp(png).metadata();
    // Landscape slides fill the frame; portrait pages are cropped from the top.
    const buf = await sharp(png).resize(1280, 800, { fit: 'cover', position: meta.width >= meta.height ? 'centre' : 'top' }).webp({ quality: 72 }).toBuffer();
    return (await isBlank(buf)) ? { fail: 'pdf blank' } : { buf };
  } catch (e) { return { fail: `pdf: ${e.message.split('\n')[0].slice(0, 100)}` }; }
}

// ---- Escalation -----------------------------------------------------------
let chromeBrowser; // lazily launched real Chrome (headed); optional
async function getChrome() {
  if (chromeBrowser === undefined) {
    try { chromeBrowser = await chromium.launch({ channel: 'chrome', headless: false, args: ['--mute-audio', '--window-position=-2000,0'] }); }
    catch (e) { console.log(`  (real Chrome unavailable: ${e.message.split('\n')[0].slice(0, 80)})`); chromeBrowser = null; }
  }
  return chromeBrowser;
}

const ORDER = ['full', 'early', 'nojs', 'chrome', 'wayback', 'cover'];

// Tries each method in order from `from`; stops at the first clean image.
async function escalate(browser, entry, from = 'full') {
  const r = await Promise.race([escalateInner(browser, entry, from), new Promise((res) => setTimeout(() => res({ fail: 'item hard timeout (240s)' }), 240000))]);
  return r;
}
async function escalateInner(browser, entry, from = 'full') {
  const reasons = [];
  const tid = tweetId(entry.url);
  if (tid && from === 'full') {
    const art = await xArticleShot(tid);
    if (art) return { buf: art, status: 'cover', method: 'xarticle' };
    const r = await xEmbedShot(browser, tid);
    if (r.buf) return { buf: r.buf, status: 'ok', method: 'xembed' };
    reasons.push(`xembed: ${r.fail}`);
  }
  if (/\.pdf(\?|#|$)/i.test(entry.url)) {
    const r = await pdfShot(entry.url);
    if (r.buf) return { buf: r.buf, status: 'ok', method: 'pdf' };
    reasons.push(`pdf: ${r.fail}`);
  }
  const drive = entry.url.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
  if (drive) {
    try {
      const r = await fetch(`https://drive.google.com/thumbnail?id=${drive[1]}&sz=w1280`, { signal: AbortSignal.timeout(20000) });
      const buf = Buffer.from(await r.arrayBuffer());
      if (r.ok && /image/.test(r.headers.get('content-type') || '') && !(await isBlank(buf))) {
        return { buf: await toWebp(buf, 1280, 800, 72), status: 'ok', method: 'drive' };
      }
    } catch {}
  }
  for (const method of ORDER.slice(ORDER.indexOf(from))) {
    let r;
    if (method === 'chrome') {
      const cb = await getChrome();
      if (!cb) { reasons.push('chrome: unavailable'); continue; }
      r = await webShot(cb, entry.url, 'early', true);
      if (!r.buf) { const r2 = await webShot(cb, entry.url, 'full', true); r = r2.buf ? r2 : r; }
    } else if (method === 'wayback') {
      const snap = await waybackSnapshot(entry.url);
      if (!snap) { reasons.push('wayback: no snapshot'); continue; }
      r = await webShot(browser, snap.replace(/\/web\/(\d+)\//, '/web/$1if_/'), 'early');
    } else if (method === 'cover') {
      const c = await coverImage(entry.url);
      if (c) return { buf: await composeCover(c.buf, entry.title || c.ogTitle || hostOf(entry.url), hostOf(entry.url)), status: 'cover', method };
      reasons.push('cover: no og:image');
      continue;
    } else {
      r = await webShot(browser, entry.url, method);
    }
    if (r.buf) return { buf: r.buf, status: 'ok', method };
    reasons.push(`${method}: ${r.fail}`);
  }
  return { fail: reasons.join(' | ') };
}

async function loadManifest() {
  try { return JSON.parse(await fs.readFile(MANIFEST, 'utf8')); } catch { return {}; }
}
async function saveManifest(m) {
  const sorted = Object.fromEntries(Object.keys(m).sort().map((k) => [k, m[k]]));
  const tmp = `${MANIFEST}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(sorted, null, 2) + '\n');
  await fs.rename(tmp, MANIFEST);
}

async function main() {
  await fs.mkdir(OVERRIDE, { recursive: true });
  const manifest = await loadManifest();
  const entries = await fetchEntries();
  console.log(`Fetched ${entries.length} entries`);

  const now = Date.now();
  const todo = [];
  for (const e of entries) {
    const id = String(e.id);
    if (!/^\d+$/.test(id)) continue; // ids become file names
    e.url = safeHttp(e.url);
    const forced = IDS && IDS.includes(id);
    if (IDS && !forced) continue;
    const ov = await findOverride(id);
    const m = manifest[id];
    const fileOk = await exists(path.join(OUT, `${id}.webp`));
    if (ov) {
      if (forced || !m || m.status !== 'ok' || !fileOk || m.reason !== 'override' || m.src !== (await fileHash(ov))) todo.push({ e, ov });
      continue;
    }
    if (forced) { todo.push({ e }); continue; }
    if (m && (m.status === 'ok' || m.status === 'youtube' || m.status === 'cover') && fileOk) continue;
    if (m && m.status === 'fallback' && now - Date.parse(m.capturedAt) < RETRY_MS) continue;
    todo.push({ e });
  }
  // Deleted entries: drop the manifest row and the image, so a removed item is not
  // left public in the repo. Overrides stay. Skip this if the fetch looks wrong.
  const live = new Set(entries.map((e) => String(e.id)));
  const gone = Object.keys(manifest).filter((k) => !live.has(k));
  if (entries.length && gone.length <= Math.max(10, entries.length * 0.1)) {
    for (const k of gone) {
      delete manifest[k];
      if (/^\d+$/.test(k)) await fs.rm(path.join(OUT, `${k}.webp`), { force: true });
    }
  } else if (gone.length) {
    console.log(`Not pruning ${gone.length} rows: too many at once, check the fetch`);
  }

  const queue = todo.slice(0, LIMIT);
  console.log(`To capture: ${queue.length} (of ${todo.length} pending)`);
  if (!queue.length) { await saveManifest(manifest); return; }

  const browser = await chromium.launch({ headless: true, args: ['--mute-audio', '--autoplay-policy=user-gesture-required'] });
  let done = 0;
  const counts = { ok: 0, youtube: 0, cover: 0, fallback: 0 };
  let saveChain = Promise.resolve();
  const persist = () => (saveChain = saveChain.then(() => saveManifest(manifest)));

  async function work({ e, ov }) {
    const id = String(e.id);
    const host = hostOf(e.url);
    const rec = { status: 'fallback', file: null, host, capturedAt: new Date().toISOString() };
    try {
      if (ov) {
        const buf = await toWebp(await fs.readFile(ov), 1280, 800, 70);
        await fs.writeFile(path.join(OUT, `${id}.webp`), buf);
        Object.assign(rec, { status: 'ok', file: `${id}.webp`, reason: 'override', src: await fileHash(ov) });
      } else if (!e.url) {
        rec.reason = 'no url';
      } else {
        const yt = youtubeId(e.url);
        if (yt) {
          const buf = await youtubeShot(yt);
          if (buf) { await fs.writeFile(path.join(OUT, `${id}.webp`), buf); Object.assign(rec, { status: 'youtube', file: `${id}.webp` }); }
          else {
            const r = await escalate(browser, e, FROM);
            if (r.buf) { await fs.writeFile(path.join(OUT, `${id}.webp`), r.buf); Object.assign(rec, { status: r.status, file: `${id}.webp`, method: r.method }); }
            else rec.reason = `youtube thumbnail missing | ${r.fail}`;
          }
        } else {
          const r = await escalate(browser, e, FROM);
          if (r.buf) { await fs.writeFile(path.join(OUT, `${id}.webp`), r.buf); Object.assign(rec, { status: r.status, file: `${id}.webp`, method: r.method }); }
          else rec.reason = r.fail;
        }
      }
    } catch (err) {
      rec.reason = `error: ${err.message.slice(0, 120)}`;
    }
    if (rec.status === 'fallback') await fs.rm(path.join(OUT, `${id}.webp`), { force: true });
    manifest[id] = rec;
    counts[rec.status]++;
    done++;
    console.log(`[${done}/${queue.length}] ${id} ${rec.status} ${host}${rec.reason && rec.reason !== 'override' ? ' - ' + rec.reason : ''}`);
    await persist();
  }

  let next = 0;
  await Promise.all(Array.from({ length: CONC }, async () => {
    while (next < queue.length) await work(queue[next++]);
  }));
  const quiet = (p) => Promise.race([Promise.resolve(p).catch(() => {}), new Promise((r) => setTimeout(r, 8000))]);
  await saveChain;
  await quiet(browser.close());
  if (chromeBrowser) await quiet(chromeBrowser.close());
  console.log(`Done. ok=${counts.ok} youtube=${counts.youtube} cover=${counts.cover} fallback=${counts.fallback}`);
}

// An override is re-converted only when its bytes change. File times are no use here:
// a fresh git checkout gives every file a new time.
async function fileHash(p) {
  return createHash('sha1').update(await fs.readFile(p)).digest('hex').slice(0, 16);
}

// Whole-run watchdog: never hang the nightly job.
const WATCHDOG_MS = parseInt(process.env.SHOTS_WATCHDOG_MIN || '25', 10) * 60 * 1000;
setTimeout(() => { console.error('Watchdog: run exceeded limit, exiting (progress is saved)'); process.exit(0); }, WATCHDOG_MS).unref();
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
