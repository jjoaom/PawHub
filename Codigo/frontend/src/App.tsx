import { getMessaging, onMessage } from 'firebase/messaging';
import { app } from './firebase';
import React from 'react';
import { Route, Redirect } from 'react-router-dom';
import { IonApp, IonRouterOutlet, IonPage, IonContent, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import ProtectedRoute from './utils/ProtectedRoute';

/* Ionic CSS */
import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

import './theme/variables.css';

import { useThemeStore } from './theme/useThemeStore';
import { useAuthStore } from './store/useAuthStore';

import Login from './pages/Auth/Login';
import PasswordPage from './pages/Auth/PasswordPage';
import RecuperarSenha from './pages/Auth/RecuperarSenha';
import SideMenu from './components/SideMenu';

import CadastroAnimal from './pages/Animal/CadastroAnimal';
import EditarAnimal from './pages/Animal/EditarAnimal';
import ListarAnimais from './pages/Animal/ListarAnimais';

import CadastroPerfilComportamentalAnimal from './pages/Animal/PerfilComportamental/CadastroPerfilComportamentalAnimal';
import PerfilComportamentalAnimal from './pages/Animal/PerfilComportamental/PerfilComportamentalAnimal';

import CadastroVacina from './pages/Vacina/CadastroVacina';
import ListaVacinas from './pages/Vacina/ListaVacinas';

import CadastroConsulta from './pages/Consulta/CadastroConsulta';
import ListaConsultas from './pages/Consulta/ListaConsultas';

import ListaMedicamento from './pages/Medicamento/ListarMedicamento';
import CadastroMedicamento from './pages/Medicamento/CadastroMedicamento';
import EditarMedicamento from './pages/Medicamento/EditarMedicamento';

import ListarProcedimentos from './pages/procedimento/ListarProcedimentos';
import CadastroProcedimento from './pages/procedimento/CadastroProcedimento';
import EditarProcedimento from './pages/procedimento/EditarProcedimento';

import CadastrarColaborador from './pages/Colaboradores/CadastrarColaborador';
import ListarColaboradores from './pages/Colaboradores/ListarColaboradores';

import HomePage from './pages/Home';
import Perfil from './pages/Auth/Perfil';

setupIonicReact();

const App: React.FC = () => {
  const theme = useThemeStore((state) => state.theme);
  const isAuthenticated = useAuthStore((state) => !!state.accessToken);
  const authLoading = useAuthStore((state) => state.isAuthLoading);

  // Aplica o tema
  React.useEffect(() => {
    const root = document.getElementById('root');
    const html = document.documentElement;
    root?.setAttribute('data-theme', theme);
    html.setAttribute('data-theme', theme);
    html.style.colorScheme = theme;
  }, [theme]);

  // FCM foreground — lê payload.data para consistência com o service worker
  React.useEffect(() => {
    try {
      const messaging = getMessaging(app);
      const unsubscribe = onMessage(messaging, (payload) => {
        const titulo = payload.data?.title ?? payload.notification?.title ?? 'Nova notificação';
        const corpo = payload.data?.body ?? payload.notification?.body ?? '';

        navigator.serviceWorker.ready.then((registration) => {
          registration.showNotification(titulo, {
            body: corpo,
            icon: '/logos/logo1.png',
            badge: '/logos/logo1.png',
            vibrate: [200, 100, 200],
            tag: 'petcare-notificacao',
            renotify: true,
          } as NotificationOptions & { image?: string });
        }).catch((err) => {
          console.warn('FCM foreground: erro ao exibir notificação:', err);
        });
      });

      return () => unsubscribe();
    } catch (err) {
      console.warn('FCM foreground não inicializado:', err);
    }
  }, []);

  if (authLoading) {
    return (
      <IonApp>
        <IonPage>
          <IonContent>Carregando...</IonContent>
        </IonPage>
      </IonApp>
    );
  }

  return (
    <IonApp>
      <IonReactRouter>
        <SideMenu />

        <IonRouterOutlet id="main-content">
          {/* públicas */}
          <Route exact path="/setup-password">
            <PasswordPage mode="invite" />
          </Route>

          <Route exact path="/reset-password">
            <PasswordPage mode="reset" />
          </Route>

          <Route exact path="/esqueci-minha-senha">
            <RecuperarSenha/>
          </Route>


          <Route exact path="/login">
            {isAuthenticated ? <Redirect to="/home" /> : <Login />}
          </Route>

          <Route
            exact
            path="/"
            render={() => <Redirect to={isAuthenticated ? '/home' : '/login'} />}
          />

          {/* protegidas */}
          {/* protegidas */}
          <ProtectedRoute exact path="/home">
            <HomePage />
          </ProtectedRoute>
          <ProtectedRoute exact path="/animais" title="Animais">
            <ListarAnimais />
          </ProtectedRoute>
          <ProtectedRoute exact path="/animais/novo" title="Cadastro do Animal" showBack>
            <CadastroAnimal />
          </ProtectedRoute>
          <ProtectedRoute exact path="/animais/editar/:id" title="Editar Animal" showBack>
            <EditarAnimal />
          </ProtectedRoute>
          <ProtectedRoute
            exact
            path="/animais/perfil-comportamental/novo"
            title="Cadastro de Perfil Comportamental"
            showBack
          >
            <CadastroPerfilComportamentalAnimal />
          </ProtectedRoute>
          <ProtectedRoute
            exact
            path="/animais/:id/perfil-comportamental"
            title="Perfil Comportamental"
            showBack
          >
            <PerfilComportamentalAnimal />
          </ProtectedRoute>
          <ProtectedRoute exact path="/vacinas" title="Histórico de Vacinas">
            <ListaVacinas />
          </ProtectedRoute>
          <ProtectedRoute exact path="/vacinas/novo" title="Cadastro de Vacina" showBack>
            <CadastroVacina />
          </ProtectedRoute>
          <ProtectedRoute exact path="/medicamentos" title="Medicamentos">
            <ListaMedicamento />
          </ProtectedRoute>
          <ProtectedRoute exact path="/medicamentos/novo" title="Cadastro de Medicamentos" showBack>
            <CadastroMedicamento />
          </ProtectedRoute>
          <ProtectedRoute exact path="/medicamento/editar/:id" title="Editar Medicamento" showBack>
            <EditarMedicamento />
          </ProtectedRoute>
          <ProtectedRoute exact path="/procedimentos" title="Procedimentos">
            <ListarProcedimentos />
          </ProtectedRoute>
          <ProtectedRoute
            exact
            path="/procedimentos/novo"
            title="Cadastro de Procedimento"
            showBack
          >
            <CadastroProcedimento />
          </ProtectedRoute>
          <ProtectedRoute
            exact
            path="/procedimentos/editar/:id"
            title="Editar Procedimento"
            showBack
          >
            <EditarProcedimento />
          </ProtectedRoute>
          <ProtectedRoute
            exact
            path="/colaboradores"
            title="Administração de Colaboradores"
            requiredPermission="ADMIN"
          >
            <ListarColaboradores />
          </ProtectedRoute>
          <ProtectedRoute
            exact
            path="/colaboradores/novo"
            title="Cadastro de Colaboradores"
            showBack
            requiredPermission="ADMIN"
          >
            <CadastrarColaborador />
          </ProtectedRoute>
          <ProtectedRoute
            exact
            path="/colaboradores/editar/:id"
            title="Editar Colaborador"
            showBack
            requiredPermission="ADMIN"
          >
            <CadastrarColaborador />
          </ProtectedRoute>
          <ProtectedRoute exact path="/consultas" title="Consultas">
            <ListaConsultas />
          </ProtectedRoute>
          <ProtectedRoute exact path="/consultas/novo" title="Cadastro de Consulta" showBack>
            <CadastroConsulta />
          </ProtectedRoute>
          <ProtectedRoute exact path="/perfil" title="Perfil" showBack>
            <Perfil />
          </ProtectedRoute>

          {/* fallback */}
          <Route
            render={({ location }) => {
              const publicRoutes = ['/login', '/setup-password', '/reset-password', '/esqueci-minha-senha'];

              if (publicRoutes.some((r) => location.pathname.startsWith(r))) {
                return null;
              }

              return <Redirect to={isAuthenticated ? '/home' : '/login'} />;
            }}
          />
        </IonRouterOutlet>
      </IonReactRouter>
    </IonApp>
  );
};

export default App;
