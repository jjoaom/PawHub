import React, { useState, useEffect, useRef } from 'react';

import {
  IonButton,
  IonIcon,
  IonSearchbar,
  IonModal,
  IonInput,
  IonSelect,
  IonSelectOption,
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
import { TbVaccine } from 'react-icons/tb';
import {
  addOutline,
  calendarOutline,
  createOutline,
  trashOutline,
  pawOutline,
  timeOutline,
  closeCircle,
  checkmarkCircle,
} from 'ionicons/icons';
import { useHistory, useLocation } from 'react-router-dom';
import EntityDetailsModal from '../../components/details-modal/EntityDetailsModal';
import { api } from '../../utils/api';
import { groupByMonth } from '../../utils/dateGrouping';
import DatePickerModal from '../../components/DatePickerModal';
import { formatDateBR } from '../../utils/dateUtils';

const DOSAGEM_OPTIONS = ['PRIMEIRA', 'SEGUNDA', 'TERCEIRA', 'REFORCOANUAL'];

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

interface Vacina {
  id: number;
  name: string;
  description: string;
  species: string;
  dosagem: string;
  local_aplicacao: string;
  data_aplicacao: string;
  data_inicial: string;
  data_proxima: string;
  ciclos: number;
  animais: Animal[];
  anexos: Anexo[];
}
const ListaVacinas: React.FC = () => {
  const history = useHistory();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Vacina | null>(null);
  const [type, setType] = useState<'vacinas'>('vacinas');

  const [vacinas, setVacinas] = useState<Vacina[]>([]);
  const [vacinasFiltradas, setVacinasFiltradas] = useState<Vacina[]>([]);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const [toastMsg, setToastMsg] = useState('');
  const [toastColor, setToastColor] = useState<'success' | 'danger'>('success');

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [vacinaToDelete, setVacinaToDelete] = useState<Vacina | null>(null);

  const [showEditModal, setShowEditModal] = useState(false);
  const [vacinaToEdit, setVacinaToEdit] = useState<Vacina | null>(null);

  const [editNome, setEditNome] = useState('');
  const [editDescricao, setEditDescricao] = useState('');
  const [editEspecie, setEditEspecie] = useState('');
  const [editDosagem, setEditDosagem] = useState('');
  const [editLocal, setEditLocal] = useState('');
  const [editDataAplicacao, setEditDataAplicacao] = useState('');
  const [editDataInicial, setEditDataInicial] = useState('');
  const [editDataProxima, setEditDataProxima] = useState('');
  const [editCiclos, setEditCiclos] = useState('');
  const [editAnimaisSelecionados, setEditAnimaisSelecionados] = useState<Animal[]>([]);

  const [todosAnimais, setTodosAnimais] = useState<Animal[]>([]);
  const [animaisFiltradosEdit, setAnimaisFiltradosEdit] = useState<Animal[]>([]);
  const [searchAnimalEdit, setSearchAnimalEdit] = useState('');
  const [showAnimalDropdownEdit, setShowAnimalDropdownEdit] = useState(false);
  const [loadingAnimais, setLoadingAnimais] = useState(false);

  const dropdownEditRef = useRef<HTMLDivElement>(null);
  const [activeDateField, setActiveDateField] = useState<string | null>(null);

  const normalizeAnimais = (data: Array<Animal | AnimalComFotoResponse>) =>
    data.map((item) => ('animal' in item ? item.animal : item));

  // API CALLS (AXIOS)

  const fetchVacinas = async () => {
    setLoading(true);

    try {
      const res = await api.get('/vacinas');

      setVacinas(res.data);
    } catch {
      setToastMsg('Erro ao carregar vacinas.');
      setToastColor('danger');
    } finally {
      setLoading(false);
      setLoaded(true);
    }
  };

  const fetchAnimais = async () => {
    setLoadingAnimais(true);
    try {
      const res = await api.get('/animais');
      const animais = normalizeAnimais(res.data);
      setTodosAnimais(animais);
      setAnimaisFiltradosEdit(animais);
    } catch {
      setTodosAnimais([]);
    } finally {
      setLoadingAnimais(false);
    }
  };

  useEffect(() => {
    fetchVacinas();
    fetchAnimais();
  }, [location.pathname]);

  // useEffect(() => {
  //   const q = searchTerm.toLowerCase();
  //   const filtered = vacinas.filter((v) =>
  //     v.name?.toLowerCase().includes(searchTerm.toLowerCase()),
  //   );
  //   setVacinasFiltradas(filtered);
  // }, [searchTerm, vacinas]);

  useEffect(() => {
    const q = (searchAnimalEdit || '').toLowerCase();
    const filtered = todosAnimais.filter((a) => (a.nome || '').toLowerCase().includes(q));
    setAnimaisFiltradosEdit(filtered);
  }, [searchAnimalEdit, todosAnimais]);

  useEffect(() => {
    const filtered = vacinas.filter((v) =>
      `${v.name ?? ''} ${v.description ?? ''}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase()),
    );
    setVacinasFiltradas(filtered);
  }, [searchTerm, vacinas]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownEditRef.current && !dropdownEditRef.current.contains(e.target as Node)) {
        setShowAnimalDropdownEdit(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const confirmDelete = async () => {
    if (!vacinaToDelete) return;

    try {
      await api.delete(`/vacinas/${vacinaToDelete.id}`);

      setVacinas((prev) => prev.filter((v) => v.id !== vacinaToDelete.id));

      setToastMsg('Vacina excluída.');
      setToastColor('success');
    } catch {
      setToastMsg('Erro ao excluir.');
      setToastColor('danger');
    } finally {
      setShowDeleteModal(false);
      setVacinaToDelete(null);
    }
  };

  const openEditModal = (vacina: Vacina) => {
    setVacinaToEdit(vacina);
    setShowEditModal(true);

    setEditNome(vacina.name);
    setEditDescricao(vacina.description);
    setEditEspecie(vacina.species);
    setEditDosagem(vacina.dosagem);
    setEditLocal(vacina.local_aplicacao);
    setEditDataAplicacao(vacina.data_aplicacao);
    setEditDataInicial(vacina.data_inicial);
    setEditDataProxima(vacina.data_proxima);
    setEditCiclos(String(vacina.ciclos ?? 0));
    setEditAnimaisSelecionados(vacina.animais ?? []);
  };

  const toggleAnimalEdit = (animal: Animal) => {
    setEditAnimaisSelecionados((prev) =>
      prev.some((a) => a.id === animal.id)
        ? prev.filter((a) => a.id !== animal.id)
        : [...prev, animal],
    );
  };

  const removeAnimalEdit = (id: number) => {
    setEditAnimaisSelecionados((prev) => prev.filter((a) => a.id !== id));
  };

  const handleDateSelect = (field: string, value: string) => {
    const date = value?.split('T')[0] ?? '';

    if (field === 'dataAplicacao') setEditDataAplicacao(date);
    if (field === 'dataInicial') setEditDataInicial(date);
    if (field === 'dataProxima') setEditDataProxima(date);

    setActiveDateField(null);
  };

  const editFormValido =
    !!editNome?.trim() &&
    !!editDosagem &&
    !!editLocal?.trim() &&
    !!editDataAplicacao &&
    editAnimaisSelecionados.length > 0;

  const saveEdit = async () => {
    if (!vacinaToEdit) return;

    if (!editNome?.trim()) {
      setToastMsg('Informe o nome da vacina.');
      setToastColor('danger');
      return;
    }
    if (!editDosagem) {
      setToastMsg('Selecione a dosagem.');
      setToastColor('danger');
      return;
    }
    if (!editLocal?.trim()) {
      setToastMsg('Informe o local da aplicação.');
      setToastColor('danger');
      return;
    }
    if (!editDataAplicacao) {
      setToastMsg('Informe a data da aplicação.');
      setToastColor('danger');
      return;
    }
    if (editAnimaisSelecionados.length === 0) {
      setToastMsg('Selecione pelo menos um animal.');
      setToastColor('danger');
      return;
    }

    const body = {
      name: editNome.trim(),
      description: editDescricao,
      species: editEspecie,
      dosagem: editDosagem,
      local_aplicacao: editLocal.trim(),
      data_aplicacao: editDataAplicacao,
      data_inicial: editDataInicial || null,
      data_proxima: editDataProxima || null,
      ciclos: parseInt(editCiclos) || 0,
      animaisIds: editAnimaisSelecionados.map((a) => a.id),
    };

    try {
      await api.put(`/vacinas/${vacinaToEdit.id}`, body);

      setToastMsg('Vacina atualizada com sucesso!');
      setToastColor('success');

      fetchVacinas();
      setShowEditModal(false);
    } catch {
      setToastMsg('Erro ao atualizar.');
      setToastColor('danger');
    }
  };

  const baixarAnexo = async (anexo: Anexo) => {
    try {
      const res = await api.get(anexo.urlDownload, {
        responseType: 'blob',
      });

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
  console.log({
  loading,
  loaded,
  vacinas: vacinas.length,
  vacinasFiltradas: vacinasFiltradas.length,
});

  return (
    <>
      <div
        style={{ maxWidth: '860px', margin: '0 auto', paddingBottom: '100px' }}
        data-a11y-warning="color-contrast"
      >
        <div
          className="ion-padding"
          style={{ paddingBottom: 0 }}
          data-a11y-warning="color-contrast"
        >
          <h2
            style={{
              fontWeight: 700,
              margin: '16px 0',
              fontSize: '1.5rem',
              color: 'var(--color-primary)',
            }}
            data-a11y-warning="color-contrast"
          >
            Lista de Vacinas
          </h2>
          <IonSearchbar
            value={searchTerm}
            onIonInput={(e) => setSearchTerm(e.detail.value ?? '')}
            placeholder="Buscar por vacina..."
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
            data-a11y-warning="color-contrast"
          />
        </div>

        {!loaded || loading ? (
          <div className="ion-text-center ion-padding ion-margin-top">
            <IonSpinner name="crescent" />
          </div>
        ) : vacinasFiltradas.length === 0 ? (
          <div className="ion-text-center ion-padding" style={{ marginTop: '32px' }}>
            <TbVaccine
              style={{ fontSize: '48px', color: 'var(--color-text-muted)', display: 'block', margin: '0 auto' }}
            />
            <p style={{ color: 'var(--color-text-muted)' }}>Nenhuma vacina encontrada.</p>
          </div>
        ) : (
          <IonGrid className="ion-padding">
            {groupByMonth(
              vacinasFiltradas.map((v) => ({
                ...v,
                data_aplicacao: v.data_aplicacao || new Date().toISOString().split('T')[0],
              })),
              'data_aplicacao',
            ).map((group) => (
              <div key={group.monthKey}>
                {/* Header do mês */}
                <div
                  style={{
                    fontSize: '1.1rem',
                    fontWeight: 700,
                    color: 'var(--color-primary)',
                    margin: '24px 0 16px 0',
                    paddingLeft: '8px',
                    borderLeft: '4px solid var(--color-primary)',
                  }}
                >
                  Vacinas de {group.monthLabel}
                </div>

                {/* Cards do mês */}
                <IonRow>
                  {group.items.map((vacina) => (
                    <IonCol size="12" sizeMd="6" key={vacina.id}>
                      <IonCard
                        button
                        onClick={() => {
                          setSelected(vacina);
                          setType('vacinas');
                          setOpen(true);
                        }}
                        color="surface"
                        style={{
                          borderRadius: '16px',
                          boxShadow: 'var(--shadow-sm)',
                          margin: 0,
                          height: '100%',
                          cursor: 'pointer',
                        }}
                        data-a11y-warning="color-contrast"
                      >
                        <IonCardHeader>
                          <IonCardTitle
                            style={{
                              fontSize: '1.2rem',
                              fontWeight: 700,
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                            }}
                            data-a11y-warning="color-contrast"
                          >
                            <span
                              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                              data-a11y-warning="color-contrast"
                            >
                              <TbVaccine style={{ fontSize: '1.2rem', flexShrink: 0, color: 'var(--color-vacina)' }} /> {vacina.name || 'Vacina sem nome'}
                            </span>
                            <IonChip
                              color="secondary"
                              style={{ margin: 0 }}
                              data-a11y-warning="color-contrast"
                            >
                              <IonLabel>{vacina.dosagem || ''}</IonLabel>
                            </IonChip>
                          </IonCardTitle>
                        </IonCardHeader>
                        <IonCardContent>
                          <p
                            style={{
                              margin: '0 0 12px',
                              fontSize: '0.9rem',
                              color: 'var(--color-text-muted)',
                            }}
                            data-a11y-warning="color-contrast"
                          >
                            {vacina.description || 'Sem descrição.'}
                          </p>
                          <div
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '6px',
                              fontSize: '0.9rem',
                              marginBottom: '16px',
                            }}
                            data-a11y-warning="color-contrast"
                          >
                            <div
                              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                              data-a11y-warning="color-contrast"
                            >
                              <IonIcon icon={timeOutline} color="medium" />
                              <strong>Aplicação:</strong> {formatDateBR(vacina.data_aplicacao)}
                            </div>
                            {vacina.data_proxima && (
                              <div
                                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                                data-a11y-warning="color-contrast"
                              >
                                <IonIcon icon={calendarOutline} color="medium" />
                                <strong>Próxima:</strong> {formatDateBR(vacina.data_proxima)}
                              </div>
                            )}
                          </div>
                          {vacina.animais?.length > 0 && (
                            <div
                              style={{ marginBottom: '16px' }}
                              data-a11y-warning="color-contrast"
                            >
                              <div
                                style={{
                                  fontSize: '0.85rem',
                                  fontWeight: 600,
                                  marginBottom: '8px',
                                  color: 'var(--color-text)',
                                }}
                                data-a11y-warning="color-contrast"
                              >
                                Animais vinculados:
                              </div>
                              <div
                                style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}
                                data-a11y-warning="color-contrast"
                              >
                                {vacina.animais.map((a) => (
                                  <IonChip
                                    key={a.id}
                                    color="primary"
                                    outline
                                    style={{ margin: 0, height: '24px' }}
                                    data-a11y-warning="color-contrast"
                                  >
                                    <IonIcon icon={pawOutline} />
                                    <IonLabel
                                      style={{ fontSize: '0.75rem' }}
                                      data-a11y-warning="color-contrast"
                                    >
                                      {a.nome}
                                    </IonLabel>
                                  </IonChip>
                                ))}
                              </div>
                            </div>
                          )}

                          {vacina.anexos?.length > 0 && (
                            <div
                              style={{ marginBottom: '16px' }}
                              data-a11y-warning="color-contrast"
                            >
                              <div
                                style={{
                                  fontSize: '0.85rem',
                                  fontWeight: 600,
                                  marginBottom: '8px',
                                  color: 'var(--color-text)',
                                }}
                                data-a11y-warning="color-contrast"
                              >
                                Anexos:
                              </div>

                              <div
                                style={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '8px',
                                }}
                                data-a11y-warning="color-contrast"
                              >
                                {vacina.anexos.map((anexo) => (
                                  <IonButton
                                    key={anexo.id}
                                    fill="outline"
                                    size="small"
                                    color="medium"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      baixarAnexo(anexo);
                                    }}
                                    style={{
                                      justifyContent: 'flex-start',
                                    }}
                                    data-a11y-warning="color-contrast"
                                  >
                                    📄 {anexo.nomeArquivo}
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
                            data-a11y-warning="color-contrast"
                          >
                            <IonButton
                              fill="clear"
                              color="primary"
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                openEditModal(vacina);
                              }}
                              style={{ margin: 0 }}
                              data-a11y-warning="color-contrast"
                            >
                              <IonIcon slot="start" icon={createOutline} /> Editar
                            </IonButton>
                            <IonButton
                              fill="clear"
                              color="danger"
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                setVacinaToDelete(vacina);
                                setShowDeleteModal(true);
                              }}
                              style={{ margin: 0 }}
                              data-a11y-warning="color-contrast"
                            >
                              <IonIcon slot="start" icon={trashOutline} /> Excluir
                            </IonButton>
                          </div>
                        </IonCardContent>
                      </IonCard>
                    </IonCol>
                  ))}
                </IonRow>
              </div>
            ))}
          </IonGrid>
        )}
      </div>
      <IonFab
        vertical="bottom"
        horizontal="end"
        slot="fixed"
        style={{ marginBottom: '64px' }}
        data-a11y-warning="color-contrast"
      >
        <IonFabButton onClick={() => history.push('/vacinas/novo')}>
          <IonIcon icon={addOutline} />
        </IonFabButton>
      </IonFab>
      {/* ── MODAL DE EDIÇÃO COMPLETO ── */}
      <IonModal
        isOpen={showEditModal}
        onDidDismiss={() => setShowEditModal(false)}
        breakpoints={[0, 1]}
        initialBreakpoint={1}
        style={{ '--border-radius': '20px 20px 0 0' }}
        data-a11y-warning="color-contrast"
      >
        <div
          className="ion-padding"
          style={{ background: 'var(--color-surface)', overflowY: 'auto', paddingBottom: '40px' }}
          data-a11y-warning="color-contrast"
        >
          <h3
            style={{ fontWeight: 700, margin: '8px 0 24px', color: 'var(--color-primary)' }}
            data-a11y-warning="color-contrast"
          >
            Editar Vacina
          </h3>

          <IonGrid className="ion-no-padding">
            <IonRow>
              {/* Nome */}
              <IonCol size="12" sizeMd="6">
                <IonInput
                  label="Nome da vacina *"
                  labelPlacement="stacked"
                  fill="outline"
                  value={editNome}
                  onIonInput={(e) => setEditNome(e.detail.value ?? '')}
                  style={{ '--border-radius': '12px', marginBottom: '16px' }}
                  data-a11y-warning="color-contrast"
                />
              </IonCol>

              {/* Dose */}
              <IonCol size="12" sizeMd="6">
                <IonSelect
                  label="Dose *"
                  labelPlacement="stacked"
                  fill="outline"
                  value={editDosagem}
                  onIonChange={(e) => setEditDosagem(e.detail.value)}
                  style={{ '--border-radius': '12px', marginBottom: '16px' }}
                  data-a11y-warning="color-contrast"
                >
                  {DOSAGEM_OPTIONS.map((d) => (
                    <IonSelectOption key={d} value={d}>
                      {d}
                    </IonSelectOption>
                  ))}
                </IonSelect>
              </IonCol>

              {/* Data aplicação */}
              <IonCol size="12" sizeMd="6">
                <IonInput
                  label="Data da aplicação *"
                  labelPlacement="stacked"
                  fill="outline"
                  readonly
                  placeholder="dd/mm/aaaa"
                  value={formatDateBR(editDataAplicacao)}
                  onClick={() => setActiveDateField('dataAplicacao')}
                  style={{ '--border-radius': '12px', marginBottom: '16px', cursor: 'pointer' }}
                  data-a11y-warning="color-contrast"
                >
                  <IonIcon slot="end" icon={calendarOutline} color="primary" />
                </IonInput>
              </IonCol>

              {/* Local */}
              <IonCol size="12" sizeMd="6">
                <IonInput
                  label="Local da aplicação *"
                  labelPlacement="stacked"
                  fill="outline"
                  value={editLocal}
                  onIonInput={(e) => setEditLocal(e.detail.value ?? '')}
                  style={{ '--border-radius': '12px', marginBottom: '16px' }}
                  data-a11y-warning="color-contrast"
                />
              </IonCol>

              {/* Espécie */}
              <IonCol size="12" sizeMd="6">
                <IonInput
                  label="Espécie"
                  labelPlacement="stacked"
                  fill="outline"
                  placeholder="Ex: GATO, CÃO..."
                  value={editEspecie}
                  onIonInput={(e) => setEditEspecie(e.detail.value ?? '')}
                  style={{ '--border-radius': '12px', marginBottom: '16px' }}
                  data-a11y-warning="color-contrast"
                />
              </IonCol>

              {/* Ciclos */}
              <IonCol size="12" sizeMd="6">
                <IonInput
                  label="Ciclos"
                  labelPlacement="stacked"
                  fill="outline"
                  type="number"
                  placeholder="Ex: 3"
                  value={editCiclos}
                  onIonInput={(e) => setEditCiclos(e.detail.value ?? '')}
                  style={{ '--border-radius': '12px', marginBottom: '16px' }}
                  data-a11y-warning="color-contrast"
                />
              </IonCol>

              {/* Data inicial */}
              <IonCol size="12" sizeMd="6">
                <IonInput
                  label="Data inicial"
                  labelPlacement="stacked"
                  fill="outline"
                  readonly
                  placeholder="dd/mm/aaaa"
                  value={formatDateBR(editDataInicial)}
                  onClick={() => setActiveDateField('dataInicial')}
                  style={{ '--border-radius': '12px', marginBottom: '16px', cursor: 'pointer' }}
                  data-a11y-warning="color-contrast"
                >
                  <IonIcon slot="end" icon={calendarOutline} color="primary" />
                </IonInput>
              </IonCol>

              {/* Próxima dose */}
              <IonCol size="12" sizeMd="6">
                <IonInput
                  label="Próxima dose"
                  labelPlacement="stacked"
                  fill="outline"
                  readonly
                  placeholder="dd/mm/aaaa"
                  value={formatDateBR(editDataProxima)}
                  onClick={() => setActiveDateField('dataProxima')}
                  style={{ '--border-radius': '12px', marginBottom: '16px', cursor: 'pointer' }}
                  data-a11y-warning="color-contrast"
                >
                  <IonIcon slot="end" icon={calendarOutline} color="primary" />
                </IonInput>
              </IonCol>

              {/* Descrição */}
              <IonCol size="12">
                <IonInput
                  label="Descrição"
                  labelPlacement="stacked"
                  fill="outline"
                  placeholder="Observações sobre a vacina..."
                  value={editDescricao}
                  onIonInput={(e) => setEditDescricao(e.detail.value ?? '')}
                  style={{ '--border-radius': '12px', marginBottom: '16px' }}
                  data-a11y-warning="color-contrast"
                />
              </IonCol>

              {/* Animais */}
              <IonCol size="12">
                <div
                  ref={dropdownEditRef}
                  style={{ position: 'relative', marginBottom: '16px' }}
                  data-a11y-warning="color-contrast"
                >
                  <IonInput
                    label="Animais vinculados"
                    labelPlacement="stacked"
                    fill="outline"
                    placeholder="Buscar animal por nome..."
                    value={searchAnimalEdit}
                    onIonInput={(e) => setSearchAnimalEdit(e.detail.value ?? '')}
                    onIonFocus={() => setShowAnimalDropdownEdit(true)}
                    style={{ '--border-radius': '12px' }}
                    data-a11y-warning="color-contrast"
                  >
                    <IonIcon slot="end" icon={pawOutline} color="primary" />
                  </IonInput>

                  {/* Chips dos selecionados */}
                  {editAnimaisSelecionados.length > 0 && (
                    <div
                      style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}
                      data-a11y-warning="color-contrast"
                    >
                      {editAnimaisSelecionados.map((a) => (
                        <IonChip
                          key={a.id}
                          color="primary"
                          style={{ borderRadius: '20px' }}
                          data-a11y-warning="color-contrast"
                        >
                          <IonLabel>{a.nome}</IonLabel>
                          <IonIcon icon={closeCircle} onClick={() => removeAnimalEdit(a.id)} />
                        </IonChip>
                      ))}
                    </div>
                  )}

                  {/* Dropdown */}
                  {showAnimalDropdownEdit && (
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
                      data-a11y-warning="color-contrast"
                    >
                      {loadingAnimais ? (
                        <div className="ion-padding ion-text-center">
                          <IonSpinner name="crescent" />
                        </div>
                      ) : animaisFiltradosEdit.length === 0 ? (
                        <div
                          className="ion-padding ion-text-center"
                          style={{ color: 'var(--color-text-muted)' }}
                          data-a11y-warning="color-contrast"
                        >
                          Nenhum animal encontrado
                        </div>
                      ) : (
                        <IonList
                          lines="full"
                          style={{ background: 'transparent' }}
                          data-a11y-warning="color-contrast"
                        >
                          {animaisFiltradosEdit.map((animal) => {
                            const selected = editAnimaisSelecionados.find(
                              (a) => a.id === animal.id,
                            );
                            return (
                              <IonItem
                                key={animal.id}
                                button
                                onClick={() => toggleAnimalEdit(animal)}
                                color={selected ? 'light' : undefined}
                              >
                                <IonLabel>
                                  <h3
                                    style={{ fontWeight: 600 }}
                                    data-a11y-warning="color-contrast"
                                  >
                                    {animal.nome}
                                  </h3>
                                  <p>
                                    {animal.especie} · {animal.faseAnimal}
                                  </p>
                                </IonLabel>
                                {selected && (
                                  <IonIcon slot="end" icon={checkmarkCircle} color="primary" />
                                )}
                              </IonItem>
                            );
                          })}
                        </IonList>
                      )}
                    </div>
                  )}
                </div>
              </IonCol>
            </IonRow>
          </IonGrid>

          <div
            style={{ display: 'flex', gap: '12px', marginTop: '8px' }}
            data-a11y-warning="color-contrast"
          >
            <IonButton
              fill="outline"
              color="medium"
              expand="block"
              style={{ flex: 1 }}
              onClick={() => setShowEditModal(false)}
              data-a11y-warning="color-contrast"
            >
              Cancelar
            </IonButton>
            <IonButton
              color="primary"
              expand="block"
              style={{ flex: 1 }}
              onClick={saveEdit}
              disabled={!editFormValido}
              data-a11y-warning="color-contrast"
            >
              Salvar
            </IonButton>
          </div>
        </div>
      </IonModal>
      <DatePickerModal
        isOpen={activeDateField !== null}
        onClose={() => setActiveDateField(null)}
        onSelect={(value) => activeDateField && handleDateSelect(activeDateField, value)}
      />
      {/* Delete Modal */}
      <IonModal
        isOpen={showDeleteModal}
        onDidDismiss={() => setShowDeleteModal(false)}
        style={{ '--height': 'auto', alignItems: 'center', justifyContent: 'center' }}
        data-a11y-warning="color-contrast"
      >
        <div
          className="ion-padding"
          style={{ background: 'var(--color-surface)', borderRadius: '20px', margin: '24px' }}
          data-a11y-warning="color-contrast"
        >
          <h3 style={{ fontWeight: 700, margin: '0 0 16px' }} data-a11y-warning="color-contrast">
            Excluir Vacina?
          </h3>
          <p
            style={{ margin: '0 0 24px', color: 'var(--color-text-muted)' }}
            data-a11y-warning="color-contrast"
          >
            Tem certeza que deseja excluir "{vacinaToDelete?.name || 'Vacina sem nome'}"? Esta ação não pode ser
            desfeita.
          </p>
          <div
            style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}
            data-a11y-warning="color-contrast"
          >
            <IonButton fill="clear" color="medium" onClick={() => setShowDeleteModal(false)}>
              Cancelar
            </IonButton>
            <IonButton color="danger" shape="round" onClick={confirmDelete}>
              Excluir
            </IonButton>
          </div>
        </div>
      </IonModal>

      <EntityDetailsModal
        isOpen={open}
        onClose={() => setOpen(false)}
        data={selected}
        type={type}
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

export default ListaVacinas;
