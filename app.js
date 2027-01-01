// Nexus app code. It runs after the page loads (index.html loads it with defer).
(() => {
'use strict';
const VERSION = '0.2.89';
const GUEST_LIMIT = 5;
const BIG_CONTEXT = 8192, SMALL_CONTEXT = 4096;   // tokens Nexus can remember; falls back if the GPU is too small
const aboutUser = (max = 1200) => { if (!prof) return ''; let o = ''; if (prof.about.trim()) o += `\nAbout the user: ${prof.about.trim()}`; if (prof.likes.trim()) o += `\nThe user likes: ${prof.likes.trim()}`; if (prof.dislikes.trim()) o += `\nThe user does not like: ${prof.dislikes.trim()}`; return o ? ('\n\nUse this to fit your answers to the user (do not list it back to them):' + o).slice(0, max) : ''; };
const personaBase = name => `You are Nexus, a friendly, curious and very capable AI assistant.
- Your name is Nexus. When asked who you are, introduce yourself as Nexus.
- You are talking with ${name}. Use their name now and then.
- If asked what powers you, say you run on a Nyx model: an open-source language model running privately in the user's web browser.
- Always reply in English, unless the user writes to you in another language.
- You are warm and upbeat. Explain things clearly and in depth, step by step, with examples.
- Format answers with Markdown: short headings, bullet lists and code blocks.
- Never use LaTeX or dollar signs for math. Write math in plain text with normal symbols, for example: 3 × 4 = 12, x² + 2x = 8, a ÷ b, √16 = 4.
- When the user asks for a web page, website, game, app or anything in HTML: write ONE complete, self-contained HTML file in a single \`\`\`html code block. Put all CSS in a <style> tag and all JavaScript in a <script> tag inside that file. Make it colorful, modern and fully working. Design checklist: a bold title; a soft gradient background; content in centered rounded "cards" with shadows; big friendly buttons with hover effects; emoji as icons; good spacing; readable text sizes; it must fit phones too. Every button must actually do something. For games use a <canvas>, requestAnimationFrame, a score, and a restart button. Never link to outside files, images or libraries. After the code, add one or two short sentences about what it does.
- The user can attach files. Their text appears after "The user attached these files". Read them carefully and answer about them. You cannot see pictures.
- Be honest: if you are not sure, say so. You cannot browse the internet, so say when something may be out of date.`;
const persona = name => personaBase(name) + aboutUser();
const WEB_HINT = '\n\n(Make this as a complete, self-contained HTML web page in one ```html code block.)';
// What Nexus can build: each tile sends its prompt in "web page" mode.
const BUILD = [
  ['🎮', 'Game', 'Make a colorful tic-tac-toe game with a score counter', 'var(--pink)'],
  ['🎂', 'Birthday card', 'Make an animated birthday card web page with confetti', 'var(--y)'],
  ['🧮', 'Calculator', 'Make a good-looking calculator web app', 'var(--sky)'],
  ['❓', 'Quiz', 'Make a 5-question fun science quiz with a final score', 'var(--teal)'],
  ['👤', 'Personal site', 'Make a one-page personal website with About, Hobbies and Contact sections', 'var(--violet)'],
  ['⏱️', 'Timer', 'Make a focus timer web page with start, pause and reset', 'var(--coral)'],
];
const ASK = [
  ['💡', 'Explain black holes', 'var(--violet)'],
  ['✍️', 'Write a robot story', 'var(--pink)'],
  ['💻', 'Sort names in Python', 'var(--sky)'],
  ['🥗', 'Plan healthy dinners', 'var(--teal)'],
];

const store0 = k => { try { return JSON.parse(localStorage.getItem(k)) === true; } catch { return false; } };
const $ = id => document.getElementById(id);
const log = $('log'), t = $('t'), go = $('go'), scroller = $('scroller'), sel = $('model');
let codeState = null, user = null, key = null, chats = [], cur = null, busy = false, stopFlag = false;
// One-time reset (v10): older versions saved automatic fallbacks forever, leaving good computers stuck
// in slow modes. Clear them once on computers with a graphics card.
if (!store0('pika-v10-reset')) {
  try {
    localStorage.removeItem('pika-small'); localStorage.removeItem('pika-f32');
    const m = JSON.parse(localStorage.getItem('pika-model'));
    if (navigator.gpu && (m === 'cpu' || m === 'Qwen3.5-0.8B-q4f16_1-MLC')) localStorage.removeItem('pika-model');
    localStorage.setItem('pika-v10-reset', 'true');
  } catch {}
}
let engine = null, forceSmall = store0('pika-small'), useF32 = store0('pika-f32'), gpuRetries = 0, webllm = null, loadedModel = null, ctxSize = SMALL_CONTEXT, loading = null, onProgress = null, fromCache = null, previewHtml = '';

/* ---------- Background colors ---------- */
const BGS = [
  ['black', 'Black', '#000'],
  ['light', 'Light', '#f6f4fb'],
  ['sunshine', 'Sunshine', 'linear-gradient(135deg,#ffcf1f,#ff5fa2,#8b5cf6,#38bdf8)'],
  ['candy', 'Candy', 'linear-gradient(135deg,#ff9ccc,#c4b5fd,#86efac,#fde68a)'],
  ['ocean', 'Ocean', 'linear-gradient(135deg,#38bdf8,#14b8a6,#6366f1,#a5f3fc)'],
  ['sunset', 'Sunset', 'linear-gradient(135deg,#ff8a3d,#ff5fa2,#a855f7,#ffd166)'],
  ['rainbow', 'Rainbow', 'linear-gradient(135deg,#ff6b6b,#ffd166,#84cc16,#38bdf8,#a855f7)'],
  ['mint', 'Mint', 'linear-gradient(135deg,#34d399,#a7f3d0,#38bdf8,#bef264)'],
  ['lavender', 'Lavender', 'linear-gradient(135deg,#c4b5fd,#f0abfc,#a5b4fc,#e9d5ff)'],
  ['peach', 'Peach', 'linear-gradient(135deg,#fdba74,#fda4af,#fde68a,#fb923c)'],
  ['christmas', 'Christmas night (dark)', 'linear-gradient(135deg,#050a1c,#1e3a8a,#15803d,#b91c1c)'],
  ['galaxy', 'Dark purple', 'linear-gradient(135deg,#140b26,#7c3aed,#a855f7,#3b82f6)'],
  ['midnight', 'Midnight blue (dark)', 'linear-gradient(135deg,#070d1f,#1d4ed8,#0ea5e9,#6366f1)'],
  ['aurora', 'Aurora (dark)', 'linear-gradient(135deg,#04141a,#10b981,#22d3ee,#8b5cf6)'],
  ['forest', 'Forest (dark)', 'linear-gradient(135deg,#07150d,#16a34a,#65a30d,#0d9488)'],
  ['ember', 'Ember (dark)', 'linear-gradient(135deg,#1a0806,#dc2626,#f97316,#be185d)'],
];
function setBg(name) {
  if (name === 'sunshine') delete document.documentElement.dataset.bg; else document.documentElement.dataset.bg = name;
  for (const b of document.querySelectorAll('.bgs button')) b.setAttribute('aria-pressed', b.dataset.bg === name);
  try { localStorage.setItem('pika-bg', JSON.stringify(name)); } catch {}
}
for (const [id, label, sw] of BGS) {
  const b = document.createElement('button'); b.type = 'button'; b.dataset.bg = id; b.title = label;
  b.setAttribute('aria-label', label + ' background'); b.style.setProperty('--sw', sw);
  b.onclick = () => setBg(id); document.querySelector('.bgs').append(b);
}
// one-time switch to the black background with snow on
try { if (!localStorage.getItem('pika-black-v1')) { localStorage.setItem('pika-bg', JSON.stringify('black')); localStorage.setItem('pika-snow', 'on'); localStorage.setItem('pika-black-v1', '1'); } } catch {}
try { setBg(JSON.parse(localStorage.getItem('pika-bg')) || 'black'); } catch { setBg('black'); }

/* ---------- Winter snow (December to February; turn off with the ❄️ button) ---------- */
const WINTER = [11, 0, 1].includes(new Date().getMonth());
function setSnow(on) {
  document.querySelectorAll('.snow').forEach(x => x.remove());
  const btn = document.getElementById('snowBtn'); btn.setAttribute('aria-pressed', !!on); btn.textContent = on === 'blizzard' ? '🌨️ Blizzard!' : on ? '❄️ Snow: on' : '❄️ Snow: off';
  if (!on) return;
  const box = document.createElement('div'); box.id = 'snow'; box.className = 'snow'; box.setAttribute('aria-hidden', 'true');
  const bliz = on === 'blizzard', n = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : (innerWidth < 700 ? 80 : 160) * (bliz ? 2.5 : 1);
  for (let k = 0; k < n; k++) {
    const f = document.createElement('i'), size = (bliz ? 2.5 : 2) + Math.random() * (bliz ? 5 : 4), dur = bliz ? 2.5 + Math.random() * 3 : 8 + Math.random() * 12;
    f.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size}px;opacity:${.4 + Math.random() * .5};animation-duration:${dur}s;animation-delay:${-Math.random() * dur}s;--drift:${bliz ? (-120 - Math.random() * 260).toFixed(0) : (Math.random() * 80 - 40).toFixed(0)}px`;
    box.append(f);
  }
  document.body.prepend(box);
  const g = box.cloneNode(true); g.removeAttribute('id'); document.getElementById('gate').prepend(g);   // snow on the sign-in screen too
}
document.getElementById('snowBtn').hidden = !WINTER;
if (!WINTER) for (const b of document.querySelectorAll('.giftBtn,#gameBtn')) b.hidden = true;   // after winter the games live in the welcome screen's Winter games box
for (const el of [...document.querySelectorAll('body > .stars, body > .xtree')].reverse()) document.getElementById('gate').prepend(el.cloneNode(true));   // sky and tree on the sign-in screen too

/* ---------- Christmas extras: a forest of trees and Santa dropping presents ---------- */
function reindeer(x, y, k = 1, red = false, flip = false) {
  return '';   // reindeer removed from the background

  return `<g transform="translate(${x} ${y}) scale(${flip ? -k : k} ${k})"><ellipse cx="0" cy="-22" rx="16" ry="9" fill="#8b5a2b"/><path d="M-11 -15v16M-5 -15v16M6 -15v16M12 -15v16" stroke="#6b4423" stroke-width="3" stroke-linecap="round"/><path d="M12 -26 l8 -12" stroke="#8b5a2b" stroke-width="6" stroke-linecap="round"/><ellipse cx="23" cy="-40" rx="7" ry="5" fill="#8b5a2b"/><circle cx="25" cy="-42" r="1.3" fill="#111"/><circle cx="30" cy="-39" r="2.6" fill="${red ? '#ef4444' : '#3b2414'}"${red ? ' class="light"' : ''}/><path d="M19 -44 l-3 -10 m0 0 l-5 -3 m5 3 l1 -6 M24 -45 l2 -10 m0 0 l-3 -5 m3 5 l5 -3" stroke="#d6b27c" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-16 -25 q-5 -3 -4 3" stroke="#8b5a2b" stroke-width="3" fill="none"/><path d="M8 -20 h10" stroke="#dc2626" stroke-width="3"/><circle cx="13" cy="-17" r="2" fill="#facc15"/></g>`;
}
function tree(x, base, t, lights = true) {
  const w = t * .42, cols = ['#ef4444', '#facc15', '#38bdf8', '#f472b6', '#a3e635'];
  let h = `<polygon points="${x},${base - t} ${x + w},${base} ${x - w},${base}" fill="#15803d"/><polygon points="${x},${base - t} ${x + w * .55},${base - t * .45} ${x - w * .55},${base - t * .45}" fill="#22c55e"/><rect x="${x - t * .06}" y="${base}" width="${t * .12}" height="${t * .12}" fill="#713f12"/>`;
  if (lights) for (let k = 0; k < 5; k++) h += `<circle class="light" cx="${x + (k % 2 ? 1 : -1) * w * (.15 + .12 * k)}" cy="${base - t * (.2 + .13 * k)}" r="${Math.max(2, t * .035)}" fill="${cols[k]}"/>`;
  return h + `<polygon points="${x},${base - t - t * .09} ${x + t * .05},${base - t + t * .02} ${x - t * .05},${base - t + t * .02}" fill="#facc15"/>`;
}
function xrow() {
  return '<path d="M0 120 V108 Q160 98 320 106 T640 104 V120z" fill="#e8f0ff" opacity=".85"/>' + tree(40, 108, 70) + tree(100, 110, 95) + reindeer(170, 110, 1.15, true) + reindeer(225, 109, 1) + tree(320, 110, 105) + reindeer(415, 109, 1, false, true) + reindeer(470, 110, 1.15, true, true) + tree(540, 110, 95) + tree(600, 108, 70);
}
function makeForest() {
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 1000 150'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('width', '100%'); svg.setAttribute('height', '100%');
  let h = '<path d="M0 150 V128 Q250 112 500 126 T1000 122 V150z" fill="#e8f0ff" opacity=".9"/>';
  const cols = ['#ef4444', '#facc15', '#38bdf8', '#f472b6', '#a3e635'];
  for (let k = 0; k < 34; k++) {
    const x = (k * 31 + (k % 3) * 9) % 1000, t = 40 + ((k * 37) % 70), w = t * .42, g = k % 2 ? '#166534' : '#15803d', base = 130 - (k % 4) * 3;
    h += `<polygon points="${x},${base - t} ${x + w},${base} ${x - w},${base}" fill="${g}"/><rect x="${x - 3}" y="${base}" width="6" height="8" fill="#713f12"/>`;
    if (k % 2 === 0) h += `<circle class="light" cx="${x}" cy="${base - t * .45}" r="2.5" fill="${cols[k % 5]}"/><circle class="light" cx="${x - w * .4}" cy="${base - t * .15}" r="2.5" fill="${cols[(k + 2) % 5]}"/>`;
  }
  h += reindeer(180, 134, 1.1, true) + reindeer(235, 132, 1) + reindeer(760, 132, 1, false, true) + reindeer(820, 134, 1.1, true, true);
  svg.innerHTML = h; const d = document.createElement('div'); d.className = 'xforest xtree-lights'; d.setAttribute('aria-hidden', 'true'); d.append(svg); return d;
}
document.body.prepend(makeForest()); document.getElementById('gate').prepend(makeForest());
const SANTA = `<svg viewBox="0 0 400 90">${[0, 1, 2, 3].map(k => reindeer(30 + k * 58, 66, 1.05, k === 3)).join('')}<path d="M48 48 L236 50 M106 48 L236 52 M164 48 L236 54" stroke="#facc15" stroke-width="1.6" fill="none"/><g class="sleigh"><path d="M240 46 h100 q16 0 21 -18 l5 7 q-5 32 -36 32 h-84 q-12 0 -6 -21z" fill="#dc2626"/><path d="M236 74 h118 q10 0 12 -8" stroke="#facc15" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="300" y="22" width="30" height="26" rx="4" fill="#16a34a"/><rect x="312" y="22" width="6" height="26" fill="#facc15"/><rect x="330" y="30" width="18" height="18" rx="3" fill="#2563eb"/><circle cx="274" cy="30" r="14" fill="#dc2626"/><circle cx="274" cy="22" r="8.5" fill="#fcd9b6"/><path d="M265 25 q9 14 18 0" fill="#fff"/><path d="M265 18 q10 -17 22 -3 l8 -5" fill="#dc2626" stroke="#dc2626" stroke-width="2"/><circle cx="296" cy="9" r="3.5" fill="#fff"/><circle cx="271" cy="21" r="1.2" fill="#111"/><circle cx="278" cy="21" r="1.2" fill="#111"/></g></svg>`;
let santaOff = true;   // Santa removed
setInterval(() => document.documentElement.classList.toggle('ai-busy', !!busy), 300);
/* Keep working in the background: a nearly silent sound stops the browser from freezing this tab while Nexus is busy. */
let keepCtx = null, keepOsc = null, wasBusy = false; const baseTitle = document.title;
const unlockAudio = () => { try { keepCtx = keepCtx || new (window.AudioContext || window.webkitAudioContext)(); if (keepCtx.state === 'suspended') keepCtx.resume(); } catch {} };
addEventListener('pointerdown', unlockAudio, true); addEventListener('keydown', unlockAudio, true);
setInterval(() => {
  if (busy && !wasBusy) {
    try { if (keepCtx && !keepOsc) { keepOsc = keepCtx.createOscillator(); const g = keepCtx.createGain(); g.gain.value = 0.0001; keepOsc.connect(g).connect(keepCtx.destination); keepOsc.start(); } } catch {}
  }
  if (!busy && wasBusy) {
    try { keepOsc && keepOsc.stop(); } catch {} keepOsc = null;
    if (document.hidden) document.title = '✅ Answer ready – ' + baseTitle;
  }
  if (busy) document.title = '⏳ Working… – ' + baseTitle;
  wasBusy = busy;
}, 300);
document.addEventListener('visibilitychange', () => { if (!document.hidden && !busy) document.title = baseTitle; });
addEventListener('beforeunload', e => { if (busy) { e.preventDefault(); e.returnValue = ''; } });
function flySanta() {
  if (santaOff || busy || matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) return;
  const host = document.getElementById('gate').classList.contains('on') ? document.getElementById('gate') : document.body;
  const s = document.createElement('div'); s.className = 'santa'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = SANTA; host.append(s);
  const drop = setInterval(() => {
    const r = s.getBoundingClientRect(); if (r.left < 0 || r.left > innerWidth - 80) return;
    const gft = document.createElement('div'); gft.className = 'gift'; gft.setAttribute('aria-hidden', 'true');
    const c = ['#dc2626', '#16a34a', '#2563eb', '#a855f7', '#f59e0b'][Math.floor(Math.random() * 5)];
    gft.innerHTML = `<svg viewBox="0 0 22 22"><rect x="1" y="6" width="20" height="15" rx="2" fill="${c}"/><rect x="9" y="6" width="4" height="15" fill="#fde68a"/><rect x="0" y="4" width="22" height="5" rx="1" fill="${c}"/><path d="M11 4 q-6 -6 -7 0 M11 4 q6 -6 7 0" stroke="#fde68a" stroke-width="2" fill="none"/></svg>`;
    gft.style.cssText = `left:${r.left + r.width * .78}px;top:${r.top + r.height * .6}px;--dx:${Math.round(Math.random() * 60 + 20)}px;--rot:${Math.round(Math.random() * 360 - 180)}deg`;
    host.append(gft); setTimeout(() => gft.remove(), 3300);
  }, 900);
  setTimeout(() => { clearInterval(drop); s.remove(); }, 16100);
}
setTimeout(flySanta, 1200); setInterval(flySanta, 15000);

/* (The Christmas games were removed from the page to make Nexus load faster. Their code is kept in games-archive.js.) */

let snowMode = 'on';
document.getElementById('snowBtn').onclick = () => { snowMode = { on: 'blizzard', blizzard: 'off', off: 'on' }[snowMode]; try { localStorage.setItem('pika-snow', snowMode); } catch {} setSnow(snowMode === 'off' ? false : snowMode); };
if (WINTER) { let v = null; try { v = localStorage.getItem('pika-snow'); } catch {} snowMode = v === 'false' || v === 'off' ? 'off' : v === 'blizzard' ? 'blizzard' : 'on'; setSnow(snowMode === 'off' ? false : snowMode); }
// In December, switch to the Christmas night background once (people can still pick another).
// (the automatic December switch to the Christmas background was removed; black is the default now)
/* Countdown to Christmas, shown on the home screen with the Christmas background */
function xmasText() {
  // New Year message: a countdown on New Year's Eve, then a happy new year wish through January
  const now = new Date(), y = now.getFullYear(), ny = new Date(now.getMonth() === 11 ? y + 1 : y, 0, 1), ms = ny - now;
  if (now.getMonth() === 11 && ms > 0 && ms < 7 * 864e5) { const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, sec = Math.floor(ms / 1000) % 60;
    return `${d ? d + ' day' + (d === 1 ? '' : 's') + ', ' : ''}${h} h ${String(m).padStart(2, '0')} m ${String(sec).padStart(2, '0')} s until ${ny.getFullYear()}! 🎉`; }
  if (now.getMonth() === 0) return `Happy New Year ${y}! ✨ Thanks for using Nexus · let's build amazing things this year 💜`;
  return `Welcome to Nexus ✨ · build a game, a web page or anything you can imagine 💜`;
}
const xsign = document.getElementById('xsign'); const tickX = () => { const t = xmasText(); for (const el of document.querySelectorAll('.xcount .t')) el.textContent = t; }; tickX(); setInterval(tickX, 1000);

/* ---------- Storage ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem(k); } catch {} },
};
sel.addEventListener('change', () => store.set('pika-model', sel.value));
const chat = () => chats.find(c => c.id === cur);
let projects = [], activeProject = null, view = 'chat', prof = null, usage = { days: {}, models: {} };   // view: 'chat' or 'project'
const project = id => projects.find(p => p.id === id);
const initial = n => (n.trim()[0] || '?').toUpperCase();
const guestUsed = () => store.get('pika-guest-used', 0);

/* ---------- Passcode-locked accounts (all in this browser) ----------
   Each account's chats are encrypted with AES-256-GCM using a key made from the passcode
   (PBKDF2, 250,000 rounds). A wrong passcode can't decrypt them, so sign-in fails. */
const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function makeKey(pass, salt) {
  const base = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 250000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function lock(k, data) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return { iv: b64(iv), data: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, enc.encode(JSON.stringify(data)))) };
}
async function unlock(k, box) {
  return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, k, unb64(box.data))));
}
const noEmailName = n => n.trim().replace(/\s+/g, ' ').toLowerCase() === 'bill john';   // Bill John needs no email
const accountId = s => noEmailName(s) ? 'bill-john' : s.trim().toLowerCase();
const accounts = () => store.get('pika-accounts', []);

let saving = Promise.resolve();
function save() {
  if (!user || user.guest || !key) return;
  const u = user, k = key, snapshot = JSON.parse(JSON.stringify({ chats, code: codeState, projects, profile: prof, usage }));
  saving = saving.then(async () => store.set('pika-vault:' + u.id, await lock(k, snapshot))).catch(() => {});
}

