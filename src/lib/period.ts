const BULAN_INDO = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function getCurrentPeriod(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function formatPeriodId(period: string): string {
  if (!period) return '-';
  const parts = period.split('-');
  if (parts.length !== 2) return period;
  const monthIndex = Number(parts[1]) - 1;
  const monthName = BULAN_INDO[monthIndex] ?? parts[1];
  return `${monthName} ${parts[0]}`;
}

export function formatRupiah(amount: number): string {
  return 'Rp ' + Number(amount || 0).toLocaleString('id-ID');
}

