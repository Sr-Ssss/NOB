import { useEffect, useState } from 'preact/hooks';
import { Arte, type Camada } from './lapis';

/** forma do dado = tipo: ação quadrado, ataque estrela, defesa escudo; ícone = face */
const QUADRADO = 'M14 9Q50 6 87 9Q92 10 92 16Q94 50 91 86Q91 91 85 92Q50 94 14 91Q8 91 8 85Q6 50 9 14Q9 9 14 9Z';
/** 11/12: cada face com a sua cor (corpo cheio, ícone claro): andar verde, fazer algo laranja, habilidade roxo, coringa dourado;
 * ataque vermelho (fere = bordô), defesa azul, gema verde-água, coração rosa; vazio apagado */
const corpo = (cor: string): Camada => [QUADRADO, cor, 5];
const COR = { andar: '#62b84a', fazer: '#ff8a2a', habilidade: '#8f5cf0', coringa: '#f5b400', ataque: '#ef5b4c', fere: '#a9263a', defesa: '#3f7fd6', gema: '#2fb592', coracao: '#e8578a', vazioA: '#e3b9b1', vazioD: '#b9cbe6' };
/** dados fracos (da criatura ferida): a mesma cor da face, mais apagada, com o canto de cima-direita lascado e rachas */
const LASCADO = 'M14 9Q40 7 62 8L68 20L76 16L82 30L92 32Q94 50 91 86Q91 91 85 92Q50 94 14 91Q8 91 8 85Q6 50 9 14Q9 9 14 9Z';
const RACHAS: Camada = ['M76 16L70 34L80 42M14 91L22 82L18 74', undefined, 4];
const ferido = (cor: string): Camada[] => [[LASCADO, cor, 5], RACHAS];
const APAGADA = { ataque: '#c98a83', defesa: '#7f9cc4', gema: '#6fa898',vazioA: '#d6c3bf', vazioD: '#c3ccd9' };
const GEMA_ICONE: Camada[] = [['M36 30L64 30L78 47L50 78L22 47Z', '#e6fbf4', 6], ['M22 47L78 47', undefined, 4]];
const CORACAO: Camada = ['M50 78Q20 56 24 40Q28 28 40 31Q48 33 50 41Q52 33 60 31Q72 28 76 40Q80 56 50 78Z', '#ffe3ec', 6];
const VAZIO: Camada = ['M42 50a8 8 0 1 0 16 0a8 8 0 1 0 -16 0', '#fff', 3, '4 6'];

/** duas pegadas: a face Andar e o número de passos da carta (o mesmo símbolo) */
const pegadas = (cor: string): Camada[] => [['M22 72Q20 56 31 54Q42 56 40 72Q39 84 31 84Q23 84 22 72Z', cor, 4], ['M20.5 47a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0M27.5 45a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0M34.5 47a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0', cor, 3], ['M50 40Q48 24 59 22Q70 24 68 40Q67 52 59 52Q51 52 50 40Z', cor, 4], ['M48.5 15a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0M55.5 13a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0M62.5 15a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0', cor, 3]];
export const PEGADAS: Camada[] = pegadas('#9fd38c');
const ESPADA1: Camada[] = [['M70 24L72 38L48 64L36 53L59 26Z', '#fff', 5], ['M30 48L53 70M41 59L28 73', undefined, 7]];
const GOTA: Camada[] = [['M50 20Q72 46 72 60Q70 80 50 80Q30 80 28 60Q28 46 50 20Z', '#ff9a9a', 5], ['M56 40L44 56L56 62L46 74', '#fff', 4]];
const ESCUDO: Camada[] = [['M50 22Q63 29 76 30Q77 61 50 78Q23 61 24 30Q37 29 50 22Z', '#e8f2ff', 5], ['M36 49L47 60L65 38', undefined, 8]];

