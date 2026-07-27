import React, { useState } from 'react';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonChip,
  IonCol,
  IonGrid,
  IonIcon,
  IonImg,
  IonInput,
  IonItem,
  IonLabel,
  IonRow,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTextarea,
  IonToast,
} from '@ionic/react';
import {
  addOutline,
  alertCircleOutline,
  banOutline,
  checkmarkCircle,
  closeCircle,
  helpCircleOutline,
  imageOutline,
  pawOutline,
  peopleOutline,
} from 'ionicons/icons';
import { useFotoAnimal } from './useFotoAnimal';
import { formatAnimalAgeLabel } from '../../../utils/dateUtils';
import type { AnimalResumo, StatusCompatibilidade } from '../../../types';

export interface ValoresPerfilComportamental {
  id?: number;
  idAnimal: string;
  personalidade: string;
  dicaOng: string;
  socializacao: {
    pessoas: ItemComportamento;
    criancas: ItemComportamento;
    caes: ItemComportamento;
    gatos: ItemComportamento;
  };
  comportamentoGeral: {
    energia: string;
    vocalizacao: string;
    passeios: string;
  };
  gostaDe: string[];
  naoGostaDe: string[];
}

export interface ItemComportamento {
  status: StatusCompatibilidade;
  descricao: string;
}

interface FormularioPerfilComportamentalProps {
  titulo: string;
  textoBotaoEnvio: string;
  animais: AnimalResumo[];
  valoresIniciais?: ValoresPerfilComportamental;
  idAnimalFixo?: string;
  enviando?: boolean;
  aoCancelar: () => void;
  aoEnviar: (valores: ValoresPerfilComportamental) => Promise<void> | void;
}

const OPCOES_STATUS: { valor: StatusCompatibilidade; rotulo: string; cor: string; icone: string }[] = [
  { valor: 'BOM', rotulo: 'Se da bem', cor: '#1f9d60', icone: checkmarkCircle },
  { valor: 'DIFICIL', rotulo: 'Tem dificuldades', cor: '#d99000', icone: alertCircleOutline },
  { valor: 'NAO_RECOMENDADO', rotulo: 'Nao recomendado', cor: '#d14343', icone: banOutline },
  { valor: 'NAO_TESTADO', rotulo: 'Nao testado', cor: '#7b8794', icone: helpCircleOutline },
];

const OPCOES_ENERGIA = ['Baixa', 'Moderada', 'Alta', 'Muito alta'];
const OPCOES_VOCALIZACAO = ['Baixa', 'Moderada', 'Alta', 'Nao testado'];
const OPCOES_PASSEIO = ['Tranquilo', 'Puxa a guia', 'Inseguro', 'Reativo', 'Nao testado'];

export const PERFIL_COMPORTAMENTAL_VAZIO: ValoresPerfilComportamental = {
  idAnimal: '',
  personalidade: '',
  dicaOng: '',
  socializacao: {
    pessoas: { status: 'NAO_TESTADO', descricao: '' },
    criancas: { status: 'NAO_TESTADO', descricao: '' },
    caes: { status: 'NAO_TESTADO', descricao: '' },
    gatos: { status: 'NAO_TESTADO', descricao: '' },
  },
  comportamentoGeral: { energia: '', vocalizacao: '', passeios: '' },
  gostaDe: [],
  naoGostaDe: [],
};

export const formatarValorAnimal = (valor?: string) =>
  valor ? valor.replaceAll('_', ' ').toLowerCase() : 'Nao informado';

export const calcularIdadeAnimal = formatAnimalAgeLabel;

export const obterMetaStatus = (status: StatusCompatibilidade) =>
  OPCOES_STATUS.find((opcao) => opcao.valor === status) ?? OPCOES_STATUS[3];

const estiloCampo = { '--border-radius': '12px', marginBottom: '16px' } as React.CSSProperties;
const estiloCardSecao = { borderRadius: '16px', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--color-divider)', margin: '0 0 16px' } as React.CSSProperties;

