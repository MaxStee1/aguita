import { Text } from 'react-native';
import { claveDia, leerHistorial } from './historial';
import { ConIcono, Tarjeta, textos, Boton } from './ui';
import { Alert, Pressable } from 'react-native';

const dos = (n: number) => String(n).padStart(2, '0');
const minutos = (f: Date) => f.getHours() * 60 + f.getMinutes();

type Props = { horas: number[]; ml: number; onMarcar: (ml: number, t: number) => Promise<void> };

export function LineaTiempo({ horas, ml, onMarcar }: Props) {
  const tomas = leerHistorial()[claveDia()]?.tomas ?? [];
  const pos = (min: number) => {
    const d = (min - horas[0] + 1440) % 1440;
    return d > 1320 ? d - 1440 : d;
  };
  const ahora = pos(minutos(new Date()));

  const filas = horas.map((h, i) => {
    const inicio = i === 0 ? -120 : pos(h);
    const fin = i < horas.length - 1 ? pos(horas[i + 1]) : pos(h) + 120;
    const toma = tomas.find((x) => {
      const p = pos(minutos(new Date(x.t)));
      return p >= inicio && p < fin;
    });
    const estado = toma ? 'tomada' : ahora >= fin ? 'atrasada' : ahora >= pos(h) ? 'ahora' : 'luego';
    return { h, toma, estado };
  });
  const atrasadas = filas.filter((f) => f.estado === 'atrasada');

  const marcar = (lista: typeof filas) =>
    Alert.alert('¿Ya tomaste esa agua?', `Se anotarán ${lista.length * ml} ml.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sí, ya la tomé', onPress: async () => {
        for (const f of lista) {
          const d = new Date();
          d.setHours(Math.floor(f.h / 60), f.h % 60, 0, 0);
          await onMarcar(ml, d.getTime());
        }
      } },
    ]);

  return (
    <Tarjeta>
      <Text style={textos.normal}>Tu día</Text>
      {filas.map((f) => {
        const [icono, texto] = f.estado === 'tomada' ? ['checkmark-circle', `${f.toma!.ml} ml`] as const
          : f.estado === 'atrasada' ? ['close-circle-outline', 'sin registrar (toca para marcar)'] as const
          : f.estado === 'ahora' ? ['time', 'te toca ahora'] as const
          : ['ellipse-outline', 'pendiente'] as const;
        return (
          <Pressable key={f.h} disabled={f.estado !== 'atrasada'} onPress={() => marcar([f])}>
            <ConIcono icono={icono} texto={`${dos(Math.floor(f.h / 60))}:${dos(f.h % 60)} · ${texto}`} />
          </Pressable>
        );
      })}
      {atrasadas.length > 1 && (
        <Boton texto={`Marcar las ${atrasadas.length} atrasadas`} secundario onPress={() => marcar(atrasadas)} />
      )}
    </Tarjeta>
  );
}