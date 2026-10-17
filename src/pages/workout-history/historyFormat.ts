/** Formatação apenas visual, sem arredondar valores registrados para duas casas. */
export const formatHistoryNumber = (value: number) => new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 20 }).format(value);
