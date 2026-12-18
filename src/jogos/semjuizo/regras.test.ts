import { describe, expect, it } from 'vitest';
import { novaSala, reduzSala, semFotos, vistaSala, privadoSala, type EstadoSala } from '../../core/sala';
import { conteudoSemJuizo } from './conteudo';
import { PECAS_CENA } from './desenhos';
import {
  MAO,
  T_EXPLICAR,
  aVotar,
  importanteSemJuizo,
  ladoDaVez,
  novoSemJuizo,
  objecoesPorGastar,
  privadoSemJuizo,
  quotaJurado,
  reduzSemJuizo,
  sairSemJuizo,
  vistaSemJuizo,
  type AcaoSemJuizo,
  type EstadoSemJuizo,
  type FaseSemJuizo,
} from './regras';

const T = 1_000_000;
const C = conteudoSemJuizo();
const ids = (n: number) => Array.from({ length: n }, (_, i) => `j${i + 1}`);
const novo = (n: number, provas: 'aleatorias' | 'juri' = 'aleatorias') => novoSemJuizo(ids(n), { provas }, T, C);
const r = (e: EstadoSemJuizo, a: AcaoSemJuizo, t = e.terminaEm - 1) => reduzSemJuizo(e, a, t);
const tempo = (e: EstadoSemJuizo) => reduzSemJuizo(e, { tipo: 'tick' }, e.terminaEm);
function ate(e: EstadoSemJuizo, ok: (x: EstadoSemJuizo) => boolean) {
  for (let k = 0; k < 500 && !ok(e) && e.fase !== 'fim'; k++) e = tempo(e);
  return e;
}
const fase = (e: EstadoSemJuizo, f: FaseSemJuizo, mesa = 0) => ate(e, (x) => x.fase === f && x.mesa.length >= mesa);
const votar = (e: EstadoSemJuizo, sim: boolean | boolean[]) => aVotar(e).reduce((s, id, i) => r(s, { tipo: 'sj_votar', id, sim: Array.isArray(sim) ? sim[i] : sim }), e);
const privado = (e: EstadoSemJuizo, id: string) => privadoSemJuizo(e, id, { semTv: false, bot: false })!;

describe('Sem Juízo: papéis e caso', () => {
  it('3 a 10: 1 julgamento; acusador, réu e juiz distintos, o resto é júri', () => {
    for (let n = 3; n <= 10; n++) {
      const e = novo(n);
      expect(new Set([e.reu, e.acusador, e.juiz, ...e.juri]).size).toBe(n);
      expect(e.juri).toHaveLength(n - 3);
      expect(ate(e, () => false).fase).toBe('fim');
    }
  });

  it('o líder escolhe os papéis; inválidos ou repetidos vão à sorte; o juiz é sempre humano', () => {
    const e = novoSemJuizo(ids(5), { acusador: 'j3', reu: 'j1', juiz: 'j5' }, T, C);
    expect([e.acusador, e.reu, e.juiz]).toEqual(['j3', 'j1', 'j5']);
    const x = novoSemJuizo(ids(5), { acusador: 'j2', reu: 'j2', juiz: 'zz' }, T, C);
    expect(x.acusador).toBe('j2');
    expect(new Set([x.acusador, x.reu, x.juiz]).size).toBe(3);
    const b = novoSemJuizo(['a', 'b', 'bot-1', 'bot-2'], { juiz: 'bot-1' }, T, C);
    expect(['a', 'b']).toContain(b.juiz);
    for (const id of b.juri) expect(id.startsWith('bot-')).toBe(false);
    expect(ate(novoSemJuizo(['a', 'bot-1', 'bot-2'], {}, T, C), () => false).fase).toBe('fim');
  });

  it('o juiz aprova, troca à sorte ou escreve o caso; só ele', () => {
    const e = novo(4);
    expect(r(e, { tipo: 'sj_caso', id: e.reu })).toBe(e);
    const t = r(e, { tipo: 'sj_caso', id: e.juiz!, trocar: true });
    expect([t.fase, t.caso.id !== e.caso.id]).toEqual(['caso', true]);
    expect(r(e, { tipo: 'sj_caso', id: e.juiz! }).fase).toBe('escolher');
    expect(r(e, { tipo: 'sj_caso', id: e.juiz!, texto: ' a ' })).toBe(e);
    const w = r(e, { tipo: 'sj_caso', id: e.juiz!, texto: '  Roubou   o bolo da avó ' + 'x'.repeat(200) });
    expect(w.fase).toBe('escolher');
    expect(w.caso.pt.startsWith('Roubou o bolo da avó')).toBe(true);
    expect(w.caso.pt.length).toBe(90);
    expect(w.caso.cena).toEqual([]);
  });
});

