export interface AnimalResumo {
  id: number;
  nome: string;
  sexo?: string;
  dataNascimento?: string;
  porteAnimal?: string;
  especie?: string;
  urlFoto?: string | null;
}

export type StatusCompatibilidade =
  | 'BOM'
  | 'NEUTRO'
  | 'RUIM'
  | 'NAO_TESTADO'
  | 'DIFICIL'
  | 'NAO_RECOMENDADO';
