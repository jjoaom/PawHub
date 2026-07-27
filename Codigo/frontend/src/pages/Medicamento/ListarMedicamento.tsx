import React, { useState, useEffect, useMemo } from 'react';
import {
  IonButton,
  IonIcon,
  IonSearchbar,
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
  IonSelect,
  IonSelectOption,
  IonPopover,
  IonBadge,
} from '@ionic/react';
import {
  addOutline,
  createOutline,
  trashOutline,
  timeOutline,
  calendarOutline,
  cubeOutline,
  pawOutline,
  medkit,
  filterOutline,
} from 'ionicons/icons';
import { useHistory, useLocation } from 'react-router-dom';
import { api } from '../../utils/api';
import EntityDetailsModal from '../../components/details-modal/EntityDetailsModal';
import { groupByMonth } from '../../utils/dateGrouping';
import type { AnimalResumo } from '../../types';

interface Medicamento {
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

const isDoseUnica = (m: Medicamento) => Boolean(m.doseUnica ?? m.dataInicial === m.dataFinal);

const formatTime = (t: string) => t?.slice(0, 5) ?? '—';

const ListarMedicamento: React.FC = () => {
  const history = useHistory();
  const location = useLocation();

  const [medicamentos, setMedicamentos] = useState<Medicamento[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [apenasEmEstoque, setApenasEmEstoque] = useState(false);
  const [filtroIntervalo, setFiltroIntervalo] = useState<number | ''>('');
  const filtrosAtivos = (apenasEmEstoque ? 1 : 0) + (filtroIntervalo !== '' ? 1 : 0);

  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Medicamento | null>(null);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [medicamentoToDelete, setMedicamentoToDelete] = useState<Medicamento | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [toastMsg, setToastMsg] = useState('');
  const [toastColor, setToastColor] = useState<'success' | 'danger'>('success');

  const fetchMedicamentos = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/medicamentos');
      const lista: Medicamento[] = Array.isArray(data)
        ? data
        : Array.isArray(data.content)
          ? data.content
          : Array.isArray(data.data)
            ? data.data
            : [];
      setMedicamentos(lista);
    } catch {
      setToastMsg('Erro ao carregar medicamentos.');
      setToastColor('danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchMedicamentos();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [location.pathname]);

  const filtradas = useMemo(() => {
    let result = [...medicamentos];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (m) => m.nome?.toLowerCase().includes(q) || m.formaFarmaceutica?.toLowerCase().includes(q),
      );
    }
    if (apenasEmEstoque) result = result.filter((m) => m.quantidadeEstoque > 0);
    if (filtroIntervalo !== '') {
      result =
        filtroIntervalo === 0
          ? result.filter((m) => isDoseUnica(m))
          : result.filter(
              (m) => Number(m.intervaloHoras) === Number(filtroIntervalo) && !isDoseUnica(m),
            );
    }
    result.sort((a, b) => {
      const dataA = new Date(a.dataInicial || 0).getTime();
      const dataB = new Date(b.dataInicial || 0).getTime();
      if (dataA !== dataB) return dataA - dataB;
      return (a.nome || '').localeCompare(b.nome || '', 'pt-BR');
    });
    return result;
  }, [search, apenasEmEstoque, filtroIntervalo, medicamentos]);

  const handleDelete = async () => {
    if (!medicamentoToDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/medicamentos/${medicamentoToDelete.id}`);
      setMedicamentos((prev) => prev.filter((m) => m.id !== medicamentoToDelete.id));
      setToastMsg('Medicamento excluído com sucesso!');
      setToastColor('success');
      setOpen(false);
    } catch {
      setToastMsg('Erro de conexão.');
      setToastColor('danger');
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
      setMedicamentoToDelete(null);
    }
  };

  const formatDate = (iso: string) => {
    if (!iso) return '—';
    try {
      return new Date(iso + 'T12:00:00').toLocaleDateString('pt-BR');
    } catch {
      return iso;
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
            Lista de Medicamentos
          </h2>

          <div
            style={{
              display: 'flex',
              alignItems: 'stretch',
              background: 'var(--color-surface-alt)',
              borderRadius: 12,
              overflow: 'hidden',
            }}
          >
            <IonSearchbar
              value={search}
              onIonInput={(e) => setSearch(e.detail.value ?? '')}
              placeholder="Buscar por nome ou forma farmacêutica..."
              style={
                {
                  flex: 1,
                  padding: 0,
                  '--border-radius': '0',
                  '--box-shadow': 'none',
                  '--color': 'var(--color-text)',
                  '--placeholder-color': 'var(--color-text-muted)',
                  '--icon-color': 'var(--color-text-muted)',
                  '--background': 'transparent',
                } as React.CSSProperties
              }
            />

            <IonButton
              id="filtro-trigger"
              fill="clear"
              style={
                {
                  margin: 0,
                  flexShrink: 0,
                  '--padding-start': '12px',
                  '--padding-end': '12px',
                } as React.CSSProperties
              }
            >
              <IonIcon icon={filterOutline} color={filtrosAtivos > 0 ? 'primary' : 'medium'} />
              {filtrosAtivos > 0 && (
                <IonBadge color="primary" style={{ marginLeft: 4, fontSize: '0.65rem' }}>
                  {filtrosAtivos}
                </IonBadge>
              )}
            </IonButton>
          </div>

          <IonPopover
            trigger="filtro-trigger"
            dismissOnSelect={false}
            side="bottom"
            alignment="end"
          >
            <div
              style={{
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                minWidth: 220,
              }}
            >
              <IonChip
                color={apenasEmEstoque ? 'primary' : 'medium'}
                onClick={() => setApenasEmEstoque((v) => !v)}
                style={{ margin: 0 }}
              >
                <IonIcon icon={cubeOutline} />
                <IonLabel>Em estoque</IonLabel>
              </IonChip>

              <IonSelect
                placeholder="Intervalo de dose"
                value={filtroIntervalo}
                onIonChange={(e) => setFiltroIntervalo(e.detail.value)}
                interface="popover"
                style={{ width: '100%' }}
              >
                <IonSelectOption value="">Todos</IonSelectOption>
                <IonSelectOption value={0}>Dose única</IonSelectOption>
                <IonSelectOption value={4}>A cada 4h</IonSelectOption>
                <IonSelectOption value={6}>A cada 6h</IonSelectOption>
                <IonSelectOption value={8}>A cada 8h</IonSelectOption>
                <IonSelectOption value={12}>A cada 12h</IonSelectOption>
                <IonSelectOption value={24}>A cada 24h</IonSelectOption>
              </IonSelect>

              {filtrosAtivos > 0 && (
                <IonButton
                  fill="clear"
                  size="small"
                  onClick={() => {
                    setApenasEmEstoque(false);
                    setFiltroIntervalo('');
                  }}
                >
                  Limpar filtros
                </IonButton>
              )}
            </div>
          </IonPopover>
        </div>

        {loading ? (
          <div className="ion-text-center ion-padding ion-margin-top">
            <IonSpinner name="crescent" />
          </div>
        ) : filtradas.length === 0 ? (
          <div className="ion-text-center ion-padding" style={{ marginTop: 32 }}>
            <IonIcon
              icon={medkit}
              style={{ fontSize: 48, color: 'var(--color-text-muted)' }}
            />
            <p style={{ color: 'var(--color-text-muted)' }}>Nenhum medicamento encontrado.</p>
            <IonButton shape="round" onClick={() => history.push('/medicamentos/novo')}>
              Cadastrar medicamento
            </IonButton>
          </div>
        ) : (
          <IonGrid className="ion-padding">
            {groupByMonth(filtradas, 'dataInicial').map((group) => (
              <div key={group.monthKey}>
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
                  Medicamentos de {group.monthLabel}
                </div>

                <IonRow>
                  {group.items.map((m) => (
                    <IonCol size="12" sizeMd="6" key={m.id}>
                      <IonCard
                        button
                        onClick={() => {
                          setSelected(m);
                          setOpen(true);
                        }}
                        color="surface"
                        style={{
                          borderRadius: 16,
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
                              justifyContent: 'space-between',
                              alignItems: 'center',
                            }}
                          >
                            <span
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                                flexWrap: 'wrap',
                              }}
                            >
                              <IonIcon icon={medkit} style={{ color: 'var(--color-medicamento)' }} />
                              {m.nome}
                              {isDoseUnica(m) && (
                                <IonChip
                                  style={{
                                    margin: 0,
                                    height: 20,
                                    fontSize: '0.7rem',
                                    '--background': 'color-mix(in srgb, var(--color-medicamento) 15%, transparent)',
                                    '--color': 'var(--color-medicamento)',
                                  }}
                                >
                                  <IonLabel>Dose única</IonLabel>
                                </IonChip>
                              )}
                            </span>
                            {m.quantidadeEstoque === 0 ? (
                              <IonChip
                                style={{
                                  margin: 0,
                                  '--background': 'color-mix(in srgb, var(--color-danger) 20%, transparent)',
                                  '--color': 'var(--color-danger)',
                                }}
                              >
                                <IonLabel>Sem estoque</IonLabel>
                              </IonChip>
                            ) : (
                              <IonChip
                                style={{
                                  margin: 0,
                                  '--background': 'color-mix(in srgb, var(--color-success) 20%, transparent)',
                                  '--color': 'var(--color-success)',
                                }}
                              >
                                <IonLabel>{m.quantidadeEstoque} un.</IonLabel>
                              </IonChip>
                            )}
                          </IonCardTitle>
                        </IonCardHeader>

                        <IonCardContent>
                          <div
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 6,
                              fontSize: '0.9rem',
                              marginBottom: 16,
                            }}
                          >
                            {m.formaFarmaceutica && (
                              <span
                                style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}
                              >
                                {m.formaFarmaceutica}
                              </span>
                            )}

                            {isDoseUnica(m) ? (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <IonIcon icon={calendarOutline} color="medium" />
                                <strong>Dose única:</strong>&nbsp;
                                {formatDate(m.dataInicial)} às {formatTime(m.horarioInicial)}
                              </div>
                            ) : (
                              <>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <IonIcon icon={timeOutline} color="medium" />
                                  <strong>Intervalo:</strong>&nbsp;
                                  {m.intervaloHoras ? `A cada ${m.intervaloHoras}h` : '—'}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <IonIcon icon={calendarOutline} color="medium" />
                                  <strong>Período:</strong>&nbsp;
                                  {formatDate(m.dataInicial)} → {formatDate(m.dataFinal)}
                                </div>
                              </>
                            )}

                            {/* Animais vinculados */}
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: 8,
                                flexWrap: 'wrap',
                              }}
                            >
                              <IonIcon
                                icon={pawOutline}
                                color="medium"
                                style={{ marginTop: 2, flexShrink: 0 }}
                              />
                              {m.animais && m.animais.length > 0 ? (
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                                  {m.animais.map((a) => (
                                    <IonChip
                                      key={a.id}
                                      style={{
                                        margin: 0,
                                        height: 24,
                                        fontSize: '0.75rem',
                                        '--background': 'var(--color-surface-alt)',
                                        '--color': 'var(--color-text)',
                                      }}
                                    >
                                      <IonLabel>{a.nome}</IonLabel>
                                    </IonChip>
                                  ))}
                                </div>
                              ) : (
                                <span
                                  style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}
                                >
                                  Nenhum animal vinculado
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Ações */}
                          <div
                            style={{
                              display: 'flex',
                              gap: 8,
                              marginTop: 'auto',
                              borderTop: '1px solid var(--color-divider)',
                              paddingTop: 12,
                            }}
                          >
                            <IonButton
                              fill="clear"
                              color="primary"
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                history.push(`/medicamento/editar/${m.id}`);
                              }}
                              style={{ margin: 0 }}
                            >
                              <IonIcon slot="start" icon={createOutline} /> Editar
                            </IonButton>
                            <IonButton
                              fill="clear"
                              color="danger"
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                setMedicamentoToDelete(m);
                                setShowDeleteModal(true);
                              }}
                              style={{ margin: 0 }}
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

      {/* FAB */}
      <IonFab vertical="bottom" horizontal="end" slot="fixed" style={{ marginBottom: 64 }}>
        <IonFabButton onClick={() => history.push('/medicamentos/novo')}>
          <IonIcon icon={addOutline} />
        </IonFabButton>
      </IonFab>

      {/* Modal de detalhes */}
      <EntityDetailsModal
        isOpen={open}
        onClose={() => setOpen(false)}
        type="medicamento"
        data={selected}
      />

      {/* Modal de exclusão */}
      <IonCard
        style={{
          display: showDeleteModal ? 'block' : 'none',
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 9999,
          maxWidth: 340,
          width: '90%',
          borderRadius: 20,
          padding: 24,
          margin: 0,
          boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
        }}
      >
        <h3 style={{ fontWeight: 700, margin: '0 0 12px' }}>Excluir Medicamento?</h3>
        <p style={{ margin: '0 0 24px', color: 'var(--color-text-muted)' }}>
          Tem certeza que deseja excluir "{medicamentoToDelete?.nome}"? Esta ação não pode ser
          desfeita.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <IonButton fill="clear" color="medium" onClick={() => setShowDeleteModal(false)}>
            Cancelar
          </IonButton>
          <IonButton color="danger" shape="round" disabled={deleting} onClick={handleDelete}>
            {deleting ? (
              <IonSpinner name="crescent" style={{ width: 16, height: 16 }} />
            ) : (
              'Excluir'
            )}
          </IonButton>
        </div>
      </IonCard>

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

export default ListarMedicamento;
