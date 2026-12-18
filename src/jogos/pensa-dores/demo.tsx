import { paramsHash } from '../../core/ids';
import { usarIdioma } from '../../core/i18n';
import type { VistaSala } from '../../core/sala';
import { perguntasPensa } from './conteudo';
import { novoPensa, reduzPensa, vistaPensa, votaveis, type AcaoPensa, type EstadoPensa } from './regras';
import { TelemovelPensa } from './telemovel';
import { TvPensa } from './tv';

/** só em dev: `#/demo-pensa?fase=escrever|votar|revelar|fim&ecra=tv|tel&n=4..16` (para as capturas) */
const TODOS = ['Ana', 'Beto', 'Caio', 'Duda', 'Edu', 'Fê', 'Gil', 'Hugo', 'Iris', 'Joca', 'Kika', 'Lia', 'Malu', 'Nico', 'Olga', 'Pipo'];
const NOMES = TODOS.slice(0, Math.max(4, Math.min(16, Number(paramsHash().get('n')) || 6)));
const RESP = ['Sr. Abraço', 'Fofinho', 'Pudim', 'Bolinha de Sabão', 'Docinho', 'Princesa Raivosa'];

function estado(fase: string): EstadoPensa {
  const ids = NOMES.map((_, i) => `j${i + 1}`);
  const T = Date.now();
  let e = novoPensa(ids, {}, T, perguntasPensa());
  const ap = (a: AcaoPensa[]) => (e = a.reduce((s, x) => reduzPensa(s, x, T), e));
  const Q = [0, 1, 2];
  if (fase === 'escrever') return ap([{ tipo: 'responder', id: 'j2', q: 0, texto: 'x' }, ...Q.map((q) => ({ tipo: 'responder' as const, id: 'j3', q, texto: 'x' }))]);
  const responder = () => ap(ids.flatMap((id, k) => Q.map((q) => ({ tipo: 'responder' as const, id, q, texto: RESP[(k + q) % RESP.length] }))));
  // cada um vota no 1.º outro (o 3.º de cada trio no 2.º): há vencedores e empates
  const votar = (quem = ids) =>
    ap(
      quem.flatMap((id, k) =>
        votaveis(e, id).map((q) => {
          const outros = e.ordem[q].filter((a) => a !== id);
          return { tipo: 'votar' as const, id, q, autor: outros[k % 3 === 2 ? 1 : 0] };
        }),
      ),
    );
  responder();
  if (fase === 'votar') return (votar(['j2', 'j3']), e);
  votar();
  if (fase === 'revelar') return e;
  while (e.fase !== 'fim') {
    e = reduzPensa(e, { tipo: 'tick' }, e.terminaEm);
    if (e.fase === 'escrever') responder();
    if (e.fase === 'votar') votar();
  }
  return e;
}

export function DemoPensa() {
  const p = paramsHash();
  const fase = p.get('fase') ?? 'escrever';
  usarIdioma('pt-BR');
  const e = { ...estado(fase), terminaEm: Date.now() + 42_000 };
  const sala: VistaSala = {
    codigo: 'ABCD',
    idioma: 'pt-BR',
    jogadores: NOMES.map((nome, i) => ({ id: `j${i + 1}`, nome, avatar: i * 3, ligado: true, desligadoEm: null, pronto: false })),
    vipId: 'j1',
    def: { rondas: 3, escrever: 60, votar: 15, mostrarVotos: true, temas: [] },
    jogo: null,
    defPensa: e.def,
    pensa: null,
    semTv: false,
    tutorial: null,
    aliases: {},
  };
  const v = vistaPensa(e, (id) => 'tag-' + id);
  const nada = () => {};
  // o Edge headless não desce abaixo de 500 px: o zoom simula um ecrã de 412 px
  const z = Number(p.get('zoom') ?? 1);
  if (z !== 1) (document.documentElement.style as unknown as { zoom: string }).zoom = String(z);
  return p.get('ecra') === 'tel' ? (
    <TelemovelPensa sala={sala} v={v} agora={Date.now} eu="j1" tag="tag-j1" enviar={nada} />
  ) : (
    <TvPensa sala={sala} v={v} agora={Date.now} onOutraVez={nada} onMenu={nada} />
  );
}
