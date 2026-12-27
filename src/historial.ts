import Storage from 'expo-sqlite/kv-store';

export type Dia = { meta: number; tomas: { t: number; ml: number }[] };

export const claveDia = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

export const leerHistorial = (): Record<string, Dia> =>
  JSON.parse(Storage.getItemSync('historial') ?? '{}');

// Guarda la toma (o deshace la última) y devuelve cuánto cambió el total
export function anotar(ml: number, meta: number, t = Date.now()) {
  const historial = leerHistorial();
  const dia = historial[claveDia()] ?? { meta, tomas: [] };
  let cambio = ml;
  dia.meta = meta;
  if (ml > 0) dia.tomas.push({ t, ml });
  else {
    const ultima = dia.tomas.pop();
    if (ultima) cambio = -ultima.ml;
  }
  historial[claveDia()] = dia;
  Storage.setItemSync('historial', JSON.stringify(historial));
  return cambio;
}