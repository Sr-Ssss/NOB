import { useRef, useState } from 'preact/hooks';
import type { AcaoSala } from '../../core/sala';
import { t } from '../../core/i18n';
import { Temporizador } from '../../ui/comuns';
import { nomeDe } from '../5050/tv';
import { Circulo, Mao, PlacarSevira, Projetor, SlideBranco, fraseSevira, txt, usePreCarregar } from './comuns';
import { buscarGiphy, reduzirGaleria, temGiphy } from './imagens';
import { MAX_IMAGENS, MAX_LINK, MAX_TITULO, REACOES, type Imagem, type PrivadoSevira } from './regras';
import { Reacoes, type PropsSevira } from './tv';
import { CabecalhoJogo } from '../../ui/cabecalhoJogo';
import { infoSevira } from './info';
import { useRascunho, useSoRascunho } from '../../ui/rascunho';
import { useEnviarNoFim } from '../../ui/enviarNoFim';
import { olhoFase } from '../../ui/olhoSegredo';
import { BotaoMudar } from '../../ui/mudar';
import { Icone, eIcone } from './icones';

/** nome das reações para leitores de ecrã */
const NOME_REACAO: Record<string, string> = { riso: 'Hahaha', palmas: 'Palmas', uau: 'Uau', zzz: 'Zzz' };

type Enviar = (a: AcaoSala) => void;
const jogo = (enviar: Enviar, acao: Extract<AcaoSala, { tipo: 'jogo' }>['acao']) => enviar({ tipo: 'jogo', acao });

