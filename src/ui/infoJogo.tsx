import { useEffect, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { t, nomeJogo } from '../core/i18n';

/**
 * Botões do topo iguais em todos os jogos (pedido de 09/12): círculo branco, traço escuro, ícone desenhado,
 * sem estilo temático. `BotaoInfo` abre o popup de informação comum (por cima de tudo, z-index 9000).
 * Cada jogo dá o conteúdo em `info.tsx` (tipo `InfoJogo`): objetivo, peças/papéis com ícone e cor, passos, como se ganha.
 */

/** texto nas duas línguas (escolhido com nomeJogo, como os nomes dos jogos) */
export type Txt = { pt: string; en: string };

/** `string` = já traduzido com t() (ex. Rei e o Dragão reaproveita rdObj_*) */
/** `cor2` = segunda cor (ex. papel do Rei que pode ser de uma equipa ou da outra): ícone e nome meio-a-meio */
export type ItemInfo = { ico: ComponentChildren; cor: string; cor2?: string; titulo: Txt | string; texto: Txt | string };

export type InfoJogo = {
  nome: Txt | string;
  /** cor do jogo: faixa do cabeçalho */
  cor: string;
  /** ícone grande do cabeçalho */
  ico?: ComponentChildren;
  objetivo: Txt | string;
  /** papéis, equipas, cartas, peças: o que cada um é / faz */
  pecas?: { titulo: Txt | string; itens: ItemInfo[] };
  /** passos de uma ronda, por ordem */
  passos?: ItemInfo[];
  /** como se ganha / perde */
  fim?: ItemInfo[];
};

/** jogos ainda sem info.tsx: só nome + o texto de ajuda antigo */
export const infoSimples = (nome: string, texto: string, cor = '#534ab7'): InfoJogo => ({ nome, cor, objetivo: texto });

const tx = (x: Txt | string) => (typeof x === 'string' ? x : nomeJogo(x));

/** ícone "i" do botão */
export function IcoInfo() {
  return (
    <svg viewBox="0 0 40 40" width="24" height="24" aria-hidden="true">
      <circle cx="20" cy="11" r="3.6" fill="currentColor" />
      <path d="M15 18 H22 V30 M15 30 H26" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}

/** ícone do menu da partida: pausa (duas barras) */
export function IcoPausa() {
  return (
    <svg viewBox="0 0 40 40" width="24" height="24" aria-hidden="true">
      <rect x="10" y="8" width="7" height="24" rx="2" fill="currentColor" />
      <rect x="23" y="8" width="7" height="24" rx="2" fill="currentColor" />
    </svg>
  );
}

function IcoFechar() {
  return (
    <svg viewBox="0 0 40 40" width="22" height="22" aria-hidden="true">
      <path d="M10 10 L30 30 M30 10 L10 30" stroke="currentColor" stroke-width="5" stroke-linecap="round" />
    </svg>
  );
}

function Item({ it, n }: { it: ItemInfo; n?: number }) {
  return (
    <li class={'ij-item' + (it.cor2 ? ' duas' : '')} style={{ '--ij-cor': it.cor, '--ij-cor2': it.cor2 ?? it.cor }}>
      <b>
        {n !== undefined && <span class="ij-num">{n}</span>}
        <span class="ij-ico">{it.ico}</span> <span class="ij-nome">{tx(it.titulo)}</span>
      </b>{' '}
      — {tx(it.texto)}
    </li>
  );
}

/** popup de informação: por cima de tudo (portal no body), igual em todos os jogos */
export function PopupInfo({ info, fechar }: { info: InfoJogo; fechar: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && fechar();
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [fechar]);
  return createPortal(
    <div class="ij-veu" onClick={fechar}>
      <div class="ij-cartao" role="dialog" aria-modal="true" aria-label={t('comoJogar')} onClick={(e) => e.stopPropagation()}>
        <header class="ij-cabeca" style={{ background: info.cor }}>
          {info.ico && <span class="ij-cabeca-ico">{info.ico}</span>}
          <span class="ij-cabeca-txt">
            <small>{t('comoJogar')}</small>
            <b>{tx(info.nome)}</b>
          </span>
          <button class="ij-fechar" aria-label={t('fechar')} onClick={fechar} autoFocus>
            <IcoFechar />
          </button>
        </header>
        <div class="ij-corpo">
          <CorpoInfo info={info} />
          <button class="botao grande ij-fechar-fim" onClick={fechar}>
            {t('fechar')}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** o texto da info (objetivo, peças, passos, fim): no popup "i" e embutido no popup do jogo do menu (17/12) */
export function CorpoInfo({ info }: { info: InfoJogo }) {
  return (
    <>
      <p class="ij-objetivo">{tx(info.objetivo)}</p>
      {info.pecas && (
        <>
          <h3>{tx(info.pecas.titulo)}</h3>
          <ul class="ij-lista">
            {info.pecas.itens.map((it, i) => (
              <Item key={i} it={it} />
            ))}
          </ul>
        </>
      )}
      {info.passos && (
        <>
          <h3>{t('ijPassos')}</h3>
          <ol class="ij-lista">
            {info.passos.map((it, i) => (
              <Item key={i} it={it} n={i + 1} />
            ))}
          </ol>
        </>
      )}
      {info.fim && (
        <>
          <h3>{t('ijFim')}</h3>
          <ul class="ij-lista">
            {info.fim.map((it, i) => (
              <Item key={i} it={it} />
            ))}
          </ul>
        </>
      )}
    </>
  );
}

/** botão ⓘ comum do topo */
export function BotaoInfo({ info }: { info: InfoJogo }) {
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <button class="botao-topo" aria-label={t('comoJogar')} title={t('comoJogar')} onClick={() => setAberto(true)}>
        <IcoInfo />
      </button>
      {aberto && <PopupInfo info={info} fechar={() => setAberto(false)} />}
    </>
  );
}
