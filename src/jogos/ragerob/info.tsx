import type { InfoJogo } from '../../ui/infoJogo';
import { ModuloSvg } from './desenho';
import { CAPITAL, PREMIOS, PREMIOS_FINAL } from './regras';

/** conteúdo do popup de informação comum (src/ui/infoJogo.tsx); regras em info/jogos/rinha-de-robos.md. Ícones: módulos do próprio jogo (desenho.tsx) + sucata desenhada aqui */
const P = { width: '1em', height: '1em', viewBox: '0 0 100 100', 'aria-hidden': true, stroke: '#2b2a33', 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', fill: 'none' } as const;
const MAD = '#8a5a2b';
const LJ = '#e8762b';
const AZ = '#3b7dd8';
const AM = '#e0a100';
const VM = '#d9381e';
const CZ = '#5f5e5a';

/** robô quadrado visto de cima, com rodas e olhos */
const Robo = () => (
  <svg {...P}>
    <rect x="8" y="22" width="14" height="56" rx="5" fill="#555" />
    <rect x="78" y="22" width="14" height="56" rx="5" fill="#555" />
    <rect x="20" y="18" width="60" height="64" rx="10" fill="#c9cdd2" />
    <circle cx="38" cy="40" r="7" fill="#fff" />
    <circle cx="62" cy="40" r="7" fill="#fff" />
    <path d="M36 62 H64" />
  </svg>
);
const Moeda = () => (
  <svg {...P}>
    <circle cx="50" cy="50" r="40" fill="#f2c94c" />
    <circle cx="50" cy="50" r="28" stroke="#b8860b" stroke-width="4" />
    <path d="M50 30 V70" stroke="#8a5a00" />
  </svg>
);
/** comando: alavanca */
const Comando = () => (
  <svg {...P}>
    <rect x="12" y="58" width="76" height="30" rx="10" fill="#555" />
    <path d="M50 58 L60 20" stroke-width="8" />
    <circle cx="62" cy="16" r="10" fill={VM} />
    <circle cx="28" cy="73" r="6" fill={AM} />
  </svg>
);
/** martelo de leilão */
const Leilao = () => (
  <svg {...P}>
    <path d="M44 44 L82 84" stroke-width="10" />
    <rect x="16" y="14" width="40" height="24" rx="4" fill={MAD} transform="rotate(45 36 26)" />
    <path d="M10 92 H54" stroke-width="8" />
  </svg>
);
/** taça */
const Taca = () => (
  <svg {...P}>
    <path d="M28 14 H72 V36 Q72 60 50 62 Q28 60 28 36 Z" fill="#ffd23f" />
    <path d="M28 22 Q12 22 14 36 Q16 46 30 46 M72 22 Q88 22 86 36 Q84 46 70 46" />
    <path d="M50 62 V76 M32 86 H68 L64 76 H36 Z" fill="#ffd23f" />
  </svg>
);

/** módulo do jogo com a área apertada (o ModuloMini tem margem para a seta) */
const mod = (m: Parameters<typeof ModuloSvg>[0]['m']) => (
  <svg viewBox="-18 -30 36 36" aria-hidden="true">
    <ModuloSvg m={m} />
  </svg>
);

export const infoRagerob: InfoJogo = {
  nome: 'Ragerob',
  cor: MAD,
  ico: <Robo />,
  objetivo: {
    pt: `Robôs montados com peças lutam sozinhos num torneio. Aposte no robô certo, compre módulos e pague para controlá-lo. Todos começam com ${CAPITAL} moedas: ganha quem acabar com mais.`,
    en: `Robots built from parts fight on their own in a tournament. Bet on the right robot, buy modules and pay to drive it. Everyone starts with ${CAPITAL} coins: most coins at the end wins.`,
  },
  pecas: {
    titulo: { pt: 'O robô', en: 'The robot' },
    itens: [
      { ico: <Robo />, cor: CZ, titulo: { pt: 'Corpo, rodas e cabeça', en: 'Body, wheels and head' }, texto: { pt: 'O corpo diz quantos módulos cabem; as rodas, pernas ou lagartas como anda; a cabeça como luta.', en: 'The body sets how many modules fit; wheels, legs or tracks how it moves; the head how it fights.' } },
      { ico: mod('martelo'), cor: LJ, titulo: { pt: 'Módulos', en: 'Modules' }, texto: { pt: 'Martelo, escudo, picos, lança-chamas… Ficam com quem compra e só se instalam no robô em que apostou.', en: 'Hammer, shield, spikes, flamethrower… They belong to the buyer and only go on the robot they bet on.' } },
      { ico: mod('escudo'), cor: AZ, titulo: { pt: 'Arena', en: 'Arena' }, texto: { pt: 'Tem perigos (serras, picos, martelos) e eventos surpresa.', en: 'Has hazards (saws, spikes, hammers) and surprise events.' } },
    ],
  },
  passos: [
    { ico: <Moeda />, cor: AM, titulo: { pt: 'Apostar', en: 'Bet' }, texto: { pt: 'Toque num robô do combate. Dá para mudar até o tempo acabar.', en: 'Tap a robot in the fight. You can change until time runs out.' } },
    { ico: <Leilao />, cor: MAD, titulo: { pt: 'Leilão', en: 'Auction' }, texto: { pt: 'Dê lances nos módulos; ganha quem der mais quando o martelo bater.', en: 'Bid on the modules; the highest bid when the hammer falls wins.' } },
    { ico: mod('picos'), cor: LJ, titulo: { pt: 'Instalar', en: 'Install' }, texto: { pt: 'Ponha os seus módulos no robô em que apostou.', en: 'Put your modules on the robot you bet on.' } },
    { ico: <Comando />, cor: VM, titulo: { pt: 'Combate', en: 'Fight' }, texto: { pt: 'Os robôs lutam sozinhos. Pague para controlar o seu robô por alguns segundos.', en: 'Robots fight on their own. Pay to drive yours for a few seconds.' } },
  ],
  fim: [
    { ico: <Taca />, cor: AM, titulo: { pt: 'Prêmios', en: 'Prizes' }, texto: { pt: `Pelo lugar do robô em que apostou: ${PREMIOS.join(' / ')}; na final ${PREMIOS_FINAL.join(' / ')}.`, en: `By your robot’s place: ${PREMIOS.join(' / ')}; in the final ${PREMIOS_FINAL.join(' / ')}.` } },
    { ico: <Moeda />, cor: MAD, titulo: { pt: 'Quem ganha', en: 'Who wins' }, texto: { pt: 'Quem tiver mais moedas no fim do torneio.', en: 'Most coins at the end of the tournament.' } },
  ],
};
