/**
 * Hand-drawn stickers, anywhere on the page.
 * Click any empty spot and a small sticker of something Shraddha loves pops in
 * where you clicked. Each sticker is the inside of a 100x100 SVG. A shared
 * wobble filter roughens the lines so they look drawn by hand, and CSS adds
 * the white die-cut edge and the shadow.
 * The drawings were picked from the options in sticker-options/.
 */
(function () {
    const INK = '#3b2f2a';

    // Each thing Shraddha loves, with one or more drawings.
    const ART = {
        "sunlight": [
                "<circle cx=\"50\" cy=\"50\" r=\"44\" fill=\"#FFF1C9\" stroke=\"none\"/><path d=\"M77.0 50.0 Q80.8 52.4 84.5 50.0 T92.0 50.0\" fill=\"none\" stroke=\"#3b2f2a\" stroke-width=\"6.4\"/><path d=\"M77.0 50.0 Q80.8 52.4 84.5 50.0 T92.0 50.0\" fill=\"none\" stroke=\"#FFB14A\" stroke-width=\"3\"/><path d=\"M69.1 69.1 Q70.0 73.4 74.4 74.4 T79.7 79.7\" fill=\"none\" stroke=\"#3b2f2a\" stroke-width=\"6.4\"/><path d=\"M69.1 69.1 Q70.0 73.4 74.4 74.4 T79.7 79.7\" fill=\"none\" stroke=\"#FFB14A\" stroke-width=\"3\"/><path d=\"M50.0 77.0 Q47.6 80.8 50.0 84.5 T50.0 92.0\" fill=\"none\" stroke=\"#3b2f2a\" stroke-width=\"6.4\"/><path d=\"M50.0 77.0 Q47.6 80.8 50.0 84.5 T50.0 92.0\" fill=\"none\" stroke=\"#FFB14A\" stroke-width=\"3\"/><path d=\"M30.9 69.1 Q26.6 70.0 25.6 74.4 T20.3 79.7\" fill=\"none\" stroke=\"#3b2f2a\" stroke-width=\"6.4\"/><path d=\"M30.9 69.1 Q26.6 70.0 25.6 74.4 T20.3 79.7\" fill=\"none\" stroke=\"#FFB14A\" stroke-width=\"3\"/><path d=\"M23.0 50.0 Q19.3 47.6 15.5 50.0 T8.0 50.0\" fill=\"none\" stroke=\"#3b2f2a\" stroke-width=\"6.4\"/><path d=\"M23.0 50.0 Q19.3 47.6 15.5 50.0 T8.0 50.0\" fill=\"none\" stroke=\"#FFB14A\" stroke-width=\"3\"/><path d=\"M30.9 30.9 Q30.0 26.6 25.6 25.6 T20.3 20.3\" fill=\"none\" stroke=\"#3b2f2a\" stroke-width=\"6.4\"/><path d=\"M30.9 30.9 Q30.0 26.6 25.6 25.6 T20.3 20.3\" fill=\"none\" stroke=\"#FFB14A\" stroke-width=\"3\"/><path d=\"M50.0 23.0 Q52.4 19.3 50.0 15.5 T50.0 8.0\" fill=\"none\" stroke=\"#3b2f2a\" stroke-width=\"6.4\"/><path d=\"M50.0 23.0 Q52.4 19.3 50.0 15.5 T50.0 8.0\" fill=\"none\" stroke=\"#FFB14A\" stroke-width=\"3\"/><path d=\"M69.1 30.9 Q73.4 30.0 74.4 25.6 T79.7 20.3\" fill=\"none\" stroke=\"#3b2f2a\" stroke-width=\"6.4\"/><path d=\"M69.1 30.9 Q73.4 30.0 74.4 25.6 T79.7 20.3\" fill=\"none\" stroke=\"#FFB14A\" stroke-width=\"3\"/><path d=\"M75.9 60.7 L82.3 63.4\" fill=\"none\" stroke=\"#3b2f2a\" stroke-width=\"6.4\"/><path d=\"M75.9 60.7 L82.3 63.4\" fill=\"none\" stroke=\"#FFB14A\" stroke-width=\"3\"/><path d=\"M60.7 75.9 L63.4 82.3\" fill=\"none\" stroke=\"#3b2f2a\" stroke-width=\"6.4\"/><path d=\"M60.7 75.9 L63.4 82.3\" fill=\"none\" stroke=\"#FFB14A\" stroke-width=\"3\"/><path d=\"M39.3 75.9 L36.6 82.3\" fill=\"none\" stroke=\"#3b2f2a\" stroke-width=\"6.4\"/><path d=\"M39.3 75.9 L36.6 82.3\" fill=\"none\" stroke=\"#FFB14A\" stroke-width=\"3\"/><path d=\"M24.1 60.7 L17.7 63.4\" fill=\"none\" stroke=\"#3b2f2a\" stroke-width=\"6.4\"/><path d=\"M24.1 60.7 L17.7 63.4\" fill=\"none\" stroke=\"#FFB14A\" stroke-width=\"3\"/><path d=\"M24.1 39.3 L17.7 36.6\" fill=\"none\" stroke=\"#3b2f2a\" stroke-width=\"6.4\"/><path d=\"M24.1 39.3 L17.7 36.6\" fill=\"none\" stroke=\"#FFB14A\" stroke-width=\"3\"/><path d=\"M39.3 24.1 L36.6 17.7\" fill=\"none\" stroke=\"#3b2f2a\" stroke-width=\"6.4\"/><path d=\"M39.3 24.1 L36.6 17.7\" fill=\"none\" stroke=\"#FFB14A\" stroke-width=\"3\"/><path d=\"M60.7 24.1 L63.4 17.7\" fill=\"none\" stroke=\"#3b2f2a\" stroke-width=\"6.4\"/><path d=\"M60.7 24.1 L63.4 17.7\" fill=\"none\" stroke=\"#FFB14A\" stroke-width=\"3\"/><path d=\"M75.9 39.3 L82.3 36.6\" fill=\"none\" stroke=\"#3b2f2a\" stroke-width=\"6.4\"/><path d=\"M75.9 39.3 L82.3 36.6\" fill=\"none\" stroke=\"#FFB14A\" stroke-width=\"3\"/><circle cx=\"50\" cy=\"50\" r=\"21\" fill=\"#FFD45C\"/><circle cx=\"50\" cy=\"50\" r=\"13.9\" fill=\"#FFEB78\" stroke=\"none\"/><path d=\"M37.0 48.3 A13.0 13.0 0 0 1 47.9 37.4\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"2\"/>"
        ],
        "coffee": [
                "<path d=\"M27 22 L33 89 Q34 94 39 94 L61 94 Q66 94 67 89 L73 22Z\" fill=\"#EAF3FF\"/>\n<path d=\"M29.6 34 L35 89 Q35.6 91.4 39 91.4 L61 91.4 Q64.4 91.4 65 89 L70.4 34Z\" fill=\"#F1DDBF\" stroke=\"none\"/>\n<path d=\"M30.6 46 Q40 41 50 47 Q60 53 69.4 46 L68.6 55 Q59 61 50 55 Q40 49 31.4 55Z\" fill=\"#FFF6E6\" stroke=\"none\" opacity=\".9\"/>\n<path d=\"M32.2 60 Q41 54 50 61 Q60 68 68 61 L66.8 74 Q58 80 50 72 Q41 66 33.4 73Z\" fill=\"#C98F5E\" stroke=\"none\" opacity=\".85\"/>\n<path d=\"M34 77 L35 89 Q35.6 91.4 39 91.4 L61 91.4 Q64.4 91.4 65 89 L66 78 Q58 84 50 79 Q42 74 34 77Z\" fill=\"#A8724A\" stroke=\"none\" opacity=\".8\"/>\n<path d=\"M66 4 L56 60\" stroke=\"#3b2f2a\" stroke-width=\"7.4\"/><path d=\"M66 4 L56 60\" stroke=\"#F7A8B8\" stroke-width=\"4\"/>\n<g transform=\"rotate(14 40.5 34.5)\"><rect x=\"33\" y=\"27\" width=\"15\" height=\"15\" rx=\"3.5999999999999996\" fill=\"#FFFFFF\" fill-opacity=\".8\" stroke-width=\"1.6\"/><path d=\"M36.75 36.3 L36.75 31.5 L40.5 31.5\" fill=\"none\" stroke=\"#BFDBFF\" stroke-width=\"1.4\"/></g><g transform=\"rotate(-10 55 38)\"><rect x=\"48\" y=\"31\" width=\"14\" height=\"14\" rx=\"3.36\" fill=\"#FFFFFF\" fill-opacity=\".8\" stroke-width=\"1.6\"/><path d=\"M51.5 39.68 L51.5 35.2 L55 35.2\" fill=\"none\" stroke=\"#BFDBFF\" stroke-width=\"1.4\"/></g>\n<path d=\"M31.5 40 L34 70\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"2.2\" opacity=\".9\"/>\n<path d=\"M27 22 L33 89 Q34 94 39 94 L61 94 Q66 94 67 89 L73 22\" fill=\"none\"/>\n<path d=\"M27 22 L73 22\" fill=\"none\" stroke-width=\"2\"/>"
        ],
        "reading": [
                "\n      <rect x=\"4\" y=\"80\" width=\"92\" height=\"9\" rx=\"4.5\" fill=\"#FFE7C2\"/>\n      <path d=\"M7 84.5 H93\" stroke=\"#F3C98E\" stroke-width=\"1.4\" stroke-dasharray=\"3 3\"/>\n      <path d=\"M24 74 Q17 72 18 64 Q19 60 20 57\" fill=\"none\" stroke=\"#3b2f2a\" stroke-width=\"6.199999999999999\"/><path d=\"M24 74 Q17 72 18 64 Q19 60 20 57\" fill=\"none\" stroke=\"#EBB894\" stroke-width=\"2.8\"/>\n      <path d=\"M27 74 Q22 70 24 64 Q25 61 27 58\" fill=\"none\" stroke=\"#3b2f2a\" stroke-width=\"6.199999999999999\"/><path d=\"M27 74 Q22 70 24 64 Q25 61 27 58\" fill=\"none\" stroke=\"#EBB894\" stroke-width=\"2.8\"/>\n      \n        <g transform=\"translate(20 57) rotate(-14) scale(.85)\">\n          <path d=\"M-3.2 1 Q-3.8 -5 0 -10 Q3.8 -5 3.2 1 Q0 2.4 -3.2 1Z\" fill=\"#F7A8B8\" stroke-width=\"1.6\"/>\n          <path d=\"M-2 -1.6 Q0 -3 2 -1.6\" fill=\"none\" stroke-width=\"1.1\"/>\n          <circle cx=\"0\" cy=\"-3.4\" r=\"1.2\" fill=\"#FFFFFF\" stroke-width=\".9\"/>\n        </g>\n        <g transform=\"translate(27 58) rotate(22) scale(.85)\">\n          <path d=\"M-3.2 1 Q-3.8 -5 0 -10 Q3.8 -5 3.2 1 Q0 2.4 -3.2 1Z\" fill=\"#F7A8B8\" stroke-width=\"1.6\"/>\n          <path d=\"M-2 -1.6 Q0 -3 2 -1.6\" fill=\"none\" stroke-width=\"1.1\"/>\n          <circle cx=\"0\" cy=\"-3.4\" r=\"1.2\" fill=\"#FFFFFF\" stroke-width=\".9\"/>\n        </g>\n      <path d=\"M16 80 Q16 66 30 66 L50 66 Q58 66 60 74 L60 80Z\" fill=\"#8CBEFF\"/>\n      <circle cx=\"54\" cy=\"33\" r=\"7\" fill=\"#3E2A20\"/>\n      <circle cx=\"56\" cy=\"51\" r=\"14\" fill=\"#EBB894\"/>\n      <path d=\"M42 53 Q39 36 56 36 Q72 36 70 51 Q66 43 58 43 Q49 44 42 53Z\" fill=\"#3E2A20\"/>\n      <path d=\"M55 53 q2.6 2.4 5.2 0 M62.6 52 q2.4 2.2 4.8 0\" fill=\"none\" stroke-width=\"1.8\"/>\n      <circle cx=\"66\" cy=\"58\" r=\"2.4\" fill=\"#F7A8B8\" stroke=\"none\" opacity=\".85\"/>\n      <path d=\"M46 79 L50 64\" fill=\"none\" stroke=\"#3b2f2a\" stroke-width=\"8\"/><path d=\"M46 79 L50 64\" fill=\"none\" stroke=\"#EBB894\" stroke-width=\"4.6\"/>\n      <path d=\"M64 81 L63 55 Q72 50 81 53 Q90 49 98 53 L97 81Z\" fill=\"#F7A8B8\"/>\n      <path d=\"M81 80 L81 56 Q73 53 66 57 L67 80Z\" fill=\"#FFF6E6\"/>\n      <path d=\"M81 80 L81 56 Q88 52 95 56 L94 80Z\" fill=\"#FFF6E6\"/>\n      <path d=\"M69 62 Q74 60 78 61 M69 67 Q74 65 78 66 M69 72 Q74 70 78 71 M84 61 Q88 59 92 60 M84 66 Q88 64 92 65 M84 71 Q88 69 92 70\" fill=\"none\" stroke=\"#CDBFAD\" stroke-width=\"1.4\"/>\n      <path d=\"M62 79 Q66 74 68 70\" fill=\"none\" stroke=\"#3b2f2a\" stroke-width=\"7\"/><path d=\"M62 79 Q66 74 68 70\" fill=\"none\" stroke=\"#EBB894\" stroke-width=\"3.6\"/>"
        ],
        "walking": [
                "<g transform=\"translate(20 18) rotate(-18)\"><rect x=\"-2\" y=\"0\" width=\"4.2\" height=\"15\" rx=\"2.1\" fill=\"#FFFFFF\" stroke-width=\"1.8\"/><path d=\"M-5.6 -1 Q-5.6 -7.5 0.5 -7.5 Q6 -7.5 6 -2 Q6 3 0.5 3 Q-5.6 3 -5.6 -1Z\" fill=\"#FFFFFF\" stroke-width=\"1.8\"/><circle cx=\"-1.6\" cy=\"-2.6\" r=\"1.4\" fill=\"#3b2f2a\" stroke=\"none\"/></g><g transform=\"translate(33 14) rotate(14)\"><rect x=\"-2\" y=\"0\" width=\"4.2\" height=\"15\" rx=\"2.1\" fill=\"#FFFFFF\" stroke-width=\"1.8\"/><path d=\"M-5.6 -1 Q-5.6 -7.5 0.5 -7.5 Q6 -7.5 6 -2 Q6 3 0.5 3 Q-5.6 3 -5.6 -1Z\" fill=\"#FFFFFF\" stroke-width=\"1.8\"/><circle cx=\"-1.6\" cy=\"-2.6\" r=\"1.4\" fill=\"#3b2f2a\" stroke=\"none\"/></g><g transform=\"translate(52 0) scale(.46)\"><path d=\"M37 6 L63 6 L61 24 L39 24Z\" fill=\"#C8A0FF\"/><path d=\"M39 76 L61 76 L63 94 L37 94Z\" fill=\"#C8A0FF\"/><rect x=\"24\" y=\"20\" width=\"52\" height=\"60\" rx=\"15\" fill=\"#D5D9DF\"/><rect x=\"74\" y=\"40\" width=\"5\" height=\"12\" rx=\"2\" fill=\"#D5D9DF\" stroke-width=\"1.8\"/><rect x=\"30\" y=\"26\" width=\"40\" height=\"48\" rx=\"11\" fill=\"#3b2f2a\"/><circle cx=\"50\" cy=\"50\" r=\"13\" fill=\"none\" stroke=\"#5a4a42\" stroke-width=\"5\"/><path d=\"M50 37 A13 13 0 1 1 38.7 56.5\" fill=\"none\" stroke=\"#F08A7A\" stroke-width=\"5\"/><circle cx=\"50\" cy=\"50\" r=\"6\" fill=\"none\" stroke=\"#5a4a42\" stroke-width=\"3.4\"/><path d=\"M50 44 A6 6 0 1 1 44.2 51.6\" fill=\"none\" stroke=\"#9CCB8A\" stroke-width=\"3.4\"/></g><g transform=\"translate(6 49) rotate(-5 40 20)\"><path d=\"M2 25 L2 34 Q2 39.5 8 39.5 L78 39.5 Q84.5 39.5 84.5 33.5 L84.5 28 Q84.5 25 80.5 25Z\" fill=\"#FFFFFF\"/><path d=\"M5.5 30.5 H81\" fill=\"none\" stroke-width=\"1.1\" stroke-dasharray=\"2.2 2\"/><path d=\"M3 36 H83.5\" fill=\"none\" stroke-width=\"1.1\"/><path d=\"M3 25.5 Q1.5 11 8 6 L18 3 Q24 9.5 32 10 L46 10.5 Q64 11.5 76 18.5 Q82.5 22 81.5 25.5Z\" fill=\"#F7A8B8\"/><path d=\"M58 12.6 Q72 14.6 79 20.6 Q82.6 23.4 81.5 25.5 L61 25.5 Q57.4 19.6 58 12.6Z\" fill=\"#FBD3DC\" stroke-width=\"1.5\"/><circle cx=\"66\" cy=\"18\" r=\".9\" stroke=\"none\" fill=\"#3b2f2a\"/><circle cx=\"70\" cy=\"19.6\" r=\".9\" stroke=\"none\" fill=\"#3b2f2a\"/><circle cx=\"74\" cy=\"21.6\" r=\".9\" stroke=\"none\" fill=\"#3b2f2a\"/><circle cx=\"67\" cy=\"22.4\" r=\".9\" stroke=\"none\" fill=\"#3b2f2a\"/><circle cx=\"71.4\" cy=\"23.4\" r=\".9\" stroke=\"none\" fill=\"#3b2f2a\"/><path d=\"M3 25.5 Q1.5 11 8 6 L13.5 4.6 Q12 16 16 25.5Z\" fill=\"#E77A9A\" stroke-width=\"1.5\"/><path d=\"M18 25.5 Q24 19 36 18.5 Q46 18.2 54 21 Q50 25.5 44 25.5Z\" fill=\"#FBD3DC\" stroke-width=\"1.5\"/><path d=\"M27 9.6 Q40 11.6 54 12.6 L52.6 17.4 Q39 16.4 26 14.4Z\" fill=\"#FBD3DC\" stroke-width=\"1.5\"/><path d=\"M31 10.6 L35 15.6 M36 11.2 L40 16 M41 11.7 L45 16.4 M46 12 L50 16.8 M35 10.8 L31.6 15.2 M40 11.3 L36.6 15.7 M45 11.8 L41.6 16.1 M50 12.2 L46.6 16.5\" fill=\"none\" stroke-width=\"1.2\"/><path d=\"M8.6 6 Q13.5 2.6 18 3 Q16.6 7 11.6 8Z\" fill=\"#3b2f2a\" stroke-width=\"1.2\"/></g>"
        ],
        "flowers": [
                "<path d=\"M50 58 Q44 42 32 32 M50 58 Q55 40 66 30 M50 58 Q49 44 47 26 M50 58 Q62 50 76 50\" fill=\"none\" stroke=\"#5E9A50\" stroke-width=\"2.6\"/>\n<path d=\"M50 58 Q38 50 36 40 Q46 46 50 54Z\" fill=\"#9CCB8A\"/>\n<ellipse cx=\"74\" cy=\"49\" rx=\"2.4\" ry=\"4.2\" transform=\"rotate(70 74 49)\" fill=\"#9CCB8A\" stroke-width=\"1.4\"/><ellipse cx=\"70\" cy=\"47\" rx=\"2.4\" ry=\"4.2\" transform=\"rotate(60 70 47)\" fill=\"#9CCB8A\" stroke-width=\"1.4\"/><ellipse cx=\"78\" cy=\"47\" rx=\"2.4\" ry=\"4.2\" transform=\"rotate(80 78 47)\" fill=\"#9CCB8A\" stroke-width=\"1.4\"/>\n<circle cx=\"32.0\" cy=\"23.9\" r=\"6.5\" fill=\"#FFEB78\"/><circle cx=\"39.7\" cy=\"29.5\" r=\"6.5\" fill=\"#FFEB78\"/><circle cx=\"36.7\" cy=\"38.5\" r=\"6.5\" fill=\"#FFEB78\"/><circle cx=\"27.3\" cy=\"38.5\" r=\"6.5\" fill=\"#FFEB78\"/><circle cx=\"24.3\" cy=\"29.5\" r=\"6.5\" fill=\"#FFEB78\"/><circle cx=\"32\" cy=\"32\" r=\"4.2\" fill=\"#B07A4F\"/>\n<path transform=\"translate(66 30) rotate(14)\" d=\"M-8 0 Q-9.5 -12 -6.5 -17 L-3 -10 L0 -18 L3 -10 L6.5 -17 Q9.5 -12 8 0 Q0 6 -8 0Z\" fill=\"#F08A7A\"/>\n<ellipse cx=\"47\" cy=\"15.399999999999999\" rx=\"3.1\" ry=\"6.6\" fill=\"#FFFFFF\" stroke-width=\"1.8\" transform=\"rotate(0 47 22)\"/><ellipse cx=\"47\" cy=\"15.399999999999999\" rx=\"3.1\" ry=\"6.6\" fill=\"#FFFFFF\" stroke-width=\"1.8\" transform=\"rotate(40 47 22)\"/><ellipse cx=\"47\" cy=\"15.399999999999999\" rx=\"3.1\" ry=\"6.6\" fill=\"#FFFFFF\" stroke-width=\"1.8\" transform=\"rotate(80 47 22)\"/><ellipse cx=\"47\" cy=\"15.399999999999999\" rx=\"3.1\" ry=\"6.6\" fill=\"#FFFFFF\" stroke-width=\"1.8\" transform=\"rotate(120 47 22)\"/><ellipse cx=\"47\" cy=\"15.399999999999999\" rx=\"3.1\" ry=\"6.6\" fill=\"#FFFFFF\" stroke-width=\"1.8\" transform=\"rotate(160 47 22)\"/><ellipse cx=\"47\" cy=\"15.399999999999999\" rx=\"3.1\" ry=\"6.6\" fill=\"#FFFFFF\" stroke-width=\"1.8\" transform=\"rotate(200 47 22)\"/><ellipse cx=\"47\" cy=\"15.399999999999999\" rx=\"3.1\" ry=\"6.6\" fill=\"#FFFFFF\" stroke-width=\"1.8\" transform=\"rotate(240 47 22)\"/><ellipse cx=\"47\" cy=\"15.399999999999999\" rx=\"3.1\" ry=\"6.6\" fill=\"#FFFFFF\" stroke-width=\"1.8\" transform=\"rotate(280 47 22)\"/><ellipse cx=\"47\" cy=\"15.399999999999999\" rx=\"3.1\" ry=\"6.6\" fill=\"#FFFFFF\" stroke-width=\"1.8\" transform=\"rotate(320 47 22)\"/><circle cx=\"47\" cy=\"22\" r=\"3.8\" fill=\"#FFC94A\" stroke-width=\"1.8\"/>\n<ellipse cx=\"23\" cy=\"46\" rx=\"2.4\" ry=\"4.2\" transform=\"rotate(-30 23 46)\" fill=\"#C8A0FF\" stroke-width=\"1.4\"/><ellipse cx=\"20\" cy=\"41\" rx=\"2.4\" ry=\"4.2\" transform=\"rotate(-20 20 41)\" fill=\"#C8A0FF\" stroke-width=\"1.4\"/><ellipse cx=\"19\" cy=\"36\" rx=\"2.4\" ry=\"4.2\" transform=\"rotate(-10 19 36)\" fill=\"#C8A0FF\" stroke-width=\"1.4\"/>\n<path d=\"M50 58 Q36 50 24 48\" fill=\"none\" stroke=\"#5E9A50\" stroke-width=\"2.2\"/>\n<path d=\"M34 58 L34 86 Q34 90 38 90 L62 90 Q66 90 66 86 L66 58Z\" fill=\"#EAF3FF\"/>\n<path d=\"M50 60 V88 M44 62 L42 86 M56 62 L58 86\" stroke=\"#5E9A50\" stroke-width=\"2.2\"/>\n<path d=\"M36 72 Q50 75 64 72 L64 86 Q64 88 62 88 L38 88 Q36 88 36 86Z\" fill=\"#BFDBFF\" stroke=\"none\" opacity=\".7\"/>\n<rect x=\"32\" y=\"54\" width=\"36\" height=\"6\" rx=\"2\" fill=\"#FFB48C\"/>\n<path d=\"M39 64 V80\" stroke=\"#FFFFFF\" stroke-width=\"2.4\"/>"
        ]
    };

    const svg = (body, seed) =>
        `<svg viewBox="0 0 100 100" aria-hidden="true"><g filter="url(#sticker-wobble-${seed})" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;

    // One hidden SVG holds the wobble filters, so every sticker can share them.
    function addFilters() {
        if (document.getElementById('sticker-filters')) return;
        const defs = [0, 1, 2].map((i) => `
            <filter id="sticker-wobble-${i}" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="${i * 7 + 3}"/>
              <feDisplacementMap in="SourceGraphic" scale="2.4"/>
            </filter>`).join('');
        document.body.insertAdjacentHTML('afterbegin',
            `<svg id="sticker-filters" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${defs}</defs></svg>`);
    }

    // Public bits so a gallery page can draw every version.
    window.STICKERS = { ART, svg, addFilters };

    // Click anywhere to add a sticker ----------------------------------
    const MAX = 28;
    let layer = null;
    let bag = [];

    // Shuffle the five things so two clicks in a row never show the same one.
    function nextThing() {
        if (!bag.length) {
            const last = nextThing.last;
            bag = Object.keys(ART).sort(() => Math.random() - 0.5);
            if (bag[bag.length - 1] === last) bag.unshift(bag.pop());
        }
        return (nextThing.last = bag.pop());
    }

    function stick(x, y) {
        const thing = nextThing();
        const art = ART[thing];
        const v = Math.floor(Math.random() * art.length);
        const el = document.createElement('span');
        el.className = 'sticker';
        el.style.left = x + 'px';
        el.style.top = y + 'px';
        el.style.setProperty('--r', (Math.random() * 28 - 14).toFixed(1) + 'deg');
        el.style.setProperty('--s', (0.85 + Math.random() * 0.3).toFixed(2));
        el.innerHTML = svg(art[v], v % 3);
        layer.appendChild(el);

        const all = layer.querySelectorAll('.sticker:not(.is-leaving)');
        if (all.length > MAX) {
            const old = all[0];
            old.classList.add('is-leaving');
            old.addEventListener('transitionend', () => old.remove(), { once: true });
        }
    }

    function init() {
        addFilters();
        layer = document.createElement('div');
        layer.className = 'sticker-layer';
        document.body.appendChild(layer);

        document.addEventListener('click', (e) => {
            if (e.button !== 0) return;
            if (e.target.closest('a, button, input, textarea, select, label, .sidebar, [role="button"], .modal, dialog')) return;
            if (/pointer|grab/.test(getComputedStyle(e.target).cursor)) return; // something clickable, like a card or photo
            if (String(window.getSelection())) return; // the visitor is selecting text
            const x = Math.min(Math.max(e.pageX, 44), document.documentElement.clientWidth - 44);
            stick(x, e.pageY);
        });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
