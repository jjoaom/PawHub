import { jsPDF } from 'jspdf';
import { api } from '../../../utils/api';
import type { AnimalResumo, StatusCompatibilidade } from '../../../types';

const logo = '/logos/logo-title-light.png';

export interface ItemComportamentoDTO {
  status: StatusCompatibilidade;
  descricao?: string;
}

export interface SocializacaoDTO {
  pessoas: ItemComportamentoDTO;
  criancas: ItemComportamentoDTO;
  caes: ItemComportamentoDTO;
  gatos: ItemComportamentoDTO;
}

export interface ComportamentoGeralDTO {
  energia?: string;
  vocalizacao?: string;
  passeios?: string;
}

export interface PerfilComportamentalResponseDTO {
  id?: number;
  idAnimal?: number;
  personalidade: string;
  dicaOng?: string;
  socializacao: SocializacaoDTO;
  comportamentoGeral: ComportamentoGeralDTO;
  gostaDe: string[];
  naoGostaDe: string[];
}

// ─── Paleta (igual ao Prontuário) ────────────────────────────────────────────
const C = {
  primary: [7, 94, 165] as [number, number, number], // #075ea5
  cyan: [56, 178, 217] as [number, number, number],
  cardBg: [248, 250, 252] as [number, number, number],
  white: [255, 255, 255] as [number, number, number],
  text: [31, 41, 51] as [number, number, number],
  muted: [128, 140, 150] as [number, number, number],
  divider: [224, 229, 235] as [number, number, number],
  light: [237, 240, 244] as [number, number, number],
  success: [34, 164, 90] as [number, number, number],
  successBg: [231, 250, 239] as [number, number, number],
  warning: [217, 142, 10] as [number, number, number],
  warningBg: [255, 246, 224] as [number, number, number],
  danger: [214, 58, 52] as [number, number, number],
  dangerBg: [255, 237, 236] as [number, number, number],
};

// ─── Layout ──────────────────────────────────────────────────────────────────
const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN = 14;
const CONTENT_W = PAGE_W - MARGIN * 2;
const HEADER_H = 29;
const FOOTER_H = 11;
const CARD_PAD = 6;
const SECTION_GAP = 5;
const ITEM_GAP = 3;

// ─── Helpers ─────────────────────────────────────────────────────────────────
const calcularIdade = (dataNascimento?: string): string => {
  if (!dataNascimento) return '—';
  try {
    const nascimento = new Date(dataNascimento + 'T12:00:00');
    const hoje = new Date();
    const meses =
      (hoje.getFullYear() - nascimento.getFullYear()) * 12 +
      (hoje.getMonth() - nascimento.getMonth());
    if (meses < 12) return `${meses} ${meses === 1 ? 'mês' : 'meses'}`;
    const anos = Math.floor(meses / 12);
    return `${anos} ${anos === 1 ? 'ano' : 'anos'}`;
  } catch {
    return '—';
  }
};

const formatarValor = (valor?: string): string => {
  if (!valor) return '—';
  return valor.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
};

