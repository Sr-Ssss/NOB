import { useContext, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { Jogador, Tam, Tutorial, tx, type Passo, type PropsTutorial } from '../../tutorial/Tutorial';
import { IcoTrofeu, type Rosto } from '../../tutorial/icones';
import { Coroa, PregoSala } from './comuns';
import type { PapelR } from './regras';
import { Selo } from './selo';
import { SIMBOLO } from './simbolos';
import './tutorial.css';

/* cores do jogo: equipe Dourada (interno azul), equipe Verde (interno vermelho); quem não se sabe = cinzento */
const DO = '#e0a92a';
const VE = '#2f9a4a';
const CINZA = '#9aa3b5';
/** papéis neutros (sem equipa): branco, como no jogo */
const BRANCO = '#e8e4da';

/** tamanho de um boneco em fração do lado menor do palco */
function useLado(f: number) {
  const t = useContext(Tam);
  return Math.round(Math.min(t.w, t.h) * f);
}

/** pessoas lado a lado, todas com a mesma cor */
function Grupo({ cor, rostos, f }: { cor: string; rostos: Rosto[]; f: number }) {
  const b = useLado(f);
  return (
    <div class="trd-grupo">
      {rostos.map((r, k) => (
        <Jogador key={k} cor={cor} rosto={r} tam={b} />
      ))}
    </div>
  );
}

/** símbolo do papel, grande e sem moldura, na cor da equipa (com contorno); serve na frase e na cena */
function Simb({ papel, cor = '#fff', class: cls, atraso }: { papel: PapelR; cor?: string; class?: string; atraso?: number }) {
  return (
    <span class={'trd-simb' + (cls ? ' ' + cls : '')} style={{ color: cor, animationDelay: atraso !== undefined ? atraso + 's' : undefined }}>
      <svg viewBox="0 0 100 100" fill="currentColor" stroke="#000" stroke-width="6" stroke-linejoin="round" paint-order="stroke" aria-hidden="true">
        {SIMBOLO[papel]}
      </svg>
    </span>
  );
}

/** sol (sala 1) ou lua (sala 2) do jogo */
function SimSala({ k, class: cls }: { k: 0 | 1; class?: string }) {
  return (
    <span class={'trd-sim-sala' + (cls ? ' ' + cls : '')}>
      <PregoSala k={k} />
    </span>
  );
}

/** chave do líder (componente Coroa do jogo) */
function CoroaT({ class: cls }: { class?: string }) {
  return (
    <span class={'trd-coroa' + (cls ? ' ' + cls : '')}>
      <Coroa />
    </span>
  );
}

/** pessoa com o papel por cima da cabeça (o símbolo pode ter outra cor: missões extra a branco) */
function ComPapel({ papel, cor, rosto, f, corSimb = cor, class: cls }: { papel: PapelR; cor: string; rosto: Rosto; f: number; corSimb?: string; class?: string }) {
  const b = useLado(f);
  return (
    <div class="trd-papel">
      <Simb papel={papel} cor={corSimb} class={'trd-papel-ic' + (cls ? ' ' + cls : '')} />
      <Jogador cor={cor} rosto={rosto} tam={b} />
    </div>
  );
}

/** pessoa com a coroa de líder por cima */
function Lider({ f, rosto = 'contente' }: { f: number; rosto?: Rosto }) {
  const b = useLado(f);
  return (
    <div class="trd-papel">
      <CoroaT class="trd-papel-ic" />
      <Jogador cor={CINZA} rosto={rosto} tam={b} />
    </div>
  );
}

/** celular desenhado com algo no ecrã */
function Cel({ children, class: cls }: { children: ComponentChildren; class?: string }) {
  return (
    <div class={'trd-cel' + (cls ? ' ' + cls : '')}>
      <div class="trd-cel-ecra">{children}</div>
    </div>
  );
}

/** sala: moldura de pedra com o sol/lua por cima */
function Sala({ k, children, class: cls }: { k: 0 | 1; children?: ComponentChildren; class?: string }) {
  return (
    <div class={'trd-sala' + (cls ? ' ' + cls : '')}>
      <SimSala k={k} class="trd-sala-ic" />
      <div class="trd-sala-dentro">{children}</div>
    </div>
  );
}

/** seta amarela grossa */
function Flecha({ class: cls }: { class?: string }) {
  return (
    <svg class={'trd-flecha' + (cls ? ' ' + cls : '')} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M6 14h16V5l14 15-14 15v-9H6Z" fill="#ffe066" stroke="#000" stroke-width="3" stroke-linejoin="round" />
    </svg>
  );
}

/** labaredas do Dragão */
function Fogo() {
  return (
    <svg class="trd-fogo" viewBox="0 0 120 50" preserveAspectRatio="none" aria-hidden="true">
      <path d="M2 50c0-14 8-16 6-30 10 8 10 16 14 18 0-14 8-22 6-36 12 12 14 24 16 30 2-10 8-14 8-24 10 10 10 22 12 28 2-8 8-12 10-20 6 10 6 18 8 22 2-8 6-12 8-20 8 12 10 22 10 32Z" fill="#ff7a1a" stroke="#000" stroke-width="2.5" stroke-linejoin="round" />
      <path d="M14 50c0-8 4-10 4-18 6 6 6 12 8 14 2-8 6-12 6-20 6 8 8 16 8 24 2-6 6-8 8-14 4 6 4 10 6 14Z M72 50c0-8 4-12 4-18 6 6 6 12 8 14 2-6 4-10 6-14 4 8 6 12 6 18Z" fill="#ffe066" />
    </svg>
  );
}

/* 1. duas equipas */
function Cena1() {
  return (
    <div class="trd-c1">
      <Grupo cor={DO} rostos={['contente', 'normal']} f={0.28} />
      <span class="trd-vs">VS</span>
      <Grupo cor={VE} rostos={['espiao', 'espreita']} f={0.28} />
    </div>
  );
}

/* 3. o celular diz a sala: vá para lá */
function Cena3() {
  const b = useLado(0.3);
  return (
    <div class="trd-c3">
      <Cel>
        <SimSala k={0} />
      </Cel>
      <Flecha class="trd-vira" />
      <Sala k={0}>
        <div class="trd-entra">
          <Jogador cor={CINZA} rosto="contente" tam={b} />
        </div>
      </Sala>
    </div>
  );
}

/* 4. ver a carta escondido */
function Cena4() {
  const b = useLado(0.36);
  return (
    <div class="trd-c4">
      <Jogador cor={CINZA} rosto="silencio" tam={b} />
      <Cel class="trd-esconde">
        <Selo cor="azul" papel="corte" />
      </Cel>
    </div>
  );
}

/* 5. missões extra (na carta) */
function Cena5() {
  return (
    <div class="trd-c5">
      <ComPapel papel="curioso" cor={DO} corSimb="#fff" rosto="contente" f={0.24} class="trd-sai" />
      <ComPapel papel="duque" cor={VE} corSimb="#fff" rosto="espreita" f={0.24} class="trd-sai tarde" />
      <div class="trd-neutro">
        <ComPapel papel="apostador" cor={BRANCO} corSimb="#fff" rosto="pensa" f={0.24} class="trd-sai mais" />
      </div>
    </div>
  );
}

/* 6. na sala, conversem */
function Cena6() {
  return (
    <div class="trd-c6">
      <span class="trd-duvida">?</span>
      <Sala k={0}>
        <Grupo cor={CINZA} rostos={['pensa', 'normal', 'pensa']} f={0.24} />
      </Sala>
    </div>
  );
}

/* 7. mostrar a cor OU a carta */
function Cena7() {
  return (
    <div class="trd-c7">
      <div class="trd-opcoes">
        <Cel class="trd-op">
          <Selo cor="azul" />
        </Cel>
        <span class="trd-vs">{tx('ou', 'or')}</span>
        <Cel class="trd-op tarde">
          <Selo cor="azul" papel="corte" />
        </Cel>
      </div>
    </div>
  );
}

/* 8. cada sala tem um líder; dá para votar noutro */
function Cena8() {
  const b = useLado(0.24);
  return (
    <div class="trd-c8">
      <Sala k={0}>
        <div class="trd-lideres" style={{ '--b': b + 'px' }}>
          <CoroaT class="trd-coroa-anda" />
          {(['contente', 'pensa', 'contente'] as Rosto[]).map((r, k) => (
            <Jogador key={k} cor={CINZA} rosto={r} tam={b} />
          ))}
        </div>
      </Sala>
    </div>
  );
}

/* 9. o líder escolhe quem muda de sala */
function Cena9() {
  const b = useLado(0.28);
  return (
    <div class="trd-c3">
      <Lider f={0.28} />
      <Flecha class="trd-vira" />
      <div class="trd-escolhido">
        <Jogador cor={CINZA} rosto="preocupado" tam={b} />
      </div>
    </div>
  );
}

/* 10. foi escolhido: vá para a outra sala (troca: um de cada sala, cada um para o lugar vazio do outro) */
function Cena10() {
  const b = useLado(0.17);
  const t = useContext(Tam);
  /* distância entre os dois lugares vazios, em px: medida no ecrã (a conta à mão falhava com o ecrã deitado e os
     bonecos ficavam no meio, fora das salas — 17/12); a conta só serve até à 1.ª medição */
  const cq = Math.min(t.w, t.h) / 100;
  const [d, setD] = useState(b + (t.w * 3 >= t.h * 4 ? 22 : 6) * cq + 8 * cq);
  const raiz = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const v = raiz.current?.querySelectorAll<HTMLElement>('.trd-vaga');
    if (!v || v.length < 2) return;
    const a = v[0].getBoundingClientRect();
    const z = v[1].getBoundingClientRect();
    // a cena pode estar encolhida (miniatura, TV desenhada): volta a px sem escala
    const k = v[0].offsetWidth ? a.width / v[0].offsetWidth : 1;
    if (k > 0) setD((z.left - a.left) / k);
  }, [b, t.w, t.h]);
  return (
    <div ref={raiz} class="trd-c10" style={{ '--b': b + 'px', '--d': d + 'px' }}>
      <Sala k={0} class="trd-meia">
        <Jogador cor={CINZA} rosto="normal" tam={b} />
        <div class="trd-vaga">
          <div class="trd-passa ida">
            <Jogador cor={CINZA} rosto="contente" tam={b} />
          </div>
        </div>
      </Sala>
      <Sala k={1} class="trd-meia">
        <div class="trd-vaga">
          <div class="trd-passa volta">
            <Jogador cor={CINZA} rosto="preocupado" tam={b} />
          </div>
        </div>
        <Jogador cor={CINZA} rosto="normal" tam={b} />
      </Sala>
    </div>
  );
}

