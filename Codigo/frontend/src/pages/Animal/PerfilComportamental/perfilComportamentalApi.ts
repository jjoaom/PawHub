import { api } from '../../../utils/api';
import type { AnimalResumo } from '../../../types';
import type { ValoresPerfilComportamental } from './FormularioPerfilComportamental';

interface AnimalComFotoResposta {
  animal: AnimalResumo;
  urlFoto: string | null;
}

interface PerfilComportamentalApiResposta extends Omit<ValoresPerfilComportamental, 'idAnimal'> {
  id?: number;
  idAnimal: number;
}

export const normalizarAnimais = (dados: Array<AnimalResumo | AnimalComFotoResposta>) =>
  dados.map((item) => {
    if ('animal' in item) {
      return {
        ...item.animal,
        urlFoto: item.urlFoto,
      };
    }
    return item;
  });

export const buscarAnimaisPerfilComportamental = async () => {
  const { data: dados } = await api.get<Array<AnimalResumo | AnimalComFotoResposta>>('/animais');
  return normalizarAnimais(dados);
};

const normalizarPerfil = (perfil: PerfilComportamentalApiResposta): ValoresPerfilComportamental => ({
  ...perfil,
  idAnimal: String(perfil.idAnimal),
  dicaOng: perfil.dicaOng ?? '',
  gostaDe: perfil.gostaDe ?? [],
  naoGostaDe: perfil.naoGostaDe ?? [],
  socializacao: {
    pessoas: {
      status: perfil.socializacao?.pessoas?.status ?? 'NAO_TESTADO',
      descricao: perfil.socializacao?.pessoas?.descricao ?? '',
    },
    criancas: {
      status: perfil.socializacao?.criancas?.status ?? 'NAO_TESTADO',
      descricao: perfil.socializacao?.criancas?.descricao ?? '',
    },
    caes: {
      status: perfil.socializacao?.caes?.status ?? 'NAO_TESTADO',
      descricao: perfil.socializacao?.caes?.descricao ?? '',
    },
    gatos: {
      status: perfil.socializacao?.gatos?.status ?? 'NAO_TESTADO',
      descricao: perfil.socializacao?.gatos?.descricao ?? '',
    },
  },
  comportamentoGeral: {
    energia: perfil.comportamentoGeral?.energia ?? '',
    vocalizacao: perfil.comportamentoGeral?.vocalizacao ?? '',
    passeios: perfil.comportamentoGeral?.passeios ?? '',
  },
});

const montarPayload = (valores: ValoresPerfilComportamental) => ({
  idAnimal: Number(valores.idAnimal),
  personalidade: valores.personalidade.trim(),
  dicaOng: valores.dicaOng.trim(),
  socializacao: valores.socializacao,
  comportamentoGeral: valores.comportamentoGeral,
  gostaDe: valores.gostaDe,
  naoGostaDe: valores.naoGostaDe,
});

export const buscarPerfilComportamentalPorAnimal = async (idAnimal: string) => {
  const { data: dados } = await api.get<PerfilComportamentalApiResposta>(`/perfis-comportamentais/animal/${idAnimal}`);
  return normalizarPerfil(dados);
};

export const criarPerfilComportamental = async (valores: ValoresPerfilComportamental) => {
  const { data: dados } = await api.post<PerfilComportamentalApiResposta>('/perfis-comportamentais', montarPayload(valores));
  return normalizarPerfil(dados);
};

export const atualizarPerfilComportamentalPorAnimal = async (
  idAnimal: string,
  valores: ValoresPerfilComportamental,
) => {
  const { data: dados } = await api.put<PerfilComportamentalApiResposta>(
    `/perfis-comportamentais/animal/${idAnimal}`,
    montarPayload({ ...valores, idAnimal }),
  );
  return normalizarPerfil(dados);
};

// Substituída: não expõe URL direta, busca via api com token
export const buscarFotoAnimal = async (urlFoto: string): Promise<string> => {
  const { data: blob } = await api.get<Blob>(urlFoto, { responseType: 'blob' });
  return URL.createObjectURL(blob);
};

