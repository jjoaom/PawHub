import React, { useEffect, useState } from 'react';
import {
  IonBadge,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonChip,
  IonCol,
  IonGrid,
  IonIcon,
  IonLabel,
  IonRow,
  IonSpinner,
  IonText,
} from '@ionic/react';
import { TbVaccine } from 'react-icons/tb';
import {
  calendarOutline,
  clipboardOutline,
  locationOutline,
  medkitOutline,
  pawOutline,
  personOutline,
  timeOutline,
} from 'ionicons/icons';
import { api } from '../utils/api';
import { settledData } from '../utils/apiUtils';

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface AnimalRef {
  id: number;
  nome: string;
}

interface VacinaHoje {
  id: number;
  name: string;
  description?: string;
  dosagem?: string;
  local_aplicacao?: string;
  data_proxima?: string;
  data_aplicacao?: string;
  animais: AnimalRef[];
}

interface MedicamentoHoje {
  id: number;
  nome: string;
  dose?: string;
  formaFarmaceutica?: string;
  horarioInicial?: string;
  intervaloHoras?: number;
  dataInicial?: string;
  dataFinal?: string;
  animais: AnimalRef[];
}

interface ProcedimentoHoje {
  id: number;
  descricao?: string;
  localProcedimento?: string;
  horario?: string;
  dataProcedimento?: string;
  animalId: number;
}

interface ConsultaHoje {
  id: number;
  nomeAnimal?: string;
  animalId: number;
  dataConsulta?: string;
  horarioConsulta?: string;
  nomeVeterinario?: string;
  nomeResponsavel?: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const isToday = (dateStr?: string): boolean => {
  if (!dateStr) return false;
  const today = new Date();
  const parts = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!parts) return false;
  return (
    Number(parts[1]) === today.getFullYear() &&
    Number(parts[2]) === today.getMonth() + 1 &&
    Number(parts[3]) === today.getDate()
  );
};

// ─── Configurações por seção ──────────────────────────────────────────────────

type SectionKey = 'vacinas' | 'medicamentos' | 'procedimentos' | 'consultas';

const sectionConfig: Record<SectionKey, { icon: any; color: string; label: string; ionColor: string }> = {
  vacinas:       { icon: TbVaccine,          color: 'var(--color-vacina)',       ionColor: 'primary',   label: 'Vacinas' },
  medicamentos:  { icon: medkitOutline,      color: 'var(--color-medicamento)',   ionColor: 'danger',    label: 'Medicamentos' },
  procedimentos: { icon: calendarOutline,    color: 'var(--color-procedimento)',  ionColor: 'warning',   label: 'Procedimentos' },
  consultas:     { icon: clipboardOutline,   color: 'var(--color-consulta)',      ionColor: 'tertiary',  label: 'Consultas' },
};

// ─── InfoRow ──────────────────────────────────────────────────────────────────

const InfoRow: React.FC<{ icon: string; text: string; color: string }> = ({ icon, text, color }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '4px' }}>
    <IonIcon icon={icon} style={{ fontSize: '12px', color, flexShrink: 0 }} />
    <span style={{ fontSize: '.75rem', color: 'var(--ion-color-medium)' }}>{text}</span>
  </div>
);

// ─── MiniCard (cada item individual) ─────────────────────────────────────────

interface MiniCardProps {
  title: string;
  infos?: { icon: string; text: string }[];
  animals: string[];
  color: string;
  ionColor: string;
}

const MiniCard: React.FC<MiniCardProps> = ({ title, infos, animals, color, ionColor }) => (
  <div
    style={{
      background: 'var(--ion-background-color, #fff)',
      border: '1px solid var(--color-divider)',
      borderLeft: `3px solid ${color}`,
      borderRadius: '8px',
      padding: '10px 12px',
      marginBottom: '8px',
    }}
  >
    {/* Título */}
    <span style={{ fontWeight: 700, fontSize: '.88rem', color: 'var(--ion-text-color)', display: 'block' }}>
      {title}
    </span>

    {/* Infos (horário, local, dose etc) */}
    {infos && infos.length > 0 && (
      <div style={{ marginTop: '2px' }}>
        {infos.map((info, i) => (
          <InfoRow key={i} icon={info.icon} text={info.text} color={color} />
        ))}
      </div>
    )}

    {/* Animais */}
    {animals.length > 0 && (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '8px' }}>
        {animals.map((nome) => (
          <IonChip
            key={nome}
            color={ionColor}
            outline
            style={{
              height: '20px',
              fontSize: '.7rem',
              margin: 0,
              '--border-radius': '6px',
            } as React.CSSProperties}
          >
            <IonIcon icon={pawOutline} style={{ fontSize: '11px' }} />
            <IonLabel>{nome}</IonLabel>
          </IonChip>
        ))}
      </div>
    )}
  </div>
);

