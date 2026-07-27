import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Prompt } from 'react-router-dom';
import {
  IonButton,
  IonCol,
  IonGrid,
  IonIcon,
  IonInput,
  IonRow,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTextarea,
  IonToast,
  IonActionSheet,
} from '@ionic/react';
import DatePickerModal from '../../components/DatePickerModal';
import ImageCropperModal from '../../components/ImageCropperModal';
import { calendarOutline, cameraOutline, cloudUploadOutline, imageOutline } from 'ionicons/icons';
import { compressImage, validateAndProcessImage, isMobileDevice } from '../../utils/imageUtils';
import { calculateAgeInYears, formatDateBR } from '../../utils/dateUtils';

export interface AnimalFormValues {
  nome: string;
  dataNascimento: string;
  especie: string;
  faseAnimal: string;
  sexo: string;
  porteAnimal: string;
  cor: string;
  peso: string;
  status: string;
  observacao: string;
}

export interface AnimalResponse {
  id?: number;
  nome: string;
  dataNascimento: string;
  especie: string;
  faseAnimal: string;
  sexo: string;
  porteAnimal: string;
  status: string;
  cor?: string | null;
  peso?: number | null;
  observacao?: string | null;
}

interface SelectOption {
  value: string;
  label: string;
}

interface AnimalFormProps {
  title: string;
  submitLabel: string;
  photoButtonLabel: string;
  modalStyle?: boolean;
  initialValues?: AnimalFormValues;
  loading?: boolean;
  submitting?: boolean;
  onCancel: () => void;
  // Agora passa o arquivo de foto como segundo argumento
  onSubmit: (values: AnimalFormValues, foto?: File) => Promise<void> | void;
}

export const EMPTY_ANIMAL_FORM: AnimalFormValues = {
  nome: '',
  dataNascimento: '',
  especie: '',
  faseAnimal: '',
  sexo: '',
  porteAnimal: '',
  cor: '',
  peso: '',
  status: '',
  observacao: '',
};

const ESPECIE_OPTIONS: SelectOption[] = [
  { value: 'CACHORRO', label: 'Cachorro' },
  { value: 'GATO', label: 'Gato' },
];

const FASE_OPTIONS: SelectOption[] = [
  { value: 'FILHOTE', label: 'Filhote' },
  { value: 'ADULTO', label: 'Adulto' },
  { value: 'IDOSO', label: 'Idoso' },
];

const SEXO_OPTIONS: SelectOption[] = [
  { value: 'MACHO', label: 'Macho' },
  { value: 'FEMEA', label: 'Femea' },
];

const PORTE_OPTIONS: SelectOption[] = [
  { value: 'MINI', label: 'Mini' },
  { value: 'PEQUENO', label: 'Pequeno' },
  { value: 'MEDIO', label: 'Medio' },
  { value: 'GRANDE', label: 'Grande' },
  { value: 'A_DEFINIR', label: 'A definir' },
];

const STATUS_OPTIONS: SelectOption[] = [
  { value: 'DISPONIVEL', label: 'Disponivel' },
  { value: 'ADOTADO', label: 'Adotado' },
];

const fieldStyle = {
  '--border-radius': '12px',
  marginBottom: '16px',
} as React.CSSProperties;

const profileFrameStyle = {
  width: '180px',
  height: '180px',
  borderRadius: '50%',
  background: 'var(--color-surface-alt)',
  border: '1px solid var(--color-divider)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  margin: '0 auto 12px',
  overflow: 'hidden',
  boxShadow: 'var(--shadow-sm)',
} as React.CSSProperties;

const calculateAge = calculateAgeInYears;

