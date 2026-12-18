import { conteudoDe } from '../../core/conteudo';
import type { Conteudo, Txt } from './regras';

/**
 * palavras gigantes do slide de conclusão: o `conteudo/se-vira.json` não as tem,
 * por isso ficam aqui (lote inicial, família)
 */
const CONCLUSOES: [string, string][] = [
  ['SINERGIA', 'SYNERGY'], ['BANANAS', 'BANANAS'], ['LUCRO?', 'PROFIT?'], ['PATOS', 'DUCKS'], ['SUCESSO', 'SUCCESS'],
  ['SOPA', 'SOUP'], ['FIM', 'THE END'], ['OBRIGADO', 'THANK YOU'], ['PIZZA', 'PIZZA'], ['CALMA', 'RELAX'],
  ['INOVAÇÃO', 'INNOVATION'], ['CHINELOS', 'SLIPPERS'], ['ÓBVIO', 'OBVIOUSLY'], ['TALVEZ', 'MAYBE'], ['GATOS', 'CATS'],
  ['CAFÉ', 'COFFEE'], ['URGENTE', 'URGENT'], ['FOCO', 'FOCUS'], ['QUEIJO', 'CHEESE'], ['UAU', 'WOW'],
  ['COCHILO', 'NAP'], ['META', 'GOALS'], ['DINOSSAUROS', 'DINOSAURS'], ['APROVADO', 'APPROVED'], ['MISTÉRIO', 'MYSTERY'],
  ['PERFEITO', 'PERFECT'], ['BOLO', 'CAKE'], ['PRONTO', 'DONE'], ['PIPOCA', 'POPCORN'], ['VENCEMOS', 'WE WON'],
];

