import { describe, expect, it } from 'vitest';
import { acabouVotar, novoPensa, podioPensa, pontosVotos, POR_RONDA, reduzPensa, votantes, votaveis, vistaPensa, type AcaoPensa, type EstadoPensa, type Pergunta } from './regras';

const ids = (n: number) => Array.from({ length: n }, (_, i) => `j${i + 1}`);
const perguntas = (n: number, p: string): Pergunta[] => Array.from({ length: n }, (_, i) => ({ id: `${p}${i}`, pt: `P${i}`, en: `Q${i}` }));
const PERGUNTAS = perguntas(50, 'n');
const T0 = 1_000_000;
const QS = [0, 1, 2];

const novo = (n: number, def = {}) => novoPensa(ids(n), def, T0, PERGUNTAS);
const aplicar = (e: EstadoPensa, acoes: AcaoPensa[], agora = T0) => acoes.reduce((s, a) => reduzPensa(s, a, agora), e);

/** cada um responde às 3 (menos os de `falta`) */
function responderTodos(e: EstadoPensa, falta: string[] = []): EstadoPensa {
  return aplicar(
    e,
    e.participantes.filter((a) => !falta.includes(a)).flatMap((id) => QS.map((q) => ({ tipo: 'responder' as const, id, q, texto: `${id} em ${q}` }))),
  );
}

/** todos votam em todas; `qual` escolhe o autor entre os que não são o próprio */
function votarTodos(e: EstadoPensa, qual: (id: string, q: number, outros: string[]) => string = (_i, _q, o) => o[0]): EstadoPensa {
  const acoes: AcaoPensa[] = [];
  for (const id of votantes(e))
    for (const q of votaveis(e, id)) {
      const outros = e.ordem[q].filter((a) => a !== id);
      acoes.push({ tipo: 'votar', id, q, autor: qual(id, q, outros) });
    }
  return aplicar(e, acoes);
}

const tick = (e: EstadoPensa) => reduzPensa(e, { tipo: 'tick' }, e.terminaEm);

/** joga a ronda inteira: devolve a ronda seguinte (ou o fim; sem placar entre rondas) */
function jogarRonda(e: EstadoPensa): EstadoPensa {
  let s = votarTodos(responderTodos(e));
  while (s.fase === 'revelar') s = tick(s);
  return s;
}

describe('ronda', () => {
  it('3 perguntas diferentes, iguais para todos', () => {
    const e = novo(5);
    expect(e.perguntas).toHaveLength(POR_RONDA);
    expect(new Set(e.perguntas.map((q) => q.id)).size).toBe(3);
  });

  it('a ronda seguinte traz perguntas novas', () => {
    const s = jogarRonda(novo(4));
    expect(s.ronda).toBe(2);
    expect(s.usadas).toHaveLength(6);
  });

  it('a partir do 17.º = audiência (vota, não pontua)', () => {
    const e = novo(18);
    expect(e.participantes).toHaveLength(16);
    expect(e.audiencia).toEqual(['j17', 'j18']);
    expect(reduzPensa(e, { tipo: 'responder', id: 'j17', q: 0, texto: 'x' }, T0)).toBe(e);
    const s = responderTodos(e);
    expect(s.fase).toBe('votar');
    expect(votantes(s)).toContain('j17');
  });

  it('escrever ao próprio ritmo: só passa a votar quando todos responderam às 3', () => {
    let s = novo(4);
    s = aplicar(
      s,
      QS.map((q) => ({ tipo: 'responder', id: 'j1', q, texto: 'a' })),
    );
    expect(s.fase).toBe('escrever');
    s = responderTodos(s);
    expect(s.fase).toBe('votar');
    expect(s.terminaEm).toBe(T0 + 45_000);
  });

  it('tempo total: 90 s para escrever, 45 s para votar por omissão', () => {
    expect(novo(4).terminaEm).toBe(T0 + 90_000);
    expect(novo(4, { escrever: 60 }).terminaEm).toBe(T0 + 60_000);
  });

  it('mais de 8 jogadores: 80 caracteres', () => {
    let s = reduzPensa(novo(9), { tipo: 'responder', id: 'j1', q: 0, texto: 'x'.repeat(200) }, T0);
    expect(s.respostas[0].j1).toHaveLength(80);
    s = reduzPensa(novo(8), { tipo: 'responder', id: 'j1', q: 0, texto: 'x'.repeat(200) }, T0);
    expect(s.respostas[0].j1).toHaveLength(150);
  });
});

