import { useContext } from 'preact/hooks';
import { Jogador, Seta, Tam, Tutorial, type Passo, type PropsTutorial } from '../../tutorial/Tutorial';
import { IcoTrofeu, type Rosto } from '../../tutorial/icones';
import { Icone, type IconeNome } from './icones';
import './tutorial.css';

/* cores iguais às do jogo: Tripulação azul, Hacker vermelho, IA roxa */
const AZ = '#4fb0ff';
const VE = '#ff5a48';
const IA = '#c07cff';
const CINZA = '#9aa3b5';
/* cargos: Comandante dourado, Piloto prateado (não se confundem com as cores das equipas) */
const COMANDANTE = '#ffd23f';
const PILOTO = '#e8ecf5';
/* poderes: ciano do holograma */
const PODER = '#5fd3e0';

/** tamanho de um boneco em fração do lado menor do palco */
function useLado(f: number) {
  const t = useContext(Tam);
  return Math.round(Math.min(t.w, t.h) * f);
}

/** pessoas lado a lado, todas com a mesma cor */
function Grupo({ cor, rostos, f }: { cor: string; rostos: Rosto[]; f: number }) {
  const b = useLado(f);
  return (
    <div class="tm-grupo">
      {rostos.map((r, k) => (
        <Jogador key={k} cor={cor} rosto={r} tam={b} />
      ))}
    </div>
  );
}

/** ícone do jogo numa pastilha escura (holograma); serve na frase e na cena */
function Chip({ nome, cor, class: cls, atraso }: { nome: IconeNome; cor: string; class?: string; atraso?: number }) {
  return (
    <span class={'tm-chip' + (cls ? ' ' + cls : '')} style={{ color: cor, animationDelay: atraso !== undefined ? atraso + 's' : undefined }}>
      <Icone nome={nome} />
    </span>
  );
}

/** pessoa com o cargo (estrela/volante) por cima da cabeça */
function ComCargo({ cargo, rosto, f, cor = CINZA, novo }: { cargo: 'estrela' | 'volante'; rosto: Rosto; f: number; cor?: string; novo?: boolean }) {
  const b = useLado(f);
  return (
    <div class="tm-cargo">
      <Chip nome={cargo} cor={cargo === 'estrela' ? COMANDANTE : PILOTO} class={'tm-cargo-ic' + (novo ? ' novo' : '')} />
      <Jogador cor={cor} rosto={rosto} tam={b} />
    </div>
  );
}

/** seta amarela grossa (em pé: aponta para baixo; deitado: para a direita) */
function Flecha() {
  return (
    <svg class="tm-flecha" viewBox="0 0 40 40" aria-hidden="true">
      <path d="M6 14h16V5l14 15-14 15v-9H6Z" fill="#ffe066" stroke="#000" stroke-width="3" stroke-linejoin="round" />
    </svg>
  );
}

/** carta do jogo (creme) com o ícone Update ou Vírus; `queima` = cai na firewall, `entra` = sobe para o jogo */
function Carta({ virus, estado, atraso = 0 }: { virus?: boolean; estado?: 'queima' | 'entra' | 'escolhida'; atraso?: number }) {
  return (
    <span class={'tm-carta' + (estado ? ' ' + estado : '')} style={{ animationDelay: atraso + 's' }}>
      <span class="tm-carta-ic" style={{ color: virus ? VE : AZ }}>
        <Icone nome={virus ? 'virus' : 'update'} />
      </span>
    </span>
  );
}

