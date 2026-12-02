import { paramsHash } from '../../core/ids';
import { usarIdioma } from '../../core/i18n';
import { novaSala, vistaSala } from '../../core/sala';
import { conteudoSemJuizo } from './conteudo';
import { aVotar, fotosMesa, ladoDaVez, novoSemJuizo, privadoSemJuizo, reduzSemJuizo, type AcaoSemJuizo, type EstadoSemJuizo, type FaseSemJuizo } from './regras';
import { TelemovelSemJuizo } from './telemovel';
import { TvSemJuizo } from './tv';

/**
 * só em dev: `#/demo-semjuizo?fase=<fase>&ecra=tv|tel[&papel=reu|acusador|juiz|juri][&n=3..10][&semtv=1][&lingua=en]`
 * fases: caso, provas, escolher, explicar, objecao, objecao_res, testemunha, juri, desempate, revelar, fim
 */
const NOMES = ['Ana', 'Beto', 'Caio', 'Duda', 'Edu', 'Fê', 'Gabi', 'Hugo', 'Iris', 'João'];

function estado(fase: FaseSemJuizo, n: number): EstadoSemJuizo {
  const ids = NOMES.slice(0, n).map((_, i) => `j${i + 1}`);
  const T = Date.now();
  let e = novoSemJuizo(ids, { provas: fase === 'provas' ? 'juri' : 'aleatorias', acusador: 'j1', reu: 'j2', juiz: 'j3' }, T, conteudoSemJuizo());
  const dono = () => (ladoDaVez(e) === 'reu' ? e.reu : e.acusador);
  const faz = (a: AcaoSemJuizo) => (e = reduzSemJuizo(e, a, T));
  const alvo = fase === 'desempate' ? 'juri' : fase;
  for (let k = 0; k < 400 && e.fase !== alvo; k++) {
    if (e.fase === 'escolher') faz({ tipo: 'sj_jogar', id: dono(), prova: e.maos[dono()][0].id, liga: e.mesa.length ? Math.max(0, e.mesa.length - 2) : null });
    else if (e.fase === 'explicar' && e.mesa.length === 4 && fase.startsWith('objecao')) faz({ tipo: 'sj_objecao', id: e.acusador });
    else if (e.fase === 'objecao' && fase === 'objecao_res') faz({ tipo: 'sj_decidir', id: e.juiz!, aceite: true });
    else if (e.fase === 'explicar' && e.mesa.length === 4 && fase === 'testemunha') faz({ tipo: 'sj_testemunha', id: e.acusador });
    else if (e.fase === 'explicar' && e.mesa.length === 2 && !e.mesa[0].riscada && fase !== 'objecao') {
      // uma objeção aceite mais cedo: a 1.ª prova riscada
      faz({ tipo: 'sj_objecao', id: e.reu });
      e = reduzSemJuizo(e, { tipo: 'sj_decidir', id: e.juiz!, aceite: false }, T);
      e = { ...e, mesa: e.mesa.map((m, i) => (i === 0 ? { ...m, riscada: true } : m)) };
      e = reduzSemJuizo(e, { tipo: 'tick' }, e.terminaEm);
    } else if (aVotar(e).length) aVotar(e).forEach((id, i) => faz({ tipo: 'sj_votar', id, sim: i % 2 === 0 }));
    else e = reduzSemJuizo(e, { tipo: 'tick' }, e.terminaEm);
    if (e.fase === fase && fase === 'explicar' && e.mesa.length < 4) e = reduzSemJuizo(e, { tipo: 'tick' }, e.terminaEm);
  }
  if (fase === 'desempate') e = { ...e, fase: 'desempate', votos: Object.fromEntries(e.juri.map((id, i) => [id, i % 2 === 0])) };
  if (fase === 'explicar' || fase === 'testemunha') e = { ...e, reacoes: [0, 2, 1].map((r, k) => ({ k: k + 1, r })) };
  return { ...e, terminaEm: Date.now() + 18_000 };
}

export function DemoSemJuizo() {
  const p = paramsHash();
  const idioma = p.get('lingua') === 'en' ? 'en' : 'pt-BR';
  usarIdioma(idioma);
  const fase = (p.get('fase') ?? 'caso') as FaseSemJuizo;
  const e = estado(fase, Number(p.get('n') ?? 6));
  const base = novaSala('ABCD', idioma);
  const jogadores = e.participantes.map((id, i) => ({ id, nome: NOMES[i], avatar: i, tag: '', ligado: true, desligadoEm: null, pronto: false }));
  const sala = vistaSala({ ...base, jogadores, vipId: 'j1', semTv: p.get('semtv') === '1', semjuizo: e });
  const v = sala.semjuizo!;
  const papel = p.get('papel') ?? 'acusador';
  const eu = papel === 'reu' ? e.reu : papel === 'juiz' ? (e.juiz ?? 'j1') : papel === 'juri' ? (e.juri[0] ?? 'j1') : e.acusador;
  const nada = () => {};
  return p.get('ecra') === 'tel' ? (
    <TelemovelSemJuizo sala={sala} v={v} agora={Date.now} eu={eu} enviar={nada} privado={privadoSemJuizo(e, eu, { semTv: !!sala.semTv, bot: false })} />
  ) : (
    <TvSemJuizo sala={sala} v={v} fotos={fotosMesa(e)} agora={Date.now} onOutraVez={nada} onMenu={nada} />
  );
}
