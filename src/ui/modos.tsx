import { useEffect, useState } from 'preact/hooks';
import { t, trocarTextos } from '../core/i18n';
import { Icone } from './icones';
import { SvgPlay } from './iconesMenu';
import { PodioEscada } from './podio';
import type { ComponentChildren } from 'preact';
import { CATALOGO, motivo, nome, type InfoJogo } from '../core/jogos';
import { podio } from '../core/jogo';
import { MAX_VOTACAO, N_TORNEIO, podioTorneio } from '../core/modos';
import type { AcaoSala, VistaSala } from '../core/sala';
import { Avatar, Boneco } from './comuns';
import { IconeJogo } from './IconeJogo';

/**
 * Modos da Fase 5 (src/core/modos.ts): popup "Aleatório / Torneio" do menu, roleta e placar do torneio.
 * Com e sem TV: a TV (src/tv/Tv.tsx) e os telemóveis (src/jogar/Jogar.tsx) mostram a roleta e o placar.
 */

/** no torneio, o botão do fim de cada jogo ("Jogar outra vez") passa a "Placar do torneio" e o "Menu" a "Sair do torneio" */
export function textosDoModo(v: Pick<VistaSala, 'torneio'>): void {
  trocarTextos(v.torneio?.fase === 'jogo' ? { jogarOutraVez: 'tnSeguir', menu: 'tnSair' } : {});
}

const nomeDe = (id: string, v: VistaSala) => {
  const j = CATALOGO.find((x) => x.id === id);
  return j ? nome(j, v.idioma) : id;
};

type PropsPopup = { vista: VistaSala; n: number; enviar: (a: AcaoSala) => void; fechar: () => void; aoJogar: () => void };

