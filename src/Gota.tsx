import { useEffect, useRef, useState } from 'react';
import { Animated } from 'react-native';
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg';
import { colores } from './tema';

const FORMA = 'M50 4 C50 4 92 58 92 86 A42 42 0 0 1 8 86 C8 58 50 4 50 4 Z';

export function Gota({ nivel, ancho = 180 }: { nivel: number; ancho?: number }) {
  const animado = useRef(new Animated.Value(0)).current;
  const [actual, setActual] = useState(0);

  useEffect(() => {
    const id = animado.addListener(({ value }) => setActual(value));
    return () => animado.removeListener(id);
  }, []);

  useEffect(() => {
    Animated.timing(animado, { toValue: nivel, duration: 900, useNativeDriver: false }).start();
  }, [nivel]);

  const y = 130 - actual * 128; // altura del agua
  const agua = `M0 ${y} Q25 ${y - 5} 50 ${y} T100 ${y} V135 H0 Z`;

  return (
    <Svg width={ancho} height={ancho * 1.3} viewBox="0 0 100 130" style={{ alignSelf: 'center' }}>
      <Defs>
        <ClipPath id="gota"><Path d={FORMA} /></ClipPath>
      </Defs>
      <Path d={FORMA} fill={colores.claro} />
      <G clipPath="url(#gota)">
        {actual > 0 && <Path d={agua} fill={colores.primario} />}
      </G>
      <Path d={FORMA} fill="none" stroke={colores.primario} strokeWidth={2} />
    </Svg>
  );
}