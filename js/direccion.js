import { TIPOS } from './fuentes.js';
export const PREFIJO_PROPIAS = 'p-';
export const CARPETA_PAGINAS = { es: 'fuente/', ca: 'ca/font/', en: 'en/fountain/' };
const PARAMETROS_DE_FUENTE = ['id', 'n', 't', 'lat', 'lon', 'd', 'o'];
const LARGO_NOMBRE = 120;
const LARGO_TEXTO = 1000;
export function paginaDeLaRuta(ruta) {
  for (const [idioma, carpeta] of Object.entries(CARPETA_PAGINAS)) {
    if (!ruta.startsWith(carpeta)) continue;
    let id = ruta.slice(carpeta.length).replace(/\/(index\.html)?$/, '');
    try {
      id = decodeURIComponent(id);
    } catch {
      return null;
    }
    if (id && !id.includes('/')) return { idioma, id };
  }
  return null;
}
export function ultimo(parametros, clave) {
  const valores = parametros.getAll(clave);
  return valores.length ? valores[valores.length - 1] : null;
}
export function pedidoDelEnlace(busqueda, existe, enlace = '') {
  const parametros = new URLSearchParams(busqueda);
  if (!PARAMETROS_DE_FUENTE.some((clave) => parametros.has(clave))) return null;
  const id = (ultimo(parametros, 'id') || '').trim().slice(0, LARGO_NOMBRE);
  if (id && !id.startsWith(PREFIJO_PROPIAS) && existe(id)) return { id };
  const compartida = fuenteDelEnlace(parametros, enlace);
  return compartida ? { compartida } : { noValido: true };
}
export const rutaDeDistrito = (nombre) => nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export function filtroDelEnlace(busqueda, distritos) {
  const parametros = new URLSearchParams(busqueda);
  const ruta = (ultimo(parametros, 'distrito') || '').trim().toLowerCase();
  const distrito = ruta && distritos.find((nombre) => rutaDeDistrito(nombre) === ruta);
  if (!distrito) return null;
  return { distrito, tipos: ultimo(parametros, 'tipo') === 'beber' ? ['beber', 'beber_singular'] : [] };
}
function fuenteDelEnlace(parametros, enlace) {
  const texto = (clave, largo) => (ultimo(parametros, clave) || '').trim().slice(0, largo);
  const numero = (clave) => {
    const valor = ultimo(parametros, clave);
    return valor != null && valor.trim() !== '' ? Number(valor) : NaN;
  };
  const lat = numero('lat');
  const lon = numero('lon');
  const nombre = texto('n', LARGO_NOMBRE);
  const direccion = texto('d', LARGO_NOMBRE);
  if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180) || !(nombre || direccion)) return null;
  const id = texto('id', LARGO_NOMBRE);
  const tipo = texto('t', 40);
  return {
    id: id.startsWith(PREFIJO_PROPIAS) ? id : PREFIJO_PROPIAS + 'enlace',
    tipo: TIPOS.includes(tipo) ? tipo : 'beber',
    nombre,
    nombreEs: '',
    direccion,
    barrio: '',
    distrito: '',
    lat,
    lon,
    modelo: null,
    fotos: [],
    codigo: '',
    notas: texto('o', LARGO_TEXTO),
    propia: true,
    recibida: true,
    enlace,
  };
}
