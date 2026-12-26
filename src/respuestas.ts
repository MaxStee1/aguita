import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import Storage from 'expo-sqlite/kv-store';
import { guardarAgua, leerAgua } from './agua';
import { posponer, usarTono } from './notificaciones';
import { registrar } from './meta';

async function procesar(respuesta: any) {
  const accion = respuesta?.actionIdentifier;
  if (accion !== 'tome' && accion !== 'luego') return;

  const { identifier, content } = respuesta.notification.request;
  const clave = `${identifier}-${respuesta.notification.date}-${accion}`;
  if (clave === leerAgua().ultima) return; // no contar dos veces
  guardarAgua({ ultima: clave });

  const datos = content.data ?? JSON.parse(content.dataString ?? '{}');
  const ml = Number(datos.ml);
  if (!ml) return;

  if (accion === 'tome') await registrar(ml);
  else {
    const guardado = JSON.parse(Storage.getItemSync('datos') ?? '{}');
    usarTono(guardado.perfil?.tono ?? 'default');
    await posponer(ml);
  }
  await Notifications.dismissNotificationAsync(identifier);
}

TaskManager.defineTask('respuestas-agua', async ({ data, error }) => {
  if (!error) await procesar(data);
});
Notifications.registerTaskAsync('respuestas-agua');

export function useRespuestas() {
  const respuesta = Notifications.useLastNotificationResponse();
  useEffect(() => { if (respuesta) procesar(respuesta); }, [respuesta]);
}