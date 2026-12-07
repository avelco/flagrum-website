// UI text for the Panoplias (sets) and items pages. Names of slots, stats and rarities are the
// game's own (apps/web/src/i18n/locales/*/{common,progress}.ts).
import type { Lang } from './ui';

export interface GearText {
  title: string;
  lead: string;
  tabSets: string;
  tabItems: string;
  search: string;
  all: string;
  level: string;
  levelFrom: string;
  levelTo: string;
  slot: string;
  stat: string;
  rarity: string;
  rarityNote: string;
  origin: string;
  originOptions: { value: string; label: string }[];
  sort: string;
  sortOptions: { value: string; label: string }[];
  resultsSets: string;
  resultsItems: string;
  none: string;
  more: string;
  reset: string;
  pieces: string;
  levelN: string;
  bonusTitle: string;
  bonusNote: string;
  dropsTitle: string;
  dropKinds: Record<'monster' | 'chest' | 'quest' | 'npc', string>;
  dropGuaranteed: string;
  dropLevel: string;
  dropBoss: string;
  dropMinLevel: string;
  dropChance: string;
  weaponsNote: string;
  bonusActive: string;
  noBonusYet: string;
  equipped: string;
  selectAll: string;
  selectNone: string;
  totalTitle: string;
  totalLead: string;
  withPieces: string;
  colStat: string;
  colPieces: string;
  colBonus: string;
  colTotal: string;
  totalEmpty: string;
  viewSet: string;
  partOf: string;
  piecesTitle: string;
  back: string;
  weapon: string;
  apRange: (ap: number, min: number, max: number) => string;
  statsTitle: string;
  slots: Record<string, string>;
  rarities: Record<'common' | 'rare' | 'epic' | 'legendary', string>;
  stats: Record<string, string>;
  detailLead: (pieces: number, level: number) => string;
}

const es: GearText = {
  title: 'Panoplias y objetos',
  lead: 'Todos los sets y piezas de equipo del juego, con sus características y los bonus que se activan al juntar piezas.',
  tabSets: 'Panoplias',
  tabItems: 'Objetos',
  search: 'Buscar por nombre o monstruo…',
  all: 'Todos',
  level: 'Nivel',
  levelFrom: 'Desde nivel',
  levelTo: 'Hasta nivel',
  slot: 'Tipo de pieza',
  stat: 'Característica',
  rarity: 'Rareza',
  rarityNote: 'Los valores son los de rareza común; cada rareza multiplica las líneas de la pieza (el bonus de la panoplia no cambia).',
  origin: 'Origen',
  originOptions: [
    { value: '', label: 'Todos' },
    { value: 'set', label: 'Piezas de panoplia' },
    { value: 'loose', label: 'Objetos sueltos' },
  ],
  sort: 'Ordenar',
  sortOptions: [
    { value: 'level', label: 'Nivel' },
    { value: 'name', label: 'Nombre' },
  ],
  resultsSets: '{n} de {total} panoplias',
  resultsItems: '{n} de {total} objetos',
  none: 'Ningún resultado con estos filtros.',
  more: 'Mostrar más',
  reset: 'Quitar filtros',
  pieces: '{n} piezas',
  levelN: 'Nivel {n}',
  bonusTitle: 'Bonus de la panoplia',
  bonusNote: 'Bonus por piezas equipadas: se suma a las características de las piezas. Cada umbral reemplaza al anterior, no se acumulan.',
  dropsTitle: 'Dónde se consigue',
  dropKinds: { monster: 'Monstruo', chest: 'Cofre', quest: 'Misión', npc: 'NPC' },
  dropGuaranteed: 'Seguro',
  dropLevel: 'Nivel {n}',
  dropBoss: 'Jefe',
  dropMinLevel: 'solo si el monstruo es de nivel {n} o más',
  dropChance: 'Prob. de drop',
  weaponsNote: 'Ninguna panoplia incluye armas: estas son las armas del juego, objetos sueltos que se combinan con cualquier panoplia.',
  bonusActive: 'Bonus activo',
  noBonusYet: 'Aún no llegas al primer umbral de piezas.',
  equipped: 'Equipada',
  selectAll: 'Marcar todas',
  selectNone: 'Quitar todas',
  totalTitle: 'Total de la panoplia',
  totalLead: 'Suma de las piezas equipadas (de la tirada mínima a la máxima) más el bonus activo.',
  withPieces: '{n} de {m} piezas equipadas',
  colStat: 'Característica',
  colPieces: 'Piezas',
  colBonus: 'Bonus',
  colTotal: 'Total',
  totalEmpty: 'Marca alguna pieza para ver el total.',
  viewSet: 'Ver panoplia',
  partOf: 'Panoplia',
  piecesTitle: 'Piezas',
  back: 'Todas las panoplias',
  weapon: 'Arma',
  apRange: (ap, min, max) => `${ap} PA · alcance ${min === max ? max : `${min}–${max}`}`,
  statsTitle: 'Características',
  slots: { hat: 'Sombrero', cloak: 'Capa', shoulders: 'Hombreras', amulet: 'Amuleto', ring: 'Anillo', belt: 'Cinturón', boots: 'Botas', weapon: 'Arma', shield: 'Escudo' },
  rarities: { common: 'Común', rare: 'Raro', epic: 'Épico', legendary: 'Legendario' },
  stats: {
    vitality: 'Vitalidad', strength: 'Fuerza', intelligence: 'Inteligencia', chance: 'Suerte', agility: 'Agilidad',
    ap: 'PA', mp: 'PM', range: 'Alcance', damage: 'Daño', critical: 'Crítico', heals: 'Curas', drop: 'Botín',
    traps: 'Trampas', summons: 'Invocaciones', push_damage: 'Daño de empuje', push_resistance: 'Res. empuje',
    res_earth: 'Res. tierra', res_fire: 'Res. fuego', res_water: 'Res. agua', res_air: 'Res. aire',
    resfix_earth: 'Res. fija tierra', resfix_fire: 'Res. fija fuego', resfix_water: 'Res. fija agua', resfix_air: 'Res. fija aire',
  },
  detailLead: (pieces, level) => `Panoplia de ${pieces} piezas · nivel ${level}.`,
};

