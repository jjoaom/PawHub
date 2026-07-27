import React, { useState, useEffect, useRef } from 'react';
import {
  IonInput,
  IonButton,
  IonIcon,
  IonSelect,
  IonSelectOption,
  IonList,
  IonItem,
  IonLabel,
  IonChip,
  IonSpinner,
  IonToast,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonCardContent,
} from '@ionic/react';
import {
  addOutline,
  closeCircle,
  calendarOutline,
  checkmarkCircle,
  attachOutline,
  documentOutline,
  trashOutline,
} from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { api } from '../../utils/api';
import DatePickerModal from '../../components/DatePickerModal';
import { formatDateBR } from '../../utils/dateUtils';

const DOSAGEM_OPTIONS = ['PRIMEIRA', 'SEGUNDA', 'TERCEIRA', 'REFORCOANUAL'];

interface AnimalResponse {
  id: number;
  nome: string;
  especie: string;
  faseAnimal: string;
  status: string;
}

interface AnimalComFotoResponse {
  animal: AnimalResponse;
  urlFoto: string | null;
}

const CadastroVacina: React.FC = () => {
  const history = useHistory();
  const [animais, setAnimais] = useState<AnimalComFotoResponse[]>([]);
  const [animaisFiltrados, setAnimaisFiltrados] = useState<AnimalComFotoResponse[]>([]);
  const [animaisSelecionados, setAnimaisSelecionados] = useState<AnimalResponse[]>([]);
  const [searchAnimal, setSearchAnimal] = useState('');
  const [showAnimalDropdown, setShowAnimalDropdown] = useState(false);
  const [loadingAnimais, setLoadingAnimais] = useState(true);

  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [especie, setEspecie] = useState('');
  const [dosagem, setDosagem] = useState('');
  const [localAplicacao, setLocalAplicacao] = useState('');
  const [dataAplicacao, setDataAplicacao] = useState('');
  const [dataProxima, setDataProxima] = useState('');
  const [ciclos, setCiclos] = useState('');

  // ── ANEXOS ──
  const [arquivosSelecionados, setArquivosSelecionados] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeDateField, setActiveDateField] = useState<string | null>(null);

  const proximasDatas = React.useMemo(() => {
    if (!dataAplicacao || !dataProxima || !ciclos) return [];

    // Força interpretação local com T12:00:00 para evitar bug de fuso
    const inicio = new Date(dataAplicacao + 'T12:00:00');
    const proxima = new Date(dataProxima + 'T12:00:00');

    // Diferença em dias inteiros (sem frações)
    const diffDays = Math.round((proxima.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays <= 0) return [];

    const n = Math.min(parseInt(ciclos), 5);
    const datas = [];

    for (let i = 1; i <= n; i++) {
      const d = new Date(proxima.getTime()); // parte da data PRÓXIMA
      d.setDate(d.getDate() + diffDays * (i - 1)); // avança pelo intervalo
      datas.push(d.toLocaleDateString('pt-BR'));
    }

    return datas;
  }, [dataAplicacao, dataProxima, ciclos]);

  const [toastMsg, setToastMsg] = useState('');
  const [toastColor, setToastColor] = useState('success');
  const [submitting, setSubmitting] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api
      .get<AnimalComFotoResponse[]>('/animais')
      .then(({ data }) => {
        setAnimais(data);
        setAnimaisFiltrados(data);
      })
      .catch(() => setAnimais([]))
      .finally(() => setLoadingAnimais(false));
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowAnimalDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggleAnimal = (animal: AnimalResponse) => {
    setAnimaisSelecionados((prev) =>
      prev.find((a) => a.id === animal.id)
        ? prev.filter((a) => a.id !== animal.id)
        : [...prev, animal],
    );
  };

  const removeAnimal = (id: number) => {
    setAnimaisSelecionados((prev) => prev.filter((a) => a.id !== id));
  };

  const handleDateSelect = (field: string, value: string) => {
    const date = value.split('T')[0];
    if (field === 'dataAplicacao') setDataAplicacao(date);
    if (field === 'dataProxima') setDataProxima(date);
    setActiveDateField(null);
  };

  // ── handlers de arquivo ──
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const permitidos = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    const validos = files.filter((f) => permitidos.includes(f.type));
    if (validos.length !== files.length) {
      setToastMsg('Apenas PDF, JPEG, PNG e WEBP são permitidos.');
      setToastColor('warning');
    }
    setArquivosSelecionados((prev) => [...prev, ...validos]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removerArquivo = (index: number) => {
    setArquivosSelecionados((prev) => prev.filter((_, i) => i !== index));
  };

  const formValido =
    !!nome?.trim() &&
    !!dosagem &&
    !!localAplicacao?.trim() &&
    !!dataAplicacao &&
    animaisSelecionados.length > 0;

  const handleSubmit = async () => {
    if (!nome?.trim()) {
      setToastMsg('Informe o nome da vacina.');
      setToastColor('danger');
      return;
    }
    if (!dosagem) {
      setToastMsg('Selecione a dosagem.');
      setToastColor('danger');
      return;
    }
    if (!localAplicacao?.trim()) {
      setToastMsg('Informe o local da aplicação.');
      setToastColor('danger');
      return;
    }
    if (!dataAplicacao) {
      setToastMsg('Informe a data da aplicação.');
      setToastColor('danger');
      return;
    }
    if (animaisSelecionados.length === 0) {
      setToastMsg('Selecione pelo menos um animal.');
      setToastColor('danger');
      return;
    }

    setSubmitting(true);

    try {
      const body = {
        name: nome.trim(),
        description: descricao.trim() || null,
        species: especie.trim() || null,
        dosagem: dosagem,
        local_aplicacao: localAplicacao.trim(),
        data_aplicacao: dataAplicacao,
        data_inicial: null,
        data_proxima: dataProxima || null,
        ciclos: parseInt(ciclos) || 0,
        animaisIds: animaisSelecionados.map((a) => a.id),
      };

      // 1. cria vacina
      const { data: vacinaCriada } = await api.post('/vacinas', body);

      // 2. uploads (paralelo)
      if (arquivosSelecionados.length > 0) {
        await Promise.all(
          arquivosSelecionados.map((arquivo) => {
            const formData = new FormData();
            formData.append('arquivo', arquivo);

            return api.post(
              `/anexos/upload?entidade=vacina&entidadeId=${vacinaCriada.id}`,
              formData,
            );
          }),
        );
      }

      setToastMsg('Vacina cadastrada com sucesso!');
      setToastColor('success');

      // reset
      setNome('');
      setDescricao('');
      setEspecie('');
      setDosagem('');
      setLocalAplicacao('');
      setDataAplicacao('');
      setDataProxima('');
      setCiclos('');
      setAnimaisSelecionados([]);
      setArquivosSelecionados([]);
      history.push('/vacinas');
    } catch (err) {
      setToastMsg('Erro ao cadastrar vacina.');
      setToastColor('danger');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <IonGrid
        style={{ maxWidth: '860px', margin: '0 auto', paddingBottom: '100px' }}
        className="ion-padding"
        data-a11y-warning="color-contrast"
      >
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
              data-a11y-warning="color-contrast"
            >
              Cadastro de vacina
            </h2>
          </IonCol>
        </IonRow>

        <IonRow>
          <IonCol size="12">
            <div
              ref={dropdownRef}
              style={{ position: 'relative', marginBottom: '16px' }}
              data-a11y-warning="color-contrast"
            >
              <IonInput
                label="Vincular animais"
                labelPlacement="stacked"
                fill="outline"
                placeholder="Buscar animal por nome..."
                value={searchAnimal}
                onIonInput={(e) => setSearchAnimal(e.detail.value!)}
                onIonFocus={() => setShowAnimalDropdown(true)}
                style={{ '--border-radius': '12px' }}
                data-a11y-warning="color-contrast"
              >
                <IonButton fill="clear" slot="end">
                  <IonIcon icon={addOutline} />
                </IonButton>
              </IonInput>

              {animaisSelecionados.length > 0 && (
                <div
                  style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}
                  data-a11y-warning="color-contrast"
                >
                  {animaisSelecionados.map((a) => (
                    <IonChip
                      key={a.id}
                      color="primary"
                      style={{ borderRadius: '20px' }}
                      data-a11y-warning="color-contrast"
                    >
                      <IonLabel>{a.nome}</IonLabel>
                      <IonIcon icon={closeCircle} onClick={() => removeAnimal(a.id)} />
                    </IonChip>
                  ))}
                </div>
              )}

              {showAnimalDropdown && (
                <div
                  style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    background: 'var(--color-surface)',
                    borderRadius: '12px',
                    boxShadow: 'var(--shadow-lg)',
                    zIndex: 999,
                    maxHeight: '240px',
                    overflowY: 'auto',
                    marginTop: '4px',
                  }}
                  data-a11y-warning="color-contrast"
                >
                  {loadingAnimais ? (
                    <div className="ion-padding ion-text-center">
                      <IonSpinner name="crescent" />
                    </div>
                  ) : animaisFiltrados.length === 0 ? (
                    <div
                      className="ion-padding ion-text-center"
                      style={{ color: 'var(--color-text-muted)' }}
                      data-a11y-warning="color-contrast"
                    >
                      Nenhum animal encontrado
                    </div>
                  ) : (
                    <IonList
                      lines="full"
                      style={{ background: 'transparent' }}
                      data-a11y-warning="color-contrast"
                    >
                      {animaisFiltrados.map(({ animal, urlFoto }) => {
                        const selected = animaisSelecionados.find((a) => a.id === animal.id);
                        return (
                          <IonItem
                            key={animal.id}
                            button
                            onClick={() => toggleAnimal(animal)}
                            color={selected ? 'light' : 'surface'}
                          >
                            <IonLabel>
                              <h3 style={{ fontWeight: 600 }} data-a11y-warning="color-contrast">
                                {animal.nome}
                              </h3>
                              <p>
                                {animal.especie} · {animal.faseAnimal}
                              </p>
                            </IonLabel>
                            {selected && (
                              <IonIcon slot="end" icon={checkmarkCircle} color="primary" />
                            )}
                          </IonItem>
                        );
                      })}
                    </IonList>
                  )}
                </div>
              )}
            </div>
          </IonCol>

          <IonCol size="12" sizeMd="6">
            <IonInput
              label="Nome da vacina"
              labelPlacement="stacked"
              fill="outline"
              placeholder="Ex: Antirrábica"
              value={nome}
              onIonInput={(e) => setNome(e.detail.value!)}
              style={{ '--border-radius': '12px', marginBottom: '16px' }}
              data-a11y-warning="color-contrast"
            />
          </IonCol>

          <IonCol size="12" sizeMd="6">
            <IonSelect
              label="Dose"
              labelPlacement="stacked"
              fill="outline"
              placeholder="Selecionar"
              value={dosagem}
              onIonChange={(e) => setDosagem(e.detail.value)}
              style={{ '--border-radius': '12px', marginBottom: '16px' }}
              data-a11y-warning="color-contrast"
            >
              {DOSAGEM_OPTIONS.map((d) => (
                <IonSelectOption key={d} value={d}>
                  {d}
                </IonSelectOption>
              ))}
            </IonSelect>
          </IonCol>

          <IonCol size="12" sizeMd="6">
            <IonInput
              label="Data da aplicação"
              labelPlacement="stacked"
              fill="outline"
              readonly
              placeholder="dd/mm/aaaa"
              value={formatDateBR(dataAplicacao)}
              onClick={() => setActiveDateField('dataAplicacao')}
              style={{ '--border-radius': '12px', marginBottom: '16px', cursor: 'pointer' }}
              data-a11y-warning="color-contrast"
            >
              <IonIcon slot="end" icon={calendarOutline} color="primary" />
            </IonInput>
          </IonCol>

          <IonCol size="12" sizeMd="6">
            <IonInput
              label="Local da aplicação"
              labelPlacement="stacked"
              fill="outline"
              placeholder="Ex: Clínica VetCare"
              value={localAplicacao}
              onIonInput={(e) => setLocalAplicacao(e.detail.value!)}
              style={{ '--border-radius': '12px', marginBottom: '16px' }}
              data-a11y-warning="color-contrast"
            />
          </IonCol>

          <IonCol size="12">
            <IonInput
              label="Espécie"
              labelPlacement="stacked"
              fill="outline"
              placeholder="Ex: GATO, CÃO..."
              value={especie}
              onIonInput={(e) => setEspecie(e.detail.value!)}
              style={{ '--border-radius': '12px', marginBottom: '16px' }}
              data-a11y-warning="color-contrast"
            />
          </IonCol>

          <IonCol size="12">
            <IonInput
              label="Descrição"
              labelPlacement="stacked"
              fill="outline"
              placeholder="Observações sobre a vacina..."
              value={descricao}
              onIonInput={(e) => setDescricao(e.detail.value!)}
              style={{ '--border-radius': '12px', marginBottom: '16px' }}
              data-a11y-warning="color-contrast"
            />
          </IonCol>
        </IonRow>

        {/* ── RECORRÊNCIA ── */}
        <IonRow>
          <IonCol size="12">
            <IonCard
              color="surface-alt"
              style={{
                borderRadius: '16px',
                margin: '16px 0',
                boxShadow: 'none',
                border: '1px solid var(--color-divider)',
              }}
              data-a11y-warning="color-contrast"
            >
              <IonCardContent>
                <h3
                  className="ion-text-center"
                  style={{ fontWeight: 700, margin: '0 0 16px', color: 'var(--color-text)' }}
                  data-a11y-warning="color-contrast"
                >
                  Configurar recorrência
                </h3>
                <IonGrid className="ion-no-padding">
                  <IonRow>
                    <IonCol size="12" sizeMd="6">
                      <IonInput
                        label="Próxima dose"
                        labelPlacement="stacked"
                        fill="outline"
                        readonly
                        placeholder="dd/mm/aaaa"
                        value={formatDateBR(dataProxima)}
                        onClick={() => setActiveDateField('dataProxima')}
                        style={{
                          '--border-radius': '12px',
                          marginBottom: '12px',
                          cursor: 'pointer',
                        }}
                        data-a11y-warning="color-contrast"
                      >
                        <IonIcon slot="end" icon={calendarOutline} color="primary" />
                      </IonInput>
                    </IonCol>
                    <IonCol size="12" sizeMd="6">
                      <IonInput
                        label="Quantos ciclos?"
                        labelPlacement="stacked"
                        fill="outline"
                        type="number"
                        placeholder="Ex: 3"
                        value={ciclos}
                        onIonInput={(e) => setCiclos(e.detail.value!)}
                        style={{ '--border-radius': '12px', marginBottom: '12px' }}
                        data-a11y-warning="color-contrast"
                      />
                    </IonCol>
                  </IonRow>
                </IonGrid>

                {proximasDatas.length > 0 && (
                  <div
                    style={{
                      marginTop: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                    data-a11y-warning="color-contrast"
                  >
                    {proximasDatas.map((data, i) => (
                      <div
                        key={i}
                        style={{
                          background: 'var(--color-primary)',
                          color: 'var(--ion-color-primary-contrast)',
                          padding: '8px 16px',
                          borderRadius: '8px',
                          fontSize: '0.85rem',
                          fontWeight: 500,
                        }}
                        data-a11y-warning="color-contrast"
                      >
                        Dose {String(i + 1).padStart(2, '0')}: {data}
                      </div>
                    ))}
                  </div>
                )}
              </IonCardContent>
            </IonCard>
          </IonCol>
        </IonRow>

        {/* ── ANEXOS ── */}
        <IonRow>
          <IonCol size="12">
            <IonCard
              color="surface-alt"
              style={{
                borderRadius: '16px',
                margin: '0 0 16px',
                boxShadow: 'none',
                border: '1px solid var(--color-divider)',
              }}
              data-a11y-warning="color-contrast"
            >
              <IonCardContent>
                <h3
                  style={{ fontWeight: 700, margin: '0 0 16px', color: 'var(--color-text)' }}
                  data-a11y-warning="color-contrast"
                >
                  Comprovantes
                </h3>

                {/* input file oculto */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp"
                  multiple
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                  aria-label="input element"
                  id="input-g113zio2u"
                  data-a11y-warning="color-contrast"
                />

                <IonButton
                  fill="outline"
                  color="primary"
                  shape="round"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <IonIcon slot="start" icon={attachOutline} />
                  Anexar arquivo
                </IonButton>

                {/* Lista dos arquivos selecionados */}
                {arquivosSelecionados.length > 0 && (
                  <div
                    style={{
                      marginTop: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                    data-a11y-warning="color-contrast"
                  >
                    {arquivosSelecionados.map((file, index) => (
                      <div
                        key={index}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '10px 14px',
                          borderRadius: '10px',
                          background: 'var(--color-surface)',
                          border: '1px solid var(--color-divider)',
                        }}
                        data-a11y-warning="color-contrast"
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            overflow: 'hidden',
                          }}
                          data-a11y-warning="color-contrast"
                        >
                          <IonIcon
                            icon={documentOutline}
                            color="primary"
                            style={{ fontSize: '20px', flexShrink: 0 }}
                            data-a11y-warning="color-contrast"
                          />
                          <span
                            style={{
                              fontSize: '0.875rem',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                            data-a11y-warning="color-contrast"
                          >
                            {file.name}
                          </span>
                        </div>
                        <IonButton
                          fill="clear"
                          color="danger"
                          size="small"
                          onClick={() => removerArquivo(index)}
                          style={{ flexShrink: 0 }}
                          data-a11y-warning="color-contrast"
                        >
                          <IonIcon slot="icon-only" icon={closeCircle} />
                        </IonButton>
                      </div>
                    ))}
                  </div>
                )}

                <p
                  style={{
                    margin: '12px 0 0',
                    fontSize: '0.78rem',
                    color: 'var(--color-text-muted)',
                  }}
                  data-a11y-warning="color-contrast"
                >
                  Formatos aceitos: PDF, JPEG, PNG, WEBP · Máx. 10 MB por arquivo
                </p>
              </IonCardContent>
            </IonCard>
          </IonCol>
        </IonRow>

        {/* ── ACTIONS ── */}
        <IonRow className="ion-justify-content-center ion-margin-top">
          <IonCol size="auto">
            <IonButton
              fill="outline"
              shape="round"
              color="medium"
              onClick={() => window.history.back()}
              style={{ minWidth: '120px' }}
              data-a11y-warning="color-contrast"
            >
              Cancelar
            </IonButton>
          </IonCol>
          <IonCol size="auto">
            <IonButton
              shape="round"
              color="primary"
              onClick={handleSubmit}
              disabled={!formValido || submitting}
              style={{ minWidth: '120px' }}
              data-a11y-warning="color-contrast"
            >
              {submitting ? <IonSpinner name="crescent" /> : 'Cadastrar'}
            </IonButton>
          </IonCol>
        </IonRow>
      </IonGrid>
      <DatePickerModal
        isOpen={activeDateField !== null}
        onClose={() => setActiveDateField(null)}
        onSelect={(value) => handleDateSelect(activeDateField!, value)}
      />
      <IonToast
        isOpen={!!toastMsg}
        message={toastMsg}
        duration={3000}
        color={toastColor}
        onDidDismiss={() => setToastMsg('')}
      />
    </>
  );
};

export default CadastroVacina;