import React, { useEffect, useMemo, useState } from 'react';
import {
  IonButton,
  IonToast,
  IonSpinner,
  IonSearchbar,
  IonIcon,
  IonFab,
  IonFabButton,
  IonModal,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  IonChip,
  IonLabel,
} from '@ionic/react';
import { useHistory } from 'react-router-dom';
import {
  addOutline,
  calendar,
  medkitOutline,
  createOutline,
  trashOutline,
  calendarOutline,
  timeOutline,
  locationOutline,
  documentAttachOutline,
  refreshOutline,
} from 'ionicons/icons';
// 1. IMPORT do modal
import EntityDetailsModal from '../../components/details-modal/EntityDetailsModal';
import { api } from '../../utils/api';
import { resolveApiPath } from '../../utils/apiPath';
import { useLocation } from 'react-router-dom';
import { groupByMonth } from '../../utils/dateGrouping';

export interface AnexoResumo {
  id: number;
  entidadeId: number;
  nomeArquivo: string;
  tipoMime: string;
  urlDownload: string;
}

export interface ProcedimentoResponse {
  id: number;
  dataProcedimento: string;
  horario: string;
  localProcedimento: string;
  descricao: string;
  dataRetorno: string | null;
  horarioRetorno: string | null;
  animalId: number;
  anexo: AnexoResumo | null;
}

const formatDate = (dateStr: string | null) => {
  if (!dateStr) return null;
  try {
    return new Date(dateStr + 'T12:00:00').toLocaleDateString('pt-BR');
  } catch {
    return dateStr;
  }
};

const formatTime = (timeStr: string | null) => {
  if (!timeStr) return null;
  return timeStr.substring(0, 5);
};

const anexoUrl = (urlRelativa: string): string => resolveApiPath(urlRelativa);

const isPdf = (mime: string) => mime === 'application/pdf';

