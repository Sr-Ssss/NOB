import { useContext } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { Jogador, Seta, Tam, Tutorial, tx, type Passo, type PropsTutorial } from '../../tutorial/Tutorial';
import { IcoErro, IcoTrofeu, type Rosto } from '../../tutorial/icones';
import { Cena as Folha, Martelo, Peca } from './desenhos';
import { Dedo, Escudo, Galinha, Mao, Peruca, Saco as IcoSaco } from './info';
/* Peruca (ícone do popup) fica só na frase; na cena a peruca vai na cabeça do juiz (PerucaCabeca) */
import './tutorial.css';

/* cores do jogo: acusação vermelha, defesa (réu) azul, juiz castanho de peruca, júri cinzento */
const VM = '#e0413f';
const AZ = '#2f6fde';
const JUIZ = '#8a5a2b';
const CINZA = '#9aa3b5';

/** tamanho de um boneco em fração do lado menor do palco */
function useLado(f: number) {
  const t = useContext(Tam);
  return Math.round(Math.min(t.w, t.h) * f);
}

/** desenho do jogo (ícones do popup), grande e sem moldura; na frase segue o tamanho do texto */
function Ic({ children, class: cls, atraso }: { children: ComponentChildren; class?: string; atraso?: number }) {
  return (
    <span class={'tsj-ic' + (cls ? ' ' + cls : '')} style={{ animationDelay: atraso !== undefined ? atraso + 's' : undefined }}>
      {children}
    </span>
  );
}

/** pessoas lado a lado, todas com a mesma cor */
function Grupo({ cor, rostos, f }: { cor: string; rostos: Rosto[]; f: number }) {
  const b = useLado(f);
  return (
    <div class="tsj-grupo">
      {rostos.map((r, k) => (
        <Jogador key={k} cor={cor} rosto={r} tam={b} />
      ))}
    </div>
  );
}

/** pessoa com o desenho do papel por cima da cabeça */
function ComPapel({ ic, cor, rosto, f, class: cls }: { ic: ComponentChildren; cor: string; rosto: Rosto; f: number; class?: string }) {
  const b = useLado(f);
  return (
    <div class={'tsj-papel' + (cls ? ' ' + cls : '')}>
      <Ic class="tsj-papel-ic">{ic}</Ic>
      <Jogador cor={cor} rosto={rosto} tam={b} />
    </div>
  );
}

/** peruca branca de caracóis, por cima da cabeça da Pessoa (mesma caixa 100×100) */
const PerucaCabeca = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true" fill="#f7f3ea" stroke="#000" stroke-width="3.5" stroke-linejoin="round">
    <path d="M27 31 Q26 5 50 5 Q74 5 73 31 Q64 17 50 17 Q36 17 27 31 Z" />
    {[30, 42, 54].map((y) => (
      <g key={y}>
        <ellipse cx="25" cy={y} rx="7.5" ry="6" />
        <ellipse cx="75" cy={y} rx="7.5" ry="6" />
      </g>
    ))}
  </svg>
);

/** o juiz: pessoa castanha com a peruca na cabeça */
function Juiz({ f, rosto = 'normal' }: { f: number; rosto?: Rosto }) {
  const b = useLado(f);
  return (
    <div class="tsj-juiz">
      <Jogador cor={JUIZ} rosto={rosto} tam={b} marca={<PerucaCabeca />} />
    </div>
  );
}

/** ecrã deitado (TV)? */
function useDeitado() {
  const t = useContext(Tam);
  return t.w * 3 >= t.h * 4;
}

/** prova num saco de prova: faixa da cor do lado + desenho */
function SacoP({ peca, lado, class: cls, atraso, children }: { peca: string; lado: 'a' | 'r'; class?: string; atraso?: number; children?: ComponentChildren }) {
  return (
    <div class={'tsj-saco ' + lado + (cls ? ' ' + cls : '')} style={{ animationDelay: atraso !== undefined ? atraso + 's' : undefined }}>
      <Peca nome={peca} />
      {children}
    </div>
  );
}

