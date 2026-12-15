import { useEffect, useState } from 'preact/hooks';
import { tx } from './ligacaoTextos';

declare const __BUILD__: string;

/** de quanto em quanto tempo se pergunta ao site se há versão nova (e sempre que se volta à app) */
const INTERVALO = 5 * 60 * 1000;

/** o site tem outra publicação? (separador do Safari aberto há dias corre código antigo e não liga às parties novas) */
async function haVersaoNova(): Promise<boolean> {
  try {
    const r = await fetch(`versao.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!r.ok) return false;
    const { build } = (await r.json()) as { build?: unknown };
    return typeof build === 'string' && build !== __BUILD__;
  } catch {
    return false; // sem rede: logo se vê
  }
}

/** faixa "versão nova · Atualizar" (só no site publicado; em `npm run dev` não há versao.json) */
export function AvisoVersao() {
  const [nova, setNova] = useState(false);
  useEffect(() => {
    if (import.meta.env.DEV) return;
    const ver = () => {
      if (!document.hidden) void haVersaoNova().then((n) => n && setNova(true));
    };
    ver();
    const i = setInterval(ver, INTERVALO);
    document.addEventListener('visibilitychange', ver);
    return () => {
      clearInterval(i);
      document.removeEventListener('visibilitychange', ver);
    };
  }, []);
  if (!nova) return null;
  return (
    <div class="aviso-versao" role="status">
      <span>{tx('versaoNova')}</span>
      <button class="botao" onClick={() => location.reload()}>
        {tx('atualizar')}
      </button>
    </div>
  );
}
