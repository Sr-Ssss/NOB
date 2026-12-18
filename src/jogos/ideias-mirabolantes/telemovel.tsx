import { useEffect, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { SvgTri } from '../../ui/iconesMenu';
import { Icone } from './icones';
import type { AcaoSala } from '../../core/sala';
import { t } from '../../core/i18n';
import { Avatar, Temporizador } from '../../ui/comuns';
import { useEnviarNoFim } from '../../ui/enviarNoFim';
import { Tela } from '../../ui/tela';
import type { Traco } from '../../ui/tracos';
import { avatarDe, nomeDe } from '../5050/tv';
import { ETAPAS, MAX_NOME, MAX_PROBLEMA, MAX_SLOGAN, MOEDAS_MAX, type Problema } from './regras';
import { PontosCanto } from '../../ui/pontosCanto';
import { ETAPAS_TXT, Ficha, Palco, PlantaEnrolada, type PropsIdeias } from './comuns';
import { PodioEscada } from '../../ui/podio';
import { Espera, Progresso } from '../../ui/ecraunico';
import { CabecalhoJogo } from '../../ui/cabecalhoJogo';
import { infoIdeias } from './info';
import { useRascunho, useSoRascunho } from '../../ui/rascunho';
import { olhoFase } from '../../ui/olhoSegredo';
import { BotaoMudar } from '../../ui/mudar';

type Enviar = (a: AcaoSala) => void;
type FimTempo = { terminaEm: number; restante: number | null; agora: () => number };
const jogo = (enviar: Enviar, acao: Record<string, unknown>) => enviar({ tipo: 'jogo', acao: { id: '', ...acao } as never });

/** problema sorteado, editável */
function EscreverProblema({ sorteado, idioma, enviar, grupo, fim, fixo = false }: { sorteado: Problema | undefined; idioma: string; enviar: Enviar; grupo: string; fim: FimTempo; fixo?: boolean }) {
  const original = sorteado ? (idioma === 'en' ? sorteado.en : sorteado.pt) : '';
  // o rascunho sobrevive a remontar (passagem do anfitrião, recarregar): src/ui/rascunho.ts
  const [texto, setTexto] = useRascunho(grupo, 'texto', original);
  // tempo a acabar: se o problema foi mudado, envia-o (sem mudanças o anfitrião já usa o sorteado)
  useEnviarNoFim(fim.terminaEm, fim.restante, fim.agora, () => {
    if (!fixo && texto.trim() && texto.trim() !== original) jogo(enviar, { tipo: 'im_problema', texto: texto.trim() });
  });
  return (
    <div class="im-tel">
      {/* (18/12) só o problema (já vem um sorteado), o contador e Enviar */}
      <Ficha class="im-patente">
        <input value={texto} maxLength={MAX_PROBLEMA} readOnly={fixo} placeholder={t('imProblemaPh')} aria-label={t('imProblemaPh')} onInput={(e) => setTexto(e.currentTarget.value)} />
        <div class="mini direita">
          {texto.length}/{MAX_PROBLEMA}
        </div>
      </Ficha>
      <PlantaEnrolada />
      <button class="botao grande" onClick={() => jogo(enviar, { tipo: 'im_problema', texto: texto.trim() || original })}>
        {t('enviar')}
      </button>
    </div>
  );
}

/** canvas sobre papel quadriculado + nome + slogan */
function Inventar({ problema, enviar, grupo, fim }: { problema: string; enviar: Enviar; grupo: string; fim: FimTempo }) {
  const [tracos, setTracos] = useRascunho<Traco[]>(grupo, 'tracos', []);
  const [nome, setNome] = useRascunho(grupo, 'nome', '');
  const [slogan, setSlogan] = useRascunho(grupo, 'slogan', '');
  const [aviso, setAviso] = useState(false);
  // tempo a acabar: entrega o que houver (sem nome, o anfitrião põe "???")
  useEnviarNoFim(fim.terminaEm, fim.restante, fim.agora, () => {
    if (tracos.length || nome.trim()) jogo(enviar, { tipo: 'im_invencao', tracos, nome, slogan });
  });
  return (
    <div class="im-tel">
      <Ficha class="im-problema">
        <small>{t('imSeuProblema')}</small>
        <div>{problema}</div>
      </Ficha>
      <Tela
        planta
        tracos={tracos}
        mudar={(x) => {
          setTracos(x);
          setAviso(false);
        }}
      />
      <Ficha class="im-campos">
        <input placeholder={t('imNome')} aria-label={t('imNome')} value={nome} maxLength={MAX_NOME} onInput={(e) => (setNome(e.currentTarget.value), setAviso(false))} />
        <input placeholder={t('imSlogan')} aria-label={t('imSlogan')} value={slogan} maxLength={MAX_SLOGAN} onInput={(e) => setSlogan(e.currentTarget.value)} />
      </Ficha>
      {aviso && <p class="centro mini">{t('imVazio')}</p>}
      <button
        class="botao grande"
        onClick={() => {
          if (!tracos.length || !nome.trim()) return setAviso(true);
          jogo(enviar, { tipo: 'im_invencao', tracos, nome, slogan });
        }}
      >
        {t('imEntregar')}
      </button>
    </div>
  );
}

/** o inventor passa as etapas */
function Comando({ etapa, enviar, semTv }: { etapa: number; enviar: Enviar; semTv: boolean }) {
  const ultima = etapa >= ETAPAS - 1;
  return (
    <div class="im-tel">
      <h2 class="centro">{t('imSeuPitch')}</h2>
      <Ficha class={'im-patente im-passos' + (semTv ? ' so-num' : '')}>
        {ETAPAS_TXT.map((k, i) => (
          <span key={k} class={'im-passo' + (i <= etapa ? ' on' : '') + (i === etapa ? ' atual' : '')}>
            {t(k)}
          </span>
        ))}
        <small class="centro">
          {etapa + 1}/{ETAPAS}
        </small>
      </Ficha>
      <div class="linha">
        <button class="botao sec" disabled={etapa === 0} onClick={() => jogo(enviar, { tipo: 'im_etapa', etapa: etapa - 1 })}>
          <SvgTri rot={180} /> {t('imAnterior')}
        </button>
        {ultima ? (
          <button class="botao cresce" onClick={() => jogo(enviar, { tipo: 'im_acabei' })}>
            {t('imAcabei')}
          </button>
        ) : (
          <button class="botao cresce" onClick={() => jogo(enviar, { tipo: 'im_etapa', etapa: etapa + 1 })}>
            {t('imSeguinte')} <SvgTri />
          </button>
        )}
      </div>
    </div>
  );
}

/** moedas para a invenção que acabou de ser apresentada: toca na moeda n = dá n (pode mudar enquanto falta alguém) */
function DarMoedas({ sala, v, enviar }: Omit<PropsIdeias, 'agora'> & { enviar: Enviar }) {
  const p = v.pitch;
  const [n, setN] = useRascunho(`${sala.codigo}:ideias:m${v.atual}`, 'n', 0);
  if (!p) return null;
  return (
    <div class="im-tel im-dar">
      <Ficha class="im-dar-inv">
        <b class="im-mini-nome">{p.nome}</b>
        {p.slogan && <i>“{p.slogan}”</i>}
        <span class="im-inventor">
          <Avatar n={avatarDe(sala, p.inventor)} tam={32} /> {nomeDe(sala, p.inventor)}
        </span>
      </Ficha>
      <h2 class="centro">{t('imQuantas')}</h2>
      <div class="im-dar-moedas" role="radiogroup" aria-label={t('imQuantas')}>
        {Array.from({ length: MOEDAS_MAX }, (_, i) => (
          <button
            key={i}
            role="radio"
            aria-checked={n === i + 1}
            aria-label={String(i + 1)}
            class={'nota' + (i < n ? '' : ' usada')}
            onClick={() => {
              setN(i + 1);
              jogo(enviar, { tipo: 'im_moedas', n: i + 1 });
            }}
          />
        ))}
      </div>
      <b class="im-dar-n centro">{n || ''}</b>
    </div>
  );
}

function Eu({ sala, v, agora, eu, tag, enviar }: PropsIdeias & { eu: string; tag: string; enviar: Enviar }) {
  const participa = v.participantes.includes(eu);
  // sem TV, à espera vê-se o que a TV mostraria (um só ecrã)
  const palco = <Palco sala={sala} v={v} compacto />;
  // com TV, ecrã vazio = planta enrolada + frase; sem TV, o palco por baixo
  const espero = (txt: ComponentChildren) =>
    sala.semTv ? (
      <Espera semTv texto={txt} palco={palco} />
    ) : (
      <div class="im-espera">
        <PlantaEnrolada />
        <h2 class="centro">{txt}</h2>
        <p class="centro">{t('imOlheTv')}</p>
      </div>
    );
  const progresso = <Progresso semTv={sala.semTv} ids={v.espera} feitos={v.enviaram} />;
  // já enviei, mas ainda falta alguém: posso voltar e mudar (src/ui/mudar.tsx)
  const enviado = (txt: string) => (
    <>
      {espero(
        <>
          <Icone n="feito" /> {txt}
        </>,
      )}
      <BotaoMudar terminaEm={v.terminaEm} restante={v.restante} agora={agora()} aoMudar={() => jogo(enviar, { tipo: 'im_desfazer' })} />
    </>
  );

  if (v.fase === 'problema') {
    if (!participa) return espero(t('imPlateia'));
    if (v.enviaram.includes(eu)) return enviado(t('imEnviado'));
    return <>{progresso}<EscreverProblema grupo={`${sala.codigo}:ideias:p`} sorteado={v.sorteados[tag]} idioma={sala.idioma} enviar={enviar} fim={{ terminaEm: v.terminaEm, restante: v.restante, agora }} fixo={!!sala.jogadores.find((j) => j.id === eu)?.cafe} /></>;
  }
  if (v.fase === 'inventar') {
    if (!v.apresentadores.includes(eu)) return espero(participa ? t('imNaoApresenta') : t('imPlateia'));
    if (v.enviaram.includes(eu)) return enviado(t('imEnviado'));
    return <>{progresso}<Inventar grupo={`${sala.codigo}:ideias:i`} problema={v.recebidos[tag] ?? '?'} enviar={enviar} fim={{ terminaEm: v.terminaEm, restante: v.restante, agora }} /></>;
  }
  if (v.fase === 'pitch' && v.pitch) {
    // o inventor vê, por baixo dos botões, o que os outros estão a ver
    if (v.pitch.inventor === eu) return <><Comando key={v.atual} etapa={v.etapa} enviar={enviar} semTv={sala.semTv} />{sala.semTv && palco}</>;
    return espero(t('imOuvir', { nome: nomeDe(sala, v.pitch.inventor) }));
  }
  if (v.fase === 'moedas') {
    if (v.pitch?.inventor === eu) return espero(t('imRecebendo'));
    if (!v.espera.includes(eu)) return espero(t('mlEspera'));
    return (
      <>
        {!participa && <p class="centro mini">{t('imPlateia')}</p>}
        <DarMoedas key={v.atual} sala={sala} v={v} enviar={enviar} />
        <p class="progresso-tel" role="status">
          <Icone n="feito" /> {v.enviaram.length}/{v.espera.length}
        </p>
      </>
    );
  }
  if (v.fase === 'revelar') return <Palco sala={sala} v={v} compacto />;
  return null;
}

/** aparece nos últimos 15 s (verifica uma vez por segundo) */
function AvisoFim({ terminaEm, agora }: { terminaEm: number; agora: () => number }) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const i = window.setInterval(() => setTick((x) => x + 1), 1000);
    return () => clearInterval(i);
  }, []);
  const falta = terminaEm - agora();
  return falta > 0 && falta <= 15_000 ? (
    <div class="aviso" role="alert">
      {t('imFaltam15')}
    </div>
  ) : null;
}

