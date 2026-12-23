import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native'; // NUEVO: Alert
import { Campo } from './src/Campo';
import { CampoHora } from './src/CampoHora';
import { Perfil, PERFIL_INICIAL } from './src/tipos';
import { calcularMeta, crearOpciones, Opcion } from './src/calculo'; // NUEVO: Opcion
import { programar, probar, desactivar } from './src/notificaciones'; // NUEVO

export default function App() {
  const [perfil, setPerfil] = useState<Perfil>(PERFIL_INICIAL);
  const [elegida, setElegida] = useState<number | null>(null);

  const cambiar = (cambios: Partial<Perfil>) =>
    setPerfil((actual) => ({ ...actual, ...cambios }));

  const resultado = calcularMeta(perfil);
  const opciones = resultado.ok ? crearOpciones(resultado.meta, perfil) : [];

  // NUEVO
  const sinPermiso = () =>
    Alert.alert('Falta el permiso', 'Activa las notificaciones en los ajustes.');

  // NUEVO
  const activar = async (o: Opcion) => {
    if (!(await programar(o))) return sinPermiso();
    setElegida(o.cada);
    Alert.alert('Listo', `${o.horas.length} recordatorios diarios activados.`);
  };

  return (
    <ScrollView contentContainerStyle={s.pantalla} keyboardShouldPersistTaps="handled">
      <Text style={s.titulo}>Agüita</Text>

      <View style={s.fila}>
        {(['F', 'M'] as const).map((sexo) => (
          <Pressable key={sexo} style={[s.chip, perfil.sexo === sexo && s.elegido]}
            onPress={() => cambiar({ sexo })}>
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

      {opciones.map((o) => (
        <Pressable key={o.cada} style={[s.opcion, elegida === o.cada && s.elegido]}
          onPress={() => activar(o)}>{/* NUEVO: activar */}
          <Text style={s.texto}>Cada {o.cada} min: {o.ml} ml ({o.horas.length} avisos)</Text>
        </Pressable>
      ))}

      {resultado.ok && opciones.length === 0 && (
        <Text style={s.texto}>Revisa tus horarios: no alcanza para repartir la meta.</Text>
      )}

      {/* NUEVO: dos botones */}
      <Pressable style={s.opcion}
        onPress={async () => { if (!(await probar())) sinPermiso(); }}>
        <Text style={s.texto}>Probar notificación</Text>
      </Pressable>
      <Pressable style={s.opcion}
        onPress={async () => { await desactivar(); setElegida(null); }}>
        <Text style={s.texto}>Desactivar recordatorios</Text>
      </Pressable>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  pantalla: { flexGrow: 1, padding: 24, paddingTop: 56, paddingBottom: 48, gap: 14, backgroundColor: '#F2FAFC' },
  titulo: { fontSize: 34, fontWeight: '800', color: '#075A7A' },
  texto: { fontSize: 18, color: '#10333F' },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  chip: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 20, borderWidth: 1, borderColor: '#7FB4C6' },
  opcion: { padding: 16, borderRadius: 12, borderWidth: 2, borderColor: '#7FB4C6', backgroundColor: '#fff' },
  elegido: { backgroundColor: '#BDE6F2', borderColor: '#075A7A' },
});