import { I, ico } from './icons.js';
import { PLACES, ANIMALS } from './places.js';
import { play } from './sound.js';
import { state, BOARD_SIZE } from './state.js';
import { $, rand, shuffle, toggleFullscreen, modal } from './util.js';

const COLS = 4, ROWS = 2;       // BOARD_SIZE = 8 places
const REVEAL_MS = 2000;         // how long a peeked spot stays open before it hides again
const DIRS = 4;                 // 0 N, 1 E, 2 S, 3 W

let offResize = null;           // so restarting a game doesn't stack resize listeners

export function startGame(root, { onExit }) {
  // ---- set up the round ----------------------------------------------
  const places = shuffle(PLACES.filter(p => state.places.has(p.id))).slice(0, BOARD_SIZE);
  const animals = ANIMALS.filter(a => state.animals.has(a.id));
  const order = shuffle(animals);                                   // the order targets come up
  const hideIn = shuffle([...places.keys()]).slice(0, animals.length);
  const cards = places.map(place => ({ place, animal: null, found: false }));
  animals.forEach((a, n) => { cards[hideIn[n]].animal = a; });      // the other spots are empty
  animals.forEach(a => { new Image().src = a.url; });               // preload so reveals are instant

  let target = 0, tries = 0, lock = false, moved = false;
  let pos = { t: 'star' }, dir = 0, angle = 0;                      // one arrow for the whole class, it stays put

  root.innerHTML = `
  <div class="app-shell"><div class="game">
    <header class="app-header game-header">
      <div class="hg">
        <button class="icon-btn" id="gear" aria-label="Back to settings">${ico(I.gear)}</button>
        <button class="icon-btn" id="fs" aria-label="Full screen">${ico(I.fullscreen)}</button>
      </div>
      <div class="pips" id="pips" aria-label="Progress"></div>
      <div class="hg r">
        <button class="icon-btn" id="help" aria-label="Phrases">${ico(I.question)}</button>
        <button class="icon-btn" id="again" aria-label="Start over">${ico(I.restart)}</button>
      </div>
    </header>
    <div class="board" id="board">
      <div class="bar l"><button class="target" id="target" aria-label="Current target"></button><button class="ctl ctl-block" id="blk">${ico(I.blocks)}Go straight</button></div>
      <div class="bar r">
        <button class="ctl ctl-left" id="tl">${ico(I.left)}Turn Left</button>
        <button class="ctl ctl-right" id="tr">${ico(I.right)}Turn Right</button>
        <button class="ctl ctl-home" id="home" aria-label="Back to start">${ico(I.home)}</button>
      </div>
      <div class="node ci start" id="star"></div>
      <div class="token" id="tok"><span id="arr">${ico(I.arrow, 72)}</span></div>
    </div>
  </div></div>`;

  const board = $('#board'), tok = $('#tok'), arr = $('#arr');
  const slots = [], squares = [], circles = [];

  for (let r = 0; r < ROWS; r++) {
    squares[r] = []; circles[r] = [];
    for (let c = 0; c < COLS; c++) {
      const card = document.createElement('button');
      card.style.gridArea = `${1 + 2 * r}/${1 + 2 * c}`;
      card.onclick = () => openCard(r * COLS + c);
      board.append(card); slots.push(card);
      const sq = document.createElement('div');
      sq.className = 'node sq'; sq.style.gridArea = `${2 + 2 * r}/${1 + 2 * c}`;
      board.append(sq); squares[r][c] = sq;
    }
    for (let g = 0; g < COLS - 1; g++) {
      const ci = document.createElement('div');
      ci.className = 'node ci'; ci.style.gridArea = `${2 + 2 * r}/${2 + 2 * g}`;
      board.append(ci); circles[r][g] = ci;
    }
  }
  slots.forEach((e, i) => {
    e.className = 'pcard';
    e.innerHTML = `<div class="pic"><img src="${cards[i].place.url}" alt=""></div>
      <div class="under"></div><span class="badge"></span>`;
  });

  // ---- header: current target + progress -------------------------------
  const drawTarget = () => {
    const a = order[Math.min(target, order.length - 1)];
    $('#target').innerHTML = `<img src="${a.url}" alt="">`;
    $('#pips').innerHTML = order.map((_, i) => `<i class="pip ${i < target ? 'done' : i === target ? 'now' : ''}"></i>`).join('');
  };
  const showTarget = () => {
    const a = order[target];
    play('next');
    const m = modal(`<h2 class="end-title">Find the…</h2>
      <div class="target-big"><img src="${a.url}" alt=""></div>
      <div class="target-name">${a.label}</div>
      <button class="end-btn end-btn-vanish" id="m-go">Let’s go!</button>`);
    $('#m-go', m.el).onclick = () => { play('close'); m.close(); };
  };
  $('#target').onclick = () => { if (!lock && target < order.length) { play('open'); showTarget(); } };

  // ---- token ----------------------------------------------------------
  const nodeEl = () => pos.t === 'star' ? $('#star') : pos.t === 'c' ? circles[pos.r][pos.g] : squares[pos.r][pos.c];
  const place = () => {
    const n = nodeEl();
    tok.style.left = `${n.offsetLeft + n.offsetWidth / 2 - 36}px`;
    tok.style.top = `${n.offsetTop + n.offsetHeight / 2 - 36}px`;
    tok.style.setProperty('--tc', 'var(--sky-500)');
    arr.style.transform = `rotate(${angle}deg)`;
    slots.forEach((e, i) => e.classList.toggle('ready',
      !lock && moved && pos.t === 's' && pos.r * COLS + pos.c === i && !cards[i].found));
  };
  const bump = () => { tok.classList.remove('bump'); void tok.offsetWidth; tok.classList.add('bump'); play('wrong', 0.5); };

  // One "Go straight" press moves the token to the next stop (circle or square) in the direction it faces.
  const move = () => {
    if (lock) return;
    let np = null;
    if (pos.t === 'star') {
      if (dir === 0) np = { t: 'c', r: ROWS - 1, g: 1 };
    } else if (pos.t === 'c') {
      const { r, g } = pos;
      if (dir === 0 && r > 0) np = { t: 'c', r: r - 1, g };
      if (dir === 2) { if (r < ROWS - 1) np = { t: 'c', r: r + 1, g }; else if (g === 1) np = { t: 'star' }; }
      if (dir === 1) np = { t: 's', r, c: g + 1 };
      if (dir === 3) np = { t: 's', r, c: g };
    } else {
      const { r, c } = pos;
      if (dir === 1 && c < COLS - 1) np = { t: 'c', r, g: c };
      if (dir === 3 && c > 0) np = { t: 'c', r, g: c - 1 };
    }
    if (!np) return bump();
    pos = np; moved = true; play('tap'); place();
    if (pos.t === 's' && !cards[pos.r * COLS + pos.c].found) setTimeout(() => play('select'), 250);
  };
  const turn = s => { if (lock) return; dir = (dir + s + DIRS) % DIRS; angle += s * 90; play('tap'); place(); };
  const backToStart = () => {
    if (lock) return;
    if (pos.t !== 'star') moved = true;
    pos = { t: 'star' }; dir = 0;
    arr.style.transition = 'none'; angle = 0; arr.style.transform = 'rotate(0deg)'; void arr.offsetWidth; arr.style.transition = '';
    play('tap'); place();
  };

  // Marks on a place's top-right corner: found (check), or already turned over (?). The ? looks the same whether
  // an animal or nothing was there, and those places stay tappable, so it never gives the answer away.
  const BADGES = { found: I.checkCircle, seen: I.question };
  const setBadge = (i, kind) => {
    const e = slots[i];
    e.classList.remove('found', 'seen'); e.classList.add(kind);
    $('.badge', e).innerHTML = ico(BADGES[kind], 40);
  };

  // ---- peeking under a place -------------------------------------------
  const openCard = i => {
    const c = cards[i];
    if (lock || !moved || pos.t !== 's' || pos.r * COLS + pos.c !== i || c.found) return;
    lock = true; moved = false; tries++;          // after a peek the arrow has to move before the next one
    const e = slots[i];
    const isTarget = !!c.animal && c.animal === order[target];
    e.classList.remove('ready'); e.classList.add('reveal');
    $('.under', e).innerHTML = c.animal ? `<img src="${c.animal.url}" alt="">` : `<span class="nothing">${ico(I.nothing, 64)}</span>`;
    play('flip');
    setTimeout(() => {
      e.classList.remove('reveal');
      lock = false;
      if (!isTarget) {                                          // hides again, but the spot is marked as turned over
        setBadge(i, 'seen');                                    // same ? whether an animal or nothing was there
        play('close', 0.6); return place();
      }
      c.found = true; setBadge(i, 'found');
      target++; drawTarget(); place();
      play('cheer');
      setTimeout(() => (target >= order.length ? finish() : showTarget()), 900);
    }, REVEAL_MS);
  };

  // ---- dialogs ----------------------------------------------------------
  const ask = (title, body, yes, fn) => {
    play('open');
    const m = modal(`<h2 class="end-title">${title}</h2>${body ? `<p class="modal-body">${body}</p>` : ''}<div class="end-buttons"><button class="end-btn end-btn-secondary" id="m-no">Keep playing</button><button class="end-btn end-btn-vanish" id="m-yes">${yes}</button></div>`);
    $('#m-no', m.el).onclick = () => { play('close'); m.close(); };
    $('#m-yes', m.el).onclick = () => { m.close(); fn(); };
  };
  const restart = () => startGame(root, { onExit });

  function finish() {
    play('open');
    const m = modal(`<h2 class="end-title">You found them all!</h2>
      <div class="found-row">${order.map((a, i) => `<div class="found-item"><b>${i + 1}</b><img src="${a.url}" alt=""><span>${a.label}</span></div>`).join('')}</div>
      <div class="tries">${tries} ${tries === 1 ? 'try' : 'tries'}</div>
      <div class="end-buttons"><button class="end-btn end-btn-secondary" id="m-set">Settings</button><button class="end-btn end-btn-vanish" id="m-again">Play again</button></div>`, 'wide');
    $('#m-set', m.el).onclick = () => { m.close(); onExit(); };
    $('#m-again', m.el).onclick = () => { m.close(); restart(); };
  }

  $('#blk').onclick = move;
  $('#tl').onclick = () => turn(-1);
  $('#tr').onclick = () => turn(1);
  $('#home').onclick = backToStart;
  $('#fs').onclick = toggleFullscreen;
  $('#gear').onclick = () => { if (!lock) (tries ? ask('Back to settings?', 'This game will be lost.', 'Back to settings', onExit) : onExit()); };
  $('#again').onclick = () => { if (!lock) ask('Start over?', '', 'Start over', restart); };

  // Phrase help: covers the whole game board; the ? button toggles it
  $('#help').onclick = () => {
    const shown = $('.phrases', board);
    if (shown) { play('close'); shown.remove(); return; }
    play('open');
    const el = document.createElement('div');
    el.className = 'phrases';
    el.innerHTML = `<div class="phrase-grid">
        <div class="phrase ctl-block">Go straight.</div>
        <div class="phrase ctl-left">Turn left.</div>
        <div class="phrase ctl-right">Turn right.</div>
        <div class="phrase fav">Where is the ______?</div>
      </div>
      <button class="end-btn end-btn-secondary" id="m-x">Close</button>`;
    board.append(el);
    $('#m-x', el).onclick = () => { play('close'); el.remove(); };
  };

  // ---- go ---------------------------------------------------------------
  drawTarget(); place();
  if (offResize) offResize();
  addEventListener('resize', place);
  offResize = () => removeEventListener('resize', place);
  document.fonts && document.fonts.ready.then(place);
  showTarget();
}