const en: GearText = {
  title: 'Sets and items',
  lead: 'Every set and piece of equipment in the game, with their stats and the bonuses that unlock as you gather pieces.',
  tabSets: 'Sets',
  tabItems: 'Items',
  search: 'Search by name or monster…',
  all: 'All',
  level: 'Level',
  levelFrom: 'From level',
  levelTo: 'To level',
  slot: 'Piece type',
  stat: 'Stat',
  rarity: 'Rarity',
  rarityNote: 'Values are for common rarity; each rarity multiplies the piece lines (the set bonus does not change).',
  origin: 'Origin',
  originOptions: [
    { value: '', label: 'All' },
    { value: 'set', label: 'Set pieces' },
    { value: 'loose', label: 'Loose items' },
  ],
  sort: 'Sort',
  sortOptions: [
    { value: 'level', label: 'Level' },
    { value: 'name', label: 'Name' },
  ],
  resultsSets: '{n} of {total} sets',
  resultsItems: '{n} of {total} items',
  none: 'No results with these filters.',
  more: 'Show more',
  reset: 'Clear filters',
  pieces: '{n} pieces',
  levelN: 'Level {n}',
  bonusTitle: 'Set bonus',
  bonusNote: 'Bonus for equipped pieces: it is added on top of the pieces\' own stats. Each threshold replaces the previous one; they do not stack.',
  dropsTitle: 'Where to get it',
  dropKinds: { monster: 'Monster', chest: 'Chest', quest: 'Quest', npc: 'NPC' },
  dropGuaranteed: 'Guaranteed',
  dropLevel: 'Level {n}',
  dropBoss: 'Boss',
  dropMinLevel: 'only from a monster of level {n} or higher',
  dropChance: 'Drop chance',
  weaponsNote: 'No set includes weapons: these are the weapons of the game, loose items you can combine with any set.',
  bonusActive: 'Active bonus',
  noBonusYet: 'You have not reached the first piece threshold yet.',
  equipped: 'Equipped',
  selectAll: 'Select all',
  selectNone: 'Clear all',
  totalTitle: 'Set total',
  totalLead: 'Sum of the equipped pieces (from the lowest to the highest roll) plus the active bonus.',
  withPieces: '{n} of {m} pieces equipped',
  colStat: 'Stat',
  colPieces: 'Pieces',
  colBonus: 'Bonus',
  colTotal: 'Total',
  totalEmpty: 'Tick a piece to see the total.',
  viewSet: 'View set',
  partOf: 'Set',
  piecesTitle: 'Pieces',
  back: 'All sets',
  weapon: 'Weapon',
  apRange: (ap, min, max) => `${ap} AP · range ${min === max ? max : `${min}–${max}`}`,
  statsTitle: 'Stats',
  slots: { hat: 'Hat', cloak: 'Cloak', shoulders: 'Shoulders', amulet: 'Amulet', ring: 'Ring', belt: 'Belt', boots: 'Boots', weapon: 'Weapon', shield: 'Shield' },
  rarities: { common: 'Common', rare: 'Rare', epic: 'Epic', legendary: 'Legendary' },
  stats: {
    vitality: 'Vitality', strength: 'Strength', intelligence: 'Intelligence', chance: 'Chance', agility: 'Agility',
    ap: 'AP', mp: 'MP', range: 'Range', damage: 'Damage', critical: 'Critical', heals: 'Heals', drop: 'Loot',
    traps: 'Traps', summons: 'Summons', push_damage: 'Push damage', push_resistance: 'Push resistance',
    res_earth: 'Earth res.', res_fire: 'Fire res.', res_water: 'Water res.', res_air: 'Air res.',
    resfix_earth: 'Fixed earth res.', resfix_fire: 'Fixed fire res.', resfix_water: 'Fixed water res.', resfix_air: 'Fixed air res.',
  },
  detailLead: (pieces, level) => `${pieces}-piece set · level ${level}.`,
};

