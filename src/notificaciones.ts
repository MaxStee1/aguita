import * as Notifications from 'expo-notifications';
import { Opcion } from './calculo';

const CANAL = 'agua';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true, shouldShowList: true,
    shouldPlaySound: true, shouldSetBadge: false,
  }),
});

async function prepararPermiso() {
  // CAMBIO: si Expo Go no puede crear el canal, seguimos igual
  try {
    await Notifications.setNotificationChannelAsync(CANAL, {
      name: 'Recordatorios de agua',
      importance: Notifications.AndroidImportance.HIGH,
      sound: 'default',
    });
  } catch (e) {
    console.warn('No se pudo crear el canal:', e);
  }
  const { granted } = await Notifications.requestPermissionsAsync();
  return granted;
}

export async function programar(opcion: Opcion) {
  if (!(await prepararPermiso())) return false;
  await Notifications.cancelAllScheduledNotificationsAsync();

  for (const t of opcion.horas) {
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Hora de tomar agua 💧', body: `Toma ${opcion.ml} ml` },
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
    content: { title: 'Prueba 💧', body: 'Así sonará tu recordatorio' },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      channelId: CANAL,
    },
  });
  return true;
}

export const desactivar = () => Notifications.cancelAllScheduledNotificationsAsync();