/** moldura comum dos popups dos modos: título + ✕ */
function Moldura({ titulo, fechar, children }: { titulo: string; fechar: () => void; children: ComponentChildren }) {
  return (
    <div class="popup por-cima" onClick={fechar}>
      <div class="cartao" role="dialog" aria-modal="true" aria-label={titulo} onClick={(e) => e.stopPropagation()}>
        <div class="topo">
          <h3 style={{ margin: 0 }}>{titulo}</h3>
          <button class="botao-icone" onClick={fechar} aria-label={t('fechar')}>
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** os jogos que dão agora; os de teste não vêm marcados (dá para os marcar à mão) */
function useMarcados(vista: VistaSala, n: number, inicio: 'todos' | 'nenhum') {
  const p = vista.jogadores.filter((j) => j.ligado && j.plateia).length;
  const dao = CATALOGO.filter((j) => !motivo(j, n, vista.semTv, p));
  const todos = dao.filter((j) => !j.teste).map((j) => j.id);
  const [marcados, setMarcados] = useState<string[]>(inicio === 'todos' ? todos : []);
  const ids = marcados.filter((id) => dao.some((j) => j.id === id));
  return { dao, todos, ids, marcados, setMarcados };
}

/** lista de jogos para marcar (com `max`, não deixa marcar mais) */
function ListaMarcar({ vista, dao, marcados, setMarcados, max }: { vista: VistaSala; dao: InfoJogo[]; marcados: string[]; setMarcados: (f: (m: string[]) => string[]) => void; max?: number }) {
  const cheio = max !== undefined && marcados.length >= max;
  return (
    <div class="modos-lista">
      {dao.map((j) => {
        const on = marcados.includes(j.id);
        return (
          <label key={j.id} class={'linha' + (cheio && !on ? ' esbatido' : '')}>
            <input type="checkbox" checked={on} disabled={cheio && !on} onChange={() => setMarcados((m) => (m.includes(j.id) ? m.filter((x) => x !== j.id) : [...m, j.id]))} /> {nome(j, vista.idioma)}
          </label>
        );
      })}
    </div>
  );
}

const Nenhum = () => (
  <p class="porque">
    <Icone n="aviso" /> {t('mjNenhum')}
  </p>
);

/** popup "Indecisos" (17/12): Sortear (roleta entre os marcados) ou Votar (o líder escolhe até 6 e todos votam) */
export function PopupIndecisos({ vista, n, enviar, fechar, aoJogar }: PropsPopup) {
  const [votar, setVotar] = useState(false);
  const m = useMarcados(vista, n, 'todos');
  const modo = (vt: boolean) => {
    setVotar(vt);
    m.setMarcados(() => (vt ? [] : m.todos));
  };
  return (
    <Moldura titulo={t('mjIndecisos')} fechar={fechar}>
      <div class="linha modos-abas" role="radiogroup" aria-label={t('mjIndecisos')}>
        <button class={'chip' + (!votar ? ' ativo' : '')} role="radio" aria-checked={!votar} onClick={() => modo(false)}>
          <Icone n="dado" /> {t('mjSortear')}
        </button>
        <button class={'chip' + (votar ? ' ativo' : '')} role="radio" aria-checked={votar} onClick={() => modo(true)}>
          <Icone n="pessoas" /> {t('mjVotar')}
        </button>
      </div>
      <p class="mini" style={{ margin: '8px 0 0' }}>
        {votar ? `${t('vtMax', { n: MAX_VOTACAO })} · ${m.ids.length}/${MAX_VOTACAO}` : t('mjQuaisJogos')}
      </p>
      <ListaMarcar vista={vista} dao={m.dao} marcados={m.ids} setMarcados={m.setMarcados} max={votar ? MAX_VOTACAO : undefined} />
      {!m.ids.length && <Nenhum />}
      <button
        class="botao grande"
        style={{ width: '100%', marginTop: 10 }}
        disabled={!m.ids.length}
        onClick={() => {
          enviar(votar ? { tipo: 'votacao', id: '', jogos: m.ids } : { tipo: 'aleatorio', id: '', jogos: m.ids });
          aoJogar();
        }}
      >
        <Icone n={votar ? 'pessoas' : 'dado'} /> {votar ? t('mjVotar') : t('mjSortear')}
      </button>
    </Moldura>
  );
}

/** popup "Torneio": jogos que podem sair, 3/5 jogos, começar; "Ver placar" mostra o placar da sala */
export function PopupTorneio({ vista, n, enviar, fechar, aoJogar }: PropsPopup) {
  const m = useMarcados(vista, n, 'todos');
  const [nT, setNT] = useState<number>(N_TORNEIO[0]);
  const [placar, setPlacar] = useState(false);
  return (
    <Moldura titulo={t('mjTorneio')} fechar={fechar}>
      <button class="botao sec" style={{ width: '100%', marginTop: 8 }} onClick={() => setPlacar(true)}>
        <Icone n="ouro" /> {t('plVer')}
      </button>
      <p class="mini" style={{ margin: '10px 0 0' }}>
        {t('mjQuaisJogos')}
      </p>
      <ListaMarcar vista={vista} dao={m.dao} marcados={m.ids} setMarcados={m.setMarcados} />
      {!m.ids.length && <Nenhum />}
      <div class="linha" style={{ marginTop: 10 }} role="radiogroup" aria-label={t('mjTorneio')}>
        {N_TORNEIO.map((x) => (
          <button key={x} class={'chip' + (nT === x ? ' ativo' : '')} role="radio" aria-checked={nT === x} onClick={() => setNT(x)}>
            {t('tnJogos', { n: x })}
          </button>
        ))}
      </div>
      <button
        class="botao grande"
        style={{ width: '100%', marginTop: 8 }}
        disabled={!m.ids.length}
        onClick={() => {
          enviar({ tipo: 'torneio', id: '', jogos: m.ids, n: nT });
          aoJogar();
        }}
      >
        <Icone n="taca" /> {t('tnComecar')}
      </button>
      {placar && <PopupPlacarSala vista={vista} fechar={() => setPlacar(false)} />}
    </Moldura>
  );
}

/** placar da sala (17/12): pontos por lugar de todos os jogos acabados nesta sala */
export function PopupPlacarSala({ vista, fechar }: { vista: VistaSala; fechar: () => void }) {
  const pl = vista.placarSala ?? {};
  const ids = [...new Set([...Object.keys(pl), ...vista.jogadores.filter((j) => j.ligado).map((j) => j.id)])].filter((id) => vista.jogadores.some((j) => j.id === id));
  const vazio = !Object.values(pl).some((p) => p > 0);
  return (
    <Moldura titulo={t('plTitulo')} fechar={fechar}>
      {vazio ? (
        <p class="mini">{t('plVazio')}</p>
      ) : (
        <ol class="lista-placar">
          {podio(ids, pl).map((p) => {
            const j = vista.jogadores.find((x) => x.id === p.id)!;
            return (
              <li key={p.id} class="linha">
                <b>{p.lugar}.º</b>
                <Boneco j={j} tam={36} />
                <span class="cresce">{j.nome}</span>
                <b>{p.pontos}</b>
              </li>
            );
          })}
        </ol>
      )}
    </Moldura>
  );
}

/** votação de jogos (17/12): cada pessoa toca no jogo que quer; no fim, o vencedor com "Jogar" e "Mostrar tutorial" (líder) */
export function Votacao({ vista, eu, enviar, tv }: { vista: VistaSala; eu?: string; enviar: (a: AcaoSala) => void; tv?: boolean }) {
  const v = vista.votacao;
  if (!v) return null;
  const lider = !tv && vista.vipId === eu;
  const humanos = vista.jogadores.filter((j) => j.ligado && !j.bot);
  const meu = eu ? v.votos[eu] : undefined;
  const espera = !lider && !tv && <p class="centro mini">{t('esperaVip', { nome: vista.jogadores.find((j) => j.id === vista.vipId)?.nome ?? '…' })}</p>;
  const cancelar = lider && (
    <button class="botao sec" onClick={() => enviar({ tipo: 'votacao', id: '', jogos: [] })}>
      {t('vtCancelar')}
    </button>
  );
  if (v.jogo) {
    const jogo = v.jogo;
    return (
      <div class={'pag votacao' + (tv ? ' tv' : '')}>
        <h1 class="centro">{t('vtVenceu')}</h1>
        <div class="vt-vencedor">
          <IconeJogo id={jogo} />
          <b>{nomeDe(jogo, vista)}</b>
        </div>
        {lider && (
          <div class="vt-botoes">
            <button class="botao grande" onClick={() => enviar({ tipo: 'jogar', id: '', jogo })}>
              <SvgPlay /> {t('jogar')}
            </button>
            <button class="botao sec" onClick={() => enviar({ tipo: 'jogar', id: '', jogo, tutorial: true })}>
              <Icone n="olhos" /> {t('vtMostrarTut')}
            </button>
            {cancelar}
          </div>
        )}
        {espera}
      </div>
    );
  }
  const votaram = humanos.filter((j) => v.votos[j.id]).length;
  return (
    <div class={'pag votacao' + (tv ? ' tv' : '')}>
      <h1 class="centro">{t('vtTitulo')}</h1>
      {!tv && <p class="centro mini">{t('vtToque')}</p>}
      <ol class="vt-lista">
        {v.opcoes.map((id) => {
          const quem = humanos.filter((j) => v.votos[j.id] === id);
          // 17/12: quadrado grande (arte + nome em baixo), 2 por linha; por baixo, a plaquinha só com os bichos de quem votou
          const dentro = (
            <>
              <IconeJogo id={id} />
              <b>{nomeDe(id, vista)}</b>
            </>
          );
          return (
            <li key={id}>
              {tv ? (
                <div class="vt-op">{dentro}</div>
              ) : (
                <button class={'vt-op' + (meu === id ? ' on' : '')} aria-pressed={meu === id} onClick={() => enviar({ tipo: 'votar', id: '', jogo: id })}>
                  {dentro}
                </button>
              )}
              <div class="vt-placa" aria-label={quem.map((j) => j.nome).join(', ')}>
                {quem.map((j) => (
                  <Avatar key={j.id} n={j.avatar} tam={tv ? 56 : 28} />
                ))}
              </div>
            </li>
          );
        })}
      </ol>
      <p class="centro mini">{t('vtVotos', { n: votaram, t: humanos.length })}</p>
      {lider && (
        <div class="vt-botoes">
          <button class="botao" onClick={() => enviar({ tipo: 'votacao_fechar', id: '' })}>
            {t('vtFechar')}
          </button>
          {cancelar}
        </div>
      )}
      {espera}
    </div>
  );
}

/** a roleta: passa pelos jogos e abranda até parar no sorteado (sem movimento: mostra logo o sorteado) */
export function Roleta({ vista, agora, tv }: { vista: VistaSala; agora: () => number; tv?: boolean }) {
  const r = vista.roleta;
  const [, setTic] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTic((x) => x + 1), 90);
    return () => clearInterval(id);
  }, []);
  if (!r) return null;
  const falta = r.ate - agora();
  const parado = falta <= 400 || matchMedia('(prefers-reduced-motion: reduce)').matches;
  // abranda: o passo cresce à medida que o fim se aproxima
  const i = parado ? r.opcoes.indexOf(r.jogo) : Math.floor(Math.sqrt(Math.max(0, 3000 - falta)) / 3) % r.opcoes.length;
  return (
    <div class={'popup roleta' + (tv ? ' tv' : '')} role="dialog" aria-modal="true" aria-label={t('roletaGira')}>
      <div class="cartao centro">
        <p class="mini">{vista.torneio ? `${t('tnTitulo')} · ${t('tnJogoN', { a: vista.torneio.feitos.length + 1, b: vista.torneio.total })}` : t('mjAleatorio')}</p>
        <h2 aria-live="polite">
          <Icone n={parado ? 'alvo' : 'dado'} /> {nomeDe(r.opcoes[i] ?? r.jogo, vista)}
        </h2>
        {!parado && <p class="mini">{t('roletaGira')}</p>}
      </div>
    </div>
  );
}

