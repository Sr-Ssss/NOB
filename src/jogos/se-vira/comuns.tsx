import { Fragment } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import type { VistaSala } from '../../core/sala';
import { t } from '../../core/i18n';
import { Avatar, Temporizador } from '../../ui/comuns';
import { PodioEscada } from '../../ui/podio';
import { avatarDe, nomeDe } from '../5050/tv';
import { creditoDe, preCarregar, useFoto } from './imagens';
import { Icone, eIcone } from './icones';
import type { Slide, Txt, Visual, VistaSevira } from './regras';
import './sevira.css';

export const txt = (x: Txt | undefined, sala: Pick<VistaSala, 'idioma'>): string => (x ? (sala.idioma === 'en' ? x.en : x.pt) : '');

const CORES = ['#3E63DD', '#E5484D', '#30A46C', '#F0A830'];

/** de onde vem a imagem (GIPHY / Pixabay), no canto */
function Selo({ url }: { url: string }) {
  const c = creditoDe(url);
  return c ? <span class="sv-giphy">{t(c)}</span> : null;
}

function Foto({ url, aoFalhar }: { url: string; aoFalhar?: () => void }) {
  return (
    <div class="sv-foto">
      {url ? <img src={url} alt="" referrerpolicy="no-referrer" onError={aoFalhar} /> : <span class="sv-sem">{t('svSemImagem')}</span>}
      <Selo url={url} />
    </div>
  );
}

function FotoGerada({ busca, desenho, chave }: { busca: string; desenho: string; chave: string }) {
  const r = useFoto(busca, chave);
  // a imagem que não carrega também cai no desenho
  const [falhou, setFalhou] = useState<string | null>(null);
  if (r && falhou !== r.url) return <Foto url={r.url} aoFalhar={() => setFalhou(r.url)} />;
  // ainda a procurar: moldura vazia (o desenho só se não houver imagem; antes aparecia o desenho e depois o GIF)
  if (r === undefined) return <div class="sv-foto" />;
  return <div class="sv-foto sv-emoji">{eIcone(desenho) && <Icone n={desenho} />}</div>;
}

/** a imagem do slide: a do jogador (galeria chega só à TV, em `imagem`) ou a automática */
function ImagemSlide({ v, imagem, chave }: { v: Visual; imagem?: string | null; chave: string }) {
  if (v.tipo === 'auto') return <FotoGerada key={chave} busca={v.busca} desenho={v.desenho} chave={chave} />;
  return <Foto url={v.img.tipo === 'galeria' ? imagem ?? '' : v.img.url} />;
}

