import { describe, expect, it } from 'vitest';
import { N_AVATARES, novaSala, reduzSala, vistaSala, type AcaoSala, type EstadoSala } from './sala';
import { desenhoDoAvatar } from './desenhoPlateia';

function com(n: number): EstadoSala {
  let s = novaSala('ABCD', 'pt-BR');
  for (let i = 1; i <= n; i++) s = reduzSala(s, { tipo: 'entrar', id: `j${i}`, nome: `Nome${i}`, avatar: i, tag: `t${i}` }, i);
  return s;
}
const r = (s: EstadoSala, a: AcaoSala, t = 100) => reduzSala(s, a, t);

describe('plateia e café com leite', () => {
  it('só o líder marca, e fica guardado', () => {
    let s = com(4);
    expect(r(s, { tipo: 'marcar', id: 'j2', alvo: 'j3', marca: 'plateia', valor: true }).jogadores[2].plateia).toBeUndefined();
    s = r(s, { tipo: 'marcar', id: 'j1', alvo: 'j3', marca: 'plateia', valor: true });
    s = r(s, { tipo: 'marcar', id: 'j1', alvo: 'j2', marca: 'cafe', valor: true });
    expect(s.jogadores[2].plateia).toBe(true);
    expect(s.jogadores[1].cafe).toBe(true);
  });

  it('a plateia entra na audiência e não conta para o mínimo', () => {
    let s = com(4);
    s = r(s, { tipo: 'marcar', id: 'j1', alvo: 'j4', marca: 'plateia', valor: true });
    s = r(s, { tipo: 'comecar', id: 'j1', jogo: '5050' });
    const g = s.jogo as unknown as { participantes: string[]; audiencia: string[] } | null;
    expect(g).not.toBeNull();
    if (g) {
      expect(g.participantes).not.toContain('j4');
      expect(g.audiencia).toContain('j4');
    }
  });

  it('jogos de votação (18/12): 2 a jogar + 2 na plateia chega; 1 a jogar não; jogos sem votação contam só quem joga', () => {
    let s = com(4);
    s = r(s, { tipo: 'marcar', id: 'j1', alvo: 'j3', marca: 'plateia', valor: true });
    s = r(s, { tipo: 'marcar', id: 'j1', alvo: 'j4', marca: 'plateia', valor: true });
    for (const [jogo, chave] of [['5050', 'jogo'], ['pensa', 'pensa'], ['mona', 'mona'], ['ideias', 'ideias'], ['sevira', 'sevira']] as const) {
      const c = r(s, { tipo: 'comecar', id: 'j1', jogo }) as unknown as Record<string, { participantes: string[]; audiencia: string[]; pausaRestante: number | null } | null>;
      expect(c[chave]?.participantes, jogo).toEqual(['j1', 'j2']);
      expect(c[chave]?.audiencia, jogo).toEqual(['j3', 'j4']);
      expect(c[chave]?.pausaRestante, jogo).toBeNull();
    }
    expect(r(s, { tipo: 'comecar', id: 'j1', jogo: 'semjuizo' }).semjuizo).toBeFalsy();
    const um = r(s, { tipo: 'marcar', id: 'j1', alvo: 'j2', marca: 'plateia', valor: true });
    expect(r(um, { tipo: 'comecar', id: 'j1', jogo: '5050' }).jogo).toBeFalsy();
  });

  it('quem entra com a opção ligada é plateia e pode repetir o boneco, mas não o nome', () => {
    let s = com(3);
    s = r(s, { tipo: 'plateia_novos', id: 'j1', valor: true });
    s = r(s, { tipo: 'entrar', id: 'x', nome: 'Nome1', avatar: 1, tag: 'tx' });
    const x = s.jogadores.find((j) => j.id === 'x')!;
    expect(x.plateia).toBe(true);
    expect(x.avatar).toBe(1);
    expect(x.nome).not.toBe('Nome1');
  });
});

