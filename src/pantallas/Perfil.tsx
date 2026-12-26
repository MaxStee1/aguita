import { Switch, Text, View } from 'react-native';
import { Campo } from '../Campo';
import { Selector, Tarjeta, textos, Boton, ConIcono } from '../ui';
import { Estado } from '../useApp';

export function Perfil({ app, onVerBienvenida }: { app: Estado; onVerBienvenida: () => void }) {
  const { perfil, cambiar, resultado } = app;
  return (
    <>
      <ConIcono titulo icono="person" texto="Perfil" />
      <Tarjeta>
        <Selector valor={perfil.sexo} onElegir={(sexo) => cambiar({ sexo })}
          opciones={[['F', 'Mujer'], ['M', 'Hombre']]} />
        <Campo etiqueta="Edad" value={perfil.edad} keyboardType="numeric"
          onChangeText={(v) => cambiar({ edad: v.replace(/\D/g, '') })} />
        <Campo etiqueta="Peso (kg)" value={perfil.peso} keyboardType="decimal-pad"
          onChangeText={(v) => cambiar({ peso: v.replace(/[^\d.,]/g, '') })} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Switch value={perfil.limiteMedico} onValueChange={(limiteMedico) => cambiar({ limiteMedico })} />
          <Text style={[textos.suave, { flex: 1 }]}>
            Tengo líquidos limitados por un médico, enfermedad renal o cardíaca, o tomo diuréticos
          </Text>
        </View>
        <Campo etiqueta={perfil.limiteMedico ? 'Cantidad indicada por el médico (ml)' : 'Meta propia en ml (opcional)'}
          value={perfil.metaManual} keyboardType="numeric"
          onChangeText={(v) => cambiar({ metaManual: v.replace(/\D/g, '') })} />
      </Tarjeta>
      <Tarjeta>
        <Text style={textos.normal}>
          {resultado.ok ? `Tu meta: ${resultado.meta} ml al día` : resultado.mensaje}
        </Text>
        <Text style={textos.suave}>Es una estimación y no reemplaza una indicación médica.</Text>
      </Tarjeta>
      <Boton texto="Ver la bienvenida otra vez" secundario
        onPress={onVerBienvenida} />
    </>
  );
}