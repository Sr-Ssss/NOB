import type { VistaSala } from '../../core/sala';
import { IcoEspiao } from './icones';
import { t } from '../../core/i18n';
import { nomeDe } from '../5050/tv';
import { PodioEscada } from '../../ui/podio';
import { Campos, Circulo, Fichas, Letra, Relogio, Resultado, nomeEquipa, palavrasDe, rondaTexto, textoPista } from './comuns';
import { LADOS, type Lado, type VistaWifi } from './regras';

export interface PropsWifi {
  sala: VistaSala;
  v: VistaWifi;
  agora: () => number;
}

/** metade de uma equipa (a cor diz qual): Criptógrafo + fichas, campos de senha com as pistas e o momento da ronda */
export function Metade({ sala, v, l }: { sala: VistaSala; v: VistaWifi; l: Lado }) {
  const r = v.revelacao?.lado === l ? v.revelacao : null;
  // a responder, as duas equipas jogam: a dona das pistas descodifica, a outra rouba (ronda 1: cada uma as suas)
  const emJogo = v.fase === 'responder' && v.passos[l] === 'descodificar';
  const apagada = v.fase === 'revelar' && v.turno !== l;
  const pistas = v.pistas[l];
  const quem = v.fase === 'responder' && (
    <div class="wf-quem">
      {v.passos[l] === 'intercetar' && <span class="wf-roubam">
          <IcoEspiao />
        </span>}
      {v.respondentes[l].map((id) => (
        <Circulo key={id} sala={sala} id={id} tam={64} ok={v.confirmados[l].includes(id)} />
      ))}
    </div>
  );
  return (
    <section class={'wf-metade eq-' + l + (apagada ? ' apagada' : '')} aria-label={nomeEquipa(l)}>
      <div class="wf-cab">
        {v.criptografos[l] && <Circulo sala={sala} id={v.criptografos[l]} tam={110} chave ok={v.fase === 'pistas' && v.enviaram.includes(l)} />}
        <Fichas f={v.fichas[l]} />
      </div>
      <Campos historico={v.historico[l]} acesas={r?.codigo} novo={r ? v.ronda : undefined} />
      {emJogo && pistas ? (
        <div class="wf-agora">
          {pistas.map((p, i) => (
            <div key={i} class="wf-agora-pista">
              <b>?</b> {textoPista(p)}
            </div>
          ))}
          {quem}
        </div>
      ) : (
        quem
      )}
      {r && (
        <div class="wf-revela">
          <Letra cls="wf-codigo">{r.codigo.join(' · ')}</Letra>
          <Resultado v={v} />
        </div>
      )}
    </section>
  );
}

/** as 2 metades + relógio e ronda ao centro (TV; também a audiência sem TV no telemóvel) */
export function Palco({ sala, v, agora }: PropsWifi) {
  return (
    <div class="wf-palco">
      <Metade sala={sala} v={v} l="b" />
      <Metade sala={sala} v={v} l="p" />
      <div class="wf-centro">
        <Relogio v={v} agora={agora} />
        <Letra cls="wf-ronda">{rondaTexto(v)}</Letra>
      </div>
    </div>
  );
}

/** equipas / palavras: cada metade com os seus bonecos (visto = pronto) */
function Equipas({ sala, v, prontos }: { sala: VistaSala; v: VistaWifi; prontos?: boolean }) {
  return (
    <div class={'wf-palco' + (prontos ? ' palavras' : '')}>
      {LADOS.map((l) => (
        <section key={l} class={'wf-metade eq-' + l} aria-label={nomeEquipa(l)}>
          <Letra cls="wf-nome">{nomeEquipa(l)}</Letra>
          <div class="wf-membros">
            {v.equipas[l].map((id) => (
              <div key={id} class="wf-membro">
                <Circulo sala={sala} id={id} tam={130} ok={prontos && v.prontos.includes(id)} />
                <span>{nomeDe(sala, id)}</span>
              </div>
            ))}
          </div>
          {prontos && <Campos historico={[]} />}
        </section>
      ))}
    </div>
  );
}

export function TvWifi({ sala, v, agora, selFim = 0, onOutraVez, onMenu }: PropsWifi & { selFim?: number; onOutraVez: () => void; onMenu: () => void }) {
  return (
    <div class="pag tv jogo-wifi">
      {/* pausa por saída: o aviso próprio (src/ui/saidas.tsx) explica */}
      {v.restante !== null && !sala.pausaSaida && <div class="aviso">{t('pausa')}</div>}
      {v.fase === 'equipas' && (
        <>
          <Letra cls="wf-titulo">{t('swLiderMonta')}</Letra>
          <Equipas sala={sala} v={v} />
        </>
      )}
      {/* palavras: equipas e campos maiores; a frase longa vai para baixo, mais pequena */}
      {v.fase === 'palavras' && (
        <>
          <Equipas sala={sala} v={v} prontos />
          <Letra cls="wf-titulo baixo">{t('swPalavrasTitulo')}</Letra>
          <Relogio v={v} agora={agora} />
        </>
      )}
      {(v.fase === 'pistas' || v.fase === 'responder' || v.fase === 'revelar') && <Palco sala={sala} v={v} agora={agora} />}
      {v.fase === 'fim' && (
        <div class="wf-fim">
          <Letra cls={'wf-titulo' + (v.vencedor ? ' eq-txt-' + v.vencedor : '')}>{v.vencedor ? t('swGanharam', { eq: nomeEquipa(v.vencedor) }) : t('fim')}</Letra>
          <PodioEscada sala={sala} podio={v.podio} tv />
          <div class="wf-fim-palavras">
            {LADOS.map((l) => (
              <div key={l} class={'wf-faixa eq-' + l}>
                <Fichas f={v.fichas[l]} />
                <Campos historico={[]} palavras={palavrasDe(v, l, sala.idioma)} />
              </div>
            ))}
          </div>
          <div class="linha">
            <button class={'botao' + (selFim === 0 ? ' foco' : '')} onClick={onOutraVez}>
              {t('jogarOutraVez')}
            </button>
            <button class={'botao sec' + (selFim === 1 ? ' foco' : '')} onClick={onMenu}>
              {t('menu')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
