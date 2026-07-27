import React from 'react';
import { IonButton, IonModal } from '@ionic/react';

interface AnimalDeleteModalProps {
  isOpen: boolean;
  animalName?: string;
  deleting?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

const containerStyle = {
  display: 'flex',
  flexDirection: 'column' as const,
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '100%',
  padding: '16px',
};

const cardStyle = {
  background: 'var(--color-surface)',
  borderRadius: '20px',
  padding: '24px',
  width: 'min(92vw, 420px)',
};

const btnRowStyle = {
  display: 'flex',
  flexWrap: 'wrap' as const,
  gap: '10px',
  justifyContent: 'center',
};

const AnimalDeleteModal: React.FC<AnimalDeleteModalProps> = ({
  isOpen,
  animalName,
  deleting = false,
  onCancel,
  onConfirm,
}) => {
  return (
    <IonModal
      isOpen={isOpen}
      onDidDismiss={onCancel}
      style={{ '--width': 'auto', '--height': 'auto', '--border-radius': '20px' } as React.CSSProperties}>
      <div style={containerStyle}>
        <div style={cardStyle}>
          <h3 style={{ fontWeight: 700, margin: '0 0 8px', color: 'var(--color-text)', fontSize: '1.25rem', textAlign: 'center' }}>
            Excluir Animal?
          </h3>
          <p style={{ margin: '0 0 20px', color: 'var(--color-text-muted)', fontSize: '0.95rem', lineHeight: 1.4, textAlign: 'center' }}>
            Tem certeza que deseja excluir "{animalName ?? 'este animal'}"? Esta ação não pode ser desfeita.
          </p>

          <div style={btnRowStyle}>
            <IonButton fill="clear" color="medium" onClick={onCancel} disabled={deleting} style={{ fontWeight: 700, flex: '1 1 auto', minWidth: '100px' }}>
              Cancelar
            </IonButton>
            <IonButton color="danger" shape="round" onClick={onConfirm} disabled={deleting} style={{ fontWeight: 700, flex: '1 1 auto', minWidth: '100px' }}>
              {deleting ? 'Excluindo...' : 'Excluir'}
            </IonButton>
          </div>
        </div>
      </div>
    </IonModal>
  );
};

export default AnimalDeleteModal;
