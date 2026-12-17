import { useState } from 'preact/hooks';
import type { AcaoSala } from '../../core/sala';
import { t } from '../../core/i18n';
import { Temporizador } from '../../ui/comuns';
import { CabecalhoJogo } from '../../ui/cabecalhoJogo';
import { infoSemJuizo } from './info';
import { nomeDe } from '../5050/tv';
import { Carimbo, Circ, FimJulgamento, FolhaCaso, FotoProva, Fr, Letra, ProvaGrande, REACOES, Saco, Selo, Votos, ladoAgora, narrar, type Frase, type PropsSemJuizo } from './comuns';
import { Martelo } from './desenhos';
import { Icone, type NomeIcone } from './icones';
import { MinhasProvas } from './galeria';
import { MAX_CASO, ladoDe, objecoesPorGastar, podeInterromper, MAO, type AcaoSemJuizo, type Lado, type PrivadoSemJuizo } from './regras';
import { olhoFase } from '../../ui/olhoSegredo';
import { BotaoMudar } from '../../ui/mudar';
import { useEnviarNoFim } from '../../ui/enviarNoFim';
import { fotoPara } from '../se-vira/imagens';

type Jogar = (a: Extract<AcaoSemJuizo, { id: string }>) => void;
type P = PropsSemJuizo & { privado: PrivadoSemJuizo; jogar: Jogar; eu: string };

/** o juiz aprova, troca ou escreve o caso */
function Caso({ sala, v, jogar }: P) {
  const [escrever, setEscrever] = useState<string | null>(null);
  if (escrever !== null)
    return (
      <>
        <input class="sj-escrever" maxLength={MAX_CASO} value={escrever} placeholder={t('sjEscrevaCaso')} onInput={(e) => setEscrever((e.target as HTMLInputElement).value)} />
        <button class="botao grande" disabled={escrever.trim().length < 3} onClick={() => jogar({ tipo: 'sj_caso', id: '', texto: escrever })}>
          {t('sjUsar')}
        </button>
      </>
    );
  return (
    <>
      <FolhaCaso sala={sala} caso={v.caso} />
      <button class="botao grande" onClick={() => jogar({ tipo: 'sj_caso', id: '' })}>
        <Icone n="ok" cls="sj-ic-txt" />
        {t('sjAprovar')}
      </button>
      <div class="sj-acoes">
        <button class="botao sec" onClick={() => jogar({ tipo: 'sj_caso', id: '', trocar: true })}>
          <Icone n="trocar" cls="sj-ic-txt" />
          {t('sjTrocar')}
        </button>
        <button class="botao sec" onClick={() => setEscrever('')}>
          <Icone n="lapis" cls="sj-ic-txt" />
          {t('sjEscrever')}
        </button>
      </div>
    </>
  );
}

/** mão de provas: a escolhida aparece em grande por cima (as miniaturas são pequenas) e fica marcada com ✓ */
function MaoProvas({ provas, fotos, sel, escolher }: { provas: PrivadoSemJuizo['mao']; fotos: Record<string, string>; sel: string | null; escolher: (id: string) => void }) {
  const vista = provas.find((p) => p.id === sel);
  return (
    <>
      {vista && (
        <div class="sj-ver">
          <FotoProva p={vista} fotos={fotos} />
        </div>
      )}
      <div class={'sj-mao' + (vista ? ' com-sel' : '')}>
        {provas.map((p) => (
          <button key={p.id} class={'sj-carta' + (sel === p.id ? ' on' : '')} aria-pressed={sel === p.id} onClick={() => escolher(p.id)}>
            <FotoProva p={p} fotos={fotos} />
          </button>
        ))}
      </div>
    </>
  );
}

