import type { InfoJogo } from '../../ui/infoJogo';
import { Arte } from './artes/lapis';
import { ICONES_CLASSE } from './artes/icones';
import { ICONES_STATUS } from './artes/carta';
import { Dado } from './artes/dados';

/** conteúdo do popup de informação comum (src/ui/infoJogo.tsx); regras em info/jogos/guerra-de-desenhos.md. Ícones a lápis do próprio jogo (artes/) */
const RX = '#7f77dd';
const AZ = '#3b7dd8';
const VD = '#2f9a4a';
const VM = '#d9381e';
const AM = '#e0a100';
const CZ = '#5f5e5a';

const cl = (c: keyof typeof ICONES_CLASSE) => <Arte c={ICONES_CLASSE[c]} />;
const st = (s: keyof typeof ICONES_STATUS) => <Arte c={ICONES_STATUS[s]} />;

export const infoDuelo: InfoJogo = {
  nome: { pt: 'Duelo de Rabiscos', en: 'Doodle Duel' },
  cor: RX,
  ico: cl('duelista'),
  objetivo: {
    pt: 'Cada mago desenha as suas criaturas, que ganham vida e lutam numa colmeia. Ganha o último mago que ainda tiver criaturas.',
    en: 'Each wizard draws their creatures, which come alive and fight on a hex board. The last wizard with creatures left wins.',
  },
  pecas: {
    titulo: { pt: 'Na mesa', en: 'On the table' },
    itens: [
      { ico: st('tinta'), cor: AZ, titulo: { pt: 'Tinta', en: 'Ink' }, texto: { pt: 'Paga as criaturas do exército. A que sobra vira gemas.', en: 'Pays for your army. Leftover ink becomes gems.' } },
      { ico: cl('lacaio'), cor: VD, titulo: { pt: 'Criaturas', en: 'Creatures' }, texto: { pt: 'Até 3 classes, cada uma com defesa, passos e ataque. Não têm vida: uma batalha perdida e saem.', en: 'Up to 3 classes, each with defence, steps and attack. No health: lose one fight and they’re gone.' } },
      { ico: st('gema'), cor: RX, titulo: { pt: 'Gemas', en: 'Gems' }, texto: { pt: '+1 por volta e por criatura sua eliminada. Pagam os 2 poderes do mago e relançam dados na batalha.', en: '+1 per turn and per creature of yours eliminated. They pay for the wizard’s 2 powers and reroll battle dice.' } },
      { ico: st('ferimento'), cor: VM, titulo: { pt: 'Ferimentos', en: 'Wounds' }, texto: { pt: 'Só de especiais e poderes: trocam um dado normal por um dado de ferimento.', en: 'Only from specials and powers: swap a normal die for a wound die.' } },
    ],
  },
  passos: [
    { ico: cl('duelista'), cor: RX, titulo: { pt: 'Preparar', en: 'Prepare' }, texto: { pt: 'Escolha o mago, monte o exército com a tinta e desenhe cada classe.', en: 'Pick a wizard, build your army with the ink and draw each class.' } },
    { ico: <Dado face="coringa" />, cor: AM, titulo: { pt: 'Rodar os dados', en: 'Roll the dice' }, texto: { pt: 'Cada volta todos rodam 4 dados de ação (andar, fazer algo, habilidade, coringa) e podem relançar um de graça.', en: 'Each turn everyone rolls 4 action dice (move, act, ability, wild) and may reroll one for free.' } },
    { ico: st('passos'), cor: VD, titulo: { pt: 'Na sua vez', en: 'On your turn' }, texto: { pt: 'Gaste 1 dado com uma criatura: andar, atacar ou usar o especial. Antes pode usar 1 poder.', en: 'Spend 1 die on a creature: move, attack or use its special. You may use 1 power first.' } },
    { ico: st('ataque'), cor: VM, titulo: { pt: 'Batalha', en: 'Battle' }, texto: { pt: 'Riscos do ataque contra bloqueios da defesa: mais riscos, morre o defensor; mais bloqueios, morre quem atacou; empate, morrem os dois.', en: 'Attack hits against defence blocks: more hits, the defender dies; more blocks, the attacker dies; tie, both die.' } },
  ],
  fim: [
    { ico: st('defesa'), cor: CZ, titulo: { pt: 'Quem ganha', en: 'Who wins' }, texto: { pt: 'O último mago com criaturas. Quem é eliminado fica só olhando.', en: 'The last wizard with creatures. Eliminated players just watch.' } },
  ],
};
