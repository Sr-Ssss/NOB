import { useEffect, useRef } from 'preact/hooks';
import { infinito } from '../core/jogo';

/** margem antes do fim do tempo para a ação chegar ao anfitrião antes de ele avançar a fase */
export const MARGEM_FIM = 2000;

/**
 * Envia o rascunho sozinho pouco antes do tempo acabar (desenho a meio não se perde).
 * `restante !== null` = jogo pausado: não agenda. `enviar` lê sempre o estado mais recente.
 */
export function useEnviarNoFim(terminaEm: number, restante: number | null, agora: () => number, enviar: () => void): void {
  const ref = useRef(enviar);
  ref.current = enviar;
  useEffect(() => {
    // tempo infinito: nunca chega ao fim (e um setTimeout tão longo dispararia logo)
    if (restante !== null || !terminaEm || infinito(terminaEm - agora())) return;
    const id = setTimeout(() => ref.current(), Math.max(0, terminaEm - agora() - MARGEM_FIM));
    return () => clearTimeout(id);
  }, [terminaEm, restante, agora]);
}