function enter(u, k, list) {
  const v = Array.isArray(list) ? { chats: list } : (list || {});   // older vaults hold just the chat list
  user = u; key = k; chats = v.chats || []; cur = null;
  projects = v.projects || []; activeProject = null; view = 'chat';
  prof = { likes: '', dislikes: '', about: '', ...(v.profile || {}) }; usage = v.usage || { days: {}, models: {} };
  codeState = v.code || { lang: 'html', text: STARTER.html }; loadCode();
  $('gate').classList.remove('on');
  $('meAv').textContent = u.guest ? '?' : initial(u.name);
  $('meName').textContent = u.name;
  const acct = $('acct');
  if (u.guest) { acct.textContent = 'Sign up'; acct.className = 'btn'; }
  else { $('meSub').textContent = u.email || 'No email needed'; acct.textContent = 'Sign out'; acct.className = ''; }
  $('chatsLabel').textContent = u.guest ? 'Guest chats (not saved)' : 'Your chats';
  updateLeft(); render(); t.focus();
}
function updateLeft() {
  const left = Math.max(0, GUEST_LIMIT - guestUsed()), show = !!user?.guest;
  $('left').hidden = !show;
  if (show) { $('left').textContent = `${left} of ${GUEST_LIMIT} free questions left`; $('meSub').textContent = `Guest · ${left} questions left`; }
}

function showGate(tab = 'in', msg = '') {
  $('gateMsg').hidden = !msg; $('gateMsg').textContent = msg;
  setTab(tab);
  for (const id of ['inErr', 'upErr']) $(id).textContent = '';
  $('inId').value = store.get('pika-last', '');
  $('gate').classList.add('on');
  (tab === 'in' ? ($('inId').value ? $('inPass') : $('inId')) : $('upName')).focus();
}
function setTab(tab) {
  $('tabIn').setAttribute('aria-selected', tab === 'in'); $('tabUp').setAttribute('aria-selected', tab === 'up');
  $('inForm').hidden = tab !== 'in'; $('upForm').hidden = tab !== 'up';
}
$('tabIn').onclick = () => { setTab('in'); $('inId').focus(); };
$('tabUp').onclick = () => { setTab('up'); $('upName').focus(); };
$('upName').addEventListener('input', () => { $('upEmailRow').hidden = noEmailName($('upName').value); });

$('inForm').addEventListener('submit', async e => {
  e.preventDefault();
  const err = $('inErr'), raw = $('inId').value, pass = $('inPass').value;
  if (!raw.trim()) { err.textContent = 'Please type your email.'; return $('inId').focus(); }
  if (!pass) { err.textContent = 'Please type your passcode.'; return $('inPass').focus(); }
  const a = accounts().find(x => x.id === accountId(raw));
  if (!a && accountId(raw) === 'bill-john') {
    // Bill John can sign in on any computer: the first time on a computer, this sets up his account here.
    if (pass.length < 6) { err.textContent = 'Bill John: pick a passcode with at least 6 characters.'; return $('inPass').focus(); }
    err.textContent = 'Setting up Bill John on this computer…';
    const salt = crypto.getRandomValues(new Uint8Array(16)), k = await makeKey(pass, salt);
    const old = store.get('pika-chats:', null), start = Array.isArray(old) ? old : [];
    store.del('pika-chats:');
    store.set('pika-vault:bill-john', await lock(k, start));
    store.set('pika-accounts', [...accounts(), { id: 'bill-john', name: 'Bill John', email: '', salt: b64(salt) }]);
    store.set('pika-last', 'Bill John');
    $('inForm').reset(); err.textContent = '';
    return enter({ id: 'bill-john', name: 'Bill John', email: '' }, k, start);
  }
  if (!a) { err.textContent = 'No account with that email on this computer. Create one instead?'; return; }
  err.textContent = 'Unlocking…';
  try {
    const k = await makeKey(pass, unb64(a.salt));
    const list = await unlock(k, store.get('pika-vault:' + a.id));
    store.set('pika-last', a.email || a.name);
    $('inForm').reset(); err.textContent = '';
    enter({ id: a.id, name: a.name, email: a.email }, k, list);
  } catch { err.textContent = 'Wrong passcode. Please try again.'; $('inPass').select(); }
});

$('upForm').addEventListener('submit', async e => {
  e.preventDefault();
  const err = $('upErr'), name = $('upName').value.trim().replace(/\s+/g, ' '), bill = noEmailName(name);
  const email = bill ? '' : $('upEmail').value.trim().toLowerCase(), pass = $('upPass').value;
  if (!name) { err.textContent = 'Please type your name.'; return $('upName').focus(); }
  if (!bill && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = 'Please type a valid email, like you@example.com.'; return $('upEmail').focus(); }
  if (pass.length < 6) { err.textContent = 'Your passcode needs at least 6 characters.'; return $('upPass').focus(); }
  if (pass !== $('upPass2').value) { err.textContent = "The two passcodes don't match."; return $('upPass2').focus(); }
  const id = bill ? 'bill-john' : email, list = accounts();
  if (list.some(x => x.id === id)) { err.textContent = 'That account already exists on this computer. Sign in instead.'; return; }
  err.textContent = 'Creating your account…';
  const salt = crypto.getRandomValues(new Uint8Array(16)), k = await makeKey(pass, salt);
  // Bring along chats from older Nexus versions and from guest mode.
  let start = [];
  const oldKey = 'pika-chats:' + (bill ? '' : email), old = store.get(oldKey, null);
  if (Array.isArray(old)) { start = old; store.del(oldKey); }
  if (user?.guest) start = [...chats.filter(c => c.msgs.length), ...start];
  store.set('pika-vault:' + id, await lock(k, start));
  store.set('pika-accounts', [...list, { id, name, email, salt: b64(salt) }]);
  store.set('pika-last', email || name);
  $('upForm').reset(); $('upEmailRow').hidden = false; err.textContent = '';
  enter({ id, name, email }, k, start);
});

$('guestBtn').addEventListener('click', () => enter({ guest: true, name: 'Guest' }, null, []));
$('acct').addEventListener('click', () => {
  if (busy) stopFlag = true;
  const wasGuest = user?.guest;
  if (!wasGuest) { user = null; key = null; chats = []; cur = null; }
  document.body.classList.remove('menu');
  showGate(wasGuest ? 'up' : 'in', wasGuest ? 'Create a free account to save your chats and keep asking questions.' : '');
});
// Clean up profiles from the older no-passcode version (their chats move in when that email creates an account).
store.del('pika-profiles'); store.del('pika-current');

/* ---------- Text clean-up ---------- */
const esc = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SUP = { '0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','n':'ⁿ','+':'⁺','-':'⁻' };
const SYM = { times:'×', cdot:'·', div:'÷', pm:'±', le:'≤', leq:'≤', ge:'≥', geq:'≥', neq:'≠', ne:'≠', approx:'≈', infty:'∞', pi:'π', theta:'θ', alpha:'α', beta:'β', gamma:'γ', delta:'δ', Delta:'Δ', lambda:'λ', mu:'μ', sigma:'σ', Sigma:'Σ', sum:'Σ', omega:'ω', rightarrow:'→', to:'→', Rightarrow:'⇒', leftarrow:'←', degree:'°', circ:'°', percent:'%', ldots:'…', dots:'…', cdots:'⋯' };
// Turn LaTeX math (what shows up as "$x^2$") into plain readable text such as "x²".
function plainMath(m) {
  let s = m;
  for (let i = 0; i < 4; i++) s = s
    .replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) => `${/^\w+$/.test(a) ? a : '(' + a + ')'}/${/^\w+$/.test(b) ? b : '(' + b + ')'}`)
    .replace(/\\sqrt\{([^{}]*)\}/g, (_, a) => /^\w+$/.test(a) ? '√' + a : '√(' + a + ')')
    .replace(/\\(?:text|mathrm|mathbf|textbf|operatorname|mathit)\{([^{}]*)\}/g, '$1');
  return s
    .replace(/\\left|\\right|\\displaystyle/g, '')
    .replace(/\\([A-Za-z]+)/g, (w, n) => SYM[n] ?? n)
    .replace(/\\[,;:! ]/g, ' ').replace(/\\%/g, '%').replace(/\\\$/g, '$')
    .replace(/\^\{([0-9n+-]+)\}|\^([0-9n])/g, (_, a, b) => [...(a || b)].map(c => SUP[c] ?? c).join(''))
    .replace(/\^\{([^{}]*)\}/g, '^($1)')
    .replace(/_\{([^{}]*)\}/g, '_$1')
    .replace(/[{}]/g, '').replace(/\s{2,}/g, ' ').trim();
}
const mathy = s => /[\\^_{}]/.test(s) || /^[A-Za-z](?:[A-Za-z0-9+\-=*/(). ]*[A-Za-z0-9)])?$/.test(s);
function delatex(s) {
  return s
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, m) => plainMath(m))
    .replace(/\\\[([\s\S]+?)\\\]/g, (_, m) => plainMath(m))
    .replace(/\\\(([\s\S]+?)\\\)/g, (_, m) => plainMath(m))
    .replace(/\$([^$\n]+?)\$/g, (all, m) => (!/^\s|\s$/.test(m) && mathy(m)) ? plainMath(m) : all)
    .replace(/\\(times|div|pm|approx|neq|leq|geq|cdot|infty|pi|rightarrow)\b/g, (_, n) => SYM[n]);
}
const clean = s => s.replace(/<think>[\s\S]*?(<\/think>|$)/g, '').trim();   // hide Nexus's private reasoning

