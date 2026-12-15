import { useEffect, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { idiomaAtual, nomeJogo, t } from '../core/i18n';
import type { Idioma } from '../core/sala';
import { SvgSeta, SvgSom } from './iconesMenu';
import { Icone } from './icones';
import { SONS, tocarSom, type IdSom } from './sons';
import { escolherVoz, falar, prepararVozes, temVoz, vozEscolhida, vozesDe } from './voz';

/** textos só destas páginas (como em Definicoes.tsx) */
const TXT = {
  sons: { pt: 'Sons', en: 'Sounds' },
  sonsDica: { pt: 'Toque em cada um para ouvir. Todos feitos pelo NOB, sem ficheiros.', en: 'Tap each one to listen. All made by NOB, no files.' },
  porLigar: { pt: 'Ainda não toca: é onde vai ficar.', en: 'Not playing yet: this is where it will go.' },
  voz: { pt: 'Voz que lê os textos', en: 'Voice that reads the texts' },
  vozDica: { pt: 'São as vozes deste aparelho. A melhor vem primeiro; toque para ouvir e escolher.', en: "These are this device's voices. The best one comes first; tap to listen and choose." },
  semVoz: { pt: 'Este aparelho não tem vozes para ler texto.', en: 'This device has no text-to-speech voices.' },
  amostra: { pt: 'Olá! Bem-vindos ao NOB. Peguem os celulares, que a festa vai começar!', en: 'Hi! Welcome to NOB. Grab your phones, the party is about to start!' },
  escolhida: { pt: 'escolhida', en: 'chosen' },
  creditos: { pt: 'Créditos e licenças', en: 'Credits and licences' },
};

function Topo({ titulo }: { titulo: string }) {
  return (
    <div class="menu-tel-topo">
      <a href="#/definicoes" class="chip so-icone voltar-canto" aria-label={t('voltar')} title={t('voltar')}>
        <SvgSeta />
      </a>
      <h2>{titulo}</h2>
    </div>
  );
}

/** Definições → Sons: ouvir cada som (nome + onde toca) e escolher a voz */
export function PaginaSons({ idioma }: { idioma: Idioma }) {
  const lang = idioma === 'en' ? 'en-US' : 'pt-BR';
  const [vozes, setVozes] = useState(() => vozesDe(lang));
  const [escolha, setEscolha] = useState(() => vozEscolhida(lang)?.name);
  useEffect(() => {
    if (!temVoz()) return;
    // as vozes chegam mais tarde em alguns browsers; no APK vêm do plugin (assíncrono)
    const f = () => (setVozes(vozesDe(lang)), setEscolha(vozEscolhida(lang)?.name));
    void prepararVozes().then(f);
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.addEventListener('voiceschanged', f);
    return () => speechSynthesis.removeEventListener('voiceschanged', f);
  }, [lang]);
  const en = idioma === 'en';
  return (
    <div class="pag definicoes-b sons-pag">
      <Topo titulo={nomeJogo(TXT.sons)} />
      <p class="sons-dica">{nomeJogo(TXT.sonsDica)}</p>
      <div class="def-grupo">
        {(Object.keys(SONS) as IdSom[]).map((id) => {
          const s = SONS[id];
          return (
            <button key={id} class="def-linha" data-som="nenhum" onClick={() => tocarSom(id, { extra: true, forcar: true })}>
              <SvgSom />
              <span class="def-txt">
                {en ? s.nome.en : s.nome.pt}
                <small>
                  {en ? s.onde.en : s.onde.pt}
                  {!s.ligado && <em> {nomeJogo(TXT.porLigar)}</em>}
                </small>
              </span>
            </button>
          );
        })}
      </div>
      <h3 class="sons-sub">{nomeJogo(TXT.voz)}</h3>
      <p class="sons-dica">{nomeJogo(vozes.length ? TXT.vozDica : TXT.semVoz)}</p>
      {vozes.length > 0 && (
        <div class="def-grupo">
          {vozes.map((v) => (
            <button
              key={v.name}
              class={'def-linha' + (v.name === escolha ? ' on' : '')}
              aria-pressed={v.name === escolha}
              data-som="nenhum"
              onClick={() => {
                escolherVoz(lang, v.name);
                setEscolha(v.name);
                falar(nomeJogo(TXT.amostra), lang, { voz: v, forcar: true });
              }}
            >
              <SvgSom />
              <span class="def-txt">
                {v.name}
                <small>
                  {v.lang}
                  {v.name === escolha && ' · ' + nomeJogo(TXT.escolhida)}
                </small>
              </span>
              {v.name === escolha && <Icone n="feito" tam="22px" />}
            </button>
          ))}
        </div>
      )}
      {/* teste 15/12: vozes de IA Kokoro (Apache 2.0) geradas no PC, para o utilizador escolher; só pt-BR */}
      <h3 class="sons-sub">Vozes de IA (amostras)</h3>
      <p class="sons-dica">Kokoro, gravadas no PC. Toque para ouvir.</p>
      <div class="def-grupo">
        {AMOSTRAS.map(([arq, nome]) => (
          <button key={arq} class="def-linha" data-som="nenhum" onClick={() => tocarAmostra(arq)}>
            <SvgSom />
            <span class="def-txt">{nome}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

const AMOSTRAS: [string, string][] = [
  ['pf_dora-festa', 'Dora (feminina) · boas-vindas'],
  ['pf_dora-tutorial', 'Dora (feminina) · tutorial'],
  ['pm_alex-festa', 'Alex (masculina) · boas-vindas'],
  ['pm_alex-tutorial', 'Alex (masculina) · tutorial'],
  ['pm_santa-festa', 'Santa (masculina) · boas-vindas'],
  ['pm_santa-tutorial', 'Santa (masculina) · tutorial'],
];

let amostra: HTMLAudioElement | null = null;
function tocarAmostra(arq: string) {
  amostra?.pause();
  amostra = new Audio(`./amostras-voz/${arq}.wav`);
  void amostra.play().catch(() => {});
}

const Item = ({ nome, children }: { nome: string; children: ComponentChildren }) => (
  <li>
    <b>{nome}</b> — {children}
  </li>
);

/** Definições → Créditos e licenças */
export function Creditos() {
  const en = idiomaAtual() === 'en';
  return (
    <div class="pag definicoes-b creditos-pag">
      <Topo titulo={nomeJogo(TXT.creditos)} />
      <ul class="creditos">
        <Item nome="Baloo 2, Gochi Hand, Luckiest Guy">
          {en ? 'fonts under the SIL Open Font License 1.1 (' : 'fontes com a licença SIL Open Font License 1.1 ('}
          <a href="https://openfontlicense.org" rel="noopener" target="_blank">openfontlicense.org</a>
          {en ? '), shipped inside the app via Fontsource.' : '), dentro da app via Fontsource.'}
        </Item>
        <Item nome="GIPHY">{en ? 'GIFs in Wing It! and Out of Order. Powered by GIPHY.' : 'GIFs do Se Vira! e do Sem Juízo. Powered by GIPHY.'}</Item>
        <Item nome="Pixabay">{en ? 'photos in Wing It! and Out of Order, under the Pixabay Content License.' : 'fotos do Se Vira! e do Sem Juízo, com a Pixabay Content License.'}</Item>
        <Item nome={en ? 'Sounds' : 'Sons'}>{en ? 'made by NOB in real time (no recorded files).' : 'feitos pelo NOB na hora (sem ficheiros gravados).'}</Item>
        <Item nome={en ? 'Voice' : 'Voz'}>{en ? "your device's own text-to-speech voices." : 'as vozes de leitura do próprio aparelho.'}</Item>
        <Item nome={en ? 'Drawings and icons' : 'Desenhos e ícones'}>{en ? 'made by NOB.' : 'feitos pelo NOB.'}</Item>
      </ul>
    </div>
  );
}
