import { defineConfig, type Plugin } from 'vite';
import preact from '@preact/preset-vite';
import pkg from './package.json' with { type: 'json' };

/** id desta publicação: vai no código e no versao.json; um separador antigo vê que difere e pede para atualizar */
const BUILD = process.env.GITHUB_SHA?.slice(0, 7) || String(Date.now());

const versaoJson: Plugin = {
  name: 'versao-json',
  apply: 'build',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'versao.json', source: JSON.stringify({ build: BUILD }) });
  },
};

export default defineConfig({
  root: 'app',
  base: './',
  envDir: '..',
  plugins: [
    preact(),
    versaoJson,
  ],
  // uma só fonte de versão (auditoria T13): a `version` do package.json
  define: { __VERSAO__: JSON.stringify(pkg.version), __BUILD__: JSON.stringify(BUILD) },
  build: { outDir: '../dist', emptyOutDir: true },
  test: { root: '.', include: ['src/**/*.test.ts'] },
} as never);
