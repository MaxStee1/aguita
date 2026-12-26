export type Perfil = {
  sexo: 'F' | 'M';
  edad: string;
  peso: string;
  despierta: string;
  duerme: string;
  limiteMedico: boolean;
  metaManual: string;
  modo: 'fijo' | 'flexible';
  desperto: number; // momento en que tocó "Me desperté"
  avisoDespertar: string; // "HH:MM"
  tono: string;
  tomado: number;
  fechaTomado: string;
  ultimaRespuesta: string;
  bienvenida: boolean;
};

export const PERFIL_INICIAL: Perfil = {
  sexo: 'F', edad: '', peso: '',
  despierta: '07:00', duerme: '23:00',
  limiteMedico: false,
  metaManual: '',
  modo: 'fijo',
  desperto: 0,
  avisoDespertar: '10:00',
  tono: 'default',
  tomado: 0, 
  fechaTomado: '',
  ultimaRespuesta: '',
  bienvenida: false,
};