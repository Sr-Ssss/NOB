import { useContext } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { Jogador, Tam, Tutorial, type Passo, type PropsTutorial } from '../../tutorial/Tutorial';
import { IcoTrofeu, type Rosto } from '../../tutorial/icones';
import { Balao, Estrela, Lapis, Voto } from './info';
import './tutorial.css';

/* todos contra todos: cada pessoa tem a sua cor; a história segue sempre a mesma pessoa, a roxa (cor do jogo) */
const RX = '#7f77dd';
const AM = '#e0a100';
const VD = '#1d9e75';
const CO = '#e8684a';
const CORES = [RX, AM, VD, CO];

/** tamanho de um boneco em fração do lado menor do palco */
function useLado(f: number) {
  const t = useContext(Tam);
  return Math.round(Math.min(t.w, t.h) * f);
}

/** ecrã deitado (TV)? */
function useDeitado() {
  const t = useContext(Tam);
  return t.w * 3 >= t.h * 4;
}

/** desenho do jogo sem moldura; na frase segue o tamanho do texto */
function Ic({ children, class: cls, atraso }: { children: ComponentChildren; class?: string; atraso?: number }) {
  return (
    <span class={'tpd-ic' + (cls ? ' ' + cls : '')} style={{ animationDelay: atraso !== undefined ? atraso + 's' : undefined }}>
      {children}
    </span>
  );
}

const TINTA = [RX, CO, VD, AM];

/** resposta escrita: nuvem branca (como os balões do jogo) com rabiscos coloridos; entra a saltar e balança, cada uma inclinada para o seu lado */
function Resp({ class: cls, k = 0, children }: { class?: string; k?: number; children?: ComponentChildren }) {
  return (
    <div class={'tpd-resp' + (cls ? ' ' + cls : '')} style={{ '--k': k, '--rot': (k % 2 ? 4 : -4) + 'deg' }}>
      <svg viewBox="3 6 98 72" aria-hidden="true">
        <path d="M22 62 Q6 58 12 42 Q10 22 32 22 Q42 8 60 16 Q82 10 86 30 Q98 44 84 58 Q80 72 60 68 Q44 76 34 66 Q26 68 22 62 Z" fill="#fff" stroke="#000" stroke-width="4" stroke-linejoin="round" />
        <path d="M26 38 q5 -6 10 0 t10 0 t10 0 t10 0 t10 0 M30 52 q5 -6 10 0 t10 0 t10 0" fill="none" stroke={TINTA[k % TINTA.length]} stroke-width="5" stroke-linecap="round" />
      </svg>
      {children}
    </div>
  );
}

/** celular desenhado com algo no ecrã */
function Cel({ children, class: cls }: { children: ComponentChildren; class?: string }) {
  return (
    <div class={'tpd-cel' + (cls ? ' ' + cls : '')}>
      <div class="tpd-cel-ecra">{children}</div>
    </div>
  );
}

/** a pessoa roxa muda de cara a meio da cena (uma vez) */
function Roxo({ antes, depois, f }: { antes: Rosto; depois: Rosto; f: number }) {
  const b = useLado(f);
  return (
    <div class="tpd-troca">
      <div class="tpd-antes">
        <Jogador cor={RX} rosto={antes} tam={b} />
      </div>
      <div class="tpd-depois">
        <Jogador cor={RX} rosto={depois} tam={b} />
      </div>
    </div>
  );
}