export const animalToFormValues = (animal: AnimalResponse): AnimalFormValues => ({
  nome: animal.nome ?? '',
  dataNascimento: animal.dataNascimento ?? '',
  especie: animal.especie ?? '',
  faseAnimal: animal.faseAnimal ?? '',
  sexo: animal.sexo ?? '',
  porteAnimal: animal.porteAnimal ?? '',
  cor: animal.cor ?? '',
  peso: animal.peso !== null && animal.peso !== undefined ? String(animal.peso) : '',
  status: animal.status ?? '',
  observacao: animal.observacao ?? '',
});

export const buildAnimalPayload = (values: AnimalFormValues) => ({
  nome: values.nome.trim(),
  dataNascimento: values.dataNascimento,
  especie: values.especie,
  sexo: values.sexo,
  porteAnimal: values.porteAnimal,
  status: values.status,
  faseAnimal: values.faseAnimal,
  cor: values.cor.trim() || null,
  peso: values.peso ? Number(values.peso) : null,
  observacao: values.observacao.trim() || null,
});

const AnimalForm: React.FC<AnimalFormProps> = ({
  title,
  submitLabel,
  photoButtonLabel,
  modalStyle = false,
  initialValues,
  loading = false,
  submitting = false,
  onCancel,
  onSubmit,
}: AnimalFormProps) => {
  const [form, setForm] = useState<AnimalFormValues>(initialValues ?? EMPTY_ANIMAL_FORM);
  const [activeDateField, setActiveDateField] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [photoPreview, setPhotoPreview] = useState('');
  // Guarda o arquivo real para passar no onSubmit
  const [photoFile, setPhotoFile] = useState<File | undefined>(undefined);
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const [showPhotoActionSheet, setShowPhotoActionSheet] = useState(false);
  // Arquivo aguardando ajuste (zoom/posição) antes de virar a foto final
  const [cropperFile, setCropperFile] = useState<File | null>(null);
  const [showCropper, setShowCropper] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const isMobile = isMobileDevice();

  const idade = useMemo(() => calculateAge(form.dataNascimento), [form.dataNascimento]);

  const formDirty = useMemo(() => {
    if (!initialValues) return false;
    return Object.keys(EMPTY_ANIMAL_FORM).some(
      (key) => form[key as keyof AnimalFormValues] !== initialValues[key as keyof AnimalFormValues]
    );
  }, [form, initialValues]);

  useEffect(() => {
    if (!formDirty) return;
    const handler = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [formDirty]);

  useEffect(() => {
    setForm(initialValues ?? EMPTY_ANIMAL_FORM);
  }, [initialValues]);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  const setField = (field: keyof AnimalFormValues) => (value: string): void => {
    setForm((prev: AnimalFormValues) => ({ ...prev, [field]: value }));
  };

  const handleDateSelect = (value: string) => {
    setField('dataNascimento')(value);
    setActiveDateField(false);
  };

  const handlePhotoSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setProcessingPhoto(true);
    const { file: processedFile, error } = await validateAndProcessImage(file);
    setProcessingPhoto(false);

    // Permite selecionar o mesmo arquivo novamente depois
    event.target.value = '';

    if (error) {
      setToastMsg(error);
      return;
    }

    // Abre o modal de ajuste (zoom/posição) antes de confirmar a foto
    setCropperFile(processedFile);
    setShowCropper(true);
  };

  const handleCropConfirm = (finalFile: File) => {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(URL.createObjectURL(finalFile));
    setPhotoFile(finalFile);
    setShowCropper(false);
    setCropperFile(null);
  };

  const handleCropCancel = () => {
    setShowCropper(false);
    setCropperFile(null);
  };

  const handlePhotoButtonClick = () => {
    if (isMobile) {
      setShowPhotoActionSheet(true);
    } else {
      fileInputRef.current?.click();
    }
  };

  const validate = () => {
    if (
      !form.nome.trim() ||
      !form.dataNascimento ||
      !form.especie ||
      !form.sexo ||
      !form.porteAnimal ||
      !form.status
    ) {
      setToastMsg('Por favor, preencha todos os campos obrigatórios.');
      return false;
    }
    if (form.peso && Number.isNaN(Number(form.peso))) {
      setToastMsg('Por favor, informe um peso válido.');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    // Passa o arquivo de foto junto com os valores do form
    await onSubmit(form, photoFile);
  };

  if (loading) {
    return (
      <div
        className="ion-text-center ion-padding"
        style={{ marginTop: '48px' }}
        data-a11y-warning='color-contrast'>
        <IonSpinner name="crescent" />
      </div>
    );
  }

  return (
    <>
      <Prompt
        when={formDirty && !submitting}
        message="Você tem alterações não salvas. Deseja realmente sair?"
      />
      <div
        style={
          modalStyle
            ? { maxWidth: '980px', margin: '14px auto 0', padding: '8px 8px 84px' }
            : undefined
        }
        data-a11y-warning='color-contrast'>
        <div
          style={
            modalStyle
              ? {
                  background: 'var(--color-surface)',
                  borderRadius: '22px',
                  boxShadow: 'var(--shadow-md)',
                  paddingBottom: '20px',
                }
              : undefined
          }
          data-a11y-warning='color-contrast'>
          {modalStyle && (
            <div
              style={{ display: 'flex', justifyContent: 'center', paddingTop: '8px' }}
              data-a11y-warning='color-contrast'>
              <div
                style={{
                  width: '46px',
                  height: '6px',
                  borderRadius: '999px',
                  background: 'var(--color-divider)',
                }}
                data-a11y-warning='color-contrast' />
            </div>
          )}

          <IonGrid
            style={{
              maxWidth: '940px',
              margin: '0 auto',
              paddingBottom: modalStyle ? '26px' : '100px',
            }}
            className="ion-padding"
            data-a11y-warning='color-contrast'>
            <IonRow>
              <IonCol size="12">
                <h2
                  className="ion-text-center"
                  style={{
                    fontWeight: 700,
                    margin: '16px 0 24px',
                    fontSize: '1.5rem',
                    color: 'var(--color-primary)',
                  }}
                  data-a11y-warning='color-contrast'>
                  {title}
                </h2>
              </IonCol>
            </IonRow>

            <IonRow className="ion-align-items-center">
              <IonCol size="12" sizeMd="4">
                <div
                  style={{ textAlign: 'center', marginBottom: '20px' }}
                  data-a11y-warning='color-contrast'>
                  <div style={profileFrameStyle} data-a11y-warning='color-contrast'>
                    {photoPreview ? (
                      <img
                        src={photoPreview}
                        alt="Previa da foto do animal"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        data-a11y-warning='color-contrast' />
                    ) : (
                      <IonIcon
                        icon={cameraOutline}
                        style={{ fontSize: '92px', color: 'var(--color-text)' }}
                        data-a11y-warning='color-contrast' />
                    )}
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoSelect}
                    style={{ display: 'none' }}
                    aria-label='input element'
                    id='input-3j13wglmr'
                    data-a11y-warning='color-contrast' />

                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handlePhotoSelect}
                    style={{ display: 'none' }}
                    aria-label='camera input element'
                    data-a11y-warning='color-contrast' />

                  <IonButton
                    size="small"
                    shape="round"
                    color="secondary"
                    onClick={handlePhotoButtonClick}
                    disabled={processingPhoto}
                  >
                    {processingPhoto ? <IonSpinner name="crescent" /> : photoButtonLabel}
                    {!processingPhoto && <IonIcon icon={cloudUploadOutline} slot="end" />}
                  </IonButton>
                </div>
              </IonCol>

              <IonCol size="12" sizeMd="8">
                <IonGrid className="ion-no-padding">
                  <IonRow>
                    <IonCol size="12" sizeMd="6">
                      <IonInput
                        label="Nome *"
                        labelPlacement="stacked"
                        fill="outline"
                        placeholder="Nome"
                        value={form.nome}
                        onIonInput={(event: any) => setField('nome')(String(event.detail.value ?? ''))}
                        style={fieldStyle}
                        data-a11y-warning='color-contrast' />
                    </IonCol>

                    <IonCol size="8" sizeMd="4">
                      <IonInput
                        label="Data nascimento *"
                        labelPlacement="stacked"
                        fill="outline"
                        readonly
                        placeholder="dd/mm/aaaa"
                        value={formatDateBR(form.dataNascimento)}
                        onClick={() => setActiveDateField(true)}
                        style={{ ...fieldStyle, cursor: 'pointer' }}
                        data-a11y-warning='color-contrast'>
                        <IonIcon slot="end" icon={calendarOutline} color="primary" />
                      </IonInput>
                    </IonCol>

                    <IonCol size="4" sizeMd="2">
                      <IonInput
                        label="Idade"
                        labelPlacement="stacked"
                        fill="outline"
                        readonly
                        value={idade}
                        style={fieldStyle}
                        data-a11y-warning='color-contrast' />
                    </IonCol>

                    <IonCol size="12" sizeMd="6">
                      <IonSelect
                        label="Especie *"
                        labelPlacement="stacked"
                        fill="outline"
                        placeholder="Selecionar"
                        value={form.especie}
                        onIonChange={(event: any) => setField('especie')(event.detail.value)}
                        style={fieldStyle}
                        data-a11y-warning='color-contrast'>
                        {ESPECIE_OPTIONS.map((option) => (
                          <IonSelectOption key={option.value} value={option.value}>
                            {option.label}
                          </IonSelectOption>
                        ))}
                      </IonSelect>
                    </IonCol>

                    <IonCol size="12" sizeMd="6">
                      <IonSelect
                        label="Fase da vida *"
                        labelPlacement="stacked"
                        fill="outline"
                        placeholder="Selecionar"
                        value={form.faseAnimal}
                        onIonChange={(event: any) => setField('faseAnimal')(event.detail.value)}
                        style={fieldStyle}
                        data-a11y-warning='color-contrast'>
                        {FASE_OPTIONS.map((option) => (
                          <IonSelectOption key={option.value} value={option.value}>
                            {option.label}
                          </IonSelectOption>
                        ))}
                      </IonSelect>
                    </IonCol>

                    <IonCol size="12" sizeMd="6">
                      <IonSelect
                        label="Sexo *"
                        labelPlacement="stacked"
                        fill="outline"
                        placeholder="Selecionar"
                        value={form.sexo}
                        onIonChange={(event: any) => setField('sexo')(event.detail.value)}
                        style={fieldStyle}
                        data-a11y-warning='color-contrast'>
                        {SEXO_OPTIONS.map((option) => (
                          <IonSelectOption key={option.value} value={option.value}>
                            {option.label}
                          </IonSelectOption>
                        ))}
                      </IonSelect>
                    </IonCol>

                    <IonCol size="12" sizeMd="6">
                      <IonSelect
                        label="Porte *"
                        labelPlacement="stacked"
                        fill="outline"
                        placeholder="Selecionar"
                        value={form.porteAnimal}
                        onIonChange={(event: any) => setField('porteAnimal')(event.detail.value)}
                        style={fieldStyle}
                        data-a11y-warning='color-contrast'>
                        {PORTE_OPTIONS.map((option) => (
                          <IonSelectOption key={option.value} value={option.value}>
                            {option.label}
                          </IonSelectOption>
                        ))}
                      </IonSelect>
                    </IonCol>

                    <IonCol size="12" sizeMd="6">
                      <IonInput
                        label="Peso"
                        labelPlacement="stacked"
                        fill="outline"
                        type="number"
                        placeholder="Peso"
                        value={form.peso}
                        onIonInput={(event: any) => setField('peso')(String(event.detail.value ?? ''))}
                        style={fieldStyle}
                        data-a11y-warning='color-contrast' />
                    </IonCol>

                    <IonCol size="12" sizeMd="6">
                      <IonInput
                        label="Cor"
                        labelPlacement="stacked"
                        fill="outline"
                        placeholder="Cor"
                        value={form.cor}
                        onIonInput={(event: any) => setField('cor')(String(event.detail.value ?? ''))}
                        style={fieldStyle}
                        data-a11y-warning='color-contrast' />
                    </IonCol>

                    <IonCol size="12" sizeMd="6">
                      <IonSelect
                        label="Status *"
                        labelPlacement="stacked"
                        fill="outline"
                        placeholder="Selecionar"
                        value={form.status}
                        onIonChange={(event: any) => setField('status')(event.detail.value)}
                        style={fieldStyle}
                        data-a11y-warning='color-contrast'>
                        {STATUS_OPTIONS.map((option) => (
                          <IonSelectOption key={option.value} value={option.value}>
                            {option.label}
                          </IonSelectOption>
                        ))}
                      </IonSelect>
                    </IonCol>

                    <IonCol size="12">
                      <IonTextarea
                        label="Possui algum cuidado especifico?"
                        labelPlacement="stacked"
                        fill="outline"
                        rows={4}
                        placeholder="Possui algum cuidado especifico?"
                        value={form.observacao}
                        onIonInput={(event: any) => setField('observacao')(String(event.detail.value ?? ''))}
                        style={{ ...fieldStyle, marginBottom: '8px' }}
                        data-a11y-warning='color-contrast' />
                    </IonCol>
                  </IonRow>
                </IonGrid>
              </IonCol>
            </IonRow>

            <IonRow className="ion-justify-content-center ion-margin-top">
              <IonCol size="auto">
                <IonButton
                  fill={modalStyle ? 'clear' : 'outline'}
                  shape={modalStyle ? undefined : 'round'}
                  color="medium"
                  onClick={onCancel}
                  style={{ minWidth: modalStyle ? '140px' : '120px', fontWeight: 700 }}
                  data-a11y-warning='color-contrast'>
                  Cancelar
                </IonButton>
              </IonCol>
              <IonCol
                size="auto"
                style={modalStyle ? { minWidth: '280px' } : undefined}
                data-a11y-warning='color-contrast'>
                <IonButton
                  shape={modalStyle ? undefined : 'round'}
                  color="primary"
                  expand={modalStyle ? 'block' : undefined}
                  onClick={handleSubmit}
                  disabled={submitting}
                  style={{ minWidth: modalStyle ? '220px' : '120px', fontWeight: 700 }}
                  data-a11y-warning='color-contrast'>
                  {submitting ? <IonSpinner name="crescent" /> : submitLabel}
                </IonButton>
              </IonCol>
            </IonRow>
          </IonGrid>
        </div>
      </div>
      <DatePickerModal
        isOpen={activeDateField}
        onClose={() => setActiveDateField(false)}
        onSelect={handleDateSelect}
      />
      <ImageCropperModal
        isOpen={showCropper}
        imageFile={cropperFile}
        onCancel={handleCropCancel}
        onConfirm={handleCropConfirm}
      />
      <IonActionSheet
        isOpen={showPhotoActionSheet}
        onDidDismiss={() => setShowPhotoActionSheet(false)}
        buttons={[
          {
            text: 'Câmera',
            icon: cameraOutline,
            handler: () => {
              setShowPhotoActionSheet(false);
              cameraInputRef.current?.click();
            },
          },
          {
            text: 'Galeria',
            icon: imageOutline,
            handler: () => {
              setShowPhotoActionSheet(false);
              fileInputRef.current?.click();
            },
          },
          {
            text: 'Cancelar',
            role: 'cancel',
          },
        ]}
      />
      <IonToast
        isOpen={!!toastMsg}
        message={toastMsg}
        duration={3000}
        color="warning"
        onDidDismiss={() => setToastMsg('')}
      />
    </>
  );
};

export default AnimalForm;