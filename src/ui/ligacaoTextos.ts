import { idiomaAtual } from '../core/i18n';

/** textos da ligação (religar, partilhar, sala não encontrada, versão nova) */
const TX = {
  aReligar: { 'pt-BR': 'Conectando de novo…', en: 'Reconnecting…' },
  partilhar: { 'pt-BR': 'Compartilhar link', en: 'Share link' },
  copiado: { 'pt-BR': 'Link copiado!', en: 'Link copied!' },
  convite: { 'pt-BR': 'Entra na minha party do NOB!', en: 'Join my NOB party!' },
  codigoEscrito: { 'pt-BR': 'Código: {c}', en: 'Code: {c}' },
  tentarDeNovo: { 'pt-BR': 'Tentar de novo', en: 'Try again' },
  corrigirCodigo: { 'pt-BR': 'Corrigir código', en: 'Fix code' },
  versaoNova: { 'pt-BR': 'Tem uma versão nova do NOB.', en: 'A new NOB version is out.' },
  atualizar: { 'pt-BR': 'Atualizar', en: 'Update' },
};

export function tx(k: keyof typeof TX, c = ''): string {
  return TX[k][idiomaAtual()].replace('{c}', c);
}
