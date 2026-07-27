import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  IonInput,
  IonButton,
  IonIcon,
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
  medkitOutline,
  informationCircleOutline,
  pawOutline,
  closeCircle,
} from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { api } from '../../utils/api';
import DatePickerModal from '../../components/DatePickerModal';
import { formatDateBR } from '../../utils/dateUtils';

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

const FORMAS_FARMACEUTICAS = [
  { label: 'Comprimido', value: 'COMPRIMIDO' },
  { label: 'Cápsula', value: 'CAPSULA' },
  { label: 'Gotas', value: 'GOTAS' },
  { label: 'Injetável', value: 'INJETAVEL' },
  { label: 'Pomada', value: 'POMADA' },
];

interface MedicamentoForm {
  nome: string;
  dose: string;
  observacao: string;
  formaFarmaceutica: string;
  // campos posologia normal
  horarioInicial: string;
  intervaloHoras: string;
  dataInicial: string;
  dataFinal: string;
  // campos dose única
  dataAplicacao: string;
  horaAplicacao: string;
}

const FORM_INICIAL: MedicamentoForm = {
  nome: '',
  dose: '',
  observacao: '',
  formaFarmaceutica: '',
  horarioInicial: '',
  intervaloHoras: '',
  dataInicial: '',
  dataFinal: '',
  dataAplicacao: '',
  horaAplicacao: '',
};

type ErroKey = keyof MedicamentoForm | 'animais';
type Erros = Partial<Record<ErroKey, string>>;

const validar = (
  form: MedicamentoForm,
  animaisSelecionados: AnimalResponse[],
  doseUnica: boolean,
): Erros => {
  const e: Erros = {};
  if (animaisSelecionados.length === 0) e.animais = 'Selecione ao menos um animal.';
  if (!form.nome.trim()) e.nome = 'Nome é obrigatório.';
  if (!form.dose.trim()) e.dose = 'Dose é obrigatória.';
  if (!form.formaFarmaceutica) e.formaFarmaceutica = 'Forma farmacêutica é obrigatória.';

  if (doseUnica) {
    if (!form.dataAplicacao) e.dataAplicacao = 'Data da aplicação é obrigatória.';
    if (!form.horaAplicacao) e.horaAplicacao = 'Hora da aplicação é obrigatória.';
  } else {
    if (!form.horarioInicial) e.horarioInicial = 'Horário inicial é obrigatório.';
    if (!form.intervaloHoras) e.intervaloHoras = 'Intervalo é obrigatório.';
    else if (Number(form.intervaloHoras) <= 0) e.intervaloHoras = 'Intervalo deve ser positivo.';
    if (!form.dataInicial) e.dataInicial = 'Data inicial é obrigatória.';
    if (!form.dataFinal) e.dataFinal = 'Data final é obrigatória.';
    if (form.dataInicial && form.dataFinal && form.dataFinal < form.dataInicial)
      e.dataFinal = 'Data final deve ser após a data inicial.';
  }
  return e;
};

const gerarDoses = (dataInicial: string, intervaloHoras: string): string[] => {
  if (!dataInicial || !intervaloHoras) return [];
  const intervalo = Number(intervaloHoras);
  if (!intervalo || intervalo <= 0) return [];
  const doses: string[] = [];
  const inicio = new Date(dataInicial + 'T12:00:00');
  for (let i = 1; i <= 4; i++) {
    const d = new Date(inicio.getTime() + intervalo * i * 3600 * 1000);
    doses.push(
      d.toLocaleDateString('pt-BR') +
        ' ' +
        d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    );
  }
  return doses;
};

const renderErro = (erros: Erros, campo: ErroKey) =>
  erros[campo] ? (
    <IonText color="danger">
      <small style={{ marginLeft: 4, fontSize: '0.75rem' }}>{erros[campo]}</small>
    </IonText>
  ) : null;

