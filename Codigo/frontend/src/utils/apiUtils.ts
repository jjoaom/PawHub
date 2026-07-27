export const readArray = <T,>(value: unknown): T[] =>
  Array.isArray(value) ? (value as T[]) : [];

export const settledData = <T,>(result: PromiseSettledResult<{ data: unknown }>): T[] => {
  if (result.status !== 'fulfilled') return [];
  return readArray<T>(result.value.data);
};