/** (18/12) textos dos slides novos (lote inicial, família) */
const NUMEROS: [string, string][] = [
  ['dos patos preferem segundas-feiras', 'of ducks prefer Mondays'], ['mais rápido que uma lesma com pressa', 'faster than a snail in a hurry'],
  ['das reuniões podiam ser um e-mail', 'of meetings could have been an email'], ['dos gatos já aprovaram este plano', 'of cats already approved this plan'],
  ['das meias somem na máquina de lavar', 'of socks vanish in the washing machine'], ['mais crocante que o ano passado', 'crunchier than last year'],
  ['dos clientes nem sabem o que vendemos', "of customers don't know what we sell"], ['de chance de chover pizza', 'chance of raining pizza'],
  ['mais brilho que o concorrente', 'more shine than the competition'], ['das ideias vieram durante o banho', 'of ideas came in the shower'],
  ['dos pinguins concordam totalmente', 'of penguins totally agree'], ['mais barulho no escritório', 'more noise in the office'],
  ['do orçamento foi para biscoitos', 'of the budget went to cookies'], ['mais cochilos por semana', 'more naps per week'],
  ['dos dinossauros não sobreviveriam a esta reunião', "of dinosaurs wouldn't survive this meeting"], ['mais abraços por cliente', 'more hugs per customer'],
];
/** do mais antigo ao mais futuro (a linha do tempo mostra-os por esta ordem) */
const QUANDOS: [string, string][] = [
  ['Idade da Pedra', 'Stone Age'], ['1850', '1850'], ['1999', '1999'], ['Ontem', 'Yesterday'], ['Hoje de manhã', 'This morning'],
  ['Agora', 'Now'], ['Depois do lanche', 'After snack time'], ['Amanhã', 'Tomorrow'], ['2050', '2050'], ['Ano 3000', 'Year 3000'],
];
const MOMENTOS: [string, string][] = [
  ['a ideia', 'the idea'], ['o desastre', 'the disaster'], ['o sucesso', 'the success'], ['a primeira reunião', 'the first meeting'],
  ['o pato chegou', 'the duck arrived'], ['tudo pegou fogo', 'everything caught fire'], ['ninguém percebeu nada', 'nobody understood anything'],
  ['inventamos a cadeira', 'we invented the chair'], ['o café acabou', 'we ran out of coffee'], ['a festa', 'the party'],
  ['o grande cochilo', 'the big nap'], ['o lucro (talvez)', 'the profit (maybe)'], ['a mudança para a Lua', 'the move to the Moon'],
  ['o estagiário assumiu', 'the intern took over'], ['a dança da vitória', 'the victory dance'], ['o plano B', 'plan B'],
];
const CARGOS: [string, string][] = [
  ['Chefe de sopa', 'Head of soup'], ['Diretor de patos', 'Director of ducks'], ['Estagiário eterno', 'Eternal intern'],
  ['Gerente de cochilos', 'Nap manager'], ['Rei das planilhas', 'King of spreadsheets'], ['Guardião do café', 'Coffee guardian'],
  ['Mago do PowerPoint', 'Slide wizard'], ['Vice-presidente de nada', 'Vice president of nothing'], ['Caçador de meias', 'Sock hunter'],
  ['Diretora de confusão', 'Director of confusion'], ['Especialista em pipoca', 'Popcorn expert'], ['Domador de impressoras', 'Printer tamer'],
  ['Chefe de abraços', 'Chief of hugs'], ['Consultor de gatos', 'Cat consultant'], ['Capitão do sofá', 'Captain of the couch'],
  ['Inventor de desculpas', 'Excuse inventor'], ['Diretor de balões', 'Balloon director'], ['Mestre das reuniões', 'Meeting master'],
];
const FLUXOS: [string, string][] = [
  ['Ideia', 'Idea'], ['???', '???'], ['Lucro', 'Profit'], ['Café', 'Coffee'], ['Pânico', 'Panic'], ['Reunião', 'Meeting'],
  ['Cochilo', 'Nap'], ['Pato', 'Duck'], ['Sucesso', 'Success'], ['Mais café', 'More coffee'], ['Festa', 'Party'], ['Pizza', 'Pizza'],
  ['Planilha', 'Spreadsheet'], ['Choro', 'Crying'], ['Abraço', 'Hug'], ['Foguete', 'Rocket'], ['Banana', 'Banana'], ['Fim', 'The end'],
];
const PERGUNTAS: [string, string][] = [
  ['Quem aqui já falou com um pato?', 'Who here has talked to a duck?'], ['Quem já dormiu numa reunião?', 'Who has fallen asleep in a meeting?'],
  ['Quem comeria pizza no café da manhã?', 'Who would eat pizza for breakfast?'], ['Quem já perdeu uma meia hoje?', 'Who lost a sock today?'],
  ['Quem confia num gato de gravata?', 'Who trusts a cat in a tie?'], ['Quem quer um aumento em bananas?', 'Who wants a raise in bananas?'],
  ['Quem já dançou sozinho na cozinha?', 'Who has danced alone in the kitchen?'], ['Quem entendeu este gráfico?', 'Who understood this chart?'],
  ['Quem iria morar na Lua amanhã?', 'Who would move to the Moon tomorrow?'], ['Quem já riu numa hora séria?', 'Who has laughed at a serious moment?'],
  ['Quem prefere cochilar a trabalhar?', 'Who prefers napping to working?'], ['Quem acha que isto vai dar certo?', 'Who thinks this will work?'],
];
const lista = (base: string, l: [string, string][]): Txt[] => l.map(([pt, en], i) => ({ id: `${base}-${i + 1}`, pt, en }));

/** conteúdo de `conteudo/se-vira.json` (tags: titulo | legenda | topico | citacao | rotulo) */
export function conteudoSevira(): Conteudo {
  const itens = conteudoDe('se-vira');
  const p = (tag: string): Txt[] => itens.filter((i) => i.tags.includes(tag)).map(({ id, pt, en }) => ({ id, pt, en }));
  return {
    titulos: p('titulo'),
    legendas: p('legenda'),
    topicos: p('topico'),
    citacoes: p('citacao'),
    rotulos: p('rotulo'),
    conclusoes: lista('conclusao', CONCLUSOES),
    numeros: lista('numero', NUMEROS),
    quandos: lista('quando', QUANDOS),
    momentos: lista('momento', MOMENTOS),
    cargos: lista('cargo', CARGOS),
    fluxos: lista('fluxo', FLUXOS),
    perguntas: lista('pergunta', PERGUNTAS),
  };
}
