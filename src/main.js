import './clr.css';
import './map-game.css';
import { PLACES, ANIMALS } from './places.js';
import { I, ico } from './icons.js';
import { play } from './sound.js';
import { state, load, save, MIN_PLACES, MIN_ANIMALS, MAX_ANIMALS } from './state.js';
import { startGame } from './game.js';
import { $, toggleFullscreen } from './util.js';

const root = document.getElementById('root');
load(PLACES.map(p => p.id), ANIMALS.map(a => a.id));

const tile = (p, kind) => `
  <button class="deck-card place-card" data-kind="${kind}" data-id="${p.id}">
    <div class="place-img"><img src="${p.url}" alt=""></div>
    <div class="deck-card-header"><span class="deck-card-title">${p.label}</span><span class="deck-dot">${ico(I.check, 16)}</span></div>
  </button>`;

function showSettings() {
  root.innerHTML = `
  <div class="app-shell"><div class="home-screen">
    <header class="app-header">
      <span class="brand-name">Animal Hunt</span>
      <div class="header-actions"><button class="icon-btn" id="fs" aria-label="Full screen">${ico(I.fullscreen)}</button></div>
    </header>
    <div class="panels-row">
      <section class="modes-panel">
        <div class="decks-header"><h2 class="panel-title">Animals</h2><span class="decks-selection-count" id="acnt"></span></div>
        <div class="deck-grid animal-grid" id="ag">${ANIMALS.length ? ANIMALS.map(a => tile(a, 'animal')).join('')
          : `<div class="deck-grid-empty">Add animal images to the <strong>animals</strong> folder.</div>`}</div>
        <button class="launch-btn launch-btn-vanish" id="go">${ico(I.play)}Start game</button>
      </section>
      <section class="decks-panel">
        <div class="decks-header">
          <h2 class="panel-title">Places</h2>
          <div class="decks-selection">
            <span class="decks-selection-count" id="pcnt"></span>
            <button class="clear-btn" id="all">Select all</button>
            <button class="clear-btn" id="clr">Clear</button>
          </div>
        </div>
        <div class="deck-grid place-grid" id="pg">${PLACES.length ? PLACES.map(p => tile(p, 'place')).join('')
          : `<div class="deck-grid-empty">Add place images to the <strong>images</strong> folder.</div>`}</div>
      </section>
    </div>
  </div></div>`;

  $('#fs').onclick = toggleFullscreen;

  const sync = () => {
    document.querySelectorAll('.place-card').forEach(b =>
      b.classList.toggle('selected', (b.dataset.kind === 'place' ? state.places : state.animals).has(b.dataset.id)));
    const np = state.places.size, na = state.animals.size;
    $('#pcnt').innerHTML = PLACES.length < MIN_PLACES
      ? `Need at least <strong>${MIN_PLACES}</strong> place images (found ${PLACES.length})`
      : `<strong>${np}</strong> selected · min ${MIN_PLACES}`;
    $('#acnt').innerHTML = ANIMALS.length < MIN_ANIMALS
      ? `Need at least <strong>${MIN_ANIMALS}</strong> animal images (found ${ANIMALS.length})`
      : `<strong>${na}</strong> selected · ${MIN_ANIMALS}–${MAX_ANIMALS}`;
    $('#go').disabled = np < MIN_PLACES || na < MIN_ANIMALS || na > MAX_ANIMALS;
  };

  $('.panels-row').onclick = e => {
    const b = e.target.closest('.place-card'); if (!b) return;
    const set = b.dataset.kind === 'place' ? state.places : state.animals, id = b.dataset.id;
    if (set.has(id)) set.delete(id);
    else if (b.dataset.kind === 'animal' && set.size >= MAX_ANIMALS) return play('wrong', 0.5);
    else set.add(id);
    play('toggle'); save(); sync();
  };
  $('#all').onclick = () => { state.places = new Set(PLACES.map(p => p.id)); play('tap'); save(); sync(); };
  $('#clr').onclick = () => { state.places = new Set(); play('tap'); save(); sync(); };
  $('#go').onclick = () => { play('launch'); startGame(root, { onExit: showSettings }); };
  sync();
}

showSettings();
