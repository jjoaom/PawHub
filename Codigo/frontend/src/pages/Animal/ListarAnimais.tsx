import React, { useEffect, useState } from 'react';
import {
  IonButton,
  IonToast,
  IonSpinner,
  IonSearchbar,
  IonIcon,
  IonFab,
  IonFabButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  IonChip,
  IonLabel,
  IonImg,
} from '@ionic/react';
import { useHistory } from 'react-router-dom';
import {
  addOutline,
  paw,
  pawOutline,
  createOutline,
  trashOutline,
  scaleOutline,
  calendarOutline,
  colorPaletteOutline,
  maleFemaleOutline,
  imageOutline,
  documentTextOutline,
} from 'ionicons/icons';
import { listarAnimais, deletarAnimal } from './animalApi';
import type { AnimalResponse, AnimalComFotoResponse } from './animalApi';
import { gerarProntuarioPDF } from '../prontuario/Useprontuariopdf';
import EntityDetailsModal from '../../components/details-modal/EntityDetailsModal';
import AnimalDeleteModal from '../../components/AnimalDeleteModal';
import { useLocation } from 'react-router-dom';
import { buscarFotoAnimal } from './PerfilComportamental/perfilComportamentalApi';

const statusColor = (status: string): 'success' | 'warning' | 'danger' | 'medium' => {
  switch (status?.toLowerCase()) {
    case 'ativo':
    case 'disponível':
    case 'disponivel':
      return 'success';
    case 'adotado':
      return 'warning';
    case 'inativo':
    case 'óbito':
    case 'obito':
      return 'danger';
    default:
      return 'medium';
  }
};

const formatDate = (dateStr: string) => {
  if (!dateStr) return '';
  try {
    return new Date(dateStr + 'T12:00:00').toLocaleDateString('pt-BR');
  } catch {
    return dateStr;
  }
};

// ── Componente isolado para gerenciar o blob URL da foto ──
interface AnimalCardProps {
  animal: AnimalResponse;
  urlFoto: string | null;
  pdfLoading: number | null;
  onEdit: () => void;
  onMapa: () => void;
  onDelete: () => void;
  onProntuario: () => void;
  onClick: () => void;
}

