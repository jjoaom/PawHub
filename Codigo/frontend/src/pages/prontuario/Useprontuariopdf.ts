import { jsPDF } from 'jspdf';
import { api } from '../../utils/api';

const logo = '/logos/logo-title-light.png';

export interface AnimalResponse {
  id: number;
  nome: string;
  dataNascimento: string;
  sexo: string;
  especie: string;
  faseAnimal: string;
  porteAnimal: string;
  status: string;
  cor: string;
  peso: number;
  observacao: string;
  urlFoto?: string;
}

const C = {
  primary:     [7, 94, 165]   as [number, number, number],
  primaryDark: [6, 75, 132]   as [number, number, number],
  cyan:        [56, 178, 217] as [number, number, number],
  light:       [235, 239, 243] as [number, number, number],
  cardBg:      [248, 250, 252] as [number, number, number],
  white:       [255, 255, 255] as [number, number, number],
  text:        [31, 41, 51]   as [number, number, number],
  muted:       [128, 140, 150] as [number, number, number],
  divider:     [224, 229, 235] as [number, number, number],
  success:     [34, 164, 90]  as [number, number, number],
  warning:     [217, 142, 10] as [number, number, number],
  danger:      [214, 58, 52]  as [number, number, number],
  neutral:     [128, 140, 150] as [number, number, number],
};

const MARGIN = 14;
const HEADER_H = 26;
const FOOTER_H = 11;
const PHOTO_W = 48;
const CARD_PAD = 6;
const COL_GAP = 6;
const ROW_H = 13;
const DIV_GAP = 2;
const SECTION_GAP = 4;

// ─── Helpers ─────────────────────────────────────────────────────────────────
const fmt = (d?: string) => {
  if (!d) return '—';
  try { return new Date(d + 'T12:00:00').toLocaleDateString('pt-BR'); } catch { return d; }
};

const drawDivider = (doc: jsPDF, x: number, y: number, w: number) => {
  doc.setDrawColor(...C.divider); doc.setLineWidth(0.25); doc.line(x, y, x + w, y);
};

const drawCard = (
  doc: jsPDF, x: number, y: number, w: number, h: number,
  fill: [number, number, number] = C.cardBg,
  border: [number, number, number] = C.divider,
  radius = 3,
) => {
  doc.setFillColor(200, 212, 224);
  doc.setGState(doc.GState({ opacity: 0.35 }));
  doc.roundedRect(x + 0.5, y + 0.6, w, h, radius, radius, 'F');
  doc.setGState(doc.GState({ opacity: 1 }));
  doc.setFillColor(...fill); doc.roundedRect(x, y, w, h, radius, radius, 'F');
  doc.setDrawColor(...border); doc.setLineWidth(0.2); doc.roundedRect(x, y, w, h, radius, radius, 'S');
};

const drawAnimalName = (doc: jsPDF, nome: string, x: number, y: number, maxW: number) => {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(...C.primary);
  const lines = doc.splitTextToSize(nome, maxW);
  doc.text(lines, x, y);
  return lines.length;
};

const drawInfoBox = (
  doc: jsPDF, label: string, value: string,
  x: number, y: number, w: number,
) => {
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(x, y, w, 16, 3, 3, 'F');
  doc.setDrawColor(...C.divider);
  doc.setLineWidth(0.15);
  doc.roundedRect(x, y, w, 16, 3, 3, 'S');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(6.5); doc.setTextColor(...C.muted);
  doc.text(label.toUpperCase(), x + 4, y + 5);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...C.text);
  doc.text(value || '—', x + 4, y + 12.5);
};

