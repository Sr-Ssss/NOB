import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
// fontes dentro da app (licença OFL): nada é pedido à Google (RGPD) e funciona sem rede
import '@fontsource/baloo-2/latin-500.css';
import '@fontsource/baloo-2/latin-700.css';
import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/baloo-2/latin-ext-500.css';
import '@fontsource/baloo-2/latin-ext-700.css';
import '@fontsource/baloo-2/latin-ext-800.css';
import '@fontsource/gochi-hand/latin-400.css';
import './ui/estilo.css';
import { aplicarTextoGrande } from './ui/acessibilidade';
import { Logo } from './ui/logo';
import { idiomaDispositivo, t, usarIdioma } from './core/i18n';
import type { Idioma } from './core/sala';
import { CODIGO_VALIDO, paramsHash } from './core/ids';
import { largarParty, lerParty, rotaVoltar } from './core/partyAtual';
import { PalcoTv } from './ui/palco';
import { manterEcraLigado } from './ui/ecraLigado';
import { BotaoEcraCheio } from './ui/ecraCheio';
import { AvisoVersao } from './ui/versaoNova';
import { comecarAPiscar } from './ui/piscar';
import type { JSX } from 'preact';
import { Tv } from './tv/Tv';
import { Jogar } from './jogar/Jogar';
import { Criar } from './jogar/Criar';
import { Demo5050 } from './jogos/5050/demo';
import { DemoPensa } from './jogos/pensa-dores/demo';
import { DemoWifi } from './jogos/senha-wifi/demo';
import { TutorialWifi } from './jogos/senha-wifi/tutorial';
import { DemoAbertura } from './tutorial/demoAbertura';
import { DemoSevira } from './jogos/se-vira/demo';
import { DemoMona } from './jogos/mona-lixa/demo';
import { DemoIdeias } from './jogos/ideias-mirabolantes/demo';
import { DemoPirata } from './jogos/pirata/demo';
import { TutorialPirata } from './jogos/pirata/tutorial';
import { TutorialRei } from './jogos/rei-dragao/tutorial';
import { DemoMaquinas } from './jogos/revolucao-maquinas/demo';
import { TutorialMaquinas } from './jogos/revolucao-maquinas/tutorial';
import { DemoRei } from './jogos/rei-dragao/demo';
import { DemoSemJuizo } from './jogos/semjuizo/demo';
import { TutorialSemJuizo } from './jogos/semjuizo/tutorial';
import { TutorialPensaDores } from './jogos/pensa-dores/tutorial';
import { Tutorial5050 } from './jogos/5050/tutorial';
import { TutorialSeVira } from './jogos/se-vira/tutorial';
import { TutorialApp } from './tutorial/app/tutorial';
import { TutorialMona } from './jogos/mona-lixa/tutorial';
import { TutorialIdeias } from './jogos/ideias-mirabolantes/tutorial';
import { TutorialRagerob } from './jogos/ragerob/tutorial';
import { TutorialDuelo } from './jogos/duelo-rabiscos/tutorial';
import { DemoRagerob } from './jogos/ragerob/demo';
import { DemoDuelo } from './jogos/duelo-rabiscos/demo';
import { Definicoes } from './ui/Definicoes';
import { Creditos, PaginaSons } from './ui/PaginaSons';
import { sonsNosBotoes } from './ui/sons';
import { abrirComoTvSeFor } from './core/aparelhoTv';
import { ComoJogar } from './ui/ComoJogar';
import { Montra } from './montra/Montra';
import { NpnTeste } from './npn/Npn';
import { ArTeste } from './ar/Ar';
import { CHAVE_AVISO } from './core/ligacao';
import { rotaCom } from './core/passagem';
import { ligarCentralizar } from './ui/centralizar';
import { SvgEngrenagem, SvgHistorico, SvgLivro } from './ui/iconesMenu';

