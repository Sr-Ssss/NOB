import type { InfoJogo } from '../../ui/infoJogo';
import { Icone, type IconeNome } from './icones';

/** conteúdo do popup de informação comum (src/ui/infoJogo.tsx); regras em info/jogos/motim-em-orbita.md */
const AZ = '#185fa5';
const VM = '#d9381e';
const RX = '#7f3fbf';
const AM = '#e0a100';
const CZ = '#5f5e5a';

const ic = (n: IconeNome) => <Icone nome={n} tam="0.8em" />;

export const infoMaquinas: InfoJogo = {
  nome: { pt: 'Revolução das Máquinas', en: 'Machine Uprising' },
  cor: AZ,
  ico: ic('ia'),
  objetivo: {
    pt: 'Todos são robôs numa nave. A Tripulação quer instalar Updates; os Hackers querem espalhar Vírus e proteger a IA Rebelde. Ninguém sabe ao certo quem é quem.',
    en: 'Everyone is a robot on a ship. The Crew wants to install Updates; the Hackers want to spread Viruses and protect the Rogue AI. Nobody knows for sure who is who.',
  },
  pecas: {
    titulo: { pt: 'Quem é quem', en: "Who's who" },
    itens: [
      { ico: ic('update'), cor: AZ, titulo: { pt: 'Tripulação', en: 'Crew' }, texto: { pt: 'A maioria. Não sabe quem são os Hackers: tem de descobrir pela forma como votam e jogam.', en: "The majority. Doesn't know who the Hackers are: find out from how they vote and play." } },
      { ico: ic('virus'), cor: VM, titulo: { pt: 'Hackers', en: 'Hackers' }, texto: { pt: 'Sabem quem são uns aos outros e quem é a IA. Mentem para meter Vírus.', en: 'Know each other and the AI. They lie to get Viruses in.' } },
      { ico: ic('ia'), cor: RX, titulo: { pt: 'IA Rebelde', en: 'Rogue AI' }, texto: { pt: 'Joga com os Hackers. Se for ejetada, a Tripulação ganha logo.', en: 'Plays with the Hackers. If ejected, the Crew wins at once.' } },
      { ico: ic('estrela'), cor: AM, titulo: { pt: 'Comandante', en: 'Commander' }, texto: { pt: 'Muda a cada rodada. Escolhe o Piloto e usa os poderes.', en: 'Changes every round. Picks the Pilot and uses the powers.' } },
      { ico: ic('volante'), cor: CZ, titulo: { pt: 'Piloto', en: 'Pilot' }, texto: { pt: 'Escolhe qual das 2 cartas entra na nave.', en: 'Picks which of the 2 cards goes into the ship.' } },
    ],
  },
  passos: [
    { ico: ic('estrela'), cor: AM, titulo: { pt: 'Escolher o Piloto', en: 'Pick the Pilot' }, texto: { pt: 'O Comandante escolhe um Piloto (quem governou na última vez não pode).', en: "The Commander picks a Pilot (last round's government can't)." } },
    { ico: ic('certo'), cor: AZ, titulo: { pt: 'Votar', en: 'Vote' }, texto: { pt: 'Todos votam Sim ou Não em segredo. Mais Sim: aprovado. Senão a falha sobe; 3 falhas seguidas = entra a carta do topo.', en: 'Everyone votes Yes or No in secret. More Yes: approved. Otherwise a failure; 3 in a row = top card goes in.' } },
    { ico: ic('cadeado'), cor: CZ, titulo: { pt: 'Cartas secretas', en: 'Secret cards' }, texto: { pt: 'O Comandante recebe 3 cartas e descarta 1; o Piloto escolhe 1 das 2 que sobram.', en: 'The Commander gets 3 cards and drops 1; the Pilot picks 1 of the 2 left.' } },
    { ico: ic('megafone'), cor: RX, titulo: { pt: 'Conversar', en: 'Talk' }, texto: { pt: 'Discutam quem mentiu. Pode-se mentir sobre as cartas!', en: 'Argue about who lied. Lying about cards is allowed!' } },
  ],
  fim: [
    { ico: ic('update'), cor: AZ, titulo: { pt: 'Tripulação ganha', en: 'Crew wins' }, texto: { pt: '5 Updates instalados, ou a IA Rebelde ejetada.', en: '5 Updates installed, or the Rogue AI ejected.' } },
    { ico: ic('virus'), cor: VM, titulo: { pt: 'Hackers ganham', en: 'Hackers win' }, texto: { pt: '6 Vírus, ou a IA aprovada como Piloto depois de 4 Vírus.', en: '6 Viruses, or the AI approved as Pilot after 4 Viruses.' } },
    { ico: ic('lupa'), cor: AM, titulo: { pt: 'Poderes dos Vírus', en: 'Virus powers' }, texto: { pt: 'Alguns Vírus dão um poder ao Comandante: investigar, espiar cartas, escolher o próximo Comandante ou ejetar alguém.', en: 'Some Viruses give the Commander a power: investigate, peek at cards, pick the next Commander or eject someone.' } },
  ],
};
