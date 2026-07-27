import React, { useState } from 'react';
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
} from '@ionic/react';
import { eyeOutline, eyeOffOutline } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { getMessaging, getToken } from 'firebase/messaging';
import { api } from '../../utils/api';
import { app, vapidKey } from '../../firebase'; // ← consome o .env via firebase.ts
import { useAuthStore } from '../../store/useAuthStore';

interface LoginResponseUser {
  id: number;
  name: string;
  email: string;
  permissions: string[];
}

interface LoginResponse {
  accessToken: string;
  user: LoginResponseUser;
}

const Login: React.FC = () => {
  const history = useHistory();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');

  // ─── FCM: pede permissão e salva o token no backend ───────────────────────
  const registrarFcmToken = async (usuarioId: number) => {
    try {
      const permissao = await Notification.requestPermission();

      if (permissao !== 'granted') return;

      const messaging = getMessaging(app);

      const token = await getToken(messaging, {
        vapidKey,
      });

      await api.put(`/users/${usuarioId}/fcm-token`, { token });
    } catch (err) {
      console.warn('FCM não registrado:', err);
    }
  };

  const handleLogin = async (event?: React.FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    setErro('');

    if (!email || !senha) {
      setErro('Preencha e-mail e senha.');
      return;
    }

    setLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password: senha });

      const authResponse = response.data as LoginResponse;

      useAuthStore.getState().setSession(authResponse.accessToken, {
        id: authResponse.user.id,
        name: authResponse.user.name,
        email: authResponse.user.email,
        permissions: authResponse.user.permissions,
      });

      await registrarFcmToken(authResponse.user.id);

      history.replace('/home');
    } catch (error: unknown) {
      const response = error && typeof error === 'object' && 'response' in error
        ? (error as { response?: { status?: number } }).response
        : undefined;

      if (response?.status === 401) {
        setErro('E-mail ou senha inválidos.');
      } else {
        setErro('Erro ao realizar login.');
      }
    } finally {
      setLoading(false);
    }
  };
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
          data-a11y-warning="color-contrast"
        >
          <IonRow
            className="ion-justify-content-center"
            style={{ width: '100%' }}
            data-a11y-warning="color-contrast"
          >
            <IonCol size="12" sizeMd="8" sizeLg="6" sizeXl="4">
              <IonCard
                color="surface"
                className="ion-padding"
                style={{ borderRadius: '24px', boxShadow: 'var(--shadow-lg)' }}
                data-a11y-warning="color-contrast"
              >
                <IonCardContent className="ion-text-center">
                  <form onSubmit={handleLogin}>
                  <div
                    className="ion-margin-bottom ion-text-center"
                    style={{
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      minHeight: '220px',
                    }}
                    data-a11y-warning="color-contrast"
                  >
                    <img
                      src="/logos/logo-login-resgatocao.jpeg"
                      alt="Instituto Resgatocao"
                      style={{ maxWidth: '92%', maxHeight: '210px', objectFit: 'contain' }}
                      data-a11y-warning="color-contrast"
                    />
                  </div>

                  <IonText color="medium">
                    <p
                      className="ion-text-start ion-margin-bottom"
                      style={{ fontWeight: 500, fontSize: '1.05rem' }}
                      data-a11y-warning="color-contrast"
                    >
                      Faça seu login:
                    </p>
                  </IonText>

                  <IonInput
                    type="email"
                    label="E-mail"
                    labelPlacement="floating"
                    fill="outline"
                    placeholder="Digite seu Email"
                    value={email}
                    onIonInput={(e) => setEmail(e.detail.value ?? '')}
                    className="ion-margin-bottom"
                    autocomplete="email"
                    inputmode="email"
                  />

                  <div
                    style={{ position: 'relative' }}
                    className="ion-margin-bottom"
                    data-a11y-warning="color-contrast"
                  >
                    <IonInput
                      type={mostrarSenha ? 'text' : 'password'}
                      label="Senha"
                      labelPlacement="floating"
                      fill="outline"
                      placeholder="Digite sua senha"
                      value={senha}
                      onIonInput={(e) => setSenha(e.detail.value ?? '')}
                      autocomplete="current-password"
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
                      data-a11y-warning="color-contrast"
                    >
                      <IonIcon slot="icon-only" icon={mostrarSenha ? eyeOffOutline : eyeOutline} />
                    </IonButton>
                  </div>

                  <div className="ion-text-end ion-margin-bottom">
                    <IonText
                      color="medium"
                      style={{ fontSize: '0.85rem' }}
                      data-a11y-warning="color-contrast"
                    >
                      Esqueceu sua senha?{' '}
                    </IonText>
                    <IonText
                      color="primary"
                      style={{
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        textDecoration: 'underline',
                      }}
                      onClick={() => history.push('/esqueci-minha-senha')}
                      data-a11y-warning="color-contrast"
                    >
                      Clique aqui!
                    </IonText>
                  </div>

                  {erro && (
                    <IonText
                      color="danger"
                      className="ion-margin-bottom"
                      style={{ display: 'block', fontSize: '0.9rem' }}
                      data-a11y-warning="color-contrast"
                    >
                      <p>{erro}</p>
                    </IonText>
                  )}

                  <IonButton
                    type="submit"
                    expand="block"
                    color="primary"
                    shape="round"
                    disabled={loading}
                    className="ion-margin-top"
                    style={{
                      height: '52px',
                      fontWeight: 600,
                      letterSpacing: '0.3px',
                      marginTop: '24px',
                    }}
                    data-a11y-warning="color-contrast"
                  >
                    {loading ? <IonSpinner name="crescent" /> : 'Login'}
                  </IonButton>

                  </form>

                  <div
                    className="ion-margin-top ion-text-center"
                    style={{ marginTop: '32px' }}
                    data-a11y-warning="color-contrast"
                  >
                    <IonText
                      color="medium"
                      style={{ fontSize: '0.75rem' }}
                      data-a11y-warning="color-contrast"
                    >
                      Todos os direitos reservados. ©
                    </IonText>
                  </div>
                </IonCardContent>
              </IonCard>
            </IonCol>
          </IonRow>
        </IonGrid>
      </IonContent>
    </IonPage>
  );
};

export default Login;