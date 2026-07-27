import { IonIcon, IonChip, IonLabel, IonText } from '@ionic/react';
import {
  timeOutline, calendarOutline,
  repeatOutline, cubeOutline, informationCircleOutline,
  medkit,
} from 'ionicons/icons';

interface Props { data: any; }

const Field = ({ label, value, icon, danger }: {
  label: string; value: string; icon?: string; danger?: boolean;
}) => (
  <div style={{
    display: 'flex', alignItems: 'flex-start', gap: 12,
    padding: '12px 0', borderBottom: '1px solid var(--color-divider, #e2e8f0)',
  }}>
    {icon && (
      <IonIcon icon={icon} style={{ fontSize: 18, color: 'var(--color-medicamento)', marginTop: 2, flexShrink: 0 }} />
    )}
    <div>
      <p style={{ margin: 0, fontSize: '0.72rem', fontWeight: 600,
        color: 'var(--color-text-muted, #64748b)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}
      </p>
      <p style={{
        margin: '3px 0 0', fontSize: '0.97rem', fontWeight: 500,
        color: danger ? 'var(--color-danger)' : 'var(--color-text, #1e293b)',
      }}>
        {value || '—'}
      </p>
    </div>
  </div>
);

export default function MedicamentoDetails({ data }: Props) {
  const formatDate = (d: string) => {
    if (!d) return '—';
    try { return new Date(d + 'T12:00:00').toLocaleDateString('pt-BR'); } catch { return d; }
  };

  const isDoseUnica = Boolean(data.doseUnica ?? (data.dataInicial === data.dataFinal));
  const semEstoque = data.quantidadeEstoque === 0;

  return (
    <div style={{ paddingBottom: 32 }}>

      {/* Cabeçalho */}
      <div style={{ padding: '20px 0 16px', textAlign: 'center' }}>
        <div style={{
          width: 64, height: 64, borderRadius: '50%', background: 'color-mix(in srgb, var(--color-medicamento) 15%, transparent)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 12px',
        }}>
          <IonIcon icon={medkit} style={{ fontSize: 30, color: 'var(--color-medicamento)' }} />
        </div>
        <h2 style={{ margin: '0 0 8px', fontSize: '1.25rem', fontWeight: 700,
          color: 'var(--color-text, #1e293b)' }}>
          {data.nome}
        </h2>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
          {isDoseUnica && (
            <IonChip style={{ margin: 0, '--background': 'color-mix(in srgb, var(--color-medicamento) 15%, transparent)', '--color': 'var(--color-medicamento)' }}>
              <IonLabel>Dose única</IonLabel>
            </IonChip>
          )}
          {data.formaFarmaceutica && (
            <IonChip style={{ margin: 0, '--background': 'color-mix(in srgb, var(--color-medicamento) 15%, transparent)', '--color': 'var(--color-medicamento)' }}>
              <IonLabel>{data.formaFarmaceutica}</IonLabel>
            </IonChip>
          )}
          <IonChip
            style={{
              margin: 0,
              '--background': semEstoque ? 'color-mix(in srgb, var(--color-danger) 20%, transparent)' : 'color-mix(in srgb, var(--color-success) 20%, transparent)',
              '--color': semEstoque ? 'var(--color-danger)' : 'var(--color-success)',
            }}
          >
            <IonIcon icon={cubeOutline} style={{ marginRight: 4 }} />
            <IonLabel>
              {semEstoque ? 'Sem estoque' : `${data.quantidadeEstoque} em estoque`}
            </IonLabel>
          </IonChip>
        </div>
      </div>

      {/* Dados principais */}
      <div style={{
        background: 'var(--color-surface, #fff)', borderRadius: 16,
        padding: '0 16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
        border: '1px solid var(--color-divider, #e2e8f0)',
      }}>
        <Field label="Dose"           value={data.dose}           icon={medkit} />
        {isDoseUnica ? (
          <>
            <Field label="Posologia" value="Dose única" icon={repeatOutline} />
            <Field
              label="Aplicação"
              value={`${formatDate(data.dataInicial)} às ${data.horarioInicial || '—'}`}
              icon={calendarOutline}
            />
          </>
        ) : (
          <>
            <Field label="Horário inicial" value={data.horarioInicial || '—'} icon={timeOutline} />
            <Field
              label="Intervalo"
              value={data.intervaloHoras ? `A cada ${data.intervaloHoras}h` : '—'}
              icon={repeatOutline}
            />
            <Field
              label="Período"
              value={`${formatDate(data.dataInicial)} → ${formatDate(data.dataFinal)}`}
              icon={calendarOutline}
            />
          </>
        )}
        <Field
          label="Quantidade em estoque"
          value={String(data.quantidadeEstoque ?? '—')}
          icon={cubeOutline}
          danger={semEstoque}
        />
      </div>

      {/* Observação */}
      {data.observacao && (
        <div style={{
          marginTop: 16, background: 'var(--color-surface, #fff)', borderRadius: 16,
          padding: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
          border: '1px solid var(--color-divider, #e2e8f0)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <IonIcon icon={informationCircleOutline} style={{ color: 'var(--color-medicamento)', fontSize: 18 }} />
            <span style={{ fontSize: '0.72rem', fontWeight: 700,
              color: 'var(--color-text-muted, #64748b)', textTransform: 'uppercase',
              letterSpacing: '0.05em' }}>
              Observação
            </span>
          </div>
          <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.6,
            color: 'var(--color-text, #1e293b)' }}>
            {data.observacao}
          </p>
        </div>
      )}
    </div>
  );
}