import { useMemo, useState } from 'preact/hooks';
import { usarIdioma } from '../core/i18n';
import { paramsHash } from '../core/ids';
import { LISTA, jogoEmCurso } from '../core/registo';
import { minhaMarca, novaSala, privadoSala, reduzSala, vistaSala, type AcaoSala, type EstadoSala } from '../core/sala';
import { COM_ECRAS, emCurso } from '../jogos/ecras';
import { Icone } from '../ui/icones';
import { exercitosProntos } from '../jogos/duelo-rabiscos/criaturas';
import type { EstadoDuelo } from '../jogos/duelo-rabiscos/regras';
import { VETO_DESDE, alvosPoder, elegiveis, type EstadoMaquinas } from '../jogos/revolucao-maquinas/regras';
import { podeInterromper, type EstadoSemJuizo } from '../jogos/semjuizo/regras';
import { extrasRei, telsRei, type ExtraFoto } from '../jogos/rei-dragao/montra';

/**
 * Só em dev: `#/montra?jogo=pensa&n=6&semtv=0`. Joga o jogo sozinho com bots (o mesmo motor de src/core/ia.test.ts)
 * e guarda cada fase (entrada e fim, até 2 vezes cada); mostra a TV e 3 telemóveis (o líder parado + 2 bots).
 * Fases que os bots sozinhos não alcançam (Máquinas "veto", Sem Juízo "provas"/"objecao"/"testemunha"/"juri" (saem com n ≥ 4), Ragerob "montar", Duelo "lobo"): ver `VOLTAS`.
 * Para ver os ecrãs todos sem jogar e sem gastar tokens: o utilizador abre e navega sozinho.
 */
interface Foto {
  rotulo: string;
  s: EstadoSala;
  t: number;
}

const TAGS: Record<string, string> = { eu: 'te' };

/**
 * Uma volta da simulação com o que os bots não fazem: opções do jogo (`def`), `humanos` parados além do líder
 * (h-1, h-2…: juiz e júri do Sem Juízo só podem ser humanos) e a jogada `acao` que um humano faria (com o `id` de quem a faz).
 */
interface Volta {
  def?: object;
  humanos?: number;
  acao?: (g: never) => object | null;
}

/** as voltas de cada jogo: a 1.ª é a normal; as seguintes só juntam as fases que ainda não saíram */
const VOLTAS: Record<string, Volta[]> = {
  // "montar" só existe no modo Pilotos
  ragerob: [{}, { def: { modo: 'pilotos' } }],
  // até às 4 Sabotagens o governo fica com elas (o Comandante deita fora Reparações, o Piloto escolhe Sabotagens); depois o Piloto propõe o veto
  maquinas: [
    {
      acao: (g: EstadoMaquinas) => {
        const cedo = g.sabotagens < VETO_DESDE;
        if (cedo && g.fase === 'comandante' && g.comandante && g.mao.includes('R')) return { tipo: 'rm_descartar', id: g.comandante, i: g.mao.indexOf('R') };
        if (cedo && g.fase === 'piloto' && g.piloto && g.mao.includes('S')) return { tipo: 'rm_escolher', id: g.piloto, i: g.mao.indexOf('S') };
        // depois das 4, a IA eleita Piloto acabava o jogo antes do veto: o Comandante nomeia outro
        const outro = !cedo && g.fase === 'nomear' && g.comandante ? elegiveis(g).find((id) => g.papeis[id] !== 'ia') : undefined;
        if (outro) return { tipo: 'rm_piloto', id: g.comandante, alvo: outro };
        // e o poder nunca apanha a IA (ejetá-la também acabava o jogo)
        const alvo = g.fase === 'poder' && g.poder !== 'espiar' && g.comandante ? alvosPoder(g).find((id) => g.papeis[id] !== 'ia') : undefined;
        if (alvo) return { tipo: 'rm_poder', id: g.comandante, alvo };
        return !cedo && g.fase === 'piloto' && g.piloto && !g.vetoRecusado ? { tipo: 'rm_vetar', id: g.piloto } : null;
      },
    },
  ],
  // o Lobo só sai no 3.º exército pronto
  duelo: [
    {
      acao: (g: EstadoDuelo) => {
        const bot = g.fase === 'exercito' ? g.participantes.find((id) => id !== 'eu' && !g.magos[id].exercito) : undefined;
        return bot ? { tipo: 'dr_exercito', id: bot, exercito: exercitosProntos(g.def.tinta)[2] } : null;
      },
    },
  ],
  // júri humano (h-2…) e o júri escolhe as provas; o líder acusa e usa a Objeção e a Testemunha; o juiz (h-1) aceita a objeção
  semjuizo: [
    {
      humanos: 2,
      def: { provas: 'juri', acusador: 'eu', reu: 'bot-1', juiz: 'h-1' },
      acao: (g: EstadoSemJuizo) =>
        g.fase === 'objecao' && g.juiz
          ? { tipo: 'sj_decidir', id: g.juiz, aceite: true }
          : !g.usados.acusador.includes('objecao') && podeInterromper(g, 'acusador', 'objecao')
            ? { tipo: 'sj_objecao', id: g.acusador }
            : podeInterromper(g, 'acusador', 'testemunha')
              ? { tipo: 'sj_testemunha', id: g.acusador }
              : null,
    },
  ],
};

