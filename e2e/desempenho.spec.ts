import { expect, test, type Page } from '@playwright/test';

/**
 * Desempenho (18/12): o jogo corre em browsers de TV e telemóveis fracos, por isso medimos cada ecrã
 * das demos com o CPU 4× mais lento (CDP) e 16 jogadores onde a demo aceita `n`:
 *  - carregar: do pedido até haver ecrã;
 *  - parado 2 s: fotogramas por segundo e tarefas longas (animações CSS/SVG/JS pesadas).
 * Correr: `npx playwright test e2e/desempenho.spec.ts` (imprime a tabela; falha acima dos limites).
 * Cada sessão de jogo junta aqui as fases da sua demo e otimiza o que passar dos limites.
 */
const DEMOS: Record<string, string[]> = {
  wifi: ['palavras', 'afastar', 'cripto', 'resposta', 'descodificar', 'revelar', 'fim'],
  sevira: ['preparar', 'tema', 'apresentar', 'nota', 'fim'],
  mona: ['desenhar', 'inventar', 'escolher', 'revelar', 'fim'],
  ideias: ['problema', 'inventar', 'pitch', 'moedas', 'revelar', 'fim'],
  pirata: ['carta', 'noite', 'amanhecer', 'artilheiro', 'disparo', 'discussao', 'votar', 'resultado', 'assombrar', 'fim', 'discussao&eu=j3', 'resultado&eu=j3&semtv=1'],
  maquinas: ['carta', 'nomear', 'votar', 'votos', 'comandante', 'piloto', 'entrou', 'poder', 'ver', 'discussao', 'fim'],
  rei: ['ir', 'carta', 'lider', 'ronda', 'refens', 'batata', 'votar', 'troca', 'aposta', 'fim', 'troca&eu=j13', 'lider&semtv=1'].map((f) => f + '&n=24'),
  // máx. 10 jogadores (o n=16 da demo fica nos 10)
  semjuizo: ['caso', 'provas&papel=juri', 'escolher', 'explicar&papel=juri', 'objecao&papel=juiz', 'objecao_res', 'testemunha', 'juri&papel=juri', 'desempate&papel=juiz', 'revelar', 'fim', 'explicar&papel=juri&semtv=1'],
};
const ECRAS = [
  { ecra: 'tv', viewport: { width: 1920, height: 1080 } },
  { ecra: 'tel', viewport: { width: 412, height: 915 } },
];
const CPU = 4;
const LIMITES = { carregarMs: 8000, fpsMin: 40, longasMs: 300 };

async function medir(page: Page) {
  return page.evaluate(
    () =>
      new Promise<{ fps: number; pior: number; longas: number }>((ok) => {
        let longas = 0;
        const obs = new PerformanceObserver((l) => l.getEntries().forEach((e) => (longas += e.duration)));
        try {
          obs.observe({ type: 'longtask', buffered: false });
        } catch {
          /* sem longtask: fica 0 */
        }
        let n = 0;
        let pior = 0;
        let ant = performance.now();
        const t0 = ant;
        const passo = (t: number) => {
          n++;
          pior = Math.max(pior, t - ant);
          ant = t;
          if (t - t0 < 2000) requestAnimationFrame(passo);
          else {
            obs.disconnect();
            ok({ fps: Math.round((n * 1000) / (t - t0)), pior: Math.round(pior), longas: Math.round(longas) });
          }
        };
        requestAnimationFrame(passo);
      }),
  );
}

for (const { ecra, viewport } of ECRAS) {
  test.describe(`desempenho ${ecra}`, () => {
    test.use({ viewport });
    for (const [jogo, fases] of Object.entries(DEMOS)) {
      for (const fase of fases) {
        test(`${jogo} ${fase}`, async ({ page }) => {
          // 1.ª vez sem travão: o Vite compila os módulos (só em dev); depois mede-se com o CPU lento
          await page.goto(`/#/demo-${jogo}?fase=${fase}&ecra=${ecra}&n=16`);
          await page.waitForSelector('#app *');
          const cdp = await page.context().newCDPSession(page);
          await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
          const t0 = Date.now();
          await page.reload();
          await page.waitForSelector('#app *');
          const carregar = Date.now() - t0;
          await page.evaluate(() => document.fonts.ready);
          await page.waitForTimeout(300);
          const m = await medir(page);
          console.log(`${ecra.padEnd(3)} ${jogo} ${fase.padEnd(13)} carregar ${String(carregar).padStart(5)} ms · ${String(m.fps).padStart(3)} fps · pior ${m.pior} ms · longas ${m.longas} ms`);
          // em dev o carregar mede sobretudo o Vite a servir módulos soltos: só informativo (com folga larga)
          expect(carregar, 'carregar').toBeLessThan(LIMITES.carregarMs);
          expect(m.fps, 'fps').toBeGreaterThanOrEqual(LIMITES.fpsMin);
          expect(m.longas, 'tarefas longas').toBeLessThan(LIMITES.longasMs);
        });
      }
    }
  });
}
