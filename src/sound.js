// Cardbox v3 SFX pack (see /sfx). Names map to files so game code stays readable.
const files = import.meta.glob('../sfx/*.mp3', { eager: true, query: '?url', import: 'default' });
const urls = {};
for (const [path, url] of Object.entries(files)) urls[path.split('/').pop().replace('.mp3', '')] = url;

const MAP = {
  tap: 'Tap', toggle: 'Toggle', select: 'Target_-_Select', flip: 'Flip_-_Card_flip',
  pop: 'Reveal_-_Tile_Pop', blip: 'Reveal_-_Pixelate_Blip', all: 'Reveal_-_Reveal-all',
  next: 'Next_card', launch: 'Launch', open: 'Modal_open', close: 'Close',
  wrong: 'Wrong', cheer: 'Celebration',
};
const cache = {};

export function play(name, volume = 1) {
  const url = urls[MAP[name]];
  if (!url) return;
  const base = cache[name] || (cache[name] = new Audio(url));
  const a = base.cloneNode();
  a.volume = volume;
  a.play().catch(() => {});
}