function Grafico({ s, sala }: { s: Extract<Slide, { tipo: 'grafico' }>; sala: VistaSala }) {
  const max = Math.max(...s.valores);
  const nomes = ['Q1', 'Q2', 'Q3', 'Q4'];
  if (s.forma === 'pizza') {
    const total = s.valores.reduce((a, b) => a + b, 0);
    let acc = 0;
    const fatias = s.valores.map((v, i) => {
      const de = (acc / total) * 360;
      acc += v;
      return `${CORES[i]} ${de}deg ${(acc / total) * 360}deg`;
    });
    return (
      <div class="sv-grafico">
        <h2>{txt(s.rotulo, sala)}</h2>
        <div class="sv-pizza-linha">
          <div class="sv-pizza" style={{ background: `conic-gradient(${fatias.join(',')})` }} />
          <ul class="sv-legenda">
            {s.valores.map((v, i) => (
              <li key={i}>
                <i style={{ background: CORES[i] }} /> {nomes[i]} · {Math.round((v / total) * 100)}%
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }
  return (
    <div class="sv-grafico">
      <h2>{txt(s.rotulo, sala)}</h2>
      <div class="sv-barras">
        {s.valores.map((v, i) => (
          <div key={i} class="sv-barra">
            <b>{v}</b>
            <div style={{ height: `${(v / max) * 100}%`, background: v === max ? CORES[1] : '#26215C' }} />
            <span>{nomes[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** mão levantada (desenho; nada de emojis) */
export function Mao() {
  return (
    <svg class="sv-mao" viewBox="0 0 40 48" aria-hidden="true">
      <path
        d="M10 26 V9 a3 3 0 0 1 6 0 V22 V5 a3 3 0 0 1 6 0 V22 V7 a3 3 0 0 1 6 0 V23 V12 a3 3 0 0 1 6 0 V30 c0 9 -6 15 -14 15 c-6 0 -9 -3 -12 -8 l-6 -9 a3 3 0 0 1 5 -3 z"
        fill="#ffd9a8"
        stroke="#000"
        stroke-width="2.5"
        stroke-linejoin="round"
      />
    </svg>
  );
}

/** boneco + nome (+ texto por baixo) dentro do slide: tamanho pelo CSS (`.sv-pessoa`) */
function Pessoa({ sala, id, sub, mao }: { sala: VistaSala; id: string; sub?: string; mao?: boolean }) {
  return (
    <div class="sv-pessoa">
      <span class="sv-pessoa-rosto">
        <Circulo sala={sala} id={id} tam={100} />
        {mao && <Mao />}
      </span>
      <b>{nomeDe(sala, id)}</b>
      {sub && <span>{sub}</span>}
    </div>
  );
}

/** os slides sem imagem (só texto/desenho) e os de imagem sem texto */
function CorpoNovo({ sala, s, imagem, chave, maos }: { sala: VistaSala; s: Slide; imagem?: string | null; chave: string; maos: string[] }) {
  switch (s.tipo) {
    case 'imagem':
      return (
        <div class="sv-slide-corpo">
          <ImagemSlide v={s.visual} imagem={imagem} chave={chave} />
        </div>
      );
    case 'antesdepois':
      return (
        <div class="sv-slide-corpo sv-ad">
          <div>
            <ImagemSlide v={s.visual} imagem={imagem} chave={chave} />
            <span>{t('svAntes')}</span>
          </div>
          <div>
            <ImagemSlide v={s.depois} chave={chave + ':d'} />
            <span>{t('svDepois')}</span>
          </div>
        </div>
      );
    case 'numero':
      return (
        <div class="sv-slide-corpo sv-centro sv-num">
          <b>
            {s.valor}
            {s.unidade}
          </b>
          <span>{txt(s.rotulo, sala)}</span>
        </div>
      );
    case 'tempo':
      return (
        <div class="sv-slide-corpo sv-centro">
          <ol class="sv-tempo">
            {s.quando.map((q, i) => (
              <li key={q.id}>
                <b>{txt(q, sala)}</b>
                <span>{txt(s.textos[i], sala)}</span>
              </li>
            ))}
          </ol>
        </div>
      );
    case 'equipa':
      return (
        <div class="sv-slide-corpo sv-centro">
          <h2 class="sv-sub">{t('svEquipa')}</h2>
          <div class="sv-gente">
            {s.membros.map((id, i) => (
              <Pessoa key={id} sala={sala} id={id} sub={txt(s.cargos[i], sala)} />
            ))}
          </div>
        </div>
      );
    case 'fluxo':
      return (
        <div class="sv-slide-corpo sv-centro">
          <div class="sv-fluxo">
            {s.caixas.map((c, i) => (
              <Fragment key={c.id}>
                {i > 0 && <i aria-hidden="true">→</i>}
                <span>{txt(c, sala)}</span>
              </Fragment>
            ))}
          </div>
        </div>
      );
    case 'pergunta':
      return (
        <div class="sv-slide-corpo sv-centro sv-perg">
          <h2>{txt(s.texto, sala)}</h2>
          <p class="sv-maos-n">
            <Mao /> {t('svMaos', { n: maos.length })}
          </p>
          <div class="sv-gente sv-maos">
            {maos.slice(0, 8).map((id) => (
              <Pessoa key={id} sala={sala} id={id} mao />
            ))}
          </div>
        </div>
      );
    default:
      return null;
  }
}

const NOVOS = new Set<Slide['tipo']>(['imagem', 'antesdepois', 'numero', 'tempo', 'equipa', 'fluxo', 'pergunta']);

/** um slide branco (cantos retos, letra limpa; cabeçalho azul-noite) */
export function SlideBranco({
  sala,
  titulo,
  s,
  imagem,
  n,
  total,
  chave,
  maos = [],
}: {
  sala: VistaSala;
  titulo: string;
  s: Slide;
  imagem?: string | null;
  n: number;
  total: number;
  chave: string;
  maos?: string[];
}) {
  return (
    <div class="sv-slide">
      <div class="sv-slide-cab">
        <span>{titulo}</span>
        <span>
          {n}/{total}
        </span>
      </div>
      {NOVOS.has(s.tipo) ? (
        <CorpoNovo sala={sala} s={s} imagem={imagem} chave={chave} maos={maos} />
      ) : s.tipo === 'foto' ? (
        <div class="sv-slide-corpo">
          <ImagemSlide v={s.visual} imagem={imagem} chave={chave} />
          <p class="sv-legenda-foto">{txt(s.legenda, sala)}</p>
        </div>
      ) : (
        // imagem à esquerda, texto à direita
        <div class="sv-slide-corpo sv-duo">
          <ImagemSlide v={s.visual} imagem={imagem} chave={chave} />
          <div class={`sv-texto t-${s.tipo}`}>
            {s.tipo === 'grafico' && <Grafico s={s} sala={sala} />}
            {s.tipo === 'citacao' && (
              <blockquote class="sv-citacao">
                {txt(s.texto, sala)}
                {s.autor && (
                  <footer class="sv-autor">
                    <Circulo sala={sala} id={s.autor} tam={100} />— {nomeDe(sala, s.autor)}
                  </footer>
                )}
              </blockquote>
            )}
            {s.tipo === 'lista' && (
              <ul class="sv-lista">
                {s.itens.map((x) => (
                  <li key={x.id}>{txt(x, sala)}</li>
                ))}
              </ul>
            )}
            {s.tipo === 'conclusao' && <div class="sv-conclusao">{txt(s.palavra, sala)}</div>}
          </div>
        </div>
      )}
    </div>
  );
}

export function PlacarSevira({ sala, v, tv = false }: { sala: VistaSala; v: VistaSevira; tv?: boolean }) {
  return <PodioEscada sala={sala} podio={v.podio} tv={tv} />;
}

/** "Fim! X venceu!" (ou só "Fim de jogo!" sem pódio) */
export function fraseSevira(sala: VistaSala, v: VistaSevira): string {
  const p = v.podio[0];
  return p ? t('mlVenceu', { nome: nomeDe(sala, p.id) }) : t('fim');
}

/** boneco num círculo branco (+ ✓ opcional) */
export function Circulo({ sala, id, tam, ok }: { sala: VistaSala; id: string; tam: number; ok?: boolean }) {
  return (
    <span class="sv-circulo" style={{ width: tam, height: tam }}>
      <Avatar n={avatarDe(sala, id)} tam={Math.round(tam * 0.76)} />
      {ok && <i class="sv-ok">✓</i>}
    </span>
  );
}

/** pré-carrega as imagens automáticas do deck da vez (e, na nota, do seguinte) */
export function usePreCarregar(v: Pick<VistaSevira, 'aCarregar'>) {
  const k = v.aCarregar.map((x) => x.chave + x.busca).join();
  useEffect(() => {
    v.aCarregar.forEach((x) => preCarregar(x.busca, x.chave));
  }, [k]);
}

/** relógio redondo (canto da TV) */
export function Relogio({ v, agora }: { v: VistaSevira; agora: () => number }) {
  if (v.fase === 'fim') return null;
  return (
    <div class="sv-relogio">
      <Temporizador terminaEm={v.terminaEm} restante={v.restante} agora={agora} />
    </div>
  );
}

/** ecrã de espera do telemóvel: um projetor a projetar um slide */
export function Projetor() {
  return (
    <svg class="sv-projetor" viewBox="0 0 280 260" aria-hidden="true">
      <defs>
        <radialGradient id="sv-luz" cx=".5" cy=".5" r=".6">
          <stop offset="0" stop-color="#fff8c4" stop-opacity=".5" />
          <stop offset="1" stop-color="#fff8c4" stop-opacity="0" />
        </radialGradient>
      </defs>
      <path d="M140 228 L10 50 L270 50 Z" fill="url(#sv-luz)" />
      <rect x="20" y="4" width="240" height="135" fill="#fff" stroke="#000" stroke-width="4" />
      <rect x="20" y="4" width="240" height="14" fill="#26215c" />
      <rect x="34" y="30" width="96" height="96" fill="#bfe3f7" stroke="#000" stroke-width="3" />
      <rect x="34" y="96" width="96" height="30" fill="#9ccf6a" />
      <circle cx="82" cy="72" r="22" fill="#f0a830" stroke="#000" stroke-width="3" />
      <rect x="146" y="58" width="96" height="10" rx="5" fill="#26215c" />
      <rect x="146" y="78" width="70" height="10" rx="5" fill="#26215c" />
      <rect x="100" y="214" width="80" height="44" rx="10" fill="#444" stroke="#000" stroke-width="4" />
      <circle cx="140" cy="226" r="13" fill="#fff8c4" stroke="#000" stroke-width="3" />
    </svg>
  );
}
