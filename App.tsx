import { useState } from 'react';
import { useDatosGuardados } from './src/almacenamiento';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Campo } from './src/Campo';
import { CampoHora } from './src/CampoHora';
import { Perfil } from './src/tipos';
import { calcularMeta, crearOpciones, Opcion } from './src/calculo';
import { programar, programarHoy, programarDespertar, probar, desactivar, usarTono } from './src/notificaciones';
import { Progreso, tomadoHoy, sumarAgua } from './src/Progreso';
import { useRespuestas } from './src/useRespuestas';

export default function App() {
  const { perfil, setPerfil, elegida, setElegida, cargado } = useDatosGuardados();
  useRespuestas(cargado, perfil, setPerfil);
  usarTono(perfil.tono);
  const [ocupado, setOcupado] = useState(false);

  const ejecutar = async (tarea: () => Promise<void>) => {
    if (ocupado) return;
    setOcupado(true);
    try {
      await tarea();
    } catch (e) {
      console.warn(e);
      Alert.alert('Algo falló', 'Inténtalo de nuevo.');
    } finally {
      setOcupado(false);
    }
  };

  const cambiar = (cambios: Partial<Perfil>) =>
    setPerfil((actual) => ({ ...actual, ...cambios }));

  const cambiarModo = async (modo: Perfil['modo']) => {
    if (modo === perfil.modo) return;
    await desactivar(); // apaga los avisos del modo anterior
    setElegida(null);
    cambiar({ modo });
    if (modo === 'flexible') await programarDespertar(perfil.avisoDespertar, perfil.desperto);
  };

  const resultado = calcularMeta(perfil);
  const fijo = perfil.modo === 'fijo';
  const diaActivo = Date.now() - perfil.desperto < 18 * 60 * 60 * 1000;
  const horario = fijo
    ? perfil
    : { ...perfil, despierta: new Date(perfil.desperto).toTimeString().slice(0, 5) };
  const opciones = resultado.ok && (fijo || diaActivo)
    ? crearOpciones(resultado.meta, horario)
    : [];

  const meDesperte = async () => {
    const ahora = Date.now();
    await desactivar();
    setElegida(null);
    cambiar({ desperto: ahora });
    await programarDespertar(perfil.avisoDespertar, ahora);
  };

  const sinPermiso = () =>
    Alert.alert('Falta el permiso', 'Activa las notificaciones en los ajustes.');

  const activar = async (o: Opcion) => {
    const ok = fijo ? await programar(o) : await programarHoy(o, perfil.desperto);
    if (!ok) return sinPermiso();
    if (!fijo) await programarDespertar(perfil.avisoDespertar, perfil.desperto);
    setElegida(o.cada);
    Alert.alert('Listo', fijo ? 'Recordatorios diarios activados.' : 'Recordatorios activados para hoy.');
  };;

  return (
    <ScrollView contentContainerStyle={s.pantalla} keyboardShouldPersistTaps="handled">
      <Text style={s.titulo}>Agüita</Text>

      <View style={s.fila}>
        {(['fijo', 'flexible'] as const).map((modo) => (
          <Pressable key={modo} style={[s.chip, perfil.modo === modo && s.elegido]}
            onPress={() => cambiarModo(modo)}>
            <Text style={s.texto}>{modo === 'fijo' ? 'Horario fijo' : 'Flexible'}</Text>
          </Pressable>
        ))}
      </View>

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
      {perfil.modo === 'fijo' && (
        <CampoHora etiqueta="Me levanto" value={perfil.despierta}
          onChange={(despierta) => cambiar({ despierta })} />
      )}
      <CampoHora etiqueta="Me acuesto" value={perfil.duerme}
        onChange={(duerme) => cambiar({ duerme })} />
      {!fijo && (
        <CampoHora etiqueta="Preguntarme si desperté a las" value={perfil.avisoDespertar}
          onChange={async (avisoDespertar) => {
            cambiar({ avisoDespertar });
            await programarDespertar(avisoDespertar, perfil.desperto);
          }} />
      )}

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

      {!fijo && (
        <Pressable style={s.opcion} disabled={ocupado} onPress={() => ejecutar(meDesperte)}>
          <Text style={s.texto}>
            {diaActivo
              ? `Día iniciado a las ${horario.despierta}. Tocar para reiniciar`
              : '☀️ Me desperté'}
          </Text>
        </Pressable>
      )}

      {resultado.ok && (() => {
        const ml = opciones.find((o) => o.cada === elegida)?.ml ?? 200;
        return (
          <Progreso tomado={tomadoHoy(perfil)} meta={resultado.meta} ml={ml}
            onTomar={() => setPerfil((p) => sumarAgua(p, ml))} />
        );
      })()}

      {opciones.map((o) => (
        <Pressable key={o.cada} disabled={ocupado}
          style={[s.opcion, elegida === o.cada && s.elegido]}
          onPress={() => ejecutar(() => activar(o))}>
          <Text style={s.texto}>Cada {o.cada} min: {o.ml} ml ({o.horas.length} avisos)</Text>
        </Pressable>
      ))}
      
      {resultado.ok && (fijo || diaActivo) && opciones.length === 0 && (
        <Text style={s.texto}>Revisa tus horarios: no alcanza para repartir la meta.</Text>
      )}

      <Text style={s.texto}>Tono (luego vuelve a tocar tu opción)</Text>
        <View style={[s.fila, { flexWrap: 'wrap' }]}>
          {['default', 'ascensor', 'boton', 'burbuja', 'campana', 'moneda'].map((tono) => (
            <Pressable key={tono} style={[s.chip, perfil.tono === tono && s.elegido]}
              onPress={() => cambiar({ tono })}>
              <Text style={s.texto}>{tono === 'default' ? 'Normal' : tono}</Text>
            </Pressable>
          ))}
        </View>

      <Pressable style={s.opcion} disabled={ocupado}
        onPress={() => ejecutar(async () => {
          if (!(await probar())) return sinPermiso();
          Alert.alert('Prueba enviada', 'Llega en unos 5 segundos.');
        })}>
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