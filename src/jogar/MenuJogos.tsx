import { useState } from 'preact/hooks';
import { Miniatura } from '../tutorial/Tutorial';
import { TUTORIAIS } from '../tutorial/registo';
import { t } from '../core/i18n';
import { Icone } from '../ui/icones';
import { CATALOGO, descricao, motivo, nome, nomeTipo, ordenarMenu, type InfoJogo } from '../core/jogos';
import type { AcaoSala, VistaSala } from '../core/sala';
import { textoMotivo } from '../tv/Tv';
import { COM_ECRAS, acaoDefinir, opcoesNaVista } from '../jogos/ecras';
import { Boneco, Pensando } from '../ui/comuns';
import { PopupIndecisos, PopupTorneio } from '../ui/modos';
import { IconeJogo } from '../ui/IconeJogo';
import { SvgDado, SvgPessoas, SvgPlateiaJogo, SvgPlay, SvgRelogio, SvgTaca } from '../ui/iconesMenu';
import { CorpoInfo } from '../ui/infoJogo';
import { infoDe } from '../ui/ComoJogar';

/**
 * Menu de jogos do telemóvel do líder (com e sem TV; pedido de 20/11):
 * sem pesquisa nem filtros; os que dão para jogar em cima, por duração; os que não dão no fim, esbatidos com o porquê.
 * Tocar num jogo abre o popup dele (vídeo, opções (engrenagem), "Mostrar tutorial a todos", "Jogar").
 */
