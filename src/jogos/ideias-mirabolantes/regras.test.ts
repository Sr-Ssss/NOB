import { describe, expect, it } from 'vitest';
import { conteudoIdeias } from './conteudo';
import {
  MAX_NOME,
  T_MOEDAS,
  T_PROBLEMA,
  votantes,
  novoIdeias,
  podioIdeias,
  reduzIdeias,
  vistaIdeias,
  type AcaoIdeias,
  type EstadoIdeias,
} from './regras';

const TR = [{ c: 1, g: 0, p: [1, 2, 3, 4] }];
const P = Array.from({ length: 30 }, (_, i) => ({ id: 'p' + i, pt: 'Problema ' + i, en: 'Problem ' + i }));
const ids = (n: number) => Array.from({ length: n }, (_, i) => `j${i + 1}`);
const ap = (e: EstadoIdeias, a: AcaoIdeias[], t = 0) => a.reduce((s, x) => reduzIdeias(s, x, t), e);
const fim = (e: EstadoIdeias) => reduzIdeias(e, { tipo: 'tick' }, e.terminaEm);

/** até às moedas do 1.º pitch: todos enviam problema e invenção; o pitch acaba pelo tempo */
function ateMoedas(n: number) {
  let e = novoIdeias(ids(n), {}, 0, P);
  e = ap(e, e.participantes.map((id) => ({ tipo: 'im_problema' as const, id, texto: '' })));
  e = ap(e, e.apresentadores.map((id) => ({ tipo: 'im_invencao' as const, id, tracos: TR, nome: 'Inv ' + id, slogan: 's' })));
  return fim(e);
}

/** dá as moedas da invenção atual (quem: n) e fecha pelo tempo se faltar alguém */
function moedas(e: EstadoIdeias, dar: Record<string, number>) {
  e = ap(e, Object.entries(dar).map(([id, n]) => ({ tipo: 'im_moedas' as const, id, n })));
  return e.fase === 'moedas' ? fim(e) : e;
}

/** passa os pitches que faltam (pelo tempo), com as moedas dadas por `dar(inventor)` */
function ateRevelar(e: EstadoIdeias, dar: (inv: string) => Record<string, number> = () => ({})) {
  while (e.fase === 'pitch' || e.fase === 'moedas') e = e.fase === 'pitch' ? fim(e) : moedas(e, dar(e.ordem[e.atual]));
  return e;
}