describe('votar', () => {
  it('1 voto por pergunta, nunca na própria; pode mudar-se', () => {
    let s = responderTodos(novo(4));
    expect(reduzPensa(s, { tipo: 'votar', id: 'j1', q: 0, autor: 'j1' }, T0)).toBe(s);
    s = reduzPensa(s, { tipo: 'votar', id: 'j1', q: 0, autor: 'j2' }, T0);
    s = reduzPensa(s, { tipo: 'votar', id: 'j1', q: 0, autor: 'j3' }, T0);
    expect(s.votos[0].j1).toBe('j3');
    expect(acabouVotar(s, 'j1')).toBe(false);
  });

  it('o telemóvel vota pela posição (#i), sem saber o autor', () => {
    let s = responderTodos(novo(4));
    const alvo = s.ordem[1][0];
    const quem = ids(4).find((id) => id !== alvo)!;
    s = reduzPensa(s, { tipo: 'votar', id: quem, q: 1, autor: '#0' }, T0);
    expect(s.votos[1][quem]).toBe(alvo);
    expect(reduzPensa(s, { tipo: 'votar', id: alvo, q: 1, autor: '#0' }, T0)).toBe(s);
  });

  it('quem acaba espera; a fase fecha quando todos votaram nas 3', () => {
    const s = responderTodos(novo(4));
    const um = aplicar(
      s,
      QS.map((q) => ({ tipo: 'votar', id: 'j1', q, autor: s.ordem[q].find((a) => a !== 'j1')! })),
    );
    expect(acabouVotar(um, 'j1')).toBe(true);
    expect(um.fase).toBe('votar');
    expect(votarTodos(s).fase).toBe('revelar');
  });

  it('quem só tem a própria resposta numa pergunta salta-a', () => {
    // na pergunta 0 só o j1 respondeu
    const acoes: AcaoPensa[] = [];
    for (const id of ids(4)) for (const q of QS) if (q > 0 || id === 'j1') acoes.push({ tipo: 'responder', id, q, texto: 'ok' });
    const s = tick(aplicar(novo(4), acoes));
    expect(s.fase).toBe('votar');
    expect(votaveis(s, 'j1')).toEqual([1, 2]);
    expect(votaveis(s, 'j2')).toEqual([0, 1, 2]);
  });

  it('a vista não revela autores ao votar', () => {
    const v = vistaPensa(responderTodos(novo(4)), (id) => 'tag-' + id);
    expect(v.opcoes).toHaveLength(3);
    expect(JSON.stringify(v.opcoes)).not.toMatch(/"j\d"/);
    expect(v.resultados).toEqual([]);
  });
});

describe('pontos', () => {
  it('1000 × % de votos; 100% = +250', () => {
    expect(pontosVotos([1, 1], 1)).toEqual({ pontos: [500, 500], arrasou: [false, false] });
    expect(pontosVotos([3, 0, 0], 1)).toEqual({ pontos: [1250, 0, 0], arrasou: [true, false, false] });
    expect(pontosVotos([2, 0], 2).pontos).toEqual([2500, 0]);
    expect(pontosVotos([0, 0], 1).pontos).toEqual([0, 0]);
  });

  it('todos votam no mesmo: Arrasou; quem vota não pontua', () => {
    let s = responderTodos(novo(4));
    // todos votam no j1 (e o j1 no j2)
    s = votarTodos(s, (id) => (id === 'j1' ? 'j2' : 'j1'));
    expect(s.fase).toBe('revelar');
    const r = s.resultados[0];
    expect(r.opcoes[0]).toMatchObject({ autor: 'j1', pontos: 750, arrasou: false });
    expect(s.pontos.j1).toBe(750 * 3);
    expect(s.pontos.j2).toBe(250 * 3);
  });

  it('só 1 resposta numa pergunta = 1000 sem bónus', () => {
    const acoes: AcaoPensa[] = [];
    for (const id of ids(4)) for (const q of QS) if (q > 0 || id === 'j1') acoes.push({ tipo: 'responder', id, q, texto: 'ok' });
    const s = votarTodos(tick(aplicar(novo(4), acoes)));
    expect(s.resultados[0]).toMatchObject({ semAdversario: true });
    expect(s.resultados[0].opcoes[0]).toMatchObject({ autor: 'j1', pontos: 1000, arrasou: false });
  });

  it('última ronda vale ×2', () => {
    let s = jogarRonda(novo(4));
    const antes = { ...s.pontos };
    s = votarTodos(responderTodos(s), (id) => (id === 'j1' ? 'j2' : 'j1'));
    expect(s.pontos.j1 - antes.j1).toBe(1500 * 3);
  });
});

