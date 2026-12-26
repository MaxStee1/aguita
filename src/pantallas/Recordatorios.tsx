import { Text } from 'react-native';
import { CampoHora } from '../CampoHora';
import { Boton, Selector, Tarjeta, textos, OpcionGrande, ConIcono } from '../ui';
import { Estado } from '../useApp';

const TONOS: [string, string][] = [
  ['default', 'Normal'], ['ascensor', 'Ascensor'], ['boton', 'Botón'],
  ['burbuja', 'Burbuja'], ['campana', 'Campana'], ['moneda', 'Moneda'],
];

export function Opciones({ app }: { app: Estado }) {
  return (
    <>
      {app.opciones.map((o) => (
        <OpcionGrande key={o.cada} icono="time" texto={`Cada ${o.cada} min · ${o.ml} ml`}
          elegida={app.elegida === o.cada} disabled={app.ocupado}
          onPress={() => app.activar(o)} />
      ))}
    </>
  );
}

export function Recordatorios({ app }: { app: Estado }) {
  const { perfil, fijo, resultado } = app;
  return (
    <>
      <ConIcono titulo icono="alarm" texto="Recordatorios" />
      <Tarjeta>
        <Selector valor={perfil.modo} onElegir={app.cambiarModo}
          opciones={[['fijo', 'Horario fijo'], ['flexible', 'Flexible']]} />
        {fijo && (
          <CampoHora etiqueta="Me levanto" value={perfil.despierta}
            onChange={(despierta) => app.cambiar({ despierta })} />
        )}
        <CampoHora etiqueta="Me acuesto" value={perfil.duerme}
          onChange={(duerme) => app.cambiar({ duerme })} />
        {!fijo && (
          <CampoHora etiqueta="Preguntarme si desperté a las" value={perfil.avisoDespertar}
            onChange={app.cambiarAviso} />
        )}
      </Tarjeta>
      <Tarjeta>
        <Text style={textos.normal}>Frecuencia</Text>
        {app.opciones.length > 0 ? <Opciones app={app} /> : (
          <Text style={textos.suave}>
            {!resultado.ok ? resultado.mensaje
              : !fijo && !app.diaActivo ? 'Toca "Me desperté" en la pantalla Hoy.'
              : 'Revisa tus horarios: no alcanza para repartir la meta.'}
          </Text>
        )}
        {app.ocupado && <Text style={textos.suave}>⏳ Programando…</Text>}
      </Tarjeta>
      <Tarjeta>
        <Text style={textos.normal}>Tono (luego vuelve a tocar tu frecuencia)</Text>
        <Selector valor={perfil.tono} opciones={TONOS} onElegir={(tono) => app.cambiar({ tono })} />
        <Boton texto="Probar notificación" secundario disabled={app.ocupado} onPress={app.probarAviso} />
        <Boton texto="Desactivar recordatorios" secundario disabled={app.ocupado} onPress={app.apagar} />
      </Tarjeta>
    </>
  );
}