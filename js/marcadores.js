import { ICONOS } from './iconos.js';
import { TIPOS, COLORES, COLOR_PROPIA, COLOR_SIN_SERVICIO, ICONO_TIPO, funciona } from './fuentes.js';
const PREFIJO = 'marcador-';
const MARCADOR_PROPIA = PREFIJO + 'propia';
const SIN_SERVICIO = '-sin-servicio';
export const marcadorDe = (fuente) =>
  (fuente.propia ? MARCADOR_PROPIA : PREFIJO + fuente.tipo + (funciona(fuente) ? '' : SIN_SERVICIO));
export function ordenDe(fuente) {
  if (fuente.propia) return 20;
  const base = { beber_singular: 3, juegos_agua: 2, ornamental: 1, mascotas: 1 }[fuente.tipo] || 0;
  return funciona(fuente) ? base + 10 : base;
}
export function crearMarcadores(mapa) {
  const escala = Math.max(2, Math.ceil(window.devicePixelRatio || 1));
  for (const tipo of TIPOS) {
    for (const [sufijo, color] of [['', COLORES[tipo]], [SIN_SERVICIO, COLOR_SIN_SERVICIO]]) {
      mapa.addImage(PREFIJO + tipo + sufijo, dibujarMarcador(ICONO_TIPO[tipo], color, escala), { pixelRatio: escala });
      mapa.addImage(PREFIJO + tipo + sufijo + ELEGIDO, dibujarMarcador(ICONO_TIPO[tipo], color, escala, true), { pixelRatio: escala });
    }
  }
  mapa.addImage(MARCADOR_PROPIA, dibujarMarcador('chincheta', COLOR_PROPIA, escala), { pixelRatio: escala });
  mapa.addImage(MARCADOR_PROPIA + ELEGIDO, dibujarMarcador('chincheta', COLOR_PROPIA, escala, true), { pixelRatio: escala });
}
export const ELEGIDO = '-elegido';
const COLOR_CONTORNO = '#0f1c2b';
const grados = (g) => (g * Math.PI) / 180;
function dibujarMarcador(nombreIcono, color, dp, elegido = false) {
  const contorno = elegido ? 2.5 * dp : 0;
  const margen = 3 * dp + contorno;
  const radio = 15 * dp;
  const punta = 9 * dp;
  const ancho = 2 * (radio + margen);
  const alto = 2 * radio + punta + 2 * margen;
  const cx = ancho / 2;
  const cy = margen + radio;
  const forma = new Path2D();
  forma.moveTo(cx, alto - margen);
  forma.lineTo(cx - radio * 0.62, cy + radio * 0.78);
  forma.arc(cx, cy, radio, grados(128.5), grados(128.5 + 283));
  forma.closePath();
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = alto;
  const ctx = lienzo.getContext('2d');
  if (elegido) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
    ctx.shadowBlur = 3 * dp;
    ctx.shadowOffsetY = dp;
    ctx.strokeStyle = COLOR_CONTORNO;
    ctx.lineWidth = 2.5 * dp + 2 * contorno;
    ctx.lineJoin = 'round';
    ctx.stroke(forma);
    ctx.restore();
  }
  ctx.save();
  if (!elegido) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.33)';
    ctx.shadowBlur = 2 * dp;
    ctx.shadowOffsetY = dp;
  }
  ctx.fillStyle = color;
  ctx.fill(forma);
  ctx.restore();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = (elegido ? 2.5 : 2) * dp;
  ctx.lineJoin = 'round';
  ctx.stroke(forma);
  const { v, d } = ICONOS[nombreIcono];
  const mitad = radio * 0.62;
  ctx.save();
  ctx.translate(cx - mitad, cy - mitad);
  ctx.scale((2 * mitad) / v, (2 * mitad) / v);
  ctx.fillStyle = '#fff';
  ctx.fill(new Path2D(d));
  ctx.restore();
  return ctx.getImageData(0, 0, ancho, alto);
}
