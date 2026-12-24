import { useEffect, useState } from 'react';
import Storage from 'expo-sqlite/kv-store';
import { Perfil, PERFIL_INICIAL } from './tipos';

const CLAVE = 'datos';

export function useDatosGuardados() {
  const [perfil, setPerfil] = useState<Perfil>(PERFIL_INICIAL);
  const [elegida, setElegida] = useState<number | null>(null);
  const [cargado, setCargado] = useState(false);

  // Al abrir la app: leer lo guardado
  useEffect(() => {
    Storage.getItem(CLAVE)
      .then((texto) => {
        if (texto) {
          const datos = JSON.parse(texto);
          setPerfil({ ...PERFIL_INICIAL, ...datos.perfil });
          setElegida(datos.elegida);
        }
        setCargado(true);
      })
      .catch((e) => console.warn('No se pudo leer:', e));
  }, []);

  // Cada vez que algo cambia: guardar
  useEffect(() => {
    if (!cargado) return; // evita pisar lo guardado antes de leerlo
    Storage.setItem(CLAVE, JSON.stringify({ perfil, elegida }))
      .catch((e) => console.warn('No se pudo guardar:', e));
  }, [perfil, elegida, cargado]);

  return { perfil, setPerfil, elegida, setElegida, cargado };
}