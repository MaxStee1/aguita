import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colores, radios } from './tema';

type Props = {
  etiqueta: string;
  value: string; // "HH:MM"
  onChange: (hora: string) => void;
};

const dos = (n: number) => String(n).padStart(2, '0');

export function CampoHora({ etiqueta, value, onChange }: Props) {
  const abrir = () => {
    const [horas, minutos] = value.split(':').map(Number);
    const fecha = new Date();
    fecha.setHours(horas, minutos, 0, 0);

    DateTimePickerAndroid.open({
      value: fecha,
      mode: 'time',
      is24Hour: true,
      onValueChange: (_, elegida) =>
        onChange(`${dos(elegida.getHours())}:${dos(elegida.getMinutes())}`),
    });
  };

  return (
    <View style={s.caja}>
      <Text style={s.etiqueta}>{etiqueta}</Text>
      <Pressable style={s.boton} onPress={abrir}>
        <Text style={s.hora}>{value}</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  caja: { gap: 4 },
  etiqueta: { fontSize: 18, color: '#10333F' },
  boton: { borderWidth: 1, borderColor: colores.borde, borderRadius: radios.campo, padding: 12, backgroundColor: '#fff' },
  hora: { fontSize: 20, color: '#10333F' },
});