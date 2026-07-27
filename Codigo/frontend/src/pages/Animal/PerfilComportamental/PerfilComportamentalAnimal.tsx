import React, { useEffect, useState } from 'react';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonChip,
  IonCol,
  IonGrid,
  IonIcon,
  IonImg,
  IonRow,
  IonSpinner,
  IonToast,
} from '@ionic/react';
import {
  cameraOutline,
  createOutline,
  downloadOutline,
  pawOutline,
  peopleOutline,
} from 'ionicons/icons';
import { useHistory, useParams } from 'react-router-dom';
import type { AnimalResumo, StatusCompatibilidade } from '../../../types';
import FormularioPerfilComportamental, {
  ItemComportamento,
  ValoresPerfilComportamental,
  calcularIdadeAnimal,
  formatarValorAnimal,
  obterMetaStatus,
} from './FormularioPerfilComportamental';
import {
  atualizarPerfilComportamentalPorAnimal,
  buscarAnimaisPerfilComportamental,
  buscarPerfilComportamentalPorAnimal,
} from './perfilComportamentalApi';
import { useFotoAnimal } from './useFotoAnimal';
import { gerarPerfilComportamentalPDF } from './userPerfilComportamentalPdf';

const estiloCardSecao = {
  borderRadius: '16px',
  boxShadow: 'var(--shadow-sm)',
  border: '1px solid var(--color-divider)',
  margin: '0 0 16px',
} as React.CSSProperties;

const isErroNaoEncontrado = (erro: unknown) => {
  const candidato = erro as { response?: { status?: number } };
  return candidato.response?.status === 404;
};

