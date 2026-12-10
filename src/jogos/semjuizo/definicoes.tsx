import type { VistaSala } from '../../core/sala';
import { t } from '../../core/i18n';
import { Avatar } from '../../ui/comuns';
import type { DefSemJuizo } from './regras';
import { Icone, type NomeIcone } from './icones';

type Papel = 'acusador' | 'reu' | 'juiz';
const PAPEIS = [
  ['juiz', 'balanca', 'sjJuiz'],
  ['acusador', 'dedo', 'sjAcusador'],
  ['reu', 'algemas', 'sjReu'],
] as const satisfies readonly (readonly [Papel, NomeIcone, string])[];

/** provas + papéis escolhidos pelo líder (vazio = à sorte; o juiz é sempre humano) */
export function DefinicoesSemJuizo({ def, sala, mudar }: { def: DefSemJuizo; sala: VistaSala; mudar: (d: Partial<DefSemJuizo>) => void }) {
  const escolher = (p: Papel, id: string) => {
    const d: Partial<DefSemJuizo> = { [p]: def[p] === id ? '' : id };
    // a mesma pessoa só tem um papel
    for (const [q] of PAPEIS) if (q !== p && def[q] === id && id) d[q] = '';
    mudar(d);
  };
  return (
    <div style={{ marginTop: 10 }}>
      <label>{t('sjProvas')}</label>
      <div class="opcoes">
        {(['aleatorias', 'juri'] as const).map((x) => (
          <button key={x} class={'opcao' + (def.provas === x ? ' on' : '')} aria-pressed={def.provas === x} onClick={() => mudar({ provas: x })}>
            {t(x === 'juri' ? 'sjJuriEscolhe' : 'sjAleatorias')}
          </button>
        ))}
      </div>
      <label>{t('sjPapeis')}</label>
      {PAPEIS.map(([p, icone, nome]) => (
        <div key={p} class="opcoes sj-def-papel">
          <b>
            <Icone n={icone} cls="sj-ic-txt" />
            {t(nome)}
          </b>
          <button class={'opcao' + (!def[p] ? ' on' : '')} aria-pressed={!def[p]} onClick={() => mudar({ [p]: '' })}>
            <Icone n="dado" cls="sj-ic-txt" />
            {t('sjSorte')}
          </button>
          {sala.jogadores
            .filter((j) => p !== 'juiz' || !j.id.startsWith('bot-'))
            .map((j) => (
              <button key={j.id} class={'opcao sj-def-pessoa' + (def[p] === j.id ? ' on' : '')} aria-pressed={def[p] === j.id} aria-label={j.nome} onClick={() => escolher(p, j.id)}>
                <Avatar n={j.avatar} tam={26} />
                {j.nome}
              </button>
            ))}
        </div>
      ))}
    </div>
  );
}
