import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import type { VistaSala } from '../../core/sala';
import { t } from '../../core/i18n';
import { Avatar } from '../../ui/comuns';
import { avatarDe, nomeDe } from '../5050/tv';
import { useFoto } from '../se-vira/imagens';
import { Cena, Emperucado, Martelo } from './desenhos';
import { objecoesPorGastar, type Caso, type Lado, type Prova, type Txt, type VistaSemJuizo } from './regras';
import './semjuizo.css';

/* Sem Juízo — visual "Monitor de provas" (D3): esquerda vermelha = acusação, direita azul = defesa (info/jogos/sem-juizo.md → Design novo) */

export const txt = (x: Txt, sala: Pick<VistaSala, 'idioma'>): string => (sala.idioma === 'en' ? x.en : x.pt);
export const nomeLado = (l: Lado) => t(l === 'reu' ? 'sjReu' : 'sjAcusador');
/** reações do júri (índice = `r` da ação) */
export const REACOES = ['😂', '😮', '🤔', '👎'];

export interface PropsSemJuizo {
  sala: VistaSala;
  v: VistaSemJuizo;
  agora: () => number;
}

/** letra desenhada: branca com contorno preto */
export function Letra({ children, cls = '' }: { children: ComponentChildren; cls?: string }) {
  return <div class={'sj-letra ' + cls}>{children}</div>;
}

/** a imagem que quem jogou a prova viu: sem nova pesquisa (outra pesquisa podia dar outra imagem) */
function Fixa({ p, url }: { p: Prova; url: string }) {
  const [falhou, setFalhou] = useState(false);
  if (falhou) return <span class="sj-emoji">{p.emoji}</span>;
  return (
    <>
      <img src={url} alt={p.busca} referrerpolicy="no-referrer" onError={() => setFalhou(true)} />
      {url.includes('giphy.com') && <span class="sj-giphy">{t('svPowered')}</span>}
    </>
  );
}

function DaNet({ p }: { p: Prova }) {
  const r = useFoto(p.busca, p.id);
  const [falhou, setFalhou] = useState<string | null>(null);
  if (!r || falhou === r.url) return <span class="sj-emoji">{p.emoji}</span>;
  return (
    <>
      <img src={r.url} alt={p.busca} referrerpolicy="no-referrer" onError={() => setFalhou(r.url)} />
      {r.fonte === 'giphy' && <span class="sj-giphy">{t('svPowered')}</span>}
    </>
  );
}

/** a imagem de uma prova: a da galeria (chega à parte), a da net ou o emoji */
export function FotoProva({ p, fotos }: { p: Prova; fotos: Record<string, string> }) {
  return <span class="sj-foto">{p.foto ? fotos[p.foto] ? <img src={fotos[p.foto]} alt="" /> : <span class="sj-emoji">{p.emoji}</span> : p.url ? <Fixa key={p.url} p={p} url={p.url} /> : <DaNet key={p.id} p={p} />}</span>;
}

/** boneco num círculo branco; `peruca` = de peruca (juiz, acusador, réu); `fala` = anel dourado; `ok` = ✓ */
export function Circ({ sala, id, tam, peruca, fala, ok }: { sala: VistaSala; id: string; tam: number; peruca?: boolean; fala?: boolean; ok?: boolean }) {
  return (
    <span class={'sj-circ' + (fala ? ' fala' : '')} style={{ width: tam, height: tam }}>
      {peruca ? <Emperucado n={avatarDe(sala, id)} tam={Math.round(tam * 0.72)} /> : <Avatar n={avatarDe(sala, id)} tam={Math.round(tam * 0.76)} />}
      {ok && <i class="sj-ok">✓</i>}
    </span>
  );
}

/** saco de provas (miniatura): faixa da cor do lado, "PROVA n", riscada = X */
export function Saco({ p, n, lado, fotos, riscada, on, tocar, pode = true }: { p: Prova; n: number; lado: Lado; fotos: Record<string, string>; riscada?: boolean; on?: boolean; tocar?: () => void; pode?: boolean }) {
  const cls = `sj-saco ${lado}` + (riscada ? ' riscada' : '') + (on ? ' on' : '');
  const dentro = (
    <>
      <span class="sj-saco-foto">
        <FotoProva p={p} fotos={fotos} />
      </span>
      <b>
        {t('sjProva')} {n}
      </b>
    </>
  );
  return tocar ? (
    <button class={cls} disabled={!pode} aria-pressed={on} onClick={tocar}>
      {dentro}
    </button>
  ) : (
    <div class={cls}>{dentro}</div>
  );
}

