import { api } from './api';

export const resolveApiPath = (path?: string | null) => {
  if (!path) {
    return '';
  }

  return `${api.defaults.baseURL ?? ''}${path}`;
};