describe('Sem Juízo: provas', () => {
  it('cada lado recebe 6 e joga 3, alternado, ligadas a uma já jogada; 25 s cada', () => {
    let e = tempo(novo(4));
    expect(e.maos[e.reu]).toHaveLength(MAO);
    expect(e.maos[e.acusador]).toHaveLength(MAO);
    expect(T_EXPLICAR).toBe(25);
    e = fase(e, 'juri');
    expect(e.mesa.map((m) => m.lado)).toEqual(['acusador', 'reu', 'acusador', 'reu', 'acusador', 'reu']);
    e.mesa.forEach((m, i) => (i ? expect(m.liga!).toBeLessThan(i) : expect(m.liga).toBeNull()));
    expect(e.maos[e.reu]).toHaveLength(MAO - 3);
  });

  it('só quem tem a vez joga, com prova da mão e ligação válida', () => {
    let e = fase(novo(4), 'escolher');
    const p = e.maos[e.acusador][1].id;
    expect(r(e, { tipo: 'sj_jogar', id: e.reu, prova: e.maos[e.reu][0].id, liga: null })).toBe(e);
    expect(r(e, { tipo: 'sj_jogar', id: e.acusador, prova: 'x', liga: null })).toBe(e);
    e = r(e, { tipo: 'sj_jogar', id: e.acusador, prova: p, liga: null });
    expect([e.fase, e.mesa[0].prova.id]).toEqual(['explicar', p]);
    e = tempo(e);
    const q = e.maos[e.reu][0].id;
    for (const liga of [1, -1, 0.5]) expect(r(e, { tipo: 'sj_jogar', id: e.reu, prova: q, liga })).toBe(e);
    expect(r(e, { tipo: 'sj_jogar', id: e.reu, prova: q, liga: 0 }).mesa[1].liga).toBe(0);
  });

  it('bug 09/12: a prova escolhida é a que vai à mesa, mesmo sem ligação (envio no fim do tempo) e nos dois lados', () => {
    let e = fase(novo(4), 'escolher');
    for (let k = 0; k < 4; k++) {
      const dono = ladoDaVez(e) === 'reu' ? e.reu : e.acusador;
      const p = e.maos[dono][MAO - 1 - k].id;
      // escolhida sem ligação (o telemóvel entrega-a sozinho antes do fim): fica a escolhida, ligação à sorte
      e = r(e, { tipo: 'sj_jogar', id: dono, prova: p, liga: null });
      expect([e.fase, e.mesa[k].prova.id, e.mesa[k].lado]).toEqual(['explicar', p, k % 2 ? 'reu' : 'acusador']);
      if (k) expect(e.mesa[k].liga).toBeGreaterThanOrEqual(0);
      e = tempo(e);
    }
  });

  it('a imagem da net que o jogador viu vai com a prova (todos os ecrãs mostram a mesma)', () => {
    let e = fase(novo(4), 'escolher');
    const p = e.maos[e.acusador][0];
    const url = 'https://media2.giphy.com/media/abc/giphy.gif';
    e = r(e, { tipo: 'sj_jogar', id: e.acusador, prova: p.id, liga: null, url });
    expect(e.mesa[0].prova).toEqual({ ...p, url });
    e = tempo(e);
    const q = e.maos[e.reu][0];
    // só links de imagens conhecidos
    e = r(e, { tipo: 'sj_jogar', id: e.reu, prova: q.id, liga: 0, url: 'javascript:alert(1)' });
    expect(e.mesa[1].prova).toEqual(q);
  });

  it('o júri escolhe: partes iguais, o resto vem à sorte; com 3 são sempre aleatórias', () => {
    expect([1, 2, 3, 5, 7].map(quotaJurado)).toEqual([6, 3, 2, 1, 1]);
    expect(tempo(novo(3, 'juri')).fase).toBe('escolher');
    let e = tempo(novo(5, 'juri'));
    expect(e.fase).toBe('provas');
    const [a, b] = e.juri;
    const dar = (id: string, lado: 'reu' | 'acusador') => (e = r(e, { tipo: 'sj_dar', id, prova: e.ofertas[id][0].id, lado }));
    dar(a, 'reu');
    dar(a, 'reu');
    dar(a, 'reu');
    const s = e;
    expect(dar(a, 'reu')).toBe(s); // a parte dele acabou
    expect(r(e, { tipo: 'sj_dar', id: e.reu, prova: e.ofertas[a][0].id, lado: 'reu' })).toBe(e);
    expect(privado(e, b).oferta).toHaveLength(8);
    expect(JSON.stringify(vistaSemJuizo(e))).not.toContain(JSON.stringify(e.ofertas[b][0]));
    e = tempo(e);
    expect(e.maos[e.reu]).toHaveLength(MAO);
    expect(e.maos[e.acusador]).toHaveLength(MAO);
  });

  it('provas próprias: só réu/acusador, na fase do caso, no máx. 3, galeria ou net; vão para a mão e nunca para a vista', () => {
    let e = novo(4);
    const foto = 'data:image/webp;base64,AAA1';
    expect(e.maos[e.reu]).toHaveLength(0);
    for (let k = 0; k < 4; k++) e = r(e, { tipo: 'sj_prova', id: e.reu, foto });
    expect(e.maos[e.reu]).toHaveLength(3);
    expect(r(e, { tipo: 'sj_prova', id: e.juiz!, foto })).toBe(e);
    expect(r(e, { tipo: 'sj_prova', id: e.acusador, foto: 'https://x.pt/a.png' })).toBe(e);
    expect(r(e, { tipo: 'sj_prova', id: e.acusador, foto: 'data:image/webp;base64,' + 'A'.repeat(60_000) })).toBe(e);
    expect(r(e, { tipo: 'sj_prova', id: e.acusador, busca: ' ' })).toBe(e);
    e = r(e, { tipo: 'sj_prova', id: e.acusador, busca: '  gato   preto ' });
    expect(e.maos[e.acusador][0]).toMatchObject({ busca: 'gato preto', emoji: '🌐' });
    const tirada = e.maos[e.reu][0];
    e = r(e, { tipo: 'sj_prova', id: e.reu, tirar: tirada.id });
    expect(e.maos[e.reu]).toHaveLength(2);
    expect(Object.keys(e.fotos)).toHaveLength(2);
    expect(Object.keys(privado(e, e.reu).fotos)).toHaveLength(2);
    expect(JSON.stringify(vistaSemJuizo(e))).not.toContain('base64');
    e = tempo(e);
    expect(e.fase).toBe('escolher');
    expect(e.maos[e.reu]).toHaveLength(MAO);
    expect(e.maos[e.reu].filter((p) => p.foto)).toHaveLength(2);
    expect(r(e, { tipo: 'sj_prova', id: e.reu, foto })).toBe(e);
    const f = fase(e, 'juri');
    expect(JSON.stringify(vistaSemJuizo(f))).not.toContain('base64');
    expect(privadoSemJuizo(f, f.reu, { semTv: true, bot: true })!.fotos).toEqual({});
  });
});

