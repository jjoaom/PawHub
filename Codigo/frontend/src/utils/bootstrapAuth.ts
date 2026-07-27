import { api } from './api';
import { useAuthStore } from '../store/useAuthStore';
import { getMessaging, getToken } from 'firebase/messaging';
import { app, vapidKey } from '../firebase';

const PUBLIC_ROUTES = ['/login', '/setup-password', '/reset-password', '/esqueci-minha-senha'];

async function registrarFcmToken(usuarioId: number) {
  try {
    if (Notification.permission !== 'granted') {
      const permissao = await Notification.requestPermission();
      if (permissao !== 'granted') return;
    }
    const messaging = getMessaging(app);
    const token = await getToken(messaging, { vapidKey });
    await api.put(`/users/${usuarioId}/fcm-token`, { token });
  } catch (err) {
    console.warn('FCM não registrado:', err);
  }
}

export async function bootstrapAuth() {
  if (import.meta.env.VITE_BYPASS_AUTH === 'true') return true;

  const pathname = window.location.pathname + window.location.search;

  const isPublicRoute = PUBLIC_ROUTES.some((route) => pathname.startsWith(route));

  const store = useAuthStore.getState();

  store.setAuthLoading(true);

  try {
    if (isPublicRoute) {
      store.setAuthLoading(false);
      return true;
    }

    const restored = store.hydrateSession();
    if (restored) {
      store.setAuthLoading(false);
      registrarFcmToken(store.user!.id);
      return true;
    }

    const response = await api.post('/auth/refresh');

    store.setSession(response.data.accessToken, response.data.user);
    registrarFcmToken(response.data.user.id);

    return true;
  } catch {
    store.clearSession();
    return false;
  } finally {
    store.setAuthLoading(false);
  }
}