/* 1. todos contra todos: entram um a um */
function Cena1() {
  const b = useLado(useDeitado() ? 0.45 : 0.4);
  const ROSTOS: Rosto[] = ['contente', 'normal', 'contente', 'pensa'];
  return (
    <div class="tpd-c1">
      <div class="tpd-grupo">
        {ROSTOS.map((r, k) => (
          <div key={k} class="tpd-entra" style={{ animationDelay: 0.2 + k * 0.35 + 's' }}>
            <Jogador cor={CORES[k]} rosto={r} tam={b} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* 2. 3 perguntas iguais para todos: caem do céu e todos pensam */
function Cena2() {
  const b = useLado(useDeitado() ? 0.36 : 0.3);
  return (
    <div class="tpd-c2">
      <div class="tpd-fila">
        {[1, 2, 3].map((n, k) => (
          <Ic key={n} class="tpd-perg tpd-cai" atraso={0.2 + k * 0.35}>
            <Balao txt={String(n)} />
          </Ic>
        ))}
      </div>
      <div class="tpd-grupo">
        {[RX, AM, VD].map((c) => (
          <Jogador key={c} cor={c} rosto="pensa" tam={b} />
        ))}
      </div>
    </div>
  );
}

/* 3. a pessoa roxa escreve e ri-se da própria resposta */
function Cena3() {
  return (
    <div class="tpd-c3">
      <Roxo antes="pensa" depois="contente" f={useDeitado() ? 0.4 : 0.3} />
      <Cel>
        <div class="tpd-escreve">
          <Ic class="tpd-perg-p">
            <Balao txt="?" />
          </Ic>
          <div class="tpd-caixa">
            <span class="tpd-rabisco" />
            <span class="tpd-rabisco b" />
            <Ic class="tpd-lapis">
              <Lapis />
            </Ic>
          </div>
        </div>
      </Cel>
    </div>
  );
}

/** grelha de votos do celular: 4 respostas */
function Grelha({ children }: { children?: (k: number) => ComponentChildren }) {
  return (
    <div class="tpd-grelha">
      {[0, 1, 2, 3].map((k) => (
        <Resp key={k} k={k}>{children?.(k)}</Resp>
      ))}
    </div>
  );
}

/* 4. votar na mais engraçada: o visto cai numa */
function Cena4() {
  return (
    <div class="tpd-c5">
      <Cel>
        <Grelha>
          {(k) =>
            k === 1 && (
              <Ic class="tpd-voto tpd-surge" atraso={1}>
                <Voto />
              </Ic>
            )
          }
        </Grelha>
      </Cel>
    </div>
  );
}

/* 6. ninguém sabe quem escreveu: a roxa espreita, curiosa */
function Cena6() {
  return (
    <div class="tpd-c8">
      <div class="tpd-fila">
        {[0, 1, 2].map((k) => (
          <div key={k} class="tpd-anon">
            <Resp class="tpd-resp-m" k={k} />
            <span class="tpd-q" style={{ animationDelay: -k * 0.4 + 's' }}>
              ?
            </span>
          </div>
        ))}
      </div>
      <Jogador cor={RX} rosto="espreita" tam={useLado(useDeitado() ? 0.36 : 0.34)} />
    </div>
  );
}

/* 7. na TV: a da roxa ganhou (votos a chegar); a outra fica esbatida */
function Cena7() {
  const b = useLado(useDeitado() ? 0.3 : 0.22);
  const COL = [
    { autor: RX, votos: [AM, VD, CO], rosto: 'contente' as Rosto },
    { autor: AM, votos: [RX], rosto: 'preocupado' as Rosto },
  ];
  return (
    <div class="tpd-tv">
      <div class="tpd-tv-ecra">
        <Ic class="tpd-perg-tv">
          <Balao txt="?" />
        </Ic>
        <div class="tpd-fila">
          {COL.map((c, k) => (
            <div key={k} class={'tpd-res' + (k ? ' perdeu' : '')}>
              <Resp class="tpd-resp-m" k={k} />
              <div class="tpd-bolas">
                {c.votos.map((v, j) => (
                  <span key={j} class="tpd-bola tpd-voa" style={{ background: v, animationDelay: 0.6 + j * 0.45 + 's' }} />
                ))}
              </div>
              <div class="tpd-surge" style={{ animationDelay: '2.2s' }}>
                <Jogador cor={c.autor} rosto={c.rosto} tam={b} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* 8. mais votos, mais pontos; todos os votos = bónus (a roxa leva-o) */
function Cena8() {
  const b = useLado(useDeitado() ? 0.4 : 0.22);
  return (
    <div class="tpd-c10">
      {[
        { cor: AM, larg: 30 },
        { cor: RX, larg: 100, bonus: true },
      ].map((l, k) => (
        <div key={k} class="tpd-linha-p">
          <Jogador cor={l.cor} rosto={l.bonus ? 'contente' : 'normal'} tam={b} />
          <div class="tpd-barra">
            <span style={{ background: l.cor, width: l.larg + '%' }} />
          </div>
          <div class="tpd-extra">
            {l.bonus && (
              <span class="tpd-bonus tpd-surge">
                <Ic>
                  <Estrela />
                </Ic>
                +250
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

const CONFETES = ['#ffe066', RX, VD, CO, AM, '#fff', '#ffe066', RX, VD, CO, AM, '#fff', '#ffe066', RX];

/* 9. última rodada ×2; a roxa ganha (confetes uma vez) */
function Cena9() {
  return (
    <div class="tpd-c11">
      <Ic class="tpd-dobro tpd-surge" atraso={0.2}>
        <Balao txt="×2" />
      </Ic>
      <div class="tpd-ganha">
        <div class="tpd-confetes" aria-hidden="true">
          {CONFETES.map((c, k) => (
            <i key={k} style={{ background: c, left: 4 + k * 7 + '%', animationDelay: 1 + (k % 5) * 0.15 + 's', '--r': (k % 2 ? 1 : -1) * (120 + k * 20) + 'deg' }} />
          ))}
        </div>
        <span class="tpd-trofeu">
          <IcoTrofeu />
        </span>
        <div class="tpd-pula-feliz">
          <Jogador cor={RX} rosto="contente" tam={useLado(useDeitado() ? 0.45 : 0.36)} />
        </div>
      </div>
    </div>
  );
}

/** o nº de passos tem de bater com PASSOS_TUTORIAL.pensa (src/core/sala.ts) */
const PASSOS: Passo[] = [
  { frase: <>Todos vs todos!</>, voz: 'Todos contra todos! Cada um por si.', en: { frase: <>Everyone vs everyone!</>, voz: 'Everyone against everyone! Each one for themselves.' }, cena: <Cena1 /> },
  { frase: <>3 <Ic><Balao /></Ic> perguntas, iguais para todos!</>, voz: 'Cada rodada tem 3 perguntas, iguais para todos!', en: { frase: <>3 <Ic><Balao /></Ic> questions, the same for all!</>, voz: 'Each round has 3 questions, the same for everyone!' }, cena: <Cena2 /> },
  { frase: <>Escreva a resposta mais engraçada!</>, voz: 'Escreva no celular a resposta mais engraçada! Responda no seu ritmo: há um tempo só para as 3.', en: { frase: <>Write the funniest answer!</>, voz: 'Write the funniest answer on your phone! Answer at your own pace: there is one timer for all 3.' }, cena: <Cena3 /> },
  { frase: <>Vote na mais engraçada! <Ic><Voto /></Ic></>, voz: 'Vote na resposta mais engraçada! 1 voto por pergunta, e na sua não dá.', en: { frase: <>Vote for the funniest! <Ic><Voto /></Ic></>, voz: 'Vote for the funniest answer! 1 vote per question, and not for your own.' }, cena: <Cena4 /> },
  { frase: <>Ninguém sabe quem escreveu!</>, voz: 'Ninguém sabe quem escreveu, até o fim!', en: { frase: <>Nobody knows who wrote it!</>, voz: 'Nobody knows who wrote it, until the end!' }, cena: <Cena6 /> },
  { frase: <>Na TV: quem escreveu e os votos.</>, voz: 'Na TV aparece quem escreveu e quantos votos levou. Sem TV, aparece no celular.', en: { frase: <>On the TV: who wrote it and the votes.</>, voz: 'The TV shows who wrote it and how many votes it got. Without a TV, it shows on the phone.' }, cena: <Cena7 /> },
  { frase: <>Mais votos, mais <Ic><Estrela /></Ic> pontos!</>, voz: 'Mais votos, mais pontos! Quem leva todos os votos ganha bônus.', en: { frase: <>More votes, more <Ic><Estrela /></Ic> points!</>, voz: 'More votes, more points! Getting all the votes gives a bonus.' }, cena: <Cena8 /> },
  { frase: <>A última rodada vale o dobro!</>, voz: 'A última rodada vale o dobro! Ganha quem tiver mais pontos.', en: { frase: <>The last round is worth double!</>, voz: 'The last round is worth double! Whoever has the most points wins.' }, cena: <Cena9 /> },
];

export function TutorialPensaDores(p: PropsTutorial) {
  return <Tutorial cenario="tpd" passos={PASSOS} {...p} />;
}
