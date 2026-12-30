import * as XLSX from 'xlsx';
import { formatDisplayDate, type WeekSheet, type WeeklyExpense } from './types';

function sanitizeSheetName(name: string): string {
  return name.replace(/[\\/?*[\]:]/g, '').slice(0, 31) || 'Sheet';
}

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'export';
}

export function exportWeekToExcel(
  week: WeekSheet,
  expenses: WeeklyExpense[]
): void {
  const total = expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const rows: (string | number)[][] = [
    ['Name', 'Amount', 'Paid By', 'Mode of Payment', 'Date'],
    ...expenses.map((item) => [
      item.name,
      Number(item.amount),
      item.paid_by || '',
      item.mode_of_payment || '',
      item.expense_date
        ? formatDisplayDate(item.expense_date)
        : item.date_label || '',
    ]),
    [],
    ['TOTAL', Number(total.toFixed(2)), '', '', ''],
  ];

  const worksheet = XLSX.utils.aoa_to_sheet(rows);
  worksheet['!cols'] = [
    { wch: 28 },
    { wch: 14 },
    { wch: 18 },
    { wch: 18 },
    { wch: 18 },
  ];

  // Format amount cells as currency-style numbers
  for (let r = 1; r <= expenses.length; r++) {
    const cellRef = XLSX.utils.encode_cell({ r, c: 1 });
    if (worksheet[cellRef]) {
      worksheet[cellRef].z = '#,##0.00';
    }
  }
  const totalRef = XLSX.utils.encode_cell({ r: expenses.length + 2, c: 1 });
  if (worksheet[totalRef]) {
    worksheet[totalRef].z = '#,##0.00';
  }

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    sanitizeSheetName(week.name)
  );

  const fileName = `AdriOrbs_Condo_Expenses_${sanitizeFileName(week.name)}.xlsx`;
  XLSX.writeFile(workbook, fileName);
}
