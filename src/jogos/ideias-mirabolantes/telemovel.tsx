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
import { ETAPAS, MAX_NOME, MAX_PROBLEMA, MAX_SLOGAN, NOTAS, VALOR_NOTA, type Problema } from './regras';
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
      <Ficha class="im-patente">
        <small class="im-num">{t('imPatente')}</small>
        <label>{t('imProblema')}</label>
        <input value={texto} maxLength={MAX_PROBLEMA} readOnly={fixo} onInput={(e) => setTexto(e.currentTarget.value)} />
        <div class="mini direita">
          {texto.length}/{MAX_PROBLEMA}
        </div>
        <p class="mini">{t('imAlguem')}</p>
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

/** 3 notas de 100 € nas invenções dos outros */
function Investir({ sala, v, eu, enviar }: Omit<PropsIdeias, 'agora'> & { eu: string; enviar: Enviar }) {
  // rascunho: depois de "Voltar e mudar" as notas continuam onde estavam
  const [notas, setNotas] = useRascunho<Record<string, number>>(`${sala.codigo}:ideias:n`, 'notas', {});
  const usadas = Object.values(notas).reduce((a, b) => a + b, 0);
  const mudar = (inv: string, d: number) => {
    const n = Math.max(0, (notas[inv] ?? 0) + d);
    if (d > 0 && usadas >= NOTAS) return;
    const novo = { ...notas, [inv]: n };
    setNotas(novo);
    jogo(enviar, { tipo: 'im_investir', notas: novo });
  };
  return (
    <div class="im-tel">
      <h2 class="centro">{t('imInvestir')}</h2>
      <div class="notas">
        {Array.from({ length: NOTAS }, (_, i) => (
          <span key={i} class={'nota' + (i < usadas ? ' usada' : '')} />
        ))}
      </div>
      {v.cartoes.map((c) => {
        const minha = c.inventor === eu;
        const n = notas[c.inventor] ?? 0;
        return (
          <div key={c.inventor} class={'investe im-ficha' + (minha ? ' minha' : '')}>
            <b>
              {c.nome}
              {minha && <small> ({t('imSua')})</small>}
            </b>
            {c.slogan && <i class="mini">“{c.slogan}”</i>}
            <span class="mini">
              <Avatar n={avatarDe(sala, c.inventor)} tam={20} /> {nomeDe(sala, c.inventor)}
            </span>
            {!minha && (
              <div class="investe-linha">
                <button class="botao sec" aria-label="−100 €" disabled={!n} onClick={() => mudar(c.inventor, -1)}>
                  −
                </button>
                <span class="investe-moedas" aria-label={`${n * VALOR_NOTA} €`}>
                  {Array.from({ length: n }, (_, i) => (
                    <span key={i} class="nota" />
                  ))}
                </span>
                <button class="botao sec" aria-label="+100 €" disabled={usadas >= NOTAS} onClick={() => mudar(c.inventor, 1)}>
                  +
                </button>
              </div>
            )}
          </div>
        );
      })}
      <button class="botao grande" disabled={usadas !== NOTAS} onClick={() => jogo(enviar, { tipo: 'im_investir', notas, confirmar: true })}>
        {t('imConfirmar')}
      </button>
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
  if (v.fase === 'investir') {
    if (v.enviaram.includes(eu)) return enviado(t('imConfirmado'));
    if (!v.espera.includes(eu)) return espero(t('mlEspera'));
    return (
      <>
        {!participa && <p class="centro mini">{t('imPlateia')}</p>}
        <Investir sala={sala} v={v} eu={eu} enviar={enviar} />
        {progresso}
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
        : v.fase === 'investir'
          ? `${sala.codigo}:ideias:n`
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
        segredo={olhoFase(v.fase, ['problema', 'inventar', 'investir'], ['pitch', 'revelar'])}
        tempo={!fim && <Temporizador terminaEm={v.terminaEm} restante={v.restante} agora={agora} />}
        linha={<span>{v.fase === 'pitch' && v.total ? t('imInvencao', { n: v.atual + 1, t: v.total }) : t('imOpcoesNome')}</span>}
        pausa={v.restante !== null}
      />
      {/* quem não envia a invenção não apresenta: avisar nos últimos 15 s */}
      {v.fase === 'inventar' && escreve && v.apresentadores.includes(eu) && v.restante === null && <AvisoFim terminaEm={v.terminaEm} agora={agora} />}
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
