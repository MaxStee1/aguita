import { useState } from 'react';
import { Pressable } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { colores } from '../tema';
import { ScrollView, Text } from 'react-native';
import { Campo } from '../Campo';
import { CampoHora } from '../CampoHora';
import { Gota } from '../Gota';
import { Boton, Selector, textos, OpcionGrande } from '../ui';
import { Estado } from '../useApp';
import { Opciones } from './Recordatorios';


const TITULOS = ['Hola, soy Agüita 💧', '¿Cuál es tu sexo?', 'Cuéntame de ti',
  '¿Un médico limitó tus líquidos?', '¿Cómo son tus días?', '¡Tu meta está lista!'];
const ULTIMO = TITULOS.length - 1;

export function Bienvenida({ app, onTerminar, onCerrar }:
  { app: Estado; onTerminar: () => void; onCerrar?: () => void }) {
  const [paso, setPaso] = useState(0);
  const [medico, setMedico] = useState<'si' | 'no' | ''>('');
  const { perfil, cambiar, resultado, fijo } = app;

  const puedeSeguir =
    paso === 2 ? !!perfil.edad && !!perfil.peso
    : paso === 3 ? medico !== '' && resultado.ok
    : true;

  return (
    <ScrollView keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24, gap: 16 }}>
      {onCerrar && (
        <Pressable onPress={onCerrar} accessibilityLabel="Cerrar" style={{ alignSelf: 'flex-end', padding: 8 }}>
          <Ionicons name="close" size={32} color={colores.suave} />
        </Pressable>
      )}
      <Gota nivel={paso / ULTIMO} ancho={paso === 0 ? 180 : 100} />
      <Text style={[textos.titulo, { textAlign: 'center' }]}>{TITULOS[paso]}</Text>

      {paso === 0 && (
        <Text style={[textos.normal, { textAlign: 'center' }]}>
          Te ayudo a acordarte de tomar agua. Son unas pocas preguntas.
        </Text>
      )}

      {paso === 1 && (['F', 'M'] as const).map((sexo) => (
        <OpcionGrande key={sexo} icono={sexo === 'F' ? 'female' : 'male'}
          texto={sexo === 'F' ? 'Mujer' : 'Hombre'}
          elegida={perfil.sexo === sexo} onPress={() => cambiar({ sexo })} />
      ))}

      {paso === 2 && (
        <>
          <Campo etiqueta="Edad" value={perfil.edad} keyboardType="numeric"
            onChangeText={(v) => cambiar({ edad: v.replace(/\D/g, '') })} />
          <Campo etiqueta="Peso (kg)" value={perfil.peso} keyboardType="decimal-pad"
            onChangeText={(v) => cambiar({ peso: v.replace(/[^\d.,]/g, '') })} />
        </>
      )}

      {paso === 3 && (
        <>
          <Text style={textos.suave}>Por ejemplo, por enfermedad renal o cardíaca, o porque tomas diuréticos.</Text>
          <Selector valor={medico} opciones={[['no', 'No'], ['si', 'Sí']]}
            onElegir={(v) => {
              setMedico(v);
              cambiar(v === 'si' ? { limiteMedico: true } : { limiteMedico: false, metaManual: '' });
            }} />
          {medico !== '' && (medico === 'si' || perfil.metaManual !== '' || !resultado.ok) && (
            <Campo etiqueta="Cantidad diaria indicada por el médico (ml)" value={perfil.metaManual}
              keyboardType="numeric"
              onChangeText={(v) => cambiar({ metaManual: v.replace(/\D/g, '') })} />
          )}
          {medico !== '' && !resultado.ok && <Text style={textos.suave}>{resultado.mensaje}</Text>}
        </>
      )}

      {paso === 4 && (
        <>
          <Selector valor={perfil.modo} onElegir={app.cambiarModo}
            opciones={[['fijo', 'Horario fijo'], ['flexible', 'Cambian seguido']]} />
          {fijo && (
            <CampoHora etiqueta="Me levanto" value={perfil.despierta}
              onChange={(despierta) => cambiar({ despierta })} />
          )}
          <CampoHora etiqueta="Me acuesto" value={perfil.duerme}
            onChange={(duerme) => cambiar({ duerme })} />
        </>
      )}

      {paso === ULTIMO && resultado.ok && (
        <>
          <Text style={[textos.titulo, { textAlign: 'center' }]}>{resultado.meta} ml al día</Text>
          <Text style={textos.suave}>Es una estimación y no reemplaza una indicación médica.</Text>
          {!fijo && !app.diaActivo ? (
            <Boton texto="☀️ Me desperté" onPress={app.meDesperte} />
          ) : (
            <>
              <Text style={textos.normal}>¿Cada cuánto te aviso?</Text>
              <Opciones app={app} />
            </>
          )}
          <Text style={textos.suave}>Para que los avisos no fallen, en los ajustes del teléfono pon la batería de Agüita en "Sin restricciones".</Text>
        </>
      )}

      <Boton texto={paso === ULTIMO ? 'Empezar' : 'Siguiente'} disabled={!puedeSeguir}
        onPress={() => (paso === ULTIMO ? onTerminar() : setPaso(paso + 1))} />
      {paso > 0 && <Boton texto="Atrás" secundario onPress={() => setPaso(paso - 1)} />}
    </ScrollView>
  );
}