import { describe, expect, it } from 'vitest';
import { novaSala, reduzSala, vistaSala, type EstadoSala } from './sala';

function com(n: number): EstadoSala {
  let s = novaSala('ABCD', 'pt-BR');
  for (let i = 1; i <= n; i++) s = reduzSala(s, { tipo: 'entrar', id: `j${i}`, nome: `Nome${i}`, avatar: i, tag: `t${i}` }, i);
  return s;
}

const jogo5050 = () => reduzSala(com(4), { tipo: 'comecar', id: 'j1', jogo: '5050' }, 1000);

describe('pausa do líder', () => {
  it('só o líder pausa; o relógio para e as ações e ticks não mexem no jogo', () => {
    const s0 = jogo5050();
    const fim = s0.jogo!.terminaEm;
    expect(reduzSala(s0, { tipo: 'pausar', id: 'j2', pausa: true }, 2000)).toBe(s0);
    const s = reduzSala(s0, { tipo: 'pausar', id: 'j1', pausa: true }, 2000);
    expect(s.pausaLider).toEqual({ em: 2000, meu: true });
    expect(s.jogo!.pausaRestante).toBe(fim - 2000);
    expect(vistaSala(s).pausaLider).toBe(true);
    // muito depois do fim do tempo: continua na mesma fase
    const t = reduzSala(s, { tipo: 'tick' }, fim + 60_000);
    expect(t.jogo!.fase).toBe('escrever');
    // ninguém consegue enviar
    expect(reduzSala(t, { tipo: 'jogo', acao: { tipo: 'enviar', id: 'j2', texto: 'x', a: 'a', b: 'b' } }, fim + 60_000).jogo!.enviados).toEqual({});
  });

  it('alguém a ligar-se de novo não tira a pausa', () => {
    let s = reduzSala(jogo5050(), { tipo: 'pausar', id: 'j1', pausa: true }, 2000);
    s = reduzSala(s, { tipo: 'ligados', ids: ['j1', 'j2'] }, 3000);
    s = reduzSala(s, { tipo: 'ligados', ids: ['j1', 'j2', 'j3', 'j4'] }, 4000);
    expect(s.jogo!.pausaRestante).not.toBeNull();
    expect(s.pausaLider).toBeTruthy();
  });

  it('continuar devolve o tempo que faltava', () => {
    const s0 = jogo5050();
    const falta = s0.jogo!.terminaEm - 2000;
    let s = reduzSala(s0, { tipo: 'pausar', id: 'j1', pausa: true }, 2000);
    s = reduzSala(s, { tipo: 'pausar', id: 'j1', pausa: false }, 50_000);
    expect(s.pausaLider).toBeNull();
    expect(s.jogo!.pausaRestante).toBeNull();
    expect(s.jogo!.terminaEm).toBe(50_000 + falta);
  });

  it('com o jogo já parado por falta de gente, continuar não o põe a andar', () => {
    let s = reduzSala(jogo5050(), { tipo: 'ligados', ids: ['j1', 'j2'] }, 1500);
    expect(s.jogo!.pausaRestante).not.toBeNull();
    s = reduzSala(s, { tipo: 'pausar', id: 'j1', pausa: true }, 2000);
    expect(s.pausaLider?.meu).toBe(false);
    s = reduzSala(s, { tipo: 'pausar', id: 'j1', pausa: false }, 3000);
    expect(s.jogo!.pausaRestante).not.toBeNull();
  });

  it('acabar a partida ou jogar outra vez tira a pausa', () => {
    const s = reduzSala(jogo5050(), { tipo: 'pausar', id: 'j1', pausa: true }, 2000);
    expect(reduzSala(s, { tipo: 'acabar', id: 'j1' }, 3000).pausaLider).toBeFalsy();
  });

  it('sem jogo em curso não há pausa', () => {
    const s = com(4);
    expect(reduzSala(s, { tipo: 'pausar', id: 'j1', pausa: true }, 2000)).toBe(s);
  });
});
