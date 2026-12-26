import * as Notifications from 'expo-notifications';
import { Opcion } from './calculo';

let CANAL = 'agua';
let SONIDO = 'default';

export function usarTono(tono: string) {
  CANAL = tono === 'default' ? 'agua' : `agua_${tono}`;
  SONIDO = tono === 'default' ? 'default' : `${tono}.wav`;
}

export async function limpiar() {
  const todos = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(todos
    .filter((n) => n.identifier !== 'posponer')
    .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)));
}

const contenido = (ml: number) => ({
  title: 'Hora de tomar agua 💧',
  body: `Toma ${ml} ml`,
  categoryIdentifier: 'agua_acciones',
  data: { ml },
});

export async function posponer(ml: number) {
  try {
    await Notifications.scheduleNotificationAsync({
      identifier: 'posponer',
      content: contenido(ml),
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 15 * 60,
        channelId: CANAL,
      },
    });
  } catch (e) {
    console.warn('No se pudo posponer:', e);
  }
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true, shouldShowList: true,
    shouldPlaySound: true, shouldSetBadge: false,
  }),
});

async function prepararPermiso() {
  try {
    await Notifications.setNotificationChannelAsync(CANAL, {
      name: `Recordatorios de agua (${CANAL})`,
      importance: Notifications.AndroidImportance.HIGH,
      sound: SONIDO,
    });
  } catch (e) {
    console.warn('No se pudo crear el canal:', e);
  }
  await Notifications.setNotificationCategoryAsync('agua_acciones', [
    { identifier: 'tome', buttonTitle: 'Ya tomé', options: { opensAppToForeground: false } },
    { identifier: 'luego', buttonTitle: 'Más tarde', options: { opensAppToForeground: false } },
  ]);
  if ((await Notifications.getPermissionsAsync()).granted) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

export async function programar(opcion: Opcion) {
  if (!(await prepararPermiso())) return false;
  await limpiar();;

  for (const t of opcion.horas) {
    await Notifications.scheduleNotificationAsync({
      content: contenido(opcion.ml),
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: Math.floor(t / 60),
        minute: t % 60,
        channelId: CANAL,
      },
    });
  }
  return true;
}

export async function probar() {
  if (!(await prepararPermiso())) return false;
  await Notifications.scheduleNotificationAsync({
    content: contenido(200),
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      channelId: CANAL,
    },
  });
  return true;
}

export const desactivar = () => Notifications.cancelAllScheduledNotificationsAsync();

export async function programarHoy(opcion: Opcion, desperto: number, reabriendo = false) {
  if (!(await prepararPermiso())) return false;
  await limpiar();

  const inicio = new Date(desperto);
  inicio.setSeconds(0, 0);
  const primero = opcion.horas[0];

  for (const t of opcion.horas) {
    const pasados = (t - primero + 1440) % 1440; // minutos desde que despertó
    let cuando = inicio.getTime() + pasados * 60000;
    if (t === primero && !reabriendo) cuando = Math.max(cuando, Date.now() + 5000);
    if (cuando <= Date.now()) continue; // no programar horas que ya pasaron

    await Notifications.scheduleNotificationAsync({
      content: contenido(opcion.ml),
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: cuando,
        channelId: CANAL,
      },
    });
  }
  return true;
}

export async function programarDespertar(hora: string, desperto: number) {
  if (!(await prepararPermiso())) return false;
  const [h, m] = hora.split(':').map(Number);
  const yaDesperto = new Date(desperto).toDateString() === new Date().toDateString();

  for (let d = 0; d < 14; d++) {
    const identifier = `despertar-${d}`;
    await Notifications.cancelScheduledNotificationAsync(identifier);

    const cuando = new Date();
    cuando.setDate(cuando.getDate() + d);
    cuando.setHours(h, m, 0, 0);
    if ((d === 0 && yaDesperto) || cuando.getTime() <= Date.now()) continue;

    await Notifications.scheduleNotificationAsync({
      identifier,
      content: { title: '¿Ya despertaste? ☀️', body: 'Abre Agüita y toca "Me desperté"' },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: cuando,
        channelId: CANAL,
      },
    });
  }
  return true;
}

export async function programarDesdeManana(opcion: Opcion) {
  if (!(await prepararPermiso())) return;
  await limpiar();
  await Notifications.cancelScheduledNotificationAsync('posponer');
  for (let d = 1; d <= 7; d++) {
    for (const t of opcion.horas) {
      const cuando = new Date();
      cuando.setDate(cuando.getDate() + d);
      cuando.setHours(Math.floor(t / 60), t % 60, 0, 0);
      await Notifications.scheduleNotificationAsync({
        content: contenido(opcion.ml),
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: cuando, channelId: CANAL },
      });
    }
  }
}