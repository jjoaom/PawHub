import { IonIcon, IonChip, IonLabel } from '@ionic/react';
import { TbVaccine } from 'react-icons/tb';
import {
  calendarOutline, locationOutline,
  pawOutline, timeOutline, repeatOutline, attachOutline,
} from 'ionicons/icons';
import { api } from '../../utils/api';

interface Props { data: any; }

const Field = ({ label, value, icon }: { label: string; value: string; icon?: string }) => (
  <div style={{
    display: 'flex', alignItems: 'flex-start', gap: 12,
    padding: '12px 0', borderBottom: '1px solid var(--color-divider, #e2e8f0)',
  }}>
    {icon && (
      <IonIcon icon={icon} style={{ fontSize: 18, color: 'var(--color-vacina)', marginTop: 2, flexShrink: 0 }} />
    )}
    <div>
      <p style={{ margin: 0, fontSize: '0.72rem', fontWeight: 600,
        color: 'var(--color-text-muted, #64748b)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}
      </p>
      <p style={{ margin: '3px 0 0', fontSize: '0.97rem',
        color: 'var(--color-text, #1e293b)', fontWeight: 500 }}>
        {value || '—'}
      </p>
    </div>
  </div>
);

const Section = ({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) => (
  <div style={{
    marginTop: 16, background: 'var(--color-surface, #fff)', borderRadius: 16,
    padding: '0 16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
    border: '1px solid var(--color-divider, #e2e8f0)',
  }}>
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      padding: '12px 0', borderBottom: '1px solid var(--color-divider, #e2e8f0)',
    }}>
      <IonIcon icon={icon} style={{ color: 'var(--color-vacina)', fontSize: 16 }} />
      <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase',
        letterSpacing: '0.05em', color: 'var(--color-text-muted, #64748b)' }}>
        {title}
      </span>
    </div>
    <div style={{ paddingBottom: 8 }}>{children}</div>
  </div>
);

export default function VacinaDetails({ data }: Props) {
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

  const formatDate = (d: string) => {
    if (!d) return '—';
    try { return new Date(d + 'T12:00:00').toLocaleDateString('pt-BR'); } catch { return d; }
  };

  return (
    <div style={{ paddingBottom: 32 }}>

      {/* Cabeçalho */}
      <div style={{ padding: '20px 0 16px', textAlign: 'center' }}>
        <div style={{
          width: 64, height: 64, borderRadius: '50%', background: '#e0f2fe',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 12px',
        }}>
          <TbVaccine style={{ fontSize: 30, color: 'var(--color-vacina)' }} />
        </div>
        <h2 style={{ margin: '0 0 8px', fontSize: '1.25rem', fontWeight: 700,
          color: 'var(--color-text, #1e293b)' }}>
          {data.name}
        </h2>
        <IonChip color="primary" style={{ margin: 0 }}>
          <IonLabel>{data.dosagem}</IonLabel>
        </IonChip>
        {data.species && (
          <IonChip outline color="primary" style={{ margin: '0 0 0 6px' }}>
            <IonLabel>{data.species}</IonLabel>
          </IonChip>
        )}
      </div>

      {/* Dados principais */}
      <div style={{
        background: 'var(--color-surface, #fff)', borderRadius: 16,
        padding: '0 16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
        border: '1px solid var(--color-divider, #e2e8f0)',
      }}>
        {data.description && (
          <Field label="Descrição"       value={data.description} />
        )}
        <Field label="Local de Aplicação" value={data.local_aplicacao} icon={locationOutline} />
        <Field label="Data de Aplicação"  value={formatDate(data.data_aplicacao)} icon={calendarOutline} />
        <Field label="Data Inicial"       value={formatDate(data.data_inicial)}   icon={timeOutline} />
        <Field label="Próxima Dose"       value={formatDate(data.data_proxima)}   icon={calendarOutline} />
        <Field label="Ciclos"             value={data.ciclos != null ? String(data.ciclos) : '—'} icon={repeatOutline} />
      </div>

      {/* Animais relacionados */}
      {data.animais?.length > 0 && (
        <Section title="Animais relacionados" icon={pawOutline}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, paddingTop: 12 }}>
            {data.animais.map((a: any) => (
              <IonChip key={a.id} color="primary" outline style={{ margin: 0 }}>
                <IonIcon icon={pawOutline} />
                <IonLabel>{a.nome}</IonLabel>
              </IonChip>
            ))}
          </div>
        </Section>
      )}

      {/* Anexos */}
      {data.anexos?.length > 0 && (
        <Section title="Anexos" icon={attachOutline}>
          {data.anexos.map((anexo: any) => (
            <a
              key={anexo.id}
              href="#"
              onClick={(e) => { e.preventDefault(); baixarAnexo(anexo); }}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 0', borderBottom: '1px solid var(--color-divider, #e2e8f0)',
                color: 'var(--color-vacina)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500, cursor: 'pointer',
              }}
            >
              <IonIcon icon={attachOutline} style={{ fontSize: 16 }} />
              {anexo.nomeArquivo}
            </a>
          ))}
        </Section>
      )}
    </div>
  );
}