const drawBadge = (doc: jsPDF, text: string, x: number, y: number) => {
  const lower = text?.toLowerCase() ?? '';
  let color: [number, number, number] = C.neutral;
  let bg: [number, number, number];
  if (['ativo', 'disponivel', 'disponível'].includes(lower)) { color = C.success; bg = [236, 252, 243] as [number, number, number]; }
  else if (lower === 'adotado') { color = C.warning; bg = [255, 248, 230] as [number, number, number]; }
  else if (['inativo', 'obito', 'óbito'].includes(lower)) { color = C.danger; bg = [255, 240, 240] as [number, number, number]; }
  else { bg = [240, 242, 245] as [number, number, number]; }
  doc.setFont('helvetica', 'bold'); doc.setFontSize(8);
  const bw = doc.getTextWidth(text) + 14, bh = 8;
  doc.setFillColor(...bg); doc.roundedRect(x, y + 4, bw, bh, 4, 4, 'F');
  doc.setDrawColor(...color); doc.setLineWidth(0.4); doc.roundedRect(x, y + 4, bw, bh, 4, 4, 'S');
  doc.setTextColor(...color); doc.text(text, x + 7, y + 9.5);
};

const drawSectionTitle = (doc: jsPDF, title: string, y: number): number => {
  const W = doc.internal.pageSize.getWidth();
  const H = 9;
  doc.setFillColor(...C.primary); doc.roundedRect(MARGIN, y, W - MARGIN * 2, H, 2, 2, 'F');
  doc.setFillColor(...C.cyan); doc.roundedRect(MARGIN, y, 3, H, 2, 0, 'F');
  doc.setFillColor(...C.cyan); doc.rect(MARGIN, y + H - 1.5, W - MARGIN * 2, 1.5, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(...C.white);
  doc.text(title.toUpperCase(), MARGIN + 8, y + 6.2);
  return y + H + SECTION_GAP;
};

const drawEmptyState = (doc: jsPDF, msg: string, y: number): number => {
  const W = doc.internal.pageSize.getWidth();
  drawCard(doc, MARGIN, y, W - MARGIN * 2, 12);
  doc.setFont('helvetica', 'italic'); doc.setFontSize(9); doc.setTextColor(...C.muted);
  doc.text(msg, W / 2, y + 7.5, { align: 'center' });
  return y + 12 + SECTION_GAP;
};

const drawTableRow = (
  doc: jsPDF, cols: string[], widths: number[],
  x: number, y: number, isHeader: boolean, isEven: boolean,
): number => {
  const rowH = isHeader ? 9 : 8;
  const totalW = widths.reduce((a, b) => a + b, 0);
  const padL = 4;
  if (isHeader) {
    doc.setFillColor(...C.primaryDark);
    doc.roundedRect(x, y, totalW, rowH, 3, 3, 'F');
    doc.setFillColor(...C.cyan);
    doc.roundedRect(x, y + rowH - 1, totalW, 1, 0, 0, 'F');
  } else {
    doc.setFillColor(...(isEven ? [248, 250, 252] as [number, number, number] : C.white));
    doc.rect(x, y, totalW, rowH, 'F');
  }
  doc.setFont('helvetica', isHeader ? 'bold' : 'normal');
  doc.setFontSize(isHeader ? 7.5 : 8);
  doc.setTextColor(...(isHeader ? C.white : C.text));
  let cx = x + padL;
  cols.forEach((col, i) => { doc.text(String(col ?? '—'), cx, y + rowH - 2.5); cx += widths[i]; });
  if (!isHeader) {
    doc.setDrawColor(...C.divider); doc.setLineWidth(0.1);
    doc.line(x + padL, y + rowH, x + totalW - padL, y + rowH);
  }
  return y + rowH;
};

const checkPage = (
  doc: jsPDF, y: number, needed: number,
  animal: AnimalResponse, pc: { n: number },
): number => {
  const H = doc.internal.pageSize.getHeight();
  if (y + needed > H - FOOTER_H - 6) {
    drawFooter(doc);
    doc.addPage();
    pc.n++;
    drawHeader(doc, animal, pc.n);
    drawFooter(doc);
    return HEADER_H + 5;
  }
  return y;
};

async function urlToBase64(url: string): Promise<string> {
  const { data: blob } = await api.get(url, { responseType: 'blob' });
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

const drawHeader = (doc: jsPDF, animal: AnimalResponse, page: number) => {
  const W = doc.internal.pageSize.getWidth();

  doc.setFillColor(...C.primary); doc.rect(0, 0, W, HEADER_H, 'F');

  doc.setFillColor(255, 255, 255);
  doc.setGState(doc.GState({ opacity: 0.06 }));
  doc.circle(W - 10, 7, 22, 'F');
  doc.setGState(doc.GState({ opacity: 1 }));

  try { doc.addImage(logo, 'PNG', MARGIN, 4, 36, 11, undefined, 'FAST'); } catch {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...C.white);
    doc.text('resgatocão', MARGIN, 13);
  }

  doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...C.white);
  doc.text('PRONTUARIO DIGITAL', W / 2, 9, { align: 'center' });

  doc.setFont('helvetica', 'italic'); doc.setFontSize(6); doc.setTextColor(180, 215, 240);
  doc.text('Instituto Resgatocao', W / 2, 13.5, { align: 'center' });

  doc.setDrawColor(255, 255, 255);
  doc.setGState(doc.GState({ opacity: 0.2 }));
  doc.setLineWidth(0.3);
  doc.line(MARGIN, 15.5, W - MARGIN, 15.5);
  doc.setGState(doc.GState({ opacity: 1 }));

  doc.setFont('helvetica', 'normal'); doc.setFontSize(6); doc.setTextColor(180, 215, 240);
  doc.text(`${new Date().toLocaleDateString('pt-BR')}  |  Pag. ${page}`, W / 2, 20, { align: 'center' });
};

