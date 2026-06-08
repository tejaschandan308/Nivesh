export const ASSUMED_ANNUAL_RETURN = 11;

export function calculateSipCorpus(monthlyAmount: number, horizonYears: number, annualRate = ASSUMED_ANNUAL_RETURN) {
  const monthlyRate = annualRate / 100 / 12;
  const months = horizonYears * 12;

  if (monthlyAmount <= 0 || horizonYears <= 0) return 0;

  const corpus = monthlyAmount * (((1 + monthlyRate) ** months - 1) / monthlyRate) * (1 + monthlyRate);
  return Math.round(corpus);
}

export function formatInr(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
}