/** todas as fases do jogo: as voltas de `VOLTAS` umas a seguir às outras (as seguintes só com fases novas) */
export function simularTudo(jogo: string, n: number, semTv: boolean): Foto[] {
  const [v1 = {}, ...mais] = VOLTAS[jogo] ?? [];
  const fotos = simular(jogo, n, semTv, v1);
  const fase = (f: Foto) => jogoEmCurso(f.s)?.g.fase ?? '';
  for (const v of mais) {
    const vistas = new Set(fotos.map(fase));
    fotos.push(...simular(jogo, n, semTv, v).filter((f) => !vistas.has(fase(f))));
  }
  // fotos que os bots não tiram (a partir da 1.ª foto da fase): Rei → batata, votação, reféns
  const extras = EXTRAS[jogo];
  const i = extras ? fotos.findIndex((f) => extras(jogoEmCurso(f.s)?.g as never).length) : -1;
  if (extras && i >= 0) {
    const base = fotos[i];
    const novas = extras(jogoEmCurso(base.s)?.g as never).map((x) => {
      const fim = (jogoEmCurso(base.s)?.g as { terminaEm?: number }).terminaEm ?? base.t;
      const t = x.antesDoFim != null ? fim + x.antesDoFim : base.t;
      const s = x.acoes.reduce((s: EstadoSala, a) => reduzSala(s, { tipo: 'jogo', acao: a } as AcaoSala, t), base.s);
      return { rotulo: x.rotulo, s, t };
    });
    fotos.splice(i + 1, 0, ...novas);
  }
  return fotos;
}

/** por jogo: fotos a mais (`extras`) e que telemóveis mostrar (`tels`; por defeito o líder parado + 2) */
const EXTRAS: Record<string, (g: never) => ExtraFoto[]> = { rei: extrasRei };
const TELS: Record<string, (g: never) => string[]> = { rei: telsRei };

