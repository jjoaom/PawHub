import React, { useState, useEffect, useRef } from 'react';
import {
  IonButton,
  IonIcon,
  IonSearchbar,
  IonModal,
  IonInput,
  IonSpinner,
  IonToast,
  IonFab,
  IonFabButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  IonChip,
  IonLabel,
  IonList,
  IonItem,
} from '@ionic/react';
import {
  addOutline,
  calendarOutline,
  timeOutline,
  createOutline,
  trashOutline,
  clipboard,
  pawOutline,
  personOutline,
  locationOutline,
  closeCircle,
  checkmarkCircle,
  documentOutline,
  attachOutline,
} from 'ionicons/icons';
import { useHistory, useLocation } from 'react-router-dom';
import { api } from '../../utils/api';
import DatePickerModal from '../../components/DatePickerModal';
import EntityDetailsModal from '../../components/details-modal/EntityDetailsModal';
import { formatDateBR } from '../../utils/dateUtils';

interface Animal {
  id: number;
  nome: string;
  especie: string;
  faseAnimal: string;
  status: string;
}

interface AnimalComFotoResponse {
  animal: Animal;
  urlFoto: string | null;
}

interface Anexo {
  id: number;
  nomeArquivo: string;
  tipoMime: string;
  urlDownload: string;
}

interface Consulta {
  id: number;
  animalId: number;
  nomeAnimal: string;
  dataConsulta: string;
  horarioConsulta: string;
  localConsulta?: string | null;
  nomeVeterinario: string;
  nomeResponsavel: string;
  anexos: Anexo[];
}

