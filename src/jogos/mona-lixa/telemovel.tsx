import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { Icone } from './icones';
import type { AcaoSala } from '../../core/sala';
import { t } from '../../core/i18n';
import { Temporizador } from '../../ui/comuns';
import { Tela } from '../../ui/tela';
import type { Traco } from '../../ui/tracos';
import { MAX_TITULO, type Titulo } from './regras';
import { fraseMona, Moldura, MolduraMini, Palco, PlacarMona, type PropsMona } from './comuns';
import { Espera, Progresso } from '../../ui/ecraunico';
import { CabecalhoJogo } from '../../ui/cabecalhoJogo';
import { infoMona } from './info';
import { useRascunho, useSoRascunho } from '../../ui/rascunho';
import { useEnviarNoFim } from '../../ui/enviarNoFim';
import { olhoFase } from '../../ui/olhoSegredo';
import { BotaoMudar, podeMudar } from '../../ui/mudar';
import { useSomAoSubir } from '../../ui/sons';
import { PontosCanto } from '../../ui/pontosCanto';

type Enviar = (a: AcaoSala) => void;
type FimTempo = { terminaEm: number; restante: number | null; agora: () => number };
const jogo = (enviar: Enviar, acao: Record<string, unknown>) => enviar({ tipo: 'jogo', acao: { id: '', ...acao } as never });

/** rascunhos (src/ui/rascunho.ts): o desenho é por ronda, o título falso por obra */
const grupoMona = (codigo: string, v: PropsMona['v'], qual: 'd' | 'i') => (qual === 'd' ? `${codigo}:mona:${v.ronda}:d` : `${codigo}:mona:${v.ronda}:${v.atual}:i`);

/** tela branca 4:3 + título sorteado (editável) + Enviar */
function Desenhar({ sorteado, idioma, enviar, grupo, fim }: { sorteado: Titulo | undefined; idioma: string; enviar: Enviar; grupo: string; fim: FimTempo }) {
  const original = sorteado ? (idioma === 'en' ? sorteado.en : sorteado.pt) : '';
  // o rascunho sobrevive a remontar (passagem do anfitrião, recarregar): src/ui/rascunho.ts
  const [tracos, setTracos] = useRascunho<Traco[]>(grupo, 'tracos', []);
  const [titulo, setTitulo] = useRascunho(grupo, 'titulo', original);
  const [editar, setEditar] = useState(false);
  const [aviso, setAviso] = useState(false);
  // tempo a acabar: entrega o desenho como está (título vazio = o sorteado)
  useEnviarNoFim(fim.terminaEm, fim.restante, fim.agora, () => {
    if (tracos.length) jogo(enviar, { tipo: 'ml_desenho', tracos, titulo: titulo.trim() || original });
  });
  return (
    <div class="mona-tel">
      <div class="mona-titulo placa">
        <span>{t('mlDesenhe')}</span>
        {editar ? (
          <input value={titulo} maxLength={MAX_TITULO} onInput={(e) => setTitulo(e.currentTarget.value)} onBlur={() => setEditar(false)} autoFocus />
        ) : (
          <b class="cresce ml-letra">{titulo || original}</b>
        )}
        <button class="chip" aria-label={t('mlEditar')} onClick={() => setEditar(!editar)}>
          ✎
        </button>
      </div>
      <Tela
        tracos={tracos}
        mudar={(x) => {
          setTracos(x);
          setAviso(false);
        }}
      />
      {aviso && <p class="centro mini">{t('mlVazio')}</p>}
      <button
        class="botao grande"
        onClick={() => {
          if (!tracos.length) return setAviso(true);
          jogo(enviar, { tipo: 'ml_desenho', tracos, titulo: titulo.trim() || original });
        }}
      >
        {t('enviar')}
      </button>
    </div>
  );
}

function Inventar({ recusado, enviar, grupo, fim }: { recusado: boolean; enviar: Enviar; grupo: string; fim: FimTempo }) {
  const [texto, setTexto] = useRascunho(grupo, 'texto', '');
  useSomAoSubir('erro', recusado ? 1 : 0);
  useEnviarNoFim(fim.terminaEm, fim.restante, fim.agora, () => {
    if (texto.trim()) jogo(enviar, { tipo: 'ml_falso', texto });
  });
  return (
    <div class="placa ml-inventar mona-tel">
      <label>{t('mlInventar')}</label>
      {recusado && <div class="aviso">{t('mlRecusado')}</div>}
      <input value={texto} maxLength={MAX_TITULO} onInput={(e) => setTexto(e.currentTarget.value)} />
      <div class="mini centro">
        {texto.length}/{MAX_TITULO}
      </div>
      <button class="botao grande" disabled={!texto.trim()} onClick={() => jogo(enviar, { tipo: 'ml_falso', texto })}>
        {t('enviar')}
      </button>
    </div>
  );
}