describe('Sem Juízo: interrupções', () => {
  it('objeção: só contra o outro, o juiz decide; aceite risca a prova e passa à frente', () => {
    const e = fase(novo(4), 'explicar', 1);
    expect(r(e, { tipo: 'sj_objecao', id: e.acusador })).toBe(e);
    expect(r(e, { tipo: 'sj_objecao', id: e.juiz! })).toBe(e);
    const s = r(e, { tipo: 'sj_objecao', id: e.reu });
    expect([s.fase, s.objecao]).toEqual(['objecao', { quem: 'reu', i: 0 }]);
    expect(r(s, { tipo: 'sj_decidir', id: s.reu, aceite: true })).toBe(s);
    const a = r(s, { tipo: 'sj_decidir', id: s.juiz!, aceite: true });
    expect([a.fase, a.mesa[0].riscada, a.objecao!.aceite]).toEqual(['objecao_res', true, true]);
    expect(tempo(a).fase).toBe('escolher');
    expect(objecoesPorGastar(a, 'reu')).toBe(1);
  });

  it('objeção recusada (ou sem decisão a tempo): +10 s a quem explicava; 2 por lado', () => {
    const e = fase(novo(4), 'explicar', 1);
    let s = r(e, { tipo: 'sj_objecao', id: e.reu }, e.terminaEm - 8000);
    s = r(s, { tipo: 'sj_decidir', id: s.juiz!, aceite: false });
    expect(s.mesa[0].riscada).toBeUndefined();
    const t = s.terminaEm;
    s = tempo(s);
    expect([s.fase, s.terminaEm]).toEqual(['explicar', t + 18_000]);
    s = tempo(r(s, { tipo: 'sj_objecao', id: s.reu }));
    expect(s.objecao!.aceite).toBe(false);
    s = tempo(s);
    expect(r(s, { tipo: 'sj_objecao', id: s.reu })).toBe(s);
  });

  it('testemunha: jurado à sorte, 15 s, a favor de quem chamou; 1 por lado; continua a votar', () => {
    const e = fase(novo(5), 'explicar', 1);
    let s = r(e, { tipo: 'sj_testemunha', id: e.acusador }, e.terminaEm - T_EXPLICAR * 500);
    expect(s.juri).toContain(s.testemunha!.id);
    expect(s.testemunha!.quem).toBe('acusador');
    s = tempo(s);
    expect(s.fase).toBe('explicar');
    expect(r(s, { tipo: 'sj_testemunha', id: s.acusador })).toBe(s);
    s = fase(s, 'juri');
    expect(aVotar(s)).toEqual(s.juri);
    // sem júri, testemunha o juiz
    const t = fase(novo(3), 'explicar', 1);
    expect(r(t, { tipo: 'sj_testemunha', id: t.reu }).testemunha!.id).toBe(t.juiz);
  });

  it('reações: só do júri, enquanto alguém fala, anónimas e com intervalo', () => {
    const e = fase(novo(5), 'explicar', 1);
    const [a] = e.juri;
    expect(r(e, { tipo: 'sj_reagir', id: e.reu, r: 0 })).toBe(e);
    expect(r(e, { tipo: 'sj_reagir', id: a, r: 9 })).toBe(e);
    const s = r(e, { tipo: 'sj_reagir', id: a, r: 2 }, T + 1);
    expect(vistaSemJuizo(s).reacoes).toEqual([{ k: 1, r: 2 }]);
    expect(r(s, { tipo: 'sj_reagir', id: a, r: 1 }, T + 500)).toBe(s);
    expect(r(s, { tipo: 'sj_reagir', id: a, r: 1 }, T + 2000).reacoes).toHaveLength(2);
    expect(r(fase(e, 'juri'), { tipo: 'sj_reagir', id: a, r: 1 }).reacoes).toEqual([]);
  });
});