/** o meu lado escolhe a prova e a ligação */
function Escolher({ v, agora, privado, jogar, lado }: P & { lado: Lado }) {
  const [prova, setProva] = useState<string | null>(null);
  const [liga, setLiga] = useState<number | null>(null);
  const precisaLiga = v.mesa.length > 0;
  // vai com a imagem da net que este telemóvel mostra (os outros ecrãs pesquisam à parte e podiam ver outra)
  const mostrar = (l: number | null) => {
    const p = privado.mao.find((x) => x.id === prova);
    if (!p) return;
    if (p.foto) return jogar({ tipo: 'sj_jogar', id: '', prova: p.id, liga: l });
    // a imagem já está em cache se aparece na mão; pesquisa pendurada não atrasa o envio
    const espera = new Promise<null>((ok) => setTimeout(() => ok(null), 800));
    void Promise.race([fotoPara(p.busca, p.id), espera]).then((r) => jogar({ tipo: 'sj_jogar', id: '', prova: p.id, liga: l, ...(r ? { url: r.url } : {}) }));
  };
  // bug 09/12: tocar na prova e o tempo acabar = ia uma à sorte; agora entrega a escolhida (sem ligação: à sorte)
  useEnviarNoFim(v.terminaEm, v.restante, agora, () => mostrar(liga));
  return (
    <>
      <MaoProvas provas={privado.mao} fotos={privado.fotos} sel={prova} escolher={setProva} />
      {precisaLiga && (
        <>
          <p class="centro">
            <b>
              <Icone n="elo" cls="sj-ic-txt" />
              {t('sjLigar')}
            </b>
          </p>
          <div class="sj-ligas">
            {v.mesa.map((m, i) => (
              <Saco key={i} p={m.prova} n={i + 1} lado={m.lado} fotos={privado.fotos} riscada={m.riscada} on={liga === i} tocar={() => setLiga(i)} />
            ))}
          </div>
        </>
      )}
      <button class={'botao grande sj-mostrar ' + lado} disabled={!prova || (precisaLiga && liga === null)} onClick={() => mostrar(liga)}>
        <Icone n="tv" cls="sj-ic-txt" />
        {t('sjJogar')}
      </button>
    </>
  );
}

/** jurado: dá provas aos dois lados */
function Dar({ sala, v, privado, jogar }: P) {
  const [prova, setProva] = useState<string | null>(null);
  const d = privado.dadas;
  const dar = (lado: Lado) => {
    const cheio = !d || d[lado] >= privado.quota || (privado.maos?.[lado] ?? 0) >= MAO;
    return (
      <button class={'sj-acao ' + (lado === 'acusador' ? 'culpado' : 'inocente')} disabled={!prova || cheio} onClick={() => { if (prova) { jogar({ tipo: 'sj_dar', id: '', prova, lado }); setProva(null); } }}>
        {nomeDe(sala, lado === 'reu' ? v.reu : v.acusador)}
        <small>
          {d?.[lado] ?? 0}/{privado.quota}
        </small>
      </button>
    );
  };
  return (
    <>
      <p class="centro">
        <b>{t('sjDar')}</b>
      </p>
      <MaoProvas provas={privado.oferta} fotos={privado.fotos} sel={prova} escolher={setProva} />
      <div class="sj-acoes">
        {dar('acusador')}
        {dar('reu')}
      </div>
    </>
  );
}

/** durante as explicações: objeção (contra o outro) e testemunha */
function Interromper({ v, jogar, lado }: P & { lado: Lado }) {
  const obj = objecoesPorGastar(v, lado);
  return (
    <div class="sj-acoes">
      {ladoAgora(v) !== lado && (
      <button class="sj-acao grande" disabled={!podeInterromper(v, lado, 'objecao')} onClick={() => jogar({ tipo: 'sj_objecao', id: '' })}>
        <Icone n="mao" />
        {t('sjObjecao')}
        <small>{obj ? Array.from({ length: obj }, (_, i) => <Icone key={i} n="mao" />) : '—'}</small>
      </button>
      )}
      <button class="sj-acao grande" disabled={!podeInterromper(v, lado, 'testemunha')} onClick={() => jogar({ tipo: 'sj_testemunha', id: '' })}>
        <Icone n="galinha" />
        {t('sjTestemunha')}
      </button>
    </div>
  );
}

/** júri: reações enquanto alguém fala */
function Reagir({ jogar }: P) {
  return (
    <div class="sj-reagir">
      {REACOES.map((r, i) => (
        <button key={r} aria-label={r} onClick={() => jogar({ tipo: 'sj_reagir', id: '', r: i })}>
          <Icone n={r} />
        </button>
      ))}
    </div>
  );
}