const statusMeta = (
  status: StatusCompatibilidade,
): { rotulo: string; cor: [number, number, number]; bg: [number, number, number] } => {
  const mapa: Record<StatusCompatibilidade, { rotulo: string; cor: [number, number, number]; bg: [number, number, number] }> = {
    BOM: { rotulo: 'Bom', cor: C.success, bg: C.successBg },
    NEUTRO: { rotulo: 'Neutro', cor: C.warning, bg: C.warningBg },
    RUIM: { rotulo: 'Ruim', cor: C.danger, bg: C.dangerBg },
    DIFICIL: { rotulo: 'Difícil', cor: C.warning, bg: C.warningBg },
    NAO_RECOMENDADO: { rotulo: 'Não recomendado', cor: C.danger, bg: C.dangerBg },
    NAO_TESTADO: { rotulo: 'Não testado', cor: C.muted, bg: C.light },
  };
  return mapa[status] ?? { rotulo: status, cor: C.muted, bg: C.light };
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

// ─── Primitivos ───────────────────────────────────────────────────────────────
const drawDivider = (doc: jsPDF, x: number, y: number, w: number, opacity = 1) => {
  doc.setDrawColor(...C.divider); doc.setLineWidth(0.25);
  doc.setGState(doc.GState({ opacity }));
  doc.line(x, y, x + w, y);
  doc.setGState(doc.GState({ opacity: 1 }));
};

const drawCard = (
  doc: jsPDF, x: number, y: number, w: number, h: number,
  fill: [number, number, number] = C.cardBg,
  border: [number, number, number] = C.divider,
  radius = 3,
) => {
  doc.setFillColor(...fill); doc.roundedRect(x, y, w, h, radius, radius, 'F');
  doc.setDrawColor(...border); doc.setLineWidth(0.25); doc.roundedRect(x, y, w, h, radius, radius, 'S');
};

const drawFieldLabel = (doc: jsPDF, label: string, x: number, y: number) => {
  doc.setFont('helvetica', 'bold'); doc.setFontSize(6); doc.setTextColor(...C.muted);
  doc.text(label.toUpperCase(), x, y);
};

const drawFieldValue = (
  doc: jsPDF, value: string, x: number, y: number,
  opts?: { maxW?: number; bold?: boolean; color?: [number, number, number]; size?: number },
) => {
  doc.setFont('helvetica', opts?.bold ? 'bold' : 'normal');
  doc.setFontSize(opts?.size ?? 9);
  doc.setTextColor(...(opts?.color ?? C.text));
  if (opts?.maxW) doc.text(doc.splitTextToSize(value || '—', opts.maxW), x, y);
  else doc.text(value || '—', x, y);
};

const drawSectionTitle = (doc: jsPDF, title: string, y: number): number => {
  const H = 9;
  doc.setFillColor(...C.primary); doc.roundedRect(MARGIN, y, CONTENT_W, H, 2, 2, 'F');
  doc.setFillColor(...C.cyan); doc.roundedRect(MARGIN, y, 3, H, 2, 0, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(...C.white);
  doc.text(title.toUpperCase(), MARGIN + 8, y + 6.2);
  return y + H + SECTION_GAP;
};

const drawSubSectionTitle = (doc: jsPDF, title: string, y: number): number => {
  const H = 7.5;
  doc.setFillColor(...C.light); doc.roundedRect(MARGIN, y, CONTENT_W, H, 2, 2, 'F');
  doc.setFillColor(...C.cyan); doc.roundedRect(MARGIN, y, 2.5, H, 2, 0, 'F');
  doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); doc.setTextColor(...C.primary);
  doc.text(title, MARGIN + 7, y + 5.2);
  return y + H + ITEM_GAP;
};

const drawStatusBadge = (doc: jsPDF, status: StatusCompatibilidade, cx: number, y: number) => {
  const meta = statusMeta(status);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(7);
  const textW = doc.getTextWidth(meta.rotulo);
  const badgeW = textW + 7, badgeH = 6;
  const bx = cx - badgeW / 2;
  doc.setFillColor(...meta.bg); doc.roundedRect(bx, y, badgeW, badgeH, 1.5, 1.5, 'F');
  doc.setDrawColor(...meta.cor); doc.setLineWidth(0.4); doc.roundedRect(bx, y, badgeW, badgeH, 1.5, 1.5, 'S');
  doc.setTextColor(...meta.cor); doc.text(meta.rotulo, cx, y + 4.2, { align: 'center' });
};

const checkPage = (
  doc: jsPDF, y: number, needed: number, animal: AnimalResumo, pc: { n: number },
): number => {
  if (y + needed > PAGE_H - FOOTER_H - 6) {
    drawFooter(doc);
    doc.addPage();
    pc.n++;
    drawHeader(doc, animal, pc.n);
    drawFooter(doc);
    return HEADER_H + 5;
  }
  return y;
};

// ─── HEADER ───────────────────────────────────────────────────────────────────
const drawHeader = (doc: jsPDF, animal: AnimalResumo, page: number) => {
  const W = PAGE_W;

  doc.setFillColor(...C.primary); doc.rect(0, 0, W, HEADER_H, 'F');

  doc.setFillColor(255, 255, 255);
  doc.setGState(doc.GState({ opacity: 0.06 }));
  doc.circle(W - 10, 7, 22, 'F');
  doc.setGState(doc.GState({ opacity: 1 }));

  try { doc.addImage(logo, 'PNG', MARGIN, 4, 36, 11, undefined); } catch {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...C.white);
    doc.text('resgatocão', MARGIN, 13);
  }

  doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...C.white);
  doc.text('PERFIL COMPORTAMENTAL', W / 2, 9, { align: 'center' });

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

