import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import type { VistaSala } from '../../core/sala';
import { t, type Chave } from '../../core/i18n';
import { Avatar, Temporizador } from '../../ui/comuns';
import { avatarDe, nomeDe } from '../5050/tv';
import type { Papel, VistaPirata } from './regras';
import { DESENHO, IcoP } from './icones';
import { FantasmasFim, FantasmasNoAr } from './fantasma';
import './pirata.css';

/** resultado da votação: tempo a mostrar os votos antes da página "X foi ao mar" */
export const T_VER_VOTOS = 3500;

/** true `ms` depois de `chave` mudar para um valor não vazio (volta a false quando muda) */
export function useDepois(ms: number, chave: string): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    setOk(false);
    if (!chave) return;
    const i = window.setTimeout(() => setOk(true), ms);
    return () => clearTimeout(i);
  }, [chave, ms]);
  return ok;
}

export interface PropsPirata {
  sala: VistaSala;
  v: VistaPirata;
  agora: () => number;
}

/* Design de 27/11 (info/jogos/pirata-a-bordo.md → "Design novo"; maquetes em prints-montra/proposta-pirata-*.html):
   parede de tábuas da cabine, cada jogador é um cartaz pregado; vigia redonda, lanterna e tabuleta pendurada. */
export const nomePapel = (p: Papel) => t(('prPapel_' + p) as Chave);

