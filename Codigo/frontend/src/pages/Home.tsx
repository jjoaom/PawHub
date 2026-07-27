import React, { useEffect, useMemo, useState } from 'react';
import TodayBoard from '../components/TodayBoard';

import { IonCol, IonGrid, IonIcon, IonRow, IonSpinner } from '@ionic/react';

import { TbVaccine } from 'react-icons/tb';
import { calendar, clipboard, medkit, paw } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';

import { api } from '../utils/api';
import { settledData } from '../utils/apiUtils';

interface DashboardSerieMensal {
  mes: number;
  rotulo: string;
  total: number;
}

interface DashboardResponse {
  totais: {
    animais: number;
    vacinas: number;
    medicamentos: number;
    procedimentos: number;
    consultas: number;
  };
  graficos: {
    animais: DashboardSerieMensal[];
    vacinas: DashboardSerieMensal[];
    procedimentos: DashboardSerieMensal[];
    consultas: DashboardSerieMensal[];
  };
}

interface StatCardConfig {
  icon: any;
  value: number;
  label: string;
  color: string;
  path: string;
}

interface AnimalApiResponse {
  dataCadastro?: DashboardDateValue;
  dataCriacao?: DashboardDateValue;
  createdAt?: DashboardDateValue;
  animal?: {
    dataCadastro?: DashboardDateValue;
    dataCriacao?: DashboardDateValue;
    createdAt?: DashboardDateValue;
  };
}

interface Vacina {
  data_proxima?: DashboardDateValue;
  data_aplicacao?: DashboardDateValue;
  data_inicial?: DashboardDateValue;
}

interface Procedimento {
  dataProcedimento?: DashboardDateValue;
}

type DashboardDateValue =
  | string
  | number
  | number[]
  | Date
  | Record<string, unknown>
  | null
  | undefined;

const emptyMonthlySeries: DashboardSerieMensal[] = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
].map((rotulo, index) => ({
  mes: index + 1,
  rotulo,
  total: 0,
}));

const emptyDashboard: DashboardResponse = {
  totais: {
    animais: 0,
    vacinas: 0,
    medicamentos: 0,
    procedimentos: 0,
    consultas: 0,
  },
  graficos: {
    animais: emptyMonthlySeries,
    vacinas: emptyMonthlySeries,
    procedimentos: emptyMonthlySeries,
    consultas: emptyMonthlySeries,
  },
};

const cardIconStyle = (color: string) =>
  ({
    width: '48px',
    height: '48px',
    borderRadius: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: `${color}1a`,
    color,
    fontSize: '22px',
    flexShrink: 0,
  }) as React.CSSProperties;

const normalizeSeries = (series?: DashboardSerieMensal[]) =>
  emptyMonthlySeries.map((month, index) => {
    const item = series?.find((entry) => Number(entry.mes) === month.mes) ?? series?.[index];

    return {
      ...month,
      total: Number(item?.total ?? 0),
    };
  });

const normalizeDashboard = (data: Partial<DashboardResponse>): DashboardResponse => ({
  totais: {
    animais: Number(data.totais?.animais ?? 0),
    vacinas: Number(data.totais?.vacinas ?? 0),
    medicamentos: Number(data.totais?.medicamentos ?? 0),
    procedimentos: Number(data.totais?.procedimentos ?? 0),
    consultas: Number(data.totais?.consultas ?? 0),
  },
  graficos: {
    animais: normalizeSeries(data.graficos?.animais),
    vacinas: normalizeSeries(data.graficos?.vacinas),
    procedimentos: normalizeSeries(data.graficos?.procedimentos),
    consultas: normalizeSeries(data.graficos?.consultas),
  },
});

const monthNames: Record<string, number> = {
  JANUARY: 1,
  FEBRUARY: 2,
  MARCH: 3,
  APRIL: 4,
  MAY: 5,
  JUNE: 6,
  JULY: 7,
  AUGUST: 8,
  SEPTEMBER: 9,
  OCTOBER: 10,
  NOVEMBER: 11,
  DECEMBER: 12,
};

const toNumber = (value: unknown) => {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : null;
};

const parseMonth = (value: unknown) => {
  const numericMonth = toNumber(value);
  if (numericMonth !== null) return numericMonth;

  if (typeof value === 'string') {
    return monthNames[value.toUpperCase()] ?? null;
  }

  return null;
};

