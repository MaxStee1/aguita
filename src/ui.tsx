import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colores, radios } from './tema';

export function Tarjeta({ children }: { children: ReactNode }) {
  return <View style={s.tarjeta}>{children}</View>;
}

export function Boton({ texto, onPress }: { texto: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.boton, pressed && { opacity: 0.7 }]}>
      <Text style={s.textoBoton}>{texto}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  tarjeta: { backgroundColor: colores.tarjeta, borderRadius: radios.tarjeta, padding: 20, gap: 12, elevation: 3 },
  boton: { backgroundColor: colores.primario, borderRadius: radios.boton, padding: 16, alignItems: 'center' },
  textoBoton: { color: '#fff', fontSize: 20, fontWeight: '700' },
});