function aleatorio(semente: number) {
  let s = semente;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** parede de tábuas (gerada uma vez; à noite escurece por CSS) */
function tabuasSvg(): string {
  const rnd = aleatorio(11);
  let c = '';
  for (let k = 0; k * 60 < 720; k++) {
    const y = k * 60;
    c += `<rect y="${y}" width="1280" height="60" fill="${k % 2 ? '#6e4524' : '#7a4e2a'}"/><line x1="0" y1="${y}" x2="1280" y2="${y}" stroke="#2a1608" stroke-width="3"/>`;
    for (let x = ((k * 173) % 260) + 60; x < 1280; x += 300 + ((k * 37) % 120))
      c += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 60}" stroke="#2a1608" stroke-width="3"/><circle cx="${x - 10}" cy="${y + 8}" r="2.5" fill="#2a1608"/><circle cx="${x + 10}" cy="${y + 8}" r="2.5" fill="#2a1608"/>`;
    for (let i = 0; i < 14; i++) c += `<path d="M${(rnd() * 1280).toFixed(0)} ${(y + 6 + rnd() * 48).toFixed(0)} h${(30 + rnd() * 60).toFixed(0)}" stroke="#000" stroke-width="1.5" opacity=".18"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" preserveAspectRatio="none">${c}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
let tabuas: string | null = null;
export const TABUAS = () => (tabuas ??= tabuasSvg());

/** folha de coqueiro a apontar para a direita, a partir da copa (borda de baixo recortada) */
const FOLHA = 'M0 0 Q12 -12 30 -4 L27 -2.5 L28 0.5 L24 -0.5 L24 2.5 L20 0.5 L19 3.5 L15 1.5 L13 4.5 Q6 1.5 0 0Z';

/** vigia (janela redonda de latão): mar de dia com uma ilha; à noite lua e estrelas */
export function Vigia({ noite = false }: { noite?: boolean }) {
  const id = noite ? 'prvn' : 'prvd';
  return (
    <svg class={'pr-vigia' + (noite ? ' noite' : '')} viewBox="-100 -100 200 200" aria-hidden="true">
      <defs>
        <linearGradient id={id + 'c'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color={noite ? '#0b0d2e' : '#8fc6ec'} />
          <stop offset="1" stop-color={noite ? '#2a2f6a' : '#e8f4fb'} />
        </linearGradient>
        <linearGradient id={id + 'l'} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#f3d27a" />
          <stop offset=".5" stop-color="#b8862e" />
          <stop offset="1" stop-color="#7a5518" />
        </linearGradient>
        <clipPath id={id + 'r'}>
          <circle r="84" />
        </clipPath>
      </defs>
      <g clip-path={`url(#${id}r)`}>
        <rect x="-90" y="-90" width="180" height="180" fill={`url(#${id}c)`} />
        {noite ? (
          <>
            {[[-50, -40], [-20, -60], [10, -30], [-60, -10], [40, -10], [-30, -20]].map(([x, y]) => (
              <circle key={x + ':' + y} cx={x} cy={y} r="1.8" fill="#fff" />
            ))}
            <circle cx="35" cy="-40" r="20" fill="#f6eed2" stroke="#000" stroke-width="3" />
            <circle cx="44" cy="-46" r="17" fill="#141844" />
          </>
        ) : (
          <>
            {/* pássaro a atravessar a janela */}
            <path class="pr-passaro" d="M-8 -38 q4 -5 8 0 q4 -5 8 0" stroke="#222" stroke-width="2.5" fill="none" stroke-linecap="round" />
          </>
        )}
        {/* o mesmo cenário de dia e de noite (à noite a ilha escurece por CSS) */}
        <g class="pr-ilha">
            {/* ilha pequena à esquerda com um coqueiro (tronco aos gomos, folhas recortadas, pedras); a base fica atrás da água */}
            <path d="M-72 22 Q-56 4 -32 3 Q-8 4 8 22Z" fill="#f2d39a" stroke="#000" stroke-width="2.5" stroke-linejoin="round" />
            <g transform="translate(-20 -31)" stroke="#000" stroke-width="1.6" stroke-linejoin="round">
              {/* folhas de trás (mais escuras) */}
              {['rotate(38)', 'scale(-1 1) rotate(38)'].map((tr) => (
                <path key={tr} d={FOLHA} fill="#3f9e3a" transform={tr} />
              ))}
            </g>
            {[[-32, 5, -14], [-30.5, -2, -16], [-28.5, -9, -19], [-26, -16, -22], [-23, -22.5, -25], [-20.5, -28, -28]].map(([x, y, a]) => (
              <rect key={y} x={x - 4.5} y={y - 4} width="9" height="8" rx="3" fill="#a0582d" stroke="#000" stroke-width="1.5" transform={`rotate(${a} ${x} ${y})`} />
            ))}
            <g transform="translate(-20 -31)" stroke="#000" stroke-width="1.6" stroke-linejoin="round">
              <circle cx="-2.5" cy="2.5" r="3" fill="#6b3a1a" />
              <circle cx="2.5" cy="2.5" r="3" fill="#6b3a1a" />
              {['rotate(8)', 'rotate(-28) scale(.9)', 'scale(-1 1) rotate(8)', 'scale(-1 1) rotate(-28) scale(.9)'].map((tr) => (
                <path key={tr} d={FOLHA} fill="#8bd450" transform={tr} />
              ))}
            </g>
            <ellipse cx="-39" cy="9" rx="7" ry="4.5" fill="#9aa0a6" stroke="#000" stroke-width="1.5" />
            <ellipse cx="-26" cy="10" rx="5.5" ry="3.5" fill="#b4b9be" stroke="#000" stroke-width="1.5" />
            <path d="M-19 9 l-1 -6 l3 4 l1 -5 l1 5 l3 -3 l-1 5Z" fill="#5cb85c" stroke="#000" stroke-width="1" stroke-linejoin="round" />
        </g>
        {/* água em duas camadas que balançam em sentidos contrários */}
        <g class="pr-agua1">
          <path d="M-130 16 q12 -7 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 V90 H-130Z" fill={noite ? '#244a80' : '#6cc0ef'} />
        </g>
        <g class="pr-agua2">
          <path d="M-130 30 q15 -9 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 V90 H-130Z" fill={noite ? '#1c3a66' : '#3a93d4'} />
          <path d="M-60 44 q8 -4 16 0 M10 52 q8 -4 16 0 M-20 66 q8 -4 16 0 M50 40 q8 -4 16 0" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity={noite ? 0.3 : 0.7} />
        </g>
      </g>
      <circle r="84" fill="none" stroke="#000" stroke-width="30" />
      <circle r="84" fill="none" stroke={`url(#${id}l)`} stroke-width="22" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <circle key={i} cx={Math.cos((i * Math.PI) / 4) * 84} cy={Math.sin((i * Math.PI) / 4) * 84} r="5" fill="#4a3210" stroke="#000" stroke-width="2" />
      ))}
    </svg>
  );
}