const AnimalCard: React.FC<AnimalCardProps> = ({
  animal,
  urlFoto,
  pdfLoading,
  onEdit,
  onMapa,
  onDelete,
  onProntuario,
  onClick,
}) => {
  const [fotoSrc, setFotoSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!urlFoto) return;
    let objectUrl: string;
    buscarFotoAnimal(urlFoto)
      .then((url) => {
        objectUrl = url;
        setFotoSrc(url);
      })
      .catch(() => setFotoSrc(null));
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [urlFoto]);

  return (
    <IonCard
      button
      onClick={onClick}
      color="surface"
      style={{ borderRadius: '16px', boxShadow: 'var(--shadow-sm)', margin: 0, height: '100%' }}
    >
      {fotoSrc ? (
        <IonImg
          src={fotoSrc}
          alt={`Foto de ${animal.nome}`}
          style={{
            width: '100%',
            aspectRatio: '1 / 1',
            objectFit: 'cover',
            objectPosition: 'center',
            borderRadius: '16px 16px 0 0',
          }}
        />
      ) : (
        <div
          style={{
            width: '100%',
            aspectRatio: '1 / 1',
            background: 'var(--color-surface-alt)',
            borderRadius: '16px 16px 0 0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            gap: '8px',
            color: 'var(--color-text-muted)',
          }}
        >
          <IonIcon icon={imageOutline} style={{ fontSize: '36px' }} />
          <span style={{ fontSize: '0.8rem' }}>Sem foto</span>
        </div>
      )}

      <IonCardHeader>
        <IonCardTitle
          style={{
            fontSize: '1.2rem',
            fontWeight: 700,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IonIcon icon={paw} style={{ color: 'var(--color-animal)' }} /> {animal.nome || '—'}
          </span>
          <IonChip color={statusColor(animal.status)} style={{ margin: 0 }}>
            <IonLabel>{animal.status || 'Sem status'}</IonLabel>
          </IonChip>
        </IonCardTitle>
      </IonCardHeader>

      <IonCardContent>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.9rem', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IonIcon icon={pawOutline} color="medium" />
            <strong>Espécie:</strong>&nbsp;{animal.especie || '—'} · {animal.faseAnimal || '—'} · {animal.porteAnimal || '—'}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IonIcon icon={maleFemaleOutline} color="medium" />
            <strong>Sexo:</strong>&nbsp;{animal.sexo || '—'}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IonIcon icon={colorPaletteOutline} color="medium" />
            <strong>Cor:</strong>&nbsp;{animal.cor || '—'}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IonIcon icon={scaleOutline} color="medium" />
            <strong>Peso:</strong>&nbsp;{animal.peso != null ? `${animal.peso} kg` : '—'}
          </div>
          {animal.dataNascimento && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <IonIcon icon={calendarOutline} color="medium" />
              <strong>Nascimento:</strong>&nbsp;{formatDate(animal.dataNascimento)}
            </div>
          )}
        </div>

        {animal.observacao && (
          <p style={{ margin: '0 0 16px', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
            {animal.observacao}
          </p>
        )}

        <div
          style={{
            display: 'flex',
            gap: '8px',
            marginTop: 'auto',
            borderTop: '1px solid var(--color-divider)',
            paddingTop: '12px',
            flexWrap: 'wrap',
          }}
        >
          <IonButton fill="clear" color="primary" size="small" onClick={(e) => { e.stopPropagation(); onEdit(); }} style={{ margin: 0 }}>
            <IonIcon slot="start" icon={createOutline} /> Editar
          </IonButton>
          <IonButton fill="clear" color="primary" size="small" onClick={(e) => { e.stopPropagation(); onMapa(); }} style={{ margin: 0 }}>
            <IonIcon slot="start" icon={pawOutline} /> Mapa
          </IonButton>
          <IonButton fill="clear" color="danger" size="small" onClick={(e) => { e.stopPropagation(); onDelete(); }} style={{ margin: 0 }}>
            <IonIcon slot="start" icon={trashOutline} /> Excluir
          </IonButton>
          <IonButton fill="solid" color="primary" size="small" disabled={pdfLoading === animal.id} onClick={(e) => { e.stopPropagation(); onProntuario(); }}>
            {pdfLoading === animal.id ? (
              <IonSpinner name="crescent" style={{ width: '16px', height: '16px', marginRight: '4px' }} />
            ) : (
              <IonIcon slot="start" icon={documentTextOutline} />
            )}
            Prontuário
          </IonButton>
        </div>
      </IonCardContent>
    </IonCard>
  );
};

// ── Componente principal ──
const ListarAnimais: React.FC = () => {
  const history = useHistory();
  const location = useLocation();
  const [animais, setAnimais] = useState<AnimalComFotoResponse[]>([]);
  const [filtered, setFiltered] = useState<AnimalComFotoResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [toastColor, setToastColor] = useState<'success' | 'danger'>('danger');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [animalToDelete, setAnimalToDelete] = useState<AnimalComFotoResponse | null>(null);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [type] = useState<any>('animal');
  const [pdfLoading, setPdfLoading] = useState<number | null>(null);

  useEffect(() => {
    if (location.pathname === '/animais') fetchAnimais();
  }, [location.pathname]);

  useEffect(() => {
    const term = search.toLowerCase().trim();
    if (!term) { setFiltered(animais); return; }
    setFiltered(
      animais.filter(({ animal: a }) =>
        a.nome?.toLowerCase().includes(term) ||
        a.especie?.toLowerCase().includes(term) ||
        a.status?.toLowerCase().includes(term) ||
        a.cor?.toLowerCase().includes(term),
      ),
    );
  }, [search, animais]);

  const fetchAnimais = async () => {
    setLoading(true);
    try {
      const data = await listarAnimais();
      setAnimais(data);
      setFiltered(data);
    } catch {
      setToastMsg('Erro ao carregar a lista de animais.');
      setToastColor('danger');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!animalToDelete) return;
    setDeleting(true);
    try {
      await deletarAnimal(animalToDelete.animal.id);
      setAnimais((prev) => prev.filter((a) => a.animal.id !== animalToDelete.animal.id));
      setToastMsg('Animal deletado com sucesso!');
      setToastColor('success');
    } catch {
      setToastMsg('Erro ao deletar animal.');
      setToastColor('danger');
    } finally {
      setShowDeleteModal(false);
      setAnimalToDelete(null);
      setDeleting(false);
    }
  };

  const handleDownloadProntuario = async (animal: AnimalResponse, urlFoto: string | null) => {
    setPdfLoading(animal.id);
    try {
      await gerarProntuarioPDF({ ...animal, urlFoto: urlFoto ?? undefined });
      setToastMsg(`Prontuário de ${animal.nome} gerado com sucesso!`);
      setToastColor('success');
    } catch (err) {
      console.error(err);
      setToastMsg('Erro ao gerar prontuário. Tente novamente.');
      setToastColor('danger');
    } finally {
      setPdfLoading(null);
    }
  };

  return (
    <>
      <div style={{ maxWidth: '860px', margin: '0 auto', paddingBottom: '100px' }}>
        <div className="ion-padding" style={{ paddingBottom: 0 }}>
          <h2 style={{ fontWeight: 700, margin: '16px 0', fontSize: '1.5rem', color: 'var(--color-primary)' }}>
            Lista de Animais
          </h2>
          <IonSearchbar
            value={search}
            onIonInput={(e) => setSearch(e.detail.value ?? '')}
            placeholder="Buscar por nome, espécie, status..."
            style={{ padding: 0, '--border-radius': '12px', '--color': 'var(--color-text)', '--placeholder-color': 'var(--color-text-muted)', '--icon-color': 'var(--color-text-muted)', '--background': 'var(--color-surface-alt)' } as React.CSSProperties}
          />
        </div>

        {loading ? (
          <div className="ion-text-center ion-padding ion-margin-top">
            <IonSpinner name="crescent" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="ion-text-center ion-padding" style={{ marginTop: '32px' }}>
            <IonIcon icon={paw} style={{ fontSize: '48px', color: 'var(--color-text-muted)' }} />
            <p style={{ color: 'var(--color-text-muted)' }}>Nenhum animal encontrado.</p>
            <IonButton shape="round" onClick={() => history.push('/animais/novo')}>Cadastrar animal</IonButton>
          </div>
        ) : (
          <IonGrid className="ion-padding">
            <IonRow>
              {filtered.map(({ animal, urlFoto }) => (
                <IonCol size="12" sizeMd="6" key={animal.id}>
                  <AnimalCard
                    animal={animal}
                    urlFoto={urlFoto}
                    pdfLoading={pdfLoading}
                    onClick={() => { setSelected({ animal, urlFoto }); setOpen(true); }}
                    onEdit={() => history.push(`/animais/editar/${animal.id}`)}
                    onMapa={() => history.push(`/animais/${animal.id}/perfil-comportamental`)}
                    onDelete={() => { setAnimalToDelete({ animal, urlFoto }); setShowDeleteModal(true); }}
                    onProntuario={() => handleDownloadProntuario(animal, urlFoto)}
                  />
                </IonCol>
              ))}
            </IonRow>
          </IonGrid>
        )}
      </div>

      <IonFab vertical="bottom" horizontal="end" slot="fixed" style={{ marginBottom: '64px' }}>
        <IonFabButton onClick={() => history.push('/animais/novo')}>
          <IonIcon icon={addOutline} />
        </IonFabButton>
      </IonFab>

      <AnimalDeleteModal
        isOpen={showDeleteModal}
        animalName={animalToDelete?.animal.nome}
        deleting={deleting}
        onCancel={() => setShowDeleteModal(false)}
        onConfirm={confirmDelete}
      />

      <EntityDetailsModal isOpen={open} onClose={() => setOpen(false)} type={type} data={selected} />

      <IonToast isOpen={!!toastMsg} message={toastMsg} color={toastColor} duration={3000} onDidDismiss={() => setToastMsg('')} />
    </>
  );
};

export default ListarAnimais;