// ─── SectionCard ──────────────────────────────────────────────────────────────

interface SectionCardProps {
  sectionKey: SectionKey;
  children: React.ReactNode;
  count: number;
}

const renderSectionIcon = (icon: any, color: string, fontSize: string) => {
  if (typeof icon === 'string') return <IonIcon icon={icon} style={{ fontSize, color }} />;
  return React.createElement(icon, { style: { fontSize, color } });
};

const SectionCard: React.FC<SectionCardProps> = ({ sectionKey, children, count }) => {
  const { icon, color, ionColor, label } = sectionConfig[sectionKey];

  return (
    <IonCard
      style={{
        margin: 0,
        borderRadius: '14px',
        boxShadow: 'var(--shadow-sm)',
        borderTop: `3px solid ${color}`,
        height: '100%',
      }}
    >
      <IonCardHeader style={{ paddingBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '10px',
              background: `${color}18`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {renderSectionIcon(icon, color, '17px')}
          </div>

          <IonCardTitle style={{ fontSize: '.95rem', fontWeight: 700, flex: 1 }}>
            {label}
          </IonCardTitle>

          <IonBadge
            color={count > 0 ? ionColor : 'medium'}
            style={{ borderRadius: '20px', fontSize: '.72rem', padding: '3px 8px' }}
          >
            {count}
          </IonBadge>
        </div>

        {/* Divisor */}
        <div style={{ height: '1px', background: `${color}22`, marginTop: '12px', marginInline: '-16px' }} />
      </IonCardHeader>

      <IonCardContent style={{ paddingTop: '8px' }}>
        {count === 0 ? (
          <div style={{ textAlign: 'center', padding: '16px 0' }}>
            {renderSectionIcon(icon, `${color}44`, '28px')}
            <IonText color="medium">
              <p style={{ margin: 0, fontSize: '.82rem' }}>Nenhum registro para hoje</p>
            </IonText>
          </div>
        ) : (
          children
        )}
      </IonCardContent>
    </IonCard>
  );
};

// ─── TodayBoard ───────────────────────────────────────────────────────────────

const TodayBoard: React.FC = () => {
  const [vacinas, setVacinas] = useState<VacinaHoje[]>([]);
  const [medicamentos, setMedicamentos] = useState<MedicamentoHoje[]>([]);
  const [procedimentos, setProcedimentos] = useState<ProcedimentoHoje[]>([]);
  const [consultas, setConsultas] = useState<ConsultaHoje[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const carregar = async () => {
      const [vacinasRes, medicamentosRes, procedimentosRes, consultasRes] =
        await Promise.allSettled([
          api.get('/vacinas'),
          api.get('/medicamentos'),
          api.get('/procedimentos'),
          api.get('/consultas'),
        ]);

      if (!active) return;

      const todayDate = new Date().toISOString().slice(0, 10);

      const allVacinas = settledData<VacinaHoje>(vacinasRes);
      setVacinas(allVacinas.filter((v) => isToday(v.data_proxima) || isToday(v.data_aplicacao)));

      const allMeds = settledData<MedicamentoHoje>(medicamentosRes);
      setMedicamentos(
        allMeds.filter((m) => {
          if (!m.dataInicial) return false;
          return m.dataInicial <= todayDate && (!m.dataFinal || m.dataFinal >= todayDate);
        }),
      );

      const allProc = settledData<ProcedimentoHoje>(procedimentosRes);
      setProcedimentos(allProc.filter((p) => isToday(p.dataProcedimento)));

      const allConsultas = settledData<ConsultaHoje>(consultasRes);
      setConsultas(allConsultas.filter((c) => isToday(c.dataConsulta)));

      if (active) setLoading(false);
    };

    carregar();
    return () => { active = false; };
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '32px 0' }}>
        <IonSpinner name="crescent" color="primary" />
        <IonText color="medium">
          <span style={{ fontSize: '.9rem' }}>Carregando quadro do dia...</span>
        </IonText>
      </div>
    );
  }

  const hoje = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  });

  const { color: cVac, ionColor: icVac } = sectionConfig.vacinas;
  const { color: cMed, ionColor: icMed } = sectionConfig.medicamentos;
  const { color: cPro, ionColor: icPro } = sectionConfig.procedimentos;
  const { color: cCon, ionColor: icCon } = sectionConfig.consultas;

  return (
    <div style={{ padding: '0 0 24px' }}>
      {/* Cabeçalho */}
      <div style={{ marginBottom: '20px' }}>
        <IonText color="primary">
          <span style={{ fontWeight: 700, letterSpacing: '.8px', fontSize: '.78rem', textTransform: 'uppercase' }}>
            Quadro do dia
          </span>
        </IonText>
        <h2
          style={{
            margin: '4px 0 0',
            fontSize: '1.3rem',
            fontWeight: 700,
            color: 'var(--ion-text-color)',
            lineHeight: 1.2,
            textTransform: 'capitalize',
          }}
        >
          {hoje}
        </h2>
      </div>

      {/* Grid 2x2 */}
      <IonGrid style={{ padding: 0 }}>
        <IonRow>
          {/* Vacinas */}
          <IonCol size="12" sizeMd="3" style={{ paddingInline: '4px', marginBottom: '8px' }}>
            <SectionCard sectionKey="vacinas" count={vacinas.length}>
              {vacinas.map((v) => (
                <MiniCard
                  key={v.id}
                  title={v.name}
                  color={cVac}
                  ionColor={icVac}
                  infos={[
                    ...(v.dosagem        ? [{ icon: medkitOutline,   text: `Dose: ${v.dosagem}` }]          : []),
                    ...(v.local_aplicacao ? [{ icon: locationOutline, text: v.local_aplicacao }]              : []),
                    ...(v.description    ? [{ icon: medkitOutline,  text: v.description }]                  : []),
                  ]}
                  animals={(v.animais ?? []).map((a) => a.nome)}
                />
              ))}
            </SectionCard>
          </IonCol>

          {/* Medicamentos */}
          <IonCol size="12" sizeMd="3" style={{ paddingInline: '4px', marginBottom: '8px' }}>
            <SectionCard sectionKey="medicamentos" count={medicamentos.length}>
              {medicamentos.map((m) => (
                <MiniCard
                  key={m.id}
                  title={m.nome}
                  color={cMed}
                  ionColor={icMed}
                  infos={[
                    ...(m.dose             ? [{ icon: medkitOutline,  text: `Dose: ${m.dose}` }]                        : []),
                    ...(m.formaFarmaceutica ? [{ icon: medkitOutline, text: m.formaFarmaceutica }]                       : []),
                    ...(m.horarioInicial    ? [{ icon: timeOutline,    text: `Início: ${m.horarioInicial}` }]              : []),
                    ...(m.intervaloHoras    ? [{ icon: timeOutline,    text: `A cada ${m.intervaloHoras}h` }]              : []),
                  ]}
                  animals={(m.animais ?? []).map((a) => a.nome)}
                />
              ))}
            </SectionCard>
          </IonCol>

          {/* Procedimentos */}
          <IonCol size="12" sizeMd="3" style={{ paddingInline: '4px', marginBottom: '8px' }}>
            <SectionCard sectionKey="procedimentos" count={procedimentos.length}>
              {procedimentos.map((p) => (
                <MiniCard
                  key={p.id}
                  title={p.descricao ?? 'Procedimento'}
                  color={cPro}
                  ionColor={icPro}
                  infos={[
                    ...(p.horario            ? [{ icon: timeOutline,    text: p.horario }]            : []),
                    ...(p.localProcedimento  ? [{ icon: locationOutline, text: p.localProcedimento }] : []),
                  ]}
                  animals={[]}
                />
              ))}
            </SectionCard>
          </IonCol>

          {/* Consultas */}
          <IonCol size="12" sizeMd="3" style={{ paddingInline: '4px', marginBottom: '8px' }}>
            <SectionCard sectionKey="consultas" count={consultas.length}>
              {consultas.map((c) => (
                <MiniCard
                  key={c.id}
                  title={c.nomeVeterinario ? `Dr(a). ${c.nomeVeterinario}` : 'Consulta'}
                  color={cCon}
                  ionColor={icCon}
                  infos={[
                    ...(c.horarioConsulta  ? [{ icon: timeOutline,   text: c.horarioConsulta }]                      : []),
                    ...(c.nomeResponsavel  ? [{ icon: personOutline, text: `Resp.: ${c.nomeResponsavel}` }]           : []),
                  ]}
                  animals={c.nomeAnimal ? [c.nomeAnimal] : []}
                />
              ))}
            </SectionCard>
          </IonCol>
        </IonRow>
      </IonGrid>
    </div>
  );
};

export default TodayBoard;