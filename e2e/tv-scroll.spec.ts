import { expect, test } from '@playwright/test';
import { transbordos } from './medir';

/** Fase 3 (20/11): na TV tudo cabe num ecrã, sem scroll, em todas as fases de todos os jogos. */
const DEMOS: Record<string, string[]> = {
  '5050': ['escrever', 'mostrar', 'votar', 'revelar', 'placar', 'fim'],
  pensa: ['escrever', 'votar', 'revelar', 'placar', 'podio'],
  wifi: ['palavras', 'afastar', 'cripto', 'resposta', 'descodificar', 'revelar', 'fim'].flatMap((f) => [f, f + '&n=16']),
  sevira: ['preparar', 'tema', 'apresentar', 'nota', 'fim'],
  mona: ['desenhar', 'inventar', 'escolher', 'revelar', 'placar', 'fim'].flatMap((f) => [f, f + '&n=16']),
  ideias: ['problema', 'inventar', 'pitch', 'moedas', 'revelar', 'fim'].flatMap((f) => [f, f + '&n=16', f + '&n=16&todos=1']),
  pirata: ['carta', 'noite', 'amanhecer', 'artilheiro', 'disparo', 'discussao', 'votar', 'resultado', 'fim'].flatMap((f) => [f, f + '&n=16']),
  maquinas: ['carta', 'nomear', 'votar', 'votos', 'comandante', 'piloto', 'entrou', 'poder', 'ver', 'discussao', 'fim'].flatMap((f) => [f, f + '&n=10']), // o jogo vai até 10
  rei: ['ir', 'carta', 'lider', 'ronda', 'refens', 'batata', 'votar', 'troca', 'aposta', 'fim'].flatMap((f) => [f, f + '&n=24']), // o jogo vai até 24
  semjuizo: ['caso', 'provas', 'escolher', 'explicar', 'objecao', 'objecao_res', 'testemunha', 'juri', 'desempate', 'revelar', 'fim'].map((f) => f + '&n=10'),
  ragerob: ['montar', 'loja', 'aposta', 'instalar', 'combate', 'resultado', 'fim'],
  duelo: ['mago', 'exercito', 'desenhar', 'rodar', 'vez', 'batalha', 'lobo', 'fim'],
};
const EXTRA: Record<string, string[]> = {
  sevira: [
    ...[1, 2, 3, 4, 5].map((s) => `fase=apresentar&slide=${s}`),
    ...['imagem', 'antesdepois', 'numero', 'tempo', 'equipa', 'fluxo', 'pergunta&maos=15', 'citajog'].map((x) => `fase=apresentar&n=16&tipo=${x}`),
    ...['preparar', 'tema', 'nota', 'fim'].map((f) => `fase=${f}&n=16`),
  ],
  ragerob: ['fase=montar&modo=pilotos', 'fase=combate&modo=pilotos'],
};
const TAMANHOS = [
  { width: 1280, height: 720 },
  { width: 1920, height: 1080 },
];

const casos: [string, string][] = [];
for (const [jogo, fases] of Object.entries(DEMOS)) {
  for (const f of fases) casos.push([jogo, `fase=${f}`]);
  for (const q of EXTRA[jogo] ?? []) casos.push([jogo, q]);
}

for (const tam of TAMANHOS) {
  test.describe(`TV ${tam.width}x${tam.height}`, () => {
    test.use({ viewport: tam });
    test('lobby da TV (vazio)', async ({ page }) => {
      await page.goto('/#/tv');
      await page.waitForSelector('.tv-lobby');
      await page.waitForTimeout(400);
      expect(await transbordos(page)).toEqual([]);
    });
    for (const [jogo, q] of casos) {
      test(`${jogo} ${q}`, async ({ page }) => {
        await page.goto(`/#/demo-${jogo}?${q}&ecra=tv`);
        await page.waitForSelector('#app *');
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(400);
        expect(await transbordos(page)).toEqual([]);
      });
    }
  });
}
