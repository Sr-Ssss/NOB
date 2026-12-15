import { useEffect, useState } from 'preact/hooks';
import { t } from '../core/i18n';
import { Icone } from './icones';
import { SvgPlay } from './iconesMenu';
import { CATALOGO, nome } from '../core/jogos';
import { PASSOS_TUTORIAL, T_CARREGAR, T_PASSO, T_TUTORIAL, type Abertura, type Idioma } from '../core/sala';
import { NavTutorial } from '../tutorial/Tutorial';
import { TUTORIAIS } from '../tutorial/registo';
import { COM_ECRAS } from '../jogos/ecras';

/**
 * Abertura de cada jogo (pedido de 20/11), em todos os ecrãs:
 * 1. nome do jogo + barra de 5 s, enquanto se pré-carrega o que o jogo usa;
 * 2. o tutorial, se o líder o pediu: com TV só passa na TV (os telemóveis dizem "olhem para a TV"); sem TV, em todos.
 */

/** volta a desenhar a cada `ms` (barra e segundos) */
function useRelogio(ms: number) {
  const [, setT] = useState(0);
  useEffect(() => {
    const i = setInterval(() => setT((x) => x + 1), ms);
    return () => clearInterval(i);
  }, [ms]);
}

/**
 * O que o jogo usa e ainda não está carregado (medido em 11/12): o código, o conteúdo, os ícones e os slides já vêm
 * no arranque (SVG no próprio código); faltavam as fontes de cada jogo (Luckiest Guy no Pensa-Dores, Uncial Antiqua
 * no Rei Dragão, Gochi Hand…), que o browser só pede quando o texto aparece. Carrega todas as que faltam + o `precarregar` do jogo
 * (src/jogos/ecras.tsx). As imagens da net (Se Vira!, Sem Juízo) dependem das jogadas: não dá para as adiantar.
 * Falhas não param a abertura.
 */
function precarregar(jogo: string) {
  try {
    document.fonts?.forEach((f) => {
      if (f.status === 'unloaded') f.load().catch(() => {});
    });
    void Promise.resolve(COM_ECRAS.find((x) => x.id === jogo)?.e.precarregar?.()).catch(() => {});
  } catch {
    /* sem fontes / falhou: o jogo carrega quando precisar */
  }
}

type Props = {
  ab: Abertura;
  idioma: Idioma;
  agora: () => number;
  /** null = não pode saltar */
  saltar: (() => void) | null;
  /** há TV e este ecrã é um telemóvel: o tutorial passa só na TV */
  soNaTv?: boolean;
  tv?: boolean;
  /** só o líder: mexer nos slides do tutorial desenhado (todos os ecrãs seguem) */
  controlar?: (c: { passo?: number; pausa?: boolean }) => void;
};

/** em que slide vai o tutorial desenhado, a partir do tempo que falta (igual em todos os ecrãs) */
function slideAtual(ab: Abertura, n: number, agora: number) {
  const falta = ab.pausa ?? Math.max(0, ab.ate - agora);
  const i = Math.max(0, Math.min(n - 1, n - Math.ceil(falta / T_PASSO)));
  const passou = T_PASSO - (falta - (n - 1 - i) * T_PASSO);
  return { i, passou: Math.max(0, Math.min(T_PASSO, passou)), pausa: ab.pausa != null };
}