export function simular(jogo: string, n: number, semTv: boolean, volta: Volta = {}): Foto[] {
  const r = (s: EstadoSala, a: AcaoSala, t: number) => reduzSala(s, a, t);
  let s = r(novaSala('ABCD', 'pt-BR'), { tipo: 'entrar', id: 'eu', nome: 'Eu', avatar: 0, tag: 'te' }, 100);
  // fica sempre pelo menos 1 bot
  const humanos = Math.max(0, Math.min(volta.humanos ?? 0, n - 2));
  for (let i = 1; i <= humanos; i++) {
    TAGS[`h-${i}`] = `th${i}`;
    s = r(s, { tipo: 'entrar', id: `h-${i}`, nome: `Humano ${i}`, avatar: 20 + i, tag: `th${i}` }, 100);
  }
  for (let i = 1; i < n - humanos; i++) {
    TAGS[`bot-${i}`] = `tb${i}`;
    s = r(s, { tipo: 'bot_add', id: 'eu', bot: `bot-${i}`, tag: `tb${i}` }, 100);
  }
  const def = LISTA.find((j) => j.id === jogo)?.definir;
  if (volta.def && def) s = r(s, { tipo: def, id: 'eu', def: volta.def } as AcaoSala, 100);
  if (semTv) s = { ...s, semTv: true };
  s = r(s, { tipo: 'comecar', id: 'eu', jogo } as AcaoSala, 1000);
  const fotos: Foto[] = [];
  const vezes: Record<string, number> = {};
  let chave = '';
  let ultimo: Foto | null = null;
  const nome = (s: EstadoSala) => {
    const g = jogoEmCurso(s)?.g as { fase: string; ronda?: number; atual?: number } | undefined;
    if (!g) return '';
    return [g.fase, g.ronda != null ? `ronda ${g.ronda}` : '', g.atual != null ? `#${g.atual + 1}` : ''].filter(Boolean).join(' · ');
  };
  const guardar = (f: Foto | null, fim: boolean) => {
    if (!f) return;
    const fase = (jogoEmCurso(f.s)?.g.fase ?? '') + (fim ? '/fim' : '');
    vezes[fase] = (vezes[fase] ?? 0) + 1;
    if (vezes[fase] <= 2 || fase.startsWith('fim')) fotos.push({ ...f, rotulo: f.rotulo + (fim ? ' (fim)' : '') });
  };
  /** guarda a fase em que o estado está agora (se mudou) */
  const ver = (t: number) => {
    const k = nome(s);
    if (!k) return;
    if (k !== chave) {
      if (ultimo && ultimo.s !== fotos[fotos.length - 1]?.s) guardar(ultimo, true);
      chave = k;
      guardar({ rotulo: k, s, t }, false);
    }
    ultimo = { rotulo: k, s, t };
  };
  ver(1000); // a 1.ª fase (antes de o líder fazer o que só ele faz): "ir", "carta", "equipas"…
  // o que só o líder humano faz (como em ia.test.ts); cada passo guarda a fase em que fica
  const lider = (a: object) => {
    s = r(s, { tipo: 'jogo', acao: { ...a, id: 'eu' } } as AcaoSala, 1000);
    ver(1000);
  };
  if (jogo === 'wifi') lider({ tipo: 'fechar_equipas' });
  if (jogo === 'rei') for (let k = 0; k < 2; k++) lider({ tipo: 'rd_avancar' });
  if (jogo === 'maquinas') lider({ tipo: 'rm_vi' });
  if (jogo === 'mona') lider({ tipo: 'ml_desenho', tracos: [{ c: 0, g: 0, p: [1, 1, 5, 5] }] });

  for (let t = 1000; t < 5_400_000; t += 250) {
    s = r(s, { tipo: 'tick' }, t);
    ver(t);
    const g = jogoEmCurso(s)?.g;
    const a = g && volta.acao?.(g as never);
    if (a) {
      s = r(s, { tipo: 'jogo', acao: a } as AcaoSala, t);
      ver(t);
    }
    if (jogoEmCurso(s)?.g.fase === 'fim') break;
  }
  return fotos;
}

const nada = () => {};

/** nº de jogadores que mostra TODAS as fases do jogo (com poucos, os papéis extra não saem: Rei → Vidente/Caçador na "aposta"; Pirata → "artilheiro"/"disparo") */
const N_VER: Record<string, number> = { rei: 24, pirata: 12 };
const nDe = (jogo: string) => N_VER[jogo] ?? 6;

