import { useEffect, useRef, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import type { VistaSala } from '../../core/sala';
import { t, type Chave } from '../../core/i18n';
import { Avatar, BarraSegurar } from '../../ui/comuns';
import { avatarDe, nomeDe } from '../5050/tv';
import { REP_VENCE, SAB_VENCE, poderDe, type PapelM, type Poder, type VistaMaquinas } from './regras';
import './maquinas.css';
import { eventosSegurar } from '../../ui/acessibilidade';
import { Icone, type IconeNome } from './icones';

/* Design "Ponte da nave" (27/11): info/jogos/motim-em-orbita.md → "Design novo" */

export interface PropsMaquinas {
  sala: VistaSala;
  v: VistaMaquinas;
  agora: () => number;
}

/** ícone de cada papel (a cor vem da classe eq-<papel>: azul / vermelho / roxo) */
export const ICONE_PAPEL: Record<PapelM, IconeNome> = { tripulacao: 'update', amotinado: 'virus', ia: 'ia' };
export const ICONE: Record<Poder, IconeNome> = { investigar: 'lupa', espiar: 'olho', eleger: 'megafone', ejetar: 'foguete' };
export const nomePapel = (p: PapelM) => t(('rmPapel_' + p) as Chave);
export const T_SEGURAR = 2000;

/** botão que só mostra o conteúdo enquanto se segura 2 s (Identidade e resultados de poderes) */
export function Segurar({ rotulo, children, aberta = false, aoMostrar }: { rotulo: ComponentChildren; children: ComponentChildren; aberta?: boolean; aoMostrar?: () => void }) {
  const [estado, setEstado] = useState<'nada' | 'segura' | 'mostra'>(aberta ? 'mostra' : 'nada');
  const mostrar = () => {
    setEstado('mostra');
    aoMostrar?.();
  };
  const tempo = useRef<number | undefined>(undefined);
  const largar = () => {
    clearTimeout(tempo.current);
    setEstado('nada');
  };
  useEffect(() => () => clearTimeout(tempo.current), []);
  return (
    <>
      {estado === 'mostra' && (
        <div class="rm-segredo" role="dialog" aria-live="assertive">
          {children}
        </div>
      )}
      <button
        class={'rm-botao-id' + (estado === 'mostra' ? ' on' : '')}
        {...eventosSegurar({
          segurar: (e) => {
            e.preventDefault();
            setEstado('segura');
            tempo.current = window.setTimeout(mostrar, T_SEGURAR);
          },
          largar,
          mostrar,
          aberto: estado === 'mostra',
        })}
      >
        {estado === 'segura' && <BarraSegurar ms={T_SEGURAR} />}
        <span class="rotulo-segurar">{estado === 'segura' ? t('rmSegurando') : rotulo}</span>
      </button>
    </>
  );
}

/* ---------- cenário da TV: ponte.tsx ---------- */

/** nave pequena desenhada em traço de holograma, a flutuar (ecrãs de espera do telemóvel; animação só transform/opacity) */
export function NaveHolo() {
  return (
    <div class="rm-naveholo" aria-hidden="true">
      <svg viewBox="0 0 220 130" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <g class="rm-nh-corpo">
          {/* casco, cúpula, asa, janelas e antena */}
          <path d="M30 72C52 48 120 40 176 58C196 64 204 72 196 80C178 92 90 98 38 88C24 85 22 79 30 72Z" fill="currentColor" fill-opacity="0.12" />
          <path d="M92 50C96 30 132 26 146 46" fill="currentColor" fill-opacity="0.18" />
          <path d="M80 86L60 110H96L118 92" fill="currentColor" fill-opacity="0.1" />
          <path d="M62 58L48 34H72L90 52" />
          <circle cx="150" cy="70" r="5" />
          <circle cx="128" cy="72" r="5" />
          <circle cx="106" cy="73" r="5" />
          <path d="M120 33V20" />
          <circle cx="120" cy="17" r="3" fill="currentColor" />
        </g>
        {/* chama do motor: pisca (opacity) */}
        <path class="rm-nh-chama" d="M26 70L4 66L16 78L2 88L28 84" />
      </svg>
      <div class="rm-nh-luz" />
    </div>
  );
}

/* ---------- medidores ---------- */

/** manómetro metálico: `max` marcas, ponteiro em `n`; `icones` (poderes) junto a cada marca */
export function Manometro({ n, max, cor, rotulo, icones = [] }: { n: number; max: number; cor: string; rotulo: ComponentChildren; icones?: (IconeNome | null)[] }) {
  /* núcleo de energia: anel de `max` segmentos que acendem um a um + número grande ao centro; icones[k] = ícone do segmento k (1..max) */
  const P = (a: number, r: number) => [100 + r * Math.cos(a), 100 + r * Math.sin(a)];
  return (
    <div class="rm-manometro">
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="97" fill="#b8bfcc" stroke="#000" stroke-width="4" />
        <circle cx="100" cy="100" r="90" fill="#0e1526" stroke="#000" stroke-width="4" />
        {Array.from({ length: max }, (_, k) => {
          const a0 = -Math.PI / 2 + (k * 2 * Math.PI) / max + 0.07;
          const a1 = -Math.PI / 2 + ((k + 1) * 2 * Math.PI) / max - 0.07;
          const [x0, y0] = P(a0, 84);
          const [x1, y1] = P(a1, 84);
          const [x2, y2] = P(a1, 60);
          const [x3, y3] = P(a0, 60);
          const [ix, iy] = P((a0 + a1) / 2, 72);
          const on = k < n;
          return (
            <g key={k}>
              <path d={`M${x0} ${y0}A84 84 0 0 1 ${x1} ${y1}L${x2} ${y2}A60 60 0 0 0 ${x3} ${y3}Z`} class={'rm-seg' + (on ? ' on' : '')} fill={on ? cor : '#2e3546'} stroke="#000" stroke-width="3" />
              {icones[k + 1] && <Icone nome={icones[k + 1] as IconeNome} tam={18} x={ix - 9} y={iy - 9} class={on ? 'on' : ''} />}
            </g>
          );
        })}
        <circle cx="100" cy="100" r="54" fill={`url(#rm-nucleo-${cor.slice(1)})`} opacity={0.25 + (0.6 * n) / max} />
        <text x="100" y="116" text-anchor="middle" font-size="50" font-weight="800" fill="#fff" class="rm-num">
          {n}
          <tspan font-size="22" fill="#8d97ab">/{max}</tspan>
        </text>
        <defs>
          <radialGradient id={`rm-nucleo-${cor.slice(1)}`}>
            <stop offset="0" stop-color={cor} stop-opacity="0.9" />
            <stop offset="1" stop-color={cor} stop-opacity="0" />
          </radialGradient>
        </defs>
      </svg>
      <b style={{ color: cor }}>{rotulo}</b>
    </div>
  );
}

/** bateria de pé com 3 células = contador de falhas */
export function Bateria({ falhas }: { falhas: number }) {
  return (
    <div class="rm-bateria" aria-label={`${t('rmFalhas')} ${falhas}/3`}>
      <div class="rm-polo" />
      <div class="rm-corpo">
        {[2, 1, 0].map((k) => (
          <div key={k} class={'rm-celula' + (k < falhas ? ' on' : '')} />
        ))}
      </div>
      <b>
        <Icone nome="raio" /> {t('rmFalhas')} {falhas}/3
      </b>
    </div>
  );
}

/** os 2 manómetros (com os poderes por n.º de jogadores) e a bateria */
export function Medidores({ v }: { v: VistaMaquinas }) {
  const n = v.participantes.length;
  const icones = Array.from({ length: SAB_VENCE + 1 }, (_, k) => {
    const p = k > 0 ? poderDe(n, k) : null;
    return p ? ICONE[p] : null;
  });
  return (
    <div class="rm-painel">
      <Manometro n={v.reparacoes} max={REP_VENCE} cor="#4fb0ff" rotulo={<><Icone nome="update" /> {t('rmReparacao')}</>} />
      <Bateria falhas={v.falhas} />
      <Manometro n={v.sabotagens} max={SAB_VENCE} cor="#ff5a48" rotulo={<><Icone nome="virus" /> {t('rmSabotagem')}</>} icones={icones} />
    </div>
  );
}

/* ---------- robôs em monitores ---------- */

/** monitor com o robô: orla cinzenta no jogo, cor da equipa (eq-<papel>) na revelação */
export function Monitor({ n, nome, papel, tam }: { n: number; nome: ComponentChildren; papel?: PapelM; tam: number }) {
  return (
    <div class={'rm-mon' + (papel ? ' eq-' + papel : '')}>
      <div class="rm-ecra">
        <Avatar n={n} tam={tam} />
      </div>
      <span class="rm-mon-nome">{nome}</span>
    </div>
  );
}

/** quem está a jogar agora (fases em que só uma pessoa decide): fica em destaque na fila de robôs */
export function quemJoga(v: VistaMaquinas): string | null {
  if (['nomear', 'comandante', 'veto', 'poder', 'ver'].includes(v.fase)) return v.comandante;
  if (v.fase === 'piloto') return v.piloto;
  return null;
}

/** fila de postos com os robôs por ordem */
export function Postos({ sala, v, compacto = false }: { sala: VistaSala; v: VistaMaquinas; compacto?: boolean }) {
  const votos = v.ultimaVotacao?.votos ?? {};
  const fim = v.fase === 'fim';
  const joga = quemJoga(v);
  return (
    <div class={'rm-postos' + (compacto ? ' compacto' : '')} style={{ '--n': v.participantes.length }}>
      {v.participantes.map((id) => {
        const fora = !v.vivos.includes(id);
        const bloq = v.bloqueados.includes(id);
        const papel = fim ? v.papeis[id] : undefined;
        return (
          /* Comandante e Piloto: sem texto — o monitor e a moldura mudam de design (cor + ícone na moldura) */
          <div
            key={id}
            class={'rm-posto' + (fora ? ' fora' : '') + (bloq ? ' bloq' : '') + (id === joga ? ' joga' : '') + (id === v.comandante ? ' cmd' : '') + (id === v.piloto ? ' pil' : '')}
            aria-label={id === v.comandante ? t('rmComandante') : id === v.piloto ? t('rmPiloto') : undefined}
          >
            {(id === v.comandante || id === v.piloto) && (
              <span class="rm-cargo-ic">
                <Icone nome={id === v.comandante ? 'estrela' : 'volante'} />
              </span>
            )}
            {id === joga && (
              <span class="rm-joga" aria-label={t('rmAEscolher')}>
                <i />
                <i />
                <i />
              </span>
            )}
            {((v.fase === 'votar' && v.votaram.includes(id)) || (v.fase === 'carta' && v.viram.includes(id))) && <span class="rm-voto ok"><Icone nome="certo" /></span>}
            {v.fase !== 'votar' && id in votos && <span class={'rm-voto ' + (votos[id] ? 'sim' : 'nao')}>{votos[id] ? t('rmSim') : t('rmNao')}</span>}
            <Monitor n={avatarDe(sala, id)} nome={fora ? <><Icone nome="foguete" /> {nomeDe(sala, id)}</> : nomeDe(sala, id)} papel={papel} tam={compacto ? 28 : 96} />
            <i class="rm-pe" />
            {papel && <b class={'rm-fita eq-' + papel}><Icone nome={ICONE_PAPEL[papel]} /> {nomePapel(papel)}</b>}
          </div>
        );
      })}
    </div>
  );
}

/** o texto grande da fase (igual para todos) */
export function narracao(sala: VistaSala, v: VistaMaquinas): string {
  const nome = (id: string | null) => (id ? nomeDe(sala, id) : '');
  switch (v.fase) {
    case 'carta':
      return t('rmCartaTv');
    case 'nomear':
      return t('rmNomear', { nome: nome(v.comandante) });
    case 'votar':
      return t('rmGoverno', { c: nome(v.comandante), p: nome(v.piloto) });
    case 'votos':
      return v.ultimaVotacao?.aprovado ? t('rmAprovado') : t('rmRejeitado');
    case 'comandante':
    case 'piloto':
      return t('rmEspera');
    case 'veto':
      return t('rmVetoPedido');
    case 'entrou':
      return v.entrou ? (v.entrou.caos ? t('rmCaos') + ' · ' : '') + t(('rmEntrou_' + v.entrou.carta) as Chave) : '';
    case 'poder':
    case 'ver':
      return t('rmPoderTv', { nome: nome(v.comandante) });
    case 'discussao':
      if (v.poder === 'ejetar' && v.alvoPoder) return t('rmEjetadoTv', { nome: nome(v.alvoPoder) });
      if (v.poder === 'eleger' && v.alvoPoder) return t('rmEleitoTv', { nome: nome(v.alvoPoder) });
      return sala.semTv ? t('conversem') : t('rmDiscussao');
    case 'fim':
      return v.vencedor ? t(('rmVence_' + v.vencedor) as Chave) : '';
  }
}

/** ícone que acompanha a narração (desenhado; a frase fica texto simples) */
export function iconeNarra(v: VistaMaquinas): IconeNome | null {
  if (v.fase === 'comandante' || v.fase === 'piloto') return 'cadeado';
  if ((v.fase === 'poder' || v.fase === 'ver') && v.poder) return ICONE[v.poder];
  if (v.fase === 'discussao' && v.poder === 'ejetar' && v.alvoPoder) return 'foguete';
  if (v.fase === 'entrou' && v.entrou) return v.entrou.carta === 'R' ? 'update' : 'virus';
  return null;
}

/** de quem fala a narração (pedido 17/12: o rosto ao lado da frase): Comandante; + Piloto no governo; ejetado/eleito na discussão */
export function rostosNarra(v: VistaMaquinas): string[] {
  if (['nomear', 'poder', 'ver'].includes(v.fase)) return v.comandante ? [v.comandante] : [];
  if (['votar', 'votos', 'comandante', 'piloto', 'veto', 'entrou'].includes(v.fase)) return [v.comandante, v.piloto].filter((id): id is string => !!id);
  if (v.fase === 'discussao' && (v.poder === 'ejetar' || v.poder === 'eleger') && v.alvoPoder) return [v.alvoPoder];
  return [];
}

/** os rostos da narração: robô num monitor pequeno com a medalha do cargo (estrela / volante), como na fila de robôs */
export function Rostos({ sala, v }: { sala: VistaSala; v: VistaMaquinas }) {
  const ids = rostosNarra(v);
  if (!ids.length) return null;
  return (
    <div class="rm-rostos">
      {ids.map((id) => (
        <div key={id} class={'rm-posto' + (id === v.comandante ? ' cmd' : id === v.piloto ? ' pil' : '')}>
          {(id === v.comandante || id === v.piloto) && (
            <span class="rm-cargo-ic">
              <Icone nome={id === v.comandante ? 'estrela' : 'volante'} />
            </span>
          )}
          <Monitor n={avatarDe(sala, id)} nome={nomeDe(sala, id)} tam={96} />
        </div>
      ))}
    </div>
  );
}

/** a narração com o seu ícone e os rostos de quem se fala (TV e consola sem TV) */
export const Narra = ({ sala, v }: { sala: VistaSala; v: VistaMaquinas }) => {
  const ic = iconeNarra(v);
  return (
    <>
      <Rostos sala={sala} v={v} />
      <h1 class="rm-narra">
        {ic && <Icone nome={ic} />} {narracao(sala, v)}
      </h1>
    </>
  );
};

/** a consola da nave (o "Painel" sem TV): narração (ou só os rostos) em cima, medidores no tampo, robôs por baixo.
 *  Medidores sempre os mesmos em todas as fases (antes trocavam por barras finas com outros ícones: bug 17/12) */
export function Consola({ sala, v, compacto = false, semNarra = false }: { sala: VistaSala; v: VistaMaquinas; compacto?: boolean; semNarra?: boolean }) {
  return (
    <div class={'rm-consola' + (compacto ? ' compacto' : '')}>
      <div class="rm-zona-janela">{semNarra ? <Rostos sala={sala} v={v} /> : <Narra sala={sala} v={v} />}</div>
      <div class="rm-zona-tampo">
        <Medidores v={v} />
      </div>
      <Postos sala={sala} v={v} compacto={compacto} />
    </div>
  );
}