/** lanterna pendurada (a luz à volta é CSS) */
export function Lanterna() {
  return (
    <div class="pr-lanterna" aria-hidden="true">
      <svg viewBox="0 0 100 170">
        <line x1="50" y1="0" x2="50" y2="30" stroke="#000" stroke-width="5" />
        <path d="M10 50 h80 l-10 -20 h-60Z" fill="#3a2a1a" stroke="#000" stroke-width="5" />
        <rect x="15" y="50" width="70" height="100" rx="10" fill="#ffd98a" stroke="#000" stroke-width="6" />
        <path class="pr-chama" d="M50 72 q20 30 0 60 q-20 -30 0 -60Z" fill="#ff9a3c" stroke="#c0501c" stroke-width="3" />
        <line x1="50" y1="50" x2="50" y2="150" stroke="#3a2a1a" stroke-width="5" />
        <path d="M5 150 h90 l-12 18 h-66Z" fill="#3a2a1a" stroke="#000" stroke-width="5" />
      </svg>
    </div>
  );
}

/** tabuleta de madeira pendurada com o texto grande; o tempo vai num lacre ao lado */
export function Tabuleta({ texto, sala, v, agora }: { texto: string; sala?: VistaSala; v?: VistaPirata; agora?: () => number }) {
  return (
    <div class="pr-tabuleta">
      <h1>{realcaMar(texto, sala)}</h1>
      {v && agora && v.fase !== 'fim' && (
        <span class="pr-lacre-tempo">
          <Temporizador terminaEm={v.terminaEm} restante={v.restante} agora={agora} />
        </span>
      )}
    </div>
  );
}

/** fita com o papel (revelação) */
export function Fita({ papel }: { papel: Papel }) {
  return (
    <span class={'pr-fita ' + papel}>
      <IcoP nome={DESENHO[papel]} /> {nomePapel(papel)}
    </span>
  );
}

/** cartaz (papel pregado, sem título: só há um tipo de pirata): boneco + nome; `marca` = lacre (✓, nº de votos, anzol); `fora` = carimbo "AO MAR" */
export function Cartaz({ sala, id, k = 0, marca, fora = false, papel }: { sala: VistaSala; id: string; k?: number; marca?: ComponentChildren; fora?: boolean; papel?: Papel | null }) {
  return (
    <div class={'pr-cartaz' + (fora ? ' fora' : '')} style={{ '--rot': [-3, 2, -1.5, 3, 2.5, -2, 3, -2.5][k % 8] + 'deg' }}>
      <span class="pr-prego" />
      <div class="pr-papel">
        <Avatar n={avatarDe(sala, id)} tam={110} />
        <b>{nomeDe(sala, id)}</b>
      </div>
      {fora && !papel && <span class="pr-carimbo">{t('prAoMar')}</span>}
      {marca && <span class="pr-lacre">{marca}</span>}
      {papel && <Fita papel={papel} />}
    </div>
  );
}

/** ✕ desenhado a pincel (votos em "Ninguém") */
export function XDesenhado() {
  const d = 'M22 20 Q50 52 80 82 M78 18 Q48 50 20 80';
  return (
    <svg class="pr-xdes" viewBox="0 0 100 100" aria-hidden="true">
      <path d={d} fill="none" stroke="#000" stroke-width="22" stroke-linecap="round" />
      <path d={d} fill="none" stroke="#a8331f" stroke-width="13" stroke-linecap="round" />
    </svg>
  );
}

/** cartaz "Ninguém" (votos em ninguém): o mesmo papel pregado, com um ✕ desenhado e o nº no lacre */
export function CartazNinguem({ n, k = 0 }: { n: number; k?: number }) {
  return (
    <div class="pr-cartaz pr-cartaz-ninguem" style={{ '--rot': [-3, 2, -1.5, 3, 2.5, -2, 3, -2.5][k % 8] + 'deg' }}>
      <span class="pr-prego" />
      <div class="pr-papel">
        <XDesenhado />
        <b>{t('prNinguem')}</b>
      </div>
      <span class="pr-lacre">{n}</span>
    </div>
  );
}