/** placar do torneio: entre jogos ("Jogo 2 de 5", pontos ganhos) e no fim (pódio); o líder segue ou sai */
export function PlacarTorneio({ vista, lider, enviar, tv }: { vista: VistaSala; lider: boolean; enviar: (a: AcaoSala) => void; tv?: boolean }) {
  const tn = vista.torneio;
  if (!tn) return null;
  const ids = [...new Set([...Object.keys(tn.placar), ...vista.jogadores.filter((j) => j.ligado).map((j) => j.id)])].filter((id) => vista.jogadores.some((j) => j.id === id));
  const fim = tn.fase === 'fim';
  const ultimo = tn.feitos[tn.feitos.length - 1];
  return (
    <div class={'pag placar-torneio' + (tv ? ' tv' : '')}>
      <h1 class="centro">
        <Icone n="taca" /> {fim ? t('tnCampeao') : t('tnJogoN', { a: tn.feitos.length, b: tn.total })}</h1>
      {ultimo && !fim && <p class="centro mini">{nomeDe(ultimo, vista)}</p>}
      {fim ? (
        <PodioEscada sala={vista} podio={podioTorneio(tn, ids)} tv={tv} />
      ) : (
        <ol class="cartao lista-placar">
          {podioTorneio(tn, ids).map((p) => {
            const j = vista.jogadores.find((x) => x.id === p.id)!;
            return (
              <li key={p.id} class="linha">
                <b>{p.lugar}.º</b>
                <Boneco j={j} tam={tv ? 64 : 36} />
                <span class="cresce">{j.nome}</span>
                {!!tn.ultimo[p.id] && <small>+{tn.ultimo[p.id]}</small>}
                <b>{p.pontos}</b>
              </li>
            );
          })}
        </ol>
      )}
      {lider ? (
        <div class="linha">
          {!fim && (
            <button class="botao cresce" onClick={() => enviar({ tipo: 'torneio_prox', id: '' })}>
              <SvgPlay /> {t('tnProximo')}
            </button>
          )}
          <button class={'botao' + (fim ? ' cresce' : ' sec')} onClick={() => enviar({ tipo: 'menu', id: '' })}>
            {fim ? t('menu') : t('tnSair')}
          </button>
        </div>
      ) : (
        !tv && <p class="centro mini">{t('esperaVip', { nome: vista.jogadores.find((j) => j.id === vista.vipId)?.nome ?? '…' })}</p>
      )}
    </div>
  );
}