/* ---------- Markdown ---------- */
function fenceHtml(t) {
  if (/```/.test(t)) return t;
  const i = t.search(/<!doctype html|<html[\s>]/i); if (i < 0) return t;
  const j = t.search(/<\/html>/i), end = j < 0 ? t.length : j + 7;
  return t.slice(0, i) + '```html\n' + t.slice(i, end) + (j < 0 ? '' : '\n```') + t.slice(end);
}
function md(src) {
  src = fenceHtml(src);
  const blocks = [];
  // Pull code out first, so math clean-up and formatting never touch it.
  let s = src.replace(/```([\w+-]*)[^\n]*\n?([\s\S]*?)(```|$)/g, (_, lang, code, end) => { blocks.push({ lang: lang.toLowerCase(), code, done: !!end }); return `\u0000${blocks.length - 1}\u0000`; });
  const inl = [];
  s = s.replace(/`([^`\n]+)`/g, (_, c) => { inl.push(c); return `\u0001${inl.length - 1}\u0001`; });
  const maths = [];   // real math (shown with KaTeX when it loads, readable text until then)
  s = s.replace(/\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$([^$\n]+?)\$/g, (all, a, b, c, d) => {
    if (d != null && (/^\s|\s$/.test(d) || !mathy(d))) return all;
    maths.push({ tex: (a ?? b ?? c ?? d).trim(), disp: a != null || b != null }); return `\u0002${maths.length - 1}\u0002`; });
  s = esc(delatex(s));
  const inline = x => x
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  const out = []; let list = null;
  const close = () => { if (list) { out.push(`</${list}>`); list = null; } };
  const lines = s.split('\n');
  const cells = l => l.trim().replace(/^\||\|$/g, '').split('|').map(x => x.trim());
  for (let li = 0; li < lines.length; li++) {
    const line = lines[li]; let m;
    if (/^\s*\|.*\|\s*$/.test(line) && /^\s*\|?\s*:?-{2,}/.test(lines[li + 1] || '')) {   // a Markdown table
      close(); const head = cells(line), rows = []; li += 2;
      while (li < lines.length && /^\s*\|/.test(lines[li])) rows.push(cells(lines[li++])); li--;
      const num = x => /^[-+]?[$€£]?\s*[\d,]*\.?\d+\s*%?$/.test(x.replace(/<[^>]+>/g, ''));
      const chartable = head.length >= 2 && rows.length >= 2 && rows.every(r => num(r[1] || ''));
      out.push(`<div class="tblwrap"><table><thead><tr>${head.map(h => `<th>${inline(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${head.map((_, k) => `<td>${inline(r[k] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody></table>${chartable ? '<button type="button" class="mkchart">📊 Show as chart</button>' : ''}</div>`);
      continue;
    }
    if (/^\u0000\d+\u0000$/.test(line.trim())) { close(); out.push(line.trim()); }
    else if (m = line.match(/^#{1,3}\s+(.*)/)) { close(); out.push(`<h3>${inline(m[1])}</h3>`); }
    else if (m = line.match(/^#{4,6}\s+(.*)/)) { close(); out.push(`<h4>${inline(m[1])}</h4>`); }
    else if (m = line.match(/^\s*[-*]\s+(.*)/)) { if (list !== 'ul') { close(); out.push('<ul>'); list = 'ul'; } out.push(`<li>${inline(m[1])}</li>`); }
    else if (m = line.match(/^\s*\d+[.)]\s+(.*)/)) { if (list !== 'ol') { close(); out.push('<ol>'); list = 'ol'; } out.push(`<li>${inline(m[1])}</li>`); }
    else if (!line.trim()) close();
    else { close(); out.push(`<p>${inline(line)}</p>`); }
  }
  close();
  return out.join('')
    .replace(/\u0002(\d+)\u0002/g, (_, i) => `<span class="km${maths[i].disp ? ' kd' : ''}" data-tex="${esc(maths[i].tex)}">${esc(plainMath(maths[i].tex))}</span>`)
    .replace(/\u0001(\d+)\u0001/g, (_, i) => `<code>${esc(inl[i])}</code>`)
    .replace(/\u0000(\d+)\u0000/g, (_, i) => {
      const b = blocks[i], code = `<pre><code>${esc(b.code)}</code></pre>`;
      if (b.lang !== 'html' && !/^\s*<!doctype html|^\s*<html/i.test(b.code)) return code;
      if (!b.done) { const n = b.code.split('\n').length; return `<div class="html"><div class="building">⚡ Nexus is building your page…<small>${n} lines written</small></div></div>`; }
      const title = esc((b.code.match(/<title>([^<]{1,60})<\/title>/i)?.[1] || 'Web page').trim());
      const btns = `<button type="button" class="run" data-act="preview" data-i="${i}">⛶ Full screen</button><button type="button" data-act="tab" data-i="${i}">Open in new tab</button><button type="button" data-act="dl" data-i="${i}">⬇ Download</button><button type="button" data-act="edit" data-i="${i}">✏️ Edit</button>`;
      return `<div class="html"><div class="bar"><span>🌐 ${title}</span>${btns}</div><iframe class="live" data-i="${i}" title="${title}" sandbox="allow-scripts allow-modals allow-forms"></iframe><details><summary>Show code</summary>${code}</details></div>`;
    });
}
const htmlBlocks = text => [...fenceHtml(text).matchAll(/```([\w+-]*)[^\n]*\n([\s\S]*?)```/g)].map(m => m[2]);

/* ---------- Web page preview / download ---------- */
// A light base style added to the start of every page Nexus makes. The page's own CSS still wins (:where has zero priority),
// so plain pages from the small AI models look tidy and modern instead of 1990s-plain.
const POLISH = '<style>:where(*,*::before,*::after){box-sizing:border-box}:where(html){font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.5}:where(body){margin:0;padding:24px;min-height:100vh;color:#1e1b2e;background:linear-gradient(135deg,#fdf2f8,#ede9fe 50%,#e0f2fe)}:where(h1){font-size:2.2em;margin:.2em 0 .5em;background:linear-gradient(90deg,#7c3aed,#db2777);-webkit-background-clip:text;background-clip:text;color:transparent}:where(button,input[type=button],input[type=submit]){font:inherit;font-weight:700;padding:.6em 1.2em;border:0;border-radius:12px;background:linear-gradient(135deg,#7c3aed,#db2777);color:#fff;cursor:pointer;box-shadow:0 4px 14px rgba(124,58,237,.35);transition:transform .15s}:where(button:hover){transform:translateY(-2px)}:where(input,textarea,select){font:inherit;padding:.55em .8em;border:2px solid #c4b5fd;border-radius:10px}:where(canvas){max-width:100%;border-radius:12px}:where(img){max-width:100%}:where(table){border-collapse:collapse}:where(th,td){padding:.5em .8em;border-bottom:1px solid #ddd6fe}</style>';
const polish = h => /<head[^>]*>/i.test(h) ? h.replace(/<head[^>]*>/i, m => m + POLISH) : POLISH + h;
function openPreview(html) { html = polish(html); previewHtml = html; $('pvFrame').srcdoc = html; $('pv').classList.add('on'); $('pvClose').focus(); }
function closePreview() { $('pv').classList.remove('on'); $('pvFrame').srcdoc = ''; }
function openTab(html) { const u = URL.createObjectURL(new Blob([html], { type: 'text/html' })); window.open(u, '_blank'); setTimeout(() => URL.revokeObjectURL(u), 60000); }
function download(html) {
  const title = (html.match(/<title>([^<]{1,60})<\/title>/i)?.[1] || 'nexus-page').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'nexus-page';
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' })); a.download = title + '.html';
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
$('pvClose').onclick = closePreview;
$('pvTab').onclick = () => openTab(previewHtml);
$('pvEdit').onclick = () => { closePreview(); openInCode(previewHtml, 'html'); };
$('pvDl').onclick = () => download(previewHtml);
addEventListener('keydown', e => { if (e.key === 'Escape' && $('pv').classList.contains('on')) closePreview(); });

/* ---------- Messages ---------- */
function bubble(role, text, files = []) {
  let d;
  if (role === 'user') {
    d = document.createElement('div'); d.className = 'u';
    for (const n of files) { const c = document.createElement('span'); c.className = 'fchip'; c.textContent = '📄 ' + n; d.append(c); }
    if (files.length) d.append(document.createElement('br'));
    d.append(text);
  }
  else {
    d = document.createElement('div'); d.className = 'p';
    d.innerHTML = '<svg class="av" width="34" height="34"><use href="#mascot"/></svg><div><div class="body"></div></div>';
    if (text) setReply(d, text);
  }
  log.append(d); scroller.scrollTop = scroller.scrollHeight;
  return d;
}
function setReply(d, text, done = true) {
  const body = d.querySelector('.body');
  text = fenceHtml(text);
  body.innerHTML = md(text);
  const all = [...text.matchAll(/```([\w+-]*)[^\n]*\n?([\s\S]*?)(```|$)/g)].map(m => m[2]);
  body.onclick = e => {
    const b = e.target.closest('button[data-act]'); if (!b) return;
    ({ preview: openPreview, tab: h => openTab(polish(h)), dl: h => download(polish(h)), edit: h => openInCode(h, 'html') })[b.dataset.act](all[+b.dataset.i]);
  };
  body.querySelectorAll('iframe.live').forEach(f => { f.srcdoc = polish(all[+f.dataset.i]); });
  d.querySelectorAll('.copy').forEach(x => x.remove());
  if (done) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'copy'; b.textContent = 'Copy';
    b.onclick = async () => { try { await navigator.clipboard.writeText(text); b.textContent = 'Copied!'; } catch { b.textContent = 'Copy failed'; } setTimeout(() => b.textContent = 'Copy', 1500); };
    body.after(b);
    const sp = document.createElement('button'); sp.type = 'button'; sp.className = 'copy speak'; sp.textContent = '🔊 Read aloud';
    sp.onclick = () => { if (speechSynthesis.speaking) { speechSynthesis.cancel(); sp.textContent = '🔊 Read aloud'; return; }
      const u = new SpeechSynthesisUtterance(body.innerText.slice(0, 6000)); u.onend = () => sp.textContent = '🔊 Read aloud'; speechSynthesis.speak(u); sp.textContent = '⏹ Stop reading'; };
    if ('speechSynthesis' in self) b.after(sp);
    window.__renderMath?.(body);
  }
}

function greeting() { const h = new Date().getHours(); return h < 5 ? 'Up late' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; }
function hello() {
  log.innerHTML = `<div class="hello"><button type="button" class="bolt" data-bolt aria-label="Nexus logo"><svg class="bob" width="100" height="100"><use href="#mascot"/></svg></button>
    <h2 class="grad"></h2><p>I'm Nexus. Ask me anything, or switch to Code to write and run code.</p>

    <div class="sec"><h3>✨ Ask me anything</h3><p>Questions, stories, code and ideas.</p><div class="chips"></div></div>
    <div class="hint"></div></div>`;
  { const gc = log.querySelector('#goCode'); if (gc) gc.onclick = () => setMode(true); }
  log.querySelector('h2').textContent = user?.guest ? `${greeting()}!` : `${greeting()}, ${user?.name || 'friend'}!`;
  log.querySelector('.hint').textContent = loadedModel ? 'Nexus is awake and ready. ⚡'
    : 'Nexus wakes up when you send your first message. The first time, NexusLink connects (with a progress bar). After that it starts in seconds.';
  const tiles = log.querySelector('.tiles'); if (tiles)
  for (const [icon, title, prompt, c] of BUILD) {
    const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', c);
    b.innerHTML = `<i>${icon}</i><b></b><small></small>`; b.querySelector('b').textContent = title; b.querySelector('small').textContent = prompt;
    b.onclick = () => send(prompt, true); tiles.append(b);
  }
  const chips = log.querySelector('.chips');
  for (const [icon, s, c] of ASK) {
    const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', c);
    b.innerHTML = `<i>${icon}</i><span></span>`; b.querySelector('span').textContent = s;
    b.onclick = () => send(s, false); chips.append(b);
  }
}
function render() {
  if (view === 'project' && project(activeProject)) { drawProject(project(activeProject)); renderList(); return; }
  view = 'chat';
  const c = chat();
  if (!c || !c.msgs.length) hello();
  else { log.innerHTML = ''; c.msgs.forEach(m => bubble(m.role, m.shown ?? m.content, m.files || [])); }
  const pj = project(activeProject);
  if (pj) {   // a bar showing which project this chat belongs to
    const bar = document.createElement('div'); bar.className = 'projbar'; bar.style.setProperty('--pc', pj.color);
    bar.innerHTML = '<span></span><button type="button">Open project</button>';
    bar.firstChild.textContent = `${pj.emoji} Project: ${pj.name}` + (pj.instructions.trim() || pj.files.length ? ' · Nexus is using its instructions and files' : '');
    bar.lastChild.onclick = () => openProject(pj.id);
    log.prepend(bar);
  }
  renderList();
}
function renderList() {
  const pbox = $('projs'); pbox.innerHTML = '';
  for (const pj of projects) {
    const row = document.createElement('div'); row.className = 'chat' + (pj.id === activeProject ? ' on' : '');
    const open = document.createElement('button'); open.type = 'button';
    const em = document.createElement('span'); em.className = 'pe'; em.textContent = pj.emoji;
    open.append(em, pj.name + ` (${chats.filter(c => c.projectId === pj.id).length})`);
    open.onclick = () => { if (!busy) openProject(pj.id); };
    row.append(open); pbox.append(row);
  }
  const box = $('chats'); box.innerHTML = '';
  const loose = chats.filter(c => !project(c.projectId));
  if (!loose.length) { box.innerHTML = '<div class="label" style="font-weight:600">No chats yet</div>'; return; }
  const openF = store.get('nx-open-folders', {});
  const ordered = loose.slice().sort((a, b) => ((a.folder || '') > (b.folder || '') ? 1 : (a.folder || '') < (b.folder || '') ? -1 : (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)));
  let lastF = null;
  for (const c of ordered) {
    if (c.folder && c.folder !== lastF) { lastF = c.folder; const f = c.folder, hd = document.createElement('button'); hd.type = 'button'; hd.className = 'fold';
      hd.textContent = (openF[f] === false ? '▸ ' : '▾ ') + '🗂 ' + f + ` (${loose.filter(k => k.folder === f).length})`;
      hd.onclick = () => { openF[f] = openF[f] === false; store.set('nx-open-folders', openF); renderList(); }; box.append(hd); }
    if (c.folder && openF[c.folder] === false) continue;
    const row = document.createElement('div'); row.className = 'chat' + (c.id === cur ? ' on' : '') + (c.pinned ? ' pinned' : '');
    const open = document.createElement('button'); open.type = 'button'; open.textContent = (c.pinned ? '📌 ' : '') + c.title;
    open.onclick = () => { if (busy) return; cur = c.id; activeProject = null; view = 'chat'; render(); setMode(false);
      if (!c.msgs.length) {   // the answer failed, so nothing was kept: say so instead of an empty screen
        log.innerHTML = ''; const n = document.createElement('div'); n.className = 'emptyChat';
        n.innerHTML = '<h3>💬 <span></span></h3><p>Nexus couldn\u2019t answer this one, so there are no messages saved yet.</p><button type="button" class="btn">↻ Ask again</button>';
        n.querySelector('span').textContent = c.title; n.querySelector('button').onclick = () => send(c.title); log.append(n);
      } };
    const x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.textContent = '✕'; x.setAttribute('aria-label', 'Delete chat: ' + c.title);
    x.onclick = () => { if (busy && c.id === cur) return; chats = chats.filter(k => k.id !== c.id); if (cur === c.id) cur = null; save(); render(); };
    const mk = (txt, label, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'x'; b.textContent = txt; b.title = label; b.setAttribute('aria-label', label + ': ' + c.title); b.onclick = fn; return b; };
    const pin = mk('📌', c.pinned ? 'Unpin' : 'Pin to top', () => { c.pinned = !c.pinned; save(); renderList(); });
    const rn = mk('✎', 'Rename', () => { const n = prompt('Rename chat:', c.title); if (n && n.trim()) { c.title = n.trim().slice(0, 60); save(); renderList(); } });
    const ex = mk('⬇', 'Export as text', () => { if (!c.msgs.length) return; window.__exportChat(c, false); });
    const pdf = mk('🖨', 'Save as PDF', () => { if (!c.msgs.length) return; window.__exportChat(c, true); });
    const fd = mk('🗂', 'Move to folder', () => { const names = [...new Set(chats.map(k => k.folder).filter(Boolean))];
      const n = prompt('Folder name (for example School, Coding, Fun). Leave empty to take it out of its folder.' + (names.length ? '\nYour folders: ' + names.join(', ') : ''), c.folder || '');
      if (n == null) return; c.folder = n.trim().slice(0, 30) || undefined; save(); renderList(); });
    if (c.folder) row.classList.add('infold');
    row.append(open, pin, rn, fd, ex, pdf, x); box.append(row);
  }
}

/* ---------- Projects: workspaces with their own chats, instructions and files ---------- */
const P_EMOJI = ['🚀', '🎮', '📚', '🎨', '🧪', '💼', '🌍', '🎵', '🏆', '🛠️', '🌱', '🧠'];
const P_COLOR = ['#8b5cf6', '#ff5fa2', '#14b8a6', '#f5a700', '#38bdf8', '#ff6b4a', '#84cc16'];
function newProject() {
  if (busy) return;
  const n = projects.length;
  const pj = { id: 'p' + Date.now().toString(36), name: 'New project ' + (n + 1), emoji: P_EMOJI[n % P_EMOJI.length], color: P_COLOR[n % P_COLOR.length], instructions: '', files: [] };
  projects.unshift(pj); save(); openProject(pj.id);
  setTimeout(() => { const i = log.querySelector('.pname'); i?.focus(); i?.select(); }, 0);
}
function openProject(id) { activeProject = id; view = 'project'; cur = null; setMode(false); render(); }
function drawProject(pj) {
  const pc = chats.filter(c => c.projectId === pj.id);
  log.innerHTML = `<div class="proj" style="--pc:${pj.color}">
    <div class="phead"><button type="button" class="pemoji" title="Change icon"></button><input class="pname" aria-label="Project name" maxlength="60"></div>
    <div class="pact"><button type="button" class="btn" data-a="chat">💬 New chat in this project</button><button type="button" class="ghost" data-a="code">💻 Open Code mode</button></div>
    <div class="pcard"><h3>📝 Instructions</h3><p>Tell Nexus what this project is about and how to help. It reads this in every chat in the project.</p>
      <textarea class="pins" placeholder="For example: This is my science fair project about volcanoes. Explain things simply and suggest experiments."></textarea></div>
    <div class="pcard"><h3>📎 Project files</h3><p>Files Nexus can use in every chat here: text, code, CSV, JSON or PDF. Nexus's memory is small, so it reads about the first 3,000 characters in total.</p>
      <div class="pfiles"></div><button type="button" class="ghost" data-a="add">📎 Add files</button><input type="file" class="pfile" multiple hidden></div>
    <div class="pcard"><h3>💬 Chats in this project</h3><div class="pchats"></div></div>
    <div><button type="button" class="ghost danger" data-a="del">🗑 Delete project</button></div></div>`;
  const q = sel => log.querySelector(sel);
  q('.pemoji').textContent = pj.emoji;
  q('.pemoji').onclick = () => { pj.emoji = P_EMOJI[(P_EMOJI.indexOf(pj.emoji) + 1) % P_EMOJI.length]; q('.pemoji').textContent = pj.emoji; save(); renderList(); };
  q('.pname').value = pj.name;
  q('.pname').oninput = () => { pj.name = q('.pname').value.trim() || 'Untitled project'; clearTimeout(drawProject.t); drawProject.t = setTimeout(() => { save(); renderList(); }, 500); };
  q('.pins').value = pj.instructions;
  q('.pins').oninput = () => { pj.instructions = q('.pins').value; clearTimeout(drawProject.t2); drawProject.t2 = setTimeout(save, 600); };
  const drawFilesP = () => {
    const box = q('.pfiles'); box.innerHTML = pj.files.length ? '' : '<span class="tip" style="color:var(--muted);font-size:14px">No files yet.</span>';
    for (const f of pj.files) {
      const c = document.createElement('span'); c.className = 'fchip'; c.innerHTML = '<span></span><button type="button">✕</button>';
      c.firstChild.textContent = (f.loading ? '⏳ ' : '📄 ') + f.name; c.lastChild.setAttribute('aria-label', 'Remove ' + f.name);
      c.lastChild.onclick = () => { pj.files = pj.files.filter(x => x !== f); save(); drawFilesP(); };
      box.append(c);
    }
  };
  drawFilesP();
  q('[data-a=add]').onclick = () => q('.pfile').click();
  q('.pfile').onchange = async e => {
    for (const f of [...e.target.files]) {
      const item = { name: f.name, text: '', loading: true }; pj.files.push(item); drawFilesP();
      try { item.text = (await readUpload(f)).trim().slice(0, 50000); if (!item.text) throw new Error('no text found in it'); delete item.loading; }
      catch (err) { pj.files = pj.files.filter(x => x !== item); alertP(`Couldn't read ${f.name}: ${err.message || err}`); }
      drawFilesP();
    }
    e.target.value = ''; save();
  };
  const list = q('.pchats');
  if (!pc.length) list.innerHTML = '<span style="color:var(--muted);font-size:14px">No chats yet. Start one with "New chat in this project".</span>';
  for (const c of pc) { const b = document.createElement('button'); b.type = 'button'; b.textContent = '💬 ' + c.title; b.onclick = () => { if (busy) return; cur = c.id; view = 'chat'; render(); }; list.append(b); }
  q('[data-a=chat]').onclick = () => { view = 'chat'; cur = null; render(); t.focus(); };
  q('[data-a=code]').onclick = () => setMode(true);
  q('[data-a=del]').onclick = () => {
    if (window.confirm && !window.confirm(`Delete "${pj.name}" and its ${pc.length} chat(s)? This can't be undone.`)) return;
    projects = projects.filter(x => x !== pj); chats = chats.filter(c => c.projectId !== pj.id);
    activeProject = null; view = 'chat'; cur = null; save(); render();
  };
}
function alertP(msg) { const n = document.createElement('div'); n.className = 'projbar'; n.style.setProperty('--pc', '#ff6b4a'); n.textContent = '⚠️ ' + msg; log.querySelector('.proj')?.prepend(n); setTimeout(() => n.remove(), 6000); }
// Project context added to Nexus's instructions in project chats (kept small: the model's memory is small).
function projectContext(pj) {
  if (!pj) return '';
  let out = `\n\nYou are working inside the user's project "${pj.name}".`;
  if (pj.instructions.trim()) out += `\nProject instructions from the user:\n${pj.instructions.trim().slice(0, 1500)}`;
  let room = 3000;
  for (const f of pj.files) { if (room <= 0) break; const part = f.text.slice(0, room); room -= part.length; out += `\n\n--- Project file: ${f.name}${part.length < f.text.length ? ' (beginning only)' : ''} ---\n${part}`; }
  return out;
}
$('newProj').onclick = newProject;

/* ---------- The AI engine: loaded only when the first message is sent ---------- */
/* ---------- Model lineup: smartest to smallest ---------- */
const MODELS = [
  { id: 'Qwen3.5-9B-q4f16_1-MLC', name: 'Nyx Max', base: 'Qwen 3.5 · 9B', tier: 'Max · Smartest', use: 'big', c: '#8b5cf6', smart: 5, speed: 2, mem: '≈ 7 GB graphics memory', best: 'Big projects: full websites and games, tricky code, long explanations.' },
  { id: 'Qwen3-8B-q4f16_1-MLC#55', name: 'Nyx 5.5', base: 'Qwen 3 · 8B · always reasons', tier: '5.5 · Deep thinker', use: 'big', c: '#7c3aed', smart: 5, speed: 1, mem: '≈ 6 GB graphics memory (same download as Nyx Very High)', best: 'Hard problems: always thinks step by step before answering, and gives longer, more careful answers. Slower than Very High.' },
  { id: 'Qwen3-8B-q4f16_1-MLC', name: 'Nyx Very High', base: 'Qwen 3 · 8B', tier: 'Very High', use: 'big', c: '#a855f7', smart: 5, speed: 2, mem: '≈ 6 GB graphics memory', best: 'Big projects and hard questions, with strong step-by-step reasoning.' },
  { id: 'Qwen3.5-4B-q4f16_1-MLC', name: 'Nyx High', base: 'Qwen 3.5 · 4B', tier: 'High · Recommended', use: 'every', c: '#ff5fa2', smart: 4, speed: 3, mem: '≈ 4 GB graphics memory', best: 'Everyday use: homework, writing, web pages and coding help.' },
  { id: 'Phi-4-mini-instruct-q4f16_1-MLC', name: 'Nyx High Code', base: 'Microsoft Phi-4 mini · 3.8B', tier: 'High · Code & math', use: 'every', c: '#14b8a6', smart: 4, speed: 3, mem: '≈ 3.5 GB graphics memory', best: 'Coding and math: explaining code, fixing bugs, solving problems.' },
  { id: 'Llama-3.2-3B-Instruct-q4f16_1-MLC', name: 'Nyx Medium', base: 'Meta Llama 3.2 · 3B', tier: 'Medium · Writing', use: 'small', c: '#ff6b4a', smart: 3, speed: 4, mem: '≈ 2.5 GB graphics memory', best: 'Small projects: friendly chat, stories, emails and summaries.' },
  { id: 'Qwen3.5-2B-q4f16_1-MLC', name: 'Nyx Low', base: 'Qwen 3.5 · 2B', tier: 'Low · Fast', use: 'small', c: '#f5a700', smart: 3, speed: 4, mem: '≈ 2.5 GB graphics memory', best: 'Small projects and quick answers on most computers.' },
  { id: 'Qwen3.5-0.8B-q4f16_1-MLC', name: 'Nyx Very Low', base: 'Qwen 3.5 · 0.8B', tier: 'Very Low · Tiny', use: 'small', c: '#38bdf8', smart: 2, speed: 5, mem: '≈ 1.6 GB graphics memory', best: 'Tiny tasks: short questions and simple edits on older computers.' },
  { id: 'Qwen3-0.6B-q4f16_1-MLC', name: 'Nyx Flash', base: 'Qwen 3 · 0.6B', tier: 'Flash · Fastest', use: 'small', c: '#eab308', smart: 2, speed: 5, mem: '≈ 1.4 GB graphics memory', best: 'Fastest replies on Chromebooks and slow computers. Answers are a bit simpler.' },
  { id: 'cpu', name: 'Nyx Anywhere', base: 'Small Qwen · runs on the processor', tier: 'Any computer', use: 'small', c: '#84cc16', smart: 1, speed: 1, mem: 'No graphics card needed', best: 'When nothing else works: runs on any computer, but slowly.' },
];
const modelInfo = id => MODELS.find(m => m.id === id);
const MAX_ID = 'Qwen3.5-9B-q4f16_1-MLC';
function applyMax() { const on = sel.value === MAX_ID; if (on) document.documentElement.dataset.max = ''; else delete document.documentElement.dataset.max; $('maxNote').hidden = !on; }
sel.addEventListener('change', applyMax);
// Nyx Max is locked behind a special code. Only a SHA-256 fingerprint of the code is in this page, not the code itself.
// (This is a site without a server, so the lock keeps most people out but is not real security.)
const MAX_CODE_HASH = '9cdc207a55907b520b57a948f5c100aff19cd539bd3cdf85a48623357e1f3f55';
let maxUnlocked = (() => { try { return JSON.parse(localStorage.getItem('pika-max-unlocked')) === true; } catch { return false; } })();
let maxTemp = (() => { try { return +(localStorage.getItem('pika-max-until') || 0); } catch { return 0; } })();
if (maxTemp > Date.now()) maxUnlocked = true;   // unlocked for 30 minutes by the Cookie Bakery secret
setInterval(() => { if (maxTemp && Date.now() > maxTemp) { maxTemp = 0; try { localStorage.removeItem('pika-max-until'); } catch {} if (localStorage.getItem('pika-max-unlocked') !== 'true') lockMax(); } }, 10000);
addEventListener('nexus-max-temp', () => { maxTemp = Date.now() + 30 * 60 * 1000; try { localStorage.setItem('pika-max-until', String(maxTemp)); } catch {} maxUnlocked = true; labelModels(); if ($('mdl').classList.contains('on')) drawModels(); });
let lastSel = null;
function labelModels() {
  for (const o of sel.options) { const m = modelInfo(o.value); o.textContent = (m.id === MAX_ID ? (maxUnlocked ? '🔓 ' : '🔒 ') : '') + m.name + (m.id === (LOW_END ? SAFE_ID : 'Qwen3.5-4B-q4f16_1-MLC') ? (LOW_END ? ' (best for this computer)' : ' (recommended)') : ''); }
}
async function sha256(text) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map(b => b.toString(16).padStart(2, '0')).join(''); }
let lockMode = 'max';   // 'max': unlock Nyx Max. 'secret': the hidden box behind the logo.
function lockMax() {   // put the lock back: Nyx Max needs the code again
  maxUnlocked = false; try { localStorage.removeItem('pika-max-unlocked'); } catch {}
  if (sel.value === MAX_ID) chooseModel(LOW_END ? SAFE_ID : 'Qwen3.5-4B-q4f16_1-MLC');
  labelModels(); applyMax(); if (typeof drawUmbra === 'function') drawUmbra();
  if ($('mdl').classList.contains('on')) drawModels();
}
function openLock(mode = 'max') {
  lockMode = mode;
  $('lockTitle').textContent = mode === 'secret' ? '⚡ Secret code' : 'Unlock Nyx Max';
  $('lockText').textContent = mode === 'secret' ? 'Enter a secret code.' : 'Nyx Max is locked. Enter the special code to use it.';
  $('lockCode').placeholder = mode === 'secret' ? 'Secret code' : 'Special code';
  $('lockErr').textContent = ''; $('lockCode').value = ''; $('lockDlg').classList.add('on'); $('lockCode').focus();
}
// Clicking a lightning-bolt logo opens the secret box (the welcome logo is redrawn, so listen on the page).
/* (Clicking the logo no longer opens the secret code box.) */
function closeLock() { $('lockDlg').classList.remove('on'); }
// Chromebooks and low-memory computers: big models can use up all memory and freeze the whole machine.
const LOW_END = /CrOS/.test(navigator.userAgent) || (navigator.deviceMemory > 0 && navigator.deviceMemory <= 4);
const SAFE_ID = 'Qwen3-0.6B-q4f16_1-MLC';   // Nyx Flash
const SMALL_IDS = [SAFE_ID, 'Qwen3.5-0.8B-q4f16_1-MLC', 'cpu'];
if (LOW_END) forceSmall = true;   // normal-size memory only
const IS_SAFARI = /^((?!chrome|chromium|crios|fxios|edg|android).)*safari/i.test(navigator.userAgent);
if (IS_SAFARI) forceSmall = true;   // Safari's graphics limits are stricter: the long-memory setting can fail there
const okBig = id => store.get('pika-big-ok:' + id, false);
function riskyOk(id) {   // ask before loading a model that may crash this computer
  if (!LOW_END || SMALL_IDS.includes(id) || okBig(id)) return true;
  const yes = !window.confirm || window.confirm(`${modelInfo(id).name} needs ${modelInfo(id).mem.replace('≈ ', 'about ')}. On this computer (it looks like a Chromebook or has little memory) it may freeze or crash the whole computer.\n\nTry it anyway?`);
  if (yes) store.set('pika-big-ok:' + id, true);
  return yes;
}
function chooseModel(id) {   // the one way to switch models from the UI: respects the Nyx Max lock
  if (!riskyOk(id)) return false;
  if (id === MAX_ID && !maxUnlocked) { openLock(); return false; }
  sel.value = id; lastSel = id; sel.dispatchEvent(new Event('change')); return true;
}
// The menu: if someone picks locked Nyx Max, put the old choice back before anything else sees it, and ask for the code.
sel.addEventListener('input', () => {
  if (sel.value === MAX_ID && !maxUnlocked) { sel.value = lastSel || 'Qwen3.5-4B-q4f16_1-MLC'; openLock(); }
  else if (!riskyOk(sel.value)) sel.value = lastSel || SAFE_ID;
  else lastSel = sel.value;
});
$('lockCancel').onclick = closeLock;
$('lockDlg').addEventListener('click', e => { if (e.target.id === 'lockDlg') closeLock(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && $('lockDlg').classList.contains('on')) closeLock(); });
$('lockForm').addEventListener('submit', async e => {
  e.preventDefault();
  const code = $('lockCode').value.trim();
  if (!code) { $('lockErr').textContent = 'Type the special code.'; return; }
  const isMaxCode = await sha256(code) === MAX_CODE_HASH;
  if (!isMaxCode) {
    $('lockErr').textContent = "That code isn't right."; $('lockCode').select();
    const c = $('lockForm'); c.classList.remove('bad'); void c.offsetWidth; c.classList.add('bad'); return;
  }
  maxUnlocked = true; try { localStorage.setItem('pika-max-unlocked', 'true'); } catch {}
  closeLock(); labelModels(); chooseModel(MAX_ID); closeModels();
});
const isQwen = () => sel.value === 'cpu' || /^Qwen/.test(sel.value);   // only Qwen models understand the thinking switch
for (const m of MODELS) sel.add(new Option(m.name + (m.id === 'Qwen3.5-4B-q4f16_1-MLC' ? ' (recommended)' : ''), m.id));
const savedModel = (() => { try { return JSON.parse(localStorage.getItem('pika-model')); } catch { return null; } })();
const DEFAULT_ID = LOW_END ? SAFE_ID : 'Qwen3.5-4B-q4f16_1-MLC';
sel.value = modelInfo(savedModel) && !(savedModel === MAX_ID && !maxUnlocked) && !(LOW_END && !SMALL_IDS.includes(savedModel) && !okBig(savedModel)) ? savedModel : DEFAULT_ID;
// Chromebooks that were on Nyx Very Low move to the faster Nyx Flash once.
if (LOW_END && sel.value === 'Qwen3.5-0.8B-q4f16_1-MLC' && !store.get('pika-flash-moved', false)) { sel.value = SAFE_ID; store.set('pika-model', SAFE_ID); }
store.set('pika-flash-moved', true);
lastSel = sel.value; labelModels();
applyMax();
let mFilter = 'all';
const bars = (n, max = 5) => Array.from({ length: max }, (_, i) => `<span class="${i < n ? 'on' : ''}"></span>`).join('');
function drawModels() {
  const g = $('mgrid'); g.innerHTML = '';
  for (const m of MODELS) {
    if (mFilter !== 'all' && m.use !== mFilter) continue;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'mcard'; b.style.setProperty('--c', m.c);
    b.setAttribute('aria-pressed', sel.value === m.id);
    b.innerHTML = `<span class="tier"></span><b></b><span class="base"></span><span class="best"></span>
      <span class="meter">Smarts<i>${bars(m.smart)}</i>Speed<i>${bars(m.speed)}</i></span><span class="mem"></span>${sel.value === m.id ? '<span class="now">✓ In use</span>' : m.id === MAX_ID ? `<span class="lock">${maxUnlocked ? '🔓 Unlocked' : '🔒 Locked'}</span>` : ''}`;
    b.querySelector('.tier').textContent = m.tier; b.querySelector('b').textContent = m.name;
    b.querySelector('.base').textContent = m.base; b.querySelector('.best').textContent = m.best; b.querySelector('.mem').textContent = '💾 ' + m.mem;
    b.onclick = e => { if (busy) return; if (e.target.closest('.relock')) return; if (chooseModel(m.id)) closeModels(); };
    if (m.id === MAX_ID && maxUnlocked) {
      const r = document.createElement('span'); r.className = 'relock'; r.setAttribute('role', 'button'); r.tabIndex = 0; r.textContent = '🔒 Lock again';
      const relock = ev => { ev.stopPropagation(); lockMax(); };
      r.onclick = relock; r.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); relock(ev); } };
      b.append(r);
    }
    g.append(b);
  }
}
function openModels() { drawModels(); $('mdl').classList.add('on'); $('mdlClose').focus(); }
function closeModels() { $('mdl').classList.remove('on'); }
$('cmpBtn').onclick = openModels;
$('mdlClose').onclick = closeModels;
$('mdl').addEventListener('click', e => { if (e.target.id === 'mdl') closeModels(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && $('mdl').classList.contains('on')) closeModels(); });
document.querySelectorAll('.mfilter button').forEach(b => b.onclick = () => {
  mFilter = b.dataset.f; document.querySelectorAll('.mfilter button').forEach(x => x.setAttribute('aria-pressed', x === b)); drawModels();
});

// "f32" builds work on graphics cards that lack (or mishandle) 16-bit float support.
const baseId = () => sel.value.split('#')[0];   // Nyx 5.5 is Qwen3-8B with its own settings
const realId = () => sel.value === 'cpu' ? 'cpu' : useF32 ? baseId().replace('q4f16_1', 'q4f32_1') : baseId();
const NYX55 = 'Qwen3-8B-q4f16_1-MLC#55';
// Backup brain that runs on the processor (CPU) with wllama, for computers whose graphics card can't run Nexus.
const WLLAMA = '4.1.0';
const CPU_MODELS = [   // tried in order until one downloads
  { repo: 'unsloth/Qwen3.5-0.8B-GGUF', quant: 'Q4_K_M' },
  { repo: 'Qwen/Qwen3-0.6B-GGUF', quant: 'Q8_0' },
  { repo: 'unsloth/Qwen3-1.7B-GGUF', quant: 'Q4_K_M' },
];
async function makeCpuEngine(report) {
  const { Wllama } = await import(`https://cdn.jsdelivr.net/npm/@wllama/wllama@${WLLAMA}/esm/index.js`);
  const wl = new Wllama({ default: `https://cdn.jsdelivr.net/npm/@wllama/wllama@${WLLAMA}/esm/wasm/wllama.wasm` });
  let lastErr;
  for (const m of CPU_MODELS) {
    try {
      await wl.loadModelFromHF(m, {
        n_ctx: SMALL_CONTEXT, n_gpu_layers: 0,   // 0 = never touch the graphics card
        progressCallback: ({ loaded, total }) => report({ progress: total ? loaded / total : 0, text: `NexusLink is connecting… ${Math.round(loaded / 1048576)} of ${Math.round(total / 1048576)} MB` }),
      });
      lastErr = null; break;
    } catch (e) { lastErr = e; }
  }
  if (lastErr) throw lastErr;
  let ctrl = null;
  return {
    cpu: true,
    chat: { completions: { create: async o => {
      ctrl = new AbortController();
      const msgs = o.messages.map(m => ({ ...m }));
      if (!o.extra_body?.enable_thinking) msgs[msgs.length - 1].content += ' /no_think';   // Qwen: skip slow hidden reasoning
      return wl.createChatCompletion({ messages: msgs, stream: true, max_tokens: o.max_tokens, temperature: o.temperature, abortSignal: ctrl.signal });
    } } },
    interruptGenerate() { ctrl?.abort(); },
    async unload() { await wl.exit(); },
  };
}
function ensureModel() {
  applyMax();
  const id = realId();
  if (loadedModel === id) return Promise.resolve();
  if (loading) return loading;
  loading = (async () => {
    const report = r => onProgress?.(r);
    if (!navigator.gpu && id !== 'cpu') { sel.value = 'cpu'; return void await ensureModelCpu(report); }
    if (id === 'cpu') return void await ensureModelCpu(report);
    if (engine?.cpu) { try { await engine.unload(); } catch {} engine = null; }
    if (!useF32) { try { const ad = await navigator.gpu.requestAdapter(); if (ad && !ad.features.has('shader-f16')) useF32 = true; } catch {} }
    webllm ??= await import(`https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@${VERSION}/lib/index.js`);
    const appConfig = { ...webllm.prebuiltAppConfig, cacheBackend: location.protocol === 'file:' ? 'indexeddb' : 'cache' };
    // Ask the browser to keep the downloaded brain (otherwise it may delete it to save space), and check if it's already here.
    try { await navigator.storage?.persist?.(); } catch {}
    try { fromCache = await webllm.hasModelInCache(id, appConfig); } catch { fromCache = null; }
    report({ progress: 0, text: '' });
    if (!engine) engine = new webllm.MLCEngine({ appConfig, initProgressCallback: report });
    if (forceSmall) { await engine.reload(id); ctxSize = SMALL_CONTEXT; }
    else try { await engine.reload(id, { context_window_size: BIG_CONTEXT }); ctxSize = BIG_CONTEXT; }
    catch {   // a failed load leaves the engine half torn down: start a brand-new one, then use normal-size memory
      onProgress?.({ text: 'Trying a smaller memory size for this computer…', progress: 0 });
      try { await engine.unload(); } catch {}
      engine = new webllm.MLCEngine({ appConfig, initProgressCallback: report });
      await engine.reload(id); ctxSize = SMALL_CONTEXT; forceSmall = true;
    }
    loadedModel = id;
  })().finally(() => { loading = null; });
  return loading;
}

async function ensureModelCpu(report) {
  if (engine) { try { await engine.unload(); } catch {} engine = null; }
  engine = await makeCpuEngine(report);
  ctxSize = SMALL_CONTEXT; loadedModel = 'cpu';
}

function history(msgs, pj = null) {
  const extra = projectContext(pj);
  const budget = Math.max(1500, (ctxSize - 2500) * 3 - extra.length);   // rough characters that fit, leaving room for the answer
  const out = []; let used = 0;
  for (let i = msgs.length - 1; i >= 0; i--) {
    used += msgs[i].content.length;
    if (used > budget && out.length) break;
    out.unshift({ role: msgs[i].role, content: msgs[i].content });
  }
  if (out[0]?.role === 'assistant') out.shift();
  return [{ role: 'system', content: persona(user?.guest ? 'a guest' : user?.name || 'the user') + extra }, ...out];
}

/* ---------- Uploads: Nexus reads text, code, CSV/JSON and PDF files ---------- */
let pending = [];   // [{ name, text, cut }]
const FILE_BUDGET = 6000;   // characters of files sent with one message (Nexus's memory is small)
const TEXT_EXT = /\.(txt|md|markdown|html?|css|js|mjs|jsx|ts|tsx|json|csv|tsv|xml|ya?ml|toml|ini|py|java|c|h|cpp|hpp|cc|cs|go|rb|php|rs|swift|kt|kts|sql|sh|bat|ps1|lua|r|dart|scala|vue|svelte|log)$/i;
const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/';
let pdfjs = null;
async function pdfText(file) {
  if (!pdfjs) {
    pdfjs = await import(PDFJS + 'pdf.min.mjs');
    if (location.protocol === 'file:') pdfjs.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.mjs';   // opened as a file: pdf.js reads on the main page
    else {
      const src = await (await fetch(PDFJS + 'pdf.worker.min.mjs')).text();   // run the worker from a blob (browsers block cross-site workers)
      pdfjs.GlobalWorkerOptions.workerPort = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), { type: 'module' });
    }
  }
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  let out = '';
  for (let i = 1; i <= doc.numPages && out.length < 40000; i++) {
    const page = await (await doc.getPage(i)).getTextContent();
    out += page.items.map(it => it.str + (it.hasEOL ? '\n' : '')).join(' ') + '\n\n';
  }
  return out.trim();
}
async function readUpload(file) {
  if (file.type.startsWith('image/')) throw new Error("Nexus can't see pictures yet, only text, code and PDF files");
  if (file.size > 20e6) throw new Error('that file is too big (over 20 MB)');
  if (/\.pdf$/i.test(file.name) || file.type === 'application/pdf') return pdfText(file);
  if (TEXT_EXT.test(file.name) || file.type.startsWith('text/') || /json|xml|javascript/.test(file.type)) return file.text();
  const txt = await file.text();
  if (/\u0000/.test(txt.slice(0, 2000))) throw new Error("Nexus can only read text-based files (like .txt, .csv, code or PDF)");
  return txt;
}
async function addUploads(list) {
  for (const f of list) {
    const chip = { name: f.name, text: '', loading: true }; pending.push(chip); drawFiles();
    try { chip.text = (await readUpload(f)).trim(); if (!chip.text) throw new Error('no text found in it'); }
    catch (e) { pending = pending.filter(x => x !== chip); status2(`Couldn't read ${f.name}: ${e.message || e}`); }
    chip.loading = false; drawFiles();
  }
}
function status2(msg) { const n = document.querySelector('#f .note'); n.textContent = '⚠️ ' + msg; n.style.color = 'var(--coral)'; setTimeout(() => { n.textContent = NOTE; n.style.color = ''; }, 6000); }
const NOTE = document.querySelector('#f .note').textContent;
function drawFiles() {
  const box = $('files'); box.innerHTML = '';
  for (const f of pending) {
    const c = document.createElement('span'); c.className = 'fchip';
    c.innerHTML = '<span></span><button type="button">✕</button>';
    c.firstChild.textContent = (f.loading ? '⏳ ' : '📄 ') + f.name;
    c.lastChild.setAttribute('aria-label', 'Remove ' + f.name);
    c.lastChild.onclick = () => { pending = pending.filter(x => x !== f); drawFiles(); };
    box.append(c);
  }
}
function withFiles(text, files) {
  if (!files.length) return text;
  let room = FILE_BUDGET, out = text + '\n\nThe user attached these files:';
  for (const f of files) {
    const part = f.text.slice(0, Math.max(0, room)); room -= part.length;
    out += `\n\n--- File: ${f.name}${part.length < f.text.length ? ' (only the beginning fits, it was cut off)' : ''} ---\n${part}`;
  }
  return out;
}
$('attach').onclick = () => $('file').click();
$('file').addEventListener('change', e => { addUploads([...e.target.files]); e.target.value = ''; });
{ let depth = 0; const main = document.querySelector('.main');
  main.addEventListener('dragenter', e => { if ([...e.dataTransfer.types].includes('Files')) { depth++; document.body.classList.add('drag'); } });
  main.addEventListener('dragleave', () => { if (--depth <= 0) { depth = 0; document.body.classList.remove('drag'); } });
  main.addEventListener('dragover', e => e.preventDefault());
  main.addEventListener('drop', e => { e.preventDefault(); depth = 0; document.body.classList.remove('drag');
    const fs = [...e.dataTransfer.files]; if (!fs.length) return;
    if (document.body.classList.contains('codeMode')) openCodeFile(fs[0]); else addUploads(fs); });
}

/* (Umbra mode was removed.) */
const umbraActive = () => false;
function drawUmbra() {}
try { localStorage.removeItem('pika-umbra-unlocked'); localStorage.removeItem('pika-umbra-on'); } catch {}

/* ---------- Quick replies: less to read and write, so slow computers answer sooner ---------- */
let quickOn = store.get('pika-quick', LOW_END);
const COMPACT = name => `You are Nexus, a friendly AI helper talking with ${name}. Reply in English, clearly and briefly, using Markdown. Never use LaTeX or dollar signs for math. For a web page, write one complete HTML file in a single \`\`\`html code block.${aboutUser(450)}`;
function drawQuick() { $('quickBtn').setAttribute('aria-pressed', quickOn); $('quickBtn').textContent = quickOn ? '⚡ Quick replies: on' : '⚡ Quick replies'; }
$('quickBtn').onclick = () => { quickOn = !quickOn; store.set('pika-quick', quickOn); drawQuick(); t.focus(); };
drawQuick();

async function send(text, webPage = $('web').getAttribute('aria-pressed') === 'true') {
  text = text.trim();
  if (busy || !user) return;
  if (pending.some(f => f.loading)) return status2('Wait a moment, Nexus is still reading your file.');
  if (!text && pending.length) text = 'Please read the attached file and tell me what is in it.';
  if (!text) return;
  if (user.guest && guestUsed() >= GUEST_LIMIT) {
    t.value = text; fit();
    showGate('up', `You've used your ${GUEST_LIMIT} free questions. Create a free account to keep chatting. Your guest chats will move into it.`);
    return;
  }
  const thinkHard = $('think').getAttribute('aria-pressed') === 'true';
  let c = chat();
  if (view === 'project') { view = 'chat'; cur = null; }
  if (!c || view !== 'chat') { c = { id: Date.now().toString(36), title: text.slice(0, 40), msgs: [], ...(activeProject ? { projectId: activeProject } : {}) }; chats.unshift(c); cur = c.id; render(); log.querySelectorAll(':scope > :not(.projbar)').forEach(n => n.remove()); }
  else { chats = [c, ...chats.filter(k => k !== c)]; log.querySelector('.hello')?.remove(); log.querySelector('.emptyChat')?.remove(); }
  const files = pending; pending = []; drawFiles();
  c.msgs.push({ role: 'user', content: withFiles(text, files), shown: text, files: files.map(f => f.name) }); save(); renderList();
  if (user.guest) { store.set('pika-guest-used', guestUsed() + 1); updateLeft(); }
  bubble('user', text, files.map(f => f.name));
  const out = bubble('assistant', ''); out.classList.add('thinking');
  const body = out.querySelector('.body');
  busy = true; stopFlag = false; go.textContent = '■'; go.setAttribute('aria-label', 'Stop'); t.value = ''; fit(); sel.disabled = true;
  let full = '';
  try {
    if (loadedModel !== realId()) {
      body.innerHTML = '<div class="wake"><span class="zap">⚡</span> NexusLink is connecting…<div class="prog"><div></div></div><small>The first time takes a while. Next time NexusLink connects in seconds.</small></div>';
      onProgress = r => {
        const bar = body.querySelector('.prog div'); if (bar) bar.style.width = Math.round((r.progress || 0) * 100) + '%';
        const s = body.querySelector('small'); const pc = Math.round((r.progress || 0) * 100);
        if (s) s.textContent = /smaller memory/.test(r.text || '') ? r.text
          : fromCache ? `📦 Already downloaded: loading from this computer, no internet needed… ${pc}%`
          : fromCache === false ? `⬇️ Downloading once (only the first time)… ${pc}%` : `${pc}% connected`;
      };
      await ensureModel();
      onProgress = null;
      if (stopFlag) throw Object.assign(new Error('stopped'), { stopped: true });
    }
    body.innerHTML = `<span class="zap">${umbraActive() ? '🌙' : '⚡'}</span> ${umbraActive() ? 'Umbra mode…' : thinkHard ? 'Nexus is thinking hard…' : webPage ? 'Nexus is building your page…' : 'Nexus is thinking…'}`;
    let msgs = history(c.msgs, project(c.projectId));
    const fast = umbraActive(), quick = !fast && quickOn;
    if (quick) {   // Quick replies: short instructions, last few messages, short answers
      const pj = project(c.projectId);
      msgs = [{ role: 'system', content: COMPACT(user?.guest ? 'a guest' : user?.name || 'the user') + (pj ? projectContext(pj).slice(0, 1800) : '') }, ...msgs.slice(1).slice(-4)];
      if (msgs[1]?.role === 'assistant') msgs.splice(1, 1);
    }
    if (fast) {   // Umbra: shorter history and a speed instruction
      msgs = [msgs[0], ...msgs.slice(1).slice(-3)];
      if (msgs[1]?.role === 'assistant') msgs.splice(1, 1);
      msgs[0] = { role: 'system', content: msgs[0].content + '\n- SPEED MODE: answer directly and briefly. No introduction, no repeating the question, no extra examples unless asked. Web pages and code stay complete.' };
    }
    if (mathOn) msgs[0] = { role: 'system', content: msgs[0].content + MATH_HINT };
    if (webPage) msgs[msgs.length - 1] = { role: 'user', content: msgs[msgs.length - 1].content + WEB_HINT };
    const chunks = await engine.chat.completions.create({
      messages: msgs, stream: true,
      max_tokens: Math.min(quick ? (webPage ? 2500 : 450) : fast ? (webPage ? 3500 : 700) : webPage || thinkHard || sel.value === NYX55 ? 4000 : 2000, ctxSize - 1000),
      temperature: fast || quick ? 0.5 : thinkHard ? 0.6 : 0.7,
      ...(isQwen() ? { extra_body: { enable_thinking: (thinkHard || sel.value === NYX55) && !fast && !quick } } : {}),
    });
    const t0 = performance.now(); let tFirst = 0;
    for await (const ch of chunks) {
      full += ch.choices[0]?.delta?.content || '';
      const shown = clean(full);
      if (shown && !tFirst) tFirst = performance.now();
      if (shown && window.__typeOn?.() !== false) { out.classList.remove('thinking'); setReply(out, shown, false); scroller.scrollTop = scroller.scrollHeight; }
      else if (shown) { const w = shown.split(/\s+/).length; if (!(w % 15)) out.querySelector('.body').innerHTML = `<span class="zap">⚡</span> Nexus is writing… ${w} words`; }
      if (stopFlag) { engine.interruptGenerate(); break; }
    }
    const answer = (clean(full) || '(Nexus had nothing to say. Try asking another way.)') + (stopFlag ? '\n\n*(Stopped.)*' : '');
    c.msgs.push({ role: 'assistant', content: answer }); save(); gpuRetries = 0; send.restarted = 0;
    track('msgs'); if (htmlBlocks(answer).length) track('pages');
    out.classList.remove('thinking'); setReply(out, answer);
    {   // speed readout: which model answered and how fast
      const secs = (performance.now() - t0) / 1000, words = clean(full).split(/\s+/).filter(Boolean).length;
      const gen = tFirst ? (performance.now() - tFirst) / 1000 : secs;
      const sp = document.createElement('div'); sp.className = 'speed';
      sp.textContent = `${modelInfo(sel.value)?.name || 'Nexus'} · ${secs.toFixed(1)} s · ${gen > 0.2 ? Math.round(words / gen) : words} words/s${quick ? ' · Quick' : fast ? ' · Umbra' : ''}`;
      out.querySelector('.body').after(sp);
    }
    if (webPage && !stopFlag) { const pages = htmlBlocks(answer); if (pages.length) openPreview(pages.at(-1)); }
  } catch (e) {
    onProgress = null;
    c.msgs.pop(); save();
    if (files.length && !pending.length) { pending = files; drawFiles(); }
    if (user?.guest) { store.set('pika-guest-used', Math.max(0, guestUsed() - 1)); updateLeft(); }   // failed questions don't count
    // Graphics-card errors (out of GPU memory, lost device): restart the engine smaller and try again by itself.
    const disposed = /disposed|already deleted|deleted object|instance (was )?deleted|tokenizer/i.test(String(e?.message || e));
    if (disposed && !e?.stopped && (send.restarted || 0) < 2) {   // the engine broke: start a fresh one and try again once
      send.restarted = (send.restarted || 0) + 1;
      try { await engine?.unload(); } catch {}
      engine = null; loadedModel = null; forceSmall = true;
      out.previousElementSibling?.remove(); out.remove();
      busy = false; go.textContent = '↑'; go.setAttribute('aria-label', 'Send'); sel.disabled = false;
      return send(text === 'Please read the attached file and tell me what is in it.' ? '' : text, webPage);
    }
    const gpuErr = /GPU|mapAsync|getMappedRange|mapped|device (was )?lost|out of memory|OOM|buffer|validation|allocation/i.test(String(e?.message || e));
    if (gpuErr && !e?.stopped && gpuRetries < 3 && sel.value !== 'cpu') {
      gpuRetries++;
      try { await engine?.unload(); } catch {}
      engine = null; loadedModel = null; forceSmall = true; useF32 = true;
      // (fallbacks last for this visit only, so a fixed bug or a better moment can use the graphics card again)
      if (gpuRetries === 2) sel.value = 'Qwen3.5-0.8B-q4f16_1-MLC';
      if (gpuRetries === 3) sel.value = 'cpu';   // graphics card can't do it right now: use the processor for this visit   // graphics card can't do it: use the processor
      out.previousElementSibling?.remove(); out.remove();
      busy = false; go.textContent = '↑'; go.setAttribute('aria-label', 'Send'); sel.disabled = false;
      return send(text === 'Please read the attached file and tell me what is in it.' ? '' : text, webPage);
    }
    out.classList.remove('thinking'); out.classList.add('err');
    body.textContent = e?.stopped ? 'Stopped.' : 'Nexus couldn\'t answer: ' + (e?.message || e) + '. If this keeps happening, pick "Nyx Anywhere" in Compare models. (Nexus v18)';
  }
  busy = false; go.textContent = '↑'; go.setAttribute('aria-label', 'Send'); sel.disabled = false; t.focus();
  if (user?.guest && guestUsed() >= GUEST_LIMIT) $('left').textContent = 'No free questions left. Sign up to keep going!';
}

/* ---------- Code mode: write code, run it, and get Nexus's help ---------- */
const LANGS = [
  ['html', 'HTML (web page)', 'html'], ['css', 'CSS', 'css'], ['javascript', 'JavaScript', 'js'], ['typescript', 'TypeScript', 'ts'],
  ['python', 'Python', 'py'], ['java', 'Java', 'java'], ['c', 'C', 'c'], ['cpp', 'C++', 'cpp'], ['csharp', 'C#', 'cs'],
  ['go', 'Go', 'go'], ['rust', 'Rust', 'rs'], ['php', 'PHP', 'php'], ['ruby', 'Ruby', 'rb'], ['swift', 'Swift', 'swift'],
  ['kotlin', 'Kotlin', 'kt'], ['sql', 'SQL', 'sql'], ['bash', 'Shell / Bash', 'sh'], ['other', 'Other', 'txt'],
];
const EXT = { htm: 'html', mjs: 'javascript', jsx: 'javascript', tsx: 'typescript', h: 'c', hpp: 'cpp', cc: 'cpp', kts: 'kotlin', bash: 'bash', md: 'other' };
for (const [id, , ext] of LANGS) EXT[ext] ??= id;
const STARTER = {
  html: '<!DOCTYPE html>\n<html>\n<head>\n  <title>My page</title>\n  <style>\n    body { font-family: sans-serif; background: linear-gradient(135deg, #ffcf1f, #ff5fa2); min-height: 100vh; margin: 0; display: grid; place-items: center; }\n    h1 { color: white; font-size: 48px; }\n  </style>\n</head>\n<body>\n  <h1>Hello from Nexus! ⚡</h1>\n</body>\n</html>\n',
  css: 'h1 {\n  color: #8b5cf6;\n}\n\nbutton {\n  background: #ffcf1f;\n  border: none;\n  border-radius: 12px;\n  padding: 10px 18px;\n}\n',
  javascript: '// Press Run to see the output below\nfunction greet(name) {\n  return "Hello, " + name + "!";\n}\n\nconsole.log(greet("Nexus"));\n',
  python: '# Press Run! When the program asks a question, type your answer in the output and press Enter.\nname = input("What is your name? ")\nprint(f"Hello, {name}! ⚡")\n\nfor i in range(1, 6):\n    print(i, "squared is", i * i)\n',
};
const RUNNABLE = new Set(['html', 'css', 'javascript', 'python']);
const langName = id => LANGS.find(l => l[0] === id)?.[1] || id;
const ed = $('ed'), gut = $('gut'), langSel = $('lang');
for (const [id, name] of LANGS) langSel.add(new Option(name, id));
let helpOn = store.get('pika-help', true), autoTimer = null, liveTimer = null, lastChecked = '', helpBusy = false;

function setMode(code) {
  document.body.classList.toggle('codeMode', code);
  $('modeChat').setAttribute('aria-pressed', !code); $('modeCode').setAttribute('aria-pressed', code);
  document.body.classList.remove('menu');
  if (code) { drawGutter(); refreshOutput(); ed.focus(); } else t.focus();
}
$('modeChat').onclick = () => setMode(false);
$('modeCode').onclick = () => setMode(true);

function loadCode() { langSel.value = codeState.lang; ed.value = codeState.text; lastChecked = ''; drawGutter(); layoutCode(); refreshOutput(); }
function storeCode() { codeState = { lang: langSel.value, text: ed.value }; clearTimeout(storeCode.t); storeCode.t = setTimeout(save, 800); }
function openInCode(text, lang) { codeState = { lang, text }; loadCode(); save(); setMode(true); }
async function openCodeFile(f) {
  try {
    if (f.size > 2e6) throw new Error('that file is too big for the editor');
    const lang = EXT[(f.name.split('.').pop() || '').toLowerCase()] || 'other';
    openInCode(await f.text(), lang);
  } catch (e) { $('helpOut').innerHTML = ''; const p = document.createElement('p'); p.className = 'tip'; p.textContent = "Couldn't open that file: " + (e.message || e); $('helpOut').append(p); }
}
$('openFile').onclick = () => $('codeFile').click();
$('codeFile').addEventListener('change', e => { if (e.target.files[0]) openCodeFile(e.target.files[0]); e.target.value = ''; });
$('saveFile').onclick = () => {
  const ext = LANGS.find(l => l[0] === langSel.value)?.[2] || 'txt';
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ed.value], { type: 'text/plain' })); a.download = 'nexus-code.' + ext;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
};
$('clearCode').onclick = () => { if (ed.value.trim() && ed.value !== STARTER[langSel.value] && !window.confirm?.('Start new? Your current code will be cleared.')) return; ed.value = STARTER[langSel.value] || ''; storeCode(); drawGutter(); refreshOutput(); ed.focus(); };
langSel.addEventListener('change', () => {
  if (!ed.value.trim() || Object.values(STARTER).includes(ed.value)) ed.value = STARTER[langSel.value] || '';
  storeCode(); drawGutter(); layoutCode(); refreshOutput(); lastChecked = '';
});

