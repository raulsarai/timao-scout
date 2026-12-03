export function roundTo(value: number, precision: number): number {
  const factor = Math.pow(10, precision);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function formatMetricValue(
  value: number | null,
  precision: number,
  unit: string | null
): string {
  if (value === null || Number.isNaN(value) || !Number.isFinite(value)) {
    return '—';
  }

  const formattedNumber = value.toLocaleString('pt-BR', {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  });

  if (unit === '%') {
    return `${formattedNumber}%`;
  }

  return formattedNumber;
}

export function formatMetricDiff(
  roundedA: number | null,
  roundedB: number | null,
  precision: number,
  unit: string | null
): string | null {
  if (roundedA === null || roundedB === null) {
    return null;
  }

  const diff = roundTo(roundedA - roundedB, precision);
  if (diff === 0) {
    return '0';
  }

  const sign = diff > 0 ? '+' : '-';
  const absFormatted = Math.abs(diff).toLocaleString('pt-BR', {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  });

  if (unit === '%') {
    return `${sign}${absFormatted}%`;
  }

  return `${sign}${absFormatted}`;
}