// ─── FOOTER ───────────────────────────────────────────────────────────────────
const drawFooter = (doc: jsPDF) => {
  const W = PAGE_W, H = PAGE_H;
  doc.setFillColor(...C.cardBg); doc.rect(0, H - FOOTER_H, W, FOOTER_H, 'F');
  doc.setFillColor(...C.cyan); doc.rect(0, H - FOOTER_H, W, 0.8, 'F');
  doc.setFont('helvetica', 'italic'); doc.setFontSize(6.5); doc.setTextColor(...C.muted);
  doc.text(
    'Documento gerado automaticamente · Instituto Resgatocão · Documento de apoio à adoção responsável',
    W / 2, H - 4.5, { align: 'center' },
  );
};

// ─── SEÇÃO: Identificação ────────────────────────────────────────────────────
const drawIdentificacao = (
  doc: jsPDF, animal: AnimalResumo, fotoDataUrl: string | undefined, y: number,
): number => {
  const PHOTO_SIZE = 40;
  const cardH = PHOTO_SIZE + CARD_PAD * 2;

  drawCard(doc, MARGIN, y, CONTENT_W, cardH);

  const photoX = MARGIN + CARD_PAD;
  const photoY = y + CARD_PAD;

  doc.setFillColor(238, 242, 246);
  doc.roundedRect(photoX, photoY, PHOTO_SIZE, PHOTO_SIZE, 4, 4, 'F');

  if (fotoDataUrl) {
    try {
      const tipo = fotoDataUrl.startsWith('data:image/png') ? 'PNG'
        : fotoDataUrl.startsWith('data:image/webp') ? 'WEBP' : 'JPEG';
      doc.addImage(fotoDataUrl, tipo, photoX, photoY, PHOTO_SIZE, PHOTO_SIZE, undefined, 'FAST');
    } catch {
      drawPhotoPlaceholder(doc, photoX, photoY, PHOTO_SIZE, PHOTO_SIZE);
    }
  } else {
    drawPhotoPlaceholder(doc, photoX, photoY, PHOTO_SIZE, PHOTO_SIZE);
  }

  const infoX = MARGIN + CARD_PAD + PHOTO_SIZE + 10;
  const infoW = CONTENT_W - PHOTO_SIZE - CARD_PAD * 2 - 12;
  const col3 = infoW / 3;
  const fy = y + CARD_PAD;

  const campos1 = [
    { label: 'Nome', value: animal.nome, bold: true, color: C.primary, size: 10.5 },
    { label: 'Espécie', value: formatarValor(animal.especie) },
    { label: 'Porte', value: formatarValor(animal.porteAnimal) },
  ];
  campos1.forEach(({ label, value, bold, color, size }, i) => {
    const cx = infoX + i * col3;
    drawFieldLabel(doc, label, cx, fy + 4);
    drawFieldValue(doc, value, cx, fy + 10, { bold, color: color as [number, number, number], size });
  });

  drawDivider(doc, infoX, fy + 13, infoW, 0.6);

  const campos2 = [
    { label: 'Sexo', value: formatarValor(animal.sexo) },
    { label: 'Idade', value: calcularIdade(animal.dataNascimento) },
  ];
  campos2.forEach(({ label, value }, i) => {
    const cx = infoX + i * col3;
    drawFieldLabel(doc, label, cx, fy + 18.5);
    drawFieldValue(doc, value, cx, fy + 24.5);
  });

  return y + cardH + SECTION_GAP;
};

const drawPhotoPlaceholder = (doc: jsPDF, x: number, y: number, w: number, h: number) => {
  const cx = x + w / 2, cy = y + h / 2 - 3;
  doc.setFillColor(...C.cyan);
  doc.ellipse(cx, cy, 5.5, 4.5, 'F');
  doc.setFont('helvetica', 'normal'); doc.setFontSize(6); doc.setTextColor(...C.muted);
  doc.text('Sem foto', cx, y + h - 5, { align: 'center' });
};

// ─── SEÇÃO: Personalidade ─────────────────────────────────────────────────────
const drawPersonalidade = (
  doc: jsPDF, perfil: PerfilComportamentalResponseDTO, animal: AnimalResumo, y: number, pc: { n: number },
): number => {
  const maxW = CONTENT_W - CARD_PAD * 2 - 6;
  const lines = doc.splitTextToSize(perfil.personalidade ?? '—', maxW);
  const cardH = CARD_PAD * 2 + 5 + lines.length * 4.2;

  y = checkPage(doc, y, cardH + 3, animal, pc);
  drawCard(doc, MARGIN, y, CONTENT_W, cardH);
  doc.setFillColor(...C.primary); doc.roundedRect(MARGIN, y, 3, cardH, 3, 0, 'F');

  drawFieldLabel(doc, 'Personalidade', MARGIN + CARD_PAD + 3, y + CARD_PAD);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...C.text);
  doc.text(lines, MARGIN + CARD_PAD + 3, y + CARD_PAD + 5.5);

  return y + cardH + ITEM_GAP;
};

