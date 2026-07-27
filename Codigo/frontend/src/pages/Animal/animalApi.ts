import { api } from '../../utils/api';

export interface AnimalResponse {
  id: number;
  nome: string;
  dataNascimento: string;
  sexo: string;
  especie: string;
  faseAnimal: string;
  porteAnimal: string;
  status: string;
  cor: string;
  peso: number;
  observacao: string;
  urlFoto?: string;
}

export interface AnimalComFotoResponse {
  animal: AnimalResponse;
  urlFoto: string | null;
}

export const listarAnimais = async (): Promise<AnimalComFotoResponse[]> => {
  const { data } = await api.get<AnimalComFotoResponse[]>('/animais');
  return data;
};

export const buscarAnimal = async (id: number): Promise<AnimalComFotoResponse> => {
  const { data } = await api.get<AnimalComFotoResponse>(`/animais/${id}/detalhes`);
  return data;
};

export const deletarAnimal = async (id: number): Promise<void> => {
  await api.delete(`/animais/${id}`);
};
