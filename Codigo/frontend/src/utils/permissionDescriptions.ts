export interface PermissionResponse {
  name: string;
  description: string;
}

export const getPermissionDescription = (permission?: PermissionResponse | string): string => {
  if (!permission) return '—';
  if (typeof permission === 'string') return permission;
  return permission.description || permission.name;
};
