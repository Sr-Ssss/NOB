import { Capacitor } from '@capacitor/core';
import { useState } from 'preact/hooks';
import { t } from '../core/i18n';
import type { Idioma } from '../core/sala';
import type { JSX } from 'preact';
import { mudarTextoGrande, mudarTocarParaMostrar, textoGrande, tocarParaMostrar } from './acessibilidade';
import { SvgAntena, SvgCadeado, SvgGlobo, SvgLetra, SvgSegue, SvgSeta, SvgToque } from './iconesMenu';

/** vem da `version` do package.json (vite.config.ts → define) */
declare const __VERSAO__: string;
export const VERSAO = __VERSAO__;
const CHAVE_DEV = 'nob.dev';

function lerDev(): boolean {
  try {
    return import.meta.env.DEV || localStorage.getItem(CHAVE_DEV) === '1';
  } catch {
    return import.meta.env.DEV;
  }
}

/** Definições da app. Tocar 7× na versão liga o modo dev (mostra "NPN (teste)" no Android). */
export function Definicoes({ idioma, mudar }: { idioma: Idioma; mudar: (i: Idioma) => void }) {
  const [dev, setDev] = useState(lerDev);
  const [toques, setToques] = useState(0);
  const [tocar, setTocar] = useState(tocarParaMostrar);
  const [grande, setGrande] = useState(textoGrande);
  /** linha com ícone, texto e interruptor */
  const interruptor = (ico: JSX.Element, texto: string, on: boolean, mudar: (x: boolean) => void, dica?: string) => (
    <button class="def-linha" role="switch" aria-checked={on} onClick={() => mudar(!on)}>
      {ico}
      <span class="def-txt">
        {texto}
        {dica && <small>{dica}</small>}
      </span>
      <span class={'def-int' + (on ? ' on' : '')} aria-hidden="true" />
    </button>
  );

  const tocarVersao = () => {
    const n = toques + 1;
    setToques(n);
    if (n >= 7 && !dev) {
      localStorage.setItem(CHAVE_DEV, '1');
      setDev(true);
    }
  };

  return (
    <div class="pag definicoes-b">
      {/* configurações (10/12): título ao meio, ← no canto; linhas com ícone e interruptor; versão em baixo */}
      <div class="menu-tel-topo">
        <a href="#/" class="chip so-icone voltar-canto" aria-label={t('voltar')} title={t('voltar')}>
          <SvgSeta />
        </a>
        <h2>{t('definicoes')}</h2>
      </div>
      <div class="def-grupo">
        <div class="def-linha">
          <SvgGlobo />
          <span class="def-txt">{t('idioma')}</span>
          <span class="def-idiomas" role="group" aria-label={t('idioma')}>
            {(['pt-BR', 'en'] as const).map((i) => (
              <button key={i} class={idioma === i ? 'on' : ''} aria-pressed={idioma === i} lang={i} title={i === 'pt-BR' ? 'Português' : 'English'} onClick={() => mudar(i)}>
                {i === 'pt-BR' ? 'PT' : 'EN'}
              </button>
            ))}
          </span>
        </div>
      </div>
      <div class="def-grupo" role="group" aria-label={t('a11yTitulo')}>
        {interruptor(<SvgToque />, t('a11yTocar'), tocar, (x) => (mudarTocarParaMostrar(x), setTocar(x)), t('a11yTocarDica'))}
        {interruptor(<SvgLetra />, t('a11yGrande'), grande, (x) => (mudarTextoGrande(x), setGrande(x)))}
      </div>
      <div class="def-grupo">
        <a href="./privacidade.html" class="def-linha">
          <SvgCadeado />
          <span class="def-txt">{t('privacidade')}</span>
          <SvgSegue />
        </a>
        {dev && Capacitor.getPlatform() === 'android' && (
          <a href="#/npn" class="def-linha">
            <SvgAntena />
            <span class="def-txt">NPN (teste)</span>
            <SvgSegue />
          </a>
        )}
      </div>
      <p class="def-versao" onClick={tocarVersao}>
        NOB {VERSAO}
        {dev ? ' · dev' : ''}
      </p>
    </div>
  );
}
