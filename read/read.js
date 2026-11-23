// "Everything I read in 2026". All text from the database goes in with textContent.

const SUPABASE_URL = 'https://ptoykobcidzgewmtiomp.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB0b3lrb2JjaWR6Z2V3bXRpb21wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk1ODQ0MDYsImV4cCI6MjA4NTE2MDQwNn0.7kP4Dk4paoIzGMfwYmswlyrQhSTSS-3qVMEPjrU0HvE';
const BATCH = 20;
const FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const $ = (id) => document.getElementById(id);
const feed = $('feed');
const statusEl = $('status');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isDesktop = () => window.matchMedia('(min-width: 900px)').matches;

let supabaseClient = null;
let manifest = null;
let all = []; // every entry, date desc, with slug
let list = []; // entries after filter
let rendered = 0;
let activeId = null;
let ticking = false;

// ---------- helpers ----------

function safeUrl(u) {
    try {
        const x = new URL(String(u || '').trim());
        return x.protocol === 'http:' || x.protocol === 'https:' ? x.href : null;
    } catch (e) { return null; }
}
function hostOf(u) {
    try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; }
}
function normCat(c) {
    c = String(c || '').toLowerCase();
    return c === 'video' || c === 'podcast' ? c : 'article';
}
function fmtDate(d) {
    const [y, m, day] = String(d).slice(0, 10).split('-').map(Number);
    return `${day} ${MONTHS[m - 1] || ''} ${y}`;
}
function slugOf(title) {
    return String(title || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9\s-]/g, ' ')
        .split(/[\s-]+/).filter(Boolean).slice(0, 6).join('-');
}
function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
}
function entryById(id) { return all.find((e) => e.id === id); }
function itemEl(id) { return feed.querySelector(`[data-id="${id}"]`); }

// ---------- data ----------

async function loadEntries() {
    const rows = [];
    // Page through in case the table grows past the API row limit
    for (let from = 0; ; from += 1000) {
        const { data, error } = await supabaseClient
            .from('content_entries')
            .select('id,date,title,url,category,thoughts')
            .order('date', { ascending: false })
            .order('id', { ascending: false })
            .range(from, from + 999);
        if (error) throw error;
        rows.push(...data);
        if (data.length < 1000) break;
    }
    const seen = new Set();
    return rows.map((r) => {
        const date = String(r.date || '').slice(0, 10);
        let slug = `${date}-${slugOf(r.title)}`.replace(/-$/, '');
        if (seen.has(slug)) slug += `-${r.id}`;
        seen.add(slug);
        const url = safeUrl(r.url);
        return {
            id: r.id, date, title: String(r.title || 'Untitled'), url,
            host: url ? hostOf(url) : '', cat: normCat(r.category),
            thoughts: String(r.thoughts || '').trim(), slug,
        };
    });
}

async function loadManifest() {
    try {
        const r = await fetch('shots/manifest.json', { cache: 'no-cache' });
        if (!r.ok) return null;
        const j = await r.json();
        return j && typeof j === 'object' ? j : null;
    } catch (e) { return null; }
}

// ---------- rendering ----------

function buildShot(e) {
    const m = manifest && manifest[e.id];
    const hasImg = m && (m.status === 'ok' || m.status === 'cover' || m.status === 'youtube') && m.file && /^[\w.-]+\.webp$/.test(m.file);
    const box = el('div', 'shot' + (m && m.status === 'youtube' ? ' is-video' : ''));
    const fallback = () => {
        box.className = 'shot';
        box.replaceChildren();
        const f = el('div', `fallback cat-${e.cat}`);
        f.append(el('div', 'fallback-title', e.title), el('div', 'fallback-host', e.host || e.cat));
        box.append(f);
    };
    if (hasImg) {
        const img = document.createElement('img');
        img.src = `shots/${m.file}`;
        img.alt = `Screenshot of ${e.title}`;
        img.loading = 'lazy';
        img.decoding = 'async';
        img.width = 1280;
        img.height = m.status === 'youtube' ? 720 : 800;
        img.addEventListener('error', fallback);
        img.addEventListener('load', () => img.classList.add('is-loaded'));
        box.append(img);
        if (img.complete && img.naturalWidth) img.classList.add('is-loaded');
    } else {
        fallback();
    }
    return box;
}

// Small static line icon
function icon(d) {
    const ns = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('width', '18');
    s.setAttribute('height', '18');
    s.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', d);
    p.setAttribute('fill', 'none');
    p.setAttribute('stroke', 'currentColor');
    p.setAttribute('stroke-width', '2');
    p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('stroke-linejoin', 'round');
    s.append(p);
    return s;
}

