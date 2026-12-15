import { useContext } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { Jogador, Seta, Tam, Tutorial, tx, type Passo, type PropsTutorial } from '../../tutorial/Tutorial';
import { IcoTrofeu, type Rosto } from '../../tutorial/icones';
import { IcoP, type NomeP } from './icones';
import './tutorial.css';

/* cores do jogo: Piratas vermelho-lacre, Tripulação azul; quem não se sabe = cinzento */
const PI = '#e2412e';
const AZ = '#4fb0ff';
const CINZA = '#9aa3b5';

/** tamanho de um boneco em fração do lado menor do palco */
function useLado(f: number) {
  const t = useContext(Tam);
  return Math.round(Math.min(t.w, t.h) * f);
}

/** pessoas lado a lado, todas com a mesma cor */
function Grupo({ cor, rostos, f }: { cor: string; rostos: Rosto[]; f: number }) {
  const b = useLado(f);
  return (
    <div class="tp-grupo">
      {rostos.map((r, k) => (
        <Jogador key={k} cor={cor} rosto={r} tam={b} />
      ))}
    </div>
  );
}

/** desenho do jogo num selo de pergaminho; serve na frase e na cena */
function Selo({ nome, class: cls, atraso }: { nome: NomeP; class?: string; atraso?: number }) {
  return (
    <span class={'tp-selo' + (nome === 'caveira' ? ' bandeira' : '') + (cls ? ' ' + cls : '')} style={{ animationDelay: atraso !== undefined ? atraso + 's' : undefined }}>
      <IcoP nome={nome} />
    </span>
  );
}

/** pessoa com o papel (selo) por cima da cabeça */
function ComPapel({ papel, rosto, f, cor = AZ }: { papel: NomeP; rosto: Rosto; f: number; cor?: string }) {
  const b = useLado(f);
  return (
    <div class="tp-papel">
      <Selo nome={papel} class="tp-papel-ic" />
      <Jogador cor={cor} rosto={rosto} tam={b} />
    </div>
  );
}

/** seta amarela grossa (em pé: aponta para baixo; deitado: para a direita) */
function Flecha() {
  return (
    <svg class="tp-flecha" viewBox="0 0 40 40" aria-hidden="true">
      <path d="M6 14h16V5l14 15-14 15v-9H6Z" fill="#ffe066" stroke="#000" stroke-width="3" stroke-linejoin="round" />
    </svg>
  );
}

/** mar: as pessoas lá dentro ficam meio tapadas pelas ondas */
function Mar({ children }: { children: ComponentChildren }) {
  return (
    <div class="tp-mar">
      {children}
      <svg class="tp-onda" viewBox="0 0 120 40" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-2 12c10-8 20-8 31 0s20 8 31 0 20-8 31 0 20 8 31 0V42H-2Z" fill="#3d8fd6" stroke="#000" stroke-width="2.5" stroke-linejoin="round" />
        <path d="M4 26c8-5 16-5 24 0s16 5 24 0 16-5 24 0 16 5 24 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" />
      </svg>
    </div>
  );
}

/** lua (noite) e sol (dia) */
function Lua() {
  return (
    <svg class="tp-ceu" viewBox="0 0 40 40" aria-hidden="true">
      <path d="M26 4a16 16 0 1 0 10 26A13 13 0 0 1 26 4Z" fill="#ffe9a8" stroke="#000" stroke-width="3" stroke-linejoin="round" />
    </svg>
  );
}
function Sol() {
  return (
    <svg class="tp-ceu tp-sol" viewBox="0 0 40 40" aria-hidden="true" stroke="#000" stroke-width="3" stroke-linecap="round">
      <path d="M20 2v6M20 32v6M2 20h6M32 20h6M7 7l4 4M29 29l4 4M33 7l-4 4M11 29l-4 4" />
      <circle cx="20" cy="20" r="9" fill="#ffd23f" />
    </svg>
  );
}

/* 1. duas equipas */
function Cena1() {
  return (
    <div class="tp-c1">
      <Grupo cor={PI} rostos={['espreita', 'espiao']} f={0.28} />
      <span class="tp-vs">VS</span>
      <Grupo cor={AZ} rostos={['contente', 'normal', 'contente']} f={0.28} />
    </div>
  );
}

/* 2. ninguém sabe quem é pirata */
function Cena2() {
  const b = useLado(0.26);
  const m = useLado(0.34);
  return (
    <div class="tp-c2">
      <Jogador cor={CINZA} rosto="pensa" tam={b} />
      <div class="tp-col">
        <span class="tp-duvida">?</span>
        <Jogador cor={CINZA} rosto="silencio" tam={m} />
      </div>
      <Jogador cor={CINZA} rosto="pensa" tam={b} />
    </div>
  );
}

