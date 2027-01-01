/* ---------- Christmas games: Catch Santa's presents (10 levels), Christmas Memory, Ornament Pop ---------- */
{
  const G = document.getElementById('game'), cv = document.getElementById('gameCv'), cx = cv.getContext('2d');
  const $g = id => document.getElementById(id);
  const NAMES = ['Easy', 'Normal', 'Tricky', 'Hard', 'Expert', 'Pro', 'Master', 'Turbo', 'Insane', 'ULTRA'];
  const LCOL = ['#16a34a', '#0d9488', '#2563eb', '#4f46e5', '#a855f7', '#c026d3', '#db2777', '#ea580c', '#dc2626', '#7f1d1d'];
  // Each level: fall speed (screen heights per second), seconds between drops, Santa speed. Level 10 is extremely fast.
  const LV = NAMES.map((name, i) => ({ name, c: LCOL[i], fall: .2 + i * .115, every: Math.max(.24, 1.4 - i * .13), santa: .1 + i * .05 }));
  const MAXLV = LV.length - 1;
  const getJ = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const setJ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  let W, H, run = null, pop = null, raf = 0;
  const keys = {}, COLS = ['#dc2626', '#16a34a', '#2563eb', '#a855f7', '#f59e0b', '#ec4899'];
  function size() { const d = devicePixelRatio || 1; W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); }
  function view(name) {   // hub | catch | none
    $g('gMenu').hidden = name === 'none'; $g('gHub').hidden = name !== 'hub'; $g('gCatch').hidden = name !== 'catch';
    if (name === 'hub') drawHub();
  }
  var co = null, od = null, rd = null, sk = null, ar = null;
  function stopAll() { if (co) clearTimeout(co.to); co = null; od = null; rd = null; sk = null; if (ar) arStop(); run = null; pop = null; wh = null; ws = null; rr = null; ttt = null; jb = null; cancelAnimationFrame(raf); qz = null; if (ma) clearInterval(ma.timer); ma = null; el = null; if (ty) clearInterval(ty.timer); ty = null; hl = null; sl = null; mt = null; rp = null; nu = null; if (re) clearTimeout(re.to); re = null; sgt = null; if ($g('gPad')) $g('gPad').hidden = true; if (bk) { clearInterval(bk.timer); bkSave(); } bk = null; for (const id of ['gRiddle', 'gSock', 'gCount', 'gOdd', 'gTtt', 'gJingle', 'gMemory', 'gWhack', 'gWords', 'gQuiz', 'gMath', 'gElf', 'gType', 'gHl', 'gBake', 'gSlide', 'gMelt', 'gRps', 'gSleigh', 'gNum', 'gReact']) $g(id).hidden = true; cx.clearRect(0, 0, W || 0, H || 0); hud(); }
  function drawHub() {
    const best = getJ('pika-game-best', {}), top = Math.max(0, ...Object.values(best));
    $g('gHubCatch').textContent = top ? `Best: ${top} presents` : '10 levels · leaderboard';
    const m = getJ('pika-mem-best', 0); $g('gHubMem').textContent = m ? `Best: ${m} moves` : 'Match the pairs';
    const p = getJ('pika-pop-best', 0); $g('gHubPop').textContent = p ? `Best: ${p} points` : '30 seconds · avoid the coal';
    const w = getJ('pika-whack-best', 0); $g('gHubWhack').textContent = w ? `Best: ${w} points` : 'Quick taps · 30 seconds';
    const rb = getJ('pika-run-best', 0); $g('gHubRun').textContent = rb ? `Best: ${rb} metres` : 'Jump over snowmen and presents';
    const tt = getJ('pika-ttt', null); $g('gHubTtt').textContent = tt ? `Wins ${tt.w} · Losses ${tt.l} · Draws ${tt.d}` : 'Tic-tac-toe against the snowman';
    { const q = getJ('pika-quiz-best', 0), m = getJ('pika-math-best', 0), e = getJ('pika-elf-best', 0);
      $g('gHubQuiz').textContent = q ? `Best: ${q} / 10` : 'Answer Christmas questions';
      $g('gHubMath').textContent = m ? `Best: ${m} snowballs` : 'Solve sums in 60 seconds';
      $g('gHubElf').textContent = e ? `Best: ${e} tries` : 'Hot or cold? Find the hiding elf';
      const ty = getJ('pika-type-best', 0), hl = getJ('pika-hl-best', 0), bk = getJ('pika-bake', null);
      $g('gHubType').textContent = ty ? `Best: ${ty} words` : 'Type Christmas words fast · 30 seconds';
      $g('gHubHl').textContent = hl ? `Best streak: ${hl}` : 'Guess if the next card is higher or lower';
      { const a = getJ('pika-slide-best', 0), b = getJ('pika-melt-wins', 0), c = getJ('pika-rps-wins', 0);
        $g('gHubSlide').textContent = a ? `Best: ${a} moves` : 'Slide the tiles into order';
        $g('gHubMelt').textContent = b ? `Snowmen saved: ${b}` : 'Guess the word before he melts';
        { const n = getJ('pika-num-best', 0), r = getJ('pika-react-best', 0); $g('gHubNum').textContent = n ? `Best: ${n} guesses` : 'Hotter or colder from 1 to 100'; $g('gHubReact').textContent = r ? `Best: ${r} ms` : 'How fast are your reflexes?'; }
        $g('gHubRps').textContent = c ? `Wins: ${c}` : 'A wintry rock, paper, scissors'; }
      $g('gHubBake').textContent = bk ? `${Math.floor(bk.c)} cookies baked` : 'Bake cookies, hire elves, grow your bakery'; }
    const jbb = getJ('pika-jingle-best', 0); $g('gHubJingle').textContent = jbb ? `Best: ${jbb} rounds` : 'Remember the bell pattern';
    const ww = getJ('pika-words-best', 0); $g('gHubWords').textContent = ww ? `Best: ${ww} / 30` : 'Unscramble 10 Christmas words';
  }

  /* ===== Catch Santa's presents ===== */
  const board = () => getJ('pika-game-board', []);
  let lastEntry = null, world = null;
  /* Worldwide leaderboard in Firebase Firestore. Fill in the two settings from your Firebase project
     (Project settings > General > Your apps > Web app). Left empty, the leaderboard stays on this computer. */
  const FIREBASE = { apiKey: '', projectId: '' };
  const FS = FIREBASE.projectId && `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents`;
  const num = f => +(f?.integerValue ?? f?.doubleValue ?? 0);
  async function loadWorld() {
    if (!FS) return;
    try {
      const r = await fetch(`${FS}:runQuery?key=${FIREBASE.apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'scores' }], orderBy: [{ field: { fieldPath: 'score' }, direction: 'DESCENDING' }], limit: 10 } }) });
      if (!r.ok) throw new Error(r.status);
      world = (await r.json()).filter(x => x.document).map(x => { const f = x.document.fields; return { id: num(f.id), name: f.name?.stringValue || '?', score: num(f.score), from: num(f.from), to: num(f.to) }; });
    } catch { world = null; }
    drawBoard();
  }
  async function postWorld(e) {
    if (!FS) return;
    const fields = { id: { integerValue: String(e.id) }, name: { stringValue: e.name }, score: { integerValue: String(e.score) }, from: { integerValue: String(e.from) }, to: { integerValue: String(e.to) }, ts: { timestampValue: new Date().toISOString() } };
    try { await fetch(`${FS}/scores?key=${FIREBASE.apiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields }) }); } catch {}
    await loadWorld();
  }
  function drawBoard() {
    const t = $g('gBoard'), b = world || board();
    $g('gWhere').textContent = world ? '🌍 Everyone, on every computer' : FS ? '(this computer: world board unreachable)' : '(this computer)';
    t.innerHTML = '<tr><th>#</th><th>Name</th><th class="n">Presents</th><th class="n">Level</th></tr>' + (b.length ? b.map((e, i) => `<tr${e.id === lastEntry ? ' class="me"' : ''}><td>${['🥇', '🥈', '🥉'][i] || i + 1}</td><td>${esc(e.name)}</td><td class="n">${e.score}</td><td class="n">${e.from}→${e.to}</td></tr>`).join('') : '<tr><td colspan="4" style="opacity:.7">No scores yet. Be the first!</td></tr>');
  }
  function catchMenu(msg) {
    const nm = $g('gName'); if (!nm.value) nm.value = localStorage.getItem('pika-game-name') || (user && !user.guest ? user.name : '');
    $g('gMsg').innerHTML = msg || `Santa is dropping presents. Move Santa's sack with the mouse, your finger or the arrow keys (↑ to reach up and grab presents early) and catch as many as you can. Catch an elf 🧝 for an extra heart, and grab power-ups: 🎒 giant sack, ⏰ slow motion, 🧲 magnet, 🌟 double points. Watch out for 🪨 coal, it costs a heart! Miss 5 and the game ends. Catch 15 to go up a level, all the way to level ${LV.length}.`;
    const b = getJ('pika-game-best', {}); $g('gBest').textContent = Object.keys(b).length ? 'Best: ' + LV.map((_, n) => `L${n + 1} ${b[n + 1] || 0}`).join(' · ') : '';
    drawBoard(); loadWorld(); view('catch');
  }
  LV.forEach((l, i) => { const b = document.createElement('button'); b.type = 'button'; b.style.background = l.c; b.innerHTML = `${i + 1}<small>${l.name}</small>`; b.onclick = () => startCatch(i); $g('gLv').append(b); });
  function startCatch(i) {
    view('none'); cv.style.cursor = 'default';
    run = { lv: i, startLv: i, score: 0, caught: 0, lives: 5, gifts: [], pops: [], sx: W / 2, sdir: 1, next: .8, px: W / 2, py: H - 125, elfNext: 7, pwNext: 5, fx: { big: 0, slow: 0, mag: 0, dbl: 0 }, last: performance.now() };
    cancelAnimationFrame(raf); raf = requestAnimationFrame(catchLoop);
  }
  function catchOver() {
    const b = getJ('pika-game-best', {}), k = run.startLv + 1; if (run.score > (b[k] || 0)) { b[k] = run.score; setJ('pika-game-best', b); }
    const name = ($g('gName').value.trim() || (user && !user.guest ? user.name : 'Guest')).slice(0, 20);
    try { localStorage.setItem('pika-game-name', name); } catch {}
    let rank = 0;
    if (run.score > 0) {
      lastEntry = Date.now(); const all = [...board(), { id: lastEntry, name, score: run.score, from: run.startLv + 1, to: run.lv + 1 }].sort((a, b) => b.score - a.score || b.to - a.to);
      rank = all.findIndex(e => e.id === lastEntry) + 1; setJ('pika-game-board', all.slice(0, 10));
      postWorld({ id: lastEntry, name, score: run.score, from: run.startLv + 1, to: run.lv + 1 });
    }
    const msg = (!FS && rank && rank <= 10 ? `<b style="color:#facc15">🏆 You're #${rank} on the leaderboard!</b><br>` : '') + `<b style="font-size:22px">Game over!</b><br>You caught <b>${run.score}</b> present${run.score === 1 ? '' : 's'} and reached level <b>${run.lv + 1}</b>. Play again?`;
    run = null; hud(); catchMenu(msg);
  }
  function hud() {
    $g('gLevel').textContent = run ? `Level ${run.lv + 1} · ${LV[run.lv].name}` : pop ? '🎈 Ornament Pop' : '';
    $g('gScore').textContent = run ? `🎁 ${run.score}` : pop ? `⭐ ${pop.score}` : '';
    $g('gLives').textContent = run ? '❤️'.repeat(run.lives) + '🖤'.repeat(Math.max(0, 5 - run.lives)) + [['big', '🎒'], ['slow', '⏰'], ['mag', '🧲'], ['dbl', '🌟']].filter(([k]) => run.fx[k] > 0).map(([k, i]) => `  ${i} ${Math.ceil(run.fx[k])}s`).join('') : pop ? `⏱️ ${Math.ceil(pop.left)} s` : '';
  }
  function gift(x, y, s, c, r) {
    cx.save(); cx.translate(x, y); cx.rotate(r); cx.fillStyle = c; cx.fillRect(-s / 2, -s / 2 + s * .15, s, s * .85);
    cx.fillRect(-s * .55, -s / 2, s * 1.1, s * .25); cx.fillStyle = '#fde68a'; cx.fillRect(-s * .09, -s / 2, s * .18, s);
    cx.strokeStyle = '#fde68a'; cx.lineWidth = 3; cx.beginPath(); cx.ellipse(-s * .2, -s / 2 - 4, s * .18, s * .12, 0, 0, 7); cx.stroke();
    cx.beginPath(); cx.ellipse(s * .2, -s / 2 - 4, s * .18, s * .12, 0, 0, 7); cx.stroke(); cx.restore();
  }
  function santa(x, y, dir) {
    cx.save(); cx.translate(x, y); cx.scale(-dir, 1); cx.font = '44px serif'; cx.textBaseline = 'middle'; cx.textAlign = 'center';
    cx.fillText('🛷', 0, 4); cx.fillText('🎅', 4, -14); cx.fillText('🦌🦌🦌', -120, 0); cx.restore();
  }
  function sack(x, y) {   // Santa's sack: tall red velvet bag, fluffy white cuff, gold cords with white pompoms
    const body = cx.createLinearGradient(x - 55, 0, x + 55, 0); body.addColorStop(0, '#991b1b'); body.addColorStop(.35, '#dc2626'); body.addColorStop(.7, '#c81e1e'); body.addColorStop(1, '#7f1d1d');
    cx.fillStyle = body; cx.beginPath(); cx.moveTo(x - 44, y + 8); cx.lineTo(x + 44, y + 8);
    cx.quadraticCurveTo(x + 50, y + 70, x + 54, y + 112); cx.quadraticCurveTo(x, y + 118, x - 54, y + 112); cx.quadraticCurveTo(x - 50, y + 70, x - 44, y + 8); cx.closePath(); cx.fill();
    cx.strokeStyle = '#7f1d1d'; cx.globalAlpha = .35; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(x - 20, y + 20); cx.quadraticCurveTo(x - 26, y + 70, x - 22, y + 108); cx.stroke(); cx.globalAlpha = 1;   // soft fold
    cx.fillStyle = '#5b0f0f'; cx.beginPath(); cx.ellipse(x, y - 8, 36, 9, 0, 0, 7); cx.fill();   // inside of the open top
    const fur = cx.createLinearGradient(0, y - 20, 0, y + 20); fur.addColorStop(0, '#ffffff'); fur.addColorStop(1, '#dfe3ea');
    cx.fillStyle = fur; cx.beginPath(); cx.roundRect(x - 52, y - 12, 104, 28, 12); cx.fill();   // fluffy white cuff made of soft puffs
    for (let k = 0; k <= 9; k++) { cx.beginPath(); cx.arc(x - 45 + k * 10, y - 11 + (k % 2) * 2, 8, 0, 7); cx.fill(); cx.beginPath(); cx.arc(x - 45 + k * 10, y + 15 - (k % 2) * 2, 8, 0, 7); cx.fill(); }
    cx.fillStyle = '#e6e9ef'; for (let k = 0; k < 6; k++) { cx.beginPath(); cx.arc(x - 38 + k * 15, y + 6, 4, 0, 7); cx.fill(); }   // a little texture
    cx.fillStyle = '#5b0f0f'; cx.beginPath(); cx.ellipse(x, y - 9, 30, 6, 0, 0, 7); cx.fill();   // opening seen through the cuff
    cx.strokeStyle = '#d4a72c'; cx.lineWidth = 1.6;   // two gold cords
    cx.beginPath(); cx.moveTo(x + 22, y + 14); cx.quadraticCurveTo(x + 26, y + 50, x + 24, y + 86); cx.moveTo(x + 27, y + 14); cx.quadraticCurveTo(x + 34, y + 50, x + 36, y + 90); cx.stroke();
    for (const [px, py] of [[x + 24, y + 92], [x + 37, y + 96]]) { const g = cx.createRadialGradient(px - 3, py - 3, 1, px, py, 9); g.addColorStop(0, '#fff'); g.addColorStop(1, '#d6d9e0'); cx.fillStyle = g; cx.beginPath(); cx.arc(px, py, 8.5, 0, 7); cx.fill(); }
  }
  function snowBg(now) {
    cx.clearRect(0, 0, W, H); cx.fillStyle = '#fff'; cx.globalAlpha = .5;
    for (let k = 0; k < 60; k++) { const x = (k * 137.5 + now * .02 * (1 + k % 3)) % W, y = (k * 97 + now * .04 * (1 + k % 4)) % H; cx.beginPath(); cx.arc(x, y, 1 + k % 3, 0, 7); cx.fill(); }
    cx.globalAlpha = 1; cx.fillStyle = '#e8f0ff'; cx.fillRect(0, H - 14, W, 14);
  }
  function pops(dt) {
    cx.textAlign = 'center';
    for (const p of (run || pop).pops) { p.t += dt; cx.globalAlpha = Math.max(0, 1 - p.t); cx.fillStyle = p.bad ? '#ef4444' : '#facc15'; cx.font = `800 ${p.big ? 48 : 22}px Nunito,sans-serif`; cx.fillText(p.txt, p.x, p.y - p.t * 40); }
    cx.textAlign = 'start'; cx.globalAlpha = 1; (run || pop).pops = (run || pop).pops.filter(p => p.t < 1);
  }
  function catchLoop(now) {
    if (!run) return;
    const dt = Math.min(.05, (now - run.last) / 1000); run.last = now; const L = LV[run.lv];
    const sp = 1300 + run.lv * 140;   // the sack moves faster on higher levels
    if (keys.ArrowLeft || keys.a) run.px -= sp * dt; if (keys.ArrowRight || keys.d) run.px += sp * dt; run.px = Math.max(55, Math.min(W - 55, run.px));
    if (keys.ArrowUp || keys.w) run.py -= sp * .8 * dt; if (keys.ArrowDown || keys.s) run.py += sp * .8 * dt;   // the sack can go up to grab presents early
    run.py = Math.max(H * .38, Math.min(H - 125, run.py));
    // Santa turns around before he leaves the screen, so presents always land on the board.
    const edge = Math.min(120, W * .12);
    run.sx += run.sdir * L.santa * W * dt * 1.6; if (run.sx > W - edge) { run.sx = W - edge; run.sdir = -1; } if (run.sx < edge) { run.sx = edge; run.sdir = 1; }
    run.next -= dt;
    run.elfNext -= dt;
    if (run.elfNext <= 0) { run.elfNext = 9 + Math.random() * 7; run.gifts.push({ x: run.sx, y: 110, r: 0, vr: 0, elf: true, s: 40, vx: (Math.random() - .5) * 60 }); }   // an elf = an extra heart
    if (run.next <= 0) { run.next = L.every * (.75 + Math.random() * .5); run.gifts.push({ x: run.sx, y: 110, r: 0, vr: (Math.random() - .5) * 4, c: COLS[Math.floor(Math.random() * COLS.length)], s: 30 + Math.random() * 10, vx: (Math.random() - .5) * 40 }); }
    run.pwNext -= dt;
    if (run.pwNext <= 0) { run.pwNext = 6 + Math.random() * 6; const k = ['big', 'slow', 'mag', 'dbl', 'coal', 'coal'][Math.floor(Math.random() * 6)]; run.gifts.push({ x: run.sx, y: 110, r: 0, vr: 0, pw: k, s: 38, vx: (Math.random() - .5) * 60 }); }
    for (const k in run.fx) run.fx[k] = Math.max(0, run.fx[k] - dt);
    for (const g of run.gifts) {
      if (run.fx.mag > 0 && !g.elf && g.pw !== 'coal') g.x += Math.sign(run.px - g.x) * Math.min(Math.abs(run.px - g.x), 260 * dt);   // magnet pulls presents in
      g.y += L.fall * H * dt * (g.elf ? .7 : g.pw ? .8 : 1) * (run.fx.slow > 0 ? .5 : 1); g.x += g.vx * dt; g.r += g.vr * dt;
      if (g.x < 30) { g.x = 30; g.vx = Math.abs(g.vx); } if (g.x > W - 30) { g.x = W - 30; g.vx = -Math.abs(g.vx); }   // bounce off the sides
    }
    const sy = run.py;
    run.gifts = run.gifts.filter(g => {
      if (g.y > sy - 36 && g.y < sy + 6 && Math.abs(g.x - run.px) < 50 + run.lv * 3 + (run.fx.big > 0 ? 45 : 0)) {
        if (g.pw) {
          const T = { big: ['🎒 Giant sack!', 8], slow: ['⏰ Slow motion!', 6], mag: ['🧲 Magnet!', 7], dbl: ['🌟 Double points!', 8] };
          if (g.pw === 'coal') { run.lives--; run.pops.push({ x: g.x, y: sy - 30, t: 0, txt: '🪨 Coal! −❤️', bad: true }); }
          else { run.fx[g.pw] = T[g.pw][1]; run.pops.push({ x: g.x, y: sy - 30, t: 0, txt: T[g.pw][0] }); }
          return false;
        }
        if (g.elf) { run.lives = Math.min(8, run.lives + 1); run.pops.push({ x: g.x, y: sy - 30, t: 0, txt: '+❤️ Elf!' }); return false; }
        { const pts = run.fx.dbl > 0 ? 2 : 1; run.score += pts; run.caught++; run.pops.push({ x: g.x, y: sy - 20, t: 0, txt: '+' + pts }); }
        if (run.caught >= 15 && run.lv < MAXLV) { run.lv++; run.caught = 0; run.pops.push({ x: W / 2, y: H / 2, t: 0, txt: `Level ${run.lv + 1}!`, big: true }); }
        return false;
      }
      if (g.y > H - 20 && (g.elf || g.pw)) return false;   // a missed elf just walks away
      if (g.y > H - 20) { run.lives--; run.pops.push({ x: g.x, y: H - 30, t: 0, txt: 'Missed!', bad: true }); return false; }
      return true;
    });
    snowBg(now); santa(run.sx, 90, run.sdir);
    for (const g of run.gifts) { if (g.pw) { cx.font = '38px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText({ big: '🎒', slow: '⏰', mag: '🧲', dbl: '🌟', coal: '🪨' }[g.pw], g.x, g.y); cx.textAlign = 'start'; cx.textBaseline = 'alphabetic'; } else if (g.elf) { cx.font = '40px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('🧝', g.x, g.y); cx.font = '20px serif'; cx.fillText('❤️', g.x + 22, g.y - 20); cx.textAlign = 'start'; cx.textBaseline = 'alphabetic'; } else gift(g.x, g.y, g.s, g.c, g.r); }
    if (run.fx.big > 0) { cx.save(); cx.translate(run.px, run.py); cx.scale(1.3, 1.3); cx.translate(-run.px, -run.py); sack(run.px, run.py); cx.restore(); } else sack(run.px, run.py);
    if (run.fx.mag > 0) { cx.strokeStyle = 'rgba(239,68,68,.5)'; cx.lineWidth = 2; cx.beginPath(); cx.arc(run.px, run.py - 20, 90 + Math.sin(now / 150) * 8, 0, Math.PI * 2); cx.stroke(); }
    pops(dt); hud();
    if (run.lives <= 0) return catchOver();
    raf = requestAnimationFrame(catchLoop);
  }

  /* ===== Christmas Memory ===== */
  const EMO = ['🎅', '🎄', '⛄', '🦌', '🎁', '🔔', '⭐', '🍪'];
  let mem = null;
  function startMemory() {
    view('none'); stopAll();
    const deck = [...EMO, ...EMO].map(e => ({ e, open: false, done: false })).sort(() => Math.random() - .5);
    mem = { deck, first: null, lock: false, moves: 0, found: 0, t0: performance.now() };
    $g('gMemory').hidden = false; drawMemory();
  }
  function drawMemory() {
    $g('gMemInfo').textContent = `Moves: ${mem.moves} · Pairs: ${mem.found}/8`;
    const grid = $g('gMemGrid'); grid.innerHTML = '';
    mem.deck.forEach((c, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'mcardx' + (c.open || c.done ? ' up' : '') + (c.done ? ' done' : '');
      b.textContent = c.open || c.done ? c.e : '❄️'; b.setAttribute('aria-label', c.open || c.done ? c.e : 'Hidden card');
      b.onclick = () => flip(i); grid.append(b);
    });
  }
  function flip(i) {
    const c = mem.deck[i]; if (mem.lock || c.open || c.done) return;
    c.open = true;
    if (mem.first === null) { mem.first = i; return drawMemory(); }
    mem.moves++; const a = mem.deck[mem.first];
    if (a.e === c.e) { a.done = c.done = true; a.open = c.open = false; mem.found++; mem.first = null; drawMemory(); if (mem.found === 8) memWin(); return; }
    mem.lock = true; drawMemory();
    setTimeout(() => { a.open = c.open = false; mem.first = null; mem.lock = false; drawMemory(); }, 800);
  }
  function memWin() {
    const best = getJ('pika-mem-best', 0), secs = Math.round((performance.now() - mem.t0) / 1000), nb = !best || mem.moves < best;
    if (nb) setJ('pika-mem-best', mem.moves);
    $g('gMemInfo').innerHTML = `🎉 You found all 8 pairs in <b>${mem.moves}</b> moves (${secs} s)!${nb ? ' <b style="color:#facc15">New best!</b>' : ` Best: ${best} moves.`}`;
  }
  $g('gMemAgain').onclick = startMemory;
  $g('gMemBack').onclick = () => { $g('gMemory').hidden = true; mem = null; view('hub'); };

  /* ===== Ornament Pop ===== */
  function startPop() {
    view('none'); stopAll(); cv.style.cursor = 'crosshair';
    $g('gPopEnd').querySelector('h2').textContent = '🎈 Ornament Pop'; $g('gPopAgain').onclick = () => { $g('gPopEnd').hidden = true; startPop(); };
    pop = { score: 0, left: 30, items: [], pops: [], next: .3, last: performance.now() };
    raf = requestAnimationFrame(popLoop);
  }
  function popLoop(now) {
    if (!pop) return;
    const dt = Math.min(.05, (now - pop.last) / 1000); pop.last = now; pop.left -= dt;
    const speed = 1 + (30 - pop.left) / 15;   // gets faster as time runs out
    pop.next -= dt;
    if (pop.next <= 0) {
      pop.next = Math.max(.25, .7 - (30 - pop.left) * .012);
      const coal = Math.random() < .18, gold = !coal && Math.random() < .1, r = gold ? 22 : 30 + Math.random() * 10;
      pop.items.push({ x: 40 + Math.random() * (W - 80), y: H + r, r, vy: (90 + Math.random() * 70) * speed, coal, gold, c: COLS[Math.floor(Math.random() * COLS.length)], wob: Math.random() * 6 });
    }
    for (const o of pop.items) o.y -= o.vy * dt;
    pop.items = pop.items.filter(o => o.y > -60 && !o.hit);
    cx.clearRect(0, 0, W, H);
    snowBg(now);
    for (const o of pop.items) {
      const x = o.x + Math.sin(now / 400 + o.wob) * 10;
      if (o.coal) { cx.font = `${o.r * 2}px serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('🪨', x, o.y); cx.textAlign = 'start'; cx.textBaseline = 'alphabetic'; continue; }
      cx.strokeStyle = '#fde68a'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(x, o.y - o.r); cx.lineTo(x, o.y - o.r - 14); cx.stroke();
      cx.fillStyle = '#facc15'; cx.fillRect(x - 6, o.y - o.r - 6, 12, 8);
      const g = cx.createRadialGradient(x - o.r * .35, o.y - o.r * .35, 2, x, o.y, o.r);
      g.addColorStop(0, '#fff'); g.addColorStop(.25, o.gold ? '#fde047' : o.c); g.addColorStop(1, o.gold ? '#a16207' : '#0008');
      cx.fillStyle = g; cx.beginPath(); cx.arc(x, o.y, o.r, 0, 7); cx.fill();
      if (o.gold) { cx.fillStyle = '#fff'; cx.font = '800 14px Nunito,sans-serif'; cx.textAlign = 'center'; cx.fillText('+5', x, o.y + 5); cx.textAlign = 'start'; }
      o.drawX = x;
    }
    pops(dt); hud();
    if (pop.left <= 0) {
      const best = getJ('pika-pop-best', 0), nb = pop.score > best; if (nb) setJ('pika-pop-best', pop.score);
      const s = pop.score; pop = null; hud();
      $g('gPopMsg').innerHTML = `<b style="font-size:22px">Time's up!</b><br>You scored <b>${s}</b> point${s === 1 ? '' : 's'}.${nb ? ' <b style="color:#facc15">New best!</b>' : ` Best: ${best}.`}`;
      $g('gPopEnd').querySelector('h2').textContent = '🎈 Ornament Pop'; $g('gPopAgain').onclick = () => { $g('gPopEnd').hidden = true; startPop(); };
      $g('gPopEnd').hidden = false; return;
    }
    raf = requestAnimationFrame(popLoop);
  }
  function popAt(px, py) {
    if (!pop) return;
    for (let k = pop.items.length - 1; k >= 0; k--) {
      const o = pop.items[k], x = o.drawX ?? o.x;
      if ((px - x) ** 2 + (py - o.y) ** 2 < (o.r + 8) ** 2) {
        o.hit = true;
        const pts = o.coal ? -3 : o.gold ? 5 : 1; pop.score = Math.max(0, pop.score + pts);
        pop.pops.push({ x, y: o.y, t: 0, txt: pts > 0 ? `+${pts}` : `${pts} coal!`, bad: pts < 0 });
        return;
      }
    }
  }
  $g('gPopAgain').onclick = () => { $g('gPopEnd').hidden = true; startPop(); };
  $g('gPopBack').onclick = () => { $g('gPopEnd').hidden = true; view('hub'); };

  /* ===== Whack-a-Snowman ===== */
  let wh = null;
  function startWhack() {
    view('none'); stopAll();
    $g('gWhack').hidden = false;
    wh = { score: 0, left: 30, holes: Array(9).fill(null), timer: 0, last: performance.now() };
    const grid = $g('gWhGrid'); grid.innerHTML = '';
    for (let i = 0; i < 9; i++) { const b = document.createElement('button'); b.type = 'button'; b.className = 'hole'; b.setAttribute('aria-label', 'Snow hole ' + (i + 1)); b.onclick = () => whHit(i); grid.append(b); }
    $g('gWhEnd').hidden = false; whTick();
  }
  function whDraw() {
    $g('gWhInfo').textContent = `⭐ ${wh.score} points · ⏱️ ${Math.ceil(wh.left)} s`;
    [...$g('gWhGrid').children].forEach((b, i) => { const h = wh.holes[i]; b.textContent = h ? h.e : ''; b.classList.toggle('up', !!h); });
  }
  function whTick() {
    if (!wh) return;
    const now = performance.now(), dt = (now - wh.last) / 1000; wh.last = now; wh.left -= dt;
    const stay = Math.max(.55, 1.3 - (30 - wh.left) * .025);   // they hide faster as time goes on
    wh.holes = wh.holes.map(h => h && now - h.t < stay * 1000 ? h : null);
    if (Math.random() < .09 + (30 - wh.left) * .003) {
      const free = wh.holes.map((h, i) => h ? -1 : i).filter(i => i >= 0);
      if (free.length) { const r = Math.random(), e = r < .14 ? '🪨' : r < .26 ? '🎅' : '⛄'; wh.holes[free[Math.floor(Math.random() * free.length)]] = { e, t: now }; }
    }
    whDraw();
    if (wh.left <= 0) {
      const best = getJ('pika-whack-best', 0), nb = wh.score > best; if (nb) setJ('pika-whack-best', wh.score);
      $g('gWhInfo').innerHTML = `<b>Time's up!</b> You scored <b>${wh.score}</b>.${nb ? ' <b style="color:#facc15">New best!</b>' : ` Best: ${best}.`}`;
      wh.holes.fill(null); [...$g('gWhGrid').children].forEach(b => { b.textContent = ''; b.classList.remove('up'); });
      wh = null; $g('gWhEnd').hidden = false; return;
    }
    setTimeout(whTick, 50);
  }
  function whHit(i) {
    if (!wh) return; const h = wh.holes[i]; if (!h) return;
    const pts = h.e === '🪨' ? -2 : h.e === '🎅' ? 3 : 1; wh.score = Math.max(0, wh.score + pts); wh.holes[i] = null;
    const b = $g('gWhGrid').children[i]; b.dataset.pts = pts > 0 ? '+' + pts : pts; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    whDraw();
  }
  $g('gWhAgain').onclick = startWhack;
  $g('gWhBack').onclick = () => { wh = null; $g('gWhack').hidden = true; view('hub'); };

  /* ===== Christmas Word Scramble ===== */
  const WORDS = [['REINDEER', 'Pulls Santa\'s sleigh'], ['SNOWMAN', 'Built from snow, with a carrot nose'], ['PRESENT', 'Wrapped up under the tree'], ['CHIMNEY', 'How Santa gets into the house'], ['STOCKING', 'Hung up by the fireplace'],
    ['ORNAMENT', 'Shiny ball on the tree'], ['SLEIGH', 'Santa\'s ride'], ['COOKIES', 'Left out for Santa with milk'], ['TINSEL', 'Sparkly strands on the tree'], ['MISTLETOE', 'Plant hung above doorways'],
    ['GINGERBREAD', 'A cookie house or man'], ['SNOWFLAKE', 'Every one is different'], ['CANDYCANE', 'Striped red and white treat'], ['WREATH', 'Ring of green on the door'], ['ELVES', 'Santa\'s helpers'],
    ['CAROLS', 'Songs sung at Christmas'], ['NORTHPOLE', 'Where Santa lives'], ['MITTENS', 'Keep your hands warm'], ['HOLLY', 'Green leaves with red berries'], ['SNOWBALL', 'Throw it in a snow fight']];
  let ws = null;
  const shuffle = w => { let s; do { s = [...w].sort(() => Math.random() - .5).join(''); } while (s === w); return s; };
  function startWords() {
    view('none'); stopAll();
    $g('gWords').hidden = false;
    ws = { list: [...WORDS].sort(() => Math.random() - .5).slice(0, 10), i: 0, score: 0, hint: false };
    wsShow();
  }
  function wsShow() {
    const [w, h] = ws.list[ws.i];
    $g('gWsInfo').textContent = `Word ${ws.i + 1} of 10 · ⭐ ${ws.score} points`;
    $g('gWsLetters').textContent = shuffle(w).split('').join(' ');
    $g('gWsHint').textContent = ws.hint ? '💡 ' + h : '';
    $g('gWsIn').value = ''; $g('gWsMsg').textContent = ''; $g('gWsIn').focus();
    $g('gWsForm').hidden = false; $g('gWsEnd').hidden = false;
  }
  function wsNext() { ws.i++; ws.hint = false; if (ws.i >= ws.list.length) return wsEnd(); wsShow(); }
  function wsEnd() {
    const best = getJ('pika-words-best', 0), nb = ws.score > best; if (nb) setJ('pika-words-best', ws.score);
    $g('gWsInfo').innerHTML = `<b>All done!</b> You scored <b>${ws.score}</b> out of 30.${nb ? ' <b style="color:#facc15">New best!</b>' : ` Best: ${best}.`}`;
    $g('gWsLetters').textContent = '🎄'; $g('gWsHint').textContent = ''; $g('gWsMsg').textContent = '';
    $g('gWsForm').hidden = true; $g('gWsEnd').hidden = false;
  }
  $g('gWsForm').onsubmit = e => {
    e.preventDefault(); if (!ws) return;
    const [w] = ws.list[ws.i], guess = $g('gWsIn').value.toUpperCase().replace(/[^A-Z]/g, '');
    if (guess === w) { const pts = ws.hint ? 2 : 3; ws.score += pts; $g('gWsMsg').textContent = `✅ Yes! +${pts}`; setTimeout(wsNext, 700); }
    else { $g('gWsMsg').textContent = '❌ Not quite, try again!'; }
  };
  $g('gWsHintBtn').onclick = () => { if (ws) { ws.hint = true; $g('gWsHint').textContent = '💡 ' + ws.list[ws.i][1] + ' (hint: this word now gives 2 points)'; } };
  $g('gWsSkip').onclick = () => { if (ws) { $g('gWsMsg').textContent = `The word was ${ws.list[ws.i][0]}`; setTimeout(wsNext, 900); } };
  $g('gWsAgain').onclick = startWords;
  $g('gWsBack').onclick = () => { ws = null; $g('gWords').hidden = true; view('hub'); };

  /* ===== Reindeer Run: jump over snowmen and presents ===== */
  let rr = null, avImg = null;
  // Your own avatar picture for Reindeer Run. It is shrunk and saved only in this browser, never uploaded anywhere.
  function loadAv() { const d = localStorage.getItem('pika-run-avatar'); $g('gAvReset').hidden = !d; if (!d) { avImg = null; return; } const im = new Image(); im.onload = () => { avImg = im; }; im.src = d; }
  loadAv();
  $g('gAvBtn').onclick = () => $g('gAvFile').click();
  $g('gAvReset').onclick = () => { localStorage.removeItem('pika-run-avatar'); loadAv(); };
  $g('gAvFile').onchange = () => {
    const f = $g('gAvFile').files[0]; $g('gAvFile').value = ''; if (!f) return;
    const im = new Image(); im.onload = () => {
      const k = Math.min(1, 220 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(im.src);
      try { localStorage.setItem('pika-run-avatar', c.toDataURL('image/png')); } catch { alert('That picture is too big to save. Try a smaller one.'); return; }
      loadAv();
    };
    im.onerror = () => alert("That file isn't a picture Nexus can open.");
    im.src = URL.createObjectURL(f);
  };
  function startRun() {
    view('none'); stopAll(); cv.style.cursor = 'pointer';
    rr = { y: 0, vy: 0, obs: [], next: 1.2, speed: 330, dist: 0, last: performance.now(), dead: false, pops: [], stars: [], nextStar: 4, shield: 0, slow: 0, dbl: 0, boost: 0, lives: 0, flip: 0, flips: 0, bonus: 0 };
    raf = requestAnimationFrame(runLoop);
  }
  function rrJump() {
    if (!rr) return;
    if (rr.y === 0) rr.vy = rr.boost > 0 ? 980 : 720;
    else if (rr.flip === 0) rr.flip = 0.0001;   // trick: tap again in the air to do a flip
  }
  const rrPop = (t, x, y, c) => rr.pops.push({ t, x, y, c, life: 1 });
  function runLoop(now) {
    if (!rr) return;
    const dt = Math.min(.04, (now - rr.last) / 1000); rr.last = now;
    const ground = H - 80, rx = Math.min(160, W * .2);
    rr.speed += 9 * dt; const spd = rr.slow > 0 ? rr.speed * .55 : rr.speed; rr.dist += spd * dt * (rr.dbl > 0 ? 2 : 1);
    rr.vy -= 2000 * dt; rr.y = Math.max(0, rr.y + rr.vy * dt); if (rr.y === 0) rr.vy = 0;
    rr.next -= dt;
    if (rr.next <= 0) {
      const e = ['⛄', '🎁', '🎄', '🪨'][Math.floor(Math.random() * 4)], big = e === '🎄';
      rr.obs.push({ x: W + 40, e, s: big ? 54 : 42 });
      rr.next = Math.max(.55, 1.5 - rr.speed / 900) * (.7 + Math.random() * .8);
    }
    for (const o of rr.obs) o.x -= spd * dt;
    rr.obs = rr.obs.filter(o => o.x > -60 && !o.gone);
    // Mystery presents hold a random power-up (⭐🍪🔔🔴❤️). About 1 in 3 is tied to a balloon and floats away: you can't catch those.
    rr.nextStar -= dt;
    if (rr.nextStar <= 0) { rr.stars.push({ x: W + 40, h: 90 + Math.random() * 90, k: ['⭐', '⭐', '🍪', '🔔', '🔴', '❤️'][Math.floor(Math.random() * 6)], c: COLS[Math.floor(Math.random() * COLS.length)], away: Math.random() < .3 }); rr.nextStar = 5 + Math.random() * 5; }
    for (const st of rr.stars) { st.x -= spd * dt; if (st.away && st.x - rx < 170) st.h += 520 * dt; }   // balloon presents fly up out of reach
    for (const st of rr.stars) if (!st.got && Math.abs(st.x - rx) < 40 && Math.abs((ground - rr.y - 30) - (ground - st.h)) < 50) {
      st.got = true; const py = ground - rr.y - 90;
      if (st.k === '⭐') { rr.bonus += 50; rr.shield = 6; rrPop('⭐ +50 m & shield!', rx, py, '#facc15'); }
      else if (st.k === '🍪') { rr.slow = 6; rrPop('🍪 Slow motion!', rx, py, '#f59e0b'); }
      else if (st.k === '🔔') { rr.dbl = 8; rrPop('🔔 Double metres!', rx, py, '#fbbf24'); }
      else if (st.k === '🔴') { rr.boost = 8; rrPop("🔴 Rudolph's super jump!", rx, py, '#ef4444'); }
      else { rr.lives++; rrPop('❤️ Extra life!', rx, py, '#f43f5e'); }
    }
    rr.stars = rr.stars.filter(st => st.x > -40 && !st.got);
    rr.shield = Math.max(0, rr.shield - dt); rr.slow = Math.max(0, rr.slow - dt); rr.dbl = Math.max(0, rr.dbl - dt); rr.boost = Math.max(0, rr.boost - dt);
    // Flip trick: spin while in the air, land it for bonus metres
    if (rr.flip > 0) {
      rr.flip += dt * 2.6;
      if (rr.flip >= 1) { rr.flip = 0; rr.flips++; }
      if (rr.y === 0 && rr.flip > 0) { rr.flip = 0; rrPop('Wobbly landing!', rx, ground - 100, '#94a3b8'); }
    }
    if (rr.y === 0 && rr.flips) { const n = rr.flips, pts = n === 1 ? 10 : n * 15; rr.bonus += pts; rrPop(`${n > 1 ? n + 'x ' : ''}Flip! +${pts} m`, rx, ground - 100, '#a78bfa'); rr.flips = 0; }
    snowBg(now);
    cx.fillStyle = '#e8f0ff'; cx.fillRect(0, ground + 20, W, H - ground);
    cx.textAlign = 'center'; cx.textBaseline = 'middle';
    for (const o of rr.obs) { cx.font = `${o.s}px serif`; cx.fillText(o.e, o.x, ground - o.s / 2 + 22); }
    for (const st of rr.stars) { const y = ground - st.h + Math.sin(now / 200 + st.x) * 6;
      if (st.away) { cx.strokeStyle = '#e5e7eb'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(st.x, y - 16); cx.lineTo(st.x, y - 40); cx.stroke(); cx.font = '30px serif'; cx.fillText('🎈', st.x, y - 52); }
      gift(st.x, y, 34, st.c, 0); cx.font = 'bold 16px system-ui,sans-serif'; cx.fillStyle = '#fff'; cx.fillText('?', st.x, y + 2); }
    cx.save(); cx.translate(rx, ground - rr.y - 30); cx.rotate(-rr.flip * Math.PI * 2); cx.translate(-rx, -(ground - rr.y - 30));
    if (avImg) { const h = 76, w = Math.min(110, h * avImg.width / avImg.height); cx.drawImage(avImg, rx - w / 2, ground - rr.y - h + 26, w, h); }   // your own picture
    else { cx.save(); cx.translate(rx, ground - rr.y); cx.scale(-1, 1); cx.font = '58px serif'; cx.fillText('🦌', 0, -6); cx.restore(); }
    cx.restore();
    if (rr.shield > 0 && (rr.shield > 1.5 || Math.floor(now / 120) % 2)) { cx.beginPath(); cx.arc(rx, ground - rr.y - 28, 50, 0, Math.PI * 2); cx.fillStyle = 'rgba(56,189,248,.18)'; cx.fill(); cx.lineWidth = 3; cx.strokeStyle = '#38bdf8'; cx.stroke(); }
    cx.font = 'bold 20px system-ui,sans-serif';
    for (const q of rr.pops) { q.life -= dt * .8; q.y -= 40 * dt; cx.globalAlpha = Math.max(0, q.life); cx.fillStyle = q.c; cx.fillText(q.t, q.x + 60, q.y); }
    cx.globalAlpha = 1; rr.pops = rr.pops.filter(q => q.life > 0);
    cx.textAlign = 'start'; cx.textBaseline = 'alphabetic';
    const score = Math.floor(rr.dist / 40) + rr.bonus;
    $g('gLevel').textContent = '🦌 Reindeer Run'; $g('gScore').textContent = `⭐ ${score}`; { const fx = [rr.lives ? '❤️'.repeat(rr.lives) : '', rr.shield > 0 ? `🛡️ ${Math.ceil(rr.shield)}s` : '', rr.slow > 0 ? `🍪 ${Math.ceil(rr.slow)}s` : '', rr.dbl > 0 ? `🔔 x2 ${Math.ceil(rr.dbl)}s` : '', rr.boost > 0 ? `🔴 ${Math.ceil(rr.boost)}s` : ''].filter(Boolean).join('  ');
      $g('gLives').textContent = fx || 'Jump: Space / ↑ / tap · tap again in the air to flip'; }
    for (const o of rr.obs) {   // hit test: reindeer box vs obstacle box
      if (Math.abs(o.x - rx) < (o.s * .45 + 18) && rr.y < o.s * .8) {
        if (rr.shield > 0) { o.gone = true; rrPop('💥 Smash!', rx, ground - 80, '#38bdf8'); continue; }
        if (rr.lives > 0) { rr.lives--; rr.shield = 1.5; o.gone = true; rrPop('❤️ Saved!', rx, ground - 80, '#f43f5e'); continue; }
        const best = getJ('pika-run-best', 0), nb = score > best; if (nb) setJ('pika-run-best', score);
        rr = null; hud();
        return endScreen('🦌 Reindeer Run', `<b style="font-size:22px">Bonk! 💥</b><br>You ran <b>${score}</b> metres.${nb ? ' <b style="color:#facc15">New best!</b>' : ` Best: ${best}.`}`, startRun);
      }
    }
    raf = requestAnimationFrame(runLoop);
  }

  /* ===== Santa vs Snowman (tic-tac-toe against the computer) ===== */
  let ttt = null;
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const winner = b => { for (const [a, c, d] of LINES) if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a]; return b.every(Boolean) ? 'draw' : null; };
  function startTtt() {
    view('none'); stopAll(); $g('gTtt').hidden = false;
    ttt = { b: Array(9).fill(null), over: false }; tttDraw('Your turn: you are 🎅. Get three in a row!');
  }
  function tttDraw(msg) {
    const sc = getJ('pika-ttt', { w: 0, l: 0, d: 0 });
    $g('gTttInfo').innerHTML = `${msg}<br><small>Wins ${sc.w} · Losses ${sc.l} · Draws ${sc.d}</small>`;
    const g = $g('gTttGrid'); g.innerHTML = '';
    ttt.b.forEach((v, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tcell'; b.textContent = v === 'X' ? '🎅' : v === 'O' ? '⛄' : ''; b.setAttribute('aria-label', v ? (v === 'X' ? 'Santa' : 'Snowman') : 'Empty square ' + (i + 1)); b.onclick = () => tttMove(i); g.append(b); });
  }
  function tttEnd(w) {
    ttt.over = true; const sc = getJ('pika-ttt', { w: 0, l: 0, d: 0 });
    if (w === 'X') sc.w++; else if (w === 'O') sc.l++; else sc.d++; setJ('pika-ttt', sc);
    tttDraw(w === 'X' ? '🎉 You win! Santa beats the snowman!' : w === 'O' ? '⛄ The snowman wins this time!' : '🤝 It\'s a draw!');
  }
  function tttMove(i) {
    if (!ttt || ttt.over || ttt.b[i]) return;
    ttt.b[i] = 'X'; let w = winner(ttt.b); if (w) return tttEnd(w);
    // The snowman: win if it can, block you, take the middle, otherwise a corner or anything. Sometimes it slips up.
    const free = ttt.b.map((v, k) => v ? -1 : k).filter(k => k >= 0);
    const finds = p => free.find(k => { const t = [...ttt.b]; t[k] = p; return winner(t) === p; });
    let m = finds('O'); if (m === undefined && Math.random() > .15) m = finds('X');
    if (m === undefined) m = ttt.b[4] ? undefined : 4;
    if (m === undefined) { const corners = [0, 2, 6, 8].filter(k => !ttt.b[k]); m = corners.length && Math.random() > .3 ? corners[Math.floor(Math.random() * corners.length)] : free[Math.floor(Math.random() * free.length)]; }
    ttt.b[m] = 'O'; w = winner(ttt.b); if (w) return tttEnd(w);
    tttDraw('Your turn!');
  }
  $g('gTttAgain').onclick = startTtt;
  $g('gTttBack').onclick = () => { ttt = null; $g('gTtt').hidden = true; view('hub'); };

  /* ===== Jingle Bells: repeat the bell pattern ===== */
  let jb = null, actx = null;
  const BELLS = [['#dc2626', 523], ['#16a34a', 659], ['#2563eb', 784], ['#eab308', 1047]];
  function ding(i) {
    try {
      actx ??= new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain(); o.type = 'triangle'; o.frequency.value = BELLS[i][1];
      g.gain.setValueAtTime(.25, actx.currentTime); g.gain.exponentialRampToValueAtTime(.001, actx.currentTime + .5);
      o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + .5);
    } catch {}
    const b = $g('gJbGrid').children[i]; b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), 300);
  }
  function startJingle() {
    view('none'); stopAll(); $g('gJingle').hidden = false;
    const g = $g('gJbGrid'); g.innerHTML = '';
    BELLS.forEach(([c], i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'bell'; b.style.setProperty('--c', c); b.textContent = '🔔'; b.setAttribute('aria-label', ['Red', 'Green', 'Blue', 'Gold'][i] + ' bell'); b.onclick = () => jbPress(i); g.append(b); });
    jb = { seq: [], pos: 0, busy: true }; jbNext();
  }
  function jbNext() {
    jb.seq.push(Math.floor(Math.random() * 4)); jb.pos = 0; jb.busy = true;
    $g('gJbInfo').textContent = `Round ${jb.seq.length}: watch and listen…`;
    jb.seq.forEach((n, k) => setTimeout(() => { if (jb) ding(n); }, 700 + k * 560));
    setTimeout(() => { if (jb) { jb.busy = false; $g('gJbInfo').textContent = `Round ${jb.seq.length}: your turn! Ring the bells in the same order.`; } }, 700 + jb.seq.length * 560);
  }
  function jbPress(i) {
    if (!jb || jb.busy) return; ding(i);
    if (i !== jb.seq[jb.pos]) {
      const got = jb.seq.length - 1, best = getJ('pika-jingle-best', 0), nb = got > best; if (nb) setJ('pika-jingle-best', got);
      $g('gJbInfo').innerHTML = `❌ Oops! You remembered <b>${got}</b> round${got === 1 ? '' : 's'}.${nb ? ' <b style="color:#facc15">New best!</b>' : ` Best: ${best}.`}`;
      jb = null; return;
    }
    if (++jb.pos === jb.seq.length) { jb.busy = true; $g('gJbInfo').textContent = '✅ Great! Next round…'; setTimeout(() => jb && jbNext(), 900); }
  }
  $g('gJbAgain').onclick = startJingle;
  $g('gJbBack').onclick = () => { jb = null; $g('gJingle').hidden = true; view('hub'); };

  /* Shared end screen for canvas games */
  function endScreen(title, html, again, label = '🔄 Play again') {
    $g('gPopAgain').textContent = label; $g('gPopEnd').querySelector('h2').textContent = title; $g('gPopMsg').innerHTML = html; $g('gPopEnd').hidden = false;
    $g('gPopAgain').onclick = () => { $g('gPopEnd').hidden = true; again(); };
  }

  /* ===== Shared controls ===== */
  cv.addEventListener('pointermove', e => { if (run) { run.px = e.clientX; run.py = e.clientY; } });
  cv.addEventListener('pointerdown', e => { if (rr) rrJump(); if (run) { run.px = e.clientX; run.py = e.clientY; } if (pop) popAt(e.clientX, e.clientY); });
  addEventListener('keydown', e => { if (!G.classList.contains('on')) return; if (rr && (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w')) { e.preventDefault(); rrJump(); } if (e.key === 'Escape') close(); if (ar && e.key === ' ') e.preventDefault(); keys[e.key] = true; if (e.key.length === 1) keys[e.key.toLowerCase()] = true; if (e.key.startsWith('Arrow')) e.preventDefault(); });
  addEventListener('keyup', e => { keys[e.key] = false; if (e.key.length === 1) keys[e.key.toLowerCase()] = false; });
  addEventListener('resize', () => { if (G.classList.contains('on')) size(); });
  function close() { stopAll(); $g('gPopEnd').hidden = true; G.classList.remove('on'); }
  $g('gClose').onclick = close;
  $g('gBack').onclick = () => { stopAll(); view('hub'); };
  $g('gGoCatch').onclick = () => { lastEntry = null; catchMenu(); };
  $g('gGoMem').onclick = startMemory;
  $g('gGoPop').onclick = startPop;
  $g('gGoWhack').onclick = startWhack;
  /* ===== Christmas Trivia ===== */
  const QUIZ = [
    ['What does Rudolph have that is special?', ['A red nose', 'Blue antlers', 'Golden hooves', 'A green tail'], 0],
    ['Where does Santa live?', ['The South Pole', 'The North Pole', 'The Moon', 'Antarctica'], 1],
    ['What do people often leave out for Santa?', ['Pizza and juice', 'Cookies and milk', 'Salad and water', 'Cake and tea'], 1],
    ['How many reindeer pull Santa\'s sleigh (with Rudolph)?', ['6', '8', '9', '12'], 2],
    ['What is Frosty the Snowman\'s nose made of in many stories?', ['A carrot', 'A button', 'A coal lump', 'A pinecone'], 1],
    ['What colors is a candy cane?', ['Green and yellow', 'Red and white', 'Blue and white', 'Pink and purple'], 1],
    ['What do you hang by the fireplace for Santa to fill?', ['A hat', 'A stocking', 'A mitten', 'A scarf'], 1],
    ['Which plant has red berries and spiky green leaves?', ['Holly', 'Ivy', 'Cactus', 'Fern'], 0],
    ['What date is Christmas Day?', ['December 24', 'December 25', 'December 31', 'January 1'], 1],
    ['Who helps Santa make toys?', ['Fairies', 'Elves', 'Gnomes', 'Robots'], 1],
    ['What shape is every snowflake said to be?', ['Four-sided', 'Six-sided', 'Round', 'Square'], 1],
    ['What do you put on top of a Christmas tree?', ['A star or angel', 'A sock', 'A pumpkin', 'A flag'], 0],
    ['Gingerbread is flavored with which spice?', ['Ginger', 'Pepper', 'Salt', 'Mint'], 0],
    ['Which reindeer name means "lightning" in German?', ['Dasher', 'Blitzen', 'Comet', 'Cupid'], 1],
    ['What does Santa say when he laughs?', ['Ha ha ha', 'Ho ho ho', 'He he he', 'Hi hi hi'], 1]];
  let qz = null;
  function startQuiz() { view('none'); stopAll(); $g('gQuiz').hidden = false; qz = { list: [...QUIZ].sort(() => Math.random() - .5).slice(0, 10), i: 0, score: 0, lock: false }; qzShow(); }
  function qzShow() {
    if (qz.i >= qz.list.length) {
      const best = getJ('pika-quiz-best', 0), nb = qz.score > best; if (nb) setJ('pika-quiz-best', qz.score);
      $g('gQzInfo').innerHTML = `<b>Finished!</b> You got <b>${qz.score}</b> out of 10.${nb ? ' <b style="color:#facc15">New best!</b>' : ` Best: ${best}.`}`;
      $g('gQzQ').textContent = qz.score >= 8 ? '🌟 Christmas expert!' : qz.score >= 5 ? '🎄 Nice work!' : '🎁 Keep practising!'; $g('gQzOpts').innerHTML = ''; $g('gQzMsg').textContent = ''; return;
    }
    const [q, opts] = qz.list[qz.i]; qz.lock = false;
    $g('gQzInfo').textContent = `Question ${qz.i + 1} of 10 · ⭐ ${qz.score}`; $g('gQzQ').textContent = q; $g('gQzMsg').textContent = '';
    const box = $g('gQzOpts'); box.innerHTML = '';
    opts.forEach((o, k) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o; b.onclick = () => qzPick(k, b); box.append(b); });
  }
  function qzPick(k, b) {
    if (!qz || qz.lock) return; qz.lock = true; const right = qz.list[qz.i][2];
    const btns = [...$g('gQzOpts').children]; btns[right].classList.add('ok');
    if (k === right) { qz.score++; $g('gQzMsg').textContent = '✅ Correct!'; } else { b.classList.add('bad'); $g('gQzMsg').textContent = '❌ The answer was: ' + qz.list[qz.i][1][right]; }
    setTimeout(() => { if (qz) { qz.i++; qzShow(); } }, 1300);
  }
  $g('gGoQuiz').onclick = startQuiz; $g('gQzAgain').onclick = startQuiz;

  /* ===== Snowball Math: as many sums as you can in 60 seconds ===== */
  let ma = null;
  function maNew() {
    const lvl = Math.min(4, 1 + Math.floor(ma.score / 5)), op = ['+', '-', '×'][Math.floor(Math.random() * (lvl > 2 ? 3 : 2))];
    let a = 1 + Math.floor(Math.random() * (5 * lvl + 5)), b = 1 + Math.floor(Math.random() * (5 * lvl + 5));
    if (op === '×') { a = 1 + Math.floor(Math.random() * 10); b = 1 + Math.floor(Math.random() * 10); }
    if (op === '-' && b > a) [a, b] = [b, a];
    ma.ans = op === '+' ? a + b : op === '-' ? a - b : a * b; $g('gMaQ').textContent = `${a} ${op} ${b} = ?`; $g('gMaIn').value = ''; $g('gMaIn').focus();
  }
  function maInfo() { $g('gMaInfo').textContent = `⏱️ ${ma.left}s · ❄️ ${ma.score} snowballs`; }
  function startMath() {
    view('none'); stopAll(); $g('gMath').hidden = false; $g('gMaForm').hidden = false; $g('gMaMsg').textContent = '';
    ma = { score: 0, left: 60, ans: 0 }; maInfo(); maNew();
    ma.timer = setInterval(() => { if (!ma) return; ma.left--; maInfo(); if (ma.left <= 0) maEnd(); }, 1000);
  }
  function maEnd() {
    clearInterval(ma.timer); const best = getJ('pika-math-best', 0), nb = ma.score > best; if (nb) setJ('pika-math-best', ma.score);
    $g('gMaInfo').innerHTML = `<b>Time's up!</b> You threw <b>${ma.score}</b> snowballs.${nb ? ' <b style="color:#facc15">New best!</b>' : ` Best: ${best}.`}`;
    $g('gMaQ').textContent = '⛄💥'; $g('gMaForm').hidden = true; $g('gMaMsg').textContent = '';
  }
  $g('gMaForm').onsubmit = e => {
    e.preventDefault(); if (!ma || ma.left <= 0) return; const v = $g('gMaIn').value.trim(); if (!v) return;
    if (Number(v) === ma.ans) { ma.score++; $g('gMaMsg').textContent = '❄️ Splat! Got it!'; maInfo(); maNew(); }
    else { $g('gMaMsg').textContent = '❌ Missed! Try again.'; $g('gMaIn').select(); }
  };
  $g('gGoMath').onclick = startMath; $g('gMaAgain').onclick = startMath;

  /* ===== Find the Elf: hot/cold hints on a 6×6 grid of presents ===== */
  let el = null;
  function startElf() {
    view('none'); stopAll(); $g('gElf').hidden = false;
    el = { pos: Math.floor(Math.random() * 36), tries: 0, done: false };
    $g('gElInfo').textContent = 'An elf is hiding under one present. Click to peek! Hints tell you how close you are.'; $g('gElMsg').textContent = '';
    const g = $g('gElGrid'); g.innerHTML = '';
    for (let i = 0; i < 36; i++) { const b = document.createElement('button'); b.type = 'button'; b.textContent = '🎁'; b.setAttribute('aria-label', 'Present ' + (i + 1)); b.onclick = () => elPick(i, b); g.append(b); }
  }
  function elPick(i, b) {
    if (!el || el.done || b.disabled) return; el.tries++; b.disabled = true;
    if (i === el.pos) {
      el.done = true; b.textContent = '🧝'; b.classList.add('ok');
      const best = getJ('pika-elf-best', 0), nb = !best || el.tries < best; if (nb) setJ('pika-elf-best', el.tries);
      $g('gElMsg').innerHTML = `🎉 Found the elf in <b>${el.tries}</b> tries!${nb ? ' <b style="color:#facc15">New best!</b>' : ` Best: ${best}.`}`; return;
    }
    const d = Math.abs(i % 6 - el.pos % 6) + Math.abs(Math.floor(i / 6) - Math.floor(el.pos / 6));
    const [ic, word] = d <= 1 ? ['🔥', 'Burning hot!'] : d <= 2 ? ['♨️', 'Hot!'] : d <= 4 ? ['🌤️', 'Warm'] : ['🧊', 'Cold'];
    b.textContent = ic; $g('gElMsg').textContent = `${word} (try ${el.tries})`;
  }
  $g('gGoElf').onclick = startElf; $g('gElAgain').onclick = startElf;
  /* ===== Christmas Typing Race ===== */
  const TWORDS = ['santa', 'sleigh', 'snow', 'gift', 'elf', 'tree', 'star', 'bell', 'reindeer', 'cookie', 'candy', 'holly', 'jolly', 'merry', 'frosty', 'winter', 'mittens', 'scarf', 'carol', 'angel', 'stocking', 'present', 'chimney', 'wreath', 'tinsel', 'snowman', 'sled', 'cocoa', 'ribbon', 'sparkle', 'icicle', 'gingerbread', 'mistletoe', 'ornament', 'blizzard', 'snowflake', 'north pole', 'candy cane'];
  let ty = null;
  function tyNew() { ty.w = TWORDS[Math.floor(Math.random() * Math.min(TWORDS.length, 14 + ty.score * 2))]; $g('gTyWord').textContent = ty.w; $g('gTyIn').value = ''; }
  function tyInfo() { $g('gTyInfo').textContent = `⏱️ ${ty.left}s · ✅ ${ty.score} words`; }
  function startType() {
    view('none'); stopAll(); $g('gType').hidden = false; $g('gTyIn').hidden = false; $g('gTyMsg').textContent = 'Type the word and it counts as soon as it matches!';
    ty = { score: 0, left: 30 }; tyInfo(); tyNew(); $g('gTyIn').focus();
    ty.timer = setInterval(() => { if (!ty) return; ty.left--; tyInfo(); if (ty.left <= 0) {
      clearInterval(ty.timer); const best = getJ('pika-type-best', 0), nb = ty.score > best; if (nb) setJ('pika-type-best', ty.score);
      $g('gTyInfo').innerHTML = `<b>Time's up!</b> You typed <b>${ty.score}</b> words.${nb ? ' <b style="color:#facc15">New best!</b>' : ` Best: ${best}.`}`;
      $g('gTyWord').textContent = '🎄⌨️'; $g('gTyIn').hidden = true; $g('gTyMsg').textContent = ''; } }, 1000);
  }
  $g('gTyIn').addEventListener('input', () => { if (!ty || ty.left <= 0) return; if ($g('gTyIn').value.trim().toLowerCase() === ty.w) { ty.score++; $g('gTyMsg').textContent = '✨ Nice!'; tyInfo(); tyNew(); } });
  $g('gGoType').onclick = startType; $g('gTyAgain').onclick = startType;

  /* ===== Higher or Lower ===== */
  const HLE = ['🎅', '🎄', '⛄', '🦌', '🎁', '🔔', '⭐', '🍪', '🧝', '❄️'];
  let hl = null;
  const hlCard = (el, n) => { el.classList.remove('back'); el.innerHTML = `<b>${n}</b><span>${HLE[n - 1]}</span>`; };
  function startHl() {
    view('none'); stopAll(); $g('gHl').hidden = false; $g('gHlBtns').hidden = false;
    hl = { a: 1 + Math.floor(Math.random() * 10), streak: 0, lock: false }; hlCard($g('gHlA'), hl.a); const b = $g('gHlB'); b.className = 'hlcard back'; b.textContent = '?';
    $g('gHlMsg').textContent = 'Cards go from 1 to 10. Will the next one be higher or lower?'; $g('gHlInfo').textContent = '🔥 Streak: 0';
  }
  function hlGuess(up) {
    if (!hl || hl.lock) return; hl.lock = true;
    let b; do { b = 1 + Math.floor(Math.random() * 10); } while (b === hl.a);
    hlCard($g('gHlB'), b);
    if ((b > hl.a) === up) {
      hl.streak++; $g('gHlMsg').textContent = '✅ Right!'; $g('gHlInfo').textContent = '🔥 Streak: ' + hl.streak;
      setTimeout(() => { if (!hl) return; hl.a = b; hlCard($g('gHlA'), b); const c = $g('gHlB'); c.className = 'hlcard back'; c.textContent = '?'; hl.lock = false; $g('gHlMsg').textContent = ''; }, 900);
    } else {
      const best = getJ('pika-hl-best', 0), nb = hl.streak > best; if (nb) setJ('pika-hl-best', hl.streak);
      $g('gHlMsg').innerHTML = `❌ It was ${b > hl.a ? 'higher' : 'lower'}! Your streak: <b>${hl.streak}</b>.${nb ? ' <b style="color:#facc15">New best!</b>' : ` Best: ${best}.`}`; $g('gHlBtns').hidden = true;
    }
  }
  $g('gHlUp').onclick = () => hlGuess(true); $g('gHlDown').onclick = () => hlGuess(false);
  $g('gGoHl').onclick = startHl; $g('gHlAgain').onclick = startHl;

  /* ===== Sliding Puzzle (3×3) ===== */
  const SLT = ['🎅', '🎄', '⛄', '🦌', '🎁', '🔔', '⭐', '🍪'];
  let sl = null;
  function startSlide() {
    view('none'); stopAll(); $g('gSlide').hidden = false; $g('gSlMsg').textContent = 'Put them in order: 🎅 🎄 ⛄ / 🦌 🎁 🔔 / ⭐ 🍪 and the gap last.';
    sl = { t: [1, 2, 3, 4, 5, 6, 7, 8, 0], moves: 0, done: false };
    for (let k = 0; k < 200; k++) { const z = sl.t.indexOf(0), nb = [z - 3, z + 3, z % 3 ? z - 1 : -1, z % 3 < 2 ? z + 1 : -1].filter(n => n >= 0 && n < 9); const n = nb[Math.floor(Math.random() * nb.length)]; [sl.t[z], sl.t[n]] = [sl.t[n], sl.t[z]]; }
    slDraw();
  }
  function slDraw() {
    $g('gSlInfo').textContent = `Moves: ${sl.moves}`; const g = $g('gSlGrid'); g.innerHTML = '';
    sl.t.forEach((v, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = v ? SLT[v - 1] : ''; b.className = v ? '' : 'gap'; b.setAttribute('aria-label', v ? 'Tile ' + v : 'Empty space'); b.onclick = () => slMove(i); g.append(b); });
  }
  function slMove(i) {
    if (!sl || sl.done) return; const z = sl.t.indexOf(0);
    if (!(Math.abs(i - z) === 3 || (Math.abs(i - z) === 1 && Math.floor(i / 3) === Math.floor(z / 3)))) return;
    [sl.t[z], sl.t[i]] = [sl.t[i], sl.t[z]]; sl.moves++; slDraw();
    if (sl.t.join() === '1,2,3,4,5,6,7,8,0') { sl.done = true; const best = getJ('pika-slide-best', 0), nb = !best || sl.moves < best; if (nb) setJ('pika-slide-best', sl.moves);
      $g('gSlMsg').innerHTML = `🎉 Solved in <b>${sl.moves}</b> moves!${nb ? ' <b style="color:#facc15">New best!</b>' : ` Best: ${best}.`}`; }
  }
  $g('gGoSlide').onclick = startSlide; $g('gSlAgain').onclick = startSlide;

  /* ===== Save the Snowman (guess the letters) ===== */
  const MELT = ['☃️', '⛄', '⛄💧', '🫠', '💧💧', '💦'];
  let mt = null;
  function startMelt() {
    view('none'); stopAll(); $g('gMelt').hidden = false;
    const [w, h] = WORDS[Math.floor(Math.random() * WORDS.length)];
    mt = { w, h, got: new Set(), bad: 0, over: false }; mtDraw();
  }
  function mtDraw() {
    $g('gMtSnow').textContent = MELT[mt.bad];
    $g('gMtInfo').textContent = `💡 ${mt.h} · Wrong guesses: ${mt.bad} of 5`;
    $g('gMtWord').textContent = [...mt.w].map(c => mt.got.has(c) ? c : '_').join('');
    const k = $g('gMtKeys'); k.innerHTML = '';
    for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') { const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.disabled = mt.over || mt.got.has(c) || (mt.tried || '').includes(c); b.onclick = () => mtGuess(c); k.append(b); }
  }
  function mtGuess(c) {
    if (!mt || mt.over) return; mt.tried = (mt.tried || '') + c;
    if (mt.w.includes(c)) mt.got.add(c); else mt.bad++;
    const won = [...mt.w].every(x => mt.got.has(x));
    if (won) { mt.over = true; setJ('pika-melt-wins', getJ('pika-melt-wins', 0) + 1); $g('gMtMsg').textContent = '🎉 You saved the snowman!'; }
    else if (mt.bad >= 5) { mt.over = true; $g('gMtMsg').textContent = `💦 Oh no, he melted! The word was ${mt.w}.`; mt.got = new Set(mt.w); }
    else $g('gMtMsg').textContent = mt.w.includes(c) ? '✅ Yes!' : '❌ Not in the word. He\'s melting!';
    mtDraw();
  }
  addEventListener('keydown', e => { if (mt && !mt.over && !$g('gMelt').hidden && /^[a-z]$/i.test(e.key)) { const c = e.key.toUpperCase(); if (!(mt.tried || '').includes(c)) mtGuess(c); } });
  $g('gGoMelt').onclick = startMelt; $g('gMtAgain').onclick = startMelt;

  /* ===== Snowball, Sled, Mitten (rock, paper, scissors) ===== */
  const RP = ['❄️', '🛷', '🧤'];
  let rp = null;
  function startRps() { view('none'); stopAll(); $g('gRps').hidden = false; rp = { me: 0, cpu: 0 }; $g('gRpBtns').hidden = false; $g('gRpShow').textContent = ''; $g('gRpMsg').textContent = 'Pick one!'; rpInfo(); }
  const rpInfo = () => { $g('gRpInfo').textContent = `You ${rp.me} · ${rp.cpu} Snowman ⛄`; };
  for (const b of document.querySelectorAll('[data-rp]')) b.onclick = () => {
    if (!rp) return; const me = +b.dataset.rp, cpu = Math.floor(Math.random() * 3);
    // 0 snowball beats 2 mitten, 2 mitten beats 1 sled, 1 sled beats 0 snowball
    const win = (me === 0 && cpu === 2) || (me === 2 && cpu === 1) || (me === 1 && cpu === 0);
    $g('gRpShow').textContent = `${RP[me]} vs ${RP[cpu]}`;
    if (me === cpu) $g('gRpMsg').textContent = "🤝 Same! It's a tie."; else if (win) { rp.me++; $g('gRpMsg').textContent = '✅ You win this round!'; } else { rp.cpu++; $g('gRpMsg').textContent = '❌ The snowman wins this round!'; }
    rpInfo();
    if (rp.me >= 5 || rp.cpu >= 5) { $g('gRpBtns').hidden = true; if (rp.me >= 5) setJ('pika-rps-wins', getJ('pika-rps-wins', 0) + 1); $g('gRpMsg').textContent = rp.me >= 5 ? '🏆 You won the match!' : '⛄ The snowman won the match. Try again!'; }
  };
  $g('gGoRps').onclick = startRps; $g('gRpAgain').onclick = startRps;

  /* ===== Guess Santa's Number ===== */
  let nu = null;
  function startNum() { view('none'); stopAll(); $g('gNum').hidden = false; nu = { n: 1 + Math.floor(Math.random() * 100), tries: 0, done: false }; $g('gNuForm').hidden = false; $g('gNuMsg').textContent = ''; $g('gNuInfo').textContent = 'Guesses: 0'; $g('gNuIn').value = ''; $g('gNuIn').focus(); }
  $g('gNuForm').onsubmit = e => {
    e.preventDefault(); if (!nu || nu.done) return; const g = Math.round(Number($g('gNuIn').value)); if (!(g >= 1 && g <= 100)) { $g('gNuMsg').textContent = 'Type a number from 1 to 100.'; return; }
    nu.tries++; $g('gNuInfo').textContent = 'Guesses: ' + nu.tries; $g('gNuIn').select();
    if (g === nu.n) { nu.done = true; $g('gNuForm').hidden = true; const best = getJ('pika-num-best', 0), nb = !best || nu.tries < best; if (nb) setJ('pika-num-best', nu.tries); $g('gNuMsg').innerHTML = `🎉 Yes! It was ${nu.n}. You got it in <b>${nu.tries}</b> guesses.${nb ? ' <b style="color:#facc15">New best!</b>' : ` Best: ${best}.`}`; return; }
    const d = Math.abs(g - nu.n), heat = d <= 3 ? '🔥 Burning hot!' : d <= 10 ? '♨️ Hot' : d <= 25 ? '🌤️ Warm' : '🧊 Cold';
    $g('gNuMsg').textContent = `${g < nu.n ? '⬆️ Higher!' : '⬇️ Lower!'} ${heat}`;
  };
  $g('gGoNum').onclick = startNum; $g('gNuAgain').onclick = startNum;
  // Count the Presents: 5 rounds, more presents each round.
  function coRound() {
    const box = $g('gCoBox'); box.innerHTML = ''; co.n = 3 + co.r * 2 + Math.floor(Math.random() * 4); $g('gCoForm').hidden = true; $g('gCoMsg').textContent = '👀 Look!';
    $g('gCoInfo').textContent = `Round ${co.r + 1} of 5 · Score ${co.score}`;
    for (let k = 0; k < co.n; k++) { const e = document.createElement('span'); e.textContent = ['🎁', '🎀', '📦'][k % 3]; e.style.cssText = `position:absolute;font-size:30px;left:${5 + Math.random() * 85}%;top:${5 + Math.random() * 75}%`; box.append(e); }
    co.to = setTimeout(() => { if (!co) return; box.innerHTML = '<p style="padding-top:100px;font-size:40px">❓</p>'; $g('gCoForm').hidden = false; $g('gCoMsg').textContent = ''; $g('gCoIn').value = ''; $g('gCoIn').focus(); }, Math.max(900, 2200 - co.r * 300));
  }
  function startCount() { view('none'); stopAll(); $g('gCount').hidden = false; co = { r: 0, score: 0 }; coRound(); }
  $g('gCoForm').onsubmit = e => { e.preventDefault(); if (!co || co.r >= 5) return; const g = Math.round(Number($g('gCoIn').value)), ok = g === co.n; if (ok) co.score++; co.r++;
    if (co.r >= 5) { $g('gCoForm').hidden = true; const best = getJ('pika-count-best', 0); if (co.score > best) setJ('pika-count-best', co.score); $g('gCoMsg').textContent = `${ok ? '✅' : `❌ It was ${co.n}.`} Final score: ${co.score} / 5 ${co.score === 5 ? '🏆' : ''}`; $g('gCoInfo').textContent = 'Game over'; return; }
    $g('gCoMsg').textContent = ok ? '✅ Correct!' : `❌ It was ${co.n}.`; setTimeout(() => co && coRound(), 900); };
  $g('gGoCount').onclick = startCount; $g('gCoAgain').onclick = startCount;
  const ODD = [['🎄', '🌲'], ['⛄', '☃️'], ['🎅', '🧑‍🎄'], ['🍪', '🥠'], ['🔔', '🛎️'], ['⭐', '🌟'], ['🎁', '📦'], ['🦌', '🐐'], ['❄️', '✳️'], ['🧦', '🧤']];
  function odRound() { const sz = Math.min(8, 4 + Math.floor(od.r / 2)), [a, b] = ODD[Math.floor(Math.random() * ODD.length)], odd = Math.floor(Math.random() * sz * sz), gr = $g('gOdGrid');
    gr.style.gridTemplateColumns = `repeat(${sz}, 46px)`; gr.innerHTML = ''; $g('gOdInfo').textContent = `Round ${od.r + 1} of 10`;
    for (let k = 0; k < sz * sz; k++) { const c = document.createElement('button'); c.type = 'button'; c.textContent = k === odd ? b : a; c.style.cssText = 'font-size:28px;width:46px;height:46px;border:0;border-radius:8px;background:rgba(255,255,255,.12);cursor:pointer';
      c.onclick = () => { if (!od) return; if (k !== odd) { od.t0 -= 2000; $g('gOdMsg').textContent = '❌ Not that one! +2 seconds'; return; } od.r++; $g('gOdMsg').textContent = '✅';
        if (od.r >= 10) { const t = (performance.now() - od.t0) / 1000, best = getJ('pika-odd-best', 0); if (!best || t < best) setJ('pika-odd-best', +t.toFixed(1)); gr.innerHTML = ''; $g('gOdMsg').textContent = `🏁 Done in ${t.toFixed(1)} seconds!${!best || t < best ? ' 🏆 New best!' : ''}`; od = null; return; } odRound(); };
      gr.append(c); } }
  function startOdd() { view('none'); stopAll(); $g('gOdd').hidden = false; od = { r: 0, t0: performance.now() }; $g('gOdMsg').textContent = ''; odRound(); }
  const RIDDLES = [['What has a neck but no head, and wears a cap?', ['A bottle', 'A snowman', 'A sock'], 0], ['What do snowmen eat for breakfast?', ['Frosted Flakes', 'Pancakes', 'Toast'], 0],
    ['What falls in winter but never gets hurt?', ['Snow', 'Santa', 'A sled'], 0], ['What has lots of needles but never sews?', ['A Christmas tree', 'A cactus', 'A porcupine'], 0],
    ['What goes up the chimney down, but can\'t go down the chimney up?', ['An umbrella', 'Santa', 'Smoke'], 0], ['What do you call an elf who sings?', ['A wrapper', 'A drummer', 'A jingler'], 0],
    ['Which reindeer has a glowing red nose?', ['Rudolph', 'Dasher', 'Blitzen'], 0], ['What gets wetter the more it dries?', ['A towel', 'A snowball', 'A cloud'], 0],
    ['What can you catch in winter but never throw?', ['A cold', 'A snowball', 'A ball'], 0], ['Where does Santa keep his money?', ['In a snow bank', 'In his sleigh', 'Under the tree'], 0],
    ['What do you call a cat on the beach at Christmas?', ['Sandy Claws', 'Kitty Kringle', 'Purrsent'], 0], ['What has eyes but cannot see, and melts in spring?', ['A snowman', 'A potato', 'A needle'], 0]];
  function rdNext() { if (rd.i >= rd.qs.length) { $g('gRdQ').textContent = ''; $g('gRdA').innerHTML = ''; $g('gRdMsg').textContent = `🏁 You got ${rd.score} of ${rd.qs.length}! ${rd.score === rd.qs.length ? '🏆' : ''}`; return; }
    const [q, ans, c] = rd.qs[rd.i], order = ans.map((a, k) => k).sort(() => Math.random() - .5); $g('gRdInfo').textContent = `Riddle ${rd.i + 1} of ${rd.qs.length} · Score ${rd.score}`; $g('gRdQ').textContent = q; $g('gRdA').innerHTML = '';
    for (const k of order) { const b = document.createElement('button'); b.type = 'button'; b.textContent = ans[k]; b.onclick = () => { if (rd.lock) return; rd.lock = true; if (k === c) rd.score++; $g('gRdMsg').textContent = k === c ? '✅ Correct!' : `❌ It's "${ans[c]}"`; setTimeout(() => { if (!rd) return; rd.lock = false; rd.i++; $g('gRdMsg').textContent = ''; rdNext(); }, 1100); }; $g('gRdA').append(b); } }
  function startRiddle() { view('none'); stopAll(); $g('gRiddle').hidden = false; rd = { qs: [...RIDDLES].sort(() => Math.random() - .5).slice(0, 6), i: 0, score: 0 }; $g('gRdMsg').textContent = ''; rdNext(); }
  $g('gGoRiddle').onclick = startRiddle; $g('gRdAgain').onclick = startRiddle;
  function skRound() { const n = Math.min(6, 3 + Math.floor(sk.streak / 3)), win = Math.floor(Math.random() * n), row = $g('gSkRow'); row.innerHTML = ''; $g('gSkInfo').textContent = `🔥 Streak: ${sk.streak} · Best: ${getJ('pika-sock-best', 0)} · ${n} stockings`;
    for (let k = 0; k < n; k++) { const b = document.createElement('button'); b.type = 'button'; b.textContent = '🧦'; b.style.fontSize = '40px'; b.onclick = () => { if (sk.lock) return; sk.lock = true; [...row.children].forEach((x, j) => x.textContent = j === win ? '🎁' : '🪨');
      if (k === win) { sk.streak++; if (sk.streak > getJ('pika-sock-best', 0)) setJ('pika-sock-best', sk.streak); $g('gSkMsg').textContent = '🎁 A present!'; setTimeout(() => { if (!sk) return; sk.lock = false; $g('gSkMsg').textContent = ''; skRound(); }, 900); }
      else { $g('gSkMsg').textContent = `🪨 Coal! Your streak was ${sk.streak}.`; } }; row.append(b); } }
  function startSock() { view('none'); stopAll(); $g('gSock').hidden = false; sk = { streak: 0 }; $g('gSkMsg').textContent = ''; skRound(); }
  $g('gGoSock').onclick = startSock; $g('gSkAgain').onclick = startSock;
  $g('gGoOdd').onclick = startOdd; $g('gOdAgain').onclick = startOdd;

  /* ===== Reindeer Reaction ===== */
  let re = null;
  const reSet = (txt, cls) => { const b = $g('gReBtn'); b.textContent = txt; b.className = 'rebtn ' + (cls || ''); };
  function startReact() { view('none'); stopAll(); $g('gReact').hidden = false; re = { state: 'idle' }; reSet('🦌 Click to start'); $g('gReMsg').textContent = ''; }
  $g('gReBtn').onclick = () => {
    if (!re) return;
    if (re.state === 'idle' || re.state === 'done') { re.state = 'wait'; reSet('🦌 Wait for red…', 'wait'); $g('gReMsg').textContent = ''; re.to = setTimeout(() => { if (re && re.state === 'wait') { re.state = 'go'; re.t0 = performance.now(); reSet('🔴 CLICK NOW!', 'go'); } }, 1500 + Math.random() * 3000); }
    else if (re.state === 'wait') { clearTimeout(re.to); re.state = 'done'; reSet('😅 Too early! Click to try again', 'early'); }
    else if (re.state === 'go') { const ms = Math.round(performance.now() - re.t0); re.state = 'done'; const best = getJ('pika-react-best', 0), nb = !best || ms < best; if (nb) setJ('pika-react-best', ms);
      reSet(`⚡ ${ms} ms · click to go again`); $g('gReMsg').innerHTML = (ms < 250 ? '🚀 Lightning fast!' : ms < 350 ? '🦌 Quick as a reindeer!' : '🐢 Keep practising!') + (nb ? ' <b style="color:#facc15">New best!</b>' : ` Best: ${best} ms.`); }
  };
  $g('gGoReact').onclick = startReact;

  /* ===== Santa's Sleigh Garage: do jobs to earn money, spend it on sleigh upgrades ===== */
  const SG_LV = [['Easy', 100], ['Medium', 1000], ['Hard', 10000], ['Expert', 100000], ['Insane', 1000000]];
  const SG_JOBS = [['park', '🅿️', 'Parallel park'], ['traffic', '🚗', 'Rush-hour drive'], ['chimney', '🏠', 'Chimney drop'], ['land', '🛬', 'Rooftop landing'], ['light', '🚦', 'Red light stop'], ['sled', '⛷️', 'Downhill sled'], ['jet', '✈️', 'Jet landing (cockpit)'], ['sub', '🚢', 'Submarine dive'], ['heli', '🚁', 'Helicopter hover'], ['train', '🚂', 'Train station stop'], ['cannon', '🎯', 'Present cannon'], ['dock', '🛰️', 'Space docking'], ['boat', '🚤', 'Speedboat slalom'], ['crane', '🏗️', 'Crane stacking'], ['katana', '⚔️', 'Katana duel'], ['archer', '🏹', 'Elf archery'], ['carrot', '🥕', 'Feed the reindeer'], ['fish', '🎣', 'Ice fishing'], ['skate', '⛸️', 'Ice skating'], ['wrap', '🎀', 'Gift wrapping'], ['snowball', '❄️', 'Snowball target'], ['mail', '✉️', 'Sort the letters'], ['bells', '🔔', 'Ring the bells'], ['cocoa', '☕', 'Pour the cocoa'], ['climb', '🧗', 'Chimney climb'], ['icicle', '🧊', 'Icicle dodge'], ['lantern', '🏮', 'Lantern guide'], ['parcel', '📦', 'Parcel sorter'], ['firework', '🎆', 'New Year fireworks']];
  // [icon, name, cost, what it does]. Every upgrade changes the look of the sleigh or how a job plays.
  const SG_UP = [['🎨', 'Shiny red paint', 500, 'Red sleigh · all jobs pay 5% more'], ['⛸️', 'Golden runners', 5000, 'Gold runners · Downhill sled: steer 25% faster'],
    ['🦌', 'Bigger reindeer team', 25000, '4 reindeer · Chimney drop: drop presents twice as fast'], ['🔴', "Rudolph's headlight", 100000, 'Glowing nose · Red light stop: green zone 30% bigger'],
    ['🔥', 'Rocket boosters', 500000, 'Flames · Rooftop landing: 50% more fuel and stronger thrust'], ['🌈', 'Rainbow trail', 2000000, 'Rainbow · all jobs pay 10% more'],
    ['💎', 'Diamond sleigh', 10000000, 'Diamond body · Parallel park: parking space 15% bigger'], ['💫', 'Warp drive', 50000000, 'Speed lines · Rush-hour drive: traffic 15% slower'],
    ['👑', 'Royal crown', 250000000, 'Crown on Santa · all jobs pay DOUBLE'], ['🧭', 'GPS autopilot', 750000, 'Jet landing: runway 30% wider'],
    ['🛞', 'Snow tires', 2500, 'Parallel park & Red light stop: stronger brakes'], ['🔭', 'Periscope sonar', 3000000, 'Submarine: mines glow and the tunnel is 15% wider'],
    ['🛡️', 'Force field', 25000000, 'Rush-hour, Downhill sled & Submarine: survive one crash per job'], ['🧊', 'Ice cannon', 120000000, 'Rush-hour & Downhill sled: everything 20% slower'],
    ['🎵', 'Jingle radio', 15000, 'All jobs pay 5% more'], ['⭐', 'Star engine', 1000000000, 'All jobs pay TRIPLE'],
    ['🌀', 'Steady rotors', 8000000, 'Helicopter hover: wind 40% weaker and a 20% bigger hover box'], ['🧲', 'Magnetic brakes', 400000, 'Train station stop: brakes 50% stronger'],
    ['🔔', 'Golden bell', 40000000, 'All jobs pay 15% more'], ['🍀', 'Lucky clover', 60000, 'All jobs pay 10% more'],
    ['⏳', 'Time stretcher', 1500000, 'Parallel park, Helicopter & Train: 30% more time'], ['🌙', 'Moon engine', 10000000000, 'All jobs pay ×4'],
    ['📐', 'Laser sight', 6000000, 'Present cannon: see where your present will fly'], ['🖥️', 'Docking computer', 20000000, 'Space docking: speed guide and a 25% bigger port'],
    ['💼', 'Business suit', 300000, 'All jobs pay 10% more'], ['🏦', 'Bank of the North Pole', 100000000000, 'All jobs pay ×5'], ['🧝', 'Elf helper', 1000, 'All jobs pay 3% more'],
    ['🛟', 'Boat turbo', 4000000, 'Speedboat slalom: gates 20% wider and one extra miss allowed'], ['🪝', 'Steady hook', 12000000, 'Crane stacking: swing 25% slower and 30% more room to land'],
    ['✍️', "Santa's autograph", 250000000, 'All jobs pay 20% more'], ['🌌', 'Galaxy engine', 5000000000000, 'All jobs pay ×6'], ['☕', 'Hot cocoa', 8000, 'All jobs pay 4% more'],
    ['🗡️', 'Sharp katana', 9000000, 'Katana duel: your hits knock 30% harder'], ['🥋', 'Dojo training', 45000, 'Katana duel: move faster and block longer'],
    ['🎯', 'Eagle eye', 2000000, 'Elf archery: targets 30% bigger and slower'], ['🧺', 'Big basket', 700000, 'Feed the reindeer: basket 40% wider'],
    ['🪱', 'Pro fishing rod', 1200000, 'Ice fishing: green catch zone 40% bigger'], ['🛼', 'Speed skates', 3500000, 'Ice skating: skate 30% faster and one extra heart'],
    ['🔔', 'Silver sleigh bells', 900000000, 'All jobs pay 25% more'], ['☄️', 'Comet engine', 50000000000000, 'All jobs pay ×7'],
    ['✂️', 'Magic scissors', 600000, 'Gift wrapping: 2 more seconds per gift'], ['🧤', 'Pro mittens', 1800000, 'Snowball target: targets stay 40% longer'],
    ['🏰', 'North Pole castle', 2000000000000, 'All jobs pay 50% more'], ['🌍', 'World map', 300000000000000, 'All jobs pay ×10'],
    ['📬', 'Mail robot', 2500000, 'Sort the letters: letters move 25% slower'], ['🎼', 'Music sheet', 7000000, 'Ring the bells: bells shown 50% slower'],
    ['💰', 'Gold vault', 20000000000000, 'All jobs pay 75% more'], ['🚀', 'Hyper sleigh', 5000000000000000, 'All jobs pay ×15'],
    ['🫖', 'Steady kettle', 3000000, 'Pour the cocoa: pours 35% slower and the line is 30% wider'], ['🧲', 'Climbing boots', 9000000, 'Chimney climb: each step climbs 30% higher'],
    ['💎', 'Platinum bells', 900000000000000, 'All jobs pay DOUBLE again'], ['🌠', 'Universe engine', 2000000000000000000, 'All jobs pay ×20'],
    ['🏭', 'SUPER: Cookie factory link', 1000000000000000, '10× EVERYTHING: jobs pay ×10 AND your Cookie Bakery workers bake 10× more cookies'],
    ['⛑️', 'Snow helmet', 4000000, 'Icicle dodge: one extra heart and you move 25% faster'], ['🔦', 'Bright lantern', 11000000, 'Lantern guide: light circle 35% bigger'],
    ['🎄', 'Giant tree', 40000000000000000, 'All jobs pay ×3'], ['🪐', 'Planet sleigh', 9000000000000000000000, 'All jobs pay ×25'],
    ['🏷️', 'Color labels', 5000000, 'Parcel sorter: belt 30% slower'], ['🧨', 'Long fuse', 13000000, 'New Year fireworks: target zone 40% bigger'],
    ['🎇', 'Golden fireworks', 3e23, 'All jobs pay ×4'], ['♾️', 'Infinity sleigh', 1e27, 'All jobs pay ×50']];
  // Which upgrade makes each job easier (used by the "can your sleigh do it all?" test flight).
  const SG_NEED = { park: 6, traffic: 7, chimney: 2, land: 4, light: 3, sled: 1, jet: 9, sub: 11, heli: 16, train: 17, cannon: 22, dock: 23, boat: 27, crane: 28, katana: 32, archer: 34, carrot: 35, fish: 36, skate: 37, wrap: 40, snowball: 41, mail: 44, bells: 45, cocoa: 48, climb: 49, icicle: 53, lantern: 54, parcel: 57, firework: 58 };
  // How many houses Santa can visit grows with your upgrades: 2 houses with none, everyone on Earth with all of them.
  const HOMES = 2.3e9, housesNow = () => { const n = sgd ? sgd.up.length : 0, f = n / SG_UP.length; return n >= SG_UP.length ? HOMES : Math.max(2, Math.round(2 * Math.pow(HOMES / 2, f))); };
  const housesWord = h => h >= HOMES ? '🌍 EVERYONE on Earth!' : h < 20 ? '🏠 just your street' : h < 1000 ? '🏘️ a village' : h < 100000 ? '🏙️ a town' : h < 5e6 ? '🌆 a big city' : h < 1e8 ? '🗺️ a whole country' : '🌎 a continent';
  const sgHas = i => !!(sgd && sgd.up.includes(i));
  const payMult = () => (1 + (sgHas(0) ? .05 : 0) + (sgHas(5) ? .1 : 0) + (sgHas(14) ? .05 : 0) + (sgHas(18) ? .15 : 0) + (sgHas(19) ? .1 : 0) + (sgHas(24) ? .1 : 0) + (sgHas(26) ? .03 : 0) + (sgHas(29) ? .2 : 0) + (sgHas(31) ? .04 : 0) + (sgHas(38) ? .25 : 0) + (sgHas(42) ? .5 : 0) + (sgHas(46) ? .75 : 0)) * (sgHas(47) ? 15 : 1) * (sgHas(50) ? 2 : 1) * (sgHas(51) ? 20 : 1) * (sgHas(52) ? 10 : 1) * (sgHas(55) ? 3 : 1) * (sgHas(56) ? 25 : 1) * (sgHas(59) ? 4 : 1) * (sgHas(60) ? 50 : 1) * (sgHas(43) ? 10 : 1) * (sgHas(39) ? 7 : 1) * (sgHas(30) ? 6 : 1) * (sgHas(25) ? 5 : 1) * (sgHas(8) ? 2 : 1) * (sgHas(15) ? 3 : 1) * (sgHas(21) ? 4 : 1);
  let sgd = null, sgt = null;
  const money = n => '$' + Math.floor(n).toLocaleString();
  const sgLoad = () => { const v = getJ('pika-sleigh', null); sgd = { m: v ? v.m : 0, up: v ? v.up : [], kat: (v && v.kat) || [], track: !!(v && v.track) }; };
  // Katana upgrades are paid for with cookies from the Cookie Bakery.
  const KAT = [['🔥', 'Flame blade', 1000000, 'Your hits knock 25% harder · orange fire blade'], ['⚡', 'Lightning speed', 5000000, 'Move 30% faster and slash 25% more often'],
    ['🛡️', 'Iron guard', 20000000, 'Block lasts longer and pushes attackers back hard'], ['🍪', 'Cookie armor', 100000000, 'You get knocked back 30% less'],
    ['🌈', 'Rainbow katana', 1000000000, 'Your blade reaches 30% farther · rainbow blade'], ['🐉', 'Dragon strike', 50000000000, 'Every 3rd hit knocks DOUBLE'],
    ['🦶', 'Iron feet', 300000000, 'You slide much less, even at the edge'], ['🌪️', 'Wind slash', 5000000000, 'Every slash sends a gust that pushes them a little, even from far away'],
    ['🔥', 'Phoenix feather', 200000000000, 'Once per duel, if you fall, you fly back onto the arena'], ['👑', 'Shogun title', 1000000000000, 'The computer starts at 100% damage']];
  const katHas = i => !!(sgd && sgd.kat && sgd.kat.includes(i));
  const cookies = () => { const b = getJ('pika-bake', null); return b ? b.c : 0; };
  const sgSave = () => setJ('pika-sleigh', sgd);
  function drawSleigh(c, x, y, up, t) {
    const has = i => up.includes(i);
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
    if (has(5)) { ['#ef4444', '#f59e0b', '#facc15', '#22c55e', '#3b82f6', '#a855f7'].forEach((col, k) => { c.fillStyle = col; c.globalAlpha = .8; c.fillRect(x - 230, y - 6 + k * 5, 170, 5); }); c.globalAlpha = 1; }
    if (has(7)) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; for (let k = 0; k < 5; k++) { const yy = y - 30 + k * 14; c.beginPath(); c.moveTo(x - 140 - ((t / 3 + k * 40) % 80), yy); c.lineTo(x - 70, yy); c.stroke(); } }
    if (has(4)) { c.font = '30px serif'; c.save(); c.translate(x - 62, y + 4); c.rotate(-Math.PI / 2); c.fillText('🔥', 0, 0); c.restore(); }
    const body = has(6) ? '#67e8f9' : has(0) ? '#dc2626' : '#8b5a2b';
    c.fillStyle = body; c.beginPath(); c.moveTo(x - 55, y - 22); c.lineTo(x + 30, y - 22); c.quadraticCurveTo(x + 52, y - 22, x + 48, y + 6); c.lineTo(x - 50, y + 6); c.closePath(); c.fill();
    if (has(6)) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); }
    c.strokeStyle = has(1) ? '#facc15' : '#9ca3af'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 58, y + 18); c.lineTo(x + 44, y + 18); c.quadraticCurveTo(x + 62, y + 18, x + 60, y + 4); c.stroke();
    c.beginPath(); c.moveTo(x - 40, y + 6); c.lineTo(x - 40, y + 18); c.moveTo(x + 20, y + 6); c.lineTo(x + 20, y + 18); c.stroke();
    c.font = '34px serif'; c.fillText('🎅', x - 14, y - 36); c.fillText('🎁', x - 42, y - 30);
    if (has(8)) { c.font = '22px serif'; c.fillText('👑', x - 14, y - 62); }
    const team = has(2) ? 4 : 2; c.font = '30px serif';
    for (let k = 0; k < team; k++) { c.save(); c.translate(x + 90 + k * 38, y - 6 + Math.sin(t / 150 + k) * 3); c.scale(-1, 1); c.fillText('🦌', 0, 0); c.restore(); }
    if (has(3)) { const nx = x + 90 + (team - 1) * 38 + 16; const g = c.createRadialGradient(nx, y - 6, 2, nx, y - 6, 40); g.addColorStop(0, 'rgba(255,60,60,.9)'); g.addColorStop(1, 'rgba(255,60,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(nx, y - 6, 40, 0, 7); c.fill(); }
    c.restore();
  }
  let sgPrevRaf = 0;
  function sgPrev(now) {
    const pc = $g('gSgPrev'); if ($g('gSleigh').hidden) return; const c = pc.getContext('2d');
    c.clearRect(0, 0, pc.width, pc.height); drawSleigh(c, 150, 92, sgd.up, now); sgPrevRaf = requestAnimationFrame(sgPrev);
  }
  function sgDraw(msg) {
    $g('gSgMoney').textContent = `💰 ${money(sgd.m)} · Sleigh level ${sgd.up.length + 1} · Pay ×${payMult().toFixed(2).replace(/\.?0+$/, '')}`;
    $g('gSgHouses').innerHTML = `🎅 With this sleigh, Santa can visit <b>${housesNow().toLocaleString()}</b> houses on Christmas Eve: ${housesWord(housesNow())}`; if (msg !== undefined) $g('gSgMsg').textContent = msg;
    const sh = $g('gSgShop'); sh.innerHTML = '';
    SG_UP.map((u, i) => [u, i]).sort((a, b) => a[0][2] - b[0][2]).forEach(([[ic, name, cost, what], i]) => { const b = document.createElement('button'); b.type = 'button'; const own = sgd.up.includes(i); b.disabled = own || sgd.m < cost;
      b.innerHTML = `<span style="font-size:24px">${ic}</span><b>${name}</b><small style="color:#cbd5e1">${what}</small><small>${own ? '✅ Installed' : 'Cost: ' + money(cost)}</small>`;
      b.onclick = () => { if (own || sgd.m < cost) return; sgd.m -= cost; sgd.up.push(i); sgSave(); sgDraw(`${ic} ${name} installed!`); }; sh.append(b); });
    const ck = cookies(); $g('gSgCookies').textContent = `🍪 You have ${Math.floor(ck).toLocaleString()} cookies from the Cookie Bakery`;
    const ks = $g('gSgKat'); ks.innerHTML = '';
    KAT.forEach(([ic, name, cost, what], i) => { const b = document.createElement('button'); b.type = 'button'; const own = katHas(i); b.disabled = own || ck < cost;
      b.innerHTML = `<span style="font-size:24px">${ic}</span><b>${name}</b><small style="color:#cbd5e1">${what}</small><small>${own ? '✅ Learned' : '🍪 ' + cost.toLocaleString() + ' cookies'}</small>`;
      b.onclick = () => { const bake = getJ('pika-bake', null); if (own || !bake || bake.c < cost) return; bake.c -= cost; setJ('pika-bake', bake); sgd.kat.push(i); sgSave(); sgDraw(`${ic} ${name} learned! (−${cost.toLocaleString()} cookies)`); }; ks.append(b); });
    $g('gSgTrkBtn').textContent = sgd.track ? '🎅 Santa tracker' : `🔒 Santa tracker · ${money(TRK_COST)}`;
    const jb = $g('gSgJobs'); jb.innerHTML = '';
    for (const [id, ic, name] of SG_JOBS) { const row = document.createElement('div'); row.className = 'sgrow'; row.innerHTML = `<b>${ic} ${name}</b>`;
      SG_LV.forEach(([lv, pay], k) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'lv' + k; b.innerHTML = `${lv}<small>${money(pay * payMult())}</small>`; b.onclick = () => sgStart(id, k); row.append(b); });
      jb.append(row); }
  }
  $g('gSgFxBtn').onclick = () => {
    const box = $g('gSgFx'); box.hidden = !box.hidden; if (box.hidden) return;
    const own = SG_UP.map((u, i) => [u, i]).filter(([, i]) => sgHas(i));
    box.innerHTML = '<canvas id="gSgFly" width="640" height="190" style="position:static;inset:auto;width:100%;max-width:640px;height:auto;aspect-ratio:640/190;border-radius:12px;display:block;margin:0 auto 8px"></canvas>' + `<h4>Your sleigh: level ${sgd.up.length + 1} · jobs pay ×${payMult().toFixed(2).replace(/\.?0+$/, '')}</h4>` +
      (own.length ? own.map(([[ic, n, , w]]) => `<div class="on">✅ ${ic} <b>${n}</b>: ${w}</div>`).join('') : '<div>You have no upgrades yet. Do jobs to earn money!</div>') +
      `<h4 style="margin-top:8px">Still to unlock</h4>` + SG_UP.map((u, i) => [u, i]).filter(([, i]) => !sgHas(i)).sort((a, b) => a[0][2] - b[0][2]).map(([[ic, n, c, w]]) => `<div class="off">🔒 ${ic} <b>${n}</b> (${money(c)}): ${w}</div>`).join('');
    sgFly();
  };
  // Test flight: the sleigh flies past every job. A job passes ✅ if you own the upgrade that helps with it, otherwise it wobbles ❌.
  let flyRaf = 0;
  function sgFly() {
    cancelAnimationFrame(flyRaf); const c = $g('gSgFly'); if (!c) return; const g = c.getContext('2d'), Wc = 640, Hc = 190, n = SG_JOBS.length, t0 = performance.now(), per = 700;
    const ok = SG_JOBS.map(([id]) => sgHas(SG_NEED[id])), good = ok.filter(Boolean).length, all = good === n;
    const px = i => 50 + i * (Wc - 100) / (n - 1);
    const step = now => {
      if ($g('gSgFx').hidden || $g('gSleigh').hidden || !document.body.contains(c)) return;
      const t = now - t0, prog = t / per, total = n * per + 3200;
      const bg = g.createLinearGradient(0, 0, 0, Hc); bg.addColorStop(0, '#0f172a'); bg.addColorStop(1, '#312e81'); g.fillStyle = bg; g.fillRect(0, 0, Wc, Hc);
      g.fillStyle = 'rgba(255,255,255,.7)'; for (let k = 0; k < 30; k++) g.fillRect((k * 97 + t * .02) % Wc, (k * 53) % 90, 2, 2);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      SG_JOBS.forEach(([id, ic, name], i) => { const x = px(i), passed = prog > i + .5;
        g.font = '24px serif'; g.fillText(ic, x, 150); g.font = '10px system-ui'; g.fillStyle = '#cbd5e1'; g.fillText(name.split(' ')[0], x, 176);
        if (passed) { g.fillStyle = ok[i] ? '#22c55e' : '#ef4444'; g.beginPath(); g.arc(x, 118, 11, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 13px system-ui'; g.fillText(ok[i] ? '✓' : '✗', x, 119); } });
      const i = Math.min(n - 1, Math.floor(prog)), frac = Math.min(1, prog - i), sx = prog >= n ? Wc + 100 : px(i) + frac * (Wc - 100) / (n - 1);
      const bad = prog < n && !ok[Math.min(n - 1, Math.round(prog))] && Math.abs(prog - Math.round(prog)) < .35;
      g.save(); g.translate(sx - 30, 70 + (bad ? Math.sin(t / 30) * 10 : Math.sin(t / 200) * 4)); g.rotate(bad ? Math.sin(t / 40) * .25 : 0); g.scale(.38, .38); drawSleigh(g, 0, 0, sgd.up, t); g.restore();
      if (bad) { g.font = '22px serif'; g.fillText('💨', sx - 70, 80); }
      if (prog >= n) {
        g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 20, Wc, 80); g.font = 'bold 22px system-ui';
        g.fillStyle = all ? '#facc15' : '#fca5a5'; g.fillText(all ? '🏆 Your sleigh can do it ALL!' : `😬 Not yet! Your sleigh can do ${good} of ${n} jobs easily.`, Wc / 2, 48);
        g.font = '14px system-ui'; g.fillStyle = '#e2e8f0'; g.fillText(all ? 'Every job has its upgrade. Santa is ready for Christmas! 🎄' : 'Missing help for: ' + SG_JOBS.filter((_, k) => !ok[k]).map(j => j[1]).join(' '), Wc / 2, 78);
        if (all) for (let k = 0; k < 40; k++) { g.fillStyle = ['#f43f5e', '#facc15', '#22c55e', '#38bdf8', '#a855f7'][k % 5]; g.fillRect((k * 71 + t * .1) % Wc, ((k * 37) + (t * .15)) % Hc, 5, 8); }
      }
      if (t > total) return sgFly();
      flyRaf = requestAnimationFrame(step);
    };
    flyRaf = requestAnimationFrame(step);
  }
  const TRK_COST = 1e12, CITIES = [['Auckland', 175, -37], ['Sydney', 151, -34], ['Tokyo', 140, 36], ['Beijing', 116, 40], ['Mumbai', 73, 19], ['Dubai', 55, 25], ['Moscow', 37, 56],
    ['Cairo', 31, 30], ['Paris', 2, 49], ['London', 0, 51], ['Rio', -43, -23], ['New York', -74, 41], ['Chicago', -88, 42], ['Mexico City', -99, 19], ['Los Angeles', -118, 34], ['Anchorage', -150, 61], ['Honolulu', -158, 21]];
  let trkRaf = 0;
  function trkDraw() {
    const c = $g('gSgTrkCv'); if (!c || $g('gSgTrk').hidden) return; const g = c.getContext('2d'), Wc = 720, Hc = 360, X = lon => (lon + 180) / 360 * Wc, Y = lat => (90 - lat) / 180 * Hc;
    const now = new Date(), y = now.getUTCFullYear(), start = Date.UTC(y, 11, 24, 10), end = Date.UTC(y, 11, 25, 12), t = now.getTime();
    g.fillStyle = '#0c4a6e'; g.fillRect(0, 0, Wc, Hc); g.strokeStyle = 'rgba(255,255,255,.12)'; for (let l = -180; l <= 180; l += 30) { g.beginPath(); g.moveTo(X(l), 0); g.lineTo(X(l), Hc); g.stroke(); } for (let l = -60; l <= 60; l += 30) { g.beginPath(); g.moveTo(0, Y(l)); g.lineTo(Wc, Y(l)); g.stroke(); }
    let lon = null, txt;
    if (t < start) { const ms = start - t, h = Math.floor(ms / 36e5), m = Math.floor(ms / 6e4) % 60; txt = `🏠 Santa is at the North Pole getting ready. He takes off in ${h} h ${m} min!`; }
    else if (t > end) txt = '😴 Santa delivered every present and is back home at the North Pole. Merry Christmas!';
    else { const f = (t - start) / (end - start); lon = 180 - f * 360; const passed = CITIES.filter(([, cl]) => cl >= lon); txt = `🛷 Santa is flying over longitude ${Math.round(Math.abs(lon))}°${lon >= 0 ? 'E' : 'W'} · 🎁 ${Math.round(f * 2.5e9).toLocaleString()} presents delivered${passed.length ? ' · last stop: ' + passed[passed.length - 1][0] : ''}`; }
    for (const [n, cl, la] of CITIES) { const done = lon !== null ? cl >= lon : t > end; g.fillStyle = done ? '#facc15' : '#e2e8f0'; g.beginPath(); g.arc(X(cl), Y(la), 4, 0, 7); g.fill(); g.font = '10px system-ui'; g.fillText((done ? '🎁 ' : '') + n, X(cl) + 6, Y(la) + 3); }
    g.font = '24px serif'; g.textAlign = 'center';
    if (lon === null) g.fillText(t > end ? '😴' : '🏠', X(0), Y(84)); else { g.strokeStyle = 'rgba(250,204,21,.6)'; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(X(lon), 0); g.lineTo(X(lon), Hc); g.stroke(); g.setLineDash([]); g.fillText('🎅', X(lon), Y(20 * Math.sin(lon / 30)) + Math.sin(performance.now() / 300) * 4); }
    g.textAlign = 'start'; $g('gSgTrkTxt').textContent = txt; trkRaf = requestAnimationFrame(trkDraw);
  }
  $g('gSgTrkBtn').onclick = () => {
    const box = $g('gSgTrk');
    if (!sgd.track) { if (sgd.m < TRK_COST) return sgDraw(`🔒 The Santa tracker costs ${money(TRK_COST)}. You have ${money(sgd.m)}.`); sgd.m -= TRK_COST; sgd.track = true; sgSave(); sgDraw('🎅 Santa tracker unlocked!'); }
    box.hidden = !box.hidden; cancelAnimationFrame(trkRaf); if (!box.hidden) trkDraw();
  };
  function openGarage(msg) { if ($g('gSgTrk')) { $g('gSgTrk').hidden = true; cancelAnimationFrame(trkRaf); } if ($g('gSgFx')) $g('gSgFx').hidden = true; view('none'); stopAll(); if (!sgd) sgLoad(); $g('gSleigh').hidden = false; sgDraw(msg || ''); cancelAnimationFrame(sgPrevRaf); sgPrevRaf = requestAnimationFrame(sgPrev); }
  $g('gSgSecret').onclick = () => { sgd.m += 1e27; sgSave(); sgDraw('🤫 Secret found! +1 OCTILLION dollars ($1,000,000,000,000,000,000,000,000,000)'); };

  // --- jobs ---
  const pad = on => { $g('gPad').hidden = !on; };
  /* ===== Armor Up: Hero City (original 3D game, drawn with three.js) ===== */
  // Project Aegis: 10 generations of exosuits, then Bill John (all powers) and the secret Nanotech
  const SUITS = [['MK-01 FORGE', 0, '#3f3f46', 'Industrial prototype', '⚙️ High strength · 🔧 Modular design · 🛠️ Field repair'],
    ['MK-02 HYPERION', 80, '#e5e7eb', 'Supersonic flight armor', '✈️ Mach-speed flight · 💨 Aerial agility · 🌀 Stabilization AI'],
    ['MK-03 COPPERFURY', 200, '#c2410c', 'Advanced combat armor', '🎯 Combat ops · 🔥 Heat resistance · 👊 Impact shielding'],
    ['MK-04 FROSTBANE', 400, '#f1f5f9', 'Arctic survival armor', '❄️ Extreme cold protection · 🌡️ Thermal regulation · ⛰️ All-terrain'],
    ['MK-05 NIGHTWRAITH', 700, '#18181b', 'Stealth infiltration armor', '👻 Active cloaking · 🔇 Noise dampening · 👁️ Stealth recon'],
    ['MK-06 DREAD TITAN', 1100, '#374151', 'Heavy assault armor', '🛡️ Maximum armor · 🏋️ Enhanced strength · ✴️ Ultimate defense'],
    ['MK-07 ABYSSAL', 1600, '#0e7490', 'Deep-sea operations armor', '🌊 High-pressure resistant · 🧭 Underwater navigation · 🫧 Extended oxygen'],
    ['MK-08 NEXUS', 2300, '#7c3aed', 'Adaptive nanotech armor', '🔺 Self-repair nanobots · 🔄 Adaptive morphing · ⚡ Real-time optimization'],
    ['MK-09 STARWALKER', 3200, '#f8fafc', 'Interstellar exploration armor', '🚀 Space-ready systems · ☢️ Radiation shielding · ♾️ Long-duration life support'],
    ['MK-10 CRIMSON ASCENDANT', 4500, '#b91c1c', 'Ultimate crystalline armor', '💎 Crystalline reinforcement · ♾️ Multi-mode (all MKs) · 🧬 Adaptive self-evolution'],
    ['BILL JOHN · ALL POWERS', Infinity, '#22d3ee', 'The best hero of all', '♾️ Every power from every suit'],
    ['NANOTECH ARMOR', Infinity, '#b91c1c', 'Secret hero team suit', '🔺 Triple nano repulsors · 60 hearts']];
  const TOP = 9, BJ = 10, NANO = 11;
  const GLOWC = ['#facc15', '#60a5fa', '#fb923c', '#67e8f9', '#c084fc', '#facc15', '#22d3ee', '#a78bfa', '#fb923c', '#7dd3fc', '#a5f3fc', '#a5f3fc'];
  const SP = [40, 52, 60, 58, 64, 55, 62, 72, 78, 85, 95, 100], DMG = [1, 1, 2, 2, 2, 3, 3, 4, 5, 7, 8, 12], HP = [5, 6, 8, 10, 9, 16, 12, 14, 16, 24, 40, 60];
  const arLoad = () => getJ('pika-armor', { xp: 0, trick: false, titan: false });
  const suitOf = d => d.pick != null && suitOK(d, d.pick) ? d.pick : d.nano && d.wearNano !== false ? NANO : d.titan ? BJ : SUITS.slice(0, 10).reduce((k, su, i) => d.xp >= su[1] ? i : k, 0);
  let THREE = null;
  async function startArmor() {
    view('none'); stopAll(); size();
    const box = $g('arCv'); box.hidden = false; cv.style.background = 'transparent'; cv.style.zIndex = 2; cv.style.pointerEvents = 'auto';
    $g('gLevel').textContent = '🦾 Loading Hero City…'; $g('gScore').textContent = ''; $g('gLives').textContent = '';
    if (!THREE) { try { THREE = await import('./vendor/three.min.js'); } catch (err) { box.hidden = true; return endScreen('😕 3D could not load', 'Check your internet connection and try again.', startArmor, '🔄 Try again'); } }
    if (G && !G.classList.contains('on')) return;
    const d = arLoad(), lv0 = suitOf(d);
    const rd = new THREE.WebGLRenderer({ canvas: box, antialias: true }); rd.setPixelRatio(Math.min(2, devicePixelRatio)); rd.setSize(innerWidth, innerHeight, false); rd.shadowMap.enabled = true;
    const sc = new THREE.Scene(); sc.background = new THREE.Color('#f8b886'); sc.fog = new THREE.Fog('#f8b886', 200, 700);
    const cam = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, .5, 1500);
    const hemi = new THREE.HemisphereLight('#bfdbfe', '#4b5563', 1.1); sc.add(hemi); const sun = new THREE.DirectionalLight('#ffd6a5', 2.2); sun.position.set(-150, 260, -100); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -300, right: 300, top: 300, bottom: -300, far: 800 }); sc.add(sun);
    const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .55, metalness: .3, ...o });
    const N = 9, B = 24, S = 18, half = N * (B + S) / 2, blds = [], winMat = M('#fde68a', { emissive: '#fbbf24', emissiveIntensity: .6 });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), M('#374151', { roughness: .95, metalness: 0 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; sc.add(ground);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const x = -half + i * (B + S) + S / 2, z = -half + j * (B + S) + S / 2, tower = i === 4 && j === 4, h = tower ? 150 : 15 + Math.random() * 65;
      const col = tower ? '#eab308' : new THREE.Color().setHSL(.58 + Math.random() * .1, .15, .3 + Math.random() * .25);
      const m = new THREE.Mesh(new THREE.BoxGeometry(B, h, B), M(col, { emissive: tower ? '#713f12' : '#0b1220', emissiveIntensity: .4 })); m.position.set(x + B / 2, h / 2, z + B / 2); m.castShadow = m.receiveShadow = true; sc.add(m);
      // little glowing windows
      for (let k = 0; k < Math.floor(h / 12); k++) { const w = new THREE.Mesh(new THREE.BoxGeometry(B + .2, 1.2, B * .7), winMat); w.position.set(x + B / 2, 6 + k * 12, z + B / 2); sc.add(w); }
      blds.push({ x, z, w: B, h, tower });
    }
    // put the whole city in one group so boss arenas can hide it
    const city = new THREE.Group(); [...sc.children].filter(o => o.isMesh).forEach(o => city.add(o)); sc.add(city);
    // shiny reflections: a soft sunset "environment" the metal can mirror
    { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, '#1e3a8a'); gr.addColorStop(.45, '#fdba74'); gr.addColorStop(.55, '#fff7ed'); gr.addColorStop(1, '#1f2937'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
      for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(k * 90, 40, 30, 60); }
      const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; sc.environment = new THREE.PMREMGenerator(rd).fromEquirectangular(t).texture; }
    // the armor suit: two-tone plated metal built from many shaped pieces
    const suitMat = new THREE.MeshPhysicalMaterial({ color: SUITS[lv0][2], metalness: .9, roughness: .22, clearcoat: 1, clearcoatRoughness: .1 }),
      gold = new THREE.MeshPhysicalMaterial({ color: '#d4a017', metalness: 1, roughness: .2, clearcoat: .8 }), dark = M('#1f2937', { metalness: .8, roughness: .45 }),
      glow = new THREE.MeshBasicMaterial({ color: '#a5f3fc' });
    const hero = new THREE.Group(), part = (g, mat, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => { const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, 0, rz); m.castShadow = true; hero.add(m); return m; };
    const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 14), sph = r => new THREE.SphereGeometry(r, 22, 16), bx = (w, h, d) => new THREE.BoxGeometry(w, h, d);
    // torso: chest, abs bands, waist, hips
    part(sph(1.15), suitMat, 0, 4.05, 0, 1.12, 1.05, .72); part(sph(1), gold, 0, 3.95, .22, .9, .75, .6);
    for (let k = 0; k < 3; k++) part(bx(1.35 - k * .1, .26, .9), k % 2 ? dark : suitMat, 0, 2.95 - k * .3, .02);
    part(cap(.62, .5), gold, 0, 1.95, 0, 1.35, .7, .9, 0, Math.PI / 2);
    // chest core (hexagon) and glowing seams
    // chest power core: round housing, glowing center, 8 coil segments and a light that makes the armor glow around it
    part(new THREE.CylinderGeometry(.56, .6, .18, 32), dark, 0, 4.15, .8, 1, 1, 1, Math.PI / 2, 0);
    part(new THREE.TorusGeometry(.5, .06, 10, 32), gold, 0, 4.15, .9);
    const core = part(new THREE.CircleGeometry(.4, 32), new THREE.MeshBasicMaterial({ color: '#e0f7ff' }), 0, 4.15, .9);
    part(new THREE.RingGeometry(.2, .27, 32), new THREE.MeshBasicMaterial({ color: '#38bdf8' }), 0, 4.15, .905);
    for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4, sg = part(bx(.09, .17, .04), new THREE.MeshBasicMaterial({ color: '#7dd3fc' }), Math.cos(an) * .34, 4.15 + Math.sin(an) * .34, .91); sg.rotation.z = an + Math.PI / 2; }
    { const l = new THREE.PointLight('#67e8f9', 6, 5); l.position.set(0, 4.15, 1.4); hero.add(l); }
    // chest plates and a back pack with two thrusters
    for (const sx of [-1, 1]) { part(sph(.62), suitMat, sx * .55, 4.35, .42, 1.1, .75, .55); part(new THREE.CylinderGeometry(.28, .34, 1.2, 14), dark, sx * .45, 4, -.85); part(new THREE.CircleGeometry(.24, 16), new THREE.MeshBasicMaterial({ color: '#fdba74' }), sx * .45, 3.38, -.85, 1, 1, 1, Math.PI / 2, 0); }
    part(bx(1.5, 1.6, .4), suitMat, 0, 4.1, -.72);
    for (const sx of [-1, 1]) { part(bx(.06, .55, .05), glow, sx * .55, 3.55, .78, 1, 1, 1, 0, sx * .5); part(bx(.5, .05, .05), glow, sx * .72, 4.55, .62); }
    // neck + helmet with a wide visor band and side fins
    part(new THREE.CylinderGeometry(.32, .38, .4, 14), dark, 0, 5.05, 0);
    part(sph(.78), suitMat, 0, 5.75, 0, .88, 1.05, .95); part(sph(.7), gold, 0, 5.62, .2, .82, .78, .85);
    // visor: one wide glowing band across the faceplate, with a dark frame
    part(bx(.92, .22, .12), dark, 0, 5.85, .8); part(bx(.8, .1, .1), glow, 0, 5.85, .86); part(bx(.08, .5, .1), suitMat, 0, 6.2, .76);
    for (const sx of [-1, 1]) part(bx(.08, .5, .55), suitMat, sx * .7, 5.85, -.05);
    // shoulders, arms, gauntlets, hands
    const hands = [];
    for (const sx of [-1, 1]) {
      part(sph(.62), suitMat, sx * 1.42, 4.6, 0, 1.15, .85, 1); part(sph(.5), gold, sx * 1.52, 4.72, 0, 1.1, .45, 1.05);
      part(cap(.34, .8), suitMat, sx * 1.6, 3.75, 0); part(sph(.3), dark, sx * 1.62, 3.12, 0);
      part(cap(.4, .75), gold, sx * 1.66, 2.5, .05); part(bx(.42, .22, .55), suitMat, sx * 1.66, 2.08, .05);
      part(bx(.38, .45, .5), dark, sx * 1.66, 1.75, .08); hands.push(part(sph(.2), glow, sx * 1.66, 1.68, .36));
    }
    // legs: thigh plates, knees, shins, boots with thrusters
    const flames = [];
    for (const sx of [-1, 1]) {
      part(cap(.47, 1), suitMat, sx * .58, .9, 0); part(bx(.5, .9, .2), gold, sx * .6, 1, .4); part(sph(.36), dark, sx * .58, -.05, .04);
      part(cap(.42, 1.05), suitMat, sx * .58, -1.05, 0); part(bx(.38, .8, .18), gold, sx * .6, -1, .4); part(bx(.05, .6, .05), glow, sx * .6, -1, .5);
      part(bx(.62, .42, 1.05), dark, sx * .58, -2.05, .18); part(bx(.66, .2, 1.1), suitMat, sx * .58, -1.8, .18);
      const f = part(new THREE.ConeGeometry(.3, 1.6, 12), new THREE.MeshBasicMaterial({ color: '#fdba74', transparent: true, opacity: .85 }), sx * .58, -3, 0); f.rotation.x = Math.PI; flames.push(f);
    }
    // special parts: wings (MK-02), fur collar (MK-04), hood (MK-05), heavy plates (MK-06), diving dome (MK-07), space pack (MK-09), crystal wings (MK-10)
    const extras = { wings: [], fur: [], hood: [], dome: [], pack: [], crystal: [], bulk: [] };
    for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const w = part(bx(.12, .3, 2.6 - k * .5), gold, sx * (1.2 + k * .35), 5.1 - k * .45, -.9 - k * .2, 1, 1, 1, .5, 0); w.rotation.set(-.3, sx * (.9 + k * .2), sx * .6); extras.wings.push(w); }
    extras.fur.push(part(new THREE.TorusGeometry(.75, .32, 10, 24), M('#f8fafc', { metalness: 0, roughness: 1 }), 0, 5.05, 0, 1, 1, 1, Math.PI / 2, 0));
    extras.hood.push(part(new THREE.SphereGeometry(.95, 20, 14, 0, Math.PI * 2, 0, Math.PI / 1.7), M('#09090b', { metalness: .1, roughness: .9 }), 0, 5.9, -.12, 1, 1.1, 1.05));
    for (const sx of [-1, 1]) { extras.bulk.push(part(sph(.9), suitMat, sx * 1.6, 4.7, 0, 1.2, .9, 1.1)); extras.bulk.push(part(cap(.6, .7), gold, sx * 1.7, 2.5, .05)); extras.bulk.push(part(bx(.9, 1.2, .5), gold, sx * .6, -.9, .35)); }
    extras.dome.push(part(new THREE.SphereGeometry(1.05, 24, 18), new THREE.MeshPhysicalMaterial({ color: '#a5f3fc', transmission: .6, transparent: true, opacity: .35, roughness: 0 }), 0, 5.75, 0));
    extras.pack.push(part(bx(1.7, 2, .9), M('#e5e7eb'), 0, 4, -1.05)); extras.pack.push(part(bx(.9, .5, .2), M('#f97316'), 0, 4.5, -1.55));
    for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) { const c = part(new THREE.OctahedronGeometry(.5), new THREE.MeshPhysicalMaterial({ color: '#7dd3fc', emissive: '#0ea5e9', emissiveIntensity: .7, metalness: .2, roughness: .05, transparent: true, opacity: .85 }), sx * (1.3 + k * .45), 5 + k * .35 - (k > 2 ? .8 : 0), -1 - k * .1, .7, 2.2 - k * .3, .4); c.rotation.z = sx * (.7 + k * .25); extras.crystal.push(c); }
    hero.scale.setScalar(.8); hero.children.forEach(m => { m.position.y += 2.4; m.userData.s = m.scale.clone(); });
    const [handL, handR] = hands;
    // the person you play before suiting up: skin, hair, hoodie, jeans, sneakers, with swinging arms and legs
    const person = new THREE.Group(), pp = (g, mat, x, y, z, par = person) => { const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = true; par.add(m); return m; };
    const skin = M('#c68863', { metalness: 0, roughness: .7 }), hoodie = M('#111827', { metalness: 0, roughness: .8 }), jeans = M('#1e3a8a', { metalness: 0, roughness: .9 }), shoe = M('#f8fafc', { metalness: 0, roughness: .6 });
    pp(new THREE.CapsuleGeometry(.75, 1.3, 6, 14), hoodie, 0, 4.1, 0).scale.set(1.5, 1, 1.15); pp(new THREE.SphereGeometry(.62, 16, 12), hoodie, 0, 4.55, .45).scale.set(1.6, .7, .6);
    for (const sx of [-1, 1]) pp(new THREE.SphereGeometry(.48, 14, 10), skin, sx * 1.12, 4.85, 0).scale.set(1, .9, 1); pp(new THREE.SphereGeometry(.55, 20, 16), skin, 0, 5.75, 0); pp(new THREE.SphereGeometry(.57, 20, 16, 0, Math.PI * 2, 0, Math.PI / 2.1), M('#3f2a1d', { metalness: 0, roughness: 1 }), 0, 5.85, -.03);
    pp(new THREE.CylinderGeometry(.34, .42, .4, 12), skin, 0, 5.15, 0); for (const sx of [-1, 1]) pp(new THREE.SphereGeometry(.07, 8, 6), M('#111'), sx * .2, 5.8, .5);
    const limb = (x, y, upper, lower, end, len, thick = 1) => { const g = new THREE.Group(); g.position.set(x, y, 0); person.add(g); pp(new THREE.CapsuleGeometry(.24 * thick, len, 4, 10), upper, 0, -len / 2 - .2, 0, g); pp(new THREE.CapsuleGeometry(.22 * thick, len * .9, 4, 10), lower, 0, -len * 1.45 - .4, 0, g); pp(end[0], end[1], 0, -len * 2 - .65, end[2], g); return g; };
    const legs = [-1, 1].map(sx => limb(sx * .42, 3, jeans, jeans, [new THREE.BoxGeometry(.48, .32, .85), shoe, .15], 1.05, 1.3));
    const arms = [-1, 1].map(sx => limb(sx * 1.25, 4.8, skin, skin, [new THREE.SphereGeometry(.27, 10, 8), skin, 0], .75, 1.6));
    person.visible = false; sc.add(person);
    sc.add(hero);
    const emojiTex = e => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.font = '100px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 64, 70); return new THREE.CanvasTexture(c); };
    const helpTex = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.font = '78px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🙋', 64, 80);
      g.font = 'bold 30px system-ui'; g.fillStyle = '#ef4444'; g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeText('HELP!', 64, 20); g.fillText('HELP!', 64, 20); return new THREE.CanvasTexture(c); };
    const TEX = { cat: helpTex(), fire: emojiTex('🔥') };
    ar = { THREE, rd, sc, cam, d, blds, half, hero, person, extras, glow, city, ground, sun, hemi, winMat, legs, arms, suitMat, gold, flames, hands: [handL, handR], hand: 0, x: -half - 8, y: 10, z: -half - 8, yaw: Math.PI / 4, hp: HP[lv0], items: [], shots: [], bolts: [], cd: 0, uni: 0, uniCd: 0, inv: 0,
      msg: '🦾 Welcome to Hero City! Space = repulsors · F = chest beam', msgT: 5, last: performance.now(), t: 0, boss: null, TEX, M, lvShown: lv0 };
    arSuitLook(); arApplyMap(ar);
    for (let k = 0; k < 8; k++) arSpawn();
    ar.menu = true; ar.parts = []; hero.children.forEach(c => ar.parts.push(c)); arMenuShow(); raf = requestAnimationFrame(arLoop);
  }
  function arStreet() { const a = ar, k = Math.floor(Math.random() * 10), off = -a.half + k * 42, along = -a.half + Math.random() * a.half * 2; return Math.random() < .5 ? [off, along] : [along, off]; }
  function arDrone() { const { THREE, M } = ar, g = new THREE.Group(), body = new THREE.Mesh(new THREE.SphereGeometry(1.4, 16, 12), M('#1f2937', { metalness: .9, roughness: .3 })); g.add(body);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.45, 12, 10), new THREE.MeshBasicMaterial({ color: '#ef4444' })); eye.position.set(0, 0, 1.25); g.add(eye); g.rotors = [];
    for (const [x, z] of [[1.8, 1.8], [-1.8, 1.8], [1.8, -1.8], [-1.8, -1.8]]) { const arm = new THREE.Mesh(new THREE.BoxGeometry(.25, .2, 2.6), M('#4b5563')); arm.position.set(x / 2, .2, z / 2); arm.lookAt(x, .2, z); g.add(arm);
      const ro = new THREE.Mesh(new THREE.BoxGeometry(2, .06, .25), M('#9ca3af')); ro.position.set(x, .5, z); g.add(ro); g.rotors.push(ro); }
    g.traverse(m => m.castShadow = true); return g; }
  function arBoss(type) { const { THREE, M } = ar, g = new THREE.Group(), add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
    if (type === 'necro') { const robe = M('#3b0764', { metalness: .2, roughness: .7 }), bone = M('#e7e5e4', { metalness: .1, roughness: .6 }); g.scale.setScalar(3);
      add(new THREE.ConeGeometry(2.4, 6, 18), robe, 0, 3, 0); add(new THREE.BoxGeometry(3.4, 1.6, 1.6), robe, 0, 5.8, 0); add(new THREE.SphereGeometry(1, 18, 14), bone, 0, 7.2, 0);
      for (const sx of [-1, 1]) add(new THREE.SphereGeometry(.22, 10, 8), new THREE.MeshBasicMaterial({ color: '#22c55e' }), sx * .35, 7.3, .85);
      add(new THREE.SphereGeometry(1.25, 18, 14, 0, Math.PI * 2, 0, Math.PI / 1.8), robe, 0, 7.4, -.1); const arm = add(new THREE.CylinderGeometry(.35, .3, 3, 10), robe, 2.2, 5.2, .5); arm.rotation.z = -.9;
      add(new THREE.SphereGeometry(.7, 16, 12), M('#ca8a04', { metalness: 1, roughness: .2 }), 3.4, 6.2, .8);
      ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7'].forEach((c, k) => add(new THREE.SphereGeometry(.16, 8, 6), new THREE.MeshBasicMaterial({ color: c }), 3.4 + Math.cos(k) * .55, 6.2 + Math.sin(k) * .55, 1.4));
      const aura = new THREE.PointLight('#a855f7', 120, 90); aura.position.set(0, 5, 2); g.add(aura); }
    else if (type === 'trick') { const gr = M('#15803d'), go = M('#ca8a04', { metalness: .9 }); add(new THREE.BoxGeometry(2.4, 3.4, 1.4), gr, 0, 4, 0); add(new THREE.SphereGeometry(.9, 16, 12), M('#fcd9b6'), 0, 6.3, 0);
      for (const s of [-1, 1]) { const h = add(new THREE.ConeGeometry(.3, 2.6, 8), go, s * .6, 7.8, 0); h.rotation.z = -s * .5; } add(new THREE.ConeGeometry(1.8, 4, 10), gr, 0, 1.2, 0); }
    else { const pu = M('#7e22ce'), gd = M('#eab308', { metalness: .9 }); g.scale.setScalar(3.2); add(new THREE.BoxGeometry(3, 3.6, 1.8), pu, 0, 4.2, 0); add(new THREE.BoxGeometry(1.6, 1.8, 1.6), pu, 0, 6.9, 0);
      add(new THREE.BoxGeometry(1.7, .7, 1.7), gd, 0, 7.9, 0); for (const s of [-1, 1]) { add(new THREE.BoxGeometry(1, 3.4, 1), pu, s * 2.1, 4, 0); add(new THREE.BoxGeometry(1.1, 3, 1.1), M('#1e3a8a'), s * .8, 1, 0); }
      add(new THREE.BoxGeometry(1.3, 1.3, 1.3), gd, 2.1, 2, 0); }
    ar.sc.add(g); return g; }
  function arSpawn() { const a = ar; if (a.inArena || a.inTower) return; let x, z; do { [x, z] = arStreet(); } while (Math.hypot(x - a.x, z - a.z) < 120);
    const r = Math.random(), type = r < .3 ? 'cat' : r < .55 ? 'fire' : 'drone', it = { type, x, z, y: type === 'cat' ? 4 + Math.random() * 25 : type === 'fire' ? 4 : 18 + Math.random() * 25, hp: type === 'fire' ? 3 : type === 'drone' ? 4 : 1, cd: 2 + Math.random() * 2 };
    if (type === 'drone') it.obj = arDrone(); else if (type === 'fire') it.obj = fireFX(a, 1.1); else { it.obj = new a.THREE.Sprite(new a.THREE.SpriteMaterial({ map: a.TEX[type] })); it.obj.scale.setScalar(6); }
    it.obj.position.set(x, type === 'fire' ? 0 : it.y, z); a.sc.add(it.obj); a.items.push(it); }
  function arXp(n, why) { const a = ar, before = suitOf(a.d); a.d.xp += n; setJ('pika-armor', a.d); const after = suitOf(a.d); a.msg = `+${n} XP · ${why}`; a.msgT = 2.5;
    if (after > before) { a.hp = HP[after]; a.msg = `⚡ SUIT EVOLVED! You now wear the ${SUITS[after][0]}!`; a.msgT = 4; } }
  function arKill(it) { ar.sc.remove(it.obj); ar.items.splice(ar.items.indexOf(it), 1); }
  function arHit(o, dmg) { const a = ar; if (a.en && a.en.includes(o)) return frEnemyHit(o, dmg); if (o === a.boss) { if (o.shieldT > 0) return; dmg *= wMult(a.d); } o.hp -= dmg; o.flash = .15;
    if (o.hp > 0) return;
    if (o === a.boss && o.type === 'arena') { if ((o.mech === 'revive' || o.mech === 'all' && o.k >= 20) && !o.revived) { o.revived = true; o.hp = o.max * .5; a.msg = `☠️ ${BOSSES[o.k][1]} came back to life!`; a.msgT = 3; return; } return arBossWin(o); } if (o === a.boss) { const tt = o.type; a.sc.remove(o.obj); a.boss = null;
      if (tt === 'trick') { a.d.trick = true; arXp(150, '🃏 You defeated the Trickster!'); } else if (tt === 'necro') { a.d.necro = true; arAllies(a, null, 0); arXp(500, '💀 THE NECROMANCER IS DEFEATED! The hero team cheers!'); a.msgT = 6; } else { a.d.titan = true; setJ('pika-armor', a.d); a.hp = HP[BJ]; a.msg = '🏆 THE TITAN IS DEFEATED! You unlocked the BILL JOHN suit with ALL POWERS!'; a.msgT = 7; } }
    else if (a.items.includes(o)) { arKill(o); arXp(o.type === 'fire' ? 20 : 30, o.type === 'fire' ? '🔥 Fire put out' : '🤖 Drone destroyed'); arSpawn(); } }
  function arLoop(now) {
    const a = ar; if (!a) return; const T = a.THREE, dt = Math.min(.05, (now - a.last) / 1000); a.last = now; a.t += dt;
    if (a.menu) { $g('arHud').hidden = true; const hx = -a.half - 70, hz = -a.half - 70; a.hero.position.set(hx, 1, hz); a.hero.rotation.set(0, a.t * .6, 0); a.hero.visible = true;
      if (a.build != null) { a.build += dt; a.parts.forEach((p, k) => p.scale.copy(p.userData.s).multiplyScalar(Math.min(1, Math.max(.001, (a.build * 3 - k * .06))))); if (a.build > 4) a.build = null; }
      a.flames.forEach(f => f.scale.y = f.userData.s.y * (.6 + Math.random() * .5)); arSprite(a, 'front', a.build != null ? Math.min(1, a.build / 1.5) : 1); a.cam.position.set(hx - 9, 6, hz - 9); a.cam.lookAt(hx, 3.8, hz); a.rd.render(a.sc, a.cam); cx.clearRect(0, 0, W, H);
      $g('gLevel').textContent = '🦾 Armor Up: Hero City'; $g('gScore').textContent = ''; $g('gLives').textContent = ''; raf = requestAnimationFrame(arLoop); return; }
    if (a.fr) { $g('arHud').hidden = true; frLoop(a, dt); raf = requestAnimationFrame(arLoop); return; }
    if (a.walk) { arWalk(a, dt); raf = requestAnimationFrame(arLoop); return; }
    a.slowT = Math.max(0, (a.slowT || 0) - dt); const lv = suitOf(a.d), sp = SP[lv] * (a.throttle ?? .6) * (a.slowT > 0 ? .45 : 1), K = k => keys[k];
    if (lv !== a.lvShown) { const h = a.hp; arSuitLook(); a.hp = Math.max(h, a.hp); }
    if (K('ArrowLeft') || K('a')) a.yaw += 2 * dt; if (K('ArrowRight') || K('d')) a.yaw -= 2 * dt;
    const fw = (K('ArrowUp') || K('w') ? 1 : 0) - (K('ArrowDown') || K('s') ? 1 : 0), nx = a.x + Math.sin(a.yaw) * fw * sp * dt, nz = a.z + Math.cos(a.yaw) * fw * sp * dt;
    if (K('e') || K('Shift')) a.y += sp * .7 * dt; if (K('q')) a.y -= sp * .7 * dt; a.y = Math.max(1, Math.min(220, a.y));
    const inside = (x, z) => !a.inArena && !a.inTower && a.blds.find(b => x > b.x - 2 && x < b.x + b.w + 2 && z > b.z - 2 && z < b.z + b.w + 2 && a.y < b.h + 1);
    if (!inside(nx, a.z)) a.x = nx; if (!inside(a.x, nz)) a.z = nz; if (a.inTower) { a.x = Math.max(-60, Math.min(60, a.x)); a.z = Math.max(-60, Math.min(60, a.z)); a.y = Math.min(a.y, 36); } if (a.inArena) { const r = Math.hypot(a.x, a.z); if (r > 145) { a.x *= 145 / r; a.z *= 145 / r; } } const lim = a.half + 60; a.x = Math.max(-lim, Math.min(lim, a.x)); a.z = Math.max(-lim, Math.min(lim, a.z));
    a.cd -= dt; a.uniCd -= dt; a.uni = Math.max(0, a.uni - dt); a.inv = Math.max(0, a.inv - dt); a.msgT -= dt;
    // hero pose
    a.hero.position.set(a.x, a.y + Math.sin(a.t * 3) * .2, a.z); a.hero.rotation.y = a.yaw; a.hero.rotation.x = fw * .35;
    a.flames.forEach(f => { f.scale.y = .6 + Math.random() * .6 + (K('e') || K('Shift') ? .8 : 0); });
    a.hands.forEach(h => h.userData.s && 0);
    a.hero.visible = !(a.inv > 0 && Math.floor(a.t * 12) % 2); arSprite(a, 'back', 1);
    // bosses
    const tw = a.blds.find(b => b.tower);
    if (false && !a.boss && lv >= 3 && !a.d.trick) { a.boss = { type: 'trick', name: '🃏 The Trickster', x: 0, z: -a.half - 10, y: 10, hp: 15, max: 15, cd: 2, tp: 4 }; a.boss.obj = arBoss('trick'); a.msg = '🃏 The Trickster has appeared! Defeat him!'; a.msgT = 4; }
    if (false && !a.boss && a.d.titan && !a.d.necro && lv >= TOP) { a.boss = { type: 'necro', name: '💀 The Necromancer', x: 0, z: 0, y: 190, hp: 120, max: 120, cd: 2, off: 12, r: 16 }; a.boss.obj = arBoss('necro'); a.msg = '💀 THE NECROMANCER HAS COME! The hero team is on the way!'; a.msgT = 6; arAllies(a, a.boss, 0, true); }
    if (false && !a.boss && lv >= TOP && a.d.trick && !a.d.titan) { a.boss = { type: 'titan', name: '🗿 The Titan', x: tw.x + tw.w / 2, z: tw.z + tw.w / 2, y: tw.h, hp: 40, max: 40, cd: 2, off: 14, r: 16 }; a.boss.obj = arBoss('titan'); a.msg = '🗿 The Titan is on the HERO TOWER! Fly up and stop him!'; a.msgT = 5; }
    const bo = a.boss, targets = [...a.items.filter(i => i.type !== 'cat'), ...(bo ? [bo] : [])];
    const fx = Math.sin(a.yaw), fz = Math.cos(a.yaw);
    const aim = () => targets.map(o => { const dx = o.x - a.x, dz = o.z - a.z, dy = o.y + (o === bo ? (bo.off || 4) : 0) - (a.y + 3), dd = Math.hypot(dx, dy, dz); return { o, dx, dy, dz, dd, dot: (dx * fx + dz * fz) / Math.hypot(dx, dz) }; }).filter(q => q.dot > .85 && q.dd < 260).sort((u, v) => u.dd - v.dd)[0];
    // REPULSORS: glowing blasts fire from alternating palms and curve toward the nearest target ahead
    if ((K(' ') || a.mouse) && a.cd <= 0) { a.cd = lv >= BJ ? .09 : lv === 1 || lv === 7 ? .15 : .22; const h = a.hands[a.hand ^= 1], p = h.getWorldPosition(new T.Vector3()), q = aim();
      const dir = q ? new T.Vector3(q.dx, q.dy, q.dz).normalize() : new T.Vector3(fx, 0, fz);
      const col = lv === NANO ? '#f87171' : GLOWC[lv];
      for (const spread of lv === NANO || lv === TOP ? [-.12, 0, .12] : [0]) { const m = new T.Mesh(new T.SphereGeometry(lv >= 5 ? .9 : .6, 12, 10), new T.MeshBasicMaterial({ color: col })); m.position.copy(p); if (!spread) m.add(new T.PointLight(col, 30, 25)); a.sc.add(m);
        const dv = dir.clone().applyAxisAngle(new T.Vector3(0, 1, 0), spread); a.shots.push({ m, v: dv.multiplyScalar(220), life: 1.4, tgt: spread ? null : q && q.o }); } h.scale.setScalar(2.2); }
    a.hands.forEach(h => h.scale.lerp(h.userData.s, .2));
    for (const s of [...a.shots]) { s.life -= dt; if (s.tgt && (targets.includes(s.tgt))) { const tp = new T.Vector3(s.tgt.x, s.tgt.y + (s.tgt === bo ? (bo.off || 4) : 0), s.tgt.z), want = tp.sub(s.m.position).normalize().multiplyScalar(220); s.v.lerp(want, .15); }
      s.m.position.addScaledVector(s.v, dt); let hit = null;
      for (const o of targets) { const r = o === bo ? (bo.r || 6) : 4, oy = o.y + (o === bo ? (bo.off || 4) : 0); if (Math.hypot(o.x - s.m.position.x, oy - s.m.position.y, o.z - s.m.position.z) < r) { hit = o; break; } }
      if (hit) arHit(hit, DMG[lv]); if (hit || s.life <= 0 || s.m.position.y < 0) { a.sc.remove(s.m); a.shots.splice(a.shots.indexOf(s), 1); } }
    // CHEST BEAM (F): a big straight beam from the chest that hits everything in front of you
    if (K('f') && a.uniCd <= 0) { a.uniCd = lv >= TOP ? 2 : 6; a.uni = .5; const beam = new T.Mesh(new T.CylinderGeometry(1.2, 1.2, 260, 12, 1, true), new T.MeshBasicMaterial({ color: '#a5f3fc', transparent: true, opacity: .75 }));
      beam.rotation.x = Math.PI / 2; const holder = new T.Group(); holder.add(beam); beam.position.z = 130; holder.position.set(a.x, a.y + 3.9, a.z); holder.rotation.y = a.yaw; a.sc.add(holder); a.beamObj = holder;
      for (const o of [...targets]) { const dx = o.x - a.x, dz = o.z - a.z, along = dx * fx + dz * fz, side = Math.abs(dx * fz - dz * fx), oy = o.y + (o === bo ? 8 : 0); if (along > 0 && along < 260 && side < (o === bo ? 14 : 6) && Math.abs(oy - a.y) < 18) arHit(o, DMG[lv] * 5); } }
    if (a.beamObj) { a.beamObj.children[0].material.opacity = a.uni * 1.5; if (a.uni <= 0) { a.sc.remove(a.beamObj); a.beamObj = null; } }
    for (const it of [...a.items]) { const dist = Math.hypot(it.x - a.x, it.z - a.z, it.y - a.y);
      if (it.type === 'cat' && dist < 7) { arKill(it); arXp(15, '🙋 Civilian rescued and flown to safety'); arSpawn(); continue; }
      if (it.type === 'fire') fireTick(it.obj, dt);
      if (it.type === 'drone') { it.obj.rotors.forEach((r, k) => r.rotation.y += (k % 2 ? 30 : -30) * dt);
        if (dist < 120 && dist > 18) { it.x += (a.x - it.x) / dist * 14 * dt; it.z += (a.z - it.z) / dist * 14 * dt; it.y += (a.y + 4 - it.y) / dist * 14 * dt; }
        it.obj.position.set(it.x, it.y + Math.sin(a.t * 2 + it.x) * .6, it.z); it.obj.lookAt(a.x, a.y + 3, a.z);
        it.cd -= dt; if (dist < 90 && it.cd <= 0) { it.cd = 2.5 + Math.random(); const m = new T.Mesh(new T.SphereGeometry(.45, 8, 8), new T.MeshBasicMaterial({ color: '#ef4444' })); m.position.copy(it.obj.position);
          a.sc.add(m); a.bolts.push({ m, v: new T.Vector3(a.x - it.x, a.y + 3 - it.y, a.z - it.z).normalize().multiplyScalar(45), life: 3 }); } }
      if (it.flash) { it.flash -= dt; it.obj.visible = Math.floor(a.t * 30) % 2 === 0 || it.flash <= 0; } }
    for (const b of [...a.bolts]) { b.life -= dt; b.m.position.addScaledVector(b.v, dt); const hitMe = b.m.position.distanceTo(new T.Vector3(a.x, a.y + 3, a.z)) < 3;
      if (hitMe && a.inv <= 0) { a.hp--; a.inv = 1.2; a.msg = '💥 A drone laser hit you!'; a.msgT = 1.5; } if (hitMe || b.life <= 0) { a.sc.remove(b.m); a.bolts.splice(a.bolts.indexOf(b), 1); } }
    if (bo) { const dist = Math.hypot(bo.x - a.x, bo.z - a.z, bo.y - a.y); if (bo.type === 'arena') arArenaBoss(a, bo, dt);
      if (bo.type === 'trick') { bo.tp -= dt; if (bo.tp <= 0) { bo.tp = 4; const [x, z] = arStreet(); bo.x = x; bo.z = z; bo.y = 5 + Math.random() * 30; } }
      bo.obj.position.set(bo.x, bo.y, bo.z); bo.obj.lookAt(a.x, bo.y, a.z); bo.obj.visible = !(bo.flash > 0 && Math.floor(a.t * 30) % 2); bo.flash = Math.max(0, (bo.flash || 0) - dt);
      if (bo.type !== 'arena') bo.cd -= dt; if (bo.type !== 'arena' && bo.cd <= 0 && dist < (bo.type === 'necro' ? 220 : 120)) { bo.cd = bo.type === 'titan' ? 1.4 : bo.type === 'necro' ? 1.6 : 2; if (a.inv <= 0) { a.hp -= bo.type === 'trick' ? 1 : 2; a.inv = 1; a.msg = { titan: '🗿 The Titan smashed you!', trick: '🃏 The Trickster zapped you!', necro: '💀 The Necromancer hit you with dark energy!' }[bo.type]; a.msgT = 1.5; } }
      if (bo.type === 'necro') { bo.sum = (bo.sum || 6) - dt; if (bo.sum <= 0) { bo.sum = 7; arSpawn(); const it = a.items[a.items.length - 1]; if (it.type !== 'drone') { a.sc.remove(it.obj); a.items.pop(); } else { it.x = bo.x + 20; it.z = bo.z; it.y = bo.y; } } bo.y = 190 + Math.sin(a.t * .7) * 15; arAllies(a, bo, dt); } }
    if (tw && !bo && a.y > tw.h - 1 && a.y < tw.h + 12 && a.x > tw.x && a.x < tw.x + tw.w && a.z > tw.z && a.z < tw.z + tw.w && a.hp < HP[lv]) { a.hp = HP[lv]; a.msg = '🏢 Hero Tower repaired your suit!'; a.msgT = 2; }
    if (a.hp <= 0) { const xp = a.d.xp; arStop(); pad(false); cancelAnimationFrame(raf); return endScreen('🔋 Suit offline!', `Your suit ran out of power.<br>You keep your <b>${xp} XP</b>. Fly back in and try again!`, startArmor, '🦾 Suit up again'); }
    // third-person camera behind the armor
    let want = new T.Vector3(a.x - fx * 22, a.y + 9, a.z - fz * 22);
    const solid = v => !a.inArena && !a.inTower && a.blds.some(b => v.x > b.x - 1 && v.x < b.x + b.w + 1 && v.z > b.z - 1 && v.z < b.z + b.w + 1 && v.y < b.h + 1);
    for (let k = 1; k >= .1; k -= .1) { const v = new T.Vector3(a.x + (want.x - a.x) * k, a.y + 4 + (want.y - a.y - 4) * k, a.z + (want.z - a.z) * k); if (!solid(v)) { want = v; break; } }
    a.cam.position.lerp(want, .2); a.cam.lookAt(a.x + fx * 20, a.y + 4, a.z + fz * 20);
    if (a.cam.aspect !== innerWidth / innerHeight) { a.cam.aspect = innerWidth / innerHeight; a.cam.updateProjectionMatrix(); a.rd.setSize(innerWidth, innerHeight, false); }
    a.rd.render(a.sc, a.cam);
    // HUD (2D layer on top)
    cx.clearRect(0, 0, W, H); const suit = SUITS[lv], q = aim();
    if (q) { const v = new T.Vector3(q.o.x, q.o.y + (q.o === bo ? (bo.off || 4) : 0), q.o.z).project(a.cam), sx = (v.x + 1) / 2 * W, sy = (1 - v.y) / 2 * H; cx.strokeStyle = '#ef4444'; cx.lineWidth = 3; cx.beginPath(); cx.arc(sx, sy, 20, 0, 7); cx.stroke(); cx.fillStyle = '#ef4444'; cx.font = 'bold 12px system-ui'; cx.fillText('LOCKED', sx - 22, sy - 26); }
    cx.fillStyle = 'rgba(0,0,0,.55)'; cx.fillRect(10, H - 112, 400, 102); cx.fillStyle = suit[2]; cx.font = 'bold 18px system-ui'; cx.fillText(`🦾 ${suit[0]}`, 22, H - 86);
    cx.fillStyle = '#fff'; cx.font = '14px system-ui'; cx.fillText(`${'❤️'.repeat(Math.min(12, Math.max(0, a.hp)))}${a.hp > 12 ? ' ×' + a.hp : ''}`, 22, H - 64);
    const nxt = lv < TOP ? SUITS[lv + 1][1] : null; cx.fillText(nxt ? `XP ${a.d.xp} / ${nxt} to ${SUITS[lv + 1][0]}` : lv === TOP ? `XP ${a.d.xp} · beat Boss 20 AEGIS ZERO to unlock BILL JOHN` : (lv === NANO ? `XP ${a.d.xp} · 🔺 NANOTECH · triple repulsors` : `XP ${a.d.xp} · ALL POWERS`), 22, H - 42);
    cx.fillText(a.uniCd > 0 ? `Chest beam charging… ${Math.ceil(a.uniCd)}s` : '💠 Chest beam READY (press F)', 22, H - 20);
    if (bo) { cx.fillStyle = 'rgba(0,0,0,.6)'; cx.fillRect(W / 2 - 200, 50, 400, 34); cx.fillStyle = '#ef4444'; cx.fillRect(W / 2 - 194, 70, 388 * Math.max(0, bo.hp) / bo.max, 8); cx.fillStyle = '#fff'; cx.font = 'bold 14px system-ui'; cx.textAlign = 'center'; cx.fillText(bo.name, W / 2, 65); cx.textAlign = 'start'; }
    const mm = 140, mx0 = W - mm - 14, my0 = 60, scl = mm / (a.half * 2 + 120); cx.fillStyle = 'rgba(0,0,0,.55)'; cx.fillRect(mx0, my0, mm, mm); const MP = (x, z) => [mx0 + mm - (x + a.half + 60) * scl, my0 + mm - (z + a.half + 60) * scl];
    for (const b of a.blds) { const [u, v] = MP(b.x + b.w, b.z + b.w); cx.fillStyle = b.tower ? '#eab308' : '#4b5563'; cx.fillRect(u, v, b.w * scl, b.w * scl); }
    for (const o of [...a.items, ...(bo ? [bo] : [])]) { const [u, v] = MP(o.x, o.z); cx.fillStyle = o === bo ? '#ef4444' : o.type === 'cat' ? '#22c55e' : o.type === 'fire' ? '#f97316' : '#e5e7eb'; cx.beginPath(); cx.arc(u, v, o === bo ? 5 : 3, 0, 7); cx.fill(); }
    { const [u, v] = MP(a.x, a.z); cx.fillStyle = '#22d3ee'; cx.beginPath(); cx.arc(u, v, 4, 0, 7); cx.fill(); cx.strokeStyle = '#22d3ee'; cx.beginPath(); cx.moveTo(u, v); cx.lineTo(u - fx * 10, v - fz * 10); cx.stroke(); }
    if (a.msgT > 0) { cx.font = 'bold 20px system-ui'; cx.textAlign = 'center'; cx.fillStyle = 'rgba(0,0,0,.6)'; const w = cx.measureText(a.msg).width + 30; cx.fillRect(W / 2 - w / 2, H * .16, w, 36); cx.fillStyle = '#fde68a'; cx.fillText(a.msg, W / 2, H * .16 + 25); cx.textAlign = 'start'; }
    arMagicTick(a, dt); arSquad(a, dt); $g('arHud').hidden = false;
    $g('gLevel').textContent = a.inTower ? '🏢 Inside the Hero Tower' : '🦾 Armor Up: Hero City'; $g('gScore').textContent = `ALT ${Math.round(a.y)} m · 🚀 SPEED ${Math.round((a.throttle ?? .6) * 100)}%${a.slowT > 0 ? ' ⏳SLOWED' : ''}${bestWeapon(a.d) != null ? ' · 🗡️ ' + WEAPONS[bestWeapon(a.d)][0] : ''}`;
    $g('gLives').textContent = '↑↓ / W S fly · ← → / A D turn · E up · Q down · Space = repulsors · F = chest beam · 1-5 or +/- or mouse wheel = speed';
    raf = requestAnimationFrame(arLoop);
  }
  function arMenuShow() { const a = ar, lv = suitOf(a.d), su = SUITS[lv]; $g('arMenu').hidden = false; $g('arSuit').textContent = su[0]; $g('arSuit').style.color = [0, 4, 5].includes(lv) ? ACCENT[lv] : su[2];
    $g('arStats').innerHTML = `❤️ ${HP[lv]} hearts · 🚀 speed ${SP[lv]} · 💥 damage ×${DMG[lv]} · ⭐ ${a.d.xp} XP<br><i>${su[3]}</i> · ${su[4]}${lv === NANO ? '<br>🔺 Nano repulsors fire 3 blasts at once!' : ''}`;
    const w = $g('arWear'); w.hidden = true; $g('arMapBtn').textContent = '🗺️ Map: ' + MAPS[a.d.map || 0][0]; arPicker(); }
  const ACCENT = ['#facc15', '#3b82f6', '#1f2937', '#38bdf8', '#7e22ce', '#eab308', '#22d3ee', '#c4b5fd', '#f97316', '#f59e0b', '#f8fafc', '#d4a017'];
  function arSuitLook() { const a = ar, lv = suitOf(a.d), T = a.THREE; a.lvShown = lv; a.suitMat.color.set(SUITS[lv][2]); a.gold.color.set(ACCENT[lv]); a.suitMat.roughness = lv === 0 ? .5 : lv === 4 ? .35 : .22; a.suitMat.emissive = new T.Color(lv === NANO ? '#450a0a' : lv === BJ ? '#0e7490' : '#000'); a.suitMat.metalness = lv === NANO ? 1 : .8; a.hp = HP[lv];
    a.glow.color.set(GLOWC[lv]); for (const [k, g] of Object.entries(a.extras)) g.forEach(m => m.visible = (EXTRA[k] || []).includes(lv)); a.hero.scale.setScalar(lv === 5 ? 1 : .8); }
  // which special parts each suit wears
  const EXTRA = { wings: [1], fur: [3], hood: [4], dome: [6], pack: [8], crystal: [9], bulk: [5] };
  $g('arGo').onclick = () => { if (!ar) return; const a = ar; a.menu = false; $g('arMenu').hidden = true; pad(true);
    // start as a normal person on the street; a fire is burning just ahead
    a.walk = true; a.x = -a.half - 30; a.z = -a.half - 4; a.y = 0; a.yaw = Math.PI / 2; a.hero.visible = false; a.person.visible = true;
    const f = { type: 'fire', x: a.x + 55, z: a.z, y: 4, hp: 3, intro: true, obj: fireFX(a, 1.6) }; f.obj.position.set(f.x, 0, f.z); a.sc.add(f.obj); a.items.push(f); a.introFire = f;
    a.msg = '🚶 You are walking home… wait, what\'s that? 🔥 Walk to the fire!'; a.msgT = 6; };
  $g('arWear').onclick = () => { if (!ar) return; ar.d.wearNano = suitOf(ar.d) !== NANO; setJ('pika-armor', ar.d); arSuitLook(); arMenuShow(); };
  $g('arSecret').onclick = () => { if (!ar) return; const first = !ar.d.nano; ar.d.nano = true; ar.d.wearNano = true; setJ('pika-armor', ar.d); arSuitLook(); arMenuShow();
    ar.build = 0; ar.parts.forEach(p => p.scale.copy(p.userData.s).multiplyScalar(.001)); $g('arStats').innerHTML = (first ? '🛡️ SECRET HERO TEAM UNLOCK! ' : '') + '🔺 Nanotech is flowing over your body…<br>' + $g('arStats').innerHTML; };
  $g('arBack').addEventListener('click', () => $g('arMenu').hidden = true);
  // Blueprint-style drawing of a suit (front view) with labels
  function suitSVG(lv, locked) {
    const c1 = locked ? '#334155' : SUITS[lv][2], c2 = locked ? '#1e293b' : ACCENT[lv], L = '#7dd3fc', S = `stroke="${L}" stroke-width="1.6"`;
    const g = [
      `<ellipse cx="100" cy="46" rx="20" ry="24" fill="${c1}" ${S}/>`, `<path d="M84 46 Q100 70 116 46 L114 60 Q100 72 86 60Z" fill="${c2}" ${S}/>`, `<rect x="86" y="42" width="28" height="6" rx="2" fill="${locked ? '#334155' : '#a5f3fc'}"/>`,
      `<path d="M66 84 Q100 70 134 84 L130 140 Q100 150 70 140Z" fill="${c1}" ${S}/>`, `<path d="M78 92 Q100 84 122 92 L120 124 Q100 130 80 124Z" fill="${c2}" opacity=".9" ${S}/>`,
      `<circle cx="100" cy="104" r="11" fill="#0f172a" ${S}/><circle cx="100" cy="104" r="7" fill="${locked ? '#334155' : '#e0f7ff'}"/>`,
      ...[0, 1, 2].map(k => `<rect x="${82 + k}" y="${146 + k * 9}" width="${36 - k * 2}" height="7" rx="2" fill="${k % 2 ? '#1f2937' : c1}" ${S}/>`),
      `<path d="M80 174 L120 174 L124 188 L76 188Z" fill="${c2}" ${S}/>`,
      ...[-1, 1].flatMap(sx => [`<ellipse cx="${100 + sx * 44}" cy="88" rx="17" ry="13" fill="${c1}" ${S}/>`, `<rect x="${100 + sx * 48 - 8}" y="100" width="16" height="38" rx="7" fill="${c1}" ${S}/>`,
        `<rect x="${100 + sx * 50 - 10}" y="140" width="20" height="40" rx="8" fill="${c2}" ${S}/>`, `<circle cx="${100 + sx * 50}" cy="188" r="6" fill="${locked ? '#334155' : '#a5f3fc'}" ${S}/>`,
        `<rect x="${100 + sx * 16 - 11}" y="190" width="22" height="52" rx="9" fill="${c1}" ${S}/>`, `<rect x="${100 + sx * 16 - 7}" y="196" width="14" height="38" fill="${c2}"/>`,
        `<rect x="${100 + sx * 16 - 10}" y="248" width="20" height="50" rx="8" fill="${c1}" ${S}/>`, `<rect x="${100 + sx * 16 - 13}" y="298" width="26" height="12" rx="3" fill="#1f2937" ${S}/>`])];
    const lab = locked ? '' : `<g fill="${L}" font-size="9" font-family="system-ui">
      <line x1="114" y1="45" x2="160" y2="30" stroke="${L}"/><text x="150" y="26">Visor</text>
      <line x1="111" y1="104" x2="170" y2="112" stroke="${L}"/><text x="152" y="122">Chest core</text>
      <line x1="56" y1="188" x2="18" y2="200" stroke="${L}"/><text x="4" y="212">Repulsor</text>
      <line x1="116" y1="304" x2="160" y2="314" stroke="${L}"/><text x="140" y="326">Boot jets</text></g>`;
    const grid = Array.from({ length: 11 }, (_, k) => `<line x1="${k * 20}" y1="0" x2="${k * 20}" y2="340" stroke="#1e3a8a"/>`).join('') + Array.from({ length: 18 }, (_, k) => `<line x1="0" y1="${k * 20}" x2="200" y2="${k * 20}" stroke="#1e3a8a"/>`).join('');
    return `<svg viewBox="0 0 200 340" width="200" height="340" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="340" fill="#0b2559"/>${grid}${g.join('')}${lab}${locked ? '<text x="100" y="180" font-size="40" text-anchor="middle">🔒</text>' : ''}</svg>`;
  }
  $g('arDrawBtn').onclick = () => { const d = arLoad(), cur = suitOf(d);
    $g('arDrawGrid').innerHTML = SUITS.map((su, i) => { const got = i <= TOP ? d.xp >= su[1] : i === BJ ? d.titan : d.nano;
      return `<figure>${suitSVG(i, !got)}<figcaption style="color:${got ? su[2] : '#94a3b8'}">${got ? su[0] : '🔒 ???'}${i === cur ? ' · wearing' : ''}</figcaption></figure>`; }).join('');
    $g('arDraw').hidden = false; };
  $g('arDrawClose').onclick = () => $g('arDraw').hidden = true;
  // Walking on foot, then the nanotech suit-up when you reach the fire
  // MK-01 to MK-10 are shown with the real suit pictures from the Project Aegis poster (back view while flying, front view on the start screen)
  const suitTexCache = {};
  function arSprite(a, side, grow) {
    const lv0 = suitOf(a.d), lv = lv0 === NANO ? 9 : lv0 === BJ ? 1 : lv0, T = a.THREE;
    if (!a.sprite) { a.sprite = new T.Sprite(new T.SpriteMaterial({ transparent: true, alphaTest: .05 })); a.sc.add(a.sprite); }
    if (a.walk && a.suitT == null) { a.sprite.visible = false; return; }
    const key = lv + side; if (!suitTexCache[key]) { const t = new T.TextureLoader().load(`suits/mk${String(lv + 1).padStart(2, '0')}_${side}.png`); t.colorSpace = T.SRGBColorSpace; suitTexCache[key] = t; }
    const tex = suitTexCache[key]; if (a.sprite.material.map !== tex) { a.sprite.material.map = tex; a.sprite.material.needsUpdate = true; }
    const img = tex.image, h = (lv === 5 ? 9 : 7.5) * grow, w = img && img.width ? h * img.width / img.height : h * .5;
    a.sprite.visible = a.hero.visible && grow > .02; a.hero.visible = false; a.sprite.scale.set(w, h, 1); a.sprite.material.opacity = Math.min(1, grow * 1.3);
    a.sprite.position.set(a.hero.position.x, a.hero.position.y + 3.6 + (1 - grow) * 1.2, a.hero.position.z); a.sprite.material.rotation = Math.sin(a.t * 1.7) * .035;
    if (!a.jets) { a.jets = [fireFX(a, .55, true), fireFX(a, .55, true)]; a.jets.forEach(j => a.sc.add(j)); a.shadowM = new T.Mesh(new T.CircleGeometry(2.4, 24), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .35, depthWrite: false })); a.shadowM.rotation.x = -Math.PI / 2; a.sc.add(a.shadowM); }
    const foot = a.sprite.position.y - h / 2 + .3, rx = Math.cos(a.yaw), rz = -Math.sin(a.yaw);
    a.jets.forEach((j, i) => { j.visible = a.sprite.visible && !a.menu; j.position.set(a.sprite.position.x + rx * (i ? .5 : -.5) * w * .4, foot, a.sprite.position.z + rz * (i ? .5 : -.5) * w * .4); fireTick(j, .016); });
    a.shadowM.visible = false; a.shadowM.position.set(a.sprite.position.x, (a.inArena ? .02 : .05), a.sprite.position.z); const sh = Math.max(.3, 1 - a.hero.position.y / 60); a.shadowM.scale.setScalar(sh * w / 3); a.shadowM.material.opacity = .35 * sh;
  }
  // The hero team (original heroes) that arrives to fight the Necromancer with you
  // Your hero team from your Project Aegis "Original Hero Ensemble" poster: [emoji, name, color, attack, picture]
  const ALLIES = [['⚡', 'Stormforged', '#38bdf8', 'calls down lightning', 'stormforged'], ['🛡️', 'Liberty Vanguard', '#1e40af', 'throws the star shield', 'liberty'],
    ['🟣', 'Night Cipher', '#7c3aed', 'strikes from the shadows', 'nightcipher'], ['🏹', 'Phantom Arrow', '#22c55e', 'fires a glowing arrow', 'phantom'],
    ['🐾', 'Obsidian Lynx', '#d97706', 'slashes with golden claws', 'lynx'], ['🔶', 'Micron', '#f97316', 'shrinks and swarms the enemy', 'micron'],
    ['🦋', 'Vespara', '#2dd4bf', 'zaps with bio-stingers', 'vespara'], ['🌟', 'Astral Weaver', '#eab308', 'opens a mystic portal', 'astral'],
    ['🧵', 'Silk Runner', '#fde68a', 'ties them up with filament', 'silk'], ['🦅', 'Sky Talon', '#84cc16', 'dive-bombs from the sky', 'skytalon'],
    ['🔫', 'Bastion', '#f59e0b', 'fires heavy shoulder cannons', 'bastion']];
  // ===== Your hero team: they fly beside you everywhere and fight with you =====
  function arHeroModel(k) {
    const a = ar, T = a.THREE, [em, name, col] = ALLIES[k], g = new T.Group();
    // each hero's look: suit colors, skin, mask type, hair
    const H = {
      'Liberty Vanguard': { m: '#1e3a8a', a2: '#dc2626', a3: '#f8fafc', mask: 'cowl', hair: null, skin: '#e0ac8a' },
      'Storm Sovereign': { m: '#374151', a2: '#9ca3af', a3: '#b91c1c', mask: 'none', hair: '#eab308', skin: '#f1c7a5', long: true },
      'Gamma Colossus': { m: '#4c1d95', a2: '#3f3f46', a3: '#16a34a', mask: 'none', hair: '#111827', skin: '#16a34a', big: true },
      'Shadow Viper': { m: '#0a0a0a', a2: '#1f2937', a3: '#ef4444', mask: 'none', hair: '#b91c1c', skin: '#f1c7a5', long: true },
      'Phantom Arrow': { m: '#3b0764', a2: '#111827', a3: '#a855f7', mask: 'none', hair: '#a16207', skin: '#e0ac8a' },
      'Arcane Sentinel': { m: '#1e3a8a', a2: '#7c2d12', a3: '#f59e0b', mask: 'none', hair: '#1f2937', skin: '#e0ac8a' },
      'Silk Phantom': { m: '#b91c1c', a2: '#1e40af', a3: '#0a0a0a', mask: 'full', eyes: '#f8fafc', skin: '#b91c1c' },
      'Obsidian Fang': { m: '#0a0a0a', a2: '#27272a', a3: '#a855f7', mask: 'full', eyes: '#c4b5fd', skin: '#0a0a0a', ears: true },
      'Quantum Specter': { m: '#0e7490', a2: '#94a3b8', a3: '#facc15', mask: 'full', eyes: '#67e8f9', skin: '#0891b2' },
      'Chaos Empress': { m: '#9f1239', a2: '#4c0519', a3: '#f43f5e', mask: 'none', hair: '#7c2d12', skin: '#f1c7a5', long: true },
      'Nova Ascendant': { m: '#1d4ed8', a2: '#b91c1c', a3: '#facc15', mask: 'none', hair: '#fde047', skin: '#f1c7a5' },
      'Microshift': { m: '#991b1b', a2: '#0a0a0a', a3: '#9ca3af', mask: 'full', eyes: '#fca5a5', skin: '#991b1b', antenna: true },
      'Sky Talon': { m: '#4b5563', a2: '#b91c1c', a3: '#e5e7eb', mask: 'none', hair: '#111827', skin: '#7c4a2d', goggles: true } }[name];
    const phys = (c, o = {}) => new T.MeshPhysicalMaterial({ color: c, metalness: .35, roughness: .38, clearcoat: .6, clearcoatRoughness: .25, ...o });
    const suit = phys(H.m), acc = phys(H.a2), trim = phys(H.a3, { metalness: .6, roughness: .25 }), skin = new T.MeshStandardMaterial({ color: H.skin, roughness: .6, metalness: name === 'Quantum Specter' ? .6 : 0 }),
      glow = new T.MeshBasicMaterial({ color: H.eyes || H.a3 }), dark = phys('#111827', { roughness: .6 });
    if (name === 'Quantum Specter') { suit.transparent = true; suit.opacity = .85; }
    const add = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz); m.castShadow = true; g.add(m); return m; };
    const taper = (r1, r2, h) => new T.CylinderGeometry(r1, r2, h, 18, 1), ball = r => new T.SphereGeometry(r, 22, 16);
    // torso: a V-shaped lathe (broad chest, narrow waist)
    const prof = [[.0, 0], [.62, 0], [.66, .3], [.6, .8], [.72, 1.3], [.95, 1.85], [1.02, 2.25], [.85, 2.55], [.38, 2.72], [0, 2.75]].map(([x, y]) => new T.Vector2(x, y));
    add(new T.LatheGeometry(prof, 28), suit, 0, 2.55, 0, 1.25, 1, .72);
    for (const sx of [-1, 1]) add(ball(.55), suit, sx * .42, 4.55, .32, 1.05, .78, .5);
    for (let i = 0; i < 3; i++) for (const sx of [-1, 1]) add(new T.CapsuleGeometry(.16, .14, 4, 8), acc, sx * .2, 3.85 - i * .36, .48, 1, 1, .6, 0, 0, Math.PI / 2);
    add(taper(.82, .8, .32), dark, 0, 2.75, 0, 1.05, 1, .78); add(new T.BoxGeometry(.42, .3, .14), trim, 0, 2.75, .62);
    for (const sx of [-1, 1]) add(new T.BoxGeometry(.06, 1.7, .06), trim, sx * .62, 3.8, .52, 1, 1, 1, 0, 0, sx * -.12);
    // chest emblem
    if (name === 'Liberty Vanguard' || name === 'Nova Ascendant') add(new T.CircleGeometry(.36, 5), trim, 0, 4.55, .7, 1, 1, 1, 0, 0, Math.PI / 2);
    if (name === 'Liberty Vanguard') for (let i = 0; i < 3; i++) add(new T.BoxGeometry(1.25, .14, .05), i % 2 ? trim : acc, 0, 3.55 - i * .26, .6);
    if (name === 'Silk Phantom') { add(new T.CircleGeometry(.3, 8), dark, 0, 4.6, .71); for (let i = 0; i < 8; i++) add(new T.BoxGeometry(.04, 1.6, .04), dark, Math.cos(i * .785) * .45, 4.1 + Math.sin(i * .785) * .45, .62, 1, 1, 1, 0, 0, i * .785); }
    if (name === 'Storm Sovereign') for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) add(new T.CircleGeometry(.14, 16), trim.clone(), sx * .4, 4.75 - i * .38, .72);
    if (name === 'Quantum Specter' || name === 'Obsidian Fang') add(new T.BoxGeometry(.05, 2, .05), glow, 0, 3.8, .62);
    // neck and head
    add(taper(.3, .36, .45), H.mask === 'full' ? suit : skin, 0, 5.4, 0);
    const head = add(ball(.55), H.mask === 'full' ? suit : skin, 0, 6.05, .03, .92, 1.1, .98);
    if (H.mask === 'full') { for (const sx of [-1, 1]) add(ball(.16), glow, sx * .2, 6.12, .48, 1.2, .7, .4, 0, 0, sx * .35); }
    else { for (const sx of [-1, 1]) add(ball(.06), dark, sx * .18, 6.12, .5); add(ball(.07), skin, 0, 5.98, .54, 1, 1, .8); }
    if (H.mask === 'cowl') { add(new T.SphereGeometry(.58, 22, 16, 0, Math.PI * 2, 0, Math.PI / 1.9), suit, 0, 6.12, 0, .95, 1.05, 1); for (const sx of [-1, 1]) add(new T.ConeGeometry(.08, .3, 6), trim, sx * .5, 6.25, 0, 1, 1, 1, 0, 0, -sx * 1.2); add(new T.BoxGeometry(.18, .2, .05), trim, 0, 6.5, .52); }
    if (H.hair) { add(new T.SphereGeometry(.6, 22, 16, 0, Math.PI * 2, 0, Math.PI / 2.1), new T.MeshStandardMaterial({ color: H.hair, roughness: .9 }), 0, 6.22, -.05, .96, 1, 1);
      if (H.long) add(new T.CapsuleGeometry(.4, .9, 4, 10), new T.MeshStandardMaterial({ color: H.hair, roughness: .9 }), 0, 5.6, -.38, 1.3, 1, .5); }
    if (H.ears) for (const sx of [-1, 1]) add(new T.ConeGeometry(.12, .35, 6), suit, sx * .3, 6.65, 0);
    if (H.antenna) for (const sx of [-1, 1]) add(taper(.02, .03, .9), trim, sx * .25, 6.85, 0, 1, 1, 1, 0, 0, -sx * .4);
    if (H.goggles) add(new T.BoxGeometry(.9, .2, .2), new T.MeshBasicMaterial({ color: '#ef4444' }), 0, 6.15, .45);
    if (name === 'Chaos Empress') add(new T.ConeGeometry(.35, .5, 3), trim, 0, 6.7, .3, 1, 1, .3);
    if (name === 'Quantum Specter') add(new T.OctahedronGeometry(.12), new T.MeshBasicMaterial({ color: '#facc15' }), 0, 6.35, .5);
    // arms: shoulder, tapered upper arm, elbow, forearm, glove, fist
    for (const sx of [-1, 1]) {
      add(ball(.48), name === 'Gamma Colossus' ? skin : suit, sx * 1.2, 4.95, 0, 1.1, .9, 1);
      add(taper(.36, .3, 1.25), name === 'Gamma Colossus' ? skin : suit, sx * 1.42, 4.15, 0, 1, 1, 1, 0, 0, sx * .12);
      add(ball(.28), acc, sx * 1.5, 3.45, 0);
      add(taper(.3, .25, 1.15), ['Gamma Colossus', 'Storm Sovereign'].includes(name) ? skin : acc, sx * 1.56, 2.8, .06, 1, 1, 1, 0, 0, sx * .05);
      add(ball(.27), ['Chaos Empress', 'Nova Ascendant', 'Arcane Sentinel', 'Storm Sovereign'].includes(name) ? glow : dark, sx * 1.6, 2.1, .1, 1, 1.15, .95);
      // legs: thigh, knee, shin, boot with toe
      add(taper(.46, .36, 1.55), H.m === '#4c1d95' ? suit : suit, sx * .48, 1.6, 0, 1, 1, .95);
      add(ball(.33), acc, sx * .48, .78, .05);
      add(taper(.35, .27, 1.35), name === 'Liberty Vanguard' || name === 'Silk Phantom' ? acc : suit, sx * .48, .05, 0);
      add(new T.BoxGeometry(.5, .5, .7), name === 'Gamma Colossus' ? skin : dark, sx * .48, -.85, .08); add(ball(.27), name === 'Gamma Colossus' ? skin : dark, sx * .48, -.95, .4, 1, .7, 1.1);
    }
    // gear
    if (name === 'Liberty Vanguard') { const sh = new T.Group(); [[1.35, '#1e40af'], [1.05, '#cbd5e1'], [.75, '#1e40af'], [.45, '#94a3b8']].forEach(([r, c], i) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, .12, 40), phys(c, { metalness: .8 })); m.position.y = i * .02; sh.add(m); });
      const st = new T.Mesh(new T.CircleGeometry(.36, 5), new T.MeshBasicMaterial({ color: '#f8fafc' })); st.position.y = .1; st.rotation.x = -Math.PI / 2; sh.add(st); sh.position.set(-1.95, 3.5, .35); sh.rotation.set(0, 0, Math.PI / 2); sh.rotation.y = -.3; g.add(sh); }
    if (name === 'Storm Sovereign' || name === 'Arcane Sentinel') { const cape = add(new T.PlaneGeometry(2.4, 4.4, 4, 8), new T.MeshStandardMaterial({ color: H.a3 === '#f59e0b' ? '#991b1b' : H.a3, side: T.DoubleSide, roughness: .85 }), 0, 3.1, -.75, 1, 1, 1, .1); g.cape = cape; }
    if (name === 'Storm Sovereign') { add(taper(.07, .07, 2.4), acc, 1.75, 2.4, .45); add(new T.BoxGeometry(.6, .5, .9), phys('#9ca3af', { metalness: .95 }), 1.75, 3.65, .45); add(ball(.18), glow, 1.75, 3.65, .95); }
    if (name === 'Arcane Sentinel') add(new T.TorusGeometry(.6, .05, 8, 32), glow, 1.95, 2.3, .6, 1, 1, 1, 0, Math.PI / 2);
    if (name === 'Phantom Arrow') { add(new T.TorusGeometry(1.4, .06, 6, 24, Math.PI), phys('#3b0764'), -1.85, 2.7, .3, 1, 1, 1, 0, 0, Math.PI / 2); add(taper(.2, .2, 1.4), dark, .35, 4.3, -.65, 1, 1, 1, 0, 0, .4); for (let i = 0; i < 3; i++) add(taper(.02, .02, .5), trim, .55 + i * .06, 5.1, -.65, 1, 1, 1, 0, 0, .4); }
    if (name === 'Obsidian Fang') { for (const sx of [-1, 1]) for (let c = 0; c < 3; c++) add(new T.ConeGeometry(.04, .45, 6), phys('#e5e7eb', { metalness: 1 }), sx * 1.6 + (c - 1) * .1, 1.75, .25, 1, 1, 1, Math.PI); add(new T.TorusGeometry(.42, .05, 6, 24), phys('#d4d4d8', { metalness: 1 }), 0, 5.2, .1, 1, 1, 1, Math.PI / 2.3); }
    if (name === 'Shadow Viper') add(new T.BoxGeometry(1.55, .12, .85), glow, 0, 2.95, 0);
    if (name === 'Sky Talon') for (const sx of [-1, 1]) { const w = new T.Group(); for (let f = 0; f < 4; f++) { const m = new T.Mesh(new T.BoxGeometry(2.6 - f * .3, .08, .35), phys(f % 2 ? '#9ca3af' : '#4b5563', { metalness: .9 })); m.position.set(sx * (1.3 - f * .1), -f * .3, 0); m.rotation.z = sx * (.2 + f * .12); w.add(m); } w.position.set(sx * .6, 4.6, -.75); g.add(w); }
    if (name === 'Nova Ascendant' || name === 'Quantum Specter' || name === 'Chaos Empress') { const L = new T.PointLight(H.a3, 18, 16); L.position.set(0, 4, 1.5); g.add(L); }
    const s = H.big ? 1.45 : name === 'Microshift' ? .55 : 1; g.scale.setScalar(s * .92);
    const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'); x.font = 'bold 46px system-ui'; x.textAlign = 'center'; x.lineWidth = 8; x.strokeStyle = '#000'; x.fillStyle = '#fff';
    x.strokeText(em + ' ' + name, 256, 64); x.fillText(em + ' ' + name, 256, 64); const lab = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthTest: false })); lab.scale.set(6 / s, 1.1 / s, 1); lab.position.y = 7.9; g.add(lab);
    a.sc.add(g); return g;
  }
  function arHeroPic(k) {
    const a = ar, T = a.THREE, al = ALLIES[k], g = new T.Group(), t = new T.TextureLoader().load(`heroes/${al[4]}.png`, tx => { sp.scale.set(7.5 * tx.image.width / tx.image.height, 7.5, 1); }); t.colorSpace = T.SRGBColorSpace;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, alphaTest: .05 })); sp.scale.set(5, 7.5, 1); sp.position.y = 4; g.add(sp);
    const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'); x.font = 'bold 46px system-ui'; x.textAlign = 'center'; x.lineWidth = 8; x.strokeStyle = '#000'; x.fillStyle = '#fff';
    x.strokeText(al[0] + ' ' + al[1], 256, 64); x.fillText(al[0] + ' ' + al[1], 256, 64); const lab = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthTest: false })); lab.scale.set(6, 1.1, 1); lab.position.y = 8.6; g.add(lab);
    const jet = fireFX(a, .45, true); jet.position.y = .2; g.add(jet); g.jet = jet; a.sc.add(g); return g;
  }
  const squadOf = d => (d.squad || [0, 1, 3, 10]).filter(k => k < ALLIES.length);
  function arSquadEnsure(a) {
    const want = squadOf(a.d).join(','); if (a.allyKey === want) return; (a.allies || []).forEach(h => a.sc.remove(h.obj)); a.allyKey = want;
    a.allies = squadOf(a.d).map((k, n) => ({ al: ALLIES[k], obj: arHeroPic(k), slot: n, cd: 1 + Math.random() * 2, x: a.x, y: a.y, z: a.z }));
  }
  function arSquad(a, dt) {
    arSquadEnsure(a); const T = a.THREE, fx = Math.sin(a.yaw), fz = Math.cos(a.yaw), rx = Math.cos(a.yaw), rz = -Math.sin(a.yaw), n = a.allies.length;
    const foes = [...a.items.filter(i => i.type !== 'cat'), ...(a.fr ? a.en || [] : []), ...(a.boss ? [a.boss] : [])];
    a.allies.forEach((h, i) => {
      // flying formation beside and behind you
      const side = (i % 2 ? 1 : -1) * (10 + Math.floor(i / 2) * 7), back = Math.floor(i / 2) * 4 - 2, tx = a.x + rx * side - fx * back, tz = a.z + rz * side - fz * back, ty = Math.max(1, a.y + Math.sin(a.t * 2 + i) * 1.2);
      h.x += (tx - h.x) * Math.min(1, dt * 3); h.y += (ty - h.y) * Math.min(1, dt * 3); h.z += (tz - h.z) * Math.min(1, dt * 3); h.obj.position.set(h.x, h.y, h.z); if (h.obj.jet) fireTick(h.obj.jet, dt);
      h.obj.visible = !a.walk && !a.menu;
      h.cd -= dt; if (h.cd > 0 || a.walk || a.menu) return;
      const tgt = a.boss && Math.hypot(a.boss.x - h.x, a.boss.z - h.z) < 260 ? a.boss : foes.filter(o => o !== a.boss).map(o => [o, Math.hypot(o.x - h.x, o.y - h.y, o.z - h.z)]).filter(q => q[1] < 140).sort((p, q) => p[1] - q[1]).map(q => q[0])[0];
      if (!tgt) { h.cd = .6; return; } h.cd = 2.5 + Math.random() * 2;
      const ty2 = tgt.y + (tgt === a.boss ? (tgt.off || 4) : 0), L = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(h.x, h.y + 4, h.z), new T.Vector3(tgt.x, ty2, tgt.z)]), new T.LineBasicMaterial({ color: h.al[2] }));
      a.sc.add(L); setTimeout(() => a.sc.remove(L), 220); arHit(tgt, tgt === a.boss ? 1.2 : 2);
      if (tgt === a.boss || Math.random() < .35) { a.msg = `${h.al[0]} ${h.al[1]} ${h.al[3]}!`; a.msgT = 1.4; }
    });
  }
  // kept so older code keeps working: the squad is always with you now
  function arAllies(a, bo, dt, start) { if (bo && a.boss === bo && bo.hp <= 0) arHit(bo, 0); }
  function arSquadMenu() {
    const d = arLoad(), sq = squadOf(d);
    $g('arTeamGrid').innerHTML = ALLIES.map((al, k) => `<button type="button" class="bcard${sq.includes(k) ? ' done' : ''}" data-h="${k}" style="border-color:${al[2]}"><img src="heroes/${al[4]}.png" alt="" style="height:110px;object-fit:contain"><span>${al[0]} ${al[1]}</span><small>${al[3]}</small><i>${sq.includes(k) ? '✅ In your squad' : '➕ Add to squad'}</i></button>`).join('');
    $g('arTeam').hidden = false;
    for (const b of document.querySelectorAll('#arTeamGrid .bcard')) b.onclick = () => { const dd = arLoad(); let q = squadOf(dd).slice(); const k = +b.dataset.h;
      q = q.includes(k) ? q.filter(x => x !== k) : q.length >= 6 ? (q.shift(), [...q, k]) : [...q, k]; dd.squad = q; setJ('pika-armor', dd); if (ar) ar.d.squad = q; arSquadMenu(); };
  }
  $g('arTeamBtn').onclick = arSquadMenu; $g('arTeamClose').onclick = () => $g('arTeam').hidden = true;
  /* ===== Boss Arena: 20 bosses + 5 secret bosses, each fought in its own arena ===== */
  // [name, a.k.a., power, theme, mechanic, signature weapon index or -1]
  const BOSSES = [
    ['Viktor Voss', 'Juggernaut', 'Superhuman strength', 'rock', 'smash', 0], ['Kael Striker', 'Overdrive', 'Supersonic speed', 'storm', 'rapid', 1],
    ['Magnus Pyre', 'Inferno', 'Fire and lava manipulation', 'lava', 'orbs', 2], ['Nikolai Frost', 'Cryomancer', 'Ice and freezing storms', 'ice', 'slow', 3],
    ['Silas Vex', 'Phantom', 'Invisibility and teleportation', 'shadow', 'tele', 4], ['Atlas Kane', 'Colossus', 'Indestructible metallic armor', 'rock', 'shield', -1],
    ['Darius Thalor', 'Leviathan', 'Water and ocean manipulation', 'ocean', 'orbs', 5], ['Elias Vector', 'Necromancer', 'Summoning undead armies', 'grave', 'summon', 6],
    ['Orion Veyr', 'Annihilator', 'Nuclear and cosmic energy', 'nuke', 'rapid', 7], ['Loki', 'God of Mischief', 'Illusions, magic and shapeshifting', 'magic', 'tele', 8],
    ['Azrael Kryos', 'Oblivion', 'Darkness and black holes', 'void', 'pull', 9], ['Lucien Aster', 'Godbreaker', 'Power absorption', 'gold', 'shield', 10],
    ['Thanatos', 'God of Death', 'Reality manipulation and resurrection', 'grave', 'revive', 11], ['Malakai Void', 'Apocalypse', 'Elemental destruction', 'lava', 'rapid', 12],
    ['Erebus', 'Dark Sovereign', 'Shadow manipulation', 'shadow', 'tele', 13], ['Kronos', 'Timekeeper', 'Time manipulation', 'time', 'slow', 14],
    ['Aetherion', 'Celestial', 'Cosmic storms', 'cosmic', 'rapid', 15], ['Zarek Nexus', 'Overlord', 'Technology manipulation', 'tech', 'summon', -1],
    ['Unknown', 'Omega', 'Reality destruction', 'void', 'pull', 16], ['Unknown', 'AEGIS ZERO', 'All ten armor abilities', 'aegis', 'all', 17],
    ['The Fallen One', 'The Exiled God', 'Secret boss ★★★★★', 'gold', 'revive', -1], ['Ragnarok', 'The End of Worlds', 'Secret boss ★★★★★', 'lava', 'all', 18],
    ['Nemesis', 'The Eternal Enemy', 'Secret boss ★★★★★', 'shadow', 'all', 19], ['Eclipse', 'The Devourer of Light', 'Secret boss ★★★★★', 'void', 'all', -1],
    ['Infinity', 'The Eternal Entity', 'Secret boss ★★★★★★', 'cosmic', 'all', 20], ['Doom', 'The Final Tyrant', 'FINAL BOSS · every power at once', 'doom', 'all', 21]];
  // [weapon, rarity, ability]
  const WEAPONS = [["Titan's Wrath", 'Legendary', 'Crushing blows'], ['Hyperstrike', 'Epic', 'Lightning-fast shots'], ['Phoenix', 'Legendary', 'Blazing fire blasts'], ['Frostbite', 'Epic', 'Freezing shots'],
    ['Eclipse Blades', 'Legendary', 'Shadow strikes'], ['Celestial Trident', 'Mythic', 'Ocean power'], ['Soulreaper', 'Mythic', 'Soul-draining strikes'], ['Voidcaster', 'Mythic', 'Void energy'],
    ['Deception Scepter', 'Mythic', 'Illusion blasts'], ['Voidfang', 'Legendary', 'Black-hole bite'], ['Godcleaver', 'Mythic', 'Steals power'], ['Omniforge', 'Transcendent', 'Creation and destruction'],
    ['Worldbreaker', 'Cosmic', 'Elemental destruction'], ['Crown of Eternity', 'Cosmic', 'Shadow command'], ['Chronos Scepter', 'Cosmic', 'Bends time'], ['Starfall', 'Cosmic', 'Cosmic storms'],
    ['Singularity Core', 'Transcendent', 'Collapse dimensions'], ['Infinity Prism', 'Transcendent', 'Unlimited amplification'], ['Ragnarok Blade', 'Transcendent', 'Destroy worlds'],
    ['Nemesis Fang', 'Cosmic', 'Never misses'], ['Genesis Orb', 'Transcendent', 'Create universes'], ['Doomsday Engine', 'Transcendent', 'Ends every battle']];
  const RARITY = { Epic: [1.3, '#a855f7'], Legendary: [1.6, '#f59e0b'], Mythic: [2, '#ef4444'], Cosmic: [2.6, '#22d3ee'], Transcendent: [3.5, '#f0abfc'] };
  // arena looks: [sky, fog, platform, glow]
  const THEME = { rock: ['#57534e', '#78716c', '#44403c', '#f59e0b'], storm: ['#1e3a8a', '#334155', '#475569', '#facc15'], lava: ['#450a0a', '#7f1d1d', '#1c1917', '#f97316'],
    ice: ['#bae6fd', '#e0f2fe', '#f8fafc', '#38bdf8'], shadow: ['#0b0b12', '#1e1b2e', '#18181b', '#a855f7'], ocean: ['#0c4a6e', '#075985', '#164e63', '#22d3ee'],
    grave: ['#1a2e05', '#14280a', '#292524', '#22c55e'], nuke: ['#365314', '#4d7c0f', '#1f2937', '#a3e635'], magic: ['#14532d', '#166534', '#1e293b', '#eab308'],
    void: ['#000000', '#0a0014', '#111827', '#7c3aed'], gold: ['#78350f', '#92400e', '#451a03', '#fde047'], time: ['#422006', '#713f12', '#1c1917', '#fbbf24'],
    cosmic: ['#0f0326', '#1e1b4b', '#111827', '#f0abfc'], tech: ['#020617', '#0f172a', '#1e293b', '#22c55e'], aegis: ['#0c0a09', '#1c1917', '#27272a', '#ef4444'], doom: ['#1a0505', '#2a0a0a', '#18181b', '#dc2626'] };
  const bossBeaten = (d, k) => (d.bosses || []).includes(k), bossOpen = (d, k) => k === 0 || bossBeaten(d, k - 1);
  const bestWeapon = d => { if (d.weap != null && (d.bosses || []).some(k => BOSSES[k][5] === d.weap)) return d.weap; let best = null; for (const k of d.bosses || []) { const w = BOSSES[k][5]; if (w >= 0 && (!best || RARITY[WEAPONS[w][1]][0] >= RARITY[WEAPONS[best][1]][0])) best = w; } return best; };
  const wMult = d => { const w = bestWeapon(d); return w == null ? 1 : RARITY[WEAPONS[w][1]][0]; };
  function arBossModel(k) {
    const a = ar, T = a.THREE, th = THEME[BOSSES[k][3]], g = new T.Group(), big = 2.2 + Math.min(k, 24) * .07, mech = BOSSES[k][4];
    const add = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; g.add(m); return m; };
    const armor = new T.MeshPhysicalMaterial({ color: th[2], metalness: .85, roughness: .28, clearcoat: .7, emissive: th[3], emissiveIntensity: .06 }),
      trim = new T.MeshPhysicalMaterial({ color: th[3], metalness: .9, roughness: .2, emissive: th[3], emissiveIntensity: .35 }), dark = a.M('#0c0a09', { metalness: .4, roughness: .7 }),
      glowM = new T.MeshBasicMaterial({ color: th[3] }), cap = (r, l) => new T.CapsuleGeometry(r, l, 6, 14), sph = r => new T.SphereGeometry(r, 20, 16);
    // muscular armored body
    add(cap(1.25, 1.6), dark, 0, 4.1, 0, 1.35, 1, .9); add(sph(1.1), armor, 0, 4.9, .25, 1.3, .9, .7); add(sph(.32), glowM, 0, 4.9, 1);
    for (let i = 0; i < 3; i++) add(new T.BoxGeometry(1.5 - i * .15, .32, .9), i % 2 ? dark : armor, 0, 3.75 - i * .38, .35);
    add(new T.CylinderGeometry(1.15, 1.25, .45, 20), trim, 0, 2.7, 0); add(new T.BoxGeometry(.6, .5, .3), glowM, 0, 2.7, 1.15);
    // helmet, face mask, glowing eyes, horns or crest
    add(new T.CylinderGeometry(.45, .55, .5, 14), dark, 0, 5.95, 0); add(sph(.85), armor, 0, 6.7, 0, .95, 1.05, 1);
    add(new T.BoxGeometry(1, .5, .2), dark, 0, 6.55, .78); for (const sx of [-1, 1]) add(new T.BoxGeometry(.32, .1, .1), glowM, sx * .25, 6.78, .86);
    if (['lava', 'grave', 'shadow', 'void', 'magic', 'aegis', 'doom'].includes(BOSSES[k][3])) for (const sx of [-1, 1]) { const h = add(new T.ConeGeometry(.22, 1.6, 10), trim, sx * .6, 7.55, -.1); h.rotation.z = -sx * .5; }
    else { const c = add(new T.TorusGeometry(.75, .1, 8, 24), trim, 0, 7.45, 0); c.rotation.x = Math.PI / 2; for (let i = 0; i < 5; i++) add(new T.ConeGeometry(.1, .5, 6), trim, Math.cos(i * 1.26) * .75, 7.7, Math.sin(i * 1.26) * .75); }
    // shoulders with spikes, arms, gauntlets
    for (const sx of [-1, 1]) {
      add(sph(.85), armor, sx * 1.95, 5.35, 0, 1.15, .8, 1.05); const sp = add(new T.ConeGeometry(.28, 1.1, 8), trim, sx * 2.25, 6.05, 0); sp.rotation.z = -sx * .5;
      add(cap(.45, 1.2), dark, sx * 2.1, 4.2, 0); add(cap(.55, 1), armor, sx * 2.2, 2.75, .1); add(new T.BoxGeometry(.75, .65, .8), dark, sx * 2.2, 1.85, .15);
      add(new T.TorusGeometry(.5, .08, 6, 16), trim, sx * 2.2, 2.3, .1).rotation.x = Math.PI / 2;
      // legs: thigh, knee guard, shin, boot
      add(cap(.6, 1.4), dark, sx * .75, 1.1, 0); add(new T.BoxGeometry(.85, 1.2, .3), armor, sx * .78, 1.25, .5); add(sph(.45), trim, sx * .75, -.1, .25);
      add(cap(.55, 1.3), armor, sx * .75, -1.35, 0); add(new T.BoxGeometry(.85, .55, 1.4), dark, sx * .75, -2.45, .25);
    }
    // flowing cape
    const cape = add(new T.PlaneGeometry(3.6, 6.5, 6, 10), new T.MeshStandardMaterial({ color: th[0] === '#000000' ? '#1e1b4b' : th[2], side: T.DoubleSide, roughness: .8, emissive: th[3], emissiveIntensity: .05 }), 0, 2.4, -1.05); cape.rotation.x = .12; g.cape = cape;
    // signature weapon: a glowing great-sword or a staff with an energy orb
    if (['tele', 'summon', 'revive', 'pull', 'slow'].includes(mech)) { add(new T.CylinderGeometry(.12, .12, 7, 8), dark, 2.6, 2.5, .6); add(sph(.55), glowM, 2.6, 6.2, .6); const l = new T.PointLight(th[3], 30, 20); l.position.set(2.6, 6.2, .6); g.add(l); }
    else { const bl = add(new T.BoxGeometry(.18, 5.2, .7), new T.MeshPhysicalMaterial({ color: '#e5e7eb', metalness: 1, roughness: .1, emissive: th[3], emissiveIntensity: .4 }), 2.6, 4.2, .6); add(new T.BoxGeometry(.3, .25, 1.6), trim, 2.6, 1.55, .6); add(new T.CylinderGeometry(.13, .13, 1, 8), dark, 2.6, 1, .6); bl.rotation.z = -.15; }
    const aura = new T.PointLight(th[3], 90, 70); aura.position.set(0, 5, 3); g.add(aura); g.scale.setScalar(big);
    const c = document.createElement('canvas'); c.width = 640; c.height = 128; const x = c.getContext('2d'); x.font = 'bold 50px system-ui'; x.textAlign = 'center'; x.lineWidth = 8; x.strokeStyle = '#000'; x.fillStyle = th[3];
    const nm = k === 25 ? 'DOOM' : BOSSES[k][1]; x.strokeText(nm, 320, 80); x.fillText(nm, 320, 80); const lab = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthTest: false })); lab.scale.set(7, 1.4, 1); lab.position.y = 9.5; g.add(lab);
    a.sc.add(g); return { g, big };
  }
  function arEnterArena(k) {
    const a = ar, T = a.THREE, th = THEME[BOSSES[k][3]];
    [...a.items].forEach(arKill); a.city.visible = false; a.inArena = true; a.introFire = null;
    if (!a.arenaG) { const g = new T.Group(); a.arenaPlat = new T.Mesh(new T.CylinderGeometry(150, 150, 6, 64), a.M('#333', { roughness: .8 })); a.arenaPlat.position.y = -3; a.arenaPlat.receiveShadow = true; g.add(a.arenaPlat);
      a.arenaRing = new T.Mesh(new T.TorusGeometry(150, 1.5, 8, 96), new T.MeshBasicMaterial({ color: '#fff' })); a.arenaRing.rotation.x = Math.PI / 2; g.add(a.arenaRing); a.pillars = [];
      for (let i = 0; i < 10; i++) { const an = i / 10 * Math.PI * 2, p = new T.Mesh(new T.CylinderGeometry(3, 4, 60, 10), a.M('#444')); p.position.set(Math.cos(an) * 165, 27, Math.sin(an) * 165); p.castShadow = true; g.add(p);
        const fl = new T.Mesh(new T.SphereGeometry(3, 12, 10), new T.MeshBasicMaterial({ color: '#fff' })); fl.position.set(p.position.x, 60, p.position.z); g.add(fl); a.pillars.push(p, fl); }
      a.sc.add(g); a.arenaG = g; }
    a.arenaG.visible = true; a.arenaPlat.material.color.set(th[2]); a.arenaRing.material.color.set(th[3]); a.pillars.forEach((p, i) => i % 2 ? p.material.color?.set(th[3]) : p.material.color.set(th[2]));
    a.sc.background = new T.Color(th[0]); a.sc.fog = new T.Fog(th[1], 160, 900); arArenaDeco(a, BOSSES[k][3]); a.ground.visible = false;
    a.x = 0; a.z = -110; a.y = 12; a.yaw = 0; a.hp = HP[suitOf(a.d)]; a.cam.position.set(0, 21, -132); a.cam.lookAt(0, 16, -90);
    const secret = k >= 20, hp = k === 25 ? 1500 : secret ? 500 + (k - 20) * 150 : 25 + k * 16, m = arBossModel(k), mech = BOSSES[k][4];
    a.boss = { type: 'arena', k, name: k === 25 ? '👑 DOOM · The Final Tyrant' : `${secret ? '❓' : '⚔️'} ${BOSSES[k][1]} · ${BOSSES[k][0]}`, x: 0, z: 30, y: 6, hp, max: hp, cd: 2, obj: m.g, off: 4 * m.big, r: 3.5 * m.big, mech, ang: 0, t: 0, revived: false };
    a.borbs = []; a.msg = `⚔️ BOSS ${k < 20 ? k + 1 : 'SECRET'}: ${BOSSES[k][1]} (${BOSSES[k][2]})`; a.msgT = 4;
    if (k >= 7) arAllies(a, a.boss, 0, true);
  }
  function arLeaveArena() {
    const a = ar, T = a.THREE; a.inArena = false; if (a.arenaG) a.arenaG.visible = false; a.city.visible = true; (a.borbs || []).forEach(o => a.sc.remove(o.m)); a.borbs = [];
    if (a.deco) { a.sc.remove(a.deco); a.deco = null; } a.ground.visible = true; arApplyMap(a); a.x = -a.half - 8; a.z = -a.half - 8; a.y = 10; a.yaw = Math.PI / 4; for (let k = 0; k < 8; k++) arSpawn(); a.cam.position.set(a.x - 16, 19, a.z - 16);
  }
  function arBossWin(bo) {
    const a = ar, k = bo.k; a.sc.remove(bo.obj); a.boss = null; arAllies(a, null, 0); a.d.bosses = [...new Set([...(a.d.bosses || []), k])];
    if (k === 19) a.d.titan = true; setJ('pika-armor', a.d); const w = BOSSES[k][5];
    arXp(k === 25 ? 10000 : k >= 20 ? 3000 : 100 + k * 60, `🏆 ${BOSSES[k][1]} DEFEATED!${w >= 0 ? ` 🗡️ You unlocked ${WEAPONS[w][0]} (${WEAPONS[w][1]})!` : ''}${k === 19 ? ' 🦾 BILL JOHN suit unlocked!' : ''}`); a.msgT = 6;
    setTimeout(() => { if (ar === a) arLeaveArena(); }, 3500);
  }
  // boss behaviour inside the arena
  function arArenaBoss(a, bo, dt) {
    const T = a.THREE, mech = bo.mech, all = mech === 'all', k = bo.k, th = THEME[BOSSES[k][3]]; bo.t += dt; if (a.deco) a.deco.tick(bo.t); if (bo.obj.cape) bo.obj.cape.rotation.x = .15 + Math.sin(bo.t * 2.2) * .12;
    bo.ang += dt * (mech === 'rapid' || all ? .5 : .25); if (!bo.tele) { bo.x = Math.cos(bo.ang) * 45; bo.z = Math.sin(bo.ang) * 45; } bo.y = 6 + Math.sin(bo.t) * 3;
    if ((mech === 'tele' || all) && (bo.tp = (bo.tp ?? 4) - dt) <= 0) { bo.tp = all ? 5 : 3.5; bo.tele = true; const an = Math.random() * 6.28, r = 30 + Math.random() * 80; bo.x = Math.cos(an) * r; bo.z = Math.sin(an) * r; a.msg = `💨 ${BOSSES[k][1]} teleported!`; a.msgT = 1.2; }
    if ((mech === 'summon' || all) && (bo.sm = (bo.sm ?? 6) - dt) <= 0) { bo.sm = 8; for (let i = 0; i < 2; i++) { const it = { type: 'drone', x: bo.x + (i ? 15 : -15), z: bo.z, y: bo.y + 10, hp: 4, cd: 2, obj: arDrone() }; it.obj.position.set(it.x, it.y, it.z); a.sc.add(it.obj); a.items.push(it); } a.msg = `💀 ${BOSSES[k][1]} summons minions!`; a.msgT = 1.5; }
    if ((mech === 'slow' || all) && (bo.sl = (bo.sl ?? 7) - dt) <= 0) { bo.sl = 9; a.slowT = 3; a.msg = mech === 'slow' && k === 3 ? '❄️ You are frozen! You move slower!' : '⏳ Time slows down! You move slower!'; a.msgT = 2; }
    if ((mech === 'shield' || all) && (bo.shd = (bo.shd ?? 6) - dt) <= 0) { bo.shd = 8; bo.shieldT = 2.5; a.msg = `🛡️ ${BOSSES[k][1]} is shielded! Wait…`; a.msgT = 2; }
    bo.shieldT = Math.max(0, (bo.shieldT || 0) - dt); if (!bo.bubble) { bo.bubble = new T.Mesh(new T.SphereGeometry(bo.r * 1.4, 20, 14), new T.MeshBasicMaterial({ color: th[3], transparent: true, opacity: .25 })); a.sc.add(bo.bubble); }
    bo.bubble.visible = bo.shieldT > 0; bo.bubble.position.set(bo.x, bo.y + bo.off, bo.z);
    if ((mech === 'pull' || all) && Math.hypot(bo.x - a.x, bo.z - a.z) > 20) { a.x += (bo.x - a.x) * .12 * dt; a.z += (bo.z - a.z) * .12 * dt; }
    if (mech === 'smash' && (bo.sms = (bo.sms ?? 5) - dt) <= 0) { bo.sms = 5; if (a.y < 10 && a.inv <= 0) { a.hp -= 2; a.inv = 1; a.msg = '💥 GROUND SMASH! Fly higher to dodge it!'; a.msgT = 1.6; } else { a.msg = '💥 Ground smash! (you dodged it by flying)'; a.msgT = 1.2; } }
    // energy orbs aimed at you: keep moving to dodge
    bo.cd -= dt; if (bo.cd <= 0) { bo.cd = Math.max(.35, (mech === 'rapid' || all ? .7 : 1.4) - k * .03); const n = k >= 12 ? 3 : 1;
      for (let i = 0; i < n; i++) { const m = new T.Mesh(new T.SphereGeometry(1 + k * .03, 10, 8), new T.MeshBasicMaterial({ color: th[3] })); m.position.set(bo.x, bo.y + bo.off, bo.z); a.sc.add(m);
        const v = new T.Vector3(a.x - bo.x, a.y + 3 - bo.y - bo.off, a.z - bo.z).normalize().applyAxisAngle(new T.Vector3(0, 1, 0), (i - (n - 1) / 2) * .18).multiplyScalar(45 + k * 2.5); a.borbs.push({ m, v, life: 5 }); } }
    for (const o of [...a.borbs]) { o.life -= dt; o.m.position.addScaledVector(o.v, dt); const hitMe = o.m.position.distanceTo(new T.Vector3(a.x, a.y + 3, a.z)) < 3.2;
      if (hitMe && a.inv <= 0) { a.hp -= 1 + Math.floor(k / 6); a.inv = .9; a.msg = `💥 ${BOSSES[k][1]} hit you!`; a.msgT = 1.2; } if (hitMe || o.life <= 0) { a.sc.remove(o.m); a.borbs.splice(a.borbs.indexOf(o), 1); } }
    if (bo.tele && Math.random() < dt * .5) bo.tele = false;
  }
  function arBossList() {
    const d = arLoad(), cards = BOSSES.map((b, k) => { const done = bossBeaten(d, k), open = k < 20 ? bossOpen(d, k) : bossBeaten(d, 19) && bossOpen(d, k), w = b[5];
      return `<button type="button" class="bcard${done ? ' done' : ''}" data-k="${k}" ${open ? '' : 'disabled'} style="border-color:${THEME[b[3]][3]}">
        <b>${k < 20 ? 'Level ' + (k + 1) : k === 25 ? '👑 FINAL BOSS' : '❓ SECRET'}</b><span style="color:${THEME[b[3]][3]}">${open || done ? b[1] : '🔒 ???'}</span><small>${open || done ? b[0] + ' · ' + b[2] : 'Beat the boss before to unlock'}</small>
        ${w >= 0 && (open || done) ? `<small style="color:${RARITY[WEAPONS[w][1]][1]}">🗡️ ${WEAPONS[w][0]} · ${WEAPONS[w][1]}</small>` : ''}<i>${done ? '✅ Beaten · fight again' : open ? '⚔️ FIGHT' : ''}</i></button>`; }).join('');
    const ws = (d.bosses || []).map(k => BOSSES[k][5]).filter(w => w >= 0), bw = bestWeapon(d);
    $g('arBossGrid').innerHTML = `<div class="armory"><b>🗡️ Armory</b> ${ws.length ? ws.map(w => `<span style="color:${RARITY[WEAPONS[w][1]][1]}">${WEAPONS[w][0]}${w === bw ? ' (equipped)' : ''}</span>`).join(' · ') : 'Beat bosses to unlock their weapons!'}</div>` + cards;
    $g('arBoss').hidden = false;
    for (const btn of document.querySelectorAll('#arBossGrid .bcard')) btn.onclick = () => { const k = +btn.dataset.k; if (!ar) return; $g('arBoss').hidden = true; $g('arMenu').hidden = true; ar.menu = false; pad(true);
      ar.walk = false; ar.person.visible = false; ar.hero.visible = true; if (ar.inTower) arTowerToggle(); arEnterArena(k); };
  }
  $g('arBossBtn').onclick = arBossList; $g('arBossClose').onclick = () => $g('arBoss').hidden = true;
  /* ===== 3D fire, jet flames, maps, weapons screen, suit picker ===== */
  let FIRETEX = null;
  function fireTex(T) { if (FIRETEX) return FIRETEX; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); FIRETEX = new T.CanvasTexture(c); return FIRETEX; }
  // a fire made of glowing flame particles that rise, shrink and fade from yellow to red, with smoke on top
  function fireFX(a, size = 1, jet = false) {
    const T = a.THREE, g = new T.Group(); g.parts = []; g.size = size; g.jet = jet;
    for (let i = 0; i < (jet ? 14 : 38); i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: fireTex(T), blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
      sp.life = Math.random(); sp.ox = 0; sp.oz = 0; g.add(sp); g.parts.push(sp); }
    if (!jet) { g.smoke = []; for (let i = 0; i < 10; i++) { const sm = new T.Sprite(new T.SpriteMaterial({ map: fireTex(T), color: '#3f3f46', transparent: true, depthWrite: false, opacity: .3 })); sm.life = Math.random(); sm.seed = i; g.add(sm); g.smoke.push(sm); }
      g.light = new T.PointLight('#f97316', 50, 45 * size); g.light.position.y = 3 * size; g.add(g.light);
      const ember = new T.Mesh(new T.CircleGeometry(2.2 * size, 24), new T.MeshBasicMaterial({ color: '#7c2d12' })); ember.rotation.x = -Math.PI / 2; ember.position.y = .06; g.add(ember); }
    return g;
  }
  function fireTick(g, dt) {
    const z = g.size;
    for (const sp of g.parts) { sp.life += dt * (g.jet ? 3.2 : 1.15); if (sp.life > 1) { sp.life -= 1; sp.ox = (Math.random() - .5) * (g.jet ? .5 : 3) * z; sp.oz = (Math.random() - .5) * (g.jet ? .5 : 3) * z; }
      const L = sp.life;
      if (g.jet) { sp.position.set(sp.ox, -L * 3 * z, sp.oz); const k = (1 - L) * 1.5 * z; sp.scale.set(k, k, 1); sp.material.color.setHSL(.55 - L * .05, 1, .8 - .35 * L); sp.material.opacity = 1 - L; }
      else { sp.position.set(sp.ox * (1 - L * .7), L * 9 * z, sp.oz * (1 - L * .7)); const k = (2.8 - L * 1.9) * z * Math.min(1, L / .12); sp.scale.set(k, k * 1.35, 1); sp.material.color.setHSL(.14 - .13 * L, 1, .62 - .32 * L); sp.material.opacity = (1 - L) * .95; } }
    for (const sm of g.smoke || []) { sm.life += dt * .35; if (sm.life > 1) sm.life -= 1; sm.position.set(Math.sin(sm.life * 6 + sm.seed) * z, (8 + sm.life * 10) * z, 0); const k = (2 + sm.life * 4) * z; sm.scale.set(k, k, 1); sm.material.opacity = .28 * (1 - sm.life); }
    if (g.light) g.light.intensity = 40 + Math.random() * 35;
  }
  // city maps
  const MAPS = [['🌇 Sunset City', '#f8b886', '#374151', 2.2, '#ffd6a5', 1.1, .6], ['🌃 Night City', '#0b1026', '#1e293b', .35, '#93c5fd', .45, 2.2],
    ['❄️ Snow City', '#dbeafe', '#f1f5f9', 1.5, '#ffffff', 1.3, .5], ['🏜️ Desert City', '#fcd34d', '#c8a165', 2.6, '#fff1c1', 1.1, .4]];
  function arApplyMap(a) { const T = a.THREE, m = MAPS[a.d.map || 0]; a.sc.background = new T.Color(m[1]); a.sc.fog = new T.Fog(m[1], 200, 700); a.ground.material.color.set(m[2]);
    a.sun.intensity = m[3]; a.sun.color.set(m[4]); a.hemi.intensity = m[5]; a.winMat.emissiveIntensity = m[6]; }
  function suitOK(d, i) { return i <= TOP ? d.xp >= SUITS[i][1] : i === BJ ? !!d.titan : !!d.nano; }
  const SUITPIC = i => `suits/mk${String((i === NANO ? 9 : i === BJ ? 1 : i) + 1).padStart(2, '0')}_front.png`;
  function arPicker() { const a = ar, cur = suitOf(a.d), box = $g('arPick'); box.innerHTML = '';
    SUITS.forEach((su, i) => { const ok = suitOK(a.d, i), b = document.createElement('button'); b.type = 'button'; b.className = (i === cur ? 'on' : '') + (ok ? '' : ' lock');
      b.innerHTML = `<img src="${SUITPIC(i)}" alt=""><span>${ok ? su[0].replace(/^MK-\d+ /, '') : i <= TOP ? '🔒 ' + su[1] + ' XP' : i === BJ ? '🔒 Boss 20' : '🔒 secret'}</span>`;
      b.title = su[0]; b.onclick = () => { if (!ok) return; a.d.pick = i; setJ('pika-armor', a.d); arSuitLook(); arMenuShow(); }; box.append(b); }); }
  function arWeapons() { const d = arLoad(), from = {}; BOSSES.forEach((b, k) => { if (b[5] >= 0) from[b[5]] = k; }); const eq = bestWeapon(d);
    $g('arWeapGrid').innerHTML = WEAPONS.map((w, i) => { const k = from[i], got = bossBeaten(d, k), r = RARITY[w[1]];
      return `<button type="button" class="bcard${got ? ' done' : ''}" data-w="${i}" ${got ? '' : 'disabled'} style="border-color:${got ? r[1] : '#444'}"><b>${got ? '🗡️' : '🔒'} ${got ? w[0] : '???'}</b>
        <span style="color:${r[1]}">${w[1]} · ×${r[0]} damage</span><small>${got ? w[2] : ''}</small><small>From boss: ${got || bossOpen(d, k) ? BOSSES[k][1] : '???'}</small><i>${got ? (i === eq ? '✅ EQUIPPED' : 'Click to equip') : 'Beat the boss to unlock'}</i></button>`; }).join('');
    $g('arWeap').hidden = false;
    for (const b of document.querySelectorAll('#arWeapGrid .bcard')) b.onclick = () => { const dd = arLoad(); dd.weap = +b.dataset.w; setJ('pika-armor', dd); if (ar) ar.d.weap = dd.weap; arWeapons(); }; }
  $g('arWeapBtn').onclick = arWeapons; $g('arWeapClose').onclick = () => $g('arWeap').hidden = true;
  $g('arMapBtn').onclick = () => { if (!ar) return; ar.d.map = ((ar.d.map || 0) + 1) % MAPS.length; setJ('pika-armor', ar.d); arApplyMap(ar); arMenuShow(); };
  // themed ground and props around each boss arena
  function arArenaDeco(a, key) {
    const T = a.THREE, th = THEME[key]; if (a.deco) a.sc.remove(a.deco); const g = new T.Group(); a.deco = g; g.tick = () => {};
    const add = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
    const ring = (n, r0, r1, f) => { for (let i = 0; i < n; i++) { const an = Math.random() * 6.28, r = r0 + Math.random() * (r1 - r0); f(Math.cos(an) * r, Math.sin(an) * r, i); } };
    const sea = (col, emi) => { const m = add(new T.CircleGeometry(900, 48), new T.MeshStandardMaterial({ color: col, emissive: emi || '#000', emissiveIntensity: emi ? .8 : 0, roughness: .3, metalness: .2 }), 0, -9, 0); m.rotation.x = -Math.PI / 2; m.castShadow = false; m.receiveShadow = true; return m; };
    const stars = () => { const v = []; for (let i = 0; i < 1500; i++) { const u = Math.random() * 6.28, w = Math.acos(2 * Math.random() - 1), r = 700; v.push(r * Math.sin(w) * Math.cos(u), Math.abs(r * Math.cos(w)), r * Math.sin(w) * Math.sin(u)); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.add(new T.Points(geo, new T.PointsMaterial({ color: '#fff', size: 2, fog: false }))); };
    const rocks = col => ring(22, 190, 420, (x, z) => { const r = add(new T.DodecahedronGeometry(6 + Math.random() * 14), a.M(col, { roughness: .9 }), x, -4 + Math.random() * 30, z); r.rotation.set(Math.random(), Math.random(), 0); });
    if (key === 'lava') { const l = sea('#f97316', '#ea580c'); rocks('#1c1917'); g.tick = t => { l.material.emissiveIntensity = .6 + Math.sin(t * 2) * .25; }; }
    else if (key === 'ice') { sea('#e0f2fe'); ring(40, 175, 420, (x, z) => { const c = add(new T.ConeGeometry(4 + Math.random() * 6, 20 + Math.random() * 50, 6), new T.MeshPhysicalMaterial({ color: '#bae6fd', roughness: .05, transmission: .4, transparent: true, opacity: .85 }), x, 10, z); c.position.y = c.geometry.parameters.height / 2 - 9; }); }
    else if (key === 'ocean') { const w = sea('#0369a1'); w.material.transparent = true; w.material.opacity = .9; ring(12, 220, 420, (x, z) => add(new T.CylinderGeometry(3, 6, 30, 8), a.M('#334155'), x, 0, z)); g.tick = t => { w.position.y = -9 + Math.sin(t * 1.3) * 1.5; }; }
    else if (key === 'void' || key === 'cosmic' || key === 'shadow') { stars(); rocks(key === 'cosmic' ? '#4c1d95' : '#18181b'); if (key === 'cosmic') { const pl = add(new T.SphereGeometry(80, 32, 24), a.M('#7c3aed', { emissive: '#4c1d95', emissiveIntensity: .4 }), -300, 160, 420); pl.castShadow = false; }
      const bh = key === 'void' ? add(new T.TorusGeometry(60, 8, 16, 64), new T.MeshBasicMaterial({ color: th[3] }), 0, 140, 420) : null; if (bh) g.tick = t => { bh.rotation.z = t * .3; }; }
    else if (key === 'grave') { sea('#1a2e05'); ring(40, 165, 330, (x, z) => { const t = add(new T.BoxGeometry(5, 8, 1.5), a.M('#57534e'), x, -5, z); t.lookAt(0, -5, 0); });
      ring(14, 200, 380, (x, z) => { const tr = add(new T.CylinderGeometry(1, 2, 30, 6), a.M('#292524'), x, 6, z); tr.rotation.z = (Math.random() - .5) * .4; }); }
    else if (key === 'gold' || key === 'time') { sea(key === 'gold' ? '#78350f' : '#422006'); ring(16, 180, 260, (x, z) => add(new T.CylinderGeometry(5, 5, 70, 12), a.M('#d4a017', { metalness: .9, roughness: .3 }), x, 26, z));
      if (key === 'time') { const clk = add(new T.TorusGeometry(110, 4, 12, 64), new T.MeshBasicMaterial({ color: '#fbbf24' }), 0, 120, 380), hand = add(new T.BoxGeometry(4, 90, 2), new T.MeshBasicMaterial({ color: '#fbbf24' }), 0, 120, 380); g.tick = t => { hand.rotation.z = -t; clk.rotation.z = t * .1; }; } }
    else if (key === 'tech') { sea('#020617'); const gh = new T.GridHelper(1600, 80, '#22c55e', '#14532d'); gh.position.y = -8.5; g.add(gh); ring(20, 180, 400, (x, z) => add(new T.BoxGeometry(14, 14 + Math.random() * 60, 14), a.M('#0f172a', { emissive: '#22c55e', emissiveIntensity: .25 }), x, 10, z)); }
    else if (key === 'storm') { sea('#1e293b'); rocks('#334155'); const bolt = add(new T.BoxGeometry(2, 300, 2), new T.MeshBasicMaterial({ color: '#fde047' }), 200, 140, 200); g.tick = t => { bolt.visible = Math.random() < .04; bolt.position.x = Math.sin(t * 3) * 300; }; }
    else if (key === 'nuke') { sea('#365314', '#3f6212'); rocks('#1f2937'); }
    else if (key === 'magic') { sea('#14532d'); ring(10, 200, 300, (x, z) => { const r = add(new T.TorusGeometry(16, 1.5, 8, 40), new T.MeshBasicMaterial({ color: '#eab308' }), x, 40, z); r.lookAt(0, 40, 0); }); g.tick = t => g.children.forEach(m => m.geometry.type === 'TorusGeometry' && (m.rotation.z = t)); }
    else { sea(th[2]); rocks('#44403c'); }
    a.sc.add(g);
  }
  /* ===== Magic weapon blast, and the inside of the Hero Tower ===== */
  function arMagic() {
    const a = ar; if (!a || a.menu || a.walk) return; const T = a.THREE, w = bestWeapon(a.d);
    if (w == null) { a.msg = '🗡️ You have no magic weapon yet. Beat bosses in the ⚔️ Boss Arena!'; a.msgT = 2.5; return; }
    if ((a.magCd || 0) > 0) { a.msg = `✨ Magic weapon recharging… ${Math.ceil(a.magCd)}s`; a.msgT = 1.2; return; }
    const [name, rar, abil] = WEAPONS[w], col = RARITY[rar][1]; a.magCd = 8;
    // an expanding ring and sphere of magic that hits everything nearby
    const ringM = new T.Mesh(new T.TorusGeometry(1, .5, 10, 48), new T.MeshBasicMaterial({ color: col, transparent: true })), ball = new T.Mesh(new T.SphereGeometry(1, 24, 16), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .35 }));
    ringM.rotation.x = Math.PI / 2; [ringM, ball].forEach(m => { m.position.set(a.x, a.y + 3, a.z); a.sc.add(m); }); const L = new T.PointLight(col, 300, 200); L.position.set(a.x, a.y + 3, a.z); a.sc.add(L);
    a.magFx = { ringM, ball, L, t: 0 };
    const lv = suitOf(a.d), targets = [...a.items.filter(i => i.type !== 'cat'), ...(a.boss ? [a.boss] : [])];
    for (const o of targets) if (Math.hypot(o.x - a.x, o.y - a.y, o.z - a.z) < 130) arHit(o, DMG[lv] * 6);
    if (['Omniforge', 'Genesis Orb', 'Infinity Prism'].includes(name)) a.hp = HP[lv];
    if (['Chronos Scepter', 'Frostbite', 'Omniforge'].includes(name)) { (a.borbs || []).forEach(o => a.sc.remove(o.m)); a.borbs = []; }
    a.msg = `✨ ${name}: ${abil}!${['Omniforge', 'Genesis Orb', 'Infinity Prism'].includes(name) ? ' (suit fully repaired)' : ''}`; a.msgT = 2.5;
  }
  function arMagicTick(a, dt) {
    a.magCd = Math.max(0, (a.magCd || 0) - dt); const f = a.magFx; if (f) { f.t += dt; const r = 1 + f.t * 160; f.ringM.scale.setScalar(r); f.ball.scale.setScalar(r * .7); f.ringM.material.opacity = Math.max(0, 1 - f.t * 1.4); f.ball.material.opacity = Math.max(0, .35 - f.t * .5); f.L.intensity = Math.max(0, 300 - f.t * 450);
      if (f.t > .8) { [f.ringM, f.ball, f.L].forEach(m => a.sc.remove(m)); a.magFx = null; } }
    const b = $g('arMagicBtn'); b.textContent = a.magCd > 0 ? `✨ Recharging… ${Math.ceil(a.magCd)}s` : `✨ Use magic weapon (G)${bestWeapon(a.d) != null ? ' · ' + WEAPONS[bestWeapon(a.d)][0] : ''}`; b.disabled = a.magCd > 0;
    const tw = a.blds.find(t => t.tower), near = !a.inArena && !a.inTower && tw && Math.hypot(a.x - (tw.x + tw.w / 2), a.z - (tw.z + tw.w / 2)) < 40 && a.y < 25;
    const tb = $g('arTowerBtn'); tb.hidden = !(near || a.inTower); tb.textContent = a.inTower ? '🚪 Leave Hero Tower' : '🏢 Enter Hero Tower';
  }
  function arTowerBuild(a) {
    const T = a.THREE, g = new T.Group(), M = a.M, add = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m; };
    add(new T.BoxGeometry(130, 1, 130), M('#1e293b', { metalness: .6, roughness: .25 }), 0, -.5, 0);
    const walls = M('#0f172a', { metalness: .5, roughness: .4, side: T.BackSide }); add(new T.BoxGeometry(130, 46, 130), walls, 0, 22.5, 0);
    for (let r = 12; r <= 48; r += 12) { const ring = add(new T.RingGeometry(r, r + .5, 64), new T.MeshBasicMaterial({ color: '#eab308' }), 0, .05, 0); ring.rotation.x = -Math.PI / 2; }
    const logo = add(new T.CircleGeometry(8, 6), new T.MeshBasicMaterial({ color: '#facc15' }), 0, .08, 0); logo.rotation.x = -Math.PI / 2;
    for (let i = 0; i < 8; i++) { const lamp = new T.PointLight('#fde68a', 60, 70); lamp.position.set(Math.cos(i * .785) * 45, 38, Math.sin(i * .785) * 45); g.add(lamp); add(new T.SphereGeometry(1.2, 12, 8), new T.MeshBasicMaterial({ color: '#fef3c7' }), lamp.position.x, 40, lamp.position.z); }
    // your Project Aegis poster on the back wall
    const tex = new T.TextureLoader().load('aegis.jpg'); tex.colorSpace = T.SRGBColorSpace; add(new T.PlaneGeometry(80, 45), new T.MeshBasicMaterial({ map: tex }), 0, 24, 64.4).rotation.y = Math.PI;
    // a hall of armor: every suit on a glowing pedestal (locked ones are dark)
    g.cases = []; SUITS.forEach((su, i) => { const an = Math.PI * .15 + i / (SUITS.length - 1) * Math.PI * .7, x = Math.cos(an) * 52, z = -Math.sin(an) * 52 + 10;
      add(new T.CylinderGeometry(3.4, 3.8, 1.6, 24), M('#334155', { metalness: .8, roughness: .3 }), x, .8, z); const ring = add(new T.TorusGeometry(3.4, .15, 8, 32), new T.MeshBasicMaterial({ color: su[2] }), x, 1.7, z); ring.rotation.x = Math.PI / 2;
      const t = new T.TextureLoader().load(SUITPIC(i)); t.colorSpace = T.SRGBColorSpace; const sp = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, alphaTest: .05 })); sp.scale.set(4, 8, 1); sp.position.set(x, 5.8, z); g.add(sp); g.cases.push({ sp, i });
      const c = document.createElement('canvas'); c.width = 256; c.height = 48; const cx2 = c.getContext('2d'); cx2.font = 'bold 26px system-ui'; cx2.textAlign = 'center'; cx2.fillStyle = '#fff'; cx2.fillText(su[0].replace(/^MK-\d+ /, ''), 128, 34);
      const lab = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthTest: false })); lab.scale.set(6, 1.1, 1); lab.position.set(x, 10.6, z); g.add(lab); });
    // hero team poster on the right wall
    { const ht = new T.TextureLoader().load('heroes.jpg'); ht.colorSpace = T.SRGBColorSpace; const hp = add(new T.PlaneGeometry(64, 36), new T.MeshBasicMaterial({ map: ht }), -64.4, 22, 0); hp.rotation.y = Math.PI / 2; }
    // weapon trophy wall on the left
    g.trophy = new T.Mesh(new T.PlaneGeometry(60, 30), new T.MeshBasicMaterial({ transparent: true })); g.trophy.position.set(64.4, 22, 0); g.trophy.rotation.y = -Math.PI / 2; g.add(g.trophy);
    a.sc.add(g); a.towerG = g;
  }
  function arTowerFill(a) {
    const T = a.THREE, g = a.towerG; g.cases.forEach(({ sp, i }) => sp.material.color.set(suitOK(a.d, i) ? '#ffffff' : '#1f2937'));
    const c = document.createElement('canvas'); c.width = 1200; c.height = 600; const x = c.getContext('2d'); x.fillStyle = 'rgba(15,23,42,.92)'; x.fillRect(0, 0, 1200, 600); x.strokeStyle = '#eab308'; x.lineWidth = 8; x.strokeRect(4, 4, 1192, 592);
    x.fillStyle = '#fde68a'; x.font = 'bold 56px system-ui'; x.textAlign = 'center'; x.fillText('🗡️ TROPHY WALL', 600, 80); x.font = 'bold 30px system-ui'; x.textAlign = 'left';
    const got = WEAPONS.map((w, i) => [w, i]).filter(([, i]) => BOSSES.some((b, k) => b[5] === i && bossBeaten(a.d, k)));
    if (!got.length) { x.fillStyle = '#cbd5e1'; x.fillText('Beat bosses in the ⚔️ Boss Arena to fill this wall!', 140, 300); }
    got.forEach(([w], n) => { x.fillStyle = RARITY[w[1]][1]; x.fillText(`${w[0]} · ${w[1]}`, 60 + (n % 2) * 580, 150 + Math.floor(n / 2) * 42); });
    g.trophy.material.map = new T.CanvasTexture(c); g.trophy.material.needsUpdate = true;
  }
  function arTowerToggle() {
    const a = ar; if (!a) return; const T = a.THREE;
    if (!a.inTower) { if (!a.towerG) arTowerBuild(a); [...a.items].forEach(arKill); a.inTower = true; a.city.visible = false; a.ground.visible = false; a.towerG.visible = true; arTowerFill(a);
      a.sc.background = new T.Color('#020617'); a.sc.fog = new T.Fog('#020617', 120, 300); a.x = 0; a.z = -50; a.y = 3; a.yaw = 0; a.hp = HP[suitOf(a.d)]; a.cam.position.set(0, 12, -72);
      a.msg = '🏢 Welcome to the HERO TOWER! Your armor hall, your poster and your trophy wall. (Suit repaired)'; a.msgT = 5; }
    else { a.inTower = false; a.towerG.visible = false; a.city.visible = true; a.ground.visible = true; arApplyMap(a); const tw = a.blds.find(t => t.tower); a.x = tw.x - 20; a.z = tw.z - 20; a.y = 6; a.yaw = Math.PI / 4;
      a.cam.position.set(a.x - 16, 15, a.z - 16); for (let k = 0; k < 8; k++) arSpawn(); a.msg = '🚪 Back in Hero City!'; a.msgT = 2; }
  }
  $g('arMagicBtn').onclick = arMagic; $g('arTowerBtn').onclick = arTowerToggle;
  addEventListener('keydown', e => { if (ar && (e.key === 'g' || e.key === 'G') && !e.repeat) arMagic(); });
  /* ===== FREE ROAM (Phase 1 prototype): third-person controller, physics, flight, climbing, grapple and web swinging ===== */
  // move: 'fly' can fly, 'swing' web swing, 'grapple' grapple line, 'climb' climbs walls; q = special ability (or null = not built yet)
  const FR = [
    { n: 'MK-10 Crimson Ascendant', pic: 'suits/mk10_back.png', run: 15, fly: 70, move: ['fly'], q: 'Energy burst' },
    { n: 'Stormforged', pic: 'heroes/stormforged.png', run: 13, fly: 50, move: ['fly'], q: 'Thunder slam' },
    { n: 'Liberty Vanguard', pic: 'heroes/liberty.png', run: 17, jump: 20, move: ['climb'], q: null },
    { n: 'Night Cipher', pic: 'heroes/nightcipher.png', run: 16, move: ['climb', 'grapple'], q: 'Stealth camouflage' },
    { n: 'Phantom Arrow', pic: 'heroes/phantom.png', run: 15, move: ['grapple'], q: null },
    { n: 'Obsidian Lynx', pic: 'heroes/lynx.png', run: 24, jump: 22, move: ['climb'], q: 'Pounce dash' },
    { n: 'Micron', pic: 'heroes/micron.png', run: 14, move: [], q: 'Shrink / grow' },
    { n: 'Vespara', pic: 'heroes/vespara.png', run: 13, fly: 45, move: ['fly'], q: null },
    { n: 'Astral Weaver', pic: 'heroes/astral.png', run: 12, fly: 35, move: ['fly'], q: 'Blink teleport' },
    { n: 'Silk Runner', pic: 'heroes/silk.png', run: 17, jump: 19, move: ['swing', 'climb'], q: null },
    { n: 'Sky Talon', pic: 'heroes/skytalon.png', run: 14, fly: 60, move: ['fly'], q: null },
    { n: 'Bastion', pic: 'heroes/bastion.png', run: 11, fly: 38, move: ['fly'], q: 'Jet stomp' }];
  const frTex = {};
  function frStart() {
    const a = ar; if (!a) return; const T = a.THREE; $g('arMenu').hidden = true; a.menu = false; a.walk = false; a.fr = true; pad(true);
    a.person.visible = false; a.hero.visible = false; if (a.sprite) a.sprite.visible = false; (a.allies || []).forEach(h => h.obj.visible = false);
    const tw = a.blds.find(t => t.tower); a.p = { x: tw.x - 9, y: 0, z: tw.z - 9, vx: 0, vy: 0, vz: 0, ground: true, mode: 'walk', scale: 1 };
    a.fh = a.fh || 0; a.camYaw = Math.PI / 4; a.camPitch = .25; a.camDist = 14; a.lastSpace = 0;
    if (!a.frSprite) { a.frSprite = new T.Sprite(new T.SpriteMaterial({ transparent: true, alphaTest: .05 })); a.sc.add(a.frSprite);
      a.web = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]), new T.LineBasicMaterial({ color: '#f8fafc' })); a.sc.add(a.web); }
    frSetHero(a, a.fh); frCombatInit(a); lifeInit(a); a.life.g.visible = true; a.msg = '🕹️ FREE ROAM · click the game to look around with the mouse · Tab = switch hero'; a.msgT = 6;
  }
  function frSetHero(a, i) {
    const T = a.THREE, h = FR[i]; a.fh = i; a.p.scale = 1; a.p.mode = a.p.ground ? 'walk' : 'fall'; a.stealth = false;
    if (!frTex[h.pic]) { const t = new T.TextureLoader().load(h.pic); t.colorSpace = T.SRGBColorSpace; frTex[h.pic] = t; }
    a.frSprite.material.map = frTex[h.pic]; a.frSprite.material.needsUpdate = true; if (a.en) frHeroStats(a); a.deployT = h.armor ? .9 : 0; if (h.armor) { a.msg = `🔺 ${h.n} deployed!`; } a.msg = `🦸 Now playing: ${h.n}`; a.msgT = 2;
  }
  // first point along a ray that is inside a building (webs and grapples only stick to real buildings)
  function frRayBuilding(a, o, d, max) { for (let t = 3; t < max; t += 1.5) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; if (y < 0) return null;
      const b = a.blds.find(b => x > b.x && x < b.x + b.w && z > b.z && z < b.z + b.w && y < b.h); if (b) return { x, y, z }; } return null; }
  function frLoop(a, dt) {
    const T = a.THREE, P = a.p, H = FR[a.fh], K = k => keys[k], can = m => H.move.includes(m), sc = P.scale;
    // camera-relative input
    const fwd = { x: Math.sin(a.camYaw), z: Math.cos(a.camYaw) }, right = { x: Math.cos(a.camYaw), z: -Math.sin(a.camYaw) };
    const ix = (K('d') || K('ArrowRight') ? -1 : 0) + (K('a') || K('ArrowLeft') ? 1 : 0), iz = (K('w') || K('ArrowUp') ? 1 : 0) - (K('s') || K('ArrowDown') ? 1 : 0);
    let mx = fwd.x * iz + right.x * ix, mz = fwd.z * iz + right.z * ix; const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml; const moving = iz || ix;
    const sprint = K('Shift') && (a.sta ?? 100) > 1, px = P.x, py = P.y, pz = P.z;
    // web swing / grapple (hold E)
    if (K('e') && !a.eHeld && (can('swing') || can('grapple'))) { a.eHeld = true; const o = { x: P.x, y: P.y + 4 * sc, z: P.z }, R = can('swing') ? 110 : 130;
      // try forward-up first, then flatter, then to the left and right: webs only attach to real buildings
      const tries = [[0, .55], [0, .3], [0, .8], [.6, .45], [-.6, .45], [1.1, .4], [-1.1, .4]]; let hit = null;
      for (const [turn, up] of tries) { const yaw = a.camYaw + turn, d = new T.Vector3(Math.sin(yaw), up, Math.cos(yaw)).normalize(); hit = frRayBuilding(a, o, d, R); if (hit) break; }
      if (hit) { a.anchor = hit; a.rope = Math.hypot(hit.x - P.x, hit.y - P.y - 4, hit.z - P.z); P.mode = can('swing') ? 'swing' : 'zip'; P.ground = false; } else { a.msg = '🕸️ Nothing to attach to: aim at a building!'; a.msgT = 1.2; } }
    if (!K('e')) { a.eHeld = false; if (P.mode === 'swing') { P.mode = 'fall'; a.anchor = null; } }
    if (P.mode === 'fly') {
      const sp = H.fly * (sprint ? 1.8 : 1) * sc; const up = (K(' ') ? 1 : 0) - (K('Control') ? 1 : 0);
      const tvx = mx * sp, tvz = mz * sp, tvy = up * sp * .6 + (iz ? Math.sin(-a.camPitch + .25) * sp * iz * .5 : 0);
      P.vx += (tvx - P.vx) * Math.min(1, dt * 3); P.vy += (tvy - P.vy) * Math.min(1, dt * 3); P.vz += (tvz - P.vz) * Math.min(1, dt * 3);
    } else if (P.mode === 'swing') {
      P.vy -= 40 * dt; P.vx += mx * 14 * dt; P.vz += mz * 14 * dt;   // gravity plus a little steering
    } else if (P.mode === 'zip') {
      const dx = a.anchor.x - P.x, dy = a.anchor.y - P.y, dz = a.anchor.z - P.z, d = Math.hypot(dx, dy, dz); P.vx = dx / d * 70; P.vy = dy / d * 70; P.vz = dz / d * 70;
      if (d < 4) { P.mode = 'fall'; P.vy = 14; P.vx *= .2; P.vz *= .2; a.anchor = null; }
    } else {
      const sp = H.run * (sprint ? 1.7 : 1) * (sc < 1 ? .6 : sc > 1 ? 1.4 : 1); const acc = P.ground ? 10 : 2.5;
      P.vx += (mx * sp * (moving ? 1 : 0) - P.vx) * Math.min(1, dt * acc); P.vz += (mz * sp * (moving ? 1 : 0) - P.vz) * Math.min(1, dt * acc);
      P.vy -= 40 * dt; if (P.vy < -70) P.vy = -70;
    }
    P.x += P.vx * dt; P.y += P.vy * dt; P.z += P.vz * dt;
    // rope constraint: you swing like a pendulum around the web anchor
    if (P.mode === 'swing') { const dx = P.x - a.anchor.x, dy = P.y + 4 - a.anchor.y, dz = P.z - a.anchor.z, d = Math.hypot(dx, dy, dz);
      if (d > a.rope) { const nx = dx / d, ny = dy / d, nz = dz / d; P.x = a.anchor.x + nx * a.rope; P.y = a.anchor.y + ny * a.rope - 4; P.z = a.anchor.z + nz * a.rope; const vr = P.vx * nx + P.vy * ny + P.vz * nz; if (vr > 0) { P.vx -= vr * nx; P.vy -= vr * ny; P.vz -= vr * nz; } } }
    // collisions: land on rooftops, never pass through walls, climb if you can
    P.ground = false; a.climbing = false;
    for (const b of a.blds) { if (P.x > b.x - .8 && P.x < b.x + b.w + .8 && P.z > b.z - .8 && P.z < b.z + b.w + .8) {
      if (py >= b.h - .05 && P.y <= b.h) { P.y = b.h; if (P.vy < 0) { if (P.vy < -45 && H.n === 'Bastion') { a.msg = '💥 HEAVY LANDING!'; a.msgT = 1; } P.vy = 0; } P.ground = true; }
      else if (P.y < b.h) { // hit a wall
        const inX = px > b.x - .8 && px < b.x + b.w + .8, inZ = pz > b.z - .8 && pz < b.z + b.w + .8; if (!inX) { P.x = px; P.vx = 0; } if (!inZ) { P.z = pz; P.vz = 0; } if (inX && inZ) { P.x = px; P.z = pz; }
        if (can('climb') && iz > 0 && P.mode !== 'fly') { a.climbing = true; P.vy = 14; P.y = Math.min(b.h, py + 14 * dt); } } } }
    // ground height (city, ocean floor, island, mountain), the bridge deck, and swimming
    const gy = groundAt(a, P.x, P.z); a.inWater = P.z < WATER_Z() && P.y < 0 && gy < -1;
    if (a.inWater && P.mode !== 'fly') { P.vy += 34 * dt; P.vy *= 1 - dt * 2; P.vx *= 1 - dt * 1.5; P.vz *= 1 - dt * 1.5; if (K(' ')) P.vy += 55 * dt; if (K('Control')) P.vy -= 40 * dt; }
    for (const pl of a.plats || []) if (P.x > pl.x0 && P.x < pl.x1 && P.z > pl.z0 && P.z < pl.z1 && py >= pl.h - .05 && P.y <= pl.h) { P.y = pl.h; if (P.vy < 0) P.vy = 0; P.ground = true; }
    if (P.y <= gy) { P.y = gy; if (P.vy < 0) P.vy = 0; P.ground = true; }
    if (P.ground && P.mode !== 'fly') { if (P.mode === 'fall' || P.mode === 'swing' || P.mode === 'zip') P.mode = 'walk'; a.anchor = null; }
    if (!P.ground && P.mode === 'walk') P.mode = 'fall';
    P.x = Math.max(-a.half - 320, Math.min(a.half + 320, P.x)); P.z = Math.max(-900, Math.min(a.half + 200, P.z)); P.y = Math.min(P.y, 1100);
    frCombatTick(a, dt); lifeTick(a, dt); a.qcd = Math.max(0, (a.qcd || 0) - dt); frArmorTick(a, dt);
    // the player picture: leans with speed, bobs while running, squashes on landing
    const spd = Math.hypot(P.vx, P.vz), img = a.frSprite.material.map && a.frSprite.material.map.image, h = 7.5 * sc, w = img && img.width ? h * img.width / img.height : h * .5;
    const bob = P.ground && spd > 1 ? Math.abs(Math.sin(a.t * spd * .5)) * .35 : 0;
    const grow = a.deployT > 0 ? Math.max(.05, 1 - a.deployT / .9) : 1; a.frSprite.scale.set(w, h * grow, 1); a.frSprite.position.set(P.x, P.y + h * grow / 2 + bob, P.z); a.frSprite.material.rotation = Math.max(-.35, Math.min(.35, (P.vx * right.x + P.vz * right.z) * -.01 * (P.mode === 'fly' || P.mode === 'swing' ? 2 : 1)));
    a.frSprite.material.opacity = a.stealth ? .25 : 1; a.frSprite.visible = !(a.camDist < 2);
    // web line
    a.web.visible = !!a.anchor; if (a.anchor) a.web.geometry.setFromPoints([new T.Vector3(P.x, P.y + 5 * sc, P.z), new T.Vector3(a.anchor.x, a.anchor.y, a.anchor.z)]);
    // world: fires keep burning, drones hover
    for (const it of a.items) { if (it.type === 'fire') fireTick(it.obj, dt); if (it.type === 'drone') it.obj.rotors.forEach(r => r.rotation.y += 30 * dt);
      if (it.type === 'cat' && Math.hypot(it.x - P.x, it.y - P.y - 3, it.z - P.z) < 6) { arKill(it); arXp(15, '🙋 Civilian rescued'); arSpawn(); break; } }
    // camera orbits behind you (mouse), pulls in if a building is in the way
    const cd = a.camDist, cy = Math.cos(a.camPitch), want = new T.Vector3(P.x - Math.sin(a.camYaw) * cd * cy, P.y + 4 * sc + Math.sin(a.camPitch) * cd, P.z - Math.cos(a.camYaw) * cd * cy);
    for (let k = 1; k > .1; k -= .1) { const v = new T.Vector3(P.x + (want.x - P.x) * k, P.y + 4 * sc + (want.y - P.y - 4 * sc) * k, P.z + (want.z - P.z) * k); if (!a.blds.some(b => v.x > b.x && v.x < b.x + b.w && v.z > b.z && v.z < b.z + b.w && v.y < b.h)) { want.copy(v); break; } }
    a.cam.position.lerp(want, cd < 2 ? 1 : .25); a.cam.lookAt(P.x + Math.sin(a.camYaw) * 10, P.y + 4 * sc + (cd < 2 ? -Math.sin(a.camPitch) * 10 : 1), P.z + Math.cos(a.camYaw) * 10);
    a.cam.fov = 65 + Math.min(20, Math.hypot(P.vx, P.vy, P.vz) * .15); a.cam.updateProjectionMatrix(); a.rd.render(a.sc, a.cam);
    // HUD
    cx.clearRect(0, 0, W, H_()); if (a.inWater) { cx.fillStyle = 'rgba(8,80,120,.38)'; cx.fillRect(0, 0, W, H_()); } a.msgT -= dt; cx.strokeStyle = '#e0f2fe'; cx.lineWidth = 2; cx.beginPath(); cx.arc(W / 2, H_() / 2, 6, 0, 7); cx.stroke();
    cx.fillStyle = 'rgba(2,6,23,.7)'; cx.fillRect(10, H_() - 120, 470, 110); cx.strokeStyle = '#64748b'; cx.strokeRect(10, H_() - 120, 470, 110);
    cx.fillStyle = '#fde68a'; cx.font = 'bold 18px system-ui'; cx.fillText(`🦸 ${H.n}`, 22, H_() - 94); cx.fillStyle = '#e2e8f0'; cx.font = '13px system-ui';
    cx.fillText(`Mode: ${a.climbing ? 'CLIMBING' : P.mode.toUpperCase()} · speed ${Math.round(Math.hypot(P.vx, P.vy, P.vz))} · altitude ${Math.round(P.y)} m${sc !== 1 ? ' · size ×' + sc : ''}${a.stealth ? ' · 👻 STEALTH' : ''}`, 22, H_() - 72);
    const tips = ['WASD move · Mouse look · Space jump · Shift sprint · V camera · Tab choose hero/armor · H HQ'];
    tips.push([can('fly') ? 'Double-tap Space: fly · Ctrl: descend' : '', can('swing') ? 'Hold E: web swing (aim at a building)' : '', can('grapple') ? 'E: grappling line to a building' : '', can('climb') ? 'Run into a wall: climb' : '', 'LMB attack · F heavy · RMB block · C dodge · R ultimate · T team · N time of day · K weather', `Q: ${H.q || '(not built yet)'}`].filter(Boolean).join(' · '));
    tips.forEach((t, i) => cx.fillText(t, 22, H_() - 48 + i * 20));
    if (a.msgT > 0) { cx.font = 'bold 20px system-ui'; cx.textAlign = 'center'; cx.fillStyle = 'rgba(0,0,0,.6)'; const tw2 = cx.measureText(a.msg).width + 30; cx.fillRect(W / 2 - tw2 / 2, H_() * .14, tw2, 36); cx.fillStyle = '#fde68a'; cx.fillText(a.msg, W / 2, H_() * .14 + 25); cx.textAlign = 'start'; }
    frCombatHud(a); frArmorHud(a);
    $g('gLevel').textContent = '🕹️ Free Roam (prototype)'; $g('gScore').textContent = `XP ${a.d.xp}`; $g('gLives').textContent = '';
  }
  const H_ = () => H;
  function frAttack(a) { const T = a.THREE, P = a.p, f = new T.Vector3(Math.sin(a.camYaw), -Math.sin(a.camPitch) * .4, Math.cos(a.camYaw)).normalize();
    const tgt = a.items.filter(i => i.type !== 'cat').map(o => { const v = new T.Vector3(o.x - P.x, o.y - P.y - 4, o.z - P.z), d = v.length(); return { o, d, dot: v.normalize().dot(f) }; }).filter(q => q.dot > .9 && q.d < 160).sort((u, v) => u.d - v.d)[0];
    const end = tgt ? new T.Vector3(tgt.o.x, tgt.o.y, tgt.o.z) : new T.Vector3(P.x + f.x * 80, P.y + 4 + f.y * 80, P.z + f.z * 80);
    const L = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(P.x, P.y + 4 * P.scale, P.z), end]), new T.LineBasicMaterial({ color: '#fde047' })); a.sc.add(L); setTimeout(() => a.sc.remove(L), 120);
    if (tgt) arHit(tgt.o, 2); }
  addEventListener('keydown', e => { const a = ar; if (!a || !a.fr) return; const P = a.p, H = FR[a.fh];
    if (e.key === 'Tab') { e.preventDefault(); frPicker(); }
    if (e.key === ' ' && !e.repeat) { e.preventDefault(); const now = performance.now();
      if (H.move.includes('fly') && now - a.lastSpace < 320) { P.mode = P.mode === 'fly' ? 'fall' : 'fly'; a.msg = P.mode === 'fly' ? '🚀 Flight ON (double-tap Space to land)' : '🪂 Flight OFF'; a.msgT = 1.5; }
      else if (P.ground && P.mode !== 'fly') { P.vy = (H.jump || 17) * (P.scale > 1 ? 1.3 : 1); P.ground = false; P.mode = 'fall'; }
      else if (a.climbing) { P.vy = 18; P.vx = -Math.sin(a.camYaw) * 12; P.vz = -Math.cos(a.camYaw) * 12; }
      a.lastSpace = now; }
    if (e.key === 'v' || e.key === 'V') a.camDist = a.camDist > 2 ? 1 : 14;
    if (e.key === 'h' || e.key === 'H') { const tw = a.blds.find(t => t.tower); Object.assign(P, { x: tw.x - 9, y: 0, z: tw.z - 9, vx: 0, vy: 0, vz: 0, mode: 'walk' }); a.anchor = null; a.msg = '🏢 Back at AEGIS HQ (the Hero Tower)'; a.msgT = 2; }
    if ((e.key === 'q' || e.key === 'Q') && !e.repeat && frArmorQ(a)) return;
    if ((e.key === 'q' || e.key === 'Q') && !e.repeat) { const f = { x: Math.sin(a.camYaw), z: Math.cos(a.camYaw) };
      if (H.n === 'Micron') { P.scale = P.scale === 1 ? .3 : P.scale < 1 ? 2.5 : 1; a.msg = P.scale < 1 ? '🐜 SHRUNK!' : P.scale > 1 ? '🗿 GIANT!' : '🧍 Normal size'; a.msgT = 1.5; }
      else if (H.n === 'Astral Weaver') { P.x += f.x * 30; P.z += f.z * 30; a.msg = '🌀 Blink!'; a.msgT = 1; }
      else if (H.n === 'Night Cipher') { a.stealth = !a.stealth; a.msg = a.stealth ? '👻 Stealth camouflage ON' : 'Stealth OFF'; a.msgT = 1.5; }
      else if (H.n === 'Obsidian Lynx') { P.vx = f.x * 80; P.vz = f.z * 80; P.vy = 8; a.msg = '🐾 POUNCE!'; a.msgT = 1; }
      else if (H.n === 'Bastion' || H.n === 'Stormforged') { P.vy = -60; P.mode = 'fall'; a.msg = H.n === 'Bastion' ? '💥 JET STOMP!' : '⚡ THUNDER SLAM!'; a.msgT = 1.2; for (const it of [...a.items]) if (it.type !== 'cat' && Math.hypot(it.x - P.x, it.z - P.z) < 40) arHit(it, 5); }
      else if (H.n === 'MK-10 Crimson Ascendant') { for (const it of [...a.items]) if (it.type !== 'cat' && Math.hypot(it.x - P.x, it.y - P.y, it.z - P.z) < 60) arHit(it, 5); a.msg = '💥 Energy burst!'; a.msgT = 1; }
      else { a.msg = `Q for ${H.n} is not built yet (Phase 2)`; a.msgT = 2; } } });
  addEventListener('mousemove', e => { const a = ar; if (!a || !a.fr || document.pointerLockElement !== cv) return; a.camYaw -= e.movementX * .003; a.camPitch = Math.max(-.6, Math.min(1.2, a.camPitch + e.movementY * .003)); });
  cv.addEventListener('mousedown', e => { const a = ar; if (!a || !a.fr) return; if (document.pointerLockElement !== cv) { cv.requestPointerLock?.(); return; } if (e.button === 0) frPrimary(a); if (e.button === 2) a.block = true; });
  $g('arFreeBtn').onclick = frStart;
  /* ===== FREE ROAM COMBAT (Phase 2): health/energy/stamina, light + heavy attacks, block, dodge, ultimate, team attack, enemy AI, waves and bosses ===== */
  // per hero: [attack type, damage, max health, color]
  const FRC = [['blast', 3, 30, '#7dd3fc'], ['bolt', 4, 34, '#facc15'], ['melee', 3, 32, '#60a5fa'], ['melee', 3, 24, '#a855f7'], ['arrow', 3, 24, '#22c55e'], ['melee', 4, 28, '#f59e0b'],
    ['melee', 2, 22, '#f97316'], ['blast', 2, 22, '#2dd4bf'], ['blast', 3, 26, '#eab308'], ['melee', 3, 26, '#fde68a'], ['blast', 2, 26, '#84cc16'], ['blast', 5, 40, '#fb923c']];
  function frCombatInit(a) { a.en = a.en || []; a.ebolts = a.ebolts || []; a.pshots = a.pshots || []; a.dnums = []; a.wave = a.wave || 0; a.nextWave = 3; a.combo = 0; a.comboT = 0;
    a.energy = 100; a.sta = 100; a.ult = 0; a.team = 0; a.hcd = 0; a.dcd = 0; a.inv = 0; frHeroStats(a); }
  function frHeroStats(a) { a.hpMax = FRC[a.fh][2]; a.php = a.hpMax; }
  function frBot(a) { const T = a.THREE, g = new T.Group(), M = a.M, m1 = M('#27272a', { metalness: .8, roughness: .35 }), red = new T.MeshBasicMaterial({ color: '#ef4444' });
    const add = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
    add(new T.CapsuleGeometry(.9, 1.4, 6, 12), m1, 0, 3.6, 0); add(new T.BoxGeometry(1.1, .9, 1), m1, 0, 5.3, 0); add(new T.BoxGeometry(.9, .2, .1), red, 0, 5.35, .52);
    g.legs = [-1, 1].map(sx => { const p = new T.Group(); p.position.set(sx * .45, 2.4, 0); g.add(p); const l = new T.Mesh(new T.CapsuleGeometry(.3, 1.6, 4, 8), m1); l.position.y = -1.1; p.add(l); return p; });
    g.arms = [-1, 1].map(sx => { const p = new T.Group(); p.position.set(sx * 1.25, 4.4, 0); g.add(p); const l = new T.Mesh(new T.CapsuleGeometry(.25, 1.5, 4, 8), m1); l.position.y = -1; p.add(l); return p; });
    a.sc.add(g); return g; }
  function frSpawnWave(a) {
    const T = a.THREE, P = a.p; a.wave++; const boss = a.wave % 3 === 0, nb = 2 + a.wave, nd = Math.floor(a.wave / 2);
    const spot = () => { for (let i = 0; i < 40; i++) { const an = Math.random() * 6.28, r = 70 + Math.random() * 70, x = P.x + Math.cos(an) * r, z = P.z + Math.sin(an) * r;
      if (!a.blds.some(b => x > b.x - 2 && x < b.x + b.w + 2 && z > b.z - 2 && z < b.z + b.w + 2) && Math.abs(x) < a.half + 100 && z < a.half + 100 && z > WATER_Z() + 10) return [x, z]; } return [P.x + 60, P.z]; };
    for (let i = 0; i < nb; i++) { const [x, z] = spot(); a.en.push({ kind: 'bot', x, y: 0, z, hp: 6 + a.wave * 2, max: 6 + a.wave * 2, cd: 1 + Math.random(), wind: 0, obj: frBot(a), step: Math.random() * 6 }); }
    for (let i = 0; i < nd; i++) { const [x, z] = spot(); const o = arDrone(); o.position.set(x, 20, z); a.sc.add(o); a.en.push({ kind: 'drone', x, y: 18 + Math.random() * 15, z, hp: 5 + a.wave, max: 5 + a.wave, cd: 2 + Math.random() * 2, obj: o }); }
    if (boss) { const k = Math.min(24, Math.floor(a.wave / 3) - 1), m = arBossModel(k); m.g.scale.multiplyScalar(.55); const [x, z] = spot();
      a.en.push({ kind: 'boss', k, name: BOSSES[k][1], x, y: 0, z, hp: 60 + k * 25, max: 60 + k * 25, cd: 2, obj: m.g, off: m.big * 2.2, r: m.big * 2 }); a.msg = `⚠️ BOSS INCOMING: ${BOSSES[k][1]}!`; a.msgT = 4; }
    else { a.msg = `⚔️ WAVE ${a.wave}: ${nb} robots${nd ? ` and ${nd} drones` : ''} attacking!`; a.msgT = 3; }
  }
  function frNum(a, o, txt, col) { a.dnums.push({ x: o.x, y: (o.y || 0) + (o.off || 6), z: o.z, txt, col, t: 0 }); }
  function frEnemyHit(o, dmg) { const a = ar; if (o.hp <= 0) return; o.hp -= dmg; o.flash = .15; frNum(a, o, '-' + Math.round(dmg * 10) / 10, '#fde047'); a.ult = Math.min(100, a.ult + dmg * 2); a.team = Math.min(100, a.team + dmg); a.combo++; a.comboT = 2;
    if (o.hp <= 0) { a.sc.remove(o.obj); a.en.splice(a.en.indexOf(o), 1); const fx = fireFX(a, o.kind === 'boss' ? 2 : .8); fx.position.set(o.x, o.kind === 'drone' ? o.y - 3 : 0, o.z); a.sc.add(fx); a.booms = a.booms || []; a.booms.push({ fx, t: 0 });
      if (o.kind === 'boss') { arXp(300 + o.k * 50, `🏆 ${o.name} defeated!`); a.msgT = 4; } else arXp(o.kind === 'drone' ? 12 : 10, o.kind === 'drone' ? '🤖 Drone destroyed' : '🦾 Robot destroyed'); } }
  function frAim(a) { const T = a.THREE, P = a.p, f = new T.Vector3(Math.sin(a.camYaw) * Math.cos(a.camPitch * .5), -Math.sin(a.camPitch) * .5 + .05, Math.cos(a.camYaw) * Math.cos(a.camPitch * .5)).normalize();
    const t = a.en.map(o => { const v = new T.Vector3(o.x - P.x, (o.y || 0) + (o.off || 3) - P.y - 4, o.z - P.z), d = v.length(); return { o, d, dot: v.normalize().dot(f) }; }).filter(q => q.dot > .88 && q.d < 180).sort((u, v) => u.d - v.d)[0];
    return { f, t: t && t.o }; }
  function frPrimary(a) {
    const T = a.THREE, P = a.p, [type, dmg0, , col] = FRC[a.fh], dmg = dmg0 * (P.scale > 1 ? 3 : P.scale < 1 ? .5 : 1) * (a.stealth ? 2 : 1); if ((a.pcd || 0) > 0) return; a.pcd = type === 'melee' ? .32 : type === 'arrow' ? .45 : .22;
    if (type === 'melee') { const f = { x: Math.sin(a.camYaw), z: Math.cos(a.camYaw) }; P.vx += f.x * 10; P.vz += f.z * 10; a.swing = .18; let hit = 0;
      for (const o of [...a.en]) { const dx = o.x - P.x, dz = o.z - P.z, d = Math.hypot(dx, dz); if (d < 11 * Math.max(1, P.scale) + (o.r || 0) && (dx * f.x + dz * f.z) / (d || 1) > .3 && Math.abs((o.y || 0) - P.y) < 14) { frEnemyHit(o, dmg); hit++; } }
      if (a.stealth && hit) { a.stealth = false; a.msg = '🥷 Silent takedown!'; a.msgT = 1.2; } return; }
    const { f, t } = frAim(a), m = new T.Mesh(type === 'arrow' ? new T.CylinderGeometry(.12, .12, 3, 6) : new T.SphereGeometry(type === 'bolt' ? .9 : .6, 10, 8), new T.MeshBasicMaterial({ color: col }));
    m.position.set(P.x, P.y + 4.5 * P.scale, P.z); if (type === 'arrow') m.lookAt(m.position.clone().add(f)), m.rotateX(Math.PI / 2); a.sc.add(m);
    a.arrowN = (a.arrowN || 0) + 1; a.pshots.push({ m, v: f.clone().multiplyScalar(type === 'arrow' ? 200 : 160), tgt: t, dmg, life: 1.5, boom: type === 'arrow' && a.arrowN % 3 === 0 }); }
  function frHeavy(a) {
    const T = a.THREE, P = a.p, [type, dmg] = FRC[a.fh]; if (a.hcd > 0 || a.energy < 25) { a.msg = a.energy < 25 ? '⚡ Not enough energy for a heavy attack' : '⏳ Heavy attack recharging'; a.msgT = 1; return; }
    a.energy -= 25; a.hcd = 1.5;
    if (type === 'melee' || P.ground) { const ring = new T.Mesh(new T.TorusGeometry(1, .4, 8, 40), new T.MeshBasicMaterial({ color: FRC[a.fh][3], transparent: true })); ring.rotation.x = Math.PI / 2; ring.position.set(P.x, P.y + .5, P.z); a.sc.add(ring); a.rings = a.rings || []; a.rings.push({ m: ring, t: 0 });
      for (const o of [...a.en]) if (Math.hypot(o.x - P.x, o.z - P.z) < 22 && Math.abs((o.y || 0) - P.y) < 16) frEnemyHit(o, dmg * 2.5); a.msg = '💥 HEAVY SLAM!'; a.msgT = .8; }
    else { const { f } = frAim(a), L = new T.Mesh(new T.CylinderGeometry(1, 1, 200, 10, 1, true), new T.MeshBasicMaterial({ color: FRC[a.fh][3], transparent: true, opacity: .7 })), g = new T.Group(); g.add(L); L.rotation.x = Math.PI / 2; L.position.z = 100;
      g.position.set(P.x, P.y + 4, P.z); g.lookAt(P.x + f.x, P.y + 4 + f.y, P.z + f.z); a.sc.add(g); setTimeout(() => a.sc.remove(g), 250);
      for (const o of [...a.en]) { const v = new T.Vector3(o.x - P.x, (o.y || 0) + (o.off || 3) - P.y - 4, o.z - P.z), along = v.dot(f); if (along > 0 && along < 200 && v.sub(f.clone().multiplyScalar(along)).length() < 6 + (o.r || 0)) frEnemyHit(o, dmg * 2.5); } a.msg = '💥 HEAVY BEAM!'; a.msgT = .8; } }
  function frUlt(a) { const P = a.p, T = a.THREE; if (a.ult < 100) { a.msg = `🌟 Ultimate is charging (${Math.round(a.ult)}%)`; a.msgT = 1; return; } a.ult = 0;
    const ring = new T.Mesh(new T.SphereGeometry(1, 24, 16), new T.MeshBasicMaterial({ color: FRC[a.fh][3], transparent: true, opacity: .5 })); ring.position.set(P.x, P.y + 4, P.z); a.sc.add(ring); a.rings = a.rings || []; a.rings.push({ m: ring, t: 0, big: true });
    for (const o of [...a.en]) if (Math.hypot(o.x - P.x, o.z - P.z) < 70) frEnemyHit(o, FRC[a.fh][1] * 8); a.php = Math.min(a.hpMax, a.php + a.hpMax * .3); a.msg = `🌟 ULTIMATE: ${FR[a.fh].n}!`; a.msgT = 2; }
  function frTeam(a) { if (a.team < 100) { a.msg = `🤝 Team attack is charging (${Math.round(a.team)}%)`; a.msgT = 1; return; } if (!a.allies || !a.allies.length) { a.msg = '🤝 Pick teammates in 🦸 Hero team first'; a.msgT = 1.5; return; }
    a.team = 0; const T = a.THREE, tgt = a.en.slice().sort((u, v) => (v.kind === 'boss') - (u.kind === 'boss') || Math.hypot(u.x - a.p.x, u.z - a.p.z) - Math.hypot(v.x - a.p.x, v.z - a.p.z))[0];
    if (!tgt) { a.msg = '🤝 No enemies nearby'; a.msgT = 1; a.team = 100; return; }
    for (const h of a.allies) { const L = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(h.x, h.y + 4, h.z), new T.Vector3(tgt.x, (tgt.y || 0) + (tgt.off || 3), tgt.z)]), new T.LineBasicMaterial({ color: h.al[2] })); a.sc.add(L); setTimeout(() => a.sc.remove(L), 500); }
    frEnemyHit(tgt, 12 + a.allies.length * 6); a.msg = `🤝 TEAM ATTACK! ${a.allies.map(h => h.al[0]).join(' ')} hit ${tgt.name || 'the enemy'} together!`; a.msgT = 2.5; }
  function frHurt(a, dmg, why) { if (a.inv > 0) return; const blocking = a.block && a.energy > 0, lib = FR[a.fh].n === 'Liberty Vanguard'; const d = blocking ? (lib ? 0 : dmg * .25) : dmg;
    if (blocking) { a.energy = Math.max(0, a.energy - 8); if (lib) { a.msg = '🛡️ Shield block!'; a.msgT = .6; } } a.php -= d * ({ 3: .7, 6: .6 }[FR[a.fh].armor] || 1); a.inv = .5; if (d > 0) { a.hurtT = .3; a.msg = why; a.msgT = 1; }
    if (a.php <= 0) { const tw = a.blds.find(t => t.tower); Object.assign(a.p, { x: tw.x - 9, y: 0, z: tw.z - 9, vx: 0, vy: 0, vz: 0, mode: 'walk' }); a.php = a.hpMax; a.energy = 100; a.inv = 2; a.msg = '💔 You were knocked out! Back at AEGIS HQ.'; a.msgT = 3; } }
  function frCombatTick(a, dt) {
    const T = a.THREE, P = a.p, me = new T.Vector3(P.x, P.y + 4, P.z);
    a.energy = Math.min(100, a.energy + dt * 8); a.sta = Math.max(0, Math.min(100, a.sta + (keys['Shift'] && (Math.abs(P.vx) + Math.abs(P.vz) > 2) ? -22 : 15) * dt));
    a.pcd = Math.max(0, (a.pcd || 0) - dt); a.hcd = Math.max(0, a.hcd - dt); a.dcd = Math.max(0, a.dcd - dt); a.inv = Math.max(0, a.inv - dt); a.hurtT = Math.max(0, (a.hurtT || 0) - dt); a.comboT -= dt; if (a.comboT <= 0) a.combo = 0;
    if (a.block) a.energy = Math.max(0, a.energy - dt * 4);
    if (!a.en.length) { a.nextWave -= dt; if (a.nextWave <= 0) { frSpawnWave(a); a.nextWave = 6; } }
    // enemies
    for (const o of a.en) { const dx = P.x - o.x, dz = P.z - o.z, d = Math.hypot(dx, dz) || 1; o.flash = Math.max(0, (o.flash || 0) - dt); if (o.frozen > 0) { o.frozen -= dt; continue; }
      if (o.kind === 'bot') { const sp = d > 5 ? 11 : 0, nx = o.x + dx / d * sp * dt, nz = o.z + dz / d * sp * dt, blocked = (x, z) => a.blds.some(b => x > b.x - 1 && x < b.x + b.w + 1 && z > b.z - 1 && z < b.z + b.w + 1);
        if (!blocked(nx, o.z)) o.x = nx; if (!blocked(o.x, nz)) o.z = nz; o.step += sp * dt * .6; o.obj.legs[0].rotation.x = Math.sin(o.step) * .7; o.obj.legs[1].rotation.x = -Math.sin(o.step) * .7;
        o.obj.position.set(o.x, 0, o.z); o.obj.rotation.y = Math.atan2(dx, dz); o.cd -= dt;
        if (d < 6 && P.y < 8 && o.cd <= 0 && !o.wind) o.wind = .45; if (o.wind) { o.wind -= dt; o.obj.arms.forEach(r => r.rotation.x = -1.8); if (o.wind <= 0) { o.wind = 0; o.cd = 1.3; o.obj.arms.forEach(r => r.rotation.x = 0); if (d < 7 && P.y < 8) frHurt(a, 2, '👊 A robot punched you!'); } } else o.obj.arms.forEach((r, i) => r.rotation.x = Math.sin(o.step + i * 3) * .5); }
      else if (o.kind === 'drone') { if (d > 30) { o.x += dx / d * 16 * dt; o.z += dz / d * 16 * dt; } o.y += (P.y + 14 - o.y) * dt * .5; o.obj.position.set(o.x, o.y, o.z); o.obj.lookAt(P.x, P.y + 4, P.z); o.obj.rotors.forEach(r => r.rotation.y += 30 * dt); o.cd -= dt;
        if (o.cd <= 0 && d < 120) { o.cd = 2.2; const m = new T.Mesh(new T.SphereGeometry(.5, 8, 6), new T.MeshBasicMaterial({ color: '#ef4444' })); m.position.set(o.x, o.y, o.z); a.sc.add(m); a.ebolts.push({ m, v: me.clone().sub(m.position).normalize().multiplyScalar(55), life: 3, dmg: 2 }); } }
      else { const sp = d > 25 ? 8 : 0; o.x += dx / d * sp * dt; o.z += dz / d * sp * dt; o.obj.position.set(o.x, 0, o.z); o.obj.lookAt(P.x, 0, P.z); if (o.obj.cape) o.obj.cape.rotation.x = .15 + Math.sin(a.t * 2) * .12; o.cd -= dt;
        if (o.cd <= 0 && d < 160) { o.cd = 1.4; for (const s of [-.15, 0, .15]) { const m = new T.Mesh(new T.SphereGeometry(1, 10, 8), new T.MeshBasicMaterial({ color: THEME[BOSSES[o.k][3]][3] })); m.position.set(o.x, o.off, o.z); a.sc.add(m);
          a.ebolts.push({ m, v: me.clone().sub(m.position).normalize().applyAxisAngle(new T.Vector3(0, 1, 0), s).multiplyScalar(45), life: 4, dmg: 3 }); } }
        if (d < 12 && P.y < 10 && (o.slam = (o.slam ?? 3) - dt) <= 0) { o.slam = 3; frHurt(a, 4, `💥 ${o.name} slammed the ground!`); } }
      o.obj.visible = !(o.flash > 0 && Math.floor(a.t * 30) % 2); }
    // enemy bolts: dodge them or block
    for (const b of [...a.ebolts]) { b.life -= dt; b.m.position.addScaledVector(b.v, dt); const hit = b.m.position.distanceTo(me) < 3.2 * Math.max(.6, P.scale); if (hit) frHurt(a, b.dmg, '💥 You got hit!'); if (hit || b.life <= 0) { a.sc.remove(b.m); a.ebolts.splice(a.ebolts.indexOf(b), 1); } }
    // your shots
    for (const s of [...a.pshots]) { s.life -= dt; if (s.tgt && a.en.includes(s.tgt)) { const want = new T.Vector3(s.tgt.x, (s.tgt.y || 0) + (s.tgt.off || 3), s.tgt.z).sub(s.m.position).normalize().multiplyScalar(s.v.length()); s.v.lerp(want, .2); }
      s.m.position.addScaledVector(s.v, dt); let hit = null; for (const o of a.en) if (s.m.position.distanceTo(new T.Vector3(o.x, (o.y || 0) + (o.off || 3), o.z)) < 3.5 + (o.r || 0)) { hit = o; break; }
      if (hit) { frEnemyHit(hit, s.dmg); if (s.boom) { for (const o of [...a.en]) if (o !== hit && Math.hypot(o.x - hit.x, o.z - hit.z) < 15) frEnemyHit(o, s.dmg); a.msg = '💥 Explosive arrow!'; a.msgT = .8; } }
      if (hit || s.life <= 0 || a.blds.some(b => s.m.position.x > b.x && s.m.position.x < b.x + b.w && s.m.position.z > b.z && s.m.position.z < b.z + b.w && s.m.position.y < b.h)) { a.sc.remove(s.m); a.pshots.splice(a.pshots.indexOf(s), 1); } }
    for (const r of [...(a.rings || [])]) { r.t += dt; r.m.scale.setScalar(1 + r.t * (r.big ? 140 : 45)); r.m.material.opacity = Math.max(0, 1 - r.t * 2); if (r.t > .5) { a.sc.remove(r.m); a.rings.splice(a.rings.indexOf(r), 1); } }
    for (const b of [...(a.booms || [])]) { b.t += dt; fireTick(b.fx, dt); if (b.t > 1.2) { a.sc.remove(b.fx); a.booms.splice(a.booms.indexOf(b), 1); } }
    // teammates fly with you and fight
    a.x = P.x; a.y = P.y; a.z = P.z; a.yaw = a.camYaw; arSquad(a, dt); (a.allies || []).forEach(h => h.obj.visible = true);
    for (const n of a.dnums) n.t += dt; a.dnums = a.dnums.filter(n => n.t < .9);
  }
  function frCombatHud(a) {
    const T = a.THREE, Hh = H_(), bar = (x, y, w, v, col, lab) => { cx.fillStyle = 'rgba(15,23,42,.85)'; cx.fillRect(x, y, w, 14); cx.fillStyle = col; cx.fillRect(x + 2, y + 2, (w - 4) * Math.max(0, Math.min(1, v)), 10); cx.strokeStyle = '#94a3b8'; cx.strokeRect(x, y, w, 14);
      cx.fillStyle = '#fff'; cx.font = 'bold 11px system-ui'; cx.fillText(lab, x + 6, y + 11); };
    cx.save(); cx.translate(0, -105);
    bar(W - 330, Hh - 130, 310, a.php / a.hpMax, '#ef4444', `❤️ HEALTH ${Math.ceil(a.php)}/${a.hpMax}`); bar(W - 330, Hh - 112, 310, a.energy / 100, '#38bdf8', `⚡ ENERGY ${Math.round(a.energy)}`);
    bar(W - 330, Hh - 94, 310, a.sta / 100, '#22c55e', `🏃 STAMINA ${Math.round(a.sta)}`); bar(W - 330, Hh - 76, 310, a.ult / 100, '#facc15', `🌟 ULTIMATE (R) ${a.ult >= 100 ? 'READY!' : Math.round(a.ult) + '%'}`);
    bar(W - 330, Hh - 58, 310, a.team / 100, '#a855f7', `🤝 TEAM ATTACK (T) ${a.team >= 100 ? 'READY!' : Math.round(a.team) + '%'}`);
    cx.fillStyle = '#e2e8f0'; cx.font = '12px system-ui'; cx.fillText(`F heavy ${a.hcd > 0 ? a.hcd.toFixed(1) + 's' : 'ready'} · C dodge ${a.dcd > 0 ? a.dcd.toFixed(1) + 's' : 'ready'} · Right mouse: block${a.block ? ' 🛡️' : ''}`, W - 330, Hh - 32);
    cx.fillStyle = '#fde68a'; cx.font = 'bold 16px system-ui'; cx.fillText(a.en.length ? `⚔️ WAVE ${a.wave} · ${a.en.length} enemies left` : `Next wave in ${Math.max(0, Math.ceil(a.nextWave))}s`, W - 330, Hh - 140); cx.restore();
    if (a.combo > 1) { cx.font = 'bold 30px system-ui'; cx.fillStyle = '#facc15'; cx.textAlign = 'center'; cx.fillText(`${a.combo} HIT COMBO!`, W / 2, Hh * .3); cx.textAlign = 'start'; }
    if (a.hurtT > 0) { cx.fillStyle = `rgba(239,68,68,${a.hurtT})`; cx.fillRect(0, 0, W, Hh); }
    // enemy health bars and damage numbers
    for (const o of a.en) { const v = new T.Vector3(o.x, (o.y || 0) + (o.off || 3) + (o.kind === 'bot' ? 4 : 4), o.z).project(a.cam); if (v.z > 1) continue; const sx = (v.x + 1) / 2 * W, sy = (1 - v.y) / 2 * Hh, bw = o.kind === 'boss' ? 120 : 46;
      cx.fillStyle = 'rgba(0,0,0,.6)'; cx.fillRect(sx - bw / 2, sy, bw, 6); cx.fillStyle = o.kind === 'boss' ? '#a855f7' : '#ef4444'; cx.fillRect(sx - bw / 2, sy, bw * o.hp / o.max, 6); if (o.kind === 'boss') { cx.fillStyle = '#fff'; cx.font = 'bold 13px system-ui'; cx.textAlign = 'center'; cx.fillText('👑 ' + o.name, sx, sy - 4); cx.textAlign = 'start'; } }
    for (const n of a.dnums) { const v = new T.Vector3(n.x, n.y + n.t * 4, n.z).project(a.cam); if (v.z > 1) continue; cx.globalAlpha = 1 - n.t; cx.fillStyle = n.col; cx.font = 'bold 18px system-ui'; cx.fillText(n.txt, (v.x + 1) / 2 * W, (1 - v.y) / 2 * Hh); cx.globalAlpha = 1; }
  }
  addEventListener('keydown', e => { const a = ar; if (!a || !a.fr || e.repeat) return; const k = e.key.toLowerCase();
    if (k === 'f') frHeavy(a); if (k === 'r') frUlt(a); if (k === 't') frTeam(a);
    if (k === 'c') { if (a.dcd > 0 || a.sta < 25) return; a.sta -= 25; a.dcd = .8; a.inv = .45; const P = a.p, f = { x: Math.sin(a.camYaw), z: Math.cos(a.camYaw) }, sx = (keys['a'] ? 1 : 0) - (keys['d'] ? 1 : 0);
      const dx = sx ? Math.cos(a.camYaw) * sx : f.x, dz = sx ? -Math.sin(a.camYaw) * sx : f.z; P.vx = dx * 60; P.vz = dz * 60; a.msg = '💨 Dodge!'; a.msgT = .5; } });
  cv.addEventListener('contextmenu', e => { if (ar && ar.fr) e.preventDefault(); });
  addEventListener('mouseup', e => { if (ar && e.button === 2) ar.block = false; });
  /* ===== LIVING CITY (Phase 3): traffic, pedestrians, day/night, weather, park, ocean + bridge + snowy island, destructible cars and lamps ===== */
  const WATER_Z = () => -ar.half - 80;
  // height of the ground under a point: city and park are flat, the ocean floor is deep, the island rises into a snowy mountain
  function groundAt(a, x, z) {
    const wz = WATER_Z(); if (z > wz) return 0;
    if (z < -500 && z > -860 && Math.abs(x) < 180) { const d = Math.hypot(x, z + 690); return 2 + Math.max(0, 110 * (1 - d / 140)); }
    return -30;
  }
  function lifeInit(a) {
    if (a.life) return; const T = a.THREE, M = a.M, L = a.life = { cars: [], peds: [], lamps: [], tod: .35, weather: 0, g: new T.Group() }, g = L.g, half = a.half, wz = WATER_Z();
    const add = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m; };
    // ground pieces: city ground (stops at the shore), park, ocean floor, water, island, bridge
    a.ground.visible = false; const cityG = add(new T.PlaneGeometry(1400, 700 - wz), a.ground.material, 0, 0, (700 + wz) / 2); cityG.rotation.x = -Math.PI / 2; L.cityG = cityG;
    const roadM = M('#1f2937', { roughness: .9 }), lineM = new T.MeshBasicMaterial({ color: '#facc15' });
    for (let i = 0; i <= 9; i++) { const c = -half + i * 42; for (const vert of [0, 1]) { const r = add(new T.PlaneGeometry(vert ? 14 : 2 * half + 120, vert ? 2 * half + 120 : 14), roadM, vert ? c : 0, .04, vert ? 0 : c); r.rotation.x = -Math.PI / 2;
      const ln = add(new T.PlaneGeometry(vert ? .4 : 2 * half + 120, vert ? 2 * half + 120 : .4), lineM, vert ? c : 0, .06, vert ? 0 : c); ln.rotation.x = -Math.PI / 2; } }
    const park = add(new T.PlaneGeometry(220, 420), M('#15803d', { roughness: 1 }), half + 150, .05, 0); park.rotation.x = -Math.PI / 2;
    const trunk = M('#78350f', { roughness: 1 }), leaf = M('#166534', { roughness: .9 });
    for (let i = 0; i < 45; i++) { const x = half + 50 + Math.random() * 200, z = -200 + Math.random() * 400; add(new T.CylinderGeometry(.6, .9, 6, 8), trunk, x, 3, z); add(new T.SphereGeometry(3.5 + Math.random() * 2, 12, 10), leaf, x, 8, z); }
    const pond = add(new T.CircleGeometry(30, 32), M('#0ea5e9', { roughness: .1, metalness: .3 }), half + 150, .1, 120); pond.rotation.x = -Math.PI / 2;
    const floor = add(new T.PlaneGeometry(1400, 900), M('#c2a26b', { roughness: 1 }), 0, -30, wz - 450); floor.rotation.x = -Math.PI / 2;
    for (let i = 0; i < 60; i++) { const r = add(new T.DodecahedronGeometry(2 + Math.random() * 4), M(['#f472b6', '#fb923c', '#a3e635', '#64748b'][i % 4], { roughness: .8 }), (Math.random() - .5) * 900, -29, wz - 20 - Math.random() * 400); r.scale.y = 1 + Math.random() * 2; }
    L.water = add(new T.PlaneGeometry(1400, 900), new T.MeshStandardMaterial({ color: '#0369a1', transparent: true, opacity: .75, roughness: .1, metalness: .2 }), 0, 0, wz - 450); L.water.rotation.x = -Math.PI / 2;
    const isl = add(new T.CylinderGeometry(175, 185, 34, 48), M('#57534e', { roughness: 1 }), 0, -15, -690); const mtn = add(new T.ConeGeometry(140, 110, 48), M('#78716c', { roughness: 1 }), 0, 57, -690);
    add(new T.ConeGeometry(62, 49, 48), M('#f8fafc', { roughness: .8 }), 0, 87.5, -690); mtn.castShadow = true;
    for (let i = 0; i < 30; i++) { const an = Math.random() * 6.28, r = 120 + Math.random() * 45; add(new T.ConeGeometry(3, 10, 8), M('#14532d'), Math.cos(an) * r, 7, -690 + Math.sin(an) * r); }
    // the bridge from the city to the island
    const deck = add(new T.BoxGeometry(18, 2, wz + 520), M('#475569', { metalness: .4 }), 0, 11, (wz - 520) / 2); deck.castShadow = true;
    const towers = [wz - 70, wz - 180]; for (const z of towers) for (const sx of [-1, 1]) add(new T.BoxGeometry(3, 60, 3), M('#b91c1c', { metalness: .5 }), sx * 9, 30, z);
    for (const sx of [-1, 1]) { const pts = [new T.Vector3(sx * 9, 12, wz), new T.Vector3(sx * 9, 60, towers[0]), new T.Vector3(sx * 9, 30, (towers[0] + towers[1]) / 2), new T.Vector3(sx * 9, 60, towers[1]), new T.Vector3(sx * 9, 12, -520)];
      g.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: '#fca5a5' }))); }
    a.plats = [{ x0: -9, x1: 9, z0: -520, z1: wz + 2, h: 12 }];
    // street lamps (can be knocked over)
    const poleM = M('#334155', { metalness: .7 }); L.bulbM = new T.MeshStandardMaterial({ color: '#fef9c3', emissive: '#fde68a', emissiveIntensity: .2 });
    for (let i = 0; i <= 9; i++) for (let j = 0; j < 9; j++) { const x = -half + i * 42 - 7.5, z = -half + j * 42 + 21; const lg = new T.Group(); lg.position.set(x, 0, z); g.add(lg);
      const p = new T.Mesh(new T.CylinderGeometry(.25, .3, 10, 8), poleM); p.position.y = 5; lg.add(p); const b = new T.Mesh(new T.SphereGeometry(.7, 10, 8), L.bulbM); b.position.set(1, 10, 0); lg.add(b); L.lamps.push({ g: lg, x, z, down: false }); }
    // cars driving along the streets in lanes
    const bodyCols = ['#dc2626', '#2563eb', '#f8fafc', '#111827', '#facc15', '#16a34a', '#9333ea', '#f97316'], wheelG = new T.CylinderGeometry(.9, .9, .6, 12), wheelM = M('#0a0a0a'), glassM = M('#93c5fd', { metalness: .9, roughness: .1 });
    L.headM = new T.MeshStandardMaterial({ color: '#fff', emissive: '#fef9c3', emissiveIntensity: .3 }); const tailM = new T.MeshBasicMaterial({ color: '#ef4444' });
    for (let i = 0; i < 34; i++) { const c = new T.Group(), col = M(bodyCols[i % 8], { metalness: .6, roughness: .3 }); const big = i % 7 === 0;
      const body = new T.Mesh(new T.BoxGeometry(3.6, 1.6, big ? 10 : 7), col); body.position.y = 1.5; body.castShadow = true; c.add(body);
      const cab = new T.Mesh(new T.BoxGeometry(3.2, 1.4, big ? 4 : 3.6), glassM); cab.position.set(0, 3, big ? 2.4 : -.4); c.add(cab);
      for (const [x, z] of [[-1.8, 2.3], [1.8, 2.3], [-1.8, -2.3], [1.8, -2.3]]) { const w = new T.Mesh(wheelG, wheelM); w.rotation.z = Math.PI / 2; w.position.set(x, .9, z * (big ? 1.4 : 1)); c.add(w); }
      for (const sx of [-1, 1]) { const h = new T.Mesh(new T.BoxGeometry(.7, .4, .2), L.headM); h.position.set(sx * 1.2, 1.7, (big ? 5 : 3.5) + .05); c.add(h); const t2 = new T.Mesh(new T.BoxGeometry(.7, .4, .2), tailM); t2.position.set(sx * 1.2, 1.7, -(big ? 5 : 3.5) - .05); c.add(t2); }
      const vert = Math.random() < .5, line = 1 + Math.floor(Math.random() * 8), dir = Math.random() < .5 ? 1 : -1; g.add(c);
      L.cars.push({ g: c, body, col, vert, c: -half + line * 42 + dir * 3.5, s: (Math.random() - .5) * 2 * (half + 60), dir, sp: 14 + Math.random() * 12, hp: 4, dead: 0 }); }
    // pedestrians walking on the sidewalks
    const skins = ['#f1c7a5', '#c68863', '#7c4a2d', '#e0ac8a'], shirts = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#f8fafc', '#a855f7', '#0f172a', '#f97316'];
    for (let i = 0; i < 46; i++) { const p = new T.Group(), sk = M(skins[i % 4], { metalness: 0 }), sh = M(shirts[i % 8], { metalness: 0 }), pa = M(['#1e3a8a', '#111827', '#57534e'][i % 3], { metalness: 0 });
      const tor = new T.Mesh(new T.CapsuleGeometry(.55, 1, 4, 8), sh); tor.position.y = 3; p.add(tor); const hd = new T.Mesh(new T.SphereGeometry(.42, 10, 8), sk); hd.position.y = 4.4; p.add(hd);
      p.legs = [-1, 1].map(sx => { const lg = new T.Group(); lg.position.set(sx * .3, 2.2, 0); p.add(lg); const l = new T.Mesh(new T.CapsuleGeometry(.22, 1.4, 4, 8), pa); l.position.y = -1; lg.add(l); return lg; });
      p.arms = [-1, 1].map(sx => { const ag = new T.Group(); ag.position.set(sx * .75, 3.7, 0); p.add(ag); const l = new T.Mesh(new T.CapsuleGeometry(.17, 1.2, 4, 8), sh); l.position.y = -.8; ag.add(l); return ag; });
      g.add(p); const vert = Math.random() < .5, line = Math.floor(Math.random() * 10), side = Math.random() < .5 ? -10 : 10;
      L.peds.push({ g: p, vert, c: -half + line * 42 + side, s: (Math.random() - .5) * 2 * half, dir: Math.random() < .5 ? 1 : -1, sp: 3 + Math.random() * 2, step: Math.random() * 6, panic: 0 }); }
    // stars for the night sky, rain and snow
    { const v = []; for (let i = 0; i < 1500; i++) { const u = Math.random() * 6.28, w = Math.acos(Math.random()), r = 900; v.push(r * Math.sin(w) * Math.cos(u), r * Math.cos(w), r * Math.sin(w) * Math.sin(u)); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(v, 3)); L.stars = new T.Points(geo, new T.PointsMaterial({ color: '#fff', size: 2.2, fog: false, transparent: true })); g.add(L.stars); }
    { const n = 2500, v = new Float32Array(n * 3); for (let i = 0; i < n; i++) { v[i * 3] = (Math.random() - .5) * 160; v[i * 3 + 1] = Math.random() * 90; v[i * 3 + 2] = (Math.random() - .5) * 160; }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(v, 3)); L.precip = new T.Points(geo, new T.PointsMaterial({ color: '#bfdbfe', size: .5, transparent: true, opacity: .7 })); L.precip.visible = false; g.add(L.precip); }
    a.sc.add(g);
  }
  function lifeBoom(a, x, y, z, size) { const fx = fireFX(a, size); fx.position.set(x, y, z); a.sc.add(fx); a.booms = a.booms || []; a.booms.push({ fx, t: 0 }); }
  // damage cars and lamps near a point (from your attacks)
  function lifeHit(a, x, y, z, r, dmg) { const L = a.life; if (!L) return false; let hit = false;
    for (const c of L.cars) { if (c.dead) continue; if (Math.hypot(c.g.position.x - x, c.g.position.z - z) < r + 3 && y < 8) { c.hp -= dmg; hit = true;
      if (c.hp <= 0) { c.dead = 18; c.col.color.set('#1c1917'); c.g.rotation.z = .3; lifeBoom(a, c.g.position.x, 0, c.g.position.z, 1.3); arXp(1, '💥 A car exploded! (it will be repaired)'); a.msgT = 1; } } }
    for (const l of L.lamps) if (!l.down && Math.hypot(l.x - x, l.z - z) < r + 1 && y < 12) { l.down = true; l.g.rotation.z = 1.3; hit = true; }
    return hit; }
  function lifeTick(a, dt) {
    const T = a.THREE, L = a.life, P = a.p, half = a.half;
    // day and night: one full day every 4 minutes
    L.tod = (L.tod + dt / 240) % 1; const sunA = L.tod * Math.PI * 2 - Math.PI / 2, day = Math.max(0, Math.sin(sunA)), dusk = Math.max(0, 1 - Math.abs(Math.sin(sunA)) * 3);
    a.sun.position.set(Math.cos(sunA) * 300, Math.sin(sunA) * 300 + 20, -100); a.sun.intensity = .15 + day * 2.2; a.hemi.intensity = .25 + day * .9;
    const m = MAPS[a.d.map || 0], dayC = new T.Color(m[1]), nightC = new T.Color('#0b1026'), duskC = new T.Color('#fb7185'), sky = nightC.clone().lerp(dayC, Math.min(1, day * 1.6)).lerp(duskC, dusk * .35);
    if (a.inWater) { const deep = new T.Color('#0e5a72'); a.sc.background = deep; a.sc.fog.color.copy(deep); a.sc.fog.near = 10; a.sc.fog.far = 220; }
    else if (!a.inArena && !a.inTower) { a.sc.background = sky; a.sc.fog.color.copy(sky); a.sc.fog.near = 200; a.sc.fog.far = 700; }
    const night = 1 - Math.min(1, day * 2); a.winMat.emissiveIntensity = .4 + night * 2; L.bulbM.emissiveIntensity = .2 + night * 3; L.headM.emissiveIntensity = .3 + night * 3; L.stars.material.opacity = night; L.stars.visible = night > .05;
    // weather follows you
    if (L.weather) { L.precip.visible = true; L.precip.position.set(P.x, P.y - 20, P.z); const v = L.precip.geometry.attributes.position, fall = L.weather === 1 ? 70 : 8;
      for (let i = 0; i < v.count; i++) { let y = v.getY(i) - fall * dt; if (y < 0) y += 90; v.setY(i, y); if (L.weather === 2) v.setX(i, v.getX(i) + Math.sin(a.t + i) * dt * 2); } v.needsUpdate = true;
      L.precip.material.size = L.weather === 1 ? .35 : 1.1; L.precip.material.color.set(L.weather === 1 ? '#93c5fd' : '#ffffff'); } else L.precip.visible = false;
    L.water.position.y = Math.sin(a.t * .8) * .4;
    // traffic
    for (const c of L.cars) { if (c.dead) { c.dead -= dt; if (c.dead <= 0) { c.dead = 0; c.hp = 4; c.col.color.setHSL(Math.random(), .7, .5); c.g.rotation.z = 0; } continue; }
      const near = Math.hypot(c.g.position.x - P.x, c.g.position.z - P.z) < 9 && P.y < 4; if (!near) c.s += c.dir * c.sp * dt; const lim = half + 60; if (c.s > lim) c.s = -lim; if (c.s < -lim) c.s = lim;
      if (c.vert) { c.g.position.set(c.c, 0, c.s); c.g.rotation.y = c.dir > 0 ? 0 : Math.PI; } else { c.g.position.set(c.s, 0, c.c); c.g.rotation.y = c.dir > 0 ? Math.PI / 2 : -Math.PI / 2; } }
    // pedestrians walk, and run away from danger
    const danger = (a.en || []).filter(o => o.kind !== 'drone');
    for (const p of L.peds) { const px = p.vert ? p.c : p.s, pz = p.vert ? p.s : p.c, scared = danger.some(o => Math.hypot(o.x - px, o.z - pz) < 45); if (scared && !p.panic) { p.panic = 4; p.dir = Math.random() < .5 ? 1 : -1; }
      p.panic = Math.max(0, p.panic - dt); const sp = p.sp * (p.panic ? 3 : 1); p.s += p.dir * sp * dt; if (Math.abs(p.s) > half + 40) p.dir *= -1; p.step += sp * dt * 1.3;
      p.g.position.set(p.vert ? p.c : p.s, 0, p.vert ? p.s : p.c); p.g.rotation.y = p.vert ? (p.dir > 0 ? 0 : Math.PI) : (p.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
      p.g.legs[0].rotation.x = Math.sin(p.step) * .6; p.g.legs[1].rotation.x = -Math.sin(p.step) * .6; p.g.arms[0].rotation.x = -Math.sin(p.step) * (p.panic ? 1.8 : .5); p.g.arms[1].rotation.x = Math.sin(p.step) * (p.panic ? 1.8 : .5); }
    // your shots and slams can wreck cars and knock down lamps
    for (const s of [...(a.pshots || [])]) if (lifeHit(a, s.m.position.x, s.m.position.y, s.m.position.z, 1, s.dmg)) { a.sc.remove(s.m); a.pshots.splice(a.pshots.indexOf(s), 1); }
    for (const r of a.rings || []) if (!r.hitWorld) { r.hitWorld = true; lifeHit(a, r.m.position.x, r.m.position.y - 1, r.m.position.z, r.big ? 70 : 22, 5); }
  }
  addEventListener('keydown', e => { const a = ar; if (!a || !a.fr || !a.life || e.repeat) return; const k = e.key.toLowerCase();
    if (k === 'n') { a.life.tod = (a.life.tod + .25) % 1; a.msg = ['🌅 Morning', '☀️ Midday', '🌇 Evening', '🌙 Night'][Math.floor(((a.life.tod + .125) % 1) * 4)]; a.msgT = 1.5; }
    if (k === 'k') { a.life.weather = (a.life.weather + 1) % 3; a.msg = ['☀️ Clear weather', '🌧️ Rain', '❄️ Snow'][a.life.weather]; a.msgT = 1.5; } });
  /* ===== PLAYABLE ARMORS (Phase 4): MK-01 to MK-09 join Free Roam, each with its own abilities; suit deploy; character picker; oxygen; space station ===== */
  FR.push(
    { n: 'MK-01 Forge', pic: 'suits/mk01_back.png', front: 'suits/mk01_front.png', run: 11, jump: 14, fly: 28, move: ['fly'], q: 'Ground pound', armor: 1, info: 'Industrial strength · heavy · slow flight' },
    { n: 'MK-02 Hyperion', pic: 'suits/mk02_back.png', front: 'suits/mk02_front.png', run: 15, fly: 100, move: ['fly'], q: 'Supersonic dash', armor: 2, info: 'Fastest flight · aerial agility' },
    { n: 'MK-03 Copperfury', pic: 'suits/mk03_back.png', front: 'suits/mk03_front.png', run: 15, fly: 55, move: ['fly'], q: 'Heat wave', armor: 3, info: 'Combat suit · takes 30% less damage' },
    { n: 'MK-04 Frostbane', pic: 'suits/mk04_back.png', front: 'suits/mk04_front.png', run: 14, fly: 50, move: ['fly'], q: 'Freeze blast', armor: 4, info: 'Arctic suit · never slowed by snow · freezes enemies' },
    { n: 'MK-05 Nightwraith', pic: 'suits/mk05_back.png', front: 'suits/mk05_front.png', run: 18, fly: 55, move: ['fly', 'climb'], q: 'Cloak', armor: 5, info: 'Stealth suit · cloaking · climbs walls' },
    { n: 'MK-06 Dread Titan', pic: 'suits/mk06_back.png', front: 'suits/mk06_front.png', run: 10, jump: 13, fly: 32, move: ['fly'], q: 'Titan stomp', armor: 6, info: 'Heavy armor · takes 40% less damage · super strong' },
    { n: 'MK-07 Abyssal', pic: 'suits/mk07_back.png', front: 'suits/mk07_front.png', run: 13, fly: 45, move: ['fly'], q: 'Hydro jet', armor: 7, info: 'Deep-sea suit · fast swimming · never runs out of air' },
    { n: 'MK-08 Nexus', pic: 'suits/mk08_back.png', front: 'suits/mk08_front.png', run: 16, fly: 60, move: ['fly'], q: 'Nano repair', armor: 8, info: 'Nanotech · repairs itself over time' },
    { n: 'MK-09 Starwalker', pic: 'suits/mk09_back.png', front: 'suits/mk09_front.png', run: 14, fly: 65, move: ['fly'], q: 'Orbital launch', armor: 9, info: 'Space suit · reaches the space station · life support' });
  FR[0].front = 'suits/mk10_front.png'; FR[0].armor = 10; FR[0].info = 'Combines every suit: flight, swimming, space, self-repair';
  FRC.push(['melee', 5, 40, '#facc15'], ['blast', 2, 24, '#60a5fa'], ['blast', 4, 32, '#fb923c'], ['blast', 3, 32, '#67e8f9'], ['melee', 4, 26, '#a855f7'], ['blast', 5, 50, '#eab308'], ['blast', 3, 32, '#22d3ee'], ['blast', 3, 34, '#a78bfa'], ['blast', 3, 32, '#fb923c']);
  const frHas = (a, trait) => { const m = FR[a.fh].armor; return { air: m === 7 || m === 9 || m === 10, space: m === 9 || m === 10, regen: m === 8 || m === 10, swim: m === 7 || m === 10, cold: m === 4 || m === 10 }[trait]; };
  // the character picker (Tab): every hero and every armor
  function frPicker() { const a = ar; if (!a) return; const box = $g('frPick'); if (!box.hidden) { box.hidden = true; return; } if (document.pointerLockElement) document.exitPointerLock();
    const card = (h, i) => `<button type="button" class="bcard${i === a.fh ? ' done' : ''}" data-i="${i}"><img src="${h.front || h.pic}" alt="" style="height:96px;object-fit:contain"><span>${h.n}</span><small>${h.info || (FRC[i][0] === 'melee' ? 'Close combat' : 'Ranged attacks') + ' · ' + (h.move.length ? h.move.join(', ') : 'size powers')}</small><small>Q: ${h.q || '(not built yet)'}</small></button>`;
    $g('frPickGrid').innerHTML = '<h4>🦾 AEGIS ARMORS</h4><div class="frRow">' + FR.map((h, i) => [h, i]).filter(([h]) => h.armor).sort((x, y) => x[0].armor - y[0].armor).map(([h, i]) => card(h, i)).join('') +
      '</div><h4>🦸 HEROES</h4><div class="frRow">' + FR.map((h, i) => [h, i]).filter(([h]) => !h.armor).map(([h, i]) => card(h, i)).join('') + '</div>';
    box.hidden = false; for (const b of document.querySelectorAll('#frPickGrid .bcard')) b.onclick = () => { box.hidden = true; frSetHero(a, +b.dataset.i); }; }
  $g('frPickClose').onclick = () => $g('frPick').hidden = true;
  // space station, high above the city, for space-ready suits
  function frStation(a) { if (a.station) return; const T = a.THREE, M = a.M, g = new T.Group(), y = 950; a.station = g;
    const add = (geo, mat, x, yy, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, yy, z); g.add(m); return m; };
    const ring = add(new T.TorusGeometry(70, 5, 12, 64), M('#e5e7eb', { metalness: .8, roughness: .3 }), 0, y + 20, 0); ring.rotation.x = Math.PI / 2; g.ring = ring;
    add(new T.CylinderGeometry(12, 12, 40, 24), M('#cbd5e1', { metalness: .8 }), 0, y + 20, 0); add(new T.CylinderGeometry(30, 30, 2, 32), M('#334155', { metalness: .6 }), 0, y, 0);
    for (const sx of [-1, 1]) { add(new T.BoxGeometry(80, 1, 22), M('#1d4ed8', { metalness: .9, roughness: .2, emissive: '#1e3a8a', emissiveIntensity: .4 }), sx * 120, y + 20, 0); add(new T.BoxGeometry(40, 2, 2), M('#94a3b8'), sx * 70, y + 20, 0); }
    for (let i = 0; i < 6; i++) { const an = i / 6 * 6.28; add(new T.BoxGeometry(2, 2, 70), M('#94a3b8'), Math.cos(an) * 35, y + 20, Math.sin(an) * 35).rotation.y = -an + Math.PI / 2; }
    const glowM = new T.MeshBasicMaterial({ color: '#22d3ee' }); for (let i = 0; i < 16; i++) { const an = i / 16 * 6.28; add(new T.SphereGeometry(.8, 8, 6), glowM, Math.cos(an) * 29, y + 1.5, Math.sin(an) * 29); }
    a.sc.add(g); (a.plats = a.plats || []).push({ x0: -30, x1: 30, z0: -30, z1: 30, h: y + 1 }); }
  function frArmorTick(a, dt) {
    const P = a.p, H = FR[a.fh];
    // oxygen under water (Abyssal, Starwalker and Crimson Ascendant never run out)
    a.oxy = a.oxy ?? 100; if (a.inWater && !frHas(a, 'air')) { a.oxy = Math.max(0, a.oxy - dt * 9); if (a.oxy <= 0) frHurt(a, 1, '🫧 Out of air! Swim up!'); } else a.oxy = Math.min(100, a.oxy + dt * 40);
    if (a.inWater && frHas(a, 'swim')) { P.vx *= 1 + dt * 1.4; P.vz *= 1 + dt * 1.4; }
    if (frHas(a, 'regen') && a.php < a.hpMax) a.php = Math.min(a.hpMax, a.php + dt * 1.5);
    if (a.life && a.life.weather === 2 && !frHas(a, 'cold') && P.ground) { P.vx *= 1 - dt * 1.2; P.vz *= 1 - dt * 1.2; }
    // altitude: only space-ready suits can climb above 420 m to the space station
    const cap = frHas(a, 'space') ? 1100 : 420; if (P.y > cap) { P.y = cap; if (P.vy > 0) P.vy = 0; if (!a.capMsgT || a.t - a.capMsgT > 3) { a.capMsgT = a.t; a.msg = '🚀 Too high for this suit: only MK-09 Starwalker and MK-10 can reach space'; a.msgT = 2; } }
    if (P.y > 600) { frStation(a); } if (a.station) a.station.ring.rotation.z += dt * .1;
    // the deploy animation when you switch to an armor
    a.deployT = Math.max(0, (a.deployT || 0) - dt);
    // space: the sky fades to black and stars come out
    if (a.life && P.y > 420 && !a.inWater) { const k = Math.min(1, (P.y - 420) / 380), T = a.THREE; a.sc.background = a.sc.background.clone().lerp(new T.Color('#000005'), k); a.sc.fog.color.copy(a.sc.background); a.sc.fog.far = 700 + k * 2000; a.life.stars.visible = true; a.life.stars.material.opacity = Math.max(a.life.stars.material.opacity, k); }
  }
  function frArmorHud(a) { const Hh = H_(); if (a.inWater || (a.oxy ?? 100) < 100) { cx.save(); cx.translate(0, -105); cx.fillStyle = 'rgba(15,23,42,.85)'; cx.fillRect(W - 330, Hh - 168, 310, 14); cx.fillStyle = '#7dd3fc'; cx.fillRect(W - 328, Hh - 166, 306 * (a.oxy ?? 100) / 100, 10);
      cx.fillStyle = '#fff'; cx.font = 'bold 11px system-ui'; cx.fillText(frHas(a, 'air') ? '🫧 OXYGEN · life support ON' : `🫧 OXYGEN ${Math.round(a.oxy)}`, W - 324, Hh - 157); cx.restore(); }
    if (a.deployT > 0) { cx.fillStyle = `rgba(56,189,248,${a.deployT * .4})`; cx.fillRect(0, 0, W, Hh); cx.font = 'bold 28px system-ui'; cx.textAlign = 'center'; cx.fillStyle = '#e0f2fe'; cx.fillText('🔺 ARMOR DEPLOYING…', W / 2, Hh * .4); cx.textAlign = 'start'; } }
  // armor abilities on Q
  function frArmorQ(a) { const P = a.p, H = FR[a.fh], f = { x: Math.sin(a.camYaw), z: Math.cos(a.camYaw) }, near = r => (a.en || []).filter(o => Math.hypot(o.x - P.x, o.z - P.z) < r);
    if (!H.armor || H.armor === 10) return false; if ((a.qcd || 0) > 0) { a.msg = `⏳ ${H.q} recharging (${Math.ceil(a.qcd)}s)`; a.msgT = 1; return true; } a.qcd = 6;
    switch (H.armor) {
      case 1: P.vy = -50; P.mode = 'fall'; near(30).forEach(o => frEnemyHit(o, 8)); a.msg = '🔨 GROUND POUND!'; break;
      case 2: P.vx = f.x * 260; P.vz = f.z * 260; a.msg = '💨 SUPERSONIC DASH!'; break;
      case 3: near(35).forEach(o => frEnemyHit(o, 7)); { const fx = fireFX(a, 2.4); fx.position.set(P.x, P.y, P.z); a.sc.add(fx); a.booms = a.booms || []; a.booms.push({ fx, t: 0 }); } a.msg = '🔥 HEAT WAVE!'; break;
      case 4: near(60).forEach(o => { o.frozen = 4; frEnemyHit(o, 3); }); a.msg = '❄️ FREEZE BLAST! Enemies frozen for 4 seconds'; break;
      case 5: a.stealth = !a.stealth; a.qcd = 1; a.msg = a.stealth ? '👻 Cloak ON (your next attack does double damage)' : 'Cloak OFF'; break;
      case 6: P.vy = -60; P.mode = 'fall'; near(40).forEach(o => frEnemyHit(o, 10)); a.msg = '💥 TITAN STOMP!'; break;
      case 7: P.vx = f.x * (a.inWater ? 120 : 60); P.vz = f.z * (a.inWater ? 120 : 60); a.msg = '🌊 HYDRO JET!'; break;
      case 8: a.php = Math.min(a.hpMax, a.php + a.hpMax * .4); a.msg = '🔺 NANO REPAIR: +40% health'; break;
      case 9: P.mode = 'fly'; P.vy = 320; a.msg = '🚀 ORBITAL LAUNCH! Fly up to the space station'; break; }
    a.msgT = 1.6; return true; }
  function arWalk(a, dt) {
    $g('arHud').hidden = true;
    const T = a.THREE, K = k => keys[k], f = a.introFire, fx = Math.sin(a.yaw), fz = Math.cos(a.yaw);
    if (a.suitT == null) {
      if (K('ArrowLeft') || K('a')) a.yaw += 2.2 * dt; if (K('ArrowRight') || K('d')) a.yaw -= 2.2 * dt;
      const fw = (K('ArrowUp') || K('w') ? 1 : 0) - (K('ArrowDown') || K('s') ? 1 : 0), nx = a.x + fx * fw * 14 * dt, nz = a.z + fz * fw * 14 * dt;
      if (!a.blds.some(b => nx > b.x - 1 && nx < b.x + b.w + 1 && nz > b.z - 1 && nz < b.z + b.w + 1)) { a.x = nx; a.z = nz; }
      a.step = (a.step || 0) + Math.abs(fw) * dt * 9; const sw = Math.sin(a.step) * .7 * Math.min(1, Math.abs(fw) + .001);
      a.legs[0].rotation.x = sw; a.legs[1].rotation.x = -sw; a.arms[0].rotation.x = -sw * .8; a.arms[1].rotation.x = sw * .8;
      const near = Math.hypot(f.x - a.x, f.z - a.z) < 30;
      if (near && !a.saidNear) { a.saidNear = true; a.msg = '😮 People are in danger! Press SPACE or click to SUIT UP!'; a.msgT = 99; }
      if (!near) a.wantSuit = false;
      if (near && (K(' ') || a.mouse || a.wantSuit)) { a.wantSuit = false; a.suitT = 0; a.msg = '🔺 NANOTECH ACTIVATED!'; a.msgT = 3; a.hero.visible = true; a.hero.rotation.set(0, a.yaw, 0);
        a.order = a.hero.children.filter(m => m.isMesh).map(m => ({ m, d: m.position.distanceTo(new T.Vector3(0, 6.55, .9)) })).sort((u, v) => u.d - v.d);
        a.order.forEach(o => o.m.scale.copy(o.m.userData.s).multiplyScalar(.001)); }
    } else {
      // armor flows out from the chest core and covers the body
      a.suitT += dt; const total = 2.8; a.hero.position.set(a.x, Math.min(2.5, a.suitT * .8), a.z); a.person.position.y = a.hero.position.y;
      a.order.forEach((o, k) => { const t = Math.min(1, Math.max(.001, (a.suitT - k / a.order.length * 2.2) * 4)); o.m.scale.copy(o.m.userData.s).multiplyScalar(t); });
      arSprite(a, 'back', Math.min(1, a.suitT / (total * .8)));
      a.person.scale.setScalar(Math.max(.01, 1 - a.suitT / total * .15)); if (a.suitT > total * .75) a.person.visible = false;
      if (a.suitT > total) { a.walk = false; a.suitT = null; a.person.visible = false; a.y = 3; a.hp = HP[suitOf(a.d)]; a.msg = '🦾 Suit online! Put out the fire with your repulsors (Space)!'; a.msgT = 5; }
    }
    a.person.position.set(a.x, a.suitT == null ? 0 : a.person.position.y, a.z); a.person.rotation.y = a.yaw;
    fireTick(f.obj, dt);
    const want = new T.Vector3(a.x - fx * (a.suitT == null ? 13 : 16), a.suitT == null ? 6 : 7, a.z - fz * (a.suitT == null ? 13 : 16)); a.cam.position.lerp(want, .1); a.cam.lookAt(a.x + fx * 6, 4, a.z + fz * 6);
    a.rd.render(a.sc, a.cam); cx.clearRect(0, 0, W, H);
    if (a.suitT != null) { cx.fillStyle = `rgba(56,189,248,${.25 * Math.sin(a.suitT * 8) ** 2})`; cx.fillRect(0, 0, W, H); }
    a.msgT -= dt; if (a.msgT > 0) { cx.font = 'bold 22px system-ui'; cx.textAlign = 'center'; cx.fillStyle = 'rgba(0,0,0,.6)'; const w = cx.measureText(a.msg).width + 30; cx.fillRect(W / 2 - w / 2, H * .16, w, 38); cx.fillStyle = '#fde68a'; cx.fillText(a.msg, W / 2, H * .16 + 27); cx.textAlign = 'start'; }
    $g('gLevel').textContent = '🚶 On foot'; $g('gScore').textContent = ''; $g('gLives').textContent = a.suitT == null ? '↑ ↓ walk · ← → turn · reach the fire, then Space or click to suit up' : '';
  }
  function arStop() { if (document.pointerLockElement) document.exitPointerLock(); $g('arHud').hidden = true; $g('arTeam').hidden = true; $g('arDraw').hidden = true; $g('arBoss').hidden = true; $g('arWeap').hidden = true; $g('arMenu').hidden = true; const a = ar; ar = null; const box = $g('arCv'); if (box) box.hidden = true; cv.style.background = ''; cv.style.zIndex = ''; if (a && a.rd) a.rd.dispose(); }
  addEventListener('keydown', e => { if (ar && ar.walk && e.key === ' ') ar.wantSuit = true;
    // speed control: number keys 1-5, or + and -
    if (ar && !ar.walk && !ar.menu) { const t = ar.throttle ?? .6; if ('12345'.includes(e.key) && e.key.length === 1) ar.throttle = +e.key * .2; if (e.key === '+' || e.key === '=') ar.throttle = Math.min(1, t + .1); if (e.key === '-') ar.throttle = Math.max(.1, t - .1); } });
  addEventListener('wheel', e => { if (ar && !ar.walk && !ar.menu) ar.throttle = Math.max(.1, Math.min(1, (ar.throttle ?? .6) - Math.sign(e.deltaY) * .1)); }, { passive: true });
  cv.addEventListener('pointerdown', () => { if (ar) { ar.mouse = true; if (ar.walk) ar.wantSuit = true; } }); addEventListener('pointerup', () => { if (ar) ar.mouse = false; });
  $g('gGoArmor').onclick = startArmor;
  function sgStart(type, lv) {
    view('none'); stopAll(); cv.style.cursor = 'default'; size();
    if (!sgd) sgLoad(); sgt = { type, lv, t: 0, last: performance.now(), hold: 0, field: sgHas(12), inv: 0 };
    if (type === 'park') {
      const carL = 64, carW = 32, curbY = H * .32, laneH = 56, L = carL * [2.6, 2, 1.7, 1.5, 1.35][lv] * (sgHas(6) ? 1.15 : 1), spotX = W / 2 - L / 2;
      const cy = curbY + laneH / 2, cars = [];
      for (let k = 0; k < 3; k++) { cars.push({ x: spotX - (k + 1) * (carL + 14) + 14, c: COLS[k] }); cars.push({ x: spotX + L + k * (carL + 14), c: COLS[k + 3] }); }
      Object.assign(sgt, { carL, carW, curbY, laneH, L, spotX, cy, cars, x: spotX + L + carL * .7, y: curbY + laneH + 46, a: 0, v: 0, limit: [0, 60, 45, 35, 25][lv] * (sgHas(20) ? 1.3 : 1) });
    } else if (type === 'traffic') {
      const lanes = [3, 3, 4, 4, 5][lv], roadW = Math.min(W * .9, lanes * 95);
      Object.assign(sgt, { lanes, roadW, roadX: (W - roadW) / 2, x: W / 2, tx: null, cars: [], next: .5, sp: [230, 310, 390, 470, 570][lv] * (sgHas(7) ? .85 : 1) * (sgHas(13) ? .8 : 1), goal: [15, 20, 25, 30, 40][lv], dash: 0 });
    } else if (type === 'land') {
      const pw = [220, 160, 120, 90, 64][lv];
      Object.assign(sgt, { x: W * .15, y: 90, vx: 60, vy: 0, wind: [0, 12, 25, 40, 60][lv] * (Math.random() < .5 ? -1 : 1), fuel: [Infinity, 100, 70, 50, 36][lv] * (sgHas(4) ? 1.5 : 1), pad: { x: W * (.5 + Math.random() * .3) - pw / 2, w: pw, y: H - 130 }, safe: [120, 95, 80, 65, 52][lv] });
    } else if (type === 'light') {
      const n = [3, 4, 5, 6, 8][lv], lights = []; let lx = 700;
      for (let k = 0; k < n; k++) { lights.push({ x: lx, red: k === 0 || Math.random() < .65, wait: 0 }); lx += 520 + Math.random() * 300; }
      Object.assign(sgt, { lights, pos: 0, v: 0, max: [200, 260, 320, 380, 450][lv], zone: [100, 70, 50, 36, 24][lv] * (sgHas(3) ? 1.3 : 1), end: lx });
    } else if (type === 'jet') {
      Object.assign(sgt, { D: 2600, h: 160, x: (Math.random() < .5 ? -1 : 1) * [40, 60, 80, 100, 120][lv], vx: 0, vs: 6, v: 115, wind: [0, 4, 8, 12, 16][lv] * (Math.random() < .5 ? -1 : 1),
        hw: [70, 55, 45, 36, 28][lv] * (sgHas(9) ? 1.3 : 1), L: [900, 800, 700, 600, 500][lv], safe: [10, 8.5, 7.5, 6.5, 5.5][lv] });
    } else if (type === 'sub') {
      Object.assign(sgt, { pos: 0, y: H / 2, vy: 0, ty: null, mines: [], next: 2, sp: [170, 220, 270, 320, 380][lv], gap: [300, 250, 215, 185, 160][lv] * (sgHas(11) ? 1.15 : 1),
        goal: [15, 20, 25, 30, 40][lv], a: Math.random() * 6, b: Math.random() * 6, bub: [] });
      sgt.y = H / 2 + Math.sin(W * .25 / 400 + sgt.a) * H * .15 + Math.sin(W * .25 / 170 + sgt.b) * H * .05;   // start in the middle of the tunnel
    } else if (type === 'heli') {
      const bw = [170, 140, 115, 95, 75][lv] * (sgHas(16) ? 1.2 : 1);
      Object.assign(sgt, { x: W * .15, y: H * .4, vx: 0, vy: 0, mx: null, my: null, A: [0, 30, 60, 90, 120][lv] * (sgHas(16) ? .6 : 1), box: { x: W * (.55 + Math.random() * .25) - bw / 2, y: H * .35 + Math.random() * H * .2, w: bw, h: bw * .8 },
        need: [2, 3, 4, 5, 6][lv], hold2: 0, limit: 40 * (sgHas(20) ? 1.3 : 1), gust: 0 });
    } else if (type === 'train') {
      const n = [2, 3, 3, 4, 5][lv], st = []; let x = 900;
      for (let k = 0; k < n; k++) { st.push({ x, done: false, wait: 0 }); x += 1100 + Math.random() * 500; }
      Object.assign(sgt, { st, pos: 0, v: 0, max: [220, 270, 320, 360, 400][lv], zone: [130, 85, 60, 42, 30][lv], brake: 180 * (sgHas(17) ? 1.5 : 1), limit: [0, 90, 80, 70, 60][lv] * (sgHas(20) ? 1.3 : 1) });
    } else if (type === 'cannon') {
      Object.assign(sgt, { ang: 45, pow: 520, shots: [8, 8, 9, 10, 10][lv], need: [3, 4, 5, 6, 7][lv], hits: 0, tw: [100, 75, 58, 46, 36][lv], wind: [0, 0, 40, 70, 100][lv] * (Math.random() < .5 ? -1 : 1), ball: null, tx: 0 });
      sgt.tx = W * (.45 + Math.random() * .4);
    } else if (type === 'dock') {
      Object.assign(sgt, { x: W * .12, y: H * .5, vx: 0, vy: 0, fuel: [Infinity, 140, 110, 90, 70][lv], port: [130, 95, 72, 56, 44][lv] * (sgHas(23) ? 1.25 : 1), safe: [70, 55, 45, 36, 28][lv],
        sy: H * (.35 + Math.random() * .3), amp: [0, 0, 40, 70, 95][lv] });
    } else if (type === 'boat') {
      Object.assign(sgt, { x: W / 2, tx: null, gates: [], next: 1, sp: [200, 260, 320, 370, 420][lv], gap: [210, 170, 140, 115, 95][lv] * (sgHas(27) ? 1.2 : 1),
        goal: [8, 10, 12, 14, 16][lv], made: 0, miss: 0, misses: [2, 1, 1, 0, 0][lv] + (sgHas(27) ? 1 : 0), wake: [] });
    } else if (type === 'crane') {
      Object.assign(sgt, { stack: [W / 2], crate: null, need: [5, 6, 7, 8, 10][lv], lives: [3, 2, 2, 1, 1][lv], tol: [60, 46, 36, 28, 22][lv] * (sgHas(28) ? 1.3 : 1),
        w: [1.4, 1.8, 2.2, 2.6, 3.1][lv] * (sgHas(28) ? .75 : 1), fall: [] });
    } else if (type === 'katana') {
      const L = W * .2, R = W * .8, mk = (x, face, col) => ({ x, y: 0, vx: 0, vy: 0, face, col, cd: 0, sl: 0, hit: false, blk: 0, wind: 0, dmg: 0 });
      Object.assign(sgt, { L, R, me: mk(W * .38, 1, '#dc2626'), cpu: Object.assign(mk(W * .62, -1, '#1f2937'), { dmg: katHas(9) ? 1 : 0 }), ai: { react: [.55, .42, .32, .24, .17][lv], block: [.1, .25, .4, .55, .7][lv], knock: [360, 400, 450, 500, 560][lv], wind: [.45, .38, .3, .24, .18][lv] }, end: 0, msg: '' });
    } else if (type === 'archer') {
      const e = sgHas(34);
      Object.assign(sgt, { tx: W / 2, dir: 1, tsp: [140, 200, 260, 330, 400][lv] * (e ? .7 : 1), tr: [60, 48, 38, 30, 24][lv] * (e ? 1.3 : 1), need: [4, 5, 6, 7, 8][lv], arrows: [10, 10, 10, 11, 12][lv], hits: 0, arrow: null });
    } else if (type === 'carrot') {
      Object.assign(sgt, { x: W / 2, tx: null, bw: 110 * (sgHas(35) ? 1.4 : 1), fall: [], next: 0, got: 0, need: [12, 15, 18, 22, 26][lv], lives: [5, 4, 3, 3, 2][lv], sp: [200, 260, 320, 380, 450][lv] });
    } else if (type === 'fish') {
      Object.assign(sgt, { p: 0, d: 1, sp: [.7, .9, 1.15, 1.4, 1.7][lv], zw: [.22, .17, .13, .1, .08][lv] * (sgHas(36) ? 1.4 : 1), zc: .3 + Math.random() * .4, need: [3, 4, 5, 6, 7][lv], tries: [6, 6, 7, 8, 9][lv], got: 0, flash: 0 });
    } else if (type === 'skate') {
      Object.assign(sgt, { x: W / 2, tx: null, items: [], next: 0, got: 0, need: [10, 14, 18, 22, 26][lv], lives: [3, 3, 2, 2, 1][lv] + (sgHas(37) ? 1 : 0), sp: [220, 280, 340, 400, 470][lv], mv: sgHas(37) ? 650 : 500 });
    } else if (type === 'wrap') {
      Object.assign(sgt, { need: [4, 6, 8, 10, 12][lv], len: [4, 5, 6, 7, 8][lv], per: [6, 5, 4.5, 4, 3.5][lv] + (sgHas(40) ? 2 : 0), done: 0, seq: [], i: 0, left: 0, flash: 0 });
      sgt.newGift = () => { sgt.seq = Array.from({ length: sgt.len }, () => ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'][Math.floor(Math.random() * 4)]); sgt.i = 0; sgt.left = sgt.per; }; sgt.newGift();
    } else if (type === 'snowball') {
      Object.assign(sgt, { tg: [], next: 0, hits: 0, need: [8, 10, 12, 14, 16][lv], miss: 0, maxMiss: [6, 5, 4, 3, 3][lv], life: [2, 1.6, 1.3, 1.05, .85][lv] * (sgHas(41) ? 1.4 : 1) });
    } else if (type === 'mail') {
      Object.assign(sgt, { cur: null, sp: [160, 220, 280, 340, 400][lv] * (sgHas(44) ? .75 : 1), need: [10, 14, 18, 22, 26][lv], done: 0, lives: [3, 3, 2, 2, 1][lv], fb: '', fbt: 0 });
    } else if (type === 'bells') {
      Object.assign(sgt, { seq: [], i: 0, need: [4, 5, 6, 7, 8][lv], show: 0, step: [.8, .65, .55, .45, .38][lv] * (sgHas(45) ? 1.5 : 1), lit: -1, mode: 'show', wait: .8 });
      sgt.seq = [Math.floor(Math.random() * 4)];
    } else if (type === 'cocoa') {
      Object.assign(sgt, { lvl: 0, pour: false, rate: [.35, .45, .55, .65, .75][lv] * (sgHas(48) ? .65 : 1), tw: [.14, .1, .08, .06, .05][lv] * (sgHas(48) ? 1.3 : 1), tgt: .5 + Math.random() * .35, cups: 0, need: [3, 4, 5, 6, 7][lv], lives: [3, 2, 2, 1, 1][lv], wait: 0, fb: '' });
    } else if (type === 'climb') {
      Object.assign(sgt, { h: 0, goal: 100, lk: null, step: [4, 3.4, 2.9, 2.5, 2.2][lv] * (sgHas(49) ? 1.3 : 1), slip: [3, 5, 7, 9, 11][lv], limit: [25, 22, 20, 18, 16][lv] });
    } else if (type === 'icicle') {
      Object.assign(sgt, { x: W / 2, tx: null, ice: [], next: 0, lives: [3, 3, 2, 2, 1][lv] + (sgHas(53) ? 1 : 0), goal: [15, 20, 25, 30, 40][lv], sp: [300, 380, 460, 540, 620][lv], mv: 520 * (sgHas(53) ? 1.25 : 1), inv: 0 });
    } else if (type === 'lantern') {
      Object.assign(sgt, { mx: W / 2, my: H / 2, fx: W / 2, fy: H / 2, a: Math.random() * 6, r: [80, 65, 55, 46, 38][lv] * (sgHas(54) ? 1.35 : 1), sp: [.6, .8, 1, 1.2, 1.45][lv], in: 0, need: [8, 10, 12, 14, 16][lv], limit: [20, 20, 22, 24, 26][lv] });
    } else if (type === 'parcel') {
      Object.assign(sgt, { items: [], next: 0, sp: [120, 160, 200, 240, 290][lv] * (sgHas(57) ? .7 : 1), need: [10, 14, 18, 22, 26][lv], done: 0, lives: [3, 3, 2, 2, 1][lv], cols: [2, 3, 3, 4, 4][lv], fb: '', fbt: 0 });
    } else if (type === 'firework') {
      Object.assign(sgt, { rk: null, zone: 0, zh: [110, 85, 65, 50, 40][lv] * (sgHas(58) ? 1.4 : 1), sp: [380, 460, 540, 620, 700][lv], need: [5, 6, 7, 8, 10][lv], tries: [8, 8, 9, 10, 11][lv], got: 0, booms: [] });
      sgt.zone = H * (.18 + Math.random() * .3);
    } else if (type === 'sled') {
      Object.assign(sgt, { x: W / 2, tx: null, obs: [], next: .3, sp: [220, 300, 380, 460, 560][lv] * (sgHas(13) ? .8 : 1), goal: [15, 20, 25, 30, 40][lv] });
    } else {
      const M = [6, 8, 9, 10, 12][lv], houses = []; let hx = W + 100;
      for (let k = 0; k < M; k++) { const w = 140 + Math.random() * 60, h = 110 + Math.random() * 110; houses.push({ x: hx, w, h, cx: 20 + Math.random() * (w - 60), c: COLS[k % COLS.length] }); hx += w + 140 + Math.random() * 140; }
      Object.assign(sgt, { houses, need: [3, 5, 6, 8, 10][lv], hits: 0, sp: [150, 200, 260, 330, 420][lv], cw: [56, 44, 36, 28, 22][lv], drops: [], cool: 0 });
    }
    pad(type !== 'chimney' && type !== 'crane' && type !== 'archer' && type !== 'fish' && type !== 'snowball' && type !== 'bells' && type !== 'cocoa' && type !== 'parcel' && type !== 'firework'); raf = requestAnimationFrame(sgLoop);
  }
  // Force field upgrade: the first crash in a job is blocked.
  function sgShield(s) { if (!s.field) return false; s.field = false; s.inv = 1.2; return true; }
  function sgEnd(win, why) {
    const t = sgt; sgt = null; pad(false); cancelAnimationFrame(raf); if (!sgd) sgLoad();
    const [lv, pay] = SG_LV[t.lv], job = SG_JOBS.find(j => j[0] === t.type);
    if (win) { const got = Math.round(pay * payMult()); sgd.m += got; sgSave(); endScreen('🛷 Job done!', `<b style="font-size:22px">${job[1]} ${job[2]} (${lv}) ✅</b><br>You earned <b style="color:#4ade80">${money(got)}</b>!${payMult() > 1 ? ` <small>(upgrades ×${payMult().toFixed(2).replace(/\.?0+$/, '')})</small>` : ''}<br>Bank: ${money(sgd.m)}`, () => openGarage(), '🛷 Back to garage'); }
    else endScreen('💥 Job failed', `<b style="font-size:20px">${why}</b><br>No money this time. Try again!`, () => sgStart(t.type, t.lv), '🔄 Try again');
  }
  function carRect(c, x, y, a, L, Wd, col, me) {
    c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.roundRect(-L / 2, -Wd / 2, L, Wd, 7); c.fill();
    c.fillStyle = 'rgba(200,230,255,.85)'; c.fillRect(L * .12, -Wd / 2 + 4, L * .18, Wd - 8); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-L * .3, -Wd / 2 + 4, L * .14, Wd - 8);
    if (me) { c.fillStyle = '#fef08a'; c.fillRect(L / 2 - 4, -Wd / 2 + 3, 4, 6); c.fillRect(L / 2 - 4, Wd / 2 - 9, 4, 6); }
    c.restore();
  }
  function sgLoop(now) {
    const s = sgt; if (!s) return;
    const dt = Math.min(.05, (now - s.last) / 1000); s.last = now; s.t += dt; s.inv = Math.max(0, s.inv - dt);
    const K = k => keys[k] || keys[{ ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd' }[k]];
    cx.textAlign = 'start'; cx.textBaseline = 'alphabetic';
    if (s.type === 'park') {
      if (K('ArrowUp')) s.v = Math.min(150, s.v + 220 * dt); else if (K('ArrowDown')) s.v = Math.max(-90, s.v - 220 * dt); else { s.v *= 1 - (sgHas(10) ? 6 : 3) * dt; if (Math.abs(s.v) < 3) s.v = 0; }
      const steer = K('ArrowLeft') ? -.6 : K('ArrowRight') ? .6 : 0;
      s.a += s.v / 46 * Math.tan(steer) * dt; s.x += Math.cos(s.a) * s.v * dt; s.y += Math.sin(s.a) * s.v * dt;
      cx.fillStyle = '#94a3b8'; cx.fillRect(0, 0, W, s.curbY - 6); cx.fillStyle = '#e5e7eb'; cx.fillRect(0, s.curbY - 6, W, 6);
      cx.fillStyle = '#374151'; cx.fillRect(0, s.curbY, W, H - s.curbY);
      cx.strokeStyle = '#facc15'; cx.setLineDash([24, 18]); cx.lineWidth = 3; cx.beginPath(); cx.moveTo(0, s.curbY + s.laneH + 110); cx.lineTo(W, s.curbY + s.laneH + 110); cx.stroke(); cx.setLineDash([]);
      cx.strokeStyle = '#4ade80'; cx.lineWidth = 3; cx.setLineDash([8, 6]); cx.strokeRect(s.spotX, s.curbY + 2, s.L, s.laneH - 4); cx.setLineDash([]);
      cx.fillStyle = '#4ade80'; cx.font = 'bold 15px system-ui'; cx.fillText('PARK HERE', s.spotX + s.L / 2 - 38, s.curbY + s.laneH / 2 + 5);
      for (const p of s.cars) carRect(cx, p.x + s.carL / 2, s.cy, 0, s.carL, s.carW, p.c);
      carRect(cx, s.x, s.y, s.a, s.carL, s.carW, '#ef4444', true);
      const pts = []; for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [0, 1], [0, -1], [1, 0], [-1, 0]]) { const px = dx * s.carL / 2, py = dy * s.carW / 2; pts.push([s.x + px * Math.cos(s.a) - py * Math.sin(s.a), s.y + px * Math.sin(s.a) + py * Math.cos(s.a)]); }
      for (const [px, py] of pts) {
        if (py < s.curbY + 1) return sgEnd(false, '💥 You hit the curb!');
        if (px < 0 || px > W || py > H) return sgEnd(false, '🚧 You drove off the road!');
        for (const p of s.cars) if (px > p.x && px < p.x + s.carL && Math.abs(py - s.cy) < s.carW / 2) return sgEnd(false, '💥 Crash! You bumped a parked car.');
      }
      const inSpot = pts.every(([px, py]) => px >= s.spotX && px <= s.spotX + s.L && py >= s.curbY && py <= s.curbY + s.laneH);
      const na = Math.abs(((s.a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI), straight = na < .2 || na > Math.PI - .2;
      s.hold = inSpot && straight && s.v === 0 ? s.hold + dt : 0;
      if (s.hold > .8) return sgEnd(true);
      if (s.limit && s.t > s.limit) return sgEnd(false, "⏰ Time's up!");
      $g('gLevel').textContent = `🅿️ Parallel park · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = s.limit ? `⏱️ ${Math.ceil(s.limit - s.t)}s` : '';
      $g('gLives').textContent = inSpot ? (straight ? (s.v ? 'Stop the car!' : '✅ Hold still…') : 'Straighten up!') : '↑ drive · ↓ reverse · ← → steer';
    } else if (s.type === 'traffic') {
      if (K('ArrowLeft')) { s.x -= 430 * dt; s.tx = null; } if (K('ArrowRight')) { s.x += 430 * dt; s.tx = null; }
      if (s.tx != null) s.x += Math.sign(s.tx - s.x) * Math.min(Math.abs(s.tx - s.x), 520 * dt);
      s.x = Math.max(s.roadX + 22, Math.min(s.roadX + s.roadW - 22, s.x));
      s.next -= dt; if (s.next <= 0) { s.next = Math.max(.35, 1.1 - s.lv * .15 - s.t / 80) * (.6 + Math.random() * .7); const ln = Math.floor(Math.random() * s.lanes); s.cars.push({ x: s.roadX + (ln + .5) * s.roadW / s.lanes, y: -60, v: s.sp * (.75 + Math.random() * .35), c: COLS[Math.floor(Math.random() * COLS.length)] }); }
      for (const c of s.cars) c.y += c.v * dt; s.cars = s.cars.filter(c => c.y < H + 80); s.dash = (s.dash + s.sp * dt) % 60;
      cx.fillStyle = '#166534'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#374151'; cx.fillRect(s.roadX, 0, s.roadW, H);
      cx.strokeStyle = '#e5e7eb'; cx.lineWidth = 3; cx.setLineDash([30, 30]); cx.lineDashOffset = -s.dash;
      for (let k = 1; k < s.lanes; k++) { const lx = s.roadX + k * s.roadW / s.lanes; cx.beginPath(); cx.moveTo(lx, 0); cx.lineTo(lx, H); cx.stroke(); }
      cx.setLineDash([]); cx.lineDashOffset = 0;
      for (const c of s.cars) carRect(cx, c.x, c.y, Math.PI / 2, 70, 38, c.c);
      const py = H - 110; carRect(cx, s.x, py, -Math.PI / 2, 70, 38, '#ef4444', true);
      for (const c of s.cars) if (s.inv <= 0 && Math.abs(c.x - s.x) < 34 && Math.abs(c.y - py) < 62) { if (sgShield(s)) { c.y = H + 200; break; } return sgEnd(false, '💥 Crash! You hit another car.'); }
      if (s.t >= s.goal) return sgEnd(true);
      $g('gLevel').textContent = `🚗 Rush-hour drive · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = `⏱️ ${Math.ceil(s.goal - s.t)}s left`; $g('gLives').textContent = '← → or move the mouse to dodge';
    } else if (s.type === 'land') {
      const up = K('ArrowUp') && s.fuel > 0;
      s.vy += 130 * dt; if (up) { s.vy -= (sgHas(4) ? 380 : 300) * dt; s.fuel -= 20 * dt; }
      if (K('ArrowLeft')) s.vx -= 120 * dt; if (K('ArrowRight')) s.vx += 120 * dt;
      s.vx += s.wind * dt * .5; s.x += s.vx * dt; s.y += s.vy * dt;
      const ground = H - 40;
      cx.fillStyle = '#0b1026'; cx.fillRect(0, 0, W, H); snowBg(now); cx.fillStyle = '#e8f0ff'; cx.fillRect(0, ground, W, H - ground);
      cx.fillStyle = '#1e3a8a'; cx.fillRect(s.pad.x - 30, s.pad.y, s.pad.w + 60, ground - s.pad.y);
      cx.fillStyle = '#4ade80'; cx.fillRect(s.pad.x, s.pad.y - 6, s.pad.w, 6); cx.fillStyle = '#fff'; cx.font = 'bold 14px system-ui'; cx.textAlign = 'center'; cx.fillText('🎯 LAND HERE', s.pad.x + s.pad.w / 2, s.pad.y + 22); cx.textAlign = 'start';
      if (up) { cx.font = '26px serif'; cx.textAlign = 'center'; cx.fillText('🔥', s.x, s.y + 34); cx.textAlign = 'start'; }
      cx.save(); cx.translate(s.x - 40, s.y); cx.scale(.4, .4); drawSleigh(cx, 0, 0, sgd ? sgd.up : [], now); cx.restore();
      const bottom = s.y + 12;
      if (s.x < -60 || s.x > W + 60) return sgEnd(false, '🌌 You flew off the map!');
      if (bottom >= s.pad.y - 6 && s.x > s.pad.x && s.x < s.pad.x + s.pad.w && s.vy >= 0) {
        if (s.vy < s.safe && Math.abs(s.vx) < 80) return sgEnd(true);
        return sgEnd(false, `💥 Too fast! You hit the roof at ${Math.round(s.vy)} (safe is under ${s.safe}).`);
      }
      if (bottom >= ground || (bottom >= s.pad.y && s.x > s.pad.x - 30 && s.x < s.pad.x + s.pad.w + 30)) return sgEnd(false, '💥 You missed the landing pad!');
      $g('gLevel').textContent = `🛬 Rooftop landing · ${SG_LV[s.lv][0]}`;
      $g('gScore').textContent = `⬇️ ${Math.max(0, Math.round(s.vy))} ${s.vy < s.safe ? '✅' : '⚠️'}${s.fuel !== Infinity ? ` · ⛽ ${Math.max(0, Math.ceil(s.fuel))}` : ''}${s.wind ? ` · 💨 wind ${s.wind > 0 ? '→' : '←'}` : ''}`;
      $g('gLives').textContent = '↑ slow down · ← → move · land gently on the green pad';
    } else if (s.type === 'light') {
      if (K('ArrowUp')) s.v = Math.min(s.max, s.v + 240 * dt); else if (K('ArrowDown')) s.v = Math.max(0, s.v - (sgHas(10) ? 650 : 420) * dt); else s.v = Math.max(0, s.v - 40 * dt);
      s.pos += s.v * dt; const carX = W * .3, front = s.pos + 34, off = s.pos - carX, roadY = H * .55;
      cx.fillStyle = '#166534'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#374151'; cx.fillRect(0, roadY - 50, W, 100);
      cx.strokeStyle = '#facc15'; cx.lineWidth = 3; cx.setLineDash([30, 24]); cx.lineDashOffset = off % 54; cx.beginPath(); cx.moveTo(0, roadY); cx.lineTo(W, roadY); cx.stroke(); cx.setLineDash([]); cx.lineDashOffset = 0;
      for (const L of s.lights) {
        const sx = L.x - off; if (sx < -200 || sx > W + 200) continue;
        if (L.red) { cx.fillStyle = 'rgba(74,222,128,.25)'; cx.fillRect(sx - s.zone, roadY - 50, s.zone, 100); }
        cx.fillStyle = '#fff'; cx.fillRect(sx - 3, roadY - 50, 6, 100);
        cx.fillStyle = '#111'; cx.fillRect(sx + 10, roadY - 150, 26, 70); cx.fillStyle = '#111'; cx.fillRect(sx + 20, roadY - 80, 6, 30);
        cx.fillStyle = L.red ? '#ef4444' : '#3f1d1d'; cx.beginPath(); cx.arc(sx + 23, roadY - 135, 9, 0, 7); cx.fill();
        cx.fillStyle = L.red ? '#14532d' : '#22c55e'; cx.beginPath(); cx.arc(sx + 23, roadY - 98, 9, 0, 7); cx.fill();
        if (L.red) {
          if (front > L.x) return sgEnd(false, '🚨 You ran a red light!');
          if (front >= L.x - s.zone && s.v === 0) { L.wait += dt; if (L.wait > .7) L.red = false; } else L.wait = 0;
        }
      }
      carRect(cx, carX, roadY + 24, 0, 68, 34, '#ef4444', true);
      if (s.pos > s.end) return sgEnd(true);
      const nextRed = s.lights.find(L => L.red && L.x > front);
      $g('gLevel').textContent = `🚦 Red light stop · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = `🚦 ${s.lights.filter(L => L.x < front).length} / ${s.lights.length}`;
      $g('gLives').textContent = nextRed && front >= nextRed.x - s.zone ? (s.v ? 'Stop in the green zone!' : '✅ Wait for green…') : '↑ go · ↓ brake · stop in the green zone at red lights';
    } else if (s.type === 'jet') {
      if (K('ArrowDown')) s.vs += 12 * dt; if (K('ArrowUp')) s.vs -= 12 * dt; s.vs = Math.max(-8, Math.min(30, s.vs));
      if (K('ArrowLeft')) s.vx -= 30 * dt; if (K('ArrowRight')) s.vx += 30 * dt; s.vx += s.wind * dt * .3; s.vx *= 1 - .3 * dt; s.x += s.vx * dt;
      s.D -= s.v * dt; s.h -= s.vs * dt;
      const hy = H * .42 + s.vs * 3, f = W * .9, P = (u, z) => [W / 2 + (u - s.x) * f / z - s.vx * 2, hy + s.h * f / z];
      const sky = cx.createLinearGradient(0, 0, 0, hy); sky.addColorStop(0, '#1e3a8a'); sky.addColorStop(1, '#93c5fd'); cx.fillStyle = sky; cx.fillRect(0, 0, W, hy);
      cx.fillStyle = '#e2e8f0'; cx.fillRect(0, hy, W, H - hy);
      for (let z = 120; z < 4000; z *= 1.35) { const [, yy] = P(0, z); cx.fillStyle = 'rgba(148,163,184,.25)'; cx.fillRect(0, yy, W, 2); }
      const zN = Math.max(s.D, 8), zF = s.D + s.L;
      if (zF > 8) {
        const q = [P(-s.hw, zN), P(s.hw, zN), P(s.hw, zF), P(-s.hw, zF)]; cx.fillStyle = '#475569'; cx.beginPath(); q.forEach(([a, b], k) => k ? cx.lineTo(a, b) : cx.moveTo(a, b)); cx.closePath(); cx.fill();
        cx.strokeStyle = '#fff'; cx.lineWidth = 2; for (let z = Math.max(zN, s.D + 40); z < zF; z += 70) { const [a1, b1] = P(0, z), [a2, b2] = P(0, Math.min(zF, z + 30)); cx.beginPath(); cx.moveTo(a1, b1); cx.lineTo(a2, b2); cx.stroke(); }
        if (s.D > 8) { cx.fillStyle = '#fff'; for (let k = -3; k <= 3; k++) { if (!k) continue; const u = k * s.hw / 4, [a1, b1] = P(u - s.hw / 12, s.D), [a2, b2] = P(u + s.hw / 12, s.D + 40); cx.fillRect(a1, b2, Math.max(1, a2 - a1), Math.max(1, b1 - b2)); } }
        for (let z = Math.max(s.D - 400, 8); z < s.D; z += 50) for (const u of [-s.hw - 10, s.hw + 10]) { const [a, b] = P(u, z); cx.fillStyle = '#facc15'; cx.beginPath(); cx.arc(a, b, Math.max(1.5, 400 / z), 0, 7); cx.fill(); }
      }
      cx.fillStyle = '#111827'; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(W * .08, 0); cx.lineTo(W * .14, H * .75); cx.lineTo(0, H * .75); cx.fill();
      cx.beginPath(); cx.moveTo(W, 0); cx.lineTo(W * .92, 0); cx.lineTo(W * .86, H * .75); cx.lineTo(W, H * .75); cx.fill(); cx.fillRect(0, H * .75, W, H * .25);
      const ok = s.vs < s.safe; cx.font = 'bold 18px ui-monospace,monospace'; cx.fillStyle = '#4ade80';
      cx.fillText(`ALT  ${Math.max(0, Math.round(s.h))} m`, W * .18, H * .83); cx.fillText(`DIST ${Math.max(0, Math.round(s.D))} m`, W * .18, H * .89);
      cx.fillStyle = ok ? '#4ade80' : '#f87171'; cx.fillText(`SINK ${s.vs.toFixed(1)} m/s ${ok ? 'OK' : 'TOO FAST'}`, W * .5, H * .83);
      cx.fillStyle = Math.abs(s.x) < s.hw ? '#4ade80' : '#facc15'; cx.fillText(`LINE ${Math.abs(s.x) < s.hw ? 'ON RUNWAY' : (s.x > 0 ? '◀ steer left' : 'steer right ▶')}`, W * .5, H * .89);
      if (s.wind) { cx.fillStyle = '#93c5fd'; cx.fillText(`WIND ${s.wind > 0 ? '→' : '←'}`, W * .18, H * .95); }
      cx.strokeStyle = '#4ade80'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(W / 2 - 30, H * .42); cx.lineTo(W / 2 - 8, H * .42); cx.moveTo(W / 2 + 8, H * .42); cx.lineTo(W / 2 + 30, H * .42); cx.stroke();
      if (s.h <= 0) {
        if (s.D > 0) return sgEnd(false, '💥 You landed short of the runway!');
        if (Math.abs(s.x) >= s.hw) return sgEnd(false, '💥 You missed the runway to the side!');
        if (s.vs >= s.safe) return sgEnd(false, `💥 Hard landing! You hit at ${s.vs.toFixed(1)} m/s (safe is under ${s.safe}).`);
        return sgEnd(true);
      }
      if (s.D < -s.L) return sgEnd(false, '🛫 You flew past the whole runway!');
      $g('gLevel').textContent = `✈️ Jet landing · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = ''; $g('gLives').textContent = '↓ nose down · ↑ nose up · ← → line up · touch down gently';
    } else if (s.type === 'sub') {
      if (K('ArrowUp')) { s.vy -= 520 * dt; s.ty = null; } else if (K('ArrowDown')) { s.vy += 520 * dt; s.ty = null; } else s.vy *= 1 - 2.5 * dt;
      if (s.ty != null) s.vy += Math.sign(s.ty - s.y) * Math.min(Math.abs(s.ty - s.y) * 6, 520) * dt;
      s.vy = Math.max(-230, Math.min(230, s.vy)); s.y += s.vy * dt; s.pos += s.sp * dt;
      const mid = x => H / 2 + Math.sin(x / 400 + s.a) * H * .15 + Math.sin(x / 170 + s.b) * H * .05, sx = W * .25, wx = s.pos + sx;
      const g = Math.max(120, s.gap - s.t * 1.5);
      const bg = cx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0e7490'); bg.addColorStop(1, '#082f49'); cx.fillStyle = bg; cx.fillRect(0, 0, W, H);
      cx.fillStyle = '#3f2a1d'; cx.beginPath(); cx.moveTo(0, 0); for (let x = 0; x <= W; x += 8) cx.lineTo(x, mid(s.pos + x) - g / 2); cx.lineTo(W, 0); cx.fill();
      cx.beginPath(); cx.moveTo(0, H); for (let x = 0; x <= W; x += 8) cx.lineTo(x, mid(s.pos + x) + g / 2); cx.lineTo(W, H); cx.fill();
      s.next -= dt; if (s.next <= 0) { s.next = Math.max(.5, 1.6 - s.lv * .22) * (.7 + Math.random() * .6); const mx = s.pos + W + 40; s.mines.push({ x: mx, y: mid(mx) + (Math.random() - .5) * g * .55, ph: Math.random() * 6 }); }
      s.mines = s.mines.filter(m => m.x > s.pos - 60 && !m.gone);
      for (const m of s.mines) { const mx = m.x - s.pos, my = m.y + Math.sin(s.t * 2 + m.ph) * 8;
        if (sgHas(11)) { cx.strokeStyle = 'rgba(248,113,113,.6)'; cx.lineWidth = 2; cx.beginPath(); cx.arc(mx, my, 30 + Math.sin(s.t * 6) * 4, 0, 7); cx.stroke(); }
        cx.fillStyle = '#111'; cx.beginPath(); cx.arc(mx, my, 14, 0, 7); cx.fill(); cx.strokeStyle = '#111'; cx.lineWidth = 3; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; cx.beginPath(); cx.moveTo(mx + Math.cos(a) * 12, my + Math.sin(a) * 12); cx.lineTo(mx + Math.cos(a) * 20, my + Math.sin(a) * 20); cx.stroke(); }
        if (s.inv <= 0 && Math.hypot(mx - sx, my - s.y) < 34) { if (sgShield(s)) { m.gone = true; continue; } return sgEnd(false, '💥 Boom! You hit a sea mine.'); } }
      if (Math.random() < .3) s.bub.push({ x: sx - 34, y: s.y, r: 2 + Math.random() * 3 }); for (const b of s.bub) { b.x -= 60 * dt; b.y -= 40 * dt; } s.bub = s.bub.filter(b => b.y > 0 && b.x > 0).slice(-40);
      cx.fillStyle = 'rgba(255,255,255,.5)'; for (const b of s.bub) { cx.beginPath(); cx.arc(b.x, b.y, b.r, 0, 7); cx.fill(); }
      cx.fillStyle = '#facc15'; cx.beginPath(); cx.ellipse(sx, s.y, 34, 14, 0, 0, 7); cx.fill(); cx.fillRect(sx - 8, s.y - 24, 18, 12); cx.fillRect(sx + 2, s.y - 32, 3, 10);
      cx.fillStyle = '#0ea5e9'; for (const k of [-14, 0, 14]) { cx.beginPath(); cx.arc(sx + k, s.y, 4, 0, 7); cx.fill(); }
      cx.fillStyle = '#a16207'; cx.fillRect(sx - 40, s.y - 6 + Math.sin(s.t * 30) * 4, 5, 12);
      if (s.inv > 0) { cx.strokeStyle = '#38bdf8'; cx.lineWidth = 3; cx.beginPath(); cx.arc(sx, s.y, 46, 0, 7); cx.stroke(); }
      for (const dx of [-30, 0, 30]) { const m = mid(wx + dx); if (s.inv <= 0 && (s.y - 13 < m - g / 2 || s.y + 13 > m + g / 2)) { if (sgShield(s)) { s.y = m; s.vy = 0; break; } return sgEnd(false, '💥 Crunch! You scraped the rocks.'); } }
      if (s.t >= s.goal) return sgEnd(true);
      $g('gLevel').textContent = `🚢 Submarine dive · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = `⏱️ ${Math.ceil(s.goal - s.t)}s left${s.field ? ' · 🛡️' : ''}`; $g('gLives').textContent = '↑ ↓ or move the mouse up and down · avoid rocks and mines';
    } else if (s.type === 'heli') {
      s.gust = s.A * Math.sin(s.t * .8) + s.A * .5 * Math.sin(s.t * 2.3 + 1);
      const keyed = K('ArrowUp') || K('ArrowDown') || K('ArrowLeft') || K('ArrowRight');
      if (keyed) s.mx = null;
      if (s.mx != null) {
        // Mouse flying: the helicopter flies toward your pointer and slows down when it gets there.
        s.vx += Math.max(-260, Math.min(260, (s.mx - s.x) * 2.2 - s.vx * 1.6)) * dt * 2;
        s.vy += Math.max(-260, Math.min(260, (s.my - s.y) * 2.2 - s.vy * 1.6)) * dt * 2;
      } else {
        const assist = s.lv < 3 && !K('ArrowUp') && !K('ArrowDown');
        if (!assist) s.vy += 200 * dt; if (K('ArrowUp')) s.vy -= 420 * dt; if (K('ArrowDown')) s.vy += 150 * dt;
        if (assist) s.vy *= 1 - 5 * dt;
        if (K('ArrowLeft')) s.vx -= 230 * dt; if (K('ArrowRight')) s.vx += 230 * dt;
        if (s.lv < 3 && !K('ArrowLeft') && !K('ArrowRight')) s.vx *= 1 - 3 * dt;
      }
      s.vx += s.gust * dt; s.vx *= 1 - 1.2 * dt; s.vy *= 1 - .8 * dt;
      // (Easy/Medium have hover assist: falling slows down when you let go.)
      s.x += s.vx * dt; s.y += s.vy * dt;
      const ground = H - 60; if (s.y > ground - 20) { if (s.vy > 260) return sgEnd(false, '💥 You crashed into the ground!'); s.y = ground - 20; s.vy = 0; s.vx *= .8; }
      if (s.x < -40 || s.x > W + 40 || s.y < -40) return sgEnd(false, '🌪️ The wind blew you away!');
      const b = s.box, inBox = s.x > b.x && s.x < b.x + b.w && s.y > b.y && s.y < b.y + b.h;
      s.hold2 = inBox ? s.hold2 + dt : 0; if (s.hold2 >= s.need) return sgEnd(true); if (s.t > s.limit) return sgEnd(false, "⏰ Time's up!");
      const sk = cx.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#7dd3fc'); sk.addColorStop(1, '#e0f2fe'); cx.fillStyle = sk; cx.fillRect(0, 0, W, H);
      cx.fillStyle = '#f8fafc'; cx.fillRect(0, ground, W, H - ground);
      cx.fillStyle = '#64748b'; cx.fillRect(b.x + b.w / 2 - 50, ground - 8, 100, 8); cx.font = '28px serif'; cx.textAlign = 'center'; cx.fillText('🎁', b.x + b.w / 2, ground - 16);
      cx.strokeStyle = inBox ? '#22c55e' : '#f59e0b'; cx.lineWidth = 3; cx.setLineDash([10, 6]); cx.strokeRect(b.x, b.y, b.w, b.h); cx.setLineDash([]);
      cx.fillStyle = '#16a34a'; cx.fillRect(b.x, b.y - 14, b.w * Math.min(1, s.hold2 / s.need), 8); cx.strokeStyle = '#14532d'; cx.lineWidth = 1; cx.strokeRect(b.x, b.y - 14, b.w, 8);
      if (s.A) { cx.fillStyle = 'rgba(255,255,255,.7)'; for (let k = 0; k < 6; k++) { const yy = 80 + k * 90, xx = ((s.t * 200 * Math.sign(s.gust || 1) + k * 260) % (W + 200) + W + 200) % (W + 200) - 100; cx.fillRect(xx, yy, 60, 2); } }
      cx.save(); cx.translate(s.x, s.y); cx.rotate(Math.max(-.3, Math.min(.3, s.vx / 400)));
      cx.fillStyle = '#dc2626'; cx.beginPath(); cx.ellipse(0, 0, 30, 16, 0, 0, 7); cx.fill(); cx.fillRect(-60, -4, 34, 7); cx.fillRect(-64, -12, 6, 16);
      cx.fillStyle = '#bae6fd'; cx.beginPath(); cx.ellipse(12, -3, 12, 9, 0, 0, 7); cx.fill();
      cx.strokeStyle = '#111'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(-20, 22); cx.lineTo(24, 22); cx.moveTo(-10, 14); cx.lineTo(-10, 22); cx.moveTo(14, 14); cx.lineTo(14, 22); cx.stroke();
      cx.fillRect(-2, -22, 4, 8); const r = 44 * Math.abs(Math.cos(s.t * 40)); cx.beginPath(); cx.moveTo(-r, -22); cx.lineTo(r, -22); cx.stroke(); cx.restore(); cx.textAlign = 'start';
      $g('gLevel').textContent = `🚁 Helicopter hover · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = `⏱️ ${Math.ceil(s.limit - s.t)}s · hover ${s.hold2.toFixed(1)} / ${s.need}s`;
      $g('gLives').textContent = (s.lv < 3 ? 'Easiest: point the mouse inside the box · or ↑ up ↓ down ← → (it holds its height)' : 'Mouse or ↑ lift · ← → move') + ' · stay in the box until the green bar fills' + (s.A ? ' · watch the wind!' : '');
    } else if (s.type === 'train') {
      if (K('ArrowUp')) s.v = Math.min(s.max, s.v + 110 * dt); else if (K('ArrowDown')) s.v = Math.max(0, s.v - s.brake * dt); else s.v = Math.max(0, s.v - 8 * dt);
      s.pos += s.v * dt; const tx = W * .35, front = s.pos + 150, off = s.pos - tx + 150, ry = H * .6;
      cx.fillStyle = '#bfdbfe'; cx.fillRect(0, 0, W, ry - 40); cx.fillStyle = '#f1f5f9'; cx.fillRect(0, ry - 40, W, H);
      cx.fillStyle = '#78350f'; for (let x = -((off) % 40); x < W; x += 40) cx.fillRect(x, ry + 14, 10, 14); cx.fillStyle = '#6b7280'; cx.fillRect(0, ry + 12, W, 4); cx.fillRect(0, ry + 24, W, 4);
      for (const st of s.st) { const sx = st.x - off; if (sx < -400 || sx > W + 400) continue;
        cx.fillStyle = '#94a3b8'; cx.fillRect(sx - 340, ry - 10, 400, 22); cx.fillStyle = '#b91c1c'; cx.fillRect(sx - 300, ry - 110, 280, 60); cx.fillStyle = '#fff'; cx.font = 'bold 16px system-ui'; cx.fillText('🚉 STATION', sx - 230, ry - 74);
        cx.fillStyle = st.done ? 'rgba(34,197,94,.5)' : 'rgba(250,204,21,.6)'; cx.fillRect(sx - s.zone, ry - 14, s.zone, 6); cx.fillStyle = '#111'; cx.fillRect(sx - 2, ry - 50, 4, 40); cx.fillStyle = st.done ? '#22c55e' : '#facc15'; cx.fillRect(sx - 14, ry - 62, 28, 14);
        if (!st.done) {
          if (front > st.x + 4) return sgEnd(false, '🚉 You missed the station!');
          if (front >= st.x - s.zone && s.v === 0) { st.wait += dt; if (st.wait > 1) st.done = true; } else st.wait = 0;
        } }
      for (let k = 0; k < 3; k++) { const x = tx - k * 110; cx.fillStyle = k ? '#15803d' : '#dc2626'; cx.fillRect(x - 100 + 150 - 150, ry - 48, 100, 50); cx.fillStyle = '#fef9c3'; cx.fillRect(x - 85, ry - 40, 22, 16); cx.fillRect(x - 55, ry - 40, 22, 16);
        cx.fillStyle = '#111'; for (const wx of [x - 80, x - 20]) { cx.beginPath(); cx.arc(wx, ry + 6, 10, 0, 7); cx.fill(); } }
      cx.fillStyle = '#111'; cx.fillRect(tx - 30, ry - 72, 14, 24);
      const left = s.st.filter(st => !st.done).length; if (!left && s.pos > s.st[s.st.length - 1].x) return sgEnd(true); if (!left) { s.v = Math.max(s.v, 60); }
      if (s.limit && s.t > s.limit) return sgEnd(false, "⏰ Time's up! The passengers are late.");
      const nx = s.st.find(st => !st.done), dist = nx ? Math.round(nx.x - front) : 0;
      $g('gLevel').textContent = `🚂 Train station stop · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = `🚉 ${s.st.length - left} / ${s.st.length}${s.limit ? ` · ⏱️ ${Math.ceil(s.limit - s.t)}s` : ''}`;
      $g('gLives').textContent = nx ? (dist <= s.zone && dist >= 0 ? (s.v ? '🛑 Brake now!' : '✅ Passengers boarding…') : `Next station in ${dist} m · ↑ go · ↓ brake`) : '🏁 All stations done!';
    } else if (s.type === 'cannon') {
      if (K('ArrowUp')) s.ang = Math.min(80, s.ang + 40 * dt); if (K('ArrowDown')) s.ang = Math.max(10, s.ang - 40 * dt);
      if (K('ArrowRight')) s.pow = Math.min(950, s.pow + 260 * dt); if (K('ArrowLeft')) s.pow = Math.max(200, s.pow - 260 * dt);
      const ground = H - 60, cx0 = 90, cy0 = ground - 30, rad = s.ang * Math.PI / 180, ty = ground - 120;
      cx.fillStyle = '#0b1026'; cx.fillRect(0, 0, W, H); snowBg(now); cx.fillStyle = '#e8f0ff'; cx.fillRect(0, ground, W, H - ground);
      cx.fillStyle = '#2563eb'; cx.fillRect(s.tx - s.tw / 2 - 30, ty, s.tw + 60, ground - ty); cx.fillStyle = '#7f1d1d'; cx.beginPath(); cx.moveTo(s.tx - s.tw / 2 - 40, ty); cx.lineTo(s.tx, ty - 50); cx.lineTo(s.tx + s.tw / 2 + 40, ty); cx.fill();
      cx.fillStyle = '#facc15'; cx.fillRect(s.tx - s.tw / 2, ty - 62, s.tw, 12); cx.font = 'bold 13px system-ui'; cx.textAlign = 'center'; cx.fillStyle = '#fff'; cx.fillText('🎯 TARGET', s.tx, ty - 72);
      if (sgHas(22) && !s.ball) { cx.fillStyle = 'rgba(248,113,113,.8)'; let bx = cx0, by = cy0, vx = Math.cos(rad) * s.pow, vy = -Math.sin(rad) * s.pow; for (let k = 0; k < 90; k++) { vx += s.wind * .05; vy += 500 * .05; bx += vx * .05; by += vy * .05; if (by > ground) break; if (k % 2 === 0) { cx.beginPath(); cx.arc(bx, by, 2.5, 0, 7); cx.fill(); } } }
      cx.save(); cx.translate(cx0, cy0); cx.rotate(-rad); cx.fillStyle = '#374151'; cx.fillRect(0, -10, 56, 20); cx.restore(); cx.fillStyle = '#7c2d12'; cx.beginPath(); cx.arc(cx0, cy0 + 8, 22, 0, 7); cx.fill();
      if (s.ball) { const bl = s.ball; bl.vx += s.wind * dt; bl.vy += 500 * dt; bl.x += bl.vx * dt; bl.y += bl.vy * dt; gift(bl.x, bl.y, 22, '#dc2626', bl.x / 30);
        if (bl.vy > 0 && bl.y >= ty - 62 && bl.y <= ty - 40 && Math.abs(bl.x - s.tx) < s.tw / 2) { s.hits++; s.ball = null; s.tx = W * (.45 + Math.random() * .4); }
        else if (bl.y > ground || bl.x > W + 50 || bl.x < -50 || (bl.y > ty - 50 && Math.abs(bl.x - s.tx) < s.tw / 2 + 40)) s.ball = null; }
      cx.textAlign = 'start';
      if (s.hits >= s.need) return sgEnd(true);
      if (!s.ball && s.shots + s.hits < s.need) return sgEnd(false, `🎯 Out of presents! You hit ${s.hits} of ${s.need}.`);
      if (!s.ball && s.shots <= 0) return sgEnd(false, `🎯 Out of presents! You hit ${s.hits} of ${s.need}.`);
      $g('gLevel').textContent = `🎯 Present cannon · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = `🎯 ${s.hits} / ${s.need} · 🎁 ${s.shots} left${s.wind ? ` · 💨 ${s.wind > 0 ? '→' : '←'}` : ''}`;
      $g('gLives').textContent = `↑↓ angle ${Math.round(s.ang)}° · ←→ power ${Math.round(s.pow / 9.5)}% · Space / click to fire`;
    } else if (s.type === 'dock') {
      const th = 70, burn = (K('ArrowUp') || K('ArrowDown') || K('ArrowLeft') || K('ArrowRight')) && s.fuel > 0;
      if (s.fuel > 0) { if (K('ArrowUp')) s.vy -= th * dt; if (K('ArrowDown')) s.vy += th * dt; if (K('ArrowLeft')) s.vx -= th * dt; if (K('ArrowRight')) s.vx += th * dt; }
      if (burn) s.fuel -= 10 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      const px = W * .8, py = s.sy + Math.sin(s.t * .5) * s.amp;
      cx.fillStyle = '#020617'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#fff'; for (let k = 0; k < 80; k++) cx.fillRect((k * 137) % W, (k * 89) % H, 2, 2);
      cx.fillStyle = '#1d4ed8'; cx.beginPath(); cx.arc(W * .3, H + 520, 600, 0, 7); cx.fill();
      cx.fillStyle = '#94a3b8'; cx.fillRect(px, py - 160, 120, 320); cx.fillStyle = '#334155'; cx.fillRect(px + 120, py - 30, 160, 60);
      cx.fillStyle = '#1e40af'; cx.fillRect(px + 20, py - 250, 80, 80); cx.fillRect(px + 20, py + 170, 80, 80);
      cx.fillStyle = '#020617'; cx.fillRect(px - 2, py - s.port / 2, 40, s.port); cx.strokeStyle = '#4ade80'; cx.lineWidth = 3; cx.strokeRect(px - 2, py - s.port / 2, 40, s.port);
      cx.save(); cx.translate(s.x, s.y); cx.fillStyle = '#f8fafc'; cx.beginPath(); cx.moveTo(34, 0); cx.lineTo(10, -12); cx.lineTo(-26, -12); cx.lineTo(-26, 12); cx.lineTo(10, 12); cx.closePath(); cx.fill();
      cx.fillStyle = '#ef4444'; cx.fillRect(-26, -18, 12, 6); cx.fillRect(-26, 12, 12, 6); cx.fillStyle = '#38bdf8'; cx.beginPath(); cx.arc(12, 0, 5, 0, 7); cx.fill();
      if (burn) { cx.font = '16px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; if (K('ArrowRight')) cx.fillText('🔥', -36, 0); if (K('ArrowLeft')) cx.fillText('🔥', 44, 0); if (K('ArrowUp')) cx.fillText('🔥', 0, 22); if (K('ArrowDown')) cx.fillText('🔥', 0, -22); cx.textAlign = 'start'; cx.textBaseline = 'alphabetic'; }
      cx.restore();
      const nose = s.x + 34, sp = Math.hypot(s.vx, s.vy);
      if (nose >= px) {
        if (Math.abs(s.y - py) < s.port / 2 - 10) { if (s.vx < s.safe && Math.abs(s.vy) < 30) return sgEnd(true); return sgEnd(false, `💥 Too fast! You hit the port at ${Math.round(s.vx)} (safe is under ${s.safe}).`); }
        return sgEnd(false, '💥 You crashed into the space station!');
      }
      if (s.x < -40 || s.y < -40 || s.y > H + 40) return sgEnd(false, '🌌 You drifted off into space!');
      $g('gLevel').textContent = `🛰️ Space docking · ${SG_LV[s.lv][0]}`;
      $g('gScore').textContent = `🚀 speed ${Math.round(sp)} ${s.vx < s.safe ? '✅' : '⚠️'}${s.fuel !== Infinity ? ` · ⛽ ${Math.max(0, Math.ceil(s.fuel))}` : ''}`;
      $g('gLives').textContent = sgHas(23) ? `🖥️ ${Math.abs(s.y - py) > 8 ? (s.y < py ? 'go DOWN ↓' : 'go UP ↑') : 'height OK'} · ${s.vx > s.safe * .8 ? 'SLOW DOWN ←' : s.vx < 15 ? 'go forward →' : 'speed OK'}` : 'Arrow keys fire thrusters · glide slowly into the green port';
    } else if (s.type === 'boat') {
      if (K('ArrowLeft')) { s.x -= 600 * dt; s.tx = null; } if (K('ArrowRight')) { s.x += 600 * dt; s.tx = null; }
      if (s.tx != null) s.x += Math.sign(s.tx - s.x) * Math.min(Math.abs(s.tx - s.x), 650 * dt); s.x = Math.max(30, Math.min(W - 30, s.x));
      const by = H * .75; s.next -= dt;
      if (s.next <= 0 && s.made + s.miss + s.gates.length < s.goal + s.misses + 2) { s.next = Math.max(1.2, 1.8 - s.lv * .12); const last = s.gates.length ? s.gates[s.gates.length - 1].x : W / 2; const lo = Math.max(s.gap / 2 + 40, last - 320), hi = Math.min(W - s.gap / 2 - 40, last + 320); const gx = lo + Math.random() * Math.max(0, hi - lo); s.gates.push({ x: gx, y: -40 }); }
      for (const g of s.gates) g.y += s.sp * dt;
      cx.fillStyle = '#0369a1'; cx.fillRect(0, 0, W, H); cx.strokeStyle = 'rgba(255,255,255,.18)'; cx.lineWidth = 2;
      for (let k = 0; k < 14; k++) { const yy = ((k * 70 + s.t * s.sp) % (H + 70)) - 35; cx.beginPath(); cx.moveTo((k * 173) % W, yy); cx.quadraticCurveTo((k * 173) % W + 20, yy - 8, (k * 173) % W + 40, yy); cx.stroke(); }
      for (const g of s.gates) {
        if (!g.done && g.y >= by) { g.done = true; if (Math.abs(s.x - g.x) < s.gap / 2 - 12) { s.made++; g.ok = true; } else { s.miss++; g.ok = false; } }
        for (const sx of [g.x - s.gap / 2, g.x + s.gap / 2]) { cx.fillStyle = g.done ? (g.ok ? '#22c55e' : '#ef4444') : '#f97316'; cx.beginPath(); cx.arc(sx, g.y, 12, 0, 7); cx.fill(); cx.fillStyle = '#fff'; cx.fillRect(sx - 12, g.y - 2, 24, 4); }
        if (!g.done) { cx.strokeStyle = 'rgba(255,255,255,.35)'; cx.setLineDash([6, 8]); cx.beginPath(); cx.moveTo(g.x - s.gap / 2 + 12, g.y); cx.lineTo(g.x + s.gap / 2 - 12, g.y); cx.stroke(); cx.setLineDash([]); }
      }
      s.gates = s.gates.filter(g => g.y < H + 40);
      s.wake.push({ x: s.x, y: by + 24, a: 1 }); for (const w of s.wake) { w.y += s.sp * dt; w.a -= dt; } s.wake = s.wake.filter(w => w.a > 0);
      for (const w of s.wake) { cx.fillStyle = `rgba(255,255,255,${w.a * .6})`; cx.beginPath(); cx.arc(w.x, w.y, 6 * (2 - w.a), 0, 7); cx.fill(); }
      cx.fillStyle = '#f8fafc'; cx.beginPath(); cx.moveTo(s.x, by - 30); cx.lineTo(s.x + 16, by - 4); cx.lineTo(s.x + 14, by + 24); cx.lineTo(s.x - 14, by + 24); cx.lineTo(s.x - 16, by - 4); cx.closePath(); cx.fill();
      cx.fillStyle = '#dc2626'; cx.fillRect(s.x - 10, by + 2, 20, 12); cx.font = '18px serif'; cx.textAlign = 'center'; cx.fillText('🎅', s.x, by + 2); cx.textAlign = 'start';
      if (s.miss > s.misses) return sgEnd(false, `🚩 You missed ${s.miss} gates!`);
      if (s.made >= s.goal) return sgEnd(true);
      $g('gLevel').textContent = `🚤 Speedboat slalom · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = `🚩 ${s.made} / ${s.goal} · misses ${s.miss} / ${s.misses}`; $g('gLives').textContent = '← → or the mouse · drive between the orange buoys';
    } else if (s.type === 'crane') {
      const ground = H - 50, ch = 40, cw = 90, hookY = 110, hx = W / 2 + Math.sin(s.t * s.w) * Math.min(W * .35, 320), topY = ground - s.stack.length * ch;
      cx.fillStyle = '#fde68a'; cx.fillRect(0, 0, W, H); const sk = cx.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#fb923c'); sk.addColorStop(1, '#fde68a'); cx.fillStyle = sk; cx.fillRect(0, 0, W, H);
      cx.fillStyle = '#78716c'; cx.fillRect(0, ground, W, H - ground);
      cx.fillStyle = '#facc15'; cx.fillRect(40, 60, W - 80, 14); cx.fillRect(40, 60, 18, ground - 60);
      s.stack.forEach((x, k) => { if (!k) { cx.fillStyle = '#57534e'; cx.fillRect(x - cw / 2 - 10, ground - 8, cw + 20, 8); return; } cx.fillStyle = ['#dc2626', '#16a34a', '#2563eb', '#a855f7', '#f59e0b'][k % 5]; cx.fillRect(x - cw / 2, ground - k * ch, cw, ch - 2); cx.fillStyle = '#fde68a'; cx.fillRect(x - 6, ground - k * ch, 12, ch - 2); });
      if (!s.crate) { cx.strokeStyle = '#111'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(hx, 74); cx.lineTo(hx, hookY); cx.stroke(); cx.fillStyle = '#ea580c'; cx.fillRect(hx - cw / 2, hookY, cw, ch - 2); cx.fillStyle = '#fde68a'; cx.fillRect(hx - 6, hookY, 12, ch - 2); }
      else { const c = s.crate; c.vy += 900 * dt; c.y += c.vy * dt; cx.fillStyle = '#ea580c'; cx.fillRect(c.x - cw / 2, c.y, cw, ch - 2);
        cx.strokeStyle = '#111'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(hx, 74); cx.lineTo(hx, hookY); cx.stroke();
        const top = s.stack[s.stack.length - 1];
        if (c.y >= topY) { if (Math.abs(c.x - top) < s.tol) s.stack.push(c.x); else { s.lives--; s.fall.push({ x: c.x, y: topY - ch, vy: 0, r: 0, d: Math.sign(c.x - top) || 1 }); } s.crate = null; } }
      for (const f of s.fall) { f.vy += 900 * dt; f.y += f.vy * dt; f.r += f.d * 3 * dt; cx.save(); cx.translate(f.x, f.y); cx.rotate(f.r); cx.fillStyle = '#ea580c'; cx.fillRect(-cw / 2, 0, cw, ch - 2); cx.restore(); } s.fall = s.fall.filter(f => f.y < H + 60);
      const got = s.stack.length - 1;
      if (got >= s.need) return sgEnd(true);
      if (s.lives <= 0 && !s.fall.length) return sgEnd(false, `📦 Crates tumbled! You stacked ${got} of ${s.need}.`);
      $g('gLevel').textContent = `🏗️ Crane stacking · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = `📦 ${got} / ${s.need} · ${'❤️'.repeat(Math.max(0, s.lives))}`; $g('gLives').textContent = 'Space / click to drop the crate onto the stack';
    } else if (s.type === 'katana') {
      const me = s.me, cp = s.cpu, ground = H * .62, fast = sgHas(33);
      const slash = f => { if (f.cd <= 0 && f.sl <= 0 && (f.blk <= 0 || f === me)) { if (f === me) f.blk = 0; f.sl = .28; f.hit = false; f.cd = f === me && katHas(1) ? .41 : .55; } };
      if (!s.end) {
        const acc = (fast ? 1500 : 1100) * (katHas(1) ? 1.3 : 1); if (me.y === 0) { if (K('ArrowLeft')) { me.vx -= acc * dt; me.face = -1; } if (K('ArrowRight')) { me.vx += acc * dt; me.face = 1; } }
        if (K('ArrowUp') || keys[' ']) slash(me);
        me.blk = K('ArrowDown') && me.sl <= 0 ? (fast ? .5 : .3) + (katHas(2) ? .3 : 0) : Math.max(0, me.blk - dt);
        // computer samurai
        const d = me.x - cp.x, ad = Math.abs(d); cp.face = Math.sign(d) || cp.face;
        if (cp.y === 0) { const edge = cp.x < s.L + 50 ? 1 : cp.x > s.R - 50 ? -1 : 0; if (edge) cp.vx += edge * 900 * dt; else if (ad > 70) cp.vx += Math.sign(d) * 700 * dt; else if (ad < 45) cp.vx -= Math.sign(d) * 400 * dt; }
        if (me.sl > .18 && ad < 110 && !cp.seen) { cp.seen = true; if (Math.random() < s.ai.block) cp.blkT = s.ai.react * .6; }
        if (me.sl <= 0) cp.seen = false;
        if (cp.blkT != null) { cp.blkT -= dt; if (cp.blkT <= 0) { cp.blk = .35; cp.blkT = null; } } cp.blk = Math.max(0, cp.blk - dt);
        if (ad < 95 && cp.cd <= 0 && cp.sl <= 0 && !cp.wind) cp.wind = s.ai.wind; if (cp.wind) { cp.wind -= dt; if (cp.wind <= 0) { cp.wind = 0; slash(cp); } }
      }
      for (const [f, o, kb0] of [[me, cp, 430 * (sgHas(32) ? 1.3 : 1) * (katHas(0) ? 1.25 : 1)], [cp, me, s.ai.knock * (katHas(3) ? .7 : 1)]]) {
        const reach = f === me && katHas(4) ? 124 : 95, kb = kb0 * (f === me && katHas(5) && (me.hits || 0) % 3 === 2 ? 2 : 1);
        f.cd -= dt; if (f.sl > 0) { f.sl -= dt; if (!f.hit && f.sl < .16) { f.hit = true; const dx = o.x - f.x; if (Math.abs(dx) < reach && Math.sign(dx) === f.face && o.y === 0) {
          if (o.blk > 0 && o.face === -f.face) { o.vx += f.face * kb * .25; f.vx -= f.face * (o === me && katHas(2) ? 520 : 160); s.msg = o === me ? '🛡️ Blocked!' : '🛡️ They blocked!'; }
          else { o.vx += f.face * kb * (1 + o.dmg); o.dmg += .35; if (f === me) me.hits = (me.hits || 0) + 1; s.msg = o === me ? '💥 You got hit!' : kb > kb0 ? '🐉 DRAGON STRIKE!' : '💥 Great hit!'; } } } }
        if (f === me && f.sl > .2 && !f.gust && katHas(7)) { f.gust = true; o.vx += f.face * 120; } if (f.sl <= 0) f.gust = false;
        f.vx *= 1 - (f === me && katHas(6) ? 9 : 5) * dt; f.x += f.vx * dt;
        if (f.y === 0 && (f.x < s.L || f.x > s.R)) f.vy = 1; if (f.vy) { f.vy += 1200 * dt; f.y += f.vy * dt; }
      }
      if (!s.end && me.y > 0 && katHas(8) && !s.phx) { s.phx = true; me.y = 0; me.vy = 0; me.vx = 0; me.x = (s.L + s.R) / 2; me.dmg = 0; s.msg = '🔥 Phoenix feather saved you!'; }
      if (!s.end && cp.y > 0) s.end = { win: true, t: s.t }; if (!s.end && me.y > 0) s.end = { win: false, t: s.t };
      if (s.end && s.t - s.end.t > 1.1) return s.end.win ? sgEnd(true) : sgEnd(false, '🌊 You were knocked off the arena!');
      const bg = cx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#fca5a5'); bg.addColorStop(.6, '#fde68a'); bg.addColorStop(1, '#1e3a8a'); cx.fillStyle = bg; cx.fillRect(0, 0, W, H);
      cx.fillStyle = '#ffffff'; cx.beginPath(); cx.arc(W * .5, H * .3, 70, 0, 7); cx.fill(); cx.fillStyle = '#1e40af'; cx.fillRect(0, ground + 60, W, H);
      cx.fillStyle = '#92400e'; cx.fillRect(s.L, ground, s.R - s.L, 26); cx.fillStyle = '#78350f'; for (const x of [s.L + 20, s.R - 30]) cx.fillRect(x, ground + 26, 12, 80);
      cx.strokeStyle = '#fbbf24'; cx.lineWidth = 3; cx.strokeRect(s.L, ground, s.R - s.L, 26);
      for (const f of [me, cp]) { const fx = f.x, fy = ground + f.y;
        cx.fillStyle = f.col; cx.fillRect(fx - 14, fy - 62, 28, 44); cx.fillStyle = '#fcd9b6'; cx.beginPath(); cx.arc(fx, fy - 74, 13, 0, 7); cx.fill();
        cx.fillStyle = f === me ? '#facc15' : '#ef4444'; cx.fillRect(fx - 14, fy - 82, 28, 5); cx.fillStyle = '#111'; cx.fillRect(fx - 12, fy - 18, 9, 18); cx.fillRect(fx + 3, fy - 18, 9, 18);
        const ang = f.blk > 0 ? -Math.PI / 2 * .9 : f.sl > 0 ? (-.9 + (1 - f.sl / .28) * 1.9) : f.wind ? -1.2 : .5;
        const mine = f === me, blade = mine && katHas(4) ? `hsl(${(now / 4) % 360},90%,60%)` : mine && katHas(0) ? '#f97316' : '#e5e7eb', len = mine && katHas(4) ? 80 : 62;
        cx.save(); cx.translate(fx + f.face * 10, fy - 50); cx.scale(f.face, 1); cx.rotate(ang); if (mine && (katHas(0) || katHas(5))) { cx.shadowColor = katHas(5) ? '#22c55e' : '#f97316'; cx.shadowBlur = 14; }
        cx.strokeStyle = blade; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(len, 0); cx.stroke(); cx.shadowBlur = 0; cx.strokeStyle = '#111'; cx.lineWidth = 6; cx.beginPath(); cx.moveTo(-10, 0); cx.lineTo(4, 0); cx.stroke(); cx.restore();
        if (f.wind) { cx.fillStyle = '#ef4444'; cx.font = 'bold 22px system-ui'; cx.textAlign = 'center'; cx.fillText('!', fx, fy - 98); cx.textAlign = 'start'; }
        cx.fillStyle = f.dmg > 1 ? '#dc2626' : f.dmg > .5 ? '#ea580c' : '#111'; cx.font = 'bold 16px system-ui'; cx.textAlign = 'center'; cx.fillText(Math.round(f.dmg * 100) + '%', fx, fy - 112); cx.textAlign = 'start';
        if (f.blk > 0) { cx.strokeStyle = 'rgba(56,189,248,.8)'; cx.lineWidth = 3; cx.beginPath(); cx.arc(fx + f.face * 20, fy - 50, 36, -1.2, 1.2); cx.stroke(); } }
      $g('gLevel').textContent = `⚔️ Katana duel · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = s.msg;
      $g('gLives').textContent = '← → move · ↑ or Space slash · ↓ block · every hit raises the % so they fly farther!';
    } else if (s.type === 'archer') {
      const ty = H * .25, ay = H - 90; s.tx += s.dir * s.tsp * dt; if (s.tx < 80 || s.tx > W - 80) s.dir *= -1;
      cx.fillStyle = '#14532d'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#166534'; cx.fillRect(0, H * .6, W, H);
      for (const [r, c] of [[1, '#fff'], [.7, '#dc2626'], [.4, '#fff'], [.15, '#dc2626']]) { cx.fillStyle = c; cx.beginPath(); cx.arc(s.tx, ty, s.tr * r, 0, 7); cx.fill(); }
      if (s.arrow) { s.arrow.y -= 900 * dt; cx.strokeStyle = '#78350f'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(s.arrow.x, s.arrow.y); cx.lineTo(s.arrow.x, s.arrow.y + 30); cx.stroke();
        if (s.arrow.y <= ty) { if (Math.abs(s.arrow.x - s.tx) < s.tr) s.hits++; s.arrow = null; } }
      cx.font = '44px serif'; cx.textAlign = 'center'; cx.fillText('🧝', W / 2, ay + 30); cx.textAlign = 'start';
      if (s.hits >= s.need) return sgEnd(true);
      if (!s.arrow && s.arrows + s.hits < s.need) return sgEnd(false, `🏹 Out of arrows! You hit ${s.hits} of ${s.need}.`);
      $g('gLevel').textContent = `🏹 Elf archery · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = `🎯 ${s.hits} / ${s.need} · 🏹 ${s.arrows} left`; $g('gLives').textContent = 'Space / click to shoot straight up when the target is above the elf';
    } else if (s.type === 'carrot') {
      if (K('ArrowLeft')) { s.x -= 560 * dt; s.tx = null; } if (K('ArrowRight')) { s.x += 560 * dt; s.tx = null; }
      if (s.tx != null) s.x += Math.sign(s.tx - s.x) * Math.min(Math.abs(s.tx - s.x), 700 * dt); s.x = Math.max(s.bw / 2, Math.min(W - s.bw / 2, s.x));
      s.next -= dt; if (s.next <= 0) { s.next = Math.max(.35, .9 - s.lv * .1); s.fall.push({ x: 40 + Math.random() * (W - 80), y: -30, bad: Math.random() < .2 }); }
      const by = H - 80; cx.fillStyle = '#bae6fd'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#f8fafc'; cx.fillRect(0, by + 30, W, H);
      cx.font = '34px serif'; cx.textAlign = 'center';
      for (const f of s.fall) { f.y += s.sp * dt; cx.fillText(f.bad ? '🪨' : '🥕', f.x, f.y);
        if (!f.done && f.y > by - 10 && f.y < by + 20 && Math.abs(f.x - s.x) < s.bw / 2) { f.done = true; if (f.bad) s.lives--; else s.got++; }
        if (!f.done && f.y > by + 30) { f.done = true; if (!f.bad) s.lives--; } }
      s.fall = s.fall.filter(f => !f.done && f.y < H + 40);
      cx.fillStyle = '#92400e'; cx.fillRect(s.x - s.bw / 2, by, s.bw, 26); cx.fillText('🦌', s.x, by + 70); cx.textAlign = 'start';
      if (s.got >= s.need) return sgEnd(true); if (s.lives <= 0) return sgEnd(false, '🥕 The reindeer are still hungry!');
      $g('gLevel').textContent = `🥕 Feed the reindeer · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = `🥕 ${s.got} / ${s.need} · ${'❤️'.repeat(Math.max(0, s.lives))}`; $g('gLives').textContent = '← → or mouse · catch carrots, dodge rocks 🪨';
    } else if (s.type === 'fish') {
      s.p += s.d * s.sp * dt; if (s.p > 1) { s.p = 1; s.d = -1; } if (s.p < 0) { s.p = 0; s.d = 1; } s.flash = Math.max(0, s.flash - dt);
      cx.fillStyle = '#e0f2fe'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#0c4a6e'; cx.beginPath(); cx.ellipse(W / 2, H * .55, 120, 50, 0, 0, 7); cx.fill();
      cx.font = '50px serif'; cx.textAlign = 'center'; cx.fillText('🧑‍🎄', W / 2 - 170, H * .55); cx.strokeStyle = '#78350f'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(W / 2 - 150, H * .5 - 40); cx.lineTo(W / 2, H * .55); cx.stroke();
      if (s.flash) cx.fillText(s.ok ? '🐟' : '💨', W / 2, H * .5);
      const bx = W / 2 - 250, bw = 500, by = H * .78; cx.fillStyle = '#334155'; cx.fillRect(bx, by, bw, 26); cx.fillStyle = '#22c55e'; cx.fillRect(bx + (s.zc - s.zw / 2) * bw, by, s.zw * bw, 26);
      cx.fillStyle = '#facc15'; cx.fillRect(bx + s.p * bw - 3, by - 8, 6, 42); cx.textAlign = 'start';
      if (s.got >= s.need) return sgEnd(true); if (s.tries + s.got < s.need) return sgEnd(false, `🎣 The fish got away! You caught ${s.got} of ${s.need}.`);
      $g('gLevel').textContent = `🎣 Ice fishing · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = `🐟 ${s.got} / ${s.need} · 🪝 ${s.tries} tries`; $g('gLives').textContent = 'Space / click when the yellow line is in the green zone';
    } else if (s.type === 'skate') {
      if (K('ArrowLeft')) { s.x -= s.mv * dt; s.tx = null; } if (K('ArrowRight')) { s.x += s.mv * dt; s.tx = null; }
      if (s.tx != null) s.x += Math.sign(s.tx - s.x) * Math.min(Math.abs(s.tx - s.x), s.mv * 1.2 * dt); s.x = Math.max(30, Math.min(W - 30, s.x));
      s.next -= dt; if (s.next <= 0) { s.next = Math.max(.3, .8 - s.lv * .08); s.items.push({ x: 40 + Math.random() * (W - 80), y: -30, bad: Math.random() < .35 }); }
      const py = H - 110; cx.fillStyle = '#cffafe'; cx.fillRect(0, 0, W, H); cx.strokeStyle = 'rgba(255,255,255,.8)'; cx.lineWidth = 2; for (let k = 0; k < 10; k++) { const yy = (k * 90 + s.t * s.sp) % H; cx.beginPath(); cx.moveTo((k * 211) % W, yy); cx.lineTo((k * 211) % W + 60, yy + 10); cx.stroke(); }
      cx.font = '32px serif'; cx.textAlign = 'center';
      for (const it of s.items) { it.y += s.sp * dt; cx.fillText(it.bad ? '🕳️' : '⭐', it.x, it.y); if (!it.done && Math.abs(it.y - py) < 26 && Math.abs(it.x - s.x) < 34) { it.done = true; if (it.bad) s.lives--; else s.got++; } }
      s.items = s.items.filter(i => !i.done && i.y < H + 40); cx.font = '44px serif'; cx.fillText('⛸️', s.x, py + 16); cx.textAlign = 'start';
      if (s.got >= s.need) return sgEnd(true); if (s.lives <= 0) return sgEnd(false, '🕳️ You fell through a hole in the ice!');
      $g('gLevel').textContent = `⛸️ Ice skating · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = `⭐ ${s.got} / ${s.need} · ${'❤️'.repeat(Math.max(0, s.lives))}`; $g('gLives').textContent = '← → or mouse · grab stars, dodge holes 🕳️';
    } else if (s.type === 'wrap') {
      s.left -= dt; s.flash = Math.max(0, s.flash - dt); if (s.left <= 0) return sgEnd(false, `⏰ Too slow! You wrapped ${s.done} of ${s.need} gifts.`);
      cx.fillStyle = '#7f1d1d'; cx.fillRect(0, 0, W, H); cx.font = '90px serif'; cx.textAlign = 'center'; cx.fillText(s.flash ? '🎁' : '📦', W / 2, H * .38);
      const ar = { ArrowUp: '⬆️', ArrowDown: '⬇️', ArrowLeft: '⬅️', ArrowRight: '➡️' }; cx.font = '44px serif';
      s.seq.forEach((k, j) => { cx.globalAlpha = j < s.i ? .25 : 1; cx.fillText(ar[k], W / 2 + (j - (s.len - 1) / 2) * 64, H * .6); }); cx.globalAlpha = 1;
      cx.fillStyle = '#facc15'; cx.fillRect(W / 2 - 200, H * .7, 400 * s.left / s.per, 14); cx.textAlign = 'start';
      $g('gLevel').textContent = `🎀 Gift wrapping · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = `🎁 ${s.done} / ${s.need}`; $g('gLives').textContent = 'Press the arrows in order before the bar runs out. A wrong arrow starts the gift over!';
    } else if (s.type === 'snowball') {
      s.next -= dt; if (s.next <= 0) { s.next = Math.max(.35, .9 - s.lv * .1); s.tg.push({ x: 60 + Math.random() * (W - 120), y: 120 + Math.random() * (H - 300), t: s.life, e: ['🎯', '🥫', '🏮', '⛄'][Math.floor(Math.random() * 4)] }); }
      cx.fillStyle = '#1e3a8a'; cx.fillRect(0, 0, W, H); snowBg(now); cx.font = '44px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      for (const t of s.tg) { t.t -= dt; if (t.t <= 0 && !t.hit) { t.gone = true; s.miss++; } cx.globalAlpha = Math.max(0, Math.min(1, t.t * 2)); cx.fillText(t.hit ? '💥' : t.e, t.x, t.y); } cx.globalAlpha = 1; cx.textAlign = 'start'; cx.textBaseline = 'alphabetic';
      s.tg = s.tg.filter(t => !t.gone && !(t.hit && t.t < s.life - .3));
      if (s.hits >= s.need) return sgEnd(true); if (s.miss > s.maxMiss) return sgEnd(false, `❄️ Too many got away! You hit ${s.hits} of ${s.need}.`);
      $g('gLevel').textContent = `❄️ Snowball target · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = `🎯 ${s.hits} / ${s.need} · missed ${s.miss} / ${s.maxMiss}`; $g('gLives').textContent = 'Click the targets before they disappear!';
    } else if (s.type === 'mail') {
      if (!s.cur) s.cur = { x: W / 2, y: -40, nice: Math.random() < .5, e: '' }; if (!s.cur.e) s.cur.e = s.cur.nice ? ['😇', '🥰', '😊'][Math.floor(Math.random() * 3)] : ['😈', '😝', '👿'][Math.floor(Math.random() * 3)];
      s.cur.y += s.sp * dt; s.fbt = Math.max(0, s.fbt - dt);
      if (s.cur.y > H - 120) { s.lives--; s.fb = '📭 Too slow!'; s.fbt = .8; s.cur = null; }
      cx.fillStyle = '#fef3c7'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#16a34a'; cx.fillRect(0, H - 110, W / 2 - 4, 110); cx.fillStyle = '#dc2626'; cx.fillRect(W / 2 + 4, H - 110, W / 2, 110);
      cx.font = 'bold 26px system-ui'; cx.textAlign = 'center'; cx.fillStyle = '#fff'; cx.fillText('⬅️ 😇 NICE list', W / 4, H - 48); cx.fillText('NAUGHTY list 😈 ➡️', W * .75, H - 48);
      if (s.cur) { cx.fillStyle = '#fff'; cx.fillRect(s.cur.x - 60, s.cur.y - 40, 120, 80); cx.strokeStyle = '#92400e'; cx.lineWidth = 2; cx.strokeRect(s.cur.x - 60, s.cur.y - 40, 120, 80); cx.font = '40px serif'; cx.fillText(s.cur.e, s.cur.x, s.cur.y + 14); }
      if (s.fbt) { cx.font = 'bold 30px system-ui'; cx.fillStyle = '#111'; cx.fillText(s.fb, W / 2, H * .35); } cx.textAlign = 'start';
      if (s.done >= s.need) return sgEnd(true); if (s.lives <= 0) return sgEnd(false, `✉️ Too many letters went wrong! You sorted ${s.done} of ${s.need}.`);
      $g('gLevel').textContent = `✉️ Sort the letters · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = `✉️ ${s.done} / ${s.need} · ${'❤️'.repeat(Math.max(0, s.lives))}`; $g('gLives').textContent = '← for nice letters 😇 · → for naughty letters 😈';
    } else if (s.type === 'bells') {
      const cols = ['#ef4444', '#22c55e', '#3b82f6', '#facc15'], keysB = ['1', '2', '3', '4'];
      if (s.mode === 'show') { s.wait -= dt; if (s.wait <= 0) { if (s.show < s.seq.length) { s.lit = s.seq[s.show]; s.show++; s.wait = s.step; s.off = s.step * .6; } else { s.mode = 'play'; s.i = 0; s.lit = -1; } } if (s.off != null) { s.off -= dt; if (s.off <= 0) { s.lit = -1; s.off = null; } } }
      cx.fillStyle = '#14532d'; cx.fillRect(0, 0, W, H); cx.textAlign = 'center';
      for (let k = 0; k < 4; k++) { const x = W / 2 + (k - 1.5) * 150, y = H * .45; cx.fillStyle = s.lit === k ? '#fff' : cols[k]; cx.beginPath(); cx.arc(x, y, 55, 0, 7); cx.fill(); cx.font = '48px serif'; cx.fillText('🔔', x, y + 16); cx.font = 'bold 22px system-ui'; cx.fillStyle = '#fff'; cx.fillText(keysB[k], x, y + 95); }
      cx.font = 'bold 26px system-ui'; cx.fillText(s.mode === 'show' ? '👀 Watch the bells…' : '🎵 Your turn! Ring them in the same order', W / 2, H * .2); cx.textAlign = 'start';
      $g('gLevel').textContent = `🔔 Ring the bells · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = `🎶 Song length ${s.seq.length} / ${s.need}`; $g('gLives').textContent = 'Press 1 2 3 4 or click the bells';
    } else if (s.type === 'cocoa') {
      const pouring = (keys[' '] || s.mouse) && s.wait <= 0;
      if (s.wait > 0) { s.wait -= dt; if (s.wait <= 0) { s.lvl = 0; s.tgt = .5 + Math.random() * .35; s.fb = ''; } }
      else if (pouring) { s.lvl += s.rate * dt; s.was = true; if (s.lvl > 1) { s.lives--; s.fb = '💦 It spilled!'; s.wait = 1; s.was = false; } }
      else if (s.was) { s.was = false; if (Math.abs(s.lvl - s.tgt) <= s.tw / 2) { s.cups++; s.fb = '✅ Perfect cup!'; } else { s.lives--; s.fb = s.lvl < s.tgt ? '😕 Not full enough' : '😬 Too full'; } s.wait = 1; }
      const cx0 = W / 2, cy = H * .7, ch = 220, cwid = 150;
      cx.fillStyle = '#451a03'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#78350f'; cx.fillRect(0, cy + 10, W, H);
      cx.fillStyle = '#d6d3d1'; cx.fillRect(cx0 + 40, cy - ch - 150, 120, 70); cx.fillRect(cx0 - 10, cy - ch - 125, 60, 16);
      if (pouring) { cx.fillStyle = '#7c2d12'; cx.fillRect(cx0 - 8, cy - ch - 110, 10, ch + 110 - s.lvl * ch); }
      cx.fillStyle = '#7c2d12'; cx.fillRect(cx0 - cwid / 2, cy - s.lvl * ch, cwid, s.lvl * ch);
      cx.strokeStyle = '#fff'; cx.lineWidth = 5; cx.strokeRect(cx0 - cwid / 2, cy - ch, cwid, ch); cx.beginPath(); cx.arc(cx0 + cwid / 2 + 20, cy - ch / 2, 30, -1.5, 1.5); cx.stroke();
      cx.fillStyle = 'rgba(34,197,94,.45)'; cx.fillRect(cx0 - cwid / 2 - 20, cy - (s.tgt + s.tw / 2) * ch, cwid + 40, s.tw * ch);
      cx.font = 'bold 26px system-ui'; cx.textAlign = 'center'; cx.fillStyle = '#fff'; cx.fillText(s.fb, cx0, H * .14); cx.textAlign = 'start';
      if (s.cups >= s.need) return sgEnd(true); if (s.lives <= 0 && s.wait <= 0.05) return sgEnd(false, `☕ Too many messy cups! You poured ${s.cups} of ${s.need}.`);
      $g('gLevel').textContent = `☕ Pour the cocoa · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = `☕ ${s.cups} / ${s.need} · ${'❤️'.repeat(Math.max(0, s.lives))}`; $g('gLives').textContent = 'Hold Space (or hold the mouse) to pour · let go when it reaches the green line';
    } else if (s.type === 'climb') {
      s.h = Math.max(0, s.h - s.slip * dt); if (s.t > s.limit) return sgEnd(false, "⏰ Time's up! Santa didn't reach the top.");
      if (s.h >= s.goal) return sgEnd(true);
      const top = 80, bot = H - 60, py = bot - (s.h / s.goal) * (bot - top - 60);
      cx.fillStyle = '#0f172a'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#9a3412'; cx.fillRect(W / 2 - 110, top, 220, bot - top);
      cx.strokeStyle = '#7c2d12'; cx.lineWidth = 2; for (let y = top; y < bot; y += 24) { cx.beginPath(); cx.moveTo(W / 2 - 110, y); cx.lineTo(W / 2 + 110, y); cx.stroke(); }
      cx.fillStyle = '#e5e7eb'; cx.fillRect(W / 2 - 130, top - 20, 260, 24); cx.font = '30px serif'; cx.textAlign = 'center'; cx.fillText('⭐', W / 2, top - 30);
      cx.font = '56px serif'; cx.fillText('🎅', W / 2 + (s.lk === 'ArrowLeft' ? -12 : s.lk === 'ArrowRight' ? 12 : 0), py); cx.textAlign = 'start';
      $g('gLevel').textContent = `🧗 Chimney climb · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = `⬆️ ${Math.round(s.h)}% · ⏱️ ${Math.ceil(s.limit - s.t)}s`; $g('gLives').textContent = 'Tap ← and → one after the other, fast! Pressing the same one twice does nothing.';
    } else if (s.type === 'icicle') {
      if (K('ArrowLeft')) { s.x -= s.mv * dt; s.tx = null; } if (K('ArrowRight')) { s.x += s.mv * dt; s.tx = null; }
      if (s.tx != null) s.x += Math.sign(s.tx - s.x) * Math.min(Math.abs(s.tx - s.x), s.mv * 1.3 * dt); s.x = Math.max(30, Math.min(W - 30, s.x)); s.inv = Math.max(0, s.inv - dt);
      s.next -= dt; if (s.next <= 0) { s.next = Math.max(.15, .5 - s.lv * .07); s.ice.push({ x: 20 + Math.random() * (W - 40), y: -40, warn: .4 }); }
      const py = H - 80; cx.fillStyle = '#0c4a6e'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#e0f2fe'; cx.fillRect(0, 0, W, 30); cx.fillRect(0, py + 30, W, H);
      for (const c of s.ice) { if (c.warn > 0) { c.warn -= dt; cx.fillStyle = 'rgba(248,113,113,.7)'; cx.fillRect(c.x - 2, 30, 4, 20); continue; } c.y += s.sp * dt;
        cx.fillStyle = '#bae6fd'; cx.beginPath(); cx.moveTo(c.x - 10, c.y - 30); cx.lineTo(c.x + 10, c.y - 30); cx.lineTo(c.x, c.y + 10); cx.fill();
        if (!c.hit && s.inv <= 0 && Math.abs(c.x - s.x) < 26 && Math.abs(c.y - py) < 30) { c.hit = true; s.lives--; s.inv = .8; } }
      s.ice = s.ice.filter(c => c.y < H + 40 && !c.hit); cx.globalAlpha = s.inv > 0 && Math.floor(s.t * 12) % 2 ? .3 : 1; cx.font = '44px serif'; cx.textAlign = 'center'; cx.fillText('🧝', s.x, py + 20); cx.globalAlpha = 1; cx.textAlign = 'start';
      if (s.lives <= 0) return sgEnd(false, '🧊 Bonk! Too many icicles.'); if (s.t >= s.goal) return sgEnd(true);
      $g('gLevel').textContent = `🧊 Icicle dodge · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = `⏱️ ${Math.ceil(s.goal - s.t)}s · ${'❤️'.repeat(Math.max(0, s.lives))}`; $g('gLives').textContent = '← → or mouse · a red mark shows where an icicle will fall';
    } else if (s.type === 'lantern') {
      s.a += dt * s.sp; s.fx = W / 2 + Math.sin(s.a * 1.3) * W * .32 + Math.sin(s.a * 3.1) * 60; s.fy = H / 2 + Math.cos(s.a) * H * .28 + Math.sin(s.a * 2.3) * 40;
      if (K('ArrowLeft')) s.mx -= 400 * dt; if (K('ArrowRight')) s.mx += 400 * dt; if (K('ArrowUp')) s.my -= 400 * dt; if (K('ArrowDown')) s.my += 400 * dt;
      const inside = Math.hypot(s.fx - s.mx, s.fy - s.my) < s.r; if (inside) s.in += dt;
      cx.fillStyle = '#020617'; cx.fillRect(0, 0, W, H); const gr = cx.createRadialGradient(s.mx, s.my, 0, s.mx, s.my, s.r); gr.addColorStop(0, 'rgba(253,224,71,.55)'); gr.addColorStop(1, 'rgba(253,224,71,0)'); cx.fillStyle = gr; cx.beginPath(); cx.arc(s.mx, s.my, s.r, 0, 7); cx.fill();
      cx.strokeStyle = inside ? '#22c55e' : '#facc15'; cx.lineWidth = 2; cx.beginPath(); cx.arc(s.mx, s.my, s.r, 0, 7); cx.stroke();
      cx.font = '30px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('🦌', s.fx, s.fy); cx.font = '34px serif'; cx.fillText('🏮', s.mx, s.my); cx.textAlign = 'start'; cx.textBaseline = 'alphabetic';
      if (s.in >= s.need) return sgEnd(true); if (s.t > s.limit) return sgEnd(false, `🏮 The reindeer got lost in the dark! (${s.in.toFixed(1)} of ${s.need}s)`);
      $g('gLevel').textContent = `🏮 Lantern guide · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = `💡 ${s.in.toFixed(1)} / ${s.need}s · ⏱️ ${Math.ceil(s.limit - s.t)}s`; $g('gLives').textContent = 'Move the mouse (or arrows) to keep the lost reindeer inside your lantern light';
    } else if (s.type === 'parcel') {
      const C = [['#ef4444', 'RED'], ['#22c55e', 'GREEN'], ['#3b82f6', 'BLUE'], ['#facc15', 'YELLOW']].slice(0, s.cols), endX = W - 160;
      s.next -= dt; if (s.next <= 0) { s.next = Math.max(.7, 1.6 - s.lv * .18); s.items.push({ x: -40, c: Math.floor(Math.random() * s.cols) }); }
      cx.fillStyle = '#334155'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#111827'; cx.fillRect(0, H * .4, endX + 60, 70); cx.fillStyle = '#4b5563'; for (let x = (s.t * s.sp) % 40 - 40; x < endX + 60; x += 40) cx.fillRect(x, H * .4 + 30, 20, 6);
      for (const it of s.items) { it.x += s.sp * dt; gift(it.x, H * .4 + 10, 44, C[it.c][0], 0); if (it.x > endX && !it.done) { it.done = true; s.lives--; s.fb = '📦 It fell off the belt!'; s.fbt = .8; } }
      s.items = s.items.filter(i => !i.done); s.fbt = Math.max(0, s.fbt - dt);
      cx.font = 'bold 18px system-ui'; cx.textAlign = 'center'; C.forEach(([c, n], k) => { const x = W / 2 + (k - (s.cols - 1) / 2) * 170; cx.fillStyle = c; cx.fillRect(x - 70, H * .7, 140, 90); cx.fillStyle = '#fff'; cx.fillText(`${k + 1} · ${n}`, x, H * .7 + 52); });
      if (s.fbt) { cx.fillStyle = '#fff'; cx.font = 'bold 26px system-ui'; cx.fillText(s.fb, W / 2, H * .25); } cx.textAlign = 'start';
      if (s.done >= s.need) return sgEnd(true); if (s.lives <= 0) return sgEnd(false, `📦 Too many mix-ups! You sorted ${s.done} of ${s.need}.`);
      $g('gLevel').textContent = `📦 Parcel sorter · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = `📦 ${s.done} / ${s.need} · ${'❤️'.repeat(Math.max(0, s.lives))}`; $g('gLives').textContent = `Press ${C.map((c, k) => k + 1).join(' ')} (or click a bin) to sort the FRONT parcel by color`;
    } else if (s.type === 'firework') {
      cx.fillStyle = '#0b1026'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#fff'; for (let k = 0; k < 60; k++) cx.fillRect((k * 131) % W, (k * 71) % (H * .7), 2, 2);
      cx.fillStyle = 'rgba(250,204,21,.2)'; cx.fillRect(0, s.zone - s.zh / 2, W, s.zh); cx.strokeStyle = '#facc15'; cx.setLineDash([8, 6]); cx.strokeRect(-2, s.zone - s.zh / 2, W + 4, s.zh); cx.setLineDash([]);
      cx.fillStyle = '#1f2937'; cx.fillRect(0, H - 50, W, 50);
      if (s.rk) { s.rk.y -= s.sp * dt; cx.fillStyle = '#f97316'; cx.fillRect(W / 2 - 4, s.rk.y, 8, 22); cx.fillStyle = 'rgba(250,204,21,.6)'; cx.fillRect(W / 2 - 2, s.rk.y + 22, 4, 20); if (s.rk.y < -30) { s.rk = null; s.booms.push({ x: W / 2, y: 40, t: 0, ok: false }); } }
      for (const b of s.booms) { b.t += dt; const r = b.t * 160; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; cx.fillStyle = b.ok ? ['#f43f5e', '#facc15', '#22c55e', '#38bdf8'][k % 4] : '#6b7280'; cx.globalAlpha = Math.max(0, 1 - b.t); cx.beginPath(); cx.arc(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r, 4, 0, 7); cx.fill(); } cx.globalAlpha = 1; }
      s.booms = s.booms.filter(b => b.t < 1.1);
      if (s.got >= s.need && !s.rk) return sgEnd(true); if (!s.rk && s.tries + s.got < s.need) return sgEnd(false, `🎆 Out of rockets! ${s.got} of ${s.need} exploded in the zone.`);
      $g('gLevel').textContent = `🎆 New Year fireworks · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = `🎆 ${s.got} / ${s.need} · 🚀 ${s.tries} left`; $g('gLives').textContent = 'Space / click to launch, then Space / click again to explode it inside the yellow zone';
    } else if (s.type === 'sled') {
      const st = sgHas(1) ? 540 : 430; if (K('ArrowLeft')) { s.x -= st * dt; s.tx = null; } if (K('ArrowRight')) { s.x += st * dt; s.tx = null; }
      if (s.tx != null) s.x += Math.sign(s.tx - s.x) * Math.min(Math.abs(s.tx - s.x), 520 * dt);
      s.x = Math.max(30, Math.min(W - 30, s.x));
      s.next -= dt; if (s.next <= 0) { s.next = Math.max(.18, .7 - s.lv * .1 - s.t / 100) * (.6 + Math.random() * .8); s.obs.push({ x: 30 + Math.random() * (W - 60), y: H + 40, e: ['🌲', '🌲', '🌲', '⛄', '🪨'][Math.floor(Math.random() * 5)] }); }
      for (const o of s.obs) o.y -= s.sp * dt; s.obs = s.obs.filter(o => o.y > -60);
      cx.fillStyle = '#eef6ff'; cx.fillRect(0, 0, W, H);
      cx.strokeStyle = 'rgba(148,163,184,.35)'; cx.lineWidth = 2; for (let k = 0; k < 8; k++) { const yy = ((k * 120 - s.t * s.sp) % (H + 120) + H + 120) % (H + 120) - 60; cx.beginPath(); cx.moveTo(0, yy); cx.lineTo(W, yy + 40); cx.stroke(); }
      cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.font = '40px serif'; for (const o of s.obs) cx.fillText(o.e, o.x, o.y);
      const py = H * .25; cx.font = '44px serif'; cx.fillText('🛷', s.x, py + 10); cx.font = '30px serif'; cx.fillText('🎅', s.x, py - 14); cx.textAlign = 'start'; cx.textBaseline = 'alphabetic';
      for (const o of s.obs) if (s.inv <= 0 && Math.abs(o.x - s.x) < 34 && Math.abs(o.y - py) < 30) { if (sgShield(s)) { o.y = -200; break; } return sgEnd(false, `💥 You crashed into a ${o.e === '⛄' ? 'snowman' : o.e === '🪨' ? 'rock' : 'tree'}!`); }
      if (s.t >= s.goal) return sgEnd(true);
      $g('gLevel').textContent = `⛷️ Downhill sled · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = `⏱️ ${Math.ceil(s.goal - s.t)}s left`; $g('gLives').textContent = '← → or move the mouse to dodge';
    } else {
      const ground = H - 50, sx = W * .28, sy = 120 + Math.sin(s.t * 2) * 8;
      s.cool -= dt; for (const h of s.houses) h.x -= s.sp * dt;
      cx.fillStyle = '#0b1026'; cx.fillRect(0, 0, W, H); snowBg(now); cx.fillStyle = '#e8f0ff'; cx.fillRect(0, ground, W, H - ground);
      for (const h of s.houses) {
        const top = ground - h.h; cx.fillStyle = h.c; cx.fillRect(h.x, top, h.w, h.h);
        cx.fillStyle = '#7f1d1d'; cx.beginPath(); cx.moveTo(h.x - 10, top); cx.lineTo(h.x + h.w / 2, top - 40); cx.lineTo(h.x + h.w + 10, top); cx.fill();
        cx.fillStyle = h.hit ? '#4ade80' : '#78350f'; const chx = h.x + h.cx; cx.fillRect(chx, top - 60, s.cw, 60);
        cx.fillStyle = '#fef08a'; cx.fillRect(h.x + h.w * .2, top + 30, 26, 26); cx.fillRect(h.x + h.w * .65, top + 30, 26, 26);
      }
      for (const d of s.drops) {
        d.vy += 900 * dt; d.y += d.vy * dt;
        for (const h of s.houses) { const top = ground - h.h, chx = h.x + h.cx;
          if (!d.done && d.y >= top - 60 && d.y <= top - 40 && d.x > chx && d.x < chx + s.cw && !h.hit) { d.done = true; h.hit = true; s.hits++; }
          else if (!d.done && d.x > h.x - 10 && d.x < h.x + h.w + 10 && d.y > top - 20) d.done = true; }
        if (d.y > ground) d.done = true;
        if (!d.done) gift(d.x, d.y, 22, '#dc2626', 0);
      }
      s.drops = s.drops.filter(d => !d.done);
      cx.save(); cx.translate(sx, sy); cx.scale(.55, .55); drawSleigh(cx, 0, 0, sgd ? sgd.up : [], now); cx.restore();
      const left = s.houses.filter(h => h.x + h.cx > sx).length;
      if (s.hits >= s.need) return sgEnd(true);
      if (s.hits + left < s.need && s.drops.length === 0) return sgEnd(false, `🏠 You only hit ${s.hits} of ${s.need} chimneys.`);
      $g('gLevel').textContent = `🏠 Chimney drop · ${SG_LV[s.lv][0]}`; $g('gScore').textContent = `🎁 ${s.hits} / ${s.need}`; $g('gLives').textContent = 'Space / click to drop a present down the chimney';
    }
    raf = requestAnimationFrame(sgLoop);
  }
  const sgFire = () => { if (sgt && sgt.type === 'cannon' && !sgt.ball && sgt.shots > 0) { sgt.shots--; const r = sgt.ang * Math.PI / 180; sgt.ball = { x: 90 + Math.cos(r) * 56, y: H - 90 - Math.sin(r) * 56, vx: Math.cos(r) * sgt.pow, vy: -Math.sin(r) * sgt.pow }; } };
  const sgDrop = () => { sgFire(); if (sgt && sgt.type === 'fish' && sgt.tries > 0 && !sgt.flash) { sgt.tries--; sgt.ok = Math.abs(sgt.p - sgt.zc) < sgt.zw / 2; if (sgt.ok) { sgt.got++; sgt.zc = .2 + Math.random() * .6; } sgt.flash = .5; } if (sgt && sgt.type === 'archer' && !sgt.arrow && sgt.arrows > 0) { sgt.arrows--; sgt.arrow = { x: W / 2, y: H - 100 }; } if (sgt && sgt.type === 'crane' && !sgt.crate) { const hx = W / 2 + Math.sin(sgt.t * sgt.w) * Math.min(W * .35, 320); sgt.crate = { x: hx, y: 110, vy: 0 }; } if (sgt && sgt.type === 'chimney' && sgt.cool <= 0) { sgt.cool = sgHas(2) ? .18 : .35; sgt.drops.push({ x: W * .28 - 10, y: 140, vy: 60 }); } };
  cv.addEventListener('pointerdown', sgDrop);
  cv.addEventListener('pointerdown', e => { if (!sgt || sgt.type !== 'snowball') return; for (const t of sgt.tg) if (!t.hit && Math.hypot(t.x - e.clientX, t.y - e.clientY) < 36) { t.hit = true; t.t = sgt.life; sgt.hits++; break; } });
  addEventListener('keydown', e => { const s = sgt; if (!s || s.type !== 'climb' || e.repeat || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return; if (e.key !== s.lk) { s.h += s.step; s.lk = e.key; } });
  cv.addEventListener('pointerdown', () => { if (sgt && sgt.type === 'cocoa') sgt.mouse = true; }); addEventListener('pointerup', () => { if (sgt && sgt.type === 'cocoa') sgt.mouse = false; });
  const parcelPress = k => { const s = sgt; if (!s || s.type !== 'parcel' || k >= s.cols) return; const f = s.items.filter(i => !i.done).sort((a, b) => b.x - a.x)[0]; if (!f) return; f.done = true; if (f.c === k) { s.done++; s.fb = '✅'; } else { s.lives--; s.fb = '❌ Wrong bin!'; } s.fbt = .5; };
  const fwPress = () => { const s = sgt; if (!s || s.type !== 'firework') return; if (!s.rk) { if (s.tries > 0) { s.tries--; s.rk = { y: H - 70 }; } return; }
    const ok = Math.abs(s.rk.y - s.zone) < s.zh / 2; s.booms.push({ x: W / 2, y: s.rk.y, t: 0, ok }); if (ok) { s.got++; s.zone = H * (.18 + Math.random() * .3); } s.rk = null; };
  addEventListener('keydown', e => { if (sgt && sgt.type === 'parcel' && '1234'.includes(e.key) && e.key.length === 1) parcelPress(+e.key - 1); if (sgt && sgt.type === 'firework' && e.key === ' ' && !e.repeat) fwPress(); });
  cv.addEventListener('pointerdown', e => { if (sgt && sgt.type === 'firework') fwPress(); if (sgt && sgt.type === 'parcel' && e.clientY > H * .7) parcelPress(Math.round((e.clientX - W / 2) / 170 + (sgt.cols - 1) / 2)); });
  const bellPress = k => { const s = sgt; if (!s || s.type !== 'bells' || s.mode !== 'play') return; s.lit = k; setTimeout(() => { if (sgt === s && s.lit === k) s.lit = -1; }, 150);
    if (k !== s.seq[s.i]) return sgEnd(false, `🔔 Wrong bell! Your song reached ${s.seq.length - 1} bells.`); s.i++;
    if (s.i >= s.seq.length) { if (s.seq.length >= s.need) return sgEnd(true); s.seq.push(Math.floor(Math.random() * 4)); s.mode = 'show'; s.show = 0; s.wait = .9; } };
  const mailPress = left => { const s = sgt; if (!s || s.type !== 'mail' || !s.cur) return; if (left === s.cur.nice) { s.done++; s.fb = '✅'; } else { s.lives--; s.fb = '❌ Wrong list!'; } s.fbt = .5; s.cur = null; };
  addEventListener('keydown', e => { if (sgt && sgt.type === 'bells' && '1234'.includes(e.key) && e.key.length === 1) bellPress(+e.key - 1); if (sgt && sgt.type === 'mail' && !e.repeat && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) mailPress(e.key === 'ArrowLeft'); });
  cv.addEventListener('pointerdown', e => { if (sgt && sgt.type === 'bells') { const k = Math.round((e.clientX - W / 2) / 150 + 1.5); if (k >= 0 && k < 4 && Math.abs(e.clientY - H * .45) < 70) bellPress(k); } if (sgt && sgt.type === 'mail') mailPress(e.clientX < W / 2); });
  addEventListener('keydown', e => { const s = sgt; if (!s || s.type !== 'wrap' || !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) || e.repeat) return;
    if (e.key === s.seq[s.i]) { s.i++; if (s.i >= s.len) { s.done++; s.flash = .4; if (s.done >= s.need) { s.left = 999; return sgEnd(true); } s.newGift(); } } else s.i = 0; });
  cv.addEventListener('pointermove', e => { if (sgt && sgt.type === 'heli') { sgt.mx = e.clientX; sgt.my = e.clientY; } if (sgt && (sgt.type === 'traffic' || sgt.type === 'sled' || sgt.type === 'boat' || sgt.type === 'carrot' || sgt.type === 'skate' || sgt.type === 'icicle')) sgt.tx = e.clientX; if (sgt && sgt.type === 'lantern') { sgt.mx = e.clientX; sgt.my = e.clientY; } if (sgt && sgt.type === 'sub') sgt.ty = e.clientY; });
  addEventListener('keydown', e => { if (sgt && e.key === ' ') { e.preventDefault(); sgDrop(); } });
  for (const b of document.querySelectorAll('#gPad [data-k]')) {
    const k = b.dataset.k, set = v => { keys[k] = v; };
    b.addEventListener('pointerdown', e => { e.preventDefault(); set(true); }); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, () => set(false));
  }
  $g('gGoSleigh').onclick = () => openGarage();

  /* ===== Cookie Bakery: click to bake, buy helpers that bake for you. Saved on this computer. ===== */
  const SHOP = [['🧝', 'Elf baker', 15, .2], ['🥣', 'Mixing bowl', 60, 1], ['🔥', 'Big oven', 300, 5], ['🦌', 'Reindeer delivery', 1500, 25], ['🎅', "Santa's workshop", 8000, 120], ['🍬', 'Candy cane factory', 40000, 600], ['⛄', 'Snowman bakers', 200000, 3000], ['🚂', 'Cookie express train', 1000000, 15000], ['🚀', 'North Pole rocket', 5000000, 80000], ['✨', 'Christmas magic', 25000000, 400000], ['🌍', 'Cookie planet', 150000000, 2000000], ['🌌', 'Cookie galaxy', 1000000000, 10000000], ['⏳', 'Time machine', 7000000000, 60000000], ['🦄', 'Unicorn bakery', 50000000000, 350000000], ['🌈', 'Rainbow portal', 400000000000, 2000000000]];
  // One-time boosts: each doubles everything your helpers bake.
  const BOOSTS = [['📜', "Grandma's secret recipe", 500000], ['🥛', 'Magic milk', 20000000], ['🍫', 'Golden chocolate chips', 1000000000], ['🎄', 'Christmas spirit', 100000000000]];
  let bk = null;
  const bkSave = () => { if (bk) setJ('pika-bake', { c: bk.c, own: bk.own, click: bk.click, t: Date.now(), boosts: bk.boosts, epic: bk.epic, vaultSeen: bk.vaultSeen }); };
  // The Sleigh Garage SUPER upgrade (#52) makes every bakery worker bake 10× more.
  const bkSuper = () => { const v = getJ('pika-sleigh', null); return v && v.up && v.up.includes(52) ? 10 : 1; };
  const bkRate = () => SHOP.reduce((t, it, i) => t + it[3] * bk.own[i], 0) * Math.pow(2, bk.boosts.length) * bkSuper();
  const bkCost = i => Math.ceil(SHOP[i][2] * Math.pow(1.15, bk.own[i]));
  const fmt = n => n >= 1e12 ? (n / 1e12).toFixed(2) + ' trillion' : Math.floor(n).toLocaleString();
  const bkLine = () => `🍪 ${fmt(bk.c)} cookies · ${bkRate() >= 1000 ? fmt(bkRate()) : bkRate().toFixed(1)} per second${bkSuper() > 1 ? ' 🏭 SUPER ×10' : ''}${bk.boosts.length ? ` (⚡ x${2 ** bk.boosts.length})` : ''}`;
  function bkDraw() {
    $g('gBkInfo').textContent = bkLine(); $g('gBkAway').textContent = bk.msg || ''; bkEpic();
    const sh = $g('gBkShop'); sh.innerHTML = '';
    SHOP.forEach((it, i) => { if ((i >= 10 && !bk.epic) || (i < 4 && bk.epic)) return;   // secret mode hides the 4 smallest helpers   // the 5 biggest helpers are secret-mode only
      const b = document.createElement('button'); b.type = 'button'; b.disabled = bk.c < bkCost(i);
      b.innerHTML = `<span style="font-size:24px">${it[0]}</span><b>${it[1]}</b><small>Owned: ${bk.own[i]} · +${it[3] < 1 ? it[3] : fmt(it[3])}/s</small><small>Cost: ${fmt(bkCost(i))} 🍪</small>`;
      b.onclick = () => { if (bk.c < bkCost(i)) return; bk.c -= bkCost(i); bk.own[i]++; bkSave(); bkDraw(); }; sh.append(b); });
    BOOSTS.forEach(([ic, name, cost], i) => { if (bk.boosts.includes(i) || !bk.epic) return;   // boosts are secret-mode only
      const b = document.createElement('button'); b.type = 'button'; b.className = 'boost'; b.disabled = bk.c < cost;
      b.innerHTML = `<span style="font-size:24px">${ic}</span><b>${name}</b><small>⚡ Doubles ALL helpers (one time)</small><small>Cost: ${fmt(cost)} 🍪</small>`;
      b.onclick = () => { if (bk.c < cost) return; bk.c -= cost; bk.boosts.push(i); bkSave(); bkDraw(); }; sh.append(b); });
    const up = document.createElement('button'); up.type = 'button'; const uc = 50 * Math.pow(4, bk.click - 1); up.disabled = bk.c < uc;
    up.innerHTML = `<span style="font-size:24px">🧤</span><b>Oven mitts</b><small>Each click: ${bk.click} → ${bk.click + 1}</small><small>Cost: ${fmt(uc)} 🍪</small>`;
    up.onclick = () => { if (bk.c < uc) return; bk.c -= uc; bk.click++; bkSave(); bkDraw(); }; sh.append(up);
  }
  function startBake() {
    view('none'); stopAll(); $g('gBake').hidden = false;
    const sv = getJ('pika-bake', null); bk = { c: sv ? sv.c : 0, own: sv ? SHOP.map((_, i) => sv.own[i] || 0) : SHOP.map(() => 0), click: sv ? sv.click || 1 : 1, tick: 0, boosts: (sv && sv.boosts) || [], epic: !!(sv && sv.epic), vaultSeen: !!(sv && sv.vaultSeen) };
    // Helpers keep baking while you're away: add everything they baked since you left.
    if (sv && sv.t) { const away = Math.max(0, (Date.now() - sv.t) / 1000), got = bkRate() * away; if (got >= 1) { bk.c += got; bk.msg = `🌙 While you were away, your helpers baked ${fmt(got)} cookies!`; } }
    bkDraw(); bk.timer = setInterval(() => { if (!bk) return; bk.c += bkRate() / 4; if (++bk.tick % 4 === 0) bkDraw(); else $g('gBkInfo').textContent = bkLine(); if (bk.tick % 20 === 0) bkSave(); }, 250);
  }
  $g('gBkCookie').onclick = () => { if (!bk) return; bk.c += bk.click; const c = $g('gBkCookie'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); bkDraw(); };
  $g('gGoBake').onclick = startBake;
  addEventListener('pagehide', bkSave); document.addEventListener('visibilitychange', bkSave);
  const bkVault = () => { $g('gBkVault').hidden = !bk || bk.epic || !(bk.c >= 120e6 || bk.vaultSeen); if (bk && bk.c >= 120e6) bk.vaultSeen = true; };
  const bkAsk = (q, yes) => { $g('gBkAskQ').textContent = q; $g('gBkAsk').hidden = false; $g('gBkYes').onclick = () => { $g('gBkAsk').hidden = true; yes(); }; };
  $g('gBkNo').onclick = () => { $g('gBkAsk').hidden = true; };
  $g('gBkVault').onclick = () => bkAsk('🔐 Unlock Nyx Max for the next 30 minutes?', () =>
    bkAsk('⚠️ Are you sure? Your cookies go back to 0!', () => {
      bk.c = 0; bk.epic = true; bk.msg = '🔓 Nyx Max unlocked for 30 minutes! Secret mode is ON.';
      dispatchEvent(new Event('nexus-max-temp')); bkSave(); bkEpic(); bkDraw();
    }));
  function bkEpic() { $g('gBake').classList.toggle('epic', !!(bk && bk.epic)); $g('gBkScam').hidden = !(bk && bk.epic); bkVault(); }
  addEventListener('keydown', e => { if (!document.getElementById('scam').hidden) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  $g('gBkScam').onclick = () => {
    const sc = document.getElementById('scam'); sc.hidden = false; let left = 30; document.getElementById('scamT').textContent = left;
    const iv = setInterval(() => { left--; document.getElementById('scamT').textContent = left; if (left <= 0) { clearInterval(iv); sc.hidden = true; } }, 1000);
  };
  $g('gBkSecret').onclick = () => { if (!bk) return; const gift = bk.epic ? 1e12 : 75000000; bk.c += gift; bk.msg = bk.epic ? '🤫 Secret mode bonus! +1 trillion cookies' : '🤫 Secret found! +75,000,000 cookies'; bkSave(); bkDraw(); };

  for (const b of document.querySelectorAll('.gBack')) b.onclick = () => { stopAll(); view('hub'); };

  $g('gGoWords').onclick = startWords;
  $g('gGoRun').onclick = startRun;
  $g('gGoTtt').onclick = startTtt;
  $g('gGoJingle').onclick = startJingle;
  const openGame = () => { size(); G.classList.add('on'); stopAll(); $g('gPopEnd').hidden = true; view('hub'); };
  const GO = { catch: 'gGoCatch', mem: 'gGoMem', pop: 'gGoPop', whack: 'gGoWhack', words: 'gGoWords', quiz: 'gGoQuiz', math: 'gGoMath', elf: 'gGoElf', type: 'gGoType', hl: 'gGoHl', bake: 'gGoBake', slide: 'gGoSlide', melt: 'gGoMelt', rps: 'gGoRps', sleigh: 'gGoSleigh', num: 'gGoNum', react: 'gGoReact', run: 'gGoRun', ttt: 'gGoTtt', jingle: 'gGoJingle' };
  document.addEventListener('click', e => { const b = e.target.closest('#gameBtn,[data-game]'); if (!b) return; openGame(); if (GO[b.dataset.game]) $g(GO[b.dataset.game]).click(); });
}
