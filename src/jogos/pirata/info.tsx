import type { InfoJogo } from '../../ui/infoJogo';
import { t } from '../../core/i18n';
import { chaveSegurar } from '../../ui/acessibilidade';
import { IcoP } from './icones';

/** conteúdo do popup de informação comum (src/ui/infoJogo.tsx); regras em info/jogos/pirata-a-bordo.md. Ícones do próprio jogo (icones.tsx), cores das fitas dos papéis */
const MAD = '#8a5a2b';
const VM = '#b3261e';
const AZ = '#1f5f99';
const VD = '#2f7a4a';
const CZ = '#5f5e5a';
const CR = '#a08a5a';

/** função: o passo "Identidade" depende de segurar/tocar (acessibilidade) */
export const infoPirata = (): InfoJogo => ({
  nome: { pt: 'Pirata', en: 'Pirate' },
  cor: MAD,
  ico: <IcoP nome="caveira" />,
  objetivo: {
    pt: 'Há piratas escondidos no navio. A tripulação tem de descobri-los e mandá-los para a prancha antes que eles joguem todo mundo ao MAR.',
    en: 'Pirates are hiding on the ship. The crew must find them and send them down the plank before they throw everyone overboard.',
  },
  pecas: {
    titulo: { pt: 'Quem é quem', en: "Who's who" },
    itens: [
      { ico: <IcoP nome="caveira" />, cor: VM, titulo: { pt: 'Piratas', en: 'Pirates' }, texto: { pt: 'Sabem quem são uns aos outros. À noite escolhem quem vai ao MAR.', en: 'Know each other. At night they pick who goes overboard.' } },
      { ico: <IcoP nome="luneta" />, cor: AZ, titulo: { pt: 'Vigia', en: 'Lookout' }, texto: { pt: 'Revista 1 pessoa por noite e descobre se é pirata. Só com 7 ou mais jogadores (2 vigias com 10 ou mais).', en: 'Searches 1 person a night and finds out if they are a pirate. Only with 7+ players (2 lookouts with 10+).' } },
      { ico: <IcoP nome="boia" />, cor: VD, titulo: { pt: 'Salva-vidas', en: 'Lifeguard' }, texto: { pt: 'Dá uma boia a 1 pessoa por noite: se for jogada ao MAR, flutua e volta ao barco (não a mesma duas noites seguidas; pode ser ele).', en: 'Gives a lifebuoy to 1 person a night: if thrown overboard, they float back to the ship (not the same two nights in a row; can be himself).' } },
      { ico: <IcoP nome="cana" />, cor: CZ, titulo: { pt: 'Pescador', en: 'Fisher' }, texto: { pt: 'Quando cai ao MAR, pesca alguém com ele.', en: 'When thrown overboard, hooks someone to go with him.' } },
      { ico: <IcoP nome="ancora" />, cor: CR, titulo: { pt: 'Marinheiros', en: 'Sailors' }, texto: { pt: 'O resto. À noite vigiam alguém: se bastantes vigiarem o mesmo, sabem se ele saiu da cabine.', en: 'Everyone else. At night they watch someone: if enough watch the same one, they learn if they left their cabin.' } },
    ],
  },
  passos: [
    { ico: <IcoP nome="porta" />, cor: MAD, titulo: { pt: 'Identidade', en: 'Identity' }, texto: t(chaveSegurar('idSegurar')) },
    { ico: <IcoP nome="onda" />, cor: AZ, titulo: { pt: 'Noite', en: 'Night' }, texto: { pt: 'Todos veem a mesma lista e escolhem alguém. O que cada papel faz só aparece na Identidade. Acaba quando todos escolheram e os fantasmas assombraram.', en: 'Everyone sees the same list and picks someone. What each role does only shows on the Identity. Ends when everyone has picked and the ghosts have haunted.' } },
    { ico: <IcoP nome="luneta" />, cor: CR, titulo: { pt: 'Amanhecer', en: 'Dawn' }, texto: { pt: 'Diz quem foi ao MAR (ou ninguém, se o Salva-vidas salvou). O papel de quem cai é revelado.', en: 'Says who went overboard (or nobody, if the Lifeguard saved them). Their role is revealed.' } },
    { ico: <IcoP nome="urna" />, cor: VM, titulo: { pt: 'Dia', en: 'Day' }, texto: { pt: 'Conversem e votem quem vai para a prancha, ou "ninguém". Empate: ninguém sai.', en: 'Talk and vote who walks the plank, or "nobody". Tie: nobody goes.' } },
  ],
  fim: [
    { ico: <IcoP nome="caveira" />, cor: VM, titulo: { pt: 'Piratas ganham', en: 'Pirates win' }, texto: { pt: 'Quando são tantos quanto os outros vivos.', en: 'When they are as many as everyone else alive.' } },
    { ico: <IcoP nome="ancora" />, cor: AZ, titulo: { pt: 'Tripulação ganha', en: 'Crew wins' }, texto: { pt: 'Quando não sobra nenhum pirata.', en: 'When no pirates are left.' } },
    { ico: <IcoP nome="boia" />, cor: VD, titulo: { pt: 'Pontos', en: 'Points' }, texto: { pt: 'Equipe vencedora +1000; vivo no fim +300.', en: 'Winning team +1000; alive at the end +300.' } },
  ],
});