// ─── SEÇÃO: Dica da ONG ───────────────────────────────────────────────────────
const drawDicaOng = (
  doc: jsPDF, perfil: PerfilComportamentalResponseDTO, animal: AnimalResumo, y: number, pc: { n: number },
): number => {
  if (!perfil.dicaOng) return y;
  const maxW = CONTENT_W - CARD_PAD * 2 - 6;
  const lines = doc.splitTextToSize(perfil.dicaOng, maxW);
  const cardH = CARD_PAD * 2 + 5 + lines.length * 4.2;

  y = checkPage(doc, y, cardH + 3, animal, pc);
  drawCard(doc, MARGIN, y, CONTENT_W, cardH, C.warningBg, C.warning);
  doc.setFillColor(...C.warning); doc.roundedRect(MARGIN, y, 3, cardH, 3, 0, 'F');

  doc.setFont('helvetica', 'bold'); doc.setFontSize(6); doc.setTextColor(...C.warning);
  doc.text('DICA DA ONG', MARGIN + CARD_PAD + 3, y + CARD_PAD);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...C.text);
  doc.text(lines, MARGIN + CARD_PAD + 3, y + CARD_PAD + 5.5);

  return y + cardH + ITEM_GAP;
};

// ─── SEÇÃO: Socialização ──────────────────────────────────────────────────────
const drawLegendaStatus = (doc: jsPDF, y: number): number => {
  const cardH = 9;
  drawCard(doc, MARGIN, y, CONTENT_W, cardH, C.white);

  doc.setFont('helvetica', 'bold'); doc.setFontSize(6); doc.setTextColor(...C.muted);
  doc.text('LEGENDA', MARGIN + CARD_PAD, y + 5.5);

  const statusList: StatusCompatibilidade[] = ['BOM', 'NEUTRO', 'DIFICIL', 'NAO_RECOMENDADO', 'NAO_TESTADO'];
  let lx = MARGIN + CARD_PAD + 18;

  statusList.forEach((status) => {
    const meta = statusMeta(status);
    doc.setFillColor(...meta.cor); doc.circle(lx + 1.5, y + 5, 1.5, 'F');
    doc.setFont('helvetica', 'normal'); doc.setFontSize(6.5); doc.setTextColor(...C.text);
    doc.text(meta.rotulo, lx + 4.5, y + 5.7);
    lx += doc.getTextWidth(meta.rotulo) + 11;
  });

  return y + cardH + ITEM_GAP;
};

const drawSocializacao = (
  doc: jsPDF, perfil: PerfilComportamentalResponseDTO, animal: AnimalResumo, y: number, pc: { n: number },
): number => {
  const socItems: Array<{ rotulo: string; item: ItemComportamentoDTO }> = [
    { rotulo: 'Pessoas', item: perfil.socializacao.pessoas },
    { rotulo: 'Crianças', item: perfil.socializacao.criancas },
    { rotulo: 'Outros Cães', item: perfil.socializacao.caes },
    { rotulo: 'Gatos', item: perfil.socializacao.gatos },
  ];

  const COL_W = (CONTENT_W - 3 * 2.5) / 4;
  const LINE_H = 3.8;

  const maxDescLines = Math.max(
    ...socItems.map(({ item }) =>
      item.descricao ? doc.splitTextToSize(item.descricao, COL_W - CARD_PAD * 2).length : 0,
    ),
  );

  const cardH = CARD_PAD * 2 + 11 + (maxDescLines > 0 ? 4 + maxDescLines * LINE_H : 0);

  y = checkPage(doc, y, cardH + 3, animal, pc);

  socItems.forEach(({ rotulo, item }, i) => {
    const meta = statusMeta(item.status);
    const bx = MARGIN + i * (COL_W + 2.5);

    drawCard(doc, bx, y, COL_W, cardH);

    doc.setFillColor(...meta.cor);
    doc.setGState(doc.GState({ opacity: 0.15 }));
    doc.roundedRect(bx, y, COL_W, 2.5, 3, 0, 'F');
    doc.setGState(doc.GState({ opacity: 1 }));

    const innerX = bx + CARD_PAD;
    const innerCX = bx + COL_W / 2;

    doc.setFont('helvetica', 'bold'); doc.setFontSize(6); doc.setTextColor(...C.muted);
    doc.text(rotulo.toUpperCase(), innerCX, y + CARD_PAD + 1.5, { align: 'center' });

    drawStatusBadge(doc, item.status, innerCX, y + CARD_PAD + 4);

    if (item.descricao) {
      const descLines = doc.splitTextToSize(item.descricao, COL_W - CARD_PAD * 2);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(6.5); doc.setTextColor(...C.muted);
      drawDivider(doc, innerX, y + CARD_PAD + 12, COL_W - CARD_PAD * 2, 0.5);
      doc.text(descLines, innerX, y + CARD_PAD + 16);
    }
  });

  return y + cardH + SECTION_GAP;
};

