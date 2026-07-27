import { IonIcon, IonChip, IonLabel } from '@ionic/react';
import {
  calendarOutline,
  clipboard,
  timeOutline,
  locationOutline,
  personOutline,
  pawOutline,
  documentAttachOutline,
} from 'ionicons/icons';
import { api } from '../../utils/api';

interface Props { data: any; }

const Field = ({ label, value, icon }: { label: string; value: string; icon?: string }) => (
  <div style={{
    display: 'flex', alignItems: 'flex-start', gap: 12,
    padding: '12px 0', borderBottom: '1px solid var(--color-divider, #e2e8f0)',
  }}>
    {icon && (
      <IonIcon icon={icon} style={{ fontSize: 18, color: 'var(--color-consulta)', marginTop: 2, flexShrink: 0 }} />
    )}
    <div>
      <p style={{
        margin: 0, fontSize: '0.72rem', fontWeight: 600,
        color: 'var(--color-text-muted, #64748b)', textTransform: 'uppercase',
        letterSpacing: '0.05em',
      }}>
        {label}
      </p>
      <p style={{ margin: '3px 0 0', fontSize: '0.97rem', color: 'var(--color-text, #1e293b)', fontWeight: 500 }}>
        {value || '—'}
      </p>
    </div>
  </div>
);

const formatDate = (d: string | null) => {
  if (!d) return '—';
  try { return new Date(d + 'T12:00:00').toLocaleDateString('pt-BR'); } catch { return d; }
};

const formatTime = (t: string | null) => {
  if (!t) return '—';
  return t.substring(0, 5);
};

export default function ConsultaDetails({ data }: Props) {
  const c = data;

  const baixarAnexo = async (anexo: { urlDownload: string; nomeArquivo: string }) => {
    try {
      const res = await api.get(anexo.urlDownload, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = anexo.nomeArquivo;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Erro ao baixar anexo:', err);
    }
  };

  return (
    <div style={{ paddingBottom: 32 }}>

      {/* Cabeçalho */}
      <div style={{ textAlign: 'center', padding: '20px 0 16px' }}>
        <div style={{
          width: 80, height: 80, borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--color-consulta), color-mix(in srgb, var(--color-consulta) 70%, #000))',
          border: '3px solid var(--color-consulta)',
          boxShadow: '0 4px 12px rgba(14,116,144,0.25)',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <IonIcon icon={clipboard} style={{ fontSize: 36, color: '#fff' }} />
        </div>

        <h2 style={{
          margin: '12px 0 4px', fontSize: '1.2rem', fontWeight: 700,
          color: 'var(--color-text, #1e293b)',
        }}>
          {c.nomeAnimal || 'Consulta'}
        </h2>

        <p style={{
          margin: '0 0 10px', fontSize: '0.9rem',
          color: 'var(--color-text-muted, #64748b)',
        }}>
          {formatDate(c.dataConsulta)} · {formatTime(c.horarioConsulta)}
        </p>

        {c.localConsulta && (
          <IonChip color="primary" style={{ margin: 0 }}>
            <IonIcon icon={locationOutline} style={{ marginRight: 4 }} />
            <IonLabel>{c.localConsulta}</IonLabel>
          </IonChip>
        )}
      </div>

      {/* Dados principais */}
      <div style={{
        background: 'var(--color-surface, #fff)', borderRadius: 16,
        padding: '0 16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
        border: '1px solid var(--color-divider, #e2e8f0)',
      }}>
        <Field label="Animal"      value={c.nomeAnimal}     icon={pawOutline} />
        <Field label="Data"        value={formatDate(c.dataConsulta)}   icon={calendarOutline} />
        <Field label="Horário"     value={formatTime(c.horarioConsulta)} icon={timeOutline} />
        <Field label="Local"       value={c.localConsulta}  icon={locationOutline} />
        <Field label="Veterinário" value={c.nomeVeterinario} icon={personOutline} />
        <Field label="Responsável" value={c.nomeResponsavel} icon={pawOutline} />
      </div>

      {/* Anexos */}
      {c.anexos?.length > 0 && (
        <div style={{
          marginTop: 16, background: 'var(--color-surface, #fff)', borderRadius: 16,
          padding: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
          border: '1px solid var(--color-divider, #e2e8f0)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <IonIcon icon={documentAttachOutline} style={{ color: 'var(--color-consulta)', fontSize: 18 }} />
            <span style={{
              fontSize: '0.72rem', fontWeight: 700,
              color: 'var(--color-text-muted, #64748b)', textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}>
              Documentos
            </span>
          </div>
          {c.anexos.map((anexo: any) => (
            <a
              key={anexo.id}
              href="#"
              onClick={(e) => { e.preventDefault(); baixarAnexo(anexo); }}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 0', borderBottom: '1px solid var(--color-divider, #e2e8f0)',
                color: 'var(--color-consulta)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500, cursor: 'pointer',
              }}
            >
              <IonIcon icon={documentAttachOutline} style={{ fontSize: 16 }} />
              {anexo.nomeArquivo}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