export function EcraAbertura({ ab, idioma, agora, saltar, soNaTv, tv, controlar }: Props) {
  useRelogio(100);
  useEffect(() => precarregar(ab.jogo), [ab.jogo]);
  const j = CATALOGO.find((x) => x.id === ab.jogo);
  const falta = Math.max(0, ab.ate - agora());
  const carregar = ab.fase === 'carregar';
  const titulo = <h1 class="abertura-nome">{j ? nome(j, idioma) : ''}</h1>;
  const Tut = TUTORIAIS[ab.jogo];
  const n = PASSOS_TUTORIAL[ab.jogo];
  // tutorial desenhado que vai passar neste ecrã: já montado (escondido) durante a barra, para o 1.º slide abrir logo
  const comTut = !!Tut && !!n && !soNaTv && (!carregar || !!ab.ver);
  const ir = controlar ? (k: number) => controlar({ passo: k }) : undefined;
  const pausar = controlar ? (p: boolean) => controlar({ pausa: p }) : undefined;
  const botaoSaltar = saltar && (
    <button class="botao sec abertura-saltar" onClick={saltar}>
      {t('saltar')}
      {tv ? ' · OK' : ''}
    </button>
  );
  /** sempre no mesmo sítio da árvore (2.º filho), para o Preact não o voltar a montar quando a sala passa da barra ao tutorial */
  const slides = (sl: { i: number; passou: number; pausa: boolean }, escondido: boolean) =>
    Tut && (
      <div class={'abertura-tut' + (tv ? ' tv' : '') + (escondido ? ' pre' : '')} aria-hidden={escondido || undefined}>
        {/* voz: só a TV, ou (sem TV) só o celular do líder, para não haver eco na sala */}
        <Tut ctl={{ ...sl, ir: tv ? undefined : ir, pausar: tv ? undefined : pausar }} aoAcabar={saltar ?? undefined} falar={!escondido && (!!tv || !!controlar)} />
        {botaoSaltar}
      </div>
    );
  if (carregar) {
    const feito = Math.min(100, Math.max(0, 100 - (falta / T_CARREGAR) * 100));
    // a barra já acabou neste relógio, mas a mudança da sala para o tutorial ainda vem a caminho (rede): mostra já o 1.º slide
    const jaAcabou = comTut && falta <= 0;
    return (
      <>
        {jaAcabou ? null : (
          <div class={'pag centro abertura' + (tv ? ' tv' : '')}>
            {titulo}
            <div class="barra-abertura" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(feito)} aria-label={t('abCarregar')}>
              <div style={{ transform: `scaleX(${feito / 100})` }} />
            </div>
            <p class="mini">{ab.ver ? t('abDepoisTutorial') : t('abCarregar')}</p>
            {saltar && ab.ver && (
              <button class="botao sec" onClick={saltar}>
                {t('abSaltarTutorial')}
              </button>
            )}
          </div>
        )}
        {comTut ? slides({ i: 0, passou: 0, pausa: false }, !jaAcabou) : null}
      </>
    );
  }
  if (Tut && n) {
    const sl = slideAtual(ab, n, agora());
    // com TV, os telemóveis não mostram os slides: só o do líder tem os botões
    if (soNaTv)
      return (
        <div class="pag centro abertura">
          {titulo}
          <p class="olhar-tv">{t('abOlhemTv')}</p>
          {ir && pausar && <NavTutorial pausa={sl.pausa} primeiro={sl.i === 0} ant={() => ir(sl.i - 1)} pausar={() => pausar(!sl.pausa)} prox={() => (sl.i + 1 < n ? ir(sl.i + 1) : saltar?.())} />}
          {botaoSaltar}
        </div>
      );
    return (
      <>
        {null}
        {slides(sl, false)}
      </>
    );
  }
  const seg = Math.ceil(falta / 1000);
  return (
    <div class={'pag centro abertura' + (tv ? ' tv' : '')}>
      {titulo}
      {soNaTv ? (
        <p class="olhar-tv">
          <Icone n="tv" /> {t('abOlhemTv')}
        </p>
      ) : (
        <div class="video">
          <span>
            <SvgPlay /> {t('tutorialEmBreve')}
          </span>
        </div>
      )}
      <p class="tempo">{Math.min(seg, Math.ceil(T_TUTORIAL / 1000))}</p>
      {saltar && (
        <button class="botao sec" onClick={saltar}>
          {t('saltar')}
          {tv ? ' · OK' : ''}
        </button>
      )}
    </div>
  );
}
