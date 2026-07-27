export const calculateAgeInYears = (date: string): string => {
  if (!date) return '';
  const birthDate = new Date(`${date}T12:00:00`);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age -= 1;
  }
  return age >= 0 ? String(age) : '0';
};

export const formatAnimalAgeLabel = (data?: string): string => {
  if (!data) return 'Nao informada';
  const age = calculateAgeInYears(data);
  return age ? `${age} anos` : 'Nao informada';
};

export const formatDateBR = (iso: string) =>
  iso ? new Date(`${iso}T12:00:00`).toLocaleDateString('pt-BR') : '';
