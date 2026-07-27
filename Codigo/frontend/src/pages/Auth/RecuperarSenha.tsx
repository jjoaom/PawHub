import React, { useState } from 'react';
import { useHistory } from 'react-router-dom';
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
import { mailOutline, arrowBackOutline } from 'ionicons/icons';
import { api } from '../../utils/api';

const RecuperarSenha: React.FC = () => {
  const history = useHistory();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; color?: 'success' | 'danger' } | null>(null);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!email.trim()) {
      setToast({ msg: 'Informe seu e-mail.', color: 'danger' });
      return;
    }
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email: email.trim() });
      setToast({ msg: 'E-mail enviado! Verifique sua caixa de entrada.', color: 'success' });
    } catch {
      setToast({ msg: 'Erro ao enviar e-mail de recuperação.', color: 'danger' });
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
        >
          <IonRow className="ion-justify-content-center" style={{ width: '100%' }}>
            <IonCol size="12" sizeMd="8" sizeLg="6" sizeXl="4">
              <IonCard
                color="surface"
                className="ion-padding"
                style={{ borderRadius: '24px', boxShadow: 'var(--shadow-lg)' }}
              >
                <IonCardContent>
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
                        icon={mailOutline}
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
                      Recuperar senha
                    </h2>
                    <IonText color="medium">
                      <p style={{ margin: 0, fontSize: '0.875rem', textAlign: 'center' }}>
                        Informe seu e-mail para receber o link de redefinição de senha.
                      </p>
                    </IonText>
                  </div>

                  <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '24px' }}>
                      <IonInput
                        type="email"
                        label="E-mail"
                        labelPlacement="stacked"
                        fill="outline"
                        placeholder="seu@email.com"
                        value={email}
                        onIonInput={(e) => setEmail(e.detail.value ?? '')}
                        style={{ '--border-radius': '12px' }}
                      />
                    </div>

                    <IonButton
                      type="submit"
                      expand="block"
                      color="primary"
                      shape="round"
                      disabled={loading || !email.trim()}
                      style={{ height: '52px', fontWeight: 600, letterSpacing: '0.3px' }}
                    >
                      {loading ? <IonSpinner name="crescent" /> : 'Enviar link'}
                    </IonButton>

                    <IonButton
                      fill="clear"
                      expand="block"
                      color="medium"
                      onClick={() => history.push('/login')}
                      style={{ marginTop: '8px' }}
                    >
                      <IonIcon slot="start" icon={arrowBackOutline} />
                      Voltar ao login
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
          duration={3000}
          onDidDismiss={() => setToast(null)}
        />
      </IonContent>
    </IonPage>
  );
};

export default RecuperarSenha;
