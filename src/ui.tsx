import { ComponentProps } from 'react';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colores, radios } from './tema';

export function Tarjeta({ children }: { children: ReactNode }) {
  return <View style={s.tarjeta}>{children}</View>;
}

type BotonProps = { texto: string; onPress: () => void; disabled?: boolean; secundario?: boolean };

export function Boton({ texto, onPress, disabled, secundario }: BotonProps) {
  return (
    <Pressable onPress={onPress} disabled={disabled}
      style={({ pressed }) => [s.boton, secundario && s.secundario, (pressed || disabled) && { opacity: 0.6 }]}>
      <Text style={[s.textoBoton, secundario && { color: colores.primario }]}>{texto}</Text>
    </Pressable>
  );
}

type OpcionProps = {
  icono: ComponentProps<typeof Ionicons>['name'];
  texto: string; elegida: boolean; onPress: () => void; disabled?: boolean;
};

export function OpcionGrande({ icono, texto, elegida, onPress, disabled }: OpcionProps) {
  return (
    <Pressable onPress={onPress} disabled={disabled}
      style={[{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderWidth: 2,
        borderRadius: radios.campo, borderColor: colores.borde, backgroundColor: colores.tarjeta },
        elegida && { borderColor: colores.primario, backgroundColor: colores.claro }]}>
      <Ionicons name={icono} size={28} color={colores.primario} />
      <Text style={[textos.normal, { flex: 1 }]}>{texto}</Text>
      <Ionicons name={elegida ? 'checkmark-circle' : 'ellipse-outline'} size={26} color={colores.primario} />
    </Pressable>
  );
}

type SelectorProps<T extends string> = { opciones: [T, string][]; valor: T; onElegir: (v: T) => void };

export function Selector<T extends string>({ opciones, valor, onElegir }: SelectorProps<T>) {
  return (
    <View style={s.fila}>
      {opciones.map(([id, nombre]) => (
        <Pressable key={id} onPress={() => onElegir(id)} style={[s.chip, id === valor && s.chipActivo]}>
          <Text style={textos.normal}>{nombre}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export const textos = StyleSheet.create({
  titulo: { fontSize: 30, fontWeight: '800', color: colores.texto },
  normal: { fontSize: 18, color: colores.texto },
  suave: { fontSize: 16, color: colores.suave },
});

const s = StyleSheet.create({
  tarjeta: { backgroundColor: colores.tarjeta, borderRadius: radios.tarjeta, padding: 20, gap: 12, elevation: 3 },
  boton: { backgroundColor: colores.primario, borderRadius: radios.boton, padding: 16, alignItems: 'center', borderWidth: 2, borderColor: colores.primario },
  secundario: { backgroundColor: colores.tarjeta, borderColor: colores.borde },
  textoBoton: { color: '#fff', fontSize: 19, fontWeight: '700', textAlign: 'center' },
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: { paddingVertical: 10, paddingHorizontal: 18, borderRadius: radios.boton, borderWidth: 2, borderColor: colores.borde },
  chipActivo: { backgroundColor: colores.claro, borderColor: colores.primario },
});

export function ConIcono({ icono, texto, titulo }:
  { icono: ComponentProps<typeof Ionicons>['name']; texto: string; titulo?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Ionicons name={icono} size={titulo ? 32 : 22} color={colores.primario} />
      <Text style={[titulo ? textos.titulo : textos.normal, { flexShrink: 1 }]}>{texto}</Text>
    </View>
  );
}