/** escolher uma imagem: Galeria · GIPHY · Link */
function Escolher({ aoEscolher, fechar, links }: { aoEscolher: (img: Imagem) => void; fechar: () => void; links: boolean }) {
  const [modo, setModo] = useState<'menu' | 'giphy' | 'link'>('menu');
  const [q, setQ] = useState('');
  const [gifs, setGifs] = useState<string[]>([]);
  const [link, setLink] = useState('');
  const [erro, setErro] = useState(false);
  const ficheiro = useRef<HTMLInputElement>(null);
  return (
    <div class="popup" onClick={fechar}>
      <div class="cartao sv-escolher" onClick={(e) => e.stopPropagation()}>
        {modo === 'menu' && (
          <div class="sv-escolher-menu">
            <button class="botao" onClick={() => ficheiro.current?.click()}>
              <Icone n="galeria" /> {t('svGaleria')}
            </button>
            {temGiphy() && (
              <button class="botao sec" onClick={() => setModo('giphy')}>
                <Icone n="gif" /> {t('svGiphy')}
              </button>
            )}
            {links && (
              <button class="botao sec" onClick={() => setModo('link')}>
                <Icone n="link" /> {t('svLink')}
              </button>
            )}
            {erro && (
              <p class="mini">
                <Icone n="aviso" /> {t('svSemImagem')}
              </p>
            )}
            <input
              ref={ficheiro}
              type="file"
              accept="image/*"
              hidden
              onChange={async (e) => {
                const f = e.currentTarget.files?.[0];
                if (!f) return;
                const d = await reduzirGaleria(f);
                if (d) aoEscolher({ tipo: 'galeria', url: d });
                else setErro(true);
              }}
            />
          </div>
        )}
        {modo === 'giphy' && (
          <>
            <form
              class="linha"
              onSubmit={async (e) => {
                e.preventDefault();
                setGifs(await buscarGiphy(q).catch(() => []));
              }}
            >
              <input class="cresce" value={q} placeholder={t('svBuscarGif')} onInput={(e) => setQ(e.currentTarget.value)} />
              <button class="botao" aria-label={t('svBuscarGif')}>
                <Icone n="lupa" />
              </button>
            </form>
            <div class="sv-gifs">
              {gifs.map((g) => (
                <button key={g} onClick={() => aoEscolher({ tipo: 'giphy', url: g })}>
                  <img src={g} alt="" loading="lazy" />
                </button>
              ))}
            </div>
            <span class="sv-giphy">{t('svPowered')}</span>
          </>
        )}
        {modo === 'link' && (
          <form
            class="sv-escolher-menu"
            onSubmit={(e) => {
              e.preventDefault();
              const u = link.trim();
              if (/^https?:\/\//i.test(u) && u.length <= MAX_LINK) aoEscolher({ tipo: 'link', url: u });
              else setErro(true);
            }}
          >
            <input type="url" value={link} placeholder="https://…" onInput={(e) => setLink(e.currentTarget.value)} />
            {erro && (
              <p class="mini">
                <Icone n="aviso" /> {t('svColarLink')}
              </p>
            )}
            <button class="botao">{t('svColarLink')}</button>
          </form>
        )}
        <button class="botao sec" onClick={fechar}>
          {t('fechar')}
        </button>
      </div>
    </div>
  );
}

/** ecrã de espera: o projetor + uma frase em letra desenhada */
function Espera({ texto, feito = false }: { texto: string; feito?: boolean }) {
  return (
    <div class="sv-espera">
      <Projetor />
      <h2 class="sv-letra">
        {feito && <Icone n="feito" />} {texto}
      </h2>
    </div>
  );
}

function Preparar({ sala, v, agora, tag, eu, enviar }: Pick<PropsSevira, 'sala' | 'v' | 'agora'> & { tag: string; eu: string; enviar: Enviar }) {
  const sorteado = txt(v.temas[tag], sala);
  // o rascunho sobrevive a remontar (passagem do anfitrião, recarregar): src/ui/rascunho.ts
  const g = `${sala.codigo}:sevira:p`;
  const [titulo, setTitulo] = useRascunho(g, 'titulo', sorteado);
  const [editar, setEditar] = useState(false);
  const [imgs, setImgs] = useRascunho<(Imagem | null)[]>(g, 'imgs', () => Array(MAX_IMAGENS).fill(null), (x) => Array.isArray(x) && x.length === MAX_IMAGENS);
  const [aberto, setAberto] = useState<number | null>(null);
  const entregar = () => jogo(enviar, { tipo: 'sv_enviar', id: '', titulo: titulo.trim() && titulo.trim() !== sorteado ? titulo : null });
  // tempo a acabar: entrega as imagens já escolhidas e o título (se houver alguma coisa)
  useEnviarNoFim(v.terminaEm, v.restante, agora, () => {
    if (!v.enviaram.includes(eu) && (imgs.some(Boolean) || (titulo.trim() && titulo.trim() !== sorteado))) entregar();
  });
  if (v.enviaram.includes(eu))
    return (
      <>
        <Espera feito texto={t('svEnviado')} />
        <BotaoMudar terminaEm={v.terminaEm} restante={v.restante} agora={agora()} aoMudar={() => jogo(enviar, { tipo: 'sv_desfazer', id: '' })} />
      </>
    );
  const mudar = (i: number, img: Imagem | null) => {
    setImgs(imgs.map((x, k) => (k === i ? img : x)));
    jogo(enviar, { tipo: 'sv_imagem', id: '', i, img });
  };
  return (
    <div class="sv-preparar">
      <label class="mini">{t('svTeuTema')}</label>
      <div class="sv-deck-tel">
      {editar ? (
        <input class="sv-titulo-tel" value={titulo} maxLength={MAX_TITULO} autoFocus onInput={(e) => setTitulo(e.currentTarget.value)} onBlur={() => setEditar(false)} />
      ) : (
        <button class="sv-titulo-tel" onClick={() => setEditar(true)}>
          {titulo || sorteado} ✎
        </button>
      )}
      <label class="mini">{t('svImagens')}</label>
      <div class="sv-quadrados">
        {imgs.map((img, i) =>
          img ? (
            <button key={i} class="sv-quadrado cheio" onClick={() => mudar(i, null)} aria-label={t('svRemover')}>
              <img src={img.url} alt="" />
              <span>✕</span>
            </button>
          ) : (
            <button key={i} class="sv-quadrado" onClick={() => setAberto(i)}>
              +
            </button>
          ),
        )}
      </div>
      <p class="mini centro">
        {t('svGaleria')}
        {temGiphy() ? ` · ${t('svGiphy')}` : ''}
        {v.def.links ? ` · ${t('svLink')}` : ''}
      </p>
      </div>
      {/* com "8 sorteados", nem todos os decks chegam à TV (não se diz qual: quem apresenta o quê é segredo) */}
      {v.apresentadores.length < v.participantes.length && <p class="aviso"><Icone n="aviso" /> {t('svTalvezNao', { n: v.apresentadores.length, t: v.participantes.length })}</p>}
      <button class="botao grande" onClick={entregar}>
        {t('enviar')}
      </button>
      {aberto !== null && (
        <Escolher
          links={!!v.def.links}
          fechar={() => setAberto(null)}
          aoEscolher={(img) => {
            mudar(aberto, img);
            setAberto(null);
          }}
        />
      )}
    </div>
  );
}

/** slider vertical de 1 a 5 estrelas: só para nas estrelas (largado entre duas, volta à de baixo) */
export function SliderNota({ valor, mudar }: { valor: number; mudar: (n: number) => void }) {
  const barra = useRef<HTMLDivElement>(null);
  const [arrasto, setArrasto] = useState<number | null>(null);
  const pos = arrasto ?? valor; // 1..5 (contínuo enquanto se arrasta)
  const de = (y: number) => {
    const r = barra.current!.getBoundingClientRect();
    return Math.max(1, Math.min(5, 1 + (4 * (r.bottom - y)) / r.height));
  };
  const pct = ((pos - 1) / 4) * 100;
  return (
    <div class="sv-nota">
      <div class="sv-estrelas">
        {[5, 4, 3, 2, 1].map((n) => (
          <button key={n} class={'sv-estrela' + (n > Math.floor(pos) ? ' cinza' : '')} onClick={() => mudar(n)} aria-label={`${n} / 5`}>
            ★<i />
          </button>
        ))}
      </div>
      <div
        ref={barra}
        class="sv-barra-nota"
        role="slider"
        aria-valuemin={1}
        aria-valuemax={5}
        aria-valuenow={valor}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setArrasto(de(e.clientY));
        }}
        onPointerMove={(e) => arrasto !== null && setArrasto(de(e.clientY))}
        onPointerUp={(e) => {
          mudar(Math.floor(de(e.clientY)));
          setArrasto(null);
        }}
        onPointerCancel={() => setArrasto(null)}
      >
        <div class="sv-barra-cor" style={{ clipPath: `inset(${100 - pct}% 0 0 0)` }} />
        <div class="sv-pega" style={{ bottom: `calc(${pct}% - 14px)` }} />
      </div>
    </div>
  );
}

