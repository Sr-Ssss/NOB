import { describe, expect, it } from 'vitest';
import {
  criptografo,
  decidir,
  ladoDe,
  MAX_RONDAS,
  novoCodigo,
  novoWifi,
  pistaBloqueada,
  reduzWifi,
  alvoDe,
  ativa,
  papeisDe,
  passoDe,
  respondentesDe,
  T_AFASTAR,
  sortearEquipas,
  privadoWifi,
  vistaWifi,
  type AcaoWifi,
  SEM_PISTA,
  type EstadoWifi,
  type Lado,
  type Palavra,
} from './regras';
import { palavrasWifi } from './conteudo';

const POOL: Palavra[] = Array.from({ length: 40 }, (_, i) => ({ id: `w${i}`, pt: `Palavra${String.fromCharCode(65 + (i % 26))}${i}`, en: `Word${i}`, tags: [i < 20 ? 'animais' : 'casa'] }));
const T = 1_000_000;
const ids = (n: number) => Array.from({ length: n }, (_, i) => `j${i + 1}`);
const ap = (e: EstadoWifi, as: AcaoWifi[], agora = T) => as.reduce((s, a) => reduzWifi(s, a, agora), e);

/** os 2 Criptógrafos afastam-se do grupo (Pronto): começa o tempo das pistas */
const afastar = (e: EstadoWifi): EstadoWifi => (e.fase === 'pistas' && e.escrever === false ? ap(e, (['b', 'p'] as Lado[]).map((l) => ({ tipo: 'prontas', id: criptografo(e, l) }))) : e);

/** até à fase de pistas da ronda 1 (Criptógrafos já afastados, a escrever) */
function arrancar(n: number, def = {}): EstadoWifi {
  const e = novoWifi(ids(n), def, T, POOL);
  return afastar(ap(e, e.participantes.map((id) => ({ tipo: 'prontas', id }))));
}

const pistasDe = (e: EstadoWifi, l: Lado): AcaoWifi => ({ tipo: 'pistas', id: criptografo(e, l), pistas: ['sol', 'mar', 'lua'] });

/** o votante da equipa l mete `nums` e confirma */
function responder(e: EstadoWifi, l: Lado, nums: number[]): EstadoWifi {
  const r = respondentesDe(e, l);
  let s = e;
  nums.forEach((n, linha) => (s = reduzWifi(s, { tipo: 'resposta', id: r[0], linha, num: n }, T)));
  for (const id of r) if (s.fase === 'responder' && !s.respostas[l].confirmados.includes(id)) s = reduzWifi(s, { tipo: 'confirmar', id }, T);
  return s;
}

const errado = (c: number[]) => [c[1], c[2], c[0]];

/** joga uma ronda inteira; `acertam[l]` = a equipa l acerta no próprio código; `intercetam[l]` = l interceta o código dos outros */
function ronda(e: EstadoWifi, acertam: Record<Lado, boolean>, intercetam: Record<Lado, boolean> = { b: false, p: false }): EstadoWifi {
  let s = afastar(e);
  s = ap(s, [pistasDe(s, 'b'), pistasDe(s, 'p')]);
  const revelados: Lado[] = [];
  // ronda 1: as duas descodificam as suas; depois, por cada equipa: a outra rouba e só a seguir a dona descodifica
  for (let k = 0; k < 10 && (s.fase === 'responder' || s.fase === 'revelar'); k++) {
    if (s.fase === 'responder')
      for (const m of ['b', 'p'] as Lado[]) {
        if (!ativa(s, m)) continue;
        const alvo = alvoDe(s, m);
        const c = s.codigos[alvo];
        s = responder(s, m, (alvo === m ? acertam[m] : intercetam[m]) ? c : errado(c));
      }
    if (s.fase === 'revelar') {
      revelados.push(s.revelacao!.lado);
      s = reduzWifi(s, { tipo: 'tick' }, s.terminaEm);
    }
  }
  expect(revelados).toEqual(['b', 'p']);
  return s;
}

