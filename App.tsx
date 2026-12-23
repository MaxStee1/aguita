import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Campo } from './src/Campo';
import { Perfil, PERFIL_INICIAL } from './src/tipos';
import { CampoHora } from './src/CampoHora';

export default function App() {
  const [perfil, setPerfil] = useState<Perfil>(PERFIL_INICIAL);

  const cambiar = (cambios: Partial<Perfil>) =>
    setPerfil((actual) => ({ ...actual, ...cambios }));

  return (
    <ScrollView contentContainerStyle={s.pantalla} keyboardShouldPersistTaps="handled">
      <Text style={s.titulo}>Agüita</Text>

      <View style={s.fila}>
        {(['F', 'M'] as const).map((sexo) => (
          <Pressable
            key={sexo}
            style={[s.chip, perfil.sexo === sexo && s.elegido]}
            onPress={() => cambiar({ sexo })}
          >
            <Text style={s.texto}>{sexo === 'F' ? 'Mujer' : 'Hombre'}</Text>
          </Pressable>
        ))}
      </View>

      <Campo etiqueta="Edad" value={perfil.edad} keyboardType="numeric"
        onChangeText={(edad) => cambiar({ edad })} />
      <Campo etiqueta="Peso (kg)" value={perfil.peso} keyboardType="decimal-pad"
        onChangeText={(peso) => cambiar({ peso })} />
      <CampoHora etiqueta="Me levanto" value={perfil.despierta}
        onChange={(despierta) => cambiar({ despierta })} />
      <CampoHora etiqueta="Me acuesto" value={perfil.duerme}
        onChange={(duerme) => cambiar({ duerme })} />

      <View style={s.fila}>
        <Switch value={perfil.limiteMedico}
          onValueChange={(limiteMedico) => cambiar({ limiteMedico })} />
        <Text style={[s.texto, { flex: 1 }]}>
          Tengo líquidos limitados por un médico, enfermedad renal o cardíaca, o tomo diuréticos
        </Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  pantalla: { flexGrow: 1, padding: 24, paddingTop: 56, gap: 14, backgroundColor: '#F2FAFC' },
  titulo: { fontSize: 34, fontWeight: '800', color: '#075A7A' },
  texto: { fontSize: 18, color: '#10333F' },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  chip: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 20, borderWidth: 1, borderColor: '#7FB4C6' },
  elegido: { backgroundColor: '#BDE6F2', borderColor: '#075A7A' },
});