import { useEffect, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import type { VistaSala } from '../../core/sala';
import { t } from '../../core/i18n';
import { Avatar, Temporizador } from '../../ui/comuns';
import { Quadro } from '../../ui/tela';
import { PodioEscada } from '../../ui/podio';
import { dimGrelhaTV } from '../../ui/grelhaTV';
import { avatarDe, nomeDe, Estado } from '../5050/tv';
import { T_REVELAR, type OpcaoRevelada, type VistaMona } from './regras';
import { Icone } from './icones';
import './mona.css';

/** visual "Autêntico ou Falso?" (galeria de museu): info/jogos/rabiscos.md → Design novo */
export interface PropsMona {
  sala: VistaSala;
  v: VistaMona;
  agora: () => number;
}

/** placa de cabeçalho (frase grande) + relógio redondo */
export function Titulo({ v, agora, texto }: { v: VistaMona; agora: () => number; texto: string }) {
  return (
    <div class="ml-cabeca">
      <h1 class="ml-titulo">{texto}</h1>
      {v.fase !== 'fim' && (
        <div class="ml-relogio">
          <Temporizador terminaEm={v.terminaEm} restante={v.restante} agora={agora} />
        </div>
      )}
    </div>
  );
}

/** o desenho numa moldura dourada, debaixo de um holofote */
export function Moldura({ v, animar = true }: { v: VistaMona; animar?: boolean }) {
  if (!v.desenho) return null;
  return (
    <div class="moldura">
      <Quadro tracos={v.desenho} animar={animar && v.fase === 'inventar'} />
    </div>
  );
}

/** moldura pequena: tapada com pano (já enviou) ou vazia com pincel (a desenhar); também a imagem dos ecrãs de espera */
export function MolduraMini({ tapada }: { tapada: boolean }) {
  return (
    <svg class="ml-mini" viewBox="0 0 160 130" aria-hidden="true">
      <rect x="2" y="2" width="156" height="126" fill="#c9a23a" stroke="#5a420a" stroke-width="4" />
      <rect x="9" y="9" width="142" height="112" fill="none" stroke="#f2d77a" stroke-width="3" />
      <rect x="16" y="16" width="128" height="98" fill="#fffdf6" stroke="#5a420a" stroke-width="3" />
      {tapada ? (
        <g>
          <path d="M6 4 H154 L158 122 Q120 104 80 124 Q40 104 2 122 Z" fill="#a3122a" stroke="#4a0812" stroke-width="3" />
          <path d="M38 10 L34 110 M70 10 L72 114 M102 10 L104 112 M130 10 L134 108" stroke="#4a0812" stroke-opacity=".5" stroke-width="3" />
        </g>
      ) : (
        <g>
          <path d="M36 92 q20 -24 40 -6" stroke="#3366dd" stroke-width="5" fill="none" stroke-linecap="round" />
          <g transform="rotate(35 100 64)">
            <rect x="94" y="24" width="12" height="62" rx="5" fill="#d9a35a" stroke="#111" stroke-width="3" />
            <path d="M93 86 h14 l-3 18 q-4 6 -8 0z" fill="#3366dd" stroke="#111" stroke-width="3" />
          </g>
        </g>
      )}
    </svg>
  );
}

/** boneco num círculo de papel (com ✓ quando já fez a sua parte) */
function Medalha({ n, tam, ok, class: c = '' }: { n: number; tam: number; ok?: boolean; class?: string }) {
  return (
    <span class={'ml-medalha ' + c + (ok ? ' ok' : '')}>
      <Avatar n={n} tam={tam} />
      {ok && <i class="ml-ok">✓</i>}
    </span>
  );
}

/** placa de latão: um círculo à esquerda (nº ou dono), a frase em letra desenhada, e o que vier por baixo */
export function Placa({ texto, lado, class: c = '', children }: { texto: string; lado?: ComponentChildren; class?: string; children?: ComponentChildren }) {
  return (
    <div class={'placa ' + c}>
      {lado && <span class="placa-lado">{lado}</span>}
      <div class="placa-texto ml-letra">{texto}</div>
      {children}
    </div>
  );
}

/** quantas placas já se viram na revelação (uma de cada vez; a verdadeira no fim) */
function useReveladas(n: number, chave: string): number {
  const semAnim = (window as unknown as { nobSemAnimacao?: boolean }).nobSemAnimacao;
  const [k, setK] = useState(semAnim ? n : 1);
  useEffect(() => {
    if (semAnim) return setK(n);
    setK(1);
    const passo = Math.max(700, (T_REVELAR * 1000 - 1500) / Math.max(1, n));
    const i = setInterval(() => setK((x) => Math.min(n, x + 1)), passo);
    return () => clearInterval(i);
  }, [chave]);
  return k;
}

/** quem votou numa placa: até 4 numa fila; 5–10 em duas filas menores; mais de 10 mostra 9 + "+N" */
function Votos({ sala, ids }: { sala: VistaSala; ids: string[] }) {
  const mostra = ids.length > 10 ? ids.slice(0, 9) : ids;
  const resto = ids.length - mostra.length;
  return (
    <div class={'placa-bonecos' + (ids.length > 4 ? ' muitos' : '')}>
      {mostra.map((id) => (
        <span key={id} class="cair">
          <Avatar n={avatarDe(sala, id)} tam={48} />
        </span>
      ))}
      {resto > 0 && <b class="placa-mais">+{resto}</b>}
    </div>
  );
}

/** placa revelada: dono no círculo, vermelha = falsa, verde = verdadeira, pontos no canto, votos por baixo da linha (sem texto) */
function PlacaRevelada({ sala, o }: { sala: VistaSala; o: OpcaoRevelada }) {
  const dono = o.autores[0];
  return (
    <Placa
      texto={o.texto}
      class={'revelada ' + (o.verdadeiro ? 'verdadeira' : 'falsa')}
      lado={dono ? <Medalha n={avatarDe(sala, dono)} tam={44} /> : <Icone n="museu" tam={44} />}
    >
      {o.pontos > 0 && <b class="placa-pontos">+{o.pontos}</b>}
      <Votos sala={sala} ids={o.escolheram} />
    </Placa>
  );
}

/** placar (entre rondas) e fim: a escadinha comum */
export function PlacarMona({ sala, v, tv = false }: { sala: VistaSala; v: VistaMona; tv?: boolean }) {
  return <PodioEscada sala={sala} podio={v.podio} tv={tv} />;
}

/** frase grande de cada fase */
export function fraseMona(sala: VistaSala, v: VistaMona): string {
  if (v.fase === 'desenhar') return t('mlDesenharTv');
  if (v.fase === 'inventar') return t('mlInventarTv');
  if (v.fase === 'escolher') return t('mlEscolher');
  if (v.fase === 'revelar') return t('mlRevelarTv');
  if (v.fase === 'placar') return t('placar');
  const p = v.podio[0];
  return p ? t('mlVenceu', { nome: nomeDe(sala, p.id) }) : t('fim');
}

/** a galeria: o que a TV mostra (também o Painel sem TV, em compacto) */
export function Palco({ sala, v, compacto = false }: Omit<PropsMona, 'agora'> & { compacto?: boolean }) {
  const n = v.revelacao.length;
  const vistas = useReveladas(n, `${v.ronda}:${v.atual}:${v.fase}`);
  const grade = dimGrelhaTV(v.espera.length);
  if (v.fase === 'desenhar') {
    if (compacto) return <Estado sala={sala} ids={v.espera} feitos={v.enviaram} tam={44} />;
    return (
      <div class="ml-atelies" style={{ gridTemplateColumns: `repeat(${grade.colunas}, 1fr)`, '--lin': grade.linhas }}>
        {v.espera.map((id) => {
          const ok = v.enviaram.includes(id);
          return (
            <div key={id} class="ml-atelie">
              <MolduraMini tapada={ok} />
              <Medalha n={avatarDe(sala, id)} tam={Math.max(30, Math.min(64, Math.floor(400 / grade.linhas) - 70))} ok={ok} />
              <b>{nomeDe(sala, id)}</b>
            </div>
          );
        })}
      </div>
    );
  }
  if (v.fase === 'placar') return <PlacarMona sala={sala} v={v} tv={!compacto} />;
  if (v.fase === 'fim') return null;
  return (
    <div class={'museu' + (compacto ? ' compacto' : '')}>
      <div class="museu-obra">
        <Moldura v={v} />
        {v.fase === 'revelar' && v.autor && (
          <div class="museu-autor">
            <Avatar n={avatarDe(sala, v.autor)} tam={compacto ? 28 : 48} /> {t('mlAutor', { nome: nomeDe(sala, v.autor) })}
          </div>
        )}
      </div>
      <div class="museu-lado">
        {v.fase === 'inventar' && (
          <div class="placas ml-escritores">
            {v.espera.map((id) => {
              const ok = v.enviaram.includes(id);
              return (
                <div key={id} class={'placa ml-escritor' + (ok ? ' ok' : '')}>
                  <span class="placa-lado">
                    <Medalha n={avatarDe(sala, id)} tam={compacto ? 28 : 44} ok={ok} />
                  </span>
                  <b class="ml-nome">{nomeDe(sala, id)}</b>
                  <span class="ml-rasc">{ok ? <><i /><i /></> : '…'}</span>
                </div>
              );
            })}
          </div>
        )}
        {v.fase === 'escolher' && (
          <>
            <div class="placas">
              {v.opcoes.map((o, i) => (
                <Placa key={i} texto={o.texto} lado={<b class="placa-num">{i + 1}</b>} />
              ))}
            </div>
            <Estado sala={sala} ids={v.espera} feitos={v.enviaram} tam={compacto ? 32 : 52} />
          </>
        )}
        {v.fase === 'revelar' && (
          <div class="placas ml-reveladas">
            {v.revelacao.slice(0, vistas).map((o, i) => (
              <PlacaRevelada key={i} sala={sala} o={o} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