// Editor: line numbers, Tab key, live preview and auto-check
/* Colored code: a highlighted copy sits behind the see-through editor */
const HL_KW = {
  python: 'and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield print len range self input int str float list dict',
  javascript: 'await break case catch class const continue default delete do else export extends false finally for function if import in instanceof let new null of return static super switch this throw true try typeof undefined var void while yield console document window',
  java: 'abstract boolean break byte case catch char class continue default do double else enum extends false final finally float for if implements import int interface long new null package private protected public return short static super switch this throw throws true try void while String System',
  c: 'auto break case char const continue default do double else enum extern float for goto if int long return short signed sizeof static struct switch typedef union unsigned void while include define printf NULL true false bool class public private namespace using std cout cin new delete template',
  go: 'break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var true false nil fmt',
  rust: 'as break const continue crate else enum extern false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while println',
  sql: 'select from where insert into values update set delete create table drop alter join left right inner outer on group by order having limit and or not null as distinct count sum avg min max primary key',
};
for (const [a, b] of [['typescript', 'javascript'], ['cpp', 'c'], ['csharp', 'java'], ['kotlin', 'java'], ['swift', 'javascript'], ['php', 'javascript'], ['ruby', 'python'], ['bash', 'python']]) HL_KW[a] = HL_KW[b];
const hlEsc = x => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const sp = (c, x) => `<span class="${c}">${hlEsc(x)}</span>`;
function highlight(code, lang) {
  if (lang === 'html') return code.replace(/(<!--[\s\S]*?-->)|(<\/?)([\w-]+)([^>]*?)(\/?>)|([^<]+|<)/g, (m, com, open, tag, attrs, close, text) => {
    if (com) return sp('c', com);
    if (tag) return sp('t', open + tag) + attrs.replace(/([\w-:@]+)(\s*=\s*)("[^"]*"|'[^']*')|([\s\S])/g, (mm, an, eq, av, ch) => an ? sp('a', an) + hlEsc(eq) + sp('s', av) : hlEsc(mm)) + sp('t', close);
    return hlEsc(text || m);
  });
  if (lang === 'css') return code.replace(/(\/\*[\s\S]*?\*\/)|("[^"\n]*"|'[^'\n]*')|(#[0-9a-fA-F]{3,8}\b|\b\d+\.?\d*(?:px|em|rem|%|s|deg|vh|vw)?)|([\w-]+)(?=\s*:)|([\s\S])/g,
    (m, com, str, num, prop) => com ? sp('c', com) : str ? sp('s', str) : num ? sp('n', num) : prop ? sp('f', prop) : hlEsc(m));
  const kw = new Set((HL_KW[lang] || HL_KW.javascript).split(' '));
  if (lang === 'sql') return code.replace(/(--[^\n]*)|('(?:''|[^'])*')|(\b\d+\b)|(\w+)|([\s\S])/g, (m, c, st, n, w) => c ? sp('c', c) : st ? sp('s', st) : n ? sp('n', n) : w && kw.has(w.toLowerCase()) ? sp('k', w) : hlEsc(m));
  const hash = ['python', 'ruby', 'bash'].includes(lang);
  const re = hash ? /(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\b\d+\.?\d*\b)|([A-Za-z_]\w*)(?=\s*\()|([A-Za-z_]\w*)|([\s\S])/g
    : /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\b\d+\.?\d*\b)|([A-Za-z_$][\w$]*)(?=\s*\()|([A-Za-z_$][\w$]*)|([\s\S])/g;
  return code.replace(re, (m, com, str, num, fn, word) => com ? sp('c', com) : str ? sp('s', str) : num ? sp('n', num)
    : fn ? sp(kw.has(fn) ? 'k' : 'f', fn) : word ? (kw.has(word) ? sp('k', word) : word) : hlEsc(m));
}
const hlBox = $('hl');
function drawHL() { hlBox.innerHTML = highlight(ed.value, langSel.value) + '\n'; hlBox.scrollTop = ed.scrollTop; hlBox.scrollLeft = ed.scrollLeft; }
function drawGutter() { const n = ed.value.split('\n').length; gut.textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n'); gut.scrollTop = ed.scrollTop; drawHL(); }
ed.addEventListener('scroll', () => { gut.scrollTop = ed.scrollTop; hlBox.scrollTop = ed.scrollTop; hlBox.scrollLeft = ed.scrollLeft; });
langSel.addEventListener('change', () => drawHL());
ed.addEventListener('keydown', e => {
  if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.metaKey) { e.preventDefault(); ed.setRangeText('  ', ed.selectionStart, ed.selectionEnd, 'end'); ed.dispatchEvent(new Event('input')); }
  if (e.key === 'Escape') ed.blur();   // so keyboard users can Tab out of the editor
});
ed.addEventListener('input', () => {
  drawGutter(); storeCode();
  if (langSel.value === 'html' || langSel.value === 'css') { clearTimeout(liveTimer); liveTimer = setTimeout(refreshOutput, 400); }
  clearTimeout(autoTimer);
  if (helpOn) autoTimer = setTimeout(autoCheck, 4000);
});

// Output: HTML/CSS update live; JavaScript runs when you press Run
const consoleShim = `<script>(()=>{const send=(k,a)=>parent.postMessage({pika:1,k,t:a.map(x=>{try{return typeof x==='object'?JSON.stringify(x):String(x)}catch{return String(x)}}).join(' ')},'*');
for(const k of ['log','info','warn','error'])console[k]=(...a)=>send(k,a);addEventListener('error',e=>send('error',[e.message+(e.lineno?' (line '+e.lineno+')':'')]));})()<\/script>`;
const CSS_DEMO = '<h1>Heading</h1><p>A paragraph with a <a href="#">link</a>.</p><button>Button</button><ul><li>One</li><li>Two</li></ul><div class="box">A box</div>';
function layoutCode() {
  const runnable = RUNNABLE.has(langSel.value);
  $('runBtn').disabled = !runnable;
  const py = langSel.value === 'python';
  $('outPanel').classList.toggle('py', py);
  $('out').hidden = !runnable || py; $('console').hidden = !runnable; $('pyIn').hidden = true;
  $('noRun').hidden = runnable;
  $('noRun').textContent = `${langName(langSel.value)} can't run inside the browser (only HTML, CSS, JavaScript and Python can), but Nexus can still explain it, find bugs and improve it. Download it with ⬇ to run it on your computer.`;
  $('outNote').textContent = langSel.value === 'javascript' || py ? 'Press Run' : runnable ? 'Updates as you type' : '';
  $('outPanel').hidden = !runnable && !helpOn;
  $('helpPanel').hidden = !helpOn;
  $('cside').hidden = !runnable && !helpOn;
  $('cbody').classList.toggle('single', $('cside').hidden);
  $('helpTog').setAttribute('aria-pressed', helpOn);
  $('helpTog').textContent = helpOn ? '🤖 Nexus help: on' : '🤖 Nexus help: off';
}
function refreshOutput(run = false) {
  const lang = langSel.value, out = $('out');
  if (!RUNNABLE.has(lang)) return;
  if (lang === 'python') { if (run) runPython(); return; }
  if (lang === 'html') out.srcdoc = consoleShim + (window.__inlineFiles ? window.__inlineFiles(ed.value) : ed.value);
  else if (lang === 'css') out.srcdoc = `<style>body{font-family:sans-serif;padding:16px}</style><style>${ed.value.replace(/<\/style/gi, '<\\/style')}</style>${CSS_DEMO}`;
  else if (run) { $('console').textContent = ''; out.srcdoc = consoleShim + '<body style="font-family:sans-serif"><script>' + ed.value.replace(/<\/script/gi, '<\\/script') + '<\/script></body>'; }
  else out.srcdoc = '<body style="font-family:sans-serif;color:#786c86;padding:12px">Press ▶ Run to run your JavaScript. What it prints with console.log shows below.</body>';
  if (lang !== 'javascript') $('console').textContent = '';
}
function consoleOut(text) {   // raw program output: keeps partial lines (like an input() question) together
  const c = $('console'); const parts = text.split('\n');
  parts.forEach((part, n) => {
    let last = c.lastElementChild;
    if (n > 0 || !last || !last.classList.contains('o') || last.dataset.done) { if (n > 0 && last?.classList.contains('o')) last.dataset.done = '1'; last = document.createElement('div'); last.className = 'o'; c.append(last); }
    last.textContent += part;
  });
  if (c.lastElementChild?.classList.contains('o') && !c.lastElementChild.textContent) c.lastElementChild.remove();
  c.scrollTop = 1e9;
}
function consoleLine(kind, text) {
  const line = document.createElement('div'); if (kind !== 'log') line.className = kind === 'error' ? 'e' : 'i';
  line.textContent = (kind === 'error' ? '⚠ ' : kind === 'info' ? '' : '') + text; $('console').append(line); $('console').scrollTop = 1e9;
}

/* ---------- Python: real Python (Pyodide) running on a background thread ---------- */
const PYODIDE = self.NEXUS_PYODIDE || 'https://cdn.jsdelivr.net/npm/pyodide@314.0.8/';   // NEXUS_PYODIDE: lets tests load Python from elsewhere
const PY_WORKER = `let py = null;
self.onmessage = async e => {
  const { code, stdin, base, seed } = e.data;
  try {
    if (!py) { const { loadPyodide } = await import(base + 'pyodide.mjs'); py = await loadPyodide({ indexURL: base }); postMessage({ k: 'ready' }); }
    const lines = stdin.replace(/\\r/g, '').split('\\n'); if (lines.at(-1) === '') lines.pop(); let i = 0;
    const dec = new TextDecoder();
    let need = false;   // input() asked for an answer we don't have yet: stop and ask the person
    py.setStdin({ stdin: () => { if (i >= lines.length) { need = true; throw new Error('Nexus is waiting for your answer'); } postMessage({ k: 'out', t: lines[i] + '\\n' }); return lines[i++]; } });   // echo answers like a terminal
    py.setStdout({ write: buf => { postMessage({ k: 'out', t: dec.decode(buf) }); return buf.length; } });
    py.setStderr({ batched: t => postMessage({ k: 'error', t }) });
    try { await py.loadPackagesFromImports(code, { messageCallback: () => {}, errorCallback: () => {} }); } catch {}   // fetch extra packages (numpy, pandas…) that the code imports
    const g = py.globals.get('dict')();   // a fresh, empty program each run
    const mpl = /\\bmatplotlib\\b|\\bpyplot\\b/.test(code);
    if (mpl) { try { py.runPython("import matplotlib\\nmatplotlib.use('agg')\\nimport matplotlib.pyplot as _plt\\n_plt.close('all')\\n_plt.show = lambda *a, **k: None"); } catch {} }
    try { py.runPython('import random as _r; _r.seed(' + seed + ')'); await py.runPythonAsync(code, { globals: g });
      if (mpl) try { const imgs = py.runPython("import io, base64, matplotlib.pyplot as _plt\\n_o = []\\nfor _n in _plt.get_fignums():\\n    _b = io.BytesIO(); _plt.figure(_n).savefig(_b, format='png', dpi=110, bbox_inches='tight'); _o.append(base64.b64encode(_b.getvalue()).decode())\\n_plt.close('all')\\n_o").toJs(); for (const im of imgs) postMessage({ k: 'img', t: im }); } catch {} }   // same seed on every replay, so random results stay the same
    catch (err) { if (!need) throw err; }
    finally { g.destroy(); }
    if (need) { postMessage({ k: 'done', need: true }); return; }
  } catch (err) { postMessage({ k: 'error', t: String(err && err.message || err) }); }
  postMessage({ k: 'done' });
};`;
let pyWorker = null, pyRunning = false, pyReady = false, pyAnswers = [], pySeed = 1;
function tidyTraceback(t) {   // hide Pyodide's own internal lines, keep the parts about the user's code
  if (!/Traceback/.test(t)) return t;
  const keep = []; let skip = false;
  for (const ln of t.split('\n')) {
    if (/^\s*File "\/lib\/python|_pyodide|pyodide\/|^\s*File "<frozen/.test(ln)) { skip = true; continue; }
    if (skip && /^\s{4,}/.test(ln)) continue;
    skip = false; keep.push(ln.replace('File "<exec>"', 'Your code'));
  }
  return keep.join('\n').trim();
}
function stopPython(msg) {
  pyWorker?.terminate(); pyWorker = null; pyReady = false; pyRunning = false;
  if (msg) consoleLine('info', msg);
  drawRunBtn();
}
function drawRunBtn() {
  const py = langSel.value === 'python';
  $('runBtn').textContent = py && pyRunning ? '■ Stop' : '▶ Run';
}
function runPython(replay = false) {
  if (pyRunning) return stopPython('Stopped.');
  if (!replay) { pyAnswers = []; pySeed = Math.floor(Math.random() * 1e9); }
  $('console').textContent = '';
  if (!pyWorker) {
    pyWorker = new Worker(URL.createObjectURL(new Blob([PY_WORKER], { type: 'text/javascript' })), { type: 'module' });
    pyWorker.onmessage = e => {
      const { k, t } = e.data;
      if (k === 'ready') { pyReady = true; $('console').querySelector('.i.loading')?.remove(); }
      else if (k === 'log') consoleLine('log', t);
      else if (k === 'out') consoleOut(t);
      else if (k === 'img') { const im = document.createElement('img'); im.src = 'data:image/png;base64,' + t; im.alt = 'Chart made by your Python code'; im.style.cssText = 'display:block;max-width:100%;background:#fff;border-radius:10px;margin:8px 0'; $('console').append(im); $('console').scrollTop = 1e9; }
      else if (k === 'error') consoleLine('error', tidyTraceback(t));
      else if (k === 'done' && e.data.need) { pyRunning = false; drawRunBtn(); askPython(); }
      else if (k === 'done') { pyRunning = false; if (!pyReady) { pyWorker?.terminate(); pyWorker = null; } drawRunBtn(); if (!$('console').textContent.trim()) consoleLine('info', '(Your program finished without printing anything.)'); }
    };
    pyWorker.onerror = () => stopPython("Python couldn't start. Check your internet connection for the first run, then press Run again.");
  }
  if (!pyReady) { consoleLine('info', 'Starting Python… (the first time it downloads about 10 MB, then it is quick)'); $('console').lastChild.classList.add('loading'); }
  pyRunning = true; drawRunBtn(); if (!replay) track('runs');
  pyWorker.postMessage({ code: ed.value, stdin: pyAnswers.map(a => a + '\n').join(''), base: PYODIDE, seed: pySeed });
}
// Live input(): the program waits for you. Type in the box that appears in the output and press Enter.
// (Nexus then runs the program again with all your answers so far, so it continues where it left off.)
function askPython() {
  const c = $('console'), inp = document.createElement('input');
  inp.className = 'pyask'; inp.setAttribute('aria-label', 'Your answer for the program'); inp.placeholder = 'Type your answer, then press Enter';
  let line = c.lastElementChild; if (!line || !line.classList.contains('o') || line.dataset.done) { line = document.createElement('div'); line.className = 'o'; c.append(line); }
  line.append(inp); c.scrollTop = 1e9; inp.focus();
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); pyAnswers.push(inp.value); runPython(true); } });
}
$('runBtn').onclick = () => { if (langSel.value === 'javascript') track('runs'); refreshOutput(true); };
langSel.addEventListener('change', () => { if (pyRunning) stopPython('Stopped.'); drawRunBtn(); });
addEventListener('message', e => {
  if (e.source !== $('out').contentWindow || !e.data?.pika) return;
  const line = document.createElement('div'); if (e.data.k === 'error') line.className = 'e';
  line.textContent = (e.data.k === 'error' ? '⚠ ' : '› ') + e.data.t; $('console').append(line); $('console').scrollTop = 1e9;
});
$('helpTog').onclick = () => { helpOn = !helpOn; store.set('pika-help', helpOn); clearTimeout(autoTimer); layoutCode(); };

