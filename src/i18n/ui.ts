// UI strings (es / en / pt). Game-rule phrases (`fx`, `area`, `stat`, …) are the ones the game
// client uses in apps/web/src/i18n/locales/*/combat.ts, so spell text reads the same on the site.
export type Lang = 'es' | 'en' | 'pt';
export const LANGS: readonly Lang[] = ['es', 'en', 'pt'];
export const DEFAULT_LANG: Lang = 'es';

export const PLAY_URL = 'https://flagrum.surfingbird.space';
export const REDDIT_URL = 'https://www.reddit.com/r/Flagrum_RPG/';

type Element = 'earth' | 'fire' | 'water' | 'air';
type Frame = Element | 'heal' | 'support' | 'summon';
type Stat = 'ap' | 'mp' | 'range' | 'damage' | 'resistance';

const plural = (lang: Lang, n: number, one: string, many: string) =>
  `${n} ${new Intl.PluralRules(lang).select(n) === 'one' ? one : many}`;

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

interface Dict {
  htmlLang: string;
  siteName: string;
  nav: { home: string; classes: string; spells: string; gear: string; mounts: string; community: string; play: string; menu: string; language: string };
  meta: { home: string; homeDesc: string; classes: string; classesDesc: string; spells: string; spellsDesc: string; gear: string; gearDesc: string; mounts: string; mountsDesc: string; community: string; communityDesc: string };
  home: {
    kicker: string;
    heroTitle: string;
    heroLead: string;
    quote: string;
    cta: string;
    ctaSecondary: string;
    stats: { characters: string; classes: string; spells: string };
    chooseTitle: string;
    chooseLead: string;
    features: { title: string; text: string; img: string }[];
    communityTitle: string;
    communityText: string;
    communityCta: string;
    discover: string;
  };
  classes: {
    title: string;
    lead: string;
    players: string;
    viewClass: string;
    passive: string;
    pickNote: string;
    bookTitle: (name: string) => string;
    bookText: string;
    learnedAt: (lvl: number) => string;
    spellsCta: string;
    level: string;
    prev: string;
    next: string;
    all: string;
    noStats: string;
  };
  spells: {
    title: string;
    lead: string;
    search: string;
    element: string;
    all: string;
    results: string; // template with {n} and {total}
    none: string;
    cols: { name: string; level: string; ap: string; range: string; cooldown: string; class: string };
    classLabel: string;
    ap: string;
    range: string;
    cooldown: string;
    perTurn: (n: number) => string;
    rank: string;
    rankN: (n: number, max: number) => string;
    effects: string;
    learnHint: (lvl: number, cls: string) => string;
    sameClass: (cls: string) => string;
    rankCost: (points: number) => string;
    rankLocked: string;
    rankLockedTip: string;
    how: { title: string; steps: { title: string; text: string }[] };
    back: string;
    view: string;
    sort: string;
    sortOptions: { value: string; label: string }[];
    rankLegend: string;
    damage: string;
    critical: string;
    otherEffects: string;
    critBase: (pct: number) => string;
    rangeDiagram: string;
    areaDiagram: string;
    noCooldown: string;
    self: string;
    frames: Record<Frame, string>;
  };
  community: {
    title: string;
    lead: string;
    cta: string;
    blocks: { title: string; text: string }[];
    rulesTitle: string;
    rules: string[];
    note: string;
  };
  footer: { tagline: string; explore: string; follow: string; legal: string };
  elements: Record<Element, string>;
  elementsLower: Record<Element, string>;
  turns: (n: number) => string;
  cells: (n: number) => string;
  ap: string;
  mp: string;
  areaShape: Record<'cross' | 'circle' | 'square' | 'ring' | 'line', string>;
  area: (shape: string) => string;
  spell: { rivalsOnly: string; alliesOnly: string; alliesToo: string; self: string; range: (r: string) => string; noLineOfSight: string; cooldown: (n: number) => string };
  stat: Record<Stat, (signed: string) => string>;
  fx: {
    damage: (el: string, min: number, max: number) => string;
    heal: (min: number, max: number) => string;
    gainMp: (n: number) => string;
    push: (cells: string) => string;
    pull: (cells: string) => string;
    teleport: string;
    swap: string;
    charge: string;
    buff: (amount: string, turns: string) => string;
    buffLater: (amount: string, turns: string, wait: number) => string;
    reduce: (steal: boolean, amount: number, resource: string) => string;
    poison: (el: string, min: number, max: number, turns: string) => string;
    shield: (amount: number, turns: string) => string;
    shieldPercent: (pct: number, ofTarget: boolean, turns: string) => string;
    shieldDecay: (pct: number) => string;
    sacrifice: (pct: number) => string;
    onCaster: (lines: readonly string[]) => string;
    rooted: (turns: string) => string;
    stabilized: (turns: string) => string;
    summon: (name: string) => string;
    inner: (lines: readonly string[]) => string;
    glyph: (turns: string, where: string, inner: string) => string;
    trap: (where: string, inner: string) => string;
  };
}

