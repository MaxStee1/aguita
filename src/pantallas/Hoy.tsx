import { Text } from 'react-native';
import { Progreso } from '../Progreso';
import { Boton, Tarjeta, textos } from '../ui';
import { Estado } from '../useApp';
import { Opciones } from './Recordatorios';

export function Hoy({ app }: { app: Estado }) {
  const { resultado, fijo, diaActivo } = app;
  return (
    <>
      <Text style={textos.titulo}>Hoy 💧</Text>
      {!fijo && (
        <Boton onPress={app.meDesperte} disabled={app.ocupado} secundario={diaActivo}
          texto={diaActivo ? `Despertaste a las ${app.horario.despierta} · Reiniciar` : '☀️ Me desperté'} />
      )}
      {resultado.ok ? (
        <Progreso tomado={app.tomado} meta={resultado.meta} ml={app.ml}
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
          <Text style={textos.normal}>
            {resultado.ok && app.tomado >= resultado.meta ? '🎉 Por hoy no hay más avisos'
              : app.proximo ? `⏰ Próximo aviso: ${app.proximo}` : 'No hay más avisos programados'}
          </Text>
        </Tarjeta>
      )}
    </>
  );
}