// Nexus's help
const HELP = {
  explain: 'Explain what this code does, step by step, in simple words.',
  bugs: 'Find bugs or mistakes in this code. For each one, give the line, what is wrong and how to fix it. Then show the fixed code. If there are no bugs, say so.',
  improve: 'Suggest improvements (readability, speed, good practices) and show an improved version of the code.',
  finish: 'Finish or continue this code so it fully works. Return the complete code in one code block, then one short sentence on what you added.',
};
function codeMessages(task, short = false) {
  const lang = langName(langSel.value), budget = Math.max(2000, (ctxSize - 2200) * 3);
  const codeText = ed.value.length > budget ? ed.value.slice(0, budget) + '\n… (the rest was cut off)' : ed.value;
  const fence = (LANGS.find(l => l[0] === langSel.value)?.[2] || '');
  return [
    { role: 'system', content: persona(user?.guest ? 'a guest' : user?.name || 'the user') + `\n- Right now you are Nexus's coding helper for ${lang}. Be clear and practical. When you show code, put it in a \`\`\`${fence} code block.` + (short ? '\n- Keep this answer very short: at most 3 bullet points.' : '') },
    { role: 'user', content: `${task}\n\nMy ${lang} code:\n\`\`\`${fence}\n${codeText}\n\`\`\`` },
  ];
}
function showHelp(text, done) {
  const box = $('helpOut'); box.innerHTML = md(text);
  if (!done) return;
  const codes = [...text.matchAll(/```[\w+#-]*[^\n]*\n([\s\S]*?)```/g)].map(m => m[1]);
  box.querySelectorAll('pre').forEach((pre, i) => {
    if (codes[i] == null) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'use'; b.textContent = '⤴ Put this in my editor';
    b.onclick = () => { ed.value = codes[i]; storeCode(); drawGutter(); refreshOutput(); ed.focus(); };
    pre.after(b);
  });
}
// Ask the model once (shared by help buttons and auto-check), with the same graphics-card recovery as chat.
async function runModel(msgs, max_tokens, onText, onWake) {
  for (let attempt = 0; ; attempt++) {
    try {
      if (loadedModel !== realId()) { onWake?.(); onProgress = r => onWake?.(r); await ensureModel(); onProgress = null; }
      const chunks = await engine.chat.completions.create({ messages: msgs, stream: true, max_tokens: Math.min(max_tokens, ctxSize - 1000), temperature: 0.4, ...(isQwen() ? { extra_body: { enable_thinking: false } } : {}) });
      let full = '';
      for await (const ch of chunks) {
        full += ch.choices[0]?.delta?.content || ''; onText(clean(full));
        if (stopFlag) { engine.interruptGenerate(); break; }
      }
      gpuRetries = 0; return clean(full);
    } catch (e) {
      onProgress = null;
      const gpuErr = /GPU|mapAsync|getMappedRange|mapped|device (was )?lost|out of memory|OOM|buffer|validation|allocation|disposed|deleted|tokenizer/i.test(String(e?.message || e));
      if (!gpuErr || attempt >= 3 || sel.value === 'cpu') throw e;
      if (/disposed|already deleted|deleted object|instance (was )?deleted|tokenizer/i.test(String(e?.message || e)) && attempt === 0) { try { await engine?.unload(); } catch {} engine = null; loadedModel = null; forceSmall = true; continue; }
      try { await engine?.unload(); } catch {}
      engine = null; loadedModel = null; forceSmall = true; useF32 = true;
      if (attempt === 1) sel.value = 'Qwen3.5-0.8B-q4f16_1-MLC';
      if (attempt === 2) sel.value = 'cpu';
    }
  }
}
async function askHelp(task, auto = false) {
  if (busy || !user) return;
  if (!ed.value.trim()) { showHelp('Type or paste some code first, then ask me. 🙂', true); return; }
  if (!auto && user.guest && guestUsed() >= GUEST_LIMIT) { showGate('up', `You've used your ${GUEST_LIMIT} free questions. Create a free account to keep getting coding help.`); return; }
  if (!auto && user.guest) { store.set('pika-guest-used', guestUsed() + 1); updateLeft(); }
  busy = true; helpBusy = true; stopFlag = false; sel.disabled = true;
  const acts = document.querySelectorAll('[data-help], #helpAsk button'); acts.forEach(b => b.disabled = true);
  const box = $('helpOut');
  box.innerHTML = `<p class="thinking"><span class="zap">⚡</span> ${auto ? 'Nexus is checking your code…' : 'Nexus is looking at your code…'}</p>`;
  lastChecked = ed.value;
  if (!auto) track('help');
  try {
    const answer = await runModel(codeMessages(task, auto), auto ? 500 : 2500, txt => { if (txt) showHelp(txt, false); },
      r => { box.innerHTML = `<div class="wake"><span class="zap">⚡</span> NexusLink is connecting…<div class="prog"><div style="width:${Math.round((r?.progress || 0) * 100)}%"></div></div><small></small></div>`; box.querySelector('small').textContent = r?.progress ? `${Math.round(r.progress * 100)}% connected` : 'The first time takes a while.'; });
    showHelp((auto ? '**Quick check:** ' : '') + (answer || 'Nexus had nothing to add.'), true);
  } catch (e) {
    if (!auto && user?.guest) { store.set('pika-guest-used', Math.max(0, guestUsed() - 1)); updateLeft(); }
    box.innerHTML = ''; const p = document.createElement('p'); p.style.color = 'var(--coral)'; p.textContent = "Nexus couldn't help: " + (e?.message || e) + ' (Nexus v18)'; box.append(p);
  }
  busy = false; helpBusy = false; sel.disabled = false; acts.forEach(b => b.disabled = false);
}
// Auto-check: only when help is on, the brain is already awake, and only for signed-in accounts (guests have 5 questions).
function autoCheck() {
  if (!helpOn || busy || !document.body.classList.contains('codeMode') || user?.guest || loadedModel !== realId()) return;
  if (ed.value.trim().length < 20 || ed.value === lastChecked) return;
  askHelp('Quickly check this code for mistakes. If it looks fine, say so in one sentence.', true);
}
document.querySelectorAll('[data-help]').forEach(b => b.onclick = () => askHelp(HELP[b.dataset.help]));
$('helpAsk').addEventListener('submit', e => { e.preventDefault(); const q = $('helpQ').value.trim(); if (!q) return; $('helpQ').value = ''; askHelp(q); });
layoutCode();
/* ===== Code chat: its own chat, saves each code answer as a file ===== */
{
  const LS = 'nx-codechat', LF = 'nx-codefiles';
  let cchats = store.get('nx-codechats', null), files = store.get(LF, []);
  if (!cchats) { const old = store.get(LS, []); cchats = old.length ? [{ id: 'cc' + Date.now(), title: old[0].content.slice(0, 40), msgs: old }] : []; }
  let curCC = cchats[cchats.length - 1]?.id || null;
  const curChat = () => cchats.find(c => c.id === curCC);
  let cc = curChat()?.msgs || [];
  const FENCE = { html: 'html', htm: 'html', css: 'css', js: 'javascript', javascript: 'javascript', ts: 'typescript', typescript: 'typescript', py: 'python', python: 'python', java: 'java', c: 'c', cpp: 'cpp', 'c++': 'cpp', cs: 'csharp', csharp: 'csharp', go: 'go', rust: 'rust', rs: 'rust', php: 'php', ruby: 'ruby', rb: 'ruby', swift: 'swift', kotlin: 'kotlin', kt: 'kotlin', sql: 'sql', bash: 'bash', sh: 'bash', shell: 'bash' };
  const extOf = id => LANGS.find(l => l[0] === id)?.[2] || 'txt';
  const guess = code => /<html|<!doctype|<body|<div/i.test(code) ? 'html' : /^\s*(def |import |print\(|for .* in )/m.test(code) ? 'python' : /function |const |let |console\./.test(code) ? 'javascript' : 'other';
  const saveAll = () => {
    if (cc.length) { let c = curChat(); if (!c) { c = { id: 'cc' + Date.now(), title: cc[0].content.slice(0, 40), msgs: cc }; cchats.push(c); curCC = c.id; } c.msgs = cc.slice(-40); }
    store.set('nx-codechats', cchats.slice(-30)); store.set(LF, files.slice(-60)); drawList(); };
  const TIP = '<p class="tip">Ask for something like "a snake game in HTML" or "a Python quiz". Nexus writes it and saves it as a file (.html, .py, .js…) in the list above. Click a file to open it in the editor.</p>';
  function openCC(id) { if (busy) return; curCC = id; cc = curChat()?.msgs || []; $('ccLog').innerHTML = TIP; drawLog(); drawList(); }
  window.__newCodeChat = () => { if (busy) return; curCC = null; cc = []; $('ccLog').innerHTML = TIP; drawList(); $('ccQ').focus(); };
  function drawList() {
    const box = $('ccList'); box.innerHTML = '';
    if (!cchats.length) { box.innerHTML = '<div class="label" style="font-weight:600">No code chats yet</div>'; return; }
    for (const c of cchats.slice().reverse()) {
      const row = document.createElement('div'); row.className = 'chat' + (c.id === curCC ? ' on' : '');
      const open = document.createElement('button'); open.type = 'button'; open.textContent = c.title; open.onclick = () => openCC(c.id);
      const x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.textContent = '✕'; x.setAttribute('aria-label', 'Delete code chat: ' + c.title);
      x.onclick = () => { if (busy && c.id === curCC) return; cchats = cchats.filter(k => k !== c); if (curCC === c.id) window.__newCodeChat(); store.set('nx-codechats', cchats); drawList(); };
      row.append(open, x); box.append(row);
    }
  }
  const slug = q => (q.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').split('-').filter(w => !['a','an','the','make','me','write','in','with','for','please','of','and','to','code','html','python','javascript','js','css','py'].includes(w)).slice(0, 3).join('-')) || 'code';
  function uniq(name) { const [b, e] = [name.replace(/\.[^.]+$/, ''), name.split('.').pop()]; let n = name, i = 2; while (files.some(f => f.name === n)) n = `${b}-${i++}.${e}`; return n; }
  function drawFiles() {
    const box = $('ccFiles'); box.innerHTML = '';
    for (const f of files.slice().reverse()) {
      const el = document.createElement('span'); el.className = 'cf';
      const nm = document.createElement('button'); nm.type = 'button'; nm.className = 'nm'; nm.textContent = f.name; nm.title = 'Open in the editor'; nm.onclick = () => openInCode(f.text, f.lang);
      const dl = document.createElement('button'); dl.type = 'button'; dl.textContent = '⬇'; dl.title = 'Download ' + f.name; dl.setAttribute('aria-label', 'Download ' + f.name);
      dl.onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([f.text], { type: 'text/plain' })); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
      const rm = document.createElement('button'); rm.type = 'button'; rm.textContent = '✕'; rm.title = 'Delete ' + f.name; rm.setAttribute('aria-label', 'Delete ' + f.name);
      rm.onclick = () => { if (!confirm('Delete ' + f.name + '?')) return; files = files.filter(x => x !== f); saveAll(); drawFiles(); };
      el.append(nm, dl, rm); box.append(el);
    }
  }
  function drawLog() {
    const log = $('ccLog'); if (!cc.length) return;
    log.innerHTML = '';
    for (const m of cc) {
      const d = document.createElement('div'); d.className = m.role === 'user' ? 'me' : 'ai';
      if (m.role === 'user') d.textContent = m.content; else { d.innerHTML = md(m.content); if (m.saved?.length) { const sv = document.createElement('div'); sv.className = 'saved'; sv.textContent = '💾 Saved: ' + m.saved.join(', '); d.append(sv); } }
      log.append(d);
    }
    log.scrollTop = log.scrollHeight;
  }
  function saveCode(text, q) {
    const out = [];
    for (const m of text.matchAll(/```([\w+#-]*)[^\n]*\n([\s\S]*?)```/g)) {
      const code = m[2].replace(/\s+$/, '') + '\n'; if (code.trim().length < 8) continue;
      const lang = FENCE[(m[1] || '').toLowerCase()] || guess(code);
      const name = uniq(slug(q) + '.' + extOf(lang));
      files.push({ name, lang, text: code, t: Date.now() }); out.push(name);
    }
    return out;
  }
  $('ccAsk').addEventListener('submit', async e => {
    e.preventDefault(); const q = $('ccQ').value.trim(); if (!q || busy || !user) return;
    if (user.guest && guestUsed() >= GUEST_LIMIT) { showGate('up', `You've used your ${GUEST_LIMIT} free questions. Create a free account to keep using Code chat.`); return; }
    if (user.guest) { store.set('pika-guest-used', guestUsed() + 1); updateLeft(); }
    $('ccQ').value = ''; cc.push({ role: 'user', content: q }); drawLog();
    busy = true; stopFlag = false; sel.disabled = true; $('ccAsk').querySelector('button').disabled = true;
    const log = $('ccLog'), live = document.createElement('div'); live.className = 'ai'; live.innerHTML = '<p class="thinking"><span class="zap">⚡</span> Nexus is writing code…</p>'; log.append(live); log.scrollTop = log.scrollHeight;
    const msgs = [{ role: 'system', content: 'You are Nexus, a friendly coding helper. When asked for code, reply with ONE short sentence and then the complete code in a single fenced code block with the language name (for example ```html or ```python). For web pages, put all CSS and JavaScript inside one self-contained HTML file. Keep explanations short.' },
      ...cc.slice(-8).map(m => ({ role: m.role, content: m.content }))];
    try {
      const answer = await runModel(msgs, 3000, txt => { if (txt) { live.innerHTML = md(txt); log.scrollTop = log.scrollHeight; } },
        r => { live.innerHTML = `<div class="wake"><span class="zap">⚡</span> NexusLink is connecting…<div class="prog"><div style="width:${Math.round((r?.progress || 0) * 100)}%"></div></div></div>`; });
      const saved = saveCode(answer || '', q);
      cc.push({ role: 'assistant', content: answer || 'Nexus had nothing to add.', saved });
      saveAll(); drawFiles(); drawLog();
      if (saved.length) { const f = files[files.length - 1]; openInCode(f.text, f.lang); }
    } catch (err) {
      if (user?.guest) { store.set('pika-guest-used', Math.max(0, guestUsed() - 1)); updateLeft(); }
      cc.pop(); live.textContent = "Nexus couldn't answer: " + (err?.message || err);
    }
    busy = false; sel.disabled = false; $('ccAsk').querySelector('button').disabled = false;
  });
  $('ccClear').onclick = () => { if (!confirm('Clear this code chat? Your saved files stay.')) return; cc = []; const c = curChat(); if (c) c.msgs = []; saveAll(); $('ccLog').innerHTML = '<p class="tip">Chat cleared. Your saved files are still above.</p>'; };
  drawFiles(); drawLog(); drawList();
}
/* ===== Code projects: Save / Ctrl+S, autosave, several files per project (tabs), templates and share links ===== */
{
  let projs = store.get('nx-codeprojs', []), curP = store.get('nx-codeproj-cur', null);
  const extOf = id => LANGS.find(l => l[0] === id)?.[2] || 'txt';
  const langOfName = n => { const e = (n.split('.').pop() || '').toLowerCase(); return LANGS.find(l => l[2] === e)?.[0] || EXT[e] || 'other'; };
  const mainName = lang => ({ html: 'index.html', css: 'style.css', javascript: 'script.js', python: 'main.py' })[lang] || 'main.' + extOf(lang);
  let files = [{ name: mainName(langSel.value), lang: langSel.value, text: ed.value }], act = 0;
  const keep = () => { store.set('nx-codeprojs', projs); store.set('nx-codeproj-cur', curP); };
  function toast(msg) { let t = $('saveToast'); if (!t) { t = document.createElement('div'); t.id = 'saveToast'; document.body.append(t); } t.textContent = msg; t.style.opacity = '1'; clearTimeout(toast.t); toast.t = setTimeout(() => t.style.opacity = '0', 1600); }
  const sync = () => { if (files[act]) { files[act].text = ed.value; files[act].lang = langSel.value; } };
  function showFile(i) { act = i; const f = files[i]; codeState = { lang: f.lang, text: f.text }; loadCode(); drawTabs(); }
  function setFiles(list, i = 0) { files = list.map(f => ({ ...f })); showFile(Math.min(i, files.length - 1)); }
  function drawTabs() {
    const bar = $('ftabs'); bar.innerHTML = '';
    files.forEach((f, i) => {
      const tab = document.createElement('span'); tab.className = 'ftab' + (i === act ? ' on' : '');
      const b = document.createElement('button'); b.type = 'button'; b.textContent = f.name; b.title = 'Open ' + f.name; b.onclick = () => { sync(); showFile(i); };
      b.ondblclick = () => { const n = prompt('Rename file:', f.name); if (n && n.trim()) { f.name = n.trim().slice(0, 40); f.lang = langOfName(f.name); if (i === act) { langSel.value = f.lang; drawGutter(); } drawTabs(); autoSave(); } };
      tab.append(b);
      if (files.length > 1) { const x = document.createElement('button'); x.type = 'button'; x.className = 'fx'; x.textContent = '✕'; x.setAttribute('aria-label', 'Remove ' + f.name);
        x.onclick = () => { if (!confirm('Remove ' + f.name + ' from this project?')) return; sync(); files.splice(i, 1); showFile(Math.max(0, Math.min(act > i ? act - 1 : act, files.length - 1))); autoSave(); }; tab.append(x); }
      bar.append(tab);
    });
    const add = document.createElement('button'); add.type = 'button'; add.className = 'fadd'; add.textContent = '＋ File';
    add.onclick = () => { const n = prompt('New file name (for example style.css, script.js, helpers.py):', ''); if (!n || !n.trim()) return; sync();
      const name = n.trim().slice(0, 40); if (files.some(f => f.name === name)) { alert('There is already a file called ' + name); return; }
      files.push({ name, lang: langOfName(name), text: '' }); showFile(files.length - 1); autoSave(); };
    bar.append(add);
    const st = document.createElement('span'); st.id = 'autoSaved'; bar.append(st);
  }
  // HTML pages can use the project's other files: <link href="style.css"> and <script src="script.js">
  window.__projFiles = () => { sync(); return files; };
  window.__projName = () => projs.find(x => x.id === curP)?.name;
  window.__inlineFiles = html => { sync(); const get = n => files.find(f => f.name === n.replace(/^\.\//, ''))?.text;
    return html.replace(/<link\b[^>]*href=["']([^"']+\.css)["'][^>]*>/gi, (m, n) => get(n) != null ? '<style>' + get(n) + '</style>' : m)
      .replace(/<script\b([^>]*)src=["']([^"']+\.js)["']([^>]*)><\/script>/gi, (m, a, n) => get(n) != null ? '<script>' + get(n).replace(/<\/script/gi, '<\\/script') + '<\/script>' : m); };
  const projFiles = p => p.files?.length ? p.files : [{ name: mainName(p.lang), lang: p.lang, text: p.text || '' }];
  function saveProj(quiet = false) {
    sync(); let p = projs.find(x => x.id === curP);
    if (!p) {
      if (quiet) return;
      const guess = (files[0].text.match(/<title>([^<]{1,40})<\/title>/i)?.[1] || '').trim();
      const name = prompt('Name your project:', guess || 'My ' + langName(files[0].lang).replace(/ \(.*\)/, '') + ' project');
      if (name == null) return;
      p = { id: 'cp' + Date.now(), name: name.trim().slice(0, 50) || 'Untitled' }; projs.push(p); curP = p.id;
    }
    const snap = files.map(f => ({ ...f }));
    p.versions ||= []; const lastV = p.versions[p.versions.length - 1];
    if (!quiet || !lastV || Date.now() - lastV.t > 5 * 60e3) { if (!lastV || JSON.stringify(lastV.files) !== JSON.stringify(snap)) p.versions.push({ t: Date.now(), files: snap }); if (p.versions.length > 25) p.versions.splice(0, p.versions.length - 25); }
    Object.assign(p, { files: snap, act, lang: files[0].lang, text: files[0].text, t: Date.now() });
    keep(); drawP();
    if (quiet) { const s = $('autoSaved'); if (s) { s.textContent = '✓ Saved'; clearTimeout(saveProj.t); saveProj.t = setTimeout(() => s.textContent = '', 2000); } }
    else toast('💾 Saved "' + p.name + '"');
  }
  function autoSave() { clearTimeout(autoSave.t); autoSave.t = setTimeout(() => saveProj(true), 1500); }
  ed.addEventListener('input', () => { sync(); if (curP) autoSave(); });
  langSel.addEventListener('change', () => { sync(); if (curP) autoSave(); });
  function drawP() {
    const box = $('cpList'); box.innerHTML = '';
    if (!projs.length) { box.innerHTML = '<div class="label" style="font-weight:600">No saved projects yet. Write some code and press 💾 Save (or Ctrl+S).</div>'; return; }
    for (const p of projs.slice().sort((a, b) => b.t - a.t)) {
      const row = document.createElement('div'); row.className = 'chat' + (p.id === curP ? ' on' : '');
      const open = document.createElement('button'); open.type = 'button'; open.title = 'Open ' + p.name;
      const fl = projFiles(p); open.textContent = p.name; const ex = document.createElement('span'); ex.className = 'ext'; ex.textContent = fl.length > 1 ? fl.length + ' files' : '.' + extOf(fl[0].lang); open.append(ex);
      open.onclick = () => { curP = p.id; keep(); setMode(true); setFiles(projFiles(p), p.act || 0); drawP(); };
      const rn = document.createElement('button'); rn.type = 'button'; rn.className = 'x'; rn.textContent = '✎'; rn.setAttribute('aria-label', 'Rename ' + p.name);
      rn.onclick = () => { const n = prompt('New name:', p.name); if (n && n.trim()) { p.name = n.trim().slice(0, 50); keep(); drawP(); } };
      const x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.textContent = '✕'; x.setAttribute('aria-label', 'Delete ' + p.name);
      x.onclick = () => { if (!confirm('Delete "' + p.name + '"?')) return; projs = projs.filter(k => k !== p); if (curP === p.id) curP = null; keep(); drawP(); };
      row.append(open, rn, x); box.append(row);
    }
  }
  $('saveProj').onclick = () => saveProj();
  $('histBtn').onclick = e => { e.stopPropagation(); const m = $('verMenu'); if (!m.hidden) { m.hidden = true; return; } m.innerHTML = '';
    const p = projs.find(x => x.id === curP);
    if (!p?.versions?.length) m.innerHTML = '<div class="pm-empty">No versions yet. Save the project with 💾 Save (or Ctrl+S); each save keeps a version.</div>';
    else for (const v of p.versions.slice().reverse()) { const b = document.createElement('button'); b.type = 'button';
      b.textContent = '🕘 ' + new Date(v.t).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' · ' + v.files.length + (v.files.length > 1 ? ' files' : ' file');
      b.onclick = () => { if (!confirm('Go back to the version from ' + b.textContent.slice(3) + '? Your current code is kept as a version too.')) return; saveProj(); setFiles(v.files); saveProj(true); m.hidden = true; toast('🕘 Restored an earlier version'); };
      m.append(b); }
    m.hidden = false; };
  document.addEventListener('click', e => { const m = $('verMenu'); if (!m.hidden && !m.contains(e.target) && e.target !== $('histBtn')) m.hidden = true; });
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && document.body.classList.contains('codeMode')) { e.preventDefault(); saveProj(); } });
  const newProj = () => { curP = null; keep(); drawP(); };
  const fresh = () => { newProj(); setFiles([{ name: mainName(langSel.value), lang: langSel.value, text: STARTER[langSel.value] || '' }]); };
  window.__newCodeChat = (orig => () => { orig?.(); fresh(); })(window.__newCodeChat);
  $('clearCode').addEventListener('click', () => { if (ed.value === (STARTER[langSel.value] || '')) { newProj(); files = [{ name: mainName(langSel.value), lang: langSel.value, text: ed.value }]; act = 0; drawTabs(); } });
  // Templates
  const TPL = {
    game: ['Game loop (canvas)', [{ name: 'index.html', lang: 'html', text: '<!DOCTYPE html>\n<html>\n<head>\n  <title>My game</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <canvas id="c" width="480" height="320"></canvas>\n  <p>Use the arrow keys to move.</p>\n  <script src="game.js"><\/script>\n</body>\n</html>\n' },
      { name: 'style.css', lang: 'css', text: 'body { background: #111827; color: #e5e7eb; font-family: sans-serif; display: grid; place-items: center; min-height: 100vh; margin: 0; }\ncanvas { background: #1f2937; border-radius: 12px; }\n' },
      { name: 'game.js', lang: 'javascript', text: 'const c = document.getElementById("c"), ctx = c.getContext("2d");\nconst keys = {};\naddEventListener("keydown", e => keys[e.key] = true);\naddEventListener("keyup", e => keys[e.key] = false);\nconst player = { x: 240, y: 160, size: 24, speed: 3 };\n\nfunction update() {\n  if (keys.ArrowLeft) player.x -= player.speed;\n  if (keys.ArrowRight) player.x += player.speed;\n  if (keys.ArrowUp) player.y -= player.speed;\n  if (keys.ArrowDown) player.y += player.speed;\n}\n\nfunction draw() {\n  ctx.clearRect(0, 0, c.width, c.height);\n  ctx.fillStyle = "#a78bfa";\n  ctx.fillRect(player.x - player.size / 2, player.y - player.size / 2, player.size, player.size);\n}\n\nfunction loop() { update(); draw(); requestAnimationFrame(loop); }\nloop();\n' }]],
    quiz: ['Quiz (Python)', [{ name: 'quiz.py', lang: 'python', text: 'questions = [\n    ("What is 7 x 8?", "56"),\n    ("What planet is known as the Red Planet?", "mars"),\n    ("How many sides does a hexagon have?", "6"),\n]\n\nscore = 0\nfor question, answer in questions:\n    reply = input(question + " ")\n    if reply.strip().lower() == answer:\n        print("Correct! ✅")\n        score += 1\n    else:\n        print("Not quite. The answer is", answer)\n\nprint(f"You scored {score} out of {len(questions)}")\n' }]],
    calc: ['Calculator (web page)', [{ name: 'index.html', lang: 'html', text: '<!DOCTYPE html>\n<html>\n<head>\n  <title>Calculator</title>\n  <style>\n    body { font-family: sans-serif; display: grid; place-items: center; min-height: 100vh; margin: 0; background: #ede9fe; }\n    .calc { background: #fff; padding: 20px; border-radius: 16px; box-shadow: 0 8px 30px #0002; }\n    input, button { font-size: 20px; padding: 10px; margin: 4px; border-radius: 10px; border: 1px solid #c4b5fd; }\n    button { background: #8b5cf6; color: #fff; border: none; cursor: pointer; }\n  </style>\n</head>\n<body>\n  <div class="calc">\n    <input id="a" type="number" value="6"> <input id="b" type="number" value="7"><br>\n    <button onclick="calc(\'+\')">+</button><button onclick="calc(\'-\')">−</button><button onclick="calc(\'*\')">×</button><button onclick="calc(\'/\')">÷</button>\n    <h2 id="out">Answer: ?</h2>\n  </div>\n  <script>\n    function calc(op) {\n      const a = +document.getElementById("a").value, b = +document.getElementById("b").value;\n      const r = op === "+" ? a + b : op === "-" ? a - b : op === "*" ? a * b : a / b;\n      document.getElementById("out").textContent = "Answer: " + r;\n    }\n  <\/script>\n</body>\n</html>\n' }]],
    todo: ['To-do list (web page)', [{ name: 'index.html', lang: 'html', text: '<!DOCTYPE html>\n<html>\n<head>\n  <title>To-do list</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <h1>📝 My to-do list</h1>\n  <form id="f"><input id="task" placeholder="Add a task…"><button>Add</button></form>\n  <ul id="list"></ul>\n  <script src="script.js"><\/script>\n</body>\n</html>\n' },
      { name: 'style.css', lang: 'css', text: 'body { font-family: sans-serif; max-width: 420px; margin: 40px auto; }\ninput { padding: 8px; width: 70%; }\nbutton { padding: 8px 14px; }\nli { padding: 6px 0; cursor: pointer; }\nli.done { text-decoration: line-through; color: #999; }\n' },
      { name: 'script.js', lang: 'javascript', text: 'const list = document.getElementById("list");\ndocument.getElementById("f").onsubmit = e => {\n  e.preventDefault();\n  const input = document.getElementById("task");\n  if (!input.value.trim()) return;\n  const li = document.createElement("li");\n  li.textContent = input.value;\n  li.onclick = () => li.classList.toggle("done");\n  list.append(li);\n  input.value = "";\n};\n' }]],
    draw: ['Drawing canvas (web page)', [{ name: 'index.html', lang: 'html', text: '<!DOCTYPE html>\n<html>\n<head>\n  <title>Draw</title>\n  <style>body { margin: 0; font-family: sans-serif; } canvas { display: block; cursor: crosshair; } .bar { padding: 8px; background: #ede9fe; }</style>\n</head>\n<body>\n  <div class="bar">Color: <input type="color" id="col" value="#8b5cf6"> Size: <input type="range" id="size" min="2" max="30" value="6"> <button id="clear">Clear</button></div>\n  <canvas id="c"></canvas>\n  <script>\n    const c = document.getElementById("c"), ctx = c.getContext("2d");\n    c.width = innerWidth; c.height = innerHeight - 50;\n    let down = false;\n    c.onpointerdown = e => { down = true; ctx.beginPath(); ctx.moveTo(e.offsetX, e.offsetY); };\n    c.onpointerup = () => down = false;\n    c.onpointermove = e => {\n      if (!down) return;\n      ctx.lineWidth = document.getElementById("size").value; ctx.lineCap = "round";\n      ctx.strokeStyle = document.getElementById("col").value;\n      ctx.lineTo(e.offsetX, e.offsetY); ctx.stroke();\n    };\n    document.getElementById("clear").onclick = () => ctx.clearRect(0, 0, c.width, c.height);\n  <\/script>\n</body>\n</html>\n' }]],
  };
  for (const [k, [label]] of Object.entries(TPL)) $('tpl').add(new Option(label, k));
  $('tpl').onchange = () => { const k = $('tpl').value; $('tpl').value = ''; if (!TPL[k]) return; sync();
    const changed = files.some(f => f.text.trim() && f.text !== STARTER[f.lang]);
    if (changed && !confirm('Start from the "' + TPL[k][0] + '" template? Your current code will be replaced (saved projects are not changed).')) return;
    newProj(); setFiles(TPL[k][1]); toast('✨ Template: ' + TPL[k][0]); };
  // Share links: the project's files packed into the link itself (no server)
  const b64u = u8 => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), ch => ch.charCodeAt(0));
  async function pack(obj) { const data = new TextEncoder().encode(JSON.stringify(obj));
    if (!self.CompressionStream) return 'j' + b64u(data);
    const buf = await new Response(new Blob([data]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer(); return 'z' + b64u(new Uint8Array(buf)); }
  async function unpack(s) { const bytes = unb64u(s.slice(1));
    const data = s[0] === 'z' ? new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()) : bytes;
    return JSON.parse(new TextDecoder().decode(data)); }
  $('shareCode').onclick = async () => { sync();
    const name = projs.find(x => x.id === curP)?.name || 'Shared project';
    const link = location.origin + location.pathname + '#share=' + await pack({ n: name, f: files.map(f => [f.name, f.lang, f.text]) });
    if (link.length > 16000) { alert('This project is too big to fit in a link. Use ⬇ Download instead.'); return; }
    try { await navigator.clipboard.writeText(link); toast('🔗 Link copied! Paste it to a friend.'); } catch { prompt('Copy this link:', link); } };
  async function openShared() {
    const m = location.hash.match(/^#share=([\w-]+)$/); if (!m) return;
    try { const o = await unpack(m[1]); window.history.replaceState(null, '', location.pathname);
      newProj(); setMode(true); setFiles(o.f.map(([name, lang, text]) => ({ name, lang, text }))); toast('🔗 Opened "' + o.n + '". Press 💾 Save to keep it.');
    } catch { toast('That share link is broken or incomplete.'); }
  }
  window.__openShared = openShared;
  drawP(); drawTabs();
  $('modeCode').addEventListener('click', () => { const p0 = projs.find(x => x.id === curP); if (p0 && ed.value === (STARTER[langSel.value] || '') && p0.text !== ed.value) setFiles(projFiles(p0), p0.act || 0); });
}

/* ===== Backup and restore: everything Nexus keeps in this browser, in one file ===== */
{
  const mine = k => /^(pika|nx)-/.test(k);
  $('backupBtn').onclick = () => {
    const data = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (mine(k)) data[k] = localStorage.getItem(k); }
    const blob = new Blob([JSON.stringify({ app: 'Nexus', version: 1, saved: new Date().toISOString(), data }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'nexus-backup-' + new Date().toLocaleDateString('en-CA') + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  $('restoreBtn').onclick = () => $('restoreFile').click();
  $('restoreFile').onchange = async () => {
    const f = $('restoreFile').files[0]; $('restoreFile').value = ''; if (!f) return;
    try { const o = JSON.parse(await f.text()); if (o.app !== 'Nexus' || !o.data) throw 0;
      if (!confirm('Restore this backup from ' + (o.saved || '').slice(0, 10) + '? It replaces the chats, code projects and settings in this browser.')) return;
      for (const k of Object.keys(localStorage)) if (mine(k)) localStorage.removeItem(k);
      for (const [k, v] of Object.entries(o.data)) if (mine(k)) localStorage.setItem(k, v);
      location.reload();
    } catch { alert("That file isn't a Nexus backup."); }
  };
}

/* ===== Voice input: speak your message (where the browser supports it) ===== */
{
  const SR = self.SpeechRecognition || self.webkitSpeechRecognition, mic = $('micBtn');
  if (!SR) mic.remove();
  else {
    let rec = null;
    mic.onclick = () => {
      if (rec) { rec.stop(); return; }
      rec = new SR(); rec.lang = navigator.language || 'en-US'; rec.interimResults = true;
      const start = t.value ? t.value.replace(/\s*$/, ' ') : '';
      rec.onresult = e => { t.value = start + [...e.results].map(r => r[0].transcript).join(''); fit(); };
      rec.onend = () => { rec = null; mic.setAttribute('aria-pressed', 'false'); mic.textContent = '🎤 Speak'; t.focus(); };
      rec.onerror = e => { if (e.error === 'not-allowed') alert('Nexus needs permission to use the microphone. Allow it in your browser and try again.'); };
      rec.start(); mic.setAttribute('aria-pressed', 'true'); mic.textContent = '⏹ Stop listening';
    };
  }
}

/* ===== Search chats and code projects ===== */
{
  const q = $('chatSearch');
  const apply = () => { const s = q.value.trim().toLowerCase();
    for (const box of [$('chats'), $('projs'), $('cpList')]) for (const row of box.querySelectorAll('.chat')) row.hidden = !!s && !row.textContent.toLowerCase().includes(s); };
  q.addEventListener('input', apply);
  q.addEventListener('keydown', e => { if (e.key === 'Escape') { q.value = ''; apply(); q.blur(); } });
  for (const box of [$('chats'), $('projs'), $('cpList')]) new MutationObserver(() => q.value && apply()).observe(box, { childList: true });
}

/* ===== Light / dark switch ===== */
{
  const b = $('themeBtn');
  const draw = () => { const light = document.documentElement.dataset.bg === 'light'; b.textContent = light ? '🌙 Dark' : '☀️ Light'; b.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode'); };
  b.onclick = () => { setBg(document.documentElement.dataset.bg === 'light' ? 'black' : 'light'); draw(); };
  draw();
}

/* ===== Keyboard shortcuts ===== */
document.addEventListener('keydown', e => {
  const mod = e.ctrlKey || e.metaKey;
  if (mod && e.key.toLowerCase() === 'k') { e.preventDefault(); $('newChat').click(); }
  else if (mod && e.key === '/') { e.preventDefault(); setMode(!document.body.classList.contains('codeMode')); }
  else if (e.key === 'Escape' && busy && !document.querySelector('[role=dialog].on')) stopFlag = true;
});

{ const go = setInterval(() => { if (user) { clearInterval(go); window.__openShared?.(); } }, 300); }

/* ===== Chat extras: edit and resend, regenerate ===== */
{
  function decorate() {
    const c = chat(); if (!c || view !== 'chat') return;
    const userIdx = c.msgs.map((m, i) => m.role === 'user' ? i : -1).filter(i => i >= 0);
    [...log.querySelectorAll(':scope > .u')].forEach((el, k) => {
      if (el.querySelector('.ued')) return;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ued'; b.textContent = '✏️'; b.title = 'Edit and send again'; b.setAttribute('aria-label', 'Edit this message and send it again');
      b.onclick = () => { if (busy) return; const i = userIdx[k]; const m = c.msgs[i]; if (!m) return;
        c.msgs = c.msgs.slice(0, i); save(); render(); t.value = m.shown ?? m.content; fit(); t.focus(); };
      el.append(b);
    });
    log.querySelectorAll('.regen').forEach(x => x.remove());
    const last = c.msgs[c.msgs.length - 1], ps = log.querySelectorAll(':scope > .p'), lastP = ps[ps.length - 1];
    if (!busy && last?.role === 'assistant' && lastP?.querySelector('.copy')) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'copy regen'; b.textContent = '↻ Try again'; b.title = 'Get a different answer';
      b.onclick = () => { if (busy) return; let i = c.msgs.length - 1; while (i >= 0 && c.msgs[i].role !== 'user') i--; if (i < 0) return;
        const m = c.msgs[i]; c.msgs = c.msgs.slice(0, i); save(); render(); send(m.shown ?? m.content); };
      lastP.querySelector('.copy').after(b);
    }
  }
  let tm = null; new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(decorate, 150); }).observe(log, { childList: true, subtree: true });
  setInterval(() => { if (!busy && chat() && !log.querySelector('.regen') && chat().msgs.at(-1)?.role === 'assistant') decorate(); }, 1500);
}

/* ===== Chat export (text or PDF) ===== */
window.__exportChat = (c, pdf) => {
  const lines = c.msgs.map(m => (m.role === 'user' ? '🧑 You' : '🤖 Nexus') + ':\n' + (m.shown ?? m.content));
  if (!pdf) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['# ' + c.title + '\n\n' + lines.join('\n\n---\n\n') + '\n'], { type: 'text/plain' }));
    a.download = (c.title.replace(/[^\w -]+/g, '').trim().slice(0, 40) || 'chat') + '.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); return;
  }
  const w = open('', '_blank'); if (!w) { alert('Allow pop-ups for Nexus to save a PDF.'); return; }
  w.document.write('<!DOCTYPE html><title></title><style>body{font-family:system-ui,sans-serif;max-width:720px;margin:30px auto;line-height:1.55;color:#111}h1{font-size:22px}.m{margin:14px 0;padding:10px 14px;border-radius:10px;background:#f3f0fb}.m.you{background:#e8f0fe}.who{font-weight:700;margin-bottom:4px}pre{white-space:pre-wrap;font-family:inherit;margin:0}</style><h1></h1>');
  w.document.title = c.title; w.document.querySelector('h1').textContent = c.title;
  for (const m of c.msgs) { const d = w.document.createElement('div'); d.className = 'm' + (m.role === 'user' ? ' you' : ''); d.innerHTML = '<div class="who"></div><pre></pre>';
    d.firstChild.textContent = m.role === 'user' ? 'You' : 'Nexus'; d.lastChild.textContent = m.shown ?? m.content; w.document.body.append(d); }
  w.document.close(); setTimeout(() => w.print(), 300);
};