const ListarProcedimentos: React.FC = () => {
  const history = useHistory();
  const location = useLocation();

  const [procedimentos, setProcedimentos] = useState<ProcedimentoResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [toastColor, setToastColor] = useState<'success' | 'danger'>('danger');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [procedimentoToDelete, setProcedimentoToDelete] = useState<ProcedimentoResponse | null>(null);

  // 2. ESTADOS do modal de detalhes
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<ProcedimentoResponse | null>(null);

  useEffect(() => {
    fetchProcedimentos();
  }, [location.pathname]);

  const filtered = useMemo(() => {
    const term = search.toLowerCase().trim();
    if (!term) {
      return procedimentos;
    }

    return procedimentos.filter((p) =>
      p.localProcedimento?.toLowerCase().includes(term) ||
      p.descricao?.toLowerCase().includes(term) ||
      formatDate(p.dataProcedimento)?.includes(term),
    );
  }, [search, procedimentos]);

  const fetchProcedimentos = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/procedimentos');
      setProcedimentos(data);
    } catch {
      setToastMsg('Erro ao carregar a lista de procedimentos.');
      setToastColor('danger');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!procedimentoToDelete) return;
    try {
      await api.delete(`/procedimentos/${procedimentoToDelete.id}`);
      setProcedimentos((prev) => prev.filter((p) => p.id !== procedimentoToDelete.id));
      setToastMsg('Procedimento deletado com sucesso!');
      setToastColor('success');
    } catch {
      setToastMsg('Erro de conexão com o servidor.');
      setToastColor('danger');
    } finally {
      setShowDeleteModal(false);
      setProcedimentoToDelete(null);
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
            Procedimentos
          </h2>
          <IonSearchbar
            value={search}
            onIonInput={(e) => setSearch(e.detail.value ?? '')}
            placeholder="Buscar por local, descrição ou data..."
            style={{
              padding: 0,
              '--border-radius': '12px',
              '--color': 'var(--color-text)',
              '--placeholder-color': 'var(--color-text-muted)',
              '--icon-color': 'var(--color-text-muted)',
              '--background': 'var(--color-surface-alt)',
            } as React.CSSProperties}
          />
        </div>

        {loading ? (
          <div className="ion-text-center ion-padding ion-margin-top">
            <IonSpinner name="crescent" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="ion-text-center ion-padding" style={{ marginTop: '32px' }}>
            <IonIcon
              icon={calendar}
              style={{ fontSize: '48px', color: 'var(--color-text-muted)' }}
            />
            <p style={{ color: 'var(--color-text-muted)' }}>
              Nenhum procedimento encontrado.
            </p>
            <IonButton shape="round" onClick={() => history.push('/procedimentos/novo')}>
              Cadastrar procedimento
            </IonButton>
          </div>
        ) : (
          <IonGrid className="ion-padding">
            {groupByMonth(filtered, 'dataProcedimento').map((group) => (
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
                  Procedimentos de {group.monthLabel}
                </div>

                {/* Cards do mês */}
                <IonRow>
                  {group.items.map((p) => (
                    <IonCol size="12" sizeMd="6" key={p.id}>
                      {/* 3. CARD clicável abre o modal de detalhes */}
                      <IonCard
                        button
                        onClick={() => {
                          setSelected(p);
                          setOpen(true);
                        }}
                        color="surface"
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
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '8px',
                            }}
                          >
                            <span
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                flex: 1,
                                overflow: 'hidden',
                              }}
                            >
                              <IonIcon icon={calendar} style={{ color: 'var(--color-procedimento)', flexShrink: 0 }} />
                              <span
                                style={{
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {p.localProcedimento}
                              </span>
                            </span>

                            {p.dataRetorno && (
                              <IonChip color="primary" style={{ margin: 0, flexShrink: 0 }}>
                                <IonIcon icon={refreshOutline} style={{ marginRight: '4px' }} />
                                <IonLabel>Retorno</IonLabel>
                              </IonChip>
                            )}
                          </IonCardTitle>
                        </IonCardHeader>

                        <IonCardContent>
                          <div
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '6px',
                              fontSize: '0.9rem',
                              marginBottom: '16px',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <IonIcon icon={calendarOutline} color="medium" />
                              <strong>Data:</strong>&nbsp;{formatDate(p.dataProcedimento) ?? '—'}
                              &nbsp;·&nbsp;
                              <IonIcon icon={timeOutline} color="medium" />
                              {formatTime(p.horario) ?? '—'}
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <IonIcon icon={locationOutline} color="medium" />
                              <strong>Local:</strong>&nbsp;{p.localProcedimento || '—'}
                            </div>

                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                              <IonIcon
                                icon={medkitOutline}
                                color="medium"
                                style={{ marginTop: '2px', flexShrink: 0 }}
                              />
                              <span
                                style={{
                                  overflow: 'hidden',
                                  display: '-webkit-box',
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: 'vertical',
                                  color: 'var(--color-text-muted)',
                                }}
                              >
                                {p.descricao || '—'}
                              </span>
                            </div>

                            {p.dataRetorno && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <IonIcon icon={refreshOutline} color="medium" />
                                <strong>Retorno:</strong>&nbsp;{formatDate(p.dataRetorno)}
                                {p.horarioRetorno && (
                                  <>&nbsp;às&nbsp;{formatTime(p.horarioRetorno)}</>
                                )}
                              </div>
                            )}

                            {p.anexo && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <IonIcon icon={documentAttachOutline} color="medium" />
                                <strong>Anexo:</strong>&nbsp;
                                <a
                                  href={anexoUrl(p.anexo.urlDownload)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  style={{
                                    color: 'var(--ion-color-primary)',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    maxWidth: '180px',
                                    display: 'inline-block',
                                    verticalAlign: 'bottom',
                                  }}
                                >
                                  {isPdf(p.anexo.tipoMime) ? '📄' : '🖼️'}&nbsp;
                                  {p.anexo.nomeArquivo}
                                </a>
                              </div>
                            )}
                          </div>

                          {/* Ações — stopPropagation para não abrir o modal ao clicar */}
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
                              onClick={(e) => {
                                e.stopPropagation();
                                history.push(`/procedimentos/editar/${p.id}`);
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
                                setProcedimentoToDelete(p);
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

      <IonFab vertical="bottom" horizontal="end" slot="fixed" style={{ marginBottom: '64px' }}>
        <IonFabButton onClick={() => history.push('/procedimentos/novo')}>
          <IonIcon icon={addOutline} />
        </IonFabButton>
      </IonFab>

      {/* Modal de confirmação de exclusão */}
      <IonModal
        isOpen={showDeleteModal}
        onDidDismiss={() => setShowDeleteModal(false)}
        style={{ '--height': 'auto', alignItems: 'center', justifyContent: 'center' }}
      >
        <div
          className="ion-padding"
          style={{ background: 'var(--color-surface)', borderRadius: '20px', margin: '24px' }}
        >
          <h3 style={{ fontWeight: 700, margin: '0 0 16px' }}>Deletar Procedimento?</h3>
          <p style={{ margin: '0 0 24px', color: 'var(--color-text-muted)' }}>
            Tem certeza que deseja deletar o procedimento em "
            {procedimentoToDelete?.localProcedimento}" do dia{' '}
            {formatDate(procedimentoToDelete?.dataProcedimento ?? null)}? Esta ação não pode ser
            desfeita.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <IonButton fill="clear" color="medium" onClick={() => setShowDeleteModal(false)}>
              Cancelar
            </IonButton>
            <IonButton color="danger" shape="round" onClick={confirmDelete}>
              Deletar
            </IonButton>
          </div>
        </div>
      </IonModal>

      {/* 4. MODAL de detalhes do procedimento */}
      <EntityDetailsModal
        isOpen={open}
        onClose={() => setOpen(false)}
        type="procedimento"
        data={selected}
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

export default ListarProcedimentos;