// ─── SEÇÃO: Comportamento Geral ───────────────────────────────────────────────
const drawComportamentoGeral = (
  doc: jsPDF, perfil: PerfilComportamentalResponseDTO, animal: AnimalResumo, y: number, pc: { n: number },
): number => {
  const CARD_H = 28;
  y = checkPage(doc, y, CARD_H + 3, animal, pc);

  drawCard(doc, MARGIN, y, CONTENT_W, CARD_H, C.white);

  const COL_W = CONTENT_W / 3;
  const campos = [
    { rotulo: 'Nível de Energia', valor: perfil.comportamentoGeral.energia },
    { rotulo: 'Vocalização', valor: perfil.comportamentoGeral.vocalizacao },
    { rotulo: 'Comportamento em Passeios', valor: perfil.comportamentoGeral.passeios },
  ];

  campos.forEach(({ rotulo, valor }, i) => {
    const cx = MARGIN + i * COL_W;
    const midX = cx + COL_W / 2;

    if (i > 0) {
      doc.setDrawColor(...C.divider); doc.setLineWidth(0.2);
      doc.line(cx, y + CARD_PAD, cx, y + CARD_H - CARD_PAD);
    }

    doc.setFont('helvetica', 'bold'); doc.setFontSize(6); doc.setTextColor(...C.muted);
    doc.text(rotulo.toUpperCase(), midX, y + CARD_PAD + 1.5, { align: 'center' });

    if (valor) {
      const pillW = COL_W - CARD_PAD * 3, pillH = 7.5;
      const pillX = cx + (COL_W - pillW) / 2, pillY = y + CARD_PAD + 6;

      doc.setFillColor(...C.light); doc.roundedRect(pillX, pillY, pillW, pillH, 2.5, 2.5, 'F');
      doc.setDrawColor(...C.divider); doc.setLineWidth(0.2); doc.roundedRect(pillX, pillY, pillW, pillH, 2.5, 2.5, 'S');

      doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...C.primary);
      doc.text(valor, midX, pillY + 5.2, { align: 'center' });
    } else {
      doc.setFont('helvetica', 'italic'); doc.setFontSize(7.5); doc.setTextColor(...C.muted);
      doc.text('Não informado', midX, y + CARD_PAD + 12, { align: 'center' });
    }
  });

  return y + CARD_H + SECTION_GAP;
};