function buildItem(e) {
    const li = el('li', 'item');
    li.dataset.id = e.id;
    li.id = e.slug;
    const frame = el('div', 'frame');
    const bar = el('div', 'frame-bar');
    bar.append(document.createElement('i'), document.createElement('i'), document.createElement('i'), el('span', 'frame-url', e.host));
    bar.setAttribute('aria-hidden', 'true');
    let shot = buildShot(e);
    if (e.url) {
        const a = el('a', 'shot-link');
        a.href = e.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.setAttribute('aria-label', `Open ${e.title} in a new tab`);
        a.append(shot);
        shot = a;
    }
    frame.append(bar, shot);

    // Phone only: meta, title and note above the screenshot, action row below
    const head = el('div', 'card-head');
    const meta = el('div', 'card-meta');
    meta.append(el('span', null, `${fmtDate(e.date)} \u00b7 `), el('span', 'card-cat', e.cat), el('span', null, e.host ? ` \u00b7 ${e.host}` : ''));
    const h = el('h2', 'card-title');
    if (e.url) {
        const a = el('a', null, e.title);
        a.href = e.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        h.append(a);
    } else {
        h.textContent = e.title;
    }
    head.append(meta, h);
    if (e.thoughts) head.append(el('p', 'card-thoughts', e.thoughts));

    const actions = el('div', 'card-actions');
    if (e.url) {
        const open = el('a', 'act', null);
        open.href = e.url; open.target = '_blank'; open.rel = 'noopener noreferrer';
        open.setAttribute('aria-label', `Open ${e.title} in a new tab`);
        open.append(icon('M7 17L17 7M8 7h9v9'), el('span', null, 'Open'));
        actions.append(open);
    }
    const copy = el('button', 'act');
    copy.type = 'button';
    copy.setAttribute('aria-label', `Copy link to ${e.title}`);
    copy.append(icon('M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'), el('span', null, 'Copy link'));
    copy.addEventListener('click', () => copyLink(e, copy.querySelector('span')));
    actions.append(copy);

    li.append(head, frame, actions);
    return li;
}

function renderMore() {
    if (rendered >= list.length) return false;
    const frag = document.createDocumentFragment();
    const end = Math.min(rendered + BATCH, list.length);
    for (let i = rendered; i < end; i++) {
        const li = buildItem(list[i]);
        frag.append(li);
    }
    feed.append(frag);
    rendered = end;
    return true;
}

function renderUntil(id) {
    const idx = list.findIndex((e) => e.id === id);
    if (idx < 0) return false;
    while (rendered <= idx && renderMore());
    return true;
}


// ---------- active item, panel, hash ----------

// Pick the item that covers a reading line: the centre on desktop, a third of the
// way down on the phone (items snap to the top there). Runs once per frame.
function pickActive() {
    ticking = false;
    const mid = isDesktop() ? (window.innerHeight + barHeight()) / 2 : window.innerHeight / 3;
    let best = null, bestD = Infinity;
    for (const li of feed.children) {
        const r = li.getBoundingClientRect();
        if (r.bottom < -200) continue;
        if (r.top > window.innerHeight + 200) break;
        const d = r.top <= mid && r.bottom >= mid ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid));
        if (d < bestD) { bestD = d; best = li; }
    }
    if (best) setActive(Number(best.dataset.id));
    // Safety net for very fast scrolling: keep the end far away
    if ($('sentinel').getBoundingClientRect().top < window.innerHeight + 1500) renderMore();
}
// Phone: hide the header on scroll down, show it on scroll up. Month pill shows while scrolling.
let lastY = 0;
let pillTimer = 0;
function onScrollUi() {
    if (isDesktop()) return;
    const y = window.scrollY;
    const dy = y - lastY;
    const bar = $('topbar');
    if (y < 48 || dy < -6) bar.classList.remove('is-hidden');
    else if (dy > 6) bar.classList.add('is-hidden');
    if (Math.abs(dy) > 6 || y < 48) lastY = y;
    const pill = $('monthPill');
    pill.classList.toggle('is-shown', y > 48);
    pill.classList.toggle('is-top', bar.classList.contains('is-hidden'));
    clearTimeout(pillTimer);
    pillTimer = setTimeout(() => pill.classList.remove('is-shown'), 1200);
}

function requestPick() {
    if (!ticking) { ticking = true; requestAnimationFrame(pickActive); }
}
function barHeight() { return $('topbar').offsetHeight; }

// Write the hash only when scrolling stops. In Chrome, replaceState during a
// smooth scroll cancels the scroll, so j/k and Page Down would stop early.
let hashTimer = 0;
function writeHashSoon() {
    clearTimeout(hashTimer);
    const y = window.scrollY;
    hashTimer = setTimeout(() => {
        if (window.scrollY !== y) { writeHashSoon(); return; } // still moving
        const e = entryById(activeId);
        if (!e || location.hash === `#${e.slug}`) return;
        try { history.replaceState(null, '', `#${e.slug}`); } catch (err) { /* ignore */ }
    }, 250);
}

function setActive(id) {
    if (id === activeId) return;
    activeId = id;
    const prev = feed.querySelector('.item.is-active');
    if (prev) prev.classList.remove('is-active');
    const li = itemEl(id);
    if (li) li.classList.add('is-active');
    const e = entryById(id);
    if (!e) return;
    updatePanel(e);
}

