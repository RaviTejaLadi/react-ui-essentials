
export const formatNumber = (num: number, decimals: number = 2): string => {
  const factor = Math.pow(10, decimals);
  return Math.round(num * factor) / factor + '';
};
