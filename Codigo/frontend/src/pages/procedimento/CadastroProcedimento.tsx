import React, { useState, useEffect, useRef } from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonInput,
  IonTextarea,
  IonSelect,
  IonSelectOption,
  IonToast,
  IonSpinner,
  IonIcon,
  IonButtons,
  IonBackButton,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonCardContent,
} from '@ionic/react';
import { attachOutline, closeCircle, calendarOutline, documentOutline } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { api } from '../../utils/api';
import { formatDateBR } from '../../utils/dateUtils';
import DatePickerModal from '../../components/DatePickerModal';

interface Animal {
  id: number;
  nome: string;
}

type AnimalApiItem = {
  animal?: {
    id?: number;
    nome?: string;
  };
  id?: number;
  nome?: string;
};

type ProcedimentoSubmitPayload = {
  animalId: number;
  dataProcedimento: string;
  horario: string;
  localProcedimento: string;
  descricao: string;
  dataRetorno?: string;
  horarioRetorno?: string;
};

interface ProcedimentoFormValues {
  animalId: string;
  dataProcedimento: string;
  horario: string;
  localProcedimento: string;
  descricao: string;
  dataRetorno: string;
  horarioRetorno: string;
}

const EMPTY: ProcedimentoFormValues = {
  animalId: '',
  dataProcedimento: '',
  horario: '',
  localProcedimento: '',
  descricao: '',
  dataRetorno: '',
  horarioRetorno: '',
};
const CadastroProcedimento: React.FC = () => {
  const history = useHistory();
  const [values, setValues] = useState<ProcedimentoFormValues>(EMPTY);
  const [animais, setAnimais] = useState<Animal[]>([]);
  const [loadingAnimais, setLoadingAnimais] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastColor, setToastColor] = useState<'success' | 'danger'>('success');

  const [arquivos, setArquivos] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeDateField, setActiveDateField] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/animais');

        const lista: Animal[] = (res.data as AnimalApiItem[])
          .filter(
            (d): d is AnimalApiItem & { animal: { id: number; nome: string } | undefined } =>
              (d.animal?.id ?? d.id) !== undefined && (d.animal?.nome ?? d.nome) !== undefined,
          )
          .map((d) => ({
            id: (d.animal?.id ?? d.id)!,
            nome: (d.animal?.nome ?? d.nome)!,
          }));

        setAnimais(lista);
      } catch {
        setAnimais([]);
      } finally {
        setLoadingAnimais(false);
      }
    };

    load();
  }, []);

  const set =
  (field: keyof ProcedimentoFormValues) =>
  (e: { detail: { value?: string | null  } }) => {
    setValues((v) => ({ ...v, [field]: e.detail.value ?? '' }));
  };

  const handleDateSelect = (field: string, value: string) => {
    const date = value.split('T')[0];
    setValues((v) => ({ ...v, [field]: date }));
    setActiveDateField(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

    const valid = files.filter((f) => allowed.includes(f.type));

    if (valid.length !== files.length) {
      setToastMsg('Apenas PDF, JPEG, PNG e WEBP são permitidos.');
      setToastColor('danger');
    }

    setArquivos((prev) => [...prev, ...valid]);

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removerArquivo = (index: number) => {
    setArquivos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (
      !values.animalId ||
      !values.dataProcedimento ||
      !values.horario ||
      !values.localProcedimento ||
      !values.descricao
    ) {
      setToastMsg('Preencha todos os campos obrigatórios.');
      setToastColor('danger');
      return;
    }

    setSubmitting(true);

    try {
      const dados: ProcedimentoSubmitPayload = {
        animalId: Number(values.animalId),
        dataProcedimento: values.dataProcedimento,
        horario: values.horario,
        localProcedimento: values.localProcedimento,
        descricao: values.descricao,
      };

      if (values.dataRetorno) dados.dataRetorno = values.dataRetorno;
      if (values.horarioRetorno) dados.horarioRetorno = values.horarioRetorno;

      const formData = new FormData();

      formData.append('dados', new Blob([JSON.stringify(dados)], { type: 'application/json' }));

      if (arquivos.length > 0) {
        formData.append('arquivo', arquivos[0]);
      }

      await api.post('/procedimentos', formData);

      setToastMsg('Procedimento cadastrado com sucesso!');
      setToastColor('success');

      setTimeout(() => history.goBack(), 1200);
    } catch {
      setToastMsg('Erro de conexão com o servidor.');
      setToastColor('danger');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/animais" />
          </IonButtons>
          <IonTitle>Cadastro de Procedimento</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <IonGrid
          style={{ maxWidth: '860px', margin: '0 auto', paddingBottom: '100px' }}
          className="ion-padding"
        >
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
                Cadastro de Procedimento
              </h2>
            </IonCol>
          </IonRow>

          {/* Animal */}
          <IonRow>
            <IonCol size="12">
              {loadingAnimais ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '16px' }}>
                  <IonSpinner name="crescent" />
                </div>
              ) : (
                <IonSelect
                  label="Animal *"
                  labelPlacement="stacked"
                  fill="outline"
                  placeholder="Selecione o animal"
                  value={values.animalId}
                  onIonChange={set('animalId')}
                  style={{ '--border-radius': '12px', marginBottom: '16px' }}
                >
                  {animais.map((a) => (
                    <IonSelectOption key={a.id} value={String(a.id)}>
                      {a.nome}
                    </IonSelectOption>
                  ))}
                </IonSelect>
              )}
            </IonCol>

            {/* Data do procedimento */}
            <IonCol size="12" sizeMd="6">
              <IonInput
                label="Data do procedimento *"
                labelPlacement="stacked"
                fill="outline"
                readonly
                placeholder="dd/mm/aaaa"
                value={formatDateBR(values.dataProcedimento)}
                onClick={() => setActiveDateField('dataProcedimento')}
                style={{ '--border-radius': '12px', marginBottom: '16px', cursor: 'pointer' }}
              >
                <IonIcon slot="end" icon={calendarOutline} color="primary" />
              </IonInput>
            </IonCol>

            {/* Horário */}
            <IonCol size="12" sizeMd="6">
              <IonInput
                label="Horário *"
                labelPlacement="stacked"
                fill="outline"
                type="time"
                value={values.horario}
                onIonChange={set('horario')}
                style={{ '--border-radius': '12px', marginBottom: '16px' }}
              />
            </IonCol>

            {/* Local */}
            <IonCol size="12">
              <IonInput
                label="Local do procedimento *"
                labelPlacement="stacked"
                fill="outline"
                placeholder="Ex: Clínica VetCare"
                value={values.localProcedimento}
                onIonInput={(e) =>
                  setValues((v) => ({ ...v, localProcedimento: e.detail.value ?? '' }))
                }
                style={{ '--border-radius': '12px', marginBottom: '16px' }}
              />
            </IonCol>

            {/* Descrição */}
            <IonCol size="12">
              <IonTextarea
                label="Descrição *"
                labelPlacement="stacked"
                fill="outline"
                rows={4}
                placeholder="Descreva o procedimento realizado..."
                value={values.descricao}
                onIonChange={set('descricao')}
                style={{ '--border-radius': '12px', marginBottom: '16px' }}
              />
            </IonCol>
          </IonRow>

          {/* Retorno */}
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
                    Configurar retorno
                  </h3>
                  <IonGrid className="ion-no-padding">
                    <IonRow>
                      <IonCol size="12" sizeMd="6">
                        <IonInput
                          label="Data de retorno"
                          labelPlacement="stacked"
                          fill="outline"
                          readonly
                          placeholder="dd/mm/aaaa"
                          value={formatDateBR(values.dataRetorno)}
                          onClick={() => setActiveDateField('dataRetorno')}
                          style={{
                            '--border-radius': '12px',
                            marginBottom: '12px',
                            cursor: 'pointer',
                          }}
                        >
                          <IonIcon slot="end" icon={calendarOutline} color="primary" />
                        </IonInput>
                      </IonCol>
                      <IonCol size="12" sizeMd="6">
                        <IonInput
                          label="Horário de retorno"
                          labelPlacement="stacked"
                          fill="outline"
                          type="time"
                          value={values.horarioRetorno}
                          onIonChange={set('horarioRetorno')}
                          style={{ '--border-radius': '12px', marginBottom: '12px' }}
                        />
                      </IonCol>
                    </IonRow>
                  </IonGrid>
                </IonCardContent>
              </IonCard>
            </IonCol>
          </IonRow>

          {/* Anexos */}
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
                  <h3 style={{ fontWeight: 700, margin: '0 0 16px', color: 'var(--color-text)' }}>
                    Comprovantes
                  </h3>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    style={{ display: 'none' }}
                    onChange={handleFileChange}
                  />

                  <IonButton
                    fill="outline"
                    color="primary"
                    shape="round"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <IonIcon slot="start" icon={attachOutline} />
                    Anexar arquivo
                  </IonButton>

                  {arquivos.length > 0 && (
                    <div
                      style={{
                        marginTop: '16px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                      }}
                    >
                      {arquivos.map((file, index) => (
                        <div
                          key={index}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '10px 14px',
                            borderRadius: '10px',
                            background: 'var(--color-surface)',
                            border: '1px solid var(--color-divider)',
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                              overflow: 'hidden',
                            }}
                          >
                            <IonIcon
                              icon={documentOutline}
                              color="primary"
                              style={{ fontSize: '20px', flexShrink: 0 }}
                            />
                            <span
                              style={{
                                fontSize: '0.875rem',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {file.name}
                            </span>
                          </div>
                          <IonButton
                            fill="clear"
                            color="danger"
                            size="small"
                            onClick={() => removerArquivo(index)}
                            style={{ flexShrink: 0 }}
                          >
                            <IonIcon slot="icon-only" icon={closeCircle} />
                          </IonButton>
                        </div>
                      ))}
                    </div>
                  )}

                  <p
                    style={{
                      margin: '12px 0 0',
                      fontSize: '0.78rem',
                      color: 'var(--color-text-muted)',
                    }}
                  >
                    Formatos aceitos: PDF, JPEG, PNG, WEBP · Máx. 10 MB por arquivo
                  </p>
                </IonCardContent>
              </IonCard>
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
                disabled={submitting}
                style={{ minWidth: '120px' }}
              >
                Cancelar
              </IonButton>
            </IonCol>
            <IonCol size="auto">
              <IonButton
                shape="round"
                color="primary"
                onClick={handleSubmit}
                disabled={submitting}
                style={{ minWidth: '120px' }}
              >
                {submitting ? <IonSpinner name="crescent" /> : 'Cadastrar'}
              </IonButton>
            </IonCol>
          </IonRow>
        </IonGrid>

        {/* Modal de data */}
        <DatePickerModal
          isOpen={activeDateField !== null}
          onClose={() => setActiveDateField(null)}
          onSelect={(value) => activeDateField && handleDateSelect(activeDateField, value)}
        />
      </IonContent>

      <IonToast
        isOpen={!!toastMsg}
        message={toastMsg}
        color={toastColor}
        duration={3000}
        onDidDismiss={() => setToastMsg('')}
      />
    </IonPage>
  );
};

export default CadastroProcedimento;
