import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { useDatosGuardados } from './almacenamiento';
import { calcularMeta, crearOpciones, Opcion } from './calculo';
import { programar, programarHoy, programarDespertar, probar, desactivar, usarTono } from './notificaciones';
import { useRespuestas } from './respuestas';
import { sumarAgua, useTomado } from './agua';
import { Perfil } from './tipos';

const dos = (n: number) => String(n).padStart(2, '0');
const sinPermiso = () => Alert.alert('Falta el permiso', 'Activa las notificaciones en los ajustes.');

export function useApp() {
  const { perfil, setPerfil, elegida, setElegida, cargado } = useDatosGuardados();
  const [ocupado, setOcupado] = useState(false);
  const [, setReloj] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setReloj(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);
  useRespuestas();
  const tomado = useTomado();
  usarTono(perfil.tono);

  const cambiar = (c: Partial<Perfil>) => setPerfil((p) => ({ ...p, ...c }));
  const fijo = perfil.modo === 'fijo';
  const diaActivo = Date.now() - perfil.desperto < 18 * 60 * 60 * 1000;
  const horario = fijo
    ? perfil
    : { ...perfil, despierta: new Date(perfil.desperto).toTimeString().slice(0, 5) };
  const resultado = calcularMeta(perfil);
  const opciones = resultado.ok && (fijo || diaActivo) ? crearOpciones(resultado.meta, horario) : [];
  const opcion = opciones.find((o) => o.cada === elegida);

  useEffect(() => {
    if (!cargado) return;
    const reprogramar = async () => {
      if (opcion) {
        if (fijo) await programar(opcion);
        else await programarHoy(opcion, perfil.desperto, true);
      }
      if (!fijo && elegida !== -1) await programarDespertar(perfil.avisoDespertar, perfil.desperto);
    };
    reprogramar().catch(console.warn);
  }, [cargado]);

  let proximo = '';
  if (opcion) {
    const ahora = new Date().getHours() * 60 + new Date().getMinutes();
    const pasado = (Date.now() - perfil.desperto) / 60000;
    const horas = fijo ? opcion.horas
      : opcion.horas.filter((t) => (t - opcion.horas[0] + 1440) % 1440 > pasado);
    const falta = (t: number) => (t - ahora + 1440) % 1440 || 1440;
    const t = [...horas].sort((a, b) => falta(a) - falta(b))[0];
    if (t !== undefined) proximo = `${dos(Math.floor(t / 60))}:${dos(t % 60)}`;
  }

  const ejecutar = async (tarea: () => Promise<void>) => {
    if (ocupado) return;
    setOcupado(true);
    try { await tarea(); }
    catch (e) { console.warn(e); Alert.alert('Algo falló', 'Inténtalo de nuevo.'); }
    finally { setOcupado(false); }
  };

  const activar = (o: Opcion) => ejecutar(async () => {
    const ok = fijo ? await programar(o) : await programarHoy(o, perfil.desperto);
    if (!ok) return sinPermiso();
    if (!fijo) await programarDespertar(perfil.avisoDespertar, perfil.desperto);
    setElegida(o.cada);
  });

  const meDesperte = () => ejecutar(async () => {
    const ahora = Date.now();
    await desactivar();
    setElegida(null);
    cambiar({ desperto: ahora });
    await programarDespertar(perfil.avisoDespertar, ahora);
  });

  const cambiarModo = (modo: Perfil['modo']) => ejecutar(async () => {
    if (modo === perfil.modo) return;
    await desactivar();
    setElegida(null);
    cambiar({ modo });
    if (modo === 'flexible') await programarDespertar(perfil.avisoDespertar, perfil.desperto);
  });

  const cambiarAviso = (avisoDespertar: string) => ejecutar(async () => {
    cambiar({ avisoDespertar });
    await programarDespertar(avisoDespertar, perfil.desperto);
  });

  const probarAviso = () => ejecutar(async () => {
    if (!(await probar())) return sinPermiso();
    Alert.alert('Prueba enviada', 'Llega en unos 5 segundos.');
  });

  const apagar = () => ejecutar(async () => { await desactivar(); setElegida(-1); });

  return {
    perfil, cambiar, cargado, ocupado, fijo, diaActivo, horario, resultado, opciones, elegida,
    ml: opcion?.ml ?? 200, proximo, tomado, sumarAgua,
    activar, meDesperte, cambiarModo, cambiarAviso, probarAviso, apagar,
  };
}

export type Estado = ReturnType<typeof useApp>;