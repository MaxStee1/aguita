import { Text } from 'react-native';
import { Progreso } from '../Progreso';
import { Boton, Tarjeta, textos, ConIcono } from '../ui';
import { Estado } from '../useApp';
import { Opciones } from './Recordatorios';
import { LineaTiempo, calcularFilas } from '../LineaTiempo';

export function Hoy({ app }: { app: Estado }) {
  const { resultado, fijo, diaActivo } = app;
  return (
    <>
      <ConIcono titulo icono="water" texto="Hoy" />
      {!fijo && (
        <Boton onPress={app.meDesperte} disabled={app.ocupado} secundario={diaActivo}
          texto={diaActivo ? `Despertaste a las ${app.horario.despierta} · Reiniciar` : '☀️ Me desperté'} />
      )}
      {resultado.ok ? (
        <Progreso tomado={app.tomado} meta={resultado.meta} ml={app.ml}
          yaTomo={calcularFilas(app.horas).actual?.estado === 'tomada'}
          onTomar={() => app.sumarAgua(app.ml)} 
          onDeshacer={() => app.sumarAgua(-app.ml)}
        />
      ) : (
        <Tarjeta><Text style={textos.normal}>{resultado.mensaje}</Text></Tarjeta>
      )}
      {!fijo && diaActivo && !app.elegida ? (
        <Tarjeta>
          <Text style={textos.normal}>Elige cada cuánto avisarte</Text>
          <Opciones app={app} />
        </Tarjeta>
      ) : (
        <Tarjeta>
          <ConIcono
            icono={resultado.ok && app.tomado >= resultado.meta ? 'checkmark-circle' : 'alarm'}
            texto={resultado.ok && app.tomado >= resultado.meta ? 'Por hoy no hay más avisos'
              : app.proximo ? `Próximo aviso: ${app.proximo}` : 'No hay más avisos programados'} />
        </Tarjeta>
      )}
      {app.horas.length > 0 && <LineaTiempo horas={app.horas} ml={app.ml} onMarcar={app.sumarAgua} />}
    </>
  );
}