const pt: GearText = {
  title: 'Conjuntos e itens',
  lead: 'Todos os conjuntos e peças de equipamento do jogo, com seus atributos e os bônus que se ativam ao juntar peças.',
  tabSets: 'Conjuntos',
  tabItems: 'Itens',
  search: 'Buscar por nome ou monstro…',
  all: 'Todos',
  level: 'Nível',
  levelFrom: 'Do nível',
  levelTo: 'Até o nível',
  slot: 'Tipo de peça',
  stat: 'Atributo',
  rarity: 'Raridade',
  rarityNote: 'Os valores são os da raridade comum; cada raridade multiplica as linhas da peça (o bônus do conjunto não muda).',
  origin: 'Origem',
  originOptions: [
    { value: '', label: 'Todos' },
    { value: 'set', label: 'Peças de conjunto' },
    { value: 'loose', label: 'Itens avulsos' },
  ],
  sort: 'Ordenar',
  sortOptions: [
    { value: 'level', label: 'Nível' },
    { value: 'name', label: 'Nome' },
  ],
  resultsSets: '{n} de {total} conjuntos',
  resultsItems: '{n} de {total} itens',
  none: 'Nenhum resultado com estes filtros.',
  more: 'Mostrar mais',
  reset: 'Limpar filtros',
  pieces: '{n} peças',
  levelN: 'Nível {n}',
  bonusTitle: 'Bônus do conjunto',
  bonusNote: 'Bônus por peças equipadas: soma-se aos atributos das peças. Cada marco substitui o anterior, não se acumulam.',
  dropsTitle: 'Onde conseguir',
  dropKinds: { monster: 'Monstro', chest: 'Baú', quest: 'Missão', npc: 'NPC' },
  dropGuaranteed: 'Garantido',
  dropLevel: 'Nível {n}',
  dropBoss: 'Chefe',
  dropMinLevel: 'só se o monstro for de nível {n} ou mais',
  dropChance: 'Chance de drop',
  weaponsNote: 'Nenhum conjunto inclui armas: estas são as armas do jogo, itens avulsos que se combinam com qualquer conjunto.',
  bonusActive: 'Bônus ativo',
  noBonusYet: 'Você ainda não chegou ao primeiro marco de peças.',
  equipped: 'Equipada',
  selectAll: 'Marcar todas',
  selectNone: 'Limpar todas',
  totalTitle: 'Total do conjunto',
  totalLead: 'Soma das peças equipadas (da rolagem mínima à máxima) mais o bônus ativo.',
  withPieces: '{n} de {m} peças equipadas',
  colStat: 'Atributo',
  colPieces: 'Peças',
  colBonus: 'Bônus',
  colTotal: 'Total',
  totalEmpty: 'Marque alguma peça para ver o total.',
  viewSet: 'Ver conjunto',
  partOf: 'Conjunto',
  piecesTitle: 'Peças',
  back: 'Todos os conjuntos',
  weapon: 'Arma',
  apRange: (ap, min, max) => `${ap} PA · alcance ${min === max ? max : `${min}–${max}`}`,
  statsTitle: 'Atributos',
  slots: { hat: 'Chapéu', cloak: 'Capa', shoulders: 'Ombreiras', amulet: 'Amuleto', ring: 'Anel', belt: 'Cinto', boots: 'Botas', weapon: 'Arma', shield: 'Escudo' },
  rarities: { common: 'Comum', rare: 'Raro', epic: 'Épico', legendary: 'Lendário' },
  stats: {
    vitality: 'Vitalidade', strength: 'Força', intelligence: 'Inteligência', chance: 'Sorte', agility: 'Agilidade',
    ap: 'PA', mp: 'PM', range: 'Alcance', damage: 'Dano', critical: 'Crítico', heals: 'Curas', drop: 'Espólio',
    traps: 'Armadilhas', summons: 'Invocações', push_damage: 'Dano de empurrão', push_resistance: 'Res. empurrão',
    res_earth: 'Res. terra', res_fire: 'Res. fogo', res_water: 'Res. água', res_air: 'Res. ar',
    resfix_earth: 'Res. fixa terra', resfix_fire: 'Res. fixa fogo', resfix_water: 'Res. fixa água', resfix_air: 'Res. fixa ar',
  },
  detailLead: (pieces, level) => `Conjunto de ${pieces} peças · nível ${level}.`,
};

const texts: Record<Lang, GearText> = { es, en, pt };
/** Replaces `{n}` in a template. */
export const fill = (tpl: string, n: number | string) => tpl.replace('{n}', String(n));
export const gearText = (lang: Lang): GearText => texts[lang];

/** The labels the islands get: serialisable, so without the functions (those run on the server). */
export function gearLabels(lang: Lang) {
  const { apRange: _a, detailLead: _d, ...labels } = gearText(lang);
  return labels;
}
export type GearLabels = ReturnType<typeof gearLabels>;
