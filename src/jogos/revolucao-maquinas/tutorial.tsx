import { useContext } from 'preact/hooks';
import { Jogador, Tam, Tutorial, type Passo, type PropsTutorial } from '../../tutorial/Tutorial';
import { IcoTrofeu, type Rosto } from '../../tutorial/icones';
import { Icone, type IconeNome } from './icones';
import './tutorial.css';

/* cores iguais às do jogo: Tripulação azul, Hacker vermelho, IA roxa */
const AZ = '#4fb0ff';
const VE = '#ff5a48';
const IA = '#c07cff';
const CINZA = '#9aa3b5';
/* cargos como no jogo: Comandante coral, Piloto creme */
const COMANDANTE = '#ff8a5c';
const PILOTO = '#ffe7b0';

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

/** ícone do jogo numa pastilha escura (holograma); serve na frase e na cena */
function Chip({ nome, cor, class: cls, atraso }: { nome: IconeNome; cor: string; class?: string; atraso?: number }) {
  return (
    <span class={'tm-chip' + (cls ? ' ' + cls : '')} style={{ color: cor, animationDelay: atraso !== undefined ? atraso + 's' : undefined }}>
      <Icone nome={nome} />
    </span>
  );
}

/** pessoa com o cargo (estrela/volante) por cima da cabeça */
function ComCargo({ cargo, rosto, f }: { cargo: 'estrela' | 'volante'; rosto: Rosto; f: number }) {
  const b = useLado(f);
  return (
    <div class="tm-cargo">
      <Chip nome={cargo} cor={cargo === 'estrela' ? COMANDANTE : PILOTO} class="tm-cargo-ic" />
      <Jogador cor={CINZA} rosto={rosto} tam={b} />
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

/* 4. todos votam Sim ou Não */
const VOTOS: [Rosto, boolean][] = [
  ['contente', true],
  ['preocupado', false],
  ['normal', true],
  ['pensa', false],
];
function Cena4() {
  const b = useLado(0.2);
  return (
    <div class="tm-c4">
      <div class="tm-botoes">
        <span class="tm-botao sim">Sim</span>
        <span class="tm-botao nao">Não</span>
      </div>
      <div class="tm-grupo">
        {VOTOS.map(([r, sim], k) => (
          <div key={k} class="tm-votante">
            <span class={'tm-voto ' + (sim ? 'sim' : 'nao')} style={{ animationDelay: 0.4 + k * 0.25 + 's' }}>
              {sim ? 'Sim' : 'Não'}
            </span>
            <Jogador cor={CINZA} rosto={r} tam={b} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** carta do jogo (creme) com o ícone Update ou Vírus */
function Carta({ virus, estado, atraso = 0 }: { virus?: boolean; estado?: 'fora' | 'escolhida'; atraso?: number }) {
  return (
    <span class={'tm-carta' + (estado ? ' ' + estado : '')} style={{ animationDelay: atraso + 's' }}>
      <span class="tm-carta-ic" style={{ color: virus ? VE : AZ }}>
        <Icone nome={virus ? 'virus' : 'update'} />
      </span>
    </span>
  );
}

/* 5. Comandante descarta 1 de 3, Piloto escolhe 1 de 2, em segredo */
function Cena5() {
  return (
    <div class="tm-c5">
      <Chip nome="cadeado" cor="#ffe066" class="tm-segredo" />
      <div class="tm-c5-par">
        <div class="tm-sessao">
          <ComCargo cargo="estrela" rosto="silencio" f={0.24} />
          <div class="tm-cartas">
            <Carta virus />
            <Carta estado="fora" atraso={0.2} />
            <Carta virus atraso={0.4} />
          </div>
        </div>
        <div class="tm-sessao">
          <ComCargo cargo="volante" rosto="silencio" f={0.24} />
          <div class="tm-cartas">
            <Carta virus atraso={0.6} />
            <Carta estado="escolhida" atraso={0.8} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* 6. Update ajuda a Tripulação, Vírus ajuda os Hackers (espelhado) */
function Cena6() {
  const b = useLado(0.34);
  return (
    <div class="tm-c6">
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

/* 7. cada Vírus dá um poder ao Comandante */
const PODERES: IconeNome[] = ['lupa', 'olho', 'megafone', 'foguete'];
function Cena7() {
  return (
    <div class="tm-c7">
      <ComCargo cargo="estrela" rosto="contente" f={0.34} />
      <div class="tm-poderes">
        {PODERES.map((p, k) => (
          <Chip key={p} nome={p} cor="#5fd3e0" class={'tm-poder' + (p === 'foguete' ? ' voa' : '')} atraso={0.3 + k * 0.3} />
        ))}
      </div>
    </div>
  );
}

/* 8. quem ganha */
function Cena8() {
  return (
    <div class="tm-c8">
      <span class="tm-trofeu">
        <IcoTrofeu />
      </span>
      <div class="tm-filas">
        <div class="tm-fila">
          {[0, 1, 2, 3, 4].map((k) => (
            <Chip key={k} nome="update" cor={AZ} class="tm-ponto" atraso={0.3 + k * 0.12} />
          ))}
        </div>
        <div class="tm-fila">
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <Chip key={k} nome="virus" cor={VE} class="tm-ponto" atraso={0.9 + k * 0.12} />
          ))}
        </div>
      </div>
    </div>
  );
}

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
  { frase: 'Todos votam: Sim ou Não', voz: 'Todos votam: Sim ou Não.', cena: <Cena4 /> },
  { frase: 'Eles escolhem uma carta em segredo', voz: 'O Comandante e o Piloto escolhem uma carta em segredo.', cena: <Cena5 /> },
  {
    frase: (
      <>
        <span class="tm-linha"><Chip nome="update" cor={AZ} /> ajuda a <span class="tm-az">Tripulação</span>.</span>
        <span class="tm-linha"><Chip nome="virus" cor={VE} /> ajuda os <span class="tm-ve">Hackers</span>.</span>
      </>
    ),
    voz: 'Update ajuda a Tripulação. Vírus ajuda os Hackers.',
    cena: <Cena6 />,
  },
  { frase: <>Cada <Chip nome="virus" cor={VE} /> dá um poder ao Comandante</>, voz: 'Cada Vírus dá um poder ao Comandante.', cena: <Cena7 /> },
  {
    frase: (
      <>
        <span class="tm-linha">5 <Chip nome="update" cor={AZ} />: ganha a <span class="tm-az">Tripulação</span>.</span>
        <span class="tm-linha">6 <Chip nome="virus" cor={VE} />: ganham os <span class="tm-ve">Hackers</span>.</span>
      </>
    ),
    voz: 'Cinco Updates: ganha a Tripulação. Seis Vírus: ganham os Hackers.',
    cena: <Cena8 />,
  },
];

export function TutorialMaquinas(p: PropsTutorial) {
  return <Tutorial cenario="tm" passos={PASSOS} {...p} />;
}
