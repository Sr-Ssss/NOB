import type { ComponentChildren } from 'preact';
import { IcoAlvo, IcoErro } from '../../tutorial/icones';
import { IcoCerto, IcoChave, IcoVisto } from './icones';
import type { VistaSala } from '../../core/sala';
import { t } from '../../core/i18n';
import { Avatar, Temporizador } from '../../ui/comuns';
import { avatarDe } from '../5050/tv';
import { MAX_RONDAS, textoPalavra, type Entrada, type Lado, type VistaWifi } from './regras';
import './wifi.css';

/* visual "Campos de senha" v2: equipas Azuis × Laranjas (info/jogos/encriptado.md → Design novo) */

export function nomeEquipa(l: Lado): string {
  return l === 'b' ? t('swBrancos') : t('swPretos');
}

export function textoPista(p: string): string {
  return p || t('swSemPista');
}

/** o próximo Criptógrafo da equipa (roda a cada ronda; só para mostrar) */
export function proximoCripto(v: VistaWifi, l: Lado): string {
  const eq = v.equipas[l];
  return eq.length ? eq[v.ronda % eq.length] : '';
}

/** letra grande "desenhada": branca com contorno preto */
export function Letra({ children, cls = '' }: { children: ComponentChildren; cls?: string }) {
  return <div class={'wf-letra ' + cls}>{children}</div>;
}

/** boneco num círculo branco; visto = feito; chave = Criptógrafo */
export function Circulo({ sala, id, tam, ok, chave }: { sala: VistaSala; id: string; tam: number; ok?: boolean; chave?: boolean }) {
  return (
    <span class="wf-circ" style={{ width: tam, height: tam }}>
      <Avatar n={avatarDe(sala, id)} tam={Math.round(tam * 0.76)} />
      {ok && (
        <i class="wf-ok">
          <IcoVisto />
        </i>
      )}
      {chave && (
        <i class="wf-chave" aria-label={t('swCriptografo')}>
          <IcoChave />
        </i>
      )}
    </span>
  );
}

/** 2 lugares de alvo + 2 de erro (desenhos, iguais aos do tutorial); vazio tracejado, ganho = círculo branco */
export function Fichas({ f }: { f: { alvo: number; erro: number } }) {
  return (
    <div class="wf-fichas">
      {[0, 1].map((i) => (
        <span key={'a' + i} class={'wf-ficha' + (f.alvo > i ? ' ganha' : '')} aria-label={t('swIntercecao')}>
          <IcoAlvo />
        </span>
      ))}
      {[0, 1].map((i) => (
        <span key={'e' + i} class={'wf-ficha erro' + (f.erro > i ? ' ganha' : '')} aria-label={t('swErro')}>
          <IcoErro />
        </span>
      ))}
    </div>
  );
}

/** 4 campos de senha numerados ("••••" ou a palavra) e, por baixo de cada um, as pistas dessa palavra */
export function Campos({ historico, acesas, novo, palavras }: { historico: Entrada[]; acesas?: number[]; novo?: number; palavras?: string[] }) {
  return (
    <div class="wf-campos">
      {[1, 2, 3, 4].map((n) => (
        <div key={n} class="wf-col">
          <div class={'wf-campo' + (acesas?.includes(n) ? ' aceso' : '')}>
            <b>{n}</b>
            <span class={palavras ? 'palavra' : ''}>{palavras ? palavras[n - 1] : '••••'}</span>
          </div>
          {historico.flatMap((h, hi) =>
            h.codigo.map((c, k) =>
              c === n ? (
                <div key={hi + ':' + k} class={'wf-pista' + (h.pistas[k] ? '' : ' vazia') + (novo === h.ronda ? ' nova' : '')}>
                  {textoPista(h.pistas[k])}
                </div>
              ) : null,
            ),
          )}
        </div>
      ))}
    </div>
  );
}

export function rondaTexto(v: VistaWifi): string {
  return v.ronda > MAX_RONDAS ? t('swRondaExtra') : `${v.ronda}/${MAX_RONDAS}`;
}

export function Tempo({ v, agora }: { v: VistaWifi; agora: () => number }) {
  if (!v.terminaEm && v.restante === null) return null;
  return <Temporizador terminaEm={v.terminaEm} restante={v.restante} agora={agora} />;
}

export function Relogio({ v, agora }: { v: VistaWifi; agora: () => number }) {
  if (!v.terminaEm && v.restante === null) return null;
  return (
    <div class="wf-relogio">
      <Temporizador terminaEm={v.terminaEm} restante={v.restante} agora={agora} />
    </div>
  );
}

/** o que aconteceu na revelação (texto curto com ícone) */
export function Resultado({ v }: { v: VistaWifi }) {
  const r = v.revelacao;
  if (!r) return null;
  const o: Lado = r.lado === 'b' ? 'p' : 'b';
  return (
    <div class="wf-resultado">
      {r.intercecao && <div class={'eq-txt-' + o}>{r.intercetou ? <><IcoAlvo /> {t('swIntercetou', { eq: nomeEquipa(o) })}</> : t('swNaoIntercetou', { eq: nomeEquipa(o) })}</div>}
      <div class={'eq-txt-' + r.lado}>{r.errou ? <><IcoErro /> {t('swErrou', { eq: nomeEquipa(r.lado) })}</> : <><IcoCerto /> {t('swAcertou', { eq: nomeEquipa(r.lado) })}</>}</div>
    </div>
  );
}

/** as palavras de uma equipa (fim) */
export function palavrasDe(v: VistaWifi, l: Lado, idioma: string): string[] {
  return (v.palavrasFim?.[l] ?? []).map((w) => textoPalavra(w, idioma));
}