const drawFooter = (doc: jsPDF) => {
  const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight();
  doc.setFillColor(...C.cardBg); doc.rect(0, H - FOOTER_H, W, FOOTER_H, 'F');
  doc.setFillColor(...C.cyan); doc.rect(0, H - FOOTER_H, W, 0.8, 'F');
  doc.setFont('helvetica', 'italic'); doc.setFontSize(6.5); doc.setTextColor(...C.muted);
  doc.text(
    'Documento gerado automaticamente · Instituto Resgatocão · Não substitui prescrição veterinária',
    W / 2, H - 4.5, { align: 'center' },
  );
};

const formatarValor = (valor?: string): string => {
  if (!valor) return '—';
  return valor.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
};

// ─── CARD IDENTIFICAÇÃO ───────────────────────────────────────────────────────
const drawIdentificacao = (
  doc: jsPDF, animal: AnimalResponse, fotoDataUrl: string | undefined, yStart: number,
): number => {
  const W = doc.internal.pageSize.getWidth();
  const cardX = MARGIN;
  const cardW = W - MARGIN * 2;
  const fieldsX = cardX + CARD_PAD + PHOTO_W + 8;
  const fieldsW = cardX + cardW - fieldsX - CARD_PAD;

  const photoX = cardX + CARD_PAD;
  const photoY = yStart + CARD_PAD;

  let rightY = yStart + CARD_PAD + 2;

  const nameLines = doc.splitTextToSize(animal.nome, fieldsW).length;
  const nameH = nameLines * 5.5;
  rightY += 6;

  const subtitleH = 5;
  const badgeSectionH = 16;
  const infoRowH = 18;
  const infoRows = 2;
  let infoSectionH = infoRowH * infoRows;
  if (infoRows > 1) infoSectionH += 2;

  let obsH = 0;
  if (animal.observacao) {
    obsH = 8 + doc.splitTextToSize(animal.observacao, fieldsW).length * 4.2;
  }

  const rightContentH = 6 + nameH + 3 + subtitleH + badgeSectionH + infoSectionH + obsH;
  const cardH = Math.max(CARD_PAD * 2 + PHOTO_W, CARD_PAD + rightContentH + CARD_PAD);

  drawCard(doc, cardX, yStart, cardW, cardH, C.cardBg, C.divider, 4);

  // Photo shadow
  doc.setFillColor(200, 212, 224);
  doc.setGState(doc.GState({ opacity: 0.35 }));
  doc.roundedRect(photoX + 0.5, photoY + 0.6, PHOTO_W, PHOTO_W, 6, 6, 'F');
  doc.setGState(doc.GState({ opacity: 1 }));
  doc.setFillColor(238, 242, 246);
  doc.roundedRect(photoX, photoY, PHOTO_W, PHOTO_W, 6, 6, 'F');

  if (fotoDataUrl) {
    try {
      const tipo = fotoDataUrl.startsWith('data:image/png') ? 'PNG'
        : fotoDataUrl.startsWith('data:image/webp') ? 'WEBP' : 'JPEG';
      doc.addImage(fotoDataUrl, tipo, photoX, photoY, PHOTO_W, PHOTO_W, undefined, 'FAST');
    } catch {
      drawPhotoPlaceholder(doc, photoX, photoY, PHOTO_W, PHOTO_W);
    }
  } else {
    drawPhotoPlaceholder(doc, photoX, photoY, PHOTO_W, PHOTO_W);
  }

  // Name
  drawAnimalName(doc, animal.nome, fieldsX, rightY, fieldsW);

  // Species subtitle
  rightY += nameH + 3;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...C.muted);
  const especieLabel = animal.especie ? formatarValor(animal.especie) : '—';
  doc.text(especieLabel, fieldsX, rightY);

  // Badge
  rightY += subtitleH + badgeSectionH - 3;
  const badgeText = formatarValor(animal.status) || 'Sem status';
  drawBadge(doc, badgeText, fieldsX, rightY - 8);

  // Info boxes grid
  rightY += 10;
  const infoBoxW = (fieldsW - 4) / 3;

  const row1 = [
    { label: 'Porte', value: formatarValor(animal.porteAnimal) },
    { label: 'Sexo', value: formatarValor(animal.sexo) },
    { label: 'Peso', value: animal.peso != null ? `${animal.peso} kg` : '—' },
  ];
  row1.forEach((item, i) => {
    drawInfoBox(doc, item.label, item.value, fieldsX + i * (infoBoxW + 2), rightY, infoBoxW);
  });

  const row2 = [
    { label: 'Nascimento', value: fmt(animal.dataNascimento) },
    { label: 'Fase', value: formatarValor(animal.faseAnimal) },
    { label: 'Cor', value: animal.cor || '—' },
  ];
  row2.forEach((item, i) => {
    drawInfoBox(doc, item.label, item.value, fieldsX + i * (infoBoxW + 2), rightY + infoRowH + 2, infoBoxW);
  });

  // Observation
  if (animal.observacao) {
    const obsY = rightY + infoRowH * 2 + 6;
    doc.setFillColor(254, 245, 235);
    doc.roundedRect(fieldsX, obsY, fieldsW, obsH - 2, 3, 3, 'F');
    doc.setDrawColor(...C.warning);
    doc.setLineWidth(0.15);
    doc.roundedRect(fieldsX, obsY, fieldsW, obsH - 2, 3, 3, 'S');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(6.5); doc.setTextColor(...C.warning);
    doc.text('OBSERVAÇÃO', fieldsX + 4, obsY + 4);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...C.text);
    doc.text(doc.splitTextToSize(animal.observacao, fieldsW - 8), fieldsX + 4, obsY + 9.5);
  }

  return yStart + cardH + SECTION_GAP + 2;
};

