import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Campo } from './src/Campo';
import { Perfil, PERFIL_INICIAL } from './src/tipos';
import { CampoHora } from './src/CampoHora';
import { calcularMeta } from './src/calculo';

export default function App() {
  const [perfil, setPerfil] = useState<Perfil>(PERFIL_INICIAL);

  const cambiar = (cambios: Partial<Perfil>) =>
    setPerfil((actual) => ({ ...actual, ...cambios }));

  const resultado = calcularMeta(perfil);
  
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
        onChangeText={(v) => cambiar({ edad: v.replace(/\D/g, '') })} />
      <Campo etiqueta="Peso (kg)" value={perfil.peso} keyboardType="decimal-pad"
        onChangeText={(v) => cambiar({ peso: v.replace(/[^\d.,]/g, '') })} />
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
      <Campo
        etiqueta={perfil.limiteMedico ? 'Cantidad indicada por el médico (ml)' : 'Meta propia en ml (opcional)'}
        value={perfil.metaManual} keyboardType="numeric"
        onChangeText={(v) => cambiar({ metaManual: v.replace(/\D/g, '') })} />

      <Text style={s.texto}>
        {resultado.ok ? `Tu meta: ${resultado.meta} ml al día` : resultado.mensaje}
      </Text>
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