function rota(): string {
  return location.hash.replace(/^#/, '').split('?')[0] || '/';
}

/** aviso deixado para o ecrã inicial (ex.: esta TV foi substituída por outra); lê-se uma vez */
function tirarAviso(): string {
  try {
    const a = sessionStorage.getItem(CHAVE_AVISO) ?? '';
    sessionStorage.removeItem(CHAVE_AVISO);
    return a;
  } catch {
    return '';
  }
}

/** Ecrã inicial do telemóvel (B, "código em destaque"); 20/11: engrenagem no canto, "Criar party" cria logo (a TV escolhe-se no lobby) */
function Inicio() {
  // o input guarda o que o teclado escreveu, sem o reescrever: mudar o valor a meio da composição
  // (Gboard, correção do iPhone) duplica ou troca letras. O código limpo deriva-se daqui.
  // "Corrigir código" (sala não encontrada) volta com o código que falhou já escrito
  const [bruto, setBruto] = useState(() => paramsHash().get('codigo') ?? '');
  const codigo = bruto.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  const [aviso, setAviso] = useState(() => (tirarAviso() === 'avisoOutraTv' ? t('avisoOutraTv') : ''));
  const ok = CODIGO_VALIDO.test(codigo);
  const eu = paramsHash().get('eu');
  const [party] = useState(() => lerParty(localStorage, eu));
  const entrar = () => {
    if (ok) location.hash = `#/jogar?sala=${codigo}`;
  };
  const emBreve = () => {
    setAviso(t('emBreveAviso'));
    setTimeout(() => setAviso(''), 1800);
  };
  return (
    <div class="pag inicio inicio-b">
      {/* ecrã inicial (10/12): tudo ao meio; Configurações · Como jogar · Histórico numa barra de ícones em baixo */}
      <div class="logo-nob">
        <Logo />
        <small>{t('slogan')}</small>
      </div>

      <form
        class="cartao"
        onSubmit={(e) => {
          e.preventDefault();
          entrar();
        }}
      >
        <label for="codigo">{t('codigoParty')}</label>
        {/* uma caixinha por letra; o input (invisível) está por cima e recebe o toque e o teclado */}
        <div class="codigo-caixas">
          <input
            id="codigo"
            class="codigo-oculto"
            value={bruto}
            maxLength={12}
            autoCapitalize="characters"
            autoComplete="off"
            autoCorrect="off"
            spellcheck={false}
            inputMode="text"
            enterKeyHint="go"
            onInput={(e) => setBruto(e.currentTarget.value)}
          />
          {Array.from({ length: Math.max(5, codigo.length) }, (_, i) => (
            <span key={i} class={'caixa-letra' + (i === codigo.length ? ' atual' : '')} aria-hidden="true">
              {codigo[i] ?? ''}
            </span>
          ))}
        </div>
        <button class="botao grande" style={{ width: '100%', marginTop: 12 }} disabled={!ok} type="submit">
          {t('entrar')}
        </button>
      </form>

      <div class="ou">{t('ou')}</div>

      {/* a party em que se estava (src/core/partyAtual.ts): o líder volta a ser o anfitrião; os outros entram pelo código */}
      {/* lado a lado com "Criar party" (pedido de 16/12) */}
      <div class="botoes-party">
        {/* "Criar party" larga sempre a anterior (antes retomava-a: o código fica no separador) */}
        <a href={rotaCom('/criar', {}, eu)} class="botao criar-party centro" style={{ textDecoration: 'none' }} onClick={() => largarParty(localStorage, sessionStorage, eu)}>
          {t('criarParty')}
        </a>

        {/* "Reconectar" à direita, com o código por baixo */}
        {party && (
          <a href={rotaVoltar(party, sessionStorage, eu)} class="botao voltar-party centro" style={{ textDecoration: 'none' }}>
            {t('voltarParty')}
            <span class="codigo-voltar">{party.codigo}</span>
          </a>
        )}
      </div>

      {aviso && (
        <div class="aviso" role="status">
          {aviso}
        </div>
      )}

      <nav class="rodape-inicio">
        <a class="item-rodape" href="#/definicoes">
          <SvgEngrenagem />
          <small>{t('definicoes')}</small>
        </a>
        <a class="item-rodape" href="#/como-jogar">
          <SvgLivro />
          <small>{t('comoJogar')}</small>
        </a>
        <button class="item-rodape" onClick={emBreve}>
          <SvgHistorico />
          <small>{t('historico')}</small>
        </button>
      </nav>
    </div>
  );
}

/** só em dev: `#/demo-<jogo>?fase=…&ecra=tv|tel` (capturas e testes Playwright) */
const DEMOS: Record<string, () => JSX.Element> = {
  '/demo-5050': Demo5050,
  '/demo-pensa': DemoPensa,
  '/demo-wifi': DemoWifi,
  '/demo-tutorial-wifi': () => <TutorialWifi />,
  '/demo-abertura': DemoAbertura,
  '/demo-tutorial-maquinas': () => <TutorialMaquinas />,
  '/demo-tutorial-pirata': () => <TutorialPirata />,
  '/demo-tutorial-rei': () => <TutorialRei />,
  '/demo-tutorial-semjuizo': () => <TutorialSemJuizo />,
  '/demo-tutorial-pensadores': () => <TutorialPensaDores />,
  '/demo-tutorial-5050': () => <Tutorial5050 />,
  '/demo-tutorial-sevira': () => <TutorialSeVira />,
  '/demo-tutorial-mona': () => <TutorialMona />,
  '/demo-tutorial-ideias': () => <TutorialIdeias />,
  '/demo-tutorial-ragerob': () => <TutorialRagerob />,
  '/demo-tutorial-duelo': () => <TutorialDuelo />,
  '/demo-tutorial-app': () => <TutorialApp />,
  '/demo-sevira': DemoSevira,
  '/demo-mona': DemoMona,
  '/demo-ideias': DemoIdeias,
  '/demo-pirata': DemoPirata,
  '/demo-maquinas': DemoMaquinas,
  '/demo-rei': DemoRei,
  '/demo-semjuizo': DemoSemJuizo,
  '/demo-ragerob': DemoRagerob,
  '/demo-duelo': DemoDuelo,
};

function App() {
  const [r, setR] = useState(rota());
  useEffect(() => manterEcraLigado(), []);
  useEffect(() => comecarAPiscar(), []);
  useEffect(() => sonsNosBotoes(), []); // som de toque em todos os botões (src/ui/sons.ts)
  useEffect(() => void abrirComoTvSeFor(), []); // numa TV a app abre logo como TV (src/core/aparelhoTv.ts)
  const [idioma, setIdioma] = useState<Idioma>(idiomaDispositivo());
  useEffect(() => {
    const f = () => setR(rota());
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  usarIdioma(idioma);
  const mudar = (i: Idioma) => {
    localStorage.setItem('nob.idioma', i);
    setIdioma(i);
  };
  return (
    <>
      {ecraDaRota(r, idioma, mudar)}
      <BotaoEcraCheio />
      <AvisoVersao />
    </>
  );
}

function ecraDaRota(r: string, idioma: Idioma, mudar: (i: Idioma) => void) {
  if (r === '/tv') return <Tv idioma={idioma} />;
  if (r === '/jogar') return <Jogar />;
  if (r === '/criar') return <Criar />;
  if (import.meta.env.DEV && r === '/montra') return <Montra />;
  if (import.meta.env.DEV && r.startsWith('/demo-')) {
    const Demo = DEMOS[r];
    if (!Demo) return <Inicio />;
    // as demos de TV (ecra≠tel) passam pelo mesmo palco que a TV a sério
    return paramsHash().get('ecra') === 'tel' ? <div class="tel-jogo"><Demo /></div> : <PalcoTv><Demo /></PalcoTv>;
  }
  if (r === '/definicoes') return <Definicoes idioma={idioma} mudar={mudar} />;
  if (r === '/sons') return <PaginaSons idioma={idioma} />;
  if (r === '/creditos') return <Creditos />;
  if (r === '/como-jogar') return <ComoJogar idioma={idioma} />;
  if (r === '/npn') return <NpnTeste />;
  if (r === '/ar') return <ArTeste />; // teste "Desenho no ar" (link no modo dev das Definições)
  return <Inicio />;
}

aplicarTextoGrande(); // Definições → Acessibilidade
ligarCentralizar();
render(<App />, document.getElementById('app')!);