const drawPhotoPlaceholder = (doc: jsPDF, x: number, y: number, w: number, h: number) => {
  const cx = x + w / 2, cy = y + h / 2 - 3;
  doc.setFillColor(...C.primary);
  doc.ellipse(cx, cy, 6.5, 4.5, 'F');
  ([[-10, 6.5], [-3.5, 11], [3.5, 11], [10, 6.5]] as [number, number][])
    .forEach(([dx, dy]) => doc.ellipse(cx + dx, cy + dy, 3, 3, 'F'));
  doc.setFont('helvetica', 'normal'); doc.setFontSize(6.5); doc.setTextColor(...C.muted);
  doc.text('Sem foto', cx, y + h - 5, { align: 'center' });
};

// ─── SEÇÃO PERFIL COMPORTAMENTAL (resumo) ─────────────────────────────────────
const drawPerfilComportamental = (
  doc: jsPDF, perfil: any, animal: AnimalResponse, y: number, pc: { n: number },
): number => {
  if (!perfil) return y;
  const W = doc.internal.pageSize.getWidth();
  const cardW = W - MARGIN * 2;

  const statusLabel = (s: string) => ({ BOM: 'Bom', NEUTRO: 'Neutro', RUIM: 'Ruim' }[s] ?? s);
  const statusColor = (s: string): [number, number, number] =>
    s === 'BOM' ? C.success : s === 'NEUTRO' ? C.warning : C.danger;

  y = checkPage(doc, y, 18, animal, pc);
  drawCard(doc, MARGIN, y, cardW, 16);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(6.5); doc.setTextColor(...C.muted);
  doc.text('PERSONALIDADE', MARGIN + 4, y + 4.5);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...C.text);
  doc.text(doc.splitTextToSize(perfil.personalidade ?? '—', cardW - 8), MARGIN + 4, y + 10.5);
  y += 16 + SECTION_GAP;

  y = checkPage(doc, y, 24, animal, pc);
  const soc = perfil.socializacao ?? {};
  const socItems = [
    ['Pessoas', soc.pessoas], ['Crianças', soc.criancas],
    ['Cães', soc.caes], ['Gatos', soc.gatos],
  ];
  const colW = cardW / 4;
  drawCard(doc, MARGIN, y, cardW, 22);
  socItems.forEach(([label, val], i) => {
    const sx = MARGIN + i * colW + 4;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(6.5); doc.setTextColor(...C.muted);
    doc.text(String(label).toUpperCase(), sx, y + 4.5);
    if (val) {
      const sc = statusColor(val.status);
      const bg: [number, number, number] =
        val.status === 'BOM' ? [236, 252, 243] as [number, number, number] :
        val.status === 'NEUTRO' ? [255, 248, 230] as [number, number, number] :
        [255, 240, 240] as [number, number, number];
      const sl = statusLabel(val.status);
      const sw = doc.getTextWidth(sl) + 6;
      doc.setFillColor(...bg);
      doc.roundedRect(sx, y + 6.5, Math.min(sw, colW - 8), 5.5, 1.5, 1.5, 'F');
      doc.setDrawColor(...sc); doc.setLineWidth(0.3);
      doc.roundedRect(sx, y + 6.5, Math.min(sw, colW - 8), 5.5, 1.5, 1.5, 'S');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(7); doc.setTextColor(...sc);
      doc.text(sl, sx + 2.5, y + 10.4);
      if (val.descricao) {
        doc.setFont('helvetica', 'normal'); doc.setFontSize(6.5); doc.setTextColor(...C.text);
        doc.text(doc.splitTextToSize(val.descricao, colW - 9), sx, y + 17.5);
      }
    }
  });
  y += 22 + SECTION_GAP;

  if (perfil.dicaOng) {
    y = checkPage(doc, y, 14, animal, pc);
    drawCard(doc, MARGIN, y, cardW, 12, [255, 247, 230], C.warning);
    doc.setFillColor(...C.primary);
    doc.roundedRect(MARGIN, y, 2.5, 12, 1, 0, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(6.5); doc.setTextColor(...C.warning);
    doc.text('DICA DA ONG', MARGIN + 5, y + 4.3);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...C.text);
    doc.text(doc.splitTextToSize(perfil.dicaOng, cardW - 10), MARGIN + 5, y + 9.2);
    y += 12 + SECTION_GAP;
  }

  if (perfil.gostaDe?.length || perfil.naoGostaDe?.length) {
    y = checkPage(doc, y, 14, animal, pc);
    const halfW = (cardW - 4) / 2;
    let maxH = 14;
    (['gostaDe', 'naoGostaDe'] as const).forEach((key, idx) => {
      const items: string[] = perfil[key] ?? [];
      const bx = MARGIN + idx * (halfW + 4);
      const color: [number, number, number] = idx === 0 ? C.success : C.danger;
      const bg: [number, number, number] = idx === 0 ? [236, 252, 243] as [number, number, number] : [255, 240, 240] as [number, number, number];
      const label = idx === 0 ? 'Gosta de' : 'Não gosta de';

      let tagH = 6;
      if (items.length) {
        items.forEach(item => {
          const tw = doc.getTextWidth(item) + 10;
          const cols = Math.floor((halfW - 8) / tw);
          const rows = Math.ceil(items.length / Math.max(cols, 1));
          tagH = 6 + rows * (tagH + 3);
        });
      } else {
        tagH = 12;
      }
      const h = Math.max(14, 8 + tagH);
      maxH = Math.max(maxH, h);
      drawCard(doc, bx, y, halfW, h, C.cardBg, color);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(6.5); doc.setTextColor(...color);
      doc.text(label.toUpperCase(), bx + 4, y + 4.3);

      if (items.length) {
        let tagX = bx + 4, tagY = y + 8;
        items.forEach(item => {
          const tw = doc.getTextWidth(item) + 10;
          if (tagX + tw > bx + halfW - 4) { tagX = bx + 4; tagY += 6.5; }
          doc.setFillColor(...bg);
          doc.roundedRect(tagX, tagY, tw, 5.5, 2.5, 2.5, 'F');
          doc.setDrawColor(...color); doc.setLineWidth(0.3);
          doc.roundedRect(tagX, tagY, tw, 5.5, 2.5, 2.5, 'S');
          doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(...color);
          doc.text(item, tagX + 5, tagY + 3.9);
          tagX += tw + 3;
        });
      } else {
        doc.setFont('helvetica', 'italic'); doc.setFontSize(7); doc.setTextColor(...C.muted);
        doc.text('Nenhum item registrado', bx + 4, y + 9.5);
      }
    });
    y += maxH + SECTION_GAP;
  }

  return y;
};