describe('desenho da plateia (18/12)', () => {
  const rabisco = [{ c: 1, g: 0, p: [10, 10, 50, 60] }];
  const j = (s: EstadoSala, id: string) => s.jogadores.find((x) => x.id === id)!;

  it('só a plateia desenha; o desenho tem número próprio e liberta o boneco', () => {
    let s = com(3);
    expect(r(s, { tipo: 'desenho', id: 'j3', tracos: rabisco })).toBe(s);
    s = r(s, { tipo: 'marcar', id: 'j1', alvo: 'j3', marca: 'plateia', valor: true });
    s = r(s, { tipo: 'desenho', id: 'j3', tracos: rabisco });
    expect(j(s, 'j3').avatar).toBe(N_AVATARES);
    expect(vistaSala(s).jogadores[2].desenho).toEqual(rabisco);
    expect(desenhoDoAvatar(N_AVATARES)).toEqual(rabisco);
    // o boneco 3 fica livre para quem entra
    s = r(s, { tipo: 'entrar', id: 'j4', nome: 'Nome4', avatar: 3, tag: 't4' });
    expect(j(s, 'j4').avatar).toBe(3);
    // não há volta ao boneco: um desenho vazio não muda nada
    expect(r(s, { tipo: 'desenho', id: 'j3', tracos: [] })).toBe(s);
  });

  it('recarregar (ou escolher um boneco) mantém o desenho; sair da plateia pede boneco e nome de novo', () => {
    let s = com(3);
    s = r(s, { tipo: 'marcar', id: 'j1', alvo: 'j3', marca: 'plateia', valor: true });
    s = r(s, { tipo: 'desenho', id: 'j3', tracos: rabisco });
    s = r(s, { tipo: 'entrar', id: 'j3', nome: 'Nome3', avatar: 5, tag: 't3' });
    expect(j(s, 'j3').desenho).toEqual(rabisco);
    expect(j(s, 'j3').avatar).toBe(N_AVATARES);
    s = r(s, { tipo: 'marcar', id: 'j1', alvo: 'j3', marca: 'plateia', valor: false });
    expect(j(s, 'j3').desenho).toBeUndefined();
    expect(j(s, 'j3').escolher).toBe(true);
    expect(j(s, 'j3').avatar).toBeLessThan(N_AVATARES);
    expect(vistaSala(s).jogadores[2].escolher).toBe(true);
    // o ecrã de entrada manda "entrar" com o novo boneco e nome
    s = r(s, { tipo: 'entrar', id: 'j3', nome: 'Novo', avatar: 7, tag: 't3b' });
    expect(j(s, 'j3')).toMatchObject({ nome: 'Novo', avatar: 7 });
    expect(j(s, 'j3').escolher).toBeUndefined();
  });

  it('um bot que sai da plateia não tem de escolher', () => {
    let s = com(3);
    s = r(s, { tipo: 'bot_add', id: 'j1', bot: 'bot-x', tag: 'tb' });
    s = r(s, { tipo: 'marcar', id: 'j1', alvo: 'bot-x', marca: 'plateia', valor: true });
    s = r(s, { tipo: 'marcar', id: 'j1', alvo: 'bot-x', marca: 'plateia', valor: false });
    expect(j(s, 'bot-x').escolher).toBeUndefined();
  });

  it('não desenha durante votações', () => {
    let s = com(5);
    s = r(s, { tipo: 'marcar', id: 'j1', alvo: 'j3', marca: 'plateia', valor: true });
    s = r(s, { tipo: 'votacao', id: 'j1', jogos: ['5050'] });
    expect(s.votacao).toBeTruthy();
    expect(r(s, { tipo: 'desenho', id: 'j3', tracos: rabisco })).toBe(s);
  });
});

describe('café com leite nos jogos de papéis', () => {
  it('nunca pirata, nunca acusador, nunca comandante, nunca criptógrafo', async () => {
    const { novoPirata } = await import('../jogos/pirata/regras');
    const { novoSemJuizo } = await import('../jogos/semjuizo/regras');
    const { novoMaquinas } = await import('../jogos/revolucao-maquinas/regras');
    const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
    for (let seed = 1; seed < 30; seed++) {
      const p = novoPirata(ids, {}, seed, [], ['a']);
      expect(p.papeis['a']).not.toBe('pirata');
      const m = novoMaquinas(ids, {}, seed, [], ['a']);
      expect(m.comandante).not.toBe('a');
    }
    const conteudo = { casos: [{ id: 'c', pt: 'x', en: 'x', tags: [] }], provas: [], personagens: [] } as never;
    for (let seed = 1; seed < 30; seed++) {
      const s = novoSemJuizo(ids, {}, seed, conteudo, [], ['a']);
      expect(s.acusador).not.toBe('a');
    }
  });
});

describe('nome "tv"', () => {
  it('reconhece variantes', async () => {
    const { ehNomeTv } = await import('./sala');
    for (const n of ['tv', 'Tv', 'TV', ' t.v ', 'T V']) expect(ehNomeTv(n)).toBe(true);
    for (const n of ['tvi', 'Ana', '']) expect(ehNomeTv(n)).toBe(false);
  });

  it('quem entra como tv numa party sem TV passa a ser a TV; o próximo a entrar fica líder', async () => {
    const { virarTv } = await import('./sala');
    let s: EstadoSala = { ...novaSala('ABCD', 'pt-BR'), semTv: true };
    s = r(s, { tipo: 'entrar', id: 'x', nome: 'TV', avatar: 1, tag: 'tx' });
    expect(s.novaTv).toBe('x');
    s = virarTv(s, 'x', 100);
    expect(s.jogadores).toHaveLength(0);
    s = r(s, { tipo: 'entrar', id: 'y', nome: 'Ana', avatar: 2, tag: 'ty' });
    expect(s.vipId).toBe('y');
  });

  it('com TV na party, "tv" é um nome como outro qualquer', () => {
    const s = r(novaSala('ABCD', 'pt-BR'), { tipo: 'entrar', id: 'x', nome: 'tv', avatar: 1, tag: 'tx' });
    expect(s.novaTv).toBeFalsy();
  });

  it('o líder pode tornar-se TV sozinho', () => {
    let s: EstadoSala = { ...novaSala('ABCD', 'pt-BR'), semTv: true };
    s = r(s, { tipo: 'entrar', id: 'a', nome: 'Ana', avatar: 1, tag: 'ta' });
    s = r(s, { tipo: 'tornar_tv', id: 'a', alvo: 'a' });
    expect(s.novaTv).toBe('a');
  });
});

describe('plateia: Pronto e ligados (18/12)', () => {
  it('a plateia não conta para o "Pronto"', async () => {
    const { todosProntos } = await import('./sala');
    let s = com(3);
    s = r(s, { tipo: 'marcar', id: 'j1', alvo: 'j3', marca: 'plateia', valor: true });
    s = r(s, { tipo: 'pronto', id: 'j1', pronto: true });
    s = r(s, { tipo: 'pronto', id: 'j2', pronto: true });
    expect(todosProntos(s)).toBe(true);
  });

  it('no início do jogo a plateia já conta como ligada', () => {
    let s = com(4);
    s = r(s, { tipo: 'marcar', id: 'j1', alvo: 'j4', marca: 'plateia', valor: true });
    s = r(s, { tipo: 'comecar', id: 'j1', jogo: '5050' });
    const g = s.jogo as unknown as { ligados: string[]; audiencia: string[] };
    expect(g.audiencia).toContain('j4');
    expect(g.ligados).toContain('j4');
  });
});
