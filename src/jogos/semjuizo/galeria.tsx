import { useRef, useState } from 'preact/hooks';
import { t } from '../../core/i18n';
import { reduzirGaleria } from '../se-vira/imagens';
import { FotoProva } from './comuns';
import { Icone } from './icones';
import { BYTES_FOTO, MAX_BUSCA, MAX_FOTOS, type AcaoSemJuizo, type PrivadoSemJuizo } from './regras';

/** réu e acusador, enquanto o juiz escolhe o caso: até 3 provas suas (galeria ou net); as fotos vão só para o host */
export function MinhasProvas({ privado, jogar }: { privado: PrivadoSemJuizo; jogar: (a: Extract<AcaoSemJuizo, { id: string }>) => void }) {
  const ficheiro = useRef<HTMLInputElement>(null);
  const [busca, setBusca] = useState('');
  const [erro, setErro] = useState(false);
  const minhas = privado.mao;
  const cheio = minhas.length >= MAX_FOTOS;
  return (
    <div class="cartao" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <b>
        <Icone n="camara" cls="sj-ic-txt" />
        {t('sjMinhasProvas')} {minhas.length}/{MAX_FOTOS}
      </b>
      <p class="mini" style={{ margin: 0 }}>
        {t('sjGaleriaAviso')}
      </p>
      {minhas.length > 0 && (
        <div class="linha" style={{ flexWrap: 'wrap', gap: 8 }}>
          {minhas.map((p) => (
            <button key={p.id} class="chip" aria-label={t('svRemover')} onClick={() => jogar({ tipo: 'sj_prova', id: '', tirar: p.id })}>
              <FotoProva p={p} fotos={privado.fotos} /> ✕
            </button>
          ))}
        </div>
      )}
      {erro && <p class="mini">
          <Icone n="aviso" cls="sj-ic-txt" />
          {t('svSemImagem')}
        </p>}
      {!cheio && (
        <>
          <button class="botao" onClick={() => ficheiro.current?.click()}>
            + {t('svGaleria')}
          </button>
          <form
            class="linha"
            onSubmit={(e) => {
              e.preventDefault();
              if (busca.trim().length < 2) return;
              jogar({ tipo: 'sj_prova', id: '', busca });
              setBusca('');
            }}
          >
            <input class="cresce" maxLength={MAX_BUSCA} placeholder={t('sjBuscaNet')} value={busca} onInput={(e) => setBusca(e.currentTarget.value)} />
            <button class="botao sec" disabled={busca.trim().length < 2}>
              <Icone n="globo" cls="sj-ic-txt" />+
            </button>
          </form>
        </>
      )}
      <input
        ref={ficheiro}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const f = e.currentTarget.files?.[0];
          e.currentTarget.value = '';
          if (!f) return;
          const url = await reduzirGaleria(f, 800, BYTES_FOTO);
          setErro(!url);
          if (url) jogar({ tipo: 'sj_prova', id: '', foto: url });
        }}
      />
    </div>
  );
}
