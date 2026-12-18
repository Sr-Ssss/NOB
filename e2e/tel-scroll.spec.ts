import { expect, test, type Page } from '@playwright/test';

/** 27/11: no telemóvel (360×640) tudo cabe num ecrã, sem scroll para baixo, em todas as fases (com e sem TV). */
const F: Record<string, string[]> = {
  '5050': ['escrever', 'mostrar', 'votar', 'revelar', 'placar', 'fim'],
  pensa: ['escrever', 'votar', 'revelar', 'placar', 'podio'],
  wifi: ['palavras', 'afastar', 'cripto', 'resposta', 'descodificar', 'revelar', 'fim'],
  sevira: ['preparar', 'tema', 'apresentar', 'nota', 'fim'],
  mona: ['desenhar', 'inventar', 'escolher', 'revelar', 'placar', 'fim'].flatMap((f) => [f, f + '&n=16']),
  ideias: ['problema', 'inventar', 'pitch', 'moedas', 'revelar', 'fim'].flatMap((f) => [f, f + '&n=16']),
  pirata: ['carta', 'noite', 'amanhecer', 'artilheiro', 'disparo', 'discussao', 'votar', 'resultado', 'fim'].flatMap((f) => [f, f + '&n=16']),
  maquinas: ['carta', 'nomear', 'votar', 'votos', 'comandante', 'piloto', 'entrou', 'poder', 'ver', 'discussao', 'fim'].flatMap((f) => [f, f + '&n=10']),
  rei: ['ir', 'carta', 'lider', 'ronda', 'refens', 'batata', 'votar', 'troca', 'aposta', 'fim'].flatMap((f) => [f, f + '&n=24']), // o jogo vai até 24
  semjuizo: ['caso', 'provas', 'escolher', 'explicar', 'objecao', 'objecao_res', 'testemunha', 'juri', 'desempate', 'revelar', 'fim'],
  duelo: ['mago', 'exercito', 'desenhar', 'rodar', 'vez', 'batalha', 'lobo', 'fim'],
};
const EXTRA: Record<string, string[]> = {
  '5050': ['n=16&fase=votar', 'n=16&fase=fim', 'n=16&fase=placar'],
  sevira: [
    'papel=apresentador&fase=apresentar',
    'semtv=1&papel=apresentador&fase=apresentar',
    'semtv=1&papel=plateia&fase=apresentar',
    'n=16&fase=preparar',
    'n=16&fase=nota',
    ...['tipo=pergunta', 'semtv=1&tipo=pergunta&maos=8', 'semtv=1&tipo=equipa', 'semtv=1&tipo=tempo', 'semtv=1&tipo=fluxo', 'semtv=1&tipo=antesdepois', 'semtv=1&tipo=numero', 'semtv=1&tipo=citajog'].map((x) => `fase=apresentar&${x}`),
  ],
  // todos os papéis (votante, guarda, juntar-se, Criptógrafo longe, à espera), com e sem TV
  wifi: ['descodificar', 'resposta', 'afastar'].flatMap((f) => [1, 2, 3, 4, 5, 6, 7, 8].flatMap((j) => [`n=8&eu=j${j}&fase=${f}`, `semtv=1&n=8&eu=j${j}&fase=${f}`])),
  // inventor à espera das moedas; sem TV: pitch e moedas com o palco, revelar uma por linha (16 com todos)
  ideias: ['eu=inv&fase=moedas&n=16', ...['pitch', 'moedas', 'revelar', 'problema', 'inventar'].flatMap((f) => [`semtv=1&fase=${f}`, `semtv=1&n=16&todos=1&fase=${f}`])],
  // sem TV: o quadro maior (18/12) tem de caber com as placas
  mona: ['inventar', 'escolher', 'revelar'].flatMap((f) => [`semtv=1&fase=${f}`, `semtv=1&n=16&fase=${f}`]),
  // no MAR (18/12): bonecos normais; sem TV o resultado na mesma grelha dos vivos; 16 jogadores
  pirata: ['id=1&fase=noite', 'eu=j3&fase=noite', 'eu=j3&fase=discussao', 'eu=j2&fase=amanhecer', ...['eu=j3&fase=resultado', 'eu=j2&fase=resultado', 'eu=j2&fase=discussao', 'eu=j3&fase=amanhecer'].flatMap((q) => [q + '&semtv=1', q + '&semtv=1&n=16'])],
  // Comandante e Piloto com as cartas + firewall (17/12), com e sem TV, 10 jogadores
  maquinas: ['eu=j2&fase=comandante', 'eu=j3&fase=piloto', ...['eu=j1&fase=comandante', 'eu=j2&fase=piloto'].flatMap((q) => [q + '&n=10', q + '&n=10&semtv=1'])],
  // 18/12: quem muda de sala (j13) e quem fica, o líder com 24, sem TV os líderes sorteados
  rei: ['eu=j3&fase=refens', 'eu=j5&fase=votar', ...['eu=j13&fase=troca', 'eu=j9&fase=troca', 'eu=j3&fase=ronda', 'eu=j3&fase=refens', 'eu=j1&fase=batata', 'eu=j4&fase=lider'].flatMap((q) => [q + '&n=24', q + '&n=24&semtv=1'])],
  semjuizo: ['papel=juiz&fase=caso', 'papel=juiz&fase=objecao', 'papel=juiz&fase=desempate', 'papel=reu&fase=explicar', 'papel=juri&fase=explicar', 'papel=juri&fase=juri', 'papel=juri&fase=provas', 'papel=acusador&fase=escolher&n=10', 'semtv=1&papel=juri&fase=revelar&n=10', 'semtv=1&papel=juri&fase=explicar', 'semtv=1&papel=juiz&fase=objecao'],
};

/** fundo do conteúdo (sem o padding do `.pag` nem o que é fixo); acaba antes do código da sala e dos botões fixos (Identidade, Mostrar) */
async function fundo(page: Page) {
  return page.evaluate(() => {
    const fixo = (el: Element) => {
      for (let e: Element | null = el; e; e = e.parentElement) if (getComputedStyle(e).position === 'fixed') return true;
      return false;
    };
    let f = 0;
    for (const el of Array.from(document.querySelectorAll('#app *'))) {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      if (!r.height || !r.width || cs.visibility === 'hidden' || fixo(el)) continue;
      f = Math.max(f, el.classList.contains('pag') ? r.bottom - parseFloat(cs.paddingBottom) : r.bottom);
    }
    const id = Array.from(document.querySelectorAll('[class*=botao-id], .rd-mostrar')).find((e) => getComputedStyle(e).position === 'fixed');
    return { fundo: Math.round(f), limite: Math.min(600, id ? Math.round(id.getBoundingClientRect().top) - 4 : 600) };
  });
}

const casos: [string, string][] = [];
for (const [jogo, fases] of Object.entries(F)) {
  for (const f of fases) {
    const n = jogo === 'semjuizo' ? '&n=10' : '';
    casos.push([jogo, `fase=${f}${n}`], [jogo, `fase=${f}${n}&semtv=1`]);
  }
  for (const q of EXTRA[jogo] ?? []) casos.push([jogo, q + (jogo === 'semjuizo' ? '&n=10' : '')]);
}

test.use({ viewport: { width: 360, height: 640 }, locale: 'pt-BR' });
for (const [jogo, q] of casos) {
  test(`telemóvel ${jogo} ${q}`, async ({ page }) => {
    await page.goto(`/#/demo-${jogo}?${q}&ecra=tel`);
    await page.waitForSelector('#app *');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    const m = await fundo(page);
    expect(m.fundo).toBeLessThanOrEqual(m.limite);
  });
}
