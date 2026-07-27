import React, { useState, useEffect, useRef } from 'react';
import {
  IonInput,
  IonButton,
  IonIcon,
  IonList,
  IonItem,
  IonLabel,
  IonChip,
  IonSpinner,
  IonToast,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonCardContent,
} from '@ionic/react';
import {
  calendarOutline,
  timeOutline,
  locationOutline,
  pawOutline,
  attachOutline,
  documentOutline,
  closeCircle,
  checkmarkCircle,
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

const CadastroConsulta: React.FC = () => {
  const history = useHistory();

  // ── Animal ──
  const [animais, setAnimais] = useState<AnimalComFotoResponse[]>([]);
  const [animaisFiltrados, setAnimaisFiltrados] = useState<AnimalComFotoResponse[]>([]);
  const [animalSelecionado, setAnimalSelecionado] = useState<AnimalResponse | null>(null);
  const [searchAnimal, setSearchAnimal] = useState('');
  const [showAnimalDropdown, setShowAnimalDropdown] = useState(false);
  const [loadingAnimais, setLoadingAnimais] = useState(true);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // ── Campos ──
  const [dataConsulta, setDataConsulta] = useState('');
  const [horarioConsulta, setHorarioConsulta] = useState('');
  const [localConsulta, setLocalConsulta] = useState('');
  const [nomeVeterinario, setNomeVeterinario] = useState('');
  const [nomeResponsavel, setNomeResponsavel] = useState('');

  // ── Anexo ──
  const [arquivo, setArquivo] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Date/time picker ──
  const [activeDateField, setActiveDateField] = useState<'data' | 'hora' | null>(null);

  // ── UI ──
  const [toastMsg, setToastMsg] = useState('');
  const [toastColor, setToastColor] = useState('success');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get<AnimalComFotoResponse[]>('/animais')
      .then(({ data }) => {
        setAnimais(data);
        setAnimaisFiltrados(data);
      })
      .catch(() => setAnimais([]))
      .finally(() => setLoadingAnimais(false));
  }, []);

  useEffect(() => {
    const q = searchAnimal.toLowerCase();
    setAnimaisFiltrados(animais.filter((a) => a.animal.nome.toLowerCase().includes(q)));
  }, [searchAnimal, animais]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowAnimalDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleDateSelect = (value: string) => {
    setDataConsulta(value);
    setActiveDateField(null);
  };

  const handleTimeSelect = (value: string) => {
    setHorarioConsulta(value);
    setActiveDateField(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const permitidos = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!permitidos.includes(file.type)) {
      setToastMsg('Apenas PDF, JPEG, PNG e WEBP são permitidos.');
      setToastColor('warning');
      return;
    }
    setArquivo(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async () => {
    if (
      !animalSelecionado ||
      !dataConsulta ||
      !horarioConsulta ||
      !nomeVeterinario ||
      !nomeResponsavel
    ) {
      setToastMsg('Preencha todos os campos obrigatórios.');
      setToastColor('danger');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();

      const dados = JSON.stringify({
        animalId: animalSelecionado.id,
        dataConsulta,
        horarioConsulta,
        localConsulta: localConsulta.trim() || null,
        nomeVeterinario: nomeVeterinario.trim(),
        nomeResponsavel: nomeResponsavel.trim(),
      });

      formData.append('dados', new Blob([dados], { type: 'application/json' }));
      if (arquivo) formData.append('arquivo', arquivo);

      await api.post('/consultas', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setToastMsg('Consulta cadastrada com sucesso!');
      setToastColor('success');
      history.push('/consultas');
    } catch {
      setToastMsg('Erro ao cadastrar consulta.');
      setToastColor('danger');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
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
              Cadastro de Consulta
            </h2>
          </IonCol>
        </IonRow>

        {/* ── DADOS DA CONSULTA ── */}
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
                  Dados da Consulta
                </h3>

                <IonGrid style={{ padding: 0 }}>
                  <IonRow>
                    {/* Animal */}
                    <IonCol size="12">
                      <div ref={dropdownRef} style={{ position: 'relative', marginBottom: '16px' }}>
                        <IonInput
                          label="Animal *"
                          labelPlacement="stacked"
                          fill="outline"
                          placeholder="Buscar animal por nome..."
                          value={animalSelecionado ? animalSelecionado.nome : searchAnimal}
                          onIonInput={(e) => {
                            setSearchAnimal(e.detail.value!);
                            setAnimalSelecionado(null);
                          }}
                          onIonFocus={() => setShowAnimalDropdown(true)}
                          style={{ '--border-radius': '12px' }}
                        >
                          <IonIcon slot="end" icon={pawOutline} color="primary" />
                        </IonInput>

                        {animalSelecionado && (
                          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                            <IonChip color="primary" style={{ borderRadius: '20px' }}>
                              <IonLabel>{animalSelecionado.nome}</IonLabel>
                              <IonIcon
                                icon={closeCircle}
                                onClick={() => {
                                  setAnimalSelecionado(null);
                                  setSearchAnimal('');
                                }}
                              />
                            </IonChip>
                          </div>
                        )}

                        {showAnimalDropdown && !animalSelecionado && (
                          <div
                            style={{
                              position: 'absolute',
                              top: '100%',
                              left: 0,
                              right: 0,
                              background: 'var(--color-surface)',
                              borderRadius: '12px',
                              boxShadow: 'var(--shadow-lg)',
                              zIndex: 999,
                              maxHeight: '200px',
                              overflowY: 'auto',
                              marginTop: '4px',
                            }}
                          >
                            {loadingAnimais ? (
                              <div className="ion-padding ion-text-center">
                                <IonSpinner name="crescent" />
                              </div>
                            ) : animaisFiltrados.length === 0 ? (
                              <div
                                className="ion-padding ion-text-center"
                                style={{ color: 'var(--color-text-muted)' }}
                              >
                                Nenhum animal encontrado
                              </div>
                            ) : (
                              <IonList lines="full" style={{ background: 'transparent' }}>
                                {animaisFiltrados.map((item: AnimalComFotoResponse) => (
                                  <IonItem
                                    key={item.animal.id}
                                    button
                                    onClick={() => {
                                      setAnimalSelecionado(item.animal);
                                      setShowAnimalDropdown(false);
                                    }}
                                  >
                                    <IonLabel>
                                      <h3 style={{ fontWeight: 600 }}>{item.animal.nome}</h3>
                                      <p>
                                        {item.animal.especie} · {item.animal.faseAnimal}
                                      </p>
                                    </IonLabel>
                                  </IonItem>
                                ))}
                              </IonList>
                            )}
                          </div>
                        )}
                      </div>
                    </IonCol>

                    {/* Data */}
                    <IonCol size="12" sizeMd="6">
                      <IonInput
                        label="Data da Consulta *"
                        labelPlacement="stacked"
                        fill="outline"
                        placeholder="Selecione a data"
                        value={formatDateBR(dataConsulta)}
                        readonly
                        onClick={() => setActiveDateField('data')}
                        style={{
                          '--border-radius': '12px',
                          marginBottom: '16px',
                          cursor: 'pointer',
                        }}
                      >
                        <IonIcon slot="end" icon={calendarOutline} color="primary" />
                      </IonInput>
                    </IonCol>

                    {/* Horário */}
                    <IonCol size="12" sizeMd="6">
                      <IonInput
                        label="Horário da Consulta *"
                        labelPlacement="stacked"
                        fill="outline"
                        placeholder="Selecione o horário"
                        value={horarioConsulta}
                        readonly
                        onClick={() => setActiveDateField('hora')}
                        style={{
                          '--border-radius': '12px',
                          marginBottom: '16px',
                          cursor: 'pointer',
                        }}
                      >
                        <IonIcon slot="end" icon={timeOutline} color="primary" />
                      </IonInput>
                    </IonCol>

                    {/* Local */}
                    <IonCol size="12">
                      <IonInput
                        label="Local da consulta"
                        labelPlacement="stacked"
                        fill="outline"
                        placeholder="Ex: Clinica VetCare"
                        value={localConsulta}
                        onIonInput={(e) => setLocalConsulta(e.detail.value!)}
                        style={{ '--border-radius': '12px', marginBottom: '16px' }}
                      >
                        <IonIcon slot="end" icon={locationOutline} color="primary" />
                      </IonInput>
                    </IonCol>

                    {/* Veterinário */}
                    <IonCol size="12" sizeMd="6">
                      <IonInput
                        label="Nome do Veterinário *"
                        labelPlacement="stacked"
                        fill="outline"
                        placeholder="Ex: Dr. João Silva"
                        value={nomeVeterinario}
                        onIonInput={(e) => setNomeVeterinario(e.detail.value!)}
                        style={{ '--border-radius': '12px', marginBottom: '16px' }}
                      />
                    </IonCol>

                    {/* Responsável */}
                    <IonCol size="12" sizeMd="6">
                      <IonInput
                        label="Nome do Responsável *"
                        labelPlacement="stacked"
                        fill="outline"
                        placeholder="Ex: Maria Oliveira"
                        value={nomeResponsavel}
                        onIonInput={(e) => setNomeResponsavel(e.detail.value!)}
                        style={{ '--border-radius': '12px', marginBottom: '16px' }}
                      />
                    </IonCol>
                  </IonRow>
                </IonGrid>
              </IonCardContent>
            </IonCard>
          </IonCol>
        </IonRow>

        {/* ── ANEXO ── */}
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
                  Documento da Consulta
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
                  Anexar documento
                </IonButton>

                {arquivo && (
                  <div
                    style={{
                      marginTop: '16px',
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
                        {arquivo.name}
                      </span>
                    </div>
                    <IonButton
                      fill="clear"
                      color="danger"
                      size="small"
                      onClick={() => setArquivo(null)}
                      style={{ flexShrink: 0 }}
                    >
                      <IonIcon slot="icon-only" icon={closeCircle} />
                    </IonButton>
                  </div>
                )}

                <p
                  style={{
                    margin: '12px 0 0',
                    fontSize: '0.78rem',
                    color: 'var(--color-text-muted)',
                  }}
                >
                  Formatos aceitos: PDF, JPEG, PNG, WEBP · Máx. 10 MB
                </p>
              </IonCardContent>
            </IonCard>
          </IonCol>
        </IonRow>

        {/* ── ACTIONS ── */}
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
              onClick={handleSubmit}
              disabled={submitting}
              style={{ minWidth: '120px' }}
            >
              {submitting ? <IonSpinner name="crescent" /> : 'Cadastrar'}
            </IonButton>
          </IonCol>
        </IonRow>
      </IonGrid>

      <DatePickerModal
        isOpen={activeDateField === 'data'}
        onClose={() => setActiveDateField(null)}
        presentation="date"
        onSelect={handleDateSelect}
      />
      <DatePickerModal
        isOpen={activeDateField === 'hora'}
        onClose={() => setActiveDateField(null)}
        presentation="time"
        onSelect={handleTimeSelect}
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

export default CadastroConsulta;