/** grelha de cartazes; o tamanho de cada um vem do nº de jogadores */
export function Cartazes({ n, children, compacto = false }: { n: number; children: ComponentChildren; compacto?: boolean }) {
  const filas = compacto ? Math.ceil(n / 4) : n <= 5 ? 1 : n <= 10 ? 2 : 3;
  const cols = Math.ceil(n / filas);
  return (
    <div class="pr-cartazes" style={{ '--filas': filas, '--cols': cols }}>
      {children}
    </div>
  );
}

/** "MAR" (sempre em maiúsculas, 18/12; e "overboard") a azul e, com `sala`, os nomes dos jogadores a dourado (17/12).
 *  Os limites são por letra Unicode (o `\b` falha em nomes acabados em acento, ex. "Fê"). */
export function realcaMar(texto: string, sala?: VistaSala): ComponentChildren {
  const nomes = (sala?.jogadores ?? [])
    .map((j) => j.nome)
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
    .map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const re = new RegExp(`(?<![\\p{L}\\d])(MAR|overboard${nomes.map((n) => '|' + n).join('')})(?![\\p{L}\\d])`, 'u');
  return texto.split(re).map((p, i) => (i % 2 ? <span key={i} class={p === 'MAR' || p === 'overboard' ? 'pr-azul' : 'pr-nome'}>{p}</span> : p));
}

/** página do diário de bordo pregada (amanhecer / disparo) */
export function Diario({ sala, titulo, texto, id, papel }: { sala: VistaSala; titulo: string; texto: string; id: string | null; papel?: Papel | null }) {
  return (
    <div class="pr-diario">
      <span class="pr-prego" />
      <small>{titulo}</small>
      {id && <Avatar n={avatarDe(sala, id)} tam={160} />}
      <h1>{realcaMar(texto, sala)}</h1>
      {id && papel && <Fita papel={papel} />}
      {id && <span class="pr-ondas" />}
    </div>
  );
}

/** histórico das noites num papel ("Diário de bordo") */
export function Historico({ sala, v }: { sala: VistaSala; v: VistaPirata }) {
  const nome = (id: string | null) => (id ? nomeDe(sala, id) : t('prNinguem'));
  if (!v.historico.length) return null;
  return (
    <div class="pr-hist">
      <b>{t('prDiarioTit')}</b>
      {v.historico.map((h) => (
        <div key={h.n}>{t('prHistNoite', { n: h.n, alvo: nome(h.alvo), salvo: h.salvo ? t('prSalvo') : '', vigia: nome(h.vigia), medico: nome(h.medico) })}</div>
      ))}
    </div>
  );
}

/** fim: cartazes de todos com a fita do papel (+ histórico) */
export function Revelacao({ sala, v, compacto = false }: { sala: VistaSala; v: VistaPirata; compacto?: boolean }) {
  return (
    <div class={'pr-revela' + (compacto ? ' compacto' : '')}>
      {compacto && <h2>{v.vencedor === 'piratas' ? <><IcoP nome="caveira" /> {t('prVencemPiratas')}</> : <><IcoP nome="ancora" /> {t('prVenceTripulacao')}</>}</h2>}
      <Cartazes n={v.participantes.length} compacto={compacto}>
        {v.participantes.map((id, k) => (
          <Cartaz key={id} sala={sala} id={id} k={k} fora={!v.vivos.includes(id)} papel={v.papeis[id]} />
        ))}
      </Cartazes>
      {compacto && <Historico sala={sala} v={v} />}
      {compacto && <FantasmasFim sala={sala} v={v} />}
    </div>
  );
}

/** o texto grande da TV (também lido em voz alta) */
export function narracao(sala: VistaSala, v: VistaPirata): string {
  const nome = (id: string) => nomeDe(sala, id);
  switch (v.fase) {
    case 'carta':
      return t('prCartaTv');
    case 'noite':
      return t('prNoiteTv');
    case 'amanhecer':
      return v.vitima ? t('prFoiAtirado', { nome: nome(v.vitima) }) : t('prNinguemAtirado');
    case 'artilheiro':
      return v.artilheiro ? t('prArtilheiroTv', { nome: nome(v.artilheiro.id) }) : '';
    case 'disparo':
      return v.artilheiro?.levou ? t('prDisparo', { nome: nome(v.artilheiro.levou) }) : t('prDisparoNada');
    case 'discussao':
      return t('prDiscussaoTv');
    case 'votar':
      return t('prVotarTv');
    case 'resultado':
      // 17/12: o mesmo do amanhecer
      return v.expulso ? t('prFoiAtirado', { nome: nome(v.expulso) }) : t('prNinguemAtirado');
    case 'fim':
      return v.vencedor === 'piratas' ? t('prVencemPiratas') : t('prVenceTripulacao');
  }
}