describe('Ideias Mirabolantes', () => {
  it('conteúdo: 200 problemas', () => {
    expect(conteudoIdeias().length).toBeGreaterThanOrEqual(200);
  });

  it('3 jogadores: todos apresentam; cada um recebe o problema de outro (derangement)', () => {
    const e = novoIdeias(ids(3), {}, 123, P);
    expect(e.fase).toBe('problema');
    expect(e.terminaEm).toBe(123 + T_PROBLEMA * 1000);
    expect(e.apresentadores).toHaveLength(3);
    const autores = Object.values(e.recebeu);
    expect(new Set(autores).size).toBe(3);
    for (const [id, a] of Object.entries(e.recebeu)) expect(a).not.toBe(id);
  });

  it('16 jogadores: 8 sorteados apresentam; "todos" faz todos; os a mais vão para a audiência', () => {
    const e = novoIdeias(ids(18), {}, 9, P);
    expect(e.participantes).toHaveLength(16);
    expect(e.audiencia).toEqual(['j17', 'j18']);
    expect(e.apresentadores).toHaveLength(8);
    expect(new Set(Object.values(e.recebeu)).size).toBe(8);
    expect(novoIdeias(ids(16), { quem: 'todos' }, 9, P).apresentadores).toHaveLength(16);
    expect(novoIdeias(ids(8), {}, 9, P).apresentadores).toHaveLength(8);
  });

  it('voltar atrás (enquanto falta alguém): problema e invenção; as moedas mudam-se até ao último', () => {
    let e = novoIdeias(ids(3), {}, 0, P);
    e = ap(e, [
      { tipo: 'im_problema', id: 'j1', texto: 'um' },
      { tipo: 'im_problema', id: 'j2', texto: 'dois' },
      { tipo: 'im_desfazer', id: 'j1' },
      { tipo: 'im_problema', id: 'j3', texto: 'três' },
    ]);
    expect(e.fase).toBe('problema');
    e = ap(e, [{ tipo: 'im_problema', id: 'j1', texto: 'outro' }]);
    expect(e.fase).toBe('inventar');
    expect(e.problemas.j1).toBe('outro');
    const [a, b] = e.apresentadores;
    e = ap(e, [
      { tipo: 'im_invencao', id: a, tracos: TR, nome: 'X', slogan: '' },
      { tipo: 'im_desfazer', id: a },
    ]);
    expect(e.invencoes[a]).toBeUndefined();
    e = ap(e, [{ tipo: 'im_invencao', id: b, tracos: TR, nome: 'Y', slogan: '' }]);
    expect(e.fase).toBe('inventar');
    let i = ateMoedas(3);
    const inv = i.ordem[0];
    const [x, y] = i.participantes.filter((p) => p !== inv);
    i = ap(i, [
      { tipo: 'im_moedas', id: x, n: 2 },
      { tipo: 'im_moedas', id: x, n: 5 },
    ]);
    expect(i.moedas[inv]).toEqual({ [x]: 5 });
    expect(i.fase).toBe('moedas');
    i = ap(i, [{ tipo: 'im_moedas', id: y, n: 1 }]);
    expect(i.fase).toBe('pitch');
    expect(i.atual).toBe(1);
    expect(i.pontos[inv]).toBe(600);
  });

  it('problema: editado vale; quem não envia fica com o sorteado; acaba quando todos enviam', () => {
    let e = novoIdeias(ids(3), {}, 0, P);
    e = ap(e, [{ tipo: 'im_problema', id: 'j1', texto: '  Meu problema  ' }]);
    expect(e.problemas.j1).toBe('Meu problema');
    e = fim(e);
    expect(e.fase).toBe('inventar');
    const quem = Object.keys(e.recebeu).find((id) => e.recebeu[id] === 'j2')!;
    expect(vistaIdeias(e, (id) => 't' + id).recebidos['t' + quem]).toBe(e.sorteados.j2.pt);
  });

  it('inventar: vazio não conta; sem nome fica "???"; nome cortado; quem não envia não apresenta', () => {
    let e = fim(novoIdeias(ids(4), {}, 0, P));
    e = ap(e, [
      { tipo: 'im_invencao', id: 'j1', tracos: [], nome: '  ', slogan: 'S' },
      { tipo: 'im_invencao', id: 'j2', tracos: TR, nome: '   ', slogan: '' },
      { tipo: 'im_invencao', id: 'j3', tracos: TR, nome: 'N'.repeat(99), slogan: 'S' },
    ]);
    expect(Object.keys(e.invencoes).sort()).toEqual(['j2', 'j3']);
    expect(e.invencoes.j2.nome).toBe('???');
    expect(e.invencoes.j3.nome).toHaveLength(MAX_NOME);
    e = fim(e);
    expect(e.fase).toBe('pitch');
    expect([...e.ordem].sort()).toEqual(['j2', 'j3']);
  });

  it('ninguém inventa: salta para a revelação sem pontos', () => {
    let e = fim(novoIdeias(ids(3), {}, 0, P));
    e = fim(e);
    expect(e.fase).toBe('revelar');
    expect(Object.values(e.pontos).every((x) => x === 0)).toBe(true);
    expect(fim(e).fase).toBe('fim');
  });

  it('pitch: só o inventor passa as etapas; "Acabei" só na última; a vista mostra só até à etapa', () => {
    let e = fim(novoIdeias(ids(3), {}, 0, P));
    e = ap(e, e.apresentadores.map((id) => ({ tipo: 'im_invencao' as const, id, tracos: TR, nome: 'N', slogan: 'S' })));
    expect(e.fase).toBe('pitch');
    const inv = e.ordem[0];
    const outro = e.ordem[1];
    expect(ap(e, [{ tipo: 'im_etapa', id: outro, etapa: 2 }]).etapa).toBe(0);
    let v = vistaIdeias(e, (id) => id).pitch!;
    expect(v.tracos).toBeNull();
    expect(v.nome).toBeNull();
    expect(ap(e, [{ tipo: 'im_acabei', id: inv }]).atual).toBe(0);
    e = ap(e, [{ tipo: 'im_etapa', id: inv, etapa: 1 }]);
    v = vistaIdeias(e, (id) => id).pitch!;
    expect(v.tracos).toEqual(TR);
    expect(v.nome).toBeNull();
    e = ap(e, [{ tipo: 'im_etapa', id: inv, etapa: 9 }]);
    expect(e.etapa).toBe(2);
    e = ap(e, [{ tipo: 'im_acabei', id: inv }], 500);
    expect(e.fase).toBe('moedas');
    expect(e.terminaEm).toBe(500 + T_MOEDAS * 1000);
    expect(vistaIdeias(e, (id) => id).pitch!.slogan).toBe('S');
    e = moedas(e, {});
    expect(e.atual).toBe(1);
    expect(e.etapa).toBe(0);
    expect(e.fase).toBe('pitch');
  });

  it('moedas: 1 a 5, não na própria; acaba quando todos dão ou pelo tempo', () => {
    let e = ateMoedas(3);
    const inv = e.ordem[0];
    const [x, y] = e.participantes.filter((p) => p !== inv);
    expect(e.fase).toBe('moedas');
    expect(votantes(e)).toEqual([x, y]);
    expect(ap(e, [{ tipo: 'im_moedas', id: inv, n: 3 }]).moedas[inv]).toBeUndefined();
    expect(ap(e, [{ tipo: 'im_moedas', id: x, n: 0 }]).moedas[inv]).toBeUndefined();
    expect(ap(e, [{ tipo: 'im_moedas', id: x, n: 6 }]).moedas[inv]).toBeUndefined();
    expect(vistaIdeias(ap(e, [{ tipo: 'im_moedas', id: x, n: 4 }]), (id) => id).enviaram).toEqual([x]);
    // tempo esgotado: conta o que foi dado
    e = moedas(e, { [x]: 4 });
    expect(e.pontos[inv]).toBe(400);
    expect(e.fase).toBe('pitch');
  });

  it('pontos: +100 por moeda, somados a seguir a cada pitch; ranking por moedas', () => {
    let e = ateMoedas(3);
    const dar: Record<string, number> = { j1: 1, j2: 3, j3: 2 };
    // cada inventor recebe dar[inv] de cada um dos outros 2
    e = ateRevelar(e, (inv) => Object.fromEntries(e.participantes.filter((p) => p !== inv).map((p) => [p, dar[inv]])));
    expect(e.fase).toBe('revelar');
    expect(e.pontos).toEqual({ j1: 200, j2: 600, j3: 400 });
    const r = vistaIdeias(e, (id) => id).ranking;
    expect(r.map((l) => l.inventor)).toEqual(['j2', 'j3', 'j1']);
    expect(r[0].moedas).toBe(6);
    expect(r[0].euros).toBe(600);
    expect(r[0].vencedora).toBe(true);
    expect(r[0].tracos).toEqual(TR);
    expect(r[0].slogan).toBe('s');
  });

  it('empate: os empatados ficam com os mesmos pontos', () => {
    const e = ateRevelar(ateMoedas(4), (inv): Record<string, number> => (inv === 'j1' || inv === 'j2' ? { j3: 3 } : {}));
    const ganhos: Record<string, number> = { j1: 300, j2: 300, j3: 0, j4: 0 };
    expect(e.pontos).toEqual(ganhos);
    expect(vistaIdeias(e, (id) => id).ranking.filter((l) => l.vencedora)).toHaveLength(2);
    const empatados = podioIdeias({ participantes: ['a', 'b', 'c'], pontos: { a: 5, b: 5, c: 1 } });
    expect(empatados.map((p) => p.lugar)).toEqual([1, 1, 3]);
  });

  it('ninguém dá moedas: 0 pontos, sem vencedora', () => {
    const e = ateRevelar(ateMoedas(3));
    expect(Object.values(e.pontos).every((x) => x === 0)).toBe(true);
    expect(vistaIdeias(e, (id) => id).ranking.some((l) => l.vencedora)).toBe(false);
  });

  it('a audiência dá moedas (contam para o inventor) mas não ganha pontos', () => {
    let e = ateMoedas(17);
    expect(votantes(e)).toContain('j17');
    const alvo = e.ordem[0];
    e = moedas(e, { j17: 5 });
    expect(e.pontos[alvo]).toBe(500);
    expect(e.pontos.j17).toBeUndefined();
  });

  it('desligar e voltar: pausa abaixo de 3 ligados e retoma o tempo; quem volta continua', () => {
    let e = novoIdeias(ids(3), {}, 0, P);
    e = reduzIdeias(e, { tipo: 'ligados', ids: ['j1', 'j2'] }, 10_000);
    expect(e.pausaRestante).toBe(35_000);
    expect(reduzIdeias(e, { tipo: 'tick' }, 99_000).fase).toBe('problema');
    expect(ap(e, [{ tipo: 'im_problema', id: 'j1', texto: 'x' }]).problemas.j1).toBeUndefined();
    e = reduzIdeias(e, { tipo: 'ligados', ids: ['j1', 'j2', 'j3'] }, 50_000);
    expect(e.pausaRestante).toBeNull();
    expect(e.terminaEm).toBe(85_000);
  });

  it('a plateia conta para a pausa (18/12): 2 jogadores + 1 audiência seguem; 1 jogador + 2 audiência pausam', () => {
    const e = { ...novoIdeias(ids(3), {}, 0, P), audiencia: ['a1'] };
    expect(reduzIdeias(e, { tipo: 'ligados', ids: ['j1', 'j2', 'a1'] }, 10_000).pausaRestante).toBeNull();
    expect(reduzIdeias({ ...e, audiencia: ['a1', 'a2'] }, { tipo: 'ligados', ids: ['j1', 'a1', 'a2'] }, 10_000).pausaRestante).toBe(35_000);
  });

  it('desligado não trava: a fase acaba quando os ligados enviam', () => {
    let e = novoIdeias(ids(4), {}, 0, P);
    e = reduzIdeias(e, { tipo: 'ligados', ids: ['j1', 'j2', 'j3'] }, 0);
    e = ap(e, ['j1', 'j2', 'j3'].map((id) => ({ tipo: 'im_problema' as const, id, texto: '' })));
    expect(e.fase).toBe('inventar');
  });

  it('a vista não mostra as moedas de cada um nem invenções antes da hora', () => {
    let e = novoIdeias(ids(3), {}, 0, P);
    const v = vistaIdeias(e, (id) => 't' + id);
    expect(Object.keys(v.sorteados).sort()).toEqual(['tj1', 'tj2', 'tj3']);
    expect(v.pitch).toBeNull();
    e = ateMoedas(3);
    e = ap(e, [{ tipo: 'im_moedas', id: e.participantes.find((p) => p !== e.ordem[0])!, n: 4 }]);
    const vm = vistaIdeias(e, (id) => id);
    expect(JSON.stringify(vm)).not.toContain('"n":4');
    expect(vm.ranking).toEqual([]);
  });
});
