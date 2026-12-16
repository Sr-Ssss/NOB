import { Capacitor } from '@capacitor/core';
import { useState } from 'preact/hooks';
import { nomeJogo, t } from '../core/i18n';
import type { Idioma } from '../core/sala';
import type { JSX } from 'preact';
import { menosAnimacoes, mudarMenosAnimacoes, mudarSom, mudarTextoGrande, mudarTocarParaMostrar, mudarVibracao, somLigado, textoGrande, tocarParaMostrar, vibracaoLigada, vibrar } from './acessibilidade';
import { SvgAnimar, SvgAntena, SvgCadeado, SvgGlobo, SvgLetra, SvgSegue, SvgSeta, SvgSom, SvgToque, SvgVibrar } from './iconesMenu';

/** textos só deste ecrã (fora dos i18n/*.json, que outras partes da app mexem muito) */
const TXT = {
  som: { pt: 'Som', en: 'Sound' },
  vibrar: { pt: 'Vibração', en: 'Vibration' },
  anim: { pt: 'Menos animações', en: 'Fewer animations' },
  animDica: { pt: 'Para quem fica enjoado ou tem um celular lento.', en: 'For motion sensitivity or slow phones.' },
  ouvir: { pt: 'Ouvir sons e escolher voz', en: 'Listen to sounds and pick a voice' },
  ouvirDica: { pt: 'Cada som, o que é e onde toca.', en: 'Each sound, what it is and where it plays.' },
  creditos: { pt: 'Créditos e licenças', en: 'Credits and licences' },
};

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
  const [som, setSom] = useState(somLigado);
  const [vibra, setVibra] = useState(vibracaoLigada);
  const [anim, setAnim] = useState(menosAnimacoes);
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
      <div class="def-grupo">
        {interruptor(<SvgSom />, nomeJogo(TXT.som), som, (x) => (mudarSom(x), setSom(x)))}
        {interruptor(<SvgVibrar />, nomeJogo(TXT.vibrar), vibra, (x) => (mudarVibracao(x), setVibra(x), vibrar(40)))}
        <a href="#/sons" class="def-linha">
          <SvgSom />
          <span class="def-txt">
            {nomeJogo(TXT.ouvir)}
            <small>{nomeJogo(TXT.ouvirDica)}</small>
          </span>
          <SvgSegue />
        </a>
      </div>
      <div class="def-grupo" role="group" aria-label={t('a11yTitulo')}>
        {interruptor(<SvgToque />, t('a11yTocar'), tocar, (x) => (mudarTocarParaMostrar(x), setTocar(x)), t('a11yTocarDica'))}
        {interruptor(<SvgLetra />, t('a11yGrande'), grande, (x) => (mudarTextoGrande(x), setGrande(x)))}
        {interruptor(<SvgAnimar />, nomeJogo(TXT.anim), anim, (x) => (mudarMenosAnimacoes(x), setAnim(x)), nomeJogo(TXT.animDica))}
      </div>
      <div class="def-grupo">
        <a href="./privacidade.html" class="def-linha">
          <SvgCadeado />
          <span class="def-txt">{t('privacidade')}</span>
          <SvgSegue />
        </a>
        <a href="#/creditos" class="def-linha">
          <SvgLetra />
          <span class="def-txt">{nomeJogo(TXT.creditos)}</span>
          <SvgSegue />
        </a>
        {dev && Capacitor.getPlatform() === 'android' && (
          <a href="#/npn" class="def-linha">
            <SvgAntena />
            <span class="def-txt">NPN (teste)</span>
            <SvgSegue />
          </a>
        )}
        {dev && (
          <a href="#/ar" class="def-linha">
            <SvgAntena />
            <span class="def-txt">Desenho no ar (teste)</span>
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
