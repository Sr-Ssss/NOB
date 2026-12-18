import { paramsHash } from '../../core/ids';
import { usarIdioma } from '../../core/i18n';
import type { VistaSala } from '../../core/sala';
import { palavrasWifi } from './conteudo';
import { alvoDe, ativa, criptografo, novoWifi, privadoWifi, reduzWifi, respondentesDe, vistaWifi as vista, type AcaoWifi, type EstadoWifi, type Lado } from './regras';
import { TelemovelWifi } from './telemovel';
import { TvWifi } from './tv';

/** só em dev: `#/demo-wifi?fase=palavras|cripto|resposta|revelar|fim&ecra=tv|tel` (para as capturas) */
const NOMES = ['Ana', 'Beto', 'Caio', 'Duda', 'Edu', 'Fê'];
const PISTAS = [
  ['milho', 'listras', 'pulo'],
  ['cinema', 'pescoço', 'grade'],
  ['manteiga', 'savana', 'canguru'],
  ['estouro', 'alto', 'mancha'],
];

const nomes = (n: number) => Array.from({ length: n }, (_, i) => NOMES[i] ?? `Jog ${i + 1}`);

/** fases: palavras | afastar | cripto | resposta (Laranjas a roubar) | descodificar (Azuis) | revelar | fim */
function estado(fase: string, n: number): EstadoWifi {
  const ids = nomes(n).map((_, i) => `j${i + 1}`);
  const T = 1_700_000_000_000;
  let e = novoWifi(ids, {}, T, palavrasWifi());
  const ap = (a: AcaoWifi[]) => (e = a.reduce((s, x) => reduzWifi(s, x, T), e));
  if (fase === 'palavras') return ap([{ tipo: 'trocar', id: e.equipas.b[0], i: 1 }, { tipo: 'prontas', id: e.equipas.p[0] }]);
  ap(ids.map((id) => ({ tipo: 'prontas' as const, id })));
  /** a equipa l responde (às pistas de alvoDe): certo ou trocado */
  const responder = (l: Lado, certo: boolean, confirmar = true) => {
    const c = e.codigos[alvoDe(e, l)];
    const nums = certo ? c : [c[1], c[0], c[2]];
    const r = respondentesDe(e, l);
    ap(nums.map((num, linha) => ({ tipo: 'resposta' as const, id: r[0], linha, num })));
    if (confirmar) ap(r.map((id) => ({ tipo: 'confirmar' as const, id })));
  };
  const afastar = () => ap((['b', 'p'] as Lado[]).map((l) => ({ tipo: 'prontas' as const, id: criptografo(e, l) })));
  const pistas = (k: number) => ap((['b', 'p'] as Lado[]).map((l, i) => ({ tipo: 'pistas' as const, id: criptografo(e, l), pistas: PISTAS[(k + i) % PISTAS.length] })));
  /** responde até ao fim da ronda (quem rouba erra sempre); `parar` = fica na 1.ª vez que a condição se cumpre */
  const jogar = (falhar?: Lado, parar?: () => boolean) => {
    while (e.fase === 'responder' || e.fase === 'revelar') {
      if (parar?.()) return;
      if (e.fase === 'responder') for (const l of ['b', 'p'] as Lado[]) if (ativa(e, l)) responder(l, e.ronda < 2 || l === e.turno ? falhar !== l : false);
      if (parar?.()) return;
      if (e.fase === 'responder' || e.fase === 'revelar') e = reduzWifi(e, { tipo: 'tick' }, e.terminaEm);
    }
  };
  afastar();
  pistas(0);
  jogar();
  if (fase === 'afastar') return e;
  afastar();
  pistas(1);
  jogar('p');
  if (fase === 'cripto') return (afastar(), e);
  afastar();
  pistas(2);
  if (fase === 'resposta') {
    // os Laranjas roubam as pistas dos Azuis, a meio: 2 linhas escolhidas
    const r = respondentesDe(e, 'p');
    const c = e.codigos.b;
    ap([{ tipo: 'resposta', id: r[0], linha: 0, num: c[0] }, { tipo: 'resposta', id: r[0], linha: 1, num: c[1] === 4 ? 2 : 4 }]);
    return e;
  }
  if (fase === 'descodificar') return (jogar(undefined, () => e.fase === 'responder' && !e.roubo), e);
  if (fase === 'revelar') return (jogar(undefined, () => e.fase === 'revelar'), e);
  jogar('p');
  return e;
}

export function DemoWifi() {
  const p = paramsHash();
  const fase = p.get('fase') ?? 'cripto';
  const n = Math.min(16, Math.max(4, Number(p.get('n') ?? 6) || 6));
  usarIdioma('pt-BR');
  const e = { ...estado(fase, n), terminaEm: Date.now() + 42_000 };
  return <Demo e={e} sala={salaDemo(p.get('semtv') === '1', n)} ecra={p.get('ecra') ?? 'tv'} quem={p.get('eu')} zoom={Number(p.get('zoom') ?? 1)} fase={fase} />;
}

/** ecrã real do jogo numa fase (para os slides do tutorial) */
export function EcraWifi({ fase, ecra }: { fase: string; ecra: 'tv' | 'tel' }) {
  const e = { ...estado(fase, 6), terminaEm: Date.now() + 42_000 };
  return <Demo e={e} sala={salaDemo(false, 6)} ecra={ecra} quem={null} zoom={1} fase={fase} />;
}

function salaDemo(semTv: boolean, n: number): VistaSala {
  return {
    codigo: 'ABCD',
    idioma: 'pt-BR',
    jogadores: nomes(n).map((nome, i) => ({ id: `j${i + 1}`, nome, avatar: i * 3, ligado: true, desligadoEm: null, pronto: false })),
    vipId: 'j1',
    def: { rondas: 3, escrever: 60, votar: 15, mostrarVotos: true, temas: [] },
    jogo: null,
    defPensa: { rondas: 2, final: true, escrever: 90, votar: 15, mostrarVotos: true },
    pensa: null,
    semTv,
    tutorial: null,
    aliases: {},
  };
}

function Demo({ e, sala, ecra, quem, zoom, fase }: { e: EstadoWifi; sala: VistaSala; ecra: string; quem: string | null; zoom: number; fase: string }) {
  const v = vista(e);
  const nada = () => {};
  // o Edge headless não desce abaixo de 500 px: o zoom simula um ecrã de 412 px
  if (zoom !== 1) (document.documentElement.style as unknown as { zoom: string }).zoom = String(zoom);
  // por omissão, mostra quem interessa à fase: o Criptógrafo dos Brancos ou quem interceta
  const eu = quem ?? (fase === 'cripto' || fase === 'afastar' ? criptografo(e, 'b') : fase === 'resposta' ? respondentesDe(e, 'p')[0] : fase === 'descodificar' ? respondentesDe(e, 'b')[0] : e.equipas.b[0]);
  return ecra === 'tel' ? <TelemovelWifi sala={sala} v={v} agora={Date.now} eu={eu} privado={privadoWifi(e, eu)} enviar={nada} /> : <TvWifi sala={sala} v={v} agora={Date.now} onOutraVez={nada} onMenu={nada} />;
}
