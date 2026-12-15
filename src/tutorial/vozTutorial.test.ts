import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { idVoz } from './vozTutorial';

const raiz = join(__dirname, '../..');

/** frases `voz` em pt-BR (fora do `en: { … }`), como o script que gera os áudios as lê */
function frasesPt(): string[] {
  // os jogos e o tutorial da app (src/tutorial/app/tutorial.tsx)
  const ficheiros = [...readdirSync(join(raiz, 'src/jogos')).map((j) => join(raiz, 'src/jogos', j, 'tutorial.tsx')), join(raiz, 'src/tutorial/app/tutorial.tsx')];
  const out: string[] = [];
  for (const f of ficheiros) {
    if (!existsSync(f)) continue;
    const src = readFileSync(f, 'utf8');
    for (const m of src.matchAll(/voz: '((?:[^'\\]|\\.)*)'/g)) {
      const antes = src.slice(0, m.index);
      if (antes.lastIndexOf('en: {') > Math.max(antes.lastIndexOf('\n  {'), antes.lastIndexOf("voz: '"))) continue;
      out.push(m[1].replace(/\\'/g, "'"));
    }
  }
  return out;
}

describe('voz gravada dos tutoriais', () => {
  it('idVoz dá o mesmo nome que o script', () => {
    expect(idVoz('Escreva uma pergunta com 2 respostas: Sim ou Não.')).toBe('1c2ddec9');
  });

  it('cada frase pt tem o seu áudio (frase mudada = gerar outra vez, ver info/tutoriais.md)', () => {
    const frases = frasesPt();
    expect(frases.length).toBeGreaterThan(50);
    const faltam = frases.filter((t) => !existsSync(join(raiz, 'app/public/voz-tutorial/santa', idVoz(t) + '.mp3')));
    expect(faltam).toEqual([]);
  });
});
