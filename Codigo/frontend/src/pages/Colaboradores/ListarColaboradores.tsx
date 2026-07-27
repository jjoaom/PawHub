import React, { useState, useEffect } from 'react';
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
} from '@ionic/react';
import {
  addOutline,
  createOutline,
  trashOutline,
  personOutline,
} from 'ionicons/icons';
import { useHistory, useLocation } from 'react-router-dom';
import EntityDetailsModal from '../../components/details-modal/EntityDetailsModal';
import { api } from '../../utils/api';
import { getPermissionDescription, PermissionResponse } from '../../utils/permissionDescriptions';


interface User {
  id: number;
  name: string;
  email: string;
  active: boolean;
  isUltimate?: boolean;
  permissions?: string[];
  createdAt?: string;
}

const ListarColaboradores: React.FC = () => {
  const history = useHistory();
  const location = useLocation();

  const [permissionsMap, setPermissionsMap] = useState<Record<string, string>>({});

  const [users, setUsers] = useState<User[]>([]);
  const [filtradas, setFiltradas] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [onlyActive, setOnlyActive] = useState(false);

  // Modal de detalhes (EntityDetailsModal)
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<User | null>(null);

  // Modal de confirmação de exclusão
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [toastMsg, setToastMsg] = useState('');
  const [toastColor, setToastColor] = useState<'success' | 'danger'>('success');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users');
      const data = res.data;
      const lista: User[] = Array.isArray(data)
        ? data
        : Array.isArray(data.content)
        ? data.content
        : Array.isArray(data.data)
        ? data.data
        : [];
      setUsers(lista);
      setFiltradas(lista);
    } catch {
      setToastMsg('Erro ao carregar colaboradores.');
      setToastColor('danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchUsers();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [location.pathname]);

  useEffect(() => {
    const fetchPerms = async () => {
      try {
        const res = await api.get('/permissions');
        const list: PermissionResponse[] = res.data || [];
        setPermissionsMap(Object.fromEntries(list.map((permission) => [permission.name, permission.description])));
      } catch (err) {
        setPermissionsMap({});
      }
    };
    void fetchPerms();
  }, []);

  useEffect(() => {
    let result = [...users];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (u) => u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q)
      );
    }
    if (onlyActive) result = result.filter((u) => u.active);
    setFiltradas(result);
  }, [search, onlyActive, users]);

  const handleDelete = async () => {
    if (!userToDelete) return;
    setDeleting(true);
    try {
      const res = await api.delete(`/users/${userToDelete.id}`);
      if (res.status >= 200 && res.status < 300) {
        setUsers((prev) => prev.filter((u) => u.id !== userToDelete.id));
        setToastMsg('Colaborador excluído com sucesso!');
        setToastColor('success');
        setOpen(false);
      } else {
        setToastMsg('Erro ao excluir colaborador.');
        setToastColor('danger');
      }
    } catch {
      setToastMsg('Erro de conexão.');
      setToastColor('danger');
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
      setUserToDelete(null);
    }
  };

  const formatDate = (iso?: string) => {
    if (!iso) return '—';
    try { return new Date(iso).toLocaleDateString('pt-BR'); } catch { return iso; }
  };

  return (
    <>
      <div style={{ maxWidth: '860px', margin: '0 auto', paddingBottom: '100px' }}>
        <div className="ion-padding" style={{ paddingBottom: 0 }}>
          <h2 style={{
            fontWeight: 700, margin: '16px 0', fontSize: '1.5rem',
            color: 'var(--color-primary)',
          }}>
            Colaboradores
          </h2>

          <IonSearchbar
            value={search}
            onIonInput={(e) => setSearch(e.detail.value ?? '')}
            placeholder="Buscar por nome ou email..."
            style={{
              padding: 0,
              '--border-radius': '12px',
              '--color': 'var(--color-text)',
              '--placeholder-color': 'var(--color-text-muted)',
              '--icon-color': 'var(--color-text-muted)',
              '--background': 'var(--color-surface-alt)',
            } as React.CSSProperties}
          />

          {/* Filtros */}
          <div style={{ display: 'flex', gap: 8, padding: '8px 0 4px', flexWrap: 'wrap', alignItems: 'center' }}>
            <IonChip
              color={onlyActive ? 'primary' : 'medium'}
              onClick={() => setOnlyActive((v) => !v)}
            >
              <IonLabel>Ativos</IonLabel>
            </IonChip>
          </div>
        </div>

        {loading ? (
          <div className="ion-text-center ion-padding ion-margin-top">
            <IonSpinner name="crescent" />
          </div>
        ) : filtradas.length === 0 ? (
          <div className="ion-text-center ion-padding" style={{ marginTop: 32 }}>
            <IonIcon icon={personOutline} style={{ fontSize: 48, color: 'var(--color-text-muted)' }} />
            <p style={{ color: 'var(--color-text-muted)' }}>Nenhum colaborador encontrado.</p>
            <IonButton shape="round" onClick={() => history.push('/colaboradores/novo')}>
              Cadastrar colaborador
            </IonButton>
          </div>
        ) : (
          <IonGrid className="ion-padding">
            <IonRow>
              {filtradas.map((u) => (
                <IonCol size="12" sizeMd="6" key={u.id}>
                  <IonCard
                    button
                    onClick={() => { setSelected(u); setOpen(true); }}
                    color="surface"
                    style={{
                      borderRadius: 16, boxShadow: 'var(--shadow-sm)',
                      margin: 0, height: '100%',
                    }}
                  >
                    <IonCardHeader>
                      <IonCardTitle style={{
                        fontSize: '1.1rem', fontWeight: 700,
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <IonIcon icon={personOutline} color="primary" />
                          {u.name}
                        </span>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {u.isUltimate && (
                            <IonChip style={{ margin: 0, '--background': '#fde68a' }}>
                              <IonLabel>Ultimate</IonLabel>
                            </IonChip>
                          )}
                          <IonChip style={{ margin: 0 }} color={u.active ? 'success' : 'medium'}>
                            <IonLabel>{u.active ? 'Ativo' : 'Inativo'}</IonLabel>
                          </IonChip>
                        </div>
                      </IonCardTitle>
                    </IonCardHeader>

                    <IonCardContent>
                      <div style={{
                        display: 'flex', flexDirection: 'column', gap: 6,
                        fontSize: '0.9rem', marginBottom: 16,
                      }}>
                        <span style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>{u.email}</span>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {u.permissions?.map((p) => (
                            <IonChip key={p} style={{ margin: 0 }}>
                              <IonLabel>{permissionsMap[p] ?? getPermissionDescription(p)}</IonLabel>
                            </IonChip>
                          ))}
                        </div>
                        <div style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                          Criado em: {formatDate(u.createdAt)}
                        </div>
                      </div>

                      {/* Ações */}
                      <div style={{
                        display: 'flex', gap: 8, marginTop: 'auto',
                        borderTop: '1px solid var(--color-divider)', paddingTop: 12,
                      }}>
                        <IonButton
                          fill="clear" color="primary" size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            history.push(`/colaboradores/editar/${u.id}`);
                          }}
                          style={{ margin: 0 }}
                        >
                          <IonIcon slot="start" icon={createOutline} /> Editar
                        </IonButton>
                        <IonButton
                          fill="clear" color="danger" size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            setUserToDelete(u);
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
          </IonGrid>
        )}
      </div>

      {/* FAB */}
      <IonFab vertical="bottom" horizontal="end" slot="fixed" style={{ marginBottom: 64 }}>
        <IonFabButton onClick={() => history.push('/colaboradores/novo')}>
          <IonIcon icon={addOutline} />
        </IonFabButton>
      </IonFab>

      {/* Modal de detalhes (EntityDetailsModal) */}
      <EntityDetailsModal
        isOpen={open}
        onClose={() => setOpen(false)}
        type="user"
        data={selected}
      />

      {/* Modal de exclusão */}
      <IonCard
        style={{
          display: showDeleteModal ? 'block' : 'none',
          position: 'fixed', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 9999, maxWidth: 340, width: '90%',
          borderRadius: 20, padding: 24, margin: 0,
          boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
        }}
      >
          <h3 style={{ fontWeight: 700, margin: '0 0 12px' }}>Excluir Colaborador?</h3>
        <p style={{ margin: '0 0 24px', color: 'var(--color-text-muted)' }}>
          Tem certeza que deseja excluir "{userToDelete?.name}"? Esta ação não pode ser desfeita.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <IonButton fill="clear" color="medium" onClick={() => setShowDeleteModal(false)}>
            Cancelar
          </IonButton>
          <IonButton color="danger" shape="round" disabled={deleting} onClick={handleDelete}>
            {deleting ? <IonSpinner name="crescent" style={{ width: 16, height: 16 }} /> : 'Excluir'}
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

export default ListarColaboradores;