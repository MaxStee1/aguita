import { Dispatch, SetStateAction, useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { posponer } from './notificaciones';
import { sumarAgua } from './Progreso';
import { Perfil } from './tipos';

export function useRespuestas(
  cargado: boolean, perfil: Perfil, setPerfil: Dispatch<SetStateAction<Perfil>>,
) {
  const respuesta = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (!cargado || !respuesta) return;
    const { actionIdentifier: accion, notification } = respuesta;
    if (accion !== 'tome' && accion !== 'luego') return;

    const { identifier, content } = notification.request;
    const clave = `${identifier}-${notification.date}-${accion}`;
    if (clave === perfil.ultimaRespuesta) return; // ya se procesó

    const ml = Number(content.data.ml);
    Notifications.dismissNotificationAsync(identifier);
    if (accion === 'luego') posponer(ml);
    setPerfil((p) => {
      const nuevo = { ...p, ultimaRespuesta: clave };
      return accion === 'tome' ? sumarAgua(nuevo, ml) : nuevo;
    });
  }, [cargado, respuesta, perfil.ultimaRespuesta]);
}