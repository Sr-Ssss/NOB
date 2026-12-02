import { useEffect, useRef, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import type { VistaSala } from '../../core/sala';
import { t, type Chave } from '../../core/i18n';
import { Avatar, BarraSegurar } from '../../ui/comuns';
import { avatarDe, nomeDe } from '../5050/tv';
import { REP_VENCE, SAB_VENCE, poderDe, type PapelM, type Poder, type VistaMaquinas } from './regras';
import './maquinas.css';
import { eventosSegurar } from '../../ui/acessibilidade';

/* Design "Ponte da nave" (27/11): info/jogos/motim-em-orbita.md → "Design novo" */

export interface PropsMaquinas {
  sala: VistaSala;
  v: VistaMaquinas;
  agora: () => number;
}

/** ícone de cada papel (a cor vem da classe eq-<papel>: azul / vermelho / roxo) */
export const ICONE_PAPEL: Record<PapelM, string> = { tripulacao: '🔧', amotinado: '💥', ia: '🤖' };
export const ICONE: Record<Poder, string> = { investigar: '🔍', espiar: '👀', eleger: '📢', ejetar: '🚀' };
export const nomePapel = (p: PapelM) => t(('rmPapel_' + p) as Chave);
export const T_SEGURAR = 3000;

/** botão que só mostra o conteúdo enquanto se segura 3 s (Identidade e resultados de poderes) */
export function Segurar({ rotulo, children, aberta = false, aoMostrar }: { rotulo: string; children: ComponentChildren; aberta?: boolean; aoMostrar?: () => void }) {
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

/* ---------- cenário: janela da ponte (estrelas, planeta) + tampo da consola ---------- */

/** estrelas fixas (sempre as mesmas, para a TV não "piscar" entre renders) */
const ESTRELAS = (() => {
  let s = 7;
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  return Array.from({ length: 110 }, () => [r() * 1600, r() * 500, r() * 1.8 + 0.4, 0.3 + r() * 0.7]);
})();

export type ModoPonte = 'jogo' | 'alarme' | 'calma';

/** fundo da TV: céu (estrelas + planeta) por cima, caixilho e tampo metálico; `jan`/`tam` = fim da janela / do tampo, em % da altura */
export function Ponte({ jan, tam, modo = 'jogo' }: { jan: number; tam: number; modo?: ModoPonte }) {
  const y1 = jan * 10;
  const y2 = tam * 10;
  return (
    <div class={'rm-ponte ' + modo} aria-hidden="true">
      <svg class="rm-ceu" style={{ height: jan + 4 + '%' }} viewBox="0 0 1600 500" preserveAspectRatio="xMidYMid slice">
        {ESTRELAS.map(([x, y, raio, o], i) =>
          modo === 'calma' ? (
            <line key={i} x1={x} y1={y} x2={x - 30 * raio} y2={y} stroke="#fff" stroke-width={raio} opacity={o} stroke-linecap="round" />
          ) : (
            <circle key={i} cx={x} cy={y} r={raio} fill="#fff" opacity={o} />
          ),
        )}
        <circle cx="1330" cy="190" r="110" fill={modo === 'calma' ? 'url(#rm-terra)' : 'url(#rm-planeta)'} />
        {modo !== 'calma' && <ellipse cx="1330" cy="190" rx="185" ry="26" fill="none" stroke="#f1c9a0" stroke-width="6" opacity="0.55" transform="rotate(-12 1330 190)" />}
        {modo === 'alarme' && <path class="rm-rachas" d="M380 40 L450 130 L425 200 M450 130 L520 145 M1180 70 L1120 160 L1145 235 M1120 160 L1050 172" fill="none" stroke="#fff" stroke-width="4" opacity="0.7" />}
        <defs>
          <radialGradient id="rm-planeta" cx=".35" cy=".35">
            <stop offset="0" stop-color="#ffb27a" />
            <stop offset=".7" stop-color="#d0573a" />
            <stop offset="1" stop-color="#6a2236" />
          </radialGradient>
          <radialGradient id="rm-terra" cx=".35" cy=".35">
            <stop offset="0" stop-color="#9fe3ff" />
            <stop offset=".6" stop-color="#2f8fd0" />
            <stop offset="1" stop-color="#1b3f7a" />
          </radialGradient>
        </defs>
      </svg>
      <svg class="rm-caixilho" viewBox="0 0 1000 1000" preserveAspectRatio="none">
        <path d={`M0 0H55L117 ${y1}H883L945 0H1000V1000H0Z`} fill="#4a5163" />
        <path d={`M0 0H55L117 ${y1}H883L945 0H1000V${y1 + 4}H0Z`} fill="url(#rm-metal)" stroke="#000" stroke-width="4" vector-effect="non-scaling-stroke" />
        <rect x="494" y="0" width="12" height={y1} fill="url(#rm-metal)" stroke="#000" stroke-width="3" vector-effect="non-scaling-stroke" />
        <path d={`M0 ${y2}H1000V1000H0Z`} fill="#262b38" />
        <path d={`M47 ${y1}H953L1000 ${y2}H0Z`} fill="url(#rm-metal2)" stroke="#000" stroke-width="5" vector-effect="non-scaling-stroke" />
        <rect x="0" y={y2} width="1000" height="16" fill="url(#rm-perigo)" stroke="#000" stroke-width="3" vector-effect="non-scaling-stroke" />
        <defs>
          <linearGradient id="rm-metal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#5b6478" />
            <stop offset="1" stop-color="#363c4c" />
          </linearGradient>
          <linearGradient id="rm-metal2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#7a8399" />
            <stop offset="1" stop-color="#4a5163" />
          </linearGradient>
          <pattern id="rm-perigo" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="8" height="16" fill="#f2c230" />
            <rect x="8" width="8" height="16" fill="#1a1a1a" />
          </pattern>
        </defs>
      </svg>
      {modo === 'alarme' && <div class="rm-alarme" />}
    </div>
  );
}

/** vigia redonda com estrelas, planeta e um cometa a passar (ecrãs de espera do telemóvel) */
export function Vigia() {
  return (
    <svg class="rm-vigia" viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <clipPath id="rm-vidro">
          <circle cx="100" cy="100" r="84" />
        </clipPath>
        <linearGradient id="rm-cauda" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#bff4ff" stop-opacity="0" />
          <stop offset="1" stop-color="#bff4ff" stop-opacity=".9" />
        </linearGradient>
        <radialGradient id="rm-planeta2" cx=".35" cy=".35">
          <stop offset="0" stop-color="#ffb27a" />
          <stop offset=".7" stop-color="#d0573a" />
          <stop offset="1" stop-color="#6a2236" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="92" fill="#9aa3b8" stroke="#000" stroke-width="4" />
      <g clip-path="url(#rm-vidro)">
        <rect width="200" height="200" fill="#0b1030" />
        {ESTRELAS.slice(0, 40).map(([x, y, raio, o], i) => (
          <circle key={i} cx={(x / 8) % 200} cy={(y / 2.5) % 200} r={raio * 0.7} fill="#fff" opacity={o} />
        ))}
        <circle cx="140" cy="62" r="20" fill="url(#rm-planeta2)" />
        <g class="rm-cometa">
          <path d="M14 40 L92 128 L104 118Z" fill="url(#rm-cauda)" />
          <path d="M34 36 L96 124 L106 120Z" fill="url(#rm-cauda)" opacity=".6" />
          <circle cx="100" cy="124" r="16" fill="#bff4ff" opacity=".3" />
          <circle cx="100" cy="124" r="9" fill="#f4fdff" />
        </g>
      </g>
      <circle cx="100" cy="100" r="84" fill="none" stroke="#000" stroke-width="3" />
      {Array.from({ length: 8 }, (_, k) => (
        <circle key={k} cx={100 + 88 * Math.cos((k * Math.PI) / 4)} cy={100 + 88 * Math.sin((k * Math.PI) / 4)} r="3.5" fill="#cfd4de" stroke="#000" stroke-width="1.5" />
      ))}
    </svg>
  );
}

/* ---------- medidores ---------- */

/** manómetro metálico: `max` marcas, ponteiro em `n`; `icones` (poderes) junto a cada marca */
export function Manometro({ n, max, cor, rotulo, icones = [] }: { n: number; max: number; cor: string; rotulo: string; icones?: (string | null)[] }) {
  const ang = (k: number) => Math.PI * (1.15 - (1.3 * k) / max);
  const p = (k: number, r: number) => [120 + r * Math.cos(ang(k)), 120 - r * Math.sin(ang(k))];
  const [px, py] = p(n, 74);
  return (
    <div class="rm-manometro">
      <svg viewBox="0 0 240 240" aria-hidden="true">
        <circle cx="120" cy="120" r="112" fill="#b8bfcc" stroke="#000" stroke-width="5" />
        <circle cx="120" cy="120" r="96" fill="#0e1526" stroke="#000" stroke-width="4" />
        {Array.from({ length: 6 }, (_, a) => {
          const t0 = (a * Math.PI) / 3 + 0.5;
          return <circle key={a} cx={120 + 104 * Math.cos(t0)} cy={120 + 104 * Math.sin(t0)} r="4" fill="#666" stroke="#000" stroke-width="1.5" />;
        })}
        {Array.from({ length: max + 1 }, (_, k) => {
          const [x1, y1] = p(k, 84);
          const [x2, y2] = p(k, 68);
          const [ix, iy] = p(k, 50);
          const on = k <= n && k > 0;
          return (
            <g key={k}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={on ? cor : '#55607a'} stroke-width={on ? 9 : 5} stroke-linecap="round" />
              {icones[k] && (
                <text x={ix} y={iy + 7} text-anchor="middle" font-size="18">
                  {icones[k]}
                </text>
              )}
            </g>
          );
        })}
        <line x1="120" y1="120" x2={px} y2={py} stroke={cor} stroke-width="8" stroke-linecap="round" class="rm-ponteiro" />
        <circle cx="120" cy="120" r="12" fill="#ddd" stroke="#000" stroke-width="3" />
        <text x="120" y="182" text-anchor="middle" font-size="36" font-weight="800" fill="#fff">
          {n}/{max}
        </text>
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
        ⚡ {t('rmFalhas')} {falhas}/3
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
      <Manometro n={v.reparacoes} max={REP_VENCE} cor="#4fb0ff" rotulo={'🔧 ' + t('rmReparacao')} />
      <Bateria falhas={v.falhas} />
      <Manometro n={v.sabotagens} max={SAB_VENCE} cor="#ff5a48" rotulo={'💥 ' + t('rmSabotagem')} icones={icones} />
    </div>
  );
}

/* ---------- robôs em monitores ---------- */

/** monitor com o robô: orla cinzenta no jogo, cor da equipa (eq-<papel>) na revelação */
export function Monitor({ n, nome, papel, tam }: { n: number; nome: string; papel?: PapelM; tam: number }) {
  return (
    <div class={'rm-mon' + (papel ? ' eq-' + papel : '')}>
      <div class="rm-ecra">
        <Avatar n={n} tam={tam} />
      </div>
      <span class="rm-mon-nome">{nome}</span>
    </div>
  );
}

/** fila de postos com os robôs por ordem */
export function Postos({ sala, v, compacto = false }: { sala: VistaSala; v: VistaMaquinas; compacto?: boolean }) {
  const votos = v.ultimaVotacao?.votos ?? {};
  const fim = v.fase === 'fim';
  return (
    <div class={'rm-postos' + (compacto ? ' compacto' : '')} style={{ '--n': v.participantes.length }}>
      {v.participantes.map((id) => {
        const fora = !v.vivos.includes(id);
        const bloq = v.bloqueados.includes(id);
        const papel = fim ? v.papeis[id] : undefined;
        return (
          <div key={id} class={'rm-posto' + (fora ? ' fora' : '') + (bloq ? ' bloq' : '')}>
            {id === v.comandante && <span class="rm-cargo cmd">{t('rmComandante')}</span>}
            {id === v.piloto && <span class="rm-cargo pil">{t('rmPiloto')}</span>}
            {((v.fase === 'votar' && v.votaram.includes(id)) || (v.fase === 'carta' && v.viram.includes(id))) && <span class="rm-voto">✅</span>}
            {v.fase !== 'votar' && id in votos && <span class={'rm-voto ' + (votos[id] ? 'sim' : 'nao')}>{votos[id] ? t('rmSim') : t('rmNao')}</span>}
            <Monitor n={avatarDe(sala, id)} nome={(fora ? '🚀 ' : '') + nomeDe(sala, id)} papel={papel} tam={compacto ? 28 : 96} />
            <i class="rm-pe" />
            {papel && <b class={'rm-fita eq-' + papel}>{ICONE_PAPEL[papel] + ' ' + nomePapel(papel)}</b>}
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
      return '🤫 ' + t('rmEspera');
    case 'veto':
      return t('rmVetoPedido');
    case 'entrou':
      return v.entrou ? (v.entrou.caos ? t('rmCaos') + ' · ' : '') + t(('rmEntrou_' + v.entrou.carta) as Chave) : '';
    case 'poder':
    case 'ver':
      return (v.poder ? ICONE[v.poder] + ' ' : '') + t('rmPoderTv', { nome: nome(v.comandante) });
    case 'discussao':
      if (v.poder === 'ejetar' && v.alvoPoder) return t('rmEjetadoTv', { nome: nome(v.alvoPoder) });
      if (v.poder === 'eleger' && v.alvoPoder) return t('rmEleitoTv', { nome: nome(v.alvoPoder) });
      return sala.semTv ? t('conversem') : t('rmDiscussao');
    case 'fim':
      return v.vencedor ? t(('rmVence_' + v.vencedor) as Chave) : '';
  }
}

/** fases em que os medidores interessam (conversar/votar/carta a entrar); nas outras ficam numa barra fina */
const MEDIDORES_GRANDES: VistaMaquinas['fase'][] = ['nomear', 'votar', 'votos', 'entrou', 'discussao', 'fim'];

/** medidores em ponto pequeno: 3 barras de lado (🔧 · 🔋 · 💥) */
function PainelFino({ v }: { v: VistaMaquinas }) {
  const barra = (n: number, max: number, cls: string, rotulo: string) => (
    <div class={'rm-fino ' + cls} role="img" aria-label={`${rotulo} ${n}/${max}`}>
      <span>{rotulo}</span>
      <div class="rm-fino-trilho">
        <div style={{ width: (n / max) * 100 + '%' }} />
      </div>
      <b>
        {n}/{max}
      </b>
    </div>
  );
  return (
    <div class="rm-painel fino">
      {barra(v.reparacoes, REP_VENCE, 'rep', '🔧')}
      {barra(v.falhas, 3, 'fal', '🔋')}
      {barra(v.sabotagens, SAB_VENCE, 'sab', '💥')}
    </div>
  );
}

/** a consola da nave (TV, ou o "Painel" sem TV): narração na janela, medidores no tampo, robôs por baixo */
export function Consola({ sala, v, compacto = false, semNarra = false }: { sala: VistaSala; v: VistaMaquinas; compacto?: boolean; semNarra?: boolean }) {
  return (
    <div class={'rm-consola' + (compacto ? ' compacto' : '')}>
      <div class="rm-zona-janela">{!semNarra && <h1 class="rm-narra">{narracao(sala, v)}</h1>}</div>
      <div class="rm-zona-tampo">{MEDIDORES_GRANDES.includes(v.fase) ? <Medidores v={v} /> : <PainelFino v={v} />}</div>
      <Postos sala={sala} v={v} compacto={compacto} />
    </div>
  );
}