/** fichas ✋ ✋ 🐔 de um lado (gastas esbatidas) */
export function Poderes({ v, lado }: { v: VistaSemJuizo; lado: Lado }) {
  const obj = objecoesPorGastar(v, lado);
  const fichas: [string, boolean][] = [
    ['✋', obj < 1],
    ['✋', obj < 2],
    ['🐔', v.usados[lado].includes('testemunha')],
  ];
  return (
    <span class="sj-poderes" aria-hidden="true">
      {fichas.map(([e, gasto], i) => (
        <i key={i} class={gasto ? 'gasto' : ''}>
          {e}
        </i>
      ))}
    </span>
  );
}

/** coluna de um lado na TV: boneco de peruca + nome, os sacos de provas e os pontos no fim */
export function Coluna({ sala, v, lado, fotos, fala }: { sala: VistaSala; v: VistaSemJuizo; lado: Lado; fotos: Record<string, string>; fala: boolean }) {
  const id = lado === 'reu' ? v.reu : v.acusador;
  const minhas = v.mesa.map((m, i) => ({ m, i })).filter((x) => x.m.lado === lado);
  const pontos = v.resultado?.pontos[lado] ?? (v.fase === 'fim' ? v.pontos[id] : null);
  return (
    <div class={'sj-col ' + lado}>
      <Circ sala={sala} id={id} tam={130} peruca fala={fala} />
      <Letra cls="sj-col-nome">{nomeDe(sala, id)}</Letra>
      {pontos !== null && pontos !== undefined && <Letra cls="sj-col-pontos">+{pontos}</Letra>}
      <div class="sj-sacos">
        {[0, 1, 2].map((k) => {
          const x = minhas[k];
          return x ? <Saco key={k} p={x.m.prova} n={x.i + 1} lado={lado} fotos={fotos} riscada={x.m.riscada} /> : <span key={k} class="sj-saco vazio" />;
        })}
      </div>
    </div>
  );
}

/** a prova em jogo, grande: orla da cor do lado, etiqueta "Nº n", 🔗 a que liga */
export function ProvaGrande({ v, i, fotos, children }: { v: VistaSemJuizo; i: number; fotos: Record<string, string>; children?: ComponentChildren }) {
  const m = v.mesa[i];
  if (!m) return null;
  return (
    <div class={`sj-grande ${m.lado}` + (m.riscada ? ' riscada' : '')}>
      <FotoProva key={m.prova.id} p={m.prova} fotos={fotos} />
      <span class="sj-etiqueta">Nº {i + 1}</span>
      {m.liga !== null && <span class="sj-liga">🔗 {m.liga + 1}</span>}
      {children}
    </div>
  );
}

/** a folha do caso (desenho + frase); sem desenho quando foi o juiz a escrever */
export function FolhaCaso({ sala, caso }: { sala: VistaSala; caso: Caso }) {
  return (
    <div class="sj-folha">
      {caso.cena.length > 0 ? <Cena cena={caso.cena} /> : <span class="sj-folha-escrito">✍️</span>}
      <p>{txt(caso, sala)}</p>
    </div>
  );
}

/** júri numa cápsula; ✓ = já votou */
export function Juri({ sala, v, tam }: { sala: VistaSala; v: VistaSemJuizo; tam: number }) {
  if (!v.juri.length) return null;
  return (
    <div class="sj-juri" aria-label={t('sjJuri')}>
      {v.juri.map((id) => (
        <Circ key={id} sala={sala} id={id} tam={tam} ok={v.feitos.includes(id)} />
      ))}
    </div>
  );
}

/** reações do júri a subir (cada uma anima uma vez; a chave `k` é nova a cada reação) */
export function Reacoes({ v }: { v: VistaSemJuizo }) {
  return (
    <div class="sj-reacoes" aria-hidden="true">
      {v.reacoes.slice(-6).map((r) => (
        <i key={r.k} style={{ left: `${(r.k * 37) % 90}%` }}>
          {REACOES[r.r]}
        </i>
      ))}
    </div>
  );
}

