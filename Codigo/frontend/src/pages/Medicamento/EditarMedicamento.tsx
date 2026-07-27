import React, { useEffect, useState, useRef } from 'react';
import {
  IonButton,
  IonIcon,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonSpinner,
  IonToast,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonCardContent,
  IonText,
  IonChip,
  IonLabel,
} from '@ionic/react';
import {
  timeOutline,
  calendarOutline,
  cubeOutline,
  medkitOutline,
  informationCircleOutline,
  pawOutline,
  closeCircle,
} from 'ionicons/icons';
import { useHistory, useParams } from 'react-router-dom';
import { api } from '../../utils/api';
import DatePickerModal from '../../components/DatePickerModal';
import { formatDateBR } from '../../utils/dateUtils';

// ── Constantes ────────────────────────────────────────────────────────────────

const FORMAS_FARMACEUTICAS = [
  { label: 'Comprimido', value: 'COMPRIMIDO' },
  { label: 'Cápsula',    value: 'CAPSULA'    },
  { label: 'Gotas',      value: 'GOTAS'      },
  { label: 'Injetável',  value: 'INJETAVEL'  },
  { label: 'Pomada',     value: 'POMADA'     },
];

// ── Tipos ─────────────────────────────────────────────────────────────────────

import type { AnimalResumo } from '../../types';

interface AnimalResponse {
  id: number;
  nome: string;
  especie: string;
  faseAnimal: string;
  status: string;
}

interface AnimalComFotoResponse {
  animal: AnimalResponse;
  urlFoto: string | null;
}

interface MedicamentoForm {
  nome: string;
  dose: string;
  observacao: string;
  quantidadeEstoque: string;
  formaFarmaceutica: string;
  horarioInicial: string;
  intervaloHoras: string;
  dataInicial: string;
  dataFinal: string;
  dataAplicacao: string;
  horaAplicacao: string;
}

interface MedicamentoResponse {
  id: number;
  nome: string;
  dose: string;
  observacao: string;
  quantidadeEstoque: number;
  formaFarmaceutica: string;
  horarioInicial: string;
  intervaloHoras: number;
  dataInicial: string;
  dataFinal: string;
  doseUnica?: boolean;
  animais: AnimalResumo[];
}

type Erros = Partial<Record<keyof MedicamentoForm, string>>;

const responseToForm = (dto: MedicamentoResponse): MedicamentoForm => ({
  nome:              dto.nome               ?? '',
  dose:              dto.dose               ?? '',
  observacao:        dto.observacao          ?? '',
  quantidadeEstoque: String(dto.quantidadeEstoque ?? ''),
  formaFarmaceutica: dto.formaFarmaceutica   ?? '',
  horarioInicial:    dto.horarioInicial      ?? '',
  intervaloHoras:    String(dto.intervaloHoras ?? ''),
  dataInicial:       dto.dataInicial         ?? '',
  dataFinal:         dto.dataFinal           ?? '',
  dataAplicacao:     dto.doseUnica ? dto.dataInicial ?? '' : '',
  horaAplicacao:     dto.doseUnica ? dto.horarioInicial ?? '' : '',
});

const validar = (form: MedicamentoForm, doseUnica: boolean): Erros => {
  const e: Erros = {};
  if (!form.nome.trim())        e.nome              = 'Nome é obrigatório.';
  if (!form.dose.trim())        e.dose              = 'Dose é obrigatória.';
  if (!form.formaFarmaceutica)  e.formaFarmaceutica = 'Forma farmacêutica é obrigatória.';
  if (!form.quantidadeEstoque)  e.quantidadeEstoque = 'Quantidade em estoque é obrigatória.';
  else if (Number(form.quantidadeEstoque) < 0)
                                e.quantidadeEstoque = 'Quantidade inválida.';
  if (doseUnica) {
    if (!form.dataAplicacao)    e.dataAplicacao     = 'Data da aplicação é obrigatória.';
    if (!form.horaAplicacao)    e.horaAplicacao     = 'Hora da aplicação é obrigatória.';
  } else {
    if (!form.horarioInicial)   e.horarioInicial    = 'Horário inicial é obrigatório.';
    if (!form.intervaloHoras)   e.intervaloHoras    = 'Intervalo é obrigatório.';
    else if (Number(form.intervaloHoras) <= 0)
                                e.intervaloHoras    = 'Intervalo deve ser positivo.';
    if (!form.dataInicial)      e.dataInicial       = 'Data inicial é obrigatória.';
    if (!form.dataFinal)        e.dataFinal         = 'Data final é obrigatória.';
    if (form.dataInicial && form.dataFinal && form.dataFinal < form.dataInicial)
                                e.dataFinal         = 'Data final deve ser após a data inicial.';
  }
  return e;
};