/** a parede com os cartazes da tripulação (marcas da fase atual) */
/** a vista como antes de o expulso do dia sair (para mostrar os votos sem revelar já o resultado) */
export function semExpulso(v: VistaPirata): VistaPirata {
  const x = v.expulso;
  return x ? { ...v, vivos: [...v.vivos, x], fora: v.fora.filter((f) => f.id !== x) } : v;
}

function Tripulacao({ sala, v, compacto }: { sala: VistaSala; v: VistaPirata; compacto: boolean }) {
  const marcas: Record<string, ComponentChildren> = {};
  if (v.fase === 'votar') v.votaram.forEach((id) => (marcas[id] = '✓'));
  if (v.fase === 'resultado') Object.entries(v.contagem).forEach(([id, n]) => id && (marcas[id] = String(n)));
  if (v.fase === 'artilheiro' && v.artilheiro) marcas[v.artilheiro.id] = <IcoP nome="cana" />;
  const ninguem = v.fase === 'resultado' ? (v.contagem[''] ?? 0) : 0;
  return (
    <Cartazes n={v.participantes.length + (ninguem ? 1 : 0)} compacto={compacto}>
      {v.participantes.map((id, k) => (
        <Cartaz key={id} sala={sala} id={id} k={k} marca={marcas[id]} fora={!v.vivos.includes(id)} papel={v.fora.find((x) => x.id === id)?.papel} />
      ))}
      {ninguem ? <CartazNinguem n={ninguem} k={v.participantes.length} /> : null}
    </Cartazes>
  );
}

/** o palco da TV (também o "Painel" sem TV, `compacto`) */
export function Palco({ sala, v, agora, compacto = false }: { sala: VistaSala; v: VistaPirata; agora?: () => number; compacto?: boolean }) {
  const txt = narracao(sala, v);
  const noite = v.fase === 'carta' || v.fase === 'noite';
  // resultado da votação: primeiro os votos nos cartazes, depois a página do diário (como no amanhecer)
  const verResultado = useDepois(T_VER_VOTOS, v.fase === 'resultado' ? `r${v.noite}` : '');
  const diario = v.fase === 'amanhecer' || v.fase === 'disparo' || (v.fase === 'resultado' && verResultado);
  const idDiario = v.fase === 'amanhecer' ? v.vitima : v.fase === 'resultado' ? v.expulso : (v.artilheiro?.levou ?? null);
  return (
    <div class={'pr-cabine' + (noite ? ' noite' : '') + (compacto ? ' compacto' : '')} style={{ backgroundImage: TABUAS() }}>
      {!compacto && <Tabuleta texto={v.fase === 'amanhecer' ? t('prAmanhecer') : v.fase === 'disparo' ? nomePapel('artilheiro') : v.fase === 'resultado' ? t('prVotacao', { n: v.noite }) : txt} sala={sala} v={v} agora={agora} />}
      {compacto && !diario && <h2 class="pr-narra">{realcaMar(txt, sala)}</h2>}
      <div class="pr-parede">
        {!compacto && <Vigia noite={noite} />}
        {/* enquanto se mostram os votos, o expulso ainda não aparece "ao mar" (nem o papel) */}
        <Tripulacao sala={sala} v={v.fase === 'resultado' && !verResultado ? semExpulso(v) : v} compacto={compacto} />
        {!compacto && <Lanterna />}
      </div>
      {diario && (
        <div class="pr-sobre">
          <Diario sala={sala} titulo={t(v.fase === 'resultado' ? 'prVotacao' : 'prDiario', { n: v.noite })} texto={txt} id={idDiario} papel={v.fora.find((x) => x.id === idDiario)?.papel} />
        </div>
      )}
      {!compacto && <FantasmasNoAr sala={sala} v={v} />}
    </div>
  );
}