const es: Dict = {
  htmlLang: 'es',
  siteName: 'Flagrum',
  nav: { home: 'Inicio', classes: 'Clases', spells: 'Hechizos', gear: 'Panoplias', mounts: 'Monturas', community: 'Comunidad', play: 'Jugar gratis', menu: 'Menú', language: 'Idioma' },
  meta: {
    home: 'Flagrum – RPG táctico por turnos en tu navegador',
    homeDesc: 'Flagrum es un RPG isométrico 2D por turnos para navegador. Elige entre 6 clases, domina 120 hechizos y explora un mundo por descubrir.',
    classes: 'Clases – Flagrum',
    classesDesc: 'Las 6 clases de Flagrum: su aspecto, su pasiva única y los 20 hechizos que cada una aprende.',
    spells: 'Hechizos – Flagrum',
    spellsDesc: 'Enciclopedia de los 120 hechizos de Flagrum: costes, alcance, efectos y rangos.',
    gear: 'Panoplias – Flagrum',
    gearDesc: 'Todas las panoplias y objetos de Flagrum: características, niveles y bonus de cada set.',
    mounts: 'Monturas – Flagrum',
    mountsDesc: 'Todas las monturas de Flagrum: cómo se consiguen y qué dan. Todas iguales: solo cambia el aspecto.',
    community: 'Comunidad – Flagrum',
    communityDesc: 'Únete a la comunidad de Flagrum en Reddit: r/Flagrum_RPG.',
  },
  home: {
    kicker: 'RPG táctico por turnos · gratis en el navegador',
    heroTitle: 'Un mundo por descubrir, un nuevo inicio por vivir',
    heroLead: 'Elige tu clase, domina el combate por turnos y descubre qué pasó con los siete que se marcharon.',
    quote: 'Siete salieron; debes averiguar dónde están.',
    cta: 'Jugar gratis',
    ctaSecondary: 'Descubre las clases',
    stats: { characters: 'personajes creados', classes: 'clases', spells: 'hechizos' },
    chooseTitle: 'Elige tu clase',
    chooseLead: 'Seis clases, cada una con su aspecto, su pasiva y sus propios hechizos, que aprende al subir de nivel.',
    features: [
      { title: 'Combate táctico por turnos', text: 'Mueve, apunta y lanza hechizos sobre un tablero isométrico. Cada punto de acción y de movimiento cuenta.', img: '/game/world/island.webp' },
      { title: '120 hechizos que dominar', text: 'Cada clase aprende los suyos al subir de nivel y los mejora con puntos de hechizo. Empujes, glifos, trampas, invocaciones y mucho más.', img: '/game/shop/leyenda.webp' },
      { title: 'Un mundo por explorar', text: 'De la isla de los primeros pasos al continente: costas, desiertos, roquedales y bosques.', img: '/game/world/continent.webp' },
      { title: 'Gratis y en tu navegador', text: 'Sin descargas ni instalaciones. Abre la página y juega en cualquier equipo.', img: '/game/shop/viajero.webp' },
    ],
    communityTitle: 'Únete a la comunidad',
    communityText: 'Comparte builds, pide ayuda y sigue las novedades en r/Flagrum_RPG.',
    communityCta: 'Ver la comunidad',
    discover: 'Descubrir',
  },
  classes: {
    title: 'Las seis clases',
    lead: 'Cada clase aporta su aspecto, una pasiva única que premia cómo juegas y sus 20 hechizos, que aprende al subir de nivel.',
    players: 'de los personajes',
    viewClass: 'Ver clase',
    passive: 'Pasiva',
    pickNote: 'Todos los personajes empiezan con las mismas características: al elegir clase cambian tu aspecto, tu pasiva y tus hechizos.',
    bookTitle: (name) => `Los hechizos de ${name}`,
    bookText: 'Los aprende al subir de nivel: tres desde el nivel 1 y el último al llegar al 100. Cada nivel da 2 puntos de hechizo para mejorarlos.',
    learnedAt: (lvl) => `Nivel ${lvl}`,
    spellsCta: 'Ver todos los hechizos',
    level: 'Nivel',
    prev: 'Clase anterior',
    next: 'Clase siguiente',
    all: 'Todas las clases',
    noStats: 'Sin datos todavía',
  },
  spells: {
    title: 'Enciclopedia de hechizos',
    lead: 'Los 120 hechizos del juego. Filtra por tipo o coste y busca por nombre.',
    search: 'Buscar hechizo…',
    element: 'Tipo',
    all: 'Todos',
    results: '{n} de {total} hechizos',
    none: 'Ningún hechizo coincide con esos filtros.',
    cols: { name: 'Hechizo', level: 'Nivel', ap: 'PA', range: 'Alcance', cooldown: 'Recarga', class: 'Clase' },
    classLabel: 'Clase',
    ap: 'PA',
    range: 'Alcance',
    cooldown: 'Recarga',
    perTurn: (n) => `${n} por turno`,
    rank: 'Rango',
    rankN: (n, max) => `Rango ${n} de ${max}`,
    effects: 'Efectos',
    learnHint: (lvl, cls) => `Lo aprende la clase ${cls} al llegar al nivel ${lvl}.`,
    sameClass: (cls) => `Más hechizos de ${cls}`,
    rankCost: (n) => `Subirlo a este rango cuesta ${n} ${n === 1 ? 'punto' : 'puntos'} de hechizo.`,
    rankLocked: 'El rango 6 todavía no se puede alcanzar: pide nivel 101.',
    rankLockedTip: 'Cerrado por ahora',
    how: {
      title: 'Cómo funcionan los hechizos',
      steps: [
        { title: 'Apréndelos', text: 'Cada clase tiene sus 20 hechizos y los aprende al subir de nivel: tres desde el nivel 1 y el último al llegar al 100.' },
        { title: 'Gana puntos', text: 'Cada nivel que subes te da 2 puntos de hechizo para mejorarlos, sin esperar al combate.' },
        { title: 'Mejóralos', text: 'Subir un hechizo al rango N cuesta N − 1 puntos. Por ahora el tope es el rango 5; el 6 está cerrado.' },
      ],
    },
    back: 'Todos los hechizos',
    view: 'Ver hechizo',
    sort: 'Ordenar',
    sortOptions: [{ value: 'level', label: 'Nivel' }, { value: 'name', label: 'Nombre' }, { value: 'ap', label: 'Coste en PA' }],
    rankLegend: 'Mejora respecto al rango anterior',
    damage: 'Daños',
    critical: 'Daños críticos',
    otherEffects: 'Otros efectos',
    critBase: (pct) => `Probabilidad base de crítico: ${pct} %`,
    rangeDiagram: 'Alcance',
    areaDiagram: 'Zona de efecto',
    noCooldown: 'Sin recarga',
    self: 'Sobre ti',
    frames: { earth: 'Tierra', fire: 'Fuego', water: 'Agua', air: 'Aire', heal: 'Curación', support: 'Apoyo', summon: 'Invocación' },
  },
  community: {
    title: 'Comunidad de Flagrum',
    lead: 'El punto de encuentro de los aventureros: guías, dudas, ideas y novedades del juego.',
    cta: 'Abrir r/Flagrum_RPG',
    blocks: [
      { title: 'Guías y builds', text: 'Comparte cómo juegas tu clase y descubre combinaciones de hechizos que no habías probado.' },
      { title: 'Preguntas y ayuda', text: 'Si te atascas en un combate o en una misión, alguien de la comunidad te echará una mano.' },
      { title: 'Novedades', text: 'Entérate de las mejoras, los eventos y todo lo que llega al juego.' },
    ],
    rulesTitle: 'Antes de publicar',
    rules: ['Respeta a los demás jugadores.', 'Busca antes de preguntar: quizá ya está respondido.', 'Marca los spoilers de la historia.', 'Nada de ofertas de cuentas ni de trampas.'],
    note: 'Se abre en Reddit, en una pestaña nueva.',
  },
  footer: { tagline: 'RPG isométrico 2D por turnos para navegador.', explore: 'Explorar', follow: 'Síguenos', legal: 'Flagrum es un proyecto independiente. Todos los derechos reservados.' },
  elements: { earth: 'Tierra', fire: 'Fuego', water: 'Agua', air: 'Aire' },
  elementsLower: { earth: 'tierra', fire: 'fuego', water: 'agua', air: 'aire' },
  turns: (n) => plural('es', n, 'turno', 'turnos'),
  cells: (n) => plural('es', n, 'casilla', 'casillas'),
  ap: 'PA',
  mp: 'PM',
  areaShape: { cross: 'cruz', circle: 'círculo', square: 'cuadrado', ring: 'anillo', line: 'línea' },
  area: (shape) => `área: ${shape}`,
  spell: {
    rivalsOnly: 'solo rivales',
    alliesOnly: 'solo aliados',
    alliesToo: 'también aliados',
    self: 'sobre ti',
    range: (r) => `alcance ${r}`,
    noLineOfSight: 'sin línea de visión',
    cooldown: (n) => `recarga ${plural('es', n, 'turno', 'turnos')}`,
  },
  stat: {
    ap: (s) => `${s} PA`,
    mp: (s) => `${s} PM`,
    range: (s) => `${s} de alcance`,
    damage: (s) => `${s}% de daño`,
    resistance: (s) => `${s}% de resistencias`,
  },
  fx: {
    damage: (el, min, max) => `Daño ${el} ${min}–${max}`,
    heal: (min, max) => `Cura ${min}–${max}`,
    gainMp: (n) => `+${n} PM`,
    push: (cells) => `Empuja ${cells}`,
    pull: (cells) => `Atrae ${cells}`,
    teleport: 'Salta a la casilla',
    swap: 'Intercambia posiciones',
    charge: 'Carga hasta el objetivo',
    buff: (amount, turns) => `${amount} (${turns})`,
    buffLater: (amount, turns, wait) =>
      `${amount} (${turns}, ${wait === 1 ? 'desde el turno siguiente' : `dentro de ${wait} turnos`})`,
    reduce: (steal, amount, resource) => `${steal ? 'Roba' : 'Quita'} ${amount} ${resource}`,
    poison: (el, min, max, turns) => `Veneno ${el} ${min}–${max} × ${turns}`,
    shield: (amount, turns) => `Escudo ${amount} (${turns})`,
    shieldPercent: (pct, ofTarget, turns) => `Escudo del ${pct} % de la vida ${ofTarget ? 'de quien lo recibe' : 'del lanzador'} (${turns})`,
    shieldDecay: (pct) => `, que pierde el ${pct} % por turno`,
    sacrifice: (pct) => `Paga el ${pct} % de su vida actual`,
    onCaster: (lines) => `Al lanzador: ${lines.map(lowerFirst).join(', ')}`,
    rooted: (turns) => `Inmoviliza ${turns}`,
    stabilized: (turns) => `Inamovible ${turns}`,
    summon: (name) => `Invoca: ${name}`,
    inner: (lines) => lines.map(lowerFirst).join(', '),
    glyph: (turns, where, inner) => `Glifo de ${turns}${where ? ` en ${where}` : ''}: ${inner} a quien empiece su turno dentro`,
    trap: (where, inner) => `Trampa oculta${where ? ` (${where})` : ''}: ${inner} a quien la pise`,
  },
};

