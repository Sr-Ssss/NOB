import type { VistaSala } from '../core/sala';
import type { Podio } from '../core/jogo';
import { Avatar } from './comuns';
import { Icone } from './icones';
import { useEffect } from 'preact/hooks';
import { tocarSom } from './sons';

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
