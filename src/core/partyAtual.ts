import { CODIGO_VALIDO } from './ids';
import { CHAVE_ESTADO, CHAVE_SEQ, lerEstado, rotaCom } from './passagem';

/**
 * A party em que este aparelho está (ecrã inicial: "Voltar à party").
 * Fica no `localStorage` (sobrevive a fechar a app ou o separador); o estado do anfitrião continua no separador.
 * `?eu=` dos testes: cada separador tem a sua.
 */
export interface PartyAtual {
  codigo: string;
  /** hora local em que se esteve nela pela última vez */
  em: number;
}

/** depois disto sem lá ir, a party já não aparece no ecrã inicial (ms) */
export const VALIDADE_PARTY = 12 * 60 * 60 * 1000;

/** o que o anfitrião (líder sem TV, ou TV) guarda no separador; "Criar party" apaga tudo */
export const CHAVES_HOST = ['nob.tv.codigo', 'nob.tv.chaves', 'nob.tv.fixadas', 'nob.tv.cadeia', CHAVE_ESTADO, CHAVE_SEQ, 'nob.assumir', 'nob.bots'];

type Ler = Pick<Storage, 'getItem'>;
type Gravar = Pick<Storage, 'setItem'>;
type Apagar = Pick<Storage, 'removeItem'>;

export const chaveParty = (eu: string | null) => 'nob.party' + (eu ?? '');

export function lerParty(arm: Ler, eu: string | null, agora = Date.now()): PartyAtual | null {
  try {
    const p = JSON.parse(arm.getItem(chaveParty(eu)) ?? 'null') as Partial<PartyAtual> | null;
    if (!p || typeof p.codigo !== 'string' || !CODIGO_VALIDO.test(p.codigo) || typeof p.em !== 'number') return null;
    if (agora - p.em > VALIDADE_PARTY || agora < p.em) return null;
    return { codigo: p.codigo, em: p.em };
  } catch {
    return null;
  }
}

/** entrou (ou continua) na party `codigo` */
export function marcarParty(arm: Gravar, eu: string | null, codigo: string, agora = Date.now()): void {
  try {
    arm.setItem(chaveParty(eu), JSON.stringify({ codigo, em: agora } satisfies PartyAtual));
  } catch {
    /* sem armazenamento */
  }
}

/** esquece a party (só se ainda for `codigo`, quando dado: a party acabou ou expulsaram-me) */
export function esquecerParty(arm: Ler & Apagar, eu: string | null, codigo?: string): void {
  try {
    if (codigo && (JSON.parse(arm.getItem(chaveParty(eu)) ?? 'null') as Partial<PartyAtual> | null)?.codigo !== codigo) return;
    arm.removeItem(chaveParty(eu));
  } catch {
    /* sem armazenamento */
  }
}

/**
 * Larga a party antiga: esquece-a e apaga o anfitrião guardado no separador (código, chaves, estado).
 * Sem isto, `#/criar` retomava a party anterior (o código fica no separador para sobreviver a "Recarregar").
 */
export function largarParty(local: Ler & Apagar, sessao: Apagar, eu: string | null): void {
  esquecerParty(local, eu);
  for (const k of CHAVES_HOST) {
    try {
      sessao.removeItem(k);
    } catch {
      /* sem armazenamento */
    }
  }
}

/**
 * Para onde vai "Voltar à party": o líder que ainda tem a party neste separador volta a ser o anfitrião (`#/criar`);
 * os outros (e o líder que fechou a app: entretanto outro telemóvel assumiu) voltam como jogador, pelo código.
 */
export function rotaVoltar(p: PartyAtual, sessao: Ler, eu: string | null, agora = Date.now()): string {
  const g = lerEstado(sessao, p.codigo, agora);
  if (g?.estado.semTv) return rotaCom('/criar', {}, eu);
  return rotaCom('/jogar', { sala: p.codigo }, eu);
}
