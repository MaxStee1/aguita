import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';

type Props = TextInputProps & { etiqueta: string };

export function Campo({ etiqueta, ...props }: Props) {
  return (
    <View style={s.caja}>
      <Text style={s.etiqueta}>{etiqueta}</Text>
      <TextInput style={s.input} {...props} />
    </View>
  );
}

const s = StyleSheet.create({
  caja: { gap: 4 },
  etiqueta: { fontSize: 18, color: '#10333F' },
  input: { fontSize: 20, borderWidth: 1, borderColor: '#7FB4C6', borderRadius: 8, padding: 10, color: '#10333F', backgroundColor: '#fff' },
});