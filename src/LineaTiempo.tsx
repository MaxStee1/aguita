import { ComponentRef, useRef } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { claveDia, leerHistorial } from './historial';
import { colores, radios } from './tema';
import { Boton, Tarjeta, textos } from './ui';

const dos = (n: number) => String(n).padStart(2, '0');
const minutos = (f: Date) => f.getHours() * 60 + f.getMinutes();
const ASPECTO = {
  tomada: ['checkmark-circle', 'Tomada'], atrasada: ['alert-circle', 'Marcar'],
  ahora: ['time', 'Ahora'], luego: ['ellipse-outline', 'Pendiente'],
} as const;

export function calcularFilas(horas: number[]) {
  const tomas = leerHistorial()[claveDia()]?.tomas ?? [];
  const pos = (min: number) => {
    const d = (min - horas[0] + 1440) % 1440;
    return d > 1320 ? d - 1440 : d;
  };
  const ahora = pos(minutos(new Date()));
  const filas = horas.map((h, i) => {
    const inicio = i === 0 ? -120 : pos(h);
    const fin = i < horas.length - 1 ? pos(horas[i + 1]) : pos(h) + 120;
    const tomada = tomas.some((x) => {
      const p = pos(minutos(new Date(x.t)));
      return p >= inicio && p < fin;
    });
    const estado: keyof typeof ASPECTO =
      tomada ? 'tomada' : ahora >= fin ? 'atrasada' : ahora >= pos(h) ? 'ahora' : 'luego';
    return { h, estado };
  });
  const pasadas = filas.filter((f) => pos(f.h) <= ahora);
  return { filas, actual: pasadas[pasadas.length - 1] ?? filas[0] };
}

type Props = { horas: number[]; ml: number; onMarcar: (ml: number, t: number) => Promise<void> };

export function LineaTiempo({ horas, ml, onMarcar }: Props) {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const { filas, actual } = calcularFilas(horas);
  const atrasadas = filas.filter((f) => f.estado === 'atrasada');
  const hechas = filas.filter((f) => f.estado === 'tomada').length;

  const marcar = (lista: typeof filas) =>
    Alert.alert('¿Ya tomaste esa agua?', `Se anotarán ${lista.length * ml} ml.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sí, ya la tomé', onPress: async () => {
        for (const f of lista) {
          await onMarcar(ml, new Date().setHours(Math.floor(f.h / 60), f.h % 60, 0, 0));
        }
      } },
    ]);

  return (
    <Tarjeta>
      <Text style={textos.normal}>Tu día · {hechas} de {filas.length}</Text>
      <ScrollView ref={scroll} horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 10 }}
        onContentSizeChange={() => scroll.current?.scrollTo({
          x: Math.max(0, filas.indexOf(actual) - 1) * 110, animated: false })}>
        {filas.map((f) => (
          <Pressable key={f.h} disabled={f.estado !== 'atrasada'} onPress={() => marcar([f])}
            style={[s.hora, f.estado === 'tomada' && s.tomada, f === actual && s.actual]}>
            <Text style={textos.normal}>{dos(Math.floor(f.h / 60))}:{dos(f.h % 60)}</Text>
            <Ionicons name={ASPECTO[f.estado][0]} size={32} color={colores.primario} />
            <Text style={textos.suave}>{ASPECTO[f.estado][1]}</Text>
          </Pressable>
        ))}
      </ScrollView>
      {atrasadas.length > 1 && (
        <Boton texto={`Marcar las ${atrasadas.length} atrasadas`} secundario onPress={() => marcar(atrasadas)} />
      )}
    </Tarjeta>
  );
}

const s = StyleSheet.create({
  hora: { width: 100, alignItems: 'center', gap: 6, paddingVertical: 14, borderRadius: radios.tarjeta,
    borderWidth: 2, borderColor: colores.borde },
  tomada: { backgroundColor: colores.claro },
  actual: { borderColor: colores.primario, borderWidth: 3 },
});