/** firewall: muro de tijolos com chamas por cima (onde se queimam as cartas) */
function Firewall() {
  return (
    <svg class="tm-firewall" viewBox="0 0 120 70" aria-hidden="true" stroke="#000" stroke-width="3" stroke-linejoin="round">
      <g class="tm-chamas">
        <path d="M18 36c-6-10 2-16 0-28 10 6 14 16 12 28Z" fill="#ff9f1c" />
        <path d="M44 36c-8-12 4-20 2-34 12 8 16 22 12 34Z" fill="#ff9f1c" />
        <path d="M72 36c-6-12 4-18 2-30 12 8 14 20 10 30Z" fill="#ff9f1c" />
        <path d="M96 36c-5-9 2-15 1-24 9 6 12 15 9 24Z" fill="#ff9f1c" />
        <path d="M48 36c-3-7 3-11 2-18 6 5 8 12 5 18Z" fill="#ffe066" stroke-width="2" />
        <path d="M76 36c-3-6 2-10 2-16 6 5 7 11 4 16Z" fill="#ffe066" stroke-width="2" />
      </g>
      <defs>
        <linearGradient id="tm-fogo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffe066" />
          <stop offset="0.45" stop-color="#ff9f1c" />
          <stop offset="1" stop-color="#e8452c" />
        </linearGradient>
      </defs>
      <rect x="6" y="36" width="108" height="30" rx="3" fill="url(#tm-fogo)" />
      <path d="M6 51h108M30 36v15M58 36v15M86 36v15M18 51v15M44 51v15M72 51v15M100 51v15" fill="none" stroke-width="2.4" />
    </svg>
  );
}

/* 1. duas equipas secretas */
function Cena1() {
  return (
    <div class="tm-c1">
      <Grupo cor={AZ} rostos={['contente', 'normal', 'contente']} f={0.28} />
      <span class="tm-vs">contra</span>
      <Grupo cor={VE} rostos={['espreita', 'espiao']} f={0.28} />
    </div>
  );
}

/* 2. um Hacker é a IA Rebelde; ninguém sabe quem é */
function Cena2() {
  const b = useLado(0.25);
  const ia = useLado(0.42);
  return (
    <div class="tm-c2">
      <Jogador cor={CINZA} rosto="pensa" tam={b} />
      <div class="tm-ia">
        <span class="tm-ia-ic">
          <Icone nome="ia" />
        </span>
        <Jogador cor={IA} rosto="espiao" tam={ia} />
      </div>
      <div class="tm-c2-dir">
        <span class="tm-duvida">?</span>
        <Jogador cor={CINZA} rosto="pensa" tam={b} />
      </div>
    </div>
  );
}

/* 3. o Comandante escolhe o Piloto */
function Cena3() {
  return (
    <div class="tm-c3">
      <ComCargo cargo="estrela" rosto="pensa" f={0.3} />
      <Flecha />
      <ComCargo cargo="volante" rosto="contente" f={0.3} />
    </div>
  );
}