const en: Dict = {
  htmlLang: 'en',
  siteName: 'Flagrum',
  nav: { home: 'Home', classes: 'Classes', spells: 'Spells', gear: 'Sets', mounts: 'Mounts', community: 'Community', play: 'Play for free', menu: 'Menu', language: 'Language' },
  meta: {
    home: 'Flagrum – Turn-based tactical RPG in your browser',
    homeDesc: 'Flagrum is a 2D isometric turn-based browser RPG. Pick one of 6 classes, master 120 spells and explore a world to discover.',
    classes: 'Classes – Flagrum',
    classesDesc: 'The 6 classes of Flagrum: their look, their unique passive and the 20 spells each one learns.',
    spells: 'Spells – Flagrum',
    spellsDesc: 'Encyclopedia of the 120 spells of Flagrum: costs, range, effects and ranks.',
    gear: 'Sets – Flagrum',
    gearDesc: 'Every set and item in Flagrum: stats, levels and the bonuses of each set.',
    mounts: 'Mounts – Flagrum',
    mountsDesc: 'Every mount in Flagrum: how to get it and what it gives. They are all the same: only the look changes.',
    community: 'Community – Flagrum',
    communityDesc: 'Join the Flagrum community on Reddit: r/Flagrum_RPG.',
  },
  home: {
    kicker: 'Turn-based tactical RPG · free in your browser',
    heroTitle: 'A world to discover, a new beginning to live',
    heroLead: 'Pick your class, master turn-based combat and find out what happened to the seven who left.',
    quote: 'Seven set out; you must find out where they are.',
    cta: 'Play for free',
    ctaSecondary: 'Discover the classes',
    stats: { characters: 'characters created', classes: 'classes', spells: 'spells' },
    chooseTitle: 'Choose your class',
    chooseLead: 'Six classes, each with its own look, passive and spells, learned as you level up.',
    features: [
      { title: 'Turn-based tactical combat', text: 'Move, aim and cast on an isometric board. Every action point and movement point counts.', img: '/game/world/island.webp' },
      { title: '120 spells to master', text: 'Each class learns its own as it levels up and upgrades them with spell points. Pushes, glyphs, traps, summons and much more.', img: '/game/shop/leyenda.webp' },
      { title: 'A world to explore', text: 'From the starting island to the continent: coasts, deserts, badlands and forests.', img: '/game/world/continent.webp' },
      { title: 'Free, in your browser', text: 'No downloads or installs. Open the page and play on any device.', img: '/game/shop/viajero.webp' },
    ],
    communityTitle: 'Join the community',
    communityText: 'Share builds, ask for help and follow the news on r/Flagrum_RPG.',
    communityCta: 'Visit the community',
    discover: 'Discover',
  },
  classes: {
    title: 'The six classes',
    lead: 'Each class brings its own look, a unique passive that rewards how you play and its 20 spells, learned as you level up.',
    players: 'of all characters',
    viewClass: 'View class',
    passive: 'Passive',
    pickNote: 'Every character starts with the same stats: choosing a class changes your look, your passive and your spells.',
    bookTitle: (name) => `${name} spells`,
    bookText: 'Learned by levelling up: three from level 1 and the last one at level 100. Each level gives 2 spell points to upgrade them.',
    learnedAt: (lvl) => `Level ${lvl}`,
    spellsCta: 'See all spells',
    level: 'Level',
    prev: 'Previous class',
    next: 'Next class',
    all: 'All classes',
    noStats: 'No data yet',
  },
  spells: {
    title: 'Spell encyclopedia',
    lead: 'The 120 spells of the game. Filter by type or cost and search by name.',
    search: 'Search spell…',
    element: 'Type',
    all: 'All',
    results: '{n} of {total} spells',
    none: 'No spell matches those filters.',
    cols: { name: 'Spell', level: 'Level', ap: 'AP', range: 'Range', cooldown: 'Cooldown', class: 'Class' },
    classLabel: 'Class',
    ap: 'AP',
    range: 'Range',
    cooldown: 'Cooldown',
    perTurn: (n) => `${n} per turn`,
    rank: 'Rank',
    rankN: (n, max) => `Rank ${n} of ${max}`,
    effects: 'Effects',
    learnHint: (lvl, cls) => `Learned by the ${cls} class at level ${lvl}.`,
    sameClass: (cls) => `More ${cls} spells`,
    rankCost: (n) => `Upgrading to this rank costs ${n} spell ${n === 1 ? 'point' : 'points'}.`,
    rankLocked: 'Rank 6 cannot be reached yet: it requires level 101.',
    rankLockedTip: 'Closed for now',
    how: {
      title: 'How spells work',
      steps: [
        { title: 'Learn them', text: 'Each class has its own 20 spells and learns them as it levels up: three from level 1 and the last one at level 100.' },
        { title: 'Earn points', text: 'Every level you gain grants 2 spell points to upgrade them, with no need to wait for a fight.' },
        { title: 'Rank them up', text: 'Upgrading a spell to rank N costs N − 1 points. For now the cap is rank 5; rank 6 is closed.' },
      ],
    },
    back: 'All spells',
    view: 'View spell',
    sort: 'Sort',
    sortOptions: [{ value: 'level', label: 'Level' }, { value: 'name', label: 'Name' }, { value: 'ap', label: 'AP cost' }],
    rankLegend: 'Upgrade over the previous rank',
    damage: 'Damage',
    critical: 'Critical damage',
    otherEffects: 'Other effects',
    critBase: (pct) => `Base critical chance: ${pct}%`,
    rangeDiagram: 'Range',
    areaDiagram: 'Area of effect',
    noCooldown: 'No cooldown',
    self: 'Self',
    frames: { earth: 'Earth', fire: 'Fire', water: 'Water', air: 'Air', heal: 'Healing', support: 'Support', summon: 'Summoning' },
  },
  community: {
    title: 'The Flagrum community',
    lead: 'The adventurers’ meeting point: guides, questions, ideas and game news.',
    cta: 'Open r/Flagrum_RPG',
    blocks: [
      { title: 'Guides and builds', text: 'Share how you play your class and discover spell combinations you had not tried.' },
      { title: 'Questions and help', text: 'Stuck in a fight or a quest? Someone in the community will lend you a hand.' },
      { title: 'News', text: 'Catch the improvements, events and everything that is coming to the game.' },
    ],
    rulesTitle: 'Before you post',
    rules: ['Respect other players.', 'Search before asking: it may already be answered.', 'Tag story spoilers.', 'No account trading or cheating.'],
    note: 'Opens on Reddit, in a new tab.',
  },
  footer: { tagline: '2D isometric turn-based RPG for the browser.', explore: 'Explore', follow: 'Follow us', legal: 'Flagrum is an independent project. All rights reserved.' },
  elements: { earth: 'Earth', fire: 'Fire', water: 'Water', air: 'Air' },
  elementsLower: { earth: 'earth', fire: 'fire', water: 'water', air: 'air' },
  turns: (n) => plural('en', n, 'turn', 'turns'),
  cells: (n) => plural('en', n, 'cell', 'cells'),
  ap: 'AP',
  mp: 'MP',
  areaShape: { cross: 'cross', circle: 'circle', square: 'square', ring: 'ring', line: 'line' },
  area: (shape) => `area: ${shape}`,
  spell: {
    rivalsOnly: 'rivals only',
    alliesOnly: 'allies only',
    alliesToo: 'allies too',
    self: 'self',
    range: (r) => `range ${r}`,
    noLineOfSight: 'no line of sight',
    cooldown: (n) => `cooldown ${plural('en', n, 'turn', 'turns')}`,
  },
  stat: {
    ap: (s) => `${s} AP`,
    mp: (s) => `${s} MP`,
    range: (s) => `${s} range`,
    damage: (s) => `${s}% damage`,
    resistance: (s) => `${s}% resistances`,
  },
  fx: {
    damage: (el, min, max) => `${min}–${max} ${el} damage`,
    heal: (min, max) => `Heals ${min}–${max}`,
    gainMp: (n) => `+${n} MP`,
    push: (cells) => `Pushes ${cells}`,
    pull: (cells) => `Pulls ${cells}`,
    teleport: 'Jumps to the cell',
    swap: 'Swaps places',
    charge: 'Charges to the target',
    buff: (amount, turns) => `${amount} (${turns})`,
    buffLater: (amount, turns, wait) =>
      `${amount} (${turns}, ${wait === 1 ? 'from next turn' : `in ${wait} turns`})`,
    reduce: (steal, amount, resource) => `${steal ? 'Steals' : 'Removes'} ${amount} ${resource}`,
    poison: (el, min, max, turns) => `${min}–${max} ${el} poison × ${turns}`,
    shield: (amount, turns) => `Shield ${amount} (${turns})`,
    shieldPercent: (pct, ofTarget, turns) => `Shield of ${pct}% of ${ofTarget ? "the recipient's" : "the caster's"} max HP (${turns})`,
    shieldDecay: (pct) => `, losing ${pct}% each turn`,
    sacrifice: (pct) => `Pays ${pct}% of their current HP`,
    onCaster: (lines) => `On the caster: ${lines.map(lowerFirst).join(', ')}`,
    rooted: (turns) => `Roots for ${turns}`,
    stabilized: (turns) => `Stabilized for ${turns}`,
    summon: (name) => `Summons: ${name}`,
    inner: (lines) => lines.map(lowerFirst).join(', '),
    glyph: (turns, where, inner) => `Glyph for ${turns}${where ? ` (${where})` : ''}: ${inner} to whoever starts their turn inside`,
    trap: (where, inner) => `Hidden trap${where ? ` (${where})` : ''}: ${inner} to whoever steps on it`,
  },
};