const PerfilComportamentalAnimal: React.FC = () => {
  const historico = useHistory();
  const { id } = useParams<{ id: string }>();

  const [animais, setAnimais] = useState<AnimalResumo[]>([]);
  const [perfil, setPerfil] = useState<ValoresPerfilComportamental | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [editando, setEditando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [mensagemToast, setMensagemToast] = useState('');
  const [corToast, setCorToast] = useState<'success' | 'danger'>('success');

  const [gerandoPdf, setGerandoPdf] = useState(false);

  const animalSelecionado = animais.find((animal) => String(animal.id) === id);
  const fotoAnimalSelecionado = useFotoAnimal(animalSelecionado?.urlFoto);

  useEffect(() => {
    let estaMontado = true;

    const carregarDadosPerfil = async () => {
      setCarregando(true);
      try {
        const requisicaoPerfil = buscarPerfilComportamentalPorAnimal(id).catch((erro) => {
          if (isErroNaoEncontrado(erro)) return null;
          throw erro;
        });
        const [dadosAnimais, dadosPerfil] = await Promise.all([
          buscarAnimaisPerfilComportamental(),
          requisicaoPerfil,
        ]);
        if (!estaMontado) return;
        setAnimais(dadosAnimais);
        setPerfil(dadosPerfil);
      } catch {
        if (!estaMontado) return;
        setMensagemToast('Erro ao carregar perfil comportamental.');
        setCorToast('danger');
      } finally {
        if (estaMontado) setCarregando(false);
      }
    };

    carregarDadosPerfil();
    return () => { estaMontado = false; };
  }, [id]);

  const baixarPdf = async () => {
    if (!animalSelecionado) return;
    console.log('[PDF] animal:', animalSelecionado);
    setGerandoPdf(true);
    try {
      await gerarPerfilComportamentalPDF({
        id: animalSelecionado?.id ?? 0,
        nome: animalSelecionado.nome,
        sexo: animalSelecionado.sexo,
        dataNascimento: animalSelecionado.dataNascimento,
        porteAnimal: animalSelecionado.porteAnimal,
        especie: animalSelecionado.especie,
        urlFoto: (animalSelecionado as any).urlFoto,
      });
    } catch {
      setMensagemToast('Erro ao gerar PDF do perfil comportamental.');
      setCorToast('danger');
    } finally {
      setGerandoPdf(false);
    }
  };

  const salvar = async (valores: ValoresPerfilComportamental) => {
    setEnviando(true);
    try {
      const perfilAtualizado = await atualizarPerfilComportamentalPorAnimal(id, valores);
      setPerfil(perfilAtualizado);
      setEditando(false);
      setMensagemToast('Perfil comportamental atualizado com sucesso!');
      setCorToast('success');
    } catch {
      setMensagemToast('Erro ao atualizar perfil comportamental.');
      setCorToast('danger');
    } finally {
      setEnviando(false);
    }
  };

  const renderizarStatus = (item: ItemComportamento) => {
    const meta = obterMetaStatus(item.status);
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-text-muted)' }}>
        <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: meta.cor }} />
        <span>{meta.rotulo}</span>
      </div>
    );
  };

  const renderizarCardSocializacao = (rotulo: string, icone: string, item: ItemComportamento) => (
    <IonCol size="12" sizeMd="6">
      <IonCard color="surface" style={estiloCardSecao}>
        <IonCardContent>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <IonIcon icon={icone} style={{ fontSize: '24px', color: 'var(--color-primary)' }} />
            <strong>{rotulo}</strong>
          </div>
          {renderizarStatus(item)}
          <p style={{ color: 'var(--color-text-muted)', margin: '12px 0 0', lineHeight: 1.45 }}>
            {item.descricao || 'Sem descricao cadastrada.'}
          </p>
        </IonCardContent>
      </IonCard>
    </IonCol>
  );

  if (carregando) {
    return (
      <div className="ion-text-center ion-padding" style={{ marginTop: '48px' }}>
        <IonSpinner name="crescent" />
      </div>
    );
  }

  if (!perfil && !editando) {
    return (
      <>
        <IonGrid style={{ maxWidth: '860px', margin: '0 auto', paddingBottom: '100px' }} className="ion-padding">
          <IonRow className="ion-justify-content-center">
            <IonCol size="12" sizeMd="8">
              <IonCard color="surface" style={{ ...estiloCardSecao, marginTop: '48px' }}>
                <IonCardContent className="ion-text-center">
                  <IonIcon icon={pawOutline} style={{ fontSize: '48px', color: 'var(--color-text-muted)' }} />
                  <h2 style={{ color: 'var(--color-primary)', fontWeight: 700 }}>
                    Perfil comportamental nao cadastrado
                  </h2>
                  <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
                    Crie o mapa comportamental para registrar socializacao, rotina, preferencias e orientacoes da ONG.
                  </p>
                  <IonButton shape="round" onClick={() => historico.push(`/animais/${id}/perfil-comportamental/novo`)}>
                    Cadastrar perfil
                  </IonButton>
                </IonCardContent>
              </IonCard>
            </IonCol>
          </IonRow>
        </IonGrid>
        <IonToast isOpen={!!mensagemToast} message={mensagemToast} color={corToast} duration={3000} onDidDismiss={() => setMensagemToast('')} />
      </>
    );
  }

  if (editando && perfil) {
    return (
      <>
        <FormularioPerfilComportamental
          titulo="Editar Perfil Comportamental"
          textoBotaoEnvio="Salvar"
          animais={animais}
          idAnimalFixo={id}
          valoresIniciais={perfil}
          enviando={enviando}
          aoCancelar={() => setEditando(false)}
          aoEnviar={salvar}
        />
        <IonToast isOpen={!!mensagemToast} message={mensagemToast} color={corToast} duration={3000} onDidDismiss={() => setMensagemToast('')} />
      </>
    );
  }

  if (!perfil) return null;

  return (
    <>
      <IonGrid style={{ maxWidth: '1100px', margin: '0 auto', paddingBottom: '100px' }} className="ion-padding">
        <IonRow>
          <IonCol size="12">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <h2 style={{ fontWeight: 700, margin: '16px 0 24px', fontSize: '1.5rem', color: 'var(--color-primary)' }}>
                Perfil Comportamental
              </h2>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <IonButton shape="round" color="medium" fill="outline" disabled={gerandoPdf} onClick={baixarPdf}>
                  {gerandoPdf ? <IonSpinner name="crescent" slot="start" style={{ width: '16px', height: '16px' }} /> : <IonIcon icon={downloadOutline} slot="start" />}
                  {gerandoPdf ? 'Gerando...' : 'Baixar PDF'}
                </IonButton>
                <IonButton shape="round" color="primary" onClick={() => setEditando(true)}>
                  <IonIcon icon={createOutline} slot="start" /> Editar
                </IonButton>
              </div>
            </div>
          </IonCol>
        </IonRow>

        <IonRow>
          <IonCol size="12" sizeLg="4">
            <IonCard color="surface" style={estiloCardSecao}>
              <IonCardContent>
                <div style={{ minHeight: '300px', borderRadius: '18px', background: 'var(--color-surface-alt)', color: 'var(--color-text)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflow: 'hidden', border: '1px solid var(--color-divider)' }}>
                  {fotoAnimalSelecionado ? (
                    <IonImg
                      src={fotoAnimalSelecionado}
                      alt={`Foto de ${animalSelecionado?.nome ?? 'animal'}`}
                      style={{ width: '100%', height: '190px', objectFit: 'cover', objectPosition: 'center', background: 'var(--color-surface-alt)' }}
                    />
                  ) : (
                    <div style={{ height: '190px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', color: 'var(--color-text-muted)' }}>
                      <IonIcon icon={cameraOutline} style={{ fontSize: '48px' }} />
                      <span style={{ fontSize: '0.85rem' }}>Sem foto</span>
                    </div>
                  )}
                  <div style={{ padding: '16px' }}>
                    <h3 style={{ margin: '0 0 8px', fontWeight: 700 }}>{animalSelecionado?.nome ?? 'Animal'}</h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      <IonChip color="primary" outline style={{ margin: 0 }}>{formatarValorAnimal(animalSelecionado?.sexo)}</IonChip>
                      <IonChip color="primary" outline style={{ margin: 0 }}>{calcularIdadeAnimal(animalSelecionado?.dataNascimento)}</IonChip>
                      <IonChip color="primary" outline style={{ margin: 0 }}>{formatarValorAnimal(animalSelecionado?.porteAnimal)}</IonChip>
                    </div>
                  </div>
                </div>

                <IonCard color="surface-alt" style={{ borderRadius: '14px', boxShadow: 'none', margin: '18px 0 0' }}>
                  <IonCardContent>
                    <strong style={{ display: 'block', marginBottom: '8px', color: 'var(--color-primary)' }}>Personalidade</strong>
                    <p style={{ margin: 0, color: 'var(--color-text-muted)', lineHeight: 1.5 }}>{perfil.personalidade}</p>
                  </IonCardContent>
                </IonCard>

                <IonCard color="surface-alt" style={{ borderRadius: '14px', boxShadow: 'none', margin: '16px 0 0' }}>
                  <IonCardContent>
                    <strong style={{ display: 'block', marginBottom: '8px', color: 'var(--color-primary)' }}>Dica da ONG</strong>
                    <p style={{ margin: 0, color: 'var(--color-text-muted)', lineHeight: 1.5 }}>{perfil.dicaOng || 'Sem dica cadastrada.'}</p>
                  </IonCardContent>
                </IonCard>
              </IonCardContent>
            </IonCard>
          </IonCol>

          <IonCol size="12" sizeLg="8">
            <IonCard color="surface" style={estiloCardSecao}>
              <IonCardContent>
                <h3 style={{ margin: '0 0 14px', fontWeight: 700, color: 'var(--color-primary)' }}>Mapa Comportamental</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                  {(['BOM', 'DIFICIL', 'NAO_RECOMENDADO', 'NAO_TESTADO'] as StatusCompatibilidade[]).map((status) => {
                    const meta = obterMetaStatus(status);
                    return (
                      <span key={status} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--color-text-muted)' }}>
                        <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: meta.cor }} />
                        {meta.rotulo}
                      </span>
                    );
                  })}
                </div>
              </IonCardContent>
            </IonCard>

            <h3 style={{ margin: '0 0 12px', fontWeight: 700, color: 'var(--color-text)' }}>Socializacao</h3>
            <IonGrid className="ion-no-padding">
              <IonRow>
                {renderizarCardSocializacao('Pessoas', peopleOutline, perfil.socializacao.pessoas)}
                {renderizarCardSocializacao('Criancas', peopleOutline, perfil.socializacao.criancas)}
                {renderizarCardSocializacao('Outros caes', pawOutline, perfil.socializacao.caes)}
                {renderizarCardSocializacao('Gatos', pawOutline, perfil.socializacao.gatos)}
              </IonRow>
            </IonGrid>

            <IonCard color="surface" style={estiloCardSecao}>
              <IonCardContent>
                <h3 style={{ margin: '0 0 16px', fontWeight: 700, color: 'var(--color-text)' }}>Comportamentos gerais</h3>
                <IonGrid className="ion-no-padding">
                  <IonRow>
                    <IonCol size="12" sizeMd="4">
                      <strong>Energia</strong>
                      <p style={{ margin: '6px 0 0', color: 'var(--color-text-muted)' }}>{perfil.comportamentoGeral.energia || 'Nao informado'}</p>
                    </IonCol>
                    <IonCol size="12" sizeMd="4">
                      <strong>Latidos ou miados</strong>
                      <p style={{ margin: '6px 0 0', color: 'var(--color-text-muted)' }}>{perfil.comportamentoGeral.vocalizacao || 'Nao informado'}</p>
                    </IonCol>
                    <IonCol size="12" sizeMd="4">
                      <strong>Passeios</strong>
                      <p style={{ margin: '6px 0 0', color: 'var(--color-text-muted)' }}>{perfil.comportamentoGeral.passeios || 'Nao informado'}</p>
                    </IonCol>
                  </IonRow>
                </IonGrid>
              </IonCardContent>
            </IonCard>

            <IonGrid className="ion-no-padding">
              <IonRow>
                <IonCol size="12" sizeMd="6">
                  <IonCard color="surface" style={estiloCardSecao}>
                    <IonCardContent>
                      <strong style={{ display: 'block', marginBottom: '12px' }}>O que ama</strong>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {(perfil.gostaDe.length ? perfil.gostaDe : ['Nao informado']).map((item) => (
                          <IonChip key={item} color="primary" style={{ margin: 0 }}>{item}</IonChip>
                        ))}
                      </div>
                    </IonCardContent>
                  </IonCard>
                </IonCol>
                <IonCol size="12" sizeMd="6">
                  <IonCard color="surface" style={estiloCardSecao}>
                    <IonCardContent>
                      <strong style={{ display: 'block', marginBottom: '12px' }}>O que nao gosta</strong>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {(perfil.naoGostaDe.length ? perfil.naoGostaDe : ['Nao informado']).map((item) => (
                          <IonChip key={item} color="medium" style={{ margin: 0 }}>{item}</IonChip>
                        ))}
                      </div>
                    </IonCardContent>
                  </IonCard>
                </IonCol>
              </IonRow>
            </IonGrid>
          </IonCol>
        </IonRow>
      </IonGrid>

      <IonToast isOpen={!!mensagemToast} message={mensagemToast} color={corToast} duration={3000} onDidDismiss={() => setMensagemToast('')} />
    </>
  );
};

export default PerfilComportamentalAnimal;