describe('Senha do Wi-Fi', () => {
  it('conteúdo: 500 palavras com temas', () => {
    const p = palavrasWifi();
    expect(p.length).toBeGreaterThanOrEqual(200);
    expect(p.every((w) => w.pt && w.en && w.tags?.length)).toBe(true);
  });

  it('4 jogadores: 2 equipas de 2, 4 palavras cada, código de 3 números diferentes 1–4', () => {
    const e = arrancar(4);
    expect(e.fase).toBe('pistas');
    expect(e.equipas.b).toHaveLength(2);
    expect(e.equipas.p).toHaveLength(2);
    expect(e.palavras.b).toHaveLength(4);
    expect(new Set([...e.palavras.b, ...e.palavras.p].map((w) => w.id)).size).toBe(8);
    for (let s = 1; s < 200; s++) {
      const c = novoCodigo(s);
      expect(new Set(c).size).toBe(3);
      expect(c.every((n) => n >= 1 && n <= 4)).toBe(true);
    }
  });

  it('16 jogadores: 8 + 8; o 17.º fica na audiência', () => {
    const e = novoWifi(ids(17), {}, T, POOL);
    expect(e.equipas.b.length + e.equipas.p.length).toBe(16);
    expect(e.equipas.b).toHaveLength(8);
    expect(e.audiencia).toEqual(['j17']);
  });

  it('equipas desiguais (5): 3 + 2, e o Criptógrafo roda pela equipa', () => {
    const t = sortearEquipas(ids(5), 7);
    expect([t.b.length, t.p.length]).toEqual([3, 2]);
    let e = arrancar(5);
    const big = e.equipas.b.length === 3 ? 'b' : 'p';
    const vistos = [criptografo(e, big)];
    for (let r = 0; r < 3; r++) {
      e = ronda(e, { b: true, p: true });
      vistos.push(criptografo(e, big));
    }
    expect(vistos.slice(0, 3).sort()).toEqual([...e.equipas[big]].sort());
    expect(vistos[3]).toBe(vistos[0]);
  });

  it('equipas à mão: o líder move e só fecha com 2+ por equipa', () => {
    let e = novoWifi(ids(4), { equipas: 'mao' }, T, POOL);
    expect(e.fase).toBe('equipas');
    e = ap(e, [{ tipo: 'mover', id: 'j1', jogador: 'j2', lado: 'b' }]);
    expect(e.equipas.b).toHaveLength(3);
    expect(reduzWifi(e, { tipo: 'fechar_equipas', id: 'j1' }, T).fase).toBe('equipas');
    e = ap(e, [{ tipo: 'mover', id: 'j1', jogador: 'j1', lado: 'p' }, { tipo: 'fechar_equipas', id: 'j1' }]);
    expect(e.fase).toBe('palavras');
  });

  it('🔄 troca cada palavra só 1×; a preparação acaba com metade de cada equipa Pronta ou com o tempo', () => {
    let e = novoWifi(ids(4), {}, T, POOL);
    const id = e.equipas.b[0];
    const antes = e.palavras.b[2].id;
    e = ap(e, [{ tipo: 'trocar', id, i: 2 }]);
    expect(e.palavras.b[2].id).not.toBe(antes);
    const depois = e.palavras.b[2].id;
    expect(ap(e, [{ tipo: 'trocar', id: e.equipas.b[1], i: 2 }]).palavras.b[2].id).toBe(depois);
    e = ap(e, [{ tipo: 'prontas', id }]);
    expect(e.fase).toBe('palavras');
    expect(reduzWifi(e, { tipo: 'tick' }, e.terminaEm).fase).toBe('pistas');
  });

  it('bloqueia a própria palavra ou uma que a contenha', () => {
    const w: Palavra[] = [{ id: 'a', pt: 'Pipoca', en: 'Popcorn' }];
    expect(pistaBloqueada('pipóca', w, 'pt-BR')).not.toBeNull();
    expect(pistaBloqueada('PIPOCAS', w, 'pt-BR')).not.toBeNull();
    expect(pistaBloqueada('milho', w, 'pt-BR')).toBeNull();
    expect(pistaBloqueada('popcorn', w, 'en')).not.toBeNull();
    const e = arrancar(4);
    const c = criptografo(e, 'b');
    // bloqueada ou vazia vira a de recurso; todas inválidas não conta
    const mal = reduzWifi(e, { tipo: 'pistas', id: c, pistas: [e.palavras.b[0].pt + 's', 'x', ' '] }, T);
    expect(mal.pistas.b).toEqual([SEM_PISTA, 'x', SEM_PISTA]);
    expect(reduzWifi(e, { tipo: 'pistas', id: c, pistas: [e.palavras.b[0].pt, '', ''] }, T).pistas.b).toBeNull();
    expect(reduzWifi(e, { tipo: 'pistas', id: e.equipas.b.find((x) => x !== c)!, pistas: ['a', 'b', 'c'] }, T).pistas.b).toBeNull();
  });

  it('o código só vai para o Criptógrafo; as palavras só para a própria equipa', () => {
    const e = arrancar(4);
    const v = vistaWifi(e);
    const c = criptografo(e, 'b');
    expect(privadoWifi(e, c)!.codigo).toEqual(e.codigos.b);
    const colega = e.equipas.b.find((x) => x !== c)!;
    expect(privadoWifi(e, colega)!.codigo).toBeUndefined();
    expect(privadoWifi(e, e.equipas.p[0])!.palavras).toEqual(e.palavras.p);
    expect(privadoWifi(e, 'ninguem')).toBeNull();
    // a vista pública não leva palavras nem códigos
    const txt = JSON.stringify(v);
    for (const w of [...e.palavras.b, ...e.palavras.p]) expect(txt).not.toContain(JSON.stringify(w.pt));
    expect(txt).not.toContain('codigo');
    expect(v.pistas.b).toBeNull();
  });

  it('pistas: o código só aparece quando os 2 Criptógrafos se afastaram (Pronto) ou acaba o tempo de se afastar', () => {
    const e0 = novoWifi(ids(4), {}, T, POOL);
    const e = ap(e0, e0.participantes.map((id) => ({ tipo: 'prontas', id })));
    expect(e.fase).toBe('pistas');
    expect(e.escrever).toBe(false);
    expect(e.terminaEm).toBe(T + T_AFASTAR * 1000);
    const cb = criptografo(e, 'b');
    expect(privadoWifi(e, cb)!.codigo).toBeUndefined();
    expect(reduzWifi(e, pistasDe(e, 'b'), T).pistas.b).toBeNull(); // ainda não pode escrever
    // só um carregou: espera pelo outro; um colega não conta
    const um = ap(e, [{ tipo: 'prontas', id: cb }, { tipo: 'prontas', id: e.equipas.p.find((x) => x !== criptografo(e, 'p'))! }]);
    expect(um.escrever).toBe(false);
    const dois = ap(um, [{ tipo: 'prontas', id: criptografo(e, 'p') }], T + 5000);
    expect(dois.escrever).toBe(true);
    expect(dois.terminaEm).toBe(T + 5000 + dois.def.pistas * 1000);
    expect(privadoWifi(dois, cb)!.codigo).toEqual(dois.codigos.b);
    // ninguém carregou: o tempo de se afastar acaba e começa a escrever
    const auto = reduzWifi(e, { tipo: 'tick' }, e.terminaEm);
    expect(auto.fase).toBe('pistas');
    expect(auto.escrever).toBe(true);
  });

  it('papéis: só o votante vota; o guarda é outro; a descodificar o Criptógrafo fica de fora; rodam por ronda', () => {
    let e = arrancar(8); // 4 + 4
    e = ap(e, [pistasDe(e, 'b'), pistasDe(e, 'p')]);
    const c = criptografo(e, 'b');
    const { votante, guarda } = papeisDe(e, 'b');
    expect(votante).not.toBe(c);
    expect(guarda).not.toBe(c);
    expect(guarda).not.toBe(votante);
    expect(respondentesDe(e, 'b')).toEqual([votante]);
    const outro = e.equipas.b.find((x) => x !== c && x !== votante)!;
    expect(reduzWifi(e, { tipo: 'resposta', id: outro, linha: 0, num: 1 }, T).respostas.b.nums).toEqual([null, null, null]);
    // equipa de 2 a descodificar: só há votante
    const d = ap(arrancar(4), []);
    const d2 = ap(d, [pistasDe(d, 'b'), pistasDe(d, 'p')]);
    expect(papeisDe(d2, 'b').guarda).toBe('');
    // na ronda seguinte o votante muda
    const prox = ap(ronda(arrancar(8), { b: true, p: true }), []);
    const p2 = ap(afastar(prox), [pistasDe(afastar(prox), 'b'), pistasDe(afastar(prox), 'p')]);
    expect(papeisDe(p2, 'p').votante).not.toBe(papeisDe(e, 'p').votante);
  });

  it('ronda 1: as duas descodificam as suas ao mesmo tempo; depois, como no original: primeiro a outra rouba, depois a dona descodifica', () => {
    let e = arrancar(4);
    e = ap(e, [pistasDe(e, 'b'), pistasDe(e, 'p')]);
    expect(e.fase).toBe('responder');
    for (const l of ['b', 'p'] as Lado[]) {
      expect(ativa(e, l)).toBe(true);
      expect(passoDe(e, l)).toBe('descodificar');
      expect(alvoDe(e, l)).toBe(l);
      expect(respondentesDe(e, l)).toHaveLength(1);
      expect(respondentesDe(e, l)).not.toContain(criptografo(e, l));
    }
    e = ronda(arrancar(4), { b: true, p: true });
    expect(e.ronda).toBe(2);
    e = afastar(e);
    e = ap(e, [pistasDe(e, 'b'), pistasDe(e, 'p')]);
    // pistas dos Azuis: os Laranjas roubam primeiro (o Criptógrafo deles também pode votar); os Azuis esperam
    expect(e.turno).toBe('b');
    expect(ativa(e, 'b')).toBe(false);
    expect(ativa(e, 'p')).toBe(true);
    expect(passoDe(e, 'p')).toBe('intercetar');
    expect(alvoDe(e, 'p')).toBe('b');
    expect(e.equipas.p).toContain(respondentesDe(e, 'p')[0]);
    e = responder(e, 'p', e.codigos.b);
    // agora os Azuis descodificam; a resposta dos Laranjas fica guardada
    expect(e.fase).toBe('responder');
    expect(ativa(e, 'b')).toBe(true);
    expect(ativa(e, 'p')).toBe(false);
    expect(e.respostas.p.nums).toEqual(e.codigos.b);
    e = responder(e, 'b', e.codigos.b);
    expect(e.fase).toBe('revelar');
    expect(e.revelacao).toMatchObject({ lado: 'b', intercetou: true, errou: false });
    // pistas dos Laranjas: os Azuis roubam primeiro
    e = reduzWifi(e, { tipo: 'tick' }, e.terminaEm);
    expect(e.turno).toBe('p');
    expect(ativa(e, 'b')).toBe(true);
    expect(passoDe(e, 'b')).toBe('intercetar');
  });

  it('a resposta de cada equipa só vai para ela (privado), nunca para a vista', () => {
    let e = afastar(ronda(arrancar(4), { b: true, p: true }));
    e = ap(e, [pistasDe(e, 'b'), pistasDe(e, 'p')]);
    const rp = respondentesDe(e, 'p')[0];
    e = ap(e, [{ tipo: 'resposta', id: rp, linha: 0, num: 3 }]);
    expect(privadoWifi(e, rp)!.resposta!.nums).toEqual([3, null, null]);
    expect(privadoWifi(e, e.equipas.b[0])!.resposta!.nums).toEqual([null, null, null]);
    expect(JSON.stringify(vistaWifi(e))).not.toContain('nums');
  });

  it('resposta partilhada: sem repetidos, mudar limpa a confirmação, o votante fecha', () => {
    let e = arrancar(8);
    e = ap(e, [pistasDe(e, 'b'), pistasDe(e, 'p')]);
    const [a] = respondentesDe(e, 'b');
    e = ap(e, [
      { tipo: 'resposta', id: a, linha: 0, num: 1 },
      { tipo: 'resposta', id: a, linha: 1, num: 1 },
    ]);
    expect(e.respostas.b.nums).toEqual([1, null, null]);
    e = ap(e, [{ tipo: 'confirmar', id: a }]);
    expect(e.respostas.b.confirmados).toEqual([]); // incompleta
    e = ap(e, [
      { tipo: 'resposta', id: a, linha: 1, num: 2 },
      { tipo: 'resposta', id: a, linha: 2, num: 3 },
      { tipo: 'confirmar', id: a },
    ]);
    expect(e.respostas.b.confirmados).toEqual([a]);
    expect(e.fase).toBe('responder'); // falta a outra equipa
    e = responder(e, 'p', e.codigos.p);
    expect(e.fase).toBe('revelar');
  });

  it('2 🎯 ganha (+200 por 🎯 e +1000 à equipa vencedora)', () => {
    let e = ronda(arrancar(4), { b: true, p: true });
    e = ronda(e, { b: true, p: true }, { b: false, p: true });
    expect(e.fichas.p.alvo).toBe(1);
    e = ronda(e, { b: true, p: true }, { b: false, p: true });
    expect(e.fase).toBe('fim');
    expect(e.vencedor).toBe('p');
    for (const id of e.equipas.p) expect(e.pontos[id]).toBe(1000 + 400);
    for (const id of e.equipas.b) expect(e.pontos[id]).toBe(0);
  });

  it('2 ❌ perde', () => {
    let e = ronda(arrancar(4), { b: false, p: true });
    expect(e.fichas.b.erro).toBe(1);
    e = ronda(e, { b: false, p: true });
    expect(e.vencedor).toBe('p');
  });

  it('as duas na mesma ronda: 🎯 − ❌ desempata; se empatar, ronda extra', () => {
    expect(decidir({ b: { alvo: 2, erro: 0 }, p: { alvo: 2, erro: 1 } }, 3)).toBe('b');
    expect(decidir({ b: { alvo: 2, erro: 1 }, p: { alvo: 2, erro: 1 } }, 3)).toBe('empate');
    // os dois perdem com 2 ❌ na mesma ronda e empatam → mais uma ronda
    let e = ronda(arrancar(4), { b: false, p: false });
    e = ronda(e, { b: false, p: false });
    expect(e.fase).toBe('pistas');
    expect(e.ronda).toBe(3);
    // na ronda extra os Brancos intercetam: 1 − 2 contra 0 − 2
    e = ronda(e, { b: true, p: true }, { b: true, p: false });
    expect(e.vencedor).toBe('b');
  });

  it('limite de 8 rondas: conta 🎯 − ❌; empate continua', () => {
    let e = arrancar(4);
    for (let r = 1; r < MAX_RONDAS; r++) e = ronda(e, { b: true, p: true });
    e = ronda(e, { b: true, p: false });
    expect(e.ronda).toBe(MAX_RONDAS);
    expect(e.vencedor).toBe('b');
    let f = arrancar(4);
    for (let r = 1; r <= MAX_RONDAS; r++) f = ronda(f, { b: true, p: true });
    expect(f.fase).toBe('pistas');
    expect(f.ronda).toBe(MAX_RONDAS + 1);
  });

  it('tempo esgotado: pistas de recurso e resposta vale como está (incompleta = errada)', () => {
    let e = arrancar(4);
    e = ap(e, [pistasDe(e, 'b')]);
    e = reduzWifi(e, { tipo: 'tick' }, e.terminaEm);
    expect(e.fase).toBe('responder');
    expect(e.pistas.p).toEqual(['', '', '']);
    // Laranjas metem o código certo mas ninguém confirma: vale; Brancos não respondem: errado
    const r = respondentesDe(e, 'p');
    e = ap(e, e.codigos.p.map((num, linha) => ({ tipo: 'resposta' as const, id: r[0], linha, num })));
    e = reduzWifi(e, { tipo: 'tick' }, e.terminaEm);
    expect(e.fase).toBe('revelar');
    expect(e.revelacao?.errou).toBe(true);
    e = reduzWifi(e, { tipo: 'tick' }, e.terminaEm);
    expect(e.revelacao?.lado).toBe('p');
    expect(e.revelacao?.errou).toBe(false);
    expect(e.fichas).toEqual({ b: { alvo: 0, erro: 1 }, p: { alvo: 0, erro: 0 } });
  });

  it('desligar e voltar: pausa com menos de 2 numa equipa e retoma o tempo', () => {
    let e = arrancar(4);
    const fora = e.equipas.p[0];
    e = reduzWifi(e, { tipo: 'ligados', ids: e.participantes.filter((x) => x !== fora) }, T + 10_000);
    expect(e.pausaRestante).toBe(80_000);
    expect(reduzWifi(e, { tipo: 'tick' }, T + 999_999).fase).toBe('pistas');
    expect(reduzWifi(e, pistasDe(e, 'b'), T).pistas.b).toBeNull();
    e = reduzWifi(e, { tipo: 'ligados', ids: e.participantes }, T + 50_000);
    expect(e.pausaRestante).toBeNull();
    expect(e.terminaEm).toBe(T + 130_000);
    expect(ladoDe(e, fora)).toBe('p');
  });

  it('votante desligado: o seguinte ligado passa a votar', () => {
    let e = arrancar(8);
    e = ap(e, [pistasDe(e, 'b'), pistasDe(e, 'p')]);
    const { votante, guarda } = papeisDe(e, 'b');
    e = reduzWifi(e, { tipo: 'ligados', ids: e.participantes.filter((x) => x !== votante) }, T);
    expect(respondentesDe(e, 'b')).toEqual([guarda]);
    e = responder(e, 'b', e.codigos.b);
    e = responder(e, 'p', e.codigos.p);
    expect(e.fase).toBe('revelar');
  });
});

