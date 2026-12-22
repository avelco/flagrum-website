import { gearText } from './gear';
import { t, type Lang } from './ui';

const copy = {
  es: {
    title: 'El elemento de tus hechizos',
    intro: 'Tus hechizos atacan con tu elemento más fuerte. Los mixtos usan tus dos mejores elementos. El orden se fija al empezar el combate.',
    overview: 'Vista general', try: 'Probar con mis datos', tryClass: 'Probar con {class}',
    hint: 'Incluye los puntos que te da el equipo.', bonuses: 'Bonos de daño', active: 'Activos',
    bonusHint: 'Estos porcentajes se suman al daño de cada golpe sin cambiar el orden de los elementos.',
    general: 'General', element: 'Elemento', base: 'Daño base', projected: 'Daño proyectado',
    total: 'Total', primary: 'Principal', secondary: 'Secundario',
    poison: 'Veneno por turno', trap: 'Trampa', glyph: 'Glifo por turno', lifeSteal: 'Robo de vida',
    locked: 'Vista previa · Aún sin desbloquear',
    tie: 'En caso de empate, cada clase prioriza su propio elemento. Después, el orden es Tierra, Fuego, Agua y Aire.',
    tieClass: 'En caso de empate, {class} prioriza {element}. Después, el orden es {order}.',
    note: 'La proyección incluye el nivel, las características y los bonos de daño. Excluye críticos, resistencias, efectos temporales y daño por empuje.',
    baseNote: 'El daño base corresponde al rango seleccionado. Prueba con tus datos para calcular el daño según tus características.',
  },
  en: {
    title: 'Your spells’ element',
    intro: 'Your spells use your strongest element. Mixed spells use your two strongest elements. The order is set at the start of combat.',
    overview: 'Overview', try: 'Try my stats', tryClass: 'Try {class}',
    hint: 'Include the stat points from your gear.', bonuses: 'Damage bonuses', active: 'Active',
    bonusHint: 'These percentages increase the damage of each hit without changing the order of the elements.',
    general: 'General', element: 'Element', base: 'Base damage', projected: 'Projected damage',
    total: 'Total', primary: 'Primary', secondary: 'Secondary',
    poison: 'Poison per turn', trap: 'Trap', glyph: 'Glyph per turn', lifeSteal: 'Life steal',
    locked: 'Preview · Not yet unlocked',
    tie: 'Ties favour the class element, followed by Earth, Fire, Water and Air.',
    tieClass: 'For ties, {class} favours {element}, followed by {order}.',
    note: 'Projections include level, stats and damage bonuses. They exclude critical hits, resistances, temporary effects and pushback damage.',
    baseNote: 'Base damage is shown for the selected rank. Try your stats to see your projected damage.',
  },
  pt: {
    title: 'O elemento dos seus feitiços',
    intro: 'Seus feitiços usam seu elemento mais forte. Os mistos usam seus dois melhores elementos. A ordem é definida no início do combate.',
    overview: 'Visão geral', try: 'Testar meus atributos', tryClass: 'Testar com {class}',
    hint: 'Inclua os pontos dos equipamentos.', bonuses: 'Bônus de dano', active: 'Ativos',
    bonusHint: 'Essas porcentagens aumentam o dano de cada golpe sem alterar a ordem dos elementos.',
    general: 'Geral', element: 'Elemento', base: 'Dano base', projected: 'Dano projetado',
    total: 'Total', primary: 'Principal', secondary: 'Secundário',
    poison: 'Veneno por turno', trap: 'Armadilha', glyph: 'Glifo por turno', lifeSteal: 'Roubo de vida',
    locked: 'Prévia · Ainda bloqueado',
    tie: 'Em caso de empate, cada classe prioriza seu elemento. Depois, a ordem é Terra, Fogo, Água e Ar.',
    tieClass: 'Em caso de empate, {class} prioriza {element}. Depois, a ordem é {order}.',
    note: 'A projeção inclui nível, atributos e bônus de dano. Exclui críticos, resistências, efeitos temporários e dano por empurrão.',
    baseNote: 'O dano base corresponde ao rank selecionado. Teste seus atributos para calcular o dano projetado.',
  },
};

export function simulatorLabels(lang: Lang) {
  const { elements, spells } = t(lang);
  const { strength, intelligence, chance, agility } = gearText(lang).stats;
  return {
    ...copy[lang], lang, elements, frames: spells.frames, effects: spells.effects, rank: spells.rank, cols: spells.cols,
    stats: { earth: strength!, fire: intelligence!, water: chance!, air: agility! },
  };
}

export type SimulatorLabels = ReturnType<typeof simulatorLabels>;
