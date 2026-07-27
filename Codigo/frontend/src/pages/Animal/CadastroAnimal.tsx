import React, { useState } from 'react';
import { IonToast } from '@ionic/react';
import { useHistory } from 'react-router-dom';
import AnimalForm, { AnimalFormValues, buildAnimalPayload } from './AnimalForm';
import { api } from '../../utils/api';

const CadastroAnimal: React.FC = () => {
  const history = useHistory();
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastColor, setToastColor] = useState<'success' | 'danger'>('success');

  const handleSubmit = async (values: AnimalFormValues, foto?: File) => {
    setSubmitting(true);

    try {
      // 1. cria animal
      const { data: animalSalvo } = await api.post(
        '/animais/criarAnimal',
        buildAnimalPayload(values)
      );

      // 2. upload de foto (se existir)
      if (foto && animalSalvo?.id) {
        try {
          const formData = new FormData();
          formData.append('arquivo', foto);

          await api.post(`/anexos/upload?entidade=animal&entidadeId=${animalSalvo.id}`, formData);
        } catch {
          await api.delete(`/animais/${animalSalvo.id}`).catch(() => {});
          setToastMsg('Erro ao cadastrar animal.');
          setToastColor('danger');
          setSubmitting(false);
          return;
        }
      }

      setToastMsg('Animal cadastrado com sucesso!');
      setToastColor('success');
      setTimeout(() => history.push('/animais'), 1200);
    } catch {
      setToastMsg('Erro ao cadastrar animal.');
      setToastColor('danger');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <AnimalForm
        title="Cadastro do Animal"
        submitLabel="Cadastrar"
        photoButtonLabel="Foto de perfil"
        submitting={submitting}
        onCancel={() => history.goBack()}
        onSubmit={handleSubmit}
      />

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

export default CadastroAnimal;
