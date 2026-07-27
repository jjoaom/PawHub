import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { bootstrapAuth } from './utils/bootstrapAuth';

const container = document.getElementById('root');
const root = createRoot(container!);

async function start() {
  await bootstrapAuth();

  // ← Registra o service worker do FCM
  if ('serviceWorker' in navigator) {
    try {
      await navigator.serviceWorker.register('/firebase-messaging-sw.js');
      console.log('FCM Service Worker registrado!');
    } catch (err) {
      console.warn('Falha ao registrar Service Worker:', err);
    }
  }

  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

void start();