export function TelemovelIdeias({ sala, v, agora, eu, tag, enviar }: PropsIdeias & { eu: string; tag: string; enviar: Enviar }) {
  const lider = sala.vipId === eu;
  const fim = v.fase === 'fim';
  // o rascunho fica também depois de enviar: "Voltar e mudar" continua o mesmo texto/desenho/notas
  useSoRascunho(
    v.fase === 'problema' && v.participantes.includes(eu)
      ? `${sala.codigo}:ideias:p`
      : v.fase === 'inventar' && v.apresentadores.includes(eu)
        ? `${sala.codigo}:ideias:i`
        : v.fase === 'moedas'
          ? `${sala.codigo}:ideias:m${v.atual}`
          : null,
  );
  const escreve = !v.enviaram.includes(eu);
  return (
    <div class="pag jogo-ideias">
      <CabecalhoJogo
        sala={sala}
        eu={eu}
        enviar={enviar}
        info={infoIdeias}
        segredo={olhoFase(v.fase, ['problema', 'inventar', 'moedas'], ['pitch', 'revelar'])}
        tempo={!fim && <Temporizador terminaEm={v.terminaEm} restante={v.restante} agora={agora} />}
        pausa={v.restante !== null}
      />
      {/* quem não envia a invenção não apresenta: avisar nos últimos 15 s */}
      {v.fase === 'inventar' && escreve && v.apresentadores.includes(eu) && v.restante === null && <AvisoFim terminaEm={v.terminaEm} agora={agora} />}
      {!fim && v.participantes.includes(eu) && <PontosCanto pontos={v.pontos[eu] ?? 0} />}
      {fim ? (
        <>
          <h1 class="pergunta">{t('fim')}</h1>
          <PodioEscada sala={sala} podio={v.podio} />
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
      ) : (
        <Eu sala={sala} v={v} agora={agora} eu={eu} tag={tag} enviar={enviar} />
      )}
    </div>
  );
}
