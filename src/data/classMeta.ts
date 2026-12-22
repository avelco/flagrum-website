// Decorative colours sampled from each class medallion.
export const ACCENT: Record<string, [string, string]> = {
  etnarre: ['#d9702a', '#6b4a2a'],
  ikusus: ['#b87b45', '#3f7fb0'],
  nixir: ['#8a4fbf', '#3d2560'],
  rodarit: ['#c9873a', '#4a3550'],
  saksiw: ['#e0b45a', '#9a5a2c'],
  velarios: ['#8b919c', '#6a5646'],
  toxinario: ['#ac4797', '#692b66'],
  totek: ['#28b5b0', '#98502f'],
  mecharis: ['#d46431', '#385f73'],
  sutura: ['#9eb641', '#48632b'],
};

// Announcements only. Playable classes and their spells come from the game sync.
export const UPCOMING_CLASSES = [
  { id: 'toxinario', name: 'Toxinario' },
  { id: 'totek', name: 'Totek' },
  { id: 'mecharis', name: 'Mecharis' },
  { id: 'sutura', name: 'Sutura' },
];