/** celular desenhado com algo no ecrã */
function Cel({ children, class: cls }: { children: ComponentChildren; class?: string }) {
  return (
    <div class={'tsj-cel' + (cls ? ' ' + cls : '')}>
      <div class="tsj-cel-ecra">{children}</div>
    </div>
  );
}

/** seta amarela grossa */
function Flecha({ class: cls }: { class?: string }) {
  return (
    <svg class={'tsj-flecha' + (cls ? ' ' + cls : '')} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M6 14h16V5l14 15-14 15v-9H6Z" fill="#ffe066" stroke="#000" stroke-width="3" stroke-linejoin="round" />
    </svg>
  );
}

/* 1. acusador contra réu */
function Cena1() {
  const f = useDeitado() ? 0.4 : 0.34;
  return (
    <div class="tsj-c1">
      <ComPapel ic={<Dedo />} cor={VM} rosto="bravo" f={f} />
      <span class="tsj-vs">VS</span>
      <ComPapel ic={<Escudo />} cor={AZ} rosto="preocupado" f={f} />
    </div>
  );
}

/* 2. o juiz e o júri */
function Cena2() {
  return (
    <div class="tsj-c2">
      <Juiz f={0.38} />
      <Grupo cor={CINZA} rostos={['normal', 'pensa', 'contente']} f={0.28} />
    </div>
  );
}

/* 3. o juiz escolhe o crime (a folha troca uma vez) */
function Cena3() {
  return (
    <div class="tsj-c3">
      <Juiz f={0.34} rosto="pensa" />
      <div class="tsj-folhas">
        <div class="tsj-folha sai">
          <Folha cena={['bolo', 'vassoura']} />
        </div>
        <div class="tsj-folha entra">
          <Folha cena={['pato', 'coroa']} />
        </div>
      </div>
    </div>
  );
}

const MAO_A = ['pato', 'meia', 'pizza', 'gato', 'banana', 'sofa'];
const MAO_R = ['bolo', 'queijo', 'balao', 'chinelo', 'planta', 'ovo'];

/* 4. cada lado recebe 6 provas no celular */
function Cena4() {
  return (
    <div class="tsj-c4">
      {[MAO_A, MAO_R].map((m, k) => (
        <Cel key={k} class={k ? 'r' : 'a'}>
          <div class="tsj-mao">
            {m.map((p, j) => (
              <SacoP key={p} peca={p} lado={k ? 'r' : 'a'} class="tsj-surge" atraso={0.3 + j * 0.12 + k * 0.4} />
            ))}
          </div>
        </Cel>
      ))}
    </div>
  );
}

/* 5. mostrar 1 prova na TV e explicar */
function Cena5() {
  return (
    <div class="tsj-c5">
      <Jogador cor={VM} rosto="contente" tam={useLado(0.38)} />
      <Flecha class="tsj-vira" />
      <div class="tsj-tv">
        <div class="tsj-tv-ecra">
          <SacoP peca="pato" lado="a" class="tsj-grande" />
          <div class="tsj-tempo">
            <span />
          </div>
        </div>
      </div>
    </div>
  );
}

/* 6. 3 rodadas: acusador, depois réu */
function Cena6() {
  const PAR = [
    ['pato', 'bolo'],
    ['meia', 'queijo'],
    ['pizza', 'balao'],
  ];
  return (
    <div class="tsj-c6">
      {PAR.map(([a, r], k) => (
        <div key={k} class="tsj-ronda">
          <span class="tsj-num">{k + 1}</span>
          <SacoP peca={a} lado="a" class="tsj-surge" atraso={0.3 + k * 1.2} />
          <SacoP peca={r} lado="r" class="tsj-surge" atraso={0.9 + k * 1.2} />
        </div>
      ))}
    </div>
  );
}

/* 7. ligar a prova nova a uma da mesa */
function Cena7() {
  return (
    <div class="tsj-c7">
      <SacoP peca="pato" lado="a" class="tsj-medio" />
      <div class="tsj-fio" />
      <SacoP peca="bolo" lado="r" class="tsj-medio tsj-surge" atraso={0.2} />
    </div>
  );
}

