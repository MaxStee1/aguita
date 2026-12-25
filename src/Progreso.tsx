import { StyleSheet, Text, View } from 'react-native';
import { colores } from './tema';
import { Boton, Tarjeta } from './ui';

type Props = { tomado: number; meta: number; ml: number; onTomar: () => void };

export function Progreso({ tomado, meta, ml, onTomar }: Props) {
  const porcentaje = Math.min(100, Math.round((tomado / meta) * 100));
  return (
    <Tarjeta>
      <Text style={s.grande}>{porcentaje}%</Text>
      <Text style={s.detalle}>{tomado} de {meta} ml hoy</Text>
      <View style={s.fondo}>
        <View style={[s.relleno, { width: `${porcentaje}%` }]} />
      </View>
      <Boton texto={`Ya tomé ${ml} ml`} onPress={onTomar} />
    </Tarjeta>
  );
}

const s = StyleSheet.create({
  grande: { fontSize: 48, fontWeight: '800', color: colores.primario, textAlign: 'center' },
  detalle: { fontSize: 18, color: colores.suave, textAlign: 'center' },
  fondo: { height: 18, borderRadius: 9, backgroundColor: colores.claro, overflow: 'hidden' },
  relleno: { height: 18, backgroundColor: colores.primario },
});