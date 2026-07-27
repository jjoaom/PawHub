import React from 'react';
import { IonModal, IonDatetime, IonButton } from '@ionic/react';

interface DatePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (value: string) => void;
  presentation?: 'date' | 'time' | 'date-time';
}

const DatePickerModal: React.FC<DatePickerModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  presentation = 'date',
}) => (
  <IonModal
    isOpen={isOpen}
    onDidDismiss={onClose}
    style={{
      '--width': 'auto',
      '--height': 'auto',
      '--border-radius': '20px',
      '--min-width': '280px',
      '--background': 'var(--color-surface)',
    } as React.CSSProperties}
  >
    <div
      style={{
        padding: '24px',
        background: 'var(--color-surface)',
        color: 'var(--color-text)',
        borderRadius: '20px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <IonDatetime
        presentation={presentation}
        locale="pt-BR"
        style={{
          '--background': 'var(--color-surface)',
          '--color': 'var(--color-text)',
          '--placeholder-color': 'var(--color-text-muted)',
          '--title-color': 'var(--color-text)',
        } as React.CSSProperties}
        onIonChange={(e) => {
          const value = e.detail.value;
          if (typeof value === 'string') {
            if (presentation === 'date') {
              onSelect(value.split('T')[0]);
            } else if (presentation === 'time') {
              const parts = value.split('T');
              onSelect(parts[1]?.slice(0, 5) ?? parts[0]?.slice(0, 5) ?? value);
            } else {
              onSelect(value);
            }
          }
        }}
      />
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '12px' }}>
        <IonButton fill="clear" expand="block" onClick={onClose}>
          Fechar
        </IonButton>
      </div>
    </div>
  </IonModal>
);

export default DatePickerModal;
