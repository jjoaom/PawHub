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
import DatePickerModal from '../../components/DatePickerModal';
import { formatDateBR } from '../../utils/dateUtils';
import { attachOutline, closeCircle, calendarOutline, documentOutline } from 'ionicons/icons';
import { useHistory, useParams } from 'react-router-dom';
import { api } from '../../utils/api';

interface Animal {
  id: number;
  nome: string;
}

interface AnexoResumoDTO {
  id: number;
  nomeArquivo: string;
  tipoMime: string;
  urlArquivo?: string;
}

interface ProcedimentoResponseDTO {
  id: number;
  dataProcedimento: string;
  horario: string;
  localProcedimento: string;
  descricao: string;
  dataRetorno?: string;
  horarioRetorno?: string;
  animalId: number;
  anexo?: AnexoResumoDTO | null;
}

interface ProcedimentoFormValues {
  animalId: string;
  dataProcedimento: string;
  horario: string;
  localProcedimento: string;
  descricao: string;
  dataRetorno: string;
  horarioRetorno: string;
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

const EMPTY: ProcedimentoFormValues = {
  animalId: '',
  dataProcedimento: '',
  horario: '',
  localProcedimento: '',
  descricao: '',
  dataRetorno: '',
  horarioRetorno: '',
};

const EditarProcedimento: React.FC = () => {
  const history = useHistory();
  const { id } = useParams<{ id: string }>();

  const [values, setValues] = useState<ProcedimentoFormValues>(EMPTY);
  const [animais, setAnimais] = useState<Animal[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadingAnimais, setLoadingAnimais] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastColor, setToastColor] = useState<string>('success');

  // Anexos
  const [arquivos, setArquivos] = useState<File[]>([]);
  const [anexoExistente, setAnexoExistente] = useState<AnexoResumoDTO | null>(null);
  const [removerAnexoExistente, setRemoverAnexoExistente] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Modal de data
  const [activeDateField, setActiveDateField] = useState<string | null>(null);

  // Busca lista de animais
  useEffect(() => {
    api
      .get('/animais')
      .then(({ data }) => {
        const lista: Animal[] = (data as AnimalApiItem[]) 
          .filter(
            (d): d is AnimalApiItem & { animal: { id: number; nome: string } | undefined } =>
              (d.animal?.id ?? d.id) !== undefined && (d.animal?.nome ?? d.nome) !== undefined,
          )
          .map((d) => ({
            id: (d.animal?.id ?? d.id)!,
            nome: (d.animal?.nome ?? d.nome)!,
          }));
        setAnimais(lista);
      })
      .catch(() => setAnimais([]))
      .finally(() => setLoadingAnimais(false));
  }, []);

  // Busca dados do procedimento para pré-preencher
  useEffect(() => {
    const fetchProcedimento = async () => {
      setLoading(true);
      try {
        const { data: dto } = await api.get<ProcedimentoResponseDTO>(`/procedimentos/${id}`);

        setValues({
          animalId: String(dto.animalId),
          dataProcedimento: dto.dataProcedimento ?? '',
          horario: dto.horario ?? '',
          localProcedimento: dto.localProcedimento ?? '',
          descricao: dto.descricao ?? '',
          dataRetorno: dto.dataRetorno ?? '',
          horarioRetorno: dto.horarioRetorno ?? '',
        });

        if (dto.anexo) {
          setAnexoExistente(dto.anexo);
        }
      } catch {
        setLoadFailed(true);
        setToastMsg('Erro ao carregar procedimento.');
        setToastColor('danger');
      } finally {
        setLoading(false);
      }
    };

    fetchProcedimento();
  }, [id]);

  const set = (field: keyof ProcedimentoFormValues) => (e: CustomEvent<{ value?: string | null }>) =>
  setValues((v) => ({ ...v, [field]: e.detail.value ?? '' }));

