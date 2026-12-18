import { useContext } from 'preact/hooks';
import { Jogador, Seta, Tam, Tutorial, tx, type Passo, type PropsTutorial } from '../../tutorial/Tutorial';
import { IcoAlvo, IcoCadeado, IcoErro, IcoTrofeu, type Rosto } from '../../tutorial/icones';
import './tutorial.css';

const AZ = '#2f6fde';
const LA = '#f08a24';
/** palavras de exemplo dos Azuis (1 a 4) e as pistas do código 4·2·3 */
const PALAVRAS = ['Praia', 'Gato', 'Bolo', 'Lua'];
const PISTAS: [number, string][] = [
  [4, 'noite'],
  [2, 'miau'],
  [3, 'festa'],
];

/** tamanho de um boneco em fração do lado menor do palco */
function useLado(f: number) {
  const t = useContext(Tam);
  return Math.round(Math.min(t.w, t.h) * f);
}

/** os 3 números do código em círculos grandes ('?' = ainda por descobrir) */
function Codigo({ nums, cor }: { nums: (number | '?')[]; cor: string }) {
  return (
    <div class="tw-codigo" style={{ '--eq': cor }}>
      {nums.map((n, k) => (
        <span key={k} class={'tw-num' + (n === '?' ? ' oculto' : '')} style={{ animationDelay: k * 0.25 + 's' }}>
          {n}
        </span>
      ))}
    </div>
  );
}

/** equipa: pessoas lado a lado + etiqueta com o nome */
function Equipa({ cor, rostos, f, pose }: { cor: string; rostos: Rosto[]; f: number; pose?: 'espreita' | 'contente' }) {
  const b = useLado(f);
  return (
    <div class="tw-grupo">
      <div class="tw-ladroes">
        {rostos.map((r, k) => (
          <Jogador key={k} cor={cor} rosto={r} tam={b} pose={pose} />
        ))}
      </div>
    </div>
  );
}

/* 1. duas equipas */
function Cena1() {
  return (
    <div class="tw-c1">
      <Equipa cor={AZ} rostos={['contente', 'normal']} f={0.26} />
      <span class="tw-vs">VS</span>
      <Equipa cor={LA} rostos={['normal', 'contente']} f={0.26} />
    </div>
  );
}

/* 2. as 4 palavras secretas */
function Cena2() {
  return (
    <div class="tw-c2">
      <div class="tw-palavras">
        {PALAVRAS.map((p, k) => (
          <div key={k} class="tw-palavra" style={{ animationDelay: k * 0.2 + 's' }}>
            <span class="tw-mini">{k + 1}</span>
            {p}
          </div>
        ))}
      </div>
      <Equipa cor={AZ} rostos={['pensa', 'contente']} f={0.32} />
    </div>
  );
}

/* 3. só o Criptógrafo vê o código */
function Cena3() {
  const b = useLado(0.42);
  return (
    <div class="tw-c3">
      <div class="tw-tel">
        <Seta>{tx('Só ele vê!', 'Only they see it!')}</Seta>
        <span class="tw-tel-cad">
          <IcoCadeado />
        </span>
        <Codigo nums={[4, 2, 3]} cor={AZ} />
      </div>
      <div class="tw-c3-jog">
        <Jogador cor={AZ} rosto="silencio" tam={b} />
      </div>
    </div>
  );
}

