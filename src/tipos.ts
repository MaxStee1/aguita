export type Perfil = {
  sexo: 'F' | 'M';
  edad: string;
  peso: string;
  despierta: string;
  duerme: string;
  limiteMedico: boolean;
  metaManual: string;
};

export const PERFIL_INICIAL: Perfil = {
  sexo: 'F', edad: '', peso: '',
  despierta: '07:00', duerme: '23:00',
  limiteMedico: false,
  metaManual: '',
};