const FormularioPerfilComportamental: React.FC<FormularioPerfilComportamentalProps> = ({
  titulo,
  textoBotaoEnvio,
  animais,
  valoresIniciais,
  idAnimalFixo,
  enviando = false,
  aoCancelar,
  aoEnviar,
}) => {
  const [valores, setValores] = useState<ValoresPerfilComportamental>({
    ...(valoresIniciais ?? PERFIL_COMPORTAMENTAL_VAZIO),
    idAnimal: idAnimalFixo ?? valoresIniciais?.idAnimal ?? '',
  });
  const [entradaGosta, setEntradaGosta] = useState('');
  const [entradaNaoGosta, setEntradaNaoGosta] = useState('');
  const [mensagemToast, setMensagemToast] = useState('');

  const animalSelecionado = animais.find((animal) => String(animal.id) === valores.idAnimal);
  const fotoAnimalSelecionado = useFotoAnimal(animalSelecionado?.urlFoto);

  const setCampo = (campo: keyof ValoresPerfilComportamental, valor: string) =>
    setValores((atual) => ({ ...atual, [campo]: valor }));

  const setSocializacao = (campo: keyof ValoresPerfilComportamental['socializacao'], item: Partial<ItemComportamento>) =>
    setValores((atual) => ({ ...atual, socializacao: { ...atual.socializacao, [campo]: { ...atual.socializacao[campo], ...item } } }));

  const setComportamentoGeral = (campo: keyof ValoresPerfilComportamental['comportamentoGeral'], valor: string) =>
    setValores((atual) => ({ ...atual, comportamentoGeral: { ...atual.comportamentoGeral, [campo]: valor } }));

  const adicionarItemLista = (campo: 'gostaDe' | 'naoGostaDe', valor: string, limpar: () => void) => {
    const valorTratado = valor.trim();
    if (!valorTratado) return;
    setValores((atual) => ({ ...atual, [campo]: atual[campo].includes(valorTratado) ? atual[campo] : [...atual[campo], valorTratado] }));
    limpar();
  };

  const removerItemLista = (campo: 'gostaDe' | 'naoGostaDe', item: string) =>
    setValores((atual) => ({ ...atual, [campo]: atual[campo].filter((entrada) => entrada !== item) }));

  const validar = () => {
    if (!valores.idAnimal) { setMensagemToast('Selecione um animal para vincular o perfil.'); return false; }
    if (!valores.personalidade.trim()) { setMensagemToast('Informe um resumo da personalidade do animal.'); return false; }
    return true;
  };

  const enviar = async () => { if (!validar()) return; await aoEnviar(valores); };

  const renderizarCardSocializacao = (chave: keyof ValoresPerfilComportamental['socializacao'], rotulo: string, icone: string) => {
    const item = valores.socializacao[chave];
    const meta = obterMetaStatus(item.status);
    return (
      <IonCol size="12" sizeMd="6">
        <IonCard color="surface" style={estiloCardSecao}>
          <IonCardContent>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <IonIcon icon={icone} style={{ fontSize: '24px', color: 'var(--color-primary)' }} />
              <strong>{rotulo}</strong>
            </div>
            <IonSelect label="Classificacao" labelPlacement="stacked" fill="outline" value={item.status} onIonChange={(evento) => setSocializacao(chave, { status: evento.detail.value })} style={{ ...estiloCampo, marginBottom: '12px' }}>
              {OPCOES_STATUS.map((opcao) => <IonSelectOption key={opcao.valor} value={opcao.valor}>{opcao.rotulo}</IonSelectOption>)}
            </IonSelect>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: meta.cor, display: 'inline-block' }} />
              <span style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem' }}>{meta.rotulo}</span>
            </div>
            <IonTextarea label="Descricao curta" labelPlacement="stacked" fill="outline" rows={3} placeholder="Resumo do comportamento observado" value={item.descricao} onIonInput={(evento) => setSocializacao(chave, { descricao: String(evento.detail.value ?? '') })} style={{ '--border-radius': '12px' } as React.CSSProperties} />
          </IonCardContent>
        </IonCard>
      </IonCol>
    );
  };

  return (
    <>
      <IonGrid style={{ maxWidth: '1100px', margin: '0 auto', paddingBottom: '100px' }} className="ion-padding">
        <IonRow>
          <IonCol size="12">
            <h2 className="ion-text-center" style={{ fontWeight: 700, margin: '16px 0 24px', fontSize: '1.5rem', color: 'var(--color-primary)' }}>{titulo}</h2>
          </IonCol>
        </IonRow>

        <IonRow>
          <IonCol size="12" sizeLg="4">
            <IonCard color="surface" style={estiloCardSecao}>
              <IonCardContent>
                <div style={{ minHeight: '260px', borderRadius: '18px', background: 'var(--color-surface-alt)', color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflow: 'hidden', border: '1px solid var(--color-divider)' }}>
                  {fotoAnimalSelecionado ? (
                    <IonImg src={fotoAnimalSelecionado} alt={`Foto de ${animalSelecionado?.nome ?? 'animal'}`} style={{ width: '100%', height: '170px', objectFit: 'cover', objectPosition: 'center', background: 'var(--color-surface-alt)' }} />
                  ) : (
                    <div style={{ height: '170px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px', color: 'var(--color-text-muted)' }}>
                      <IonIcon icon={imageOutline} style={{ fontSize: '42px' }} />
                      <span style={{ fontSize: '0.85rem' }}>Sem foto</span>
                    </div>
                  )}
                  <div style={{ padding: '16px', color: 'var(--color-text)' }}>
                    <h3 style={{ margin: '0 0 8px', fontWeight: 700 }}>{animalSelecionado?.nome ?? 'Animal'}</h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      <IonChip color="primary" outline style={{ margin: 0 }}>{formatarValorAnimal(animalSelecionado?.sexo)}</IonChip>
                      <IonChip color="primary" outline style={{ margin: 0 }}>{calcularIdadeAnimal(animalSelecionado?.dataNascimento)}</IonChip>
                      <IonChip color="primary" outline style={{ margin: 0 }}>{formatarValorAnimal(animalSelecionado?.porteAnimal)}</IonChip>
                    </div>
                  </div>
                </div>

                <IonSelect label="Animal *" labelPlacement="stacked" fill="outline" placeholder="Selecionar animal" value={valores.idAnimal} disabled={!!idAnimalFixo} onIonChange={(evento) => setCampo('idAnimal', evento.detail.value)} style={{ ...estiloCampo, marginTop: '18px' }}>
                  {animais.map((animal) => <IonSelectOption key={animal.id} value={String(animal.id)}>{animal.nome}</IonSelectOption>)}
                </IonSelect>

                <IonTextarea label="Personalidade do pet *" labelPlacement="stacked" fill="outline" rows={4} placeholder="Ex: carinhoso, curioso e um pouco timido no primeiro contato." value={valores.personalidade} onIonInput={(evento) => setCampo('personalidade', String(evento.detail.value ?? ''))} style={estiloCampo} />

                <IonCard color="surface-alt" style={{ borderRadius: '14px', boxShadow: 'none', margin: 0 }}>
                  <IonCardContent>
                    <strong style={{ display: 'block', marginBottom: '10px', color: 'var(--color-primary)' }}>Dica da ONG</strong>
                    <IonTextarea fill="outline" rows={5} placeholder="Ambiente ideal, rotina, adaptacoes ou cuidados emocionais." value={valores.dicaOng} onIonInput={(evento) => setCampo('dicaOng', String(evento.detail.value ?? ''))} style={{ '--border-radius': '12px' } as React.CSSProperties} />
                  </IonCardContent>
                </IonCard>
              </IonCardContent>
            </IonCard>
          </IonCol>

          <IonCol size="12" sizeLg="8">
            <IonCard color="surface" style={estiloCardSecao}>
              <IonCardContent>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                  <h3 style={{ margin: 0, fontWeight: 700, color: 'var(--color-primary)' }}>Mapa Comportamental</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {OPCOES_STATUS.map((opcao) => (
                      <span key={opcao.valor} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                        <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: opcao.cor }} />
                        {opcao.rotulo}
                      </span>
                    ))}
                  </div>
                </div>
              </IonCardContent>
            </IonCard>

            <h3 style={{ margin: '0 0 12px', fontWeight: 700, color: 'var(--color-text)' }}>Socializacao</h3>
            <IonGrid className="ion-no-padding">
              <IonRow>
                {renderizarCardSocializacao('pessoas', 'Pessoas', peopleOutline)}
                {renderizarCardSocializacao('criancas', 'Criancas', peopleOutline)}
                {renderizarCardSocializacao('caes', 'Outros caes', pawOutline)}
                {renderizarCardSocializacao('gatos', 'Gatos', pawOutline)}
              </IonRow>
            </IonGrid>

            <IonCard color="surface" style={estiloCardSecao}>
              <IonCardContent>
                <h3 style={{ margin: '0 0 16px', fontWeight: 700, color: 'var(--color-text)' }}>Comportamentos gerais</h3>
                <IonGrid className="ion-no-padding">
                  <IonRow>
                    <IonCol size="12" sizeMd="4">
                      <IonSelect label="Energia" labelPlacement="stacked" fill="outline" placeholder="Selecionar" value={valores.comportamentoGeral.energia} onIonChange={(evento) => setComportamentoGeral('energia', evento.detail.value)} style={estiloCampo}>
                        {OPCOES_ENERGIA.map((opcao) => <IonSelectOption key={opcao} value={opcao}>{opcao}</IonSelectOption>)}
                      </IonSelect>
                    </IonCol>
                    <IonCol size="12" sizeMd="4">
                      <IonSelect label="Latidos ou miados" labelPlacement="stacked" fill="outline" placeholder="Selecionar" value={valores.comportamentoGeral.vocalizacao} onIonChange={(evento) => setComportamentoGeral('vocalizacao', evento.detail.value)} style={estiloCampo}>
                        {OPCOES_VOCALIZACAO.map((opcao) => <IonSelectOption key={opcao} value={opcao}>{opcao}</IonSelectOption>)}
                      </IonSelect>
                    </IonCol>
                    <IonCol size="12" sizeMd="4">
                      <IonSelect label="Passeios" labelPlacement="stacked" fill="outline" placeholder="Selecionar" value={valores.comportamentoGeral.passeios} onIonChange={(evento) => setComportamentoGeral('passeios', evento.detail.value)} style={estiloCampo}>
                        {OPCOES_PASSEIO.map((opcao) => <IonSelectOption key={opcao} value={opcao}>{opcao}</IonSelectOption>)}
                      </IonSelect>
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
                      <IonItem lines="none" style={{ '--padding-start': '0' } as React.CSSProperties}>
                        <IonInput fill="outline" placeholder="Ex: brinquedos de corda" value={entradaGosta} onIonInput={(evento) => setEntradaGosta(String(evento.detail.value ?? ''))} style={{ '--border-radius': '12px' } as React.CSSProperties} />
                        <IonButton slot="end" fill="clear" onClick={() => adicionarItemLista('gostaDe', entradaGosta, () => setEntradaGosta(''))}>
                          <IonIcon icon={addOutline} slot="icon-only" />
                        </IonButton>
                      </IonItem>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
                        {valores.gostaDe.map((item) => (
                          <IonChip key={item} color="primary" style={{ margin: 0 }}>
                            <IonLabel>{item}</IonLabel>
                            <IonIcon icon={closeCircle} onClick={() => removerItemLista('gostaDe', item)} />
                          </IonChip>
                        ))}
                      </div>
                    </IonCardContent>
                  </IonCard>
                </IonCol>
                <IonCol size="12" sizeMd="6">
                  <IonCard color="surface" style={estiloCardSecao}>
                    <IonCardContent>
                      <strong style={{ display: 'block', marginBottom: '12px' }}>O que nao gosta</strong>
                      <IonItem lines="none" style={{ '--padding-start': '0' } as React.CSSProperties}>
                        <IonInput fill="outline" placeholder="Ex: barulhos altos" value={entradaNaoGosta} onIonInput={(evento) => setEntradaNaoGosta(String(evento.detail.value ?? ''))} style={{ '--border-radius': '12px' } as React.CSSProperties} />
                        <IonButton slot="end" fill="clear" onClick={() => adicionarItemLista('naoGostaDe', entradaNaoGosta, () => setEntradaNaoGosta(''))}>
                          <IonIcon icon={addOutline} slot="icon-only" />
                        </IonButton>
                      </IonItem>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
                        {valores.naoGostaDe.map((item) => (
                          <IonChip key={item} color="medium" style={{ margin: 0 }}>
                            <IonLabel>{item}</IonLabel>
                            <IonIcon icon={closeCircle} onClick={() => removerItemLista('naoGostaDe', item)} />
                          </IonChip>
                        ))}
                      </div>
                    </IonCardContent>
                  </IonCard>
                </IonCol>
              </IonRow>
            </IonGrid>
          </IonCol>
        </IonRow>

        <IonRow className="ion-justify-content-center ion-margin-top">
          <IonCol size="auto">
            <IonButton fill="outline" shape="round" color="medium" onClick={aoCancelar} style={{ minWidth: '120px' }}>Cancelar</IonButton>
          </IonCol>
          <IonCol size="auto">
            <IonButton shape="round" color="primary" onClick={enviar} disabled={enviando} style={{ minWidth: '120px' }}>
              {enviando ? <IonSpinner name="crescent" /> : textoBotaoEnvio}
            </IonButton>
          </IonCol>
        </IonRow>
      </IonGrid>

      <IonToast isOpen={!!mensagemToast} message={mensagemToast} duration={3000} color="warning" onDidDismiss={() => setMensagemToast('')} />
    </>
  );
};

export default FormularioPerfilComportamental;