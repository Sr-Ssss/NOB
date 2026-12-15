import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js';

/** Interface do transporte em tempo real. Os jogos só falam com isto. */
export interface Canal {
  /** envia um evento para todos os outros na sala */
  enviar(evento: string, dados: unknown): void;
  ouvir(evento: string, cb: (dados: unknown) => void): void;
  /** ids presentes (atualiza a cada entrada/saída) */
  aoMudarPresenca(cb: (ids: string[]) => void): void;
  aoLigar(cb: (ok: boolean) => void): void;
  sair(): void;
}

let cliente: SupabaseClient | null = null;

function supabase(): SupabaseClient {
  if (!cliente) {
    const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
    const key = import.meta.env.VITE_SUPABASE_KEY as string | undefined;
    if (!url || !key) throw new Error('Falta VITE_SUPABASE_URL / VITE_SUPABASE_KEY no .env');
    cliente = createClient(url, key, { realtime: { params: { eventsPerSecond: 20 }, timeout: 20_000 /* rede fraca: o padrão (10 s) desiste cedo de mais */ } });
  }
  return cliente;
}

/** escondido (ecrã bloqueado, outra app) mais do que isto: ao voltar, a ligação refaz-se logo (o iPhone mata o socket em silêncio) */
const ESCONDIDO_MAX = 3000;

/** abre o canal `sala:CODIGO`; `eu` é a chave de presença */
export function abrirCanal(codigo: string, eu: string): Canal {
  const ouvintes = new Map<string, ((d: unknown) => void)[]>();
  let presenca: (ids: string[]) => void = () => {};
  let ligado: (ok: boolean) => void = () => {};
  const fila: [string, unknown][] = [];
  let pronto = false;
  let fechado = false;

  // os ouvintes têm de ser registados antes do subscribe: guardamos os eventos pedidos
  const eventos = ['acao', 'vista', 'pedir', 'privado', 'copia'];

  const montar = (): RealtimeChannel => {
    const c = supabase().channel(`sala:${codigo}`, {
      config: { broadcast: { self: false }, presence: { key: eu } },
    });
    c.on('presence', { event: 'sync' }, () => presenca(Object.keys(c.presenceState())));
    for (const evento of eventos) c.on('broadcast', { event: evento }, (msg) => ouvintes.get(evento)?.forEach((cb) => cb(msg.payload)));
    c.subscribe(async (estado) => {
      if (c !== ch) return; // canal antigo, já trocado
      if (estado === 'SUBSCRIBED') {
        pronto = true;
        await c.track({ em: Date.now() });
        fila.splice(0).forEach(([e, d]) => c.send({ type: 'broadcast', event: e, payload: d }));
        ligado(true);
      } else if (estado === 'CHANNEL_ERROR' || estado === 'TIMED_OUT') {
        ligado(false);
      }
    });
    return c;
  };
  let ch = montar();

  /** refaz o canal (o que se perdeu entretanto volta com o `pedir` do aoLigar) */
  let religando = false;
  const religar = async () => {
    if (fechado || religando) return;
    religando = true;
    pronto = false;
    ligado(false);
    const sb = supabase();
    // socket morto em silêncio (iPhone): fecha-o primeiro (assim o "sair" do canal velho não fica à espera
    // de resposta); o subscribe seguinte abre um novo. Só se o canal for o único da página.
    if (sb.getChannels().every((c) => c === ch)) await sb.realtime.disconnect().catch(() => {});
    // o mesmo tópico só se cria depois de largar o antigo (o cliente devolve o canal que já existe)
    await sb.removeChannel(ch).catch(() => {});
    religando = false;
    if (!fechado) ch = montar();
  };
  let escondidoEm = 0;
  const aoVer = () => {
    if (document.hidden) escondidoEm = Date.now();
    else if (Date.now() - escondidoEm > ESCONDIDO_MAX || ch.state !== 'joined') void religar();
  };
  const aoVoltarRede = () => void religar();
  document.addEventListener('visibilitychange', aoVer);
  window.addEventListener('online', aoVoltarRede);

  return {
    enviar(evento, dados) {
      if (!pronto) fila.push([evento, dados]);
      else void ch.send({ type: 'broadcast', event: evento, payload: dados });
    },
    ouvir(evento, cb) {
      if (!eventos.includes(evento)) throw new Error(`evento não registado: ${evento}`);
      ouvintes.set(evento, [...(ouvintes.get(evento) ?? []), cb]);
    },
    aoMudarPresenca(cb) {
      presenca = cb;
    },
    aoLigar(cb) {
      ligado = cb;
    },
    sair() {
      fechado = true;
      document.removeEventListener('visibilitychange', aoVer);
      window.removeEventListener('online', aoVoltarRede);
      void supabase().removeChannel(ch);
    },
  };
}
