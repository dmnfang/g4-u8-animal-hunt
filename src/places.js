// Every image in /images is a place and every image in /animals is an animal.
// The file name is the label: "police-station.png" -> "police station". PNG, WebP and JPG all work.
const list = files => {
  const seen = new Set();
  return Object.entries(files)
    .map(([path, url]) => {
      const id = path.split('/').pop().replace(/\.[^.]+$/, '');
      return { id, url, label: id.replace(/[-_]+/g, ' ') };
    })
    .filter(p => (seen.has(p.id) ? false : seen.add(p.id)))
    .sort((a, b) => a.label.localeCompare(b.label));
};
export const PLACES = list(import.meta.glob('/images/*.{png,webp,jpg,jpeg}', { eager: true, query: '?url', import: 'default' }));
export const ANIMALS = list(import.meta.glob('/animals/*.{png,webp,jpg,jpeg}', { eager: true, query: '?url', import: 'default' }));
