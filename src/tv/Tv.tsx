import { useEffect, useRef, useState } from 'preact/hooks';
import { useSomAoSubir, useSomFase } from '../ui/sons';
import { useHost } from '../core/ligacao';
import { t, usarIdioma } from '../core/i18n';
import { Icone } from '../ui/icones';
import { CATALOGO, descricao, motivo, nome, nomeTipo, ordenarMenu, type InfoJogo } from '../core/jogos';
import { jogam, jogoAtivo, ligados, podeComecar, vistaSala, type Idioma, type Tecla } from '../core/sala';
import { Boneco } from '../ui/comuns';
import { IconeJogo } from '../ui/IconeJogo';
import { SvgAlerta, SvgPessoas, SvgPlay, marcaJogador, SvgPlateiaJogo, SvgRelogio, SvgTv } from '../ui/iconesMenu';
import { emCurso } from '../jogos/ecras';
import { AvisoSaidasTv } from '../ui/saidas';
import { VeuPausa } from '../ui/acabarPartida';
import { Qr, linkJogar } from '../ui/qr';
import { EcraAbertura } from '../ui/abertura';
import { PlacarTorneio, Roleta, Votacao, textosDoModo } from '../ui/modos';
import { PalcoTv } from '../ui/palco';

export function textoMotivo(j: InfoJogo, n: number, semTv = false, plateia = 0): string {
  const m = motivo(j, n, semTv, plateia);
  if (!m) return '';
  if (m.tipo === 'em_breve') return t('porqueEmBreve');
  if (m.tipo === 'tv') return t('porqueTv');
  if (m.tipo === 'poucos') return t('porquePoucos', { n: m.precisa, t: m.tem });
  return t('porqueMuitos', { n: m.max, t: m.tem });
}

/** distância de i ao escolhido na roda (dá a volta): -n/2 … n/2 */
export function distRoda(i: number, sel: number, n: number): number {
  let d = (((i - sel) % n) + n) % n;
  if (d > n / 2) d -= n;
  return d;
}

/** a TV desenha num palco 1920×1080 escalado ao ecrã: tudo cabe sem scroll (fase 3) */
export function Tv({ idioma }: { idioma: Idioma }) {
  return (
    <PalcoTv>
      <EcraTv idioma={idioma} />
    </PalcoTv>
  );
}

