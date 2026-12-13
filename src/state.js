export const BOARD_SIZE = 8;      // places on the board (4 x 2)
export const MIN_PLACES = 8;      // places that must be switched on (8 random ones are used each game)
export const MIN_ANIMALS = 2;
export const MAX_ANIMALS = 8;     // can't hide more animals than there are places on the board

const KEY = 'animal-hunt-map-game';
export const state = { places: new Set(), animals: new Set() };

export function load(placeIds, animalIds) {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s) {
      state.places = new Set((s.places || []).filter(id => placeIds.includes(id)));
      state.animals = new Set((s.animals || []).filter(id => animalIds.includes(id)));
    }
  } catch {}
  if (state.places.size < MIN_PLACES) state.places = new Set(placeIds);                 // default: all places on
  if (state.animals.size < MIN_ANIMALS || state.animals.size > MAX_ANIMALS) state.animals = new Set(animalIds.slice(0, 5));
}
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify({ places: [...state.places], animals: [...state.animals] })); } catch {}
}