function Eu({ sala, v, agora, eu, tag, enviar }: PropsMona & { eu: string; tag: string; enviar: Enviar }) {
  const [escolha, setEscolha] = useState<{ chave: string; i: number } | null>(null);
  const participa = v.participantes.includes(eu);
  const souAutor = v.autorTag === tag;
  const chave = `${v.ronda}:${v.atual}`;
  const meu = escolha?.chave === chave ? escolha.i : null;
  const fim: FimTempo = { terminaEm: v.terminaEm, restante: v.restante, agora };
  // sem TV, à espera vê-se o que a TV mostraria (um só ecrã)
  const espero = (txt: ComponentChildren) => (
    <Espera
      semTv={sala.semTv}
      texto={sala.semTv ? txt : <div class="ml-espera"><MolduraMini tapada /><p>{txt}</p><small>{t('mlOlheTv')}</small></div>}
      palco={<Palco sala={sala} v={v} compacto />}
    />
  );
  // já enviei, mas ainda falta alguém: posso voltar e mudar (src/ui/mudar.tsx)
  const enviado = () => (
    <>
      {espero(
        <>
          <Icone n="feito" /> {t('mlEnviado')}
        </>,
      )}
      <BotaoMudar terminaEm={v.terminaEm} restante={v.restante} agora={agora()} aoMudar={() => jogo(enviar, { tipo: 'ml_desfazer' })} />
    </>
  );

  if (v.fase === 'desenhar') {
    if (!participa) return espero(t('mlPlateia'));
    if (v.enviaram.includes(eu)) return enviado();
    return <><Progresso semTv={sala.semTv} ids={v.espera} feitos={v.enviaram} /><Desenhar key={v.ronda} grupo={grupoMona(sala.codigo, v, 'd')} sorteado={v.sorteados[tag]} idioma={sala.idioma} enviar={enviar} fim={fim} /></>;
  }
  if (v.fase === 'inventar' || v.fase === 'escolher') {
    const obra = sala.semTv && <Moldura v={v} animar={false} />;
    if (souAutor)
      return espero(
        <>
          <Icone n="paleta" /> {t('mlTeuDesenho')}
        </>,
      );
    if (v.fase === 'inventar') {
      if (!participa) return espero(t('mlPlateia'));
      if (v.enviaram.includes(eu)) return enviado();
      return (
        <>
          {obra}
          <Progresso semTv={sala.semTv} ids={v.espera} feitos={v.enviaram} />
          <Inventar key={chave} grupo={grupoMona(sala.codigo, v, 'i')} recusado={v.recusados.includes(tag)} enviar={enviar} fim={fim} />
        </>
      );
    }
    const ja = v.enviaram.includes(eu);
    // enquanto falta alguém, toca noutra placa para mudar
    const mudar = podeMudar(v.terminaEm, v.restante, agora());
    return (
      <>
        {obra}
        <h2 class="centro">{t('mlEscolher')}</h2>
        {!participa && <p class="centro mini">{t('mlPlateia')}</p>}
        <div class="placas-tel">
          {v.opcoes.map((o, i) => {
            const minha = o.tags.includes(tag);
            return (
              <button
                key={i}
                class={'placa' + (minha ? ' minha' : '') + (meu === i ? ' escolhida' : '')}
                disabled={minha || (ja && !mudar)}
                onClick={() => {
                  if (meu === i) return;
                  setEscolha({ chave, i });
                  jogo(enviar, { tipo: 'ml_escolher', i });
                }}
              >
                <div class="placa-texto ml-letra">
                  {meu === i && '✓ '}
                  {o.texto}
                  {minha && <small> ({t('mlSua')})</small>}
                </div>
              </button>
            );
          })}
        </div>
        {ja && <p class="centro mini">{t('mlEscolheu')}</p>}
        <Progresso semTv={sala.semTv} ids={v.espera} feitos={v.enviaram} />
      </>
    );
  }
  if (v.fase === 'revelar') return <Palco sala={sala} v={v} compacto />;
  return null;
}

export function TelemovelMona({ sala, v, agora, eu, tag, enviar }: PropsMona & { eu: string; tag: string; enviar: Enviar }) {
  const lider = sala.vipId === eu;
  const fimOuPlacar = v.fase === 'placar' || v.fase === 'fim';
  // o rascunho fica também depois de enviar: "Voltar e mudar" continua o mesmo desenho/texto
  const escreve = v.participantes.includes(eu);
  useSoRascunho(escreve && v.fase === 'desenhar' ? grupoMona(sala.codigo, v, 'd') : escreve && v.fase === 'inventar' && v.autorTag !== tag ? grupoMona(sala.codigo, v, 'i') : null);
  return (
    <div class="pag jogo-mona">
      <CabecalhoJogo
        sala={sala}
        eu={eu}
        enviar={enviar}
        info={infoMona}
        segredo={olhoFase(v.fase, ['desenhar', 'inventar', 'escolher'], ['revelar'])}
        tempo={v.fase !== 'fim' && <Temporizador terminaEm={v.terminaEm} restante={v.restante} agora={agora} />}
        linha={<span>{t('ronda', { n: v.ronda, t: v.rondas })}</span>}
        pausa={v.restante !== null}
      />
      {/* T2: os meus pontos no canto (a 62px, para não tapar o relógio do cabeçalho) */}
      {escreve && v.fase !== 'fim' && <PontosCanto pontos={v.pontos[eu] ?? 0} />}
      {fimOuPlacar ? (
        <>
          {v.fase === 'fim' && <h1 class="pergunta">{fraseMona(sala, v)}</h1>}
          <PlacarMona sala={sala} v={v} />
          {v.fase === 'fim' && lider && (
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
