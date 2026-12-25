import { Text } from 'react-native';
import { Gota } from './Gota';
import { Boton, Tarjeta, textos } from './ui';

type Props = { tomado: number; meta: number; ml: number; onTomar: () => void; onDeshacer: () => void };

export function Progreso({ tomado, meta, ml, onTomar, onDeshacer }: Props) {
  const nivel = Math.min(1, tomado / meta);
  return (
    <Tarjeta>
      <Gota nivel={nivel} />
      <Text style={[textos.titulo, { textAlign: 'center' }]}>{Math.round(nivel * 100)}%</Text>
      <Text style={[textos.suave, { textAlign: 'center' }]}>
        {nivel === 1 ? '¡Meta cumplida! 🎉' : `${tomado} de ${meta} ml hoy`}
      </Text>
      <Boton texto={`Ya tomé ${ml} ml`} onPress={onTomar} />
      {tomado > 0 && <Boton texto="Deshacer" secundario onPress={onDeshacer} />}
    </Tarjeta>
  );
}