/* 3. de noite, os Piratas atiram alguém ao mar */
function Cena3() {
  const b = useLado(0.28);
  return (
    <div class="tp-c3">
      <div class="tp-col">
        <Lua />
        <Jogador cor={PI} rosto="espiao" tam={b} />
      </div>
      <Flecha />
      <Mar>
        <div class="tp-cai">
          <Jogador cor={CINZA} rosto="preocupado" tam={b} />
        </div>
      </Mar>
    </div>
  );
}

/* 4. Vigia: olha para alguém e descobre se é pirata (só ele vê) */
function Cena4() {
  const b = useLado(0.3);
  return (
    <div class="tp-c4">
      <div class="tp-alvo">
        <ComPapel papel="luneta" rosto="espreita" f={0.3} />
        <Seta dir="esq">{tx('Só ele vê!', 'Only they see it!')}</Seta>
      </div>
      <Flecha />
      <Jogador cor={PI} rosto="preocupado" tam={b} />
    </div>
  );
}

/* 5. Salva-vidas: dá uma boia a alguém, que volta ao barco se cair ao mar */
function Cena5() {
  const b = useLado(0.3);
  return (
    <div class="tp-c3">
      <ComPapel papel="boia" rosto="contente" f={0.3} />
      <Flecha />
      <div class="tp-papel">
        <Selo nome="boia" class="tp-papel-ic tarde" />
        <div class="tp-protegido">
          <Jogador cor={CINZA} rosto="contente" tam={b} />
        </div>
      </div>
    </div>
  );
}

/* 6. Pescador: se cair ao mar, leva alguém com ele */
function Cena6() {
  const b = useLado(0.34);
  return (
    <div class="tp-c6">
      <Mar>
        <div class="tp-cai">
          <ComPapel papel="cana" rosto="espreita" f={0.34} />
        </div>
        <div class="tp-cai tarde">
          <Jogador cor={PI} rosto="preocupado" tam={b} />
        </div>
      </Mar>
    </div>
  );
}

/* 7. vários Marinheiros escolhem a mesma pessoa: sabem se saiu da cabine */
function Cena7() {
  const b = useLado(0.28);
  return (
    <div class="tp-c3">
      <div class="tp-grupo">
        <ComPapel papel="ancora" rosto="pensa" f={0.22} />
        <ComPapel papel="ancora" rosto="pensa" f={0.22} />
      </div>
      <Flecha />
      <div class="tp-papel">
        <Selo nome="porta" class="tp-papel-ic tarde" />
        <Jogador cor={CINZA} rosto="preocupado" tam={b} />
      </div>
    </div>
  );
}

/* 8. de dia, conversem: quem é o pirata? */
function Cena8() {
  return (
    <div class="tp-c8">
      <Sol />
      <Grupo cor={CINZA} rostos={['pensa', 'normal', 'preocupado', 'pensa']} f={0.2} />
      <span class="tp-duvida">?</span>
    </div>
  );
}

/* 9. todos votam: o mais votado sai pela prancha */
function Cena9() {
  const b = useLado(0.26);
  return (
    <div class="tp-c9">
      <Grupo cor={CINZA} rostos={['pensa', 'normal', 'pensa']} f={0.2} />
      <div class="tp-prancha">
        <div class="tp-anda">
          <Jogador cor={PI} rosto="preocupado" tam={b} />
        </div>
        <svg class="tp-tabua" viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true">
          <rect x="1.5" y="1.5" width="97" height="9" rx="2" fill="#9a5a26" stroke="#000" stroke-width="3" />
        </svg>
      </div>
    </div>
  );
}

/* 10. quem cai ao mar já não fala */
function Cena10() {
  const b = useLado(0.46);
  return (
    <div class="tp-c10">
      <Mar>
        <div class="tp-boia">
          <Jogador cor={CINZA} rosto="silencio" tam={b} />
        </div>
      </Mar>
    </div>
  );
}

/* 11. quem ganha */
function Cena11() {
  return (
    <div class="tp-c11">
      <span class="tp-trofeu">
        <IcoTrofeu />
      </span>
      <div class="tp-filas">
        <div class="tp-fila">
          <Selo nome="ancora" class="tp-ponto" atraso={0.3} />
          <Grupo cor={AZ} rostos={['contente', 'contente']} f={0.2} />
        </div>
        <div class="tp-fila">
          <Selo nome="caveira" class="tp-ponto" atraso={0.6} />
          <Grupo cor={PI} rostos={['espiao', 'espreita']} f={0.2} />
        </div>
      </div>
    </div>
  );
}

