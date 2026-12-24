import { Pressable, Text, View } from 'react-native';
import { Perfil } from './tipos';

const hoy = () => new Date().toDateString();
export const tomadoHoy = (p: Perfil) => (p.fechaTomado === hoy() ? p.tomado : 0);
export const sumarAgua = (p: Perfil, ml: number): Perfil =>
  ({ ...p, tomado: tomadoHoy(p) + ml, fechaTomado: hoy() });

type Props = { tomado: number; meta: number; ml: number; onTomar: () => void };

export function Progreso({ tomado, meta, ml, onTomar }: Props) {
  const porcentaje = Math.min(100, Math.round((tomado / meta) * 100));
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ fontSize: 18 }}>Hoy: {tomado} de {meta} ml</Text>
      <View style={{ height: 16, borderRadius: 8, backgroundColor: '#D5E8EE' }}>
        <View style={{ height: 16, borderRadius: 8, width: `${porcentaje}%`, backgroundColor: '#1791B8' }} />
      </View>
      <Pressable onPress={onTomar} style={{ padding: 14, borderRadius: 12, backgroundColor: '#075A7A' }}>
        <Text style={{ fontSize: 18, color: '#fff', textAlign: 'center' }}>Ya tomé {ml} ml</Text>
      </Pressable>
    </View>
  );
}