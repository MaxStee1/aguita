import * as Notifications from 'expo-notifications';
import Storage from 'expo-sqlite/kv-store';
import { leerAgua, sumarAgua } from './agua';
import { calcularMeta, crearOpciones } from './calculo';
import { limpiar, programar, programarHoy, programarDesdeManana, programarDespertar, usarTono } from './notificaciones';
import { anotar } from './historial';

const leerDatos = () => JSON.parse(Storage.getItemSync('datos') ?? '{}');

export async function sincronizar() {
  const { perfil, elegida } = leerDatos();
  if (!perfil) return;
  const r = calcularMeta(perfil);
  if (!r.ok) return;

  usarTono(perfil.tono);
  const fijo = perfil.modo === 'fijo';
  const horario = fijo ? perfil
    : { ...perfil, despierta: new Date(perfil.desperto).toTimeString().slice(0, 5) };
  const opcion = crearOpciones(r.meta, horario).find((o) => o.cada === elegida);
  const cumplida = leerAgua().tomado >= r.meta;
  const diaActivo = Date.now() - perfil.desperto < 18 * 60 * 60 * 1000;

  if (opcion && fijo) {
    if (cumplida) await programarDesdeManana(opcion);
    else await programar(opcion);
  }
  if (opcion && !fijo && diaActivo) {
    if (cumplida) {
      await limpiar();
      await Notifications.cancelScheduledNotificationAsync('posponer');
    } else await programarHoy(opcion, perfil.desperto, true);
  }
  if (!fijo && elegida !== -1) await programarDespertar(perfil.avisoDespertar, perfil.desperto);
}

// Suma agua y reprograma solo si cambió el estado de la meta
export async function registrar(ml: number, t?: number) {
  const { perfil } = leerDatos();
  const antes = leerAgua().tomado;
  const r = calcularMeta(perfil);
  sumarAgua(anotar(ml, r.ok ? r.meta : 0, t));
  if (r.ok && (antes >= r.meta) !== (leerAgua().tomado >= r.meta)) await sincronizar();
}