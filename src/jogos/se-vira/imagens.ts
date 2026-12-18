import { useEffect, useState } from 'preact/hooks';

import type { Chave } from '../../core/i18n';

/** imagens do Se Vira! (e das provas do Sem Juízo): só links (GIPHY/Pixabay/Pexels) ou WebP da galeria pelo canal; no servidor nada fica guardado (no aparelho, só os resultados das pesquisas, 12 h) */

const GIPHY = import.meta.env.VITE_GIPHY_KEY as string | undefined;
const PIXABAY = import.meta.env.VITE_PIXABAY_KEY as string | undefined;
// a Pexels suspendeu as chaves novas (12/2026): fica ligada para quando houver chave
const PEXELS = import.meta.env.VITE_PEXELS_KEY as string | undefined;

export const temGiphy = (): boolean => !!GIPHY;

export interface Resultado {
  url: string;
  fonte: 'giphy' | 'pixabay' | 'pexels';
}

/** crédito a mostrar por cima da imagem (a GIPHY e a Pixabay pedem que se diga de onde vem) */
export function creditoDe(url: string): Chave | null {
  if (/^https:\/\/([a-z0-9-]+\.)*giphy\.com\//.test(url)) return 'svPowered';
  if (/^https:\/\/([a-z0-9-]+\.)*pixabay\.com\//.test(url)) return 'svPixabay';
  return null;
}

/** pesquisas guardadas no aparelho por 12 h (a GIPHY beta só dá 100 pedidos/hora; os links da Pixabay duram 24 h) */
const PREFIXO = 'nob-img|';
const VALIDADE = 12 * 3600_000;
export async function guardado(k: string, buscar: () => Promise<string[]>): Promise<string[]> {
  const chave = PREFIXO + k;
  try {
    const v = localStorage.getItem(chave);
    if (v) {
      const { t, l } = JSON.parse(v) as { t: number; l: string[] };
      if (Date.now() - t < VALIDADE && Array.isArray(l) && l.length) return l;
      localStorage.removeItem(chave);
    }
  } catch {
    /* sem localStorage ou lixo: pesquisa na mesma */
  }
  const l = await buscar();
  // vazio pode ser limite de pedidos: não se guarda
  if (l.length)
    try {
      localStorage.setItem(chave, JSON.stringify({ t: Date.now(), l }));
    } catch {
      // cheio: limpa as pesquisas guardadas (só as nossas)
      try {
        for (const x of Object.keys(localStorage)) if (x.startsWith(PREFIXO)) localStorage.removeItem(x);
      } catch {
        /* nada */
      }
    }
  return l;
}

/** Pixabay: só fotos, filtro de família ligado; o `webformatURL` (≤640 px) dura 24 h, chega para uma partida */
function buscarPixabay(q: string): Promise<string[]> {
  if (!PIXABAY) return Promise.resolve([]);
  return guardado('pixabay|' + q, () => fetchPixabay(q));
}
async function fetchPixabay(q: string): Promise<string[]> {
  const r = await fetch(`https://pixabay.com/api/?key=${encodeURIComponent(PIXABAY ?? '')}&q=${encodeURIComponent(q)}&image_type=photo&safesearch=true&per_page=20`);
  if (!r.ok) return [];
  const j = (await r.json()) as { hits?: { webformatURL?: string }[] };
  return (j.hits ?? []).map((h) => h.webformatURL ?? '').filter(Boolean);
}

/** GIPHY com classificação G (família) */
export function buscarGiphy(q: string, limite = 24): Promise<string[]> {
  if (!GIPHY || !q.trim()) return Promise.resolve([]);
  return guardado(`giphy|${limite}|${q.trim().toLowerCase()}`, () => fetchGiphy(q, limite));
}
async function fetchGiphy(q: string, limite: number): Promise<string[]> {
  const u = `https://api.giphy.com/v1/gifs/search?api_key=${encodeURIComponent(GIPHY ?? '')}&q=${encodeURIComponent(q.trim())}&limit=${limite}&rating=g`;
  const r = await fetch(u);
  if (!r.ok) return [];
  const j = (await r.json()) as { data?: { images?: { downsized_medium?: { url?: string }; fixed_height?: { url?: string } } }[] };
  return (j.data ?? []).map((g) => g.images?.downsized_medium?.url ?? g.images?.fixed_height?.url ?? '').filter(Boolean);
}

async function buscarPexels(q: string): Promise<string[]> {
  if (!PEXELS) return [];
  const r = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(q)}&per_page=15`, { headers: { Authorization: PEXELS } });
  if (!r.ok) return [];
  const j = (await r.json()) as { photos?: { src?: { large?: string } }[] };
  return (j.photos ?? []).map((p) => p.src?.large ?? '').filter(Boolean);
}

const cache = new Map<string, Promise<Resultado | null>>();
/** uma pesquisa por termo e fonte (a chave beta da GIPHY só dá 100 pedidos/hora) */
const pesquisas = new Map<string, Promise<string[]>>();
function pesquisar(fonte: Resultado['fonte'], busca: string): Promise<string[]> {
  const k = fonte + '|' + busca;
  if (!pesquisas.has(k)) pesquisas.set(k, (fonte === 'giphy' ? buscarGiphy(busca, 25) : fonte === 'pixabay' ? buscarPixabay(busca) : buscarPexels(busca)).catch(() => []));
  return pesquisas.get(k)!;
}

function hash(s: string): number {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

/** termos de reserva quando a pesquisa não dá nada */
const RESERVA = ['funny', 'office'];

/**
 * imagem sorteada pelo jogo para um termo (alterna GIPHY/Pixabay/Pexels conforme as chaves que há).
 * Se não houver resultados: a outra fonte, depois outro termo; só no fim null (= emoji)
 */
export function fotoPara(busca: string, chave: string): Promise<Resultado | null> {
  const k = busca + '|' + chave;
  if (!cache.has(k)) {
    const h = hash(k);
    // fotos (Pixabay/Pexels) primeiro; a GIPHY só se não houver chave delas (poupa os 100 pedidos/hora para quem pesquisa à mão)
    const fotos: Resultado['fonte'][] = [...(PIXABAY ? ['pixabay' as const] : []), ...(PEXELS ? ['pexels' as const] : [])];
    const fontes: Resultado['fonte'][] = fotos.length ? fotos : GIPHY ? ['giphy'] : [];
    const p = (async (): Promise<Resultado | null> => {
      if (!fontes.length) return null;
      const ordem = [...fontes.slice(h % fontes.length), ...fontes.slice(0, h % fontes.length)];
      for (const termo of [busca, ...RESERVA.filter((x) => x !== busca)]) {
        for (const fonte of ordem) {
          const l = await pesquisar(fonte, termo);
          if (l.length) return { url: l[h % l.length], fonte };
        }
      }
      return null;
    })();
    cache.set(k, p);
    void p.then((x) => resolvidos.set(k, x));
  }
  return cache.get(k)!;
}

/** pesquisas já resolvidas (para o slide aparecer logo com a imagem, sem passar pelo desenho) */
const resolvidos = new Map<string, Resultado | null>();
/** imagens já pedidas ao browser (guardadas para o descarregamento não ser cancelado) */
const pedidas = new Map<string, HTMLImageElement>();

/**
 * (18/12) pré-carrega as imagens dos slides que vêm a seguir: pesquisa + descarrega o GIF/foto,
 * para não aparecer o desenho de reserva antes do GIF
 */
export function preCarregar(busca: string, chave: string): void {
  void fotoPara(busca, chave).then((r) => {
    if (!r || pedidas.has(r.url)) return;
    if (pedidas.size > 40) pedidas.clear();
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.src = r.url;
    pedidas.set(r.url, img);
  });
}

/** `undefined` = ainda a procurar; `null` = não há (fica o desenho) */
export function useFoto(busca: string, chave: string): Resultado | null | undefined {
  const k = busca + '|' + chave;
  const [r, setR] = useState<{ k: string; r: Resultado | null } | null>(() => (resolvidos.has(k) ? { k, r: resolvidos.get(k)! } : null));
  useEffect(() => {
    let vivo = true;
    if (resolvidos.has(k)) setR({ k, r: resolvidos.get(k)! });
    else
      void fotoPara(busca, chave).then((x) => {
        resolvidos.set(k, x);
        if (vivo) setR({ k, r: x });
      });
    return () => {
      vivo = false;
    };
  }, [k]);
  return r?.k === k ? r.r : resolvidos.has(k) ? resolvidos.get(k)! : undefined;
}

/** reduz uma foto da galeria para WebP de 800 px, ≤100 KB */
export async function reduzirGaleria(f: File, lado = 800, maxBytes = 100_000): Promise<string | null> {
  const url = URL.createObjectURL(f);
  try {
    const img = await new Promise<HTMLImageElement>((ok, erro) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = erro;
      i.src = url;
    });
    let w = img.naturalWidth;
    let h = img.naturalHeight;
    const k = Math.min(1, lado / Math.max(w, h));
    w = Math.round(w * k);
    h = Math.round(h * k);
    const c = document.createElement('canvas');
    for (let tentativa = 0; tentativa < 4; tentativa++) {
      c.width = w;
      c.height = h;
      c.getContext('2d')!.drawImage(img, 0, 0, w, h);
      for (let q = 0.8; q >= 0.3; q -= 0.1) {
        const d = c.toDataURL('image/webp', q);
        if (d.startsWith('data:image/webp') && (d.length * 3) / 4 <= maxBytes) return d;
        // sem WebP (Safari antigo): JPEG
        if (!d.startsWith('data:image/webp')) {
          const j = c.toDataURL('image/jpeg', q);
          if ((j.length * 3) / 4 <= maxBytes) return j;
        }
      }
      w = Math.round(w * 0.75);
      h = Math.round(h * 0.75);
    }
    return null;
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}
