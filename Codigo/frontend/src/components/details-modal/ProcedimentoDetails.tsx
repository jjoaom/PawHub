import { IonIcon, IonChip, IonLabel } from '@ionic/react';
import {
  calendar,
  calendarOutline,
  timeOutline,
  locationOutline,
  informationCircleOutline,
  refreshOutline,
  documentAttachOutline,
} from 'ionicons/icons';
import { resolveApiPath } from '../../utils/apiPath';

interface Props { data: any; }

const Field = ({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: string;
}) => (
  <div style={{
    display: 'flex', alignItems: 'flex-start', gap: 12,
    padding: '12px 0', borderBottom: '1px solid var(--color-divider)',
  }}>
    {icon && (
      <IonIcon icon={icon} style={{ fontSize: 18, color: 'var(--color-procedimento)', marginTop: 2, flexShrink: 0 }} />
    )}
    <div>
      <p style={{
        margin: 0, fontSize: '0.72rem', fontWeight: 600,
        color: 'var(--color-text-muted)', textTransform: 'uppercase',
        letterSpacing: '0.05em',
      }}>
        {label}
      </p>
      <p style={{
        margin: '3px 0 0', fontSize: '0.97rem',
        color: 'var(--color-text)', fontWeight: 500,
      }}>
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

export default function ProcedimentoDetails({ data }: Props) {
  const p = data;
  const isPdf = (mime: string) => mime === 'application/pdf';

  return (
    <div style={{ paddingBottom: 32 }}>

      {/* Ícone centralizado + local + badge de retorno */}
      <div style={{ textAlign: 'center', padding: '20px 0 16px' }}>
        <div style={{
          width: 80, height: 80, borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--color-procedimento), color-mix(in srgb, var(--color-procedimento) 70%, #000))',
          border: '3px solid var(--color-procedimento)',
          boxShadow: 'var(--shadow-sm)',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <IonIcon icon={calendar} style={{ fontSize: 36, color: '#fff' }} />
        </div>

        <h2 style={{
          margin: '12px 0 4px', fontSize: '1.2rem', fontWeight: 700,
          color: 'var(--color-text)',
        }}>
          {p.localProcedimento || 'Procedimento'}
        </h2>

        <p style={{
          margin: '0 0 10px', fontSize: '0.9rem',
          color: 'var(--color-text-muted)',
        }}>
          {formatDate(p.dataProcedimento)} · {formatTime(p.horario)}
        </p>

        {p.dataRetorno && (
          <IonChip color="primary" style={{ margin: 0 }}>
            <IonIcon icon={refreshOutline} style={{ marginRight: 4 }} />
            <IonLabel>Retorno agendado</IonLabel>
          </IonChip>
        )}
      </div>

      {/* Card de dados principais */}
      <div style={{
        background: 'var(--color-surface)', borderRadius: 16,
        padding: '0 16px', boxShadow: 'var(--shadow-sm)',
        border: '1px solid var(--color-divider)',
      }}>
        <Field label="Data"     value={formatDate(p.dataProcedimento)} icon={calendarOutline} />
        <Field label="Horário"  value={formatTime(p.horario)}          icon={timeOutline} />
        <Field label="Local"    value={p.localProcedimento}            icon={locationOutline} />
      </div>

      {/* Descrição */}
      {p.descricao && (
        <div style={{
          marginTop: 16, background: 'var(--color-surface)', borderRadius: 16,
          padding: 16, boxShadow: 'var(--shadow-sm)',
          border: '1px solid var(--color-divider)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <IonIcon icon={informationCircleOutline} style={{ color: 'var(--color-procedimento)', fontSize: 18 }} />
            <span style={{
              fontSize: '0.72rem', fontWeight: 700,
              color: 'var(--color-text-muted)', textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}>
              Descrição
            </span>
          </div>
          <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--color-text)', lineHeight: 1.6 }}>
            {p.descricao}
          </p>
        </div>
      )}

      {/* Retorno */}
      {p.dataRetorno && (
        <div style={{
          marginTop: 16, background: 'var(--color-surface)', borderRadius: 16,
          padding: '0 16px', boxShadow: 'var(--shadow-sm)',
          border: '1px solid var(--color-divider)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 0 0' }}>
            <IonIcon icon={refreshOutline} style={{ color: 'var(--color-procedimento)', fontSize: 18, flexShrink: 0 }} />
            <span style={{
              fontSize: '0.72rem', fontWeight: 700,
              color: 'var(--color-text-muted)', textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}>
              Retorno
            </span>
          </div>
          <Field
            label="Data do Retorno"
            value={`${formatDate(p.dataRetorno)}${p.horarioRetorno ? ' · ' + formatTime(p.horarioRetorno) : ''}`}
            icon={calendarOutline}
          />
        </div>
      )}

      {/* Anexo */}
      {p.anexo && (
        <div
          className="u-theme-interactive u-theme-focus-ring"
          style={{
            marginTop: 16, background: 'var(--color-surface)', borderRadius: 16,
            padding: 16, boxShadow: 'var(--shadow-sm)',
            border: '1px solid var(--color-divider)',
            display: 'flex', alignItems: 'center', gap: 12,
          }}
        >
          <IonIcon icon={documentAttachOutline} style={{ color: 'var(--color-procedimento)', fontSize: 22, flexShrink: 0 }} />
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <p style={{
              margin: '0 0 2px', fontSize: '0.72rem', fontWeight: 600,
              color: 'var(--color-text-muted)', textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}>
              Anexo
            </p>
            <a
              href={resolveApiPath(p.anexo.urlDownload)}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontSize: '0.95rem', fontWeight: 500,
                overflow: 'hidden', textOverflow: 'ellipsis',
                whiteSpace: 'nowrap', display: 'block',
              }}
            >
              {isPdf(p.anexo.tipoMime) ? '📄' : '🖼️'}&nbsp;{p.anexo.nomeArquivo}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}