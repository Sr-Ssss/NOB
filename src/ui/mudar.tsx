import { t } from '../core/i18n';
import { SvgVoltar } from './iconesMenu';
import { MARGEM_FIM } from './enviarNoFim';
import { useSomAoMostrar } from './sons';

/**
 * Pedido das crianças (09/12): enquanto ainda falta alguém e há tempo, quem já enviou pode voltar atrás e mudar.
 * Quando o tempo acaba (ou todos enviaram), a fase passa e fica o que estava enviado.
 * Não aparece em pausa (o jogo não aceita ações) nem nos últimos segundos: o envio automático do fim
 * (src/ui/enviarNoFim.ts) mandaria logo outra vez o mesmo.
 */
export const MARGEM_MUDAR = MARGEM_FIM + 1500;

export function podeMudar(terminaEm: number, restante: number | null, agora: number): boolean {
  return restante === null && (!terminaEm || terminaEm - agora > MARGEM_MUDAR);
}

/** "Voltar e mudar" + a frase de que ainda dá (em pequeno) */
export function BotaoMudar({ terminaEm, restante, agora, aoMudar }: { terminaEm: number; restante: number | null; agora: number; aoMudar: () => void }) {
  // só aparece depois de enviar: é o sítio comum a todos os jogos para o som "Enviado"
  useSomAoMostrar('enviar');
  if (!podeMudar(terminaEm, restante, agora)) return null;
  return (
    <div class="botao-mudar">
      <button class="botao sec" onClick={aoMudar}>
        <SvgVoltar /> {t('voltarMudar')}
      </button>
      <small>{t('podeMudar')}</small>
    </div>
  );
}