/* 4. todos votam: aceitam estes dois? (os votos ficam por cima de quem vota, longe dos cargos) */
const VOTOS: [Rosto, boolean][] = [
  ['contente', true],
  ['preocupado', false],
  ['normal', true],
  ['contente', true],
];
function Cena4() {
  const b = useLado(0.19);
  return (
    <div class="tm-c4">
      <div class="tm-par">
        <ComCargo cargo="estrela" rosto="normal" f={0.24} />
        <ComCargo cargo="volante" rosto="normal" f={0.24} />
      </div>
      <div class="tm-grupo">
        {VOTOS.map(([r, sim], k) => (
          <div key={k} class="tm-votante">
            <span class={'tm-voto ' + (sim ? 'sim' : 'nao')} style={{ animationDelay: 0.5 + k * 0.3 + 's' }}>
              {sim ? 'Sim' : 'Não'}
            </span>
            <Jogador cor={CINZA} rosto={r} tam={b} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* 5. o Comandante queima 1 das 3 cartas */
function Cena5() {
  return (
    <div class="tm-c5">
      <ComCargo cargo="estrela" rosto="silencio" f={0.3} />
      <div class="tm-mesa">
        <div class="tm-cartas">
          <Carta virus />
          <Carta estado="queima" atraso={0.2} />
          <Carta virus atraso={0.4} />
        </div>
        <Firewall />
      </div>
    </div>
  );
}

/* 6. o Piloto queima 1 das 2; a outra entra no jogo */
function Cena6() {
  return (
    <div class="tm-c5">
      <ComCargo cargo="volante" rosto="silencio" f={0.3} />
      <div class="tm-mesa">
        <div class="tm-cartas duas">
          <Carta virus estado="queima" />
          <Carta estado="entra" atraso={0.2} />
        </div>
        <Firewall />
      </div>
    </div>
  );
}

/* 7. Update ajuda a Tripulação, Vírus ajuda os Hackers (espelhado) */
function Cena7() {
  const b = useLado(0.34);
  return (
    <div class="tm-c7">
      <div class="tm-caso">
        <Carta estado="escolhida" />
        <Jogador cor={AZ} rosto="contente" tam={b} pose="contente" />
      </div>
      <div class="tm-caso">
        <Carta virus estado="escolhida" atraso={0.3} />
        <Jogador cor={VE} rosto="contente" tam={b} pose="contente" />
      </div>
    </div>
  );
}

/* 8. cada Vírus dá um poder; só o Comandante usa */
const PODERES: IconeNome[] = ['lupa', 'olho', 'megafone', 'foguete'];
function Cena8() {
  return (
    <div class="tm-c8">
      <ComCargo cargo="estrela" rosto="contente" f={0.34} />
      <div class="tm-poderes">
        {PODERES.map((p, k) => (
          <Chip key={p} nome={p} cor={PODER} class="tm-poder" atraso={0.3 + k * 0.3} />
        ))}
      </div>
    </div>
  );
}

/* 9. Investigar: vê a equipa de alguém (só ele vê) */
function Cena9() {
  const b = useLado(0.3);
  return (
    <div class="tm-c3">
      <ComCargo cargo="estrela" rosto="espreita" f={0.3} />
      <Chip nome="lupa" cor={PODER} class="tm-poder grande" />
      <div class="tm-alvo">
        <Seta dir="esq">Só ele vê!</Seta>
        <Jogador cor={VE} rosto="preocupado" tam={b} />
      </div>
    </div>
  );
}

/* 10. Espiar: vê as 3 cartas de cima do monte */
function Cena10() {
  return (
    <div class="tm-c3">
      <ComCargo cargo="estrela" rosto="espreita" f={0.3} />
      <Chip nome="olho" cor={PODER} class="tm-poder grande" />
      <div class="tm-cartas">
        <Carta virus atraso={0.4} />
        <Carta atraso={0.6} />
        <Carta virus atraso={0.8} />
      </div>
    </div>
  );
}

/* 11. Escolhe o próximo Comandante */
function Cena11() {
  return (
    <div class="tm-c3">
      <ComCargo cargo="estrela" rosto="contente" f={0.28} />
      <Chip nome="megafone" cor={PODER} class="tm-poder grande" />
      <ComCargo cargo="estrela" rosto="contente" f={0.28} novo />
    </div>
  );
}

/* 12. Ejetar: alguém sai do jogo; se for a IA, ganha a Tripulação */
function Cena12() {
  const b = useLado(0.3);
  return (
    <div class="tm-c12">
      <div class="tm-ejetado">
        <Jogador cor={IA} rosto="preocupado" tam={b} />
        <Chip nome="foguete" cor={PODER} class="tm-poder" />
      </div>
      <Grupo cor={AZ} rostos={['contente', 'contente']} f={0.28} />
    </div>
  );
}

/* 13. quem ganha */
function Cena13() {
  return (
    <div class="tm-c13">
      <span class="tm-trofeu">
        <IcoTrofeu />
      </span>
      <div class="tm-filas">
        <div class="tm-fila">
          <Chip nome="update" cor={AZ} class="tm-ponto" atraso={0.3} />
          <Grupo cor={AZ} rostos={['contente', 'contente']} f={0.2} />
        </div>
        <div class="tm-fila">
          <Chip nome="virus" cor={VE} class="tm-ponto" atraso={0.6} />
          <Grupo cor={VE} rostos={['espiao', 'espreita']} f={0.2} />
        </div>
      </div>
    </div>
  );
}

/** o nº de passos tem de bater com PASSOS_TUTORIAL.maquinas (src/core/sala.ts) */
const PASSOS: Passo[] = [
  {
    frase: <>Duas equipes secretas: <span class="tm-az">Tripulação</span> contra <span class="tm-ve">Hackers</span>!</>,
    voz: 'Duas equipes secretas: Tripulação contra Hackers!',
    cena: <Cena1 />,
  },
  { frase: <>Um Hacker é a <span class="tm-ia-nome">IA Rebelde</span>. Ninguém sabe quem é!</>, voz: 'Um Hacker é a IA Rebelde. Ninguém sabe quem é!', cena: <Cena2 /> },
  {
    frase: <>O Comandante <Chip nome="estrela" cor={COMANDANTE} /> escolhe o Piloto <Chip nome="volante" cor={PILOTO} /></>,
    voz: 'O Comandante escolhe o Piloto.',
    cena: <Cena3 />,
  },
  {
    frase: <><span class="tm-linha">Todos votam:</span><span class="tm-linha">aceitam estes dois?</span></>,
    voz: 'Todos votam: aceitam este Comandante e este Piloto? Sim ou Não. Se ganhar o Sim, eles mandam.',
    cena: <Cena4 />,
  },
  {
    frase: <>O Comandante <Chip nome="estrela" cor={COMANDANTE} /> queima 1 carta na firewall</>,
    voz: 'O Comandante recebe 3 cartas em segredo e queima 1 na firewall.',
    cena: <Cena5 />,
  },
  {
    frase: <>O Piloto <Chip nome="volante" cor={PILOTO} /> queima 1. A outra entra no jogo!</>,
    voz: 'O Piloto recebe as 2 que sobram, queima 1, e a outra entra no jogo.',
    cena: <Cena6 />,
  },
  {
    frase: (
      <>
        <span class="tm-linha"><Chip nome="update" cor={AZ} /> ajuda a <span class="tm-az">Tripulação</span>.</span>
        <span class="tm-linha"><Chip nome="virus" cor={VE} /> ajuda os <span class="tm-ve">Hackers</span>.</span>
      </>
    ),
    voz: 'Update ajuda a Tripulação. Vírus ajuda os Hackers.',
    cena: <Cena7 />,
  },
  {
    frase: <>Cada <Chip nome="virus" cor={VE} /> dá um poder. Só o Comandante <Chip nome="estrela" cor={COMANDANTE} /> usa!</>,
    voz: 'Cada Vírus que entra dá um poder. Só o Comandante usa.',
    cena: <Cena8 />,
  },
  { frase: <><Chip nome="lupa" cor={PODER} /> Investigar: vê a equipe de alguém</>, voz: 'Investigar: o Comandante vê a equipe de alguém. Só ele vê.', cena: <Cena9 /> },
  { frase: <><Chip nome="olho" cor={PODER} /> Espiar: vê as 3 próximas cartas</>, voz: 'Espiar: o Comandante vê as 3 próximas cartas.', cena: <Cena10 /> },
  { frase: <><Chip nome="megafone" cor={PODER} /> Escolhe o próximo Comandante</>, voz: 'O Comandante escolhe o próximo Comandante.', cena: <Cena11 /> },
  {
    frase: (
      <>
        <span class="tm-linha"><Chip nome="foguete" cor={PODER} /> Ejetar: alguém sai do jogo.</span>
        <span class="tm-linha">Era a <span class="tm-ia-nome">IA</span>? Ganha a <span class="tm-az">Tripulação</span>!</span>
      </>
    ),
    voz: 'Ejetar: alguém sai do jogo. Se for a IA, a Tripulação ganha!',
    cena: <Cena12 />,
  },
  {
    frase: (
      <>
        <span class="tm-linha">5 <Chip nome="update" cor={AZ} />: ganha a <span class="tm-az">Tripulação</span>.</span>
        <span class="tm-linha">6 <Chip nome="virus" cor={VE} />: ganham os <span class="tm-ve">Hackers</span>.</span>
      </>
    ),
    voz: 'Cinco Updates: ganha a Tripulação. Seis Vírus: ganham os Hackers.',
    cena: <Cena13 />,
  },
];

export function TutorialMaquinas(p: PropsTutorial) {
  return <Tutorial cenario="tm" passos={PASSOS} {...p} />;
}
