import { useEffect, useRef, useState } from 'preact/hooks';

/**
 * Pontos totais do jogador, sempre visíveis num canto do ecrã do telemóvel (canto superior direito).
 * Uso nos jogos: `<PontosCanto pontos={v.pontos[meuId] ?? 0} />`. Dá um pulinho quando sobe.
 */
export function PontosCanto({ pontos }: { pontos: number }) {
  const antes = useRef(pontos);
  const [sobe, setSobe] = useState(false);
  useEffect(() => {
    if (pontos > antes.current) {
      setSobe(true);
      const id = setTimeout(() => setSobe(false), 700);
      antes.current = pontos;
      return () => clearTimeout(id);
    }
    antes.current = pontos;
  }, [pontos]);
  return (
    <span class={'pontos-canto' + (sobe ? ' sobe' : '')} aria-label={`${pontos} pts`}>
      <b>{pontos}</b> pts
    </span>
  );
}