/** culpado / inocente (júri; juiz no desempate) */
function Votar({ sala, v, agora, privado, jogar }: P) {
  // enquanto falta alguém votar: "Voltar e mudar" (src/ui/mudar.tsx); votar de novo substitui
  const [mudar, setMudar] = useState(false);
  if (privado.voto !== null && !mudar)
    return (
      <>
        <Selo>
          <span>
            <Icone n="ok" cls="sj-ic-txt" />
            {t('sjVotou')}
          </span>
        </Selo>
        <BotaoMudar terminaEm={v.terminaEm} restante={v.restante} agora={agora()} aoMudar={() => setMudar(true)} />
      </>
    );
  // desempate: o juiz vê quem do júri votou em cada lado (boneco + nome por baixo do botão) e quantos votos tem cada um
  const votosJuri = privado.votosJuri && Object.keys(privado.votosJuri).length > 0 ? Object.entries(privado.votosJuri) : null;
  const opcao = (sim: boolean) => {
    const quem = votosJuri?.filter(([, s]) => s === sim).map(([id]) => id) ?? [];
    const botao = (
      <button
        class={'sj-acao grande ' + (sim ? 'culpado' : 'inocente') + (privado.voto === sim ? ' escolhida' : '')}
        onClick={() => {
          if (privado.voto !== sim) jogar({ tipo: 'sj_votar', id: '', sim });
          setMudar(false);
        }}
      >
        <Martelo tam={72} cor={sim ? '#a82423' : '#1d4fb0'} />
        {t(sim ? 'sjCulpado' : 'sjInocente')}
      </button>
    );
    if (!votosJuri) return botao;
    return (
      <div class={'sj-lado-voto ' + (sim ? 'culpado' : 'inocente')}>
        {botao}
        <b class="sj-conta">{t(quem.length === 1 ? 'sjUmVoto' : 'sjNVotos', { n: quem.length })}</b>
        {quem.map((id) => (
          <span key={id} class="sj-quem">
            <Circ sala={sala} id={id} tam={40} />
            {nomeDe(sala, id)}
          </span>
        ))}
      </div>
    );
  };
  return (
    <>
      {votosJuri && (
        <p class="sj-sub">
          <Icone n="cadeado" cls="sj-ic-txt" />
          {t('sjVotosJuri')}
        </p>
      )}
      <div class={'sj-acoes' + (votosJuri ? ' sj-acoes-cima' : '')}>
        {opcao(true)}
        {opcao(false)}
      </div>
    </>
  );
}

const VAZIO: PrivadoSemJuizo = { mao: [], oferta: [], dadas: null, maos: null, quota: 1, voto: null, votosJuri: null, fotos: {} };

