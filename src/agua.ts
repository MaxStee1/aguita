import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import Storage from 'expo-sqlite/kv-store';

const vacio = '{"fecha":"","tomado":0,"ultima":""}';
const oyentes = new Set<() => void>();

export function leerAgua() {
  const r = JSON.parse(Storage.getItemSync('agua') ?? vacio);
  const hoy = new Date().toDateString();
  return r.fecha === hoy ? r : { ...r, fecha: hoy, tomado: 0 };
}

export function guardarAgua(cambios: { tomado?: number; ultima?: string }) {
  Storage.setItemSync('agua', JSON.stringify({ ...leerAgua(), ...cambios }));
  oyentes.forEach((avisar) => avisar());
}

export const sumarAgua = (ml: number) =>
  guardarAgua({ tomado: Math.max(0, leerAgua().tomado + ml) });

export function useTomado() {
  const [tomado, setTomado] = useState<number>(() => leerAgua().tomado);
  useEffect(() => {
    const refrescar = () => setTomado(leerAgua().tomado);
    oyentes.add(refrescar);
    const sub = AppState.addEventListener('change', refrescar);
    return () => { oyentes.delete(refrescar); sub.remove(); };
  }, []);
  return tomado;
}