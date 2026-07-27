import React from 'react';
import { Route, Redirect } from 'react-router-dom';
import { IonPage, IonContent } from '@ionic/react';
import { useAuthStore } from '../store/useAuthStore';
import Header from '../components/Header';
import Footer from '../components/Footer';

type Props = {
  children: React.ReactNode;
  requiredPermission?: string;
  path?: string;
  exact?: boolean;
  title?: string;
  showBack?: boolean;
};

export default function ProtectedRoute({
  children,
  requiredPermission,
  title,
  showBack,
  ...rest
}: Props) {
  const isAuthenticated = useAuthStore((s) => !!s.accessToken);
  const hasPermission = useAuthStore((s) => s.hasPermission);

  return (
    <Route
      {...rest}
      render={() => {
        if (!isAuthenticated) return <Redirect to="/login" />;

        if (requiredPermission && !hasPermission(requiredPermission)) {
          return <Redirect to="/home" />;
        }

        return (
          <IonPage>
            <Header showBack={showBack} title={title} />
            <IonContent fullscreen color="background">
              {children}
            </IonContent>
            <Footer />
          </IonPage>
        );
      }}
    />
  );
}