const CadastroMedicamento: React.FC = () => {
  const history = useHistory();

  const [animais, setAnimais] = useState<AnimalComFotoResponse[]>([]);
  const [animaisSelecionados, setAnimaisSelecionados] = useState<AnimalResponse[]>([]);
  const [searchAnimal, setSearchAnimal] = useState('');
  const [showAnimalDropdown, setShowAnimalDropdown] = useState(false);
  const [loadingAnimais, setLoadingAnimais] = useState(true);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState<MedicamentoForm>(FORM_INICIAL);
  const [doseUnica, setDoseUnica] = useState(false);
  const [erros, setErros] = useState<Erros>({});
  const [saving, setSaving] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastColor, setToastColor] = useState<'success' | 'danger'>('success');

  const [activeDateField, setActiveDateField] = useState<
    'dataInicial' | 'dataFinal' | 'dataAplicacao' | null
  >(null);

  const handleDateSelect = (field: typeof activeDateField, value: string) => {
    const date = value.split('T')[0];

    if (field === 'dataInicial') set('dataInicial')(date);
    if (field === 'dataFinal') set('dataFinal')(date);
    if (field === 'dataAplicacao') set('dataAplicacao')(date);

    setActiveDateField(null);
  };

  const set = (field: keyof MedicamentoForm) => (value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (erros[field]) setErros((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleToggleDoseUnica = (checked: boolean) => {
    setDoseUnica(checked);
    setForm((prev) => {
      if (checked) {
        return prev
          ? { ...prev, horarioInicial: '', intervaloHoras: '', dataInicial: '', dataFinal: '' }
          : prev;
      }
      return prev ? { ...prev, dataAplicacao: '', horaAplicacao: '' } : prev;
    });
    setErros({});
  };

  useEffect(() => {
    api
      .get<AnimalComFotoResponse[]>('/animais')
      .then(({ data }) => {
        setAnimais(data);
      })
      .catch(() => setAnimais([]))
      .finally(() => setLoadingAnimais(false));
  }, []);

  const animaisFiltrados = useMemo(() => {
    const q = searchAnimal.toLowerCase();
    const selecionadosIds = new Set(animaisSelecionados.map((a) => a.id));
    return animais.filter(
      (a) => a.animal.nome.toLowerCase().includes(q) && !selecionadosIds.has(a.animal.id),
    );
  }, [searchAnimal, animais, animaisSelecionados]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node))
        setShowAnimalDropdown(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const adicionarAnimal = (animal: AnimalResponse) => {
    setAnimaisSelecionados((prev) => [...prev, animal]);
    setSearchAnimal('');
    setShowAnimalDropdown(false);
    if (erros.animais) setErros((prev) => ({ ...prev, animais: undefined }));
  };

  const removerAnimal = (id: number) =>
    setAnimaisSelecionados((prev) => prev.filter((a) => a.id !== id));

  const proximasDoses = gerarDoses(form.dataInicial, form.intervaloHoras);

  const handleSalvar = async () => {
    const novosErros = validar(form, animaisSelecionados, doseUnica);
    if (Object.keys(novosErros).length > 0) {
      setErros(novosErros);
      setToastMsg('Preencha os campos obrigatórios.');
      setToastColor('danger');
      return;
    }
    setSaving(true);
    try {
      // Para dose única: dataInicial = dataFinal = dataAplicacao, intervaloHoras = 24 (mínimo válido)
      const payload = doseUnica
        ? {
            nome: form.nome.trim(),
            dose: form.dose.trim(),
            observacao: form.observacao.trim(),
            quantidadeEstoque: 1,
            formaFarmaceutica: form.formaFarmaceutica,
            horarioInicial: form.horaAplicacao,
            intervaloHoras: 24,
            dataInicial: form.dataAplicacao,
            dataFinal: form.dataAplicacao,
            doseUnica: true,
            animaisIds: animaisSelecionados.map((a) => a.id),
          }
        : {
            nome: form.nome.trim(),
            dose: form.dose.trim(),
            observacao: form.observacao.trim(),
            quantidadeEstoque: 1,
            formaFarmaceutica: form.formaFarmaceutica,
            horarioInicial: form.horarioInicial,
            intervaloHoras: Number(form.intervaloHoras),
            dataInicial: form.dataInicial,
            dataFinal: form.dataFinal,
            doseUnica: false,
            animaisIds: animaisSelecionados.map((a) => a.id),
          };

      await api.post('/medicamentos', payload);
      setToastMsg('Medicamento cadastrado com sucesso!');
      setToastColor('success');
      setForm(FORM_INICIAL);
      setErros({});
      setAnimaisSelecionados([]);
      setSearchAnimal('');
      history.push('/medicamentos');
    } catch {
      setToastMsg('Erro de conexão com o servidor.');
      setToastColor('danger');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <IonGrid
        className="ion-padding"
        style={{ maxWidth: '860px', margin: '0 auto', paddingBottom: '100px' }}
      >
        {/*  Título  */}
        <IonRow>
          <IonCol size="12">
            <h2
              className="ion-text-center"
              style={{
                fontWeight: 700,
                margin: '16px 0 24px',
                fontSize: '1.5rem',
                color: 'var(--color-primary)',
              }}
            >
              Cadastro de Medicamento
            </h2>
          </IonCol>
        </IonRow>

        {/*  Campos principais  */}
        <IonRow>
          {/* Animais */}
          <IonCol size="12">
            <div ref={dropdownRef} style={{ position: 'relative', marginBottom: '16px' }}>
              <IonInput
                label="Animais *"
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

              {animaisSelecionados.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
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
              )}

              {showAnimalDropdown && (
                <div
                  style={{
                    position: 'absolute',
                    zIndex: 999,
                    width: '100%',
                    background: 'var(--color-surface)',
                    boxShadow: 'var(--shadow-lg)',
                    borderRadius: '12px',
                    marginTop: '4px',
                    border: 'none',
                    maxHeight: '220px',
                    overflowY: 'auto',
                  }}
                >
                  {loadingAnimais ? (
                    <div style={{ padding: '16px', textAlign: 'center' }}>
                      <IonSpinner name="crescent" />
                    </div>
                  ) : animaisFiltrados.length === 0 ? (
                    <div
                      style={{
                        padding: '12px 16px',
                        color: 'var(--color-text-muted)',
                        fontSize: '0.875rem',
                      }}
                    >
                      {animais.length === animaisSelecionados.length
                        ? 'Todos os animais já foram adicionados.'
                        : 'Nenhum animal encontrado.'}
                    </div>
                  ) : (
                    animaisFiltrados.map(({ animal }) => (
                      <div
                        key={animal.id}
                        onClick={() => adicionarAnimal(animal)}
                        style={{
                          padding: '10px 16px',
                          cursor: 'pointer',
                          borderBottom: '1px solid var(--color-divider)',
                          fontSize: '0.9rem',
                        }}
                      >
                        <strong>{animal.nome}</strong>
                        <span
                          style={{
                            marginLeft: 8,
                            color: 'var(--color-text-muted)',
                            fontSize: '0.8rem',
                          }}
                        >
                          {animal.especie}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
            {renderErro(erros, 'animais')}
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
              style={{ '--border-radius': '12px', marginBottom: '16px' }}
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
              style={{ '--border-radius': '12px', marginBottom: '16px' }}
            >
              {FORMAS_FARMACEUTICAS.map((f) => (
                <IonSelectOption key={f.value} value={f.value}>
                  {f.label}
                </IonSelectOption>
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
              style={{ '--border-radius': '12px', marginBottom: '16px' }}
            >
              <IonIcon slot="end" icon={medkitOutline} color="primary" />
            </IonInput>
            {renderErro(erros, 'dose')}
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

        {/*  POSOLOGIA  */}
        <IonRow>
          <IonCol size="12">
            <IonCard
              color="surface-alt"
              style={{
                borderRadius: '16px',
                margin: '0 0 16px',
                boxShadow: 'none',
                border: '1px solid var(--color-divider)',
              }}
            >
              <IonCardContent>
                <h3
                  className="ion-text-center"
                  style={{ fontWeight: 700, margin: '0 0 16px', color: 'var(--color-text)' }}
                >
                  Posologia
                </h3>

                <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    id="dose-unica"
                    type="checkbox"
                    checked={doseUnica}
                    onChange={(e) => handleToggleDoseUnica(e.target.checked)}
                  />
                  <label htmlFor="dose-unica" style={{ fontSize: '0.9rem' }}>
                    Dose única
                  </label>
                </div>

                <IonGrid className="ion-no-padding">
                  <IonRow>
                    {doseUnica ? (
                      /*  Modo dose única: data + hora da aplicação  */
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
                            style={{
                              '--border-radius': '12px',
                              marginBottom: '16px',
                              cursor: 'pointer',
                            }}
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
                            type="time"
                            value={form.horaAplicacao}
                            onIonInput={(e) => set('horaAplicacao')(e.detail.value!)}
                            style={{ '--border-radius': '12px', marginBottom: '16px' }}
                          >
                            <IonIcon slot="end" icon={timeOutline} color="primary" />
                          </IonInput>
                          {renderErro(erros, 'horaAplicacao')}
                        </IonCol>
                      </>
                    ) : (
                      /*  Modo normal: horário, intervalo, data inicial, data final  */
                      <>
                        <IonCol size="12" sizeMd="6">
                          <IonInput
                            label="Horário inicial *"
                            labelPlacement="stacked"
                            fill="outline"
                            type="time"
                            value={form.horarioInicial}
                            onIonInput={(e) => set('horarioInicial')(e.detail.value!)}
                            style={{ '--border-radius': '12px', marginBottom: '16px' }}
                          >
                            <IonIcon slot="end" icon={timeOutline} color="primary" />
                          </IonInput>
                          {renderErro(erros, 'horarioInicial')}
                        </IonCol>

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
                            style={{ '--border-radius': '12px', marginBottom: '16px' }}
                          >
                            <IonIcon slot="end" icon={timeOutline} color="primary" />
                          </IonInput>
                          {renderErro(erros, 'intervaloHoras')}
                        </IonCol>

                        <IonCol size="12" sizeMd="6">
                          <IonInput
                            label="Data inicial *"
                            labelPlacement="stacked"
                            fill="outline"
                            readonly
                            placeholder="dd/mm/aaaa"
                            value={formatDateBR(form.dataInicial)}
                            onClick={() => setActiveDateField('dataInicial')}
                            style={{
                              '--border-radius': '12px',
                              marginBottom: '12px',
                              cursor: 'pointer',
                            }}
                          >
                            <IonIcon slot="end" icon={calendarOutline} color="primary" />
                          </IonInput>
                          {renderErro(erros, 'dataInicial')}
                        </IonCol>

                        <IonCol size="12" sizeMd="6">
                          <IonInput
                            label="Data final *"
                            labelPlacement="stacked"
                            fill="outline"
                            readonly
                            placeholder="dd/mm/aaaa"
                            value={formatDateBR(form.dataFinal)}
                            onClick={() => setActiveDateField('dataFinal')}
                            style={{
                              '--border-radius': '12px',
                              marginBottom: '12px',
                              cursor: 'pointer',
                            }}
                          >
                            <IonIcon slot="end" icon={calendarOutline} color="primary" />
                          </IonInput>
                          {renderErro(erros, 'dataFinal')}
                        </IonCol>

                        {/* Preview das próximas doses */}
                        {proximasDoses.length > 0 && (
                          <IonCol size="12">
                            <div
                              style={{
                                marginTop: '16px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '8px',
                              }}
                            >
                              <p
                                style={{
                                  margin: '0 0 4px',
                                  fontSize: '0.78rem',
                                  fontWeight: 600,
                                  color: 'var(--color-text-muted)',
                                  textTransform: 'uppercase',
                                  letterSpacing: '0.05em',
                                }}
                              >
                                Próximas doses (preview)
                              </p>
                              {proximasDoses.map((dose, i) => (
                                <div
                                  key={i}
                                  style={{
                                    background: 'var(--color-primary)',
                                    color: 'var(--ion-color-primary-contrast)',
                                    padding: '8px 16px',
                                    borderRadius: '8px',
                                    fontSize: '0.85rem',
                                    fontWeight: 500,
                                  }}
                                >
                                  Dose {String(i + 1).padStart(2, '0')}: {dose}
                                </div>
                              ))}
                            </div>
                          </IonCol>
                        )}
                      </>
                    )}
                  </IonRow>
                </IonGrid>
              </IonCardContent>
            </IonCard>
          </IonCol>
        </IonRow>

        {/*  INFO  */}
        {!doseUnica && (
          <IonRow>
            <IonCol size="12">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 14px',
                  borderRadius: 12,
                  background: 'var(--color-surface-alt)',
                  border: '1px solid var(--color-divider)',
                  marginBottom: 16
                }}
              >
                <IonIcon
                  icon={informationCircleOutline}
                  color="primary"
                  style={{ fontSize: 18, flexShrink: 0 }}
                />
                <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                  O preview de doses é apenas ilustrativo — o sistema calculará os horários exatos a
                  partir do horário inicial e do intervalo informados.
                </p>
              </div>
            </IonCol>
          </IonRow>
        )}

        {/*  ACTIONS  */}
        <IonRow className="ion-justify-content-center ion-margin-top">
          <IonCol size="auto">
            <IonButton
              fill="outline"
              shape="round"
              color="medium"
              onClick={() => window.history.back()}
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
              {saving ? <IonSpinner name="crescent" /> : 'Cadastrar'}
            </IonButton>
          </IonCol>
        </IonRow>
      </IonGrid>
      <DatePickerModal
        isOpen={activeDateField !== null}
        onClose={() => setActiveDateField(null)}
        onSelect={(value) => handleDateSelect(activeDateField, value)}
      />
      <IonToast
        isOpen={!!toastMsg}
        message={toastMsg}
        duration={3000}
        color={toastColor}
        onDidDismiss={() => setToastMsg('')}
      />
    </>
  );
};

export default CadastroMedicamento;