describe('revelar e fim', () => {
  it('a TV revela as 3 seguidas, depois a ronda seguinte (sem placar entre rondas)', () => {
    let s = votarTodos(responderTodos(novo(4)));
    const vistas = [];
    while (s.fase === 'revelar') {
      vistas.push(vistaPensa(s, () => undefined).resultados.length);
      s = tick(s);
    }
    expect(vistas).toEqual([1, 2, 3]);
    expect(s.fase).toBe('escrever');
    expect(s.ronda).toBe(2);
  });

  it('pergunta sem respostas salta-se na revelação; ninguém respondeu = ronda seguinte', () => {
    const vazia = tick(novo(4));
    expect([vazia.fase, vazia.ronda]).toEqual(['escrever', 2]);
    const acoes: AcaoPensa[] = ids(4).map((id) => ({ tipo: 'responder', id, q: 2, texto: 'ok' }));
    let s = votarTodos(tick(aplicar(novo(4, { rondas: 1 }), acoes)));
    expect(s.fase).toBe('revelar');
    expect(s.atual).toBe(2);
    s = tick(s);
    expect(s.fase).toBe('fim');
  });

  it.each([4, 8, 9, 16])('%i jogadores chegam ao pódio sem ronda final', (n) => {
    let s = novo(n);
    s = jogarRonda(s);
    s = jogarRonda(s);
    expect(s.fase).toBe('fim');
    expect(podioPensa(s)[0].lugar).toBe(1);
  });

  it('1 ronda: placar → fim', () => {
    expect(jogarRonda(novo(4, { rondas: 1 })).fase).toBe('fim');
  });
});

describe('desligar e voltar', () => {
  it('pausa abaixo de 3 ligados e retoma com o tempo que faltava', () => {
    let s = novo(4);
    s = reduzPensa(s, { tipo: 'ligados', ids: ['j1', 'j2'] }, T0 + 10_000);
    expect(s.pausaRestante).toBe(80_000);
    expect(tick(s)).toBe(s);
    s = reduzPensa(s, { tipo: 'ligados', ids: ids(4) }, T0 + 50_000);
    expect(s.pausaRestante).toBeNull();
    expect(s.terminaEm).toBe(T0 + 130_000);
  });

  it('quem desliga não trava a escrita nem a votação', () => {
    let s = reduzPensa(novo(5), { tipo: 'ligados', ids: ['j1', 'j2', 'j3', 'j4'] }, T0);
    s = responderTodos(s, ['j5']);
    expect(s.fase).toBe('votar');
    s = votarTodos(s);
    expect(s.fase).toBe('revelar');
  });

  it('voto de quem desligou não conta', () => {
    let s = responderTodos(novo(4));
    s = reduzPensa(s, { tipo: 'votar', id: 'j1', q: 0, autor: 'j2' }, T0);
    s = reduzPensa(s, { tipo: 'votar', id: 'j3', q: 0, autor: 'j4' }, T0);
    s = reduzPensa(s, { tipo: 'ligados', ids: ['j2', 'j3', 'j4'] }, T0);
    s = tick(s);
    const r = s.resultados[0];
    expect(r.opcoes[0]).toMatchObject({ autor: 'j4', pontos: 1250, arrasou: true });
  });
});