describe('Sem Juízo: veredito e pontos', () => {
  it('o juiz vota sempre, por último, depois do júri; com júri ímpar vale 2 (nunca há empate)', () => {
    let e = fase(novo(6), 'juri');
    expect(r(e, { tipo: 'sj_votar', id: e.juiz!, sim: true })).toBe(e);
    e = votar(e, [true, true, false]);
    expect(e.fase).toBe('desempate');
    expect(aVotar(e)).toEqual([e.juiz]);
    expect(privado(e, e.juiz!).votosJuri).toEqual({ [e.juri[0]]: true, [e.juri[1]]: true, [e.juri[2]]: false });
    e = votar(e, false);
    // 2 culpado contra 1 + juiz (2) inocente
    expect([e.fase, e.resultado!.culpado, e.resultado!.desempate]).toEqual(['revelar', false, true]);
    // réu: 3/5 de 100 + 50; acusador: 2/5
    expect(e.resultado!.pontos).toEqual({ reu: 110, acusador: 40 });
    // (18/12) jurado que acertou no veredito +50; o juiz +50 sempre
    expect(e.juri.map((id) => e.pontos[id])).toEqual([0, 0, 50]);
    expect(e.pontos[e.juiz!]).toBe(50);
    expect(tempo(e).fase).toBe('fim');
  });

  it('juiz sem voto a tempo segue a maioria do júri', () => {
    let e = votar(fase(novo(6), 'juri'), [true, true, false]);
    e = tempo(e);
    expect([e.votos[e.juiz!], e.resultado!.culpado]).toEqual([true, true]);
  });

  it('empate no júri: o juiz decide e só ele vê os votos; a vista não os leva', () => {
    let e = votar(fase(novo(5), 'juri'), [true, false]);
    expect(e.fase).toBe('desempate');
    expect(vistaSemJuizo(e).empate).toEqual({ sim: 1, nao: 1 });
    expect(privado(e, e.juiz!).votosJuri).toEqual({ [e.juri[0]]: true, [e.juri[1]]: false });
    for (const id of [e.reu, e.acusador, e.juri[0]]) expect(privado(e, id).votosJuri).toBeNull();
    expect(JSON.stringify(vistaSemJuizo(e))).not.toContain('"votos"');
    e = votar(e, false);
    expect([e.resultado!.culpado, e.resultado!.desempate]).toEqual([false, true]);
    expect(e.resultado!.pontos).toEqual({ reu: 117, acusador: 33 });
  });

  it('3 jogadores: sem júri, decide o juiz; sem voto a tempo, à sorte', () => {
    let t = fase(novo(3), 'desempate');
    expect(t.juri).toEqual([]);
    t = votar(t, true);
    expect(t.resultado!.pontos).toEqual({ reu: 0, acusador: 150 });
    const s = tempo(fase(novo(3), 'desempate'));
    expect(s.fase).toBe('revelar');
  });

  it('desligado não trava a votação: o voto dele vem à sorte', () => {
    let e = fase(novo(6), 'juri');
    const fora = e.juri[1];
    e = r(e, { tipo: 'ligados', ids: ids(6).filter((x) => x !== fora) });
    e = r(e, { tipo: 'sj_votar', id: e.juri[0], sim: true });
    e = r(e, { tipo: 'sj_votar', id: e.juri[2], sim: true });
    expect(fora in e.votos).toBe(true);
    expect(e.fase).toBe('desempate');
  });

  it('o jurado pode mudar o voto enquanto falta alguém', () => {
    let e = fase(novo(6), 'juri');
    const [a, b] = e.juri;
    e = r(e, { tipo: 'sj_votar', id: a, sim: true });
    e = r(e, { tipo: 'sj_votar', id: a, sim: false });
    expect(e.votos[a]).toBe(false);
    expect(r(e, { tipo: 'sj_votar', id: a, sim: false })).toBe(e);
    e = votar(e, true);
    expect(e.fase).not.toBe('juri');
    expect(r(e, { tipo: 'sj_votar', id: b, sim: false })).toBe(e);
  });
});