// The text changes at once. The fade only plays after, so it never delays anything.
function updatePanel(e) {
    const [y, m] = e.date.split('-').map(Number);
    const monthText = `Read in ${FULL[m - 1] || ''} ${y}`;
    $('pMonth').textContent = monthText;
    $('monthPill').textContent = monthText;
    $('pDate').textContent = fmtDate(e.date);
    $('pCat').textContent = e.cat;
    $('pTitle').textContent = e.title;
    $('pHost').textContent = e.host;
    $('pThoughts').textContent = e.thoughts;
    const open = $('pOpen');
    if (e.url) { open.href = e.url; open.hidden = false; } else { open.removeAttribute('href'); open.hidden = true; }
    if (!reduceMotion) {
        const inner = $('panelInner');
        inner.classList.remove('is-fading');
        void inner.offsetWidth;
        inner.classList.add('is-fading');
    }
}

function scrollToItem(id, smooth) {
    if (!renderUntil(id)) return;
    const li = itemEl(id);
    if (!li) return;
    const block = isDesktop() ? 'center' : 'start';
    li.scrollIntoView({ block, behavior: smooth && !reduceMotion ? 'smooth' : 'instant' });
    setActive(id);
    writeHashSoon();
}

function move(delta) {
    const cur = list.findIndex((e) => e.id === activeId);
    const next = Math.max(0, Math.min(list.length - 1, (cur < 0 ? 0 : cur) + delta));
    if (next === cur) return;
    scrollToItem(list[next].id, true);
}

// ---------- copy link ----------

async function copyLink(e, label) {
    if (!e) return;
    const url = `${location.origin}${location.pathname}#${e.slug}`;
    const orig = label.textContent;
    try {
        await navigator.clipboard.writeText(url);
        label.textContent = 'Copied';
    } catch (err) {
        label.textContent = 'Copy failed';
        window.prompt('Copy this link', url);
    }
    setTimeout(() => { label.textContent = orig; }, 1500);
}

// ---------- start ----------

function setHeaderHeight() {
    const bar = $('topbar');
    document.documentElement.style.setProperty('--bar-h', `${bar.offsetHeight}px`);
}

// Fisher-Yates shuffle, in place
function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

async function init() {
    setHeaderHeight();
    window.addEventListener('resize', () => { setHeaderHeight(); requestPick(); });
    if (!window.supabase) { statusEl.textContent = 'Could not load. Try again later.'; return; }
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    try {
        const [entries, man] = await Promise.all([loadEntries(), loadManifest()]);
        all = entries; manifest = man;
    } catch (err) {
        console.warn('Load failed', err);
        statusEl.textContent = 'Could not load the list. Try again later.';
        return;
    }
    $('pCopy').addEventListener('click', () => copyLink(entryById(activeId), $('pCopy')));

    // Show the items in a new random order on each visit. A shared link
    // (#slug) still opens on its item, which goes first.
    shuffle(all);
    let linked = '';
    try { linked = decodeURIComponent(location.hash.slice(1)); } catch (err) { linked = ''; }
    const li = linked ? all.findIndex((x) => x.slug === linked) : -1;
    if (li > 0) all.unshift(all.splice(li, 1)[0]);

    list = all;
    $('count').textContent = `${list.length} item${list.length === 1 ? '' : 's'}`;
    statusEl.textContent = list.length ? '' : 'Nothing here yet.';
    $('panel').hidden = !list.length;
    renderMore();
    if (list.length) setActive(list[0].id);
    setHeaderHeight();

    window.addEventListener('scroll', requestPick, { passive: true });
    window.addEventListener('scroll', onScrollUi, { passive: true });
    window.addEventListener('scroll', writeHashSoon, { passive: true });

    // Load more near the bottom
    new IntersectionObserver((en) => { if (en[0].isIntersecting) { renderMore(); requestPick(); } }, { rootMargin: '1500px 0px' })
        .observe($('sentinel'));

    // Hash link, on load and when someone edits the hash by hand
    const goToHash = () => {
        let hash = '';
        try { hash = decodeURIComponent(location.hash.slice(1)); } catch (err) { return; }
        const e = hash && all.find((x) => x.slug === hash);
        if (e && e.id !== activeId) requestAnimationFrame(() => scrollToItem(e.id, false));
        return e;
    };
    // On first load, fonts and the browser's own hash jump can move the item a
    // little after we scroll. Snap back to it until the reader touches the page.
    const first = goToHash();
    if (first) {
        let touched = false;
        const stop = () => { touched = true; };
        for (const t of ['wheel', 'touchstart', 'keydown', 'mousedown']) window.addEventListener(t, stop, { once: true, passive: true });
        const snap = () => { if (!touched) scrollToItem(first.id, false); };
        if (document.fonts) document.fonts.ready.then(snap);
        window.addEventListener('load', snap, { once: true });
        setTimeout(snap, 400);
        setTimeout(snap, 1200);
    }
    window.addEventListener('hashchange', goToHash);

    document.addEventListener('keydown', (ev) => {
        if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
        const t = ev.target;
        if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
        if (ev.key === 'j' || ev.key === 'ArrowDown') { ev.preventDefault(); move(1); }
        else if (ev.key === 'k' || ev.key === 'ArrowUp') { ev.preventDefault(); move(-1); }
    });
}

init();
