import { StyleSheet, Text, View } from 'react-native';
import { claveDia, leerHistorial } from '../historial';
import { colores } from '../tema';
import { ConIcono, Tarjeta, textos } from '../ui';

const NOMBRES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export function Semana() {
  const historial = leerHistorial();
  const dias = Array.from({ length: 7 }, (_, i) => {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() - (6 - i));
    const dia = historial[claveDia(fecha)];
    const ml = dia?.tomas.reduce((suma, t) => suma + t.ml, 0) ?? 0;
    const pct = dia?.meta ? Math.round((ml / dia.meta) * 100) : 0;
    return { nombre: i === 6 ? 'Hoy' : NOMBRES[fecha.getDay()], ml, pct };
  });
  const conDatos = dias.filter((d) => d.ml > 0);
  const promedio = conDatos.length
    ? Math.round(conDatos.reduce((suma, d) => suma + d.ml, 0) / conDatos.length) : 0;

  return (
    <>
      <ConIcono titulo icono="stats-chart" texto="Últimos 7 días" />
      <Tarjeta>
        <View style={s.grafico}>
          {dias.map((d) => (
            <View key={d.nombre} style={s.columna}>
              <Text style={s.chico}>{d.ml ? `${d.pct}%` : '—'}</Text>
              <View style={s.barra}>
                <View style={[s.relleno, { height: `${Math.min(100, d.pct)}%` }]} />
              </View>
              <Text style={s.chico}>{d.nombre}</Text>
            </View>
          ))}
        </View>
      </Tarjeta>
      <Tarjeta>
        <Text style={textos.normal}>Metas cumplidas: {dias.filter((d) => d.pct >= 100).length} de 7</Text>
        <Text style={textos.normal}>Promedio registrado: {promedio} ml al día</Text>
        {dias.map((d) => (
          <Text key={d.nombre} style={textos.suave}>{d.nombre}: {d.ml} ml</Text>
        ))}
      </Tarjeta>
    </>
  );
}

const s = StyleSheet.create({
  grafico: { flexDirection: 'row', gap: 8 },
  columna: { flex: 1, alignItems: 'center', gap: 6 },
  barra: { width: '100%', height: 160, justifyContent: 'flex-end', borderRadius: 10,
    overflow: 'hidden', backgroundColor: colores.claro },
  relleno: { backgroundColor: colores.primario },
  chico: { fontSize: 13, color: colores.texto },
});