export const DADOS = {
  // duas pegadas: andar
  andar: [corpo(COR.andar), ...pegadas('#e8ffd9')],
  // um raiozinho
  fazerAlgo: [corpo(COR.fazer), ['M58 12L28 54L47 54L38 88L74 42L54 42L64 12Z', '#ffe066', 5]],
  // redemoinho
  habilidade: [corpo(COR.habilidade), ['M50 16Q84 16 84 50Q84 84 50 84Q16 84 16 50Q16 16 50 16Z', '#f1e8ff', 4], ['M51 50Q51 44 57 45Q64 47 62 56Q58 64 48 63Q36 61 37 48Q39 33 56 32Q74 33 76 52Q76 72 54 76Q32 78 24 62', undefined, 6]],
  // só a estrela
  coringa: [corpo(COR.coringa), ['M50 12L62 37L88 40L68 58L74 85L50 71L26 85L32 58L12 40L38 37Z', '#fff6c2', 5]],
  ataqueVazio: [corpo(COR.vazioA), VAZIO],
  ataque1: [corpo(COR.ataque), ...ESPADA1],
  ataque2: [corpo(COR.ataque), ['M28 24L26 36L56 66L65 57L40 26Z', '#fff', 5], ['M69 50L50 71M60 61L72 74', undefined, 6], ['M72 24L74 36L44 66L35 57L60 26Z', '#fff', 5], ['M31 50L50 71M40 61L28 74', undefined, 6]],
  // ferimento: gota com risco (fere o inimigo que sobreviver)
  ataqueFere: [corpo(COR.fere), ...GOTA],
  ataqueGema: [corpo(COR.gema), ...GEMA_ICONE],
  defesaVazio: [corpo(COR.vazioD), VAZIO],
  defesaGema: [corpo(COR.gema), ...GEMA_ICONE],
  // (já não sai: a defesa só bloqueia)
  defesaFere: [corpo(COR.fere), ...GOTA],
  defesa1: [corpo(COR.defesa), ...ESCUDO],
  // dados fracos: espada/escudo = 1 acerto/bloqueio; coração = cura 1 ferimento a quem sobreviver; gema = 1 gema ao dono
  feridaEspada: [...ferido(APAGADA.ataque), ['M66 26L70 38L46 66L36 57L60 30Z', '#fff', 5], ['M31 52L51 70M40 61L28 75', undefined, 6]],
  feridaCoracao: [...ferido(COR.coracao), CORACAO],
  feridaGema: [...ferido(APAGADA.gema), ...GEMA_ICONE],
  feridaVazio: [...ferido(APAGADA.vazioA), VAZIO],
  feridaDefEscudo: [...ferido(APAGADA.defesa), ['M50 28Q62 35 74 36Q75 63 50 78Q25 63 26 36Q38 35 50 28Z', '#e8f2ff', 6]],
  feridaDefCoracao: [...ferido(COR.coracao), CORACAO],
  feridaDefGema: [...ferido(APAGADA.gema), ...GEMA_ICONE],
  feridaDefVazio: [...ferido(APAGADA.vazioD), VAZIO],
} satisfies Record<string, Camada[]>;
export type FaceDado = keyof typeof DADOS;

export function Dado({ face, tam = 48 }: { face: FaceDado; tam?: number }) {
  return <Arte c={DADOS[face]} tam={tam} class={`dr-dado dr-dado-${face}`} />;
}

const GRUPOS: FaceDado[][] = [
  ['andar', 'fazerAlgo', 'habilidade', 'coringa'],
  ['ataqueVazio', 'ataque1', 'ataque2', 'ataqueFere', 'ataqueGema'],
  ['defesaVazio', 'defesa1', 'defesaFere', 'defesaGema'],
  ['feridaEspada', 'feridaCoracao', 'feridaGema', 'feridaVazio'],
  ['feridaDefEscudo', 'feridaDefCoracao', 'feridaDefGema', 'feridaDefVazio'],
];
const calmo = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Dado que "rola" quando aparece ou muda de face: abana e troca de face ao acaso ~0,5 s, depois pára no resultado.
 * `rolar={false}`: aparece logo parado (p. ex., a repetir uma batalha já acabada).
 */
export function DadoRola({ face, tam = 48, rolar = true }: { face: FaceDado; tam?: number; rolar?: boolean }) {
  const [mostra, setMostra] = useState(face);
  const [roda, setRoda] = useState(false);
  useEffect(() => {
    if (!rolar || calmo()) {
      setMostra(face);
      return;
    }
    const g = GRUPOS.find((x) => x.includes(face)) ?? [face];
    let k = 0;
    setRoda(true);
    const t = setInterval(() => {
      k++;
      if (k >= 8) {
        clearInterval(t);
        setMostra(face);
        setRoda(false);
      } else setMostra(g[Math.floor(Math.random() * g.length)]);
    }, 65);
    return () => clearInterval(t);
  }, [face]);
  return (
    <span class={'dr-rola' + (roda ? ' a-rodar' : '')}>
      <Dado face={mostra} tam={tam} />
    </span>
  );
}
