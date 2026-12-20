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
  dropKinds: Record<'monster' | 'chest' | 'quest' | 'npc' | 'craft', string>;
  dropGuaranteed: string;
  unavailable: string;
  superior: string;
  jobs: Record<'tailor' | 'smith' | 'jeweler', string>;
  dropBoss: string;
  dropMinLevel: string;
  dropChance: string;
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
  lead: 'Compara las piezas y sus bonus para encontrar el equipo que mejor va con tu clase.',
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
  rarityNote: 'La rareza mejora las características positivas, salvo los PA y PM. El bonus de la panoplia se mantiene.',
  origin: 'Origen',
  originOptions: [
    { value: '', label: 'Todos' },
    { value: 'set', label: 'Piezas de panoplia' },
    { value: 'loose', label: 'Objetos sueltos' },
    { value: 'superior', label: 'Panoplias superiores' },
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
  dropKinds: { monster: 'Monstruo', chest: 'Cofre', quest: 'Misión', npc: 'NPC', craft: 'Oficio' },
  dropGuaranteed: 'Seguro',
  superior: 'Superior',
  unavailable: 'Sin fuente actual de obtención',
  jobs: { tailor: 'Sastre', smith: 'Herrero', jeweler: 'Joyero' },
  dropBoss: 'Jefe',
  dropMinLevel: 'solo si el monstruo es de nivel {n} o más',
  dropChance: 'Prob. de drop',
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
  slots: { hat: 'Sombrero', cloak: 'Capa', shoulders: 'Pendientes', amulet: 'Amuleto', ring: 'Anillo', belt: 'Cinturón', boots: 'Botas', weapon: 'Arma', shield: 'Escudo' },
  rarities: { common: 'Común', rare: 'Raro', epic: 'Épico', legendary: 'Legendario' },
  stats: {
    initiative: 'Iniciativa', ap_removal: 'Retiro PA', mp_removal: 'Retiro PM', ap_dodge: 'Esquiva PA', mp_dodge: 'Esquiva PM',
    damage_earth: 'Daño tierra', damage_fire: 'Daño fuego', damage_water: 'Daño agua', damage_air: 'Daño aire',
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
  lead: 'Compare items and set bonuses to find the right gear for your class.',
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
  rarityNote: 'Rarity increases positive stats except AP and MP. The set bonus stays the same.',
  origin: 'Origin',
  originOptions: [
    { value: '', label: 'All' },
    { value: 'set', label: 'Set pieces' },
    { value: 'loose', label: 'Loose items' },
    { value: 'superior', label: 'Superior sets' },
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
  dropKinds: { monster: 'Monster', chest: 'Chest', quest: 'Quest', npc: 'NPC', craft: 'Craft' },
  dropGuaranteed: 'Guaranteed',
  superior: 'Superior',
  unavailable: 'No current source',
  jobs: { tailor: 'Tailor', smith: 'Blacksmith', jeweler: 'Jeweler' },
  dropBoss: 'Boss',
  dropMinLevel: 'only from a monster of level {n} or higher',
  dropChance: 'Drop chance',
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
  slots: { hat: 'Hat', cloak: 'Cloak', shoulders: 'Earrings', amulet: 'Amulet', ring: 'Ring', belt: 'Belt', boots: 'Boots', weapon: 'Weapon', shield: 'Shield' },
  rarities: { common: 'Common', rare: 'Rare', epic: 'Epic', legendary: 'Legendary' },
  stats: {
    initiative: 'Initiative', ap_removal: 'AP removal', mp_removal: 'MP removal', ap_dodge: 'AP dodge', mp_dodge: 'MP dodge',
    damage_earth: 'Earth damage', damage_fire: 'Fire damage', damage_water: 'Water damage', damage_air: 'Air damage',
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
  lead: 'Compare as peças e seus bônus para encontrar o equipamento ideal para sua classe.',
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
  rarityNote: 'A raridade aumenta os atributos positivos, exceto PA e PM. O bônus do conjunto permanece igual.',
  origin: 'Origem',
  originOptions: [
    { value: '', label: 'Todos' },
    { value: 'set', label: 'Peças de conjunto' },
    { value: 'loose', label: 'Itens avulsos' },
    { value: 'superior', label: 'Conjuntos superiores' },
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
  dropKinds: { monster: 'Monstro', chest: 'Baú', quest: 'Missão', npc: 'NPC', craft: 'Ofício' },
  dropGuaranteed: 'Garantido',
  superior: 'Superior',
  unavailable: 'Sem fonte de obtenção atual',
  jobs: { tailor: 'Alfaiate', smith: 'Ferreiro', jeweler: 'Joalheiro' },
  dropBoss: 'Chefe',
  dropMinLevel: 'só se o monstro for de nível {n} ou mais',
  dropChance: 'Chance de drop',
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
  slots: { hat: 'Chapéu', cloak: 'Capa', shoulders: 'Brincos', amulet: 'Amuleto', ring: 'Anel', belt: 'Cinto', boots: 'Botas', weapon: 'Arma', shield: 'Escudo' },
  rarities: { common: 'Comum', rare: 'Raro', epic: 'Épico', legendary: 'Lendário' },
  stats: {
    initiative: 'Iniciativa', ap_removal: 'Retirada de PA', mp_removal: 'Retirada de PM', ap_dodge: 'Esquiva de PA', mp_dodge: 'Esquiva de PM',
    damage_earth: 'Dano terra', damage_fire: 'Dano fogo', damage_water: 'Dano água', damage_air: 'Dano ar',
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