export function MenuJogos({ vista, enviar, fechar, lider = true }: { vista: VistaSala; enviar: (a: AcaoSala) => void; fechar: () => void; lider?: boolean }) {
  const [aberto, setAberto] = useState<string | null>(null);
  const [modos, setModos] = useState<'indecisos' | 'torneio' | null>(null);
  const n = vista.jogadores.filter((j) => j.ligado && !j.plateia).length;
  const p = vista.jogadores.filter((j) => j.ligado && j.plateia).length;
  const lista = ordenarMenu(CATALOGO, n, vista.semTv, p);
  const jogo = lista.find((j) => j.id === aberto);

  return (
    <div class="pag menu-tel">
      {/* menu A (10/12): tudo centrado; título ao meio, ✕ no canto; 2 botões de modo; grelha de 2 colunas.
          Quem não é líder (17/12) vê a mesma lista, a info e os tutoriais, mas não escolhe: sem modos nem "Jogar" */}
      <div class="menu-tel-topo">
        <h2>{lider ? t('escolherJogo') : t('mjVerJogos')}</h2>
        <button class="chip" onClick={fechar} aria-label={t('fecharMenu')}>
          ✕
        </button>
      </div>
      {/* modos: "Indecisos" (sortear ou votar) e "Torneio" abrem cada um o seu popup (src/ui/modos.tsx) */}
      {lider && (
        <div class="menu-tel-modos">
          <button class="botao modo-aleatorio" onClick={() => setModos('indecisos')}>
            <SvgDado /> {t('mjIndecisos')}
          </button>
          <button class="botao modo-torneio" onClick={() => setModos('torneio')}>
            <SvgTaca /> {t('mjTorneio')}
          </button>
        </div>
      )}
      <ol class="lista-tel">
        {lista.map((j) => {
          const m = motivo(j, n, vista.semTv, p);
          return (
            <li key={j.id}>
              <button class={'cartao item-tel' + (m ? ' esbatido' : '')} onClick={() => setAberto(j.id)} title={m ? textoMotivo(j, n, vista.semTv, p) : undefined}>
                {/* 17/12: lista larga — arte à esquerda; tempo e jogadores no canto de cima à direita; todos os tipos em baixo */}
                <IconeJogo id={j.id} />
                <span class="item-tel-texto">
                  <small class="canto-tel">
                    <SvgPlateiaJogo tem={!!j.plateia} titulo={t(j.plateia ? 'comPlateia' : 'semPlateia')} />
                    <SvgRelogio /> {j.minutos}
                    <SvgPessoas /> {j.min}–{j.max}
                  </small>
                  <b>{nome(j, vista.idioma)}</b>
                  <span class="tipos-tel">
                    {j.tipos.map((tp) => (
                      <small key={tp} class="chip tipo-tel">{nomeTipo(tp, vista.idioma)}</small>
                    ))}
                  </span>
                  {m && <small class="meta">{curto(m)}</small>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      {modos === 'indecisos' && <PopupIndecisos vista={vista} n={n} enviar={enviar} fechar={() => setModos(null)} aoJogar={fechar} />}
      {modos === 'torneio' && <PopupTorneio vista={vista} n={n} enviar={enviar} fechar={() => setModos(null)} aoJogar={fechar} />}
      {jogo && <PopupJogo j={jogo} vista={vista} n={n} enviar={enviar} fechar={() => setAberto(null)} aoJogar={fechar} lider={lider} />}
    </div>
  );
}

/** porquê curto no cartão do menu (o longo fica no popup do jogo) */
function curto(m: NonNullable<ReturnType<typeof motivo>>): string {
  if (m.tipo === 'em_breve') return t('mjCurtoEmBreve');
  if (m.tipo === 'tv') return t('mjCurtoTv');
  if (m.tipo === 'poucos') return t('mjCurtoMin', { n: m.precisa });
  return t('mjCurtoMax', { n: m.max });
}

/** popup de um jogo: vídeo do tutorial, engrenagem (opções num 2.º popup por cima), "Mostrar tutorial a todos" e "Jogar" */
function PopupJogo({ j, vista, n, enviar, fechar, aoJogar, lider }: { j: InfoJogo; vista: VistaSala; n: number; enviar: (a: AcaoSala) => void; fechar: () => void; aoJogar: () => void; lider: boolean }) {
  const [opcoes, setOpcoes] = useState(false);
  const [tutorial, setTutorial] = useState(false);
  const [verTut, setVerTut] = useState(false);
  const Tut = TUTORIAIS[j.id];
  const p = vista.jogadores.filter((x) => x.ligado && x.plateia).length;
  const m = motivo(j, n, vista.semTv, p);
  const info = infoDe(j.id);
  // opções do jogo (sem TV não há as dos jogos "só com TV"); só o líder as muda
  const reg = lider ? COM_ECRAS.find((x) => x.id === j.id && !(x.soTv && vista.semTv)) : undefined;
  return (
    <>
      {Tut && verTut && (
        <div class="tut-popup" role="dialog" aria-modal="true" aria-label={t('tutorial')}>
          <Tut aoAcabar={() => setVerTut(false)} falar />
          <button class="botao-icone tut-popup-fechar" onClick={() => setVerTut(false)} aria-label={t('fechar')} title={t('fechar')}>
            ✕
          </button>
        </div>
      )}
      <div class="popup" onClick={fechar}>
        <div class="cartao popup-jogo" role="dialog" aria-modal="true" aria-label={nome(j, vista.idioma)} onClick={(e) => e.stopPropagation()}>
          <div class="topo">
            {reg ? (
              <button class="botao-icone" onClick={() => setOpcoes(true)} aria-label={t('mjOpcoes')} title={t('mjOpcoes')}>
                <Icone n="engrenagem" tam="1.6em" />
              </button>
            ) : (
              <span />
            )}
            <button class="botao-icone" onClick={fechar} aria-label={t('fechar')} title={t('fechar')}>
              ✕
            </button>
          </div>
          {Tut ? (
            <button class="video video-tut" onClick={() => setVerTut(true)} aria-label={t('tutorial')}>
              {/* o tutorial já a rodar em pequeno; tocar abre-o em grande */}
              <Miniatura Tut={Tut} />
            </button>
          ) : (
            <div class="video">
              <span>
                <SvgPlay /> {t('videoEmBreve')}
              </span>
            </div>
          )}
          <h2 style={{ margin: '10px 0 0' }}>{nome(j, vista.idioma)}</h2>
          <p class="linha tipos-jogo">
            {j.tipos.map((tp) => (
              <span key={tp} class="chip">
                {nomeTipo(tp, vista.idioma)}
              </span>
            ))}
          </p>
          <p class="desc">{descricao(j, vista.idioma)}</p>
          <p class="mini">
            <SvgPlateiaJogo tem={!!j.plateia} titulo={t(j.plateia ? 'comPlateia' : 'semPlateia')} /> <Icone n="relogio" /> {t('minutosN', { m: j.minutos })} · <Icone n="pessoas" /> {t('jogadoresN', { a: j.min, b: j.max })}
          </p>
          {m ? (
            <p class="porque">
              <Icone n="aviso" /> {textoMotivo(j, n, vista.semTv, p)}
            </p>
          ) : !lider ? (
            <p class="porque">
              <Icone n="coroa" /> {t('mjLiderEscolhe')}
            </p>
          ) : (
            <>
              <label class="linha">
                <input type="checkbox" checked={tutorial} onChange={(e) => setTutorial(e.currentTarget.checked)} /> {t('mjTutorialTodos')}
              </label>
              <button
                class="botao grande"
                style={{ width: '100%', marginTop: 10 }}
                onClick={() => {
                  enviar({ tipo: 'jogar', id: '', jogo: j.id, tutorial });
                  aoJogar();
                }}
              >
                <SvgPlay /> {t('jogar')}
              </button>
            </>
          )}
          {/* info completa do jogo (a mesma do botão "i" dentro do jogo), por baixo, para ler (17/12) */}
          {info && (
            <section class="info-no-popup" aria-label={t('comoJogar')}>
              <h3>{t('comoJogar')}</h3>
              <CorpoInfo info={info} />
            </section>
          )}
        </div>
      </div>
      {opcoes && reg && (
        <div class="popup por-cima" onClick={() => setOpcoes(false)}>
          <div class="cartao" role="dialog" aria-modal="true" aria-label={t('mjOpcoes')} onClick={(e) => e.stopPropagation()}>
            <div class="topo">
              <h3 style={{ margin: 0 }}>
                <Icone n="engrenagem" /> {nome(j, vista.idioma)}
              </h3>
              <button class="botao-icone" onClick={() => setOpcoes(false)} aria-label={t('fechar')}>
                ✕
              </button>
            </div>
            <div class="opcoes-jogo">{reg.e.opcoes.render({ def: opcoesNaVista(vista, reg), sala: vista, n, mudar: (d) => enviar(acaoDefinir(reg, d)) })}</div>
            <button class="botao sec" style={{ width: '100%', marginTop: 12 }} onClick={() => setOpcoes(false)}>
              {t('fechar')}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

/**
 * Depois de "Jogar" (todos os telemóveis): quem já está pronto; cada um carrega em "Pronto".
 * O líder tem "Cancelar" e "Forçar início". Começa sozinho quando todos estão prontos (src/core/sala.ts).
 */
export function Preparar({ vista, eu, enviar }: { vista: VistaSala; eu: string; enviar: (a: AcaoSala) => void }) {
  const p = vista.preparar;
  if (!p) return null;
  const j = CATALOGO.find((x) => x.id === p.jogo);
  const souLider = vista.vipId === eu;
  const meu = vista.jogadores.find((x) => x.id === eu);
  // a plateia não entra no "Pronto" (18/12)
  const gente = vista.jogadores.filter((x) => x.ligado && !x.bot && !x.plateia);
  const prontos = gente.filter((x) => x.pronto).length;
  return (
    <div class="popup">
      <div class="cartao centro" role="dialog" aria-modal="true" aria-label={j ? nome(j, vista.idioma) : ''}>
        <h2 style={{ margin: 0 }}>{j ? nome(j, vista.idioma) : ''}</h2>
        <p class="mini" style={{ margin: '4px 0 10px' }}>
          {t('prontos', { n: prontos, t: gente.length })}
        </p>
        <div class="fila-bonecos" style={{ marginBottom: 12 }}>
          {gente.map((x) => (
            <Boneco key={x.id} j={x} tam={48} marca={x.pronto ? '✓' : <Pensando />} />
          ))}
        </div>
        {!meu?.plateia && (
          <button class={'botao grande' + (meu?.pronto ? ' sec' : '')} style={{ width: '100%' }} onClick={() => enviar({ tipo: 'pronto', id: '', pronto: !meu?.pronto })}>
            {meu?.pronto ? t('prontoOk') : t('pronto')}
          </button>
        )}
        {souLider && (
          <div class="linha" style={{ marginTop: 10 }}>
            <button class="botao sec cresce" onClick={() => enviar({ tipo: 'preparar_cancelar', id: '' })}>
              {t('cancelar')}
            </button>
            <button class="botao sec cresce" onClick={() => enviar({ tipo: 'forcar', id: '' })}>
              <Icone n="avancar" /> {t('mjForcar')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