function Nota({ v, agora, enviar }: Pick<PropsSevira, 'v' | 'agora'> & { enviar: Enviar }) {
  const [n, setN] = useState(3);
  const [foi, setFoi] = useState(false);
  // enquanto falta alguém dar nota: voltar e mudar (reenviar substitui)
  if (foi)
    return (
      <>
        <Espera feito texto={t('svNotaEnviada')} />
        <BotaoMudar terminaEm={v.terminaEm} restante={v.restante} agora={agora()} aoMudar={() => setFoi(false)} />
      </>
    );
  return (
    <>
      <SliderNota valor={n} mudar={setN} />
      <button
        class="botao grande"
        onClick={() => {
          jogo(enviar, { tipo: 'sv_nota', id: '', estrelas: n });
          setFoi(true);
        }}
      >
        {t('svEnviarNota')}
      </button>
    </>
  );
}

/** sem TV: o slide atual em todos os telemóveis (a imagem da galeria chega pelo canal privado) + as reações a voar */
function SlideTel({ sala, v, privado }: Pick<PropsSevira, 'sala' | 'v'> & { privado: PrivadoSevira | null }) {
  if (!v.slideAtual) return null;
  const chave = `${v.apresentador}:${v.slide}`;
  return (
    <div class="sv-tel-slide">
      <SlideBranco sala={sala} titulo={v.titulo ?? ''} s={v.slideAtual} imagem={privado?.chave === chave ? privado.imagem : null} n={v.slide + 1} total={v.nSlides} chave={chave} maos={v.maos} />
      <Reacoes lista={v.reacoes} />
    </div>
  );
}