/* 11. à meia-noite o Dragão queima a sala dele */
function Cena11() {
  const b = useLado(0.24);
  return (
    <div class="trd-c11">
      <Sala k={1}>
        <div class="trd-grupo">
          <Jogador cor={CINZA} rosto="preocupado" tam={b} />
          <ComPapel papel="dragao" cor={VE} rosto="contente" f={0.24} />
          <Jogador cor={CINZA} rosto="preocupado" tam={b} />
        </div>
        <Fogo />
      </Sala>
    </div>
  );
}

/* 12. quem ganha */
function Cena12() {
  return (
    <div class="trd-c12">
      <span class="trd-trofeu">
        <IcoTrofeu />
      </span>
      <div class="trd-filas">
        <div class="trd-fila">
          <Simb papel="rei" cor={DO} class="trd-ponto" atraso={0.3} />
          <Grupo cor={DO} rostos={['contente', 'contente']} f={0.2} />
        </div>
        <div class="trd-fila">
          <Simb papel="dragao" cor={VE} class="trd-ponto" atraso={0.6} />
          <Grupo cor={VE} rostos={['contente', 'espiao']} f={0.2} />
        </div>
      </div>
    </div>
  );
}

const Do = ({ children }: { children: ComponentChildren }) => <span class="trd-do">{children}</span>;
const Ve = ({ children }: { children: ComponentChildren }) => <span class="trd-ve">{children}</span>;

