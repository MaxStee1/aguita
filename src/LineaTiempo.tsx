import { Text } from 'react-native';
import { claveDia, leerHistorial } from './historial';
import { ConIcono, Tarjeta, textos } from './ui';

const dos = (n: number) => String(n).padStart(2, '0');
const minutos = (f: Date) => f.getHours() * 60 + f.getMinutes();

export function LineaTiempo({ horas }: { horas: number[] }) {
  const tomas = leerHistorial()[claveDia()]?.tomas ?? [];
  // minutos desde el primer aviso (negativo si fue hasta 2 horas antes)
  const pos = (min: number) => {
    const d = (min - horas[0] + 1440) % 1440;
    return d > 1320 ? d - 1440 : d;
  };
  const ahora = pos(minutos(new Date()));

  return (
    <Tarjeta>
      <Text style={textos.normal}>Tu día</Text>
      {horas.map((h, i) => {
        const inicio = i === 0 ? -120 : pos(h);
        const fin = i < horas.length - 1 ? pos(horas[i + 1]) : pos(h) + 120;
        const toma = tomas.find((x) => {
          const p = pos(minutos(new Date(x.t)));
          return p >= inicio && p < fin;
        });
        const [icono, estado] = toma ? ['checkmark-circle', `${toma.ml} ml`] as const
          : ahora >= fin ? ['close-circle-outline', 'sin registrar'] as const
          : ahora >= pos(h) ? ['time', 'te toca ahora'] as const
          : ['ellipse-outline', 'pendiente'] as const;
        return (
          <ConIcono key={h} icono={icono}
            texto={`${dos(Math.floor(h / 60))}:${dos(h % 60)} · ${estado}`} />
        );
      })}
    </Tarjeta>
  );
}