/* 8. objeção: o juiz decide; aceita = a prova do outro fica riscada */
function Cena8() {
  return (
    <div class="tsj-c8">
      <ComPapel ic={<Mao />} cor={AZ} rosto="contente" f={0.28} />
      <Juiz f={0.24} rosto="pensa" />
      <SacoP peca="pizza" lado="a" class="tsj-medio">
        <span class="tsj-risca">
          <IcoErro />
        </span>
      </SacoP>
    </div>
  );
}

/* 9. testemunha: um do júri fala a favor de quem chamou */
function Cena9() {
  return (
    <div class="tsj-c5">
      <ComPapel ic={<Galinha />} cor={CINZA} rosto="contente" f={0.36} />
      <Flecha class="tsj-vira" />
      <Jogador cor={AZ} rosto="contente" tam={useLado(0.36)} />
    </div>
  );
}

/* 10. o júri reage e vota em segredo */
function Cena10() {
  const b = useLado(0.3);
  const ROSTOS: Rosto[] = ['contente', 'pensa', 'preocupado'];
  return (
    <div class="tsj-c10">
      {ROSTOS.map((r, k) => (
        <div key={k} class="tsj-jurado">
          <Jogador cor={CINZA} rosto={r} tam={b} />
          <span class="tsj-voto" style={{ animationDelay: 0.6 + k * 0.5 + 's' }}>
            <Martelo tam={Math.round(b * 0.7)} tapado />
          </span>
        </div>
      ))}
    </div>
  );
}

/* 11. o juiz vê os votos e vota por último */
function Cena11() {
  const m = useLado(0.14);
  return (
    <div class="tsj-c11">
      <div class="tsj-ve">
        <Seta dir="baixo">{tx('Só ele vê!', 'Only they see it!')}</Seta>
        <Cel>
          <div class="tsj-votos">
            <Martelo tam={m} cor={VM} />
            <Martelo tam={m} cor={VM} />
            <Martelo tam={m} cor={AZ} />
          </div>
        </Cel>
      </div>
      <Juiz f={0.34} rosto="espreita" />
    </div>
  );
}

/* 12. quem ganha */
function Cena12() {
  return (
    <div class="tsj-c12">
      <span class="tsj-trofeu">
        <IcoTrofeu />
      </span>
      <div class="tsj-filas">
        <div class="tsj-fila">
          <Ic class="tsj-ponto" atraso={0.3}>
            <Dedo />
          </Ic>
          <Jogador cor={VM} rosto="contente" tam={useLado(0.26)} />
        </div>
        <div class="tsj-fila">
          <Ic class="tsj-ponto" atraso={0.6}>
            <Escudo />
          </Ic>
          <Jogador cor={AZ} rosto="contente" tam={useLado(0.26)} />
        </div>
      </div>
    </div>
  );
}

const Ac = ({ children }: { children: ComponentChildren }) => <span class="tsj-ac">{children}</span>;
const Re = ({ children }: { children: ComponentChildren }) => <span class="tsj-re">{children}</span>;

