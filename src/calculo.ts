import { Perfil } from './tipos';

export type Resultado =
  | { ok: true; meta: number }
  | { ok: false; mensaje: string };

const error = (mensaje: string): Resultado => ({ ok: false, mensaje });

export function calcularMeta(p: Perfil): Resultado {
  if (p.metaManual) {
    const manual = Number(p.metaManual);
    return manual >= 500 && manual <= 4000
      ? { ok: true, meta: manual }
      : error('La meta debe estar entre 500 y 4000 ml.');
  }
  if (p.limiteMedico) return error('Escribe la cantidad que indicó el médico.');

  const edad = Number(p.edad);
  const peso = Number(p.peso.replace(',', '.'));
  if (!p.edad || !p.peso) return error('Completa tu edad y peso.');
  if (edad < 14 || edad > 110) return error('Revisa la edad. Bajo 14 años, usa la meta que indique un médico.');
  if (!(peso >= 30 && peso <= 250)) return error('Revisa el peso.');

  // 30 ml por kilo, dentro de un mínimo y un máximo
  const [min, max] = p.sexo === 'F' ? [1600, 2500] : [2000, 3000];
  const meta = Math.min(max, Math.max(min, peso * 30));
  return { ok: true, meta: Math.round(meta / 50) * 50 };
}

export type Opcion = { cada: number; ml: number; horas: number[] };

const aMinutos = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export function crearOpciones(meta: number, p: Perfil): Opcion[] {
  const inicio = aMinutos(p.despierta);
  let fin = aMinutos(p.duerme);
  if (fin <= inicio) fin += 1440; // se acuesta después de medianoche
  fin -= 60;

  return [60, 90, 120, 180]
    .map((cada) => {
      const horas: number[] = [];
      for (let t = inicio; t <= fin; t += cada) horas.push(t % 1440);
      const ml = Math.round(meta / horas.length / 10) * 10;
      return { cada, ml, horas };
    })
    .filter((o) => o.horas.length > 0 && o.ml <= 500);
}