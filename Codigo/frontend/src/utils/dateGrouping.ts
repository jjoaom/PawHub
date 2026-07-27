/**
 * Agrupa itens por mês/ano, ordenados do mais recente para o mais antigo
 */

export interface MonthGroup<T = any> {
  monthKey: string; // 'YYYY-MM'
  monthLabel: string; // 'Junho de 2026'
  items: T[];
}

/**
 * Extrai a data de um item baseado na chave fornecida
 */
function getDateFromItem(item: any, dateKey: string): Date | null {
  const dateStr = item[dateKey];
  if (!dateStr) return null;
  try {
    // Se for um ISO string, tira o T e a hora
    const datePart = typeof dateStr === 'string' ? dateStr.split('T')[0] : dateStr;
    const date = new Date(datePart + 'T12:00:00');
    if (isNaN(date.getTime())) return null;
    return date;
  } catch {
    return null;
  }
}

/**
 * Formata a chave do mês (YYYY-MM) para texto em português
 * Exemplo: "2026-06" → "Junho de 2026"
 */
export function formatMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split('-');
  const meses = [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro',
  ];
  const monthIndex = parseInt(month) - 1;
  return `${meses[monthIndex]} de ${year}`;
}

/**
 * Agrupa itens por mês/ano, ordenados do mais recente para o mais antigo
 * @param items Array de itens a agrupar
 * @param dateKey Chave do objeto que contém a data (ex: 'dataInicial', 'data_aplicacao', 'dataProcedimento')
 * @returns Array de grupos ordenados por mês (descendente)
 */
export function groupByMonth<T extends Record<string, any>>(items: T[], dateKey: string): MonthGroup<T>[] {
  const groupMap = new Map<string, T[]>();

  // Agrupar por chave de mês
  items.forEach((item) => {
    const date = getDateFromItem(item, dateKey);
    if (!date) return;

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const monthKey = `${year}-${month}`;

    if (!groupMap.has(monthKey)) {
      groupMap.set(monthKey, []);
    }
    groupMap.get(monthKey)!.push(item);
  });

  // Converter para array de MonthGroup e ordenar (descendente por data)
  const result = Array.from(groupMap.entries())
    .map(([monthKey, groupItems]) => ({
      monthKey,
      monthLabel: formatMonthLabel(monthKey),
      items: groupItems,
    }))
    .sort((a, b) => b.monthKey.localeCompare(a.monthKey)); // Descending order

  return result;
}