// ─── FUNÇÃO PRINCIPAL ─────────────────────────────────────────────────────────
export const gerarProntuarioPDF = async (animal: AnimalResponse): Promise<void> => {
  let fotoDataUrl: string | undefined;
  try {
    if (animal.urlFoto) fotoDataUrl = await urlToBase64(animal.urlFoto);
  } catch { /* sem foto */ }

  const [vacinasRes, medicamentosRes, procedimentosRes, consultasAllRes, perfilRes] =
    await Promise.allSettled([
      api.get(`/vacinas/animal/${animal.id}`).then(r => r.data),
      api.get(`/medicamentos/animal/${animal.id}`).then(r => r.data),
      api.get(`/procedimentos/animal/${animal.id}`).then(r => r.data),
      api.get('/consultas').then(r => r.data),
      api.get(`/perfis-comportamentais/animal/${animal.id}`).then(r => r.data),
    ]);

  const vacinas = vacinasRes.status === 'fulfilled' ? vacinasRes.value : [];
  const medicamentos = medicamentosRes.status === 'fulfilled' ? medicamentosRes.value : [];
  const procedimentos = procedimentosRes.status === 'fulfilled' ? procedimentosRes.value : [];
  const consultasAll = consultasAllRes.status === 'fulfilled' ? consultasAllRes.value : [];
  const perfil = perfilRes.status === 'fulfilled' ? perfilRes.value : null;

  const consultas = (consultasAll as any[]).filter(c => c.animalId === animal.id);

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pc = { n: 1 };

  drawHeader(doc, animal, pc.n);
  drawFooter(doc);

  let y = HEADER_H + 5;

  y = drawSectionTitle(doc, 'Identificação do Animal', y);
  y = drawIdentificacao(doc, animal, fotoDataUrl, y);

  if (perfil) {
    y = checkPage(doc, y, 26, animal, pc);
    y = drawSectionTitle(doc, 'Perfil Comportamental', y);
    y = drawPerfilComportamental(doc, perfil, animal, y, pc);
  }

  y = checkPage(doc, y, 30, animal, pc);
  y = drawSectionTitle(doc, `Vacinas (${vacinas.length})`, y);
  if (!vacinas.length) {
    y = drawEmptyState(doc, 'Nenhuma vacina registrada para este animal.', y);
  } else {
    const cols = ['Vacina', 'Dosagem', 'Local', 'Aplicação', 'Próxima'];
    const widths = [50, 28, 38, 30, 30];
    let ry = drawTableRow(doc, cols, widths, MARGIN, y, true, false);
    vacinas.forEach((v: any, i: number) => {
      ry = checkPage(doc, ry, 9, animal, pc);
      ry = drawTableRow(doc,
        [v.name, v.dosagem, v.local_aplicacao ?? '—', fmt(v.data_aplicacao), fmt(v.data_proxima)],
        widths, MARGIN, ry, false, i % 2 === 0,
      );
    });
    y = ry + 6;
  }

  y = checkPage(doc, y, 30, animal, pc);
  y = drawSectionTitle(doc, `Medicamentos (${medicamentos.length})`, y);
  if (!medicamentos.length) {
    y = drawEmptyState(doc, 'Nenhum medicamento registrado para este animal.', y);
  } else {
    const cols = ['Medicamento', 'Dose', 'Forma', 'Início', 'Fim'];
    const widths = [50, 28, 34, 28, 28];
    let ry = drawTableRow(doc, cols, widths, MARGIN, y, true, false);
    medicamentos.forEach((m: any, i: number) => {
      ry = checkPage(doc, ry, 9, animal, pc);
      ry = drawTableRow(doc,
        [m.nome, m.dose, m.formaFarmaceutica ?? '—', fmt(m.dataInicial), fmt(m.dataFinal)],
        widths, MARGIN, ry, false, i % 2 === 0,
      );
    });
    y = ry + 6;
  }

  y = checkPage(doc, y, 30, animal, pc);
  y = drawSectionTitle(doc, `Procedimentos (${procedimentos.length})`, y);
  if (!procedimentos.length) {
    y = drawEmptyState(doc, 'Nenhum procedimento registrado para este animal.', y);
  } else {
    const cols = ['Descrição', 'Data', 'Horário', 'Local', 'Retorno'];
    const widths = [52, 24, 22, 40, 24];
    let ry = drawTableRow(doc, cols, widths, MARGIN, y, true, false);
    procedimentos.forEach((p: any, i: number) => {
      ry = checkPage(doc, ry, 9, animal, pc);
      ry = drawTableRow(doc,
        [p.descricao, fmt(p.dataProcedimento), p.horario ?? '—', p.localProcedimento, fmt(p.dataRetorno)],
        widths, MARGIN, ry, false, i % 2 === 0,
      );
    });
    y = ry + 6;
  }

  y = checkPage(doc, y, 30, animal, pc);
  y = drawSectionTitle(doc, `Consultas (${consultas.length})`, y);
  if (!consultas.length) {
    y = drawEmptyState(doc, 'Nenhuma consulta registrada para este animal.', y);
  } else {
    const cols = ['Data', 'Horário', 'Veterinário', 'Responsável'];
    const widths = [28, 24, 60, 54];
    let ry = drawTableRow(doc, cols, widths, MARGIN, y, true, false);
    consultas.forEach((c: any, i: number) => {
      ry = checkPage(doc, ry, 9, animal, pc);
      ry = drawTableRow(doc,
        [fmt(c.dataConsulta), c.horarioConsulta ?? '—', c.nomeVeterinario, c.nomeResponsavel],
        widths, MARGIN, ry, false, i % 2 === 0,
      );
    });
    y = ry + 6;
  }

  const W = doc.internal.pageSize.getWidth();
  drawDivider(doc, MARGIN, y, W - MARGIN * 2);
  y += 5;
  doc.setFont('helvetica', 'italic'); doc.setFontSize(7); doc.setTextColor(...C.muted);
  doc.text(`Prontuário gerado em ${new Date().toLocaleString('pt-BR')}`, W / 2, y, { align: 'center' });

  doc.save(`prontuario_${animal.nome.replace(/\s+/g, '_').toLowerCase()}.pdf`);
};