/** o nº de passos tem de bater com PASSOS_TUTORIAL.rei (src/core/sala.ts) */
const PASSOS: Passo[] = [
  { frase: <>Equipe <Do>Dourada</Do> contra equipe <Ve>Verde</Ve>!</>, voz: 'Equipe Dourada contra equipe Verde!', en: { frase: <><Do>Gold</Do> team vs <Ve>Green</Ve> team!</>, voz: 'Gold team against Green team!' }, cena: <Cena1 /> },
  { frase: <>Seu celular diz sua sala. Vá para lá!</>, voz: 'Seu celular diz qual é a sua sala. Vá para lá!', en: { frase: <>Your phone shows your room. Go there!</>, voz: 'Your phone says which room is yours. Go there!' }, cena: <Cena3 /> },
  { frase: <>Veja sua carta escondido! Ela diz sua equipe.</>, voz: 'Veja sua carta escondido. Ela diz a sua equipe.', en: { frase: <>Look at your card in secret! It shows your team.</>, voz: 'Look at your card in secret. It shows your team.' }, cena: <Cena4 /> },
  { frase: <>Alguns têm uma missão extra. Está na carta!</>, voz: 'Alguns jogadores têm uma missão extra. Ela está na carta.', en: { frase: <>Some have an extra mission. It's on the card!</>, voz: 'Some players have an extra mission. It\'s on the card.' }, cena: <Cena5 /> },
  { frase: <>Na sala, conversem: quem é de qual equipe?</>, voz: 'Na sala, conversem: quem é de qual equipe?', en: { frase: <>In the room, talk: who is on which team?</>, voz: 'In the room, talk: who is on which team?' }, cena: <Cena6 /> },
  {
    frase: (
      <>
        <span class="trd-linha">Pode mostrar sua cor ou sua carta a alguém.</span>
        <span class="trd-linha">Ninguém é obrigado!</span>
      </>
    ),
    voz: 'Você pode mostrar a sua cor ou a sua carta a alguém. Ninguém é obrigado a mostrar nada.',
    en: { frase: <><span class="trd-linha">You can show your color or your card to someone.</span><span class="trd-linha">Nobody has to!</span></>, voz: 'You can show your color or your card to someone. Nobody has to show anything.' }, cena: <Cena7 />,
  },
  {
    frase: <>Cada sala tem um líder <CoroaT />. Não gostou? Votem em outro!</>,
    voz: 'Cada sala tem um líder. Se não gostarem dele, podem votar em outro.',
    en: { frase: <>Each room has a leader <CoroaT />. Don't like them? Vote for another!</>, voz: 'Each room has a leader. If you don\'t like them, you can vote for another.' }, cena: <Cena8 />,
  },
  { frase: <>No fim da rodada, o líder escolhe quem muda de sala</>, voz: 'No fim da rodada, o líder escolhe quem muda de sala.', en: { frase: <>At the end of the round, the leader picks who changes rooms</>, voz: 'At the end of the round, the leader picks who changes rooms.' }, cena: <Cena9 /> },
  {
    frase: <>Foi escolhido? Vá para a outra sala!</>,
    voz: 'Foi escolhido? Vá para a outra sala! Isso se repete algumas rodadas. Só os líderes falam com a outra sala.',
    en: { frase: <>Picked? Go to the other room!</>, voz: 'Picked? Go to the other room! This repeats for a few rounds. Only the leaders talk to the other room.' }, cena: <Cena10 />,
  },
  { frase: <>À meia-noite, o <Simb papel="dragao" cor={VE} /> Dragão queima a sala dele!</>, voz: 'À meia-noite, o Dragão queima a sala onde está.', en: { frase: <>At midnight, the <Simb papel="dragao" cor={VE} /> Dragon burns its room!</>, voz: 'At midnight, the Dragon burns the room it is in.' }, cena: <Cena11 /> },
  {
    frase: (
      <>
        <span class="trd-linha">Rei longe do Dragão: ganha a <Do>Dourada</Do>!</span>
        <span class="trd-linha">Rei com o Dragão: ganha a <Ve>Verde</Ve>!</span>
      </>
    ),
    voz: 'Se o Rei acabar longe do Dragão, ganha a Dourada. Se acabar com o Dragão, ganha a Verde.',
    en: { frase: <><span class="trd-linha">King away from the Dragon: <Do>Gold</Do> wins!</span><span class="trd-linha">King with the Dragon: <Ve>Green</Ve> wins!</span></>, voz: 'If the King ends up away from the Dragon, Gold wins. If he ends up with the Dragon, Green wins.' }, cena: <Cena12 />,
  },
];

export function TutorialRei(p: PropsTutorial) {
  return <Tutorial cenario="trd" passos={PASSOS} {...p} />;
}