// ─── SEÇÃO: Preferências ──────────────────────────────────────────────────────
const drawGostasENaoGostas = (
  doc: jsPDF, perfil: PerfilComportamentalResponseDTO, animal: AnimalResumo, y: number, pc: { n: number },
): number => {
  if (!perfil.gostaDe.length && !perfil.naoGostaDe.length) return y;

  const GAP = 4;
  const halfW = (CONTENT_W - GAP) / 2;
  const LINE_H = 5;

  const maxLines = Math.max(Math.max(perfil.gostaDe.length, 1), Math.max(perfil.naoGostaDe.length, 1));
  const cardH = CARD_PAD * 2 + 6 + maxLines * LINE_H;

  y = checkPage(doc, y, cardH + 3, animal, pc);

  const grupos: Array<{ key: 'gostaDe' | 'naoGostaDe'; rotulo: string; cor: [number, number, number]; bg: [number, number, number] }> = [
    { key: 'gostaDe', rotulo: 'O QUE AMA', cor: C.success, bg: C.successBg },
    { key: 'naoGostaDe', rotulo: 'O QUE NÃO GOSTA', cor: C.danger, bg: C.dangerBg },
  ];

  grupos.forEach(({ key, rotulo, cor, bg }, idx) => {
    const bx = MARGIN + idx * (halfW + GAP);

    if (perfil[key].length === 0) {
      const h = 16;
      drawCard(doc, bx, y, halfW, h, bg, cor, 3);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(7); doc.setTextColor(...cor);
      doc.text(rotulo, bx + CARD_PAD, y + CARD_PAD);
      doc.setFont('helvetica', 'italic'); doc.setFontSize(7); doc.setTextColor(...C.muted);
      doc.text('Nenhum item registrado', bx + CARD_PAD, y + 11.5);
    } else {
      let tagY = y + CARD_PAD + 5;
      let tags: string[][] = [[]];
      let curRow = 0;
      const maxW = halfW - CARD_PAD * 2;
      perfil[key].forEach((item) => {
        const tw = doc.getTextWidth(item) + 12;
        const rowW = tags[curRow].reduce((acc, t) => acc + doc.getTextWidth(t) + 15, 0);
        if (rowW + tw > maxW) { tags.push([]); curRow++; }
        tags[curRow].push(item);
      });

      const rows = tags.length;
      const cardH = CARD_PAD * 2 + 4 + rows * (6 + 3);

      drawCard(doc, bx, y, halfW, cardH, bg, cor, 3);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(7); doc.setTextColor(...cor);
      doc.text(rotulo, bx + CARD_PAD, y + CARD_PAD);

      tags.forEach((row) => {
        let tagX = bx + CARD_PAD;
        row.forEach((item) => {
          const tw = doc.getTextWidth(item) + 12;
          doc.setFillColor(...bg);
          doc.roundedRect(tagX, tagY, tw, 6, 3, 3, 'F');
          doc.setDrawColor(...cor); doc.setLineWidth(0.3);
          doc.roundedRect(tagX, tagY, tw, 6, 3, 3, 'S');
          doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(...cor);
          doc.text(item, tagX + 6, tagY + 4.2);
          tagX += tw + 3;
        });
        tagY += 9;
      });
    }
  });

  return y + cardH + SECTION_GAP;
};

// ─── FUNÇÃO PRINCIPAL ─────────────────────────────────────────────────────────
export const gerarPerfilComportamentalPDF = async (animal: AnimalResumo): Promise<void> => {
  let fotoDataUrl: string | undefined;
  try {
    if (animal.urlFoto) fotoDataUrl = await urlToBase64(animal.urlFoto);
  } catch (e) {
    console.error('[PDF] Erro ao carregar foto:', e);
  }

  const perfilRes = await api
    .get<PerfilComportamentalResponseDTO>(`/perfis-comportamentais/animal/${animal.id}`)
    .then((r) => r.data)
    .catch(() => null);

  if (!perfilRes) {
    console.warn('Perfil comportamental não encontrado para o animal', animal.id);
    return;
  }

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pc = { n: 1 };

  drawHeader(doc, animal, pc.n);
  drawFooter(doc);

  let y = HEADER_H + 5;

  y = drawSectionTitle(doc, 'Identificação do Animal', y);
  y = drawIdentificacao(doc, animal, fotoDataUrl, y);

  y = checkPage(doc, y, 26, animal, pc);
  y = drawSectionTitle(doc, 'Perfil Comportamental', y);
  y = drawPersonalidade(doc, perfilRes, animal, y, pc);

  if (perfilRes.dicaOng) {
    y = drawDicaOng(doc, perfilRes, animal, y, pc);
  }

  y = checkPage(doc, y, 44, animal, pc);
  y = drawSubSectionTitle(doc, 'Socialização', y);
  y = drawLegendaStatus(doc, y);
  y = drawSocializacao(doc, perfilRes, animal, y, pc);

  y = checkPage(doc, y, 38, animal, pc);
  y = drawSubSectionTitle(doc, 'Comportamentos Gerais', y);
  y = drawComportamentoGeral(doc, perfilRes, animal, y, pc);

  if (perfilRes.gostaDe.length || perfilRes.naoGostaDe.length) {
    y = checkPage(doc, y, 30, animal, pc);
    y = drawSubSectionTitle(doc, 'Preferências', y);
    y = drawGostasENaoGostas(doc, perfilRes, animal, y, pc);
  }

  y = checkPage(doc, y, 12, animal, pc);
  drawDivider(doc, MARGIN, y, CONTENT_W);
  y += 5;

  doc.setFont('helvetica', 'italic'); doc.setFontSize(7); doc.setTextColor(...C.muted);
  doc.text(`Perfil gerado em ${new Date().toLocaleString('pt-BR')}`, PAGE_W / 2, y, { align: 'center' });

  doc.save(`perfil_comportamental_${animal.nome.replace(/\s+/g, '_').toLowerCase()}.pdf`);
};