const renderErro = (erros: Erros, campo: keyof MedicamentoForm) =>
  erros[campo] ? (
    <IonText color="danger">
      <small style={{ marginLeft: 4, fontSize: '0.75rem' }}>{erros[campo]}</small>
    </IonText>
  ) : null;

// ── Componente ────────────────────────────────────────────────────────────────

const EditarMedicamento: React.FC = () => {
  const history = useHistory();
  const { id } = useParams<{ id: string }>();

  const [form, setForm]             = useState<MedicamentoForm | null>(null);
  const [doseUnica, setDoseUnica]   = useState(false);
  const [erros, setErros]           = useState<Erros>({});
  const [loading, setLoading]       = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving]         = useState(false);
  const [toastMsg, setToastMsg]     = useState('');
  const [toastColor, setToastColor] = useState<'success' | 'danger'>('success');
  const [activeDateField, setActiveDateField] = useState<string | null>(null);

  // ── Animais vinculados ──
  const [animaisSelecionados, setAnimaisSelecionados] = useState<AnimalResumo[]>([]);

  // ── Busca de animais (dropdown) ──
  const [todosAnimais, setTodosAnimais]           = useState<AnimalComFotoResponse[]>([]);
  const [animaisFiltrados, setAnimaisFiltrados]   = useState<AnimalComFotoResponse[]>([]);
  const [searchAnimal, setSearchAnimal]           = useState('');
  const [showAnimalDropdown, setShowAnimalDropdown] = useState(false);
  const [loadingAnimais, setLoadingAnimais]       = useState(true);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Carrega medicamento
  useEffect(() => {
    const fetchMedicamento = async () => {
      setLoading(true);
      try {
        const { data } = await api.get<MedicamentoResponse>(`/medicamentos/${id}`);
        setForm(responseToForm(data));
        setDoseUnica(Boolean(data.doseUnica ?? data.dataInicial === data.dataFinal));
        // ✅ Pré-popula os animais já vinculados
        setAnimaisSelecionados(
          (data.animais ?? []).map((a) => ({ id: Number(a.id), nome: a.nome ?? '' }))
        );
      } catch {
        setLoadFailed(true);
        setToastMsg('Erro ao carregar medicamento.');
        setToastColor('danger');
      } finally {
        setLoading(false);
      }
    };
    fetchMedicamento();
  }, [id]);

  // Carrega todos os animais disponíveis
  useEffect(() => {
    api
      .get<AnimalComFotoResponse[]>('/animais')
      .then(({ data }) => setTodosAnimais(data))
      .catch(() => setTodosAnimais([]))
      .finally(() => setLoadingAnimais(false));
  }, []);

  // Filtra dropdown excluindo já selecionados
  useEffect(() => {
    const q = searchAnimal.toLowerCase();
    const selecionadosIds = new Set(animaisSelecionados.map((a) => a.id));
    setAnimaisFiltrados(
      todosAnimais.filter(
        (a) => a.animal.nome.toLowerCase().includes(q) && !selecionadosIds.has(a.animal.id)
      )
    );
  }, [searchAnimal, todosAnimais, animaisSelecionados]);

  // Fecha dropdown ao clicar fora
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowAnimalDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const adicionarAnimal = (animal: AnimalResponse) => {
    setAnimaisSelecionados((prev) => [...prev, { id: animal.id, nome: animal.nome }]);
    setSearchAnimal('');
    setShowAnimalDropdown(false);
  };

  const removerAnimal = (animalId: number) => {
    setAnimaisSelecionados((prev) => prev.filter((a) => a.id !== animalId));
  };

  const set = (field: keyof MedicamentoForm) => (value: string) => {
    setForm((prev) => (prev ? { ...prev, [field]: value } : prev));
    if (erros[field]) setErros((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleDateSelect = (value: string) => {
    if (activeDateField) {
      set(activeDateField as keyof MedicamentoForm)(value);
    }
    setActiveDateField(null);
  };

  useEffect(() => {
    if (!form) return;
    setForm((prev) => {
      if (!prev) return prev;
      if (doseUnica) {
        return {
          ...prev,
          horarioInicial: '',
          intervaloHoras: '',
          dataFinal: '',
          dataAplicacao: prev.dataAplicacao || prev.dataInicial,
          horaAplicacao: prev.horaAplicacao || prev.horarioInicial,
        };
      }
      return {
        ...prev,
        dataAplicacao: '',
        horaAplicacao: '',
      };
    });
    setErros({});
  }, [doseUnica]);

  const handleSalvar = async () => {
    if (!form) return;
    const novosErros = validar(form, doseUnica);
    if (Object.keys(novosErros).length > 0) {
      setErros(novosErros);
      setToastMsg('Preencha os campos obrigatórios.');
      setToastColor('danger');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        nome:              form.nome.trim(),
        dose:              form.dose.trim(),
        observacao:        form.observacao.trim(),
        quantidadeEstoque: Number(form.quantidadeEstoque),
        formaFarmaceutica: form.formaFarmaceutica,
        horarioInicial:    doseUnica ? form.horaAplicacao : form.horarioInicial,
        intervaloHoras:    doseUnica ? 24 : Number(form.intervaloHoras),
        dataInicial:       doseUnica ? form.dataAplicacao : form.dataInicial,
        dataFinal:         doseUnica ? form.dataAplicacao : form.dataFinal,
        doseUnica,
        // ✅ Envia os IDs atualizados dos animais vinculados
        animaisIds:        animaisSelecionados.map((a) => a.id),
      };
      await api.put(`/medicamentos/${id}`, payload);
      setToastMsg('Medicamento atualizado com sucesso!');
      setToastColor('success');
      setTimeout(() => history.push('/medicamentos'), 1200);
    } catch {
      setToastMsg('Erro ao atualizar medicamento.');
      setToastColor('danger');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="ion-text-center ion-padding" style={{ marginTop: 48 }}>
        <IonSpinner name="crescent" />
      </div>
    );
  }

  if (loadFailed || !form) {
    return (
      <div className="ion-padding ion-text-center" style={{ marginTop: 48 }}>
        <h2 style={{ color: 'var(--color-primary)', fontWeight: 700 }}>
          Medicamento não encontrado
        </h2>
        <p style={{ color: 'var(--color-text-muted)' }}>
          Não foi possível carregar os dados desse medicamento.
        </p>
        <IonButton shape="round" onClick={() => history.goBack()}>
          Voltar
        </IonButton>
      <IonToast
          isOpen={!!toastMsg}
          message={toastMsg}
          color={toastColor}
          duration={3000}
          onDidDismiss={() => setToastMsg('')}
        />
      </div>
    );
  }

  return (
    <>
      <IonGrid
        style={{ maxWidth: '860px', margin: '0 auto', paddingBottom: '100px' }}
        className="ion-padding"
      >
        {/* Título */}
        <IonRow>
          <IonCol size="12">
            <h2
              className="ion-text-center"
              style={{
                fontWeight: 700, margin: '16px 0 24px',
                fontSize: '1.5rem', color: 'var(--color-primary)',
              }}
            >
              Editar Medicamento
            </h2>
          </IonCol>
        </IonRow>

        <IonRow>
          {/* ── Animais vinculados ── */}
          <IonCol size="12">
            <div ref={dropdownRef} style={{ position: 'relative', marginBottom: '4px' }}>
              <IonInput
                label="Animais vinculados"
                labelPlacement="stacked"
                fill="outline"
                placeholder="Buscar e adicionar animais..."
                value={searchAnimal}
                onIonInput={(e) => {
                  setSearchAnimal(e.detail.value ?? '');
                  setShowAnimalDropdown(true);
                }}
                onIonFocus={() => setShowAnimalDropdown(true)}
                style={{ '--border-radius': '12px' }}
              >
                <IonIcon slot="end" icon={pawOutline} color="primary" />
              </IonInput>

              {/* Chips dos animais vinculados */}
              {animaisSelecionados.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {animaisSelecionados.map((animal) => (
                    <IonChip key={animal.id} color="primary" style={{ borderRadius: 20 }}>
                      <IonLabel>{animal.nome}</IonLabel>
                      <IonIcon
                        icon={closeCircle}
                        onClick={() => removerAnimal(animal.id)}
                        style={{ cursor: 'pointer' }}
                      />
                    </IonChip>
                  ))}
                </div>
              ) : (
                <p style={{ margin: '6px 4px 0', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                  Nenhum animal vinculado. Busque acima para adicionar.
                </p>
              )}

              {/* Dropdown de busca */}
              {showAnimalDropdown && (
                <div
                  style={{
                    position: 'absolute', zIndex: 999, width: '100%',
                    background: 'var(--ion-background-color, #fff)',
                    border: '1px solid var(--color-divider)',
                    borderRadius: '12px', marginTop: '4px',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                    maxHeight: '220px', overflowY: 'auto',
                  }}
                >
                  {loadingAnimais ? (
                    <div style={{ padding: '16px', textAlign: 'center' }}>
                      <IonSpinner name="crescent" />
                    </div>
                  ) : animaisFiltrados.length === 0 ? (
                    <div style={{ padding: '12px 16px', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                      {todosAnimais.length === animaisSelecionados.length
                        ? 'Todos os animais já estão vinculados.'
                        : 'Nenhum animal encontrado.'}
                    </div>
                  ) : (
                    animaisFiltrados.map(({ animal }) => (
                      <div
                        key={animal.id}
                        onClick={() => adicionarAnimal(animal)}
                        style={{
                          padding: '10px 16px', cursor: 'pointer',
                          borderBottom: '1px solid var(--color-divider)',
                          fontSize: '0.9rem',
                        }}
                      >
                        <strong>{animal.nome}</strong>
                        <span style={{ marginLeft: 8, color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>
                          {animal.especie}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </IonCol>

          {/* Nome */}
          <IonCol size="12" sizeMd="6">
            <IonInput
              label="Nome do medicamento *"
              labelPlacement="stacked"
              fill="outline"
              placeholder="Ex: Paracetamol"
              value={form.nome}
              onIonInput={(e) => set('nome')(e.detail.value!)}
              style={{ '--border-radius': '12px', marginBottom: '4px' }}
            />
            {renderErro(erros, 'nome')}
          </IonCol>

          {/* Forma farmacêutica */}
          <IonCol size="12" sizeMd="6">
            <IonSelect
              label="Forma farmacêutica *"
              labelPlacement="stacked"
              fill="outline"
              placeholder="Selecionar"
              value={form.formaFarmaceutica}
              onIonChange={(e) => set('formaFarmaceutica')(e.detail.value)}
              style={{ '--border-radius': '12px', marginBottom: '4px' }}
            >
              {FORMAS_FARMACEUTICAS.map((f) => (
                <IonSelectOption key={f.value} value={f.value}>{f.label}</IonSelectOption>
              ))}
            </IonSelect>
            {renderErro(erros, 'formaFarmaceutica')}
          </IonCol>

          {/* Dose */}
          <IonCol size="12" sizeMd="6">
            <IonInput
              label="Dose *"
              labelPlacement="stacked"
              fill="outline"
              placeholder="Ex: 500mg"
              value={form.dose}
              onIonInput={(e) => set('dose')(e.detail.value!)}
              style={{ '--border-radius': '12px', marginBottom: '4px' }}
            >
              <IonIcon slot="end" icon={medkitOutline} color="primary" />
            </IonInput>

          <IonCol size="12">
            <div style={{ marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                id="dose-unica-editar"
                type="checkbox"
                checked={doseUnica}
                onChange={(e) => setDoseUnica(e.target.checked)}
              />
              <label htmlFor="dose-unica-editar" style={{ fontSize: '0.9rem' }}>
                Dose única
              </label>
            </div>
          </IonCol>
            {renderErro(erros, 'dose')}
          </IonCol>

          {/* Quantidade em estoque */}
          <IonCol size="12" sizeMd="6">
            <IonInput
              label="Quantidade em estoque *"
              labelPlacement="stacked"
              fill="outline"
              type="number"
              min={0}
              placeholder="Ex: 30"
              value={form.quantidadeEstoque}
              onIonInput={(e) => set('quantidadeEstoque')(e.detail.value!)}
              style={{ '--border-radius': '12px', marginBottom: '4px' }}
            >
              <IonIcon slot="end" icon={cubeOutline} color="primary" />
            </IonInput>
            {renderErro(erros, 'quantidadeEstoque')}
          </IonCol>

          {/* Observação */}
          <IonCol size="12">
            <IonTextarea
              label="Observação"
              labelPlacement="stacked"
              fill="outline"
              placeholder="Informações adicionais (opcional)"
              rows={3}
              value={form.observacao}
              onIonInput={(e) => set('observacao')(e.detail.value!)}
              style={{ '--border-radius': '12px', marginBottom: '16px' }}
            />
          </IonCol>
        </IonRow>

        {/* Posologia */}
        <IonRow>
          <IonCol size="12">
            <IonCard
              color="surface-alt"
              style={{
                borderRadius: '16px', margin: '0 0 16px',
                boxShadow: 'none', border: '1px solid var(--color-divider)',
              }}
            >
              <IonCardContent>
                <h3
                  className="ion-text-center"
                  style={{ fontWeight: 700, margin: '0 0 16px', color: 'var(--color-text)' }}
                >
                  Posologia
                </h3>
                <IonGrid className="ion-no-padding">
                  <IonRow>
                    {doseUnica ? (
                      <>
                        <IonCol size="12" sizeMd="6">
                          <IonInput
                            label="Data da aplicação *"
                            labelPlacement="stacked"
                            fill="outline"
                            readonly
                            placeholder="dd/mm/aaaa"
                            value={formatDateBR(form.dataAplicacao)}
                            onClick={() => setActiveDateField('dataAplicacao')}
                            style={{ '--border-radius': '12px', marginBottom: '4px', cursor: 'pointer' }}
                          >
                            <IonIcon slot="end" icon={calendarOutline} color="primary" />
                          </IonInput>
                          {renderErro(erros, 'dataAplicacao')}
                        </IonCol>

                        <IonCol size="12" sizeMd="6">
                          <IonInput
                            label="Hora da aplicação *"
                            labelPlacement="stacked"
                            fill="outline"
                            readonly
                            placeholder="Selecionar"
                            value={form.horaAplicacao}
                            onClick={() => setActiveDateField('horaAplicacao')}
                            style={{ '--border-radius': '12px', marginBottom: '4px', cursor: 'pointer' }}
                          >
                            <IonIcon slot="end" icon={timeOutline} color="primary" />
                          </IonInput>
                          {renderErro(erros, 'horaAplicacao')}
                        </IonCol>
                      </>
                    ) : (
                      <>
                        {/* Horário inicial */}
                        <IonCol size="12" sizeMd="6">
                          <IonInput
                            label="Horário inicial *"
                            labelPlacement="stacked"
                            fill="outline"
                            readonly
                            placeholder="Selecionar"
                            value={form.horarioInicial}
                            onClick={() => setActiveDateField('horarioInicial')}
                            style={{ '--border-radius': '12px', marginBottom: '4px', cursor: 'pointer' }}
                          >
                            <IonIcon slot="end" icon={timeOutline} color="primary" />
                          </IonInput>
                          {renderErro(erros, 'horarioInicial')}
                        </IonCol>

                        {/* Intervalo */}
                        <IonCol size="12" sizeMd="6">
                          <IonInput
                            label="Intervalo entre doses (horas) *"
                            labelPlacement="stacked"
                            fill="outline"
                            type="number"
                            min={1}
                            placeholder="Ex: 8"
                            value={form.intervaloHoras}
                            onIonInput={(e) => set('intervaloHoras')(e.detail.value!)}
                            style={{ '--border-radius': '12px', marginBottom: '4px' }}
                          >
                            <IonIcon slot="end" icon={timeOutline} color="primary" />
                          </IonInput>
                          {renderErro(erros, 'intervaloHoras')}
                        </IonCol>

                        {/* Data inicial */}
                        <IonCol size="12" sizeMd="6">
                          <IonInput
                            label="Data inicial *"
                            labelPlacement="stacked"
                            fill="outline"
                            readonly
                            placeholder="dd/mm/aaaa"
                            value={formatDateBR(form.dataInicial)}
                            onClick={() => setActiveDateField('dataInicial')}
                            style={{ '--border-radius': '12px', marginBottom: '4px', cursor: 'pointer' }}
                          >
                            <IonIcon slot="end" icon={calendarOutline} color="primary" />
                          </IonInput>
                          {renderErro(erros, 'dataInicial')}
                        </IonCol>

                        {/* Data final */}
                        <IonCol size="12" sizeMd="6">
                          <IonInput
                            label="Data final *"
                            labelPlacement="stacked"
                            fill="outline"
                            readonly
                            placeholder="dd/mm/aaaa"
                            value={formatDateBR(form.dataFinal)}
                            onClick={() => setActiveDateField('dataFinal')}
                            style={{ '--border-radius': '12px', marginBottom: '4px', cursor: 'pointer' }}
                          >
                            <IonIcon slot="end" icon={calendarOutline} color="primary" />
                          </IonInput>
                          {renderErro(erros, 'dataFinal')}
                        </IonCol>
                      </>
                    )}
                  </IonRow>
                </IonGrid>
              </IonCardContent>
            </IonCard>
          </IonCol>
        </IonRow>

        {/* Info */}
        <IonRow>
          <IonCol size="12">
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '10px 14px', borderRadius: 12,
              background: 'var(--color-surface-alt)',
              border: '1px solid var(--color-divider)',
              marginBottom: 16,
            }}>
              <IonIcon icon={informationCircleOutline} color="primary" style={{ fontSize: 18, flexShrink: 0 }} />
              <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                Alterações na posologia afetarão os próximos agendamentos de dose.
              </p>
            </div>
          </IonCol>
        </IonRow>

        {/* Ações */}
        <IonRow className="ion-justify-content-center ion-margin-top">
          <IonCol size="auto">
            <IonButton
              fill="outline"
              shape="round"
              color="medium"
              onClick={() => history.goBack()}
              style={{ minWidth: '120px' }}
            >
              Cancelar
            </IonButton>
          </IonCol>
          <IonCol size="auto">
            <IonButton
              shape="round"
              color="primary"
              onClick={handleSalvar}
              disabled={saving}
              style={{ minWidth: '120px' }}
            >
              {saving ? <IonSpinner name="crescent" /> : 'Salvar'}
            </IonButton>
          </IonCol>
        </IonRow>
      </IonGrid>

      <DatePickerModal
        isOpen={activeDateField !== null}
        onClose={() => setActiveDateField(null)}
        onSelect={handleDateSelect}
        presentation={
          activeDateField === 'horarioInicial' || activeDateField === 'horaAplicacao'
            ? 'time'
            : 'date'
        }
      />
      <IonToast
        isOpen={!!toastMsg}
        message={toastMsg}
        color={toastColor}
        duration={3000}
        onDidDismiss={() => setToastMsg('')}
      />
    </>
  );
};

export default EditarMedicamento;