import React, { useEffect, useState } from 'react';
import { IonSpinner, IonToast } from '@ionic/react';
import { useHistory, useParams } from 'react-router-dom';
import FormularioPerfilComportamental, {
  PERFIL_COMPORTAMENTAL_VAZIO,
  ValoresPerfilComportamental,
} from './FormularioPerfilComportamental';
import {
  buscarAnimaisPerfilComportamental,
  criarPerfilComportamental,
} from './perfilComportamentalApi';
import type { AnimalResumo } from '../../../types';

const CadastroPerfilComportamentalAnimal: React.FC = () => {
  const historico = useHistory();
  const { id } = useParams<{ id?: string }>();

  const [animais, setAnimais] = useState<AnimalResumo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [mensagemToast, setMensagemToast] = useState('');
  const [corToast, setCorToast] = useState<'success' | 'danger'>('success');

  useEffect(() => {
    const carregarAnimais = async () => {
      setCarregando(true);

      try {
        setAnimais(await buscarAnimaisPerfilComportamental());
      } catch {
        setMensagemToast('Erro ao carregar animais.');
        setCorToast('danger');
      } finally {
        setCarregando(false);
      }
    };

    carregarAnimais();
  }, []);

  const enviar = async (valores: ValoresPerfilComportamental) => {
    setEnviando(true);

    try {
      const perfilSalvo = await criarPerfilComportamental(valores);
      setMensagemToast('Perfil comportamental salvo com sucesso!');
      setCorToast('success');
      setTimeout(() => historico.push(`/animais/${perfilSalvo.idAnimal}/perfil-comportamental`), 900);
    } catch {
      setMensagemToast('Erro ao salvar perfil comportamental.');
      setCorToast('danger');
    } finally {
      setEnviando(false);
    }
  };

  if (carregando) {
    return (
      <div className="ion-text-center ion-padding" style={{ marginTop: '48px' }}>
        <IonSpinner name="crescent" />
      </div>
    );
  }

  return (
    <>
      <FormularioPerfilComportamental
        titulo="Cadastro de Perfil Comportamental"
        textoBotaoEnvio="Cadastrar"
        animais={animais}
        idAnimalFixo={id}
        valoresIniciais={{ ...PERFIL_COMPORTAMENTAL_VAZIO, idAnimal: id ?? '' }}
        enviando={enviando}
        aoCancelar={() => historico.goBack()}
        aoEnviar={enviar}
      />

      <IonToast
        isOpen={!!mensagemToast}
        message={mensagemToast}
        color={corToast}
        duration={3000}
        onDidDismiss={() => setMensagemToast('')}
      />
    </>
  );
};

export default CadastroPerfilComportamentalAnimal;