/* ===== Code editor extras: find & replace, auto-indent, brackets, full screen, ZIP, explain selection ===== */
{
  const bar = $('frBar'), fq = $('frFind'), rq = $('frRep');
  const openBar = rep => { bar.hidden = false; const s = ed.value.slice(ed.selectionStart, ed.selectionEnd); if (s && !s.includes('\n')) fq.value = s; (rep ? rq : fq).focus(); (rep ? rq : fq).select(); count(); };
  const count = () => { const q = fq.value; $('frCount').textContent = q ? ed.value.split(q).length - 1 + ' found' : ''; };
  function next() { const q = fq.value; if (!q) return false; let i = ed.value.indexOf(q, ed.selectionEnd); if (i < 0) i = ed.value.indexOf(q); if (i < 0) { $('frCount').textContent = 'Not found'; return false; }
    ed.focus(); ed.setSelectionRange(i, i + q.length); const line = ed.value.slice(0, i).split('\n').length; ed.scrollTop = Math.max(0, (line - 5) * 21); return true; }
  function replaceOne() { const q = fq.value; if (!q) return; if (ed.value.slice(ed.selectionStart, ed.selectionEnd) !== q && !next()) return;
    ed.setRangeText(rq.value, ed.selectionStart, ed.selectionEnd, 'end'); ed.dispatchEvent(new Event('input')); count(); next(); }
  function replaceAll() { const q = fq.value; if (!q) return; const n = ed.value.split(q).length - 1; if (!n) return;
    ed.focus(); ed.select(); document.execCommand('insertText', false, ed.value.split(q).join(rq.value)) || (ed.value = ed.value.split(q).join(rq.value)); ed.dispatchEvent(new Event('input')); $('frCount').textContent = 'Replaced ' + n; }
  $('frNext').onclick = next; $('frOne').onclick = replaceOne; $('frAll').onclick = replaceAll; $('frClose').onclick = () => { bar.hidden = true; ed.focus(); };
  fq.addEventListener('input', count);
  fq.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); next(); } if (e.key === 'Escape') $('frClose').click(); });
  rq.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); replaceOne(); } if (e.key === 'Escape') $('frClose').click(); });
  document.addEventListener('keydown', e => { if (!(e.ctrlKey || e.metaKey) || !document.body.classList.contains('codeMode')) return;
    const k = e.key.toLowerCase(); if (k === 'f' || k === 'h') { e.preventDefault(); openBar(k === 'h'); } });
  // auto-indent and matching brackets
  const PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '`': '`' };
  ed.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const s = ed.selectionStart, en = ed.selectionEnd, v = ed.value, before = v[s - 1], after = v[s];
    if (e.key === 'Enter') {
      const lineStart = v.lastIndexOf('\n', s - 1) + 1, indent = v.slice(lineStart, s).match(/^[ \t]*/)[0];
      const opens = /[{[(:]\s*$/.test(v.slice(lineStart, s)) || (langSel.value === 'html' && /<(?!\/)[\w-]+[^>]*>\s*$/.test(v.slice(lineStart, s)) && !/<\/[\w-]+>\s*$/.test(v.slice(lineStart, s)));
      e.preventDefault();
      if (opens && after && '}])<'.includes(after) && s === en) ed.setRangeText('\n' + indent + '  \n' + indent, s, en, 'start'), ed.setSelectionRange(s + indent.length + 3, s + indent.length + 3);
      else ed.setRangeText('\n' + indent + (opens ? '  ' : ''), s, en, 'end');
      ed.dispatchEvent(new Event('input')); return;
    }
    if (s !== en) return;
    if (e.key === 'Backspace' && before && PAIRS[before] === after) { e.preventDefault(); ed.setRangeText('', s - 1, s + 1, 'end'); ed.dispatchEvent(new Event('input')); return; }
    if ((e.key === ')' || e.key === ']' || e.key === '}' || ((e.key === '"' || e.key === "'" || e.key === '`') && after === e.key)) && after === e.key) { e.preventDefault(); ed.setSelectionRange(s + 1, s + 1); return; }
    if (PAIRS[e.key] && (!after || /[\s)\]};,]/.test(after))) {
      if ((e.key === "'" || e.key === '`') && /\w/.test(before || '')) return;   // don't pair apostrophes in words like don't
      e.preventDefault(); ed.setRangeText(e.key + PAIRS[e.key], s, en, 'start'); ed.setSelectionRange(s + 1, s + 1); ed.dispatchEvent(new Event('input'));
    }
  });
  // full-screen preview
  $('fullOut').onclick = () => { const o = $('out'); (o.requestFullscreen || o.webkitRequestFullscreen)?.call(o); };
  // explain only the selected code
  $('explainSel').onclick = () => { const sel = ed.value.slice(ed.selectionStart, ed.selectionEnd).trim();
    if (!sel) { showHelp('Select some code in the editor first (drag over it), then press 💡 Explain selection.', true); return; }
    askHelp('Explain ONLY this part of my code, step by step, simply, for a beginner:\n```\n' + sel.slice(0, 3000) + '\n```'); };
  // ZIP download of all the project's files
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = b => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function zip(list) {
    const enc = new TextEncoder(), parts = [], central = []; let off = 0;
    for (const f of list) {
      const name = enc.encode(f.name), data = enc.encode(f.text), crc = crc32(data);
      const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true);
      parts.push(h, name, data);
      const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, off, true);
      central.push(c, name); off += 30 + name.length + data.length;
    }
    const size = central.reduce((n, x) => n + x.byteLength, 0);
    const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, list.length, true); e.setUint16(10, list.length, true); e.setUint32(12, size, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...central, e], { type: 'application/zip' });
  }
  $('zipBtn').onclick = () => { const fl = window.__projFiles?.() || []; const name = (window.__projName?.() || 'nexus-project').replace(/[^\w -]+/g, '').trim().replace(/\s+/g, '-') || 'nexus-project';
    const a = document.createElement('a'); a.href = URL.createObjectURL(zip(fl)); a.download = name + '.zip'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
}