describe('Sem Juízo: saídas, pausa e conteúdo', () => {
  it('menos de 3 ligados pausa e retoma', () => {
    const e = fase(novo(4), 'explicar');
    const p = r(e, { tipo: 'ligados', ids: ['j1', 'j2'] }, e.terminaEm - 5000);
    expect(p.pausaRestante).toBe(5000);
    expect(reduzSemJuizo(p, { tipo: 'tick' }, e.terminaEm + 99_000)).toBe(p);
    const v = reduzSemJuizo(p, { tipo: 'ligados', ids: ids(4) }, T + 900_000);
    expect([v.terminaEm, v.pausaRestante]).toEqual([T + 905_000, null]);
  });

  it('o réu sai: o julgamento anula-se; o juiz sai: um jurado passa a juiz', () => {
    const e = fase(novo(6), 'explicar', 2);
    expect(importanteSemJuizo(e, e.reu)).toBe(true);
    expect(importanteSemJuizo(e, e.juiz!)).toBe(false);
    const s = sairSemJuizo(e, e.reu, T + 60_000);
    expect(s.fase).toBe('fim');
    expect(Object.values(s.pontos).every((x) => x === 0)).toBe(true);
    const j = sairSemJuizo(e, e.juiz!, T);
    expect(e.juri).toContain(j.juiz);
    expect(j.juri).toHaveLength(2);
    expect(j.juri).not.toContain(j.juiz);
  });

  it('pela sala: provas próprias durante o jogo, fora da vista e das cópias; papéis do líder', () => {
    let s: EstadoSala = novaSala('ABCD', 'pt-BR');
    for (const id of ids(4)) s = reduzSala(s, { tipo: 'entrar', id, nome: id, avatar: 1, tag: id }, T);
    const url = 'data:image/webp;base64,UklGRmerdA';
    s = reduzSala(s, { tipo: 'definir_semjuizo', id: 'j1', def: { juiz: 'j4', reu: 'j2' } }, T);
    s = reduzSala(s, { tipo: 'comecar', id: 'j1', jogo: 'semjuizo' }, T);
    expect([s.semjuizo!.juiz, s.semjuizo!.reu]).toEqual(['j4', 'j2']);
    s = reduzSala(s, { tipo: 'jogo', acao: { tipo: 'sj_prova', id: 'j2', foto: url } }, T);
    expect(Object.keys(s.semjuizo!.fotos)).toHaveLength(1);
    expect(JSON.stringify(vistaSala(s))).not.toContain('base64');
    expect(JSON.stringify(semFotos(s))).not.toContain('base64');
    expect((privadoSala(s, 'j2') as { mao: unknown[] }).mao).toHaveLength(1);
  });

  it('3 a 10 pela sala', () => {
    for (const [n, da] of [[2, false], [3, true], [10, true], [11, false]] as const) {
      let s: EstadoSala = novaSala('ABCD', 'pt-BR');
      for (const id of ids(n)) s = reduzSala(s, { tipo: 'entrar', id, nome: id, avatar: 1, tag: id }, T);
      expect(!!reduzSala(s, { tipo: 'comecar', id: 'j1', jogo: 'semjuizo' }, T).semjuizo).toBe(da);
    }
  });

  it('conteúdo: casos e provas que chegam, com desenhos que existem', () => {
    expect(C.casos.length).toBeGreaterThanOrEqual(20);
    expect(C.provas.length).toBeGreaterThanOrEqual(42);
    for (const x of C.casos) for (const c of x.cena) expect(PECAS_CENA).toContain(c);
    expect(ladoDaVez({ fase: 'escolher', mesa: [] })).toBe('acusador');
  });
});