function EcraTv({ idioma }: { idioma: Idioma }) {
  const [sel, setSel] = useState(0); // jogo em destaque
  const [selFim, setSelFim] = useState(0); // 0 = jogar outra vez, 1 = menu
  const tecla = useRef<(k: Tecla) => void>(() => {});
  const { estado: s, ligado, acao, impressao, agora, deixarTv } = useHost(idioma, (k) => tecla.current(k));
  usarIdioma(s.idioma);
  textosDoModo(s);

  // quem joga e a plateia (18/12: a plateia conta para o mínimo nos jogos de votação)
  const n = jogam(s).length;
  const p = ligados(s).length - n;
  // sons da TV: entrou alguém (fora do jogo), revelação e placar (pela fase do jogo)
  const faseJogo = jogoAtivo(s)?.fase;
  useSomAoSubir('entrar', s.jogadores.length, !faseJogo);
  useSomFase(faseJogo);
  // sem filtros (20/11): os que dão primeiro, por duração; os que não dão no fim
  const lista = ordenarMenu(CATALOGO, n, false, p);
  const atual = lista[Math.min(sel, lista.length - 1)];

  // OK no comando: o mesmo "Jogar" do telemóvel (espera que todos estejam prontos; sem tutorial)
  const lancar = (j: InfoJogo | undefined) => {
    if (j && !motivo(j, n, false, p) && podeComecar(s)) acao({ tipo: 'jogar', id: '', jogo: j.id });
  };

  tecla.current = (k) => {
    if (k === 'recarregar') return location.reload();
    // abertura a passar: OK / Voltar = saltar o tutorial
    if (s.tutorial) {
      if (k === 'ok' || k === 'voltar') acao({ tipo: 'saltar', id: '' });
      return;
    }
    // à espera de que todos estejam prontos: OK força o início, Voltar cancela
    if (s.preparar) {
      if (k === 'ok') acao({ tipo: 'forcar', id: '' });
      if (k === 'voltar' || k === 'menu') acao({ tipo: 'preparar_cancelar', id: '' });
      return;
    }
    const ja = jogoAtivo(s);
    if (ja) {
      if (ja.fase !== 'fim') return;
      if (k === 'esq' || k === 'dir') setSelFim((x) => 1 - x);
      if (k === 'ok') acao(selFim === 0 ? { tipo: 'outra_vez', id: '' } : { tipo: 'menu', id: '' });
      if (k === 'voltar' || k === 'menu') acao({ tipo: 'menu', id: '' });
      return;
    }
    // roda de jogos (10/12): ↑↓ rodam, dá a volta nas pontas
    const passo = { baixo: 1, cima: -1 }[k as string];
    if (passo) setSel((x) => (x + passo + lista.length) % lista.length);
    if (k === 'ok') lancar(atual);
    if (k === 'menu') setSel(0);
  };

  // comando físico da TV / teclado = o mesmo que o comando virtual
  useEffect(() => {
    const mapa: Record<string, Tecla> = {
      ArrowUp: 'cima',
      ArrowDown: 'baixo',
      ArrowLeft: 'esq',
      ArrowRight: 'dir',
      Enter: 'ok',
      Escape: 'voltar',
      Backspace: 'voltar',
      ContextMenu: 'menu',
    };
    const f = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return;
      const k = mapa[e.key];
      if (k) {
        e.preventDefault();
        tecla.current(k);
      }
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, []);

  if (ligado === false) return <div class="pag tv centro">{t('semLigacao')}</div>;
  if (s.tutorial)
    return (
      <>
        <EcraAbertura ab={s.tutorial} idioma={s.idioma} agora={agora} tv saltar={s.tutorial.fase !== 'carregar' || s.tutorial.ver ? () => acao({ tipo: 'saltar', id: '' }) : null} />
        <div class="rodape-codigo tv">{s.codigo}</div>
      </>
    );

  const ativo = emCurso(s);
  if (ativo) {
    const vista = vistaSala(s);
    return (
      <>
        {ativo.j.e.tv({ g: ativo.g, v: emCurso(vista)!.g, sala: vista, agora, selFim, onOutraVez: () => acao({ tipo: 'outra_vez', id: '' }), onMenu: () => acao({ tipo: 'menu', id: '' }), acao })}
        <div class="rodape-codigo tv">{s.codigo}</div>
        <AvisoSaidasTv s={s} />
        <VeuPausa sala={vista} tv />
      </>
    );
  }

  // modos (src/ui/modos.tsx): placar do torneio entre jogos e roleta por cima
  const vistaM = s.roleta || s.torneio || s.votacao ? vistaSala(s) : null;
  const roleta = vistaM?.roleta ? <Roleta vista={vistaM} agora={agora} tv /> : null;
  if (vistaM?.votacao)
    return (
      <>
        <Votacao vista={vistaM} enviar={acao} tv />
        <div class="rodape-codigo tv">{s.codigo}</div>
      </>
    );
  if (vistaM?.torneio && vistaM.torneio.fase !== 'jogo')
    return (
      <>
        <PlacarTorneio vista={vistaM} lider={false} enviar={acao} tv />
        {roleta}
        <div class="rodape-codigo tv">{s.codigo}</div>
      </>
    );

  // a plateia não entra no "Pronto" (18/12)
  const prontos = s.jogadores.filter((j) => j.ligado && j.pronto && !j.plateia).length;
  const aJogar = s.jogadores.filter((j) => j.ligado && !j.bot && !j.plateia).length;
  const aPreparar = s.preparar ? CATALOGO.find((x) => x.id === s.preparar!.jogo) : undefined;
  return (
    <div class="tv-lobby">
      {/* (17/12) pequeno e discreto: para quem virou TV sem querer */}
      {!jogoAtivo(s) && (
        <button class="tv-deixar" onClick={() => confirm(t('tvDeixarConfirma')) && deixarTv()} title={t('tvDeixar')} aria-label={t('tvDeixar')}>
          <SvgTv /> {t('tvDeixar')}
        </button>
      )}
      <section class="destaque">
        {aPreparar ? (
          <>
            <h1>{nome(aPreparar, s.idioma)}</h1>
            <p class="desc">{t('mjPreparando', { jogo: nome(aPreparar, s.idioma) })}</p>
            <p class="tempo">{t('prontos', { n: prontos, t: aJogar })}</p>
            <button class="botao sec" onClick={() => acao({ tipo: 'forcar', id: '' })}>
              <Icone n="avancar" /> {t('mjForcar')} · OK
            </button>
          </>
        ) : atual && (
          <>
            {/* esquerda (10/12): nome em cima, trailer em grande (jogadores/tempo por cima dele, em baixo), resumo por baixo, Jogar */}
            <h1>{nome(atual, s.idioma)}</h1>
            <div class="video trailer">
              <span>
                <SvgPlay /> {t('videoEmBreve')}
              </span>
              <div class="linha trailer-chips">
                {atual.tipos.map((tp) => (
                  <span key={tp} class="chip">
                    {nomeTipo(tp, s.idioma)}
                  </span>
                ))}
                <span class="chip">
                  <SvgPessoas /> {atual.min}–{atual.max}
                </span>
                <span class="chip trailer-tempo">
                  <SvgPlateiaJogo tem={!!atual.plateia} titulo={t(atual.plateia ? 'comPlateia' : 'semPlateia')} /> <SvgRelogio /> {atual.minutos} min
                </span>
                {atual.precisaTv && (
                  <span class="chip">
                    <SvgTv /> {t('fTv')}
                  </span>
                )}
              </div>
              {/* resumo por cima do trailer, em baixo (o trailer fica com mais ecrã) */}
              <p class="desc trailer-desc">{descricao(atual, s.idioma)}</p>
            </div>
            {motivo(atual, n, false, p) && (
              <span class="placa-alerta" role="status">
                <SvgAlerta /> {textoMotivo(atual, n, false, p)} <SvgAlerta />
              </span>
            )}
            {!motivo(atual, n, false, p) && (
              <button class="botao grande" onClick={() => lancar(atual)} disabled={!podeComecar(s)}>
                <SvgPlay /> {t('jogar')} · OK
              </button>
            )}
          </>
        )}
      </section>

      {/* direita (10/12): roda de jogos; o escolhido fica ao meio, os outros encolhem e somem para cima e para baixo */}
      <section class="roda-jogos" onWheel={(e) => setSel((x) => (x + Math.sign(e.deltaY) + lista.length) % lista.length)}>
        <div class="roda-marca" aria-hidden="true" />
        <ol>
          {lista.map((j, i) => {
            const d = distRoda(i, sel, lista.length);
            const m = textoMotivo(j, n, false, p);
            return (
              <li key={j.id} class={Math.abs(d) > 3 ? 'longe' : undefined} style={{ '--d': d, '--a': Math.abs(d) }}>
                <button
                  class={'item-jogo' + (d === 0 ? ' foco' : '') + (m ? ' esbatido' : '')}
                  tabIndex={Math.abs(d) > 3 ? -1 : 0}
                  aria-current={d === 0 ? 'true' : undefined}
                  onClick={() => (d === 0 ? lancar(j) : setSel(i))}
                >
                  <IconeJogo id={j.id} />
                  <b>{nome(j, s.idioma)}</b>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      <footer class="faixa">
        <Qr texto={linkJogar(s.codigo, impressao)} tam={128} />
        <div class="faixa-codigo">
          <small>{t('entraNoCelular')}</small>
          <span class="codigo-grande">{s.codigo}</span>
          {s.fechada && (
            <small>
              <Icone n="cadeado" /> {t('mbFechadaTv')}
            </small>
          )}
        </div>
        <div class="faixa-bonecos">
          {s.jogadores.map((j) => (
            <Boneco key={j.id} j={j} tam={72} marca={marcaJogador(j, s.vipId)} />
          ))}
        </div>
        <div class="faixa-info">
          <span>{t('prontos', { n: prontos, t: aJogar })}</span>
          {n > 0 && n < 3 && <span class="mini">{t('minimo3')}</span>}
        </div>
      </footer>
      {roleta}
    </div>
  );
}
