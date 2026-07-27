import React, { useEffect, useState } from 'react';
import { notificationsOutline } from 'ionicons/icons';
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonSpinner,
  IonList,
  IonItem,
  IonLabel,
  IonInput,
  IonTextarea,
  IonToast,
  IonButton,
  IonBadge,
  IonIcon,
} from '@ionic/react';
import { api } from '../../utils/api';
import { useAuthStore } from '../../store/useAuthStore';
import { getPermissionDescription, PermissionResponse } from '../../utils/permissionDescriptions';

interface MeResponse {
  id: number;
  name: string;
  email: string;
  permissions: string[];
}

const Perfil: React.FC = () => {
  const [profile, setProfile] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState('');
  const [permissionsMap, setPermissionsMap] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formConfirmPassword, setFormConfirmPassword] = useState('');
  const [toastColor, setToastColor] = useState<'success' | 'danger'>('success');

  const [notificationTitle, setNotificationTitle] = useState('');
  const [notificationBody, setNotificationBody] = useState('');
  const [sendingNotification, setSendingNotification] = useState(false);
  const accessToken = useAuthStore((state) => state.accessToken);
  const setSession = useAuthStore((state) => state.setSession);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const res = await api.get('/auth/me');
        setProfile(res.data as MeResponse);
        setFormName(res.data.name ?? '');
        setFormEmail(res.data.email ?? '');
        try {
          const p = await api.get('/permissions');
          const list: PermissionResponse[] = p.data || [];
          setPermissionsMap(
            Object.fromEntries(list.map((permission) => [permission.name, permission.description])),
          );
        } catch {
          setPermissionsMap({});
        }
      } catch (err) {
        console.error('Erro ao buscar perfil', err);
        setToastMsg('Erro ao carregar perfil. Faça login novamente.');
      } finally {
        setLoading(false);
      }
    };

    void fetchProfile();
  }, []);

  const saveProfile = async () => {
    if (!profile) return;

    if (formPassword && formPassword !== formConfirmPassword) {
      setToastColor('danger');
      setToastMsg('As senhas não conferem');
      return;
    }

    setSaving(true);
    try {
      const payload: Record<string, string> = {
        name: formName,
        email: formEmail,
      };

      if (formPassword) {
        payload.password = formPassword;
      }

      const res = await api.put(`/users/${profile.id}`, payload);
      const updatedProfile = res.data as MeResponse;
      setProfile(updatedProfile);
      setFormName(updatedProfile.name);
      setFormEmail(updatedProfile.email);
      setFormPassword('');
      setFormConfirmPassword('');
      setEditing(false);

      if (accessToken) {
        setSession(accessToken, {
          id: updatedProfile.id,
          name: updatedProfile.name,
          email: updatedProfile.email,
          permissions: updatedProfile.permissions,
        });
      }

      setToastColor('success');
      setToastMsg('Perfil atualizado com sucesso');
    } catch (err) {
      console.error('Erro ao salvar perfil', err);
      setToastColor('danger');
      setToastMsg('Erro ao salvar perfil');
    } finally {
      setSaving(false);
    }
  };

  const sendNotificationToAll = async () => {
    if (!notificationTitle.trim() || !notificationBody.trim()) {
      setToastColor('danger');
      setToastMsg('Preencha o título e a mensagem.');
      return;
    }

    setSendingNotification(true);

    try {
      await api.post('/notificacoes/enviar-todos', {
        titulo: notificationTitle,
        corpo: notificationBody,
      });

      setNotificationTitle('');
      setNotificationBody('');

      setToastColor('success');
      setToastMsg('Notificação enviada com sucesso.');
    } catch (err) {
      console.error('Erro ao enviar notificação', err);

      setToastColor('danger');
      setToastMsg('Erro ao enviar notificação.');
    } finally {
      setSendingNotification(false);
    }
  };

  const permissionLabels = profile?.permissions?.length
    ? profile.permissions.map(
        (permission) => permissionsMap[permission] ?? getPermissionDescription(permission),
      )
    : [];

  const isAdmin = profile?.permissions?.includes('ADMIN');

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto', padding: '0 12px 100px' }}>
      <div className="ion-padding" style={{ paddingBottom: 0 }}>
        <h2
          style={{
            fontWeight: 700,
            margin: '16px 0 12px',
            fontSize: 'clamp(1.35rem, 4vw, 1.65rem)',
            color: 'var(--color-primary)',
          }}
        >
          Meu Perfil
        </h2>
      </div>
      {loading ? (
        <div className="ion-text-center ion-padding">
          <IonSpinner name="crescent" />
        </div>
      ) : profile ? (
        <>
          <IonCard style={{ borderRadius: 18, overflow: 'hidden' }}>
            <IonCardHeader style={{ paddingBottom: 8 }}>
              <IonCardTitle style={{ fontSize: '1.2rem' }}>{profile.name}</IonCardTitle>
            </IonCardHeader>
            <IonCardContent style={{ paddingTop: 0 }}>
              <IonList lines="none" style={{ background: 'transparent' }}>
                <IonItem style={{ '--padding-start': '0', '--inner-padding-end': '0' }}>
                  <IonLabel>
                    <strong>Email</strong>
                    <div style={{ wordBreak: 'break-word' }}>{profile.email}</div>
                  </IonLabel>
                </IonItem>
                {editing && (
                  <>
                    <IonItem style={{ '--padding-start': '0', '--inner-padding-end': '0' }}>
                      <IonLabel position="stacked">Nome</IonLabel>
                      <IonInput
                        value={formName}
                        onIonInput={(e) => setFormName(e.detail.value ?? '')}
                        placeholder="Seu nome"
                      />
                    </IonItem>
                    <IonItem style={{ '--padding-start': '0', '--inner-padding-end': '0' }}>
                      <IonLabel position="stacked">E-mail</IonLabel>
                      <IonInput
                        type="email"
                        value={formEmail}
                        onIonInput={(e) => setFormEmail(e.detail.value ?? '')}
                        placeholder="Seu e-mail"
                      />
                    </IonItem>
                    <IonItem style={{ '--padding-start': '0', '--inner-padding-end': '0' }}>
                      <IonLabel position="stacked">Nova senha</IonLabel>
                      <IonInput
                        type="password"
                        value={formPassword}
                        onIonInput={(e) => setFormPassword(e.detail.value ?? '')}
                        placeholder="Deixe em branco para manter"
                      />
                    </IonItem>
                    <IonItem style={{ '--padding-start': '0', '--inner-padding-end': '0' }}>
                      <IonLabel position="stacked">Confirmar nova senha</IonLabel>
                      <IonInput
                        type="password"
                        value={formConfirmPassword}
                        onIonInput={(e) => setFormConfirmPassword(e.detail.value ?? '')}
                        placeholder="Repita a nova senha"
                      />
                    </IonItem>
                  </>
                )}
                <div style={{ marginTop: 8, marginBottom: 8 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      marginBottom: 10,
                    }}
                  >
                    <strong style={{ fontSize: '0.95rem' }}>Permissões</strong>
                    <span style={{ color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>
                      {permissionLabels.length} acesso{permissionLabels.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 8,
                    }}
                  >
                    {permissionLabels.length ? (
                      permissionLabels.map((label) => (
                        <IonBadge
                          key={label}
                          color="primary"
                          style={{
                            padding: '8px 12px',
                            borderRadius: 999,
                            textTransform: 'none',
                            fontSize: '0.82rem',
                            whiteSpace: 'normal',
                            lineHeight: 1.25,
                          }}
                        >
                          {label}
                        </IonBadge>
                      ))
                    ) : (
                      <IonBadge
                        color="medium"
                        style={{ padding: '8px 12px', borderRadius: 999, textTransform: 'none' }}
                      >
                        Nenhuma permissão
                      </IonBadge>
                    )}
                  </div>
                </div>
              </IonList>

              <div style={{ marginTop: 16, display: 'grid', gap: 10 }}>
                {editing ? (
                  <>
                    <IonButton expand="block" onClick={saveProfile} disabled={saving}>
                      {saving ? 'Salvando...' : 'Salvar perfil'}
                    </IonButton>
                    <IonButton
                      expand="block"
                      fill="outline"
                      onClick={() => setEditing(false)}
                      disabled={saving}
                    >
                      Cancelar
                    </IonButton>
                  </>
                ) : (
                  <IonButton
                    expand="block"
                    onClick={() => {
                      setFormName(profile.name);
                      setFormEmail(profile.email);
                      setEditing(true);
                    }}
                  >
                    Editar perfil
                  </IonButton>
                )}
              </div>
            </IonCardContent>
          </IonCard>
          {isAdmin && (
            <IonCard
              style={{
                borderRadius: 18,
                overflow: 'hidden',
                marginTop: 20,
              }}
            >
              <IonCardContent>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    marginBottom: 20,
                  }}
                >
                  <IonIcon
                    icon={notificationsOutline}
                    color="primary"
                    style={{ fontSize: '24px' }}
                  />

                  <div>
                    <h3
                      style={{
                        margin: 0,
                        fontWeight: 700,
                      }}
                    >
                      Central de Notificações
                    </h3>

                    <p
                      style={{
                        margin: '4px 0 0',
                        color: 'var(--color-text-muted)',
                        fontSize: '0.9rem',
                      }}
                    >
                      Envie uma notificação para todos os usuários da plataforma.
                    </p>
                  </div>
                </div>

                <IonInput
                  label="Título"
                  labelPlacement="stacked"
                  fill="outline"
                  placeholder="Ex: Campanha de vacinação"
                  value={notificationTitle}
                  onIonInput={(e) => setNotificationTitle(e.detail.value ?? '')}
                  style={{
                    '--border-radius': '12px',
                    marginBottom: '16px',
                  }}
                />

                <IonTextarea
                  label="Mensagem"
                  labelPlacement="stacked"
                  fill="outline"
                  autoGrow
                  rows={5}
                  placeholder="Descreva brevemente o objetivo da notificação..."
                  value={notificationBody}
                  onIonInput={(e) => setNotificationBody(e.detail.value ?? '')}
                  style={{
                    '--border-radius': '12px',
                    marginBottom: '16px',
                  }}
                />

                <IonButton
                  expand="block"
                  shape="round"
                  onClick={sendNotificationToAll}
                  disabled={sendingNotification}
                >
                  {sendingNotification ? 'Enviando...' : 'Enviar notificação para todos'}
                </IonButton>
              </IonCardContent>
            </IonCard>
          )}
        </>
      ) : (
        <div className="ion-padding">Perfil não encontrado.</div>
      )}
      <IonToast
        isOpen={!!toastMsg}
        message={toastMsg}
        duration={3000}
        onDidDismiss={() => setToastMsg('')}
        color={toastColor}
      />
    </div>
  );
};

export default Perfil;
