import React, { useEffect, useState } from 'react';
import { IonButton, IonToast } from '@ionic/react';
import { useHistory, useParams } from 'react-router-dom';
import AnimalForm, {
  AnimalFormValues,
  AnimalResponse,
  animalToFormValues,
  buildAnimalPayload,
} from './AnimalForm';
import { buscarAnimal } from './animalApi';
import { api } from '../../utils/api';

const EditarAnimal: React.FC = () => {
  const history = useHistory();
  const { id } = useParams<{ id: string }>();

  const [initialValues, setInitialValues] = useState<AnimalFormValues>();
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastColor, setToastColor] = useState<'success' | 'danger'>('success');

  // Guarda se o animal já tem foto cadastrada
  const [jaTemFoto, setJaTemFoto] = useState(false);

  useEffect(() => {
    const fetchAnimal = async () => {
      setLoading(true);

      try {
        const { animal, urlFoto } = await buscarAnimal(Number(id));

        setInitialValues(animalToFormValues(animal));
        setJaTemFoto(!!urlFoto);
      } catch {
        setLoadFailed(true);
        setToastMsg('Erro ao carregar animal.');
        setToastColor('danger');
      } finally {
        setLoading(false);
      }
    };

    fetchAnimal();
  }, [id]);

  const handleSubmit = async (values: AnimalFormValues, foto?: File) => {
    setSubmitting(true);

    try {
      // 1. Atualiza animal
      await api.put(`/animais/${id}`, buildAnimalPayload(values));

      // 2. Upload de foto (se existir)
      if (foto) {
        const formData = new FormData();
        formData.append('arquivo', foto);

        const url = jaTemFoto
          ? `/anexos/foto?entidade=animal&entidadeId=${id}`
          : `/anexos/upload?entidade=animal&entidadeId=${id}`;

        if (jaTemFoto) {
          await api.put(url, formData);
        } else {
          await api.post(url, formData);
        }
      }

      setToastMsg('Animal atualizado com sucesso!');
      setToastColor('success');

      setTimeout(() => history.push('/animais'), 1200);
    } catch {
      setToastMsg('Erro ao atualizar animal.');
      setToastColor('danger');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {loadFailed && !loading ? (
        <div
          className="ion-padding ion-text-center"
          style={{ marginTop: '48px' }}
          data-a11y-warning='color-contrast'>
          <h2
            style={{ color: 'var(--color-primary)', fontWeight: 700 }}
            data-a11y-warning='color-contrast'>Animal nao encontrado</h2>
          <p
            style={{ color: 'var(--color-text-muted)' }}
            data-a11y-warning='color-contrast'>
            Nao foi possivel carregar os dados desse animal.
          </p>
          <IonButton shape="round" onClick={() => history.goBack()}>
            Voltar
          </IonButton>
        </div>
      ) : (
        <AnimalForm
          title="Editar Animal"
          submitLabel="Salvar"
          photoButtonLabel="Alterar foto de perfil"
          modalStyle
          initialValues={initialValues}
          loading={loading}
          submitting={submitting}
          onCancel={() => history.goBack()}
          onSubmit={handleSubmit}
        />
      )}
      <IonToast
        isOpen={!!toastMsg}
        message={toastMsg}
        color={toastColor}
        duration={3000}
        onDidDismiss={() => setToastMsg('')}
      />
    </>
  );
};

export default EditarAnimal;