/** o nº de passos tem de bater com PASSOS_TUTORIAL.semjuizo (src/core/sala.ts) */
const PASSOS: Passo[] = [
  { frase: <><Ac>Acusador</Ac> vs <Re>Réu</Re>!</>, voz: 'O Acusador contra o Réu!', en: { frase: <><Ac>Prosecutor</Ac> vs <Re>Defendant</Re>!</>, voz: 'The Prosecutor against the Defendant!' }, cena: <Cena1 /> },
  { frase: <>Um é o <Ic><Peruca /></Ic> Juiz. O resto é júri.</>, voz: 'Um é o Juiz. Os outros são o júri.', en: { frase: <>One is the <Ic><Peruca /></Ic> Judge. The rest are the jury.</>, voz: 'One is the Judge. The others are the jury.' }, cena: <Cena2 /> },
  { frase: <>O juiz escolhe o crime.</>, voz: 'O juiz escolhe o crime: aprova, troca por outro ou escreve o seu.', en: { frase: <>The judge picks the crime.</>, voz: 'The judge picks the crime: approves it, swaps it for another or writes their own.' }, cena: <Cena3 /> },
  { frase: <>Cada lado: 6 <Ic><IcoSaco /></Ic> provas.</>, voz: 'Cada lado recebe 6 provas no celular. Antes, pode juntar até 3 fotos suas.', en: { frase: <>Each side: 6 <Ic><IcoSaco /></Ic> pieces of evidence.</>, voz: 'Each side gets 6 pieces of evidence on their phone. Before that, you can add up to 3 of your own photos.' }, cena: <Cena4 /> },
  {
    frase: (
      <>
        <span class="tsj-linha">Mostre 1 prova e explique!</span>
      </>
    ),
    voz: 'Na sua vez, mostre 1 prova na TV e explique em voz alta. Você tem 25 segundos.',
    en: { frase: <><span class="tsj-linha">Show 1 piece of evidence and explain!</span></>, voz: 'On your turn, show 1 piece of evidence on the TV and explain it out loud. You have 25 seconds.' }, cena: <Cena5 />,
  },
  { frase: <>3 rodadas: <Ac>acusador</Ac>, depois <Re>réu</Re>.</>, voz: 'São 3 rodadas: primeiro o acusador, depois o réu.', en: { frase: <>3 rounds: <Ac>prosecutor</Ac>, then <Re>defendant</Re>.</>, voz: 'There are 3 rounds: first the prosecutor, then the defendant.' }, cena: <Cena6 /> },
  { frase: <>Ligue a prova nova a uma da mesa.</>, voz: 'Ligue cada prova nova a uma que já está na mesa.', en: { frase: <>Link the new evidence to one on the table.</>, voz: 'Link each new piece of evidence to one already on the table.' }, cena: <Cena7 /> },
  {
    frase: (
      <>
        <span class="tsj-linha"><Ic><Mao /></Ic> Objeção! O juiz decide.</span>
      </>
    ),
    voz: 'Cada lado tem 2 objeções contra as provas do outro. O juiz decide: se aceitar, a prova não conta; se recusar, o outro ganha mais 10 segundos.',
    en: { frase: <><span class="tsj-linha"><Ic><Mao /></Ic> Objection! The judge decides.</span></>, voz: 'Each side has 2 objections against the other side\'s evidence. The judge decides: if accepted, the evidence doesn\'t count; if refused, the other side gets 10 more seconds.' }, cena: <Cena8 />,
  },
  { frase: <><Ic><Galinha /></Ic> Testemunha: um jurado fala por você!</>, voz: 'Cada lado tem 1 testemunha: alguém do júri, à sorte, fala 15 segundos a seu favor.', en: { frase: <><Ic><Galinha /></Ic> Witness: a juror speaks for you!</>, voz: 'Each side has 1 witness: a random juror speaks for 15 seconds in their favor.' }, cena: <Cena9 /> },
  { frase: <>O júri vota em segredo.</>, voz: 'O júri reage às provas e vota em segredo: culpado ou inocente.', en: { frase: <>The jury votes in secret.</>, voz: 'The jury reacts to the evidence and votes in secret: guilty or innocent.' }, cena: <Cena10 /> },
  { frase: <>O <Ic><Peruca /></Ic> juiz vota por último.</>, voz: 'O juiz vê os votos do júri e vota por último.', en: { frase: <>The <Ic><Peruca /></Ic> judge votes last.</>, voz: 'The judge sees the jury\'s votes and votes last.' }, cena: <Cena11 /> },
  {
    frase: (
      <>
        <span class="tsj-linha">Mais culpado: ganha o <Ac>Acusador</Ac>!</span>
        <span class="tsj-linha">Mais inocente: ganha o <Re>Réu</Re>!</span>
      </>
    ),
    voz: 'Mais votos culpado: ganha o Acusador. Mais votos inocente: ganha o Réu. Os 100 pontos dividem-se pelos votos, e quem ganha leva mais 50.',
    en: { frase: <><span class="tsj-linha">More guilty: the <Ac>Prosecutor</Ac> wins!</span><span class="tsj-linha">More innocent: the <Re>Defendant</Re> wins!</span></>, voz: 'More guilty votes: the Prosecutor wins. More innocent votes: the Defendant wins. The 100 points are split by the votes, and the winner gets 50 more.' }, cena: <Cena12 />,
  },
];

export function TutorialSemJuizo(p: PropsTutorial) {
  return <Tutorial cenario="tsj" passos={PASSOS} {...p} />;
}
