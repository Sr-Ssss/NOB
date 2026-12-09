import type { InfoJogo } from '../../ui/infoJogo';
import { t, type Chave } from '../../core/i18n';
import type { PapelR } from './regras';
import { COR_EQ, EQUIPA_PAPEL } from './comuns';
import { Icone, SimboloPapel } from './simbolos';

/** conteúdo do popup de informação comum (src/ui/infoJogo.tsx); regras em info/jogos/dois-lados.md. Símbolos dos papéis (simbolos.tsx), cor da equipa */
const OURO = COR_EQ.azul;
const VERDE = COR_EQ.vermelho;
/** papel que pode ser das duas equipas: ícone e nome meio dourado, meio verde */
const DUAS = { cor: OURO, cor2: VERDE };
const NEUTRO = '#7d786d';
const VM = '#a32d2d';

const PAPEIS: PapelR[] = ['rei', 'dragao', 'corte', 'rebelde', 'escudeiro', 'domador', 'traidor', 'gemeo', 'rival', 'medroso', 'curioso', 'pajem', 'duque', 'apostador', 'arqueiro', 'alvo', 'isco', 'batata'];
const corPapel = (p: PapelR) => {
  const e = EQUIPA_PAPEL[p];
  return e === 'azul' ? { cor: OURO } : e === 'vermelho' ? { cor: VERDE } : e === 'ambas' ? DUAS : { cor: NEUTRO };
};

/** função: os papéis usam os textos traduzidos rdPapel_* / rdObj_* */
export const infoRei = (): InfoJogo => ({
  nome: t('rdNome'),
  cor: VM,
  ico: <SimboloPapel papel="rei" />,
  objetivo: {
    pt: 'Duas salas, duas equipes. A dourada protege o Rei; a verde ajuda o Dragão. À meia-noite o Dragão chamusca todo mundo da sala dele: se o Rei estiver lá, ganha a verde; se não, ganha a dourada.',
    en: 'Two rooms, two teams. Gold protects the King; green helps the Dragon. At midnight the Dragon scorches everyone in its room: if the King is there, green wins; if not, gold wins.',
  },
  pecas: {
    titulo: { pt: 'Papéis', en: 'Roles' },
    itens: PAPEIS.map((p) => ({ ico: <SimboloPapel papel={p} />, ...corPapel(p), titulo: t(('rdPapel_' + p) as Chave), texto: t(('rdObj_' + p) as Chave) })),
  },
  passos: [
    { ico: <Icone nome="carta" />, ...DUAS, titulo: { pt: 'Carta', en: 'Card' }, texto: t('rdVerCarta') },
    { ico: <SimboloPapel papel="corte" />, cor: OURO, titulo: { pt: 'Conversar', en: 'Talk' }, texto: { pt: 'Em cada rodada, converse e mostre a cor ou a carta a quem quiser. Ninguém é obrigado a mostrar nada.', en: 'Each round, talk and show your colour or card to whoever you like. Nobody has to show anything.' } },
    { ico: <Icone nome="voto" />, cor: VERDE, titulo: { pt: 'Trocar reféns', en: 'Swap hostages' }, texto: { pt: 'No fim da rodada, o líder de cada sala manda reféns para a outra sala. Só os líderes falam com a outra sala.', en: 'At the end of the round, each room’s leader sends hostages to the other room. Only leaders talk to the other room.' } },
    { ico: <Icone nome="relogio" />, cor: VM, titulo: { pt: 'Meia-noite', en: 'Midnight' }, texto: { pt: 'Depois da última rodada, o Dragão chamusca a sala dele e revelam-se as cartas.', en: 'After the last round, the Dragon scorches its room and the cards are revealed.' } },
  ],
  fim: [
    { ico: <SimboloPapel papel="rei" />, cor: OURO, titulo: { pt: 'Dourada ganha', en: 'Gold wins' }, texto: { pt: 'O Rei acaba longe do Dragão.', en: 'The King ends away from the Dragon.' } },
    { ico: <SimboloPapel papel="dragao" />, cor: VERDE, titulo: { pt: 'Verde ganha', en: 'Green wins' }, texto: { pt: 'O Rei acaba na sala do Dragão.', en: 'The King ends in the Dragon’s room.' } },
    { ico: <SimboloPapel papel="rei" />, ...DUAS, titulo: { pt: 'Pontos', en: 'Points' }, texto: t('rdInfoPontos') },
    { ico: <Icone nome="aviso" />, cor: NEUTRO, titulo: { pt: 'Regras da casa', en: 'House rules' }, texto: t('rdInfoCasa') },
  ],
});