export function TelemovelSevira({ sala, v, agora, eu, tag, enviar, privado = null }: PropsSevira & { eu: string; tag: string; enviar: Enviar; privado?: PrivadoSevira | null }) {
  const a = v.apresentador;
  const souEu = a === eu;
  const semTv = !!sala.semTv;
  // o rascunho fica depois de enviar: "Voltar e mudar" volta às mesmas imagens e título
  useSoRascunho(v.fase === 'preparar' && v.participantes.includes(eu) ? `${sala.codigo}:sevira:p` : null);
  const lider = sala.vipId === eu;
  // sem TV, os slides aparecem aqui: pré-carregar as imagens
  usePreCarregar(semTv ? v : { aCarregar: [] });
  const maoNoAr = v.maos.includes(eu);
  return (
    <div class="pag tel-sevira jogo-sevira">
      <CabecalhoJogo
        sala={sala}
        eu={eu}
        enviar={enviar}
        info={infoSevira}
        segredo={olhoFase(v.fase, ['preparar', 'nota'], ['tema', 'apresentar'])}
        tempo={v.fase !== 'fim' && <Temporizador terminaEm={v.terminaEm} restante={v.restante} agora={agora} />}
        linha={<span>{t('svOpcoesNome')}</span>}
        pausa={v.restante !== null}
      />

      {v.fase === 'preparar' &&
        (v.participantes.includes(eu) ? <Preparar key={tag} sala={sala} v={v} agora={agora} tag={tag} eu={eu} enviar={enviar} /> : <Espera texto={t(semTv ? 'svEsperaPreparar' : 'mlOlheTv')} />)}

      {v.fase === 'tema' && a && (
        <div class="sv-espera">
          {souEu ? (
            <>
              {!semTv && <Projetor />}
              <h2 class="sv-letra">{t(semTv ? 'svEsTuSemTv' : 'svEsTu')}</h2>
            </>
          ) : (
            <>
              <p class="sv-agora">{t('svVaiApresentar')}</p>
              <Circulo sala={sala} id={a} tam={140} />
              <h2 class="sv-letra">{nomeDe(sala, a)}</h2>
            </>
          )}
          {/* sem TV, a capa (o tema) vê-se aqui */}
          {semTv && v.titulo && <h2 class="sv-tel-tema">«{v.titulo}»</h2>}
        </div>
      )}

      {v.fase === 'apresentar' && semTv && <SlideTel sala={sala} v={v} privado={privado} />}

      {v.fase === 'apresentar' &&
        (souEu ? (
          <div class={'sv-comando' + (semTv ? ' sem-tv' : '')}>
            <p class="sv-slide-de">
              <span class="sv-pilula">{t('svSlideDe', { n: v.slide + 1, t: v.nSlides })}</span>
            </p>
            <div class="sv-setas">
              <button class="botao sec" disabled={v.slide === 0} onClick={() => jogo(enviar, { tipo: 'sv_slide', id: '', dir: -1 })} aria-label={t('anterior')}>
                <Icone n="recuar" />
              </button>
              {v.slide >= v.nSlides - 1 ? (
                // último slide: o avançar passa a "Terminar apresentação" (vai logo à Nota)
                <button class="botao sv-terminar" onClick={() => jogo(enviar, { tipo: 'sv_terminar', id: '' })}>
                  <Icone n="meta" />
                  <span>{t('svTerminar')}</span>
                </button>
              ) : (
                <button class="botao" onClick={() => jogo(enviar, { tipo: 'sv_slide', id: '', dir: 1 })} aria-label={t('seguinte')}>
                  <Icone n="avancar" />
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {v.slideAtual?.tipo === 'pergunta' && (
              <button class={'botao sv-levantar' + (maoNoAr ? ' sec' : '')} onClick={() => jogo(enviar, { tipo: 'sv_mao', id: '' })}>
                <Mao />
                {t(maoNoAr ? 'svBaixarMao' : 'svLevantarMao')}
              </button>
            )}
            <h2 class="sv-letra centro">{t('svReaja')}</h2>
            <div class={'sv-reagir' + (semTv ? ' sem-tv' : '')}>
              {REACOES.map((r) => (
                <button key={r} class="sv-reacao" aria-label={NOME_REACAO[r] ?? r} onClick={() => jogo(enviar, { tipo: 'sv_reagir', id: '', r })}>
                  {eIcone(r) && <Icone n={r} />}
                </button>
              ))}
            </div>
          </>
        ))}

      {v.fase === 'nota' &&
        a &&
        (souEu ? (
          <Espera texto={t('svPlateiaNota')} />
        ) : (
          <>
            <div class="sv-nota-cab">
              <Circulo sala={sala} id={a} tam={64} />
              <h2 class="sv-letra">{t('svNotaPara', { nome: nomeDe(sala, a) })}</h2>
            </div>
            <Nota key={a} v={v} agora={agora} enviar={enviar} />
          </>
        ))}

      {v.fase === 'fim' && (
        <>
          <h1 class="sv-letra centro">{fraseSevira(sala, v)}</h1>
          <PlacarSevira sala={sala} v={v} />
          {lider && (
            <div class="linha">
              <button class="botao cresce" onClick={() => enviar({ tipo: 'outra_vez', id: '' })}>
                {t('jogarOutraVez')}
              </button>
              <button class="botao sec" onClick={() => enviar({ tipo: 'menu', id: '' })}>
                {t('menu')}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