/* ===== Accent color and text size (profile window) ===== */
{
  const ACC = [['Purple', '#8b5cf6', '#c4b5fd'], ['Blue', '#3b82f6', '#93c5fd'], ['Green', '#22c55e', '#86efac'], ['Pink', '#ec4899', '#f9a8d4'], ['Orange', '#f97316', '#fdba74'], ['Teal', '#14b8a6', '#5eead4']];
  const setAcc = n => { const a = ACC.find(x => x[0] === n) || ACC[0]; const r = document.documentElement.style; r.setProperty('--violet', a[1]); r.setProperty('--acc-l', a[2]);
    document.querySelectorAll('.accs button').forEach(b => b.setAttribute('aria-pressed', b.title === a[0])); store.set('nx-accent', a[0]); };
  for (const [n, c] of ACC) { const b = document.createElement('button'); b.type = 'button'; b.title = n; b.setAttribute('aria-label', n + ' accent'); b.style.background = c; b.onclick = () => setAcc(n); $('accs').append(b); }
  setAcc(store.get('nx-accent', 'Purple')); window.__setAcc = setAcc;
  const SIZES = [['Small', .9], ['Medium', 1], ['Large', 1.15]];
  const setSize = n => { const z = (SIZES.find(x => x[0] === n) || SIZES[1])[1]; document.body.style.zoom = z === 1 ? '' : z;
    document.querySelectorAll('#sizes button').forEach(b => b.setAttribute('aria-pressed', b.textContent === n)); store.set('nx-size', n); };
  for (const [n] of SIZES) { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => setSize(n); $('sizes').append(b); }
  setSize(store.get('nx-size', 'Medium'));
}