/** o nº de passos tem de bater com PASSOS_TUTORIAL.pirata (src/core/sala.ts) */
const PASSOS: Passo[] = [
  { frase: <><span class="tp-pi">Piratas</span> vs <span class="tp-az">Tripulação</span>!</>, voz: 'Piratas contra Tripulação!', en: { frase: <><span class="tp-pi">Pirates</span> vs <span class="tp-az">Crew</span>!</>, voz: 'Pirates against the Crew!' }, cena: <Cena1 /> },
  {
    frase: <>Quem é pirata? É segredo!</>,
    voz: 'Quem é pirata? É segredo! Segure o botão 3 segundos para ver quem você é.',
    en: { frase: <>Who is a pirate? It's a secret!</>, voz: 'Who is a pirate? It\'s a secret! Hold the button for 3 seconds to see who you are.' }, cena: <Cena2 />,
  },
  { frase: <>De noite, os <span class="tp-pi">Piratas</span> jogam alguém no mar</>, voz: 'De noite, os Piratas jogam alguém no mar.', en: { frase: <>At night, the <span class="tp-pi">Pirates</span> throw someone overboard</>, voz: 'At night, the Pirates throw someone overboard.' }, cena: <Cena3 /> },
  { frase: <><Selo nome="luneta" /> <span class="tp-az">Vigia</span>: descobre se alguém é pirata</>, voz: 'O Vigia descobre se alguém é pirata. Só ele vê.', en: { frase: <><Selo nome="luneta" /> <span class="tp-az">Lookout</span>: finds out if someone is a pirate</>, voz: 'The Lookout finds out if someone is a pirate. Only they see it.' }, cena: <Cena4 /> },
  { frase: <><Selo nome="boia" /> <span class="tp-az">Salva-vidas</span>: quem tem a boia volta ao barco!</>, voz: 'O Salva-vidas dá uma boia a alguém. Se essa pessoa cair no mar, flutua e volta ao barco.', en: { frase: <><Selo nome="boia" /> <span class="tp-az">Lifeguard</span>: whoever has the buoy comes back aboard!</>, voz: 'The Lifeguard gives someone a buoy. If that person falls overboard, they float and come back aboard.' }, cena: <Cena5 /> },
  { frase: <><Selo nome="cana" /> <span class="tp-az">Pescador</span>: se cair no mar, leva alguém junto!</>, voz: 'O Pescador: se ele cair no mar, leva alguém junto.', en: { frase: <><Selo nome="cana" /> <span class="tp-az">Fisher</span>: if they fall overboard, they take someone along!</>, voz: 'The Fisher: if they fall overboard, they take someone along.' }, cena: <Cena6 /> },
  {
    frase: <><Selo nome="ancora" /> <span class="tp-az">Marinheiros</span> juntos: veem se alguém saiu de noite</>,
    voz: 'Os Marinheiros escolhem a mesma pessoa e descobrem se ela saiu da cabine de noite.',
    en: { frase: <><Selo nome="ancora" /> <span class="tp-az">Sailors</span> together: see if someone went out at night</>, voz: 'The Sailors pick the same person and find out if they left their cabin at night.' }, cena: <Cena7 />,
  },
  { frase: <>De dia, conversem: quem é o pirata?</>, voz: 'De dia, todos conversam: quem é o pirata?', en: { frase: <>By day, talk it over: who is the pirate?</>, voz: 'By day, everyone talks: who is the pirate?' }, cena: <Cena8 /> },
  {
    frase: <>O mais votado sai pela prancha!</>,
    voz: 'Todos votam. O mais votado sai pela prancha.',
    en: { frase: <>The most voted walks the plank!</>, voz: 'Everyone votes. The most voted walks the plank.' }, cena: <Cena9 />,
  },
  { frase: <>Quem cai no mar <Selo nome="onda" /> não fala mais!</>, voz: 'Quem cai no mar não fala mais.', en: { frase: <>Whoever falls overboard <Selo nome="onda" /> can't talk anymore!</>, voz: 'Whoever falls overboard can\'t talk anymore.' }, cena: <Cena10 /> },
  {
    frase: (
      <>
        <span class="tp-linha">Sem piratas: ganha a <span class="tp-az">Tripulação</span>!</span>
        <span class="tp-linha">Metade piratas: ganham os <span class="tp-pi">Piratas</span>!</span>
      </>
    ),
    voz: 'Se não sobrar nenhum pirata, ganha a Tripulação. Se houver tantos piratas como os outros, ganham os Piratas.',
    en: { frase: <><span class="tp-linha">No pirates left: the <span class="tp-az">Crew</span> wins!</span><span class="tp-linha">Half pirates: the <span class="tp-pi">Pirates</span> win!</span></>, voz: 'If no pirates are left, the Crew wins. If there are as many pirates as everyone else, the Pirates win.' }, cena: <Cena11 />,
  },
];

export function TutorialPirata(p: PropsTutorial) {
  return <Tutorial cenario="tp" passos={PASSOS} {...p} />;
}
