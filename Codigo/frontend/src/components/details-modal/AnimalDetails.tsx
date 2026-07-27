import { IonIcon, IonModal, IonSpinner } from '@ionic/react';
import { useEffect, useState } from 'react';
import {
  pawOutline,
  maleFemaleOutline,
  colorPaletteOutline,
  scaleOutline,
  calendarOutline,
  informationCircleOutline,
  closeOutline,
  expandOutline,
} from 'ionicons/icons';
import { api } from '../../utils/api';
import { fallbackAnimalImage } from '../../utils/placeholders';

interface Props {
  data: any;
}

const statusColor = (s: string) => {
  const l = s?.toLowerCase() ?? '';
  if (['ativo', 'disponível', 'disponivel'].includes(l)) return 'var(--color-success)';
  if (l === 'adotado') return 'var(--color-warning)';
  if (['inativo', 'óbito', 'obito'].includes(l)) return 'var(--color-danger)';
  return 'var(--color-text-muted)';
};

const Field = ({ label, value, icon }: { label: string; value: string; icon?: string }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: 12,
      padding: '12px 0',
      borderBottom: '1px solid var(--color-divider)',
    }}
  >
    {icon && (
      <IonIcon
        icon={icon}
        style={{ fontSize: 18, color: 'var(--color-animal)', marginTop: 2, flexShrink: 0 }}
      />
    )}
    <div>
      <p
        style={{
          margin: 0,
          fontSize: '0.72rem',
          fontWeight: 600,
          color: 'var(--color-text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
        }}
      >
        {label}
      </p>
      <p
        style={{
          margin: '3px 0 0',
          fontSize: '0.97rem',
          color: 'var(--color-text)',
          fontWeight: 500,
        }}
      >
        {value || '—'}
      </p>
    </div>
  </div>
);

export default function AnimalDetails({ data }: Props) {
  const animal = data.animal ?? data;
  const [fotoSrc, setFotoSrc] = useState<string | null>(null);
  const [loadingFoto, setLoadingFoto] = useState<boolean>(!!data.urlFoto);
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);

  useEffect(() => {
    if (!data.urlFoto) {
      setLoadingFoto(false);
      return;
    }
    let cancelled = false;
    setLoadingFoto(true);
    api
      .get<Blob>(data.urlFoto, { responseType: 'blob' })
      .then(({ data: blob }) => {
        if (!cancelled) setFotoSrc(URL.createObjectURL(blob));
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingFoto(false);
      });
    return () => {
      cancelled = true;
    };
  }, [data.urlFoto]);

  const formatDate = (d: string) => {
    if (!d) return '—';
    try {
      return new Date(d + 'T12:00:00').toLocaleDateString('pt-BR');
    } catch {
      return d;
    }
  };

  const displayedPhoto = fotoSrc ?? fallbackAnimalImage;

  return (
    <div style={{ paddingBottom: 32 }}>
      {/* Avatar circular + nome + badge */}
      <div style={{ textAlign: 'center', padding: '20px 0 16px' }}>
        <div style={{ position: 'relative', display: 'inline-block' }}>
          <button
            type="button"
            onClick={() => setIsFullscreenOpen(true)}
            aria-label="Ampliar foto"
            className="u-theme-interactive u-theme-focus-ring"
            style={{
              width: 96,
              height: 96,
              borderRadius: '50%',
              border: '3px solid var(--color-animal)',
              boxShadow: '0 4px 12px color-mix(in srgb, var(--color-animal) 25%, transparent)',
              overflow: 'hidden',
              display: 'block',
              padding: 0,
              background: 'none',
              cursor: 'pointer',
            }}
          >
            {loadingFoto ? (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'var(--color-surface-alt)',
                }}
              >
                <IonSpinner name="crescent" />
              </div>
            ) : (
              <img
                src={displayedPhoto}
                alt={animal.nome}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center',
                  display: 'block',
                }}
              />
            )}
          </button>
          <span
            style={{
              position: 'absolute',
              bottom: 2,
              right: 2,
              width: 26,
              height: 26,
              borderRadius: '50%',
              background: 'var(--color-animal)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 13,
              border: '2px solid var(--color-surface)',
              pointerEvents: 'none',
            }}
          >
            <IonIcon icon={expandOutline} />
          </span>
        </div>

        <h2
          style={{
            margin: '12px 0 6px',
            fontSize: '1.3rem',
            fontWeight: 700,
            color: 'var(--color-text)',
          }}
        >
          {animal.nome}
        </h2>
        <span
          style={{
            display: 'inline-block',
            padding: '4px 14px',
            borderRadius: 99,
            background: statusColor(animal.status),
            color: '#fff',
            fontSize: '0.8rem',
            fontWeight: 700,
            letterSpacing: '0.04em',
          }}
        >
          {animal.status || 'Sem status'}
        </span>
      </div>

      {/* Card de dados */}
      <div
        style={{
          background: 'var(--color-surface)',
          borderRadius: 16,
          padding: '0 16px',
          boxShadow: 'var(--shadow-sm)',
          border: '1px solid var(--color-divider)',
        }}
      >
        <Field
          label="Espécie"
          value={`${animal.especie} · ${animal.faseAnimal} · ${animal.porteAnimal}`}
          icon={pawOutline}
        />
        <Field label="Sexo" value={animal.sexo} icon={maleFemaleOutline} />
        <Field label="Cor" value={animal.cor} icon={colorPaletteOutline} />
        <Field
          label="Peso"
          value={animal.peso != null ? `${animal.peso} kg` : '—'}
          icon={scaleOutline}
        />
        <Field
          label="Nascimento"
          value={formatDate(animal.dataNascimento)}
          icon={calendarOutline}
        />
      </div>

      {/* Observações */}
      {animal.observacao && (
        <div
          style={{
            marginTop: 16,
            background: 'var(--color-surface)',
            borderRadius: 16,
            padding: 16,
            boxShadow: 'var(--shadow-sm)',
            border: '1px solid var(--color-divider)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <IonIcon
              icon={informationCircleOutline}
              style={{ color: 'var(--color-animal)', fontSize: 18 }}
            />
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                color: 'var(--color-text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              Observações
            </span>
          </div>
          <p
            style={{
              margin: 0,
              fontSize: '0.95rem',
              color: 'var(--color-text)',
              lineHeight: 1.6,
            }}
          >
            {animal.observacao}
          </p>
        </div>
      )}

      {/* Visualização fullscreen da foto */}
      <IonModal
        isOpen={isFullscreenOpen}
        onDidDismiss={() => setIsFullscreenOpen(false)}
        style={{
          '--width': '100%',
          '--height': '100%',
          '--border-radius': '0',
          '--background': 'rgba(10,10,12,0.96)',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
          onClick={() => setIsFullscreenOpen(false)}
        >
          <button
            type="button"
            onClick={() => setIsFullscreenOpen(false)}
            aria-label="Fechar"
            className="u-theme-interactive u-theme-focus-ring"
            style={{
              position: 'absolute',
              top: 16,
              right: 16,
              width: 40,
              height: 40,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.12)',
              color: '#fff',
              border: 'none',
              fontSize: '1.4rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <IonIcon icon={closeOutline} />
          </button>
          <img
            src={displayedPhoto}
            alt={animal.nome}
            className="animate-fade-in-up"
            style={{ maxWidth: '92%', maxHeight: '92%', objectFit: 'contain', borderRadius: 8 }}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      </IonModal>
    </div>
  );
}