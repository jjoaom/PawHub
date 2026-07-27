import {
  calendarOutline,
  clipboardOutline,
  homeOutline,
  medicalOutline,
  medkitOutline,
  pawOutline,
  peopleOutline,
} from 'ionicons/icons';

export interface NavChild {
  label: string;
  path: string;
  requiredPermission?: string;
}

export interface NavItem {
  label: string;
  icon: string;
  path?: string;
  requiredPermission?: string;
  children?: NavChild[];
}

export const navItems: NavItem[] = [
  { label: 'Home', icon: homeOutline, path: '/home' },
  {
    label: 'Animais',
    icon: pawOutline,
    path: '/animais',
    children: [
      { label: 'Listar Animais', path: '/animais', requiredPermission: 'ANIMAL_VIEW' },
      { label: 'Cadastrar Animal', path: '/animais/novo', requiredPermission: 'ANIMAL_EDIT' },
    ],
  },
  {
    label: 'Vacinas',
    icon: medicalOutline,
    path: '/vacinas',
    children: [
      { label: 'Listar Vacinas', path: '/vacinas', requiredPermission: 'VACCINE_VIEW' },
      { label: 'Cadastrar Vacina', path: '/vacinas/novo', requiredPermission: 'VACCINE_EDIT' },
    ],
  },
  {
    label: 'Medicamentos',
    icon: medkitOutline,
    path: '/medicamentos',
    children: [
      { label: 'Listar Medicamentos', path: '/medicamentos', requiredPermission: 'MEDICATION_VIEW' },
      { label: 'Cadastrar Medicamento', path: '/medicamentos/novo', requiredPermission: 'MEDICATION_EDIT' },
    ],
  },
  {
    label: 'Procedimentos',
    icon: calendarOutline,
    path: '/procedimentos',
    children: [
      { label: 'Listar Procedimentos', path: '/procedimentos', requiredPermission: 'PROCEDURE_VIEW' },
      { label: 'Cadastrar Procedimento', path: '/procedimentos/novo', requiredPermission: 'PROCEDURE_EDIT' },
    ],
  },
  {
    label: 'Consultas',
    icon: clipboardOutline,
    path: '/consultas',
    children: [
      { label: 'Listar Consultas', path: '/consultas', requiredPermission: 'APPOINTMENT_VIEW' },
      { label: 'Cadastrar Consulta', path: '/consultas/novo', requiredPermission: 'APPOINTMENT_EDIT' },
    ],
  },
  {
    label: 'Colaboradores',
    icon: peopleOutline,
    path: '/colaboradores',
    requiredPermission: 'ADMIN',
    children: [
      { label: 'Listar Colaboradores', path: '/colaboradores', requiredPermission: 'ADMIN' },
      { label: 'Cadastrar Colaborador', path: '/colaboradores/novo', requiredPermission: 'ADMIN' },
    ],
  },
];