  const handleDateSelect = (field: string, value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    setActiveDateField(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const permitidos = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    const validos = files.filter((f) => permitidos.includes(f.type));
    if (validos.length !== files.length) {
      setToastMsg('Apenas PDF, JPEG, PNG e WEBP são permitidos.');
      setToastColor('warning');
    }
    setArquivos((prev) => [...prev, ...validos]);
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
      if (arquivos.length > 0) formData.append('arquivo', arquivos[0]);

      await api.put(`/procedimentos/${id}`, formData);

      // O backend ja cuida de substituir o anexo quando um novo arquivo e enviado no PUT.
      // Chama DELETE /anexos/{id} apenas quando o usuario quer remover sem substituir.
      if (removerAnexoExistente && anexoExistente && arquivos.length === 0) {
        await api.delete(`/anexos/${anexoExistente.id}`);
      }

      setToastMsg('Procedimento atualizado com sucesso!');
      setToastColor('success');
      setTimeout(() => history.goBack(), 1200);
    } catch {
      setToastMsg('Erro de conexão com o servidor.');
      setToastColor('danger');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadFailed && !loading) {
    return (
      <IonPage>
        <IonHeader>
          <IonToolbar>
            <IonButtons slot="start">
              <IonBackButton defaultHref="/procedimentos" />
            </IonButtons>
            <IonTitle>Editar Procedimento</IonTitle>
          </IonToolbar>
        </IonHeader>
        <IonContent className="ion-padding ion-text-center">
          <div style={{ marginTop: '48px' }}>
            <h2 style={{ color: 'var(--ion-color-danger)', fontWeight: 700 }}>
              Procedimento não encontrado
            </h2>
            <p style={{ color: 'var(--color-text-muted)' }}>
              Não foi possível carregar os dados desse procedimento.
            </p>
            <IonButton shape="round" onClick={() => history.goBack()}>
              Voltar
            </IonButton>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/procedimentos" />
          </IonButtons>
          <IonTitle>Editar Procedimento</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '48px' }}>
            <IonSpinner name="crescent" />
          </div>
        ) : (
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
                  Editar Procedimento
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

                    {/* Arquivo já salvo no servidor */}
                    {anexoExistente && !removerAnexoExistente && arquivos.length === 0 && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '10px 14px',
                          borderRadius: '10px',
                          background: 'var(--color-surface)',
                          border: '1px solid var(--color-divider)',
                          marginBottom: '12px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
                          <IonIcon
                            icon={documentOutline}
                            color="primary"
                            style={{ fontSize: '20px', flexShrink: 0 }}
                          />
                          <div style={{ overflow: 'hidden' }}>
                            <span
                              style={{
                                fontSize: '0.875rem',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                display: 'block',
                              }}
                            >
                              {anexoExistente.nomeArquivo}
                            </span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                              Arquivo atual
                            </span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                          {anexoExistente.urlArquivo && (
                            <IonButton
                              fill="clear"
                              color="primary"
                              size="small"
                              href={anexoExistente.urlArquivo}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <IonIcon slot="icon-only" icon={attachOutline} />
                            </IonButton>
                          )}
                          <IonButton
                            fill="clear"
                            color="danger"
                            size="small"
                            onClick={() => setRemoverAnexoExistente(true)}
                          >
                            <IonIcon slot="icon-only" icon={closeCircle} />
                          </IonButton>
                        </div>
                      </div>
                    )}

                    {/* Aviso quando o arquivo existente foi marcado para remoção */}
                    {removerAnexoExistente && arquivos.length === 0 && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '10px 14px',
                          borderRadius: '10px',
                          background: 'rgba(var(--ion-color-danger-rgb), 0.08)',
                          border: '1px solid var(--ion-color-danger)',
                          marginBottom: '12px',
                        }}
                      >
                        <span style={{ fontSize: '0.875rem', color: 'var(--ion-color-danger)' }}>
                          Arquivo será removido ao salvar
                        </span>
                        <IonButton
                          fill="clear"
                          color="medium"
                          size="small"
                          onClick={() => setRemoverAnexoExistente(false)}
                        >
                          Desfazer
                        </IonButton>
                      </div>
                    )}

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                      style={{ display: 'none' }}
                      onChange={handleFileChange}
                    />

                    {/* Botão de anexar: mostra sempre que não há novo arquivo selecionado */}
                    {arquivos.length === 0 && (
                      <IonButton
                        fill="outline"
                        color="primary"
                        shape="round"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <IonIcon slot="start" icon={attachOutline} />
                        {anexoExistente && !removerAnexoExistente
                          ? 'Substituir arquivo'
                          : 'Anexar arquivo'}
                      </IonButton>
                    )}

                    {/* Novo arquivo selecionado localmente */}
                    {arquivos.length > 0 && (
                      <div
                        style={{
                          marginTop: '8px',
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
                              <div style={{ overflow: 'hidden' }}>
                                <span
                                  style={{
                                    fontSize: '0.875rem',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    display: 'block',
                                  }}
                                >
                                  {file.name}
                                </span>
                                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                                  Novo arquivo
                                </span>
                              </div>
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
                  {submitting ? <IonSpinner name="crescent" /> : 'Salvar'}
                </IonButton>
              </IonCol>
            </IonRow>
          </IonGrid>
        )}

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

export default EditarProcedimento;