const buildLocalDate = (
  year: unknown,
  month: unknown,
  day: unknown,
  hour: unknown = 12,
  minute: unknown = 0,
  second: unknown = 0,
) => {
  const yearValue = toNumber(year);
  const monthValue = parseMonth(month);
  const dayValue = toNumber(day) ?? 1;
  const hourValue = toNumber(hour) ?? 12;
  const minuteValue = toNumber(minute) ?? 0;
  const secondValue = toNumber(second) ?? 0;

  if (
    yearValue === null ||
    monthValue === null ||
    yearValue < 1900 ||
    monthValue < 1 ||
    monthValue > 12 ||
    dayValue < 1 ||
    dayValue > 31
  ) {
    return null;
  }

  const date = new Date(yearValue, monthValue - 1, dayValue, hourValue, minuteValue, secondValue);
  return Number.isNaN(date.getTime()) ? null : date;
};

const parseDate = (value: DashboardDateValue) => {
  if (!value) return null;

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value === 'number') {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  if (Array.isArray(value)) {
    return buildLocalDate(value[0], value[1], value[2], value[3], value[4], value[5]);
  }

  if (typeof value === 'object') {
    const datePart = value.date;
    const timePart = value.time;

    if (datePart && typeof datePart === 'object' && !Array.isArray(datePart)) {
      const dateRecord = datePart as Record<string, unknown>;
      const timeRecord =
        timePart && typeof timePart === 'object' && !Array.isArray(timePart)
          ? (timePart as Record<string, unknown>)
          : {};

      return buildLocalDate(
        dateRecord.year,
        dateRecord.monthValue ?? dateRecord.month,
        dateRecord.dayOfMonth ?? dateRecord.day,
        timeRecord.hour,
        timeRecord.minute,
        timeRecord.second,
      );
    }

    return buildLocalDate(
      value.year,
      value.monthValue ?? value.month,
      value.dayOfMonth ?? value.day ?? value.date,
      value.hour,
      value.minute,
      value.second,
    );
  }

  const isoDateParts = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoDateParts) {
    return buildLocalDate(isoDateParts[1], isoDateParts[2], isoDateParts[3]);
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const countByMonth = <T,>(items: T[], selectDate: (item: T) => DashboardDateValue) => {
  const totals = Array.from({ length: 12 }, () => 0);

  items.forEach((item) => {
    const date = parseDate(selectDate(item));
    if (date) totals[date.getMonth()] += 1;
  });

  return emptyMonthlySeries.map((month, index) => ({
    ...month,
    total: totals[index],
  }));
};

const getAnimalCreatedDate = (item: AnimalApiResponse) =>
  item.dataCadastro ??
  item.dataCriacao ??
  item.createdAt ??
  item.animal?.dataCadastro ??
  item.animal?.dataCriacao ??
  item.animal?.createdAt;

const StatCard: React.FC<StatCardConfig> = ({ icon, value, label, color, path }) => {
  const history = useHistory();
  const renderIcon = () => {
    if (typeof icon === 'string') return <IonIcon icon={icon} />;
    return <span style={{ fontSize: 22, display: 'flex' }}>{React.createElement(icon)}</span>;
  };

  return (
    <div
      onClick={() => history.push(path)}
      style={{
        width: '100%',
        minHeight: '112px',
        background: 'var(--color-surface)',
        border: '1px solid var(--color-divider)',
        borderRadius: '8px',
        padding: '18px',
        boxShadow: 'var(--shadow-sm)',
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        textAlign: 'left',
        cursor: 'pointer',
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') history.push(path); }}
    >
      <div style={cardIconStyle(color)}>{renderIcon()}</div>
      <div style={{ minWidth: 0 }}>
        <strong
          style={{
            display: 'block',
            color: 'var(--color-text)',
            fontSize: '1.7rem',
            lineHeight: 1,
            marginBottom: '8px',
          }}
        >
          {value}
        </strong>
        <span
          style={{
            display: 'block',
            color: 'var(--color-text-muted)',
            fontSize: '.92rem',
            fontWeight: 600,
            overflowWrap: 'anywhere',
          }}
        >
          {label}
        </span>
      </div>
    </div>
  );
};

const MonthlyBarChart: React.FC<{
  title: string;
  data: DashboardSerieMensal[];
  color: string;
}> = ({ title, data, color }) => {
  const safeData = data.length === 12 ? data : emptyMonthlySeries;
  const maxValue = Math.max(1, ...safeData.map((item) => item.total));
  const total = safeData.reduce((sum, item) => sum + item.total, 0);

  return (
    <div
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-divider)',
        borderRadius: '8px',
        padding: '20px',
        boxShadow: 'var(--shadow-sm)',
        height: '100%',
      }}
    >
      <h3
        style={{
          margin: '0 0 18px',
          color: 'var(--color-text)',
          fontSize: '1rem',
          fontWeight: 700,
        }}
      >
        {title}
      </h3>

      <div style={{ overflowX: 'auto', paddingBottom: '4px' }}>
        <div
          style={{
            minWidth: '520px',
            height: '196px',
            display: 'grid',
            gridTemplateColumns: 'repeat(12, minmax(0, 1fr))',
            gap: '8px',
            alignItems: 'end',
          }}
        >
          {safeData.map((item) => {
            const barHeight = item.total === 0 ? 6 : Math.max(20, (item.total / maxValue) * 140);

            return (
              <div
                key={item.mes}
                style={{
                  minWidth: 0,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                }}
              >
                <span
                  style={{
                    minHeight: '18px',
                    color: 'var(--color-text)',
                    fontSize: '.76rem',
                    fontWeight: 700,
                  }}
                >
                  {item.total}
                </span>

                <div
                  role="img"
                  aria-label={`${item.rotulo}: ${item.total}`}
                  title={`${item.rotulo}: ${item.total}`}
                  style={{
                    width: '100%',
                    maxWidth: '28px',
                    height: `${barHeight}px`,
                    borderRadius: '6px 6px 0 0',
                    background: item.total === 0 ? 'var(--color-divider)' : color,
                    transition: 'height .2s ease',
                  }}
                />

                <span
                  style={{
                    marginTop: '8px',
                    color: 'var(--color-text-muted)',
                    fontSize: '.7rem',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.rotulo}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {total === 0 && (
        <p
          style={{
            margin: '12px 0 0',
            color: 'var(--color-text-muted)',
            fontSize: '.85rem',
          }}
        >
          Sem registros para exibir.
        </p>
      )}
    </div>
  );
};

const HomePage: React.FC = () => {
  const [dashboard, setDashboard] = useState<DashboardResponse>(emptyDashboard);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isMobile, setIsMobile] = useState<boolean>(
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 768px)').matches : false,
  );

  useEffect(() => {
    let active = true;

    const carregarDashboard = async () => {
      try {
        const { data } = await api.get<DashboardResponse>('/dashboard');

        if (!active) return;

        setDashboard(normalizeDashboard(data));
        setError('');
        setLoading(false);
        return;
      } catch {
        // Fallback para ambientes onde o backend ainda não expõe /dashboard.
      }

      const [animaisRes, vacinasRes, medicamentosRes, procedimentosRes] = await Promise.allSettled([
        api.get('/animais'),
        api.get('/vacinas'),
        api.get('/medicamentos'),
        api.get('/procedimentos'),
      ]);

      if (!active) return;

      const animais = settledData<AnimalApiResponse>(animaisRes);
      const vacinas = settledData<Vacina>(vacinasRes);
      const medicamentos = settledData<unknown>(medicamentosRes);
      const procedimentos = settledData<Procedimento>(procedimentosRes);

      setDashboard({
        totais: {
          animais: animais.length,
          vacinas: vacinas.length,
          medicamentos: medicamentos.length,
          procedimentos: procedimentos.length,
          consultas: 0,
        },
        graficos: {
          animais: countByMonth(animais, getAnimalCreatedDate),
          vacinas: countByMonth(
            vacinas,
            (item) => item.data_proxima ?? item.data_aplicacao ?? item.data_inicial,
          ),
          procedimentos: countByMonth(procedimentos, (item) => item.dataProcedimento),
          consultas: emptyMonthlySeries,
        },
      });

      if (
        [animaisRes, vacinasRes, medicamentosRes, procedimentosRes].every(
          (result) => result.status === 'rejected',
        )
      ) {
        setError('Erro ao carregar dashboard.');
      } else {
        setError('');
      }

      if (active) setLoading(false);
    };

    carregarDashboard();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = (ev: MediaQueryListEvent) => setIsMobile(ev.matches);
    type LegacyMQL = {
      addListener: (handler: (event: MediaQueryListEvent) => void) => void;
      removeListener: (handler: (event: MediaQueryListEvent) => void) => void;
    };

    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else (mq as LegacyMQL).addListener(onChange);

    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onChange);
      else (mq as LegacyMQL).removeListener(onChange);
    };
  }, []);

  const cards = useMemo<StatCardConfig[]>(
    () => [
      {
        icon: paw,
        value: dashboard.totais.animais,
        label: 'Animais',
        color: 'var(--color-animal)',
        path: '/animais',
      },
      {
        icon: TbVaccine,
        value: dashboard.totais.vacinas,
        label: 'Vacinas',
        color: 'var(--color-vacina)',
        path: '/vacinas',
      },
      {
        icon: medkit,
        value: dashboard.totais.medicamentos,
        label: 'Medicamentos',
        color: 'var(--color-medicamento)',
        path: '/medicamentos',
      },
      {
        icon: calendar,
        value: dashboard.totais.procedimentos,
        label: 'Procedimentos',
        color: 'var(--color-procedimento)',
        path: '/procedimentos',
      },
      {
        icon: clipboard,
        value: dashboard.totais.consultas,
        label: 'Consultas',
        color: 'var(--color-consulta)',
        path: '/consultas',
      },
    ],
    [dashboard],
  );

  if (loading) {
    return (
      <div
        style={{
          minHeight: '70vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <IonSpinner name="crescent" color="primary" />
        <span style={{ color: 'var(--color-text-muted)', fontSize: '.95rem' }}>
          Carregando dashboard...
        </span>
      </div>
    );
  }

  return (
    <section
      style={{
        minHeight: '100%',
        padding: '28px 0 88px',
        background: 'var(--color-bg)',
      }}
    >
      <IonGrid>
        <div style={{ marginBottom: '24px' }}>
          <span
            style={{
              color: 'var(--color-primary)',
              fontWeight: 700,
              letterSpacing: '.8px',
              fontSize: '.82rem',
            }}
          >
            DASHBOARD
          </span>

          <h1
            style={{
              fontSize: '1.9rem',
              margin: '8px 0 0',
              fontWeight: 700,
              color: 'var(--color-text)',
              lineHeight: 1.2,
            }}
          >
            Visão geral da plataforma
          </h1>

          {error && (
            <p style={{ margin: '10px 0 0', color: 'var(--color-danger)', fontSize: '.9rem' }}>
              {error}
            </p>
          )}
        </div>

        <IonRow>
          {cards.map((card) => (
            <IonCol key={card.label} size="12" sizeSm="6" sizeLg="2.4">
              <StatCard {...card} />
            </IonCol>
          ))}
        </IonRow>

        

        {!isMobile && (
          <IonRow style={{ marginTop: '22px' }}>
            <IonCol size="12" sizeLg="6">
              <MonthlyBarChart
                title="Animais cadastrados por mês"
                data={dashboard.graficos.animais}
                color="var(--color-animal)"
              />
            </IonCol>

            <IonCol size="12" sizeLg="6">
              <MonthlyBarChart
                title="Vacinas previstas por mês"
                data={dashboard.graficos.vacinas}
                color="var(--color-vacina)"
              />
            </IonCol>

            <IonCol size="12" sizeLg="6">
              <MonthlyBarChart
                title="Procedimentos por mês"
                data={dashboard.graficos.procedimentos}
                color="var(--color-procedimento)"
              />
            </IonCol>

            <IonCol size="12" sizeLg="6">
              <MonthlyBarChart
                title="Consultas por mês"
                data={dashboard.graficos.consultas}
                color="var(--color-consulta)"
              />
            </IonCol>
          </IonRow>
        )}

        <IonRow style={{ marginTop: '22px' }}>
          <IonCol size="12">
            <TodayBoard />
          </IonCol>
        </IonRow>
      </IonGrid>
    </section>
  );
};

export default HomePage;