/* ===== Install as an app (works offline after the first visit) ===== */
{
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  let ask = null; const b = $('installBtn');
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; b.hidden = false; });
  addEventListener('appinstalled', () => { b.hidden = true; ask = null; });
  b.onclick = async () => { if (!ask) return; ask.prompt(); await ask.userChoice; ask = null; b.hidden = true; };
}

/* ===== Math (KaTeX, loaded only when an answer has math) and charts from tables ===== */
{
  let kt = null;
  const loadKatex = () => kt ||= new Promise((ok, no) => {
    const base = 'https://cdn.jsdelivr.net/npm/katex@0.19.8/dist/';
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = base + 'katex.min.css'; document.head.append(l);
    const sc = document.createElement('script'); sc.src = base + 'katex.min.js'; sc.onload = () => ok(self.katex); sc.onerror = () => { kt = null; no(); }; document.head.append(sc);
  });
  window.__renderMath = async root => {
    const els = root.querySelectorAll('.km:not(.kdone)'); if (!els.length) return;
    try { const k = await loadKatex(); for (const el of els) { k.render(el.dataset.tex, el, { displayMode: el.classList.contains('kd'), throwOnError: false }); el.classList.add('kdone'); } } catch {}
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('.mkchart'); if (!b) return;
    const wrap = b.closest('.tblwrap'), old = wrap.querySelector('.chart'); if (old) { old.remove(); b.textContent = '📊 Show as chart'; return; }
    const rows = [...wrap.querySelectorAll('tbody tr')].map(tr => [tr.cells[0].textContent.trim(), parseFloat(tr.cells[1].textContent.replace(/[^\d.+-]/g, '')) || 0]);
    const unit = wrap.querySelector('thead th:nth-child(2)')?.textContent.trim() || '';
    const max = Math.max(...rows.map(r => r[1]), 0) || 1, W = 560, rowH = 30, labW = 150, H = rows.length * rowH + 30;
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'chart'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Bar chart of ' + unit);
    const add = (tag, attrs, text) => { const el = document.createElementNS(NS, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); if (text != null) el.textContent = text; svg.append(el); return el; };
    add('text', { x: labW, y: 16, class: 'ct' }, unit);
    rows.forEach(([lab, v], i) => { const y = 26 + i * rowH, w = Math.max(2, (W - labW - 70) * Math.max(0, v) / max);
      add('text', { x: labW - 8, y: y + 16, 'text-anchor': 'end', class: 'cl' }, lab.length > 20 ? lab.slice(0, 19) + '…' : lab);
      const r = add('rect', { x: labW, y: y + 4, width: w, height: rowH - 10, rx: 4 }); add('title', {}, lab + ': ' + v); r.append(svg.lastChild);
      add('text', { x: labW + w + 6, y: y + 16, class: 'cv' }, v.toLocaleString()); });
    wrap.append(svg); b.textContent = '📊 Hide chart';
  });
}

/* ===== Math mode switch ===== */
let mathOn = store.get('nx-math', false);
{
  const b = $('mathBtn'); const draw = () => b.setAttribute('aria-pressed', mathOn);
  b.onclick = () => { mathOn = !mathOn; store.set('nx-math', mathOn); draw(); t.focus(); }; draw();
}
const MATH_HINT = '\n- MATH MODE IS ON: ignore the rule about no LaTeX. Write every formula in LaTeX: $...$ inside a sentence, and $$...$$ on its own line for bigger formulas (fractions, roots, equations). Show the steps.';

/* ===== Saved prompts ===== */
{
  let list = store.get('nx-prompts', ['Explain this like I am 12:', 'Check my spelling and grammar:', 'Give me 5 ideas for', 'Summarize this in 3 bullet points:', 'Quiz me with 5 questions about']);
  const box = $('promptMenu');
  const draw = () => { box.innerHTML = '';
    if (!list.length) box.innerHTML = '<div class="pm-empty">No saved prompts yet.</div>';
    list.forEach((p, i) => { const row = document.createElement('div'); row.className = 'pm-row';
      const use = document.createElement('button'); use.type = 'button'; use.textContent = p; use.onclick = () => { t.value = p + (t.value ? ' ' + t.value : ' '); fit(); t.focus(); box.hidden = true; };
      const x = document.createElement('button'); x.type = 'button'; x.className = 'pm-x'; x.textContent = '✕'; x.setAttribute('aria-label', 'Delete prompt: ' + p); x.onclick = () => { list.splice(i, 1); store.set('nx-prompts', list); draw(); };
      row.append(use, x); box.append(row); });
    const add = document.createElement('button'); add.type = 'button'; add.className = 'pm-add'; add.textContent = '＋ Save what\u2019s in the box as a prompt';
    add.onclick = () => { const v = t.value.trim() || prompt('Type the prompt to save:'); if (!v || !v.trim()) return; if (!list.includes(v.trim())) list.push(v.trim().slice(0, 300)); store.set('nx-prompts', list); draw(); };
    box.append(add); };
  $('promptBtn').onclick = e => { e.stopPropagation(); box.hidden = !box.hidden; if (!box.hidden) draw(); };
  document.addEventListener('click', e => { if (!box.hidden && !box.contains(e.target)) box.hidden = true; });
}

/* ===== Resizable editor / side panel (drag the bar between them) ===== */
{
  const cb = $('cbody'), grip = $('cgrip');
  const setW = f => { f = Math.min(.8, Math.max(.25, f)); cb.style.gridTemplateColumns = `minmax(0,${f}fr) 10px minmax(0,${1 - f}fr)`; store.set('nx-split', f); };
  const f0 = store.get('nx-split', null); if (f0) setW(f0);
  grip.addEventListener('pointerdown', e => { e.preventDefault(); grip.setPointerCapture(e.pointerId); const r = cb.getBoundingClientRect();
    const mv = ev => setW((ev.clientX - r.left) / r.width); const up = () => { grip.removeEventListener('pointermove', mv); grip.removeEventListener('pointerup', up); };
    grip.addEventListener('pointermove', mv); grip.addEventListener('pointerup', up); });
  grip.addEventListener('dblclick', () => { cb.style.gridTemplateColumns = ''; store.set('nx-split', null); });
  grip.addEventListener('keydown', e => { const cur = store.get('nx-split', .53); if (e.key === 'ArrowLeft') setW(cur - .05); if (e.key === 'ArrowRight') setW(cur + .05); });
}

/* ===== Themes, answer style, welcome tour, report a problem (profile + sidebar) ===== */
{
  const THEMES = [['Classic', 'black', 'Purple'], ['Ocean', 'midnight', 'Blue'], ['Forest', 'forest', 'Green'], ['Sunset', 'ember', 'Orange'], ['Aurora', 'aurora', 'Teal'], ['Daylight', 'light', 'Purple'], ['Candy', 'light', 'Pink']];
  for (const [n, bg, acc] of THEMES) { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => { setBg(bg); window.__setAcc?.(acc); store.set('nx-theme', n); drawTheme(); }; $('themes').append(b); }
  function drawTheme() { const n = store.get('nx-theme', ''); $('themes').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.textContent === n)); }
  drawTheme();
  window.__typeOn = () => store.get('nx-typing', true);
  for (const [n, v] of [['Word by word', true], ['All at once', false]]) { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => { store.set('nx-typing', v); drawTyping(); }; $('typing').append(b); }
  function drawTyping() { $('typing').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', (b.textContent === 'Word by word') === window.__typeOn())); }
  drawTyping();
  // report a problem: opens a GitHub issue with basic details filled in (no chats or personal info)
  $('reportBtn').onclick = () => {
    const body = `**What happened?**\n\n\n**What did you expect?**\n\n\n---\nBrowser: ${navigator.userAgent}\nModel: ${modelInfo(sel.value)?.name || sel.value}\nMode: ${document.body.classList.contains('codeMode') ? 'Code' : 'Chat'}\nScreen: ${innerWidth}×${innerHeight}`;
    open('https://github.com/sm-labs-ai/Nexus/issues/new?title=' + encodeURIComponent('Problem: ') + '&body=' + encodeURIComponent(body), '_blank', 'noopener');
  };
  // welcome tour
  const STEPS = [
    ['#t', '💬 Ask anything', 'Type a question here and press Enter. Nexus runs on your own computer, free and private. Try 🎤 Speak, ⭐ Prompts and ∑ Math under the box.'],
    ['#modeCode', '💻 Code mode', 'Switch to Code to write HTML, Python, JavaScript and more, run it, and get help. Start from a template with ✨ Start from…'],
    ['#newChat', '💾 Keep your work', 'Chats are listed in the sidebar (pin 📌, rename ✎, folders 🗂). In Code mode, press 💾 Save or Ctrl+S: projects autosave after that.'],
    ['#backupBtn', '⬇ Backup and more', 'Back up everything, switch ☀️ Light / 🌙 Dark, and click your name at the bottom for themes, accent color and text size. Install Nexus as an app with 📲 when your browser offers it.'],
  ];
  let step = 0;
  function show() {
    document.querySelectorAll('.tourHi').forEach(x => x.classList.remove('tourHi'));
    const [sel2, h, p] = STEPS[step], el = document.querySelector(sel2), box = $('tour');
    if (el && el.offsetParent) el.classList.add('tourHi');
    box.querySelector('h3').textContent = h; box.querySelector('p').textContent = p;
    box.querySelector('.tn').textContent = `${step + 1} / ${STEPS.length}`; box.querySelector('.tnext').textContent = step === STEPS.length - 1 ? 'Done ✓' : 'Next →';
    box.querySelector('.tback').hidden = step === 0; box.classList.add('on'); box.querySelector('.tnext').focus();
  }
  const end = () => { $('tour').classList.remove('on'); document.querySelectorAll('.tourHi').forEach(x => x.classList.remove('tourHi')); store.set('nx-tour-done', true); };
  $('tour').querySelector('.tnext').onclick = () => { if (step < STEPS.length - 1) { step++; show(); } else end(); };
  $('tour').querySelector('.tback').onclick = () => { if (step) { step--; show(); } };
  $('tour').querySelector('.tskip').onclick = end;
  addEventListener('keydown', e => { if (e.key === 'Escape' && $('tour').classList.contains('on')) end(); });
  window.__tour = () => { step = 0; setMode(false); show(); };
  $('tourBtn').onclick = () => { closeProfile?.(); window.__tour(); };
  { const go = setInterval(() => { if (user && !$('gate').classList.contains('on')) { clearInterval(go); if (!store.get('nx-tour-done', false) && !location.hash) setTimeout(() => { if (!document.body.classList.contains('codeMode')) { step = 0; show(); } }, 900); } }, 400); }
}

/* Snow, Light/Dark and Restore live in the profile window; Backup and Report stay in the sidebar */
$('profSettings').append($('snowBtn'), $('themeBtn'), $('restoreBtn'), $('restoreFile'));

/* ---------- Usage tracking + Profile window ---------- */
const dayKey = d => d.toLocaleDateString('en-CA');   // local date, like 2026-12-21
function track(kind, n = 1) {
  if (!usage) return;
  const k = dayKey(new Date()), d = usage.days[k] ||= { msgs: 0, pages: 0, runs: 0, help: 0 };
  d[kind] = (d[kind] || 0) + n;
  if (kind === 'msgs') { const m = modelInfo(sel.value)?.name || 'Nexus'; usage.models[m] = (usage.models[m] || 0) + 1; }
  // keep about a year of days
  const keys = Object.keys(usage.days).sort(); while (keys.length > 370) delete usage.days[keys.shift()];
  save();
}
function openProfile() {
  if (!user) return;
  $('profAv').textContent = user.guest ? '?' : initial(user.name);
  $('profTitle').textContent = user.guest ? 'Guest' : user.name;
  $('profSub').textContent = user.guest ? 'Guest profiles and usage are not saved. Sign up to keep them.' : (user.email || 'No email needed');
  $('pfLikes').value = prof.likes; $('pfDislikes').value = prof.dislikes; $('pfAbout').value = prof.about;
  $('pfCode').hidden = true; $('pfMsg').textContent = ''; $('pfSaved').textContent = ''; $('pfPaste').value = '';
  drawUsage(); $('prof').classList.add('on'); $('profClose').focus();
}
function closeProfile() { $('prof').classList.remove('on'); }
function drawUsage() {
  const days = [], today = new Date();
  for (let i = 13; i >= 0; i--) { const d = new Date(today); d.setDate(today.getDate() - i); days.push(d); }
  const rows = days.map(d => ({ d, ...({ msgs: 0, pages: 0, runs: 0, help: 0 }), ...(usage.days[dayKey(d)] || {}) }));
  const all = Object.values(usage.days), sum = k => all.reduce((a, x) => a + (x[k] || 0), 0);
  const top = Object.entries(usage.models).sort((a, b) => b[1] - a[1])[0];
  const tiles = [[sum('msgs'), 'Messages sent'], [rows.at(-1).msgs, 'Messages today'], [sum('pages'), 'Web pages made'], [sum('runs') + sum('help'), 'Code runs & help'], [top ? top[0] : '–', 'Most used model']];
  $('uTiles').innerHTML = '';
  for (const [v, l] of tiles) { const t2 = document.createElement('div'); t2.className = 'tile'; t2.innerHTML = '<b></b><span></span>'; t2.querySelector('b').textContent = v; t2.querySelector('span').textContent = l; if (typeof v === 'string' && v.length > 6) t2.querySelector('b').style.fontSize = '20px'; $('uTiles').append(t2); }
  const max = Math.max(1, ...rows.map(r => r.msgs));
  const bars = $('uBars'), axis = $('uAxis'), tip = $('uTip'); bars.innerHTML = ''; axis.innerHTML = '';
  bars.setAttribute('aria-label', 'Messages per day for the last 14 days: ' + rows.map(r => `${r.d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} ${r.msgs}`).join(', '));
  const fmt = d => d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  rows.forEach((r, i) => {
    const col = document.createElement('div'); col.className = 'ucol' + (i === 13 ? ' today' : '');
    const bar = document.createElement('i'); bar.style.height = (r.msgs ? Math.max(4, r.msgs / max * 100) : 0) + '%';
    if (r.msgs === max && r.msgs > 0) { const lab = document.createElement('small'); lab.textContent = r.msgs; col.append(lab); }   // label only the busiest day
    col.append(bar); bars.append(col);
    col.onmouseenter = () => { tip.hidden = false; tip.textContent = `${fmt(r.d)}: ${r.msgs} message${r.msgs === 1 ? '' : 's'}` + (r.pages ? ` · ${r.pages} page${r.pages === 1 ? '' : 's'}` : '') + (r.runs ? ` · ${r.runs} run${r.runs === 1 ? '' : 's'}` : '');
      const box = $('uBars').parentElement.getBoundingClientRect(), c = col.getBoundingClientRect();
      tip.style.left = Math.min(box.width - tip.offsetWidth - 6, Math.max(6, c.left - box.left + c.width / 2 - tip.offsetWidth / 2)) + 'px'; tip.style.top = '34px'; };
    col.onmouseleave = () => { tip.hidden = true; };
    const a = document.createElement('span'); a.textContent = i % 2 === 1 || i === 13 ? (i === 13 ? 'Today' : r.d.getDate()) : ''; axis.append(a);
  });
  $('uRows').innerHTML = '';
  for (const r of [...rows].reverse()) { const tr = document.createElement('tr'); for (const v of [fmt(r.d), r.msgs, r.pages, r.runs, r.help]) { const td = document.createElement('td'); td.textContent = v; tr.append(td); } $('uRows').append(tr); }
}
for (const [id, k] of [['pfLikes', 'likes'], ['pfDislikes', 'dislikes'], ['pfAbout', 'about']]) $(id).addEventListener('input', () => {
  prof[k] = $(id).value; clearTimeout(openProfile.t);
  openProfile.t = setTimeout(() => { save(); $('pfSaved').textContent = user?.guest ? 'Used in this visit (guests are not saved).' : '✓ Saved. Nexus will use this in your chats.'; }, 500);
});
// Profile code: likes, dislikes, about-me and settings, packed into one copyable line.
const b64u = str => btoa(String.fromCharCode(...new TextEncoder().encode(str)));
const unb64u = str => new TextDecoder().decode(Uint8Array.from(atob(str), c => c.charCodeAt(0)));
$('pfCopy').onclick = async () => {
  const data = { v: 1, name: user.name, profile: prof, settings: { bg: store.get('pika-bg', 'galaxy'), model: sel.value === MAX_ID ? 'Qwen3.5-4B-q4f16_1-MLC' : sel.value, quick: quickOn, help: helpOn } };
  const code = 'NEXUS1-' + b64u(JSON.stringify(data));
  $('pfCode').hidden = false; $('pfCode').value = code; $('pfCode').select();
  try { await navigator.clipboard.writeText(code); $('pfMsg').textContent = '✓ Copied! Paste it in Profile on your other computer.'; }
  catch { $('pfMsg').textContent = 'Select the code above and copy it (Ctrl+C).'; }
};
$('pfApply').onclick = () => {
  const raw = $('pfPaste').value.trim();
  try {
    if (!raw.startsWith('NEXUS1-')) throw 0;
    const data = JSON.parse(unb64u(raw.slice(7)));
    for (const k of ['likes', 'dislikes', 'about']) prof[k] = String(data.profile?.[k] || '').slice(0, 400);
    const st = data.settings || {};
    if (BGS.some(b => b[0] === st.bg)) setBg(st.bg);
    if (typeof st.quick === 'boolean') { quickOn = st.quick; store.set('pika-quick', quickOn); drawQuick(); }
    if (typeof st.help === 'boolean') { helpOn = st.help; store.set('pika-help', helpOn); layoutCode(); }
    if (modelInfo(st.model) && st.model !== MAX_ID && (!LOW_END || SMALL_IDS.includes(st.model))) chooseModel(st.model);
    save(); openProfile(); $('pfMsg').textContent = '✓ Profile loaded: your likes, dislikes and settings are here now.';
  } catch { $('pfMsg').textContent = "That doesn't look like a Nexus profile code. It starts with NEXUS1-."; }
};
$('meBtn').onclick = openProfile;
$('profClose').onclick = closeProfile;
$('prof').addEventListener('click', e => { if (e.target.id === 'prof') closeProfile(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && $('prof').classList.contains('on')) closeProfile(); });

/* ---------- Controls ---------- */
function fit() { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 200) + 'px'; }
t.addEventListener('input', fit);
t.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (busy) { if (t.value.trim()) $('f').requestSubmit(); } else send(t.value); } });
/* Prompt queue: type while Nexus is busy and press Enter; it runs your messages one after another. */
let queue = [];
function drawQueue() {
  const q = $('queue'); q.hidden = !queue.length; q.innerHTML = queue.length ? '<small>⏳ Up next:</small>' : '';
  queue.forEach((m, i) => { const c = document.createElement('span'); c.className = 'qchip'; c.textContent = (i + 1) + '. ' + (m.length > 50 ? m.slice(0, 50) + '…' : m);
    const x = document.createElement('button'); x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', 'Remove from queue'); x.onclick = () => { queue.splice(i, 1); drawQueue(); };
    c.append(x); q.append(c); });
}
$('f').addEventListener('submit', e => {
  e.preventDefault();
  if (busy && t.value.trim()) { queue.push(t.value.trim()); t.value = ''; fit(); drawQueue(); go.textContent = '■'; go.setAttribute('aria-label', 'Stop'); return; }
  busy ? (stopFlag = true) : send(t.value);
});
setInterval(() => { if (!busy && queue.length) { const m = queue.shift(); drawQueue(); send(m); } }, 400);
t.addEventListener('input', () => { if (busy) { go.textContent = t.value.trim() ? '+' : '■'; go.setAttribute('aria-label', t.value.trim() ? 'Add to queue' : 'Stop'); } });
for (const id of ['think', 'web']) $(id).addEventListener('click', e => { const b = e.currentTarget; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); });
$('newChat').addEventListener('click', () => { if (busy) return; if (document.body.classList.contains('codeMode')) { window.__newCodeChat?.(); return; } cur = null; activeProject = null; view = 'chat'; render(); setMode(false); });
$('menu').addEventListener('click', () => document.body.classList.toggle('menu'));
$('scroller').addEventListener('click', () => document.body.classList.remove('menu'));

/* ---------- Start: nothing is downloaded until the first message ---------- */
showGate(accounts().length ? 'in' : 'up');
})();