export function TelemovelSemJuizo({ sala, v, agora, eu, enviar, privado: pr }: PropsSemJuizo & { eu: string; enviar: (a: AcaoSala) => void; privado: PrivadoSemJuizo | null }) {
  const privado = pr ?? VAZIO;
  const jogar: Jogar = (acao) => enviar({ tipo: 'jogo', acao });
  const props: P = { sala, v, agora, privado, jogar, eu };
  const semTv = !!sala.semTv;
  const f = v.fase;
  const lado = ladoDe(v, eu);
  const juiz = eu === v.juiz;
  const jurado = v.juri.includes(eu);
  const papel = lado ?? (juiz ? 'juiz' : jurado ? 'juri' : 'assiste');
  const vez = ladoAgora(v);
  const fala = ['explicar', 'objecao', 'objecao_res', 'testemunha'].includes(f);
  const ultima = f.startsWith('objecao') && v.objecao ? v.objecao.i : v.mesa.length - 1;
  const chave = `${f}:${v.mesa.length}`;
  const titulo: Frase = {
    ic: ({ acusador: 'dedo', reu: 'algemas', juiz: 'balanca', juri: 'olho', assiste: undefined } as const satisfies Record<string, NomeIcone | undefined>)[papel],
    txt: t(({ acusador: 'sjPapelAcusador', reu: 'sjPapelReu', juiz: 'sjPapelJuiz', juri: 'sjPapelJuri', assiste: 'sjAssiste' } as const)[papel]),
  };

  // o que este telemóvel mostra no meio
  let meio;
  let frase = narrar(sala, v);
  if (f === 'caso')
    meio = juiz ? (
      <Caso key={v.caso.id} {...props} />
    ) : (
      <>
        <FolhaCaso sala={sala} caso={v.caso} />
        {lado && <MinhasProvas privado={privado} jogar={jogar} />}
      </>
    );
  else if (f === 'provas') meio = jurado && privado.oferta.length > 0 && !v.feitos.includes(eu) ? <Dar {...props} /> : <Selo />;
  else if (f === 'escolher' && lado === vez) {
    frase = { txt: t('sjEscolha') };
    meio = <Escolher key={chave} {...props} lado={lado} />;
  } else if (f === 'objecao' && juiz) {
    frase = { ic: 'martelo', txt: t('sjDecida', { nome: nomeDe(sala, v.objecao?.quem === 'reu' ? v.reu : v.acusador) }) };
    meio = (
      <>
        <ProvaGrande v={v} i={ultima} fotos={privado.fotos} />
        <div class="sj-acoes">
          <button class="sj-acao grande" onClick={() => jogar({ tipo: 'sj_decidir', id: '', aceite: true })}>
            <Icone n="ok" />
            {t('sjAceite')}
          </button>
          <button class="sj-acao grande" onClick={() => jogar({ tipo: 'sj_decidir', id: '', aceite: false })}>
            <Icone n="nao" />
            {t('sjRecusada')}
          </button>
        </div>
      </>
    );
  } else if (f === 'testemunha' && v.testemunha?.id === eu) {
    frase = { ic: 'galinha', txt: t('sjTestemunhaDica', { nome: nomeDe(sala, v.testemunha.quem === 'reu' ? v.reu : v.acusador) }) };
    meio = <Selo />;
  } else if (fala) {
    if (f === 'explicar' && lado === vez) frase = { ic: 'fala', txt: t('sjExplique') };
    const prova = (semTv || lado === vez || juiz) && v.mesa[ultima] ? <ProvaGrande v={v} i={ultima} fotos={privado.fotos} /> : null;
    meio = (
      <>
        {prova}
        {lado && f === 'explicar' && <Interromper key={chave} {...props} lado={lado} />}
        {jurado && <Reagir {...props} />}
        {!prova && !lado && !jurado && <Selo />}
      </>
    );
  } else if ((f === 'juri' && (jurado || v.audiencia.includes(eu))) || (f === 'desempate' && juiz)) {
    if (f === 'desempate') frase = { ic: 'balanca', txt: t('sjDesempateTel') };
    meio = <Votar {...props} />;
  } else if (f === 'revelar' && v.resultado) {
    meio = (
      <>
        <Carimbo culpado={v.resultado.culpado} />
        {semTv && <Votos sala={sala} v={v} tam={44} />}
        {lado && <Letra cls="sj-papel">+{v.resultado.pontos[lado]}</Letra>}
      </>
    );
  } else if (f === 'fim') {
    meio = (
      <>
        <FimJulgamento sala={sala} v={v} tel />
        {sala.vipId === eu && (
          <div class="linha">
            <button class="botao cresce" onClick={() => enviar({ tipo: 'outra_vez', id: '' })}>
              {t('jogarOutraVez')}
            </button>
            <button class="botao sec" onClick={() => enviar({ tipo: 'menu', id: '' })}>
              {t('menu')}
            </button>
          </div>
        )}
      </>
    );
  } else meio = semTv && v.mesa.length ? <ProvaGrande v={v} i={v.mesa.length - 1} fotos={privado.fotos} /> : <Selo />;

  return (
    <div class={'pag tel-semjuizo papel-' + papel}>
      <CabecalhoJogo
        sala={sala}
        eu={eu}
        enviar={enviar}
        info={infoSemJuizo}
        segredo={olhoFase(v.fase, ['provas', 'escolher', 'objecao', 'juri', 'desempate'], ['caso', 'explicar', 'objecao_res', 'testemunha', 'revelar'])}
        tempo={f !== 'fim' && <Temporizador terminaEm={v.terminaEm} restante={v.restante} agora={agora} />}
        linha={<span>{t('sjNome')}</span>}
        pausa={v.restante !== null}
      />
      {f !== 'fim' && (
        <Letra cls="sj-papel">
          <Fr f={titulo} />
        </Letra>
      )}
      {f !== 'fim' && frase.txt && (
        <p class="sj-sub">
          <Fr f={frase} />
        </p>
      )}
      {f === 'caso' && !juiz && <p class="sj-sub">{t('sjAcusa', { a: nomeDe(sala, v.acusador), r: nomeDe(sala, v.reu) })}</p>}
      {meio}
    </div>
  );
}