/** uma pista: número → post-it com a palavra-pista */
function Pistas({ resposta }: { resposta?: boolean }) {
  return (
    <div class="tw-pistas">
      {PISTAS.map(([n, p], k) => (
        <div key={k} class="tw-pista" style={{ animationDelay: k * 0.35 + 's' }}>
          {!resposta && <span class="tw-mini">{n}</span>}
          <span class="tw-postit">{p}</span>
          {resposta && (
            <>
              <span class="tw-flecha">→</span>
              <span class="tw-mini">{n}</span>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

/* 4. uma pista para cada número */
function Cena4() {
  const b = useLado(0.4);
  return (
    <div class="tw-c4">
      <Jogador cor={AZ} rosto="contente" tam={b} />
      <div class="tw-c4-dir">
        <span class="tw-dica">{tx('Lua → noite', 'Moon → night')}</span>
        <Pistas />
      </div>
    </div>
  );
}

/* 5. a equipa adivinha: um vota, os outros juntam-se; o Criptógrafo fica longe, calado */
function Cena5() {
  const b = useLado(0.26);
  return (
    <div class="tw-c4">
      <Pistas resposta />
      <Equipa cor={AZ} rostos={['pensa', 'pensa']} f={0.3} />
      <div class="tw-longe">
        <Jogador cor={AZ} rosto="silencio" tam={b} />
      </div>
    </div>
  );
}

/** cartão com o código escondido de uma equipa e um espião da outra a espreitar */
function Roubo({ dono, ladrao, rosto, esq }: { dono: string; ladrao: string; rosto: Rosto; esq?: boolean }) {
  const b = useLado(0.3);
  const jog = <Jogador cor={ladrao} rosto={rosto} tam={b} pose="espreita" />;
  return (
    <div class="tw-roubo">
      {esq && jog}
      <div class="tw-cartao peq" style={{ background: dono }}>
        <Codigo nums={['?', '?', '?']} cor={dono} />
      </div>
      {!esq && jog}
    </div>
  );
}

/* 6. a partir da 2.ª rodada, antes de a equipa responder, a outra tenta roubar o código (como no original) */
function Cena6() {
  return (
    <div class="tw-c6">
      <Roubo dono={AZ} ladrao={LA} rosto="espiao" />
      <Roubo dono={LA} ladrao={AZ} rosto="espreita" esq />
    </div>
  );
}

/** ficha igual à do jogo: círculo branco com o desenho */
function Ficha({ erro }: { erro?: boolean }) {
  return <span class="tw-ficha-j">{erro ? <IcoErro /> : <IcoAlvo />}</span>;
}

/* 7. fichas: erro e acerto */
function Cena7() {
  const b = useLado(0.36);
  return (
    <div class="tw-c7">
      <div class="tw-ficha-caso">
        <Jogador cor={AZ} rosto="preocupado" tam={b} />
        <Ficha erro />
      </div>
      <div class="tw-ficha-caso">
        <Jogador cor={LA} rosto="contente" tam={b} pose="contente" />
        <Ficha />
      </div>
    </div>
  );
}

/* 8. quem ganha */
function Cena8() {
  return (
    <div class="tw-c8">
      <span class="tw-trofeu">
        <IcoTrofeu />
      </span>
      <div class="tw-fichas">
        <Ficha />
        <Ficha />
      </div>
      <Equipa cor={LA} rostos={['contente', 'contente']} f={0.3} pose="contente" />
    </div>
  );
}

const PASSOS: Passo[] = [
  { frase: <><span class="tw-az">Azuis</span> vs <span class="tw-la">Laranjas</span>!</>, voz: 'Duas equipes: Azuis contra Laranjas!', en: { frase: <><span class="tw-az">Blues</span> vs <span class="tw-la">Oranges</span>!</>, voz: 'Two teams: Blues against Oranges!' }, cena: <Cena1 /> },
  { frase: '4 palavras secretas', voz: 'Cada equipe tem 4 palavras secretas.', en: { frase: '4 secret words', voz: 'Each team has 4 secret words.' }, cena: <Cena2 /> },
  { frase: 'Só o Criptógrafo vê o código!', voz: 'Só o Criptógrafo vê o código secreto!', en: { frase: 'Only the Cryptographer sees the code!', voz: 'Only the Cryptographer sees the secret code!' }, cena: <Cena3 /> },
  { frase: 'Uma pista por número', voz: 'Ele dá uma pista para cada número.', en: { frase: 'One clue per number', voz: 'They give a clue for each number.' }, cena: <Cena4 /> },
  { frase: 'Antes, os outros tentam roubar!', voz: 'E cada equipe tenta descobrir o código da outra!', en: { frase: 'First, the others try to steal!', voz: 'From round two, the other team first tries to steal the code.' }, cena: <Cena6 /> },
  { frase: 'Depois, a equipe vota. O Criptógrafo não ajuda!', voz: 'A equipe dele tenta acertar o código.', en: { frase: 'Then the team votes. The Cryptographer can\'t help!', voz: 'Then their team votes for the code. One votes, the others help. The Cryptographer stays away and quiet!' }, cena: <Cena5 /> },
  { frase: <><span class="tw-linha">Errou? <Ficha erro /></span><span class="tw-linha">Descobriu? <Ficha /></span></>, voz: 'Errou o seu código? Ganha um X. Descobriu o dos outros? Ganha um alvo.', en: { frase: <><span class="tw-linha">Missed? <Ficha erro /></span><span class="tw-linha">Cracked it? <Ficha /></span></>, voz: 'Missed your own code? You get an X. Cracked the other one? You get a target.' }, cena: <Cena7 /> },
  { frase: <><span class="tw-linha">2 <Ficha /> ganha.</span> <span class="tw-linha">2 <Ficha erro /> perde.</span></>, voz: 'Dois alvos ganha. Dois X perde.', en: { frase: <><span class="tw-linha">2 <Ficha /> wins.</span> <span class="tw-linha">2 <Ficha erro /> loses.</span></>, voz: 'Two targets wins. Two X loses.' }, cena: <Cena8 /> },
];

export function TutorialWifi(p: PropsTutorial) {
  return <Tutorial cenario="tw" passos={PASSOS} {...p} />;
}