describe('voltar atrás enquanto falta alguém', () => {
  it('"Pronto" desfaz-se e pode trocar palavras outra vez', () => {
    let e = novoWifi(ids(4), {}, T, POOL);
    const a = e.equipas.b[0];
    e = ap(e, [{ tipo: 'prontas', id: a }]);
    expect(reduzWifi(e, { tipo: 'trocar', id: a, i: 0 }, T)).toBe(e);
    e = ap(e, [{ tipo: 'voltar', id: a }]);
    expect(e.prontos).not.toContain(a);
    expect(reduzWifi(e, { tipo: 'trocar', id: a, i: 0 }, T).trocadas.b[0]).toBe(true);
    expect(e.fase).toBe('palavras');
  });

  it('o Criptógrafo tira as pistas enviadas e manda outras antes da outra equipa', () => {
    let e = arrancar(4);
    const c = criptografo(e, 'b');
    e = ap(e, [pistasDe(e, 'b'), { tipo: 'voltar', id: c }]);
    expect(e.pistas.b).toBeNull();
    e = ap(e, [{ tipo: 'pistas', id: c, pistas: ['um', 'dois', 'tres'] }, pistasDe(e, 'p')]);
    expect(e.fase).toBe('responder');
    expect(e.pistas.b).toEqual(['um', 'dois', 'tres']);
    // já não dá: a fase passou
    expect(reduzWifi(e, { tipo: 'voltar', id: c }, T)).toBe(e);
  });
});