const ListaConsultas: React.FC = () => {
  const history = useHistory();
  const location = useLocation();

  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [consultasFiltradas, setConsultasFiltradas] = useState<Consulta[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const [toastMsg, setToastMsg] = useState('');
  const [toastColor, setToastColor] = useState<'success' | 'danger'>('success');

  // ── Detail Modal ──
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedConsulta, setSelectedConsulta] = useState<any>(null);

  // ── Delete ──
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [consultaToDelete, setConsultaToDelete] = useState<Consulta | null>(null);

  // ── Edit ──
  const [showEditModal, setShowEditModal] = useState(false);
  const [consultaToEdit, setConsultaToEdit] = useState<Consulta | null>(null);
  const [editDataConsulta, setEditDataConsulta] = useState('');
  const [editHorario, setEditHorario] = useState('');
  const [editLocalConsulta, setEditLocalConsulta] = useState('');
  const [editVeterinario, setEditVeterinario] = useState('');
  const [editResponsavel, setEditResponsavel] = useState('');
  const [editAnimal, setEditAnimal] = useState<Animal | null>(null);
  const [searchAnimalEdit, setSearchAnimalEdit] = useState('');
  const [showAnimalDropdownEdit, setShowAnimalDropdownEdit] = useState(false);
  const [todosAnimais, setTodosAnimais] = useState<Animal[]>([]);
  const [animaisFiltradosEdit, setAnimaisFiltradosEdit] = useState<Animal[]>([]);
  const [loadingAnimais, setLoadingAnimais] = useState(false);
  const [editArquivo, setEditArquivo] = useState<File | null>(null);
  const [editAnexoExistente, setEditAnexoExistente] = useState<Anexo | null>(null);
  const [removerAnexoExistente, setRemoverAnexoExistente] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropdownEditRef = useRef<HTMLDivElement>(null);
  const [activeDateField, setActiveDateField] = useState<'data' | 'hora' | null>(null);
  const [submittingEdit, setSubmittingEdit] = useState(false);

  // ── Fetch ──
  const fetchConsultas = async () => {
    setLoading(true);
    try {
      const res = await api.get('/consultas');
      setConsultas(res.data);
      setConsultasFiltradas(res.data);
    } catch {
      setToastMsg('Erro ao carregar consultas.');
      setToastColor('danger');
    } finally {
      setLoading(false);
    }
  };

  const fetchAnimais = async () => {
    setLoadingAnimais(true);
    try {
      const res = await api.get<AnimalComFotoResponse[]>('/animais');
      const animais: Animal[] = res.data.map((item: AnimalComFotoResponse) => item.animal);
      setTodosAnimais(animais);
      setAnimaisFiltradosEdit(animais);
    } catch {
      setTodosAnimais([]);
    } finally {
      setLoadingAnimais(false);
    }
  };

  useEffect(() => {
    fetchConsultas();
    fetchAnimais();
  }, [location.pathname]);

  useEffect(() => {
    const q = searchTerm.toLowerCase();
    setConsultasFiltradas(
      consultas.filter(
        (c) =>
          c.nomeAnimal.toLowerCase().includes(q) ||
          (c.localConsulta ?? '').toLowerCase().includes(q) ||
          c.nomeVeterinario.toLowerCase().includes(q) ||
          c.nomeResponsavel.toLowerCase().includes(q),
      ),
    );
  }, [searchTerm, consultas]);

  useEffect(() => {
    const q = searchAnimalEdit.toLowerCase();
    setAnimaisFiltradosEdit(todosAnimais.filter((a) => a.nome.toLowerCase().includes(q)));
  }, [searchAnimalEdit, todosAnimais]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownEditRef.current && !dropdownEditRef.current.contains(e.target as Node)) {
        setShowAnimalDropdownEdit(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const baixarAnexo = async (anexo: Anexo) => {
    try {
      const res = await api.get(anexo.urlDownload, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = anexo.nomeArquivo;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      setToastMsg('Erro ao baixar anexo.');
      setToastColor('danger');
    }
  };

  // ── Delete ──
  const confirmDelete = async () => {
    if (!consultaToDelete) return;
    try {
      await api.delete(`/consultas/${consultaToDelete.id}`);
      setConsultas((prev) => prev.filter((c) => c.id !== consultaToDelete.id));
      setToastMsg('Consulta excluída.');
      setToastColor('success');
    } catch {
      setToastMsg('Erro ao excluir.');
      setToastColor('danger');
    } finally {
      setShowDeleteModal(false);
      setConsultaToDelete(null);
    }
  };

  // ── Edit ──
  const openEditModal = (consulta: Consulta) => {
    setConsultaToEdit(consulta);
    setEditDataConsulta(consulta.dataConsulta);
    setEditHorario(consulta.horarioConsulta);
    setEditLocalConsulta(consulta.localConsulta ?? '');
    setEditVeterinario(consulta.nomeVeterinario);
    setEditResponsavel(consulta.nomeResponsavel);
    const animal = todosAnimais.find((a) => a.id === consulta.animalId) ?? null;
    setEditAnimal(animal);
    setSearchAnimalEdit(animal?.nome ?? '');
    setEditArquivo(null);
    setEditAnexoExistente(consulta.anexos?.[0] ?? null);
    setRemoverAnexoExistente(false);
    setShowEditModal(true);
  };

  const saveEdit = async () => {
    if (!consultaToEdit || !editAnimal || !editDataConsulta || !editHorario || !editVeterinario || !editResponsavel) {
      setToastMsg('Preencha todos os campos obrigatórios.');
      setToastColor('danger');
      return;
    }

    setSubmittingEdit(true);
    try {
      const formData = new FormData();
      const dados = JSON.stringify({
        animalId: editAnimal.id,
        dataConsulta: editDataConsulta,
        horarioConsulta: editHorario,
        localConsulta: editLocalConsulta.trim() || null,
        nomeVeterinario: editVeterinario.trim(),
        nomeResponsavel: editResponsavel.trim(),
      });
      formData.append('dados', new Blob([dados], { type: 'application/json' }));
      if (editArquivo) formData.append('arquivo', editArquivo);

      await api.put(`/consultas/${consultaToEdit.id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (removerAnexoExistente && editAnexoExistente && !editArquivo) {
        await api.delete(`/anexos/${editAnexoExistente.id}`);
      }

      setToastMsg('Consulta atualizada com sucesso!');
      setToastColor('success');
      fetchConsultas();
      setShowEditModal(false);
    } catch {
      setToastMsg('Erro ao atualizar.');
      setToastColor('danger');
    } finally {
      setSubmittingEdit(false);
    }
  };

  return (
    <>
      <div style={{ maxWidth: '860px', margin: '0 auto', paddingBottom: '100px' }}>
        <div className="ion-padding" style={{ paddingBottom: 0 }}>
          <h2
            style={{
              fontWeight: 700,
              margin: '16px 0',
              fontSize: '1.5rem',
              color: 'var(--color-primary)',
            }}
          >
            Lista de Consultas
          </h2>
          <IonSearchbar
            value={searchTerm}
            onIonInput={(e) => setSearchTerm(e.detail.value!)}
            placeholder="Buscar por animal, local, veterinario ou responsavel..."
            style={
              {
                padding: 0,
                '--border-radius': '12px',
                '--color': 'var(--color-text)',
                '--placeholder-color': 'var(--color-text-muted)',
                '--icon-color': 'var(--color-text-muted)',
                '--background': 'var(--color-surface-alt)',
              } as React.CSSProperties
            }
          />
        </div>

        {loading ? (
          <div className="ion-text-center ion-padding ion-margin-top">
            <IonSpinner name="crescent" />
          </div>
        ) : consultasFiltradas.length === 0 ? (
          <div className="ion-text-center ion-padding" style={{ marginTop: '32px' }}>
            <IonIcon
              icon={clipboard}
              style={{ fontSize: '48px', color: 'var(--color-text-muted)' }}
            />
            <p style={{ color: 'var(--color-text-muted)' }}>Nenhuma consulta encontrada.</p>
          </div>
        ) : (
          <IonGrid className="ion-padding">
            <IonRow>
              {consultasFiltradas.map((consulta) => (
                <IonCol size="12" sizeMd="6" key={consulta.id}>
                  <IonCard
                    button
                    color="surface"
                    onClick={() => { setSelectedConsulta(consulta); setShowDetailModal(true); }}
                    style={{
                      borderRadius: '16px',
                      boxShadow: 'var(--shadow-sm)',
                      margin: 0,
                      height: '100%',
                    }}
                  >
                    <IonCardHeader>
                      <IonCardTitle
                        style={{
                          fontSize: '1.1rem',
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                        }}
                      >
                        <IonIcon icon={clipboard} style={{ color: 'var(--color-consulta)' }} />
                        {consulta.nomeAnimal}
                      </IonCardTitle>
                    </IonCardHeader>
                    <IonCardContent>
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px',
                          fontSize: '0.9rem',
                          marginBottom: '12px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <IonIcon icon={calendarOutline} color="medium" />
                          <strong>Data:</strong> {formatDateBR(consulta.dataConsulta)}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <IonIcon icon={timeOutline} color="medium" />
                          <strong>Horário:</strong> {consulta.horarioConsulta}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <IonIcon icon={locationOutline} color="medium" />
                          <strong>Local:</strong> {consulta.localConsulta || '---'}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <IonIcon icon={personOutline} color="medium" />
                          <strong>Veterinário:</strong> {consulta.nomeVeterinario}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <IonIcon icon={pawOutline} color="medium" />
                          <strong>Responsável:</strong> {consulta.nomeResponsavel}
                        </div>
                      </div>

                      {consulta.anexos?.length > 0 && (
                        <div style={{ marginBottom: '12px' }}>
                          <div
                            style={{
                              fontSize: '0.85rem',
                              fontWeight: 600,
                              marginBottom: '8px',
                              color: 'var(--color-text)',
                            }}
                          >
                            Documentos:
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {consulta.anexos.map((anexo) => (
                              <IonButton
                                key={anexo.id}
                                fill="outline"
                                size="small"
                                color="medium"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  baixarAnexo(anexo);
                                }}
                                style={{ justifyContent: 'flex-start' }}
                              >
                                <IonIcon slot="start" icon={documentOutline} />
                                {anexo.nomeArquivo}
                              </IonButton>
                            ))}
                          </div>
                        </div>
                      )}

                      <div
                        style={{
                          display: 'flex',
                          gap: '8px',
                          marginTop: 'auto',
                          borderTop: '1px solid var(--color-divider)',
                          paddingTop: '12px',
                        }}
                      >
                        <IonButton
                          fill="clear"
                          color="primary"
                          size="small"
                          onClick={() => openEditModal(consulta)}
                        >
                          <IonIcon slot="start" icon={createOutline} />
                          Editar
                        </IonButton>
                          <IonButton
                            fill="clear"
                            color="danger"
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              setConsultaToDelete(consulta);
                              setShowDeleteModal(true);
                            }}
                        >
                          <IonIcon slot="start" icon={trashOutline} />
                          Excluir
                        </IonButton>
                      </div>
                    </IonCardContent>
                  </IonCard>
                </IonCol>
              ))}
            </IonRow>
          </IonGrid>
        )}
      </div>

      {/* ── FAB ── */}
      <IonFab vertical="bottom" horizontal="end" slot="fixed">
        <IonFabButton color="primary" onClick={() => history.push('/consultas/novo')}>
          <IonIcon icon={addOutline} />
        </IonFabButton>
      </IonFab>

      {/* ── DETAIL MODAL ── */}
      <EntityDetailsModal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        type="consulta"
        data={selectedConsulta}
      />

      {/* ── EDIT MODAL ── */}
      <IonModal
        isOpen={showEditModal}
        onDidDismiss={() => setShowEditModal(false)}
        style={{ '--border-radius': '20px' }}
      >
        <div className="ion-padding" style={{ background: 'var(--color-surface)', borderRadius: '20px', overflowY: 'auto', maxHeight: '90vh' }}>
          <h3 style={{ fontWeight: 700, margin: '0 0 20px' }}>Editar Consulta</h3>

          <IonGrid style={{ padding: 0 }}>
            <IonRow>
              {/* Animal */}
              <IonCol size="12">
                <div ref={dropdownEditRef} style={{ position: 'relative', marginBottom: '16px' }}>
                  <IonInput
                    label="Animal *"
                    labelPlacement="stacked"
                    fill="outline"
                    placeholder="Buscar animal por nome..."
                    value={editAnimal ? editAnimal.nome : searchAnimalEdit}
                    onIonInput={(e) => {
                      setSearchAnimalEdit(e.detail.value!);
                      setEditAnimal(null);
                    }}
                    onIonFocus={() => setShowAnimalDropdownEdit(true)}
                    style={{ '--border-radius': '12px' }}
                  >
                    <IonIcon slot="end" icon={pawOutline} color="primary" />
                  </IonInput>

                  {editAnimal && (
                    <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                      <IonChip color="primary" style={{ borderRadius: '20px' }}>
                        <IonLabel>{editAnimal.nome}</IonLabel>
                        <IonIcon
                          icon={closeCircle}
                          onClick={() => {
                            setEditAnimal(null);
                            setSearchAnimalEdit('');
                          }}
                        />
                      </IonChip>
                    </div>
                  )}

                  {showAnimalDropdownEdit && !editAnimal && (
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
                      ) : animaisFiltradosEdit.length === 0 ? (
                        <div
                          className="ion-padding ion-text-center"
                          style={{ color: 'var(--color-text-muted)' }}
                        >
                          Nenhum animal encontrado
                        </div>
                      ) : (
                        <IonList lines="full" style={{ background: 'transparent' }}>
                          {animaisFiltradosEdit.map((animal: Animal) => (
                            <IonItem
                              key={animal.id}
                              button
                              onClick={() => {
                                setEditAnimal(animal);
                                setShowAnimalDropdownEdit(false);
                              }}
                            >
                              <IonLabel>
                                <h3 style={{ fontWeight: 600 }}>{animal.nome}</h3>
                                <p>{animal.especie} · {animal.faseAnimal}</p>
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
                  value={formatDateBR(editDataConsulta)}
                  readonly
                  onClick={() => setActiveDateField('data')}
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
                  placeholder="Selecione o horário"
                  value={editHorario}
                  readonly
                  onClick={() => setActiveDateField('hora')}
                  style={{ '--border-radius': '12px', marginBottom: '16px', cursor: 'pointer' }}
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
                  value={editLocalConsulta}
                  onIonInput={(e) => setEditLocalConsulta(e.detail.value!)}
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
                  value={editVeterinario}
                  onIonInput={(e) => setEditVeterinario(e.detail.value!)}
                  style={{ '--border-radius': '12px', marginBottom: '16px' }}
                />
              </IonCol>

              {/* Responsável */}
              <IonCol size="12" sizeMd="6">
                <IonInput
                  label="Nome do Responsável *"
                  labelPlacement="stacked"
                  fill="outline"
                  value={editResponsavel}
                  onIonInput={(e) => setEditResponsavel(e.detail.value!)}
                  style={{ '--border-radius': '12px', marginBottom: '16px' }}
                />
              </IonCol>

              {/* Documentos */}
              <IonCol size="12">
                <div
                  style={{
                    borderRadius: '16px',
                    border: '1px solid var(--color-divider)',
                    padding: '16px',
                    background: 'var(--color-surface-alt)',
                  }}
                >
                  <p style={{ fontWeight: 700, margin: '0 0 12px', color: 'var(--color-text)' }}>
                    Comprovantes
                  </p>

                  {/* Arquivo já salvo no servidor */}
                  {editAnexoExistente && !removerAnexoExistente && !editArquivo && (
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
                            {editAnexoExistente.nomeArquivo}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                            Arquivo atual
                          </span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                        {editAnexoExistente.urlDownload && (
                          <IonButton
                            fill="clear"
                            color="primary"
                            size="small"
                            onClick={() => baixarAnexo(editAnexoExistente!)}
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
                  {removerAnexoExistente && !editArquivo && (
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
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setEditArquivo(file);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                  />

                  {/* Botão de anexar: mostra sempre que não há novo arquivo selecionado */}
                  {!editArquivo && (
                    <IonButton
                      fill="outline"
                      color="primary"
                      shape="round"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <IonIcon slot="start" icon={attachOutline} />
                      {editAnexoExistente && !removerAnexoExistente
                        ? 'Substituir arquivo'
                        : 'Anexar arquivo'}
                    </IonButton>
                  )}

                  {/* Novo arquivo selecionado localmente */}
                  {editArquivo && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 14px',
                        borderRadius: '10px',
                        background: 'var(--color-surface)',
                        border: '1px solid var(--color-divider)',
                        marginTop: '8px',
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
                            {editArquivo.name}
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
                        onClick={() => setEditArquivo(null)}
                        style={{ flexShrink: 0 }}
                      >
                        <IonIcon slot="icon-only" icon={closeCircle} />
                      </IonButton>
                    </div>
                  )}

                  <p style={{ margin: '12px 0 0', fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                    Formatos aceitos: PDF, JPEG, PNG, WEBP · Máx. 10 MB por arquivo
                  </p>
                </div>
              </IonCol>
            </IonRow>
          </IonGrid>

          <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
            <IonButton
              fill="outline"
              color="medium"
              expand="block"
              style={{ flex: 1 }}
              onClick={() => setShowEditModal(false)}
            >
              Cancelar
            </IonButton>
            <IonButton
              color="primary"
              expand="block"
              style={{ flex: 1 }}
              onClick={saveEdit}
              disabled={submittingEdit}
            >
              {submittingEdit ? <IonSpinner name="crescent" /> : 'Salvar'}
            </IonButton>
          </div>
        </div>
      </IonModal>

      <DatePickerModal
        isOpen={activeDateField === 'data'}
        onClose={() => setActiveDateField(null)}
        onSelect={(value) => { setEditDataConsulta(value); setActiveDateField(null); }}
        presentation="date"
      />

      <DatePickerModal
        isOpen={activeDateField === 'hora'}
        onClose={() => setActiveDateField(null)}
        onSelect={(value) => { setEditHorario(value); setActiveDateField(null); }}
        presentation="time"
      />

      {/* ── DELETE MODAL ── */}
      <IonModal
        isOpen={showDeleteModal}
        onDidDismiss={() => setShowDeleteModal(false)}
        style={{ '--height': 'auto', alignItems: 'center', justifyContent: 'center' }}
      >
        <div
          className="ion-padding"
          style={{ background: 'var(--color-surface)', borderRadius: '20px', margin: '24px' }}
        >
          <h3 style={{ fontWeight: 700, margin: '0 0 16px' }}>Excluir Consulta?</h3>
          <p style={{ margin: '0 0 24px', color: 'var(--color-text-muted)' }}>
            Tem certeza que deseja excluir a consulta de "{consultaToDelete?.nomeAnimal}" com{' '}
            {consultaToDelete?.nomeVeterinario}? Esta ação não pode ser desfeita.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <IonButton fill="clear" color="medium" onClick={() => setShowDeleteModal(false)}>
              Cancelar
            </IonButton>
            <IonButton color="danger" shape="round" onClick={confirmDelete}>
              Excluir
            </IonButton>
          </div>
        </div>
      </IonModal>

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

export default ListaConsultas;