import { describe, expect, it } from 'vitest';
import { CHAVES_HOST, VALIDADE_PARTY, chaveParty, esquecerParty, largarParty, lerParty, marcarParty, rotaVoltar } from './partyAtual';
import { gravarEstado } from './passagem';
import { novaSala } from './sala';

/** Storage em memória */
function arm(): Storage {
  const m = new Map<string, string>();
  return {
    get length() {
      return m.size;
    },
    clear: () => m.clear(),
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, String(v)),
    removeItem: (k) => void m.delete(k),
  };
}

const T0 = 1_000_000_000;

describe('party atual (ecrã inicial: "Voltar à party")', () => {
  it('sem nada guardado não há party', () => {
    expect(lerParty(arm(), null, T0)).toBeNull();
  });

  it('guarda e lê a party; cada ?eu= tem a sua', () => {
    const l = arm();
    marcarParty(l, null, 'ABCDE', T0);
    marcarParty(l, '2', 'XYZWV', T0);
    expect(lerParty(l, null, T0 + 1000)).toEqual({ codigo: 'ABCDE', em: T0 });
    expect(lerParty(l, '2', T0)?.codigo).toBe('XYZWV');
  });

  it('expira e ignora lixo', () => {
    const l = arm();
    marcarParty(l, null, 'ABCDE', T0);
    expect(lerParty(l, null, T0 + VALIDADE_PARTY + 1)).toBeNull();
    l.setItem(chaveParty(null), '{"codigo":"a b","em":1}');
    expect(lerParty(l, null, T0)).toBeNull();
    l.setItem(chaveParty(null), 'nada');
    expect(lerParty(l, null, T0)).toBeNull();
  });

  it('esquecer com código só apaga se ainda for essa party', () => {
    const l = arm();
    marcarParty(l, null, 'NOVAA', T0);
    esquecerParty(l, null, 'VELHA');
    expect(lerParty(l, null, T0)?.codigo).toBe('NOVAA');
    esquecerParty(l, null, 'NOVAA');
    expect(lerParty(l, null, T0)).toBeNull();
  });

  it('"Criar party" larga a anterior: esquece-a e apaga o anfitrião do separador', () => {
    const l = arm();
    const s = arm();
    marcarParty(l, null, 'ABCDE', T0);
    for (const k of CHAVES_HOST) s.setItem(k, 'x');
    s.setItem('nob.outra', 'fica');
    largarParty(l, s, null);
    expect(lerParty(l, null, T0)).toBeNull();
    for (const k of CHAVES_HOST) expect(s.getItem(k)).toBeNull();
    expect(s.getItem('nob.outra')).toBe('fica');
  });

  it('líder com a party no separador volta a ser o anfitrião; senão entra pelo código', () => {
    const s = arm();
    const p = { codigo: 'ABCDE', em: T0 };
    expect(rotaVoltar(p, s, null, T0)).toBe('#/jogar?sala=ABCDE');
    gravarEstado(s, { estado: { ...novaSala('ABCDE', 'pt-BR'), semTv: true }, sal: [0, 0, 0, 0], agora: T0 }, T0);
    expect(rotaVoltar(p, s, null, T0)).toBe('#/criar');
    expect(rotaVoltar(p, s, '2', T0)).toBe('#/criar?eu=2');
    // outra party no separador (ou a de uma TV): entra como jogador
    expect(rotaVoltar({ codigo: 'OUTRA', em: T0 }, s, null, T0)).toBe('#/jogar?sala=OUTRA');
    gravarEstado(s, { estado: novaSala('ABCDE', 'pt-BR'), sal: [0, 0, 0, 0], agora: T0 }, T0);
    expect(rotaVoltar(p, s, null, T0)).toBe('#/jogar?sala=ABCDE');
  });
});
