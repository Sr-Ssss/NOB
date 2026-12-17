import type { VistaSala } from '../core/sala';
import type { Podio } from '../core/jogo';
import { Avatar } from './comuns';
import { Icone } from './icones';
import { useEffect, useState } from 'preact/hooks';
import { tocarSom } from './sons';

const CORES_CONFETI = ['#f5c542', '#e5484d', '#3e63dd', '#30a46c', '#ff7faf', '#00c2a8'];
/** peças fixas (sem aleatório a cada render): posição, atraso, deriva e rotação */
const PECAS = Array.from({ length: 48 }, (_, i) => ({
  x: ((i * 37) % 100) + '%',
  d: ((i * 53) % 90) / 100 + 's',
  dx: ((i * 29) % 21) - 10 + 'vw',
  r: (i % 2 ? 1 : -1) * (360 + ((i * 41) % 540)) + 'deg',
  c: CORES_CONFETI[i % CORES_CONFETI.length],
}));

/** confeti uma só vez ao aparecer o placar (cai e desaparece; sem loop; desligado com animações reduzidas) */
export function Confeti({ tv = false }: { tv?: boolean }) {
  const [ativo, setAtivo] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setAtivo(false), 4200);
    return () => clearTimeout(id);
  }, []);
  if (!ativo) return null;
  return (
    <div class={'confeti' + (tv ? ' tv' : '')} aria-hidden="true">
      {PECAS.map((p, i) => (
        <i key={i} style={{ '--x': p.x, '--d': p.d, '--dx': p.dx, '--r': p.r, '--c': p.c }} />
      ))}
    </div>
  );
}

const MEDALHAS = ['ouro', 'prata', 'bronze'] as const;

/**
 * Placar padrão de todos os jogos (e do fim do torneio): escadinha para os 3 primeiros (2º · 1º · 3º), com a medalha
 * ao peito do boneco, lugar e pontos no degrau; o resto numa lista por baixo, por ordem, com o lugar.
 */
export function PodioEscada({ sala, podio, tv = false }: { sala: VistaSala; podio: Podio[]; tv?: boolean }) {
  const jog = (id: string) => sala.jogadores.find((j) => j.id === id);
  useEffect(() => tocarSom('vitoria'), []); // fanfarra ao aparecer (src/ui/sons.ts)
  const topo = podio.slice(0, 3);
  const resto = podio.slice(3);
  const ordem = [topo[1], topo[0], topo[2]].filter(Boolean) as Podio[];
  const tam = tv ? 120 : 52;
  return (
    <div class={'podio' + (tv ? ' tv' : '')}>
      <Confeti tv={tv} />
      <div class="podio-escada">
        {ordem.map((p) => (
          <div key={p.id} class={'degrau d' + Math.min(3, p.lugar)}>
            <span class="podio-av">
              <Avatar n={jog(p.id)?.avatar ?? 0} tam={tam} />
              {p.lugar <= 3 && <Icone n={MEDALHAS[p.lugar - 1]} cls="podio-medalha" />}
            </span>
            <span class="podio-nome">{jog(p.id)?.nome ?? '?'}</span>
            <div class="podio-bloco">
              <b>{p.lugar}º</b>
              <span>{p.pontos} pts</span>
            </div>
          </div>
        ))}
      </div>
      {resto.length > 0 && (
        // muitos jogadores (até 16): no telemóvel a lista passa a 2 colunas, para caber sem scroll
        <ol class={'podio-resto' + (resto.length > 5 ? ' muitos' : '')}>
          {resto.map((p) => (
            <li key={p.id}>
              <span class="lugar">{p.lugar}º</span>
              <Avatar n={jog(p.id)?.avatar ?? 0} tam={tv ? 56 : 28} />
              <span class="cresce">{jog(p.id)?.nome ?? '?'}</span>
              <b>{p.pontos}</b>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
