import { useEffect, useState } from 'preact/hooks';
import { paramsHash } from '../core/ids';
import { T_CARREGAR, novaSala, reduzSala, vistaSala, type AcaoSala, type EstadoSala } from '../core/sala';
import { MenuJogos } from '../jogar/MenuJogos';
import { EcraAbertura } from '../ui/abertura';

/** só em dev: `#/demo-abertura?jogo=wifi&ecra=tel[&lider=0][&tv=1][&menu=1][&barra=1]` (menu=1: menu de jogos, para o popup com o tutorial) — a abertura com tutorial, com a sala a sério (6 jogadores, j1 = líder) */
export function DemoAbertura() {
  const p = paramsHash();
  const jogo = p.get('jogo') ?? 'wifi';
  const lider = p.get('lider') !== '0';
  const tv = p.get('ecra') !== 'tel';
  const [s, setS] = useState<EstadoSala>(() => {
    let r = novaSala('DEMO', 'pt-BR');
    for (let i = 1; i <= 6; i++) r = reduzSala(r, { tipo: 'entrar', id: `j${i}`, nome: `Nome${i}`, avatar: i, tag: `t${i}` }, Date.now());
    r = reduzSala(r, { tipo: 'comecar', id: 'j1', jogo, tutorial: true }, Date.now());
    // barra=1: começa pela barra de 5 s (o tutorial já fica montado, escondido, por baixo)
    return p.get('barra') === '1' ? { ...r, tutorial: { jogo, ate: Date.now() + T_CARREGAR, fase: 'carregar', ver: true } } : r;
  });
  const enviar = (a: AcaoSala) => setS((r) => reduzSala(r, a, Date.now()));
  useEffect(() => {
    const i = setInterval(() => enviar({ tipo: 'tick' }), 250);
    return () => clearInterval(i);
  }, []);
  if (p.get('menu') === '1') return <MenuJogos vista={vistaSala({ ...s, tutorial: null })} enviar={() => {}} fechar={() => {}} />;
  if (!s.tutorial) return <p class="pag centro">fim do tutorial: o jogo começava aqui</p>;
  return (
    <EcraAbertura
      ab={s.tutorial}
      idioma="pt-BR"
      agora={Date.now}
      tv={tv}
      soNaTv={!tv && p.get('tv') === '1'}
      saltar={lider || tv ? () => enviar({ tipo: 'saltar', id: 'j1' }) : null}
      controlar={lider && !tv ? (c) => enviar({ tipo: 'tutorial_passo', id: 'j1', ...c }) : undefined}
    />
  );
}