const pt: Dict = {
  htmlLang: 'pt',
  siteName: 'Flagrum',
  nav: { home: 'Início', classes: 'Classes', spells: 'Feitiços', gear: 'Conjuntos', mounts: 'Montarias', community: 'Comunidade', play: 'Jogar grátis', menu: 'Menu', language: 'Idioma' },
  meta: {
    home: 'Flagrum – RPG tático por turnos no seu navegador',
    homeDesc: 'Flagrum é um RPG isométrico 2D por turnos para navegador. Escolha entre 6 classes, domine 120 feitiços e explore um mundo para descobrir.',
    classes: 'Classes – Flagrum',
    classesDesc: 'As 6 classes de Flagrum: seu visual, sua passiva única e os 20 feitiços que cada uma aprende.',
    spells: 'Feitiços – Flagrum',
    spellsDesc: 'Enciclopédia dos 120 feitiços de Flagrum: custos, alcance, efeitos e ranks.',
    gear: 'Conjuntos – Flagrum',
    gearDesc: 'Todos os conjuntos e itens de Flagrum: atributos, níveis e os bônus de cada conjunto.',
    mounts: 'Montarias – Flagrum',
    mountsDesc: 'Todas as montarias de Flagrum: como conseguir e o que dão. São todas iguais: só muda o visual.',
    community: 'Comunidade – Flagrum',
    communityDesc: 'Junte-se à comunidade de Flagrum no Reddit: r/Flagrum_RPG.',
  },
  home: {
    kicker: 'RPG tático por turnos · grátis no navegador',
    heroTitle: 'Um mundo para descobrir, um novo começo para viver',
    heroLead: 'Escolha sua classe, domine o combate por turnos e descubra o que aconteceu com os sete que partiram.',
    quote: 'Sete partiram; você deve descobrir onde estão.',
    cta: 'Jogar grátis',
    ctaSecondary: 'Descubra as classes',
    stats: { characters: 'personagens criados', classes: 'classes', spells: 'feitiços' },
    chooseTitle: 'Escolha sua classe',
    chooseLead: 'Seis classes, cada uma com seu visual, sua passiva e seus próprios feitiços, aprendidos ao subir de nível.',
    features: [
      { title: 'Combate tático por turnos', text: 'Mova-se, mire e lance feitiços num tabuleiro isométrico. Cada ponto de ação e de movimento conta.', img: '/game/world/island.webp' },
      { title: '120 feitiços para dominar', text: 'Cada classe aprende os seus ao subir de nível e os melhora com pontos de feitiço. Empurrões, glifos, armadilhas, invocações e muito mais.', img: '/game/shop/leyenda.webp' },
      { title: 'Um mundo para explorar', text: 'Da ilha dos primeiros passos ao continente: costas, desertos, pedreiras e florestas.', img: '/game/world/continent.webp' },
      { title: 'Grátis, no seu navegador', text: 'Sem downloads nem instalações. Abra a página e jogue em qualquer dispositivo.', img: '/game/shop/viajero.webp' },
    ],
    communityTitle: 'Junte-se à comunidade',
    communityText: 'Compartilhe builds, peça ajuda e acompanhe as novidades em r/Flagrum_RPG.',
    communityCta: 'Ver a comunidade',
    discover: 'Descobrir',
  },
  classes: {
    title: 'As seis classes',
    lead: 'Cada classe traz seu visual, uma passiva única que premia como você joga e seus 20 feitiços, aprendidos ao subir de nível.',
    players: 'dos personagens',
    viewClass: 'Ver classe',
    passive: 'Passiva',
    pickNote: 'Todos os personagens começam com os mesmos atributos: ao escolher a classe mudam seu visual, sua passiva e seus feitiços.',
    bookTitle: (name) => `Os feitiços de ${name}`,
    bookText: 'Ela os aprende ao subir de nível: três desde o nível 1 e o último ao chegar ao 100. Cada nível dá 2 pontos de feitiço para melhorá-los.',
    learnedAt: (lvl) => `Nível ${lvl}`,
    spellsCta: 'Ver todos os feitiços',
    level: 'Nível',
    prev: 'Classe anterior',
    next: 'Próxima classe',
    all: 'Todas as classes',
    noStats: 'Sem dados ainda',
  },
  spells: {
    title: 'Enciclopédia de feitiços',
    lead: 'Os 120 feitiços do jogo. Filtre por tipo ou custo e busque pelo nome.',
    search: 'Buscar feitiço…',
    element: 'Tipo',
    all: 'Todos',
    results: '{n} de {total} feitiços',
    none: 'Nenhum feitiço corresponde a esses filtros.',
    cols: { name: 'Feitiço', level: 'Nível', ap: 'PA', range: 'Alcance', cooldown: 'Recarga', class: 'Classe' },
    classLabel: 'Classe',
    ap: 'PA',
    range: 'Alcance',
    cooldown: 'Recarga',
    perTurn: (n) => `${n} por turno`,
    rank: 'Rank',
    rankN: (n, max) => `Rank ${n} de ${max}`,
    effects: 'Efeitos',
    learnHint: (lvl, cls) => `Aprendido pela classe ${cls} ao chegar ao nível ${lvl}.`,
    sameClass: (cls) => `Mais feitiços de ${cls}`,
    rankCost: (n) => `Subir para este rank custa ${n} ${n === 1 ? 'ponto' : 'pontos'} de feitiço.`,
    rankLocked: 'O rank 6 ainda não pode ser alcançado: exige nível 101.',
    rankLockedTip: 'Fechado por enquanto',
    how: {
      title: 'Como funcionam os feitiços',
      steps: [
        { title: 'Aprenda-os', text: 'Cada classe tem seus 20 feitiços e os aprende ao subir de nível: três desde o nível 1 e o último ao chegar ao 100.' },
        { title: 'Ganhe pontos', text: 'Cada nível que você sobe dá 2 pontos de feitiço para melhorá-los, sem esperar pelo combate.' },
        { title: 'Melhore-os', text: 'Subir um feitiço para o rank N custa N − 1 pontos. Por enquanto o limite é o rank 5; o 6 está fechado.' },
      ],
    },
    back: 'Todos os feitiços',
    view: 'Ver feitiço',
    sort: 'Ordenar',
    sortOptions: [{ value: 'level', label: 'Nível' }, { value: 'name', label: 'Nome' }, { value: 'ap', label: 'Custo em PA' }],
    rankLegend: 'Melhoria em relação ao rank anterior',
    damage: 'Danos',
    critical: 'Danos críticos',
    otherEffects: 'Outros efeitos',
    critBase: (pct) => `Chance base de crítico: ${pct}%`,
    rangeDiagram: 'Alcance',
    areaDiagram: 'Área de efeito',
    noCooldown: 'Sem recarga',
    self: 'Em você',
    frames: { earth: 'Terra', fire: 'Fogo', water: 'Água', air: 'Ar', heal: 'Cura', support: 'Apoio', summon: 'Invocação' },
  },
  community: {
    title: 'A comunidade de Flagrum',
    lead: 'O ponto de encontro dos aventureiros: guias, dúvidas, ideias e novidades do jogo.',
    cta: 'Abrir r/Flagrum_RPG',
    blocks: [
      { title: 'Guias e builds', text: 'Compartilhe como você joga sua classe e descubra combinações de feitiços que não tinha experimentado.' },
      { title: 'Perguntas e ajuda', text: 'Travou num combate ou numa missão? Alguém da comunidade vai ajudar.' },
      { title: 'Novidades', text: 'Fique por dentro das melhorias, dos eventos e de tudo o que chega ao jogo.' },
    ],
    rulesTitle: 'Antes de publicar',
    rules: ['Respeite os outros jogadores.', 'Pesquise antes de perguntar: talvez já tenha resposta.', 'Marque os spoilers da história.', 'Nada de venda de contas nem trapaças.'],
    note: 'Abre no Reddit, em uma nova aba.',
  },
  footer: { tagline: 'RPG isométrico 2D por turnos para navegador.', explore: 'Explorar', follow: 'Siga-nos', legal: 'Flagrum é um projeto independente. Todos os direitos reservados.' },
  elements: { earth: 'Terra', fire: 'Fogo', water: 'Água', air: 'Ar' },
  elementsLower: { earth: 'terra', fire: 'fogo', water: 'água', air: 'ar' },
  turns: (n) => plural('pt', n, 'turno', 'turnos'),
  cells: (n) => plural('pt', n, 'casa', 'casas'),
  ap: 'PA',
  mp: 'PM',
  areaShape: { cross: 'cruz', circle: 'círculo', square: 'quadrado', ring: 'anel', line: 'linha' },
  area: (shape) => `área: ${shape}`,
  spell: {
    rivalsOnly: 'apenas rivais',
    alliesOnly: 'apenas aliados',
    alliesToo: 'aliados também',
    self: 'em você',
    range: (r) => `alcance ${r}`,
    noLineOfSight: 'sem linha de visão',
    cooldown: (n) => `recarga ${plural('pt', n, 'turno', 'turnos')}`,
  },
  stat: {
    ap: (s) => `${s} PA`,
    mp: (s) => `${s} PM`,
    range: (s) => `${s} de alcance`,
    damage: (s) => `${s}% de dano`,
    resistance: (s) => `${s}% de resistências`,
  },
  fx: {
    damage: (el, min, max) => `${min}–${max} de dano de ${el}`,
    heal: (min, max) => `Cura ${min}–${max}`,
    gainMp: (n) => `+${n} PM`,
    push: (cells) => `Empurra ${cells}`,
    pull: (cells) => `Puxa ${cells}`,
    teleport: 'Teleporta para a casa',
    swap: 'Troca de lugar',
    charge: 'Avança até o alvo',
    buff: (amount, turns) => `${amount} (${turns})`,
    buffLater: (amount, turns, wait) =>
      `${amount} (${turns}, ${wait === 1 ? 'a partir do próximo turno' : `daqui a ${wait} turnos`})`,
    reduce: (steal, amount, resource) => `${steal ? 'Rouba' : 'Remove'} ${amount} ${resource}`,
    poison: (el, min, max, turns) => `Veneno de ${el} ${min}–${max} × ${turns}`,
    shield: (amount, turns) => `Escudo ${amount} (${turns})`,
    shieldPercent: (pct, ofTarget, turns) => `Escudo de ${pct}% da vida ${ofTarget ? 'de quem o recebe' : 'do lançador'} (${turns})`,
    shieldDecay: (pct) => `, que perde ${pct}% por turno`,
    sacrifice: (pct) => `Paga ${pct}% da sua vida atual`,
    onCaster: (lines) => `No lançador: ${lines.map(lowerFirst).join(', ')}`,
    rooted: (turns) => `Enraíza por ${turns}`,
    stabilized: (turns) => `Estabiliza por ${turns}`,
    summon: (name) => `Invoca: ${name}`,
    inner: (lines) => lines.map(lowerFirst).join(', '),
    glyph: (turns, where, inner) => `Glifo por ${turns}${where ? ` (${where})` : ''}: ${inner} em quem começar o turno dentro`,
    trap: (where, inner) => `Armadilha oculta${where ? ` (${where})` : ''}: ${inner} em quem pisar nela`,
  },
};

const dicts: Record<Lang, Dict> = { es, en, pt };
export const t = (lang: Lang): Dict => dicts[lang];
export type { Dict, Element, Frame, Stat };