/** barra de tempo: encolhe (só transform) até ao fim da fase; parada em pausa */
export function Barra({ v, agora }: { v: VistaSemJuizo; agora: () => number }) {
  const resta = v.restante ?? Math.max(0, v.terminaEm - agora());
  return (
    <span class="sj-barra">
      <i key={v.terminaEm} style={{ animationDuration: `${resta}ms`, animationPlayState: v.restante !== null ? 'paused' : 'running' }} />
    </span>
  );
}

/** martelos dos jurados no veredito: tapados com lacre; na revelação, na cor do voto */
export function Votos({ sala, v, tam }: { sala: VistaSala; v: VistaSemJuizo; tam: number }) {
  const r = v.resultado;
  const ids = [...v.juri, ...(r?.desempate && v.juiz ? [v.juiz] : [])];
  return (
    <div class="sj-votos">
      {ids.map((id) => {
        const voto = r && id in r.votos ? r.votos[id] : null;
        return (
          <div key={id} class={'sj-voto-j' + (voto === null ? '' : voto ? ' culpado' : ' inocente')}>
            <Circ sala={sala} id={id} tam={tam} peruca={id === v.juiz} ok={!r && v.feitos.includes(id)} />
            <Martelo tam={Math.round(tam * 0.7)} tapado={!r} cor={voto === null ? undefined : voto ? '#e0413f' : '#2f6fde'} />
          </div>
        );
      })}
    </div>
  );
}

/** quem fala agora: o lado da última prova (escolher: o próximo) */
export const ladoAgora = (v: VistaSemJuizo): Lado => ((v.fase === 'escolher' ? v.mesa.length : v.mesa.length - 1) % 2 === 0 ? 'acusador' : 'reu');

/** a frase grande do que se está a passar (TV e telemóveis sem TV) */
export function narrar(sala: VistaSala, v: VistaSemJuizo): string {
  const vez = nomeDe(sala, ladoAgora(v) === 'reu' ? v.reu : v.acusador);
  const juiz = nomeDe(sala, v.juiz ?? '');
  const objetor = v.objecao ? nomeDe(sala, v.objecao.quem === 'reu' ? v.reu : v.acusador) : '';
  switch (v.fase) {
    case 'caso':
      return '🔨 ' + t('sjAprovaCaso', { nome: juiz });
    case 'provas':
      return t('sjJuriDa');
    case 'escolher':
      return t('sjEscolhendo', { nome: vez });
    case 'explicar':
      return '🗣️ ' + t('sjExplica', { nome: vez });
    case 'objecao':
      return '🔨 ' + t('sjObjeta', { nome: objetor, juiz });
    case 'objecao_res':
      return v.objecao?.aceite ? '✅ ' + t('sjAceiteTv') : '❌ ' + t('sjRecusadaTv');
    case 'testemunha':
      return '🐔 ' + t('sjTestemunhaE', { nome: nomeDe(sala, v.testemunha?.id ?? ''), lado: nomeDe(sala, v.testemunha?.quem === 'reu' ? v.reu : v.acusador) });
    case 'juri':
      return '🔨 ' + t('sjJuriVota');
    case 'desempate':
      return '⚖️ ' + t('sjDesempate', { nome: juiz });
    case 'revelar':
      return t('sjVence', { nome: nomeDe(sala, v.resultado?.culpado ? v.acusador : v.reu) });
    default:
      return '';
  }
}

/** carimbo do veredito: CULPADO vermelho (ganha a acusação), INOCENTE azul (ganha a defesa) */
export function Carimbo({ culpado }: { culpado: boolean }) {
  return <div class={'sj-carimbo ' + (culpado ? 'culpado' : 'inocente')}>{t(culpado ? 'sjCulpado' : 'sjInocente')}</div>;
}

/** imagem dos ecrãs de espera do telemóvel: o selo do tribunal */
export function Selo({ children }: { children?: ComponentChildren }) {
  return (
    <div class="sj-selo">
      <span aria-hidden="true">⚖️</span>
      {children}
    </div>
  );
}
