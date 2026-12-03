// Classes ("razas" in the game) are only appearance plus one passive since ADR-071/ADR-080: they
// have no spells, elements or roles of their own. The passive texts are the game's own
// (apps/web/src/i18n/locales/*/combat.ts → trait). `ACCENT` is purely decorative: two colours taken
// from each class medallion.
import type { Lang } from '../i18n/ui';

export const ACCENT: Record<string, [string, string]> = {
  etnarre: ['#d9702a', '#6b4a2a'],
  ikusus: ['#b87b45', '#3f7fb0'],
  nixir: ['#8a4fbf', '#3d2560'],
  rodarit: ['#c9873a', '#4a3550'],
  saksiw: ['#e0b45a', '#9a5a2c'],
  velarios: ['#8b919c', '#6a5646'],
};

type Trait = Record<Lang, { name: string; description: string }>;

export const TRAITS: Record<string, Trait> = {
  backstab: {
    es: { name: 'Golpe a traición', description: '+10 % de daño contra rivales con algún estado negativo (veneno, PA o PM quitados, bonus negativo o inmovilizado).' },
    en: { name: 'Backstab', description: '+10% damage against foes with any negative state (poison, lost AP or MP, negative bonus or rooted).' },
    pt: { name: 'Golpe traiçoeiro', description: '+10% de dano contra rivais com algum estado negativo (veneno, PA ou PM retirados, bônus negativo ou imobilizado).' },
  },
  guard: {
    es: { name: 'Guardia', description: '−7 % de daño recibido de rivales a su lado; salir de su lado cuesta 1 PM más.' },
    en: { name: 'Guard', description: '−7% damage taken from adjacent foes; leaving their side costs 1 more MP.' },
    pt: { name: 'Guarda', description: '−7% de dano recebido de rivais ao seu lado; sair do seu lado custa 1 PM a mais.' },
  },
  bond: {
    es: { name: 'Vínculo', description: 'Sus invocaciones tienen +20 % de vida; por cada una que cae, +1 PM en su siguiente turno.' },
    en: { name: 'Bond', description: 'Their summons have +20% life; each one that falls gives +1 MP on their next turn.' },
    pt: { name: 'Vínculo', description: 'Suas invocações têm +20% de vida; por cada uma que cai, +1 PM no seu próximo turno.' },
  },
  evil_eye: {
    es: { name: 'Mal de ojo', description: 'Los venenos y bonus negativos que aplica a un rival duran 1 turno más (no quitar PA o PM ni inmovilizar).' },
    en: { name: 'Evil eye', description: 'Poisons and negative bonuses they apply to a foe last 1 more turn (not AP or MP loss or roots).' },
    pt: { name: 'Mau-olhado', description: 'Os venenos e bônus negativos que aplica a um rival duram 1 turno a mais (não retirar PA ou PM nem imobilizar).' },
  },
  aimed_shot: {
    es: { name: 'Disparo preparado', description: 'Su primer hechizo de daño del turno hace +10 % si aún no ha gastado PM y el objetivo está a 4 casillas o más.' },
    en: { name: 'Aimed shot', description: 'Their first damage spell each turn deals +10% if they have not spent MP yet and the target is 4 or more cells away.' },
    pt: { name: 'Disparo preparado', description: 'Seu primeiro feitiço de dano do turno causa +10% se ainda não gastou PM e o alvo está a 4 casas ou mais.' },
  },
  reserve: {
    es: { name: 'Reserva', description: 'Si termina su turno con PA sin gastar, gana 1 PM en el siguiente.' },
    en: { name: 'Reserve', description: 'If they end their turn with unspent AP, they gain 1 MP on the next one.' },
    pt: { name: 'Reserva', description: 'Se termina o turno com PA não gastos, ganha 1 PM no seguinte.' },
  },
};