export function Montra() {
  usarIdioma('pt-BR');
  const p = paramsHash();
  const [jogo, setJogo] = useState(p.get('jogo') ?? 'pensa');
  const def = LISTA.find((j) => j.id === jogo);
  const [n, setN] = useState(Number(p.get('n')) || nDe(p.get('jogo') ?? 'pensa'));
  const [semTv, setSemTv] = useState(p.get('semtv') === '1');
  const [i, setI] = useState(0);
  const [k, setK] = useState(0.45);
  const nn = Math.max(def?.min ?? 3, Math.min(def?.max ?? 16, n));
  const fotos = useMemo(() => {
    try {
      return simularTudo(jogo, nn, semTv);
    } catch (e) {
      console.error(e);
      return [];
    }
  }, [jogo, nn, semTv]);
  const f = fotos[Math.min(i, fotos.length - 1)];
  const ecras = COM_ECRAS.find((j) => j.id === jogo)?.e;

  const barra = (
    <div class="montra-barra">
      <select value={jogo} onChange={(e) => (setJogo(e.currentTarget.value), setN(nDe(e.currentTarget.value)), setI(0))}>
        {LISTA.map((j) => (
          <option key={j.id} value={j.id}>
            {j.id}
          </option>
        ))}
      </select>
      <label>
        <Icone n="pessoas" tam="1.3em" /> <input type="number" min={def?.min} max={def?.max ?? 16} value={nn} onChange={(e) => (setN(Number(e.currentTarget.value)), setI(0))} style={{ width: 60 }} />
      </label>
      <label>
        <input type="checkbox" checked={semTv} onChange={(e) => (setSemTv(e.currentTarget.checked), setI(0))} /> sem TV
      </label>
      <label>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-label="zoom">
          <circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" stroke-width="2.6" />
          <path d="M15 15 L21 21" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" />
        </svg>{' '}
        <input type="range" min={0.25} max={1} step={0.05} value={k} onInput={(e) => setK(Number(e.currentTarget.value))} />
      </label>
      <button onClick={() => setI(Math.max(0, i - 1))}>&lt;</button>
      <button onClick={() => setI(Math.min(fotos.length - 1, i + 1))}>&gt;</button>
      <span>
        {fotos.length ? i + 1 : 0}/{fotos.length}
      </span>
    </div>
  );

  if (!f || !ecras) return <div class="montra">{barra}<p>Sem fases (ver a consola).</p></div>;
  const vista = vistaSala(f.s);
  const v = emCurso(vista)?.g;
  const g = jogoEmCurso(f.s)?.g;
  const agora = () => f.t;
  // o líder e mais 2 (os humanos parados primeiro: juiz e jurado no Sem Juízo)
  const ids = (g && TELS[jogo]?.(g as never)) || ['eu', ...f.s.jogadores.filter((j) => j.id !== 'eu').slice(0, 2).map((j) => j.id)];
  const kTel = Math.min(1, k * 1.6);

  return (
    <div class="montra">
      {barra}
      <div class="montra-fases">
        {fotos.map((x, j) => (
          <button key={j} class={j === i ? 'foco' : ''} onClick={() => setI(j)}>
            {x.rotulo}
          </button>
        ))}
      </div>
      <div class="montra-ecras" key={`${jogo}-${nn}-${semTv}-${i}`}>
        {!semTv && (
          <figure style={{ width: 1920 * k, height: 1080 * k }}>
            <div class="montra-tv" style={{ transform: `scale(${k})` }}>
              {ecras.tv({ g, v, sala: vista, agora, selFim: 0, onOutraVez: nada, onMenu: nada, acao: nada })}
              <div class="rodape-codigo tv">{vista.codigo}</div>
            </div>
            <figcaption>TV</figcaption>
          </figure>
        )}
        {ids.map((id) => (
          <figure key={id} style={{ width: 412 * kTel, height: 915 * kTel }}>
            <div class="montra-tel" style={{ transform: `scale(${kTel})` }}>
              <div class="tel-jogo">{ecras.telemovel({ v, sala: vista, agora, eu: id, marca: () => minhaMarca(vista, TAGS[id] ?? ''), privado: privadoSala(f.s, id), enviar: nada })}</div>
              <div class="rodape-codigo">{vista.codigo}</div>
            </div>
            <figcaption>{id === 'eu' ? 'líder (parado)' : id}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
