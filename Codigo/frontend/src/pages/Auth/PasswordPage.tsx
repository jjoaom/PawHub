import React, { useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import {
  IonPage,
  IonContent,
  IonInput,
  IonButton,
  IonSpinner,
  IonText,
  IonIcon,
  IonCard,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  IonToast,
} from '@ionic/react';
import { eyeOutline, eyeOffOutline, lockClosedOutline } from 'ionicons/icons';
import { api } from '../../utils/api';

type Mode = 'invite' | 'reset';

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

interface PasswordPageProps {
  mode: Mode;
}

const PasswordPage: React.FC<PasswordPageProps> = ({ mode }) => {
  const history = useHistory();
  const query = useQuery();
  const token = query.get('token');
  const [tokenReady, setTokenReady] = useState(false);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirm, setMostrarConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; color?: 'success' | 'danger' } | null>(null);

  const isValid = password.length >= 6 && password === confirm;

  React.useEffect(() => {
    if (!token) {
      setToast({ msg: 'Token ausente ou inválido.', color: 'danger' });
      return;
    }

    setTokenReady(true);
  }, [token]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!token) {
      setToast({ msg: 'Token inválido ou ausente.', color: 'danger' });
      return;
    }
    if (!isValid) {
      setToast({ msg: 'Senha inválida ou diferente da confirmação.', color: 'danger' });
      return;
    }
    setLoading(true);
    try {
      const endpoint = mode === 'invite' ? '/auth/setup-password' : '/auth/reset-password';
      await api.post(endpoint, { token, password });
      setToast({
        msg: mode === 'invite' ? 'Senha configurada com sucesso!' : 'Senha redefinida com sucesso!',
        color: 'success',
      });
      setTimeout(() => history.push('/login'), 1500);
    } catch {
      setToast({ msg: 'Erro ao processar solicitação.', color: 'danger' });
    } finally {
      setLoading(false);
    }
  };

  if (!tokenReady) {
    return (
      <IonPage>
        <IonContent className="ion-padding">
          <IonSpinner />
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonContent fullscreen className="ion-padding" color="background">
        <IonGrid
          style={{
            minHeight: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <IonRow className="ion-justify-content-center" style={{ width: '100%' }}>
            <IonCol size="12" sizeMd="8" sizeLg="6" sizeXl="4">
              <IonCard
                color="surface"
                className="ion-padding"
                style={{ borderRadius: '24px', boxShadow: 'var(--shadow-lg)' }}
              >
                <IonCardContent>
                  {/* Ícone + título */}
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '12px',
                      marginBottom: '28px',
                    }}
                  >
                    <div
                      style={{
                        background: 'var(--color-primary)',
                        borderRadius: '50%',
                        width: '64px',
                        height: '64px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <IonIcon
                        icon={lockClosedOutline}
                        style={{ fontSize: '28px', color: '#fff' }}
                      />
                    </div>
                    <h2
                      style={{
                        margin: 0,
                        fontWeight: 700,
                        fontSize: '1.4rem',
                        color: 'var(--color-primary)',
                        textAlign: 'center',
                      }}
                    >
                      {mode === 'invite' ? 'Configure sua senha' : 'Redefina sua senha'}
                    </h2>
                    <IonText color="medium">
                      <p style={{ margin: 0, fontSize: '0.875rem', textAlign: 'center' }}>
                        {mode === 'invite'
                          ? 'Crie uma senha para acessar o sistema.'
                          : 'Digite uma nova senha para sua conta.'}
                      </p>
                    </IonText>
                  </div>

                  <form onSubmit={handleSubmit}>
                    {/* Nova senha */}
                    <div style={{ position: 'relative', marginBottom: '16px' }}>
                      <IonInput
                        type={mostrarSenha ? 'text' : 'password'}
                        label="Nova senha"
                        labelPlacement="stacked"
                        fill="outline"
                        placeholder="Mínimo 6 caracteres"
                        value={password}
                        onIonInput={(e) => setPassword(e.detail.value ?? '')}
                        style={{ '--border-radius': '12px' }}
                      />
                      <IonButton
                        type="button"
                        fill="clear"
                        color="medium"
                        onClick={() => setMostrarSenha(!mostrarSenha)}
                        style={{
                          position: 'absolute',
                          right: '4px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          margin: 0,
                          zIndex: 10,
                        }}
                      >
                        <IonIcon
                          slot="icon-only"
                          icon={mostrarSenha ? eyeOffOutline : eyeOutline}
                        />
                      </IonButton>
                    </div>

                    {/* Confirmar senha */}
                    <div style={{ position: 'relative', marginBottom: '24px' }}>
                      <IonInput
                        type={mostrarConfirm ? 'text' : 'password'}
                        label="Confirmar senha"
                        labelPlacement="stacked"
                        fill="outline"
                        placeholder="Repita a senha"
                        value={confirm}
                        onIonInput={(e) => setConfirm(e.detail.value ?? '')}
                        style={{ '--border-radius': '12px' }}
                      />
                      <IonButton
                        type="button"
                        fill="clear"
                        color="medium"
                        onClick={() => setMostrarConfirm(!mostrarConfirm)}
                        style={{
                          position: 'absolute',
                          right: '4px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          margin: 0,
                          zIndex: 10,
                        }}
                      >
                        <IonIcon
                          slot="icon-only"
                          icon={mostrarConfirm ? eyeOffOutline : eyeOutline}
                        />
                      </IonButton>
                    </div>

                    {/* Feedback de validação */}
                    {confirm.length > 0 && !isValid && (
                      <IonText color="danger">
                        <p style={{ fontSize: '0.8rem', marginBottom: '12px' }}>
                          {password.length < 6
                            ? 'A senha deve ter ao menos 6 caracteres.'
                            : 'As senhas não coincidem.'}
                        </p>
                      </IonText>
                    )}

                    <IonButton
                      type="submit"
                      expand="block"
                      color="primary"
                      shape="round"
                      disabled={loading || !isValid}
                      style={{ height: '52px', fontWeight: 600, letterSpacing: '0.3px' }}
                    >
                      {loading ? <IonSpinner name="crescent" /> : 'Salvar senha'}
                    </IonButton>

                    <IonButton
                      fill="clear"
                      expand="block"
                      color="medium"
                      onClick={() => history.push('/login')}
                      style={{ marginTop: '8px' }}
                    >
                      Cancelar
                    </IonButton>
                  </form>

                  <div style={{ marginTop: '24px', textAlign: 'center' }}>
                    <IonText color="medium" style={{ fontSize: '0.75rem' }}>
                      Todos os direitos reservados. ©
                    </IonText>
                  </div>
                </IonCardContent>
              </IonCard>
            </IonCol>
          </IonRow>
        </IonGrid>

        <IonToast
          isOpen={!!toast}
          message={toast?.msg}
          color={toast?.color}
          duration={2500}
          onDidDismiss={() => setToast(null)}
        />
      </IonContent>
    </IonPage>
  );
};

export default PasswordPage;
