import React from 'react';
import {
  IonModal,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonContent,
  IonIcon,
  IonChip,
  IonLabel,
} from '@ionic/react';
import { TbVaccine } from 'react-icons/tb';
import { closeOutline, paw, medkit, personOutline, calendar, clipboard } from 'ionicons/icons';
import AnimalDetails from './AnimalDetails';
import VacinaDetails from './VacinaDetails';
import MedicamentoDetails from './MedicamentoDetails';
import ConsultaDetails from './ConsultaDetails';
import { useEffect, useState } from 'react';
import { api } from '../../utils/api';
import { getPermissionDescription, PermissionResponse } from '../../utils/permissionDescriptions';
import ProcedimentoDetails from './ProcedimentoDetails';

type EntityType = 'vacinas' | 'medicamento' | 'procedimento' | 'user' | 'animal' | 'consulta';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  type: EntityType;
  data: any;
}

const typeConfig: Record<EntityType, { title: string; icon: any; color: string }> = {
  animal:       { title: 'Detalhes do Animal',       icon: paw,            color: 'var(--color-animal)' },
  vacinas:      { title: 'Detalhes da Vacina',       icon: TbVaccine,      color: 'var(--color-vacina)' },
  medicamento:  { title: 'Detalhes do Medicamento',  icon: medkit,         color: 'var(--color-medicamento)' },
  procedimento: { title: 'Detalhes do Procedimento', icon: calendar,       color: 'var(--color-procedimento)' },
  user:         { title: 'Detalhes do Colaborador',  icon: personOutline,  color: 'var(--ion-color-dark)' },
  consulta:     { title: 'Detalhes da Consulta',     icon: clipboard,      color: 'var(--color-consulta)' },
};

export default function EntityDetailsModal({ isOpen, onClose, type, data }: Props) {
  const [permissionsMap, setPermissionsMap] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchPerms = async () => {
      try {
        const res = await api.get('/permissions');
        const list: PermissionResponse[] = res.data || [];
        setPermissionsMap(Object.fromEntries(list.map((permission) => [permission.name, permission.description])));
      } catch (err) {
        setPermissionsMap({});
      }
    };

    if (isOpen) void fetchPerms();
  }, [isOpen]);

  if (!data) return null;

  const cfg = typeConfig[type] ?? typeConfig.animal;

  const renderContent = () => {
    switch (type) {
      case 'animal':      return <AnimalDetails data={data} />;
      case 'vacinas':     return <VacinaDetails data={data} />;
      case 'medicamento': return <MedicamentoDetails data={data} />;
      case 'procedimento': return <ProcedimentoDetails data={data} />;
      case 'consulta':     return <ConsultaDetails data={data} />;
      case 'user':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>{data.name || data.nome}</div>
            <div style={{ color: 'var(--color-text-muted)' }}>{data.email}</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {(data.permissions || []).map((p: any) => (
                  <IonChip color="primary" key={typeof p === 'string' ? p : p.id ?? p.name}>
                    <IonLabel>{permissionsMap[typeof p === 'string' ? p : p.name] ?? getPermissionDescription(typeof p === 'string' ? p : p.name)}</IonLabel>
                  </IonChip>
                ))}
            </div>
            <div style={{ color: 'var(--color-text-muted)' }}>
              {data.isUltimate ? 'Ultimate admin' : ''}
            </div>
          </div>
        );
      default:            return null;
    }
  };

  return (
    <IonModal
      isOpen={isOpen}
      onDidDismiss={onClose}
      breakpoints={[0, 0.5, 0.92]}
      initialBreakpoint={0.92}
      style={{ '--border-radius': '24px 24px 0 0' }}
    >
      {/* Não desenhamos handle manual: breakpoints já ativa a alça nativa do IonModal */}
      <IonHeader style={{ boxShadow: 'none' }}>
        <IonToolbar
          style={{
            '--background': cfg.color,
            '--color': '#fff',
            '--border-width': '0',
          }}
        >
          <IonTitle style={{ paddingLeft: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {typeof cfg.icon === 'string' ? (
                <IonIcon icon={cfg.icon} style={{ fontSize: '1.1rem', flexShrink: 0 }} />
              ) : (
                React.createElement(cfg.icon, { style: { fontSize: '1.1rem', flexShrink: 0 } })
              )}
              <span style={{ fontSize: '1rem', fontWeight: 700 }}>{cfg.title}</span>
            </div>
          </IonTitle>

          <IonButtons slot="end">
            <IonButton
              onClick={onClose}
              style={{ '--color': 'rgba(255,255,255,0.85)', '--border-radius': '50%' }}
            >
              <IonIcon icon={closeOutline} style={{ fontSize: '1.4rem' }} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent
        style={{ '--background': 'var(--color-bg)', '--padding-top': '8px' }}
        className="ion-padding"
      >
        {renderContent()}
      </IonContent>
    </IonModal>
  );
}